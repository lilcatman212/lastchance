(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.scenes.D1_scene = {
    place: 'Your apartment, downtown',
    onEnter: [
      { set: { found_rebecca: true } },
      { if: { flags: ['has_friend'] }, setTime: 1385 },
      { if: { flags: ['left_quiet'] }, setTime: 1370 }
    ],
    text: [
      'The elevator in your building has been broken since August, so you climb the stairs with the jar of pickles knocking against your hip. Fourth floor. The hallway smells like someone else\'s dinner.',
      'Your door is not locked. Rebecca always locks it. You tell yourself she forgot.',
      '"Bec? I got the pickles."',
      'The only light comes from the kitchen, a thin yellow wedge across the hallway floor. No answer. No television, no radio, none of the sounds a person makes in a home.',
      'She is on the kitchen floor.',
      'She is on her side, one arm curled around her belly the way she held it on the couch every night for eight months. Her scrubs are twisted at the hip. Her mouth is open. A thin dried line of foam runs from the corner of it to the tile, and her lips are the color of old dishwater.',
      'The jar leaves your hand and breaks across the floor. You do not hear it.',
      'Nine years of training scream at you in one voice, and your body answers in another.'
    ],
    choices: [
      { label: 'Fall to your knees and take her in your arms.', next: 'D1_hold' },
      { label: 'Two fingers to her throat. Nothing. Then step back and keep your hands where you can see them.', next: 'D1_preserve' }
    ]
  };

  G.scenes.D1_hold = {
    place: 'Your kitchen',
    onEnter: {
      advance: 35,
      set: { touched_scene: true },
      journal: ['Found Rebecca dead on the kitchen floor. I held her. I put my hands, my knees and my tears all over a crime scene.']
    },
    text: [
      'Her skin is cold. Not cool, cold, and her jaw has already begun to set. You pull her against your chest and you say her name, and you say it again, and the sound that comes out of you is one you have only ever heard in other people\'s hallways.',
      'Her belly does not move. You press your palm flat against it and wait for the kick that has been keeping you awake since August. It does not come.',
      {
        t: 'You don\'t know how long you stay like that. When you finally lift your head, the clock on the stove reads 11:40. Your shirt is soaked through, and the floor around you is a mess of broken glass and brine.',
        if: { flags: ['has_friend'] }
      },
      {
        t: 'You don\'t know how long you stay like that. When you finally lift your head, the clock on the stove reads 11:25. Your shirt is soaked through, and the floor around you is a mess of broken glass and brine.',
        if: { notFlags: ['has_friend'] }
      },
      'Whatever was in this kitchen before you walked in, you have trampled it.'
    ],
    next: 'D2_decide'
  };

  G.scenes.D1_preserve = {
    place: 'Your kitchen',
    onEnter: {
      advance: 15,
      set: { scene_preserved: true },
      journal: [
        'Found Rebecca dead on the kitchen floor. I checked her pulse and stepped back.',
        'No forced entry. The front door was unlocked, so Rebecca let whoever it was inside.',
        'A glass of orange juice tipped over on the counter. Her BlackBerry face down on the kitchen table, charging.'
      ]
    },
    text: [
      'Her skin is cold under your fingers. There is no pulse. There was never going to be one. You say her name once, quietly, and then you make yourself stand up.',
      'You back away until your shoulders touch the refrigerator, the way you would tell a rookie to, and you breathe through your teeth. Look. Then think. Do not feel yet. Feel after.',
      'No forced entry. The front door was unlocked, but the frame is clean and the deadbolt is intact. The window by the fire escape is shut and latched. Whoever came in tonight, she let them in.',
      'A glass of orange juice lies tipped on the counter beside an open cabinet. The juice has pooled and gone tacky. Her BlackBerry sits face down on the kitchen table, charging.',
      {
        t: 'The clock on the stove reads 11:20. You have been standing here for longer than you thought.',
        if: { flags: ['has_friend'] }
      },
      {
        t: 'The clock on the stove reads 11:05. You have been standing here for longer than you thought.',
        if: { notFlags: ['has_friend'] }
      }
    ],
    next: 'D2_decide'
  };

  G.scenes.D2_decide = {
    place: 'Your kitchen',
    text: [
      'The apartment is quiet in the way only a place with a body in it is quiet.',
      {
        t: 'You could call it in. The people who answer will be your colleagues, the same people who threw you a send-off a few hours ago.',
        if: { flags: ['has_friend'] }
      },
      {
        t: 'You could call it in. The people who answer will be your colleagues, the same people you walked out on tonight.',
        if: { notFlags: ['has_friend'] }
      },
      'They will do it properly. They will also look at you, because the first person anyone looks at in a house like this is the one who found her. You have sat on the other side of that table.',
      {
        t: 'And you are standing in the wreckage of your own fingerprints. You can already hear how it will read in a report.',
        if: { flags: ['touched_scene'] }
      },
      'Or you could tell no one. Not yet. Every hour that passes, a trail goes colder, and nobody on earth wants the truth more than you do.'
    ],
    choices: [
      { label: 'Call it in.', effects: { set: { reported: true } }, next: 'Q0_arrive' },
      { label: 'Tell no one. Investigate this yourself.', next: 'S1_alone' }
    ]
  };

  G.scenes.S1_alone = {
    place: 'Your kitchen',
    onEnter: { advance: 15, set: { investigating_alone: true }, journal: ['I told no one. I covered Rebecca with the quilt from the couch and started looking.'] },
    text: [
      'You put the phone back in your pocket. The silence settles around you like a held breath.',
      'You take the quilt from the back of the couch and lay it over her, tucking the edge under her shoulder the way she used to tuck you in. Then you wash your hands, because nine years have taught you that the next thing you do should be done clean.',
      'Nobody knows yet. That is the problem, and it is the only advantage you have.'
    ],
    next: 'H_hub'
  };
})();
