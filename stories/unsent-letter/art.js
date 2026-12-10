(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // No portraits or backdrops yet; cards show initials and scenes show text only.
  G.art = {
    backdrops: {},
    speakers: [],
    portraits: [],
    names: {
      john: 'John', sam: 'Sam', reyes: 'Reyes', rachel: 'Rachel',
      marcus: 'Marcus', elena: 'Elena', dana: 'Dana', examiner: 'Dr. Nair', devon: 'Devon', mercer: 'Mercer'
    }
  };
})();
