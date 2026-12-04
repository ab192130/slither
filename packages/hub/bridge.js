#!/usr/bin/env node
/**
 * SLITHER — AGENT LINK BRIDGE
 * ------------------------------------------------------------------
 * Read-only local bridge. Three sources, one metadata event stream:
 *   1. ~/.claude/projects/**\/*.jsonl              → Claude Code tool/token metadata
 *   2. ~/.claude/sessions/*.json                  → Claude session names, status, cwd
 *   3. ~/.local/share/opencode/storage/**\/*.json  → OpenCode sessions, tool parts, tokens
 *   4. ~/.codex/sessions/**\/*.jsonl               → Codex rollouts, tool calls, tokens
 *
 * Emits METADATA ONLY over SSE on localhost:8787. Never transmits prompts,
 * code, file paths or tool payloads.
 */

'use strict';

const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const os = require('os');
const { StringDecoder } = require('string_decoder');

const PORT = parseInt(process.env.SLITHER_BRIDGE_PORT || '8787', 10);
const PROJECTS_DIR = process.env.CLAUDE_PROJECTS_DIR
  || path.join(os.homedir(), '.claude', 'projects');
const SESSIONS_DIR = process.env.CLAUDE_SESSIONS_DIR
  || path.join(os.homedir(), '.claude', 'sessions');
const OPENCODE_DIR = process.env.OPENCODE_STORAGE_DIR
  || path.join(os.homedir(), '.local', 'share', 'opencode', 'storage');
// Live OpenCode sessions live in SQLite (session_v2 / session_message); the
// JSON storage folder only holds older, finished sessions on this machine.
const OPENCODE_DB = process.env.OPENCODE_DB_PATH
  || path.join(path.dirname(OPENCODE_DIR), 'opencode.db');
const CODEX_DIR = process.env.CODEX_SESSIONS_DIR
  || path.join(os.homedir(), '.codex', 'sessions');

let DatabaseSync = null;
try { DatabaseSync = require('node:sqlite').DatabaseSync; } catch (_) {}
let ocDb = null;
if (DatabaseSync) {
  try { ocDb = new DatabaseSync(OPENCODE_DB, { readOnly: true }); } catch (_) {}
}
let ocDbCursor = 0; // rowid watermark: boot ignores history

const POLL_MS = 400;
const REGISTRY_MS = 1000;
const SESSION_IDLE_MS = 9000;
// A tool call still waiting for its result keeps a session active (long
// Grep / Bash / WebSearch / subagent) — but never longer than this.
const PENDING_MAX_MS = 10 * 60 * 1000;
const SNAPSHOT_MS = 1500;
const KEEPALIVE_MS = 15000;
const TOKEN_WINDOW_MS = 5000;
const MAX_QUEUE_LINES = 2000;

const files = new Map();        // Claude jsonl path -> { size, partial, decoder, handle }
const cxFiles = new Map();      // Codex rollout path -> { size, partial, decoder, handle }
const cxMeta = new Map();       // Codex rollout path -> session id
const ocFiles = new Map();      // OpenCode part path -> { size }
const ocMessages = new Map();   // OpenCode message path -> last output tokens
const ocBootAt = Date.now();    // parts older than boot are history, not live events
const sessions = new Map();     // prefixed id -> session record (never dropped while open)
const registry = new Map();     // prefixed Claude id -> { name, status, project, updatedAt }
const toolNames = new Map();
const cxTools = new Map();      // Codex call_id -> canonical tool label
const tokenTotals = new Map();
let tokenHistory = [];
const clients = new Set();
let eventCount = 0;
let lastRegistryAt = 0;

// Every session id carries its source prefix, so the three registries can
// never collide and the UI can badge a ribbon with its origin.
const SOURCE_PREFIX = { claude: 'c:', opencode: 'o:', codex: 'x:' };

function sessionId(source, raw) {
  const compact = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, source === 'claude' ? 8 : 10);
  return (SOURCE_PREFIX[source] || 'c:') + (compact || 'unknown');
}

