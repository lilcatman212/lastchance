(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  G.scenes.P0_intro = {
    place: 'The squad room',
    onEnter: {
      meet: ['marcus'],
      journal: ['Sunday, November 26, 2006. My last shift at the department.']
    },
    text: [
      'Sunday, November 26, 2006. Nine years of coffee rings have worn pale circles into this desk, and tonight you are packing them into a cardboard box.',
      'Next Monday you start at a new office across the city: regular hours, a quieter caseload, a nursery to paint. Rebecca is eight months along, and she made you swear this would be the last night shift you ever worked.',
      { t: 'Your phone buzzes against the desk. A text from her: "Home by 11? Don\'t forget the pickles. xo"', who: 'rebecca' },
      'Marcus Hale drops a sheet cake onto the stack of files in front of you. The frosting reads GOOD LUCK BETHE. Whoever ordered it ran out of room.',
      { t: '"Break room," he says. "Everyone\'s waiting. Fifteen minutes. Don\'t make me carry your box and your guilt."', who: 'marcus' }
    ],
    choices: [
      { label: 'Stay for the party.', next: 'P0_celebrate' },
      { label: 'Slip out the back with your box.', next: 'P0_leave' }
    ]
  };

  G.scenes.P0_celebrate = {
    place: 'The break room',
    onEnter: {
      set: { has_friend: true },
      trust: { marcus: 2 },
      journal: ['The team threw me a send-off. Marcus Hale told me to call him for anything, day or night.']
    },
    text: [
      'Thirty people squeeze into a room built for ten. Someone has taped balloons to the vending machine. Someone else has hidden a bottle of bourbon in the filing cabinet and thinks nobody knows.',
      'Marcus taps a plastic fork against a coffee mug. "Nine years," he says. "Nine years, and she never once let me drive." The room roars while Beth laughs harder than the joke deserves.',
      'You keep catching yourself checking the clock. At half past ten Marcus notices and steers you toward the door with a hand on your shoulder.',
      { t: '"Go home to your wife." He lowers his voice. "And Beth. Whatever you need, any time, day or night. Whatever it is, you call me. I mean that."', who: 'marcus' },
      'You tell him you will. It is just before eleven when you reach the corner store. The clerk is already pulling the gate down, and you talk him into one jar of dill pickles.'
    ],
    next: 'D1_scene'
  };

  G.scenes.P0_leave = {
    place: 'The loading dock',
    onEnter: {
      set: { left_quiet: true },
      trust: { marcus: -1 },
      journal: ['I left the department without saying goodbye to anyone.']
    },
    text: [
      'You tape the box shut, lift it onto your hip, and take the stairwell instead of the elevator. Behind you the break room is humming with laughter, and a sheet cake with your misspelled name is slowly going stale.',
      'The loading dock door lets out a thin shriek. Outside, the wind off the lake is cold enough to hurt your teeth. You tell yourself you will say proper goodbyes another day.',
      'Your phone buzzes once in your pocket. Marcus: "Really? Not even a hug?" Then, a minute later: "Go home. Give my best to Rebecca. Maybe I can stop by next week with some of the old baby clothes my wife and I have from when James was a baby?" You don\'t text back.',
      'At ten-thirty you pull up outside a corner store with its lights half off and buy the last jar of dill pickles on the shelf.'
    ],
    next: 'D1_scene'
  };
})();
