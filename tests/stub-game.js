/**
 * A second game for the hub contract tests: the smallest module the shell
 * accepts. It builds a marker into its root and removes it on unmount, like
 * a real game must. Loaded by the tests only, never by index.html.
 */
(function () {
  'use strict';
  let root = null;
  window.Shell.register({
    id: 'stub',
    title: 'Stub',
    description: { az: 'Test oyunu.', en: 'Test game.' },
    cover: '',
    stats: () => [],
    mount(el) {
      root = el;
      root.innerHTML = '<p id="stub-marker">stub</p>';
    },
    pause() {},
    resume() {},
    unmount() {
      if (root) root.replaceChildren();
      root = null;
    }
  });
})();
