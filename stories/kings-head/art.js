(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // No portraits or backdrops yet, so scenes show text on a plain background.
  G.art = {
    backdrops: {},
    speakers: [],
    portraits: [],
    names: {
      abaigh: 'Abaigh', nicole: 'Nicole', caitlin: 'Caitlin', cameron: 'Cameron', jimbo: 'Jimbo',
      wife: 'Julie', paiva: 'Paiva', kevin: 'Kevin', dan: 'Dan', drumm: 'Drumm',
      henue: 'Henue', liam: 'Liam', weston: 'Weston', simon: 'Simon'
    }
  };
})();
