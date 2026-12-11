// Headless playthroughs of the King's Head investigation, stress-driven shot, Drumm's hub and command, Henue's reward, the finale, every ending and the three Arthur outcomes.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), dir = root + '/stories/kings-head';
function load() {
  const ctx = { console, setTimeout: f => f() }; ctx.window = ctx; vm.createContext(ctx);
  ['js/state.js', 'js/conditions.js'].map(f => root + '/' + f)
    .concat(['meta', 'characters', 'clues', 'config', 'art', 'roles', 'cards', 'choice-lines'].map(n => dir + '/' + n + '.js'), [root + '/js/stage.js'],
      ['opening', 'investigation', 'finale', 'accuse'].map(n => dir + '/scenes/' + n + '.js'), [root + '/js/score.js', root + '/js/engine.js'])
    .forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx));
  return ctx;
}
function play(label, pickOf, hubOrder, expect) {
  const ctx = load(); const { Engine, State } = ctx; let held;
  Engine.hook = { scene: p => { held = p; }, title() {} };
  State.reset(); Engine.start();
  const trail = []; let hub = 0;
  for (let g = 0; g < 80; g++) {
    trail.push(held.id);
    if (held.final) break;
    if (held.collect) { State.data.flags[held.collect.store] = [{ player: 'a', name: 'a', roles: [], ids: ['police'] }]; Engine.choose(held.choices[0]); continue; }
    let c;
    if (held.id === 'K_hub') {
      const want = hubOrder[hub++];
      c = want ? held.choices.find(x => x.label === want) : held.choices[held.choices.length - 1];
      if (!c) throw new Error('hub choice missing: ' + want + ' have ' + held.choices.map(x => x.label).join('|'));
    } else if (held.owner || held.choices.length > 1) {
      const auto = typeof held.autoPick === 'number' ? held.autoPick : null;
      const i = pickOf[held.id] != null ? pickOf[held.id] : (auto != null ? auto : 0);
      c = held.choices[i];
    } else c = held.choices[0];
    Engine.choose(c);
  }
  const d = State.data;
  const ok = held.final && (!expect || expect(d, trail, held));
  console.log((ok ? 'PASS ' : 'FAIL ') + label + ' end=' + held.id + ' lead=' + (d.lead || '-') + ' pressure=' + d.suspicion + ' actions=' + d.actions + '\n   ' + trail.join(' > '));
  if (!ok) process.exitCode = 1;
}
const all = ['Examine Jimbo and his seat.', 'Look at the revolver under the bar.', 'Search the office and the back passage.', 'Question Cameron.', 'Question Paiva.'];
play('calm path (low pressure)', { K_storm2: 1 }, ['Examine Jimbo and his seat.', 'Question Abaigh.', 'Question Weston.', 'Question Kevin.', 'Question Simon.'],
  (d, t) => t.includes('K_drumm_notice') && d.lead === 'dan');
const loud = ['Look at the revolver under the bar.', 'Question Cameron.', 'Question Kevin.', 'Question Weston.', 'Question Simon.'];
play('high pressure, game plays Paiva shoots', { K_x_kevin: 0, K_x_weston: 0, K_x_bar: 0 }, loud, (d, t) => d.flags.paiva_shot && d.lead === 'drumm' && t.includes('K_dan_down'));
play('player Paiva shoots explicitly', { K_storm2: 0 }, all, (d) => d.flags.paiva_shot && d.lead === 'drumm');
play('player Paiva holds explicitly', {}, ['Examine Jimbo and his seat.', 'Search the office and the back passage.', 'Question Cameron.', 'Question Paiva.', 'Question Simon.'], null);

const everyone = ['Question Liam.', 'Question Nicole.', 'Question Caitlin.', 'Question Julie.', 'Question Henue.', 'Question Abaigh.', 'Question Weston.'];
play('every minor character questioned, quiet Paiva holds', { K_x_liam: 0, K_x_nicole: 0, K_x_caitlin: 0, K_x_wife: 0, K_x_henue: 0, K_storm2: 1 }, everyone,
  (d, t) => d.flags.liam_gave_notice && d.flags.nicole_detailed && d.flags.caitlin_told && d.flags.wife_told_nights && d.clues.includes('C_SAILING') && d.clues.includes('C_VOICES') && t.includes('K_drumm_notice'));
play('unplayed minor roles use their defaults', {}, everyone, (d) => d.flags.liam_stirred && d.flags.nicole_vague && d.flags.caitlin_told && d.flags.wife_told_nights);

