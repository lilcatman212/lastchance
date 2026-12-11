(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // counts: contributes to the evidence behind the final accusation.
  G.clues = {
    C_MUTTER:   { counts: true },
    C_PAPER:    { counts: true },
    C_ENVELOPE: { counts: true },
    C_ROBBERY:  { counts: true },
    C_GUN:      { counts: true },
    C_PHONE:    { counts: true },
    C_FUSE:     { counts: true },
    C_PAIVA_OUT: { counts: true },
    C_ARGUMENT: { counts: true },
    C_LETTER:   { counts: true },
    C_PHOTO:    { counts: true },
    C_SAILING:  { counts: true },
    C_GUN2:     { counts: true },
    C_VOICES:   { counts: true },
    C_CONFRONT: { counts: true },
    C_OVERHEARD: { counts: true },
    C_HENUE:    { counts: false },
    C_BROKE:    { counts: false },
    C_RAG:      { counts: false },
    C_FRAME:    { counts: true },
    C_HENUE_LOAN: { counts: false },
    C_PAYMENT:  { counts: false }
  };
})();
