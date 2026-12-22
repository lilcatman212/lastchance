(function () {
  'use strict';

  function scene(id) {
    var s = window.GAME.scenes[id];
    if (!s) throw new Error('Unknown scene: ' + id);
    return s;
  }

  function recap() {
    var d = State.data;
    var reg = window.GAME.clues;
    var total = Object.keys(reg).filter(function (k) { return reg[k].counts; }).length;
    var done = [];
    var missed = [];
    ((window.GAME.meta && window.GAME.meta.leads) || []).forEach(function (l) { (d.flags[l[0]] ? done : missed).push(l[1]); });
    var lines = ['Recap. You found ' + Conditions.countingClues(d) + ' of ' + total + ' clues that pointed toward the truth.'];
    if (done.length || missed.length) {
      lines.push('Followed up with: ' + (done.length ? done.join(', ') : 'no one') + '.');
      lines.push(missed.length ? 'Never followed up with: ' + missed.join(', ') + '.' : 'You followed every lead.');
    }
    return lines;
  }

  // A collect round asks every named player for a private pick; each field may depend on the story so far.
  function resolveCollect(c) {
    var d = State.data;
    function val(v) { return typeof v === 'function' ? v(d) : v; }
    return { prompt: val(c.prompt) || '', submit: val(c.submit) || '', options: val(c.options) || [], players: val(c.players) || null, exclude: val(c.exclude) || [], max: c.max || 1, store: val(c.store) };
  }

  // A story can hand a dead or absent character's lines to someone else, and name whoever now holds the role in narration.
  function standIn(who) {
    var m = window.GAME.meta && window.GAME.meta.standIn;
    return who && m && m[who] ? m[who](State.data) || who : who;
  }

  function fill(text) {
    var tokens = window.GAME.meta && window.GAME.meta.tokens;
    if (!tokens || typeof text !== 'string') return text;
    return text.replace(/\{(\w+)\}/g, function (all, key) { return tokens[key] ? tokens[key](State.data) : all; });
  }

  function render(s) {
    var paragraphs = (s.text || [])
      .filter(function (p) { return typeof p === 'string' || Conditions.check(p.if); })
      .map(function (p) { return typeof p === 'string' ? { t: fill(p) } : { t: fill(p.t), who: standIn(p.who), only: p.only }; });

    var choices = (s.choices || []).filter(function (c) { return Conditions.check(c.requires); });

    if (!choices.length && s.next) {
      choices = [{ label: s.continueLabel || 'Continue', next: s.next }];
    }
    if (s.recap) paragraphs = paragraphs.concat(recap().map(function (t) { return { t: t }; }));
    if (s.end) {
      choices = [{ label: 'See final score', action: 'title' }];
      if (s.retry) {
        choices.unshift({ label: 'Start over', action: 'restart' });
        choices.unshift({ label: 'Try again', action: 'retry' });
      }
    }
    if (!choices.length) {
      choices = [{ label: 'Return to title', action: 'title' }];
      paragraphs.push({ t: '[Dead end in scene ' + State.data.scene + ']' });
    }

    var hub = null;
    if (s.hub) {
      var flags = State.data.flags || {};
      hub = {
        title: s.hub.title, groups: s.hub.groups || [], actions: State.data.actions,
        used: s.choices.filter(function (c) { return c.lead && flags[c.lead]; }).map(function (c) { return { group: c.group, title: c.title, sub: c.sub }; })
      };
    }

    var caseView = s.caseView ? s.caseView(State.data) : null;

    var place = typeof s.place === 'function' ? s.place(State.data) : s.place;
    var who = Stage.speakerFor(State.data.scene);
    var bg = Stage.bgFor(place);
    if (Engine.hook) {
      Engine.hook.scene({
        id: State.data.scene, place: place, paragraphs: paragraphs, choices: s.prop ? [] : choices, who: who, bg: bg,
        prop: s.prop || null,
        hub: hub,
        caseView: caseView,
        privateVote: !!s.privateVote,
        final: !!s.end,
        // Decisions that belong to one character; 'lead' means whoever leads right now.
        ownerVisible: !!s.ownerVisible,
        owner: s.owner === 'lead' ? (State.data.lead || window.GAME.meta.protagonist) : (s.owner || null),
        once: !!s.once,
        collect: s.collect ? resolveCollect(s.collect) : null,
        forceVote: !!s.forceVote,
        autoPick: typeof s.autoPick === 'function' ? s.autoPick(State.data) : null,
        proceed: function () { Engine.choose({ next: s.next }); }
      });
      return;
    }
    UI.showGame();
    if (s.prop) {
      UI.showScene({ place: place, paragraphs: paragraphs, choices: [], bg: bg }, Engine.choose);
      setTimeout(function () {
        Props.open(s.prop, function () { Engine.choose({ next: s.next }); });
      }, 300);
      return;
    }
    UI.showScene({ place: place, paragraphs: paragraphs, choices: choices, who: who, bg: bg, hub: hub, caseView: caseView }, Engine.choose);
  }

  function snapshot(d) {
    var copy = JSON.parse(JSON.stringify(d));
    delete copy.cp;
    delete copy.cpn;
    return copy;
  }

  // Checkpoints live in State.data so saves and multiplayer rooms carry them along.
  function mark(id) {
    var d = State.data;
    d.cp = d.cp || {};
    d.cpn = (d.cpn || 0) + 1;
    d.cp[id] = { n: d.cpn, state: snapshot(d) };
  }

  function rewind(ids) {
    var d = State.data;
    var best = null;
    (ids || []).forEach(function (id) {
      var e = d.cp && d.cp[id];
      if (e && (!best || e.n > best.entry.n)) best = { id: id, entry: e };
    });
    if (!best) return false;
    var kept = {};
    Object.keys(d.cp).forEach(function (k) { if (d.cp[k].n <= best.entry.n) kept[k] = d.cp[k]; });
    State.data = JSON.parse(JSON.stringify(best.entry.state));
    State.data.cp = JSON.parse(JSON.stringify(kept));
    State.data.cpn = best.entry.n;
    Engine.enter(best.id, true);
    return true;
  }

  var Engine = {
    // Multiplayer sets this to take over rendering; null keeps single player unchanged.
    hook: null,

    start: function () {
      State.reset();
      this.enter(window.GAME.meta.startScene);
    },

    resume: function () {
      if (!State.load()) return false;
      this.enter(State.data.scene, true);
      return true;
    },

    enter: function (id, replay) {
      var s = scene(id);
      State.data.scene = id;
      if (!replay) { State.holdScene = id; State.apply(s.onEnter); State.holdScene = null; }
      if (s.checkpoint && !replay) mark(id);
      if (s.end) State.data.ending = id;
      State.save();
      if (s.route) {
        for (var i = 0; i < s.route.length; i++) {
          if (Conditions.check(s.route[i].if)) {
            State.holdScene = s.route[i].next;
            State.apply(s.route[i].effects);
            State.holdScene = null;
            Engine.enter(s.route[i].next);
            return;
          }
        }
        throw new Error('No route matched in ' + id);
      }
      render(s);
      if (s.end) State.clear();
    },

    choose: function (c) {
      State.holdScene = c.next || null;
      State.apply(c.effects);
      State.holdScene = null;
      if (c.action === 'retry') {
        var target = scene(State.data.ending || State.data.scene).retry;
        if (!rewind(target)) Engine.start();
        return;
      }
      if (c.action === 'restart') {
        Engine.start();
        return;
      }
      if (c.action === 'title') {
        if (Engine.hook) Engine.hook.title();
        else {
          var finished = State.data;
          Score.show(finished, { label: Epilogue.available() ? 'Continue' : 'Return to title', onClose: function () { Epilogue.after(finished, UI.showTitle); } });
        }
        return;
      }
      Engine.enter(c.next);
    }
  };

  window.Engine = Engine;
})();