// Stress, not thoroughness, decides the shot: a thorough room that never touches Paiva leaves him calm.
play('thorough room, little to do with Paiva: he holds', { K_x_simon: 0 }, ['Examine Jimbo and his seat.', 'Question Abaigh.', 'Question Caitlin.', 'Question Julie.', 'Question Weston.', 'Question Simon.', 'Question Henue.'],
  (d, t) => !d.flags.paiva_shot && t.includes('K_drumm_notice') && t.includes('K_henue_stand'));

// After Dan dies Drumm runs three more actions from the same hub.
play('Dan dies and Drumm shares the hub', { K_storm2: 0 }, ['Question Cameron.', 'Question Paiva.', 'Question Kevin.', 'Question Nicole.', 'Question Liam.', 'Question Weston.', 'Question Simon.', 'Search Dan\'s coat and notebook.', 'Ask the room who went through the back passage.', 'Look at the revolver under the bar.'],
  (d, t) => d.flags.paiva_shot && d.lead === 'drumm' && d.clues.includes('C_GUN2') && d.clues.includes('C_ROBBERY') && d.clues.includes('C_PAIVA_OUT') && t.filter(x => x === 'K_hub').length >= 10);

// The reward loosens Kevin and Cameron if they held back.
play('Henue reward loosens silent witnesses', { K_x_cameron: 1, K_x_kevin: 2, K_storm2: 1 }, ['Question Cameron.', 'Question Kevin.', 'Question Abaigh.', 'Question Caitlin.', 'Question Weston.'],
  (d) => d.flags.henue_reward && d.flags.kevin_gave_letter && d.flags.cameron_told && d.clues.includes('C_LETTER'));

// Finale endings.
const good = ['Examine Jimbo and his seat.', 'Search the office and the back passage.', 'Question Cameron.', 'Question Nicole.', 'Question Liam.', 'Look at the revolver under the bar.', 'Question Kevin.'];
const pick = (extra) => Object.assign({ K_x_cameron: 0, K_x_nicole: 0, K_x_liam: 0, K_x_kevin: 0, K_x_bar: 0, K_storm2: 1, K_x_weston: 0 }, extra);
const endsAt = (id) => (d, t) => t[t.length - 1] === id;
play('strong case, Paiva stays: justice (Arthur lives if Weston told the truth)', pick({ K_run: 1, K_final_accuse: 0, K_weston_last: 0 }), good.slice(0, 4).concat(['Question Weston.', 'Look at the revolver under the bar.', 'Question Kevin.']), (d, t, h) => endsAt('END_justice')(d, t) && d.flags.weston_truth && h.paragraphs.some(p => /postcard/.test(p.t)));
play('Weston revenge: Arthur believed dead', pick({ K_run: 1, K_final_accuse: 0, K_x_weston: 1, K_weston_last: 0 }), good.slice(0, 4).concat(['Question Weston.', 'Look at the revolver under the bar.', 'Question Kevin.']), (d, t, h) => endsAt('END_justice')(d, t) && h.paragraphs.some(p => /believes his father was murdered/.test(p.t)) && !h.paragraphs.some(p => /postcard/.test(p.t)));
play('Weston hides: Arthur stays unresolved', pick({ K_run: 1, K_final_accuse: 0, K_x_weston: 2, K_weston_last: 2 }), good.slice(0, 4).concat(['Question Weston.', 'Look at the revolver under the bar.', 'Question Kevin.']), (d, t, h) => endsAt('END_justice')(d, t) && h.paragraphs.some(p => /open question/.test(p.t)));
play('strong case, Paiva runs and is caught: ledger found', pick({ K_run: 0, K_final_accuse: 0 }), good, (d, t) => endsAt('END_justice')(d, t) && d.flags.ledger_found);
play('no evidence, both named: unproven', { K_run: 1, K_final_accuse: 0, K_storm2: 1 }, ['Question Abaigh.', 'Question Henue.', 'Question Caitlin.'], endsAt('END_unproven'));
play('Paiva runs unseen and escapes', { K_run: 0, K_final_accuse: 0, K_storm2: 1 }, ['Question Abaigh.', 'Question Henue.', 'Question Caitlin.'], (d, t) => endsAt('END_paiva_gone')(d, t) && d.flags.paiva_escaped);
play('Simon alone: Paiva walks', pick({ K_run: 1, K_final_accuse: 1 }), good, endsAt('END_paiva_free'));
play('Paiva alone: Simon walks', pick({ K_run: 1, K_final_accuse: 2 }), good, endsAt('END_simon_free'));
play('Weston accused: wrong', pick({ K_run: 1, K_final_accuse: 3 }), good, endsAt('END_wrong'));
play('Abaigh and Henue accused: wrong', pick({ K_run: 1, K_final_accuse: 4 }), good, endsAt('END_wrong'));

