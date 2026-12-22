(function () {
  'use strict';
  var S = window.GAME.scenes;
  var TRUTH = ['paiva', 'simon'];

  // People anyone in the room might name; the police and the victim are not among them.
  var TARGETS = ['abaigh', 'nicole', 'caitlin', 'cameron', 'paiva', 'kevin', 'henue', 'liam', 'weston', 'simon', 'wife'];

  function flags(d) { return d.flags || {}; }
  function isAccuse(r) { return r.ids[0] === 'accuse'; }
  function accusers(d) { return flags(d).priv_acc_pick || []; }

  // The next accusation nobody has voted on yet, or -1 once all are done.
  function current(d) {
    var list = accusers(d);
    for (var i = 0; i < list.length; i++) if (flags(d)['priv_acc_vote_' + i] === undefined) return i;
    return -1;
  }

  function lastDone(d) {
    var n = 0;
    while (flags(d)['priv_acc_vote_' + n] !== undefined) n += 1;
    return n - 1;
  }

  function agreed(d, i) {
    return (flags(d)['priv_acc_vote_' + i] || []).every(function (r) { return r.ids[0] === 'agree'; });
  }

  function names(ids) { return ids.map(function (id) { return window.Stage.nameOf(id); }).join(' and '); }

  function who(a) { return a.roles.length ? names(a.roles) : a.name; }

  function headline(d) {
    var a = accusers(d)[current(d)];
    return a ? who(a) + ' accuses ' + names(a.ids) : 'The accusation';
  }

  S.ACC_choice = {
    place: 'The King\'s Head',
    checkpoint: true,
    text: ['Nobody can say what happened. The room has to decide: send for the police, or name the killer yourselves.'],
    collect: {
      store: 'priv_acc_call',
      prompt: 'Call the police, or accuse someone?',
      options: [{ id: 'police', label: 'Call the police' }, { id: 'accuse', label: 'Accuse someone' }]
    },
    next: 'ACC_route'
  };

  S.ACC_route = {
    route: [
      { if: function (d) { return !(flags(d).priv_acc_call || []).some(isAccuse); }, next: 'K_police' },
      { next: 'ACC_pick' }
    ]
  };

  S.ACC_pick = {
    place: 'The King\'s Head',
    text: ['Those who chose to accuse now decide, privately, who they believe did it.'],
    collect: {
      store: 'priv_acc_pick',
      prompt: 'Who do you suspect?',
      submit: 'Submit accusation',
      max: 2,
      options: function () { return TARGETS.map(function (id) { return { id: id, label: window.Stage.nameOf(id) }; }); },
      players: function (d) { return (flags(d).priv_acc_call || []).filter(isAccuse).map(function (r) { return r.player; }); }
    },
    next: 'ACC_pitch'
  };

  S.ACC_pitch = {
    place: headline,
    text: ['Stand and make your case. Say, out loud and in character, why you believe it. The room will decide whether it is convinced.'],
    next: 'ACC_vote'
  };

  S.ACC_vote = {
    place: headline,
    text: ['Does the room believe it?'],
    collect: {
      store: function (d) { return 'priv_acc_vote_' + current(d); },
      prompt: 'Do you agree with this accusation?',
      options: [{ id: 'agree', label: 'Agree' }, { id: 'disregard', label: 'Disregard' }],
      exclude: function (d) { var a = accusers(d)[current(d)]; return a ? [a.player] : []; }
    },
    next: 'ACC_tally'
  };

  // Every voter must agree for an accusation to stand; otherwise the next accuser speaks, and if none stand the police are called.
  S.ACC_tally = {
    route: [
      { if: function (d) { return agreed(d, lastDone(d)); }, next: 'ACC_resolve' },
      { if: function (d) { return current(d) !== -1; }, next: 'ACC_pitch' },
      { next: 'K_police' }
    ]
  };

  S.ACC_resolve = {
    route: [
      {
        if: function (d) { return accusers(d)[lastDone(d)].ids.slice().sort().join() === TRUTH.join(); },
        next: 'ACC_end_right'
      },
      { if: function (d) { return accusers(d)[lastDone(d)].ids.join() === 'simon'; }, next: 'ACC_end_partial' },
      { next: 'ACC_end_wrong' }
    ]
  };

  S.ACC_end_right = {
    place: 'The King\'s Head',
    text: ['You named Simon and Paiva, and you were right. You have no proof and no ledger, but you have the truth.'],
    end: true,
    ending: 'Right answer, no evidence'
  };

  S.ACC_end_partial = {
    place: 'The King\'s Head',
    text: ['You named Simon, and you were right as far as it goes. Somebody else in the room walks away free.'],
    end: true,
    ending: 'Half the truth'
  };

  S.ACC_end_wrong = {
    place: 'The King\'s Head',
    text: ['The room names the wrong people. The real killers watch it happen and say nothing.'],
    end: true,
    ending: 'The wrong people are named',
    retry: ['ACC_choice']
  };
})();
