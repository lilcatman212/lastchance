(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // Which image sits behind each location, who stands on stage in each scene, and who has a portrait.
  G.art = {
    backdrops: {
      'A booth at a diner on Halsted': 'diner',
      'Amir\'s apartment': 'apartment_stripped',
      'Amir\'s apartment, above a laundromat': 'amir_apartment',
      'Amir\'s depot, Cicero Avenue': 'amir_depot',
      'Area headquarters': 'police_hq',
      'County lockup': 'lockup',
      'Downtown police station': 'police_hq',
      'Doyle\'s car, outside the county jail': 'police_hq',
      'Hope Street shelter, Washington Street': 'shelter',
      'Interview room 2, downtown': 'interview_room',
      'Janice\'s brownstone, Rogers Park': 'janice_brownstone',
      'Plus 1, back office': 'bar_plus1',
      'Plus 1, downtown': 'bar_plus1',
      'Richard\'s apartment, across the courtyard': 'richard_apartment',
      'St. Anne\'s Memorial, ER': 'hospital_er',
      'The bathroom': 'apartment_bathroom',
      'The break room': 'break_room',
      'The corner desk': 'apartment_desk',
      'The criminal courthouse': 'courthouse',
      'The diner across from Plus 1': 'diner_alley',
      'The front hall': 'apartment_hall',
      'The funeral home on Clark Street': 'funeral_home',
      'The kitchen table': 'apartment_kitchen',
      'The loading dock': 'loading_dock',
      'The squad room': 'squad_room',
      'The stairwell landing': 'stairwell',
      'Your apartment': 'apartment_kitchen',
      'Your apartment, downtown': 'apartment_hall',
      'Your car, outside your building': 'street_night',
      'Your kitchen': 'apartment_kitchen',
      'Your kitchen table': 'apartment_kitchen'
    },

    // First matching rule wins. Scenes with no match have no one on stage.
    speakers: [
      [/^L_josh/, 'josh'],
      [/^L_marcus$/, 'marcus'],
      [/^L_richard/, 'richard'],
      [/^(L_janice|J_)/, 'janice'],
      [/^L_plus1(_calm|_neutral|_hostile)?$/, 'walt'],
      [/^L_mari/, 'mari'],
      [/^JM_(found|calm|neutral|snap)$/, 'jimmy'],
      [/^(F1|F2|F3|F_win)$/, 'jimmy'],
      [/^(A1_|A2_|E_confession)/, 'amir'],
      [/^(T_lockup|T_sully)/, 'sully'],
      [/^(Q0_|Q1_|Q2_|Q3_|Q_cleared|Q_suspect|C1_|C2_|C3_|C_released|W_|X_amir$|E_justice|E_walks|E_acc_|EP_clinic_news)/, 'doyle']
    ],

    portraits: ['beth', 'josh', 'richard', 'amir', 'janice', 'jimmy', 'mari', 'marcus', 'doyle', 'sully', 'walt'],

    names: {
      beth: 'Beth', rebecca: 'Rebecca', josh: 'Josh', richard: 'Richard', amir: 'Amir', janice: 'Janice', jimmy: 'Jimmy',
      mari: 'Mari', marcus: 'Marcus', doyle: 'Doyle', sully: 'Sully', walt: 'Walt', tony: 'Tony', kev: 'Kev', moss: 'Moss'
    }
  };
})();
