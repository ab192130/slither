/**
 * HUB — APP BAR
 * ------------------------------------------------------------------
 * The window's own title bar (the desktop build turns the native one off):
 *
 *   left    Home · Agents panel (G) | Back (home ↔ the open game)
 *   middle  drag region (double-click maximizes, Tauri handles it)
 *   right   minimize · maximize · close — desktop build only
 */
(function () {
  'use strict';

  const Shell = window.Shell;
  const bar = document.getElementById('app-bar');
  if (!bar) return;

  const tauri = window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function';
  if (tauri) document.body.classList.add('is-desktop');

  const STRINGS = {
    az: { home: 'Ana səhifə', agents: 'Agentlər', settings: 'Ayarlar', back: 'Geri', min: 'Kiçilt', max: 'Böyüt', close: 'Bağla' },
    en: { home: 'Home', agents: 'Agents', settings: 'Settings', back: 'Back', min: 'Minimize', max: 'Maximize', close: 'Close' }
  };

  function label() {
    const t = STRINGS[Shell.lang] || STRINGS.az;
    const set = (sel, text) => {
      const b = bar.querySelector(sel);
      if (b) { b.title = text; b.setAttribute('aria-label', text); }
    };
    set('[data-bar="home"]', t.home);
    set('[data-ide-action="toggle"]', t.agents + ' [G]');
    set('[data-bar="settings"]', t.settings);
    set('[data-bar="back"]', t.back);
    set('[data-win="min"]', t.min);
    set('[data-win="max"]', t.max);
    set('[data-win="close"]', t.close);
  }

  function sync() {
    const homeOpen = !!(Shell.home && Shell.home.open);
    const settingsOpen = !!(Shell.settings && Shell.settings.open);
    bar.querySelector('[data-bar="home"]').classList.toggle('on', homeOpen && !settingsOpen);
    const gear = bar.querySelector('[data-bar="settings"]');
    if (gear) gear.classList.toggle('on', settingsOpen);
    // Back closes settings; goes home from a game, and from home back into
    // the game left open.
    bar.querySelector('[data-bar="back"]').disabled = !settingsOpen && homeOpen && !Shell.active;
  }

  function win(cmd) {
    if (!tauri) return;
    window.__TAURI_INTERNALS__.invoke('plugin:window|' + cmd, { label: 'main' }).catch((e) => console.warn(e));
  }

  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.bar === 'home') Shell.showHome();
    else if (b.dataset.bar === 'settings') { if (Shell.settings) Shell.settings.toggle(); }
    else if (b.dataset.bar === 'back') {
      if (Shell.settings && Shell.settings.open) Shell.settings.hide();
      else if (Shell.home && Shell.home.open && Shell.active) Shell.start(Shell.active.id);
      else Shell.showHome();
    } else if (b.dataset.win === 'min') win('minimize');
    else if (b.dataset.win === 'max') win('toggle_maximize');
    else if (b.dataset.win === 'close') win('close');
    b.blur(); // keyboard focus stays with the game, not the bar
  });

  Shell.on('screen', sync);
  Shell.on('lang', label);
  label();
  sync();
})();
