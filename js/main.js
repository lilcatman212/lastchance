(function () {
  'use strict';

  var MODE = 'lastshift.mode';

  function acknowledged() {
    return Story.acknowledged(Story.current());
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
      var saved = MPNet.session();
      // A device that already holds a seat in this room rejoins it instead of asking to join again.
      if (saved && saved.code === m[1].toUpperCase()) MPLobby.resume(); else MPLobby.open({ code: m[1].toUpperCase() });
      return;
    }
    UI.showTitle();
  }

  UI.init({
    mode: mode,
    onMode: function () { setMode(mode() === 'multi' ? 'single' : 'multi'); },
    canContinue: function () { return mode() === 'multi' ? MPNet.hasSession() : State.hasSave(); },
    onWarnOk: function () {
      Story.acknowledge(Story.current());
      showTitle();
    },
    onStory: function (id) {
      Story.choose(id).then(function () {
        if (acknowledged()) UI.showTitle(); else UI.showWarning();
      }, function () { UI.showTitle(); });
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

  Story.boot().then(function () {
    if (acknowledged()) showTitle(); else UI.showWarning();
  }, function (e) {
    console.error(e);
    document.getElementById('app').textContent = 'The game could not load. Reload the page to try again.';
  });
})();
