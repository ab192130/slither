#!/usr/bin/env node
/**
 * SLITHER — AGENT LINK BRIDGE
 * ------------------------------------------------------------------
 * Read-only, dependency-free local bridge. Tails Claude Code JSONL
 * session transcripts and streams METADATA-ONLY events over SSE to the
 * browser game on http://localhost:8787/events.
 *
 * NEVER transmits prompts, code, file paths, tool inputs or outputs.
 * Only: tool name, success flag, token counters, session short id.
 *
 * Run:  node bridge.js
 * Health: http://127.0.0.1:8787/health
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
const POLL_MS = 400;
const SESSION_IDLE_MS = 9000;
const SNAPSHOT_MS = 1500;
const KEEPALIVE_MS = 15000;
const TOKEN_WINDOW_MS = 5000;
const MAX_QUEUE_LINES = 2000;

const files = new Map();        // filepath -> { size, partial, decoder, handle }
const clients = new Set();      // SSE responses
const sessions = new Map();     // sessionId -> { lastSeen, sub }
const toolNames = new Map();    // tool_use_id -> tool name
const tokenTotals = new Map();  // sessionId -> cumulative usage snapshot
let tokenHistory = [];          // { t, out } in the last TOKEN_WINDOW_MS

const KNOWN_TOOLS = new Set([
  'Read', 'Write', 'Edit', 'MultiEdit', 'Bash', 'Grep', 'Glob',
  'WebFetch', 'WebSearch', 'Task', 'TodoWrite', 'NotebookEdit',
  'BashOutput', 'KillShell', 'Skill', 'Agent', 'ExitPlanMode'
]);

let eventCount = 0;

function shortId(id) {
  const s = String(id || 'unknown');
  return s.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 8) || 'unknown';
}

function toolLabel(name) {
  if (typeof name !== 'string') return 'tool';
  if (KNOWN_TOOLS.has(name)) return name;
  if (name.startsWith('mcp__')) return 'MCP';
  return 'tool';
}

function n(v) {
  return typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0;
}

/** Sum of output tokens generated in the rolling window — safe, no content. */
function tokenRate() {
  const cutoff = Date.now() - TOKEN_WINDOW_MS;
  tokenHistory = tokenHistory.filter(x => x.t >= cutoff);
  const sum = tokenHistory.reduce((a, x) => a + x.out, 0);
  return Math.round(sum / (TOKEN_WINDOW_MS / 1000));
}

function emit(type, data) {
  if (clients.size === 0) return;
  const payload = `event: ${type}\ndata: ${JSON.stringify(Object.assign({ ts: Date.now() }, data))}\n\n`;
  for (const res of clients) {
    if (res.writableLength > 64 * 1024) continue; // slow consumer: drop rather than stall
    try { res.write(payload); } catch (_) { clients.delete(res); }
  }
  eventCount++;
}

function touch(sessionId, sub) {
  const id = shortId(sessionId);
  const prev = sessions.get(id);
  sessions.set(id, { lastSeen: Date.now(), sub: sub || (prev && prev.sub) || false });
}

function handleUsage(sessionId, usage) {
  if (!usage || typeof usage !== 'object') return;
  const id = shortId(sessionId);
  const prev = tokenTotals.get(id) || { out: 0, in: 0, cacheRead: 0, cacheCreate: 0 };
  const out = n(usage.output_tokens);
  const delta = Math.max(0, out - prev.out);

  tokenTotals.set(id, {
    out,
    in: n(usage.input_tokens),
    cacheRead: n(usage.cache_read_input_tokens),
    cacheCreate: n(usage.cache_creation_input_tokens)
  });

  if (delta > 0) {
    tokenHistory.push({ t: Date.now(), out: delta });
    if (tokenHistory.length > MAX_QUEUE_LINES) tokenHistory.splice(0, tokenHistory.length - MAX_QUEUE_LINES);
    emit('usage', { out: delta, total: out, rate: tokenRate(), session: id });
  }
}

