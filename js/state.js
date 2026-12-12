(function () {
  'use strict';

  window.GAME = window.GAME || { scenes: {}, characters: {} };

  var story = 'last-shift';
  var slot = 'sp';

  // Last Shift keeps its original keys so existing saves still load.
  function key() {
    var base = story === 'last-shift' ? 'lastshift' : 'lastshift.' + story;
    return base + (slot === 'mp' ? '.mp.save.v1' : '.save.v1');
  }

  function fresh() {
    return {
      scene: null,
      flags: {},
      clues: [],
      trust: {},
      suspicion: 0,
      actions: (window.GAME.config && window.GAME.config.startActions) || 10,
      journal: [],
      evidence: [],
      read: [],
      time: (window.GAME.meta && window.GAME.meta.startTime) || 0,
      met: ((window.GAME.meta && window.GAME.meta.startMet) || []).slice()
    };
  }

  var State = {
    data: fresh(),

    reset: function () { this.data = fresh(); },

    // Multiplayer saves to its own slot so it never overwrites a single-player save.
    useSlot: function (s) { slot = s === 'mp' ? 'mp' : 'sp'; },

    setStory: function (id) { story = id; },

    save: function () {
      try { localStorage.setItem(key(), JSON.stringify(this.data)); } catch (e) { /* storage unavailable */ }
    },

    clear: function () {
      try { localStorage.removeItem(key()); } catch (e) { /* ignore */ }
    },

    hasSave: function () {
      try { return !!localStorage.getItem(key()); } catch (e) { return false; }
    },

    load: function () {
      try {
        var raw = localStorage.getItem(key());
        if (!raw) return false;
        this.data = Object.assign(fresh(), JSON.parse(raw));
        return !!this.data.scene;
      } catch (e) {
        return false;
      }
    },

    addJournal: function (text) {
      if (this.data.journal.indexOf(text) === -1) this.data.journal.push(text);
      this.hold(text);
    },

    // A note is written down when its scene begins, but readers should not see it until that scene is over.
    hold: function (text) {
      if (!this.holdScene) return;
      var d = this.data;
      d.jhold = d.jhold || {};
      if (d.jhold[text] === undefined) d.jhold[text] = this.holdScene;
    },

    apply: function (fx) {
      if (!fx) return;
      var self = this;
      if (Array.isArray(fx)) {
        fx.forEach(function (item) { if (Conditions.check(item.if)) self.apply(item); });
        return;
      }
      var d = this.data;
      if (fx.set) Object.keys(fx.set).forEach(function (k) { d.flags[k] = fx.set[k]; });
      (fx.clue || []).forEach(function (c) { if (d.clues.indexOf(c) === -1) d.clues.push(c); });
      if (fx.trust) Object.keys(fx.trust).forEach(function (k) { d.trust[k] = (d.trust[k] || 0) + fx.trust[k]; });
      if (fx.suspicion) d.suspicion += fx.suspicion;
      if (fx.lead) d.lead = fx.lead;
      if (fx.journalPrivate) {
        d.priv = d.priv || {};
        Object.keys(fx.journalPrivate).forEach(function (role) {
          var list = d.priv[role] = d.priv[role] || [];
          fx.journalPrivate[role].forEach(function (t) { if (list.indexOf(t) === -1) list.push(t); self.hold(t); });
        });
      }
      if (fx.spend) d.actions = Math.max(0, d.actions - fx.spend);
      if (fx.advance) d.time += fx.advance;
      if (fx.setTime != null) d.time = fx.setTime;
      if (fx.setActions != null) d.actions = fx.setActions;
      if (fx.atHour != null) {
        var base = Math.floor(d.time / 1440) * 1440;
        d.time = Math.max(d.time, base + fx.atHour * 60);
      }
      if (fx.nextMorning) {
        var day = Math.floor(d.time / 1440);
        d.time = ((d.time % 1440) / 60 < 6 ? day : day + 1) * 1440 + 480;
      }
      (fx.stamp || []).forEach(function (k) { d.flags[k] = d.actions; });
      (fx.journal || []).forEach(function (j) { self.addJournal(j); });
      d.evidence = d.evidence || [];
      (fx.evidence || []).forEach(function (e) { if (d.evidence.indexOf(e) === -1) d.evidence.push(e); });
      (fx.meet || []).forEach(function (m) { if (d.met.indexOf(m) === -1) d.met.push(m); });
    }
  };

  window.State = State;
})();
