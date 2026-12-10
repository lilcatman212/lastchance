(function () {
  'use strict';

  var WARNED = 'lastshift.warned';
  var MODE = 'lastshift.mode';

  function acknowledged() {
    try { return localStorage.getItem(WARNED) === '1'; } catch (e) { return false; }
  }

  function mode() {
    try { return localStorage.getItem(MODE) === 'multi' ? 'multi' : 'single'; } catch (e) { return 'single'; }
  }

  function setMode(m) {
    try { localStorage.setItem(MODE, m); } catch (e) { /* ignore */ }
  }

  // A join link (/?room=ABCD) opens the multiplayer lobby once the warning has been accepted.
  function showTitle() {
    var m = /[?&]room=([A-Za-z]{4})\b/.exec(location.search);
    if (m) {
      history.replaceState(null, '', location.pathname);
      setMode('multi');
      UI.showTitle();
      MPLobby.open({ code: m[1].toUpperCase() });
      return;
    }
    UI.showTitle();
  }

  UI.init({
    mode: mode,
    onMode: function () { setMode(mode() === 'multi' ? 'single' : 'multi'); },
    canContinue: function () { return mode() === 'multi' ? MPNet.hasSession() : State.hasSave(); },
    onWarnOk: function () {
      try { localStorage.setItem(WARNED, '1'); } catch (e) { /* ignore */ }
      showTitle();
    },
    onNew: function () {
      if (mode() === 'multi') { MPLobby.open(); return; }
      if (Audio2006.wanted() && !Audio2006.isOn()) Audio2006.set(true);
      State.useSlot('sp');
      Engine.start();
    },
    onJoin: function () {
      setMode('multi');
      MPLobby.open();
    },
    onContinue: function () {
      if (mode() === 'multi') { MPLobby.resume(); return; }
      if (Audio2006.wanted() && !Audio2006.isOn()) Audio2006.set(true);
      State.useSlot('sp');
      if (!Engine.resume()) Engine.start();
    },
    onTitle: function () {
      if (mode() === 'multi') MPLobby.leave();
      UI.showTitle();
    }
  });

  if (acknowledged()) showTitle(); else UI.showWarning();
})();
