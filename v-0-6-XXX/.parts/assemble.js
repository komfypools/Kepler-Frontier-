#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const version = 'v0.6.194';
const outName = 'KEPLER-REACH_' + version + '.js';
const out = path.join(dir, '..', outName);
const files = fs.readdirSync(dir)
  .filter(f => f.startsWith('KEPLER-REACH_' + version + '.js.part'))
  .sort();
if (!files.length) {
  console.error('No part files for', version, 'in', dir);
  process.exit(1);
}
const data = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('');
fs.writeFileSync(out, data);
console.log('Wrote', out, data.length, 'chars from', files.length, 'parts');
