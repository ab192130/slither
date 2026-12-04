/**
 * The hub's settings page (shell/settings.js): what it changes, what it
 * keeps across a reload, who owns the keyboard while it is open, and where
 * Esc goes back to.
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

test('the gear opens one page; its rows reach the sound engine and the shell', async () => {
  const { page, errors } = await openHub();
  await page.click('[data-bar="settings"]');
  await pause(300);
  // Profile → Full, master volume down two steps, then Motion → Reduced, Impact off.
  await press(page, 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowLeft');
  await press(page, 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowDown', 'Enter');
  const r = await page.evaluate(() => ({
    open: window.Shell.settings.open,
    gearOn: document.querySelector('[data-bar="settings"]').classList.contains('on'),
    rows: document.querySelectorAll('#settings .set-row').length,
    profile: window.soundEngine.profile,
    master: Math.round(window.soundEngine.masterVolume * 100),
    motion: window.Shell.motion,
    htmlMotion: document.documentElement.dataset.motion,
    impact: window.Shell.impact
  }));
  await page.close();
  assert.deepEqual(r, {
    open: true, gearOn: true, rows: 8,
    profile: 'full', master: 55, motion: 'reduce', htmlMotion: 'reduce', impact: false
  });
  assert.deepEqual(errors, []);
});

test('settings survive a reload', async () => {
  const { page, errors } = await openHub();
  await page.evaluate(() => {
    window.soundEngine.setProfile('off');
    window.soundEngine.setSfxVolume(0.4);
    window.Shell.setMotion('full');
    window.Shell.setImpact(false);
    window.Shell.setLang('en');
  });
  await page.reload();
  await page.waitForFunction(() => window.Shell && window.Shell.settings);
  const r = await page.evaluate(() => ({
    profile: window.soundEngine.profile,
    sfx: window.soundEngine.sfxVolume,
    motion: window.Shell.motion,
    htmlMotion: document.documentElement.dataset.motion,
    impact: window.Shell.impact,
    lang: window.Shell.lang
  }));
  await page.close();
  // 'full' overrides the reduced motion the test browser emulates.
  assert.deepEqual(r, { profile: 'off', sfx: 0.4, motion: 'full', htmlMotion: 'full', impact: false, lang: 'en' });
  assert.deepEqual(errors, []);
});

test('with sound off, the levels and ambient rows are disabled', async () => {
  const { page, errors } = await openHub();
  const r = await page.evaluate(() => {
    window.soundEngine.setProfile('off');
    window.Shell.settings.show();
    const row = (k) => document.querySelector(`#settings .set-row[data-key="${k}"]`);
    return {
      master: row('master').querySelector('input').disabled,
      sfx: row('sfx').querySelector('input').disabled,
      ambient: row('ambient').querySelector('button').disabled,
      lang: row('lang').classList.contains('is-off')
    };
  });
  await page.close();
  assert.deepEqual(r, { master: true, sfx: true, ambient: true, lang: false });
  assert.deepEqual(errors, []);
});

test('while settings are open the game gets no keys; Esc goes back to where it was', async () => {
  const { page, errors } = await openHub();
  await page.evaluate(async (DOOR) => {
    window.Shell.start('snake');
    await new Promise((res) => setTimeout(res, DOOR));
    window.game.startGame();
  }, DOOR);
  await pause(300);
  await page.click('[data-bar="settings"]');
  await pause(300);
  const during = await page.evaluate(() => window.game.state);
  await press(page, 'Space', 'Enter', 'KeyP');
  const afterKeys = await page.evaluate(() => window.game.state);
  await press(page, 'Escape');
  await pause(300);
  const running = await page.evaluate(() => ({ state: window.game.state, open: window.Shell.settings.open }));

  // Paused by the player first: settings must not resume it.
  await press(page, 'Escape');
  await pause(200);
  await page.evaluate(() => window.Shell.settings.show());
  await pause(200);
  await press(page, 'Escape');
  await pause(300);
  const playerPaused = await page.evaluate(() => window.game.state);
  await page.close();

  assert.equal(during, 'PAUSED', 'opening settings pauses the run');
  assert.equal(afterKeys, 'PAUSED', 'game keys do nothing behind the settings page');
  assert.deepEqual(running, { state: 'PLAYING', open: false });
  assert.equal(playerPaused, 'PAUSED');
  assert.deepEqual(errors, []);
});

test("snake's own settings open the hub page, and Esc returns to snake's menu", async () => {
  const { page, errors } = await openHub();
  await page.evaluate(async (DOOR) => {
    window.Shell.start('snake');
    await new Promise((res) => setTimeout(res, DOOR));
    window.game.openScreen('settings-modal');
  }, DOOR);
  await pause(300);
  const keys = await page.evaluate(() => window.game.settingsKeys);
  await press(page, 'Enter'); // first row: System settings
  await pause(300);
  const opened = await page.evaluate(() => window.Shell.settings.open);
  await press(page, 'Escape');
  await pause(300);
  const back = await page.evaluate(() => ({ open: window.Shell.settings.open, screen: window.game.activeScreen }));
  await page.close();
  assert.deepEqual(keys, ['system', 'theme', 'arrowBoost', 'rivalry']);
  assert.equal(opened, true);
  assert.deepEqual(back, { open: false, screen: 'settings-modal' });
  assert.deepEqual(errors, []);
});

test('Home leaves the settings page closed, and opening it over Home returns to Home', async () => {
  const { page, errors } = await openHub();
  const r = await page.evaluate(async (DOOR) => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const S = window.Shell;
    S.showHome(); await wait(DOOR);
    S.settings.show(); await wait(200);
    const covered = S.covered;
    S.settings.hide(); await wait(300);
    const homeAfter = S.home.open;
    S.settings.show(); await wait(200);
    S.showHome(); await wait(DOOR);
    return { covered, homeAfter, closedByHome: !S.settings.open };
  }, DOOR);
  await page.close();
  assert.deepEqual(r, { covered: true, homeAfter: true, closedByHome: true });
  assert.deepEqual(errors, []);
});