function handleLine(line, filepath) {
  if (!line || line.charCodeAt(0) !== 0x7b) return; // '{'
  let rec;
  try { rec = JSON.parse(line); } catch (_) { return; }
  if (!rec || typeof rec !== 'object') return;

  const sessionId = rec.sessionId || path.basename(filepath, '.jsonl');
  const sub = rec.isSidechain === true;
  touch(sessionId, sub);

  const msg = rec.message;
  const role = msg && msg.role ? msg.role : rec.type;

  if (role === 'assistant' && msg && Array.isArray(msg.content)) {
    for (const block of msg.content) {
      if (!block || typeof block !== 'object') continue;
      if (block.type === 'tool_use') {
        if (block.id && block.name) toolNames.set(String(block.id), toolLabel(block.name));
        emit('tool.use', { tool: toolLabel(block.name), session: shortId(sessionId), sub });
      }
    }
    handleUsage(sessionId, msg.usage);
  }

  if (role === 'user' && msg && Array.isArray(msg.content)) {
    for (const block of msg.content) {
      if (!block || block.type !== 'tool_result') continue;
      const key = block.tool_use_id ? String(block.tool_use_id) : '';
      const tool = toolNames.get(key) || 'tool';
      const ok = block.is_error !== true;
      emit('tool.result', { tool, ok, session: shortId(sessionId), sub });
      if (key) toolNames.delete(key);
    }
  }
}

/** Scan a project folder and one level of subfolders (older subagent layout). */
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
  for (const d of dirs) {
    if (d.isDirectory()) await scanFolder(path.join(PROJECTS_DIR, d.name), 1, out);
  }
  return out;
}

async function pollOnce() {
  const found = await discoverFiles();
  const seen = new Set(found);

  for (const [p, st] of files) {
    if (!seen.has(p)) {
      try { await st.handle.close(); } catch (_) {}
      files.delete(p);
    }
  }

  for (const p of found) {
    let st = files.get(p);
    try {
      const stat = await fsp.stat(p);
      if (!st) {
        // Cold start: mark the current end-of-file and emit NOTHING from
        // history. Only lines appended from now on are real-time events.
        st = { size: stat.size, partial: '', decoder: new StringDecoder('utf8'), handle: await fsp.open(p, 'r') };
        files.set(p, st);
        continue;
      }
      if (stat.size < st.size) { // rotated / truncated: skip old content again
        st.size = stat.size;
        st.partial = '';
        st.decoder = new StringDecoder('utf8');
        continue;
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
        const line = st.partial.slice(0, nl);
        st.partial = st.partial.slice(nl + 1);
        processed++;
        handleLine(line, p);
        nl = st.partial.indexOf('\n');
      }
    } catch (_) {
      // A file may be mid-write or deleted between stat and read; retry next tick.
    }
  }
}

let polling = false;
async function poll() {
  if (polling) return;
  polling = true;
  try { await pollOnce(); } catch (_) {} finally { polling = false; }
}

function snapshot() {
  const now = Date.now();
  const active = [];
  for (const [id, s] of sessions) {
    if (now - s.lastSeen < SESSION_IDLE_MS) active.push({ id, sub: !!s.sub });
    else sessions.delete(id);
  }
  emit('agents.snapshot', { count: active.length, agents: active.slice(0, 24), rate: tokenRate() });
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
    res.write(`event: status\ndata: ${JSON.stringify({ ok: true, files: files.size, projects: PROJECTS_DIR })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    req.on('error', () => clients.delete(res));
    return;
  }

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({
      ok: true,
      projects: PROJECTS_DIR,
      watchedFiles: files.size,
      activeSessions: sessions.size,
      clients: clients.size,
      eventsEmitted: eventCount,
      tokensPerSec: tokenRate()
    }, null, 2));
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found. Try /events or /health.');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[agent-bridge] metadata-only SSE on http://127.0.0.1:${PORT}/events`);
  console.log(`[agent-bridge] watching ${PROJECTS_DIR} (read-only)`);
  poll();
  setInterval(poll, POLL_MS);
  setInterval(snapshot, SNAPSHOT_MS);
  setInterval(() => {
    for (const res of clients) {
      try { res.write(': keepalive\n\n'); } catch (_) { clients.delete(res); }
    }
  }, KEEPALIVE_MS);
});

function shutdown() {
  console.log('[agent-bridge] closing…');
  for (const res of clients) { try { res.end(); } catch (_) {} }
  for (const st of files.values()) { try { st.handle.close(); } catch (_) {} }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
