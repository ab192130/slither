/**
 * SLITHER — AGENT LINK (browser / Tauri client)
 * ------------------------------------------------------------------
 * Two transports, one shared event pipeline:
 *   1. Browser  → SSE from bridge.js on localhost:8787
 *   2. Tauri    → invoke('agent_snapshot') polled from the Rust backend
 *
 * Both carry METADATA ONLY. No prompt text, code or file paths ever
 * reach this file. If neither transport is available the game keeps
 * working in classic attract mode.
 */

(function () {
  'use strict';

  const DEFAULT_URL = 'http://127.0.0.1:8787/events';
  const params = new URLSearchParams(window.location.search);
  const URL_OVERRIDE = params.get('agentBridge');
  const STORAGE_KEY = 'slither_agent_feed';
  const FEED_LIMIT = 4;
  // Detected lazily at boot: view bundles load after this classic script.
  function transportKind() {
    const bridge = window.__AGENT_BRIDGE__;
    if (bridge && bridge.kind === 'electrobun' && typeof bridge.invoke === 'function') return 'electrobun';
    if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') return 'tauri';
    return 'sse';
  }

  // Tool → arena signal colour. Also used by game.js when spawning motes.
  const TOOL_COLORS = {
    Read: '#38bdf8',
    Write: '#a3e635',
    Edit: '#a3e635',
    MultiEdit: '#a3e635',
    Bash: '#f59e0b',
    Grep: '#c084fc',
    Glob: '#c084fc',
    WebFetch: '#22d3ee',
    WebSearch: '#22d3ee',
    Task: '#f472b6',
    Agent: '#f472b6',
    Skill: '#e879f9',
    TodoWrite: '#94a3b8',
    MCP: '#67e8f9',
    tool: '#e4e4e7'
  };

  const state = {
    connected: false,
    transport: 'auto',
    agents: [],
    agentCount: 0,
    tokensPerSec: 0,
    toolTotal: 0,
    failTotal: 0,
    lastEvent: null,
    history: []
  };

  const listeners = new Map();
  let source = null;
  let panel = null;
  let visible = true;
  let dirty = true;
  let reconnectTimer = null;
  let tauriTimer = null;

  try { visible = localStorage.getItem(STORAGE_KEY) !== '0'; } catch (_) {}

  function endpoint() {
    if (URL_OVERRIDE) return URL_OVERRIDE;
    try { return localStorage.getItem('slither_agent_url') || DEFAULT_URL; } catch (_) { return DEFAULT_URL; }
  }

  function on(type, fn) {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
    return () => listeners.get(type).delete(fn);
  }

  function dispatch(type, data) {
    const set = listeners.get(type);
    if (set) for (const fn of set) {
      try { fn(data); } catch (_) {}
    }
  }

  /** Single pipeline for events coming from SSE or from the Rust snapshot. */
  function handle(type, data) {
    if (!data) return;
    switch (type) {
      case 'status':
        state.connected = !!data.connected;
        dirty = true;
        dispatch('status', data);
        break;

      case 'tool.use':
        state.lastEvent = data;
        pushHistory({ tool: data.tool || 'tool', session: data.session, ok: true, ts: data.ts });
        dispatch('tool.use', data);
        break;

      case 'tool.result':
        state.lastEvent = data;
        state.toolTotal++;
        if (data.ok === false) state.failTotal++;
        pushHistory({ tool: data.tool || 'tool', session: data.session, ok: data.ok !== false, ts: data.ts });
        dispatch('tool.result', data);
        break;

      case 'usage':
        state.tokensPerSec = data.rate || 0;
        dirty = true;
        dispatch('usage', data);
        break;

      case 'agents.snapshot':
        state.agents = data.agents || [];
        state.agentCount = data.count || 0;
        state.tokensPerSec = data.rate || 0;
        dirty = true;
        dispatch('agents.snapshot', data);
        break;
    }
  }

  function shortTime(ts) {
    const d = new Date(ts || Date.now());
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  }

  function buildPanel() {
    if (panel && document.getElementById('agent-feed')) return;
    panel = document.getElementById('agent-feed');
    if (!panel) {
      panel = document.createElement('aside');
      panel.id = 'agent-feed';
      panel.className = 'agent-feed';
      panel.setAttribute('aria-label', 'Claude Code agent telemetry');
      panel.innerHTML = `
        <div class="af-head">
          <span class="af-dot" aria-hidden="true"></span>
          <span class="af-title">NEURAL LINK</span>
          <span class="af-state" id="af-state">OFFLINE</span>
          <kbd class="af-key">G</kbd>
        </div>
        <div class="af-metrics">
          <span class="af-metric"><i>AGENTS</i><b id="af-agents">00</b></span>
          <span class="af-metric"><i>TOK/s</i><b id="af-rate">0</b></span>
          <span class="af-metric"><i>TOOLS</i><b id="af-tools">0</b></span>
        </div>
        <div class="af-log" id="af-log" aria-live="off"></div>`;
      const wrapper = document.getElementById('canvas-wrapper') || document.body;
      wrapper.appendChild(panel);
    }
    applyVisibility();
  }

  function applyVisibility() {
    if (!panel) return;
    panel.classList.toggle('is-hidden', !visible);
  }

  function toggle() {
    visible = !visible;
    applyVisibility();
    try { localStorage.setItem(STORAGE_KEY, visible ? '1' : '0'); } catch (_) {}
  }

  function render() {
    if (!panel || !dirty) return;
    dirty = false;

    const stateEl = document.getElementById('af-state');
    const agentsEl = document.getElementById('af-agents');
    const rateEl = document.getElementById('af-rate');
    const toolsEl = document.getElementById('af-tools');
    const logEl = document.getElementById('af-log');
    if (!stateEl || !agentsEl || !rateEl || !toolsEl || !logEl) return;

    panel.classList.toggle('is-online', state.connected);
    const label = state.transport === 'tauri' || state.transport === 'electrobun' ? 'DESKTOP' : 'LIVE';
    stateEl.textContent = state.connected ? label : 'OFFLINE';
    agentsEl.textContent = String(state.agentCount).padStart(2, '0');
    rateEl.textContent = String(state.tokensPerSec);
    toolsEl.textContent = String(state.toolTotal);

    const rows = state.history.slice(0, FEED_LIMIT).map(ev => {
      const color = TOOL_COLORS[ev.tool] || TOOL_COLORS.tool;
      const mark = ev.ok === false ? '!' : ev.kind === 'agent' ? '+' : '›';
      const cls = ev.ok === false ? 'af-row af-row--bad' : (ev.kind === 'agent' ? 'af-row af-row--agent' : 'af-row');
      return `<div class="${cls}"><span class="af-mark" style="color:${color}">${mark}</span>` +
        `<span class="af-tool">${escapeHtml(ev.tool)}</span>` +
        `<span class="af-sid">${escapeHtml(ev.session || '-')}</span>` +
        `<time>${shortTime(ev.ts)}</time></div>`;
    });
    logEl.innerHTML = rows.join('') || '<div class="af-empty">agent Hadisəsi gözlənilir…</div>';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function pushHistory(ev) {
    state.history.unshift(ev);
    if (state.history.length > FEED_LIMIT * 3) state.history.length = FEED_LIMIT * 3;
    dirty = true;
  }

  function connectSse() {
    if (typeof EventSource === 'undefined') return;
    if (source) { try { source.close(); } catch (_) {} }
    try { source = new EventSource(endpoint()); } catch (_) { return; }

    source.addEventListener('open', () => {
      if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
      handle('status', { connected: true });
    });

    source.addEventListener('error', () => {
      handle('status', { connected: false });
      state.agentCount = 0;
      state.tokensPerSec = 0;
      dirty = true;
      if (!reconnectTimer) reconnectTimer = setTimeout(() => { reconnectTimer = null; connectSse(); }, 8000);
    });

    const bind = (type) => source.addEventListener(type, (e) => {
      let data = {};
      try { data = JSON.parse(e.data || '{}'); } catch (_) { return; }
      handle(type, type === 'status' ? { connected: !!data.ok, data } : data);
    });
    ['status', 'tool.use', 'tool.result', 'usage', 'agents.snapshot'].forEach(bind);
  }

  function connectTauri() {
    if (tauriTimer) clearInterval(tauriTimer);
    const invoke = window.__TAURI_INTERNALS__.invoke;

    const tick = async () => {
      try {
        const snap = await invoke('agent_snapshot');
        handle('status', { connected: snap.connected !== false });
        handle('agents.snapshot', snap);
        const events = snap.events || [];
        for (const ev of events) handle(ev.type, ev.data);
      } catch (_) {
        handle('status', { connected: false });
      }
    };
    tick();
    tauriTimer = setInterval(tick, 500);
  }

  function connectElectrobun() {
    if (tauriTimer) clearInterval(tauriTimer);
    const bridge = window.__AGENT_BRIDGE__;
    const tick = async () => {
      try {
        const snap = await bridge.invoke();
        handle('status', { connected: snap.connected !== false });
        handle('agents.snapshot', snap);
        for (const ev of (snap.events || [])) handle(ev.type, ev.data);
      } catch (_) {
        handle('status', { connected: false });
      }
    };
    tick();
    tauriTimer = setInterval(tick, 500);
  }

  function connect() {
    if (state.transport === 'electrobun') connectElectrobun();
    else if (state.transport === 'tauri') connectTauri();
    else connectSse();
  }

  function boot() {
    state.transport = transportKind();
    buildPanel();
    connect();
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyG' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = document.activeElement && document.activeElement.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        toggle();
      }
    });
    const raf = () => { render(); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.AgentLink = {
    on,
    off: (type, fn) => { const s = listeners.get(type); if (s) s.delete(fn); },
    toggle,
    state,
    TOOL_COLORS,
    transport: state.transport,
    get url() {
      if (state.transport === 'electrobun') return 'electrobun://agent_snapshot';
      if (state.transport === 'tauri') return 'tauri://agent_snapshot';
      return endpoint();
    },
    reconnect: connect
  };
})();
