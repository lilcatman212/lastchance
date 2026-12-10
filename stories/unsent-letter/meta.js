(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.meta = {
    id: 'unsent-letter',
    title: 'The Unsent Letter',
    subtitle: 'Westchester, 2009',
    warning: [
      'This story is a dark mystery. It contains the death of a man staged as a suicide, a gun, grief, war trauma and references to sexual assault committed by a soldier.',
      'It is a work of fiction. Take breaks when you need them.'
    ],
    startScene: 'U_call',
    epoch: [2009, 10, 6],
    startTime: 1090,
    startMet: ['john', 'sam'],
    protagonist: 'john',
    narratorSpeakers: [],
    // Keeps role secrets off the narrator's device-side view; the narrator only narrates by default.
    narratorPlays: false,
    minorRoles: ['dana', 'examiner'],
    assets: { portraits: 'stories/unsent-letter/assets/', backdrops: 'stories/unsent-letter/assets/' },
    propLabels: {
      blackberry: 'Sam\'s BlackBerry',
      computer: 'Sam\'s desktop computer'
    },
    suspicionLabel: 'Reyes\'s suspicion of John',
    leads: [],
    endings: {
      U_end_wrongful: { score: 0.05, text: 'The wrong man is named' },
      U_end_closed: { score: 0.1, text: 'The case is closed as a suicide' },
      U_end_airtight: { score: 1, text: 'Airtight conviction' },
      U_end_slippery: { score: 0.3, text: 'The hero slips away' }
    },
    // Extra score rows: value(d) is 0 to 1; weights are shared across the rows.
    scoreRows: [
      {
        label: 'Checked Marcus\'s alibi', weight: 1,
        value: function (d) { var f = d.flags || {}; return f.dana_confirmed ? 1 : f.marcus_trusted_unverified ? 0.3 : 0.5; }
      },
      {
        label: 'Left the scene untouched', weight: 1,
        value: function (d) { var f = d.flags || {}; return 1 - 0.5 * (f.touched_note ? 1 : 0) - 0.5 * (f.touched_button ? 1 : 0); }
      },
      {
        label: 'Showed the examiner the photographs', weight: 1,
        value: function (d) { return (d.flags || {}).shared_hand_me ? 1 : 0; }
      },
      {
        label: 'Shared the laptop with Reyes', weight: 1,
        value: function (d) { return (d.flags || {}).withheld_laptop ? 0 : 1; }
      },
      {
        label: 'Strength of the case', weight: 1,
        value: function (d) {
          var f = d.flags || {};
          var c = d.clues || [];
          var n = (c.indexOf('C_BUTTON_LAB') !== -1 && !f.touched_button ? 1 : 0) + (f.devon_testimony ? 1 : 0)
            + (c.indexOf('C_PINGS') !== -1 ? 1 : 0) + (c.indexOf('C_SFOLDER') !== -1 ? 1 : 0);
          return n / 4;
        }
      },
      {
        label: 'Approached Devon gently', weight: 1,
        value: function (d) { var f = d.flags || {}; return f.devon_bolted ? 0 : f.devon_testimony ? 1 : 0.5; }
      }
    ]
  };
})();
