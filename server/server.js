#!/usr/bin/env node
'use strict';

// Serves the game and runs multiplayer rooms over WebSocket. The narrator's browser runs the story engine;
// this server keeps the lobby, role assignments, script cursor, votes and a snapshot for rejoining.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const vm = require('vm');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');
const MPRoles = require('../js/mp/roles.js');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;
const ROOMS_DIR = process.env.ROOMS_DIR || path.join(__dirname, 'rooms');
const STATIC_DIRS = ['css', 'js', 'stories', 'assets'];
const MAX_PLAYERS = 12;
const ROOM_TTL_MS = 24 * 3600 * 1000;
const CHOOSERS = ['narrator', 'vote', 'lead'];
const ASSIGN_MODES = ['pick', 'random'];
const SPEEDS = { fast: 0.6, normal: 1, slow: 1.7 };
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'
};

// Each story's roles and metadata are read once at startup; rooms point at a story by id.
const MANIFEST = JSON.parse(fs.readFileSync(path.join(ROOT, 'stories', 'manifest.json'), 'utf8'));
const DEFAULT_STORY = MANIFEST.default;
const STORIES = {};
MANIFEST.stories.forEach(e => {
  const sandbox = { window: { GAME: {} } };
  vm.createContext(sandbox);
  ['meta', 'roles'].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, e.dir, f + '.js'), 'utf8'), sandbox));
  const roles = sandbox.window.GAME.roles;
  STORIES[e.id] = { roles, roleIds: roles.map(r => r.id), meta: sandbox.window.GAME.meta };
});

function storyOf(room) {
  return STORIES[room.storyId] || STORIES[DEFAULT_STORY];
}

function lanAddress() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const n of nets[name]) if (n.family === 'IPv4' && !n.internal) return n.address;
  }
  return 'localhost';
}
const LAN_URL = 'http://' + lanAddress() + ':' + PORT;

// The address players should open: the one this request used, unless that is only reachable from this computer.
function baseUrl(req) {
  const host = req.headers.host || '';
  if (!host || /^(localhost|127\.|\[::1\])/.test(host)) return LAN_URL;
  return (req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http') + '://' + host;
}

function clientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
}

const MAX_ROOMS = 200;
const CREATES_PER_HOUR = 10;
const createLog = new Map();

function mayCreate(ip) {
  const now = Date.now();
  const recent = (createLog.get(ip) || []).filter(t => now - t < 3600 * 1000);
  if (recent.length >= CREATES_PER_HOUR) return false;
  recent.push(now);
  createLog.set(ip, recent);
  return true;
}

/* ---------- static files and QR ---------- */

function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const top = rel.split('/')[0];
  if (rel !== 'index.html' && STATIC_DIRS.indexOf(top) === -1) { res.writeHead(404); res.end('Not found'); return; }
  const file = path.normalize(path.join(ROOT, rel));
  if (file !== path.join(ROOT, 'index.html') && !file.startsWith(path.join(ROOT, top) + path.sep)) { res.writeHead(403); res.end('Forbidden'); return; }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
  if (url.pathname === '/qr') {
    const text = url.searchParams.get('text') || '';
    if (!/^https?:\/\/[\w.\-:/?=&]{1,200}$/.test(text)) { res.writeHead(400); res.end('Bad text'); return; }
    QRCode.toString(text, { type: 'svg', margin: 1 }, (err, svg) => {
      if (err) { res.writeHead(500); res.end(); return; }
      res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
      res.end(svg);
    });
    return;
  }
  serveStatic(req, res, url.pathname);
});

/* ---------- rooms ---------- */

const rooms = new Map();
const sockets = new Map(); // "CODE:playerId" -> ws
const saveTimers = new Map();

function newCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += letters[crypto.randomInt(letters.length)];
    if (!rooms.has(c)) return c;
  }
}

function newPlayer(name) {
  return { id: crypto.randomBytes(4).toString('hex'), token: crypto.randomBytes(16).toString('hex'), name, ready: false, connected: true };
}

