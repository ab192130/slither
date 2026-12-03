/**
 * SLITHER — game module
 * ------------------------------------------------------------------
 * Plugs the snake game into the shell (shell/shell.js). Its DOM (HUD,
 * menus, reports) is games/snake/view.js, built into the shell's game root
 * on mount and removed on unmount.
 */
(function () {
  'use strict';

  let game = null;
  let pausedByShell = false; // set by pause(), read by resume()
  let mountedRoot = null;     // the shell's game root while mounted

  window.Shell.register({
    id: 'snake',
    title: 'Slither',
    description: {
      az: 'İşləyən hər agent sessiyası arenada öz rəngində rəqib ilandır.',
      en: 'Every working agent session is a rival snake in its own colour.'
    },
    // A real frame: three agent rivals and the player (games/snake/cover.webp).
    cover: 'games/snake/cover.webp',
    // Coach mark on the home screen, pointing at a working session's row.
    agentHint: {
      az: '{name} işləyəndə Slither-də öz rəngində rəqib ilan kimi görünür.',
      en: 'While {name} works, it shows up in Slither as a rival snake in its own colour.'
    },

    stats(storage, agents) {
      const working = agents
        ? [...agents.state.sessions.values()].filter((s) => s.status === 'active' || s.status === 'start' || s.status === 'fault').length
        : 0;
      return [
        { value: Number(storage.getItem('high')) || 0, label: { az: 'Rekord', en: 'Best' } },
        { value: working, label: { az: 'Agent arenada', en: 'Agents in arena' } },
        { value: Number(storage.getItem('plays')) || 0, label: { az: 'Oyun', en: 'Runs' } }
      ];
    },

    mount(root, ctx) {
      root.innerHTML = window.SNAKE_VIEW;
      mountedRoot = root;
      game = new CyberSnakeGame(Object.assign({ root }, ctx));
      window.game = game; // kept for console debugging and the test harness
    },

    // The arena canvas while the game sits on its title screen (a live arena
    // with the real agents as rivals). Null once a run exists: a frozen run is
    // not a backdrop.
    liveCanvas() {
      return game && game.state === 'START' ? document.getElementById('game-canvas') : null;
    },

    // The shell resumes only a pause it made itself: a run the player paused
    // before going Home comes back still paused, on its pause menu.
    pause() {
      pausedByShell = !!game && game.state === 'PLAYING';
      if (pausedByShell) game.togglePause(true);
    },

    resume() {
      if (pausedByShell && game && game.state === 'PAUSED') game.togglePause(true);
      pausedByShell = false;
    },

    // Stops the frame loop and drops every listener, observer and agent
    // subscription the game holds (game.teardown()).
    unmount() {
      if (!game) return;
      game.teardown();
      if (mountedRoot) mountedRoot.replaceChildren();
      mountedRoot = null;
      pausedByShell = false;
      game = null;
      window.game = null;
    }
  });
})();
