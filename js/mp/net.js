(function () {
  'use strict';

  var SESSION = 'lastshift.mp.session';
  var NAME = 'lastshift.mp.name';
  var ws = null;
  var listeners = [];
  var intentional = false;
  var retryTimer = null;

  function store(key, value) {
    try {
      if (value == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value));
    } catch (e) { /* ignore */ }
  }

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }

  function emit(msg) {
    listeners.slice().forEach(function (fn) { fn(msg); });
  }

  // A room can run a different mystery than the one loaded here; load it before anyone renders.
  var chain = Promise.resolve();

  function deliver(msg) {
    var id = msg.type === 'room' && msg.room.storyId;
    chain = chain.then(function () {
      return id && window.Story && Story.current() !== id ? Story.load(id) : null;
    }).then(function () { emit(msg); }, function () { emit(msg); });
  }

  var MPNet = {
    room: null,
    you: null,
    joinUrl: '',
    lanUrl: '',

    listen: function (fn) { listeners.push(fn); },

    session: function () { return read(SESSION); },
    hasSession: function () { return !!read(SESSION); },
    clearSession: function () { store(SESSION, null); },
    savedName: function () { return read(NAME) || ''; },
    saveName: function (n) { store(NAME, n); },

    isOpen: function () { return !!ws && ws.readyState === 1; },

    open: function () {
      intentional = false;
      if (MPNet.isOpen()) return Promise.resolve();
      return new Promise(function (resolve, reject) {
        var proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
        var sock;
        try { sock = new WebSocket(proto + '//' + location.host + '/ws'); } catch (e) { reject(e); return; }
        var settled = false;
        var timeout = setTimeout(function () { if (!settled) { settled = true; sock.close(); reject(new Error('timeout')); } }, 4000);
        sock.onopen = function () {
          settled = true;
          clearTimeout(timeout);
          ws = sock;
          resolve();
        };
        sock.onmessage = function (ev) {
          var msg;
          try { msg = JSON.parse(ev.data); } catch (e) { return; }
          if (msg.type === 'joined') {
            MPNet.you = msg.playerId;
            MPNet.joinUrl = msg.joinUrl;
            MPNet.lanUrl = msg.lanUrl;
            store(SESSION, { code: msg.code, token: msg.token });
          } else if (msg.type === 'room') {
            MPNet.room = msg.room;
            MPNet.you = msg.you;
          } else if (msg.type === 'gone') {
            MPNet.clearSession();
            MPNet.room = null;
          }
          deliver(msg);
        };
        sock.onclose = function () {
          clearTimeout(timeout);
          if (!settled) { settled = true; reject(new Error('closed')); return; }
          if (ws === sock) ws = null;
          if (intentional) return;
          emit({ type: '_offline' });
          scheduleRetry();
        };
      });
    },

    send: function (msg) { if (MPNet.isOpen()) ws.send(JSON.stringify(msg)); },

    close: function () {
      intentional = true;
      clearTimeout(retryTimer);
      if (ws) { var s = ws; ws = null; s.close(); }
      MPNet.room = null;
    },

    rejoin: function () {
      var s = MPNet.session();
      if (s) { emit({ type: '_rejoin' }); MPNet.send({ type: 'rejoin', code: s.code, token: s.token }); }
    }
  };

  function scheduleRetry() {
    clearTimeout(retryTimer);
    retryTimer = setTimeout(function () {
      if (intentional || !MPNet.hasSession()) return;
      MPNet.open().then(function () { MPNet.rejoin(); emit({ type: '_online' }); }, scheduleRetry);
    }, 2000);
  }

  window.MPNet = MPNet;
})();
