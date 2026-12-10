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
    minorRoles: [],
    assets: { portraits: 'stories/unsent-letter/assets/', backdrops: 'stories/unsent-letter/assets/' },
    propLabels: {
      blackberry: 'Sam\'s BlackBerry',
      computer: 'Sam\'s desktop computer'
    },
    suspicionLabel: 'Reyes\'s suspicion of John',
    leads: [],
    endings: {
      U_tbc: { score: 0.5, text: 'The case stays open' }
    }
  };
})();
