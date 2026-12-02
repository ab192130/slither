/**
 * HUB — STORAGE
 * ------------------------------------------------------------------
 * One localStorage namespace for the whole app:
 *   hub.shell.<key>        settings every game shares (language, sound, agent panel)
 *   hub.games.<id>.<key>   a single game's own data (records, tuning, ...)
 *
 * Games never touch localStorage directly: the shell hands each one a
 * scope (ctx.storage) with the same getItem / setItem / removeItem shape.
 *
 * Old flat `slither_*` keys are copied over once and left in place, so an
 * older build still finds its data if someone rolls back.
 */
(function () {
  'use strict';

  const ROOT = 'hub.';
  const MIGRATED_FLAG = ROOT + 'migrated.v1';

  const LEGACY = {
    slither_lang: 'shell.lang',
    slither_sound: 'shell.sound',
    slither_ambient: 'shell.ambient',
    slither_agent_feed_v2: 'shell.agent.visible',
    slither_agent_done_open: 'shell.agent.doneOpen',
    slither_agent_url: 'shell.agent.url',
    slither_high: 'games.snake.high',
    slither_theme: 'games.snake.theme',
    slither_ach: 'games.snake.ach',
    slither_impact: 'games.snake.impact',
    slither_arrow_boost: 'games.snake.arrowBoost',
    slither_rivalry: 'games.snake.rivalry',
    slither_tune: 'games.snake.tune'
  };

  function migrate() {
    try {
      if (localStorage.getItem(MIGRATED_FLAG) === '1') return;
      for (const [oldKey, newKey] of Object.entries(LEGACY)) {
        const value = localStorage.getItem(oldKey);
        if (value !== null && localStorage.getItem(ROOT + newKey) === null) {
          localStorage.setItem(ROOT + newKey, value);
        }
      }
      localStorage.setItem(MIGRATED_FLAG, '1');
    } catch (_) { /* storage blocked: every read falls back to defaults */ }
  }

  function scope(prefix) {
    const full = (key) => ROOT + prefix + '.' + key;
    return {
      getItem(key) {
        try { return localStorage.getItem(full(key)); } catch (_) { return null; }
      },
      setItem(key, value) {
        try { localStorage.setItem(full(key), String(value)); } catch (_) {}
      },
      removeItem(key) {
        try { localStorage.removeItem(full(key)); } catch (_) {}
      }
    };
  }

  migrate();

  window.HubStorage = {
    scope,
    shell: scope('shell'),
    game: (id) => scope('games.' + id)
  };
})();
