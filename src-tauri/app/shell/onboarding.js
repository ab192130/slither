/**
 * HUB — ONBOARDING
 * ------------------------------------------------------------------
 * Two layers, both one-time and both skippable:
 *
 *   App level   One intro screen about the agent link, shown over the
 *               launcher the first time the app opens. Enter or Esc closes
 *               it; the launcher footer opens it again.
 *   Game level  hintOnce(key, fn): a game shows a hint at the moment it
 *               applies (Slither: the first rival). fn returns false when it
 *               could not show the hint, so it is tried again next time.
 *
 * Seen flags live in hub.shell.seen.<key>.
 */
(function () {
  'use strict';

  const Shell = window.Shell;
  const store = window.HubStorage.shell;

  const STRINGS = {
    az: {
      eyebrow: 'NEURAL LINK',
      title: 'Agentlərin oyunun içindədir',
      points: [
        ['Panel', 'Claude, OpenCode və Codex sessiyaların soldakı paneldə görünür: işləyir, gözləyir, bitdi.'],
        ['Oyun', 'Oyunlar bu sessiyalara reaksiya verir. Slither-də hər işləyən sessiya öz rəngində rəqib ilandır.'],
        ['Məxfilik', 'Yalnız metadata oxunur: alət adları və vaxtlar. Prompt və kod heç vaxt oxunmur.']
      ],
      online: 'Bridge qoşulub. Sessiya açanda panelə düşəcək.',
      offlineSse: 'Bridge hələ qoşulmayıb. Terminalda <code>node bridge.js</code> işlət, panel özü qoşulacaq.',
      offlineDesktop: 'Agentlər avtomatik oxunur, ayrıca bridge lazım deyil.',
      cta: 'Davam et',
      skipHint: 'ENTER / ESC',
      reopen: 'Agent Link nədir?'
    },
    en: {
      eyebrow: 'NEURAL LINK',
      title: 'Your agents are in the game',
      points: [
        ['Panel', 'Your Claude, OpenCode and Codex sessions show up in the left panel: working, waiting, done.'],
        ['Game', 'Games react to those sessions. In Slither every working session is a rival snake in its own colour.'],
        ['Privacy', 'Only metadata is read: tool names and timings. Never prompts or code.']
      ],
      online: 'Bridge connected. Open a session and it shows up in the panel.',
      offlineSse: 'Bridge not connected yet. Run <code>node bridge.js</code> in a terminal; the panel connects on its own.',
      offlineDesktop: 'Agents are read automatically, no separate bridge needed.',
      cta: 'Continue',
      skipHint: 'ENTER / ESC',
      reopen: 'What is Agent Link?'
    }
  };

  function t() { return STRINGS[Shell.lang] || STRINGS.az; }

  function seen(key) { return store.getItem('seen.' + key) === '1'; }
  function markSeen(key) { store.setItem('seen.' + key, '1'); }

  function hintOnce(key, fn) {
    if (seen(key)) return false;
    let shown = true;
    try { shown = fn() !== false; } catch (e) { console.error(e); shown = false; }
    if (shown) markSeen(key);
    return shown;
  }

  // --- App intro -------------------------------------------------------

  let root = null;
  let statusEl = null;
  let statusTimer = null;
  let open = false;

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function statusHtml() {
    const link = window.AgentLink;
    const s = t();
    if (link && link.state.connected) return { cls: 'is-online', html: s.online };
    if (link && link.state.transport !== 'sse') return { cls: 'is-online', html: s.offlineDesktop };
    return { cls: 'is-offline', html: s.offlineSse };
  }

  function paintStatus() {
    if (!statusEl) return;
    const { cls, html } = statusHtml();
    statusEl.className = 'intro-status ' + cls;
    if (statusEl.innerHTML !== html) statusEl.innerHTML = html;
  }

  function build() {
    if (!root) {
      root = el('div', 'intro hidden');
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-labelledby', 'intro-title');
      const host = document.getElementById('canvas-wrapper') || document.body;
      host.append(root);
    }
    const s = t();
    const card = el('div', 'intro-card');
    const title = el('h2', 'intro-title', s.title);
    title.id = 'intro-title';
    card.append(el('div', 'brand-eyebrow', s.eyebrow), title);

    const list = el('ul', 'intro-points');
    for (const [label, body] of s.points) {
      const li = el('li', 'intro-point');
      li.append(el('span', 'intro-point-label', label), el('span', 'intro-point-body', body));
      list.append(li);
    }
    card.append(list);

    statusEl = el('p', 'intro-status');
    card.append(statusEl);
    paintStatus();

    const actions = el('div', 'intro-actions');
    const cta = el('button', 'intro-cta', s.cta);
    cta.type = 'button';
    cta.addEventListener('click', close);
    actions.append(cta, el('span', 'intro-skip', s.skipHint));
    card.append(actions);

    root.replaceChildren(card);
  }

  function show() {
    build();
    open = true;
    root.classList.remove('hidden');
    document.body.classList.add('intro-open');
    clearInterval(statusTimer);
    statusTimer = setInterval(paintStatus, 500); // the bridge may connect while it is open
    const cta = root.querySelector('.intro-cta');
    if (cta) cta.focus({ preventScroll: true });
  }

  function close() {
    if (!open) return;
    open = false;
    markSeen('intro');
    clearInterval(statusTimer);
    root.classList.add('hidden');
    document.body.classList.remove('intro-open');
    if (Shell.launcher && Shell.launcher.open) Shell.launcher.focus();
  }

  // Capture phase: the intro sits above the launcher, so it reads keys first.
  window.addEventListener('keydown', (e) => {
    if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
      close();
    } else if (e.code === 'KeyG') {
      return; // the sidebar toggle stays usable: the intro talks about it
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);

  Shell.on('lang', () => { if (root) build(); });

  Shell.onboarding = {
    seen,
    markSeen,
    hintOnce,
    showIntro: show,
    get introOpen() { return open; },
    get reopenLabel() { return t().reopen; },
    // First launch: called by the shell once the launcher is up.
    maybeShowIntro() { if (!seen('intro')) show(); }
  };
})();
