(function () {
  'use strict';

  var root = document.getElementById('screen-mp-game');
  var refs = null;
  var lastKey = '';
  var offline = false;
  var last = null;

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

  function build() {
    root.innerHTML = '';
    var bar = h('header', 'bar');
    var place = h('p', 'place');
    var clock = h('span', 'date');
    var where = h('span');
    place.appendChild(clock);
    place.appendChild(document.createTextNode(' '));
    place.appendChild(where);
    var tools = h('nav', 'tools');
    tools.setAttribute('aria-label', 'Game tools');
    bar.appendChild(place);
    bar.appendChild(tools);
    toolKey = '';
    cardKey = '';

    refs = {
      clock: clock, where: where, tools: tools,
      banner: h('p', 'mp-banner hidden'),
      bg: h('img', 'mp-bg hidden'),
      cards: h('section', 'mp-cards hidden'),
      roleLine: h('p', 'mp-roleline'),
      script: h('ol', 'mp-script'),
      live: h('div', 'sr-only'),
      controls: h('div', 'mp-controls'),
      choices: h('div', 'mp-choices'),
      presence: h('ul', 'mp-presence')
    };
    refs.bg.alt = '';
    refs.bg.addEventListener('error', function () { this.classList.add('hidden'); });
    refs.live.setAttribute('aria-live', 'polite');
    refs.live.setAttribute('role', 'status');
    [bar, refs.banner, refs.bg, refs.cards, refs.roleLine, refs.script, refs.live, refs.controls, refs.choices, refs.presence].forEach(function (n) { root.appendChild(n); });
  }

  var toolKey = '';
  var cardKey = '';
  var scoreShownFor = null;
  var settingsDlg = null;

  function renderTools(room, you) {
    var isNarrator = you === room.narratorId;
    var isBeth = MPRoles.owner(room.assignments, 'beth', room.narratorId) === you;
    var key = (isNarrator ? 'n' : '') + (isBeth ? 'b' : '');
    if (key === toolKey) return;
    toolKey = key;
    refs.tools.innerHTML = '';
    var defs = [];
    if (isBeth) defs.push(['Journal', function () { UI.openJournal(); }], ['People', function () { UI.openPeople(); }]);
    if (isNarrator) defs.push(['Settings', function () { openSettings(); }], ['Menu', function () { document.getElementById('dlg-menu').showModal(); }]);
    defs.forEach(function (t) { refs.tools.appendChild(button(t[0], t[1], 'tool')); });
  }

  function ownerOf(room, beat) {
    return MPRoles.beatOwner(room.assignments, beat, room.narratorId);
  }

  function turnEnd(room) {
    var s = room.scene;
    return s.cursor < s.beats.length ? MPRoles.runEnd(s.beats, room.assignments, room.narratorId, s.cursor) : s.cursor;
  }

  function speakerLabel(beat) {
    return beat.who && beat.who !== 'narrator' ? Stage.nameOf(beat.who) : 'Narrator';
  }

  function nameOf(room, id) {
    if (id === 'game') return 'Game';
    var p = room.players.filter(function (x) { return x.id === id; })[0];
    return p ? p.name : '?';
  }

  function myRoles(room, you) {
    return window.GAME.roles.filter(function (r) { return room.assignments[r.id] === you; });
  }

  function deciderId(room) {
    var s = room.scene;
    if (s.final || s.choices.length < 2 || room.setup.chooser === 'narrator') return room.narratorId;
    if (room.setup.chooser === 'beth') return MPRoles.owner(room.assignments, 'beth', room.narratorId);
    return null;
  }

  function canAdvance(room, you) {
    var s = room.scene;
    if (!s || s.cursor >= s.beats.length || room.paused) return false;
    return you === room.narratorId || ownerOf(room, s.beats[s.cursor]) === you;
  }

  function advance(room) {
    var s = room.scene;
    MPNet.send({ type: 'advance', seq: s.seq, cursor: s.cursor });
  }

  function renderScript(room, you) {
    var s = room.scene;
    var end = turnEnd(room);
    refs.script.innerHTML = '';
    s.beats.forEach(function (b, i) {
      var owner = ownerOf(room, b);
      var state = i < s.cursor ? 'past' : i < end ? 'current' : 'future';
      var li = h('li', 'mp-line ' + state + (owner === you ? ' mine' : '') + (b.type === 'narr' && !b.who ? ' narr' : ''));
      var who = h('span', 'mp-who', speakerLabel(b) + ' \u00b7 ' + nameOf(room, owner));
      li.appendChild(who);
      li.appendChild(h('p', null, b.text));
      if (i === s.cursor) li.setAttribute('aria-current', 'true');
      refs.script.appendChild(li);
    });
    var cur = refs.script.querySelector('.current');
    return cur;
  }

  function renderControls(room, you) {
    var s = room.scene;
    refs.controls.innerHTML = '';
    if (s.cursor >= s.beats.length) return null;
    var beat = s.beats[s.cursor];
    var owner = ownerOf(room, beat);
    var isNarrator = you === room.narratorId;
    var primary = null;

    var lastTurn = turnEnd(room) >= s.beats.length;
    // Once options are on screen, finishing the last turn needs no extra tap.
    var optionsOpen = lastTurn && s.choices.length > 0 && !s.prop;
    if (owner === you) {
      if (optionsOpen) {
        refs.controls.appendChild(h('p', 'mp-wait', 'Read your part. The options below are ready.'));
      } else {
        primary = button('Continue', function () { advance(room); }, 'btn mp-continue');
        refs.controls.appendChild(primary);
      }
    } else {
      var who = owner === 'game' ? 'The game' : nameOf(room, owner);
      var waiting = button(who + (owner === 'game' ? ' is reading\u2026' : ' is reading\u2026'), function () {}, 'btn mp-continue');
      waiting.disabled = true;
      refs.controls.appendChild(waiting);
      if (isNarrator && !optionsOpen && owner !== 'game') {
        primary = button('Continue for ' + who, function () { advance(room); }, 'btn mp-continue mp-override');
        refs.controls.appendChild(primary);
      }
    }

    if (isNarrator && !lastTurn) {
      var tools = h('div', 'mp-narrator-tools');
      tools.appendChild(button('Skip to options', function () { MPNet.send({ type: 'skip', seq: s.seq }); }, 'btn small'));
      refs.controls.appendChild(tools);
    }
    return primary;
  }

  function tally(s, i) {
    var n = 0;
    Object.keys(s.votes).forEach(function (id) { if (s.votes[id] === i) n += 1; });
    return n;
  }

  function renderChoices(room, you) {
    var s = room.scene;
    refs.choices.innerHTML = '';
    var isNarrator = you === room.narratorId;
    var open = s.cursor >= MPRoles.lastTurnStart(s.beats, room.assignments, room.narratorId);

    if (s.prop) {
      if (s.cursor < s.beats.length) return null;
      var examiner = MPRoles.owner(room.assignments, 'beth', room.narratorId);
      refs.choices.appendChild(h('p', 'mp-wait', s.propDone ? 'The story continues...' : examiner === you
        ? 'Examine ' + s.prop.label + ' on your device. The story continues when you put it down.'
        : nameOf(room, examiner) + ' is examining ' + s.prop.label + '. Wait until they are done.'));
      return null;
    }

    if (!s.choices.length) return null;

    if (s.chosen !== null) {
      refs.choices.appendChild(h('p', 'mp-wait', 'Chosen: ' + s.choices[s.chosen].label));
      return null;
    }

    // Options stay visible during the scene and become selectable once the final turn begins.
    if (!open) {
      if (s.choices.length > 1) {
        refs.choices.appendChild(h('h3', 'mp-prompt', 'What should you do?'));
        var preview = h('ul', 'mp-options');
        s.choices.forEach(function (c) {
          var li = h('li', 'mp-choice static');
          li.appendChild(h('span', 'mp-option', c.label));
          preview.appendChild(li);
        });
        refs.choices.appendChild(preview);
      }
      return null;
    }

    var mode = room.setup.chooser;
    var multi = s.choices.length > 1;
    var decider = deciderId(room);
    var voting = mode === 'vote' && multi;
    var first = null;

    if (s.final) refs.choices.appendChild(h('h3', 'mp-prompt', 'The story is over. The narrator decides what happens next.'));
    else if (multi) refs.choices.appendChild(h('h3', 'mp-prompt', 'What should you do?'));
    if (voting) {
      var voters = room.players.filter(function (p) { return p.connected; });
      var voted = voters.filter(function (p) { return s.votes[p.id] !== undefined; }).length;
      refs.choices.appendChild(h('p', 'mp-wait', 'Vote (' + voted + ' of ' + voters.length + ' voted).' + (isNarrator ? ' You can lock in an option at any time.' : '')));
    } else if (decider !== you) {
      refs.choices.appendChild(h('p', 'mp-wait', nameOf(room, decider) + ' chooses.'));
    }

    var list = h('ul', 'mp-options');
    refs.choices.appendChild(list);
    s.choices.forEach(function (c, i) {
      var row = h('li', 'mp-choice' + (voting && s.votes[you] === i ? ' voted' : ''));
      var label = c.label + (voting ? '  [' + tally(s, i) + ']' : '');
      if (voting) {
        var vb = button(label, function () { MPNet.send({ type: 'vote', seq: s.seq, index: i }); });
        row.appendChild(vb);
        if (!first) first = vb;
        if (isNarrator) row.appendChild(button('Lock in', function () { MPNet.send({ type: 'choose', seq: s.seq, index: i }); }, 'btn small'));
      } else if (decider === you || (isNarrator && multi)) {
        var cb = button(c.label, function () { MPNet.send({ type: 'choose', seq: s.seq, index: i }); });
        row.appendChild(cb);
        if (!first && decider === you) first = cb;
      } else {
        row.className += ' static';
        row.appendChild(h('span', 'mp-option', c.label));
      }
      list.appendChild(row);
    });
    return first;
  }

  function renderPresence(room) {
    refs.presence.innerHTML = '';
    var s = room.scene;
    var reader = s && s.cursor < s.beats.length ? ownerOf(room, s.beats[s.cursor]) : null;
    room.players.forEach(function (p) {
      var li = h('li', (p.connected ? '' : 'off ') + (p.id === reader ? 'reading' : ''), p.name + (p.id === room.narratorId ? ' (narrator)' : ''));
      refs.presence.appendChild(li);
    });
  }

  var propSeq = null;
  var propActive = false;

  // Only whoever plays Beth handles the evidence; everyone else waits on the banner.
  function openProp(room, you) {
    var s = room.scene;
    if (!s || !s.prop || s.propDone || s.cursor < s.beats.length || room.paused || propSeq === room.code + s.seq) return;
    if (MPRoles.owner(room.assignments, 'beth', room.narratorId) !== you) return;
    propSeq = room.code + s.seq;
    var guest = you !== room.narratorId;
    if (guest) {
      if (room.state) Object.assign(State.data, room.state);
      State.useSlot('mp');
    }
    propActive = true;
    Props.open(s.prop.spec, function () {
      propActive = false;
      if (guest) State.useSlot('sp');
      MPNet.send({ type: 'propDone', seq: s.seq, state: State.data });
    });
  }

  function leaveRoom() { MPLobby.leave(); MPNet.clearSession(); UI.showTitle(); }

  function renderEnded(room) {
    if (!refs) build();
    refs.script.innerHTML = '';
    refs.controls.innerHTML = '';
    refs.choices.innerHTML = '';
    refs.presence.innerHTML = '';
    refs.cards.classList.add('hidden');
    refs.banner.classList.add('hidden');
    refs.roleLine.textContent = '';
    refs.choices.appendChild(h('p', 'plain', 'The story has ended. Thanks for playing.'));
    refs.choices.appendChild(button('Return to title', leaveRoom));
    UI.showScreen('screen-mp-game');
    if (scoreShownFor !== room.code && room.state) {
      scoreShownFor = room.code;
      Score.show(room.state, { label: 'Done' });
    }
  }

  function openSettings() {
    if (!settingsDlg) {
      settingsDlg = h('dialog', 'mp-settings');
      settingsDlg.setAttribute('aria-label', 'Game settings');
      document.body.appendChild(settingsDlg);
    }
    fillSettings();
    if (!settingsDlg.open) settingsDlg.showModal();
  }

  function labelled(text, control) {
    var l = h('label', 'mp-field');
    l.appendChild(h('span', null, text));
    l.appendChild(control);
    return l;
  }

  function selectOf(options, value, onChange) {
    var sel = h('select');
    options.forEach(function (o) {
      var opt = h('option', null, o[1]);
      opt.value = o[0];
      if (String(o[0]) === String(value)) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function () { onChange(sel.value); });
    return sel;
  }

  function fillSettings() {
    if (!settingsDlg || !last) return;
    var room = last.room;
    var scroll = settingsDlg.scrollTop;
    settingsDlg.innerHTML = '';
    settingsDlg.appendChild(h('h2', null, 'Game settings'));
    settingsDlg.appendChild(labelled('Who makes story choices', selectOf([['narrator', 'The narrator'], ['vote', 'Everyone votes'], ['beth', 'Whoever plays Beth']], room.setup.chooser, function (v) {
      MPNet.send({ type: 'settings', settings: { chooser: v } });
    })));
    settingsDlg.appendChild(labelled('Pace of lines the game reads', selectOf([['fast', 'Fast'], ['normal', 'Normal'], ['slow', 'Slow']], room.setup.speed || 'normal', function (v) {
      MPNet.send({ type: 'settings', settings: { speed: v } });
    })));
    settingsDlg.appendChild(h('h3', null, 'Who plays whom'));
    var pool = MPRoles.pool(room.players, room.narratorId, room.setup.narratorPlays);
    var opts = [['', 'The game plays this role']].concat(pool.map(function (p) { return [p.id, p.name]; }));
    window.GAME.roles.forEach(function (r) {
      settingsDlg.appendChild(labelled(r.name, selectOf(opts, room.assignments[r.id] || '', function (v) {
        MPNet.send({ type: 'assign', role: r.id, playerId: v || null });
      })));
    });
    var form = h('form');
    form.method = 'dialog';
    var close = h('button', 'btn', 'Close');
    close.type = 'submit';
    form.appendChild(close);
    settingsDlg.appendChild(form);
    settingsDlg.scrollTop = scroll;
  }

  var FACE_ASPECT = 1122 / 768;
  var OVAL_ASPECT = 1.25;

  // Centres the face in the oval by working out the background offset for the chosen zoom.
  function faceStyle(face) {
    var f = face || { x: 0.5, y: 0.2, z: 1.3 };
    var px = f.z === 1 ? 50 : (0.5 - f.x * f.z) / (1 - f.z) * 100;
    var py = (OVAL_ASPECT / 2 - f.y * f.z * FACE_ASPECT) / (OVAL_ASPECT - f.z * FACE_ASPECT) * 100;
    function clamp(v) { return Math.max(0, Math.min(100, v)); }
    return { size: (f.z * 100) + '% auto', pos: clamp(px) + '% ' + clamp(py) + '%' };
  }

  function section(title, items) {
    var box = h('div', 'card-sec');
    box.appendChild(h('h4', null, title));
    if (Array.isArray(items)) {
      var ul = h('ul');
      items.forEach(function (t) { ul.appendChild(h('li', null, t)); });
      box.appendChild(ul);
    } else box.appendChild(h('p', null, items));
    return box;
  }

  function buildCard(role) {
    var c = window.GAME.characters[role.id] || {};
    var k = (window.GAME.cards || {})[role.id] || {};
    var card = h('article', 'role-card');
    card.dataset.role = role.id;
    var head = h('div', 'role-head');
    var oval = h('div', 'role-oval');
    oval.setAttribute('role', 'img');
    oval.setAttribute('aria-label', 'Portrait of ' + role.name);
    if (Stage.hasPortrait(role.id)) {
      var fs = faceStyle(k.face);
      oval.style.backgroundImage = 'url(assets/portraits/' + role.id + '.png)';
      oval.style.backgroundSize = fs.size;
      oval.style.backgroundPosition = fs.pos;
    } else {
      oval.classList.add('blank');
      oval.appendChild(h('span', null, role.name.replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase()));
    }
    head.appendChild(oval);
    var who = h('div', 'role-who');
    who.appendChild(h('h3', null, role.name + (c.age ? ', ' + c.age : '')));
    who.appendChild(h('p', null, k.title || c.role || 'Minor role'));
    head.appendChild(who);
    card.appendChild(head);
    if (c.summary) card.appendChild(h('p', 'role-summary', c.summary));
    var more = h('details', 'role-more');
    more.appendChild(h('summary', null, 'How to play them'));
    if (k.personality) more.appendChild(section('Personality', k.personality));
    if (k.voice) more.appendChild(section('Voice', k.voice));
    if (k.wants) more.appendChild(section('Wants', k.wants));
    if (k.fears) more.appendChild(section('Fears', k.fears));
    if (k.ties) more.appendChild(section('Relationships', k.ties));
    if (k.tips) more.appendChild(section('Acting tips', k.tips));
    if (k.secret) {
      var secret = section('Secret (only you can see this)', k.secret);
      secret.classList.add('card-secret');
      more.appendChild(secret);
    }
    card.appendChild(more);
    return card;
  }

  function renderCards(room, you, beat) {
    var roles = myRoles(room, you);
    var key = roles.map(function (r) { return r.id; }).join(',');
    refs.cards.classList.toggle('hidden', !roles.length);
    if (key !== cardKey) {
      cardKey = key;
      refs.cards.innerHTML = '';
      if (!roles.length) return;
      var track = h('div', 'cards-track');
      track.setAttribute('role', 'group');
      track.setAttribute('aria-label', 'Your characters');
      track.tabIndex = 0;
      roles.forEach(function (r) { track.appendChild(buildCard(r)); });
      refs.cards.appendChild(track);
      if (roles.length > 1) {
        var nav = h('div', 'cards-nav');
        var prev = button('\u2039', function () { step(track, -1); }, 'btn small');
        prev.setAttribute('aria-label', 'Previous character');
        var next = button('\u203a', function () { step(track, 1); }, 'btn small');
        next.setAttribute('aria-label', 'Next character');
        var dots = h('div', 'cards-dots');
        roles.forEach(function (r, i) {
          var d = h('button', 'cards-dot');
          d.type = 'button';
          d.setAttribute('aria-label', 'Show ' + r.name);
          d.addEventListener('click', function () { goTo(track, i); });
          dots.appendChild(d);
        });
        nav.appendChild(prev);
        nav.appendChild(dots);
        nav.appendChild(next);
        refs.cards.appendChild(nav);
        track.addEventListener('scroll', function () { markDots(track, dots); });
        markDots(track, dots);
      }
    }
    var track2 = refs.cards.querySelector('.cards-track');
    if (!track2) return;
    var speaking = beat ? (beat.who && beat.who !== 'narrator' ? beat.who : 'narrator') : null;
    var changed = false;
    Array.prototype.forEach.call(track2.children, function (card, i) {
      var on = !!beat && card.dataset.role === speaking && ownerOf(room, beat) === you;
      card.classList.toggle('reading', on);
      if (on && cardSpeaking !== card.dataset.role + ':' + room.scene.seq + ':' + room.scene.cursor) {
        cardSpeaking = card.dataset.role + ':' + room.scene.seq + ':' + room.scene.cursor;
        changed = i;
      }
    });
    if (changed !== false) goTo(track2, changed);
  }

  var cardSpeaking = '';

  function goTo(track, i) {
    var card = track.children[i];
    if (card) track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  }

  function currentIndex(track) {
    var best = 0;
    var dist = Infinity;
    Array.prototype.forEach.call(track.children, function (c, i) {
      var d = Math.abs(c.offsetLeft - track.offsetLeft - track.scrollLeft);
      if (d < dist) { dist = d; best = i; }
    });
    return best;
  }

  function step(track, dir) {
    goTo(track, Math.max(0, Math.min(track.children.length - 1, currentIndex(track) + dir)));
  }

  function markDots(track, dots) {
    var at = currentIndex(track);
    Array.prototype.forEach.call(dots.children, function (d, i) {
      d.classList.toggle('on', i === at);
      if (i === at) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
    });
  }

  function render(room, you) {
    if (last && last.room.code !== room.code) lastKey = '';
    last = { room: room, you: you };
    if (room.phase === 'ended') { renderEnded(room); return; }
    if (!refs) build();
    var isNarrator = you === room.narratorId;
    var s = room.scene;

    if (!isNarrator && room.state && !propActive) Object.assign(State.data, room.state);

    var banner = '';
    if (offline) banner = 'Connection lost. Reconnecting...';
    else if (room.paused) banner = 'The narrator is offline. The story is paused until they return.';
    refs.banner.textContent = banner;
    refs.banner.classList.toggle('hidden', !banner);
    refs.banner.setAttribute('role', 'status');

    if (!s) {
      refs.where.textContent = '';
      refs.clock.textContent = '';
      refs.script.innerHTML = '';
      refs.controls.innerHTML = '';
      refs.choices.innerHTML = '';
      refs.roleLine.textContent = '';
      renderTools(room, you);
      renderCards(room, you, null);
      refs.controls.appendChild(h('p', 'mp-wait', 'Waiting for the narrator to begin...'));
      renderPresence(room);
      UI.showScreen('screen-mp-game');
      return;
    }

    refs.where.textContent = s.place;
    refs.clock.textContent = s.clock;
    if (s.bg) { refs.bg.classList.remove('hidden'); refs.bg.src = 'assets/backdrops/' + s.bg + '.png'; } else refs.bg.classList.add('hidden');

    var mine = myRoles(room, you);
    var line = mine.length ? '' : 'You have no character roles.';
    if (isNarrator) line = 'You are the narrator.' + (mine.length ? '' : ' You only narrate.');
    refs.roleLine.textContent = line;
    refs.roleLine.classList.toggle('hidden', !line);
    renderTools(room, you);
    renderCards(room, you, s.beats[s.cursor]);
    if (settingsDlg && settingsDlg.open) fillSettings();

    var cur = renderScript(room, you);
    var primary = renderControls(room, you);
    var choiceFocus = renderChoices(room, you);
    renderPresence(room);
    openProp(room, you);

    var key = s.seq + ':' + s.cursor + ':' + (s.chosen === null ? 'o' : 'c');
    if (key !== lastKey) {
      lastKey = key;
      var beat = s.beats[s.cursor];
      refs.live.textContent = beat ? speakerLabel(beat) + ': ' + beat.text : 'Choices are open.';
      if (cur) cur.scrollIntoView({ block: 'center', behavior: 'smooth' });
      var focusEl = choiceFocus || primary;
      if (focusEl && !room.paused) focusEl.focus({ preventScroll: true });
    }
    UI.showScreen('screen-mp-game');
  }

  document.addEventListener('keydown', function (ev) {
    if (!last || root.classList.contains('hidden') || document.querySelector('dialog[open]')) return;
    if (ev.key !== ' ' && ev.key !== 'Enter') return;
    var a = document.activeElement;
    if (a && a !== document.body) return;
    if (canAdvance(last.room, last.you)) { ev.preventDefault(); advance(last.room); }
  });

  MPNet.listen(function (msg) {
    if (msg.type === 'room' && msg.room.phase !== 'lobby') { offline = false; render(msg.room, msg.you); }
    else if (msg.type === '_offline') { offline = true; if (last && last.room.phase !== 'lobby') render(last.room, last.you); }
    else if (msg.type === '_online') offline = false;
  });

  window.MPGame = { render: render };
})();
