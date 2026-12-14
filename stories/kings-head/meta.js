(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.meta = {
    id: 'kings-head',
    title: 'The King\'s Head',
    subtitle: 'Ireland, 1934',
    warning: [
      'This story is a murder mystery. It contains a shooting, the death of a police officer, blackmail, infidelity and an old family betrayal.',
      'It is a work of fiction. Take breaks when you need them.'
    ],
    startScene: 'K_prologue',
    epoch: [1934, 11, 8],
    startTime: 1140,
    startMet: ['abaigh', 'nicole', 'caitlin', 'cameron', 'paiva', 'jimbo', 'wife', 'simon', 'weston', 'liam', 'henue'],
    // Dan leads from the moment the police arrive; until then the story belongs to the whole room.
    protagonist: 'dan',
    narratorSpeakers: [],
    // The narrator holds no secrets of their own, so by default they only narrate.
    narratorPlays: false,
    minorRoles: ['wife', 'drumm'],
    // Roles one player must never (or should not) hold together; a person holding both would learn secrets they should not have.
    conflicts: [
      { roles: ['simon', 'paiva'], level: 'never' },
      { roles: ['simon', 'jimbo'], level: 'never' },
      { roles: ['paiva', 'jimbo'], level: 'never' },
      { roles: ['weston', 'simon'], level: 'never' },
      { roles: ['weston', 'paiva'], level: 'never' },
      { roles: ['weston', 'kevin'], level: 'never' },
      { roles: ['paiva', 'cameron'], level: 'never' },
      { roles: ['paiva', 'kevin'], level: 'never' },
      { roles: ['nicole', 'simon'], level: 'never' },
      { roles: ['nicole', 'paiva'], level: 'never' },
      { roles: ['paiva', 'liam'], level: 'never' },
      { roles: ['simon', 'liam'], level: 'never' },
      { roles: ['kevin', 'simon'], level: 'never' },
      { roles: ['dan', 'simon'], level: 'never' },
      { roles: ['dan', 'paiva'], level: 'never' },
      { roles: ['drumm', 'simon'], level: 'never' },
      { roles: ['drumm', 'paiva'], level: 'never' },
      { roles: ['dan', 'drumm'], level: 'avoid' },
      { roles: ['jimbo', 'wife'], level: 'avoid' },
      { roles: ['kevin', 'liam'], level: 'avoid' },
      { roles: ['henue', 'caitlin'], level: 'avoid' },
      { roles: ['henue', 'abaigh'], level: 'avoid' },
      { roles: ['nicole', 'caitlin'], level: 'avoid' }
    ],
    // Who a human should get first when there are fewer players than characters.
    rolePriority: ['dan', 'simon', 'paiva', 'weston', 'cameron', 'nicole', 'kevin', 'liam', 'henue', 'caitlin', 'abaigh', 'drumm', 'wife', 'jimbo'],
    // Once Dan is shot, Drumm speaks the lines the questioning gives Dan.
    standIn: { dan: function (d) { return d.flags && d.flags.paiva_shot ? 'drumm' : 'dan'; } },
    tokens: { cop: function (d) { return d.flags && d.flags.paiva_shot ? 'Drumm' : 'Dan'; } },
    assets: { portraits: 'stories/kings-head/assets/', backdrops: 'stories/kings-head/assets/' },
    propLabels: {},
    hideSuspicion: true,
    leads: [],
    // Extra score rows: value(d) is 0 to 1; weights are shared across the rows.
    scoreRows: [
      {
        label: 'Who was in the passage', weight: 1,
        value: function (d) { return ['C_PAIVA_OUT', 'C_VOICES', 'C_SAILING'].filter(function (c) { return d.clues.indexOf(c) !== -1; }).length / 3; }
      },
      {
        label: 'Tested Simon\'s story', weight: 1,
        value: function (d) {
          var has = function (c) { return d.clues.indexOf(c) !== -1; };
          return ((has('C_PHONE') ? 1 : 0) + (has('C_FUSE') ? 1 : 0) + (has('C_GUN') || has('C_GUN2') || has('C_ROBBERY') ? 1 : 0)) / 3;
        }
      },
      {
        label: 'Dug into 1914', weight: 1,
        value: function (d) { return ['C_PAPER', 'C_ENVELOPE', 'C_ARGUMENT', 'C_LETTER', 'C_PHOTO'].filter(function (c) { return d.clues.indexOf(c) !== -1; }).length / 5; }
      },
      {
        label: 'The ledger', weight: 1,
        value: function (d) { var f = d.flags || {}; return f.ledger_found ? 1 : f.paiva_escaped ? 0 : 0.3; }
      },
      {
        label: 'Dan came through the night', weight: 1,
        value: function (d) { return (d.flags || {}).paiva_shot ? 0 : 1; }
      }
    ],
    endings: {
      ACC_end_right: { score: 0.5, text: 'Right answer, no evidence' },
      ACC_end_partial: { score: 0.3, text: 'Half the truth' },
      ACC_end_wrong: { score: 0, text: 'The wrong people are named' },
      END_justice: { score: 1, text: 'Justice served' },
      END_unproven: { score: 0.5, text: 'Right answer, thin proof' },
      END_paiva_gone: { score: 0.4, text: 'Paiva got away with the ledger' },
      END_paiva_free: { score: 0.3, text: 'Paiva walked free' },
      END_simon_free: { score: 0.3, text: 'Simon walked free' },
      END_wrong: { score: 0, text: 'The wrong people are named' }
    }
  };
})();
