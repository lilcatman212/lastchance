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
      dash: h('section', 'mp-dash hidden'),
      welcome: h('dialog', 'mp-sheet mp-welcome'),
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
    [bar, refs.banner, refs.bg, refs.roleLine, refs.dash, refs.script, refs.live, refs.choices, refs.presence, refs.cardsDlg, refs.detail, refs.leaveDlg, refs.welcome, refs.vote, refs.jump, refs.pause, refs.nav].forEach(function (n) { root.appendChild(n); });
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
    var fresh = UI.journalNewCount(roles.map(function (r) { return r.id; }));
    var key = (isNarrator ? 'n' : 'p') + (isLead ? 'b' : '') + roles.length + ':' + fresh;
    if (key === toolKey) return;
    toolKey = key;
    var tabs = [];
    tabs.push(tab('cards', 'Who\u2019s who', function () { MPCast.open(last.room, you, 'mine'); }, roles.length > 1 ? roles.length : 0));
    tabs.push(tab('journal', 'Journal', function () { UI.openJournal(myRoles(last.room, you).map(function (r) { return r.id; })); }, fresh));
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
      else if (s.collect && !s.collected && s.collectors.indexOf(you) === -1) {
        show = true;
        text = answeredCount(s) + ' of ' + s.collectors.length + ' players answered';
      }
    }
    refs.pause.classList.toggle('hidden', !show);
    if (!show) return;
    refs.pause.innerHTML = '';
    refs.pause.appendChild(h('h2', null, s.collect ? 'Waiting for the table' : 'Please pause'));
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
      if (you === room.narratorId) { enabled = true; cap = s.caseView ? s.choices[0].label : 'Continue'; status = s.caseView ? 'Open the ballot when the table is ready' : 'Move the story on'; }
      else status = nameOf(room, room.narratorId) + (s.caseView ? ' opens the ballot when the table is ready' : ' moves the story on\u2026');
    } else if (s.cursor >= s.beats.length) {
      cap = 'Options';
      status = s.prop ? '' : s.chosen !== null ? 'Moving on\u2026'
        : s.collect ? (s.collectors.indexOf(you) !== -1 && !s.submitted ? 'Make a private choice' : 'Waiting for the table')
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
        status = 'Your line \u00b7 Read aloud';
      } else {
        var who = owner === 'game' ? 'The game' : nameOf(room, owner);
        status = owner === 'game' ? 'The game is reading' : owner === room.narratorId ? 'Listen to the game master' : who + ' is reading aloud';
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

    if (s.caseView) {
      var cv = s.caseView;
      var panel = h('section', 'case-panel');
      panel.appendChild(h('p', 'case-tag', 'Final accusation'));
      panel.appendChild(h('h3', 'case-title', cv.title));
      panel.appendChild(h('p', 'vote-sub', cv.intro));
      panel.appendChild(h('h4', 'hub-group', 'Evidence you found'));
      if (cv.items.length) {
        var ul = h('ul', 'case-list');
        cv.items.forEach(function (it) {
          var li = h('li');
          li.appendChild(h('strong', null, it.title));
          li.appendChild(h('span', null, it.text));
          ul.appendChild(li);
        });
        panel.appendChild(ul);
      } else panel.appendChild(h('p', 'plain', cv.empty));
      panel.appendChild(button('Open full journal', function () { UI.openJournal(myRoles(room, you).map(function (r) { return r.id; })); }, 'case-journal'));
      panel.appendChild(h('p', 'case-note', cv.note));
      refs.choices.appendChild(panel);
    }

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

  // A pick is a local draft until the player submits it; the draft survives re-renders, scrolling and the Journal.
  var draft = { key: '', ids: null, focus: null };
  var submitting = { key: '', failed: '', timer: null };

  function progressBars(done, total) {
    var bars = h('div', 'wait-bars');
    bars.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < total; i++) bars.appendChild(h('i', i < done ? 'on' : ''));
    return bars;
  }

  function answeredCount(s) {
    return s.pickedBy.filter(function (id) { return s.collectors.indexOf(id) !== -1; }).length;
  }

  function submitCollect(room, s, ids, key) {
    if (submitting.key === key) return;
    submitting.key = key;
    submitting.failed = '';
    clearTimeout(submitting.timer);
    // No confirmation in time: unlock so the player can try again with their draft intact.
    submitting.timer = setTimeout(function () {
      if (submitting.key === key) { submitting.key = ''; submitting.failed = key; if (last) render(last.room, last.you); }
    }, 6000);
    MPNet.send({ type: 'pick', seq: s.seq, ids: ids });
    MPNet.send({ type: 'submit', seq: s.seq });
    if (last) render(last.room, last.you);
  }

  // Everyone named answers privately at the same time; nobody sees another player's pick.
  function renderCollect(room, you, sheet, was, scroll) {
    var s = room.scene;
    var c = s.collect;
    var inRound = s.collectors.indexOf(you) !== -1;
    var key = room.code + ':' + s.seq;
    var answered = answeredCount(s);
    var total = s.collectors.length;
    var first = null;
    sheet.removeAttribute('inert');
    sheet.classList.add('open');

    if (!inRound || s.submitted) {
      if (s.submitted) { clearTimeout(submitting.timer); submitting.key = ''; }
      sheet.classList.add('waiting');
      sheet.appendChild(h('h3', 'vote-title', 'Waiting for the table'));
      sheet.appendChild(h('p', 'vote-sub', s.submitted ? 'Your choice is in.' : 'This one is not yours to answer.'));
      sheet.appendChild(h('p', 'wait-count', answered + ' of ' + total + ' players answered'));
      sheet.appendChild(progressBars(answered, total));
      sheet.appendChild(h('p', 'vote-sub', 'Look up. The story will continue when everyone answers.'));
      return null;
    }
    sheet.classList.remove('waiting');

    if (draft.key !== key) draft = { key: key, ids: (s.picks && s.picks[you]) || [] };
    var mine = draft.ids;
    var pending = submitting.key === key;
    var single = c.max === 1;
    sheet.appendChild(h('h3', 'vote-title', c.prompt || 'Make your pick'));
    sheet.appendChild(h('p', 'vote-sub', 'Only you can see your picks.' + (single ? '' : ' Pick one or ' + (c.max === 2 ? 'two' : 'up to ' + c.max) + '.')
      + ' ' + answered + ' of ' + total + ' answered.'));
    var list = h('ul', 'vote-list');
    var focusAfter = null;
    c.options.forEach(function (o) {
      var li = h('li', 'vote-row');
      var picked = mine.indexOf(o.id) !== -1;
      var opt = h('button', 'vote-opt' + (picked ? ' mine' : ''));
      opt.type = 'button';
      opt.disabled = pending;
      opt.setAttribute('aria-pressed', picked ? 'true' : 'false');
      if (picked) opt.appendChild(h('span', 'vote-check', '\u2713'));
      opt.appendChild(h('span', 'vote-label', o.label));
      opt.addEventListener('click', function () {
        if (single) { draft.ids = [o.id]; submitCollect(room, s, draft.ids, key); return; }
        if (picked) draft.ids = mine.filter(function (x) { return x !== o.id; });
        else if (mine.length < c.max) draft.ids = mine.concat(o.id);
        else return;
        submitting.failed = '';
        draft.focus = o.id;
        MPNet.send({ type: 'pick', seq: s.seq, ids: draft.ids });
        render(last.room, last.you);
      });
      if (draft.focus === o.id) { focusAfter = opt; draft.focus = null; }
      li.appendChild(opt);
      if (!first) first = opt;
      list.appendChild(li);
    });
    sheet.appendChild(list);
    if (!single) {
      var foot = h('div', 'vote-footer');
      var note = mine.length >= c.max ? mine.length + ' of ' + c.max + ' selected. Tap a pick to swap it.' : mine.length + ' of ' + c.max + ' selected';
      if (submitting.failed === key) note = 'Could not confirm. Check your connection and try again.';
      var status = h('p', 'vote-count-line', pending ? 'Sending\u2026' : note);
      status.setAttribute('role', 'status');
      foot.appendChild(status);
      var go = button(pending ? 'Sending\u2026' : (c.submit || 'Submit'), function () { submitCollect(room, s, draft.ids, key); }, 'btn vote-submit');
      go.disabled = !mine.length || pending;
      foot.appendChild(go);
      sheet.appendChild(foot);
    }
    sheet.scrollTop = scroll;
    if (focusAfter) focusAfter.focus({ preventScroll: true });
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

  var override = { key: '', index: null };

  // Deciding for the table is a separate, two-step action so it cannot be hit by mistake.
  function overrideBox(room, s) {
    var key = room.code + ':' + s.seq;
    if (override.key !== key) override = { key: key, index: null };
    var box = h('div', 'override-box');
    box.appendChild(h('h4', 'override-title', 'Game master only'));
    if (override.index === null) {
      var d = h('details', 'override-pick');
      d.appendChild(h('summary', null, 'Decide for the table instead'));
      d.open = !!override.open;
      d.addEventListener('toggle', function () { override.open = d.open; });
      d.appendChild(h('p', 'dash-hint', 'Skips the table\u2019s agreement and ends the vote with the option you pick.'));
      s.choices.forEach(function (c, i) {
        d.appendChild(button(c.label, function () { override.index = i; if (last) render(last.room, last.you); }, 'btn override-opt'));
      });
      box.appendChild(d);
    } else {
      var chosen = s.choices[override.index];
      var warn = h('p', 'override-warn');
      warn.setAttribute('role', 'alert');
      warn.textContent = 'Decide for the whole table? This ends the vote now and goes ahead with: ' + chosen.label;
      box.appendChild(warn);
      var row = h('div', 'sheet-actions');
      row.appendChild(button('Cancel', function () { override.index = null; if (last) render(last.room, last.you); }, 'btn'));
      row.appendChild(button('Yes, decide for the table', function () { var i = override.index; override.index = null; MPNet.send({ type: 'choose', seq: s.seq, index: i }); }, 'btn danger'));
      box.appendChild(row);
    }
    return box;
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
      var keepScroll = sheet.scrollTop;
      sheet.innerHTML = '';
      sheet.appendChild(h('div', 'vote-grip'));
      if (s.collect) return renderCollect(room, you, sheet, was, keepScroll);
      if (s.choiceOwner) return renderOwned(room, you, sheet, was);
      sheet.appendChild(h('h3', 'vote-title', s.final ? 'The story is over' : s.hub ? s.hub.title : s.privateVote ? 'Final accusation' : 'What should you do?'));
      if (s.hub) {
        var left = s.hub.actions;
        var pill = h('p', 'hub-actions', left + (left === 1 ? ' action remaining' : ' actions remaining'));
        pill.setAttribute('role', 'status');
        sheet.appendChild(pill);
      }
      var sub = '';
      var voters = room.players.filter(function (p) { return p.connected; });
      var voted = voters.filter(function (p) { return s.votes[p.id] !== undefined; });
      if (voting && s.privateVote) {
        var castN = (s.votedBy || []).filter(function (id) { return voters.some(function (p) { return p.id === id; }); }).length;
        var mineIn = s.votes[you] !== undefined;
        sub = s.split ? 'The table hasn\u2019t agreed. Talk it over aloud, then change your vote if you want to.'
          : (mineIn ? 'Your vote is in. ' : 'Your vote is private. ') + castN + ' of ' + voters.length + ' voted. The table must agree unanimously.';
      } else if (voting) {
        var first1 = s.votes[voted[0] && voted[0].id];
        var split = voted.length === voters.length && voted.some(function (p) { return s.votes[p.id] !== first1; });
        sub = split ? 'Votes do not match. Tap your pick again to undo it, then agree on one.'
          : voted.length + ' of ' + voters.length + ' voted. Everyone must pick the same option.';
      } else if (s.final) sub = decider === you ? 'Decide what happens next.' : nameOf(room, decider) + ' decides what happens next.';
      else if (decider !== you) sub = (s.hub && decider === room.narratorId ? 'Game master' : nameOf(room, decider)) + (s.hub ? ' chooses the next lead.' : ' is choosing\u2026');
      else if (s.hub) sub = 'You choose the next lead.';
      sheet.appendChild(h('p', 'vote-sub', sub));
      var groups = {};
      var groupOrder = [];
      function listFor(name) {
        if (!groups[name]) {
          groups[name] = h('ul', 'vote-list');
          groupOrder.push(name);
        }
        return groups[name];
      }
      var list = listFor('');
      s.choices.forEach(function (c, i) {
        var li = h('li', 'vote-row');
        var mine = s.votes[you] === i;
        list = listFor(s.hub && c.group ? c.group : '');
        var n = tally(s, i);
        var canTap = voting || decider === you || (isNarrator && multi);
        var opt = h('button', 'vote-opt' + (mine ? ' mine' : '') + (n ? ' has' : ''));
        opt.type = 'button';
        opt.disabled = !canTap;
        opt.appendChild(h('span', 'vote-label', c.title || c.label));
        if (c.sub) opt.appendChild(h('span', 'vote-subline', c.sub));
        if (voting && s.privateVote) {
          if (mine) opt.appendChild(h('span', 'vote-check', '\u2713'));
          opt.setAttribute('aria-pressed', mine ? 'true' : 'false');
        } else if (voting) {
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
        if (voting && isNarrator && !s.privateVote) {
          li.appendChild(button('Decide for the group', function () { MPNet.send({ type: 'choose', seq: s.seq, index: i }); }, 'nav-pill'));
        }
        if (!first && canTap) first = opt;
        list.appendChild(li);
      });
      if (s.hub) {
        s.hub.used.forEach(function (u) {
          var li = h('li', 'vote-row');
          var done = h('div', 'vote-opt used');
          done.appendChild(h('span', 'vote-label', u.title));
          if (u.sub) done.appendChild(h('span', 'vote-subline', u.sub));
          done.appendChild(h('span', 'used-tag', '\u2713 Investigated'));
          li.appendChild(done);
          listFor(u.group).appendChild(li);
        });
        (s.hub.groups || []).forEach(function (g) { if (groups[g]) { sheet.appendChild(h('h4', 'hub-group', g)); sheet.appendChild(groups[g]); } });
        groupOrder.forEach(function (g) { if (g && (s.hub.groups || []).indexOf(g) === -1) { sheet.appendChild(h('h4', 'hub-group', g)); sheet.appendChild(groups[g]); } });
      } else {
        sheet.appendChild(groups['']);
      }
      if (voting && isNarrator && s.privateVote) sheet.appendChild(overrideBox(room, s));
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
      var finished = room.state;
      Score.show(finished, { label: Epilogue.available() ? 'Continue' : 'Done', onClose: function () { if (Epilogue.available()) Epilogue.after(finished, leaveRoom); } });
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

  function isVoting(room, s) {
    return (room.setup.chooser === 'vote' || s.forceVote) && s.choices.length > 1 && !s.final && !s.choiceOwner && !s.collect;
  }

  // What this player still owes the table, in words; shared by the reconnect card.
  function owesText(room, you) {
    var s = room.scene;
    if (!s) return 'The narrator has not started the story yet.';
    if (s.cursor < s.beats.length) {
      var b = s.beats[s.cursor];
      return ownerOf(room, b) === you ? 'It is your line to read aloud.' : 'Someone else is reading. Listen along.';
    }
    if (s.chosen !== null) return 'The story is moving on.';
    if (s.collect) {
      if (s.collectors.indexOf(you) === -1) return 'This round is not yours to answer.';
      return s.submitted ? 'Your choice was already submitted. The table is still answering.' : 'You still owe a private answer.';
    }
    if (s.choiceOwner && room.assignments[s.choiceOwner] === you) return 'You owe a decision.';
    if (isVoting(room, s)) return s.votes[you] !== undefined ? 'Your vote is in.' : 'You still owe a vote.';
    return 'Nothing is needed from you right now.';
  }

  var welcomePending = false;

  function renderWelcome(room, you) {
    var s = room.scene;
    if (!welcomePending || !s || room.paused || offline) return;
    welcomePending = false;
    var d = refs.welcome;
    d.innerHTML = '';
    d.appendChild(h('p', 'welcome-tick', '\u2713'));
    d.appendChild(h('h2', null, 'You\u2019re back at the table'));
    d.appendChild(h('p', 'vote-sub', 'Your role and place in the story are restored.'));
    var roles = you === room.narratorId ? ['Narrator'].concat(myRoles(room, you).map(function (r) { return r.name || Stage.nameOf(r.id); })) : myRoles(room, you).map(function (r) { return r.name || Stage.nameOf(r.id); });
    var dl = h('dl', 'welcome-rows');
    dl.appendChild(h('dt', null, 'Your role'));
    dl.appendChild(h('dd', null, roles.length ? roles.join(', ') : 'No characters'));
    dl.appendChild(h('dt', null, 'Current scene'));
    dl.appendChild(h('dd', null, s.place || 'The story'));
    d.appendChild(dl);
    d.appendChild(h('p', 'welcome-owes', owesText(room, you)));
    d.appendChild(button('Return to game', function () { d.close(); }, 'btn'));
    if (!d.open) d.showModal();
  }

  function copyRejoin(room, note) {
    var link = location.origin + '/?room=' + room.code;
    var done = function (ok) { note.textContent = ok ? 'Link copied.' : 'Copy this link: ' + link; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { done(true); }, function () { done(false); });
    else done(false);
  }

  function badge(text, cls) { return h('span', 'dash-badge ' + (cls || ''), text); }

  // Game master only: who the table is waiting on, without ever showing anyone's answer.
  function renderDash(room, you) {
    var d = refs.dash;
    var s = room.scene;
    var show = you === room.narratorId && room.phase === 'play' && !!s;
    d.classList.toggle('hidden', !show);
    if (!show) return;
    d.innerHTML = '';
    var reading = s.cursor < s.beats.length;
    var beat = reading ? s.beats[s.cursor] : null;
    var reader = beat ? ownerOf(room, beat) : null;
    var voting = !reading && isVoting(room, s);
    var collect = !reading && !!s.collect && s.chosen === null;

    d.appendChild(h('h3', 'dash-title', s.place || 'Current scene'));
    var line = reading ? (beat.hidden ? 'A private line is being read.' : '\u201c' + beat.text + '\u201d') : s.chosen !== null ? 'The story is moving on.' : 'Options are open.';
    d.appendChild(h('p', 'dash-line', line));
    if (reading) d.appendChild(h('p', 'dash-next', 'Reading now: ' + (reader === 'game' ? 'the game' : nameOf(room, reader))));

    var counted = null;
    var statusOf = function () { return null; };
    if (collect) {
      var done = answeredCount(s);
      counted = done + ' of ' + s.collectors.length + ' answered';
      statusOf = function (p) {
        if (s.pickedBy.indexOf(p.id) !== -1) return ['Answered', 'ok'];
        return s.collectors.indexOf(p.id) !== -1 ? ['Pending', ''] : [p.connected ? 'Not in this round' : '', 'dim'];
      };
    } else if (voting) {
      var cast = room.players.filter(function (p) { return p.connected && s.votes[p.id] !== undefined; }).length;
      counted = cast + ' of ' + room.players.filter(function (p) { return p.connected; }).length + ' voted';
      statusOf = function (p) { return s.votes[p.id] !== undefined ? ['Voted', 'ok'] : ['Pending', '']; };
    } else if (!reading && s.choiceOwner && s.chosen === null) {
      counted = 'Waiting for ' + Stage.nameOf(s.choiceOwner);
      statusOf = function (p) { return room.assignments[s.choiceOwner] === p.id ? ['Deciding', ''] : ['', 'dim']; };
    } else if (reading) {
      statusOf = function (p) { return p.id === reader ? ['Reading', ''] : ['', 'dim']; };
    }
    if (counted) d.appendChild(h('p', 'dash-count', counted));

    var list = h('ul', 'dash-players');
    room.players.forEach(function (p) {
      if (p.id === room.narratorId && !room.setup.narratorPlays) return;
      var li = h('li');
      li.appendChild(h('span', 'dash-name', p.name));
      var st = statusOf(p);
      if (st && st[0]) li.appendChild(badge(st[0], st[1]));
      if (!p.connected) li.appendChild(badge('Reconnecting', 'off'));
      list.appendChild(li);
    });
    d.appendChild(list);

    var hint = collect ? 'Offline players are left out; the round closes on everyone still connected. Answers stay private to each player.'
      : voting ? '\u201cDecide for the group\u201d overrides the vote and goes ahead with that option.'
      : reading ? '\u201cContinue for\u2026\u201d reads the line for that person and moves on.'
      : s.choiceOwner && s.chosen === null ? '\u201cPush it along\u201d picks one of their options at random.' : '';
    if (hint) d.appendChild(h('p', 'dash-hint', hint));

    var note = h('p', 'dash-hint');
    note.setAttribute('role', 'status');
    d.appendChild(button('Copy rejoin link', function () { copyRejoin(room, note); }, 'btn dash-copy'));
    d.appendChild(h('p', 'dash-hint', 'Share it if a player loses their connection. It resumes on the device they first joined from.'));
    d.appendChild(note);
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
    renderDash(room, you);
    cues(room, you);
    renderPresence(room);
    openProp(room, you);
    renderWelcome(room, you);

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
    else if (msg.type === '_rejoin') welcomePending = true;
    else if (msg.type === '_offline') { offline = true; if (last && last.room.phase !== 'lobby') render(last.room, last.you); }
    else if (msg.type === '_online') offline = false;
  });

  var prevClosed = UI.onJournalClosed;
  UI.onJournalClosed = function () { if (prevClosed) prevClosed(); if (last && last.room.phase === 'play') { toolKey = ''; render(last.room, last.you); } };

  window.MPGame = { render: render };
})();
