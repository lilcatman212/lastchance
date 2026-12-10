(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.config = {
    startActions: 99,   // this story runs on the clock, not on a count of actions
    clueThreshold: 5,   // counting clues needed to reopen the case
    suspectAt: 3,       // Reyes's suspicion of John that makes John a suspect
    guiltyAt: 6,        // used by the score screen
    rachelArrives: 540, // minutes after midnight: Rachel comes home at 9:00 AM Saturday
    day: 1440
  };
})();
