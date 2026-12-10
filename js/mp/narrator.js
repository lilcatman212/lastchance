(function () {
  'use strict';

  var PROP_LABELS = {
    blackberry: 'Rebecca\'s BlackBerry',
    computer: 'the family computer',
    'case': 'Rebecca\'s insulin case',
    shoe: 'Rebecca\'s work shoe'
  };

  var started = false;
  var held = null; // the scene the narrator's engine is waiting on
  var resuming = false;
  var pendingSay = null; // Beth's spoken lines for the option just chosen

  var hook = {
    scene: function (p) {
      held = p;
      // A menu scene marked `once` narrates its opening only the first time it is shown.
      var seen = State.data.seen = State.data.seen || [];
      var replay = p.once && !resuming && seen.indexOf(p.id) !== -1;
      if (seen.indexOf(p.id) === -1) seen.push(p.id);
      var beats = (replay ? [] : Stage.beats(p.paragraphs, p.who)).map(function (b) {
        var out = { type: b.type, text: b.text };
        if (b.type === 'say') out.who = b.who;
        return out;
      });
      if (pendingSay && !resuming) {
        beats = pendingSay.map(function (t) { return { type: 'say', who: 'beth', text: t }; }).concat(beats);
      }
      pendingSay = null;
      MPNet.send({
        type: 'scene',
        resume: resuming,
        state: State.data,
        scene: {
          id: p.id, place: p.place || '', bg: p.bg, clock: UI.clockText(State.data.time), beats: beats, final: !!p.final,
          choices: p.choices.map(function (c) { return { label: c.label }; }),
          prop: p.prop ? { type: p.prop.type, label: PROP_LABELS[p.prop.type] || 'an item', spec: p.prop } : null
        }
      });
      resuming = false;
    },

    title: function () {
      held = null;
      MPNet.send({ type: 'ended' });
    }
  };

  function begin(room) {
    started = true;
    State.useSlot('mp');
    Engine.hook = hook;
    if (room.state && room.state.scene) {
      State.reset();
      Object.assign(State.data, room.state);
      resuming = true;
      Engine.enter(State.data.scene, true);
    } else {
      Engine.start();
    }
  }

  function sync(room, you) {
    if (you !== room.narratorId || room.phase !== 'play') {
      if (started && room.phase !== 'play') MPNarrator.stop();
      return;
    }
    if (!started) begin(room);
  }

  MPNet.listen(function (msg) {
    if (msg.type === 'room') sync(msg.room, msg.you);
    else if (msg.type === 'propDone' && held && held.prop) {
      var p = held;
      held = null;
      Object.assign(State.data, msg.state);
      State.save();
      p.proceed();
    } else if (msg.type === 'chosen' && held && !held.prop) {
      var c = held.choices[msg.index];
      if (!c) return;
      var lines = (window.GAME.choiceLines || {})[held.id + '|' + c.label];
      pendingSay = lines ? lines.slice() : null;
      held = null;
      Engine.choose(c);
    }
  });

  window.MPNarrator = {
    stop: function () {
      if (Engine.hook === hook) Engine.hook = null;
      started = false;
      held = null;
      pendingSay = null;
      resuming = false;
      State.useSlot('sp');
    }
  };
})();
