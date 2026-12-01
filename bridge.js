#!/usr/bin/env node
/**
 * SLITHER — AGENT LINK BRIDGE
 * ------------------------------------------------------------------
 * Read-only local bridge. Two sources:
 *   1. ~/.claude/projects/**\/*.jsonl  → live tool/token metadata
 *   2. ~/.claude/sessions/*.json      → real session names, open status, cwd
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

const files = new Map();        // filepath -> { size, partial, decoder, handle }
const sessions = new Map();     // shortId -> session record (never dropped while open)
const registry = new Map();     // shortId -> { name, status, project, updatedAt }
const toolNames = new Map();
const tokenTotals = new Map();
let tokenHistory = [];
const clients = new Set();
let eventCount = 0;
let lastRegistryAt = 0;

function shortId(id) {
  const s = String(id || 'unknown').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 8);
  return s || 'unknown';
}

function toolLabel(name) {
  if (typeof name !== 'string') return 'tool';
  if (KNOWN.has(name)) return name;
  if (name.startsWith('mcp__')) return 'MCP';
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

function ensureSession(id, meta) {
  let s = sessions.get(id);
  if (!s) {
    s = {
      id,
      fullId: (meta && meta.fullId) || id,
      name: (meta && meta.name) || id,
      project: (meta && meta.project) || '',
      sub: !!(meta && meta.sub),
      startedAt: Date.now(),
      lastSeen: Date.now(),
      tools: 0,
      faults: 0,
      ended: false,
      endedAt: 0,
      endReason: '',
      pending: new Set()   // tool_use ids without a tool_result yet
    };
    sessions.set(id, s);
    emit('session.start', { session: id, name: s.name, sub: s.sub });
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
  emit('session.end', { session: id, name: s.name, reason });
}

function handleUsage(sessionId, usage) {
  if (!usage || typeof usage !== 'object') return;
  const id = shortId(sessionId);
  const prev = tokenTotals.get(id) || { out: 0 };
  const out = n(usage.output_tokens);
  const delta = Math.max(0, out - prev.out);
  tokenTotals.set(id, { out, in: n(usage.input_tokens) });
  if (delta > 0) {
    tokenHistory.push({ t: Date.now(), out: delta });
    if (tokenHistory.length > MAX_QUEUE_LINES) tokenHistory.splice(0, tokenHistory.length - MAX_QUEUE_LINES);
    emit('usage', { out: delta, total: out, rate: tokenRate(), session: id });
  }
}

function handleLine(line, filepath) {
  if (!line || line.charCodeAt(0) !== 0x7b) return;
  let rec;
  try { rec = JSON.parse(line); } catch (_) { return; }
  if (!rec || typeof rec !== 'object') return;

  const rawId = rec.sessionId || path.basename(filepath, '.jsonl');
  const id = shortId(rawId);
  const sub = rec.isSidechain === true;
  const s = ensureSession(id, { fullId: String(rawId), sub });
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
        emit('tool.use', { tool: toolLabel(block.name), session: id, name: s.name, sub });
      }
    }
    handleUsage(rawId, msg.usage);
  }

  if (role === 'user' && msg && Array.isArray(msg.content)) {
    for (const block of msg.content) {
      if (!block || block.type !== 'tool_result') continue;
      const key = block.tool_use_id ? String(block.tool_use_id) : '';
      const tool = toolNames.get(key) || 'tool';
      const ok = block.is_error !== true;
      s.tools++;
      if (!ok) s.faults++;
      emit('tool.result', { tool, ok, session: id, name: s.name, sub });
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
        out.set(shortId(j.sessionId), {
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
    const s = ensureSession(id, { fullId: id, name: meta.name, project: meta.project });
    if (meta.name) s.name = meta.name;
    if (meta.project) s.project = meta.project;
    s.lastSeen = Math.max(s.lastSeen, meta.updatedAt || 0);
    if (/done|complete|exit|finish|closed/i.test(meta.rawStatus)) closeSession(id, meta.rawStatus);
    else if (s.ended && /active|running|idle/i.test(meta.rawStatus)) {
      // Session file came back (restart) — reopen.
      s.ended = false; s.endedAt = 0; s.endReason = '';
    }
  }

  // Registry file gone = session no longer open.
  for (const [id, s] of sessions) {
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

/** Scan project folder and one level of subfolders (older subagent layout). */
async function scanFolder(dir, depth, out) {
  let entries;
  try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch (_) { return; }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isFile() && e.name.endsWith('.jsonl')) out.push(full);
    else if (e.isDirectory() && depth > 0 && e.name !== 'node_modules') {
      await scanFolder(full, depth - 1, out);
    }
  }
}

async function discoverFiles() {
  const out = [];
  let dirs;
  try { dirs = await fsp.readdir(PROJECTS_DIR, { withFileTypes: true }); } catch (_) { return out; }
  for (const d of dirs) if (d.isDirectory()) await scanFolder(path.join(PROJECTS_DIR, d.name), 1, out);
  return out;
}

async function pollOnce() {
  const found = await discoverFiles();
  const seen = new Set(found);
  for (const [p, st] of files) {
    if (!seen.has(p)) { try { await st.handle.close(); } catch (_) {} files.delete(p); }
  }

  for (const p of found) {
    let st = files.get(p);
    try {
      const stat = await fsp.stat(p);
      if (!st) {
        // Cold start: mark EOF and emit nothing from history.
        files.set(p, { size: stat.size, partial: '', decoder: new StringDecoder('utf8'), handle: await fsp.open(p, 'r') });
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
        handleLine(line, p);
        nl = st.partial.indexOf('\n');
      }
    } catch (_) {}
  }
}

let polling = false;
async function poll() {
  syncRegistry();
  if (polling) return;
  polling = true;
  try { await pollOnce(); } catch (_) {} finally { polling = false; }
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
    res.write(`event: status\ndata: ${JSON.stringify({ ok: true, files: files.size, projects: PROJECTS_DIR, sessions: SESSIONS_DIR })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    req.on('error', () => clients.delete(res));
    return;
  }

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true, projects: PROJECTS_DIR, sessionsDir: SESSIONS_DIR,
      watchedFiles: files.size, knownSessions: sessions.size,
      clients: clients.size, eventsEmitted: eventCount, tokensPerSec: tokenRate()
    }, null, 2));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found. Try /events or /health.');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[agent-bridge] metadata-only SSE on http://127.0.0.1:${PORT}/events`);
  console.log(`[agent-bridge] transcripts: ${PROJECTS_DIR}`);
  console.log(`[agent-bridge] session registry: ${SESSIONS_DIR}`);
  poll();
  setInterval(poll, POLL_MS);
  setInterval(snapshot, SNAPSHOT_MS);
  setInterval(() => {
    for (const res of clients) { try { res.write(': keepalive\n\n'); } catch (_) { clients.delete(res); } }
  }, KEEPALIVE_MS);
});

function shutdown() {
  for (const res of clients) { try { res.end(); } catch (_) {} }
  for (const st of files.values()) { try { st.handle.close(); } catch (_) {} }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
