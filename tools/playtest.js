#!/usr/bin/env node
'use strict';

// Scripted playthroughs. Each scenario lists substrings of the choices to pick; single-choice scenes auto-continue.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
const files = ['js/state.js', 'js/conditions.js', 'data/characters.js', 'data/clues.js', 'data/config.js']
  .concat(fs.readdirSync(path.join(root, 'data', 'scenes')).sort().map(f => 'data/scenes/' + f));
files.forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }));
const { State, Conditions, GAME } = ctx;
const scenes = GAME.scenes;

function play(steps, until) {
  State.reset();
  let id = 'P0_intro';
  let i = 0;
  for (let guard = 0; guard < 500; guard++) {
    const s = scenes[id];
    State.data.scene = id;
    State.apply(s.onEnter);
    if (until && id === until) return { end: id, clues: Conditions.countingClues(State.data), actions: State.data.actions };
    if (s.route) {
      const r = s.route.find(r => Conditions.check(r.if));
      State.apply(r.effects);
      id = r.next;
      continue;
    }
    if (s.prop) {
      if (s.prop.effects) State.apply(s.prop.effects);
      (s.prop.messages || []).forEach(m => State.apply(m.effects));
      if (s.prop.reveal) State.apply(s.prop.reveal.effects);
    }
    if (s.end) return { end: id, clues: Conditions.countingClues(State.data), actions: State.data.actions };
    let ch = (s.choices || []).filter(c => Conditions.check(c.requires));
    if (!ch.length && s.next) ch = [{ label: 'Continue', next: s.next }];
    let c;
    if (ch.length === 1 && (s.choices === undefined || ch[0].label === 'Continue')) {
      c = ch[0];
    } else {
      const want = steps[i++];
      c = ch.find(x => x.label.includes(want));
      if (!c) return { error: `at ${id} wanted "${want}"; have ${ch.map(x => x.label.slice(0, 30)).join(' | ')}` };
    }
    State.apply(c.effects);
    id = c.next;
  }
  return { error: 'loop' };
}

const intro = ['Stay for the party', 'Two fingers', 'Tell no one'];
const morning = ['Don\'t answer', 'Leave it unanswered'];
const gather = ['black case', 'BlackBerry', 'Visit Josh', 'not here as a cop', 'Visit Richard', 'aren\'t here to arrest',
  ...morning, 'Visit Amir', 'Tell him Rebecca', 'Catch it', 'Ask how he felt', 'Leave'];

const scenarios = [
  ['justice', [...intro, ...gather, 'Make an accusation', 'Amir', 'Hit him with everything'], 'END_justice'],
  ['confession', [...intro, ...gather, 'Make an accusation', 'Amir', 'Lay it out calmly'], 'END_confession'],
  ['bluff works', [...intro, ...gather, 'Make an accusation', 'Amir', 'Bluff'], 'END_confession'],
  ['accuse with too little', [...intro, 'Make an accusation', 'Amir', 'Hit him with everything'], 'E_walks'],
  ['accuse Richard', [...intro, 'Make an accusation', 'Richard'], 'E_acc_richard'],
  ['accuse Jimmy', [...intro, 'Make an accusation', 'Jimmy'], 'E_acc_jimmy'],
  ['accuse Josh', [...intro, 'Make an accusation', 'Josh'], 'E_acc_josh'],
  ['accuse Janice', [...intro, 'Make an accusation', 'Janice'], 'E_acc_janice'],
  ['funeral by phone', [...intro, 'plan the funeral', 'Call him', 'Find the landlord'], 'END_fled'],
  ['funeral in person', [...intro, 'plan the funeral', 'Go to his door', 'Put your shoulder'], 'END_fled'],
  ['funeral after being cleared', ['Stay for the party', 'Two fingers', 'Call it in', 'Stay composed', 'Tell it straight',
    'Good. We were counting', 'Walk him through', 'plan the funeral', 'Call him', 'Find the landlord'], 'END_fled'],
  ['convicted', ['Slip out', 'Fall to your knees', 'Call it in', 'Take charge', 'Snap', 'Don\'t you dare', 'I didn\'t touch anything',
    'Fill the gaps', 'accusing my wife', 'Ask for a lawyer', 'Tell him you\'re not here to arrest', 'Answer calmly',
    'Lay out your alibi', 'Let your lawyer close'], 'T_guilty'],
  ['killed at shelter', [...intro, 'BlackBerry', 'Visit Josh', 'not here as a cop', 'Visit Richard', 'aren\'t here', ...morning,
    'Visit Jimmy', 'Push through', 'Stand over him', 'Stand your ground', 'Meet him head on', 'Strike him', 'Squeeze harder'], 'F_lose'],
  ['night leads: Janice is asleep', [...intro, 'BlackBerry', 'Visit Janice'], '@NA_janice'],
  ['night leads: shelter is locked', [...intro, 'BlackBerry', 'Visit Josh', 'not here as a cop', 'Visit Jimmy'], '@NA_jimmy'],
  ['night ends after two leads', [...intro, 'BlackBerry', 'Visit Josh', 'not here as a cop', 'Visit Richard', 'aren\'t here'], '@M_morning'],
  ['late report on Monday', [...intro, 'BlackBerry', 'Visit Josh', 'not here as a cop', 'Visit Richard', 'aren\'t here', 'Call Doyle and report'], '@Q0_arrive'],
  ['welfare check after telling Josh', [...intro, 'black case', 'BlackBerry', 'Rebecca\'s work shoes', 'Visit Josh', 'not here as a cop', 'Visit Richard', 'aren\'t here',
    'Rebecca is dead', 'Leave it unanswered', 'Visit Amir', 'Tell him Rebecca', 'Say nothing', 'Leave', 'Visit Janice', 'Sit beside', 'Say goodbye',
    'Visit Jimmy', 'Ask the volunteer', 'Crouch', 'Meet Marcus'], '@W_welfare'],
  ['no welfare check when you stay vague', [...intro, 'black case', 'BlackBerry', 'Visit Josh', 'not here as a cop', 'Visit Richard', 'aren\'t here',
    'Family emergency', 'Leave it unanswered', 'Visit Amir', 'Tell him Rebecca', 'Say nothing', 'Ask where he was', 'Leave', 'Visit Janice', 'Sit beside', 'Say goodbye',
    'Visit Jimmy', 'Ask the volunteer', 'Crouch', 'Visit Plus 1', 'ginger ale', 'Take Walt'], '@T_morning']
];

let failed = 0;
scenarios.forEach(([name, steps, expected]) => {
  const until = expected.startsWith('@') ? expected.slice(1) : null;
  const r = play(steps, until);
  const ok = r.end === (until || expected);
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(28)} ${r.error ? r.error : `-> ${r.end} (${r.clues} clues, ${r.actions} actions left)`}`);
});

if (failed) process.exit(1);
console.log(`All ${scenarios.length} scenarios passed.`);
