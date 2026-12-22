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

const story = require('./story.js');
const root = story.root;
const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
['js/state.js', 'js/conditions.js'].map(f => path.join(root, f))
  .concat(['meta', 'characters', 'art', 'roles', 'choice-lines'].map(f => story.file(f)), [path.join(root, 'js/stage.js')], story.scenes())
  .forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }));
const { GAME, Stage, State, Conditions } = ctx;
const ROLES = GAME.roles;
const RA = GAME.meta.protagonist;
const [RB, RC, RD] = ROLES.map(r => r.id).filter(id => id !== RA);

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
  const ids = new Set(ROLES.map(r => r.id).concat(GAME.meta.narratorSpeakers));
  Object.keys(GAME.scenes).forEach(id => {
    const paras = (GAME.scenes[id].text || []).map(p => (typeof p === 'string' ? { t: p } : { t: p.t, who: p.who }));
    Stage.beats(paras, Stage.speakerFor(id)).forEach(b => {
      if (b.type === 'say') assert(ids.has(b.who), id + ' has unknown speaker ' + b.who);
    });
  });
});

check('private paragraphs become beats owned by the first named role', () => {
  const beats = Stage.beats([{ t: 'Public.' }, { t: 'A secret thought.', only: [RC, RD] }], null);
  assert.strictEqual(beats[0].only, undefined);
  assert.strictEqual(JSON.stringify(beats[1].only), JSON.stringify([RC, RD]));
  assert.strictEqual(beats[1].who, RC);
});

check('a story can switch its lead and keep private notes per role', () => {
  State.reset();
  assert.strictEqual(Conditions.check({ lead: GAME.meta.protagonist }), true);
  State.apply({ lead: RC, journalPrivate: { [RC]: ['one'], [RD]: ['two'] } });
  State.apply({ journalPrivate: { [RC]: ['one', 'three'] } });
  assert.strictEqual(Conditions.check({ lead: RC }), true);
  assert.strictEqual(Conditions.check({ notLead: RC }), false);
  assert.strictEqual(JSON.stringify(State.data.priv), JSON.stringify({ [RC]: ['one', 'three'], [RD]: ['two'] }));
  State.reset();
});

check('every decision option has spoken lines and none are orphaned', () => {
  const lines = GAME.choiceLines;
  const keys = new Set();
  Object.keys(GAME.scenes).forEach(id => (GAME.scenes[id].choices || []).forEach(c => {
    const key = id + '|' + c.label;
    keys.add(key);
    // A secret act may be deliberately silent so the table cannot hear it.
    if (!lines[key] && GAME.meta.id === 'kings-head') return;
    const variants = Array.isArray(lines[key]) ? [lines[key]] : Object.values(lines[key] || {});
    assert(variants.length && variants.every(v => v.length >= 1 && v.length <= 3), 'missing or odd lines for ' + key);
  }));
  Object.keys(lines).forEach(k => assert(keys.has(k), 'orphan key ' + k));
});

check('spoken option lines are not repeated by the next scene', () => {
  const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  Object.keys(GAME.scenes).forEach(id => (GAME.scenes[id].choices || []).forEach(c => {
    const next = GAME.scenes[c.next];
    if (!next) return;
    const text = norm((next.text || []).map(p => (typeof p === 'string' ? p : p.t)).join(' '));
    const entry = GAME.choiceLines[id + '|' + c.label];
    if (!entry) return;
    (Array.isArray(entry) ? entry : [].concat(...Object.values(entry))).forEach(line => line.split(/(?<=[.!?])\s+/).forEach(sentence => {
      const n = norm(sentence);
      assert(n.length < 14 || !text.includes(n), id + ' repeats "' + sentence + '"');
    }));
  }));
});

check('the last turn marks where options open', () => {
  const beats = [{ type: 'narr' }, { who: RA }, { who: RC }, { who: RD }];
  assert.strictEqual(MPRoles.lastTurnStart(beats, { [RA]: 'p1' }, 'n'), 2);
  assert.strictEqual(MPRoles.lastTurnStart([], {}, 'n'), 0);
  assert.strictEqual(MPRoles.lastTurnStart([{ type: 'narr' }, { type: 'narr' }], {}, 'n'), 0);
});

