#!/usr/bin/env node
'use strict';

// Builds flowchart/index.html from the scene data: a macro map, one diagram per phase, and a card for every scene.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const sandbox = { window: { GAME: { scenes: {}, characters: {} } } };
sandbox.window.window = sandbox.window;
vm.createContext(sandbox);

['characters.js', 'clues.js', 'config.js', 'art.js'].forEach(f =>
  vm.runInContext(fs.readFileSync(path.join(root, 'data', f), 'utf8'), sandbox, { filename: f }));

const PHASES = [
  ['prologue', 'Phase 0: Prologue'],
  ['discovery', 'Phase 1: Discovery'],
  ['police', 'Phase 2: Police, questioning and custody'],
  ['trial', 'Phase 3: Charges, lockup (Sully) and trial'],
  ['hub', 'Phase 4: Home investigation hub'],
  ['days', 'Phase 4b: Nights, mornings, texts and the welfare check'],
  ['leads', 'Phase 5: Leads (Josh, Marcus, Richard, Janice, Plus 1, Mari)'],
  ['jimmy', 'Phase 6: Jimmy and the shelter'],
  ['amir', 'Phase 7: Amir (first visit)'],
  ['finale', 'Phase 8: Confrontation, accusations, funeral and endings']
];

const phaseOf = {};
const order = [];
PHASES.forEach(([file]) => {
  const before = new Set(Object.keys(sandbox.window.GAME.scenes));
  vm.runInContext(fs.readFileSync(path.join(root, 'data', 'scenes', file + '.js'), 'utf8'), sandbox, { filename: file });
  Object.keys(sandbox.window.GAME.scenes).forEach(id => {
    if (!before.has(id)) { phaseOf[id] = file; order.push(id); }
  });
});

const G = sandbox.window.GAME;
const scenes = G.scenes;
const clueReg = G.clues;

/* ---------- formatting helpers ---------- */

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function compactFn(fn) {
  return fn.toString()
    .replace(/^function\s*\w*\s*\(\w*\)\s*\{/, '')
    .replace(/\}\s*$/, '')
    .replace(/G\.config\./g, 'config.')
    .replace(/window\.GAME\.config\./g, 'config.')
    .replace(/d\.flags\./g, '')
    .replace(/d\.clues\.indexOf\('(\w+)'\)\s*!==\s*-1/g, 'clue $1')
    .replace(/Conditions\.countingClues\(d\)/g, 'counting clues')
    .replace(/\s+/g, ' ')
    .replace(/return /, '')
    .trim();
}

function fmtReq(r) {
  if (!r) return '';
  if (typeof r === 'function') return compactFn(r);
  const p = [];
  if (r.flags) p.push(r.flags.join(' AND '));
  if (r.notFlags) p.push(r.notFlags.map(f => 'NOT ' + f).join(' AND '));
  if (r.clues) p.push('clue ' + r.clues.join(' AND '));
  if (r.anyClues) p.push('any clue of ' + r.anyClues.join(', '));
  if (r.trust) p.push(Object.keys(r.trust).map(k => `${k} trust >= ${r.trust[k]}`).join(' AND '));
  if (r.countingMin != null) p.push(`counting clues >= ${r.countingMin}`);
  if (r.suspicionMin != null) p.push(`suspicion >= ${r.suspicionMin}`);
  if (r.suspicionMax != null) p.push(`suspicion <= ${r.suspicionMax}`);
  if (r.actionsMin != null) p.push(`actions left >= ${r.actionsMin}`);
  if (r.actionsMax != null) p.push(`actions left <= ${r.actionsMax}`);
  return p.join('; ');
}

function fmtFxOne(fx) {
  const p = [];
  if (fx.set) p.push('set ' + Object.keys(fx.set).join(', '));
  if (fx.clue) p.push('CLUE ' + fx.clue.join(', '));
  if (fx.trust) p.push(Object.keys(fx.trust).map(k => `${k} trust ${fx.trust[k] > 0 ? '+' : ''}${fx.trust[k]}`).join(', '));
  if (fx.suspicion) p.push(`suspicion ${fx.suspicion > 0 ? '+' : ''}${fx.suspicion}`);
  if (fx.spend) p.push(`spend ${fx.spend} action`);
  if (fx.advance) p.push(`clock +${fx.advance} min`);
  if (fx.setTime != null) p.push('clock jumps');
  if (fx.atHour != null) p.push(`clock to ${fx.atHour}:00`);
  if (fx.nextMorning) p.push('clock to next morning');
  if (fx.setActions != null) p.push(`actions set to ${fx.setActions}`);
  if (fx.stamp) p.push('stamp ' + fx.stamp.join(', '));
  if (fx.meet) p.push('meet ' + fx.meet.join(', '));
  if (fx.journal) p.push(`journal x${fx.journal.length}`);
  return p.join('; ');
}