// OpenCode uses lowercase tool names, Codex uses snake_case. Both fold into
// the same canonical labels Claude already emits, so colours and roles keep
// working across providers.
const CANON = {
  read: 'Read', read_file: 'Read', view_image: 'Read', view: 'Read',
  write: 'Write', write_file: 'Write', apply_patch: 'Write',
  edit: 'Edit', multiedit: 'MultiEdit', notebookedit: 'NotebookEdit',
  bash: 'Bash', shell: 'Bash', shell_command: 'Bash', exec_command: 'Bash',
  write_stdin: 'Bash', powershell: 'PowerShell',
  grep: 'Grep', glob: 'Glob', list: 'Glob', list_directory: 'Glob',
  webfetch: 'WebFetch', websearch: 'WebSearch',
  task: 'Task', agent: 'Agent', delegate: 'Agent', todowrite: 'TodoWrite',
  skill: 'Skill', mcp: 'MCP', invalid: 'tool', request_user_input: 'tool'
};

function toolLabel(name) {
  if (typeof name !== 'string') return 'tool';
  if (KNOWN.has(name)) return name;
  const low = name.toLowerCase();
  if (CANON[low]) return CANON[low];
  if (low.startsWith('mcp__')) return 'MCP';
  return 'tool';
}
const KNOWN = new Set([
  'Read', 'Write', 'Edit', 'MultiEdit', 'Bash', 'Grep', 'Glob',
  'WebFetch', 'WebSearch', 'Task', 'TodoWrite', 'NotebookEdit',
  'BashOutput', 'KillShell', 'Skill', 'Agent', 'ExitPlanMode', 'PowerShell'
]);

function n(v) { return typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0; }

function projectLabel(cwd) {
  if (typeof cwd !== 'string' || !cwd) return '';
  const clean = cwd.replace(/\\/g, '/').replace(/\/$/, '');
  const parts = clean.split('/');
  if (parts.length < 2) return parts[parts.length - 1] || '';
  return `${parts[parts.length - 2]}/${parts[parts.length - 1]}`;
}

function emit(type, data) {
  if (clients.size === 0) return;
  const payload = `event: ${type}\ndata: ${JSON.stringify(Object.assign({ ts: Date.now() }, data))}\n\n`;
  for (const res of clients) {
    if (res.writableLength > 64 * 1024) continue;
    try { res.write(payload); } catch (_) { clients.delete(res); }
  }
  eventCount++;
}

function tokenRate() {
  const cutoff = Date.now() - TOKEN_WINDOW_MS;
  tokenHistory = tokenHistory.filter(x => x.t >= cutoff);
  return Math.round(tokenHistory.reduce((a, x) => a + x.out, 0) / (TOKEN_WINDOW_MS / 1000));
}

function ensureSession(id, meta, silent) {
  let s = sessions.get(id);
  if (!s) {
    s = {
      id,
      fullId: (meta && meta.fullId) || id,
      name: (meta && meta.name) || id,
      project: (meta && meta.project) || '',
      source: (meta && meta.source) || 'claude',
      sub: !!(meta && meta.sub),
      startedAt: Date.now(),
      lastSeen: Date.now(),
      tools: 0,
      faults: 0,
      ended: false,
      endedAt: 0,
      endReason: '',
      updatedAt: 0,
      pending: new Set(),   // tool call ids without a result yet
      calls: new Set()      // tool calls already announced (one use per call)
    };
    sessions.set(id, s);
    // A session the registry/scan finds at boot is history, not a live start:
    // the client must not celebrate it.
    const data = { session: id, name: s.name, sub: s.sub, source: s.source };
    if (silent) data.silent = true;
    emit('session.start', data);
  }
  return s;
}

function closeSession(id, reason) {
  const s = sessions.get(id);
  if (!s || s.ended) return;
  s.ended = true;
  s.endedAt = Date.now();
  s.endReason = reason;
  s.pending.clear();
  emit('session.end', { session: id, name: s.name, reason, source: s.source });
}

// A finished Codex turn can be followed by another one in the same rollout.
function reopenSession(id) {
  const s = sessions.get(id);
  if (!s) return s;
  if (s.ended) { s.ended = false; s.endedAt = 0; s.endReason = ''; }
  s.lastSeen = Date.now();
  return s;
}

