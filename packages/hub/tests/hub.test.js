/**
 * Hub contract tests: what the shell promises a game, and what a game owes
 * the shell (shell/shell.js). Each test drives the real page in headless
 * Chrome through window.Shell, with a stub second game (stub-game.js).
 *
 *   pnpm test                # needs Chrome; set CHROME_PATH if it is not found
 */
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { DOOR, launch, openHub: open } = require('./helpers');

let browser;
before(async () => { browser = await launch(); });
after(async () => { if (browser) await browser.close(); });
const openHub = (opts) => open(browser, opts);

test('a swapped-out game leaves no DOM, listeners, subscriptions or sound', async () => {
  const { page, errors } = await openHub();
  const r = await page.evaluate(async (DOOR) => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const a = window.soundEngine;
    let subs = 0;
    const on = window.AgentLink.on;
    // Only the game's own subscriptions: the home screen keeps its own.
    window.AgentLink.on = (t, f) => {
      const off = on(t, f);
      if (!(new Error().stack || '').includes('games/snake')) return off;
      subs++;
      return () => { subs--; off(); };
    };
    const live = () => window.__listeners.filter((s) => !(s && s.aborted)).length;
    const state = () => ({
      listeners: live(), subs,
      canvas: !!document.getElementById('game-canvas'),
      tuner: !!document.getElementById('tuning-panel'),
      stub: !!document.getElementById('stub-marker'),
      ambient: a.isAmbientPlaying, boost: !!a.boostLoop
    });
    a.setProfile('full'); a.applyAmbient(true); a.ensureContext();
    // Home has already warmed snake behind it: swap it out first, so the
    // counted mount below is a fresh one.
    window.Shell.start('stub'); await wait(DOOR);
    window.Shell.start('snake'); await wait(DOOR);
    window.game.startGame(); await wait(300);
    a.startBoostLoop(); await wait(100);
    const mounted = state();
    window.Shell.start('stub'); await wait(DOOR);
    return { mounted, after: state(), unsignalled: window.__listeners.filter((s) => !s).length };
  }, DOOR);
  await page.close();

  assert.ok(r.mounted.listeners > 0 && r.mounted.subs > 0 && r.mounted.canvas, 'snake mounted');
  assert.ok(r.mounted.ambient && r.mounted.boost, 'snake sound running');
  assert.equal(r.unsignalled, 0, 'every snake listener carries the teardown signal');
  assert.deepEqual(r.after, {
    listeners: 0, subs: 0, canvas: false, tuner: false, stub: true, ambient: false, boost: false
  });
  assert.deepEqual(errors, []);
});

test('swapping out mid-run, paused, after death, on a toast or in codex throws nothing', async () => {
  for (const moment of ['playing', 'paused', 'death', 'toast', 'codex']) {
    const { page, errors } = await openHub();
    await page.evaluate(async (DOOR, moment) => {
      const wait = (ms) => new Promise((res) => setTimeout(res, ms));
      window.Shell.start('snake'); await wait(DOOR);
      const g = window.game;
      if (moment === 'codex') { g.openScreen('codex-modal'); await wait(600); }
      else { g.startGame(); await wait(300); }
      if (moment === 'paused') g.togglePause();
      if (moment === 'death') g.triggerDeath('wall');
      if (moment === 'toast') g.unlockAchievement(Object.keys(g.achievements || {})[0]);
      await wait(50);
      window.Shell.start('stub');
      await wait(4000); // past every deferred callback (game-over report, toast)
    }, DOOR, moment);
    await page.close();
    assert.deepEqual(errors, [], moment);
  }
});

test('a remounted game takes the keyboard once, like a first mount', async () => {
  const { page, errors } = await openHub();
  await page.evaluate(async (DOOR) => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    window.Shell.start('snake'); await wait(DOOR);
    window.Shell.start('stub'); await wait(DOOR);
    window.Shell.start('snake'); await wait(DOOR);
  }, DOOR);
  const states = [];
  for (const key of ['Enter', 'Escape', 'Escape']) {
    await page.keyboard.press(key);
    await new Promise((res) => setTimeout(res, 400));
    states.push(await page.evaluate(() => window.game.state));
  }
  await page.close();
  // One toggle per key: a doubled handler would pause and resume at once.
  assert.deepEqual(states, ['PLAYING', 'PAUSED', 'PLAYING']);
  assert.deepEqual(errors, []);
});

