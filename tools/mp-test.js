#!/usr/bin/env node
'use strict';

// Multiplayer checks: role assignment, speaker coverage, and a live room played over WebSocket.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const { spawn } = require('child_process');
const WebSocket = require('ws');
const MPRoles = require('../js/mp/roles.js');

const root = path.join(__dirname, '..');
const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
['js/state.js', 'js/conditions.js', 'data/characters.js', 'data/art.js', 'data/roles.js', 'js/stage.js']
  .concat(fs.readdirSync(path.join(root, 'data', 'scenes')).sort().map(f => 'data/scenes/' + f))
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }));
const { GAME, Stage } = ctx;
const ROLES = GAME.roles;

let passed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log('PASS ' + name); } catch (e) { console.log('FAIL ' + name + '\n  ' + e.message); process.exitCode = 1; }
}

function counts(map, ids) {
  const c = {};
  ids.forEach(id => { c[id] = 0; });
  Object.values(map).forEach(p => { c[p] += 1; });
  return c;
}

function players(n) {
  return Array.from({ length: n }, (_, i) => ({ id: 'p' + i }));
}

check('every spoken line maps to a role', () => {
  const ids = new Set(ROLES.map(r => r.id));
  Object.keys(GAME.scenes).forEach(id => {
    const paras = (GAME.scenes[id].text || []).map(p => (typeof p === 'string' ? { t: p } : { t: p.t, who: p.who }));
    Stage.beats(paras, Stage.speakerFor(id)).forEach(b => {
      if (b.type === 'say') assert(ids.has(b.who), id + ' has unknown speaker ' + b.who);
    });
  });
});

check('14 roles over 5 players: 3 each at most, all placed', () => {
  const p = players(5);
  const a = MPRoles.assign(p, ROLES, { rng: MPRoles.mulberry32(1) });
  assert.strictEqual(Object.keys(a).length, ROLES.length);
  Object.values(counts(a, p.map(x => x.id))).forEach(n => assert(n <= 3 && n >= 2, 'count ' + n));
});

check('10 roles over 5 players: exactly 2 each', () => {
  const ten = ROLES.slice(0, 10);
  const p = players(5);
  const a = MPRoles.assign(p, ten, { rng: MPRoles.mulberry32(7) });
  Object.values(counts(a, p.map(x => x.id))).forEach(n => assert.strictEqual(n, 2));
});

check('same seed gives the same result, different seed differs', () => {
  const p = players(4);
  const a = JSON.stringify(MPRoles.assign(p, ROLES, { rng: MPRoles.mulberry32(3) }));
  assert.strictEqual(a, JSON.stringify(MPRoles.assign(p, ROLES, { rng: MPRoles.mulberry32(3) })));
  assert.notStrictEqual(a, JSON.stringify(MPRoles.assign(p, ROLES, { rng: MPRoles.mulberry32(4) })));
});

check('existing claims are kept and the cap respected', () => {
  const p = players(3);
  const a = MPRoles.assign(p, ROLES, { fixed: { beth: 'p0', doyle: 'p0' }, rng: MPRoles.mulberry32(9) });
  assert.strictEqual(a.beth, 'p0');
  assert.strictEqual(a.doyle, 'p0');
  Object.values(counts(a, p.map(x => x.id))).forEach(n => assert(n <= MPRoles.cap(ROLES.length, 3)));
});

check('narrator-only excludes the narrator from the pool', () => {
  const all = [{ id: 'n' }, { id: 'a' }, { id: 'b' }];
  assert.deepStrictEqual(MPRoles.pool(all, 'n', false).map(p => p.id), ['a', 'b']);
  assert.deepStrictEqual(MPRoles.pool(all, 'n', true).map(p => p.id), ['n', 'a', 'b']);
  assert.deepStrictEqual(MPRoles.assign([], ROLES), {});
  assert.strictEqual(MPRoles.owner({}, 'beth', 'n'), 'n');
});

/* ---------- live room ---------- */

const PORT = 3100 + Math.floor(Math.random() * 500);
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ls-rooms-'));

function client() {
  const ws = new WebSocket('ws://127.0.0.1:' + PORT + '/ws');
  const c = { ws, room: null, you: null, token: null, chosen: [], errors: [] };
  ws.on('message', d => {
    const m = JSON.parse(d.toString());
    if (m.type === 'room') { c.room = m.room; c.you = m.you; }
    if (m.type === 'joined') c.token = m.token;
    if (m.type === 'chosen') c.chosen.push(m);
    if (m.type === 'error') c.errors.push(m.message);
  });
  c.send = m => ws.send(JSON.stringify(m));
  c.ready = new Promise(r => ws.on('open', r));
  return c;
}

const wait = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, what) {
  for (let i = 0; i < 60; i++) { if (fn()) return; await wait(25); }
  throw new Error('Timed out waiting for ' + what);
}

