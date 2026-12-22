(function () {
  'use strict';

  function meta() { return window.GAME.meta; }

  function evidenceLabel(prop) {
    var ev = prop.type === 'evidence' && (window.GAME.evidence || {})[prop.ref];
    return ev ? ev.label : '';
  }

  var started = false;
  var held = null; // the scene the narrator's engine is waiting on
  var resuming = false;
  var lastAck = 0;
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
        if (b.type === 'say' || b.only) out.who = b.who;
        if (b.only) out.only = b.only;
        return out;
      });
      if (pendingSay && !resuming) {
        beats = pendingSay.lines.map(function (t) { return { type: 'say', who: pendingSay.who, text: t }; }).concat(beats);
      }
      pendingSay = null;
      MPNet.send({
        type: 'scene',
        resume: resuming,
        state: State.data,
        scene: {
          id: p.id, place: p.place || '', bg: p.bg, clock: UI.clockText(State.data.time), beats: beats, final: !!p.final, choiceOwner: p.owner || null, choiceVisible: !!p.ownerVisible,
          choices: p.choices.map(function (c) { return { label: c.label, group: c.group, title: c.title, sub: c.sub }; }),
          hub: p.hub,
          caseView: p.caseView,
          privateVote: !!p.privateVote,
          autoPick: p.autoPick,
          forceVote: !!p.forceVote,
          collect: p.collect,
          prop: p.prop ? { type: p.prop.type, label: evidenceLabel(p.prop) || (meta().propLabels || {})[p.prop.type] || 'an item', spec: p.prop } : null
        }
      });
      resuming = false;
    },

    title: function () {
      held = null;
      MPNet.send({ type: 'ended' });
    }
  };

  // Acks are replayed on rejoin; only the first one for the scene being held may act, and never an older round's.
  function fresh(msg) {
    if (msg.sceneId && held && msg.sceneId !== held.id) return false;
    if (typeof msg.seq === 'number') {
      if (msg.seq <= lastAck) return false;
      lastAck = msg.seq;
    }
    return true;
  }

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
      // The lead's device only holds its own slice of private notes and checkpoints; never let it overwrite the full copy.
      var incoming = Object.assign({}, msg.state);
      ['priv', 'cp', 'cpn', 'seen'].forEach(function (k) { delete incoming[k]; });
      // Flags and trust are merged so notes the lead never saw (priv_ flags) survive.
      ['flags', 'trust'].forEach(function (k) {
        if (incoming[k]) { Object.assign(State.data[k] = State.data[k] || {}, incoming[k]); delete incoming[k]; }
      });
      Object.assign(State.data, incoming);
      State.save();
      p.proceed();
    } else if (msg.type === 'collected' && held && held.collect && fresh(msg)) {
      var round = held;
      held = null;
      State.data.flags = State.data.flags || {};
      State.data.flags[round.collect.store] = msg.result;
      State.save();
      Engine.choose(round.choices[0]);
    } else if (msg.type === 'chosen' && held && !held.prop && fresh(msg)) {
      var c = held.choices[msg.index];
      if (!c) return;
      var lines = (window.GAME.choiceLines || {})[held.id + '|' + c.label];
      // Lines belong to whoever owns the decision, else the current lead; a story can give each speaker their own version.
      var speaker = held.owner || State.data.lead || meta().protagonist;
      var picked = Array.isArray(lines) ? lines : lines && (lines[speaker] || lines.any);
      pendingSay = picked ? { who: speaker, lines: picked.slice() } : null;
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
      lastAck = 0;
      State.useSlot('sp');
    }
  };
})();
