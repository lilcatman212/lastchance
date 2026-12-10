'use strict';

// Resolves which story a tool works on: --story=<id> or the STORY env var, else the manifest default.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'stories', 'manifest.json'), 'utf8'));
const arg = process.argv.find(a => a.startsWith('--story='));
const id = (arg && arg.slice(8)) || process.env.STORY || manifest.default;
const entry = manifest.stories.find(s => s.id === id);
if (!entry) { console.error('Unknown story: ' + id); process.exit(1); }
const dir = path.join(root, entry.dir);

module.exports = {
  root, id, entry, dir,
  file: name => path.join(dir, name + '.js'),
  scenes: () => entry.scenes.map(s => path.join(dir, 'scenes', s + '.js'))
};
