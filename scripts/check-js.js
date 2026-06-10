const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const roots = ['app.js', 'server.js', 'src', 'scripts'];
const ignore = new Set(['node_modules']);
const files = [];

function walk(target) {
  if (!fs.existsSync(target)) return;
  const stat = fs.statSync(target);
  if (stat.isFile() && target.endsWith('.js')) {
    files.push(target);
    return;
  }
  if (!stat.isDirectory()) return;
  if (ignore.has(path.basename(target))) return;
  for (const item of fs.readdirSync(target)) walk(path.join(target, item));
}

roots.forEach(walk);
let failed = false;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { stdio: 'inherit' });
  if (result.status !== 0) failed = true;
}

if (failed) process.exit(1);
console.log(`Проверено JS-файлов: ${files.length}`);