test('coming back from Home resumes only the pause the shell made', async () => {
  const { page, errors } = await openHub();
  const r = await page.evaluate(async (DOOR) => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const S = window.Shell;
    S.start('snake'); await wait(DOOR);
    window.game.startGame(); await wait(300);
    S.showHome(); await wait(DOOR); S.start('snake'); await wait(DOOR);
    const shellPause = window.game.state;
    window.game.togglePause();
    S.showHome(); await wait(DOOR); S.start('snake'); await wait(DOOR);
    return { shellPause, playerPause: window.game.state };
  }, DOOR);
  await page.close();
  assert.deepEqual(r, { shellPause: 'PLAYING', playerPause: 'PAUSED' });
  assert.deepEqual(errors, []);
});

test('the door fades the ambient bed and plays its cues in the full profile only', async () => {
  const { page, errors } = await openHub({ reducedMotion: false });
  const r = await page.evaluate(async (DOOR) => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const S = window.Shell, a = window.soundEngine;
    const level = () => Math.round(a.sceneGain.gain.value * 100) / 100;
    a.ensureContext(); await a.loadDoorSamples();
    a.setProfile('full'); a.applyAmbient(true);
    S.showHome(); await wait(DOOR);
    S.start('snake'); await wait(DOOR);
    window.game.startGame(); await wait(300);
    const inGame = level();
    S.showHome(); await wait(DOOR);
    const onHome = level();
    const fullCues = window.__doorCues.splice(0);
    a.setProfile('quiet');
    S.start('snake'); await wait(DOOR); S.showHome(); await wait(DOOR);
    return { inGame, onHome, fullCues, quietCues: window.__doorCues.splice(0) };
  }, DOOR);
  await page.close();
  assert.equal(r.inGame, 1);
  assert.equal(r.onHome, 0, 'Home is silent');
  assert.deepEqual(r.fullCues, ['in', 'back']);
  assert.deepEqual(r.quietCues, []);
  assert.deepEqual(errors, []);
});

test('a fresh sound profile defaults to full', async () => {
  const { page, errors } = await openHub();
  const profile = await page.evaluate(() => {
    window.HubStorage.shell.removeItem('sound');
    return new SoundEngine().profile;
  });
  await page.close();
  assert.equal(profile, 'full');
  assert.deepEqual(errors, []);
});

test('agent lifecycle beats stay out of the launcher and collapse in the menu', async () => {
  const { page, errors } = await openHub({ reducedMotion: false });
  const r = await page.evaluate(async (DOOR) => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const a = window.soundEngine;
    const calls = [];
    for (const name of ['playAchievement', 'playPowerup', 'playImpact']) {
      const orig = a[name].bind(a);
      a[name] = (...args) => { calls.push(name); return orig(...args); };
    }
    a.setProfile('full');
    const g = window.game;
    // Home is open: the game sits behind it, so even a real close is silent.
    g.playAgentBeat('end', { session: 'x', reason: 'closed' });
    g.playAgentBeat('start', { session: 'x' });
    const onHome = calls.splice(0);
    // Into the game's title screen: the home no longer covers it.
    window.Shell.start('snake'); await wait(DOOR);
    // A turn boundary is not an end, so it must not chime.
    g.playAgentBeat('end', { session: 'x', reason: 'complete' });
    const turn = calls.splice(0);
    // A real close earns one cue; a second one inside the gap is dropped.
    g.playAgentBeat('end', { session: 'x', reason: 'closed' });
    g.playAgentBeat('end', { session: 'y', reason: 'closed' });
    const closed = calls.splice(0);
    // A session discovered at boot is silent even on the title screen.
    g.playAgentBeat('start', { session: 'z', silent: true });
    const silent = calls.splice(0);
    return { onHome, turn, closed, silent };
  }, DOOR);
  await page.close();
  assert.deepEqual(r.onHome, [], 'the home is silent');
  assert.deepEqual(r.turn, [], 'a turn boundary is not a session end');
  assert.deepEqual(r.closed, ['playAchievement'], 'one cue, rate-limited');
  assert.deepEqual(r.silent, [], 'boot discovery is silent');
  assert.deepEqual(errors, []);
});
