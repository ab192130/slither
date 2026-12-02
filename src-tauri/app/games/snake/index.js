/**
 * SLITHER — game module
 * ------------------------------------------------------------------
 * Plugs the snake game into the shell (shell/shell.js). Its DOM (HUD,
 * menus, reports) still lives in index.html; moving it here comes later.
 */
(function () {
  'use strict';

  let game = null;

  window.Shell.register({
    id: 'snake',
    title: 'Slither',
    tagline: {
      az: 'Zərrələri topla, divardan qaç. Agentlərin rəqib ilan kimi arenaya çıxır.',
      en: 'Collect motes, dodge the walls. Your agents enter the arena as rival snakes.'
    },

    preview(canvas) {
      return window.SlitherPreview ? window.SlitherPreview(canvas) : null;
    },

    mount(root, ctx) {
      game = new CyberSnakeGame(ctx);
      window.game = game; // kept for console debugging and the test harness
    },

    pause() {
      if (game && game.state === 'PLAYING') game.togglePause();
    },

    resume() {
      if (game && game.state === 'PAUSED') game.togglePause();
    },

    // Stops the frame loop only. Window listeners stay bound; a full
    // teardown is needed once a second game can replace this one.
    unmount() {
      if (!game) return;
      game.stopped = true;
      game = null;
      window.game = null;
    }
  });
})();
