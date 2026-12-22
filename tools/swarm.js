// Local-only stress test: many rooms and players, random drops, duplicate and stale messages. Usage: node tools/swarm.js [rooms] [players] [rounds]
const WebSocket = require('ws');
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const ROOMS = Number(process.argv[2]) || 40;
const PLAYERS = Number(process.argv[3]) || 5;
const ROUNDS = Number(process.argv[4]) || 6;
const PORT = 3200 + Math.floor(Math.random() * 300);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'swarm-'));
const wait = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const stats = { rooms: 0, sockets: 0, msgs: 0, violations: [], rounds: 0, drops: 0, rejoins: 0, garbage: 0, errors: 0, lat: [] };
const bad = (room, what) => { stats.violations.push(room + ': ' + what); };

function client(ip) {
  const ws = new WebSocket('ws://127.0.0.1:' + PORT + '/ws', { headers: { 'x-forwarded-for': ip } });
  const c = { ws, room: null, you: null, token: null, chosen: [], collected: [], dead: false };
  stats.sockets += 1;
  ws.on('message', d => {
    stats.msgs += 1;
    const m = JSON.parse(d.toString());
    if (m.type === 'room') { c.room = m.room; c.you = m.you; }
    if (m.type === 'joined') c.token = m.token;
    if (m.type === 'chosen') c.chosen.push(m);
    if (m.type === 'collected') c.collected.push(m);
    if (m.type === 'error') stats.errors += 1;
  });
  ws.on('close', () => { c.dead = true; });
  ws.on('error', () => { stats.sockErrors = (stats.sockErrors || 0) + 1; });
  c.send = m => { if (ws.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
  c.open = new Promise(r => ws.on('open', r));
  return c;
}

async function until(fn, what, ms = 45000) {
  const t = Date.now();
  while (Date.now() - t < ms) { if (fn()) return true; await wait(15); }
  throw new Error('timeout: ' + what);
}

async function runRoom(i) {
  const ip = '10.' + (i >> 8) + '.' + (i & 255) + '.1';
  const tag = 'room' + i;
  const host = client(ip);
  await host.open;
  host.send({ type: 'create', name: 'GM' + i, storyId: 'kings-head' });
  await until(() => host.room, 'room');
  const code = host.room.code;
  const players = [];
  for (let p = 0; p < PLAYERS; p++) {
    const c = client(ip);
    await c.open;
    c.send({ type: 'join', code, name: 'P' + p });
    players.push(c);
  }
  await until(() => host.room.players.length === PLAYERS + 1, 'joined');
  host.send({ type: 'setup', setup: { assignMode: 'pick', chooser: 'narrator' } });
  // Changing setup un-readies everyone by design, so players must ready only after it lands.
  await wait(200);
  players.forEach(c => c.send({ type: 'ready', ready: true }));
  try {
    await until(() => players.every(c => c.room && c.room.players.find(p => p.id === c.you).ready), 'ready', 20000);
  } catch (e) {
    const snap = players.map(c => (c.room ? (c.room.phase + ':' + c.room.players.filter(p => p.ready).length + '/' + c.room.players.length) : 'noroom') + (c.dead ? 'D' : '')).join(' ');
    throw new Error('ready stuck host=' + host.room.phase + ' code=' + code + ' ' + snap);
  }
  host.send({ type: 'ready', ready: true });
  await until(() => host.room.phase === 'play', 'play');

  let seqNo = 0;
  const scene = (id, extra) => ({ type: 'scene', state: { scene: id }, scene: Object.assign({ id, place: 'Swarm', clock: '', bg: null, prop: null }, extra) });
  const live = () => players.filter(c => !c.dead);
  const everyoneSees = id => until(() => live().every(c => c.room && c.room.scene && c.room.scene.id === id), id);
  const read = async () => {
    const s = host.room.scene;
    host.send({ type: 'advance', seq: s.seq, cursor: 0 });
    await until(() => host.room.scene.cursor >= host.room.scene.beats.length, 'read');
  };
  async function dropAndRejoin(c) {
    stats.drops += 1;
    const token = c.token;
    c.ws.close();
    await until(() => c.dead, 'closed');
    await wait(20 + rnd(60));
    const n = client(ip);
    await n.open;
    n.send({ type: 'rejoin', code, token });
    await until(() => n.room && n.you === c.you, 'rejoined');
    stats.rejoins += 1;
    n.token = token;
    players[players.indexOf(c)] = n;
    return n;
  }

  for (let r = 0; r < ROUNDS; r++) {
    seqNo += 1;
    // Collect round: up to two picks, with drafting noise, duplicates, a stale seq and a dropped player.
    const opts = ['a', 'b', 'c', 'd', 'e'].map(x => ({ id: x, label: x.toUpperCase() }));
    const cid = 'C' + r;
    host.send(scene(cid, { beats: [{ type: 'narr', text: 'Pick.' }], choices: [{ label: 'Go' }], collect: { prompt: 'Who?', submit: 'Submit', max: 2, options: opts } }));
    await everyoneSees(cid);
    await read();
    const seq = host.room.scene.seq;
    const before = host.collected.length;
    const dropper = players[rnd(players.length)];
    const picks = {};
    for (const c of live()) {
      const mine = [opts[rnd(5)].id, opts[rnd(5)].id].filter((x, k, a) => a.indexOf(x) === k);
      c.send({ type: 'pick', seq, ids: ['a', 'b', 'c'] });
      c.send({ type: 'pick', seq, ids: mine });
      c.send({ type: 'pick', seq: seq - 1, ids: ['e'] });
      c.send({ type: 'submit', seq: seq + 7 });
      picks[c.you] = mine;
    }
    await wait(30);
    if (host.collected.length !== before) bad(tag, 'round resolved before anyone submitted');
    let victim = null;
    if (Math.random() < 0.5) {
      victim = dropper;
      delete picks[victim.you];
      await dropAndRejoin(victim).then(n => { n.send({ type: 'pick', seq, ids: ['a'] }); });
    }
    for (const c of live()) { if (c === victim) continue; c.send({ type: 'submit', seq }); c.send({ type: 'submit', seq }); }
    const rejoined = players.find(c => c.you === (victim && victim.you));
    if (rejoined) rejoined.send({ type: 'submit', seq });
    try { await until(() => host.collected.length === before + 1, 'collected'); } catch (e) { bad(tag, 'collect round never resolved'); continue; }
    await wait(60);
    if (host.collected.length !== before + 1) bad(tag, 'collect round resolved twice');
    const res = host.collected[before].result;
    if (res.some(x => x.ids.length > 2 || x.ids.length < 1)) bad(tag, 'invalid ids in collect result');
    stats.rounds += 1;

    // Private ballot: split, then converge; nobody may see another player's vote.
    const vid = 'V' + r;
    host.send(scene(vid, { beats: [{ type: 'narr', text: 'Vote.' }], choices: [{ label: 'One' }, { label: 'Two' }, { label: 'Three' }], forceVote: true, privateVote: true }));
    await everyoneSees(vid);
    await read();
    const vseq = host.room.scene.seq;
    const vb = host.chosen.length;
    const voters = live().concat([host]);
    const cur = new Map();
    voters.forEach(c => { const ix = rnd(3); cur.set(c, ix); c.send({ type: 'vote', seq: vseq, index: ix }); });
    await wait(60);
    for (const c of live()) {
      const v = c.room.scene.votes || {};
      if (Object.keys(v).some(k => k !== c.you)) bad(tag, 'private ballot leaked another vote');
    }
    if (host.chosen.length > vb + 1) bad(tag, 'ballot chose twice');
    const split = host.chosen.length === vb;
    if (split) {
      // A repeat tap on the same option removes it, so only those not already on option 1 tap.
      voters.forEach(c => { if (cur.get(c) !== 1) { cur.set(c, 1); c.send({ type: 'vote', seq: vseq, index: 1 }); } });
      try { await until(() => host.chosen.length === vb + 1, 'ballot', 15000); } catch (e) { /* reported below */ }
    }
    await wait(60);
    if (host.chosen.length !== vb + 1) bad(tag, 'ballot did not resolve once (' + (host.chosen.length - vb) + ')');
    if (split && host.chosen[vb] && host.chosen[vb].index !== 1) bad(tag, 'ballot chose the wrong option');

    // Hub-style choice by the narrator.
    const hid = 'H' + r;
    host.send(scene(hid, { beats: [{ type: 'narr', text: 'Hub.' }], choices: [{ label: 'x', group: 'Search', title: 'X', sub: 's' }, { label: 'y', group: 'Question', title: 'Y' }], hub: { title: 'Choose', actions: 7 - r, groups: ['Search', 'Question'], used: [] } }));
    await everyoneSees(hid);
    await read();
    const hb = host.chosen.length;
    host.send({ type: 'choose', seq: host.room.scene.seq, index: 0 });
    host.send({ type: 'choose', seq: host.room.scene.seq, index: 1 });
    await until(() => host.chosen.length === hb + 1, 'hub chosen');
    await wait(30);
    if (host.chosen.length !== hb + 1) bad(tag, 'hub chose twice');
  }

  // Garbage must never take the server down.
  for (const c of live().slice(0, 2)) {
    c.send('{not json');
    c.send({ type: 'pick', seq: 'x', ids: 'no' });
    c.send({ type: 'vote', index: -5 });
    c.send({ type: 'submit' });
    c.send(JSON.stringify({ type: 'scene', scene: { id: 1 } }));
    stats.garbage += 5;
  }
  await wait(50);
  [host].concat(players).forEach(c => c.ws.close());
  stats.rooms += 1;
}

(async () => {
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env: Object.assign({}, process.env, { PORT: String(PORT), ROOMS_DIR: TMP, GAME_PAUSE_MS: '100' }), stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  srv.stderr.on('data', d => { stderr += d; });
  let crashed = false;
  srv.on('exit', code => { crashed = true; });
  await wait(900);
  const t0 = Date.now();
  const failures = [];
  const mem = [];
  const memTimer = setInterval(() => { try { mem.push(Math.round(require('child_process').execSync('ps -o rss= -p ' + srv.pid).toString().trim() / 1024)); } catch (e) { /* ignore */ } }, 500);
  const results = await Promise.allSettled(Array.from({ length: ROOMS }, (_, i) => wait(i * 60).then(() => runRoom(i))));
  results.forEach((r, i) => { if (r.status === 'rejected') failures.push('room' + i + ': ' + r.reason.message); });
  clearInterval(memTimer);
  const secs = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(JSON.stringify({ rooms: ROOMS, playersPerRoom: PLAYERS, sockets: stats.sockets, roundsPerRoom: ROUNDS, collectRoundsResolved: stats.rounds, drops: stats.drops, rejoins: stats.rejoins, garbageMsgs: stats.garbage, serverMsgsReceived: stats.msgs, errorReplies: stats.errors, socketErrors: stats.sockErrors || 0, seconds: secs, serverCrashed: crashed, rssMBstart: mem[0], rssMBpeak: Math.max.apply(null, mem), rssMBend: mem[mem.length - 1] }));
  console.log('roomFailures:', failures.length, failures.slice(0, 8));
  console.log('violations:', stats.violations.length, stats.violations.slice(0, 12));
  if (stderr) console.log('server stderr:', stderr.slice(0, 600));
  srv.kill();
  fs.rmSync(TMP, { recursive: true, force: true });
  process.exit(0);
})();
