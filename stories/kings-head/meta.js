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
    // The epilogue shows what the table found, then keeps the solution behind an explicit reveal.
    epilogue: {
      evidence: function (d) {
        return (G.caseItems || []).filter(function (it) { return it.ids.some(function (id) { return d.clues.indexOf(id) !== -1; }); })
          .map(function (it) { return { title: it.title }; });
      },
      reveal: function (d) {
        var f = d.flags || {};
        var branch = {
          END_justice: 'Simon and Paiva were taken away together, and the ledger went into an evidence box.',
          END_unproven: 'You named the right two, but without proof that held they were sent home, and Paiva sailed with the ledger.',
          END_paiva_gone: 'Simon was taken, but Paiva slipped out in the confusion and the ledger left with him.',
          END_paiva_free: 'Simon was taken, and Paiva walked out of the door with the ledger.',
          END_simon_free: 'Paiva was taken, and Simon went back to his bar with his secrets intact.',
          END_wrong: 'The wrong people were named. Simon and Paiva got clean away.',
          ACC_end_right: 'Your table named the right pair before anyone had searched the pub, so nothing could be proved.',
          ACC_end_partial: 'Your table named Simon before anyone had searched the pub. He was part of it, but the second killer walked away unnamed.',
          ACC_end_wrong: 'Your table named the wrong people before anyone had searched the pub, and the real killers were never looked at.'
        }[d.ending] || 'The case closed on the evidence you had.';
        var arthur = f.weston_asked_quiet ? 'Arthur Whitmore survived Simon\u2019s attack in 1914 and walked away from this town. Weston learns it from a postcard a month later.'
          : f.weston_demanded ? 'Weston heard only Simon\u2019s confession, and believes for the rest of his life that his father was murdered in this house.'
          : f.weston_walked ? 'Weston never asked, so what became of his father stays an open question.'
          : '';
        var seen = d.flags || {};
        // A lead that never unlocked on this table's path was not missed.
        var unlocked = function (c) { return ((c.requires && c.requires.flags) || []).every(function (k) { return !!seen[k]; }); };
        var leads = ((G.scenes.K_hub && G.scenes.K_hub.choices) || []).filter(function (c) { return c.lead && !seen[c.lead] && unlocked(c); })
          .map(function (c) { return (c.group === 'Question' ? 'Not questioned: ' : 'Not investigated: ') + c.title; });
        var clues = (G.caseItems || []).filter(function (it) { return !it.ids.some(function (id) { return d.clues.indexOf(id) !== -1; }); })
          .map(function (it) { return it.title + ': ' + it.text; });
        return {
          branch: [branch].concat(arthur ? [arthur] : []),
          truth: [
            'Simon and Paiva planned Jimbo\u2019s death together. The fuse was reseated by a hand, the telephone line was already dead, and in the dark one of them fired the shot that killed him.',
            'Jimbo had spent twenty years being told he imagined things. He knew what happened to Arthur Whitmore in 1914: Simon struck him down in the cellar and took his ledger.',
            'Paiva never meant to share it. He planned to take the ledger and the noon sailing to New York, and leave Simon with nothing.'
          ],
          leads: leads,
          clues: clues
        };
      }
    },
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