check('turns group consecutive lines with the same reader', () => {
  const beats = [{ type: 'narr' }, { type: 'narr' }, { who: RA }, { who: RA }, { who: RC }, { who: RD }];
  const a = { [RA]: 'p1' };
  assert.strictEqual(MPRoles.runEnd(beats, a, 'n', 0), 2);
  assert.strictEqual(MPRoles.runEnd(beats, a, 'n', 2), 4);
  assert.strictEqual(MPRoles.runEnd(beats, a, 'n', 4), 6);
  assert.strictEqual(MPRoles.beatOwner(a, beats[4], 'n'), 'game');
});

check(ROLES.length + ' roles over 5 players: 3 each at most, all placed', () => {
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
  const a = MPRoles.assign(p, ROLES, { fixed: { [RA]: 'p0', [RC]: 'p0' }, rng: MPRoles.mulberry32(9) });
  assert.strictEqual(a[RA], 'p0');
  assert.strictEqual(a[RC], 'p0');
  Object.values(counts(a, p.map(x => x.id))).forEach(n => assert(n <= MPRoles.cap(ROLES.length, 3)));
});

check('narrator-only excludes the narrator from the pool', () => {
  const all = [{ id: 'n' }, { id: 'a' }, { id: 'b' }];
  assert.deepStrictEqual(MPRoles.pool(all, 'n', false).map(p => p.id), ['a', 'b']);
  assert.deepStrictEqual(MPRoles.pool(all, 'n', true).map(p => p.id), ['n', 'a', 'b']);
  assert.deepStrictEqual(MPRoles.assign([], ROLES), {});
  assert.strictEqual(MPRoles.owner({}, RA, 'n'), 'n');
});

const FIX = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, i) => ({ id, lines: 10 - i }));
const FIX_CONFLICTS = [
  { roles: ['a', 'b'], level: 'never' }, { roles: ['a', 'c'], level: 'never' }, { roles: ['b', 'c'], level: 'never' },
  { roles: ['d', 'e'], level: 'avoid' }
];

check('a never pair is never held together, whatever the seed', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const a = MPRoles.assign(players(2), FIX, { conflicts: FIX_CONFLICTS, rng: MPRoles.mulberry32(seed) });
    ['p0', 'p1'].forEach(p => {
      const held = Object.keys(a).filter(r => a[r] === p);
      assert(['a', 'b', 'c'].filter(r => held.indexOf(r) !== -1).length <= 1, 'seed ' + seed + ' ' + held);
    });
  }
});

check('roles that cannot be placed stay with the game, highest priority placed first', () => {
  const a = MPRoles.assign(players(2), FIX, { conflicts: FIX_CONFLICTS, priority: ['c', 'b', 'a', 'd', 'e', 'f'], rng: MPRoles.mulberry32(5) });
  assert(a.c && a.b, 'top priority roles are placed');
  assert.strictEqual(a.a, undefined);
});

check('an avoid pair is split when it can be', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const a = MPRoles.assign(players(3), FIX, { conflicts: FIX_CONFLICTS, rng: MPRoles.mulberry32(seed) });
    assert.notStrictEqual(a.d, a.e, 'seed ' + seed);
  }
});

check('minPlayers finds the fewest players for a full cast', () => {
  assert.strictEqual(MPRoles.minPlayers(['a', 'b', 'c', 'd', 'e', 'f'], FIX_CONFLICTS), 3);
  assert.strictEqual(MPRoles.minPlayers(['a', 'b', 'c'], []), 1);
  assert.strictEqual(MPRoles.canHold(FIX_CONFLICTS, ['a'], 'b'), false);
  assert.strictEqual(MPRoles.canHold(FIX_CONFLICTS, ['d'], 'e'), true);
});

check('declared conflicts name real roles and hold at every player count', () => {
  const conflicts = GAME.meta.conflicts || [];
  const ids = ROLES.map(r => r.id);
  conflicts.forEach(c => c.roles.forEach(r => assert(ids.indexOf(r) !== -1, 'unknown role ' + r)));
  (GAME.meta.rolePriority || []).forEach(r => assert(ids.indexOf(r) !== -1, 'unknown priority role ' + r));
  for (let n = 1; n <= ids.length; n++) {
    for (let seed = 1; seed <= 25; seed++) {
      const p = players(n);
      const a = MPRoles.assign(p, ROLES, { conflicts, priority: GAME.meta.rolePriority, rng: MPRoles.mulberry32(seed) });
      p.forEach(x => {
        const held = Object.keys(a).filter(r => a[r] === x.id);
        held.forEach(r => assert(MPRoles.canHold(conflicts, held.filter(o => o !== r), r), n + ' players, seed ' + seed + ': ' + held));
      });
    }
  }
});

