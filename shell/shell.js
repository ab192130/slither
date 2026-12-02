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
 *     mount(rootEl, ctx),        // ctx = { shell, agents, storage, audio, onboarding }
 *     pause(), resume(),
 *     unmount()
 *   });
 *
 * Load order: storage.js → audio.js → agent-link.js → shell.js → home.js
 *             → onboarding.js → appbar.js → games.
 *
 * Boot: the splash in index.html stays until fonts are ready. The first run
 * goes through onboarding (shell/onboarding.js), then the home screen
 * (shell/home.js). A game is mounted the first time it is picked and stays
 * mounted: going home pauses it, picking it again shows it as it was.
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

    // Picks a string for the current language from { az, en } (or a plain string).
    text(value) {
      if (!value) return '';
      if (typeof value === 'string') return value;
      return value[lang] || value.az || value.en || '';
    },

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
      return !!((Shell.home && Shell.home.open) || (Shell.onboarding && Shell.onboarding.open));
    },

    start(id) {
      const mod = games.get(id);
      if (!mod) throw new Error('Shell.start: unknown game ' + id);
      store.setItem('played.' + id, String(Date.now()));
      if (Shell.home) Shell.home.hide();
      if (active === mod) {
        if (typeof mod.resume === 'function') mod.resume();
        emit('screen', id);
        return;
      }
      if (active && typeof active.unmount === 'function') active.unmount();
      active = mod;
      mod.mount(document.getElementById('game-container'), {
        shell: Shell,
        agents: window.AgentLink || null,
        storage: window.HubStorage.game(mod.id),
        audio: window.soundEngine || null,
        onboarding: Shell.onboarding || null
      });
      emit('game', mod.id);
      emit('screen', mod.id);
    },

    // Back to the home screen. The active game is paused, not unmounted.
    showHome() {
      if (!Shell.home) return;
      if (active && typeof active.pause === 'function') active.pause();
      Shell.home.show();
      emit('screen', 'home');
    }
  };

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
