/**
 * HUB — HOME
 * ------------------------------------------------------------------
 * The screen the app opens on (after the first-run onboarding). Covers the
 * arena only; the agent sidebar stays.
 *
 *   greeting            by time of day
 *   hero                the last played game (or the first one): real cover
 *                       frame, one sentence, its stats, Play
 *   All games           one tile per game
 *
 * The first time an agent session is working while home is open, a coach
 * mark points at its sidebar row (shell/onboarding.js).
 */
(function () {
  'use strict';

  const Shell = window.Shell;

  const STRINGS = {
    az: {
      greet: ['Gecən xeyir', 'Sabahın xeyir', 'Günortan xeyir', 'Axşamın xeyir'],
      last: 'Son oynanılan', fresh: 'Yeni', play: 'Oyna', all: 'Bütün oyunlar',
      coachTitle: 'Bu sənin agentindir', coachOk: 'Anladım'
    },
    en: {
      greet: ['Good night', 'Good morning', 'Good afternoon', 'Good evening'],
      last: 'Last played', fresh: 'New', play: 'Play', all: 'All games',
      coachTitle: 'This is your agent', coachOk: 'Got it'
    }
  };

  let root = null;
  let open = false;
  let unsubscribe = null;

  function t() { return STRINGS[Shell.lang] || STRINGS.az; }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function arrow() {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 16 16');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
    return s;
  }

  function greeting() {
    const h = new Date().getHours();
    const i = h < 5 ? 0 : h < 12 ? 1 : h < 18 ? 2 : h < 23 ? 3 : 0;
    return t().greet[i];
  }

  // Own wording: Chromium ships no Azerbaijani data for Intl.RelativeTimeFormat
  // (it falls back to English), and the shell has only two languages.
  const AGO = {
    az: { now: 'indi', min: 'dəq əvvəl', hour: 'saat əvvəl', yesterday: 'dünən', day: 'gün əvvəl', week: 'həftə əvvəl', month: 'ay əvvəl', year: 'il əvvəl' },
    en: { now: 'just now', min: 'min ago', hour: 'h ago', yesterday: 'yesterday', day: 'days ago', week: 'weeks ago', month: 'months ago', year: 'years ago' }
  };

  function ago(ts) {
    if (!ts) return '';
    const w = AGO[Shell.lang] || AGO.az;
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return w.now;
    if (m < 60) return m + ' ' + w.min;
    const h = Math.floor(m / 60);
    if (h < 24) return h + ' ' + w.hour;
    const d = Math.floor(h / 24);
    if (d === 1) return w.yesterday;
    if (d < 7) return d + ' ' + w.day;
    if (d < 30) return Math.floor(d / 7) + ' ' + w.week;
    if (d < 365) return Math.floor(d / 30) + ' ' + w.month;
    return Math.floor(d / 365) + ' ' + w.year;
  }

  function heroGame() {
    const games = Shell.games;
    let best = games[0];
    for (const g of games) if (Shell.lastPlayed(g.id) > Shell.lastPlayed(best.id)) best = g;
    return best;
  }

  function statsFor(mod) {
    if (typeof mod.stats !== 'function') return [];
    try { return mod.stats(window.HubStorage.game(mod.id), window.AgentLink) || []; } catch (_) { return []; }
  }

  function render() {
    root = document.getElementById('home');
    if (!root) return;
    const s = t();
    const hero = heroGame();
    const frame = el('div', 'home-frame');

    frame.append(el('h1', 'home-greet', greeting()));

    if (hero) {
      const card = el('section', 'home-hero');
      const img = el('img', 'home-hero-cover');
      img.src = hero.cover || '';
      img.alt = '';
      const info = el('div', 'home-hero-info');
      const played = Shell.lastPlayed(hero.id);
      info.append(
        el('div', 'home-kicker', played ? s.last + ' · ' + ago(played) : s.fresh),
        el('h2', 'home-hero-title', hero.title),
        el('p', 'home-hero-desc', Shell.text(hero.description))
      );
      const stats = statsFor(hero);
      if (stats.length) {
        const row = el('div', 'home-stats');
        for (const st of stats) {
          const cell = el('div', 'home-stat');
          cell.append(el('b', null, String(st.value)), el('span', null, Shell.text(st.label)));
          row.append(cell);
        }
        info.append(row);
      }
      const play = el('button', 'shell-btn home-play', s.play);
      play.type = 'button';
      play.append(arrow());
      play.addEventListener('click', () => Shell.start(hero.id));
      info.append(play);
      card.append(img, info);
      frame.append(card);
    }

    const head = el('div', 'home-row-title', s.all);
    head.append(el('span', null, '›'));
    const tiles = el('div', 'home-tiles');
    for (const g of Shell.games) {
      const tile = el('button', 'home-tile');
      tile.type = 'button';
      const img = el('img');
      img.src = g.cover || '';
      img.alt = '';
      const meta = el('div', 'home-tile-meta');
      meta.append(el('span', 'home-tile-name', g.title), el('span', 'home-tile-when', ago(Shell.lastPlayed(g.id))));
      tile.append(img, meta);
      tile.addEventListener('click', () => Shell.start(g.id));
      tiles.append(tile);
    }
    frame.append(head, tiles);

    root.replaceChildren(frame);
  }

  // --- coach mark: "this row is that snake" ---------------------------

  function maybeCoach() {
    const ob = Shell.onboarding;
    const link = window.AgentLink;
    if (!open || !ob || !link || ob.seen('coach.agent')) return;
    const working = [...link.state.sessions.values()].find((s) => s.status === 'active' || s.status === 'start');
    if (!working) return;
    const row = link.rowEl && link.rowEl(working.id);
    if (!row) return; // panel hidden or not rendered yet: try on the next snapshot
    const hero = heroGame();
    const body = (hero && Shell.text(hero.agentHint)) || '';
    ob.coach(row, {
      key: 'coach.agent',
      title: t().coachTitle,
      image: hero && hero.cover,
      body: body.replace('{name}', working.name),
      action: t().coachOk
    });
  }

  function show() {
    render();
    if (!root) return;
    open = true;
    root.classList.remove('hidden');
    document.body.classList.add('home-open');
    const play = root.querySelector('.home-play');
    if (play) play.focus({ preventScroll: true });
    if (window.AgentLink && !unsubscribe) {
      const fn = () => maybeCoach();
      window.AgentLink.on('agents.snapshot', fn);
      unsubscribe = () => window.AgentLink.off('agents.snapshot', fn);
    }
    setTimeout(maybeCoach, 300); // after the sidebar has painted its rows
  }

  function hide() {
    if (!root) return;
    open = false;
    root.classList.add('hidden');
    document.body.classList.remove('home-open');
    if (unsubscribe) { unsubscribe(); unsubscribe = null; }
    if (Shell.onboarding) Shell.onboarding.closeCoach();
  }

  // Enter/Space on a home button must not also reach the game that click
  // mounts (Enter on its title screen would start a run).
  window.addEventListener('keydown', (e) => {
    if (!open || (Shell.onboarding && Shell.onboarding.open)) return;
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const target = root.contains(document.activeElement) ? document.activeElement : root.querySelector('.home-play');
    if (target && typeof target.click === 'function') target.click();
  }, true);

  Shell.on('lang', () => { if (open) render(); });

  Shell.home = {
    show,
    hide,
    get open() { return open; }
  };
})();
