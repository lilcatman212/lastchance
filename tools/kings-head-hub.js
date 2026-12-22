// Headless checks on the King's Head investigation hub: grouped leads, the action counter, used leads and the Drumm branch.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const dir = root + '/stories/kings-head';
const ctx = { console, setTimeout: f => f() };
ctx.window = ctx; vm.createContext(ctx);
const files = ['js/state.js', 'js/conditions.js'].map(f => root + '/' + f)
  .concat(['meta', 'characters', 'clues', 'config', 'art', 'roles', 'cards', 'choice-lines'].map(n => dir + '/' + n + '.js'), [root + '/js/stage.js'],
    ['opening', 'investigation', 'finale', 'accuse'].map(n => dir + '/scenes/' + n + '.js'), [root + '/js/score.js', root + '/js/engine.js']);
files.forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }));
const { Engine, State } = ctx;

let held = null;
Engine.hook = { scene: p => { held = p; }, title: () => { held = 'title'; } };
let failed = 0;
function check(name, fn) {
  try { fn(); console.log('PASS ' + name); } catch (e) { failed += 1; console.log('FAIL ' + name + ': ' + e.message); }
}

State.reset();
State.data.scene = 'K_hub';
State.data.flags = { priv_acc_pick: [] };
Engine.enter('K_hub');

check('the hub reports seven actions on the first visit', () => assert.strictEqual(held.hub.actions, 7));
check('every lead is grouped under Search or Question with a title', () => {
  held.choices.forEach(c => { assert(['Search', 'Question'].includes(c.group), c.label); assert(c.title, c.label); });
});
check('nothing is marked investigated yet', () => assert.strictEqual(held.hub.used.length, 0));

const first = held.choices.find(c => c.lead === 'x_bar');
Engine.choose(first);
Engine.enter('K_hub');

check('committing a lead spends one action', () => assert.strictEqual(held.hub.actions, 6));
check('a committed lead is listed as investigated and no longer offered', () => {
  assert(held.hub.used.some(u => u.title === 'Look at the revolver' && u.group === 'Search'));
  assert(!held.choices.some(c => c.lead === 'x_bar'));
});

check('a lead hidden behind a clue stays off the list until unlocked', () => {
  assert(!held.choices.some(c => c.lead === 'x_paiva'));
  State.data.flags.cameron_told = true;
  Engine.enter('K_hub');
  assert(held.choices.some(c => c.lead === 'x_paiva'));
});

check('the Drumm branch resets the budget to three', () => {
  State.data.flags.paiva_shot = true;
  State.apply({ setActions: 3 });
  Engine.enter('K_hub');
  assert.strictEqual(held.hub.actions, 3);
  assert(held.choices.some(c => c.lead === 'x_notebook'));
});

check('the counter and used leads survive a save and reload', () => {
  const saved = JSON.parse(JSON.stringify(State.data));
  State.reset();
  State.data = saved;
  Engine.enter('K_hub', true);
  assert.strictEqual(held.hub.actions, 3);
  assert(held.hub.used.some(u => u.title === 'Look at the revolver'));
});

function caseFor(clues) {
  State.reset();
  clues.forEach(c => State.data.clues.push(c));
  Engine.enter('K_case');
  return held;
}

check('Make your case lists only the evidence the table found', () => {
  const rich = caseFor(['C_FUSE', 'C_PHONE', 'C_GUN', 'C_PAIVA_OUT']);
  assert.deepStrictEqual(Array.from(rich.caseView.items.map(i => i.title)), ['The revolver', 'The fuse', 'The telephone', 'The back passage']);
  assert.strictEqual(rich.choices[0].label, 'Open ballot');
});

check('an evidence-light table gets a prompt instead of an empty list', () => {
  const light = caseFor([]);
  assert.strictEqual(light.caseView.items.length, 0);
  assert(light.caseView.empty.length > 0);
});

check('the case view never leaks private notes', () => {
  State.reset();
  State.data.clues.push('C_FUSE');
  State.data.priv = { dan: ['SECRET NOTE'] };
  State.data.flags.priv_hidden = 'SECRET FLAG';
  Engine.enter('K_case');
  const text = JSON.stringify(held.caseView);
  assert(!text.includes('SECRET'));
});

check('the ballot is private and forced to a vote', () => {
  Engine.enter('K_final_accuse');
  assert.strictEqual(held.privateVote, true);
  assert.strictEqual(held.forceVote, true);
});

function epiFor(ending, flags, clues) {
  State.reset();
  State.data.ending = ending;
  Object.assign(State.data.flags, flags || {});
  (clues || []).forEach(c => State.data.clues.push(c));
  const e = ctx.GAME.meta.epilogue;
  return { evidence: e.evidence(State.data).map(x => x.title), reveal: e.reveal(State.data) };
}

check('the epilogue lists the clue set the table actually found', () => {
  const a = epiFor('END_justice', {}, ['C_FUSE', 'C_PHONE']);
  const b = epiFor('END_wrong', {}, ['C_GUN']);
  assert.deepStrictEqual(Array.from(a.evidence), ['The fuse', 'The telephone']);
  assert.deepStrictEqual(Array.from(b.evidence), ['The revolver']);
});

check('two endings give different branch text', () => {
  const a = epiFor('END_justice', { weston_asked_quiet: true }).reveal.branch.join(' ');
  const b = epiFor('END_paiva_gone', { weston_walked: true }).reveal.branch.join(' ');
  assert(/evidence box/.test(a) && /postcard/.test(a));
  assert(/slipped out/.test(b) && /open question/.test(b));
});

check('missed leads and clues are what the table did not find', () => {
  const r = epiFor('END_justice', { x_bar: true, x_cameron: true }, ['C_FUSE']).reveal;
  assert(!r.leads.some(l => /revolver/.test(l)) && !r.leads.some(l => /Cameron/.test(l)));
  assert(r.leads.some(l => /Kevin/.test(l)));
  assert(!r.clues.some(c => /^The fuse/.test(c)) && r.clues.some(c => /^The telephone/.test(c)));
});

check('leads that never unlocked are not listed as missed', () => {
  const r = epiFor('END_justice', {}, []).reveal;
  assert(!r.leads.some(l => /Paiva|notebook|who went through/.test(l)));
  const r2 = epiFor('END_justice', { cameron_told: true }, []).reveal;
  assert(r2.leads.some(l => /Paiva/.test(l)));
});

check('the evidence list alone never contains the solution', () => {
  const a = epiFor('END_justice', {}, ['C_FUSE', 'C_PAIVA_OUT']);
  assert(!/planned|ledger|Arthur/i.test(JSON.stringify(a.evidence)));
});

if (failed) process.exitCode = 1;