function fmtFx(fx) {
  if (!fx) return [];
  if (Array.isArray(fx)) {
    return fx.map(item => {
      const body = fmtFxOne(item);
      if (!body) return null;
      return item.if ? `if (${fmtReq(item.if)}): ${body}` : body;
    }).filter(Boolean);
  }
  const s = fmtFxOne(fx);
  return s ? [s] : [];
}

function title(s) {
  const first = (s.text || []).map(t => typeof t === 'string' ? t : t.t)[0] || (s.route ? 'Router' : '');
  return first.length > 78 ? first.slice(0, 75) + '...' : first;
}

function kind(s) {
  if (s.route) return 'route';
  if (s.end) return 'end';
  if (s.choices && s.choices.length > 1) return 'choice';
  return 'story';
}

function outgoing(s) {
  const out = [];
  if (s.next) out.push({ label: s.continueLabel || 'Continue', next: s.next, req: '', fx: [] });
  (s.choices || []).forEach(c => out.push({ label: c.label, next: c.next, req: fmtReq(c.requires), fx: fmtFx(c.effects) }));
  (s.route || []).forEach((r, i, a) => out.push({
    label: r.if ? 'route if' : 'otherwise',
    next: r.next,
    req: r.if ? fmtReq(r.if) : '',
    fx: fmtFx(r.effects),
    route: true
  }));
  return out;
}


function speakerOf(id) {
  const rules = (G.art && G.art.speakers) || [];
  for (const [re, who] of rules) if (re.test(id)) return who;
  return null;
}

const inbound = {};
order.forEach(id => outgoing(scenes[id]).forEach(o => { (inbound[o.next] = inbound[o.next] || []).push(id); }));

/* ---------- mermaid ---------- */

