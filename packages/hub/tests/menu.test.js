/**
 * Snake's main menu (games/snake): arrows walk the mode bento and the
 * option rows, a click selects a mode and a second click starts it, and
 * the per-mode best score survives a reload.
 */
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { DOOR, launch, openHub: open } = require('./helpers');

let browser;
before(async () => { browser = await launch(); });
after(async () => { if (browser) await browser.close(); });
const openHub = (opts) => open(browser, opts);
const pause = (ms) => new Promise((res) => setTimeout(res, ms));
const press = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await pause(60); } };
const startSnake = (page) => page.evaluate(async (DOOR) => {
  window.Shell.start('snake');
  await new Promise((res) => setTimeout(res, DOOR));
}, DOOR);
const at = (page) => page.evaluate(() => ({ mode: window.game.mode, row: window.game.menuIndex, diff: window.game.difficulty }));

test('arrows walk the bento, then the two option boxes, then Start', async () => {
  const { page, errors } = await openHub();
  await startSnake(page);
  const seen = [await at(page)];
  await press(page, 'ArrowRight'); seen.push(await at(page));            // classic → portal
  await press(page, 'ArrowDown', 'ArrowDown'); seen.push(await at(page)); // → hazards → frenzy
  await press(page, 'ArrowDown'); seen.push(await at(page));             // leaves the bento: Pace
  await press(page, 'ArrowRight'); seen.push(await at(page));            // → Agent rivalry beside it
  await press(page, 'ArrowLeft', 'Enter'); seen.push(await at(page));    // back to Pace, Enter steps it
  await press(page, 'ArrowDown'); seen.push(await at(page));             // → Start
  const tile = await page.$eval('.sm-mode.is-sel', (el) => el.dataset.mode);
  await page.close();
  assert.deepEqual(seen.map((s) => [s.mode, s.row]), [
    ['classic', 0], ['portal', 0], ['frenzy', 0], ['frenzy', 1], ['frenzy', 2], ['frenzy', 1], ['frenzy', 3]
  ]);
  assert.equal(seen[3].diff, 'normal');
  assert.equal(seen[5].diff, 'hard');
  assert.equal(tile, 'frenzy');
  assert.deepEqual(errors, []);
});

test('a click selects a mode; a click on the selected one starts it', async () => {
  const { page, errors } = await openHub();
  await startSnake(page);
  await page.click('.sm-mode[data-mode="hazards"]');
  await pause(100);
  const picked = await page.evaluate(() => ({ mode: window.game.mode, state: window.game.state }));
  await page.click('.sm-mode[data-mode="hazards"]');
  await pause(300);
  const state = await page.evaluate(() => window.game.state);
  await page.close();
  assert.deepEqual(picked, { mode: 'hazards', state: 'START' });
  assert.notEqual(state, 'START');
  assert.deepEqual(errors, []);
});

test('each mode keeps its own best and last run across a reload', async () => {
  const { page, errors } = await openHub();
  await startSnake(page);
  await page.evaluate(() => {
    window.game.modeBest = { portal: 204 };
    window.game.modeLast = { classic: 148 };
    window.game.saveStorage();
  });
  await page.reload();
  await page.waitForFunction(() => window.Shell && window.Shell.home && !document.getElementById('boot'));
  await startSnake(page);
  const shown = await page.evaluate(() => ({
    portal: document.querySelector('[data-best="portal"]').textContent,
    classic: document.querySelector('[data-best="classic"]').textContent,
    last: document.querySelector('[data-last="classic"]').textContent
  }));
  await page.close();
  assert.equal(shown.classic, '—');
  assert.notEqual(shown.portal, '—');
  assert.notEqual(shown.last, '—');
  assert.deepEqual(errors, []);
});
