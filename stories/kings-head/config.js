(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.config = {
    startActions: 7,   // questions and searches before the storm returns
    clueThreshold: 5,
    suspectAt: 3,
    guiltyAt: 6,
    day: 1440
  };
})();