const mm = (s, n) => {
  let t = String(s).replace(/"/g, "'").replace(/[<>|#\[\]{}]/g, ' ').replace(/\s+/g, ' ').trim();
  if (n && t.length > n) t = t.slice(0, n - 3) + '...';
  return t;
};

function phaseDiagram(file) {
  const ids = order.filter(id => phaseOf[id] === file);
  const idSet = new Set(ids);
  const lines = ['flowchart TD'];
  const ext = new Set();
  ids.forEach(id => {
    const s = scenes[id];
    const k = kind(s);
    const label = `<b>${mm(id)}</b><br/>${mm(s.place || '', 40)}<br/>${mm(title(s), 60)}`;
    if (k === 'route') lines.push(`  ${id}{{"${mm(id)}<br/>ROUTE"}}`);
    else if (k === 'end') lines.push(`  ${id}(["<b>${mm(id)}</b><br/>${mm(s.ending || title(s), 60)}"])`);
    else if (k === 'choice') lines.push(`  ${id}["${label}"]`);
    else lines.push(`  ${id}("${label}")`);
  });
  ids.forEach(id => {
    outgoing(scenes[id]).forEach(o => {
      let target = o.next;
      if (!idSet.has(target)) {
        target = 'x_' + o.next;
        if (!ext.has(target)) {
          ext.add(target);
          lines.push(`  ${target}[/"to ${mm(o.next)}<br/>${mm(PHASES.find(p => p[0] === phaseOf[o.next])[1].split(':')[0])}"/]`);
        }
      }
      let label = mm(o.label, 46);
      if (o.req) label += ' [if ' + mm(o.req, 38) + ']';
      lines.push(`  ${id} -->|"${label}"| ${target}`);
    });
  });
  lines.push('  classDef route fill:#2a2d31,stroke:#c0553b,color:#e6e1d6');
  lines.push('  classDef ending fill:#4a1d14,stroke:#c0553b,color:#fff');
  lines.push('  classDef ext fill:#1b1e22,stroke:#555,color:#999,stroke-dasharray: 4 3');
  const byKind = k => ids.filter(id => kind(scenes[id]) === k);
  if (byKind('route').length) lines.push('  class ' + byKind('route').join(',') + ' route');
  if (byKind('end').length) lines.push('  class ' + byKind('end').join(',') + ' ending');
  if (ext.size) lines.push('  class ' + [...ext].join(',') + ' ext');
  return lines.join('\n');
}

const macro = `flowchart TD
  P0["Prologue<br/>Stay for the party OR slip out<br/>(has_friend / left_quiet)"]
  D1["Discovery<br/>Hold her OR check pulse and step back<br/>(touched_scene / scene_preserved)"]
  D2{"Report to police<br/>OR investigate alone?"}
  Q["Police at the scene<br/>4 questions build suspicion"]
  QR{"Suspicion at scene"}
  CLR["Cleared"]
  C["Custody questioning<br/>3 questions"]
  CR{"Suspicion after custody"}
  REL["Released"]
  CHG["Charged, lockup<br/>Sully: calm / neutral / hostile"]
  TR["Trial"]
  TV{"Verdict"}
  FREE["Found not guilty"]
  PRISON(["ENDING: Life in prison"])
  START2["Police paths start Monday 8 AM<br/>with 8 actions"]
  ALONE["Cover Rebecca, investigate alone<br/>Sunday night, 10 actions"]
  N1["SUNDAY NIGHT (2 actions)<br/>free: BlackBerry, computer, case, shoes<br/>reachable: Josh, Richard, Amir at home, Plus 1<br/>Janice, Jimmy, Marcus, Mari: no answer"]
  SLEEP1["Night ends: Beth sleeps in her car"]
  MORN["MONDAY MORNING TEXTS<br/>Reply to Josh: lie / deflect / truth / ignore<br/>Marcus text if friend<br/>Call new job"]
  D1MON["MONDAY (4 actions)<br/>everyone reachable<br/>Amir is at the depot"]
  SLEEP2["Night ends again<br/>Jimmy has a bad night if not visited"]
  HEAT{"Heat 2 or more<br/>and not reported?"}
  WELF["WELFARE CHECK<br/>Doyle finds Rebecca<br/>truth +3 / lie +5 suspicion"]
  TUE["TUESDAY (4 actions)"]
  LATE["Late report<br/>suspicion +1 at night, +3 by day"]
  JM["Jimmy at the shelter<br/>calm / neutral / hostile / fight or flee"]
  FIGHT(["ENDING: Killed at the shelter"])
  CONF["Confront Amir (needs clues)<br/>calm / hostile / bluff<br/>evening at his apartment"]
  ACC{"Accuse a suspect"}
  AMIR{"Accuse Amir:<br/>4+ counting clues incl. syringe?"}
  JUST(["ENDING: Justice served<br/>+ clinic epilogue"])
  WALK(["ENDING: The killer walks"])
  WRONG(["ENDINGS: Wrong man / easy answer /<br/>grief makes fools"])
  CONFESS(["ENDING: The confession<br/>+ clinic epilogue"])
  FUN["Funeral Wednesday<br/>invite Amir, he never comes"]
  FLED(["ENDING: Gone<br/>(clinic check at Amir's apartment)"])

  P0 --> D1 --> D2
  D2 -->|"report"| Q --> QR
  D2 -->|"alone"| ALONE --> N1
  QR -->|"below threshold"| CLR --> START2
  QR -->|"suspect"| C --> CR
  CR -->|"below threshold"| REL --> START2
  CR -->|"charged"| CHG --> TR --> TV
  TV -->|"guilty"| PRISON
  TV -->|"not guilty"| FREE --> START2
  START2 --> D1MON
  N1 -->|"after 2 actions"| SLEEP1 --> MORN --> D1MON
  MORN -->|"call Doyle now"| LATE
  N1 -->|"call Doyle any time"| LATE
  D1MON -->|"after 4 actions"| SLEEP2 --> HEAT
  HEAT -->|"yes"| WELF
  HEAT -->|"no"| TUE
  WELF -->|"custody, charges possible"| C
  LATE --> Q
  D1MON --> JM
  TUE --> JM
  JM -->|"lose the fight"| FIGHT
  D1MON -->|"enough clues"| CONF
  TUE -->|"enough clues"| CONF
  CONF -->|"strong evidence, or successful bluff"| CONFESS
  CONF -->|"fails: locked out"| TUE
  D1MON --> ACC
  TUE --> ACC
  N1 --> ACC
  ACC -->|"Amir"| AMIR
  AMIR -->|"yes"| JUST
  AMIR -->|"no"| WALK
  ACC -->|"Richard / Jimmy / Josh / Janice"| WRONG
  TUE -->|"actions run out, or plan the funeral"| FUN --> FLED
  D1MON -->|"plan the funeral"| FUN
  classDef ending fill:#4a1d14,stroke:#c0553b,color:#fff
  class PRISON,FIGHT,JUST,WALK,WRONG,CONFESS,FLED ending`;

/* ---------- HTML ---------- */

function cardHtml(id) {
  const s = scenes[id];
  const k = kind(s);
  const outs = outgoing(s);
  const paras = (s.text || []).map(t => {
    const txt = typeof t === 'string' ? t : t.t;
    const cond = typeof t === 'string' ? '' : fmtReq(t.if);
    return `<p>${cond ? `<span class="cond">only if ${esc(cond)}</span> ` : ''}${esc(txt)}</p>`;
  }).join('');
  const enter = fmtFx(s.onEnter);
  const incoming = (inbound[id] || []).filter((v, i, a) => a.indexOf(v) === i);

  const outHtml = outs.map(o => `
      <li>
        <span class="label">${o.route ? `<em>${esc(o.label)}</em>` : esc(o.label)}</span>
        ${o.req ? `<span class="cond">requires: ${esc(o.req)}</span>` : ''}
        ${o.fx.map(f => `<span class="fx">${esc(f)}</span>`).join('')}
        <a class="to" href="#s-${o.next}">&rarr; ${o.next}</a>
      </li>`).join('');

  return `
  <article class="card ${k}" id="s-${id}" data-search="${esc((id + ' ' + (s.place || '') + ' ' + title(s)).toLowerCase())}">
    <header>
      <h4>${id}</h4>
      <span class="tag">${k === 'route' ? 'router' : k === 'end' ? 'ending' : k === 'choice' ? 'decision' : 'story'}</span>
      <span class="place">${esc(s.place || '')}</span>
    </header>
    ${incoming.length ? `<p class="meta">reached from: ${incoming.map(i => `<a href="#s-${i}">${i}</a>`).join(', ')}</p>` : '<p class="meta">start of game</p>'}
    ${s.prop ? `<p class="meta">interactive: ${esc(s.prop.type)}${(s.prop.messages || []).length ? ' (' + s.prop.messages.map(m => esc(m.id)).join(', ') + ')' : ''}</p>` : ''}
    ${speakerOf(id) ? `<p class="meta">on stage: ${esc(speakerOf(id))}</p>` : ''}
    ${enter.length ? `<p class="meta">on entering: ${enter.map(f => `<span class="fx">${esc(f)}</span>`).join('')}</p>` : ''}
    ${paras ? `<details><summary>scene text</summary>${paras}</details>` : ''}
    ${s.recap ? '<p class="meta">shows the recap screen</p>' : ''}
    ${outs.length ? `<ol class="outs">${outHtml}</ol>` : (s.end ? '<p class="meta">end of game (returns to title)</p>' : '')}
  </article>`;
}

const allOuts = order.reduce((n, id) => n + (scenes[id].choices || []).length, 0);
const endCount = order.filter(id => scenes[id].end).length;
const routeCount = order.filter(id => scenes[id].route).length;

const flagSet = new Set();
(function scan(n) {
  if (Array.isArray(n)) return n.forEach(scan);
  if (!n || typeof n !== 'object') return;
  if (n.set && typeof n.set === 'object') Object.keys(n.set).forEach(k => flagSet.add(k));
  Object.keys(n).forEach(k => typeof n[k] === 'object' && scan(n[k]));
})(order.map(id => scenes[id]));

const clueRows = Object.keys(clueReg).map(k =>
  `<tr><td>${k}</td><td>${clueReg[k].counts ? 'counts toward conviction' : 'context / red herring'}</td><td>${clueReg[k].points}</td></tr>`).join('');

const cfg = G.config;

const phaseSections = PHASES.map(([file, name], idx) => {
  const ids = order.filter(id => phaseOf[id] === file);
  return `
  <section class="phase" id="phase-${file}">
    <h2>${esc(name)}</h2>
    <p class="meta">${ids.length} scenes</p>
    <h3>Diagram</h3>
    <div class="diagram-wrap">
      <div class="zoom"><button data-z="-">-</button><button data-z="fit">Fit</button><button data-z="1">100%</button><button data-z="+">+</button></div>
      <div class="diagram"><pre class="mermaid">${phaseDiagram(file)}</pre></div>
    </div>
    <h3>Every scene, choice, condition and effect</h3>
    ${ids.map(cardHtml).join('')}
  </section>`;
}).join('');

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Last Shift: decision tree</title>
<style>
  :root { --bg:#0e0f11; --panel:#16181b; --ink:#e6e1d6; --dim:#8d8a82; --accent:#c0553b; --line:#2a2d31; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:15px/1.55 Georgia, serif; display:flex; }
  nav { position:sticky; top:0; align-self:flex-start; width:270px; height:100vh; overflow:auto; padding:1rem; border-right:1px solid var(--line); flex:none; }
  nav h1 { font:400 1rem 'Courier New', monospace; letter-spacing:.15em; text-transform:uppercase; margin:0 0 1rem; }
  nav a { display:block; color:var(--dim); text-decoration:none; padding:.2rem 0; font-size:.9rem; }
  nav a:hover { color:var(--ink); }
  nav input { width:100%; padding:.4rem; background:var(--panel); border:1px solid var(--line); color:var(--ink); margin-bottom:1rem; font:inherit; }
  main { flex:1; min-width:0; padding:1.5rem 2rem 4rem; }
  h2 { font:400 1.4rem 'Courier New', monospace; border-top:1px solid var(--line); padding-top:1.5rem; margin-top:3rem; }
  h3 { font:400 1rem 'Courier New', monospace; letter-spacing:.08em; text-transform:uppercase; color:var(--dim); }
  .meta { color:var(--dim); margin:.2rem 0; font-size:.9rem; }
  .stats { display:flex; gap:1.5rem; flex-wrap:wrap; margin:1rem 0; }
  .stats div { border:1px solid var(--line); padding:.6rem 1rem; }
  .stats b { display:block; font:400 1.5rem 'Courier New', monospace; color:var(--accent); }
  table { border-collapse:collapse; margin:.5rem 0; }
  td, th { border:1px solid var(--line); padding:.3rem .7rem; text-align:left; font-size:.9rem; }
  .diagram-wrap { position:relative; border:1px solid var(--line); background:var(--panel); }
  .diagram { overflow:auto; max-height:80vh; padding:1rem; }
  .diagram > pre { margin:0; }
  .zoom { position:absolute; right:.5rem; top:.5rem; z-index:2; display:flex; gap:.25rem; }
  .zoom button { background:var(--bg); color:var(--ink); border:1px solid var(--line); padding:.2rem .6rem; cursor:pointer; }
  .card { border:1px solid var(--line); background:var(--panel); padding:.8rem 1rem; margin:.8rem 0; }
  .card.end { border-color:var(--accent); }
  .card.route { border-style:dashed; }
  .card header { display:flex; gap:.8rem; align-items:baseline; flex-wrap:wrap; }
  .card h4 { margin:0; font:400 1rem 'Courier New', monospace; }
  .tag { font:.7rem 'Courier New', monospace; text-transform:uppercase; letter-spacing:.1em; color:var(--accent); }
  .place { color:var(--dim); font-size:.85rem; }
  details summary { cursor:pointer; color:var(--dim); font-size:.9rem; }
  details p { margin:.4rem 0; }
  .outs { margin:.6rem 0 0; padding-left:1.4rem; }
  .outs li { margin:.4rem 0; }
  .label { font-weight:bold; }
  .cond { display:inline-block; margin-left:.4rem; padding:0 .4rem; border:1px solid #6b5a2a; color:#d9b866; font-size:.8rem; }
  .fx { display:inline-block; margin:.1rem .3rem 0 .4rem; padding:0 .4rem; border:1px solid #2a5a4a; color:#7fcfb0; font-size:.8rem; }
  a.to { display:inline-block; margin-left:.6rem; color:var(--accent); text-decoration:none; font-family:'Courier New', monospace; }
  a.to:hover { text-decoration:underline; }
  a { color:var(--accent); }
  .hidden { display:none; }
  .legend span { margin-right:1rem; }
</style>
</head>
<body>
<nav>
  <h1>Last Shift</h1>
  <input id="q" type="search" placeholder="Search scenes (id, place, text)">
  <a href="#overview">Big picture</a>
  <a href="#state">State, clues and tuning</a>
  ${PHASES.map(([f, n]) => `<a href="#phase-${f}">${esc(n)}</a>`).join('\n  ')}
</nav>
<main>
  <h1>Last Shift: full decision tree</h1>
  <p class="meta">Generated from the game data. Three levels: the big picture, one diagram per phase, then a card for every scene with each choice, its requirements, its effects and where it leads.</p>
  <div class="stats">
    <div><b>${order.length}</b>scenes</div>
    <div><b>${allOuts}</b>player choices</div>
    <div><b>${routeCount}</b>hidden routers</div>
    <div><b>${endCount}</b>end scenes</div>
    <div><b>${flagSet.size}</b>flags</div>
    <div><b>${Object.keys(clueReg).length}</b>clues</div>
  </div>
  <p class="legend meta"><span class="cond">requires: ...</span> a condition for the choice to appear <span class="fx">effect</span> what the choice changes <span class="tag">router</span> a hidden scene that picks the next scene from the hidden state</p>

  <section id="overview">
    <h2>Big picture</h2>
    <div class="diagram-wrap">
      <div class="zoom"><button data-z="-">-</button><button data-z="fit">Fit</button><button data-z="1">100%</button><button data-z="+">+</button></div>
      <div class="diagram"><pre class="mermaid">${macro}</pre></div>
    </div>
  </section>

  <section id="state">
    <h2>State, clues and tuning</h2>
    <h3>Tuning values (data/config.js)</h3>
    <table>
      <tr><td>Starting actions</td><td>${cfg.startActions}</td></tr>
      <tr><td>Counting clues (plus the syringe) to convict Amir</td><td>${cfg.clueThreshold}</td></tr>
      <tr><td>Counting clues before "Confront Amir" appears</td><td>${cfg.confrontClues}</td></tr>
      <tr><td>Suspicion that makes Beth a suspect at the scene</td><td>${cfg.suspectAt}</td></tr>
      <tr><td>Suspicion after custody that leads to charges</td><td>${cfg.chargeAt}</td></tr>
      <tr><td>Suspicion at trial that leads to a conviction</td><td>${cfg.guiltyAt}</td></tr>
    </table>
    <h3>Clues</h3>
    <table><tr><th>Clue</th><th>Role</th><th>Points to</th></tr>${clueRows}</table>
    <h3>Flags set anywhere in the game</h3>
    <p class="meta">${[...flagSet].sort().join(', ')}</p>
  </section>

  ${phaseSections}
</main>
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';
  mermaid.initialize({ startOnLoad: false, theme: 'dark', maxTextSize: 5000000, maxEdges: 10000, flowchart: { htmlLabels: true, useMaxWidth: false } });
  await mermaid.run({ querySelector: '.mermaid' });
  document.querySelectorAll('.diagram-wrap').forEach(w => {
    const pre = w.querySelector('.diagram > pre');
    const svg = pre.querySelector('svg');
    const fit = () => Math.min(1, (w.clientWidth - 40) / svg.getBoundingClientRect().width);
    let z = fit();
    pre.style.zoom = z;
    w.querySelectorAll('.zoom button').forEach(b => b.addEventListener('click', () => {
      const d = b.dataset.z;
      z = d === 'fit' ? fit() : d === '1' ? 1 : Math.min(3, Math.max(0.1, z + (d === '+' ? 0.25 : -0.25)));
      pre.style.zoom = z;
    }));
  });
</script>
<script>
  document.getElementById('q').addEventListener('input', e => {
    const v = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.card').forEach(c => c.classList.toggle('hidden', v && !c.dataset.search.includes(v)));
  });
</script>
</body>
</html>`;

const outDir = path.join(root, 'flowchart');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), html);
fs.writeFileSync(path.join(outDir, 'macro.mmd'), macro + '\n');
PHASES.forEach(([file]) => fs.writeFileSync(path.join(outDir, `phase-${file}.mmd`), phaseDiagram(file) + '\n'));
console.log(`Wrote flowchart/index.html (${order.length} scenes, ${allOuts} choices, ${routeCount} routers, ${endCount} endings).`);
