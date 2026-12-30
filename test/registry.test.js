const fs = require('fs');
const path = require('path');

const roots = [
  path.join(__dirname, '..', 'src'),
  path.join(__dirname, '..', 'README.md'),
];

function collectFiles(p, acc = []) {
  const st = fs.statSync(p);
  if (st.isFile()) {
    acc.push(p);
    return acc;
  }
  for (const name of fs.readdirSync(p)) {
    if (name === 'node_modules' || name === '.git') continue;
    collectFiles(path.join(p, name), acc);
  }
  return acc;
}

const files = [];
for (const r of roots) collectFiles(r, files);

let taobaoHits = 0;
let mirrorHits = 0;
const offenders = [];
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  if (/registry\.npm\.taobao\.org/.test(text)) {
    taobaoHits++;
    offenders.push(path.relative(path.join(__dirname, '..'), f));
  }
  if (/registry\.npmmirror\.com/.test(text)) mirrorHits++;
}

console.log('taobaoHits=', taobaoHits, 'mirrorHits=', mirrorHits, 'offenders=', offenders);
if (taobaoHits > 0) {
  console.error('FAIL: deprecated registry.npm.taobao.org still referenced');
  process.exit(1);
}
if (mirrorHits === 0) {
  console.error('FAIL: expected registry.npmmirror.com references');
  process.exit(1);
}
console.log('PASS: registry migrated to npmmirror');
