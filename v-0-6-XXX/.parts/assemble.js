#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const out = path.join(dir, '..', 'KEPLER-REACH_v0.6.193-sanchos.js');
const files = fs.readdirSync(dir)
  .filter(f => f.startsWith('KEPLER-REACH_v0.6.193-sanchos.js.part'))
  .sort();
if (!files.length) {
  console.error('No part files found in', dir);
  process.exit(1);
}
const data = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
fs.writeFileSync(out, data);
console.log('Wrote', out, data.length, 'chars from', files.length, 'parts');