// Drumm takes command after Dan dies.
const afterShot = ['Question Cameron.', 'Question Paiva.', 'Question Kevin.', 'Question Nicole.', 'Question Liam.', 'Question Weston.', 'Question Simon.'];
play('Drumm locks the room down: Paiva cannot slip out', { K_storm2: 0, K_drumm_command: 0, K_run: 0, K_final_accuse: 0, K_weston_last: 0 }, afterShot, (d) => d.flags.drumm_firm && d.flags.ledger_found && d.flags.paiva_caught);
play('Drumm admits he is out of his depth: silent witnesses talk', { K_storm2: 0, K_drumm_command: 2, K_x_cameron: 1, K_x_nicole: 2, K_run: 1, K_final_accuse: 0 }, ['Question Cameron.', 'Question Nicole.', 'Question Kevin.', 'Question Weston.', 'Question Simon.', 'Question Liam.', 'Question Abaigh.'], (d) => d.flags.paiva_shot && d.flags.drumm_asked_help && d.flags.cameron_told && d.flags.nicole_detailed);
play('Drumm sends Kevin for help: one more action', { K_storm2: 0, K_drumm_command: 1, K_run: 1, K_final_accuse: 0 }, afterShot, (d, t) => d.flags.drumm_sent_help && t.filter(x => x === 'K_hub').length >= 11);
play('Weston demands the truth: Arthur believed dead', pick({ K_run: 1, K_final_accuse: 0, K_weston_last: 1 }), good.slice(0, 4).concat(['Question Weston.', 'Look at the revolver under the bar.', 'Question Kevin.']), (d, t, h) => d.flags.weston_demanded && h.paragraphs.some(p => /believes his father was murdered/.test(p.t)));

// The score now rows on the story's own measures.
{
  const ctx = load(); const { Engine, State, Score } = ctx; let held;
  Engine.hook = { scene: p => { held = p; }, title() {} };
  State.reset(); State.data.clues = ['C_PAIVA_OUT', 'C_PHONE', 'C_PAPER']; State.data.flags = { ledger_found: true }; State.data.ending = 'END_justice'; State.data.suspicion = 9;
  const r = Score.compute(State.data);
  const labels = r.rows.map(x => x.label + '=' + x.value);
  const ok = !r.rows.some(x => /Suspicion/.test(x.label)) && r.rows.some(x => /passage/.test(x.label));
  console.log((ok ? 'PASS ' : 'FAIL ') + 'score rows ' + labels.join(' | ') + ' total=' + r.score);
  if (!ok) process.exitCode = 1;
}

// Simon tries to frame Liam; Henue is broke; Caitlin's slip about Henue.
const framed = ['Search the coats by the door.', 'Question Simon.', 'Question Caitlin.', 'Question Henue.', 'Question Liam.', 'Examine Jimbo and his seat.', 'Question Cameron.'];
play('Simon frames Liam: the rag turns up in his coat and he is accused', pick({ K_frame: 0, K_liam_rag: 0, K_run: 1, K_final_accuse: 5 }), framed,
  (d, t, h) => endsAt('END_wrong')(d, t) && d.flags.simon_framed_liam && d.flags.liam_said_planted && d.clues.includes('C_RAG') && d.clues.includes('C_FRAME') && h.paragraphs.some(p => /Liam is led away/.test(p.t)));
play('Simon holds back: no rag, but the coats still show Henue is broke', pick({ K_frame: 1, K_run: 1, K_final_accuse: 4 }), framed,
  (d, t) => d.flags.simon_no_frame && !t.includes('K_liam_rag') && d.clues.includes('C_BROKE') && !d.clues.includes('C_RAG'));
play('Simon points at Liam in questioning when nobody plays him', {}, ['Question Simon.', 'Question Cameron.', 'Question Kevin.'], (d) => d.flags.simon_blamed_liam);
play('Caitlin admits the affair and the loan', pick({ K_x_caitlin2: 1, K_run: 1, K_final_accuse: 4 }), ['Question Caitlin.', 'Question Henue.', 'Search the coats by the door.'],
  (d, t) => d.flags.caitlin_admitted && d.clues.includes('C_HENUE_LOAN') && d.clues.includes('C_BROKE') && t.includes('K_caitlin2_end'));
play('Henue shows the final demand: he owes Simon and Jimbo', pick({ K_x_henue: 0, K_run: 1, K_final_accuse: 4 }), ['Question Henue.', 'Examine Jimbo and his seat.'],
  (d, t, h) => d.flags.henue_showed && d.clues.includes('C_HENUE'));