async function live() {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env: Object.assign({}, process.env, { PORT: String(PORT), ROOMS_DIR: TMP }), stdio: 'ignore' });
  try {
    await wait(800);
    const a = client(); const b = client(); const c = client();
    await Promise.all([a.ready, b.ready, c.ready]);

    a.send({ type: 'create', name: 'Ann' });
    await until(() => a.room, 'room');
    const code = a.room.code;
    b.send({ type: 'join', code, name: 'Bob' });
    c.send({ type: 'join', code, name: 'Cy' });
    await until(() => a.room.players.length === 3, 'players');

    a.send({ type: 'setup', setup: { chooser: 'vote', assignMode: 'random' } });
    a.send({ type: 'randomize', all: true });
    await until(() => Object.keys(a.room.assignments).length === ROLES.length, 'assignments');
    check('live: every role assigned within the cap', () => {
      Object.values(counts(a.room.assignments, a.room.players.map(p => p.id))).forEach(n => assert(n <= MPRoles.cap(ROLES.length, 3)));
    });

    b.send({ type: 'ready', ready: true });
    a.send({ type: 'start' });
    await wait(100);
    check('live: cannot start until everyone is ready', () => assert.strictEqual(a.room.phase, 'lobby'));
    c.send({ type: 'ready', ready: true });
    await until(() => a.room.players.every(p => p.id === a.room.hostId || p.ready), 'ready');
    a.send({ type: 'start' });
    await until(() => a.room.phase === 'play', 'play');

    const bethOwner = a.room.assignments.beth;
    const marcusOwner = a.room.assignments.marcus;
    a.send({
      type: 'scene',
      state: { scene: 'S1' },
      scene: {
        id: 'S1', place: 'Test', clock: '', bg: null, prop: null,
        beats: [{ type: 'narr', text: 'Night.' }, { type: 'say', who: 'beth', text: 'Hello.' }, { type: 'say', who: 'marcus', text: 'Hi.' }],
        choices: [{ label: 'One' }, { label: 'Two' }]
      }
    });
    await until(() => b.room.scene && b.room.scene.id === 'S1', 'scene');
    const seq = b.room.scene.seq;

    const advance = who => who.send({ type: 'advance', seq, cursor: a.room.scene.cursor });
    advance(b); advance(c);
    await wait(100);
    check('live: a non-owner cannot advance the narrator line', () => assert.strictEqual(a.room.scene.cursor, 0));
    advance(a);
    await until(() => a.room.scene.cursor === 1, 'cursor 1');

    const byId = { [a.you]: a, [b.you]: b, [c.you]: c };
    const bethClient = byId[bethOwner];
    const others = [b, c].filter(x => x !== bethClient);
    others.forEach(x => x.send({ type: 'advance', seq, cursor: 1 }));
    await wait(100);
    check('live: only the line owner advances their line', () => assert.strictEqual(a.room.scene.cursor, 1));
    bethClient.send({ type: 'advance', seq, cursor: 1 });
    await until(() => a.room.scene.cursor === 2, 'cursor 2');

    a.send({ type: 'reassign', seq, index: 2, role: 'beth' });
    await until(() => a.room.scene.beats[2].who === 'beth', 'reassign');
    byId[bethOwner].send({ type: 'advance', seq, cursor: 2 });
    await until(() => a.room.scene.cursor === 3, 'cursor 3');
    check('live: a reassigned line goes to the new owner', () => assert.notStrictEqual(bethOwner, undefined));
    void marcusOwner;

    a.send({ type: 'vote', seq, index: 1 });
    b.send({ type: 'vote', seq, index: 1 });
    c.send({ type: 'vote', seq, index: 0 });
    await until(() => a.chosen.length === 1, 'vote result');
    check('live: majority vote reaches the narrator', () => assert.strictEqual(a.chosen[0].index, 1));

    b.ws.close();
    await until(() => !a.room.players.find(p => p.id === b.you).connected, 'disconnect');
    const b2 = client();
    await b2.ready;
    b2.send({ type: 'rejoin', code, token: b.token });
    await until(() => b2.room && b2.you === b.you, 'rejoin');
    check('live: a dropped player rejoins with their token', () => assert.strictEqual(b2.room.phase, 'play'));

    a.ws.close();
    await until(() => b2.room.paused, 'pause');
    b2.send({ type: 'vote', seq, index: 0 });
    await wait(100);
    check('live: play pauses while the narrator is offline', () => assert(b2.room.paused));
    [b2, c].forEach(x => x.ws.close());
  } finally {
    srv.kill();
    fs.rmSync(TMP, { recursive: true, force: true });
  }
}

live().then(() => { console.log(passed + ' checks passed'); }, e => { console.log('FAIL live: ' + e.message); process.exitCode = 1; });
