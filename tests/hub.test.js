/**
 * Hub contract tests: what the shell promises a game, and what a game owes
 * the shell (shell/shell.js). Each test drives the real page in headless
 * Chrome through window.Shell, with a stub second game (stub-game.js).
 *
 *   npm test                 # needs Chrome; set CHROME_PATH if it is not found
 */
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const puppeteer = require('puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const PAGE = pathToFileURL(path.join(ROOT, 'index.html')).href;
const STUB = fs.readFileSync(path.join(__dirname, 'stub-game.js'), 'utf8');
const DOOR = 1300; // longer than the slowest door (350 + 150 + 600 ms)

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ];
  const found = candidates.find((p) => p && fs.existsSync(p));
  if (!found) throw new Error('Chrome not found: set CHROME_PATH');
  return found;
}

// Runs before any page script: records every DOM listener the snake game
// binds (with its abort signal) and every door cue that starts.
function instrument() {
  window.__listeners = [];
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if ((new Error().stack || '').includes('games/snake')) {
      window.__listeners.push(opts && typeof opts === 'object' ? opts.signal || null : null);
    }
    return add.call(this, type, fn, opts);
  };
  window.__doorCues = [];
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const cues = window.soundEngine && window.soundEngine.doorCues;
    if (cues) for (const k in cues) if (cues[k].buffer === this.buffer) window.__doorCues.push(k);
    return start.apply(this, args);
  };
}

let browser;
before(async () => {
  browser = await puppeteer.launch({
    executablePath: findChrome(),
    args: ['--autoplay-policy=no-user-gesture-required']
  });
});
after(async () => { if (browser) await browser.close(); });

// A fresh page past the first run, with the stub registered. With
// reducedMotion false the door plays its real timings.
async function openHub({ reducedMotion = true } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.emulateMediaFeatures([
    { name: 'prefers-reduced-motion', value: reducedMotion ? 'reduce' : 'no-preference' }
  ]);
  await page.evaluateOnNewDocument(instrument);
  await page.goto(PAGE);
  await page.evaluate(() => window.HubStorage.shell.setItem('seen.welcome', '1'));
  await page.reload();
  await page.waitForFunction(() => window.Shell && window.Shell.home);
  await page.evaluate(STUB);
  return { page, errors };
}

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
