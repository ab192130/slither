/**
 * Copies the browser app into packages/hub/dist/ — the package's build output.
 * apps/desktop then copies dist/ into src-tauri/app/ as frontendDist.
 *
 * Folders are copied whole, so a new game under games/ needs no change here.
 * The destination is cleared first, so deleted files disappear from the
 * desktop build too.
 *
 *   npm run build -w @slither/hub
 */
'use strict';
const fs = require('fs');
const path = require('path');

const root = __dirname;
const dest = path.join(root, 'dist');
const entries = ['index.html', 'style.css', 'shell', 'games'];

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
for (const e of entries) {
  fs.cpSync(path.join(root, e), path.join(dest, e), { recursive: true });
  console.log('synced', e);
}
