(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // counts: contributes to the evidence needed to reopen the case.
  G.clues = {
    C_NOTE:     { counts: true },
    C_HAND:     { counts: true },
    C_STRUGGLE: { counts: true },
    C_BUTTON:   { counts: false },
    C_ENTRY:    { counts: true },
    C_TEXT:     { counts: true },
    C_DRAFT:    { counts: true },
    C_DRIVE:    { counts: true },
    C_QUOTE:    { counts: true },
    C_VPN:      { counts: true },
    C_BMW:      { counts: true },
    C_ARGUMENT: { counts: false },
    C_FILE:     { counts: false },
    C_BUDDY:    { counts: false }
  };
})();
