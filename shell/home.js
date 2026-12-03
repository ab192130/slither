/**
 * HUB — HOME
 * ------------------------------------------------------------------
 * The screen the app opens on (after the first-run onboarding). Covers the
 * arena only; the agent sidebar stays.
 *
 *   backdrop            the focused game's cover, full-bleed, under a
 *                       darkening gradient (no blur)
 *   info                title, one sentence, stats and Play, bottom-left
 *   shelf               one tile per game; only shown with two or more games
 *
 * Focus model: one game is "focused" at a time (starts as the last played).
 * Left/Right (or the gamepad d-pad) move it along the shelf, Enter / Space /
 * the A button play it. A mouse click on another tile focuses it; a click on
 * the focused tile plays it.
 *
 * The first time an agent session is working while home is open, a coach
 * mark points at its sidebar row (shell/onboarding.js).
 */
(function () {
  'use strict';

  const Shell = window.Shell;

  const STRINGS = {
    az: {
      last: 'Son oynanılan', fresh: 'Yeni', play: 'Oyna', all: 'Bütün oyunlar',
      coachTitle: 'Bu sənin agentindir', coachOk: 'Anladım'
    },
    en: {
      last: 'Last played', fresh: 'New', play: 'Play', all: 'All games',
      coachTitle: 'This is your agent', coachOk: 'Got it'
    }
  };

  const FADE_MS = 140;

  let root = null;
  let open = false;
  let unsubscribe = null;
  let focusId = null;       // the focused game's id
  let ui = null;            // nodes that change when focus moves
  let fadeTimer = 0;
  let padRaf = 0;
  let liveRaf = 0;          // live backdrop blit loop
  let liveLast = 0;
  const LIVE_MS = 1000 / 30;
  const reduced = () => Shell.reducedMotion; // the hub's motion setting (shell.js)


  function t() { return STRINGS[Shell.lang] || STRINGS.az; }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function arrow() {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 16 16');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }

  // Own wording: Chromium ships no Azerbaijani data for Intl.RelativeTimeFormat
  // (it falls back to English), and the shell has only two languages.
  const AGO = {
    az: { now: 'indi', min: 'dəq əvvəl', hour: 'saat əvvəl', yesterday: 'dünən', day: 'gün əvvəl', week: 'həftə əvvəl', month: 'ay əvvəl', year: 'il əvvəl' },
    en: { now: 'just now', min: 'min ago', hour: 'h ago', yesterday: 'yesterday', day: 'days ago', week: 'weeks ago', month: 'months ago', year: 'years ago' }
  };

  function ago(ts) {
    if (!ts) return '';
    const w = AGO[Shell.lang] || AGO.az;
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return w.now;
    if (m < 60) return m + ' ' + w.min;
    const h = Math.floor(m / 60);
    if (h < 24) return h + ' ' + w.hour;
    const d = Math.floor(h / 24);
    if (d === 1) return w.yesterday;
    if (d < 7) return d + ' ' + w.day;
    if (d < 30) return Math.floor(d / 7) + ' ' + w.week;
    if (d < 365) return Math.floor(d / 30) + ' ' + w.month;
    return Math.floor(d / 365) + ' ' + w.year;
  }

  function lastPlayedGame() {
    const games = Shell.games;
    let best = games[0];
    for (const g of games) if (Shell.lastPlayed(g.id) > Shell.lastPlayed(best.id)) best = g;
    return best;
  }

  function focusedGame() {
    return Shell.games.find((g) => g.id === focusId) || lastPlayedGame();
  }

  function statsFor(mod) {
    if (typeof mod.stats !== 'function') return [];
    try { return mod.stats(window.HubStorage.game(mod.id), window.AgentLink) || []; } catch (_) { return []; }
  }

  // --- render --------------------------------------------------------

  function render() {
    root = document.getElementById('home');
    if (!root) return;
    const s = t();
    const games = Shell.games;
    const hero = focusedGame();
    focusId = hero ? hero.id : null;

    const frame = el('div', 'home-frame');
    ui = {};

    ui.backdrop = el('img', 'home-backdrop');
    ui.backdrop.alt = '';
    ui.live = el('canvas', 'home-live');
    frame.append(ui.backdrop, ui.live, el('div', 'home-shade'));

    if (hero) {
      const info = el('section', 'home-info');
      ui.info = info;
      ui.kicker = el('div', 'home-kicker');
      ui.title = el('h1', 'home-title');
      ui.desc = el('p', 'home-desc');
      ui.stats = el('div', 'home-stats');
      ui.play = el('button', 'shell-btn home-play', s.play);
      ui.play.type = 'button';
      ui.play.append(arrow());
      ui.play.addEventListener('click', () => { if (focusId) Shell.start(focusId); });
      info.append(ui.kicker, ui.title, ui.desc, ui.stats, ui.play);
      frame.append(info);
    }

    ui.tiles = new Map();
    if (games.length > 1) {
      const shelf = el('section', 'home-shelf');
      shelf.append(el('h2', 'home-shelf-title', s.all));
      const row = el('div', 'home-tiles');
      for (const g of games) {
        const tile = el('button', 'home-tile');
        tile.type = 'button';
        const img = el('img');
        img.src = g.cover || '';
        img.alt = '';
        const meta = el('div', 'home-tile-meta');
        meta.append(el('span', 'home-tile-name', g.title), el('span', 'home-tile-when', ago(Shell.lastPlayed(g.id))));
        tile.append(img, meta);
        tile.addEventListener('click', () => {
          if (g.id === focusId) Shell.start(g.id);
          else setFocus(g.id);
        });
        ui.tiles.set(g.id, tile);
        row.append(tile);
      }
      shelf.append(row);
      frame.append(shelf);
    }
    frame.classList.toggle('has-shelf', games.length > 1);

    root.replaceChildren(frame);
    paint(true);
  }

  // Fills everything that depends on the focused game. `instant` skips the
  // short backdrop fade (first paint, language change).
  function paint(instant) {
    const hero = focusedGame();
    if (!hero || !ui) return;
    const s = t();

    const swap = () => {
      ui.backdrop.src = hero.cover || '';
      ui.backdrop.classList.remove('is-out');
    };
    clearTimeout(fadeTimer);
    if (instant || ui.backdrop.getAttribute('src') === (hero.cover || '')) {
      swap();
    } else {
      ui.backdrop.classList.add('is-out');
      fadeTimer = setTimeout(swap, FADE_MS);
    }

    const played = Shell.lastPlayed(hero.id);
    ui.kicker.textContent = played ? s.last + ' · ' + ago(played) : s.fresh;
    ui.title.textContent = hero.title;
    ui.desc.textContent = Shell.text(hero.description);

    ui.stats.replaceChildren();
    const stats = statsFor(hero);
    ui.stats.hidden = !stats.length;
    for (const st of stats) {
      const cell = el('div', 'home-stat');
      cell.append(el('b', null, String(st.value)), el('span', null, Shell.text(st.label)));
      ui.stats.append(cell);
    }

    for (const [id, tile] of ui.tiles) tile.classList.toggle('is-focus', id === hero.id);
    if (open) startLive();
  }

  // --- live backdrop ---------------------------------------------------
  // A game may offer `liveCanvas()`: a canvas showing its real arena. The
  // home blits it at 30 fps over the still cover. The cover stays only
  // under reduced motion, in a hidden tab, or for a game without the hook.
  // Coming back through the door, the first frame is drawn while it is still
  // black, so the cover never flashes before the live arena appears.
  function liveSource() {
    const hero = focusedGame();
    if (!hero || typeof hero.liveCanvas !== 'function' || reduced() || document.hidden) return null;
    try { return hero.liveCanvas() || null; } catch (_) { return null; }
  }


  function stopLive() {
    if (liveRaf) cancelAnimationFrame(liveRaf);
    liveRaf = 0;
    Shell.backdropLive = false;
    if (ui && ui.live) ui.live.classList.remove('is-on');
  }

  // `immediate` is for coming back through the door: the black layer hides
  // the work, so the first live frame is blitted and shown without a fade.
  // Otherwise the cover would flash for the 500 ms the canvas fades in while
  // the door is opening. Focus changes keep the soft fade.
  function startLive(immediate) {
    stopLive();
    liveLast = 0;
    if (!ui || !ui.live || !open || !liveSource()) return;
    const cv = ui.live;
    const ctx = cv.getContext('2d', { alpha: false });
    const blit = (src) => {
      const w = Math.min(src.width, 1280);
      const h = Math.round(src.height * (w / src.width));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      ctx.drawImage(src, 0, 0, w, h);
      Shell.backdropLive = true;
    };
    if (immediate) {
      const src = liveSource();
      if (src) {
        blit(src);
        cv.style.transition = 'none';
        cv.classList.add('is-on');
        void cv.offsetWidth; // commit opacity: 1 before restoring the fade
        cv.style.transition = '';
        liveLast = performance.now();
      }
    }
    const tick = (now) => {
      liveRaf = requestAnimationFrame(tick);
      if (now - liveLast < LIVE_MS) return;
      liveLast = now;
      const src = liveSource();
      if (!src) { stopLive(); return; }
      blit(src);
      cv.classList.add('is-on');
    };
    liveRaf = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (!open) return;
    if (document.hidden) stopLive(); else startLive();
  });

  function setFocus(id, moveDomFocus) {
    if (!ui || id === focusId) return;
    focusId = id;
    paint(false);
    const tile = ui.tiles.get(id);
    if (tile) {
      if (moveDomFocus) tile.focus({ preventScroll: true });
      tile.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  // dir: -1 left, +1 right. Stops at the ends (no wrap): a shelf is a row.
  function step(dir) {
    const games = Shell.games;
    if (games.length < 2) return;
    const i = games.findIndex((g) => g.id === focusId);
    const next = games[Math.max(0, Math.min(games.length - 1, i + dir))];
    if (next && next.id !== focusId) setFocus(next.id, true);
  }

  // --- coach mark: "this row is that snake" ---------------------------

  function maybeCoach() {
    const ob = Shell.onboarding;
    const link = window.AgentLink;
    if (!open || !ob || !link || ob.seen('coach.agent')) return;
    const working = [...link.state.sessions.values()].find((s) => s.status === 'active' || s.status === 'start');
    if (!working) return;
    const row = link.rowEl && link.rowEl(working.id);
    if (!row) return; // panel hidden or not rendered yet: try on the next snapshot
    const hero = focusedGame();
    const body = (hero && Shell.text(hero.agentHint)) || '';
    ob.coach(row, {
      key: 'coach.agent',
      title: t().coachTitle,
      image: hero && hero.cover,
      body: body.replace('{name}', working.name),
      action: t().coachOk
    });
  }

  // --- gamepad: d-pad / left stick moves, A plays ---------------------

  const pad = { dir: 0, next: 0, a: false };

  function pollPad() {
    padRaf = 0;
    if (!open) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const now = performance.now();
    let dir = 0;
    let a = false;
    for (const p of pads) {
      if (!p) continue;
      const x = p.axes[0] || 0;
      if (p.buttons[14] && p.buttons[14].pressed) dir = -1;
      else if (p.buttons[15] && p.buttons[15].pressed) dir = 1;
      else if (x < -0.6) dir = -1;
      else if (x > 0.6) dir = 1;
      if (p.buttons[0] && p.buttons[0].pressed) a = true;
    }
    const blocked = Shell.onboarding && Shell.onboarding.open;
    if (!blocked) {
      if (dir !== pad.dir) { pad.dir = dir; pad.next = now + 380; if (dir) step(dir); }
      else if (dir && now >= pad.next) { pad.next = now + 150; step(dir); }
      if (a && !pad.a && focusId) Shell.start(focusId);
    }
    pad.a = a;
    padRaf = requestAnimationFrame(pollPad);
  }

  function startPad() {
    if (padRaf || !navigator.getGamepads) return;
    pad.dir = 0; pad.a = true; // a button already held on arrival must not fire
    padRaf = requestAnimationFrame(pollPad);
  }

  function stopPad() {
    if (padRaf) cancelAnimationFrame(padRaf);
    padRaf = 0;
  }

  // --- show / hide -----------------------------------------------------

  // --- the door: a dip to black between home and a game -------------
  // The arena darkens to black while the leaving screen zooms toward you,
  // holds a beat, the screen behind changes, then the black opens while the
  // arriving screen settles into place. Timings and scales are CSS variables.

  let doorTimers = [];

  function doorEl() {
    let d = document.getElementById('door');
    if (!d) {
      d = el('div', 'door');
      d.id = 'door';
      d.setAttribute('aria-hidden', 'true');
      (document.getElementById('canvas-wrapper') || document.body).append(d);
    }
    return d;
  }

  function cssMs(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(v);
    return Number.isFinite(n) ? n * (v.endsWith('ms') ? 1 : 1000) : fallback;
  }

  // dark → hold → atBlack() → open → done(). A new dip cancels a running one
  // and continues from the current darkness.
  function dip(kind, atBlack, done) {
    doorTimers.forEach(clearTimeout);
    doorTimers = [];
    const d = doorEl();
    const wrap = document.getElementById('canvas-wrapper');
    const phase = (p) => { if (wrap) { if (p) wrap.dataset.door = p; else delete wrap.dataset.door; } };
    // The game's ambient bed follows the door: out as 'back' darkens, in as
    // 'in' opens. The home itself is silent.
    const audio = window.soundEngine;
    const toGame = kind === 'in';
    if (audio) audio.playDoor(kind);
    if (reduced()) {
      if (audio) audio.setScene(toGame ? 1 : 0);
      phase(null);
      d.style.transition = 'none';
      d.style.opacity = '0';
      d.classList.remove('is-on');
      atBlack();
      if (done) done();
      return;
    }
    const darkMs = cssMs('--door-' + kind + '-dark', 350);
    const holdMs = cssMs('--door-' + kind + '-hold', 150);
    const openMs = cssMs('--door-' + kind + '-open', 550);
    if (audio) {
      if (toGame) audio.setScene(1, openMs, darkMs + holdMs);
      else audio.setScene(0, darkMs);
    }
    d.classList.add('is-on');
    phase(kind + '-dark'); // CSS zooms the leaving screen while it darkens
    d.style.transition = 'opacity ' + darkMs + 'ms cubic-bezier(0.4, 0, 1, 1)';
    void d.offsetWidth;
    d.style.opacity = '1';
    doorTimers.push(setTimeout(() => {
      atBlack();
      phase(kind + '-hold');
      doorTimers.push(setTimeout(() => {
        phase(kind + '-open'); // ...and settles the arriving one as it opens
        d.style.transition = 'opacity ' + openMs + 'ms cubic-bezier(0, 0, 0.2, 1)';
        d.style.opacity = '0';
        doorTimers.push(setTimeout(() => {
          d.classList.remove('is-on');
          phase(null);
          if (done) done();
        }, openMs));
      }, holdMs));
    }, darkMs));
  }

  // --- show / hide -----------------------------------------------------

  function reveal(immediate) {
    root.classList.remove('hidden');
    root.classList.add('is-visible');
    document.body.classList.add('home-open');
    if (ui && ui.play) ui.play.focus({ preventScroll: true });
    startLive(immediate);
  }

  // fromGame: coming back from a game, through the door. Otherwise (first
  // screen) the home simply appears.
  function show(fromGame) {
    render();
    if (!root) return;
    open = true;           // the game ignores keys from now on
    Shell.entering = false;
    if (window.AgentLink && !unsubscribe) {
      // Agents may arrive after the home opened: the live backdrop starts then.
      const fn = () => { maybeCoach(); if (open && !liveRaf && !root.classList.contains('hidden')) startLive(); };
      window.AgentLink.on('agents.snapshot', fn);
      unsubscribe = () => window.AgentLink.off('agents.snapshot', fn);
    }
    startPad();
    if (fromGame) dip('back', () => reveal(true));
    else {
      doorTimers.forEach(clearTimeout); doorTimers = [];
      if (window.soundEngine) window.soundEngine.setScene(0);
      reveal(false);
    }
    setTimeout(maybeCoach, 300); // after the sidebar has painted its rows
  }

  function hide() {
    if (!root) return;
    open = false;
    clearTimeout(fadeTimer);
    stopPad();
    if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    if (Shell.onboarding) Shell.onboarding.closeCoach();
    // The game keeps ignoring keys until the black has opened onto it.
    Shell.entering = true;
    dip('in', () => {
      root.classList.add('hidden');
      root.classList.remove('is-visible');
      document.body.classList.remove('home-open');
      stopLive();
    }, () => { Shell.entering = false; });
  }

  // Arrow keys move the focus. Enter/Space on a home button must not also
  // reach the game that click mounts (Enter on its title screen would start
  // a run).
  window.addEventListener('keydown', (e) => {
    if (!open || (Shell.onboarding && Shell.onboarding.open) || (Shell.settings && Shell.settings.open)) return;
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
      e.stopImmediatePropagation();
      step(e.code === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    // The focus model decides what plays, not which tile has DOM focus (a
    // mouse click on a tile moves the model but may leave DOM focus elsewhere).
    const a = document.activeElement;
    const other = a && a !== document.body && root.contains(a)
      && a !== (ui && ui.play) && !a.classList.contains('home-tile');
    if (other) a.click();
    else if (focusId) Shell.start(focusId);
  }, true);

  Shell.on('lang', () => { if (open) render(); });

  Shell.home = {
    show,
    hide,
    // Mount the game that will be focused first, behind the home screen.
    warmFocused() { const g = focusedGame(); if (g) Shell.warm(g.id); },
    get open() { return open; }
  };
})();
