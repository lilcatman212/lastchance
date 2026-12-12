#!/usr/bin/env node
'use strict';

// Writes the King's Head as a readable script: every line in the order a table would meet it, every decision with the words the player says aloud, and the cast notes.
// Usage: node tools/export-script.js [outfile]   (default KINGS_HEAD_SCRIPT.md)
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'stories', 'kings-head');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'stories', 'manifest.json'), 'utf8'));
const entry = manifest.stories.find(s => s.id === 'kings-head');

const ctx = {};
ctx.window = ctx;
vm.createContext(ctx);
['js/state.js', 'js/conditions.js', 'js/stage.js'].map(f => path.join(root, f))
  .concat(entry.files.map(f => path.join(dir, f + '.js')), entry.scenes.map(s => path.join(dir, 'scenes', s + '.js')))
  .forEach(f => vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }));

const G = ctx.GAME;
const names = G.art.names;
const who = id => (id ? names[id] || id : 'Narrator');

const PARTS = [
  ['Part 1: The evening before the blackout', ['K_prologue', 'K_corner', 'K_arrive', 'K_travel', 'K_voices', 'K_hush', 'K_rain', 'K_paper', 'K_storm', 'K_fuse', 'K_dark', 'K_lights', 'K_found']],
  ['Part 2: The first accusation round (before the police are called)', ['ACC_choice', 'ACC_pick', 'ACC_pitch', 'ACC_vote', 'ACC_end_right', 'ACC_end_partial', 'ACC_end_wrong']],
  ['Part 3: The Guards arrive and the investigation', ['K_police', 'K_frame', 'K_hub', 'K_x_body', 'K_envelope', 'K_envelope_end', 'K_x_bar', 'K_bar_end', 'K_x_office', 'K_x_coats', 'K_liam_rag', 'K_rag_end',
    'K_x_cameron', 'K_cameron_end', 'K_x_kevin', 'K_kevin_end', 'K_x_weston', 'K_weston_end', 'K_x_simon', 'K_simon_end', 'K_x_money', 'K_money_end', 'K_x_henue', 'K_henue_end',
    'K_x_liam', 'K_liam_end', 'K_x_nicole', 'K_nicole_end', 'K_x_caitlin', 'K_caitlin_end', 'K_x_caitlin2', 'K_caitlin2_end', 'K_x_wife', 'K_wife_end', 'K_x_paiva', 'K_paiva_end',
    'K_henue_stand', 'K_henue_stand_end']],
  ['Part 4: The second blackout, Dan, and Drumm', ['K_storm2', 'K_calm', 'K_drumm_notice', 'K_dan_down', 'K_drumm_lead', 'K_drumm_command', 'K_command_end', 'K_x_gun2', 'K_gun2_end', 'K_x_notebook', 'K_x_drummq', 'K_drummq_end']],
  ['Part 5: Dawn, the accusation and the endings', ['K_finale', 'K_run', 'K_run_caught', 'K_run_escape', 'K_final_accuse', 'K_weston_last', 'K_weston_last_end', 'END_justice', 'END_unproven', 'END_paiva_gone', 'END_paiva_free', 'END_simon_free', 'END_wrong']]
];

