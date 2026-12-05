'use strict';
const nodePath = require('path');
/**
 * Renders the main menu's mode art: one scripted frame per mode, drawn by
 * the game's own renderer (no hand-made art), cropped and saved as webp in
 * games/snake/modes/. Run again after the look of the arena changes:
 *   node tools/capture-mode-art.js
 */
const HUB = nodePath.resolve(__dirname, '..');
const OUT = nodePath.join(HUB, 'games/snake/modes');
const { openHub, DOOR, launch } = require(nodePath.resolve(HUB, 'tests/helpers.js'));
// A cell path from a start, following moves like 'R5 D3 L2' (head first).
function path(x, y, moves) {
  const out = [{ x, y }];
  const d = { R: [-1, 0], L: [1, 0], U: [0, 1], D: [0, -1] }; // body trails away from the head
  for (const m of moves.split(' ')) {
    const [dx, dy] = d[m[0]]; const n = Number(m.slice(1));
    for (let i = 0; i < n; i++) { x += dx; y += dy; out.push({ x: (x + 40) % 40, y: (y + 24) % 24 }); }
  }
  return out;
}
const C = (x, y, type = 'core') => ({ x, y, type });
// crop: [x0, y0, x1, y1] in cells, 16:10
const SCENES = {
  // the hero tile is tall: a 3:4 crop
  classic: () => ({ mode: 'classic', dir: { x: 0, y: -1 }, snake: path(21, 9, 'U6 L4 U3 R2'),
    foods: [C(21, 5), C(17, 3, 'solar'), C(26, 8), C(16, 12)], hazards: [], crop: [12, 1, 30, 25] }),
  portal: () => ({ mode: 'portal', dir: { x: 1, y: 0 }, snake: path(4, 11, 'R14 D4'),
    foods: [C(8, 11), C(12, 7), C(14, 15, 'solar')], hazards: [], crop: [0, 4, 21, 17] }),
  hazards: () => ({ mode: 'hazards', dir: { x: 0, y: -1 }, snake: path(9, 4, 'U4 L3 U3'),
    foods: [C(9, 3), C(4, 9), C(13, 4, 'solar')],
    hazards: [[6,6],[7,6],[6,7],[20,7],[12,12]].map(([x, y]) => ({ x, y, phase: 1 })), crop: [1, 1, 22, 14] }),
  frenzy: () => ({ mode: 'frenzy', dir: { x: 1, y: 0 }, snake: path(19, 12, 'R7 U3 R4'),
    foods: [C(22,12),C(24,9,'solar'),C(26,14),C(21,7),C(28,11),C(17,16,'solar'),C(14,9),C(25,17),C(30,8),C(19,5),C(13,14),C(29,15,'solar')],
    hazards: [], crop: [9, 4, 33, 19] })
};
(async () => {
  const browser = await launch(); const { page, errors } = await openHub(browser);
  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 });
  await page.evaluate(async (DOOR) => { window.Shell.start('snake'); await new Promise(r => setTimeout(r, DOOR + 400)); }, DOOR);
  for (const [name, make] of Object.entries(SCENES)) {
    const sc = make();
    const rect = await page.evaluate((sc) => {
      const g = window.game;
      g.update = () => {};
      g.mode = sc.mode; g.dir = sc.dir;
      g.snake = sc.snake; g.prevSnake = sc.snake.map(p => ({ ...p }));
      g.headAngle = g.targetHeadAngle = Math.atan2(sc.dir.y, sc.dir.x);
      g.foods = sc.foods.map(f => ({ lifetime: Infinity, age: 5, ...f }));
      g.hazards = sc.hazards; g.rivals = []; if (g.rivalMap) g.rivalMap.clear && g.rivalMap.clear();
      document.querySelectorAll('.game-modal').forEach(m => m.classList.add('hidden'));
      document.body.classList.add('capture');
      g.draw();
      const r = document.getElementById('game-canvas').getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    }, sc);
    await new Promise(r => setTimeout(r, 200));
    await page.evaluate(() => window.game.draw());
    const cell = rect.width / 40, [x0, y0, x1, y1] = sc.crop;
    const clip = { x: rect.x + x0 * cell, y: rect.y + y0 * cell, width: (x1 - x0) * cell, height: (y1 - y0) * cell };
    await page.screenshot({ path: nodePath.join(OUT, `${name}.webp`), type: 'webp', quality: 82, clip });
  }
  if (errors.length) { console.error(errors); process.exitCode = 1; } else console.log('saved to ' + OUT); await browser.close();
})();
