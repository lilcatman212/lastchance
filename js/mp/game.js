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
    bar.appendChild(place);
    toolKey = '';
    cardKey = '';

    refs = {
      clock: clock, where: where,
      banner: h('p', 'mp-banner hidden'),
      bg: h('img', 'mp-bg hidden'),
      cards: h('section', 'mp-cards'),
      cardsDlg: h('dialog', 'mp-sheet'),
      detail: h('dialog', 'mp-sheet'),
      roleLine: h('p', 'mp-roleline'),
      script: h('ol', 'mp-script'),
      live: h('div', 'sr-only'),
      choices: h('div', 'mp-choices'),
      presence: h('ul', 'mp-presence'),
      vote: h('section', 'mp-vote'),
      pause: h('div', 'mp-pause hidden'),
      jump: h('button', 'mp-jump hidden'),
      leaveDlg: h('dialog', 'mp-sheet'),
      nav: h('nav', 'mp-nav'),
      navStatus: h('p', 'nav-status'),
      navOverride: h('div', 'nav-override'),
      navLeft: h('div', 'nav-side'),
      navRight: h('div', 'nav-side'),
      navGo: h('button', 'nav-go'),
      navCap: h('span', 'nav-cap')
    };
    buildNavShell();
    refs.cardsDlg.setAttribute('aria-label', 'Your characters');
    refs.cardsDlg.appendChild(h('h2', null, 'Your characters'));
    refs.cardsDlg.appendChild(refs.cards);
    refs.cardsDlg.appendChild(closeButton());
    refs.detail.setAttribute('aria-label', 'How to play this character');
    refs.pause.setAttribute('role', 'status');
    refs.pause.setAttribute('aria-live', 'polite');
    refs.jump.type = 'button';
    refs.jump.textContent = 'Jump to latest';
    refs.jump.addEventListener('click', function () { stick = true; followScript(refs.script.querySelector('.current'), false); });
    refs.script.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    refs.leaveDlg.setAttribute('aria-label', 'Leave the game');
    refs.leaveDlg.appendChild(h('h2', null, 'Leave the game?'));
    refs.leaveDlg.appendChild(h('p', 'vote-sub', 'The game will play your characters from now on, and you will not be able to come back to this game.'));
    var leaveRow = h('div', 'sheet-actions');
    leaveRow.appendChild(button('Stay', function () { refs.leaveDlg.close(); }, 'btn'));
    leaveRow.appendChild(button('Leave the game', doLeave, 'btn danger'));
    refs.leaveDlg.appendChild(leaveRow);
    refs.bg.alt = '';
    refs.bg.addEventListener('error', function () { this.classList.add('hidden'); });
    refs.live.setAttribute('aria-live', 'polite');
    refs.live.setAttribute('role', 'status');
    refs.vote.setAttribute('aria-live', 'polite');
    refs.vote.setAttribute('aria-label', 'Choose what happens next');
    [bar, refs.banner, refs.bg, refs.roleLine, refs.script, refs.live, refs.choices, refs.presence, refs.cardsDlg, refs.detail, refs.leaveDlg, refs.vote, refs.jump, refs.pause, refs.nav].forEach(function (n) { root.appendChild(n); });
  }

  var ICONS = {
    cards: '<path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm-3 3v12m16-12v12"/>',
    journal: '<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6zM6 3v18M10 8h5M10 12h5"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6m2 3c2 .7 3 2.5 3 6"/>',
    settings: '<path d="M4 7h10m4 0h2M4 17h4m4 0h8M14 4v6m-6 4v6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    leave: '<path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M16 8l4 4-4 4M20 12H9"/>',
    go: '<path d="M9 5l7 7-7 7"/>'
  };

  function icon(name) {
    var wrap = h('span', 'nav-ico');
    wrap.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
    return wrap;
  }

  function buildNavShell() {
    refs.nav.setAttribute('aria-label', 'Game controls');
    var top = h('div', 'nav-top');
    top.appendChild(refs.navStatus);
    top.appendChild(refs.navOverride);
    var row = h('div', 'nav-row');
    var mid = h('div', 'nav-mid');
    refs.navGo.type = 'button';
    refs.navGo.appendChild(icon('go'));
    refs.navGo.addEventListener('click', function () { if (last) press(last.room, last.you); });
    mid.appendChild(refs.navGo);
    mid.appendChild(refs.navCap);
    row.appendChild(refs.navLeft);
    row.appendChild(mid);
    row.appendChild(refs.navRight);
    refs.nav.appendChild(top);
    refs.nav.appendChild(row);
  }

  var toolKey = '';
  var cardKey = '';
  var scoreShownFor = null;
  var settingsDlg = null;

  function tab(name, label, onClick, badge) {
    var b = h('button', 'nav-tab');
    b.type = 'button';
    b.appendChild(icon(name));
    b.appendChild(h('span', 'nav-label', label));
    if (badge) b.appendChild(h('i', 'nav-badge', String(badge)));
    b.addEventListener('click', onClick);
    return b;
  }

  function renderTabs(room, you) {
    var isNarrator = you === room.narratorId;
    var isLead = MPRoles.owner(room.assignments, leadRole(room), room.narratorId) === you;
    var roles = myRoles(room, you);
    var key = (isNarrator ? 'n' : 'p') + (isLead ? 'b' : '') + roles.length;
    if (key === toolKey) return;
    toolKey = key;
    var tabs = [];
    if (roles.length) tabs.push(tab('cards', 'Cards', openCards, roles.length > 1 ? roles.length : 0));
    tabs.push(tab('journal', 'Journal', function () { UI.openJournal(myRoles(room, you).map(function (r) { return r.id; })); }));
    if (isLead) tabs.push(tab('people', 'People', function () { UI.openPeople(); }));
    if (!isNarrator) tabs.push(tab('leave', 'Leave', openLeave));
    if (isNarrator) {
      tabs.push(tab('settings', 'Settings', openSettings));
      tabs.push(tab('menu', 'Menu', function () { document.getElementById('dlg-menu').showModal(); }));
    }
    refs.navLeft.innerHTML = '';
    refs.navRight.innerHTML = '';
    var split = Math.ceil(tabs.length / 2);
    tabs.forEach(function (t, i) { (i < split ? refs.navLeft : refs.navRight).appendChild(t); });
  }

  function openCards() {
    if (!refs.cardsDlg.open) refs.cardsDlg.showModal();
  }

  function closeButton(dlg, label) {
    var form = h('form');
    form.method = 'dialog';
    var b = h('button', 'btn sheet-close', label || 'Close');
    b.type = 'submit';
    form.appendChild(b);
    return form;
  }

  // The story can hand the lead to another character mid-game; the narrator's state records who.
  function leadRole(room) {
    return (room && room.state && room.state.lead) || (window.GAME.meta && window.GAME.meta.protagonist) || '';
  }

  function leadName(room) { return Stage.nameOf(leadRole(room)); }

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
    if (s.forceVote && !s.final && s.choices.length > 1) return null;
    if (s.final || s.choices.length < 2 || room.setup.chooser === 'narrator') return room.narratorId;
    if (room.setup.chooser === 'lead') return MPRoles.owner(room.assignments, leadRole(room), room.narratorId);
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

  // One way forward and nothing to decide: no sheet, the nav button moves the story on.
  function isSingle(s) {
    return !!s && s.choices.length === 1 && !s.prop && !s.final && !s.choiceOwner && !s.collect;
  }

  function canMoveOn(room, you) {
    var s = room.scene;
    return !!s && !room.paused && s.chosen === null && s.cursor >= s.beats.length && isSingle(s) && you === room.narratorId;
  }

  function press(room, you) {
    if (canAdvance(room, you)) advance(room);
    else if (canMoveOn(room, you)) MPNet.send({ type: 'choose', seq: room.scene.seq, index: 0 });
  }

  /* ---------- leaving, scrolling and buzzing ---------- */

  function openLeave() {
    if (!refs.leaveDlg.open) refs.leaveDlg.showModal();
  }

  // The server hands this player's characters to the game; the socket then closes behind the message.
  function doLeave() {
    MPNet.send({ type: 'leave' });
    refs.leaveDlg.close();
    setTimeout(leaveRoom, 150);
  }

  var stick = true;
  var quiet = false;

  function atBottom() {
    var el = refs.script;
    var nested = el.scrollHeight > el.clientHeight + 4 && getComputedStyle(el).overflowY === 'auto';
    if (nested) return el.scrollHeight - el.scrollTop - el.clientHeight < 140;
    return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 260;
  }

  // Following the story is automatic until the reader scrolls back; then they are left alone and offered a way down.
  function onScroll() {
    if (quiet || !refs) return;
    stick = atBottom();
    if (stick) refs.jump.classList.add('hidden');
  }

  function followScript(cur, changed) {
    var target = cur || refs.script.lastElementChild;
    if (!target) return;
    if (stick) {
      quiet = true;
      target.scrollIntoView({ block: cur ? 'center' : 'end', behavior: 'smooth' });
      setTimeout(function () { quiet = false; }, 700);
      refs.jump.classList.add('hidden');
    } else if (changed) {
      refs.jump.classList.remove('hidden');
    }
  }

  function buzz(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) { /* not every phone can vibrate */ }
  }

  var buzzedTurn = '';
  var seenPrivate = {};

  // The phone buzzes for the reader whose turn it is, for a private note that has just arrived, and when a decision opens for them.
  function cues(room, you) {
    var s = room.scene;
    if (!s || room.paused) return;
    var k = s.seq + ':' + s.cursor;
    if (s.cursor < s.beats.length && ownerOf(room, s.beats[s.cursor]) === you && k !== buzzedTurn) {
      buzzedTurn = k;
      buzz(180);
    }
    var seen = seenPrivate[s.seq];
    if (seen === undefined) seen = seenPrivate[s.seq] = s.cursor > 0 ? s.cursor : 0;
    for (var i = seen; i < s.cursor; i++) {
      if (s.beats[i] && s.beats[i].only && !s.beats[i].hidden) { buzz([90, 70, 90]); break; }
    }
    seenPrivate[s.seq] = Math.max(seen, s.cursor);
  }

  function lastPrivate(s) {
    for (var i = s.beats.length - 1; i >= 0; i--) {
      if (s.beats[i].only && !s.beats[i].hidden) return s.beats[i].text;
    }
    return '';
  }

  // Shown to everyone but the person deciding, so nobody can read the room for who it is.
  function renderPause(room, you) {
    var s = room.scene;
    var show = false;
    var text = 'Someone is making a decision.';
    if (s && !room.paused && s.cursor >= s.beats.length && s.chosen === null) {
      if (s.secretChoice) show = true;
      else if (s.collect && !s.collected && s.collectors.indexOf(you) === -1) { show = true; text = 'Some players are answering privately.'; }
    }
    refs.pause.classList.toggle('hidden', !show);
    if (!show) return;
    refs.pause.innerHTML = '';
    refs.pause.appendChild(h('h2', null, 'Please pause'));
    refs.pause.appendChild(h('p', null, text));
    refs.pause.appendChild(h('p', 'mp-pause-sub', 'Look up from your phone. The story carries on in a moment.'));
    if (you === room.narratorId && s.secretChoice && s.ownerIsPlayer) {
      refs.pause.appendChild(button('Push it along', function () { MPNet.send({ type: 'push', seq: s.seq }); }, 'nav-pill'));
    }
    refs.jump.classList.add('hidden');
  }

  function renderScript(room, you) {
    var s = room.scene;
    var end = turnEnd(room);
    refs.script.innerHTML = '';
    var marked = false;
    s.beats.forEach(function (b, i) {
      // What this player cannot read collapses into one neutral line, so nobody can tell how many secrets went out or to whom.
      if (b.hidden) {
        if (i < s.cursor && !marked) { refs.script.appendChild(h('li', 'mp-marker', 'A private note was delivered')); marked = true; }
        return;
      }
      marked = false;
      var owner = ownerOf(room, b);
      var state = i < s.cursor ? 'past' : i < end ? 'current' : 'future';
      var li = h('li', 'mp-line ' + state + (owner === you ? ' mine' : '') + (b.type === 'narr' && !b.who ? ' narr' : '') + (b.only ? ' secret' : ''));
      var tag = b.only ? ' \u00b7 only you' : '';
      var who = h('span', 'mp-who', speakerLabel(b) + ' \u00b7 ' + nameOf(room, owner) + tag);
      li.appendChild(who);
      li.appendChild(h('p', null, b.text));
      if (i === s.cursor) li.setAttribute('aria-current', 'true');
      refs.script.appendChild(li);
    });
    var cur = refs.script.querySelector('.current');
    return cur;
  }

  // The centre button sits where the thumb rests; it is live only for the reader of the current turn.
  function renderGo(room, you) {
    var s = room.scene;
    var go = refs.navGo;
    var enabled = false;
    var cap = 'Wait';
    var status = '';
    refs.navOverride.innerHTML = '';
    if (!s) {
      status = 'Waiting for the narrator to begin\u2026';
    } else if (room.paused) {
      status = 'Paused. The narrator is offline.';
    } else if (s.cursor >= s.beats.length && isSingle(s) && s.chosen === null) {
      if (you === room.narratorId) { enabled = true; cap = 'Continue'; status = 'Move the story on'; }
      else status = nameOf(room, room.narratorId) + ' moves the story on\u2026';
    } else if (s.cursor >= s.beats.length) {
      cap = 'Options';
      status = s.prop ? '' : s.chosen !== null ? 'Moving on\u2026'
        : s.collect ? (s.collectors.indexOf(you) !== -1 && !(s.picks && s.picks[you]) ? 'Make your pick' : 'Waiting for everyone to answer\u2026')
        : s.secretChoice ? 'Someone is making a decision\u2026'
        : s.choiceOwner && room.assignments[s.choiceOwner] !== you ? Stage.nameOf(s.choiceOwner) + ' is deciding\u2026' : 'Choose what happens next';
    } else {
      var beat = s.beats[s.cursor];
      var owner = ownerOf(room, beat);
      var lastTurn = turnEnd(room) >= s.beats.length;
      var isNarrator = you === room.narratorId;
      if (owner === you) {
        enabled = true;
        cap = 'Continue';
        status = 'Your line: ' + speakerLabel(beat);
      } else {
        var who = owner === 'game' ? 'The game' : nameOf(room, owner);
        status = who + ' is reading\u2026';
        if (isNarrator && owner !== 'game') {
          refs.navOverride.appendChild(button('Continue for ' + who, function () { advance(room); }, 'nav-pill'));
        }
      }
      if (isNarrator && !lastTurn) {
        refs.navOverride.appendChild(button(isSingle(s) ? 'Skip ahead' : 'Skip to options', function () { MPNet.send({ type: 'skip', seq: s.seq }); }, 'nav-pill'));
      }
    }
    go.disabled = !enabled;
    go.classList.toggle('ready', enabled);
    go.setAttribute('aria-label', cap + (status ? '. ' + status : ''));
    refs.navCap.textContent = cap;
    refs.navStatus.textContent = status;
    return enabled ? go : null;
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
    var open = s.cursor >= s.beats.length;

    if (s.prop) {
      if (s.cursor < s.beats.length) return null;
      var examiner = MPRoles.owner(room.assignments, leadRole(room), room.narratorId);
      refs.choices.appendChild(h('p', 'mp-wait', s.propDone ? 'The story continues...' : examiner === you
        ? 'Examine ' + s.prop.label + ' on your device. The story continues when you put it down.'
        : nameOf(room, examiner) + ' is examining ' + s.prop.label + '. You can look too while you wait.'));
      if (!s.propDone && examiner !== you) {
        refs.choices.appendChild(button('Look at ' + s.prop.label, function () { UI.lookAt(s.prop.spec); }, 'btn'));
      }
      return null;
    }

    if (!s.choices.length) return null;

    if (s.chosen !== null) {
      refs.choices.appendChild(h('p', 'mp-wait', 'Chosen: ' + s.choices[s.chosen].label));
      return null;
    }

    // Options stay listed while the scene plays; the vote sheet takes over once every line has been read.
    if (!open && s.choices.length > 1 && !s.choiceOwner) {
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

  function voteShows(room, you) {
    var s = room.scene;
    if (!s || s.prop || !s.choices.length || s.chosen !== null) return false;
    if (s.cursor < s.beats.length) return false;
    // Hidden decisions show everyone else a pause screen instead of a sheet.
    if (s.secretChoice) return false;
    if (s.collect) return s.collectors.indexOf(you) !== -1;
    // Everyone sees a character's own decision happening; only that character's player gets the options.
    if (s.choiceOwner) return true;
    return !isSingle(s);
  }

  // Everyone named answers privately at the same time; nobody sees another player's pick.
  function renderCollect(room, you, sheet, was) {
    var s = room.scene;
    var c = s.collect;
    var inRound = s.collectors.indexOf(you) !== -1;
    var mine = (s.picks && s.picks[you]) || [];
    var answered = s.pickedBy.filter(function (id) { return s.collectors.indexOf(id) !== -1; }).length;
    sheet.appendChild(h('h3', 'vote-title', inRound ? (c.prompt || 'Make your pick') : 'Waiting for the others'));
    sheet.appendChild(h('p', 'vote-sub', (inRound ? 'Only you can see your answer. ' + (c.max > 1 ? 'Pick up to ' + c.max + '. ' : '') : 'This one is not yours to answer. ')
      + answered + ' of ' + s.collectors.length + ' answered.'));
    var first = null;
    if (inRound) {
      var list = h('ul', 'vote-list');
      c.options.forEach(function (o) {
        var li = h('li', 'vote-row');
        var picked = mine.indexOf(o.id) !== -1;
        var opt = h('button', 'vote-opt' + (picked ? ' mine' : ''));
        opt.type = 'button';
        opt.setAttribute('aria-pressed', picked ? 'true' : 'false');
        opt.appendChild(h('span', 'vote-label', o.label));
        opt.addEventListener('click', function () {
          var next = c.max === 1 ? [o.id] : picked ? mine.filter(function (x) { return x !== o.id; }) : mine.concat(o.id).slice(-c.max);
          if (next.length) MPNet.send({ type: 'pick', seq: s.seq, ids: next });
        });
        li.appendChild(opt);
        if (!first) first = opt;
        list.appendChild(li);
      });
      sheet.appendChild(list);
    }
    sheet.removeAttribute('inert');
    sheet.classList.add('open');
    return was ? null : first;
  }

  function renderOwned(room, you, sheet, was) {
    var s = room.scene;
    var ownerPlayer = room.assignments[s.choiceOwner];
    var mine = ownerPlayer === you;
    var who = Stage.nameOf(s.choiceOwner);
    var isNarrator = you === room.narratorId;
    sheet.appendChild(h('h3', 'vote-title', mine ? (s.choiceVisible ? 'This one is yours to make' : 'This one is yours alone') : who + ' is deciding\u2026'));
    sheet.appendChild(h('p', 'vote-sub', mine ? (s.choiceVisible ? 'Everyone can see the options, but only you decide.' : 'Nobody else can see these options.')
      : ownerPlayer ? (s.choiceVisible ? 'Only ' + who + ' chooses.' : 'This is ' + who + '\u2019s decision. Nobody else can see the options.') : 'Nobody is playing ' + who + ', so the game decides at random.'));
    var first = null;
    var note = mine ? lastPrivate(s) : '';
    if (note) sheet.appendChild(h('p', 'vote-note', note));
    if (mine && !was) buzz([200, 80, 200]);
    if (mine || s.choiceVisible) {
      var list = h('ul', 'vote-list');
      s.choices.forEach(function (c, i) {
        var li = h('li', 'vote-row');
        var opt = h('button', 'vote-opt');
        opt.type = 'button';
        opt.disabled = !mine;
        opt.appendChild(h('span', 'vote-label', c.label));
        opt.addEventListener('click', function () { MPNet.send({ type: 'choose', seq: s.seq, index: i }); });
        li.appendChild(opt);
        if (!first) first = opt;
        list.appendChild(li);
      });
      sheet.appendChild(list);
    }
    if (!mine && isNarrator && ownerPlayer) {
      sheet.appendChild(button('Push it along', function () { MPNet.send({ type: 'push', seq: s.seq }); }, 'nav-pill'));
    }
    sheet.removeAttribute('inert');
    sheet.classList.add('open');
    return was ? null : first;
  }

  function renderVote(room, you) {
    var s = room.scene;
    var show = !!s && voteShows(room, you);
    var sheet = refs.vote;
    var was = sheet.classList.contains('open');
    if (show) {
      var isNarrator = you === room.narratorId;
      var multi = s.choices.length > 1;
      var decider = deciderId(room);
      var voting = (room.setup.chooser === 'vote' || s.forceVote) && multi && !s.final;
      var first = null;
      sheet.innerHTML = '';
      sheet.appendChild(h('div', 'vote-grip'));
      if (s.collect) return renderCollect(room, you, sheet, was);
      if (s.choiceOwner) return renderOwned(room, you, sheet, was);
      sheet.appendChild(h('h3', 'vote-title', s.final ? 'The story is over' : 'What should you do?'));
      var sub = '';
      var voters = room.players.filter(function (p) { return p.connected; });
      var voted = voters.filter(function (p) { return s.votes[p.id] !== undefined; });
      if (voting) {
        var first1 = s.votes[voted[0] && voted[0].id];
        var split = voted.length === voters.length && voted.some(function (p) { return s.votes[p.id] !== first1; });
        sub = split ? 'Votes do not match. Tap your pick again to undo it, then agree on one.'
          : voted.length + ' of ' + voters.length + ' voted. Everyone must pick the same option.';
      } else if (s.final) sub = decider === you ? 'Decide what happens next.' : nameOf(room, decider) + ' decides what happens next.';
      else if (decider !== you) sub = nameOf(room, decider) + ' is choosing\u2026';
      sheet.appendChild(h('p', 'vote-sub', sub));
      var list = h('ul', 'vote-list');
      s.choices.forEach(function (c, i) {
        var li = h('li', 'vote-row');
        var mine = s.votes[you] === i;
        var n = tally(s, i);
        var canTap = voting || decider === you || (isNarrator && multi);
        var opt = h('button', 'vote-opt' + (mine ? ' mine' : '') + (n ? ' has' : ''));
        opt.type = 'button';
        opt.disabled = !canTap;
        opt.appendChild(h('span', 'vote-label', c.label));
        if (voting) {
          var meter = h('span', 'vote-meter');
          var fill = h('i');
          fill.style.width = (voters.length ? Math.round(100 * n / voters.length) : 0) + '%';
          meter.appendChild(fill);
          opt.appendChild(meter);
          opt.appendChild(h('span', 'vote-count', n + ' of ' + voters.length));
          opt.setAttribute('aria-pressed', mine ? 'true' : 'false');
        }
        opt.addEventListener('click', function () {
          MPNet.send({ type: voting ? 'vote' : 'choose', seq: s.seq, index: i });
        });
        li.appendChild(opt);
        if (voting && isNarrator) {
          li.appendChild(button('Decide for the group', function () { MPNet.send({ type: 'choose', seq: s.seq, index: i }); }, 'nav-pill'));
        }
        if (!first && canTap) first = opt;
        list.appendChild(li);
      });
      sheet.appendChild(list);
      sheet.removeAttribute('inert');
      sheet.classList.add('open');
      return was ? null : first;
    }
    sheet.classList.remove('open');
    sheet.setAttribute('inert', '');
    return null;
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

  // Only whoever plays the protagonist handles the evidence; everyone else waits on the banner.
  function openProp(room, you) {
    var s = room.scene;
    if (!s || !s.prop || s.propDone || s.cursor < s.beats.length || room.paused || propSeq === room.code + s.seq) return;
    if (MPRoles.owner(room.assignments, leadRole(room), room.narratorId) !== you) return;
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
    refs.choices.innerHTML = '';
    refs.presence.innerHTML = '';
    refs.nav.classList.add('hidden');
    refs.vote.classList.remove('open');
    refs.vote.setAttribute('inert', '');
    if (refs.cardsDlg.open) refs.cardsDlg.close();
    if (refs.detail.open) refs.detail.close();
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
    settingsDlg.appendChild(labelled('Who makes story choices', selectOf([['narrator', 'The narrator'], ['vote', 'Everyone votes'], ['lead', 'Whoever plays ' + leadName(room)]], room.setup.chooser, function (v) {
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
      oval.style.backgroundImage = 'url(' + Story.asset('portraits', role.id) + ')';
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
    card.appendChild(button('How to play them', function () { openDetail(role); }, 'btn role-more'));
    return card;
  }

  function openDetail(role) {
    var c = window.GAME.characters[role.id] || {};
    var k = (window.GAME.cards || {})[role.id] || {};
    var d = refs.detail;
    d.innerHTML = '';
    d.appendChild(h('h2', null, role.name + (c.age ? ', ' + c.age : '')));
    d.appendChild(h('p', 'role-summary', k.title || c.role || ''));
    if (k.personality) d.appendChild(section('Personality', k.personality));
    if (k.voice) d.appendChild(section('Voice', k.voice));
    if (k.wants) d.appendChild(section('Wants', k.wants));
    if (k.fears) d.appendChild(section('Fears', k.fears));
    if (k.ties) d.appendChild(section('Relationships', k.ties));
    if (k.tips) d.appendChild(section('Acting tips', k.tips));
    if (k.secret) {
      var secret = section('Secret (only you can see this)', k.secret);
      secret.classList.add('card-secret');
      d.appendChild(secret);
    }
    d.appendChild(closeButton());
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }

  function renderCards(room, you, beat) {
    var roles = myRoles(room, you);
    var key = roles.map(function (r) { return r.id; }).join(',');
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
    refs.nav.classList.remove('hidden');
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
      refs.choices.innerHTML = '';
      refs.roleLine.textContent = '';
      renderTabs(room, you);
      renderCards(room, you, null);
      renderGo(room, you);
      renderVote(room, you);
      renderPresence(room);
      UI.showScreen('screen-mp-game');
      return;
    }

    refs.where.textContent = s.place;
    refs.clock.textContent = s.clock;
    if (s.bg) { refs.bg.classList.remove('hidden'); refs.bg.src = Story.asset('backdrops', s.bg); } else refs.bg.classList.add('hidden');

    var mine = myRoles(room, you);
    var line = mine.length ? '' : 'You have no character roles.';
    if (isNarrator) line = 'You are the narrator.' + (mine.length ? '' : ' You only narrate.');
    refs.roleLine.textContent = line;
    refs.roleLine.classList.toggle('hidden', !line);
    renderTabs(room, you);
    renderCards(room, you, s.beats[s.cursor]);
    if (settingsDlg && settingsDlg.open) fillSettings();

    var cur = renderScript(room, you);
    var primary = renderGo(room, you);
    renderChoices(room, you);
    var choiceFocus = renderVote(room, you);
    renderPause(room, you);
    cues(room, you);
    renderPresence(room);
    openProp(room, you);

    var key = s.seq + ':' + s.cursor + ':' + (s.chosen === null ? 'o' : 'c');
    if (key !== lastKey) {
      lastKey = key;
      if (refs.detail.open) refs.detail.close();
      var beat = s.beats[s.cursor];
      refs.live.textContent = beat ? (beat.hidden ? 'A private moment.' : speakerLabel(beat) + ': ' + beat.text) : 'Choices are open.';
      followScript(cur, true);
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
    if (canAdvance(last.room, last.you) || canMoveOn(last.room, last.you)) { ev.preventDefault(); press(last.room, last.you); }
  });

  MPNet.listen(function (msg) {
    if (msg.type === 'room' && msg.room.phase !== 'lobby') { offline = false; render(msg.room, msg.you); }
    else if (msg.type === '_offline') { offline = true; if (last && last.room.phase !== 'lobby') render(last.room, last.you); }
    else if (msg.type === '_online') offline = false;
  });

  window.MPGame = { render: render };
})();
