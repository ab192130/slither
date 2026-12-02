/**
 * HUB — LAUNCHER
 * ------------------------------------------------------------------
 * The first screen: one card per registered game, each with a small live
 * preview the game draws itself (module.preview(canvas) → stop function).
 *
 * Keyboard: ←/→ (or A/D, ↑/↓, W/S) moves between cards, Enter/Space plays.
 * A game returns here with Shell.showLauncher() (Esc on its title screen).
 *
 * The sidebar stays visible: the launcher covers only the arena area.
 */
(function () {
  'use strict';

  const STRINGS = {
    az: {
      eyebrow: 'NEURAL ARCADE SYSTEM',
      title: 'Oyunlar',
      play: 'Oyna',
      navMove: 'SEÇ',
      navPlay: 'OYNA'
    },
    en: {
      eyebrow: 'NEURAL ARCADE SYSTEM',
      title: 'Games',
      play: 'Play',
      navMove: 'SELECT',
      navPlay: 'PLAY'
    }
  };

  const Shell = window.Shell;
  let root = null;
  let cards = [];
  let index = 0;
  let open = false;
  let stops = [];

  function t() { return STRINGS[Shell.lang] || STRINGS.az; }

  function textFor(value) {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[Shell.lang] || value.az || value.en || '';
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function build() {
    root = document.getElementById('launcher');
    if (!root) return;
    root.replaceChildren();

    const frame = el('div', 'launcher-frame');

    const header = el('header', 'launcher-header');
    const brand = el('div', 'launcher-brand');
    brand.append(el('div', 'brand-eyebrow', t().eyebrow), el('h1', 'launcher-title', t().title));
    const langs = el('div', 'lang-group');
    for (const l of Shell.LANGS) {
      const b = el('button', 'lang-btn' + (l === Shell.lang ? ' active' : ''), l.toUpperCase());
      b.type = 'button';
      b.addEventListener('click', () => Shell.setLang(l));
      langs.append(b);
    }
    header.append(brand, langs);

    const grid = el('div', 'launcher-grid');
    grid.setAttribute('role', 'list');
    cards = Shell.games.map((mod, i) => {
      const card = el('button', 'launcher-card');
      card.type = 'button';
      card.setAttribute('role', 'listitem');
      card.dataset.game = mod.id;

      const preview = el('canvas', 'launcher-preview');
      preview.setAttribute('aria-hidden', 'true');
      const body = el('div', 'launcher-card-body');
      const titleRow = el('div', 'launcher-card-title');
      const name = el('span', null, mod.title);
      // A game's name is a brand, not UI copy: keep its own casing rules
      // (so Slither never becomes SLİTHER under lang="az").
      name.lang = mod.titleLang || 'en';
      titleRow.append(el('span', 'launcher-card-cursor', '▸'), name);
      body.append(titleRow);
      const tagline = textFor(mod.tagline);
      if (tagline) body.append(el('p', 'launcher-card-tagline', tagline));
      body.append(el('span', 'launcher-card-play', t().play));
      card.append(preview, body);

      card.addEventListener('mouseenter', () => select(i, false));
      card.addEventListener('focus', () => select(i, false));
      card.addEventListener('click', () => { select(i, false); play(); });
      return { card, preview, mod };
    });
    grid.append(...cards.map((c) => c.card));

    const footer = el('footer', 'launcher-footer');
    const keys = el('span', 'launcher-keys');
    keys.innerHTML =
      '<span class="key-hint">←/→</span> <span class="key-hint">A/D</span> ' + t().navMove +
      ' &nbsp;•&nbsp; <span class="key-hint">ENTER/SPACE</span> ' + t().navPlay;
    footer.append(keys);
    if (Shell.onboarding) {
      const again = el('button', 'launcher-intro-link', Shell.onboarding.reopenLabel);
      again.type = 'button';
      again.addEventListener('click', () => Shell.onboarding.showIntro());
      footer.append(again);
    }

    frame.append(header, grid, footer);
    root.append(frame);
    index = Math.min(index, Math.max(0, cards.length - 1));
    paintSelection();
    if (open) startPreviews();
  }

  function paintSelection() {
    cards.forEach((c, i) => c.card.classList.toggle('active', i === index));
  }

  function select(i, sound = true) {
    if (!cards.length) return;
    const next = (i + cards.length) % cards.length;
    if (next === index) return;
    index = next;
    if (sound && window.soundEngine) window.soundEngine.playMenuMove();
    paintSelection();
  }

  function startPreviews() {
    stopPreviews();
    for (const c of cards) {
      if (typeof c.mod.preview !== 'function') continue;
      const stop = c.mod.preview(c.preview);
      if (typeof stop === 'function') stops.push(stop);
    }
  }

  function stopPreviews() {
    stops.forEach((s) => { try { s(); } catch (_) {} });
    stops = [];
  }

  function play() {
    const c = cards[index];
    if (!c) return;
    if (window.soundEngine) window.soundEngine.playMenuSelect();
    hide();
    Shell.start(c.mod.id);
  }

  function show() {
    if (!root) build();
    if (!root) return;
    open = true;
    root.classList.remove('hidden');
    document.body.classList.add('launcher-open');
    startPreviews();
    focusCurrent();
  }

  function focusCurrent() {
    const c = cards[index];
    if (c) c.card.focus({ preventScroll: true });
  }

  function hide() {
    if (!root) return;
    open = false;
    root.classList.add('hidden');
    document.body.classList.remove('launcher-open');
    stopPreviews();
    if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
  }

  window.addEventListener('keydown', (e) => {
    if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (window.soundEngine) window.soundEngine.ensureContext();
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': case 'ArrowUp': case 'KeyW':
        select(index - 1); break;
      case 'ArrowRight': case 'KeyD': case 'ArrowDown': case 'KeyS':
        select(index + 1); break;
      case 'Enter': case 'Space':
        play(); break;
      default:
        return;
    }
    // The launcher listens before any game does: a key it used must not
    // also reach the game it just opened (Enter would start a run).
    e.preventDefault();
    e.stopImmediatePropagation();
  });

  Shell.on('lang', () => { if (root) build(); });

  Shell.launcher = {
    show,
    hide,
    focus: focusCurrent,
    get open() { return open; }
  };
})();
