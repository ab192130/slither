/**
 * HUB — SHELL
 * ------------------------------------------------------------------
 * The app around the games. It owns what every game shares (language,
 * storage, the agent link, the sound engine) and mounts one game at a time.
 *
 * A game registers a module:
 *   Shell.register({
 *     id, title,
 *     description: { az, en },   // one sentence for the home screen
 *     cover: 'games/<id>/cover.webp',  // a real frame of the game
 *     stats(storage, agents) → [{ value, label: { az, en } }],
 *     liveCanvas() → canvas | null,  // optional: the arena, live, while the
 *                                    // game idles; the home blits it as its
 *                                    // backdrop. Null → the still cover.
 *     mount(rootEl, ctx),        // rootEl = #game-root, empty: the game builds
 *                                // its own DOM there and removes it on unmount.
 *                                // ctx = { shell, agents, storage, audio, onboarding }
 *     pause(), resume(),
 *     unmount()               // the shell then stops all sound (audio.stopAll)
 *   });
 *
 * Load order: storage.js → audio.js → agent-link.js → shell.js → home.js
 *             → onboarding.js → settings.js → appbar.js → games.
 *
 * Boot: the splash in index.html stays until fonts are ready. The first run
 * goes through onboarding (shell/onboarding.js), then the home screen
 * (shell/home.js). A game is mounted the first time it is picked and stays
 * mounted: going home pauses it, picking it again shows it as it was. The
 * home screen mounts the game it focuses first, behind itself (see warm()),
 * and dips to black into it (opacity only) when a game is picked.
 *
 * Shell.backdropLive is true while the home is drawing a game's live canvas.
 * Games may skip their frames while Shell.covered and this is false.
 */