// `key` is the cumulative counter (per session for Claude/Codex, per message
// file for OpenCode); `eventSession` is the id the client should attribute it to.
function handleUsage(key, usage, eventSession) {
  if (!usage || typeof usage !== 'object') return;
  const prev = tokenTotals.get(key) || { out: 0 };
  const out = n(usage.output_tokens);
  const delta = Math.max(0, out - prev.out);
  tokenTotals.set(key, { out, in: n(usage.input_tokens) });
  if (delta > 0) {
    tokenHistory.push({ t: Date.now(), out: delta });
    if (tokenHistory.length > MAX_QUEUE_LINES) tokenHistory.splice(0, tokenHistory.length - MAX_QUEUE_LINES);
    emit('usage', { out: delta, total: out, rate: tokenRate(), session: eventSession || key });
  }
}

function handleLine(line, filepath) {
  if (!line || line.charCodeAt(0) !== 0x7b) return;
  let rec;
  try { rec = JSON.parse(line); } catch (_) { return; }
  if (!rec || typeof rec !== 'object') return;

  const rawId = rec.sessionId || path.basename(filepath, '.jsonl');
  const id = sessionId('claude', rawId);
  const sub = rec.isSidechain === true;
  const s = ensureSession(id, { fullId: String(rawId), sub, source: 'claude' });
  s.lastSeen = Date.now();

  const msg = rec.message;
  const role = (msg && msg.role) || rec.type;

  if (rec.type === 'result' || role === 'result') {
    closeSession(id, 'result');
    return;
  }

  if (role === 'assistant' && msg && Array.isArray(msg.content)) {
    for (const block of msg.content) {
      if (!block || typeof block !== 'object') continue;
      if (block.type === 'tool_use') {
        if (block.id && block.name) toolNames.set(String(block.id), toolLabel(block.name));
        if (block.id) s.pending.add(String(block.id));
        emit('tool.use', { tool: toolLabel(block.name), session: id, name: s.name, sub, source: 'claude' });
      }
    }
    handleUsage(id, msg.usage);
  }

  if (role === 'user' && msg && Array.isArray(msg.content)) {
    for (const block of msg.content) {
      if (!block || block.type !== 'tool_result') continue;
      const key = block.tool_use_id ? String(block.tool_use_id) : '';
      const tool = toolNames.get(key) || 'tool';
      const ok = block.is_error !== true;
      s.tools++;
      if (!ok) s.faults++;
      emit('tool.result', { tool, ok, session: id, name: s.name, sub, source: 'claude' });
      if (key) { toolNames.delete(key); s.pending.delete(key); }
    }
  }
}

/** ~/.claude/sessions/*.json holds the human-facing name and open state. */
function readRegistry() {
  const out = new Map();
  try {
    for (const f of fs.readdirSync(SESSIONS_DIR)) {
      if (!f.endsWith('.json')) continue;
      try {
        const j = JSON.parse(fs.readFileSync(path.join(SESSIONS_DIR, f), 'utf8'));
        if (!j.sessionId) continue;
        out.set(sessionId('claude', j.sessionId), {
          name: typeof j.name === 'string' ? j.name.slice(0, 48) : '',
          rawStatus: typeof j.status === 'string' ? j.status : 'idle',
          project: projectLabel(j.cwd),
          updatedAt: n(j.updatedAt)
        });
      } catch (_) {}
    }
  } catch (_) {}
  return out;
}

function syncRegistry() {
  const now = Date.now();
  if (now - lastRegistryAt < REGISTRY_MS) return;
  lastRegistryAt = now;

  const next = readRegistry();
  registry.clear();
  for (const [id, meta] of next) registry.set(id, meta);

  for (const [id, meta] of next) {
    const s = ensureSession(id, { fullId: id, name: meta.name, project: meta.project, source: 'claude' }, true);
    if (meta.name) s.name = meta.name;
    if (meta.project) s.project = meta.project;
    s.lastSeen = Math.max(s.lastSeen, meta.updatedAt || 0);
    if (/done|complete|exit|finish|closed/i.test(meta.rawStatus)) closeSession(id, meta.rawStatus);
    else if (s.ended && /active|running|idle/i.test(meta.rawStatus)) {
      // Session file came back (restart) — reopen.
      s.ended = false; s.endedAt = 0; s.endReason = '';
    }
  }

  // Registry file gone = session no longer open. Other providers have no
  // Claude registry entry, so they are never closed by this loop.
  for (const [id, s] of sessions) {
    if (s.source !== 'claude') continue;
    const quiet = now - s.lastSeen;
    const waitingOnTool = s.pending.size > 0 && quiet < PENDING_MAX_MS;
    if (!next.has(id) && !s.ended && quiet > SESSION_IDLE_MS && !waitingOnTool) {
      closeSession(id, 'closed');
    }
  }
}

