(function () {
  'use strict';

  var root = document.getElementById('screen-mp-lobby');
  var WIFI = 'Everyone must be connected to the same Wi-Fi network as the host computer.';
  function chooserLabels() {
    var lead = window.GAME.meta ? Stage.nameOf(window.GAME.meta.protagonist) : 'the lead';
    return {
      narrator: 'The narrator decides',
      vote: 'Players vote (everyone must agree)',
      lead: 'Whoever plays ' + lead + ' decides'
    };
  }

  function h(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function button(label, onClick, cls) {
    var b = h('button', cls || 'btn', label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }

  function show() {
    UI.showScreen('screen-mp-lobby');
  }

  function clear() {
    root.innerHTML = '';
    if (nav) nav.el.classList.add('hidden');
  }

  // The bar lives outside the lobby panel so its Ready button can animate between renders.
  var nav = null;

  function ensureNav() {
    if (nav) return nav;
    var el = h('nav', 'mp-nav hidden');
    el.setAttribute('aria-label', 'Lobby controls');
    var top = h('div', 'nav-top');
    var status = h('p', 'nav-status');
    top.appendChild(status);
    var row = h('div', 'nav-row');
    var mid = h('div', 'nav-mid');
    var go = h('button', 'nav-go');
    go.type = 'button';
    go.innerHTML = '<span class="nav-ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>';
    var cap = h('span', 'nav-cap', 'Ready');
    mid.appendChild(go);
    mid.appendChild(cap);
    row.appendChild(h('div', 'nav-side'));
    row.appendChild(mid);
    row.appendChild(h('div', 'nav-side'));
    el.appendChild(top);
    el.appendChild(row);
    document.body.appendChild(el);
    nav = { el: el, status: status, go: go, cap: cap, ready: false };
    go.addEventListener('click', function () { MPNet.send({ type: 'ready', ready: !nav.ready }); });
    return nav;
  }

  function updateNav(room, you) {
    var n = ensureNav();
    var me = room.players.filter(function (p) { return p.id === you; })[0];
    var readyCount = room.players.filter(function (p) { return p.ready && p.connected; }).length;
    n.ready = !!(me && me.ready);
    n.go.classList.toggle('go-ready', n.ready);
    var warned = Story.acknowledged(room.storyId);
    n.go.disabled = room.players.length < 2 || !warned;
    n.go.setAttribute('aria-pressed', n.ready ? 'true' : 'false');
    n.go.setAttribute('aria-label', n.ready ? 'You are ready. Tap to undo' : 'I am ready');
    n.cap.textContent = n.ready ? 'Undo ready' : 'I\u2019m ready';
    n.status.textContent = !warned ? 'Read the content warning first'
      : room.players.length < 2 ? 'Waiting for more players\u2026'
      : readyCount === room.players.length ? 'Everyone is ready. Starting\u2026'
      : (n.ready ? 'You are ready. ' : 'You are not ready yet. ') + readyCount + ' of ' + room.players.length + ' ready';
    n.el.classList.remove('hidden');
  }

  function backToTitle() {
    MPLobby.leave();
    UI.showTitle();
  }

  // Online (hosted) play has no same-Wi-Fi requirement, so the notice only appears on local addresses.
  function onLocalNetwork() {
    return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(location.hostname);
  }

  function notice(text) {
    if (text === WIFI && !onLocalNetwork()) text = 'Share the room code or QR code with the other players. They can join from any network.';
    var n = h('p', 'mp-notice', text);
    n.setAttribute('role', 'note');
    return n;
  }

  function renderMessage(title, body, withBack) {
    clear();
    root.appendChild(h('h2', null, title));
    root.appendChild(h('p', 'plain', body));
    if (withBack) {
      var s = h('div', 'stack');
      s.appendChild(button('Back to title', backToTitle));
      root.appendChild(s);
    }
    show();
  }

  function instructions() {
    var d = h('details', 'mp-help');
    d.appendChild(h('summary', null, 'How to host a game'));
    var ol = h('ol', 'mp-steps');
    [
      'On the host computer, open a terminal in the game folder and run: npm install (first time only), then npm start.',
      'The terminal prints an address for other devices, like http://192.168.1.20:3000. Open it on every device.',
      WIFI + ' Devices on mobile data or a different network cannot connect. (Not needed when the game is hosted online.)',
      'The host taps Host a game and shares the room code or QR code. Everyone else taps Join.'
    ].forEach(function (t) { ol.appendChild(h('li', null, t)); });
    d.appendChild(ol);
    return d;
  }

  function renderNoServer() {
    clear();
    root.appendChild(h('h2', null, 'Multiplayer'));
    root.appendChild(notice(WIFI));
    root.appendChild(h('p', 'plain', 'Could not reach the game server. Multiplayer needs the Node server, not a plain file or static web server.'));
    var d = instructions();
    d.open = true;
    root.appendChild(d);
    var s = h('div', 'stack');
    s.appendChild(button('Try again', function () { MPLobby.open(); }));
    s.appendChild(button('Back to title', backToTitle));
    root.appendChild(s);
    show();
  }

  function renderEntry(opts) {
    opts = opts || {};
    clear();
    var invited = /^[A-Za-z]{4}$/.test(opts.code || '');
    root.appendChild(h('h2', null, invited ? 'Join room ' + opts.code.toUpperCase() : 'Multiplayer'));
    if (invited) root.appendChild(h('p', 'plain', 'You have been invited to play. Enter your name, pick a character, then tap I\u2019m ready.'));
    root.appendChild(notice(WIFI));
    if (opts.message) {
      var first = h('p', 'mp-error', opts.message);
      first.setAttribute('role', 'alert');
      root.appendChild(first);
    }

    var nameLabel = h('label', 'mp-field', 'Your name');
    var name = h('input');
    name.type = 'text';
    name.maxLength = 20;
    name.autocomplete = 'off';
    name.value = MPNet.savedName();
    nameLabel.appendChild(name);
    root.appendChild(nameLabel);

    function problem(text) {
      var err = root.querySelector('.mp-error.local') || h('p', 'mp-error local');
      err.textContent = text;
      err.setAttribute('role', 'alert');
      if (!err.parentNode) root.insertBefore(err, nameLabel);
    }

    var codeLabel = h('label', 'mp-field', 'Room code');
    var code = h('input', 'mp-code');
    code.type = 'text';
    code.maxLength = 4;
    code.autocomplete = 'off';
    code.autocapitalize = 'characters';
    code.value = opts.code || '';
    codeLabel.appendChild(code);

    function doJoin() {
      var nm = name.value.trim();
      var cd = code.value.trim().toUpperCase();
      if (!nm) { problem('Enter your name first.'); name.focus(); return; }
      if (!/^[A-Z]{4}$/.test(cd)) { problem('Room codes are four letters. Check the code with the host.'); code.focus(); return; }
      MPNet.saveName(nm);
      MPNet.send({ type: 'join', code: cd, name: nm });
    }

    function doHost() {
      var nm = name.value.trim();
      if (!nm) { problem('Enter your name first.'); name.focus(); return; }
      MPNet.saveName(nm);
      MPNet.send({ type: 'create', name: nm, storyId: Story.current() });
    }

    var join = h('div', 'stack');
    var hostRow = h('div', 'stack');
    hostRow.appendChild(button('Host a game', doHost));
    var resume = MPNet.hasSession() ? button('Resume your game', function () { MPLobby.resume(); }) : null;

    if (invited) {
      join.appendChild(button('Join room ' + opts.code.toUpperCase(), doJoin));
      join.appendChild(button('Back to title', backToTitle));
      root.appendChild(join);
      if (resume) { var back = h('div', 'stack'); back.appendChild(resume); root.appendChild(back); }
      var other = h('details', 'mp-help');
      other.appendChild(h('summary', null, 'Not this room? Host or use a different code'));
      other.appendChild(codeLabel);
      other.appendChild(hostRow);
      root.appendChild(other);
    } else {
      root.appendChild(hostRow);
      root.appendChild(h('p', 'mp-or', 'or join a game'));
      root.appendChild(codeLabel);
      join.appendChild(button('Join', doJoin));
      join.appendChild(button('Back to title', backToTitle));
      root.appendChild(join);
      if (resume) { var again = h('div', 'stack'); again.appendChild(resume); root.appendChild(again); }
    }
    root.appendChild(instructions());
    show();
    name.focus();
  }

  function roleBio(id) {
    var c = window.GAME.characters[id];
    return c ? c.role : 'Minor role';
  }

  function renderLobby(room, you) {
    var isHost = room.hostId === you;
    var byId = {};
    room.players.forEach(function (p) { byId[p.id] = p; });
    var roles = window.GAME.roles;
    var pool = MPRoles.pool(room.players, room.narratorId, room.setup.narratorPlays);
    var inPool = pool.some(function (p) { return p.id === you; });
    var cap = MPRoles.cap(roles.length, pool.length);
    var mine = roles.filter(function (r) { return room.assignments[r.id] === you; });
    var conflicts = (window.GAME.meta && window.GAME.meta.conflicts) || [];
    var mineIds = mine.map(function (r) { return r.id; });

    clear();
    root.appendChild(h('h2', null, 'Lobby'));
    var meta = window.GAME.meta;
    if (meta) root.appendChild(h('p', 'mp-story', meta.title + ' \u00b7 ' + meta.subtitle));
    if (!Story.acknowledged(room.storyId)) {
      var warn = h('div', 'mp-notice mp-warning');
      warn.setAttribute('role', 'note');
      warn.appendChild(h('strong', null, 'Content warning'));
      (meta && meta.warning || []).forEach(function (t) { warn.appendChild(h('p', null, t)); });
      warn.appendChild(button('I understand', function () { Story.acknowledge(room.storyId); renderLobby(room, you); }));
      root.appendChild(warn);
    }
    root.appendChild(notice(WIFI));
    root.appendChild(stepper(room, you, mine, inPool));

    var join = h('div', 'mp-join');
    var info = h('div', 'mp-join-info');
    info.appendChild(h('div', 'mp-code-big', room.code));
    info.appendChild(h('div', 'mp-url', (MPNet.joinUrl || MPNet.lanUrl || location.origin).replace(/\?room=.*/, '')));
    join.appendChild(info);
    if (MPNet.joinUrl) {
      var qr = h('img', 'mp-qr');
      qr.alt = 'QR code to join room ' + room.code;
      qr.src = '/qr?text=' + encodeURIComponent(MPNet.joinUrl);
      join.appendChild(qr);
    }
    root.appendChild(join);

    root.appendChild(h('h3', null, 'Players (' + room.players.length + ')'));
    var plist = h('ul', 'mp-players');
    room.players.forEach(function (p) {
      var li = h('li', p.connected ? '' : 'off');
      var label = p.name + (p.id === you ? ' (you)' : '');
      li.appendChild(h('span', 'mp-pname', label));
      var tags = [];
      if (p.id === room.hostId) tags.push('Host');
      if (p.id === room.narratorId) tags.push('Narrator');
      if (!p.connected) tags.push('offline'); else if (p.ready) tags.push('ready');
      li.appendChild(h('span', 'mp-tags', tags.join(' · ')));
      if (isHost && p.id !== room.narratorId) li.appendChild(button('Make narrator', function () { MPNet.send({ type: 'setNarrator', playerId: p.id }); }, 'btn small'));
      if (isHost && p.id !== you) li.appendChild(button('Remove', function () { MPNet.send({ type: 'kick', playerId: p.id }); }, 'btn small'));
      plist.appendChild(li);
    });
    root.appendChild(plist);

    root.appendChild(h('h3', null, 'Game setup'));
    var setup = h('div', 'mp-setup');
    if (isHost) {
      setup.appendChild(field('Narrator', select([[true, 'Narrates and also plays roles'], [false, 'Narrator only']], room.setup.narratorPlays, function (v) {
        MPNet.send({ type: 'setup', setup: { narratorPlays: v === 'true' } });
      })));
      setup.appendChild(field('Who makes story choices', select(Object.keys(chooserLabels()).map(function (k) { return [k, chooserLabels()[k]]; }), room.setup.chooser, function (v) {
        MPNet.send({ type: 'setup', setup: { chooser: v } });
      })));
      setup.appendChild(field('Role assignment', select([['pick', 'Players pick their roles'], ['random', 'Randomize roles']], room.setup.assignMode, function (v) {
        MPNet.send({ type: 'setup', setup: { assignMode: v } });
      })));
      setup.appendChild(field('Pace of lines the game reads', select([['fast', 'Fast'], ['normal', 'Normal'], ['slow', 'Slow']], room.setup.speed || 'normal', function (v) {
        MPNet.send({ type: 'setup', setup: { speed: v } });
      })));
    } else {
      setup.appendChild(h('p', 'plain', (room.setup.narratorPlays ? 'The narrator also plays roles.' : 'The narrator only narrates.')));
      setup.appendChild(h('p', 'plain', 'Choices: ' + chooserLabels()[room.setup.chooser] + '.'));
      setup.appendChild(h('p', 'plain', 'Roles: ' + (room.setup.assignMode === 'pick' ? 'players pick their own.' : 'assigned randomly by the host.')));
      setup.appendChild(h('p', 'mp-hint', 'Some scenes ask several players for a private choice at once, whoever normally chooses.'));
    }
    root.appendChild(setup);

    root.appendChild(h('h3', null, 'Roles'));
    var hint = !cap ? 'Roles open up once there is a player to hold them. Until then the game plays every character.'
      : room.setup.assignMode === 'pick'
        ? 'Claim the characters you want to play. Each player can hold up to ' + cap + '. Roles nobody claims are played by the game.'
        : 'The host randomizes roles. Each player gets up to ' + cap + '.';
    root.appendChild(h('p', 'mp-hint', hint));
    root.appendChild(button('Who\u2019s who', function () { MPCast.open(room, you, 'cast'); }, 'btn small'));
    if (isHost && conflicts.length) {
      var need = MPRoles.minPlayers(roles.map(function (r) { return r.id; }), conflicts);
      var avoid = 0;
      pool.forEach(function (p) {
        avoid += MPRoles.avoidPairs(conflicts, roles.filter(function (r) { return room.assignments[r.id] === p.id; }).map(function (r) { return r.id; }));
      });
      root.appendChild(h('p', 'mp-hint', 'Some characters cannot be played by the same person. Every character has a player at ' + need + ' or more players; with fewer, the game plays the rest.'
        + (avoid ? ' Some players hold characters that work better apart.' : '')));
    }
    if (isHost) {
      var bar = h('div', 'mp-actions');
      bar.appendChild(button('Randomize all roles', function () { MPNet.send({ type: 'randomize', all: true }); }, 'btn small'));
      if (room.setup.assignMode === 'pick') bar.appendChild(button('Randomize the unclaimed', function () { MPNet.send({ type: 'randomize' }); }, 'btn small'));
      root.appendChild(bar);
    }

    var grid = h('ul', 'mp-roles');
    roles.forEach(function (r) {
      var ownerId = room.assignments[r.id];
      var li = h('li', ownerId === you ? 'mine' : '');
      li.appendChild(h('div', 'mp-rname', r.name));
      li.appendChild(h('div', 'mp-rmeta', roleBio(r.id) + ' · ' + r.lines + (r.lines === 1 ? ' line' : ' lines')));
      li.appendChild(h('div', 'mp-rowner', ownerId ? (byId[ownerId] ? byId[ownerId].name : '?') : 'Game plays'));
      if (room.setup.assignMode === 'pick') {
        if (!ownerId && inPool && mine.length < cap) {
          if (MPRoles.canHold(conflicts, mineIds, r.id)) {
            li.appendChild(button('Claim', function () { MPNet.send({ type: 'claim', role: r.id }); }, 'btn small'));
          } else {
            var blocked = button('Unavailable', function () {}, 'btn small');
            blocked.disabled = true;
            blocked.title = 'This character cannot be played together with one you already hold.';
            li.appendChild(blocked);
          }
        }
        if (ownerId === you || (isHost && ownerId)) li.appendChild(button('Release', function () { MPNet.send({ type: 'release', role: r.id }); }, 'btn small'));
      } else if (isHost && ownerId) {
        li.appendChild(button('Release', function () { MPNet.send({ type: 'release', role: r.id }); }, 'btn small'));
      }
      grid.appendChild(li);
    });
    root.appendChild(grid);

    root.appendChild(roleGuide(room, you, mine, inPool, cap));

    var go = h('div', 'stack');
    var unclaimed = roles.filter(function (r) { return !room.assignments[r.id]; }).length;
    go.appendChild(h('p', 'mp-hint', (unclaimed ? unclaimed + ' unclaimed role' + (unclaimed === 1 ? '' : 's') + ' will be played by the game. ' : '')
      + 'When setup is done, everyone taps the Ready button below. The game starts once all players are ready.'));
    go.appendChild(button('Leave room', backToTitle));
    root.appendChild(go);
    show();
    updateNav(room, you);
  }

  // Three steps for every guest: name, role, ready. The current one is announced and marked.
  function stepper(room, you, mine, inPool) {
    var me = room.players.filter(function (p) { return p.id === you; })[0];
    var roleDone = mine.length > 0 || !inPool || room.setup.assignMode === 'random';
    var readyDone = !!(me && me.ready);
    var steps = [['Enter your name', true], ['Choose a role', roleDone], ['I\u2019m ready', readyDone]];
    var at = steps.findIndex(function (s) { return !s[1]; });
    var ol = h('ol', 'mp-stepper');
    ol.setAttribute('aria-label', 'Steps to start');
    steps.forEach(function (s, i) {
      var li = h('li', (s[1] ? 'done' : '') + (i === at ? ' now' : ''));
      li.appendChild(h('span', 'step-n', s[1] ? '\u2713' : String(i + 1)));
      li.appendChild(h('span', null, s[0]));
      if (i === at) li.setAttribute('aria-current', 'step');
      ol.appendChild(li);
    });
    return ol;
  }

  // What this player does with roles right now, in plain words for each situation.
  function roleGuide(room, you, mine, inPool, cap) {
    var box = h('section', 'mp-guide');
    box.setAttribute('aria-label', 'Your role');
    if (you === room.narratorId && !inPool) {
      box.appendChild(h('h3', null, 'You are the game master'));
      box.appendChild(h('p', null, 'You narrate and run the story. You do not play a character, so you cannot claim roles. Everyone else chooses theirs.'));
      return box;
    }
    if (mine.length) {
      box.appendChild(h('h3', null, mine.length > 1 ? 'Your characters' : 'Your character'));
      mine.forEach(function (r) {
        var p = h('p');
        p.appendChild(h('strong', null, r.name));
        p.appendChild(document.createTextNode(' \u00b7 ' + r.lines + (r.lines === 1 ? ' line' : ' lines') + '. When it is your turn, the Continue button lights up. Read your line aloud, then tap it.'));
        box.appendChild(p);
      });
      if (you === room.narratorId) box.appendChild(h('p', null, 'You also narrate and run the story.'));
      if (room.setup.assignMode === 'pick') {
        box.appendChild(h('p', 'mp-hint', mine.length >= cap ? 'That is the most you can hold (' + cap + '). Release one if you want to swap.' : 'You can claim up to ' + (cap - mine.length) + ' more.'));
      }
      return box;
    }
    box.appendChild(h('h3', null, 'Choose a role'));
    if (!cap) box.appendChild(h('p', null, 'Roles open once another player joins.'));
    else if (room.setup.assignMode === 'pick') box.appendChild(h('p', null, 'Tap Claim on the characters you want to play, up to ' + cap + '. Anyone nobody claims is played by the game, so you can also just wait.'));
    else box.appendChild(h('p', null, 'The host randomizes roles. Yours will appear here, and the game plays any character nobody holds.'));
    return box;
  }

  function field(label, control) {
    var l = h('label', 'mp-field', label);
    l.appendChild(control);
    return l;
  }

  function select(options, current, onChange) {
    var s = h('select');
    options.forEach(function (o) {
      var opt = h('option', null, o[1]);
      opt.value = String(o[0]);
      if (String(o[0]) === String(current)) opt.selected = true;
      s.appendChild(opt);
    });
    s.addEventListener('change', function () { onChange(s.value); });
    return s;
  }

  var MPLobby = {
    open: function (opts) {
      show();
      renderMessage('Multiplayer', 'Connecting to the game server...', false);
      MPNet.open().then(function () { renderEntry(opts); }, renderNoServer);
    },

    resume: function () {
      show();
      renderMessage('Multiplayer', 'Reconnecting to your game...', false);
      MPNet.open().then(function () { MPNet.rejoin(); }, renderNoServer);
    },

    leave: function () {
      if (nav) nav.el.classList.add('hidden');
      MPNarrator.stop();
      MPNet.close();
    }
  };

  MPNet.listen(function (msg) {
    var shown = !root.classList.contains('hidden');
    if (msg.type === 'room' && msg.room.phase === 'lobby') renderLobby(msg.room, msg.you);
    else if (msg.type === 'room' && nav) nav.el.classList.add('hidden');
    else if (msg.type === 'error' && shown) {
      var err = root.querySelector('.mp-error') || h('p', 'mp-error');
      err.textContent = msg.message;
      err.setAttribute('role', 'alert');
      if (!err.parentNode) root.insertBefore(err, root.children[2] || null);
    } else if (msg.type === 'gone') {
      MPNet.open().then(function () { renderEntry({ message: 'That game is no longer available.' }); }, renderNoServer);
    }
  });

  window.MPLobby = MPLobby;
})();
