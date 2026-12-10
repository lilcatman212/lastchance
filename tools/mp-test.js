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
['js/state.js', 'js/conditions.js', 'data/characters.js', 'data/art.js', 'data/roles.js', 'data/choice-lines.js', 'js/stage.js']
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
  const ids = new Set(ROLES.map(r => r.id).concat('rebecca'));
  Object.keys(GAME.scenes).forEach(id => {
    const paras = (GAME.scenes[id].text || []).map(p => (typeof p === 'string' ? { t: p } : { t: p.t, who: p.who }));
    Stage.beats(paras, Stage.speakerFor(id)).forEach(b => {
      if (b.type === 'say') assert(ids.has(b.who), id + ' has unknown speaker ' + b.who);
    });
  });
});

check('every decision option has spoken lines and none are orphaned', () => {
  const lines = GAME.choiceLines;
  const keys = new Set();
  Object.keys(GAME.scenes).forEach(id => (GAME.scenes[id].choices || []).forEach(c => {
    const key = id + '|' + c.label;
    keys.add(key);
    assert(lines[key] && lines[key].length >= 2 && lines[key].length <= 3, 'missing or odd lines for ' + key);
  }));
  Object.keys(lines).forEach(k => assert(keys.has(k), 'orphan key ' + k));
});

check('spoken option lines are not repeated by the next scene', () => {
  const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  Object.keys(GAME.scenes).forEach(id => (GAME.scenes[id].choices || []).forEach(c => {
    const next = GAME.scenes[c.next];
    if (!next) return;
    const text = norm((next.text || []).map(p => (typeof p === 'string' ? p : p.t)).join(' '));
    GAME.choiceLines[id + '|' + c.label].forEach(line => line.split(/(?<=[.!?])\s+/).forEach(sentence => {
      const n = norm(sentence);
      assert(n.length < 14 || !text.includes(n), id + ' repeats "' + sentence + '"');
    }));
  }));
});

check('the last turn marks where options open', () => {
  const beats = [{ type: 'narr' }, { who: 'beth' }, { who: 'doyle' }, { who: 'josh' }];
  assert.strictEqual(MPRoles.lastTurnStart(beats, { beth: 'p1' }, 'n'), 2);
  assert.strictEqual(MPRoles.lastTurnStart([], {}, 'n'), 0);
  assert.strictEqual(MPRoles.lastTurnStart([{ type: 'narr' }, { type: 'narr' }], {}, 'n'), 0);
});