// Active while the transcript is moving OR while Claude Code itself reports
// the session busy (thinking, long Grep/Bash/WebSearch, subagents — all of
// which can be silent in the transcript). Without a registry entry, an
// unanswered tool call keeps it active. Mirrors status_of() in main.rs.
function statusOf(s) {
  if (s.ended) return 'done';
  const quiet = Date.now() - s.lastSeen;
  if (quiet < SESSION_IDLE_MS) return 'active';
  const reg = registry.get(s.id);
  if (reg) return /busy|running|working/i.test(reg.rawStatus || '') ? 'active' : 'idle';
  return s.pending.size > 0 && quiet < PENDING_MAX_MS ? 'active' : 'idle';
}

function snapshot() {
  const agents = [];
  let active = 0, idle = 0, done = 0;
  for (const s of sessions.values()) {
    const status = statusOf(s);
    if (status === 'active') active++;
    else if (status === 'idle') idle++;
    else done++;
    agents.push({
      id: s.id,
      name: s.name || s.id,
      project: s.project || '',
      source: s.source || 'claude',
      status,
      sub: s.sub,
      tools: s.tools,
      faults: s.faults,
      lastSeen: s.lastSeen,
      endedAt: s.endedAt,
      reason: s.endReason
    });
  }
  // Active first, then idle, then done; most recent within each group.
  const rank = { active: 0, idle: 1, done: 2 };
  agents.sort((a, b) => rank[a.status] - rank[b.status] || b.lastSeen - a.lastSeen);
  emit('agents.snapshot', {
    count: active,
    idleCount: idle,
    doneCount: done,
    total: agents.length,
    agents: agents.slice(0, 32),
    rate: tokenRate()
  });
}

/** Scan a folder and its subfolders for one file extension. */
async function scanFolder(dir, depth, ext, out) {
  let entries;
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isFile() && e.name.endsWith(ext)) out.push(full);
    else if (e.isDirectory() && depth > 0 && e.name !== 'node_modules') {
      await scanFolder(full, depth - 1, ext, out);
    }
  }
}

async function discoverFiles(dir, depth, ext = '.jsonl') {
  const out = [];
  const entries = await fsp.readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const e of entries) {
    if (e.isFile() && e.name.endsWith(ext)) out.push(path.join(dir, e.name));
    else if (e.isDirectory() && depth > 0 && e.name !== 'node_modules') {
      await scanFolder(path.join(dir, e.name), depth - 1, ext, out);
    }
  }
  return out;
}

/** Tail appended lines of JSONL files. Cold start marks EOF; no history replay. */
async function pollJsonl(root, depth, map, onLine) {
  const found = await discoverFiles(root, depth, '.jsonl');
  const seen = new Set(found);
  for (const [p, st] of map) {
    if (!seen.has(p)) { try { await st.handle.close(); } catch (_) {} map.delete(p); }
  }
  for (const p of found) {
    let st = map.get(p);
    try {
      const stat = await fsp.stat(p);
      if (!st) {
        map.set(p, { size: stat.size, partial: '', decoder: new StringDecoder('utf8'), handle: await fsp.open(p, 'r') });
        continue;
      }
      if (stat.size < st.size) {
        st.size = stat.size; st.partial = ''; st.decoder = new StringDecoder('utf8'); continue;
      }
      if (stat.size === st.size) continue;

      const bytes = stat.size - st.size;
      const buf = Buffer.alloc(bytes);
      let off = 0;
      while (off < bytes) {
        const r = await st.handle.read(buf, off, bytes - off, st.size + off);
        if (!r.bytesRead) break;
        off += r.bytesRead;
      }
      st.size = stat.size;
      if (off === 0) continue;
      st.partial += st.decoder.write(buf.subarray(0, off));
      let nl = st.partial.indexOf('\n');
      let processed = 0;
      while (nl !== -1 && processed < MAX_QUEUE_LINES) {
        const line = st.partial.slice(0, nl).replace(/\r$/, '');
        st.partial = st.partial.slice(nl + 1);
        processed++;
        onLine(line, p);
        nl = st.partial.indexOf('\n');
      }
    } catch (_) {}
  }
}

