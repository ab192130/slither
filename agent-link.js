/**
 * SLITHER — AGENT LINK (browser / Tauri / Electrobun client)
 * ------------------------------------------------------------------
 * Reads a persistent session registry, not just a live event stream:
 * every Claude session stays visible as AKTİV / GÖZLƏYİR / BİTDİ,
 * with its real name and project. METADATA ONLY — no prompts or code.
 */

(function () {
  'use strict';

  const DEFAULT_URL = 'http://127.0.0.1:8787/events';
  const params = new URLSearchParams(window.location.search);
  const URL_OVERRIDE = params.get('agentBridge');
  const STORAGE_KEY = 'slither_agent_feed_v2';
  const SESSION_LIMIT = 4;
  const EVENT_LIMIT = 3;

  function transportKind() {
    const bridge = window.__AGENT_BRIDGE__;
    if (bridge && bridge.kind === 'electrobun' && typeof bridge.invoke === 'function') return 'electrobun';
    if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') return 'tauri';
    return 'sse';
  }

  const TOOL_COLORS = {
    Read: '#38bdf8', Write: '#a3e635', Edit: '#a3e635', MultiEdit: '#a3e635',
    Bash: '#f59e0b', Grep: '#c084fc', Glob: '#c084fc', WebFetch: '#22d3ee',
    WebSearch: '#22d3ee', Task: '#f472b6', Agent: '#f472b6', Skill: '#e879f9',
    TodoWrite: '#94a3b8', MCP: '#67e8f9', tool: '#e4e4e7'
  };

  const PHASE = {
    start: { label: 'BAŞLADI', mark: '+', color: '#67e8f9' },
    active: { label: 'İŞLƏYİR', mark: '●', color: '#a3e635' },
    idle: { label: 'GÖZLƏYİR', mark: '○', color: '#94a3b8' },
    fault: { label: 'XƏTA', mark: '!', color: '#f87171' },
    done: { label: 'BİTDİ', mark: '✓', color: '#fbbf24' }
  };

  const GLOBAL = {
    offline: { text: 'BAĞLANTI YOXDUR', mark: '○' },
    idle: { text: 'AGENT YOXDUR', mark: '○' },
    work: { text: 'AGENT İŞLƏYİR', mark: '●' },
    waiting: { text: 'SESSİYA AÇIQ · GÖZLƏYİR', mark: '○' },
    done: { text: 'SESSİYA BİTDİ', mark: '✓' }
  };

  const state = {
    connected: false,
    transport: 'auto',
    agentCount: 0,
    idleCount: 0,
    doneCount: 0,
    total: 0,
    tokensPerSec: 0,
    toolTotal: 0,
    failTotal: 0,
    lastEvent: null,
    globalPhase: 'idle',
    globalPhaseAt: Date.now(),
    sessions: new Map(),
    history: []
  };

  const listeners = new Map();
  let source = null;
  let panel = null;
  let visible = true;
  let dirty = true;
  let reconnectTimer = null;
  let pollTimer = null;
  let lastSessionsHtml = '';
  let lastLogHtml = '';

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
    if (set) for (const fn of set) { try { fn(data); } catch (_) {} }
  }

  function setGlobalPhase(phase) {
    if (state.globalPhase === phase) return;
    state.globalPhase = phase;
    state.globalPhaseAt = Date.now();
    dirty = true;
  }

  function refreshGlobalPhase() {
    if (!state.connected) return setGlobalPhase('offline');
    if (state.agentCount > 0) return setGlobalPhase('work');
    if (state.idleCount > 0) return setGlobalPhase('waiting');
    if (state.doneCount > 0) return setGlobalPhase('done');
    setGlobalPhase('idle');
  }

  function getSession(id, meta) {
    const key = String(id || 'unknown');
    let s = state.sessions.get(key);
    if (!s) {
      s = { id: key, name: key, project: '', status: 'idle', sub: false,
        startedAt: Date.now(), lastSeenAt: Date.now(), endedAt: 0, tools: 0, faults: 0 };
      state.sessions.set(key, s);
    }
    if (meta) {
      if (meta.name) s.name = meta.name;
      if (meta.project) s.project = meta.project;
      if (typeof meta.sub === 'boolean') s.sub = meta.sub;
    }
    return s;
  }

  function pushHistory(label, detail, phase, ts) {
    state.history.unshift({ label, detail, phase, ts: ts || Date.now() });
    if (state.history.length > EVENT_LIMIT * 4) state.history.length = EVENT_LIMIT * 4;
    dirty = true;
  }

  function handle(type, data) {
    if (!data) return;
    switch (type) {
      case 'status':
        state.connected = !!data.connected;
        refreshGlobalPhase();
        dirty = true;
        dispatch('status', data);
        break;

      case 'session.start': {
        const s = getSession(data.session, data);
        s.status = 'start';
        s.startedAt = Date.now();
        s.lastSeenAt = Date.now();
        pushHistory(PHASE.start.label, data.name || s.name, 'start', data.ts);
        refreshGlobalPhase();
        dispatch('session.start', data);
        break;
      }

      case 'session.end': {
        const s = getSession(data.session, data);
        s.status = 'done';
        s.endedAt = Date.now();
        pushHistory(PHASE.done.label, data.name || s.name, 'done', data.ts);
        refreshGlobalPhase();
        dispatch('session.end', data);
        break;
      }

      case 'tool.use': {
        const s = getSession(data.session, data);
        s.status = 'active';
        s.lastSeenAt = Date.now();
        s.tools++;
        state.lastEvent = data;
        dispatch('tool.use', data);
        break;
      }

      case 'tool.result': {
        const s = getSession(data.session, data);
        const ok = data.ok !== false;
        s.status = ok ? 'active' : 'fault';
        s.lastSeenAt = Date.now();
        s.tools++;
        if (!ok) s.faults++;
        state.lastEvent = data;
        state.toolTotal++;
        if (!ok) state.failTotal++;
        pushHistory(data.tool || 'tool', (ok ? '✓ ' : '✕ ') + (data.name || s.name), ok ? 'active' : 'fault', data.ts);
        refreshGlobalPhase();
        dispatch('tool.result', data);
        break;
      }

      case 'usage':
        state.tokensPerSec = data.rate || 0;
        dirty = true;
        dispatch('usage', data);
        break;

      case 'agents.snapshot': {
        state.agentCount = data.count || 0;
        state.idleCount = data.idleCount || 0;
        state.doneCount = data.doneCount || 0;
        state.total = data.total || 0;
        state.tokensPerSec = data.rate || 0;

        const seen = new Set();
        for (const a of (data.agents || [])) {
          const s = getSession(a.id, a);
          seen.add(s.id);
          // Snapshot status is authoritative — it comes from the registry.
          s.status = a.status || s.status;
          s.tools = a.tools || 0;
          s.faults = a.faults || 0;
          s.lastSeenAt = Date.now() - (a.lastSeen || 0);
          s.endedAt = a.status === 'done' ? Date.now() - (a.endedAt || 0) : 0;
        }
        // A session missing from the registry was closed externally.
        for (const [id, s] of state.sessions) {
          if (!seen.has(id) && s.status !== 'done') {
            s.status = 'done';
            s.endedAt = Date.now();
          }
        }
        refreshGlobalPhase();
        dirty = true;
        dispatch('agents.snapshot', data);
        break;
      }
    }
  }

  function shortTime(ts) {
    const d = new Date(ts || Date.now());
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function age(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function buildPanel() {
    if (panel && document.getElementById('agent-feed')) return;
    panel = document.getElementById('agent-feed');
    if (!panel) {
      panel = document.createElement('aside');
      panel.id = 'agent-feed';
      panel.className = 'agent-feed';
      panel.setAttribute('aria-label', 'Claude Code session registry');
      panel.innerHTML = `
        <div class="af-head">
          <span class="af-dot" aria-hidden="true"></span>
          <span class="af-title">NEURAL LINK</span>
          <span class="af-conn" id="af-conn">OFFLINE</span>
          <kbd class="af-key">G</kbd>
        </div>
        <div class="af-phase" id="af-phase">
          <span class="af-phase-mark" id="af-phase-mark">○</span>
          <span class="af-phase-label" id="af-phase-label">AGENT YOXDUR</span>
          <span class="af-phase-age" id="af-phase-age"></span>
        </div>
        <div class="af-section" id="af-section-sessions">
          <div class="af-section-title">SESSİYA REYESTRİ</div>
          <div class="af-sessions" id="af-sessions"></div>
        </div>
        <div class="af-metrics">
          <span class="af-metric"><i>ÜMUMİ</i><b id="af-total">0</b></span>
          <span class="af-metric"><i>AKTİV</i><b id="af-agents">0</b></span>
          <span class="af-metric"><i>GÖZL.</i><b id="af-idle">0</b></span>
          <span class="af-metric"><i>BİTİB</i><b id="af-done">0</b></span>
        </div>
        <div class="af-section" id="af-section-log">
          <div class="af-section-title">HADİSƏ LENTİ</div>
          <div class="af-log" id="af-log" aria-live="off"></div>
        </div>`;
      const rail = document.getElementById('left-rail');
      const wrapper = rail || document.getElementById('canvas-wrapper') || document.body;
      wrapper.appendChild(panel);
    }
    applyVisibility();
  }

  function applyVisibility() {
    if (panel) panel.classList.toggle('is-hidden', !visible);
    const sidebar = document.getElementById('left-sidebar');
    if (sidebar) sidebar.classList.toggle('is-collapsed', !visible);
  }
  function toggle() {
    visible = !visible;
    applyVisibility();
    try { localStorage.setItem(STORAGE_KEY, visible ? '1' : '0'); } catch (_) {}
  }

  function render() {
    if (!panel || !dirty) return;
    dirty = false;

    const connEl = document.getElementById('af-conn');
    const phaseLabel = document.getElementById('af-phase-label');
    const phaseMark = document.getElementById('af-phase-mark');
    const phaseAge = document.getElementById('af-phase-age');
    const sessionsEl = document.getElementById('af-sessions');
    const logEl = document.getElementById('af-log');
    if (!connEl || !phaseLabel || !sessionsEl || !logEl) return;

    panel.classList.toggle('is-online', state.connected);
    panel.dataset.phase = state.globalPhase;
    connEl.textContent = !state.connected ? 'OFFLINE' : (state.transport === 'sse' ? 'LIVE' : 'DESKTOP');

    const g = GLOBAL[state.globalPhase] || GLOBAL.idle;
    phaseLabel.textContent = g.text;
    phaseMark.textContent = g.mark;
    phaseAge.textContent = state.globalPhase === 'idle' ? '' : age(Date.now() - state.globalPhaseAt);

    const rank = { active: 0, start: 0, fault: 0, idle: 1, done: 2 };
    const ordered = [...state.sessions.values()].sort((a, b) =>
      (rank[a.status] ?? 3) - (rank[b.status] ?? 3) || b.lastSeenAt - a.lastSeenAt
    );
    const shown = ordered.slice(0, SESSION_LIMIT);
    const sessionsHtml = shown.length ? shown.map(s => {
      const p = PHASE[s.status] || PHASE.idle;
      const energy = s.status === 'active' || s.status === 'fault'
        ? Math.max(0, 1 - (Date.now() - s.lastSeenAt) / 9000) : 0;
      const ageText = s.status === 'done' ? age(Date.now() - s.endedAt) : age(Date.now() - s.lastSeenAt);
      return `<div class="af-session is-${s.status}" style="--af-color:${p.color}">` +
        `<span class="af-sp" aria-hidden="true">${p.mark}</span>` +
        `<div class="af-sess-main">` +
          `<div class="af-sess-line">` +
            `<span class="af-name">${escapeHtml(s.name)}${s.sub ? '·' : ''}</span>` +
            `<span class="af-ph">${p.label}</span>` +
            `<span class="af-age">${ageText}</span>` +
          `</div>` +
          (s.project ? `<div class="af-project">${escapeHtml(s.project)}</div>` : '') +
          `<span class="af-meter"><i style="width:${Math.round(energy * 100)}%"></i></span>` +
        `</div></div>`;
    }).join('') + (ordered.length > shown.length
      ? `<div class="af-more">+${ordered.length - shown.length} sessiya daha</div>` : '')
      : '<div class="af-empty">Hələ sessiya qeydə alınmayıb</div>';
    if (sessionsHtml !== lastSessionsHtml) {
      sessionsEl.innerHTML = sessionsHtml;
      lastSessionsHtml = sessionsHtml;
    }

    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el && el.textContent !== String(v)) el.textContent = String(v);
    };
    set('af-total', state.total || state.sessions.size);
    set('af-agents', state.agentCount);
    set('af-idle', state.idleCount);
    set('af-done', state.doneCount);

    const rows = state.history.slice(0, EVENT_LIMIT).map(ev => {
      const p = PHASE[ev.phase] || PHASE.active;
      return `<div class="af-ev is-${ev.phase}">` +
        `<span class="af-ev-mark" style="color:${p.color}">${p.mark}</span>` +
        `<span class="af-ev-label">${escapeHtml(ev.label)}</span>` +
        `<span class="af-ev-detail">${escapeHtml(ev.detail || '')}</span>` +
        `<time>${shortTime(ev.ts)}</time></div>`;
    });
    const logHtml = rows.join('') || '<div class="af-empty">Hadisələr burada görünəcək</div>';
    if (logHtml !== lastLogHtml) {
      logEl.innerHTML = logHtml;
      lastLogHtml = logHtml;
    }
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
      state.agentCount = state.idleCount = state.doneCount = state.total = 0;
      dirty = true;
      if (!reconnectTimer) reconnectTimer = setTimeout(() => { reconnectTimer = null; connectSse(); }, 8000);
    });
    const bind = (type) => source.addEventListener(type, (e) => {
      let data = {};
      try { data = JSON.parse(e.data || '{}'); } catch (_) { return; }
      handle(type, type === 'status' ? { connected: !!data.ok, data } : data);
    });
    ['status', 'session.start', 'session.end', 'tool.use', 'tool.result', 'usage', 'agents.snapshot'].forEach(bind);
  }

  function pollBridge(invoke) {
    const tick = async () => {
      try {
        const snap = await invoke();
        handle('status', { connected: snap.connected !== false });
        handle('agents.snapshot', snap);
        for (const ev of (snap.events || [])) handle(ev.type, ev.data);
      } catch (_) { handle('status', { connected: false }); }
    };
    tick();
    pollTimer = setInterval(tick, 500);
  }

  function connectTauri() {
    if (pollTimer) clearInterval(pollTimer);
    pollBridge(() => window.__TAURI_INTERNALS__.invoke('agent_snapshot'));
  }
  function connectElectrobun() {
    if (pollTimer) clearInterval(pollTimer);
    pollBridge(() => window.__AGENT_BRIDGE__.invoke());
  }
  function connect() {
    if (state.transport === 'electrobun') connectElectrobun();
    else if (state.transport === 'tauri') connectTauri();
    else connectSse();
  }

  function boot() {
    state.transport = transportKind();
    buildPanel();
    const sidebar = document.getElementById('left-sidebar');
    if (sidebar) sidebar.querySelectorAll('[data-ide-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.ideAction;
        if (action === 'toggle') { toggle(); return; }
        if (!visible) toggle();
        requestAnimationFrame(() => {
          const target = document.getElementById(action === 'sessions' ? 'af-section-sessions' : 'af-section-log');
          if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
        });
      });
    });
    connect();
    setInterval(() => { refreshGlobalPhase(); dirty = true; }, 250);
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
    PHASE,
    transport: state.transport,
    get url() {
      if (state.transport === 'electrobun') return 'electrobun://agent_snapshot';
      if (state.transport === 'tauri') return 'tauri://agent_snapshot';
      return endpoint();
    },
    reconnect: connect
  };
})();
