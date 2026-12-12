(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var activeChoices = [];
  var skipFn = null;
  var timer = null;
  var DEBUG = /[?&]debug=1/.test(location.search);
  var SPEEDS = ['normal', 'fast', 'instant'];
  var STEP = { normal: 2, fast: 6 };
  var handlerSet = {};

  function getSpeed() {
    try { var s = localStorage.getItem('lastshift.speed'); return SPEEDS.indexOf(s) === -1 ? 'normal' : s; } catch (e) { return 'normal'; }
  }

  function syncSpeed() {
    $('btn-speed').textContent = 'Text speed: ' + getSpeed();
  }

  function show(id) {
    ['screen-warning', 'screen-title', 'screen-game', 'screen-mp-lobby', 'screen-mp-game'].forEach(function (s) {
      $(s).classList.toggle('hidden', s !== id);
    });
  }

  var TOUCH = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function clockText(t) {
    var day = Math.floor(t / 1440);
    var m = t % 1440;
    var h = Math.floor(m / 60);
    var mi = m % 60;
    var ep = (window.GAME.meta && window.GAME.meta.epoch) || [2006, 10, 26];
    var d = new Date(ep[0], ep[1], ep[2] + day);
    return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear() + '  ' +
      (h % 12 || 12) + ':' + (mi < 10 ? '0' : '') + mi + ' ' + (h >= 12 ? 'PM' : 'AM');
  }

  function updateClock() {
    $('clock').textContent = clockText(State.data.time);
  }

  function mood(c) {
    var d = State.data;
    if (typeof c.mood === 'function') return c.mood(d);
    var t = d.trust[c.id];
    if (t === undefined) return c.defaultMood || 'guarded';
    if (t <= -2) return 'hostile';
    if (t === -1) return 'wary';
    if (t === 0) return 'guarded';
    if (t === 1) return 'warming';
    return 'open';
  }

  function stopTyping() {
    if (timer) { clearInterval(timer); timer = null; }
    skipFn = null;
    $('hint').classList.add('hidden');
    $('narrative').setAttribute('aria-busy', 'false');
  }

  function renderChoices(choices, onChoose) {
    var box = $('choices');
    box.innerHTML = '';
    activeChoices = choices.map(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      var n = document.createElement('span');
      n.className = 'n';
      n.textContent = String(i + 1);
      b.appendChild(n);
      b.appendChild(document.createTextNode(c.label));
      b.addEventListener('click', function () { onChoose(c); });
      box.appendChild(b);
      return { choice: c, handler: function () { onChoose(c); } };
    });
    if (box.lastChild) box.lastChild.scrollIntoView({ block: 'nearest' });
  }

  function setStage(view) {
    var stage = $('stage');
    var bg = $('stage-bg');
    var ch = $('stage-char');
    var play = $('play');

    if (view.bg) {
      bg.classList.remove('hidden');
      bg.src = Story.asset('backdrops', view.bg);
      stage.classList.remove('hidden');
    } else {
      bg.classList.add('hidden');
      stage.classList.add('hidden');
    }

    var showChar = !!view.who && Stage.hasPortrait(view.who);
    if (showChar) {
      ch.classList.remove('hidden');
      ch.src = Story.asset('portraits', view.who);
      ch.alt = Stage.nameOf(view.who);
      stage.classList.remove('hidden');
    } else {
      ch.classList.add('hidden');
    }
    play.classList.toggle('has-char', showChar);
    $('bubble').classList.add('hidden');
  }

  function typeInto(setText, full, speed, onDone) {
    // Returns a function that completes the typing immediately.
    var ci = 0;
    var step = STEP[speed];
    var finished = false;
    function done() {
      if (finished) return;
      finished = true;
      if (timer) { clearInterval(timer); timer = null; }
      setText(full);
      onDone();
    }
    if (!step) { done(); return done; }
    timer = setInterval(function () {
      ci += step;
      if (ci >= full.length) { done(); return; }
      setText(full.slice(0, ci));
    }, 16);
    return done;
  }

  function showScene(view, onChoose) {
    stopTyping();
    activeChoices = [];
    updateClock();
    $('place').textContent = view.place || '';
    $('narrative').innerHTML = '';
    $('choices').innerHTML = '';
    setStage(view);

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var speed = (reduce || getSpeed() === 'instant') ? 'instant' : getSpeed();
    var paras = view.paragraphs;
    var beatList = view.who ? Stage.beats(paras, view.who) : [];
    var hasSpeech = beatList.some(function (b) { return b.type === 'say'; });

    if (hasSpeech) playBeats(beatList, view, onChoose, speed);
    else playParagraphs(paras, view, onChoose, speed);

    if (DEBUG) {
      var dbg = $('debug');
      dbg.classList.remove('hidden');
      dbg.textContent = JSON.stringify(State.data, null, 2);
    }
    window.scrollTo(0, 0);
  }

  function playParagraphs(paras, view, onChoose, speed) {
    var els = paras.map(function () {
      var p = document.createElement('p');
      $('narrative').appendChild(p);
      return p;
    });

    function finish() {
      stopTyping();
      els.forEach(function (p, i) { p.textContent = paras[i].t; });
      renderChoices(view.choices, onChoose);
    }

    if (speed === 'instant' || !paras.length) { finish(); return; }

    var pi = 0;
    var ci = 0;
    var step = STEP[speed];
    $('hint').textContent = TOUCH ? 'Tap to skip' : 'Click or press Space to skip';
    $('hint').classList.remove('hidden');
    $('narrative').setAttribute('aria-busy', 'true');
    skipFn = finish;
    timer = setInterval(function () {
      ci += step;
      els[pi].textContent = paras[pi].t.slice(0, ci);
      if (ci >= paras[pi].t.length) {
        pi += 1;
        ci = 0;
        if (pi >= paras.length) finish();
      }
    }, 16);
  }

  function playBeats(list, view, onChoose, speed) {
    var i = 0;
    var typing = false;
    var completeBeat = null;
    var cap = $('narrative');
    var bubble = $('bubble');

    function setText(b, text) {
      if (b.type === 'say') {
        cap.textContent = '';
        bubble.className = 'bubble ' + (b.who === view.who ? 'right' : 'left');
        $('bubble-name').textContent = Stage.nameOf(b.who);
        $('bubble-text').textContent = text;
      } else {
        bubble.classList.add('hidden');
        cap.textContent = text;
      }
    }

    function afterBeat() {
      typing = false;
      cap.setAttribute('aria-busy', 'false');
      if (i >= list.length - 1) {
        skipFn = null;
        $('hint').classList.add('hidden');
        renderChoices(view.choices, onChoose);
      } else {
        $('hint').textContent = TOUCH ? 'Tap to continue' : 'Click or press Space to continue';
        $('hint').classList.remove('hidden');
      }
    }

    function start() {
      var b = list[i];
      typing = true;
      $('hint').classList.add('hidden');
      cap.setAttribute('aria-busy', 'true');
      setText(b, '');
      completeBeat = typeInto(function (t) { setText(b, t); }, b.text, speed, afterBeat);
    }

    skipFn = function () {
      if (typing) { completeBeat(); return; }
      if (i < list.length - 1) { i += 1; start(); }
    };

    start();
  }

  // The journal closes while the item is open, then comes back so nothing is lost.
  function lookAgain(id, roleIds) {
    var dlg = $('dlg-journal');
    if (dlg.open) dlg.close();
    Props.open({ type: 'evidence', ref: id, closeLabel: 'Put it back' }, function () { openJournal(roleIds); }, { readOnly: true });
  }

  // `roleIds` limits private notes to the roles this player holds; single player shows them all.
  function openJournal(roleIds) {
    var list = $('journal-list');
    list.innerHTML = '';
    // A note is hidden while the scene that reveals it is still being played.
    var hold = State.data.jhold || {};
    function revealed(t) { return !hold[t] || State.data.scene !== hold[t]; }
    var entries = State.data.journal.filter(revealed);
    var priv = State.data.priv || {};
    var secret = [];
    Object.keys(priv).forEach(function (r) {
      if (!Array.isArray(roleIds) || roleIds.indexOf(r) !== -1) secret = secret.concat(priv[r].filter(revealed));
    });
    entries = entries.concat(secret);
    var evidence = (State.data.evidence || []).filter(function (id) { return window.GAME.evidence && window.GAME.evidence[id]; });
    if (evidence.length) {
      var head = document.createElement('li');
      head.className = 'evidence-head';
      head.textContent = 'Evidence you have seen. Tap to look again.';
      list.appendChild(head);
      evidence.forEach(function (id) {
        var li = document.createElement('li');
        li.className = 'evidence-item';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn evidence-btn';
        b.textContent = window.GAME.evidence[id].label;
        b.addEventListener('click', function () { lookAgain(id, roleIds); });
        li.appendChild(b);
        list.appendChild(li);
      });
    }
    if (!entries.length && !evidence.length) {
      var e = document.createElement('li');
      e.className = 'empty';
      e.textContent = 'Nothing yet.';
      list.appendChild(e);
    }
    entries.forEach(function (t) {
      var li = document.createElement('li');
      li.textContent = t;
      if (secret.indexOf(t) !== -1) li.className = 'secret-note';
      list.appendChild(li);
    });
    $('dlg-journal').showModal();
  }

  function openPeople() {
    var list = $('people-list');
    list.innerHTML = '';
    var chars = window.GAME.characters;
    State.data.met.forEach(function (id) {
      var c = chars[id];
      if (!c) return;
      var li = document.createElement('li');
      var name = document.createElement('div');
      name.className = 'card-name';
      name.textContent = c.name + (c.age ? ', ' + c.age : '');
      var role = document.createElement('div');
      role.className = 'card-role';
      role.textContent = c.role;
      var sum = document.createElement('div');
      sum.textContent = c.summary;
      var m = document.createElement('div');
      m.className = 'card-mood';
      m.textContent = mood(Object.assign({ id: id }, c));
      li.appendChild(name);
      li.appendChild(role);
      li.appendChild(sum);
      li.appendChild(m);
      list.appendChild(li);
    });
    $('dlg-people').showModal();
  }

  function syncSound() {
    var label = 'Sound: ' + (window.Audio2006.isOn() ? 'on' : 'off');
    $('btn-sound').textContent = label;
    $('btn-sound-title').textContent = label;
  }

  function syncMode() {
    var mp = handlerSet.mode && handlerSet.mode() === 'multi';
    $('btn-mode').textContent = 'Game mode: ' + (mp ? 'Multiplayer' : 'Single player');
  }

  // Mystery picker: shown once more than one story is installed.
  function renderStories() {
    var box = $('story-picker');
    var list = window.Story ? Story.list() : [];
    box.innerHTML = '';
    box.classList.toggle('hidden', list.length < 2);
    list.forEach(function (st) {
      var on = Story.current() === st.id;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'story-card' + (on ? ' on' : '');
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      var t = document.createElement('span');
      t.className = 'story-name';
      t.textContent = st.title;
      var s = document.createElement('span');
      s.className = 'story-meta';
      s.textContent = st.subtitle;
      var p = document.createElement('span');
      p.className = 'story-pitch';
      p.textContent = st.pitch || '';
      b.appendChild(t);
      b.appendChild(s);
      b.appendChild(p);
      b.addEventListener('click', function () {
        if (on) return;
        box.classList.add('busy');
        handlerSet.onStory(st.id);
      });
      box.appendChild(b);
    });
    box.classList.remove('busy');
  }

  function syncResume() {
    var can = handlerSet.canContinue ? handlerSet.canContinue() : State.hasSave();
    $('btn-continue').classList.toggle('hidden', !can);
  }

  function init(handlers) {
    handlerSet = handlers;
    $('btn-mode').addEventListener('click', function () { handlers.onMode(); syncMode(); syncResume(); });
    $('stage-bg').addEventListener('error', function () { this.classList.add('hidden'); });
    $('stage-char').addEventListener('error', function () { this.classList.add('hidden'); $('play').classList.remove('has-char'); });
    $('btn-warn-ok').addEventListener('click', handlers.onWarnOk);
    $('btn-new').addEventListener('click', handlers.onNew);
    $('btn-join').addEventListener('click', handlers.onJoin);
    $('btn-continue').addEventListener('click', handlers.onContinue);
    $('btn-journal').addEventListener('click', openJournal);
    $('btn-people').addEventListener('click', openPeople);
    ['btn-sound', 'btn-sound-title'].forEach(function (id) {
      $(id).addEventListener('click', function () { window.Audio2006.toggle(); syncSound(); });
    });
    $('btn-menu').addEventListener('click', function () { syncSpeed(); $('dlg-menu').showModal(); });
    $('btn-speed').addEventListener('click', function () {
      var next = SPEEDS[(SPEEDS.indexOf(getSpeed()) + 1) % SPEEDS.length];
      try { localStorage.setItem('lastshift.speed', next); } catch (e) { /* ignore */ }
      syncSpeed();
    });
    $('dlg-menu').addEventListener('close', function () {
      if ($('dlg-menu').returnValue === 'title') handlers.onTitle();
    });

    document.addEventListener('click', function (ev) {
      if (skipFn && $('screen-game').contains(ev.target) && !ev.target.closest('.tool')) skipFn();
    });

    document.addEventListener('keydown', function (ev) {
      if (document.querySelector('dialog[open]')) return;
      if (skipFn && (ev.key === ' ' || ev.key === 'Enter')) {
        ev.preventDefault();
        skipFn();
        return;
      }
      var n = parseInt(ev.key, 10);
      if (n === 0) n = 10;
      if (n >= 1 && n <= activeChoices.length) activeChoices[n - 1].handler();
    });
  }

  window.UI = {
    init: init,
    showWarning: function () {
      var body = $('warn-body');
      body.innerHTML = '';
      ((window.GAME.meta && window.GAME.meta.warning) || ['This game contains mature themes.']).forEach(function (t) {
        var p = document.createElement('p');
        p.className = 'plain';
        p.textContent = t;
        body.appendChild(p);
      });
      show('screen-warning');
    },
    showTitle: function () {
      stopTyping();
      activeChoices = [];
      renderStories();
      var meta = window.GAME.meta;
      if (meta) {
        $('title-h').textContent = meta.title;
        document.querySelector('#screen-title .sub').textContent = meta.subtitle;
        document.title = meta.title;
      }
      syncResume();
      syncSound();
      syncMode();
      show('screen-title');
    },
    showScreen: show,
    clockText: clockText,
    openJournal: openJournal,
    lookAt: function (spec) { Props.open(spec, null, { readOnly: true }); },
    openPeople: openPeople,
    syncSound: syncSound,
    showGame: function () { show('screen-game'); syncSound(); },
    showScene: showScene
  };
})();
