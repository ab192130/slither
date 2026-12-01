/**
 * Copies the browser game sources into src-tauri/app/ so Tauri can embed
 * them as frontendDist. Run after editing any web source file:
 *   node sync-app.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dest = path.join(root, 'src-tauri', 'app');
const files = ['index.html', 'style.css', 'pickup-samples.js', 'audio.js', 'particles.js', 'boost.js', 'agent-link.js', 'rivals.js', 'game.js', 'codex-demo.js'];

fs.mkdirSync(dest, { recursive: true });
for (const f of files) {
  fs.copyFileSync(path.join(root, f), path.join(dest, f));
  console.log('synced', f);
}
