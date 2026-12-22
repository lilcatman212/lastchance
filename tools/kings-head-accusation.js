// Headless playthrough of the King's Head first-blackout accusation round: right, partial, wrong with retry, a disregarded accusation and the police fallback.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const dir = root + '/stories/kings-head';
const ctx = { console, setTimeout: f => f() };
ctx.window = ctx; vm.createContext(ctx);
const files = ['js/state.js', 'js/conditions.js'].map(f => root + '/' + f)
  .concat(['meta', 'characters', 'clues', 'config', 'art', 'roles', 'cards', 'choice-lines'].map(n => dir + '/' + n + '.js'), [root + '/js/stage.js'],
    ['opening', 'investigation', 'finale', 'accuse'].map(n => dir + '/scenes/' + n + '.js'), [root + '/js/score.js', root + '/js/engine.js']);
files.forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }));
const { Engine, State, GAME } = ctx;

let held = null;
Engine.hook = { scene: p => { held = p; }, title: () => { held = 'title'; } };

function run(answers) {
  State.reset(); State.setStory && State.setStory('kings-head');
  Engine.start();
  const trail = [];
  for (let guard = 0; guard < 60; guard++) {
    trail.push(held.id);
    if (held.final || held.id === 'K_police') return { trail, end: held.id };
    if (held.collect) {
      const r = answers(held);
      State.data.flags[held.collect.store] = r;
      Engine.choose(held.choices[0]);
    } else Engine.choose(held.choices[0]);
  }
  throw new Error('loop ' + trail.join('>'));
}

const A = 'pa', B = 'pb', C = 'pc';
const rec = (player, ids) => ({ player, name: player, roles: [], ids });

function scenario(name, fn, expectEnd) {
  const out = run(fn);
  const ok = out.end === expectEnd;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + ' -> ' + out.end + '\n   ' + out.trail.join(' > '));
  if (!ok) process.exitCode = 1;
}

scenario('all call police', h => [rec(A, ['police']), rec(B, ['police']), rec(C, ['police'])], 'K_police');

scenario('one accuses right, all agree', h => {
  if (h.id === 'ACC_choice') return [rec(A, ['accuse']), rec(B, ['police'])];
  if (h.id === 'ACC_pick') { if (JSON.stringify(h.collect.players) !== '["pa"]') throw new Error('players ' + JSON.stringify(h.collect.players)); return [rec(A, ['simon', 'paiva'])]; }
  if (h.id === 'ACC_vote') { if (JSON.stringify(h.collect.exclude) !== '["pa"]') throw new Error('exclude'); return [rec(B, ['agree']), rec(C, ['agree'])]; }
}, 'ACC_end_right');

scenario('simon only', h => {
  if (h.id === 'ACC_choice') return [rec(A, ['accuse'])];
  if (h.id === 'ACC_pick') return [rec(A, ['simon'])];
  if (h.id === 'ACC_vote') return [rec(B, ['agree'])];
}, 'ACC_end_partial');

scenario('wrong accusation', h => {
  if (h.id === 'ACC_choice') return [rec(A, ['accuse'])];
  if (h.id === 'ACC_pick') return [rec(A, ['cameron'])];
  if (h.id === 'ACC_vote') return [rec(B, ['agree'])];
}, 'ACC_end_wrong');

scenario('first disregarded, second right', h => {
  if (h.id === 'ACC_choice') return [rec(A, ['accuse']), rec(B, ['accuse'])];
  if (h.id === 'ACC_pick') return [rec(A, ['nicole']), rec(B, ['simon', 'paiva'])];
  if (h.id === 'ACC_vote') {
    const idx = h.collect.store.slice(-1);
    return idx === '0' ? [rec(B, ['disregard']), rec(C, ['agree'])] : [rec(A, ['agree']), rec(C, ['agree'])];
  }
}, 'ACC_end_right');

scenario('all disregarded falls back to police', h => {
  if (h.id === 'ACC_choice') return [rec(A, ['accuse']), rec(B, ['accuse'])];
  if (h.id === 'ACC_pick') return [rec(A, ['nicole']), rec(B, ['liam'])];
  if (h.id === 'ACC_vote') return [rec(C, ['disregard'])];
}, 'K_police');

// Retry after a wrong accusation returns to the checkpoint with no leftover picks.
run(h => {
  if (h.id === 'ACC_choice') return [rec(A, ['accuse'])];
  if (h.id === 'ACC_pick') return [rec(A, ['cameron'])];
  if (h.id === 'ACC_vote') return [rec(B, ['agree'])];
});
Engine.choose(held.choices.find(c => c.action === 'retry'));
const reset = held.id === 'ACC_choice' && !State.data.flags.priv_acc_pick && !State.data.flags.priv_acc_vote_0 && State.data.lead === undefined;
console.log((reset ? 'PASS' : 'FAIL') + ' retry returns to ACC_choice with a clean slate (' + held.id + ')');
if (!reset) process.exitCode = 1;
