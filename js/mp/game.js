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
    [['Journal', function () { UI.openJournal(); }], ['People', function () { UI.openPeople(); }],
      ['Menu', function () { document.getElementById('dlg-menu').showModal(); }]].forEach(function (t) {
      tools.appendChild(button(t[0], t[1], 'tool'));
    });
    bar.appendChild(place);
    bar.appendChild(tools);

    refs = {
      clock: clock, where: where,
      banner: h('p', 'mp-banner hidden'),
      bg: h('img', 'mp-bg hidden'),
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
    [bar, refs.banner, refs.bg, refs.roleLine, refs.script, refs.live, refs.controls, refs.choices, refs.presence].forEach(function (n) { root.appendChild(n); });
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
    if (s.choices.length < 2 || room.setup.chooser === 'narrator') return room.narratorId;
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

  function reassignPicker(s, index) {
    var sel = h('select', 'mp-reassign');
    sel.setAttribute('aria-label', 'Reassign this line');
    var none = h('option', null, 'Reassign...');
    none.value = '';
    sel.appendChild(none);
    var nar = h('option', null, 'Narrator');
    nar.value = 'narrator';
    sel.appendChild(nar);
    window.GAME.roles.forEach(function (r) {
      var o = h('option', null, r.name);
      o.value = r.id;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () {
      if (sel.value) MPNet.send({ type: 'reassign', seq: s.seq, index: index, role: sel.value });
    });
    return sel;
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
      if (state === 'current' && you === room.narratorId) li.appendChild(reassignPicker(s, i));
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
        primary = button(lastTurn ? 'Done' : 'Done, next turn', function () { advance(room); });
        refs.controls.appendChild(primary);
      }
    } else {
      refs.controls.appendChild(h('p', 'mp-wait', owner === 'game'
        ? 'The game is playing ' + speakerLabel(beat) + '. It moves on by itself.'
        : nameOf(room, owner) + ' is reading.'));
      if (isNarrator && !optionsOpen) {
        primary = button('Skip this turn', function () { advance(room); });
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

    if (multi) refs.choices.appendChild(h('h3', 'mp-prompt', 'What should you do?'));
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

  function renderEnded() {
    if (!refs) build();
    refs.script.innerHTML = '';
    refs.controls.innerHTML = '';
    refs.choices.innerHTML = '';
    refs.presence.innerHTML = '';
    refs.banner.classList.add('hidden');
    refs.roleLine.textContent = '';
    refs.choices.appendChild(h('p', 'plain', 'The story has ended. Thanks for playing.'));
    refs.choices.appendChild(button('Return to title', function () { MPLobby.leave(); MPNet.clearSession(); UI.showTitle(); }));
    UI.showScreen('screen-mp-game');
  }

  function render(room, you) {
    if (last && last.room.code !== room.code) lastKey = '';
    last = { room: room, you: you };
    if (room.phase === 'ended') { renderEnded(); return; }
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
      refs.controls.appendChild(h('p', 'mp-wait', 'Waiting for the narrator to begin...'));
      renderPresence(room);
      UI.showScreen('screen-mp-game');
      return;
    }

    refs.where.textContent = s.place;
    refs.clock.textContent = s.clock;
    if (s.bg) { refs.bg.classList.remove('hidden'); refs.bg.src = 'assets/backdrops/' + s.bg + '.png'; } else refs.bg.classList.add('hidden');

    var mine = myRoles(room, you).map(function (r) { return r.name; });
    var line = mine.length ? 'You read: ' + mine.join(', ') + '.' : 'You have no character roles.';
    if (isNarrator) line = 'You are the narrator. ' + (mine.length ? 'You also read: ' + mine.join(', ') + '.' : 'You only narrate.');
    refs.roleLine.textContent = line;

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
