(function () {
  'use strict';

  var PREF = 'lastshift.sound';
  var ctx = null;
  var master = null;
  var on = false;

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    [55, 82.41, 110.5].forEach(function (f, i) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.value = 0.05 / (i + 1);
      osc.connect(g);
      g.connect(master);
      osc.start();
    });

    var lfo = ctx.createOscillator();
    var lfoGain = ctx.createGain();
    lfo.frequency.value = 0.08;
    lfoGain.gain.value = 0.015;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();
  }

  var Audio = {
    isOn: function () { return on; },

    set: function (value) {
      on = value;
      try { localStorage.setItem(PREF, on ? '1' : '0'); } catch (e) { /* ignore */ }
      if (on) {
        if (!ctx) build();
        if (ctx.state === 'suspended') ctx.resume();
        master.gain.setTargetAtTime(0.06, ctx.currentTime, 1.5);
      } else if (ctx) {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.5);
      }
    },

    toggle: function () { this.set(!on); return on; },

    wanted: function () {
      try { return localStorage.getItem(PREF) === '1'; } catch (e) { return false; }
    }
  };

  window.Audio2006 = Audio;
})();
