/**
 * Copies the browser app into src-tauri/app/ so Tauri can embed it as
 * frontendDist. Run after editing any web source file:
 *   node sync-app.js
 *
 * Folders are copied whole, so a new game under games/ needs no change here.
 * The destination is cleared first, so files deleted at the root disappear
 * from the desktop build too.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dest = path.join(root, 'src-tauri', 'app');
const entries = ['index.html', 'style.css', 'shell', 'games'];

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
for (const e of entries) {
  fs.cpSync(path.join(root, e), path.join(dest, e), { recursive: true });
  console.log('synced', e);
}