// --- OPENCODE -----------------------------------------------------------
// session/*.json → name/project/clock, part/*.json → tool calls,
// message/*.json → output tokens. Read-only; no CLI hook or plugin needed.
async function syncOpenCodeSessions() {
  const paths = await discoverFiles(path.join(OPENCODE_DIR, 'session'), 2, '.json');
  const reg = new Map();
  for (const p of paths) {
    let j;
    try { j = JSON.parse(await fsp.readFile(p, 'utf8')); } catch (_) { continue; }
    const raw = j.id || path.basename(p, '.json');
    const id = sessionId('opencode', raw);
    const t = j.time || {};
    reg.set(id, {
      raw: String(raw),
      name: String(j.title || j.slug || id).slice(0, 48),
      project: projectLabel(j.directory || ''),
      updated: n(t.updated),
      sub: !!j.parentID
    });
  }
  for (const [id, meta] of reg) {
    const created = ensureSession(id, { fullId: meta.raw, name: meta.name, project: meta.project, source: 'opencode', sub: meta.sub }, true);
    const s = sessions.get(id);
    if (created) {
      s.updatedAt = meta.updated;
      s.lastSeen = meta.updated || 0;   // history starts idle, not active
    } else {
      if (meta.name) s.name = meta.name;
      if (meta.project) s.project = meta.project;
      if (meta.updated > (s.updatedAt || 0)) {
        s.updatedAt = meta.updated;
        s.lastSeen = Math.max(s.lastSeen, meta.updated);
      }
    }
  }
  for (const [id, s] of sessions) {
    if (s.source === 'opencode' && !reg.has(id) && !s.ended) closeSession(id, 'closed');
  }
}

async function pollOpenCodeParts() {
  const paths = await discoverFiles(path.join(OPENCODE_DIR, 'part'), 2, '.json');
  const seen = new Set(paths);
  for (const p of ocFiles.keys()) if (!seen.has(p)) ocFiles.delete(p);
  for (const p of paths) {
    let stat;
    try { stat = await fsp.stat(p); } catch (_) { continue; }
    const fresh = stat.mtimeMs >= ocBootAt - 2000;
    let st = ocFiles.get(p);
    if (!st) {
      st = { size: stat.size };
      ocFiles.set(p, st);
      if (!fresh) continue;   // parts already on disk at boot are history
    } else {
      if (stat.size === st.size) continue;
      st.size = stat.size;
    }
    let j;
    try { j = JSON.parse(await fsp.readFile(p, 'utf8')); } catch (_) { continue; }
    if (!j || j.type !== 'tool' || !j.sessionID) continue;
    const id = sessionId('opencode', j.sessionID);
    const s = ensureSession(id, { fullId: String(j.sessionID), source: 'opencode' });
    if (fresh) reopenSession(id);
    const call = String(j.callID || j.id || '');
    const status = String((j.state && j.state.status) || '');
    const tool = toolLabel(j.tool);
    if (call && !s.calls.has(call)) {
      s.calls.add(call);
      if (fresh) {
        s.pending.add(call);
        s.lastSeen = Date.now();
        emit('tool.use', { tool, session: id, name: s.name, sub: s.sub, source: 'opencode' });
      }
    }
    if (call && s.pending.has(call) && /completed|error|cancelled|failed/i.test(status)) {
      const ok = /completed/i.test(status);
      s.tools++;
      if (!ok) s.faults++;
      s.pending.delete(call);
      s.lastSeen = Date.now();
      emit('tool.result', { tool, ok, session: id, name: s.name, sub: s.sub, source: 'opencode' });
    }
  }
}

async function pollOpenCodeMessages() {
  const paths = await discoverFiles(path.join(OPENCODE_DIR, 'message'), 2, '.json');
  for (const p of paths) {
    let j;
    try { j = JSON.parse(await fsp.readFile(p, 'utf8')); } catch (_) { continue; }
    if (!j || j.role !== 'assistant' || !j.sessionID) continue;
    const out = n(j.tokens && j.tokens.output);
    if (out <= (ocMessages.get(p) || 0)) continue;
    ocMessages.set(p, out);
    handleUsage(p, { output_tokens: out, input_tokens: n(j.tokens.input) }, sessionId('opencode', j.sessionID));
  }
}

