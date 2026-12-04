/**
 * Copies the hub package's built static files into Tauri's frontendDist.
 * Runs as part of the desktop build, after @slither/hub#build has produced dist/.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', '..', 'packages', 'hub', 'dist');
const dest = path.join(__dirname, 'src-tauri', 'app');

if (!fs.existsSync(path.join(src, 'index.html'))) {
  console.error('hub dist is missing — run `npm run build -w @slither/hub` first');
  process.exit(1);
}

fs.rmSync(dest, { recursive: true, force: true });
fs.mkdirSync(dest, { recursive: true });
fs.cpSync(src, dest, { recursive: true });
console.log('copied hub dist ->', path.relative(__dirname, dest));