(function () {
  'use strict';

  const LANGS = ['az', 'en'];
  const store = window.HubStorage.shell;
  const games = new Map();
  const listeners = new Map();
  let active = null;

  function emit(type, payload) {
    const set = listeners.get(type);
    if (set) set.forEach((fn) => { try { fn(payload); } catch (e) { console.error(e); } });
  }

  function storedLang() {
    const l = store.getItem('lang');
    return LANGS.includes(l) ? l : 'az';
  }

  let lang = storedLang();
  // CSS uppercasing follows this: with lang="az", English "i" becomes "İ".
  document.documentElement.lang = lang;

  // Motion: 'system' follows the OS setting, 'reduce' and 'full' override it.
  // The effective value lands on <html data-motion>, which every stylesheet
  // reads in place of @media (prefers-reduced-motion).
  const MOTIONS = ['system', 'reduce', 'full'];
  const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  let motion = MOTIONS.includes(store.getItem('motion')) ? store.getItem('motion') : 'system';
  const reducedNow = () => motion === 'reduce' || (motion === 'system' && !!(motionQuery && motionQuery.matches));
  function applyMotion() {
    document.documentElement.dataset.motion = reducedNow() ? 'reduce' : 'full';
  }
  applyMotion();
  if (motionQuery && motionQuery.addEventListener) {
    motionQuery.addEventListener('change', () => {
      if (motion !== 'system') return;
      applyMotion();
      emit('motion', reducedNow());
    });
  }

  // Impact effects (shake, flashes, bursts): one switch for every game.
  let impact = store.getItem('impact') !== '0';

  const Shell = {
    LANGS,
    storage: store,

    get lang() { return lang; },
    setLang(next) {
      if (!LANGS.includes(next) || next === lang) return;
      lang = next;
      store.setItem('lang', next);
      document.documentElement.lang = next;
      emit('lang', next);
    },

    MOTIONS,
    get motion() { return motion; },
    get reducedMotion() { return reducedNow(); },
    setMotion(next) {
      if (!MOTIONS.includes(next) || next === motion) return;
      motion = next;
      store.setItem('motion', next);
      applyMotion();
      emit('motion', reducedNow());
    },

    get impact() { return impact; },
    // True once the player (or a game migrating its own old value) chose.
    get impactChosen() { return store.getItem('impact') !== null; },
    setImpact(on) {
      on = !!on;
      store.setItem('impact', on ? '1' : '0');
      if (on === impact) return;
      impact = on;
      emit('impact', on);
    },

    // Picks a string for the current language from { az, en } (or a plain string).
    text(value) {
      if (!value) return '';
      if (typeof value === 'string') return value;
      return value[lang] || value.az || value.en || '';
    },

    // For shell modules (settings, home) to announce screen changes.
    emit,

    on(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
      return () => listeners.get(type).delete(fn);
    },

    register(mod) {
      if (!mod || !mod.id || typeof mod.mount !== 'function') {
        throw new Error('Shell.register: a game needs an id and a mount()');
      }
      games.set(mod.id, mod);
    },

    backdropLive: false,
    // True while the home goes through the door into a game (under a
    // second): the game ignores keys so a held one cannot act mid-way.
    entering: false,

    get games() { return [...games.values()]; },
    get active() { return active; },

    // When each game was last opened, for the home screen.
    lastPlayed(id) {
      const v = Number(store.getItem('played.' + id));
      return Number.isFinite(v) && v > 0 ? v : 0;
    },

    // True while a shell screen (home, onboarding) covers the game: games
    // ignore the keyboard then.
    get covered() {
      return !!((Shell.home && Shell.home.open) || (Shell.onboarding && Shell.onboarding.open)
        || (Shell.settings && Shell.settings.open));
    },

    start(id) {
      const mod = games.get(id);
      if (!mod) throw new Error('Shell.start: unknown game ' + id);
      store.setItem('played.' + id, String(Date.now()));
      if (active === mod) {
        if (Shell.home) Shell.home.hide();
        if (typeof mod.resume === 'function') mod.resume();
        emit('screen', id);
        return;
      }
      mountGame(mod);
      // Mounted first (synchronous, may be heavy), then the home dissolves
      // over the ready game: the fade never stutters on a mount.
      if (Shell.home) Shell.home.hide();
      emit('screen', mod.id);
    },

    // Mounts a game behind the home screen without opening it, so its live
    // arena can be the home backdrop. Does nothing if a game is active.
    warm(id) {
      const mod = games.get(id);
      if (!mod || active) return;
      mountGame(mod);
    },

    // Back to the home screen. The active game is paused, not unmounted.
    showHome() {
      if (!Shell.home) return;
      if (Shell.settings && Shell.settings.open) Shell.settings.hide(false);
      // Nothing mounted yet (first screen, or after onboarding): mount the
      // game the home will focus, so its live arena can be the backdrop.
      const fromGame = !!active && !Shell.home.open;
      if (!active) Shell.home.warmFocused();
      if (active && typeof active.pause === 'function') active.pause();
      Shell.home.show(fromGame);
      emit('screen', 'home');
    }
  };

  function mountGame(mod) {
    if (active && typeof active.unmount === 'function') active.unmount();
    // Whatever the leaving game kept playing must not run under the next one.
    if (active && window.soundEngine) window.soundEngine.stopAll();
    active = mod;
    mod.mount(document.getElementById('game-root'), {
      shell: Shell,
      agents: window.AgentLink || null,
      storage: window.HubStorage.game(mod.id),
      audio: window.soundEngine || null,
      onboarding: Shell.onboarding || null
    });
    emit('game', mod.id);
  }

  window.Shell = Shell;

  function hideSplash() {
    const boot = document.getElementById('boot');
    if (!boot) return;
    boot.classList.add('is-done');
    setTimeout(() => boot.remove(), 400);
  }

  window.addEventListener('DOMContentLoaded', () => {
    // Fonts first, so the first screen never reflows; capped so a slow
    // network never holds the app.
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 1500))]).then(() => {
      if (Shell.onboarding && Shell.onboarding.needed) {
        Shell.onboarding.start(() => Shell.showHome());
      } else if (Shell.home) {
        Shell.showHome();
      } else {
        const first = games.keys().next().value;
        if (first) Shell.start(first);
      }
      hideSplash();
    });
  });
})();
