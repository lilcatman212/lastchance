(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // Portraits only; no backdrops yet, so scenes show text on a plain background.
  G.art = {
    backdrops: {},
    speakers: [],
    portraits: ['john', 'sam', 'reyes', 'rachel', 'marcus', 'elena', 'dana', 'examiner', 'devon', 'mercer'],
    names: {
      john: 'John', sam: 'Sam', reyes: 'Reyes', rachel: 'Rachel',
      marcus: 'Marcus', elena: 'Elena', dana: 'Dana', examiner: 'Dr. Nair', devon: 'Devon', mercer: 'Mercer'
    }
  };
})();
