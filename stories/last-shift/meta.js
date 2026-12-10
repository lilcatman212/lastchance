(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.meta = {
    id: 'last-shift',
    title: 'Last Shift',
    subtitle: 'Chicago, 2006',
    warning: [
      'This game is a dark thriller. It contains graphic violence, the death of a pregnant woman and her unborn child, grief, addiction, mental illness and bigoted language used by characters.',
      'It is a work of fiction. Take breaks when you need them.'
    ],
    startScene: 'P0_intro',
    epoch: [2006, 10, 26],
    startTime: 1308,
    startMet: ['beth', 'rebecca'],
    protagonist: 'beth',
    narratorSpeakers: ['rebecca'],
    minorRoles: ['walt', 'tony', 'kev', 'moss'],
    assets: { portraits: 'assets/portraits/', backdrops: 'assets/backdrops/' },
    propLabels: {
      blackberry: 'Rebecca\'s BlackBerry',
      computer: 'the family computer',
      'case': 'Rebecca\'s insulin case',
      shoe: 'Rebecca\'s work shoe'
    },
    suspicionLabel: 'Suspicion on Beth',
    leads: [
      ['lead_josh', 'Josh'], ['lead_richard', 'Richard'], ['lead_amir', 'Amir'], ['lead_janice', 'Janice'],
      ['lead_jimmy', 'Jimmy'], ['lead_marcus', 'Marcus'], ['lead_plus1', 'Plus 1'], ['lead_mari', 'Mari']
    ],
    endings: {
      END_confession: { score: 1, text: 'Amir confessed' },
      END_justice: { score: 0.85, text: 'The killer was caught' },
      END_fled: { score: 0.2, text: 'The killer got away' },
      E_walks: { score: 0.2, text: 'The killer walks' },
      E_acc_jimmy: { score: 0.05, text: 'The wrong person accused' },
      E_acc_josh: { score: 0.05, text: 'The wrong person accused' },
      E_acc_richard: { score: 0.05, text: 'The wrong person accused' },
      E_acc_janice: { score: 0.05, text: 'The wrong person accused' },
      F_lose: { score: 0, text: 'Killed at the shelter' },
      T_guilty: { score: 0, text: 'Convicted' }
    }
  };
})();
