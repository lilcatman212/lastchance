(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // Tuning values. Scenes read these at runtime, so changing a number here is enough.
  G.config = {
    startActions: 10,   // investigation actions before time runs out
    clueThreshold: 4,   // counting clues (plus the syringe) needed to convict Amir
    confrontClues: 2,   // counting clues needed before "Confront Amir" appears
    suspectAt: 3,       // suspicion that makes Beth a suspect at the scene
    chargeAt: 6,        // suspicion after custody that leads to charges
    guiltyAt: 10        // suspicion at trial that leads to a conviction
  };
})();
