/**
 * SLITHER — AGENT LINK (browser / Tauri / Electrobun client)
 * ------------------------------------------------------------------
 * Reads a persistent session registry, not just a live event stream:
 * every local agent session (Claude, OpenCode or Codex) stays visible as
 * working / waiting / done, with its real name and project.
 * METADATA ONLY — no prompts or code.
 *
 * Sidebar layout (top → bottom):
 *   header        NEURAL LINK + connection dot
 *   status        one sentence + segmented bar (replaces banner + counters)
 *   registry      sessions grouped by phase, scrolls, fills the height
 *   recent        last few events, pinned to the bottom
 *
 * Each session owns ONE identity hue (hashed from its id). The same hue
 * marks its sidebar row, its rival ribbon and its arena label. Phase is
 * encoded by glyph shape, never by hue.
 */

(function () {
  'use strict';

  const DEFAULT_URL = 'http://127.0.0.1:8787/events';
  const params = new URLSearchParams(window.location.search);
  const URL_OVERRIDE = params.get('agentBridge');
  // Shell-wide settings: the agent panel is the same for every game.
  const store = window.HubStorage.shell;
  const STORAGE_KEY = 'agent.visible';
  const DONE_OPEN_KEY = 'agent.doneOpen';
  const EVENT_LIMIT = 5;

  function transportKind() {
    const bridge = window.__AGENT_BRIDGE__;
    if (bridge && bridge.kind === 'electrobun' && typeof bridge.invoke === 'function') return 'electrobun';
    if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') return 'tauri';
    return 'sse';
  }

  // Tool hues live on arena motes only — never in the sidebar.
  const TOOL_COLORS = {
    Read: '#38bdf8', Write: '#a3e635', Edit: '#a3e635', MultiEdit: '#a3e635',
    Bash: '#f59e0b', PowerShell: '#f59e0b', Grep: '#c084fc', Glob: '#c084fc', WebFetch: '#22d3ee',
    WebSearch: '#22d3ee', Task: '#f472b6', Agent: '#f472b6', Skill: '#e879f9',
    TodoWrite: '#94a3b8', MCP: '#67e8f9', tool: '#e4e4e7',
    // Lowercase (OpenCode) and snake_case (Codex) aliases, in case a bridge
    // older than this client sends a raw tool name.
    read: '#38bdf8', read_file: '#38bdf8', view_image: '#38bdf8',
    write: '#a3e635', edit: '#a3e635', apply_patch: '#a3e635',
    bash: '#f59e0b', shell: '#f59e0b', shell_command: '#f59e0b',
    exec_command: '#f59e0b', write_stdin: '#f59e0b',
    grep: '#c084fc', glob: '#c084fc', list: '#c084fc',
    webfetch: '#22d3ee', websearch: '#22d3ee', agent: '#f472b6', task: '#f472b6'
  };

  // What a session is doing, read from the tools it calls. Roles are
  // game-agnostic: each game decides how to show them.
  const ROLE_BY_TOOL = {
    Read: 'scout', Grep: 'scout', Glob: 'scout',
    Edit: 'builder', Write: 'builder', MultiEdit: 'builder', NotebookEdit: 'builder',
    Bash: 'runner', PowerShell: 'runner', BashOutput: 'runner', KillShell: 'runner',
    WebFetch: 'voyager', WebSearch: 'voyager',
    Agent: 'conductor', Task: 'conductor',
    read: 'scout', read_file: 'scout', grep: 'scout', glob: 'scout', list: 'scout',
    write: 'builder', edit: 'builder', apply_patch: 'builder',
    bash: 'runner', shell: 'runner', shell_command: 'runner', exec_command: 'runner', write_stdin: 'runner',
    webfetch: 'voyager', websearch: 'voyager', agent: 'conductor', task: 'conductor'
  };
  const ROLE_WINDOW = 8;      // recent tool calls that count
  const ROLE_FIRST = 2;       // calls of one kind that give a first role
  const ROLE_SWITCH = 5;      // calls of one kind that replace the role
  const CONDUCT_MS = 20000;   // a delegation stays visible at least this long
  // Successful tool calls a session needs for levels 2 and 3, counted while
  // the app is open.
  const LEVEL_AT = [10, 30];

  // Provider labels are proper nouns: no translation needed. The short form
  // is a compact badge in the registry row and on the arena ribbon.
  const PROVIDERS = {
    claude: { label: 'Claude Code', short: 'CL' },
    opencode: { label: 'OpenCode', short: 'OC' },
    codex: { label: 'Codex', short: 'CX' }
  };
  function providerOf(id) {
    const s = state.sessions.get(String(id || ''));
    return (s && s.source) || 'claude';
  }

  // Session identity palette: six hues chosen to stay distinct as 8px dots
  // on near-black. Red is reserved for faults, amber for the player.
  const IDENTITY = ['#22d3ee', '#a3e635', '#f472b6', '#a78bfa', '#60a5fa', '#fde047'];
  const FAULT_COLOR = '#f87171';
  const assigned = new Map();

  function hashIndex(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % IDENTITY.length;
  }

  // A session keeps its hue for the life of the app. A new session starts
  // from its hashed slot and probes for a hue no open session is using, so
  // up to six open sessions never share a colour.
  function colorFor(id) {
    const key = String(id || '');
    if (assigned.has(key)) return assigned.get(key);
    const inUse = new Set();
    for (const [sid, c] of assigned) {
      const s = state.sessions.get(sid);
      if (!s || s.status !== 'done') inUse.add(c);
    }
    const start = hashIndex(key);
    let color = IDENTITY[start];
    for (let i = 0; i < IDENTITY.length; i++) {
      const c = IDENTITY[(start + i) % IDENTITY.length];
      if (!inUse.has(c)) { color = c; break; }
    }
    assigned.set(key, color);
    return color;
  }

  // Session names end in their unique suffix (boriaui-df / boriaui-e6), so
  // shorten from the middle and keep the tail.
  function shortName(name) {
    const n = String(name || '');
    return n.length > 11 ? n.slice(0, 6) + '…' + n.slice(-4) : n;
  }

  // Kept for backward compatibility with game.js consumers.
  const PHASE = {
    start: { label: 'start', mark: '+', color: '#67e8f9' },
    active: { label: 'active', mark: '●', color: '#a3e635' },
    idle: { label: 'idle', mark: '○', color: '#94a3b8' },
    fault: { label: 'fault', mark: '!', color: FAULT_COLOR },
    done: { label: 'done', mark: '✓', color: '#fbbf24' }
  };

  const STRINGS = {
    az: {
      groupWork: 'İŞLƏYİR', groupIdle: 'GÖZLƏYİR', groupDone: 'BİTDİ',
      work: 'işləyir', idle: 'gözləyir', done: 'bitdi',
      offline: 'Bridge bağlı deyil', retry: 'Yenidən qoş',
      none: 'Hələ agent sessiyası yoxdur',
      noneHint: 'Claude, OpenCode və ya Codex-də sessiya açanda burada görünəcək.',
      offlineNone: 'Bridge qoşulmayıb',
      offlineHint: 'Terminalda node bridge.js işlət. Panel özü qoşulacaq.',
      recent: 'SON HADİSƏLƏR', logEmpty: 'Hadisə yoxdur',
      started: 'başladı', ended: 'bitdi',
      tools: 'alət', faults: 'xəta',
      online: 'Qoşulub', offlineDot: 'Qoşulmayıb',
      toggle: 'Agent paneli'
    },
    en: {
      groupWork: 'WORKING', groupIdle: 'WAITING', groupDone: 'DONE',
      work: 'working', idle: 'waiting', done: 'done',
      offline: 'Bridge offline', retry: 'Reconnect',
      none: 'No agent sessions yet',
      noneHint: 'Open a session in Claude, OpenCode or Codex and it shows up here.',
      offlineNone: 'Bridge not connected',
      offlineHint: 'Run node bridge.js in a terminal. The panel connects on its own.',
      recent: 'RECENT', logEmpty: 'No events yet',
      started: 'started', ended: 'finished',
      tools: 'tools', faults: 'faults',
      online: 'Connected', offlineDot: 'Not connected',
      toggle: 'Agent panel'
    }
  };

  function currentLang() {
    // The shell owns the language; this file never reads a game's state.
    const l = window.Shell ? window.Shell.lang : store.getItem('lang');
    return STRINGS[l] ? l : 'az';
  }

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
    history: [],
    hoverId: null
  };

  const listeners = new Map();
  let source = null;
  let panel = null;
  let visible = true;
  let doneOpen = false;
  let dirty = true;
  let reconnectTimer = null;
  let pollTimer = null;
  let lang = null;
  let lastStatusHtml = '';
  let lastLogHtml = '';

  const els = {};
  const rowEls = new Map();

  visible = store.getItem(STORAGE_KEY) !== '0';
  doneOpen = store.getItem(DONE_OPEN_KEY) === '1';

  function endpoint() {
    if (URL_OVERRIDE) return URL_OVERRIDE;
    return store.getItem('agent.url') || DEFAULT_URL;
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

  function setStatus(s, status) {
    if (s.status !== status) {
      // A phase change earns one short flash on the row — never a loop.
      if (s.status) s.flashUntil = performance.now() + 650;
      s.status = status;
    }
  }

  function getSession(id, meta) {
    const key = String(id || 'unknown');
    let s = state.sessions.get(key);
    if (!s) {
      s = { id: key, name: key, project: '', source: 'claude', status: '', sub: false, flashUntil: 0,
        startedAt: Date.now(), lastSeenAt: Date.now(), lastToolAt: 0, endedAt: 0, tools: 0, faults: 0,
        role: null, recent: [], delegating: 0, conductUntil: 0, wins: 0 };
      state.sessions.set(key, s);
    }
    if (meta) {
      if (meta.name) s.name = meta.name;
      if (meta.project) s.project = meta.project;
      if (meta.source) s.source = meta.source;
      if (typeof meta.sub === 'boolean') s.sub = meta.sub;
    }
    return s;
  }

  // The role changes only when another kind of work clearly takes over, so a
  // single stray call never flips it. Delegating overrides it while it lasts.
  function trackRole(s, tool) {
    const role = ROLE_BY_TOOL[tool];
    if (!role) return;
    if (role === 'conductor') {
      s.delegating++;
      s.conductUntil = Date.now() + CONDUCT_MS;
      return;
    }
    s.recent.push(role);
    if (s.recent.length > ROLE_WINDOW) s.recent.shift();
    const count = s.recent.filter(r => r === role).length;
    if (count >= (s.role ? ROLE_SWITCH : ROLE_FIRST)) s.role = role;
  }

  function roleOf(id) {
    const s = state.sessions.get(String(id || ''));
    if (!s) return null;
    return s.delegating > 0 || Date.now() < s.conductUntil ? 'conductor' : s.role;
  }

  function levelOf(id) {
    const s = state.sessions.get(String(id || ''));
    return 1 + LEVEL_AT.filter(n => s && s.wins >= n).length;
  }

  function pushHistory(entry) {
    entry.ts = entry.ts || Date.now();
    state.history.unshift(entry);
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
        setStatus(s, 'start');
        s.startedAt = Date.now();
        s.lastSeenAt = Date.now();
        pushHistory({ kind: 'start', sid: s.id, ts: data.ts });
        refreshGlobalPhase();
        dispatch('session.start', data);
        break;
      }

      case 'session.end': {
        const s = getSession(data.session, data);
        setStatus(s, 'done');
        s.endedAt = Date.now();
        s.delegating = s.conductUntil = 0;
        pushHistory({ kind: 'done', sid: s.id, ts: data.ts });
        refreshGlobalPhase();
        dispatch('session.end', data);
        break;
      }

      case 'tool.use': {
        const s = getSession(data.session, data);
        setStatus(s, 'active');
        s.lastSeenAt = s.lastToolAt = Date.now();
        s.tools++;
        trackRole(s, data.tool);
        state.lastEvent = data;
        dirty = true;
        dispatch('tool.use', data);
        break;
      }

      case 'tool.result': {
        const s = getSession(data.session, data);
        const ok = data.ok !== false;
        setStatus(s, ok ? 'active' : 'fault');
        s.lastSeenAt = s.lastToolAt = Date.now();
        s.tools++;
        if (!ok) s.faults++;
        else s.wins++;
        if (ROLE_BY_TOOL[data.tool] === 'conductor' && s.delegating > 0) s.delegating--;
        state.lastEvent = data;
        state.toolTotal++;
        if (!ok) state.failTotal++;
        pushHistory({ kind: 'tool', tool: data.tool || 'tool', ok, sid: s.id, ts: data.ts });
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
          setStatus(s, a.status || s.status || 'idle');
          // A call cut off without a result must not leave the session delegating.
          if (s.status === 'idle' || s.status === 'done') s.delegating = 0;
          s.tools = a.tools || 0;
          s.faults = a.faults || 0;
          // Tauri sends "ms ago"; bridge.js sends an absolute epoch. Accept both.
          const at = (v) => (v > 1e12 ? v : Date.now() - (v || 0));
          s.lastSeenAt = at(a.lastSeen);
          s.endedAt = a.status === 'done' ? at(a.endedAt) : 0;
        }
        // A session missing from the registry was closed externally.
        for (const [id, s] of state.sessions) {
          if (!seen.has(id) && s.status !== 'done') {
            setStatus(s, 'done');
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

  function phaseKey(status) {
    if (status === 'active' || status === 'start' || status === 'fault') return 'work';
    if (status === 'done') return 'done';
    return 'idle';
  }

  // --- PANEL ---------------------------------------------------------

  function makeGroupHead(key, collapsible) {
    const el = document.createElement(collapsible ? 'button' : 'div');
    el.className = 'af-group-head' + (collapsible ? ' is-collapsible' : '');
    if (collapsible) {
      el.type = 'button';
      el.dataset.afAction = 'toggle-done';
    }
    el.innerHTML = (collapsible
      ? '<svg class="af-chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.5 2l3 3-3 3"/></svg>'
      : '') + '<span class="af-group-label"></span><span class="af-group-n"></span>';
    el.dataset.group = key;
    return el;
  }

  function buildPanel() {
    if (panel && document.getElementById('agent-feed')) return;
    panel = document.getElementById('agent-feed');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'agent-feed';
      panel.className = 'agent-feed';
      panel.setAttribute('aria-label', 'Local agent session registry');
      panel.innerHTML = `
        <header class="af-head">
          <span class="af-title">NEURAL LINK</span>
          <span class="af-dot" id="af-dot" role="img"></span>
        </header>
        <div class="af-status">
          <div class="af-status-line" id="af-status-line"></div>
          <div class="af-bar" id="af-bar" aria-hidden="true">
            <i class="is-work"></i><i class="is-idle"></i><i class="is-done"></i>
          </div>
        </div>
        <div class="af-registry" id="af-registry"></div>
        <footer class="af-recent">
          <div class="af-caption" id="af-recent-title"></div>
          <div class="af-log" id="af-log" aria-live="off"></div>
        </footer>`;
      const rail = document.getElementById('left-rail');
      const wrapper = rail || document.getElementById('canvas-wrapper') || document.body;
      wrapper.appendChild(panel);
    }

    els.dot = document.getElementById('af-dot');
    els.statusLine = document.getElementById('af-status-line');
    els.bar = document.getElementById('af-bar');
    els.barSegs = els.bar ? els.bar.querySelectorAll('i') : [];
    els.registry = document.getElementById('af-registry');
    els.recentTitle = document.getElementById('af-recent-title');
    els.log = document.getElementById('af-log');
    els.heads = { work: makeGroupHead('work'), idle: makeGroupHead('idle'), done: makeGroupHead('done', true) };
    els.empty = document.createElement('div');
    els.empty.className = 'af-empty';
    els.empty.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15c3 0 3-6 6-6s3 6 6 6 3-6 6-6"/></svg>' +
      '<b></b><span></span>';

    // Event delegation survives row re-renders.
    panel.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-af-action]');
      if (!btn) return;
      const action = btn.dataset.afAction;
      if (action === 'toggle-done') {
        doneOpen = !doneOpen;
        store.setItem(DONE_OPEN_KEY, doneOpen ? '1' : '0');
        dirty = true;
      } else if (action === 'retry') {
        connect();
      }
    });
    els.registry.addEventListener('mouseover', (e) => {
      const row = e.target.closest('.af-row');
      setHover(row ? row.dataset.sid : null, 'row');
    });
    els.registry.addEventListener('mouseleave', () => setHover(null, 'row'));

    applyVisibility();
  }

  // Hover is shared by the sidebar (rows) and the arena (ribbons). A source
  // can only clear a hover it set, so the two never fight each other.
  let hoverSrc = null;

  // One-time spotlight on a session row (onboarding: "this snake is that
  // session"). Returns false when the panel is hidden, so the caller can
  // try again later instead of spending the hint on nothing.
  const pulseIds = new Set();
  function pulse(id) {
    if (!id || !visible || !state.sessions.has(id)) return false;
    pulseIds.add(id);
    dirty = true;
    return true;
  }
  function setHover(id, src) {
    id = id || null;
    if (!id && hoverSrc && src !== hoverSrc) return;
    if (state.hoverId === id) return;
    state.hoverId = id;
    hoverSrc = id ? src : null;
    dirty = true;
    if (id && src === 'arena' && visible) {
      const row = rowEls.get(id);
      if (row && row.isConnected) row.scrollIntoView({ block: 'nearest' });
    }
  }

  function applyVisibility() {
    if (panel) panel.classList.toggle('is-hidden', !visible);
    const sidebar = document.getElementById('left-sidebar');
    if (sidebar) {
      sidebar.classList.toggle('is-collapsed', !visible);
      sidebar.querySelectorAll('[data-ide-action="toggle"]').forEach((btn) => {
        btn.classList.toggle('active', visible);
        btn.setAttribute('aria-pressed', visible ? 'true' : 'false');
      });
    }
  }

  function toggle() {
    visible = !visible;
    applyVisibility();
    store.setItem(STORAGE_KEY, visible ? '1' : '0');
  }

  function applyLanguage(t) {
    els.recentTitle.textContent = t.recent;
    els.heads.work.querySelector('.af-group-label').textContent = t.groupWork;
    els.heads.idle.querySelector('.af-group-label').textContent = t.groupIdle;
    els.heads.done.querySelector('.af-group-label').textContent = t.groupDone;
    document.querySelectorAll('[data-ide-action="toggle"]').forEach((btn) => {
      btn.title = `${t.toggle} [G]`;
      btn.setAttribute('aria-label', t.toggle);
    });
    lastStatusHtml = lastLogHtml = '';
  }

  function setText(el, v) {
    if (el.textContent !== v) el.textContent = v;
  }

  function rowFor(s) {
    let el = rowEls.get(s.id);
    if (!el) {
      el = document.createElement('div');
      el.className = 'af-row';
      el.dataset.sid = s.id;
      el.innerHTML = '<span class="af-glyph" aria-hidden="true"></span>' +
        '<span class="af-src" aria-hidden="true"></span>' +
        '<span class="af-name"></span><span class="af-age"></span>' +
        '<span class="af-project"></span><span class="af-meter" aria-hidden="true"></span>';
      el._src = el.querySelector('.af-src');
      el._name = el.querySelector('.af-name');
      el._age = el.querySelector('.af-age');
      el._project = el.querySelector('.af-project');
      el._meter = el.querySelector('.af-meter');
      rowEls.set(s.id, el);
    }
    return el;
  }

  function updateRow(el, s, t, now, nowPerf) {
    const phase = phaseKey(s.status);
    const key = s.status === 'fault' ? 'fault' : (phase === 'work' ? 'active' : phase);
    const cls = 'af-row is-' + key +
      (s.project ? ' has-project' : '') +
      (state.hoverId === s.id ? ' is-hover' : '') +
      (nowPerf < s.flashUntil ? ' is-flash' : '');
    if (el.className !== cls) el.className = cls;

    const color = colorFor(s.id);
    if (el._color !== color) { el.style.setProperty('--sc', color); el._color = color; }

    const provider = PROVIDERS[s.source] || PROVIDERS.claude;
    setText(el._src, provider.short);
    setText(el._name, (s.sub ? '· ' : '') + s.name);
    setText(el._project, s.project || '');
    setText(el._age, s.status === 'done' ? age(now - s.endedAt) : age(now - s.lastSeenAt));

    // The meter draws only while tool calls are actually landing.
    const energy = key === 'active' || key === 'fault'
      ? Math.max(0, 1 - (now - (s.lastToolAt || s.lastSeenAt)) / 9000) : 0;
    const e = energy.toFixed(2);
    if (el._e !== e) { el._meter.style.transform = `scaleX(${e})`; el._e = e; }

    const title = `${provider.label} · ${s.name}${s.project ? '\n' + s.project : ''}\n${s.tools} ${t.tools} · ${s.faults} ${t.faults}`;
    if (el.title !== title) el.title = title;
  }

  function render() {
    if (!panel || !dirty || !els.registry) return;
    dirty = false;

    const l = currentLang();
    const t = STRINGS[l];
    if (l !== lang) { lang = l; applyLanguage(t); }

    const now = Date.now();
    const nowPerf = performance.now();

    panel.classList.toggle('is-online', state.connected);
    panel.dataset.phase = state.globalPhase;
    els.dot.title = state.connected
      ? `${t.online} · ${state.transport === 'sse' ? 'LIVE' : 'DESKTOP'}`
      : t.offlineDot;
    els.dot.setAttribute('aria-label', els.dot.title);

    // Group sessions. Counts come from the same list the user sees,
    // so the status line can never disagree with the registry.
    const groups = { work: [], idle: [], done: [] };
    for (const s of state.sessions.values()) groups[phaseKey(s.status)].push(s);
    groups.work.sort((a, b) => b.lastSeenAt - a.lastSeenAt);
    groups.idle.sort((a, b) => b.lastSeenAt - a.lastSeenAt);
    groups.done.sort((a, b) => b.endedAt - a.endedAt);
    const n = { work: groups.work.length, idle: groups.idle.length, done: groups.done.length };
    const total = n.work + n.idle + n.done;

    // Status line + segmented bar.
    let statusHtml;
    if (!state.connected) {
      statusHtml = `<span class="af-status-off">${escapeHtml(t.offline)}</span>` +
        `<button type="button" class="af-link" data-af-action="retry">${escapeHtml(t.retry)}</button>`;
    } else if (!total) {
      statusHtml = `<span>${escapeHtml(t.none)}</span>`;
    } else {
      statusHtml = [['work', t.work], ['idle', t.idle], ['done', t.done]]
        .filter(([k]) => n[k] > 0)
        .map(([k, label]) => `<span class="af-count is-${k}"><b>${n[k]}</b> ${escapeHtml(label)}</span>`)
        .join('<span class="af-sep">·</span>');
    }
    if (statusHtml !== lastStatusHtml) {
      els.statusLine.innerHTML = statusHtml;
      lastStatusHtml = statusHtml;
    }
    els.bar.classList.toggle('is-empty', !total);
    ['work', 'idle', 'done'].forEach((k, i) => {
      const seg = els.barSegs[i];
      if (!seg) return;
      const grow = String(n[k]);
      if (seg.style.flexGrow !== grow) seg.style.flexGrow = grow;
      seg.classList.toggle('is-zero', n[k] === 0);
    });

    // Registry: keyed rows, reordered only when the order actually changes.
    const desired = [];
    if (!total) {
      // Offline in the browser: say how to connect, not just that it is empty.
      const offline = !state.connected && state.transport === 'sse';
      setText(els.empty.querySelector('b'), offline ? t.offlineNone : t.none);
      setText(els.empty.querySelector('span'), offline ? t.offlineHint : t.noneHint);
      desired.push(els.empty);
    } else {
      for (const k of ['work', 'idle', 'done']) {
        if (!n[k]) continue;
        const head = els.heads[k];
        setText(head.querySelector('.af-group-n'), String(n[k]));
        if (k === 'done') {
          head.classList.toggle('is-open', doneOpen);
          head.setAttribute('aria-expanded', doneOpen ? 'true' : 'false');
        }
        desired.push(head);
        if (k === 'done' && !doneOpen) continue;
        for (const s of groups[k]) {
          const el = rowFor(s);
          updateRow(el, s, t, now, nowPerf);
          if (pulseIds.delete(s.id)) {
            el.classList.remove('is-intro');
            void el.offsetWidth; // restart the animation
            el.classList.add('is-intro');
            setTimeout(() => el.classList.remove('is-intro'), 2400); // also ends the reduced-motion tint
            el.scrollIntoView({ block: 'nearest' });
          }
          desired.push(el);
        }
      }
    }
    const cur = els.registry.children;
    let same = cur.length === desired.length;
    for (let i = 0; same && i < desired.length; i++) same = cur[i] === desired[i];
    if (!same) els.registry.replaceChildren(...desired);

    for (const id of rowEls.keys()) {
      if (!state.sessions.has(id)) rowEls.delete(id);
    }

    // Recent events — verb first, session in its identity hue.
    const rows = state.history.slice(0, EVENT_LIMIT).map(ev => {
      const s = state.sessions.get(ev.sid);
      const who = s ? s.name : (ev.sid || '');
      const color = colorFor(ev.sid);
      let mark, what, cls = '';
      if (ev.kind === 'start') { mark = '+'; what = t.started; }
      else if (ev.kind === 'done') { mark = '■'; what = t.ended; }
      else { mark = ev.ok ? '✓' : '✕'; what = ev.tool; if (!ev.ok) cls = ' is-fault'; }
      return `<div class="af-ev${cls}" title="${shortTime(ev.ts)}">` +
        `<span class="af-ev-mark">${mark}</span>` +
        `<span class="af-ev-what">${escapeHtml(what)}</span>` +
        `<span class="af-ev-who" style="color:${color}">${escapeHtml(who)}</span></div>`;
    });
    const logHtml = rows.join('') || `<div class="af-ev-empty">${escapeHtml(t.logEmpty)}</div>`;
    if (logHtml !== lastLogHtml) {
      els.log.innerHTML = logHtml;
      lastLogHtml = logHtml;
    }
  }

  // --- TRANSPORT -----------------------------------------------------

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
        for (const ev of (snap.events || [])) {
          handle(ev.type, Object.assign({ ts: ev.ts }, ev.data));
        }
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
    if (sidebar) sidebar.querySelectorAll('[data-ide-action="toggle"]').forEach((btn) => {
      btn.addEventListener('click', toggle);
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
    PROVIDERS,
    PHASE,
    colorFor,
    providerOf,
    roleOf,
    levelOf,
    shortName,
    get hoverId() { return state.hoverId; },
    setHover,
    pulse,
    transport: state.transport,
    get url() {
      if (state.transport === 'electrobun') return 'electrobun://agent_snapshot';
      if (state.transport === 'tauri') return 'tauri://agent_snapshot';
      return endpoint();
    },
    reconnect: connect
  };
})();
