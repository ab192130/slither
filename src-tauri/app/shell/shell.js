/**
 * HUB — SHELL
 * ------------------------------------------------------------------
 * The app around the games. It owns what every game shares (language,
 * storage, the agent link, the sound engine) and mounts one game at a time.
 *
 * A game registers a module:
 *   Shell.register({
 *     id, title,
 *     mount(rootEl, ctx),   // ctx = { shell, agents, storage, audio, onboarding }
 *     pause(), resume(),
 *     unmount()
 *   });
 *
 * Load order: storage.js → audio.js → agent-link.js → shell.js → launcher.js
 *             → onboarding.js → games.
 * shell.js comes after agent-link.js so the panel boots before a game mounts,
 * as it did before the shell existed.
 *
 * The app opens on the launcher (shell/launcher.js). A game is mounted the
 * first time it is picked and stays mounted: going back to the launcher
 * pauses it, picking it again shows it as it was.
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

    start(id) {
      const mod = games.get(id);
      if (!mod) throw new Error('Shell.start: unknown game ' + id);
      if (Shell.launcher) Shell.launcher.hide();
      if (active === mod) return;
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
    },

    // Back to the game list. The active game is paused, not unmounted.
    showLauncher() {
      if (!Shell.launcher) return;
      if (active && typeof active.pause === 'function') active.pause();
      Shell.launcher.show();
    }
  };

  window.Shell = Shell;

  window.addEventListener('DOMContentLoaded', () => {
    if (Shell.launcher) {
      Shell.launcher.show();
      if (Shell.onboarding) Shell.onboarding.maybeShowIntro();
    } else {
      const first = games.keys().next().value;
      if (first) Shell.start(first);
    }
  });
})();