/* ---------- live room ---------- */

const PORT = 3100 + Math.floor(Math.random() * 500);
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ls-rooms-'));

function client() {
  const ws = new WebSocket('ws://127.0.0.1:' + PORT + '/ws');
  const c = { ws, room: null, you: null, token: null, chosen: [], collected: [], propDone: [], errors: [] };
  ws.on('message', d => {
    const m = JSON.parse(d.toString());
    if (m.type === 'room') { c.room = m.room; c.you = m.you; }
    if (m.type === 'joined') c.token = m.token;
    if (m.type === 'chosen') c.chosen.push(m);
    if (m.type === 'collected') c.collected.push(m);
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

    a.send({ type: 'create', name: 'Ann', storyId: GAME.meta.id });
    await until(() => a.room, 'room');
    const code = a.room.code;
    b.send({ type: 'join', code, name: 'Bob' });
    c.send({ type: 'join', code, name: 'Cy' });
    await until(() => a.room.players.length === 3, 'players');

    a.send({ type: 'setup', setup: { chooser: 'vote', assignMode: 'random' } });
    a.send({ type: 'randomize', all: true });
    await until(() => Object.keys(a.room.assignments).length === ROLES.length, 'assignments');
    check('live: every role assigned within the cap', () => {
      const poolSize = a.room.setup.narratorPlays ? 3 : 2;
      Object.values(counts(a.room.assignments, a.room.players.map(p => p.id))).forEach(n => assert(n <= MPRoles.cap(ROLES.length, poolSize)));
    });

    // Leave most roles unclaimed so the game plays them.
    a.send({ type: 'setup', setup: { assignMode: 'pick' } });
    ROLES.forEach(r => a.send({ type: 'release', role: r.id }));
    await until(() => Object.keys(a.room.assignments).length === 0, 'cleared');
    b.send({ type: 'claim', role: RA });
    c.send({ type: 'claim', role: RB });
    await until(() => a.room.assignments[RA] === b.you && a.room.assignments[RB] === c.you, 'claims');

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
          { type: 'say', who: RA, text: 'Hello.' }, { type: 'say', who: RA, text: 'Again.' },
          { type: 'say', who: RB, text: 'Hi.' },
          { type: 'say', who: RC, text: 'Game line.' }, { type: 'say', who: RD, text: 'Another.' }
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
      scene: { id: 'S2', place: 'Test', clock: '', bg: null, prop: null, beats: [{ type: 'say', who: RC, text: 'Reassign me.' }], choices: [{ label: 'One' }, { label: 'Two' }] }
    });
    await until(() => b.room.scene.id === 'S2', 'scene 2');
    const seq2 = b.room.scene.seq;
    b.send({ type: 'assign', role: RC, playerId: b.you });
    b.send({ type: 'settings', settings: { chooser: 'narrator', speed: 'slow' } });
    await wait(100);
    check('live: only the narrator changes roles and settings', () => {
      assert.strictEqual(a.room.assignments[RC], undefined);
      assert.strictEqual(a.room.setup.chooser, 'vote');
    });
    a.send({ type: 'assign', role: RC, playerId: c.you });
    await until(() => a.room.assignments[RC] === c.you, 'assign');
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

    // Private lines, character-owned decisions and what each device is allowed to see.
    const scene = (id, state, extra) => ({
      type: 'scene', state: Object.assign({ scene: id }, state || {}),
      scene: Object.assign({ id, place: 'Test', clock: '', bg: null, prop: null }, extra)
    });
    const sawScene = (id) => until(() => [a, b, c].every(x => x.room.scene && x.room.scene.id === id), id);

    a.send(scene('P1', {
      flags: { shown: 1, priv_hidden: 1 }, journal: ['shared note'], evidence: ['E_test'], cp: { H: { n: 1, state: {} } },
      priv: { [RA]: ['beth only'], [RB]: ['marcus only'] }, lead: RB, time: 5
    }, {
      beats: [{ type: 'narr', text: 'Public.' }, { type: 'narr', text: 'Only Beth reads this.', who: RA, only: [RA] }],
      choices: [{ label: 'Tell the truth' }, { label: 'Hold it back' }], choiceOwner: RA
    }));
    await sawScene('P1');
    check('live: a private line reaches only the player who holds that role', () => {
      assert.strictEqual(b.room.scene.beats[1].text, 'Only Beth reads this.');
      assert.strictEqual(c.room.scene.beats[1].text, '');
      assert.strictEqual(a.room.scene.beats[1].hidden, true);
    });
    check('live: a hidden private line carries nothing that says who it is for', () => {
      [a, c].forEach(x => assert.deepStrictEqual(x.room.scene.beats[1], { type: 'narr', hidden: true, text: '' }));
    });
    check('live: private notes, flags and checkpoints are filtered per player', () => {
      assert.deepStrictEqual(b.room.state.priv, { [RA]: ['beth only'] });
      assert.deepStrictEqual(c.room.state.priv, { [RB]: ['marcus only'] });
      assert.deepStrictEqual(a.room.state.priv, {});
      assert.strictEqual(a.room.state.flags.priv_hidden, 1);
      assert.strictEqual(c.room.state.flags.priv_hidden, undefined);
      assert.strictEqual(c.room.state.flags.shown, 1);
      assert.strictEqual(b.room.state.flags, undefined);
      assert.strictEqual(b.room.state.cp, undefined);
      assert.deepStrictEqual(b.room.state.journal, ['shared note']);
      assert.deepStrictEqual(b.room.state.evidence, ['E_test']);
    });
    const seqP1 = b.room.scene.seq;
    a.send({ type: 'advance', seq: seqP1, cursor: 0 });
    await until(() => a.room.scene.cursor === 2, 'past the private line');
    check('live: a private line never holds up the story, the cursor moves past it for everyone', () => {
      [a, b, c].forEach(x => assert.strictEqual(x.room.scene.cursor, 2));
    });
    check('live: only the owner sees the options of their own decision', () => {
      assert.deepStrictEqual(b.room.scene.choices.map(x => x.label), ['Tell the truth', 'Hold it back']);
      assert.deepStrictEqual(c.room.scene.choices.map(x => x.label), ['', '']);
      assert.deepStrictEqual(a.room.scene.choices.map(x => x.label), ['', '']);
    });
    check('live: everyone else cannot tell whose decision it is', () => {
      [a, c].forEach(x => { assert.strictEqual(x.room.scene.choiceOwner, '_'); assert.strictEqual(x.room.scene.secretChoice, true); });
      assert.strictEqual(b.room.scene.secretChoice, undefined);
    });
    const before = a.chosen.length;
    c.send({ type: 'vote', seq: seqP1, index: 0 });
    c.send({ type: 'choose', seq: seqP1, index: 0 });
    a.send({ type: 'choose', seq: seqP1, index: 0 });
    c.send({ type: 'push', seq: seqP1 });
    await wait(150);
    check('live: nobody else can vote, choose or push a character\'s own decision', () => {
      assert.strictEqual(a.chosen.length, before);
      assert.deepStrictEqual(a.room.scene.votes, {});
    });
    b.send({ type: 'choose', seq: seqP1, index: 1 });
    await until(() => a.chosen.length === before + 1, 'owner choice');
    check('live: the owner decides and the narrator receives it', () => assert.strictEqual(a.chosen[before].index, 1));

    // One way forward: the last reader's Continue moves the story on by itself.
    a.send(scene('P1b', {}, { beats: [{ type: 'narr', text: 'Quiet.' }, { type: 'say', who: RA, text: 'Go on.' }], choices: [{ label: 'Go' }] }));
    await sawScene('P1b');
    const seqP1b = b.room.scene.seq;
    const beforeSingle = a.chosen.length;
    a.send({ type: 'advance', seq: seqP1b, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'single scene, narrator turn');
    await wait(100);
    check('live: the narrator turn alone does not move a one-option scene on', () => assert.strictEqual(a.chosen.length, beforeSingle));
    b.send({ type: 'advance', seq: seqP1b, cursor: 1 });
    await until(() => a.chosen.length === beforeSingle + 1, 'single scene moves on');
    check('live: the last reader moves a one-option scene on', () => assert.strictEqual(a.chosen[beforeSingle].index, 0));

    a.send(scene('P2', {}, { beats: [{ type: 'say', who: RB, text: 'Well.' }], choices: [{ label: 'One' }, { label: 'Two' }], choiceOwner: RB }));
    await sawScene('P2');
    const seqP2 = a.room.scene.seq;
    c.send({ type: 'advance', seq: seqP2, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'P2 line read');
    const beforePush = a.chosen.length;
    b.send({ type: 'push', seq: seqP2 });
    await wait(100);
    check('live: only the narrator can push a decision along', () => assert.strictEqual(a.chosen.length, beforePush));
    a.send({ type: 'push', seq: seqP2 });
    await until(() => a.chosen.length === beforePush + 1, 'push');
    check('live: pushing picks one of the options', () => assert([0, 1].includes(a.chosen[beforePush].index)));

    a.send(scene('P3', {}, { beats: [{ type: 'narr', text: 'Nobody plays Josh.' }], choices: [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }], choiceOwner: RD }));
    await sawScene('P3');
    a.send({ type: 'advance', seq: a.room.scene.seq, cursor: 0 });
    const beforeRandom = a.chosen.length;
    await until(() => a.chosen.length === beforeRandom + 1, 'game decides');
    check('live: a role nobody plays decides at random', () => assert([0, 1, 2].includes(a.chosen[beforeRandom].index)));

    a.send(scene('P3b', {}, { beats: [{ type: 'narr', text: 'Nobody plays Josh, and the story leans.' }], choices: [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }], choiceOwner: RD, autoPick: 2 }));
    await sawScene('P3b');
    a.send({ type: 'advance', seq: a.room.scene.seq, cursor: 0 });
    const beforeAuto = a.chosen.length;
    await until(() => a.chosen.length === beforeAuto + 1, 'game decides by story');
    check('live: a role nobody plays takes the option the story names', () => assert.strictEqual(a.chosen[beforeAuto].index, 2));

    a.send({ type: 'settings', settings: { chooser: 'lead' } });
    a.send(scene('P4', { lead: RB }, { beats: [{ type: 'narr', text: 'Who decides?' }], choices: [{ label: 'One' }, { label: 'Two' }] }));
    await sawScene('P4');
    const seqP4 = a.room.scene.seq;
    a.send({ type: 'advance', seq: seqP4, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'P4 line read');
    const beforeLead = a.chosen.length;
    b.send({ type: 'choose', seq: seqP4, index: 0 });
    await wait(100);
    check('live: with a switched lead the old lead can no longer decide', () => assert.strictEqual(a.chosen.length, beforeLead));
    c.send({ type: 'choose', seq: seqP4, index: 0 });
    await until(() => a.chosen.length === beforeLead + 1, 'new lead decides');
    check('live: the new lead decides when the chooser is the lead', () => assert.strictEqual(a.chosen[beforeLead].index, 0));

    // A scene can force a group vote even when the narrator normally decides.
    a.send({ type: 'settings', settings: { chooser: 'narrator' } });
    a.send(scene('FV', {}, { beats: [{ type: 'narr', text: 'Name them.' }], choices: [{ label: 'One' }, { label: 'Two' }], forceVote: true }));
    await sawScene('FV');
    const seqFV = a.room.scene.seq;
    a.send({ type: 'advance', seq: seqFV, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'FV line read');
    const beforeFV = a.chosen.length;
    b.send({ type: 'vote', seq: seqFV, index: 1 });
    c.send({ type: 'vote', seq: seqFV, index: 1 });
    await wait(100);
    check('live: a forced vote waits for every player', () => assert.strictEqual(a.chosen.length, beforeFV));
    a.send({ type: 'vote', seq: seqFV, index: 1 });
    await until(() => a.chosen.length === beforeFV + 1, 'forced vote decided');
    check('live: a forced vote goes ahead on a unanimous pick', () => assert.strictEqual(a.chosen[beforeFV].index, 1));

    // A collect round: everyone answers privately, then the narrator gets all answers at once.
    const round = { prompt: 'Call or accuse?', max: 1, options: [{ id: 'police', label: 'Call' }, { id: 'accuse', label: 'Accuse' }] };
    a.send(scene('K1', {}, { beats: [{ type: 'narr', text: 'Decide.' }], choices: [{ label: 'Continue' }], collect: round }));
    await sawScene('K1');
    const seqK = a.room.scene.seq;
    a.send({ type: 'advance', seq: seqK, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'K1 line read');
    b.send({ type: 'pick', seq: seqK, ids: ['accuse'] });
    c.send({ type: 'pick', seq: seqK, ids: ['police'] });
    a.send({ type: 'pick', seq: seqK, ids: ['nobody'] });
    await wait(100);
    check('live: a pick is only a draft until it is submitted', () => {
      assert.strictEqual(a.room.scene.pickedBy.length, 0);
      assert.strictEqual(a.collected.length, 0);
    });
    b.send({ type: 'submit', seq: seqK + 99 });
    b.send({ type: 'submit', seq: seqK });
    c.send({ type: 'submit', seq: seqK });
    await until(() => b.room.scene.pickedBy.length === 2, 'two picks');
    check('live: a pick stays private to the player who made it', () => {
      assert.deepStrictEqual(c.room.scene.picks, { [c.you]: ['police'] });
      assert.strictEqual(b.room.scene.picks[c.you], undefined);
    });
    check('live: an unknown option is rejected and the round waits for everyone', () => {
      assert.strictEqual(a.room.scene.pickedBy.length, 2);
      assert.strictEqual(a.collected.length, 0);
    });
    b.send({ type: 'pick', seq: seqK, ids: ['police'] });
    await wait(100);
    check('live: a submitted answer cannot be changed', () => assert.deepStrictEqual(b.room.scene.picks[b.you], ['accuse']));
    a.send({ type: 'pick', seq: seqK, ids: ['police'] });
    a.send({ type: 'submit', seq: seqK });
    await until(() => a.collected.length === 1, 'collected');
    check('live: the narrator receives every pick once all have answered', () => {
      const r = a.collected[0].result;
      assert.strictEqual(r.length, 3);
      assert.deepStrictEqual(r.find(x => x.player === b.you).ids, ['accuse']);
      assert.deepStrictEqual(r.find(x => x.player === b.you).roles, [RA]);
    });

    // A round limited to named players does not wait for anyone else.
    a.send(scene('K2', {}, { beats: [{ type: 'narr', text: 'Case.' }], choices: [{ label: 'Continue' }], collect: Object.assign({}, round, { players: [c.you] }) }));
    await sawScene('K2');
    const seqK2 = a.room.scene.seq;
    a.send({ type: 'advance', seq: seqK2, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'K2 line read');
    b.send({ type: 'pick', seq: seqK2, ids: ['police'] });
    b.send({ type: 'submit', seq: seqK2 });
    await wait(100);
    check('live: a player outside the round cannot answer it', () => assert.strictEqual(a.collected.length, 1));
    c.send({ type: 'pick', seq: seqK2, ids: ['accuse'] });
    c.send({ type: 'submit', seq: seqK2 });
    await until(() => a.collected.length === 2, 'named players collected');
    check('live: a named-player round ends when they have answered', () => assert.deepStrictEqual(a.collected[1].result.map(x => x.player), [c.you]));
    check('live: the ack names the scene it belongs to', () => assert.strictEqual(a.collected[1].sceneId, 'K2'));

    // Up to two picks: a third is refused, a pick can be swapped, and nothing resolves before Submit.
    const two = Object.assign({}, round, { max: 2, options: [{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }, { id: 'z', label: 'Z' }], players: [c.you] });
    a.send(scene('K3', {}, { beats: [{ type: 'narr', text: 'Pick.' }], choices: [{ label: 'Continue' }], collect: two }));
    await sawScene('K3');
    const seqK3 = a.room.scene.seq;
    a.send({ type: 'advance', seq: seqK3, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'K3 line read');
    c.send({ type: 'pick', seq: seqK3, ids: ['x'] });
    await wait(100);
    check('live: one pick of two waits for Submit', () => assert.strictEqual(a.collected.length, 2));
    c.send({ type: 'pick', seq: seqK3, ids: ['x', 'y', 'z'] });
    await wait(60);
    check('live: a third pick is refused', () => assert.deepStrictEqual(c.room.scene.picks[c.you], ['x']));
    c.send({ type: 'pick', seq: seqK3, ids: ['x', 'z'] });
    await until(() => (c.room.scene.picks[c.you] || []).length === 2, 'two drafted');
    c.send({ type: 'pick', seq: seqK3, ids: [] });
    await until(() => !c.room.scene.picks[c.you], 'draft cleared');
    c.send({ type: 'submit', seq: seqK3 });
    await wait(80);
    check('live: nothing can be submitted with zero picks', () => assert.strictEqual(a.collected.length, 2));
    c.send({ type: 'pick', seq: seqK3, ids: ['y', 'z'] });
    c.send({ type: 'submit', seq: seqK3 });
    c.send({ type: 'submit', seq: seqK3 });
    await until(() => a.collected.length === 3, 'two picks submitted');
    await wait(80);
    check('live: two picks submit once and arrive together', () => {
      assert.strictEqual(a.collected.length, 3);
      assert.deepStrictEqual(a.collected[2].result[0].ids, ['y', 'z']);
    });

    // A round nobody connected can answer holds instead of resolving empty.
    a.send(scene('K4', {}, { beats: [{ type: 'narr', text: 'Nobody.' }], choices: [{ label: 'Continue' }], collect: Object.assign({}, round, { players: ['ghost'] }) }));
    await sawScene('K4');
    a.send({ type: 'advance', seq: a.room.scene.seq, cursor: 0 });
    await wait(150);
    check('live: a round with nobody to answer does not resolve empty', () => assert.strictEqual(a.collected.length, 3));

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

    // A case review waits for the game master to open the ballot.
    a.send(scene('CV', {}, { beats: [{ type: 'narr', text: 'Case.' }], choices: [{ label: 'Open ballot' }], caseView: { title: 'Make your case', intro: '', empty: '', note: '', items: [{ title: 'The fuse', text: 'Reseated.' }] } }));
    await sawScene('CV');
    const seqCV = a.room.scene.seq;
    const beforeCV = a.chosen.length;
    a.send({ type: 'advance', seq: seqCV, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'CV read');
    await wait(100);
    check('live: a case review holds after its last line', () => assert.strictEqual(a.chosen.length, beforeCV));
    check('live: players see the same evidence list', () => assert.strictEqual(b.room.scene.caseView.items[0].title, 'The fuse'));
    b.send({ type: 'choose', seq: seqCV, index: 0 });
    await wait(80);
    check('live: only the game master can open the ballot', () => assert.strictEqual(a.chosen.length, beforeCV));
    a.send({ type: 'choose', seq: seqCV, index: 0 });
    await until(() => a.chosen.length === beforeCV + 1, 'ballot opened');

    // A private ballot: nobody sees another vote, a split is announced, unanimity resolves once.
    a.send(scene('V8', {}, { beats: [{ type: 'narr', text: 'Ballot.' }], choices: [{ label: 'One' }, { label: 'Two' }], forceVote: true, privateVote: true }));
    await sawScene('V8');
    const seqP = a.room.scene.seq;
    a.send({ type: 'advance', seq: seqP, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'V8 read');
    const beforeP = a.chosen.length;
    a.send({ type: 'vote', seq: seqP, index: 0 });
    b.send({ type: 'vote', seq: seqP, index: 1 });
    c.send({ type: 'vote', seq: seqP, index: 1 });
    await until(() => b.room.scene.split === true, 'split flagged');
    check('live: a private ballot shows each player only their own vote', () => {
      assert.deepStrictEqual(b.room.scene.votes, { [b.you]: 1 });
      assert.deepStrictEqual(c.room.scene.votes, { [c.you]: 1 });
      assert.strictEqual(b.room.scene.votedBy.length, 3);
    });
    check('live: a split private ballot stays open and says so', () => assert.strictEqual(a.chosen.length, beforeP));
    a.send({ type: 'vote', seq: seqP, index: 0 });
    await wait(60);
    a.send({ type: 'vote', seq: seqP, index: 1 });
    await until(() => a.chosen.length === beforeP + 1, 'unanimous');
    await wait(100);
    check('live: a unanimous private ballot resolves exactly once', () => {
      assert.strictEqual(a.chosen.length, beforeP + 1);
      assert.strictEqual(a.chosen[beforeP].index, 1);
    });

    // A vote held up by one player settles when that player drops and the rest agree.
    a.send(scene('V9', {}, { beats: [{ type: 'narr', text: 'Vote.' }], choices: [{ label: 'One' }, { label: 'Two' }], forceVote: true }));
    await sawScene('V9');
    const seqV = a.room.scene.seq;
    a.send({ type: 'advance', seq: seqV, cursor: 0 });
    await until(() => a.room.scene.cursor === 1, 'V9 read');
    const beforeV = a.chosen.length;
    a.send({ type: 'vote', seq: seqV, index: 1 });
    b.send({ type: 'vote', seq: seqV, index: 1 });
    await wait(100);
    check('live: a vote waits while a connected player has not voted', () => assert.strictEqual(a.chosen.length, beforeV));
    c.ws.close();
    await until(() => a.chosen.length === beforeV + 1, 'vote settles on drop');
    check('live: a vote settles when the last holdout disconnects', () => assert.strictEqual(a.chosen[beforeV].index, 1));

    b.ws.close();
    await until(() => !a.room.players.find(p => p.id === b.you).connected, 'disconnect');
    const b2 = client();
    await b2.ready;
    b2.send({ type: 'rejoin', code, token: b.token });
    await until(() => b2.room && b2.you === b.you, 'rejoin');
    check('live: a dropped player rejoins with their token', () => assert.strictEqual(b2.room.phase, 'play'));

    // A player who submitted, dropped and came back is still counted as answered, and cannot answer twice.
    a.send(scene('R1', {}, { beats: [{ type: 'narr', text: 'Answer.' }], choices: [{ label: 'Continue' }], collect: Object.assign({}, round, { players: [b.you, a.you] }) }));
    await until(() => b2.room.scene && b2.room.scene.id === 'R1', 'R1');
    const seqR = b2.room.scene.seq;
    a.send({ type: 'advance', seq: seqR, cursor: 0 });
    await until(() => b2.room.scene.cursor === 1, 'R1 read');
    b2.send({ type: 'pick', seq: seqR, ids: ['accuse'] });
    b2.send({ type: 'submit', seq: seqR });
    await until(() => b2.room.scene.submitted, 'R1 submitted');
    b2.ws.close();
    await until(() => !a.room.players.find(p => p.id === b.you).connected, 'drop after submit');
    const b3 = client();
    await b3.ready;
    b3.send({ type: 'rejoin', code, token: b.token });
    await until(() => b3.room && b3.room.scene && b3.room.scene.id === 'R1', 'rejoin R1');
    check('live: a rejoining player still shows as submitted with their pick kept', () => {
      assert.strictEqual(b3.room.scene.submitted, true);
      assert.deepStrictEqual(b3.room.scene.picks[b.you], ['accuse']);
    });
    b3.send({ type: 'pick', seq: seqR, ids: ['police'] });
    await wait(80);
    check('live: a rejoin cannot be used to change a submitted answer', () => assert.deepStrictEqual(b3.room.scene.picks[b.you], ['accuse']));
    b3.ws.close();
    await until(() => !a.room.players.find(p => p.id === b.you).connected, 'b3 dropped');
    const b4 = client();
    await b4.ready;
    b4.send({ type: 'rejoin', code, token: b.token });
    await until(() => b4.room && b4.you === b.you, 'b4 rejoin');
    check('live: repeated rejoins never duplicate the player or their roles', () => {
      assert.strictEqual(b4.room.players.filter(p => p.id === b.you).length, 1);
      assert.strictEqual(b4.room.players.length, 3);
      assert.strictEqual(b4.room.assignments[RA], b.you);
    });

    a.ws.close();
    await until(() => b4.room.paused, 'pause');
    b4.send({ type: 'vote', seq: seq2, index: 0 });
    await wait(100);
    check('live: play pauses while the narrator is offline', () => assert(b4.room.paused));
    [b4, c].forEach(x => x.ws.close());
  } finally {
    srv.kill();
    fs.rmSync(TMP, { recursive: true, force: true });
  }
}

live().then(() => { console.log(passed + ' checks passed'); }, e => { console.log('FAIL live: ' + e.message); process.exitCode = 1; });
