#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const story = require('./story.js');
const root = story.root;
const sandbox = { window: { GAME: { scenes: {}, characters: {} } } };
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);

const files = ['meta', 'characters', 'clues', 'config'].concat(fs.existsSync(story.file('evidence')) ? ['evidence'] : []).map(f => story.file(f)).concat(story.scenes());

files.forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), sandbox, { filename: f }));

const G = sandbox.window.GAME;
const scenes = G.scenes;
const clues = G.clues || {};
const start = G.meta.startScene;
const errors = [];

function targets(s) {
  const t = [];
  if (s.next) t.push(s.next);
  (s.choices || []).forEach(c => { if (c.next) t.push(c.next); });
  (s.route || []).forEach(r => { if (r.next) t.push(r.next); });
  return t;
}

Object.keys(scenes).forEach(id => {
  const s = scenes[id];
  targets(s).forEach(t => { if (!scenes[t]) errors.push(`${id} -> missing scene ${t}`); });
  const hasExit = s.end || s.next || s.route || (s.choices && s.choices.length);
  if (!hasExit) errors.push(`${id}: dead end (no choices, next or end)`);
  if (s.route && s.route[s.route.length - 1].if) errors.push(`${id}: route has no unconditional fallback`);
});

const seen = new Set();
(function walk(id) {
  if (seen.has(id) || !scenes[id]) return;
  seen.add(id);
  targets(scenes[id]).forEach(walk);
})(start);

Object.keys(scenes).forEach(id => { if (!seen.has(id)) errors.push(`${id}: unreachable from ${start}`); });

const setFlags = new Set();
const usedFlags = new Map();
(function scan(node, id) {
  if (Array.isArray(node)) { node.forEach(n => scan(n, id)); return; }
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node.clue)) node.clue.forEach(c => { if (!clues[c]) errors.push(`${id}: unknown clue ${c}`); });
  if (node.set && typeof node.set === 'object') Object.keys(node.set).forEach(k => setFlags.add(k));
  if (Array.isArray(node.stamp)) node.stamp.forEach(k => setFlags.add(k));
  ['flags', 'notFlags'].forEach(key => {
    if (Array.isArray(node[key])) node[key].forEach(f => { if (!usedFlags.has(f)) usedFlags.set(f, id); });
  });
  Object.keys(node).forEach(k => { if (typeof node[k] === 'object') scan(node[k], id); });
})(Object.keys(scenes).map(id => scenes[id]).concat(Object.values(G.evidence || {})), 'scenes');

// Evidence items must exist and every picture they show must be on disk.
const evidence = G.evidence || {};
Object.keys(scenes).forEach(id => {
  const p = scenes[id].prop;
  if (p && p.type === 'evidence' && !evidence[p.ref]) errors.push(`${id}: unknown evidence ${p.ref}`);
});
(function pictures(node, id) {
  if (Array.isArray(node)) { node.forEach(n => pictures(n, id)); return; }
  if (!node || typeof node !== 'object') return;
  if (typeof node.src === 'string' && !fs.existsSync(path.join(root, node.src))) errors.push(`${id}: missing picture ${node.src}`);
  Object.keys(node).forEach(k => { if (typeof node[k] === 'object') pictures(node[k], id); });
})(Object.values(evidence), 'evidence');

usedFlags.forEach((where, flag) => {
  if (!setFlags.has(flag)) errors.push(`flag "${flag}" is checked but never set`);
});

const endings = Object.keys(scenes).filter(id => scenes[id].end && seen.has(id));

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${Object.keys(scenes).length} scenes, all reachable, no dead ends, ${endings.length} end scenes.`);
