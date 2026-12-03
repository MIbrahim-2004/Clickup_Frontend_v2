const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { start } = require('./serve');

const root = path.resolve(__dirname, '..');
let building = false;
let queued = false;

function build() {
  if (building) { queued = true; return; }
  building = true;
  const result = spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  building = false;
  if (result.status !== 0) console.error('Build failed; the previous successful build remains available.');
  if (queued) { queued = false; build(); }
}

build();
start(Number(process.env.PORT || 3000));
let timer;
for (const target of ['src', 'scripts', 'tailwind.config.js', '_redirects']) {
  fs.watch(path.join(root, target), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(build, 150);
  });
}
console.log('Watching source files. Press Ctrl+C to stop.');
