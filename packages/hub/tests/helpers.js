/**
 * Shared by the hub tests: finds Chrome, instruments a page before its
 * scripts run, and opens the hub past the first run with the stub game.
 */
'use strict';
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

function launch() {
  return puppeteer.launch({
    executablePath: findChrome(),
    args: ['--autoplay-policy=no-user-gesture-required']
  });
}

// A fresh page past the first run, with the stub registered. With
// reducedMotion false the door plays its real timings.
async function openHub(browser, { reducedMotion = true } = {}) {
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
  // Booted: the splash covers the window (and takes clicks) until it is removed.
  await page.waitForFunction(() => window.Shell && window.Shell.home && !document.getElementById('boot'));
  await page.evaluate(STUB);
  return { page, errors };
}

module.exports = { DOOR, launch, openHub };