function cleanName(raw) {
  const n = String(raw || '').replace(/[^\p{L}\p{N} '\-]/gu, '').trim().slice(0, 20);
  return n;
}

function poolOf(room) {
  return MPRoles.pool(room.players, room.narratorId, room.setup.narratorPlays);
}

function pruneAssignments(room) {
  const ids = new Set(poolOf(room).map(p => p.id));
  Object.keys(room.assignments).forEach(r => { if (!ids.has(room.assignments[r])) delete room.assignments[r]; });
}

function rolesOf(room, playerId) {
  return Object.keys(room.assignments).filter(r => room.assignments[r] === playerId);
}

const rolesHeldBy = rolesOf;

function conflictsOf(room) {
  const c = storyOf(room).meta.conflicts;
  return Array.isArray(c) ? c : [];
}

function priorityOf(room) {
  const p = storyOf(room).meta.rolePriority;
  return Array.isArray(p) ? p : [];
}

// What a given player may see: private lines and a character-owned decision's options reach only that character's player.
function redactScene(room, viewerId) {
  const s = room.scene;
  if (!s) return s;
  const mine = rolesOf(room, viewerId);
  // A private line a viewer cannot read names nobody, so it cannot point at the person who can.
  const beats = s.beats.map(b => (b.only && !b.only.some(r => mine.indexOf(r) !== -1)
    ? { type: 'narr', hidden: true, text: '' } : b));
  const owner = s.choiceOwner ? room.assignments[s.choiceOwner] : null;
  const secret = !!(s.choiceOwner && owner !== viewerId && !s.choiceVisible);
  const choices = secret ? s.choices.map(() => ({ label: '' })) : s.choices;
  const out = Object.assign({}, s, { beats, choices });
  if (secret) {
    // Everyone else only learns that somebody is deciding, never who.
    out.choiceOwner = '_';
    out.secretChoice = true;
    out.ownerIsPlayer = !!owner;
  }
  if (s.privateVote) {
    // A private ballot shows each player only their own vote, who has voted, and whether the table agrees.
    const voters = room.players.filter(p => p.connected);
    const cast = voters.filter(p => s.votes[p.id] !== undefined);
    out.votes = s.votes[viewerId] !== undefined ? { [viewerId]: s.votes[viewerId] } : {};
    out.votedBy = Object.keys(s.votes);
    out.voterCount = voters.length;
    out.split = voters.length > 0 && cast.length === voters.length && cast.some(p => s.votes[p.id] !== s.votes[cast[0].id]);
  }
  if (s.collect) {
    // Each player sees only their own pick, plus who has answered so far.
    out.picks = s.picks && s.picks[viewerId] ? { [viewerId]: s.picks[viewerId] } : {};
    out.pickedBy = Object.keys(s.submitted || {});
    out.submitted = !!(s.submitted && s.submitted[viewerId]);
    out.collectors = collectors(room);
  }
  return out;
}

// Only the narrator and the current lead need the full story state; everyone else gets the shared basics.
function redactState(room, viewerId) {
  const st = room.state;
  if (!st) return st;
  const isNarrator = viewerId === room.narratorId;
  const out = isNarrator || leadId(room) === viewerId
    ? Object.assign({}, st)
    : { journal: st.journal, jhold: st.jhold, evidence: st.evidence, met: st.met, clues: st.clues, time: st.time, actions: st.actions, suspicion: st.suspicion, scene: st.scene, lead: st.lead, ending: st.ending };
  if (!isNarrator) { delete out.cp; delete out.cpn; delete out.seen; }
  if (out.flags && !isNarrator) {
    out.flags = Object.keys(out.flags).reduce((acc, k) => { if (k.indexOf('priv_') !== 0) acc[k] = out.flags[k]; return acc; }, {});
  }
  const mine = rolesOf(room, viewerId);
  if (st.priv) out.priv = Object.keys(st.priv).reduce((acc, r) => { if (mine.indexOf(r) !== -1) acc[r] = st.priv[r]; return acc; }, {});
  return out;
}

function publicRoom(room, viewerId) {
  const narrator = room.players.find(p => p.id === room.narratorId);
  return {
    code: room.code, storyId: room.storyId || DEFAULT_STORY, phase: room.phase, hostId: room.hostId, narratorId: room.narratorId, setup: room.setup,
    assignments: room.assignments, scene: redactScene(room, viewerId), state: redactState(room, viewerId),
    paused: room.phase === 'play' && !(narrator && narrator.connected),
    players: room.players.map(p => ({ id: p.id, name: p.name, ready: p.ready, connected: p.connected }))
  };
}

function send(ws, msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

// Private lines never hold the story up: whoever they are for reads them in their own script while the table moves on.
function settle(room) {
  const s = room.scene;
  if (room.phase !== 'play' || !s) return;
  while (s.cursor < s.beats.length && s.beats[s.cursor].only) s.cursor += 1;
}

function broadcast(room) {
  room.updated = Date.now();
  if (room.scene && room.scene.collect && !room.scene.submitted) room.scene.submitted = {};
  settle(room);
  tryCollect(room);
  retally(room);
  room.players.forEach(p => send(sockets.get(room.code + ':' + p.id), { type: 'room', room: publicRoom(room, p.id), you: p.id }));
  scheduleSave(room);
  armGame(room);
  armOwned(room);
}

/* Lines for roles nobody claimed are played by the game: they show for a reading pause, then move on. */
const gameTimers = new Map();

function gamePause(text, speed) {
  if (process.env.GAME_PAUSE_MS) return Number(process.env.GAME_PAUSE_MS);
  return (SPEEDS[speed] || 1) * Math.min(15000, Math.max(2500, 1500 + 40 * text.length));
}

function armGame(room) {
  const s = room.scene;
  const narrator = room.players.find(p => p.id === room.narratorId);
  const live = room.phase === 'play' && s && s.cursor < s.beats.length && narrator && narrator.connected
    && MPRoles.beatOwner(room.assignments, s.beats[s.cursor], room.narratorId) === 'game';
  const current = gameTimers.get(room.code);
  if (!live) {
    if (current) { clearTimeout(current.timer); gameTimers.delete(room.code); }
    return;
  }
  const tag = s.seq + ':' + s.cursor;
  if (current && current.tag === tag) return;
  if (current) clearTimeout(current.timer);
  const end = MPRoles.runEnd(s.beats, room.assignments, room.narratorId, s.cursor);
  const text = s.beats.slice(s.cursor, end).map(b => b.text).join(' ');
  const timer = setTimeout(() => {
    gameTimers.delete(room.code);
    const cur = room.scene;
    if (!cur || cur.seq !== s.seq || cur.cursor !== s.cursor) return;
    if (MPRoles.beatOwner(room.assignments, cur.beats[cur.cursor], room.narratorId) !== 'game') return;
    cur.cursor = MPRoles.runEnd(cur.beats, room.assignments, room.narratorId, cur.cursor);
    broadcast(room);
  }, gamePause(text, room.setup.speed));
  gameTimers.set(room.code, { tag, timer });
}

/* A decision owned by a role nobody is playing is made at random, never on merit. */
const ownedTimers = new Map();

function armOwned(room) {
  const s = room.scene;
  const narrator = room.players.find(p => p.id === room.narratorId);
  const live = room.phase === 'play' && s && s.choiceOwner && !room.assignments[s.choiceOwner] && s.chosen === null
    && s.choices.length && narrator && narrator.connected && choicesOpen(room);
  const current = ownedTimers.get(room.code);
  if (!live) {
    if (current) { clearTimeout(current.timer); ownedTimers.delete(room.code); }
    return;
  }
  if (current && current.seq === s.seq) return;
  if (current) clearTimeout(current.timer);
  const seq = s.seq;
  const timer = setTimeout(() => {
    ownedTimers.delete(room.code);
    const cur = room.scene;
    if (!cur || cur.seq !== seq || cur.chosen !== null || room.assignments[cur.choiceOwner]) return;
    // The story can name the option an unplayed role takes, so it follows what has happened rather than chance.
    chosenFor(room, Number.isInteger(cur.autoPick) && cur.choices[cur.autoPick] ? cur.autoPick : crypto.randomInt(cur.choices.length));
    broadcast(room);
  }, process.env.GAME_PAUSE_MS ? Number(process.env.GAME_PAUSE_MS) : 3500 + crypto.randomInt(0, 4000));
  ownedTimers.set(room.code, { seq, timer });
}

function scheduleSave(room) {
  if (saveTimers.has(room.code)) return;
  saveTimers.set(room.code, setTimeout(() => {
    saveTimers.delete(room.code);
    fs.mkdir(ROOMS_DIR, { recursive: true }, () => {
      fs.writeFile(path.join(ROOMS_DIR, room.code + '.json'), JSON.stringify(room), () => {});
    });
  }, 300));
}

function loadRooms() {
  if (!fs.existsSync(ROOMS_DIR)) return;
  fs.readdirSync(ROOMS_DIR).forEach(f => {
    const file = path.join(ROOMS_DIR, f);
    try {
      const room = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Date.now() - room.updated > ROOM_TTL_MS) { fs.unlinkSync(file); return; }
      room.players.forEach(p => { p.connected = false; });
      if (room.setup && room.setup.chooser === 'beth') room.setup.chooser = 'lead';
      if (!room.storyId) room.storyId = DEFAULT_STORY;
      rooms.set(room.code, room);
    } catch (e) { /* skip unreadable room file */ }
  });
}

// The game starts by itself once every player has pressed Ready.
function everyoneReady(room) {
  const narrator = room.players.find(p => p.id === room.narratorId);
  return room.players.length >= 2 && room.players.every(p => p.ready && p.connected) && !!(narrator && narrator.connected);
}

function resetReady(room) {
  room.players.forEach(p => { p.ready = false; });
}

function ownerOfBeat(room, beat) {
  return MPRoles.beatOwner(room.assignments, beat, room.narratorId);
}

function leadRole(room) {
  return (room.state && room.state.lead) || storyOf(room).meta.protagonist;
}

function leadId(room) {
  return MPRoles.owner(room.assignments, leadRole(room), room.narratorId);
}

// Options open only once every line has been read, so nobody loses a line they have to speak.
function choicesOpen(room) {
  const s = room.scene;
  return s.cursor >= s.beats.length;
}

// One way forward and no decision to make: the last reader's Continue moves the story on.
function isSingle(s) {
  // A case review holds until the game master opens the ballot, so reading its last line never moves on by itself.
  return s.choices.length === 1 && !s.prop && !s.final && !s.choiceOwner && !s.collect && !s.caseView;
}

// Players who must answer a collect round: the named ones, or everyone who can hold a role, if connected.
function collectors(room) {
  const s = room.scene;
  if (!s || !s.collect) return [];
  const named = s.collect.players;
  const skip = s.collect.exclude || [];
  return poolOf(room).filter(p => p.connected && skip.indexOf(p.id) === -1 && (!named || named.indexOf(p.id) !== -1)).map(p => p.id);
}

function collectedResult(room) {
  const s = room.scene;
  return room.players.filter(p => s.picks[p.id] && s.submitted[p.id]).map(p => ({ player: p.id, name: p.name, roles: rolesOf(room, p.id), ids: s.picks[p.id] }));
}

// Every private pick is in: hand the narrator the whole set at once.
function tryCollect(room) {
  const s = room.scene;
  const narrator = room.players.find(p => p.id === room.narratorId);
  if (room.phase !== 'play' || !s || !s.collect || s.collected || s.chosen !== null || !narrator || !narrator.connected || !choicesOpen(room)) return;
  const need = collectors(room);
  if (!need.length || !need.every(id => s.submitted[id])) return;
  s.collected = true;
  s.chosen = 0;
  send(sockets.get(room.code + ':' + room.narratorId), { type: 'collected', seq: s.seq, sceneId: s.id, result: collectedResult(room) });
}

function chosenFor(room, index) {
  room.scene.chosen = index;
  room.scene.cursor = room.scene.beats.length;
  send(sockets.get(room.code + ':' + room.narratorId), { type: 'chosen', seq: room.scene.seq, sceneId: room.scene.id, index });
}

function tallyVotes(room) {
  const s = room.scene;
  const voters = room.players.filter(p => p.connected);
  if (!voters.length || !voters.every(p => s.votes[p.id] !== undefined)) return;
  // The group goes on only once every connected player has picked the same option.
  const first = s.votes[voters[0].id];
  if (voters.every(p => s.votes[p.id] === first)) chosenFor(room, first);
}

// A player dropping can leave the connected rest in agreement; the vote must not wait for another tap.
function retally(room) {
  const s = room.scene;
  const narrator = room.players.find(p => p.id === room.narratorId);
  if (room.phase !== 'play' || !s || s.chosen !== null || s.final || s.collect || s.choiceOwner || !narrator || !narrator.connected) return;
  if (!choicesOpen(room) || s.choices.length < 2 || !(room.setup.chooser === 'vote' || s.forceVote)) return;
  if (Object.keys(s.votes).length) tallyVotes(room);
}

function sanitizeScene(m) {
  if (!m || typeof m.id !== 'string' || !Array.isArray(m.beats) || !Array.isArray(m.choices)) return null;
  if (m.beats.length > 500 || m.choices.length > 20) return null;
  const beats = m.beats.map(b => {
    const out = { type: b.type === 'say' ? 'say' : 'narr', text: String(b.text || '').slice(0, 4000) };
    if (b.who) out.who = String(b.who).slice(0, 20);
    return out;
  });
  const text = (v, n) => String(v || '').slice(0, n);
  const choices = m.choices.map(c => {
    const out = { label: text(c.label, 500) };
    if (c.group) { out.group = text(c.group, 30); out.title = text(c.title, 80); out.sub = text(c.sub, 80); }
    return out;
  });
  const cv = m.caseView;
  const caseView = cv && typeof cv === 'object' && Array.isArray(cv.items) ? {
    title: text(cv.title, 60), intro: text(cv.intro, 200), empty: text(cv.empty, 200), note: text(cv.note, 200),
    items: cv.items.slice(0, 30).map(i => ({ title: text(i.title, 80), text: text(i.text, 300) }))
  } : null;
  const hubIn = m.hub;
  const hub = hubIn && typeof hubIn === 'object' ? {
    title: text(hubIn.title, 60), actions: Number.isInteger(hubIn.actions) ? hubIn.actions : 0,
    groups: Array.isArray(hubIn.groups) ? hubIn.groups.slice(0, 6).map(g => text(g, 30)) : [],
    used: Array.isArray(hubIn.used) ? hubIn.used.slice(0, 40).map(u => ({ group: text(u.group, 30), title: text(u.title, 80), sub: text(u.sub, 80) })) : []
  } : null;
  beats.forEach((b, i) => {
    const only = m.beats[i].only;
    if (Array.isArray(only) && only.length && only.length <= 8) b.only = only.map(r => String(r).slice(0, 20));
  });
  const prop = m.prop && typeof m.prop.type === 'string' && m.prop.spec && JSON.stringify(m.prop.spec).length < 100000
    ? { type: m.prop.type.slice(0, 20), label: String(m.prop.label || '').slice(0, 80), spec: m.prop.spec } : null;
  const c = m.collect;
  const collect = c && Array.isArray(c.options) && c.options.length && c.options.length <= 30
    ? {
      prompt: String(c.prompt || '').slice(0, 300),
      submit: String(c.submit || '').slice(0, 40),
      max: Math.max(1, Math.min(5, Number(c.max) || 1)),
      options: c.options.map(o => ({ id: String(o.id).slice(0, 40), label: String(o.label || o.id).slice(0, 80) })),
      players: Array.isArray(c.players) ? c.players.slice(0, 20).map(p => String(p).slice(0, 40)) : null,
      exclude: Array.isArray(c.exclude) ? c.exclude.slice(0, 20).map(p => String(p).slice(0, 40)) : []
    } : null;
  return {
    id: m.id.slice(0, 60), place: String(m.place || '').slice(0, 120), bg: m.bg ? String(m.bg).slice(0, 60) : null,
    clock: String(m.clock || '').slice(0, 60), beats, choices, prop, final: !!m.final,
    choiceOwner: m.choiceOwner ? String(m.choiceOwner).slice(0, 20) : null,
    choiceVisible: !!m.choiceVisible,
    autoPick: Number.isInteger(m.autoPick) ? m.autoPick : null,
    forceVote: !!m.forceVote,
    privateVote: !!m.privateVote,
    caseView,
    hub,
    collect
  };
}

function handle(ws, msg) {
  const c = ws.ctx;

  if (msg.type === 'create') {
    const name = cleanName(msg.name);
    if (!name) return send(ws, { type: 'error', message: 'Enter a name first.' });
    if (rooms.size >= MAX_ROOMS || !mayCreate(ws.ip)) return send(ws, { type: 'error', message: 'Too many rooms right now. Try again later.' });
    const code = newCode();
    const p = newPlayer(name);
    const room = {
      code, storyId: STORIES[msg.storyId] ? msg.storyId : DEFAULT_STORY, created: Date.now(), updated: Date.now(), phase: 'lobby', hostId: p.id, narratorId: p.id,
      setup: { narratorPlays: STORIES[msg.storyId] ? STORIES[msg.storyId].meta.narratorPlays !== false : true, chooser: 'narrator', assignMode: 'pick', speed: 'normal' },
      players: [p], assignments: {}, scene: null, state: null
    };
    rooms.set(code, room);
    return attach(ws, room, p);
  }

  if (msg.type === 'join') {
    const room = rooms.get(String(msg.code || '').toUpperCase());
    const name = cleanName(msg.name);
    if (!room) return send(ws, { type: 'error', message: 'No room with that code. Check the four letters with the host.' });
    if (!name) return send(ws, { type: 'error', message: 'Enter a name first.' });
    if (room.phase !== 'lobby') return send(ws, { type: 'error', message: 'That game has already started. Use Continue on the title screen to rejoin.' });
    if (room.players.length >= MAX_PLAYERS) return send(ws, { type: 'error', message: 'That room is full.' });
    if (room.players.some(p => p.name.toLowerCase() === name.toLowerCase())) return send(ws, { type: 'error', message: 'That name is taken in this room.' });
    const p = newPlayer(name);
    room.players.push(p);
    return attach(ws, room, p);
  }

  if (msg.type === 'rejoin') {
    const room = rooms.get(String(msg.code || '').toUpperCase());
    const p = room && room.players.find(x => typeof msg.token === 'string' && x.token === msg.token);
    if (!p) return send(ws, { type: 'gone' });
    return attach(ws, room, p);
  }

  if (!c) return send(ws, { type: 'error', message: 'Join a room first.' });
  const room = c.room;
  const me = c.player;
  const isHost = me.id === room.hostId;
  const isNarrator = me.id === room.narratorId;

  // Anyone but the narrator may walk out; the game plays their characters from then on.
  if (msg.type === 'leave') {
    if (isNarrator) return send(ws, { type: 'error', message: 'The narrator cannot leave the game.' });
    room.players = room.players.filter(p => p !== me);
    if (room.hostId === me.id) room.hostId = room.narratorId;
    pruneAssignments(room);
    if (room.scene) {
      delete room.scene.votes[me.id];
      if (room.scene.picks) delete room.scene.picks[me.id];
      if (room.scene.submitted) delete room.scene.submitted[me.id];
    }
    send(ws, { type: 'gone' });
    sockets.delete(room.code + ':' + me.id);
    ws.ctx = null;
    return broadcast(room);
  }

  if (room.phase === 'lobby') {
    switch (msg.type) {
      case 'ready':
        me.ready = !!msg.ready;
        if (everyoneReady(room)) { room.phase = 'play'; room.scene = null; room.state = null; }
        break;
      case 'claim': {
        if (room.setup.assignMode !== 'pick' || storyOf(room).roleIds.indexOf(msg.role) === -1) return;
        const pool = poolOf(room);
        if (!pool.some(p => p.id === me.id) || room.assignments[msg.role]) return;
        const held = Object.keys(room.assignments).filter(r => room.assignments[r] === me.id).length;
        if (held >= MPRoles.cap(storyOf(room).roles.length, pool.length)) return send(ws, { type: 'error', message: 'You already hold your share of roles. Release one first.' });
        if (!MPRoles.canHold(conflictsOf(room), rolesHeldBy(room, me.id), msg.role)) return send(ws, { type: 'error', message: 'That character cannot be played together with one you already hold.' });
        room.assignments[msg.role] = me.id;
        me.ready = false;
        break;
      }
      case 'release':
        if (room.assignments[msg.role] === me.id || (isHost && room.assignments[msg.role])) delete room.assignments[msg.role];
        break;
      case 'setup':
        if (!isHost || !msg.setup) return;
        if (typeof msg.setup.narratorPlays === 'boolean') room.setup.narratorPlays = msg.setup.narratorPlays;
        if (CHOOSERS.indexOf(msg.setup.chooser) !== -1) room.setup.chooser = msg.setup.chooser;
        if (ASSIGN_MODES.indexOf(msg.setup.assignMode) !== -1) room.setup.assignMode = msg.setup.assignMode;
        if (SPEEDS[msg.setup.speed]) room.setup.speed = msg.setup.speed;
        pruneAssignments(room);
        resetReady(room);
        break;
      case 'setNarrator':
        if (!isHost || !room.players.some(p => p.id === msg.playerId)) return;
        room.narratorId = msg.playerId;
        pruneAssignments(room);
        resetReady(room);
        break;
      case 'randomize':
        if (!isHost) return;
        room.assignments = MPRoles.assign(poolOf(room), storyOf(room).roles, {
          fixed: msg.all ? {} : room.assignments, conflicts: conflictsOf(room), priority: priorityOf(room)
        });
        resetReady(room);
        break;
      case 'kick': {
        if (!isHost || msg.playerId === me.id) return;
        const target = room.players.find(p => p.id === msg.playerId);
        if (!target) return;
        const ws2 = sockets.get(room.code + ':' + target.id);
        room.players = room.players.filter(p => p !== target);
        if (room.narratorId === target.id) room.narratorId = room.hostId;
        pruneAssignments(room);
        send(ws2, { type: 'gone' });
        sockets.delete(room.code + ':' + target.id);
        if (ws2) ws2.ctx = null;
        break;
      }
      case 'start': {
        if (!isHost) return;
        if (room.players.length < 2) return send(ws, { type: 'error', message: 'You need at least two players.' });
        if (!room.players.every(p => p.id === room.hostId || (p.ready && p.connected))) return send(ws, { type: 'error', message: 'Everyone needs to be connected and ready.' });
        if (!room.players.find(p => p.id === room.narratorId).connected) return send(ws, { type: 'error', message: 'The narrator is offline.' });
        room.phase = 'play';
        room.scene = null;
        room.state = null;
        break;
      }
      default:
        return;
    }
    return broadcast(room);
  }

  if (room.phase !== 'play') return;
  if (('index' in msg && !Number.isInteger(msg.index)) || ('cursor' in msg && !Number.isInteger(msg.cursor))) return;
  const s = room.scene;
  if (s && s.collect && !s.submitted) s.submitted = {};
  const narratorPlayer = room.players.find(p => p.id === room.narratorId);
  if (!isNarrator && !(narratorPlayer && narratorPlayer.connected)) return;

  switch (msg.type) {
    case 'scene': {
      if (!isNarrator) return;
      const clean = sanitizeScene(msg.scene);
      if (!clean) return send(ws, { type: 'error', message: 'Bad scene.' });
      const same = msg.resume && s && s.id === clean.id;
      room.scene = Object.assign(clean, same
        ? { seq: s.seq, cursor: s.cursor, chosen: s.chosen, votes: s.votes, propDone: s.propDone, picks: s.picks || {}, submitted: s.submitted || {}, collected: !!s.collected }
        : { seq: (s ? s.seq : 0) + 1, cursor: 0, chosen: null, votes: {}, picks: {}, submitted: {}, collected: false });
      if (msg.state && JSON.stringify(msg.state).length < 300000) room.state = msg.state;
      break;
    }
    case 'advance': {
      if (!s || msg.seq !== s.seq || msg.cursor !== s.cursor || s.cursor >= s.beats.length) return;
      if (!isNarrator && ownerOfBeat(room, s.beats[s.cursor]) !== me.id) return;
      s.cursor = MPRoles.runEnd(s.beats, room.assignments, room.narratorId, s.cursor);
      if (s.chosen === null && isSingle(s) && s.cursor >= s.beats.length) chosenFor(room, 0);
      break;
    }
    case 'skip':
      if (!isNarrator || !s || msg.seq !== s.seq) return;
      s.cursor = s.beats.length;
      break;
    case 'settings':
      if (!isNarrator || !msg.settings) return;
      if (CHOOSERS.indexOf(msg.settings.chooser) !== -1) room.setup.chooser = msg.settings.chooser;
      if (SPEEDS[msg.settings.speed]) room.setup.speed = msg.settings.speed;
      break;
    case 'assign': {
      if (!isNarrator || storyOf(room).roleIds.indexOf(msg.role) === -1) return;
      if (msg.playerId === null) delete room.assignments[msg.role];
      else if (poolOf(room).some(p => p.id === msg.playerId)) {
        const others = rolesHeldBy(room, msg.playerId).filter(r => r !== msg.role);
        if (!MPRoles.canHold(conflictsOf(room), others, msg.role)) return send(ws, { type: 'error', message: 'That character cannot be played together with one that player already holds.' });
        room.assignments[msg.role] = msg.playerId;
      } else return;
      break;
    }
    case 'vote': {
      if (!s || msg.seq !== s.seq || s.chosen !== null || s.final || s.choiceOwner || !choicesOpen(room)) return;
      if ((room.setup.chooser !== 'vote' && !s.forceVote) || s.choices.length < 2 || !s.choices[msg.index]) return;
      if (s.votes[me.id] === msg.index) delete s.votes[me.id]; else s.votes[me.id] = msg.index;
      tallyVotes(room);
      break;
    }
    case 'pick': {
      if (!s || !s.collect || msg.seq !== s.seq || s.collected || !choicesOpen(room)) return;
      if (collectors(room).indexOf(me.id) === -1 || !Array.isArray(msg.ids)) return;
      const valid = new Set(s.collect.options.map(o => o.id));
      const ids = Array.from(new Set(msg.ids.map(String)));
      if (ids.length > s.collect.max || !ids.every(i => valid.has(i))) return;
      if (s.submitted[me.id]) return;
      if (ids.length) s.picks[me.id] = ids; else delete s.picks[me.id];
      break;
    }
    case 'submit': {
      if (!s || !s.collect || msg.seq !== s.seq || s.collected || !choicesOpen(room)) return;
      if (collectors(room).indexOf(me.id) === -1 || s.submitted[me.id] || !s.picks[me.id]) return;
      s.submitted[me.id] = true;
      break;
    }
    case 'choose': {
      if (!s || s.collect || msg.seq !== s.seq || s.chosen !== null || !choicesOpen(room) || !s.choices[msg.index]) return;
      // A character's own decision is theirs alone; the narrator can only nudge it with 'push'.
      const allowed = s.choiceOwner ? room.assignments[s.choiceOwner] === me.id
        : isNarrator || (!s.final && room.setup.chooser === 'lead' && s.choices.length > 1 && leadId(room) === me.id);
      if (!allowed) return;
      chosenFor(room, msg.index);
      break;
    }
    case 'push':
      if (!isNarrator || !s || msg.seq !== s.seq || s.chosen !== null || !s.choiceOwner || !choicesOpen(room)) return;
      chosenFor(room, crypto.randomInt(s.choices.length));
      break;
    case 'propDone': {
      // Whoever plays Beth examines the evidence; their device sends back the updated story state.
      if (!s || !s.prop || msg.seq !== s.seq || s.propDone || s.cursor < s.beats.length || leadId(room) !== me.id) return;
      if (!msg.state || JSON.stringify(msg.state).length > 300000) return;
      s.propDone = true;
      send(sockets.get(room.code + ':' + room.narratorId), { type: 'propDone', seq: s.seq, state: msg.state });
      break;
    }
    case 'ended':
      if (!isNarrator) return;
      room.phase = 'ended';
      room.scene = null;
      break;
    default:
      return;
  }
  broadcast(room);
}

function attach(ws, room, player) {
  const key = room.code + ':' + player.id;
  const old = sockets.get(key);
  if (old && old !== ws) { old.ctx = null; old.close(); }
  sockets.set(key, ws);
  ws.ctx = { room, player };
  player.connected = true;
  send(ws, { type: 'joined', code: room.code, playerId: player.id, token: player.token, joinUrl: ws.base + '/?room=' + room.code, lanUrl: ws.base });
  broadcast(room);
  // A choice made while the narrator was away is delivered now.
  if (room.phase === 'play' && room.scene && room.scene.chosen !== null && player.id === room.narratorId) {
    if (room.scene.collected) send(ws, { type: 'collected', seq: room.scene.seq, sceneId: room.scene.id, result: collectedResult(room) });
    else send(ws, { type: 'chosen', seq: room.scene.seq, sceneId: room.scene.id, index: room.scene.chosen });
  }
}

/* ---------- websocket ---------- */

const wss = new WebSocketServer({ noServer: true, maxPayload: 512 * 1024 });

server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url, 'http://x');
  const origin = req.headers.origin;
  const sameOrigin = !origin || (() => { try { return new URL(origin).host === req.headers.host; } catch (e) { return false; } })();
  if (url.pathname !== '/ws' || !sameOrigin) { socket.destroy(); return; }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
});

