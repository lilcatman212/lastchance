(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // counts: contributes to the four-clue accusation threshold. C_SYRINGE is also required.
  G.clues = {
    C_SYRINGE:          { counts: true,  points: 'amir' },
    C_EMAIL_CLINIC:     { counts: false, points: 'amir' },
    C_TEXT_AMIR:        { counts: false, points: 'amir' },
    C_SULLY_AMIR:       { counts: true,  points: 'amir' },
    C_PUB_GIRL:         { counts: true,  points: 'amir' },
    C_CAMERA:           { counts: false, points: 'amir' },
    C_MARI:             { counts: true,  points: 'amir' },
    C_JANICE_RENT:      { counts: true,  points: 'amir' },
    C_RICHARD_SIGHTING: { counts: true,  points: 'amir' },
    C_JIMMY_CLOSE:      { counts: true,  points: 'amir' },
    C_JOSH_CALL:        { counts: true,  points: 'amir' },
    C_AMIR_SLIP:        { counts: true,  points: 'amir' },
    C_SHOE_BLOOD:       { counts: false, points: 'jimmy' }
  };
})();