// True while the agent is actually producing work: an unfinished assistant
// message, a tool-calls turn, or a fresh user prompt. `idle` messages and
// `finish:"stop"` mean the turn is over — the rival should leave the arena.
function opencodeDbWorking(db, rawId, now) {
  let last;
  try {
    last = db.prepare(
      'SELECT type, time_created, data FROM session_message WHERE session_id = ? ORDER BY rowid DESC LIMIT 1'
    ).get(rawId);
  } catch (_) { return false; }
  if (!last) return false;
  if (last.type === 'idle') return false;
  let finish = '';
  try { finish = (JSON.parse(last.data).finish) || ''; } catch (_) {}
  if (last.type === 'assistant') return finish !== 'stop' && finish !== 'error';
  if (last.type === 'user') return now - (last.time_created || 0) < 15000;
  return false;
}

// Live OpenCode sessions are written to SQLite, not to storage/*.json.
// session_v2 carries the name/project/clock; session_message carries tool
// parts inline in `data.content`. Only metadata is read — never input/output.
function syncOpenCodeDb() {
  if (!ocDb) return;
  if (!ocDbCursor) {
    try { ocDbCursor = ocDb.prepare('SELECT COALESCE(MAX(rowid), 0) AS m FROM session_message').get().m || 0; }
    catch (_) { return; }
  }
  const now = Date.now();
  let live = [];
  let rows = [];
  const working = new Map();
  try {
    live = ocDb.prepare(
      'SELECT id, title, directory, time_updated, parent_id FROM session_v2 WHERE time_updated > ? ORDER BY time_updated DESC LIMIT 64'
    ).all(now - 5 * 60 * 1000);
    rows = ocDb.prepare(
      'SELECT rowid, id, session_id, data FROM session_message WHERE rowid > ? ORDER BY rowid LIMIT 500'
    ).all(ocDbCursor);
  } catch (_) { return; }

  // Keep the session the current agent is working in visible even when its
  // clock has not moved yet; harnesses expose it as OPENCODE_SESSION_ID.
  const envId = process.env.OPENCODE_SESSION_ID;
  if (envId && !live.some(r => r.id === envId)) {
    try {
      const row = ocDb.prepare('SELECT id, title, directory, time_updated, parent_id FROM session_v2 WHERE id = ?').get(envId);
      if (row) live.push(row);
    } catch (_) {}
  }
  for (const row of live) {
    working.set(sessionId('opencode', row.id), opencodeDbWorking(ocDb, row.id, now));
  }

  for (const row of live) {
    const id = sessionId('opencode', row.id);
    // Only an unfinished turn keeps a rival in the arena. An `idle` message
    // or `finish:"stop"` sends it away right after the work is done.
    const work = working.get(id) !== false;
    // A live turn is a real start; an idle session found at boot is not.
    ensureSession(id, {
      fullId: row.id,
      name: String(row.title || id).slice(0, 48),
      project: projectLabel(row.directory || ''),
      sub: !!row.parent_id,
      source: 'opencode'
    }, !work);
    const s = sessions.get(id);
    s.updatedAt = Math.max(s.updatedAt || 0, row.time_updated || 0);
    s.lastSeen = work ? now : Math.min(row.time_updated || 0, now - SESSION_IDLE_MS - 1);
    if (work) {
      if (s.ended) { s.ended = false; s.endedAt = 0; s.endReason = ''; }
    } else {
      // Unanswered tool ids must not keep a finished turn "active" for the
      // 10-minute pending window — that kept the rival in the arena.
      s.pending.clear();
      if (!s.ended) closeSession(id, 'stop');
    }
  }

  for (const m of rows) {
    ocDbCursor = Math.max(ocDbCursor, m.rowid || 0);
    if (!m.session_id) continue;
    const id = sessionId('opencode', m.session_id);
    let data;
    try { data = JSON.parse(m.data); } catch (_) { continue; }
    const s = ensureSession(id, { fullId: m.session_id, source: 'opencode' });
    const hasTool = (data.content || []).some(item => item && item.type === 'tool');
    if (hasTool) reopenSession(id);
    for (const item of (data.content || [])) {
      if (!item || item.type !== 'tool') continue;
      const call = String(item.id || '');
      const tool = toolLabel(item.name);
      const status = String((item.state && item.state.status) || '');
      if (call && !s.calls.has(call)) {
        s.calls.add(call);
        s.pending.add(call);
        s.lastSeen = Date.now();
        emit('tool.use', { tool, session: id, name: s.name, sub: s.sub, source: 'opencode' });
      }
      if (call && s.pending.has(call) && /completed|error|cancelled|failed/i.test(status)) {
        const ok = /completed/i.test(status);
        s.tools++;
        if (!ok) s.faults++;
        s.pending.delete(call);
        s.lastSeen = Date.now();
        emit('tool.result', { tool, ok, session: id, name: s.name, sub: s.sub, source: 'opencode' });
      }
    }
    if (data.tokens && typeof data.tokens.output === 'number') {
      handleUsage(m.id, { output_tokens: data.tokens.output }, id);
    }
  }
}