wss.on('connection', (ws, req) => {
  ws.ctx = null;
  ws.base = baseUrl(req);
  ws.ip = clientIp(req);
  ws.on('message', data => {
    let msg;
    try { msg = JSON.parse(data.toString()); } catch (e) { return; }
    if (!msg || typeof msg.type !== 'string') return;
    try { handle(ws, msg); } catch (e) { console.error('handler error', e); }
  });
  ws.on('close', () => {
    const c = ws.ctx;
    if (!c) return;
    const key = c.room.code + ':' + c.player.id;
    if (sockets.get(key) !== ws) return;
    sockets.delete(key);
    c.player.connected = false;
    broadcast(c.room);
  });
});

loadRooms();

setInterval(() => {
  rooms.forEach((room, code) => {
    if (Date.now() - room.updated > ROOM_TTL_MS) {
      rooms.delete(code);
      fs.unlink(path.join(ROOMS_DIR, code + '.json'), () => {});
    }
  });
}, 30 * 60 * 1000).unref();

server.on('error', e => {
  if (e.code === 'EADDRINUSE') console.error('Port ' + PORT + ' is already in use. Try another: PORT=' + (PORT + 1) + ' npm start');
  else console.error(e);
  process.exit(1);
});
server.listen(PORT, '0.0.0.0', () => {
  console.log('Last Shift is running.');
  console.log('  This computer:      http://localhost:' + PORT);
  console.log('  Other devices:      ' + LAN_URL + '  (must be on the same Wi-Fi network)');
});

module.exports = { server, rooms };
