(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.characters = {
    beth: {
      name: 'Beth', age: 35, role: 'Detective. You.',
      summary: 'Nine years working the hard parts of Chicago. Thick skin, quick hands, and a kitchen she keeps spotless. Married to Rebecca, expecting their first child.',
      mood: function () { return 'unsteady'; }
    },
    rebecca: {
      name: 'Rebecca', age: 32, role: 'Your wife. ER nurse.',
      summary: 'Serious about her work and radiant about the baby. She has spent a long time wanting to be a mother.',
      mood: function (d) { return d.flags.found_rebecca ? 'gone' : 'waiting at home'; }
    },
    marcus: {
      name: 'Marcus Hale', age: 38, role: 'Detective. Your partner.',
      summary: 'Four years in the next chair. Loud, loyal, and terrible at goodbyes. A wife and a young son, James.',
      mood: function (d) { return d.flags.has_friend ? 'loyal' : 'hurt'; }
    },
    doyle: {
      name: 'Ray Doyle', age: 54, role: 'Detective. Lead on the case.',
      summary: 'Gray at the temples, coffee on his tie. You taught him half of what he knows about reading a room.', defaultMood: 'guarded'
    },
    josh: {
      name: 'Josh', role: 'Rebecca\'s manager',
      summary: 'Strict about hospital policy, but not without a heart.', defaultMood: 'guarded'
    },
    jimmy: {
      name: 'Jimmy', age: 42, role: 'Rebecca\'s former patient',
      summary: 'Raised in foster homes after losing both parents. In and out of institutions since he was sixteen.', defaultMood: 'nervous'
    },
    richard: {
      name: 'Richard', age: 67, role: 'The neighbor',
      summary: 'A retired professor who lives alone and keeps his opinions loud and his curtains open.', defaultMood: 'hostile'
    },
    amir: {
      name: 'Amir', age: 28, role: 'Rebecca\'s brother',
      summary: 'A long-haul truck driver. The two siblings leaned on each other after their father died.', defaultMood: 'grieving'
    },
    janice: {
      name: 'Janice', age: 76, role: 'Rebecca\'s mother',
      summary: 'A widow whose memory is slipping. She lives among her old photographs.', defaultMood: 'confused'
    },
    sully: {
      name: 'Frank "Sully" Sullivan', age: 51, role: 'Cellmate',
      summary: 'A retired union electrician with a loud laugh and a long tab at Plus 1.', defaultMood: 'guarded'
    },
    mari: {
      name: 'Mari Ortega', age: 29, role: 'Waitress at the diner across from Plus 1',
      summary: 'Guarded, street-smart, and still annoyed about being walked out on.', defaultMood: 'guarded'
    }
  };
})();
