/**
 * Hub settings: one page of what every game shares (sound, language,
 * fullscreen, motion, impact). Opened from the app bar's gear, from a game's
 * own settings, or with Shell.settings.show(). Games keep their own settings
 * (palette, controls) in their own menus.
 *
 * Patterns: one page while there are few settings (Linear, Magnific
 * preferences), label left and control right (macOS), a focused row with a
 * soft fill and a one-line hint for it only (PS5, Xbox), segmented controls,
 * switches and sliders that apply at once, no Save button (iOS, macOS).
 *
 * Keys: ↑/↓ (W/S) move, ←/→ (A/D) change, Enter/Space toggle, Esc back.
 */
(function () {
  'use strict';
  const Shell = window.Shell;

  const STRINGS = {
    az: {
      title: 'Ayarlar', back: 'geri',
      sound: 'Səs', langDisplay: 'Dil və ekran', access: 'Əlçatanlıq',
      profile: 'Profil', master: 'Ümumi həcm', sfx: 'Effektlər', ambient: 'Ambient',
      lang: 'Dil', fullscreen: 'Tam ekran', motion: 'Hərəkət', impact: 'Təsir effektləri',
      opt: { off: 'Bağlı', quiet: 'Sakit', full: 'Tam', system: 'Sistem', reduce: 'Azaldılmış', az: 'AZ', en: 'EN' },
      hint: {
        'profile.off': 'Heç bir səs.',
        'profile.quiet': 'Heç nə öz-özünə çalmır, yalnız ekranın göstərə bilmədiyi anlar üçün səs.',
        'profile.full': 'Bütün effektlər, ambient və keçid səsləri.',
        'motion.system': 'Əməliyyat sisteminin ayarına uyğun.',
        'motion.reduce': 'Keçidlər ani, ekran sakit.',
        'motion.full': 'Bütün animasiyalar.',
        impact: 'Ekran silkələnməsi, partlayışlar və işıq çaxması.',
        off: 'Səs bağlıdır.'
      }
    },
    en: {
      title: 'Settings', back: 'back',
      sound: 'Sound', langDisplay: 'Language and display', access: 'Accessibility',
      profile: 'Profile', master: 'Master volume', sfx: 'Effects', ambient: 'Ambient',
      lang: 'Language', fullscreen: 'Fullscreen', motion: 'Motion', impact: 'Impact effects',
      opt: { off: 'Off', quiet: 'Quiet', full: 'Full', system: 'System', reduce: 'Reduced', az: 'AZ', en: 'EN' },
      hint: {
        'profile.off': 'No sound.',
        'profile.quiet': 'Nothing plays on its own; sound only where the screen cannot carry the moment.',
        'profile.full': 'Every effect, the ambient bed and the door cues.',
        'motion.system': 'Follows your operating system.',
        'motion.reduce': 'Instant transitions, a calm screen.',
        'motion.full': 'Every animation.',
        impact: 'Screen shake, bursts and flashes.',
        off: 'Sound is off.'
      }
    }
  };
  const t = () => STRINGS[Shell.lang] || STRINGS.az;
  const audio = () => window.soundEngine;
  const soundOff = () => !audio() || audio().profile === 'off';

  function toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    else if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }

  const ROWS = [
    { key: 'profile', sec: 'sound', type: 'seg', opts: ['off', 'quiet', 'full'],
      get: () => audio().profile, set: (v) => audio().setProfile(v) },
    { key: 'master', sec: 'sound', type: 'slider', disabled: soundOff,
      get: () => Math.round(audio().masterVolume * 100), set: (v) => audio().setMasterVolume(v / 100) },
    { key: 'sfx', sec: 'sound', type: 'slider', disabled: soundOff,
      get: () => Math.round(audio().sfxVolume * 100), set: (v) => audio().setSfxVolume(v / 100) },
    { key: 'ambient', sec: 'sound', type: 'toggle', disabled: soundOff,
      get: () => audio().ambientEnabled, set: (v) => audio().setAmbientEnabled(v) },
    { key: 'lang', sec: 'langDisplay', type: 'seg', opts: Shell.LANGS,
      get: () => Shell.lang, set: (v) => Shell.setLang(v) },
    { key: 'fullscreen', sec: 'langDisplay', type: 'toggle',
      get: () => !!document.fullscreenElement, set: () => toggleFullscreen() },
    { key: 'motion', sec: 'access', type: 'seg', opts: Shell.MOTIONS,
      get: () => Shell.motion, set: (v) => Shell.setMotion(v) },
    { key: 'impact', sec: 'access', type: 'toggle',
      get: () => Shell.impact, set: (v) => Shell.setImpact(v) }
  ];
  const STEP = 5; // slider step, keyboard and pointer

  let root = null;
  let open = false;
  let from = 'home'; // where Esc returns: 'home' or 'game'
  let focus = 0;
  let fadeTimer = null;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function ensureRoot() {
    if (root) return root;
    root = el('section', 'shell-ui settings hidden');
    root.id = 'settings';
    root.setAttribute('aria-label', 'Settings');
    (document.getElementById('canvas-wrapper') || document.body).append(root);
    // Pointer: hovering a row focuses it (as the arrow keys would).
    root.addEventListener('pointermove', (e) => {
      const row = e.target.closest('.set-row');
      if (row && Number(row.dataset.i) !== focus) { focus = Number(row.dataset.i); paintFocus(); }
    });
    return root;
  }

  function control(row, i) {
    const s = t();
    if (row.type === 'seg') {
      const g = el('div', 'set-seg');
      g.setAttribute('role', 'radiogroup');
      row.opts.forEach((o) => {
        const b = el('button', '', s.opt[o] || o);
        b.type = 'button';
        b.dataset.v = o;
        b.setAttribute('role', 'radio');
        b.addEventListener('click', () => { focus = i; change(row, o); });
        g.append(b);
      });
      return g;
    }
    if (row.type === 'slider') {
      const w = el('span', 'set-slider');
      const input = el('input');
      input.type = 'range'; input.min = '0'; input.max = '100'; input.step = String(STEP);
      input.tabIndex = -1;
      input.setAttribute('aria-label', s[row.key]);
      const num = el('span', 'set-num');
      input.addEventListener('input', () => { focus = i; change(row, Number(input.value), true); });
      input.addEventListener('change', () => tick());
      w.append(input, num);
      return w;
    }
    const b = el('button', 'set-switch');
    b.type = 'button';
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-label', s[row.key]);
    b.addEventListener('click', () => { focus = i; change(row, !row.get()); });
    return b;
  }

  function render() {
    ensureRoot();
    const s = t();
    root.replaceChildren();
    const main = el('div', 'set-main');
    const top = el('div', 'set-top');
    const esc = el('span', 'set-esc');
    esc.append(el('kbd', '', 'Esc'), document.createTextNode(' ' + s.back));
    top.append(el('h1', '', s.title), esc);
    main.append(top);
    let sec = null;
    ROWS.forEach((row, i) => {
      if (row.sec !== sec) {
        sec = row.sec;
        main.append(el('div', 'set-sec', s[sec]));
      }
      const r = el('div', 'set-row');
      r.dataset.i = String(i);
      r.dataset.key = row.key;
      r.append(el('span', 'set-label', s[row.key]), control(row, i));
      r.addEventListener('click', (e) => { if (e.target === r || e.target.classList.contains('set-label')) { focus = i; paintFocus(); } });
      main.append(r);
      const next = ROWS[i + 1];
      if (!next || next.sec !== row.sec) {
        const h = el('div', 'set-hint');
        h.dataset.sec = row.sec;
        main.append(h);
      }
    });
    root.append(main);
    paint();
  }

  // Values, disabled states and the focused row.
  function paint() {
    if (!root) return;
    ROWS.forEach((row, i) => {
      const r = root.querySelector(`.set-row[data-i="${i}"]`);
      if (!r) return;
      const off = !!(row.disabled && row.disabled());
      r.classList.toggle('is-off', off);
      const v = row.get();
      if (row.type === 'seg') {
        r.querySelectorAll('[role="radio"]').forEach((b) => {
          const on = b.dataset.v === v;
          b.classList.toggle('on', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
      } else if (row.type === 'slider') {
        const input = r.querySelector('input');
        input.value = String(v);
        input.disabled = off;
        input.style.setProperty('--fill', v + '%');
        r.querySelector('.set-num').textContent = String(v);
      } else {
        const b = r.querySelector('.set-switch');
        b.classList.toggle('on', !!v);
        b.setAttribute('aria-checked', v ? 'true' : 'false');
        b.disabled = off;
      }
    });
    paintFocus();
  }

  function paintFocus() {
    if (!root) return;
    root.querySelectorAll('.set-row').forEach((r) => r.classList.toggle('focus', Number(r.dataset.i) === focus));
    const row = ROWS[focus];
    const s = t();
    let hint = '';
    if (row.disabled && row.disabled()) hint = s.hint.off;
    else hint = s.hint[row.key + '.' + row.get()] || s.hint[row.key] || '';
    root.querySelectorAll('.set-hint').forEach((h) => { h.textContent = h.dataset.sec === row.sec ? hint : ''; });
    const r = root.querySelector(`.set-row[data-i="${focus}"]`);
    if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' });
  }

  // A short confirm, so a level change is heard (not on every drag step).
  function tick() {
    const a = audio();
    if (a && a.sfxEnabled) a.playTactileClick();
  }

  function change(row, value, silent) {
    if (row.disabled && row.disabled()) return;
    row.set(value);
    paint();
    if (!silent && row.key !== 'profile') tick();
    if (row.key === 'profile') tick(); // confirms in the new profile
  }

  function adjust(delta) {
    const row = ROWS[focus];
    if (row.disabled && row.disabled()) return;
    if (row.type === 'seg') {
      const i = row.opts.indexOf(row.get());
      change(row, row.opts[Math.max(0, Math.min(row.opts.length - 1, i + delta))]);
    } else if (row.type === 'slider') {
      change(row, Math.max(0, Math.min(100, row.get() + delta * STEP)));
    } else {
      change(row, delta > 0);
    }
  }

  function activate() {
    const row = ROWS[focus];
    if (row.type === 'toggle') change(row, !row.get());
    else if (row.type === 'seg') {
      const i = row.opts.indexOf(row.get());
      change(row, row.opts[(i + 1) % row.opts.length]);
    }
  }

  function show() {
    if (open) return;
    ensureRoot();
    from = Shell.home && Shell.home.open ? 'home' : (Shell.active ? 'game' : 'home');
    if (from === 'game' && typeof Shell.active.pause === 'function') Shell.active.pause();
    open = true;
    focus = 0;
    render();
    clearTimeout(fadeTimer);
    root.classList.remove('hidden');
    document.body.classList.add('settings-open');
    if (Shell.reducedMotion) root.classList.add('is-visible');
    else requestAnimationFrame(() => root.classList.add('is-visible'));
    Shell.emit('screen', 'settings');
  }

  // resume: false when another screen takes over (Home), which pauses anyway.
  function hide(resume = true) {
    if (!open) return;
    open = false;
    root.classList.remove('is-visible');
    document.body.classList.remove('settings-open');
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.classList.add('hidden'), Shell.reducedMotion ? 0 : 160);
    if (resume && from === 'game' && Shell.active && typeof Shell.active.resume === 'function') {
      Shell.active.resume();
    }
    Shell.emit('screen', from === 'game' && Shell.active ? Shell.active.id : 'home');
  }

  // Capture phase: the settings page owns the keyboard while it is open.
  window.addEventListener('keydown', (e) => {
    if (!open) return;
    const k = e.code;
    let handled = true;
    if (k === 'Escape') hide();
    else if (k === 'ArrowUp' || k === 'KeyW') { focus = (focus - 1 + ROWS.length) % ROWS.length; paintFocus(); }
    else if (k === 'ArrowDown' || k === 'KeyS') { focus = (focus + 1) % ROWS.length; paintFocus(); }
    else if (k === 'ArrowLeft' || k === 'KeyA') adjust(-1);
    else if (k === 'ArrowRight' || k === 'KeyD') adjust(1);
    else if (k === 'Enter' || k === 'Space') activate();
    else handled = false;
    if (handled) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  Shell.on('lang', () => { if (open) render(); });
  Shell.on('motion', () => { if (open) paint(); });
  Shell.on('impact', () => { if (open) paint(); });
  // F in a game, or the window's own controls, can change fullscreen.
  document.addEventListener('fullscreenchange', () => { if (open) paint(); });

  Shell.settings = {
    show,
    hide,
    toggle() { if (open) hide(); else show(); },
    get open() { return open; }
  };
})();