check('turns group consecutive lines with the same reader', () => {
  const beats = [{ type: 'narr' }, { type: 'narr' }, { who: 'beth' }, { who: 'beth' }, { who: 'doyle' }, { who: 'josh' }];
  const a = { beth: 'p1' };
  assert.strictEqual(MPRoles.runEnd(beats, a, 'n', 0), 2);
  assert.strictEqual(MPRoles.runEnd(beats, a, 'n', 2), 4);
  assert.strictEqual(MPRoles.runEnd(beats, a, 'n', 4), 6);
  assert.strictEqual(MPRoles.beatOwner(a, beats[4], 'n'), 'game');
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
  const c = { ws, room: null, you: null, token: null, chosen: [], propDone: [], errors: [] };
  ws.on('message', d => {
    const m = JSON.parse(d.toString());
    if (m.type === 'room') { c.room = m.room; c.you = m.you; }
    if (m.type === 'joined') c.token = m.token;
    if (m.type === 'chosen') c.chosen.push(m);
    if (m.type === 'propDone') c.propDone.push(m);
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
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env: Object.assign({}, process.env, { PORT: String(PORT), ROOMS_DIR: TMP, GAME_PAUSE_MS: '150' }), stdio: 'ignore' });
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

    // Leave most roles unclaimed so the game plays them.
    a.send({ type: 'setup', setup: { assignMode: 'pick' } });
    ROLES.forEach(r => a.send({ type: 'release', role: r.id }));
    await until(() => Object.keys(a.room.assignments).length === 0, 'cleared');
    b.send({ type: 'claim', role: 'beth' });
    c.send({ type: 'claim', role: 'marcus' });
    await until(() => a.room.assignments.beth === b.you && a.room.assignments.marcus === c.you, 'claims');

    b.send({ type: 'ready', ready: true });
    a.send({ type: 'start' });
    await wait(100);
    check('live: cannot start until everyone is ready', () => assert.strictEqual(a.room.phase, 'lobby'));
    c.send({ type: 'ready', ready: true });
    await until(() => a.room.players.every(p => p.id === a.room.hostId || p.ready), 'ready');
    check('live: the game waits for the host to be ready too', () => assert.strictEqual(a.room.phase, 'lobby'));
    a.send({ type: 'ready', ready: true });
    await until(() => a.room.phase === 'play', 'play');
    check('live: the game starts by itself once everyone is ready', () => assert.strictEqual(a.room.phase, 'play'));

    // Turns: narrator [0,2), Bob as Beth [2,4), Cy as Marcus [4,5), the game [5,7).
    a.send({
      type: 'scene',
      state: { scene: 'S1' },
      scene: {
        id: 'S1', place: 'Test', clock: '', bg: null, prop: null,
        beats: [
          { type: 'narr', text: 'Night.' }, { type: 'narr', text: 'Rain.' },
          { type: 'say', who: 'beth', text: 'Hello.' }, { type: 'say', who: 'beth', text: 'Again.' },
          { type: 'say', who: 'marcus', text: 'Hi.' },
          { type: 'say', who: 'doyle', text: 'Game line.' }, { type: 'say', who: 'josh', text: 'Another.' }
        ],
        choices: [{ label: 'One' }, { label: 'Two' }]
      }
    });
    await until(() => b.room.scene && b.room.scene.id === 'S1', 'scene');
    const seq = b.room.scene.seq;
    const advance = (who, cursor) => who.send({ type: 'advance', seq, cursor });

    b.send({ type: 'vote', seq, index: 0 });
    await wait(100);
    check('live: options stay locked until the final turn begins', () => assert.deepStrictEqual(a.room.scene.votes, {}));
    advance(b, 0); advance(c, 0);
    await wait(100);
    check('live: a non-owner cannot advance the narrator turn', () => assert.strictEqual(a.room.scene.cursor, 0));
    advance(a, 0);
    await until(() => a.room.scene.cursor === 2, 'narrator turn');
    check('live: consecutive lines by one reader are a single turn', () => assert.strictEqual(a.room.scene.cursor, 2));

    advance(c, 2);
    await wait(100);
    check('live: only the owner advances their turn', () => assert.strictEqual(a.room.scene.cursor, 2));
    advance(b, 2);
    await until(() => a.room.scene.cursor === 4, 'beth turn');
    advance(c, 4);
    await until(() => a.room.scene.cursor === 5, 'marcus turn');
    await until(() => a.room.scene.cursor === 7, 'game turn');
    check('live: unclaimed roles are played by the game and move on by themselves', () => assert.strictEqual(a.room.scene.cursor, 7));

    a.send({
      type: 'scene', state: { scene: 'S2' },
      scene: { id: 'S2', place: 'Test', clock: '', bg: null, prop: null, beats: [{ type: 'say', who: 'doyle', text: 'Reassign me.' }], choices: [{ label: 'One' }, { label: 'Two' }] }
    });
    await until(() => b.room.scene.id === 'S2', 'scene 2');
    const seq2 = b.room.scene.seq;
    b.send({ type: 'assign', role: 'doyle', playerId: b.you });
    b.send({ type: 'settings', settings: { chooser: 'narrator', speed: 'slow' } });
    await wait(100);
    check('live: only the narrator changes roles and settings', () => {
      assert.strictEqual(a.room.assignments.doyle, undefined);
      assert.strictEqual(a.room.setup.chooser, 'vote');
    });
    a.send({ type: 'assign', role: 'doyle', playerId: c.you });
    await until(() => a.room.assignments.doyle === c.you, 'assign');
    c.send({ type: 'advance', seq: seq2, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'assigned turn');
    check('live: a role handed to a player moves the line to them', () => assert.strictEqual(a.room.scene.cursor, 1));
    a.send({ type: 'settings', settings: { speed: 'fast' } });
    await until(() => a.room.setup.speed === 'fast', 'speed');
    check('live: the narrator can change pace in play', () => assert.strictEqual(a.room.setup.speed, 'fast'));

    check('live: options open as soon as the only turn begins', () => assert.strictEqual(a.room.scene.cursor, 1));
    a.send({ type: 'vote', seq: seq2, index: 1 });
    b.send({ type: 'vote', seq: seq2, index: 1 });
    c.send({ type: 'vote', seq: seq2, index: 0 });
    await wait(150);
    check('live: a split vote does not go on', () => assert.strictEqual(a.chosen.length, 0));
    c.send({ type: 'vote', seq: seq2, index: 0 });
    await until(() => a.room.scene.votes[c.you] === undefined, 'undo');
    check('live: tapping the same vote again undoes it', () => assert.strictEqual(a.room.scene.votes[c.you], undefined));
    c.send({ type: 'vote', seq: seq2, index: 1 });
    await until(() => a.chosen.length === 1, 'vote result');
    check('live: a unanimous vote reaches the narrator', () => assert.strictEqual(a.chosen[0].index, 1));

    a.send({
      type: 'scene', state: { scene: 'END' },
      scene: { id: 'END', place: 'Test', clock: '', bg: null, prop: null, final: true, beats: [{ type: 'narr', text: 'The end.' }], choices: [{ label: 'Try again' }, { label: 'Start over' }, { label: 'See final score' }] }
    });
    await until(() => b.room.scene.id === 'END', 'final scene');
    b.send({ type: 'vote', seq: b.room.scene.seq, index: 0 });
    c.send({ type: 'vote', seq: b.room.scene.seq, index: 0 });
    await wait(100);
    check('live: players cannot vote on the ending, only the narrator decides', () => assert.deepStrictEqual(a.room.scene.votes, {}));

    a.send({
      type: 'scene', state: { scene: 'S3' },
      scene: { id: 'S3', place: 'Test', clock: '', bg: null, beats: [{ type: 'narr', text: 'A shoe.' }], choices: [], prop: { type: 'shoe', label: 'a shoe', spec: { type: 'shoe' } } }
    });
    await until(() => b.room.scene.id === 'S3', 'scene 3');
    const seq3 = b.room.scene.seq;
    a.send({ type: 'advance', seq: seq3, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'prop turn done');
    c.send({ type: 'propDone', seq: seq3, state: { scene: 'S3', flags: { c: 1 } } });
    await wait(100);
    check('live: only the Beth player can finish the evidence', () => assert.strictEqual(a.propDone.length, 0));
    b.send({ type: 'propDone', seq: seq3, state: { scene: 'S3', flags: { b: 1 } } });
    await until(() => a.propDone.length === 1, 'prop done');
    check('live: the narrator receives the evidence result', () => assert.deepStrictEqual(a.propDone[0].state.flags, { b: 1 }));

    b.ws.close();
    await until(() => !a.room.players.find(p => p.id === b.you).connected, 'disconnect');
    const b2 = client();
    await b2.ready;
    b2.send({ type: 'rejoin', code, token: b.token });
    await until(() => b2.room && b2.you === b.you, 'rejoin');
    check('live: a dropped player rejoins with their token', () => assert.strictEqual(b2.room.phase, 'play'));

    a.ws.close();
    await until(() => b2.room.paused, 'pause');
    b2.send({ type: 'vote', seq: seq2, index: 0 });
    await wait(100);
    check('live: play pauses while the narrator is offline', () => assert(b2.room.paused));
    [b2, c].forEach(x => x.ws.close());
  } finally {
    srv.kill();
    fs.rmSync(TMP, { recursive: true, force: true });
  }
}

live().then(() => { console.log(passed + ' checks passed'); }, e => { console.log('FAIL live: ' + e.message); process.exitCode = 1; });