// --- CODEX --------------------------------------------------------------
// Existing rollouts are registered from their first line at boot (cold start
// skips old lines, so no tool history is replayed). They show up as finished
// sessions until a new turn reopens them.
async function syncCodexSessions() {
  const paths = await discoverFiles(CODEX_DIR, 4, '.jsonl');
  const reg = new Map();
  for (const p of paths) {
    let first = '';
    try {
      const h = await fsp.open(p, 'r');
      const size = (await h.stat()).size;
      const buf = Buffer.alloc(Math.min(16384, size));
      const r = await h.read(buf, 0, buf.length, 0);
      await h.close();
      first = buf.subarray(0, r.bytesRead).toString('utf8').split('\n')[0];
    } catch (_) { continue; }
    if (!first || first.charCodeAt(0) !== 0x7b) continue;
    let rec;
    try { rec = JSON.parse(first); } catch (_) { continue; }
    if (rec.type !== 'session_meta' || !rec.payload) continue;
    const raw = String(rec.payload.id || path.basename(p, '.jsonl'));
    const id = sessionId('codex', raw);
    cxMeta.set(p, id);
    const project = projectLabel(rec.payload.cwd || '');
    const tail = id.slice(SOURCE_PREFIX.codex.length, SOURCE_PREFIX.codex.length + 8);
    const name = `${(project.split('/').pop() || 'codex').slice(0, 16)}-${tail}`;
    reg.set(id, { raw, name, project });
  }
  for (const [id, meta] of reg) {
    const created = ensureSession(id, { fullId: meta.raw, name: meta.name, project: meta.project, source: 'codex' }, true);
    if (created) sessions.get(id).lastSeen = Date.now() - SESSION_IDLE_MS - 1;
  }
  for (const [id, s] of sessions) {
    if (s.source === 'codex' && !reg.has(id) && !s.ended) closeSession(id, 'closed');
  }
}

function codexId(filepath) {
  return cxMeta.get(filepath) || sessionId('codex', path.basename(filepath, '.jsonl'));
}

function handleCodexLine(line, filepath) {
  if (!line || line.charCodeAt(0) !== 0x7b) return;
  let rec;
  try { rec = JSON.parse(line); } catch (_) { return; }
  const pl = rec.payload || {};

  if (rec.type === 'session_meta') {
    const raw = String(pl.id || path.basename(filepath, '.jsonl'));
    const id = sessionId('codex', raw);
    cxMeta.set(filepath, id);
    const project = projectLabel(pl.cwd || '');
    const tail = id.slice(SOURCE_PREFIX.codex.length, SOURCE_PREFIX.codex.length + 8);
    const name = `${(project.split('/').pop() || 'codex').slice(0, 16)}-${tail}`;
    const created = ensureSession(id, { fullId: raw, name, project, source: 'codex' });
    if (created) sessions.get(id).lastSeen = Date.parse(pl.timestamp) || 0;
    return;
  }

  const id = codexId(filepath);
  const s = reopenSession(id);
  if (!s) return;

  if (rec.type === 'response_item') {
    if (pl.type === 'function_call' || pl.type === 'custom_tool_call') {
      const call = String(pl.call_id || '');
      const tool = toolLabel(pl.name);
      cxTools.set(call, tool);
      s.calls.add(call);
      s.pending.add(call);
      emit('tool.use', { tool, session: id, name: s.name, sub: s.sub, source: 'codex' });
      if (pl.type === 'custom_tool_call' && /failed|error/i.test(String(pl.status || ''))) {
        s.pending.delete(call); s.tools++; s.faults++;
        emit('tool.result', { tool, ok: false, session: id, name: s.name, sub: s.sub, source: 'codex' });
      }
      return;
    }
    if (pl.type === 'function_call_output' || pl.type === 'custom_tool_call_output') {
      const call = String(pl.call_id || '');
      if (!s.pending.has(call)) return;
      const tool = cxTools.get(call) || 'tool';
      cxTools.delete(call);
      s.pending.delete(call); s.tools++;
      emit('tool.result', { tool, ok: true, session: id, name: s.name, sub: s.sub, source: 'codex' });
    }
    return;
  }

  if (rec.type === 'event_msg') {
    if (pl.type === 'token_count') {
      const total = ((pl.info || {}).total_token_usage || {}).output_tokens;
      if (typeof total === 'number') handleUsage(id, { output_tokens: total });
      return;
    }
    if (pl.type === 'task_complete') { closeSession(id, 'complete'); return; }
    if (pl.type === 'turn_aborted') { closeSession(id, pl.reason || 'aborted'); }
  }
}

