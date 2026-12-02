/**
 * HUB — ONBOARDING
 * ------------------------------------------------------------------
 * First run: a full-window flow before the app, one idea per step.
 *
 *   welcome   one line, one action: find sessions
 *   scan      does the work instead of explaining it. Lists the sessions it
 *             finds, live. With no bridge in the browser it shows the one
 *             command to run and moves on by itself once connected.
 *
 * Skip (top right, Esc) is always there. Seen flags: hub.shell.seen.<key>.
 *
 * Later hints are coach marks: a small popover anchored to the thing it is
 * about (image, one sentence, one button), never a modal.
 * Games use hintOnce(key, fn) for their own one-time hints.
 */
(function () {
  'use strict';

  const Shell = window.Shell;
  const store = window.HubStorage.shell;

  const STRINGS = {
    az: {
      skip: 'Keç',
      welcomeTitle: 'Agentlərin işləyərkən oyna',
      welcomeSub: 'Claude, OpenCode və Codex sessiyaların oyunların içində canlanır.',
      find: 'Sessiyaları tap',
      trust: 'Yalnız metadata oxunur. Prompt və kod heç vaxt.',
      found: (n) => n === 1 ? '1 sessiya tapıldı' : n + ' sessiya tapıldı',
      foundSub: 'Yeni sessiya açan kimi bura düşəcək.',
      live: 'Canlı izlənir',
      emptyTitle: 'Hələ sessiya yoxdur',
      emptySub: 'Claude, OpenCode və ya Codex-də sessiya aç, burada görünəcək.',
      bridgeTitle: 'Bridge-i işə sal',
      bridgeSub: 'Brauzerdə agentləri oxumaq üçün bir əmr lazımdır. Qoşulan kimi davam edəcəyik.',
      copy: 'Kopyala', copied: 'Kopyalandı',
      waiting: 'Gözlənilir…',
      start: 'Başla',
      noAgents: 'Agentsiz davam et',
      state: { active: 'işləyir', start: 'işləyir', fault: 'işləyir', idle: 'gözləyir', done: 'bitdi' }
    },
    en: {
      skip: 'Skip',
      welcomeTitle: 'Play while your agents work',
      welcomeSub: 'Your Claude, OpenCode and Codex sessions come alive inside the games.',
      find: 'Find sessions',
      trust: 'Only metadata is read. Never prompts or code.',
      found: (n) => n === 1 ? '1 session found' : n + ' sessions found',
      foundSub: 'New sessions show up here as soon as you open them.',
      live: 'Watching live',
      emptyTitle: 'No sessions yet',
      emptySub: 'Open a session in Claude, OpenCode or Codex and it shows up here.',
      bridgeTitle: 'Start the bridge',
      bridgeSub: 'In the browser, one command lets the app read your agents. We continue as soon as it connects.',
      copy: 'Copy', copied: 'Copied',
      waiting: 'Waiting…',
      start: 'Start',
      noAgents: 'Continue without agents',
      state: { active: 'working', start: 'working', fault: 'working', idle: 'waiting', done: 'done' }
    }
  };

  const BRIDGE_CMD = 'node bridge.js';
  const SVG = {
    mark: '<svg class="ob-mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M36 10H18a8 8 0 0 0 0 16h12a8 8 0 0 1 0 16H12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    close: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
  };

  function t() { return STRINGS[Shell.lang] || STRINGS.az; }
  function seen(key) { return store.getItem('seen.' + key) === '1'; }
  function markSeen(key) { store.setItem('seen.' + key, '1'); }

  function hintOnce(key, fn) {
    if (seen(key)) return false;
    let shown = true;
    try { shown = fn() !== false; } catch (e) { console.error(e); shown = false; }
    if (shown) markSeen(key);
    return shown;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // --- first run -------------------------------------------------------

  let root = null;
  let step = 'welcome';
  let open = false;
  let timer = null;
  let onDone = null;
  let lastHtml = '';
  let copiedUntil = 0;

  function link() { return window.AgentLink || null; }

  function sessions() {
    const l = link();
    if (!l) return [];
    const order = { active: 0, start: 0, fault: 0, idle: 1, done: 2 };
    return [...l.state.sessions.values()]
      .filter((s) => s.status !== 'done')
      .sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3) || b.lastSeenAt - a.lastSeenAt);
  }

  function scanView() {
    const s = t();
    const l = link();
    const connected = !!(l && l.state.connected);
    const browser = !l || l.state.transport === 'sse';
    if (!connected && browser) {
      const copied = Date.now() < copiedUntil;
      return {
        title: s.bridgeTitle,
        sub: s.bridgeSub,
        body:
          `<div class="ob-cmd"><span class="ob-cmd-prompt">$</span><code>${esc(BRIDGE_CMD)}</code>` +
          `<button type="button" class="ob-copy" data-ob="copy">${copied ? s.copied : s.copy}</button></div>` +
          `<div class="ob-live is-wait"><i></i>${s.waiting}</div>`,
        primary: null,
        ghost: s.noAgents
      };
    }
    const list = sessions();
    if (!list.length) {
      return {
        title: s.emptyTitle,
        sub: s.emptySub,
        body: `<div class="ob-live"><i></i>${s.live}</div>`,
        primary: s.start
      };
    }
    const providers = (l && l.PROVIDERS) || {};
    const rows = list.slice(0, 6).map((x) => {
      const color = l.colorFor ? l.colorFor(x.id) : '#fff';
      const idle = x.status === 'idle';
      const dot = idle ? `box-shadow:inset 0 0 0 1.5px ${color}` : `background:${color}`;
      const src = (providers[x.source] && providers[x.source].short) || 'CL';
      return `<div class="ob-row"><span class="ob-dot" style="${dot}"></span><span class="ob-src">${src}</span>` +
        `<span class="ob-name">${esc(x.name)}</span><span class="ob-state">${s.state[x.status] || ''}</span></div>`;
    }).join('');
    return {
      title: s.found(list.length),
      sub: s.foundSub,
      body: `<div class="ob-live"><i></i>${s.live}</div><div class="ob-list">${rows}</div>`,
      primary: s.start
    };
  }

  function paint() {
    if (!root) return;
    const s = t();
    let v;
    if (step === 'welcome') {
      v = {
        title: s.welcomeTitle,
        sub: s.welcomeSub,
        primary: s.find,
        foot: `<div class="ob-trust">${SVG.lock}${s.trust}</div>`
      };
    } else {
      v = scanView();
    }
    const html =
      `<button type="button" class="ob-skip" data-ob="skip">${s.skip}</button>` +
      `<div class="ob-center">${SVG.mark}` +
      `<h1 class="ob-title">${esc(v.title)}</h1><p class="ob-sub">${esc(v.sub)}</p>` +
      (v.body || '') +
      (v.primary ? `<button type="button" class="shell-btn ob-primary" data-ob="primary">${esc(v.primary)}${SVG.arrow}</button>` : '') +
      (v.ghost ? `<button type="button" class="ob-ghost" data-ob="done">${esc(v.ghost)}</button>` : '') +
      (v.foot || '') +
      `</div>`;
    if (html === lastHtml) return;
    const hadFocus = root.contains(document.activeElement) && document.activeElement.dataset.ob;
    root.innerHTML = `<div class="ob-glow" aria-hidden="true"></div><div class="ob-body">${html}</div>`;
    lastHtml = html;
    const focus = root.querySelector(`[data-ob="${hadFocus || 'primary'}"]`) || root.querySelector('[data-ob="primary"]');
    if (focus) focus.focus({ preventScroll: true });
  }

  function finish() {
    if (!open) return;
    open = false;
    markSeen('welcome');
    clearInterval(timer);
    root.classList.add('is-leaving');
    setTimeout(() => { root.classList.add('hidden'); root.classList.remove('is-leaving'); }, 260);
    document.body.classList.remove('ob-open');
    const done = onDone;
    onDone = null;
    if (done) done();
  }

  function act(what) {
    if (what === 'skip' || what === 'done') return finish();
    if (what === 'copy') {
      if (navigator.clipboard) navigator.clipboard.writeText(BRIDGE_CMD).catch(() => {});
      copiedUntil = Date.now() + 1600;
      return paint();
    }
    if (what === 'primary') {
      if (step === 'welcome') { step = 'scan'; return paint(); }
      return finish();
    }
  }

  function start(done) {
    root = document.getElementById('onboarding');
    if (!root) { if (done) done(); return; }
    onDone = done || null;
    step = 'welcome';
    lastHtml = '';
    open = true;
    root.classList.remove('hidden');
    document.body.classList.add('ob-open');
    root.onclick = (e) => {
      const b = e.target.closest('[data-ob]');
      if (b) act(b.dataset.ob);
    };
    paint();
    clearInterval(timer);
    timer = setInterval(() => { if (step === 'scan') paint(); }, 400); // live list, bridge status
  }

  // Capture phase: the flow sits above everything and owns the keyboard.
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!open) {
      if (coachEl && e.code === 'Escape') { closeCoach(true); e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (e.code === 'Tab') return; // moves focus as usual
    if (e.code === 'Escape') act('skip');
    else if (e.code === 'Enter' || e.code === 'Space') {
      const b = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.ob;
      act(b || 'primary');
    }
    // Everything else is swallowed: no game or sidebar key acts behind the flow.
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  // --- coach marks -----------------------------------------------------

  let coachEl = null;
  let coachKey = null;
  let coachAnchor = null;

  function placeCoach() {
    if (!coachEl || !coachAnchor || !coachAnchor.isConnected) return closeCoach();
    const r = coachAnchor.getBoundingClientRect();
    const w = coachEl.offsetWidth;
    const h = coachEl.offsetHeight;
    let left = r.right + 12;
    let top = r.top + r.height / 2 - 26;
    if (left + w > window.innerWidth - 12) left = Math.max(12, r.left - w - 12);
    top = Math.max(12, Math.min(top, window.innerHeight - h - 12));
    coachEl.style.left = left + 'px';
    coachEl.style.top = top + 'px';
    coachEl.style.setProperty('--arrow-y', Math.max(14, Math.min(h - 26, r.top + r.height / 2 - top - 6)) + 'px');
  }

  function closeCoach(markIt = false) {
    if (markIt && coachKey) markSeen(coachKey);
    if (coachEl) coachEl.remove();
    if (coachAnchor) coachAnchor.classList.remove('is-coached');
    coachEl = coachAnchor = coachKey = null;
    window.removeEventListener('resize', placeCoach);
  }

  // A popover pointing at `anchor`: { key, title, body, image, action }.
  // Seen only once the player dismisses it.
  function coach(anchor, opts) {
    if (!anchor || (opts.key && seen(opts.key))) return false;
    // Callers re-ask on every agent snapshot: keep the open card, only follow
    // its row (rebuilding it each time made it flash).
    if (coachEl && opts.key && coachKey === opts.key) {
      if (coachAnchor !== anchor) {
        if (coachAnchor) coachAnchor.classList.remove('is-coached');
        coachAnchor = anchor;
        anchor.classList.add('is-coached');
      }
      placeCoach();
      return true;
    }
    closeCoach();
    coachKey = opts.key || null;
    coachAnchor = anchor;
    anchor.classList.add('is-coached');
    coachEl = document.createElement('div');
    coachEl.className = 'coach';
    coachEl.setAttribute('role', 'dialog');
    coachEl.innerHTML =
      `<div class="coach-head"><span>${esc(opts.title || '')}</span>` +
      `<button type="button" class="coach-x" aria-label="${esc(opts.action || 'OK')}">${SVG.close}</button></div>` +
      (opts.image ? `<img class="coach-img" src="${esc(opts.image)}" alt="">` : '') +
      (opts.body ? `<p class="coach-body">${esc(opts.body)}</p>` : '') +
      `<div class="coach-foot"><button type="button" class="shell-btn coach-ok">${esc(opts.action || 'OK')}</button></div>`;
    document.body.append(coachEl);
    coachEl.querySelector('.coach-x').addEventListener('click', () => closeCoach(true));
    coachEl.querySelector('.coach-ok').addEventListener('click', () => closeCoach(true));
    placeCoach();
    const img = coachEl.querySelector('img');
    if (img) img.addEventListener('load', placeCoach, { once: true });
    window.addEventListener('resize', placeCoach);
    return true;
  }

  Shell.on('lang', () => { if (open) { lastHtml = ''; paint(); } });

  Shell.onboarding = {
    seen,
    markSeen,
    hintOnce,
    coach,
    closeCoach: () => closeCoach(false),
    start,
    get needed() { return !seen('welcome'); },
    get open() { return open; }
  };
})();