// ---- conditions in plain words ----
function fnWords(fn) {
  let src = fn.toString().replace(/\s+/g, ' ');
  const m = src.match(/return (.*?);? ?\}\s*$/);
  src = m ? m[1] : src;
  src = src.replace(/!!\(/g, '(').replace(/!!/g, '')
    .replace(/d\.clues\.indexOf\('(\w+)'\) !== -1/g, 'clue $1 found')
    .replace(/has\(d, '(\w+)'\)/g, 'clue $1 found')
    .replace(/anyOf\(d, \[([^\]]*)\]\)/g, (a, list) => 'any of ' + list.replace(/'/g, ''))
    .replace(/(?:pressure|stress)\(d\) >= (\d+)/g, 'Paiva\'s stress is at least $1').replace(/(?:pressure|stress)\(d\) < (\d+)/g, 'below $1')
    .replace(/d\.flags\.(\w+)/g, '$1').replace(/d\.actions/g, 'actions left').replace(/&&/g, ' and ').replace(/\|\|/g, ' or ');
  return src.replace(/\s+/g, ' ').trim();
}

function condWords(c) {
  if (!c) return '';
  if (typeof c === 'function') return fnWords(c);
  const out = [];
  // Housekeeping flags that only mark an action as used are left out.
  const flags = (c.flags || []).filter(f => !/^x_/.test(f));
  const notFlags = (c.notFlags || []).filter(f => !/^x_/.test(f));
  if (flags.length) out.push(flags.join(' and '));
  if (notFlags.length) out.push(notFlags.map(f => 'not ' + f).join(' and '));
  if (c.clues) out.push(c.clues.map(x => 'clue ' + x + ' found').join(' and '));
  if (c.actionsMax != null) out.push('actions left at most ' + c.actionsMax);
  if (c.actionsMin != null) out.push('actions left at least ' + c.actionsMin);
  return out.join(' and ');
}

const q = t => String(t);
const spoken = t => /^"[\s\S]*"$/.test(t.trim());
const strip = t => t.trim().replace(/^"|"$/g, '');

function lineFor(p) {
  const para = typeof p === 'string' ? { t: p } : p;
  const text = q(para.t);
  const isSpoken = spoken(text);
  const priv = para.only && para.only.length ? para.only : null;
  let label;
  if (isSpoken) label = who(para.who).toUpperCase();
  else if (priv) label = who(priv[0]).toUpperCase();
  else label = 'NARRATOR';
  const body = isSpoken ? strip(text) : text;
  const tag = priv ? ' (private: only ' + priv.map(who).join(' and ') + ' sees this)' : '';
  const cond = condWords(para.if);
  return { label, tag, body, cond };
}

function effectsWords(fx) {
  if (!fx) return '';
  const list = Array.isArray(fx) ? fx : [fx];
  const out = [];
  list.forEach(e => {
    const bits = [];
    if (e.if) bits.push('if ' + condWords(e.if) + ':');
    const set = e.set ? Object.keys(e.set).filter(k => !/^x_/.test(k)) : [];
    if (set.length) bits.push('sets ' + set.join(', '));
    if (e.clue) bits.push('finds ' + e.clue.join(', '));
    if (e.lead) bits.push('lead becomes ' + who(e.lead));
    if (e.spend && !e.set) bits.push('uses an action');
    if (e.setActions != null) bits.push('actions become ' + e.setActions);
    if (e.journal) bits.push('journal: ' + e.journal.join(' / '));
    if (bits.length) out.push(bits.join(', '));
  });
  return out.join('; ');
}

function placeWords(p) {
  if (typeof p === 'function') return '(names the accuser and the accused)';
  return p || '';
}

function nextWords(id) {
  const s = G.scenes[id];
  if (!s) return id;
  return id;
}

function routeDesc(s) {
  return s.route.map(r => (r.if ? 'if ' + condWords(r.if) : 'otherwise') + ' go to ' + r.next).join('; ');
}

const lines = [];
const out = t => lines.push(t === undefined ? '' : t);

out('# The King\'s Head: the full script');
out();
out('This is the whole story as the table meets it: the narrator\'s lines, every character\'s lines, the private lines only one player sees, and every decision with the words the player says aloud.');
out();
out('## How to send your revisions back');
out();
out('- Edit any text in place. Every line has an ID like `K_arrive.07`. Keep the ID with the line so I can find it.');
out('- To add a line, write `[NEW after K_arrive.07] NAME: the line`. To remove one, write `[CUT]` before it.');
out('- `[only if ...]` shows when a line appears. Lines without it always show.');
out('- `(private: only X sees this)` means only the player of that character sees the line. The other players see only a neutral "a private note was delivered" line, and the story does not wait for it.');
out('- `{cop}` is replaced in the game by Dan, or by Drumm once Dan has been shot.');
out('- Under each decision, "Says aloud" is what the player speaks after choosing. These are separate lines you can rewrite too.');
out('- Inside `sets`/`finds` notes, ignore the technical names unless you want to change what a choice does.');
out();

let total = 0;
PARTS.forEach(([title, ids]) => {
  out('---');
  out();
  out('# ' + title);
  out();
  ids.forEach(id => {
    const s = G.scenes[id];
    if (!s) { out('> Missing scene ' + id); return; }
    out('## `' + id + '`' + (placeWords(s.place) ? ' - ' + placeWords(s.place) : ''));
    out();
    if (s.owner) out('_Decision belongs to ' + (s.owner === 'lead' ? 'whoever leads' : who(s.owner)) + (s.ownerVisible ? ' (everyone can see the options)' : ' (only they see the options)') + '._');
    if (s.collect) out('_Every player answers privately: "' + (typeof s.collect.prompt === 'function' ? '(varies)' : s.collect.prompt) + '"_');
    if (s.forceVote) out('_The whole room votes, and everyone must agree._');
    if (s.onEnter) { const w = effectsWords(s.onEnter); if (w) out('_On entering: ' + w + '._'); }
    if (s.owner || s.collect || s.forceVote || s.onEnter) out();
    (s.text || []).forEach((p, i) => {
      const l = lineFor(p);
      total += 1;
      const n = String(i + 1).padStart(2, '0');
      out('- `' + id + '.' + n + '` **' + l.label + '**' + l.tag + (l.cond ? ' _[only if ' + l.cond + ']_' : '') + ': ' + l.body);
    });
    if (s.collect) {
      const opts = typeof s.collect.options === 'function' ? s.collect.options() : s.collect.options;
      out();
      out('**Options:** ' + opts.map(o => o.label).join(' / '));
    }
    if (s.choices && s.choices.length) {
      out();
      out('**Decision**');
      s.choices.forEach((c, i) => {
        const key = id + '|' + c.label;
        const said = (G.choiceLines || {})[key];
        const note = [];
        const need = c.requires ? condWords(c.requires) : '';
        if (need) note.push('only if ' + need);
        const eff = effectsWords(c.effects);
        if (eff) note.push(eff);
        if (c.next) note.push('goes to ' + c.next);
        out((i + 1) + '. ' + c.label + (note.length ? ' _(' + note.join('; ') + ')_' : ''));
        if (said) said.forEach(t => out('   - Says aloud: "' + t + '"'));
      });
      if (typeof s.autoPick === 'function') out('\n_If nobody plays this character, the game picks for them automatically._');
    }
    if (s.next && !(s.choices && s.choices.length)) out('\n_Next: ' + s.next + '_');
    if (s.route) out('\n_Routing: ' + routeDesc(s) + '_');
    if (s.end) out('\n_THE END: ' + (s.ending || '') + (s.retry ? ' (offers Try again)' : '') + '_');
    out();
  });
});

// Scenes that only route the story.
out('---');
out();
out('# Appendix A: how the story is routed');
out();
Object.keys(G.scenes).filter(id => G.scenes[id].route && !(G.scenes[id].text && G.scenes[id].text.length)).forEach(id => {
  out('- `' + id + '`: ' + routeDesc(G.scenes[id]));
});
out();

out('---');
out();
out('# Appendix B: the cast and their role cards');
out();
out('Each card is shown to the player who holds the character. The secret is only for that player.');
out();
Object.keys(G.characters).forEach(id => {
  const c = G.characters[id];
  const k = G.cards[id] || {};
  out('## ' + c.name + ' (`' + id + '`, ' + c.age + ')');
  out();
  out('- **Role:** ' + c.role);
  out('- **Summary:** ' + c.summary);
  if (k.title) out('- **Card title:** ' + k.title);
  if (k.personality) out('- **Personality:** ' + k.personality.join(' '));
  if (k.voice) out('- **Voice:** ' + k.voice);
  if (k.wants) out('- **Wants:** ' + k.wants);
  if (k.fears) out('- **Fears:** ' + k.fears);
  if (k.ties) out('- **Ties:** ' + k.ties.join('; '));
  if (k.tips) out('- **Acting tips:** ' + k.tips.join(' '));
  if (k.secret) out('- **Secret (only this player sees it):** ' + k.secret);
  out();
});

out('---');
out();
out('# Appendix C: the endings and what they score');
out();
Object.keys(G.meta.endings).forEach(id => {
  const e = G.meta.endings[id];
  out('- `' + id + '`: ' + e.text + ' (outcome score ' + Math.round(e.score * 100) + '%)');
});
out();
out('_' + total + ' script lines in all._');

const dest = path.resolve(process.argv[2] || path.join(root, 'KINGS_HEAD_SCRIPT.md'));
fs.writeFileSync(dest, lines.join('\n') + '\n');
console.log('Wrote ' + dest + ' (' + lines.length + ' lines, ' + total + ' script lines).');