// Sessions from file-based providers go idle once their files stop moving.
// Claude keeps its own registry-driven clock.
function sweepIdle() {
  const now = Date.now();
  for (const [id, s] of sessions) {
    if (s.source === 'claude' || s.ended) continue;
    const quiet = now - s.lastSeen;
    if (quiet > SESSION_IDLE_MS && (s.pending.size === 0 || quiet > PENDING_MAX_MS)) {
      closeSession(id, 'idle');
    }
  }
}

let polling = false;
async function poll() {
  syncRegistry();
  sweepIdle();
  if (polling) return;
  polling = true;
  try {
    await pollJsonl(PROJECTS_DIR, 1, files, handleLine);
    await syncOpenCodeSessions();
    await pollOpenCodeParts();
    await pollOpenCodeMessages();
    syncOpenCodeDb();
    await syncCodexSessions();
    await pollJsonl(CODEX_DIR, 4, cxFiles, handleCodexLine);
  } catch (_) {} finally { polling = false; }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-cache, no-transform');

  if (url.pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.write(': slither-agent-bridge connected\n\n');
    res.write(`event: status\ndata: ${JSON.stringify({ ok: true, files: files.size, projects: PROJECTS_DIR, sessions: SESSIONS_DIR, opencode: OPENCODE_DIR, opencodeDb: OPENCODE_DB, codex: CODEX_DIR })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    req.on('error', () => clients.delete(res));
    return;
  }

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    const bySource = { claude: 0, opencode: 0, codex: 0 };
    for (const s of sessions.values()) bySource[s.source || 'claude']++;
    res.end(JSON.stringify({
      ok: true, projects: PROJECTS_DIR, sessionsDir: SESSIONS_DIR,
      opencodeDir: OPENCODE_DIR, opencodeDb: OPENCODE_DB, codexDir: CODEX_DIR,
      watchedFiles: files.size + cxFiles.size, knownSessions: sessions.size,
      sessionsBySource: bySource,
      clients: clients.size, eventsEmitted: eventCount, tokensPerSec: tokenRate()
    }, null, 2));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found. Try /events or /health.');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[agent-bridge] metadata-only SSE on http://127.0.0.1:${PORT}/events`);
  console.log(`[agent-bridge] Claude transcripts: ${PROJECTS_DIR}`);
  console.log(`[agent-bridge] Claude registry: ${SESSIONS_DIR}`);
  console.log(`[agent-bridge] OpenCode storage: ${OPENCODE_DIR}`);
  console.log(`[agent-bridge] OpenCode live DB: ${OPENCODE_DB}`);
  console.log(`[agent-bridge] Codex rollouts: ${CODEX_DIR}`);
  poll();
  setInterval(poll, POLL_MS);
  setInterval(snapshot, SNAPSHOT_MS);
  setInterval(() => {
    for (const res of clients) { try { res.write(': keepalive\n\n'); } catch (_) { clients.delete(res); } }
  }, KEEPALIVE_MS);
});

function shutdown() {
  for (const res of clients) { try { res.end(); } catch (_) {} }
  for (const st of [...files.values(), ...cxFiles.values()]) { try { st.handle.close(); } catch (_) {} }
  if (ocDb) { try { ocDb.close(); } catch (_) {} }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
