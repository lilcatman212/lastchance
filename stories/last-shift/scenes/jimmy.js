(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // trust.fightbad counts bad fight choices; two or more means Beth loses.

  S.JM_arrive = {
    place: 'Hope Street shelter, Washington Street',
    text: [
      'Hope Street occupies a former warehouse with bars on the windows and a smell of boiled cabbage and wet wool. Cots in rows, a hundred of them, with a hundred stories lying on them. Most of the men in here are exactly what you think they are, and the rest are worse off.',
      'You keep your hand loose near your hip and your back to the wall. A volunteer in a church sweatshirt watches you from behind the intake desk.'
    ],
    choices: [
      { label: 'Ask the volunteer at the desk, politely.', next: 'JM_found' },
      { label: 'Push through the dormitory, scanning faces.', effects: { set: { shelter_noise: true } }, next: 'JM_pushed' }
    ]
  };

  S.JM_pushed = {
    place: 'Hope Street shelter, Washington Street',
    text: [
      'You work down the rows, reading faces. Some men look away. One catches your sleeve and doesn\'t let go until you break his grip. Another says something about cops that you let pass.',
      'The room gets restless. Cots creak, voices mutter, a bottle rolls across the floor.',
      'You find him at the far end, in the last cot by the wall.'
    ],
    next: 'JM_found'
  };

  S.JM_found = {
    place: 'Hope Street shelter, Washington Street',
    onEnter: { meet: ['jimmy'] },
    text: [
      { t: 'The volunteer points without a word to the far wall. "Last cot. He doesn\'t sleep much. Be gentle."', if: { notFlags: ['shelter_noise'] } },
      'Jimmy is asleep on his side. He is a huge man, six-foot-two, with hands like shovels folded under his chin and a face that sits crooked on his skull. In sleep he looks about nine years old.',
      { t: 'He is not quite asleep. His eyes slide open as you stop, and the whole room has made him wary.', if: { flags: ['shelter_noise'] } },
      { t: 'Somebody has been at him in the night. His lip is split, one eye is swollen shut, and his shoes are gone. A man two cots down says nothing and looks at the wall.', if: { flags: ['jimmy_bad_night'] } },
      'He doesn\'t know you. He only knows what you might be.'
    ],
    choices: [
      { label: 'Crouch to his level. Say your name softly.', requires: function (d) { return !d.flags.shelter_noise && !d.flags.jimmy_bad_night; }, effects: { trust: { jimmy: 2 } }, next: 'JM_calm' },
      { label: 'Crouch to his level. Say your name softly.', requires: function (d) { return d.flags.shelter_noise || d.flags.jimmy_bad_night; }, effects: { trust: { jimmy: 1 } }, next: 'JM_neutral' },
      { label: 'Touch his shoulder. Ask if he is Jimmy.', next: 'JM_neutral' },
      { label: 'Stand over him. "Up. We need to talk."', effects: { trust: { jimmy: -2 } }, next: 'JM_snap' }
    ]
  };

  S.JM_calm = {
    place: 'Hope Street shelter, Washington Street',
    onEnter: {
      clue: ['C_JIMMY_CLOSE'],
      journal: [
        'Jimmy was Rebecca\'s friend. She told him she had always wanted a baby, that she felt like somebody had been following her, and that someone close to her was not happy about the pregnancy.'
      ]
    },
    text: [
      'You crouch until your eyes are level with his. "I\'m Beth. Rebecca was my wife."',
      'Jimmy stares. His big hands open and close once. "Rebecca\'s... Rebecca\'s Beth?" His lip trembles. "She talked about you. She said you were the best person she knew."',
      { t: 'He swallows. "Is it... am I going back to the hospital?" You tell him no, and mean it, and the fight goes out of his shoulders all at once.', if: { notFlags: ['shoe_examined'] } },
      { t: 'You ask about the blood. His shoulders hunch, but you keep your voice low. "She was fixing my hand," he whispers. "I tried to leave the ward Friday. I cut it on the gate. She cleaned it for me in the supply closet. She said not to tell, they would take me back. I won\'t tell. Don\'t take me back."', if: { flags: ['shoe_examined'] } },
      '"She was the only one who came," he says. "Every day. She said she always wanted a baby, ever since she was little. She was so happy, Beth. But lately, she said she felt like somebody was following her. And she said somebody close to her wasn\'t happy about it. She wouldn\'t say who."',
      'He wipes his nose with the back of a hand the size of a dinner plate. "She was my friend," he says. "I didn\'t hurt her. I swear. I couldn\'t."',
      'You believe him.'
    ],
    next: 'H_loop'
  };

  S.JM_neutral = {
    place: 'Hope Street shelter, Washington Street',
    onEnter: { journal: ['Jimmy is wary of me. He is afraid I will take him back to the hospital.'] },
    text: [
      'Jimmy sits up so fast the cot shrieks. His eyes dart to your hands, your belt, the door behind you.',
      '"Are you from the hospital?" His voice is thin. "I\'m not going back. I was good. I was good for months."',
      { t: 'You mention the blood on the shoe, and he flinches as if you had hit him.', if: { flags: ['shoe_examined'] } },
      'He is shaking now. It could go either way.'
    ],
    choices: [
      { label: 'Soften your voice. Promise you will not take him back.', effects: { trust: { jimmy: 1 } }, next: 'JM_calm' },
      { label: 'Press him. "I need answers, Jimmy."', effects: { trust: { jimmy: -2 } }, next: 'JM_snap' },
      { label: 'Leave him alone.', next: 'H_loop' }
    ]
  };

  S.JM_snap = {
    place: 'Hope Street shelter, Washington Street',
    text: [
      'Jimmy comes off the cot like something springing from a trap. His voice is a raw animal sound. "You\'re from the hospital. You\'re taking me back. I\'m not going back, I\'m NOT going back!"',
      'Around you the dormitory has gone silent. A hundred men watch to see what happens next. Jimmy is six-two and over two hundred pounds, and he is already moving.'
    ],
    choices: [
      { label: 'Stand your ground.', next: 'F1' },
      { label: 'Step back with your hands open and let him go.', next: 'JM_flee' }
    ]
  };

  S.JM_flee = {
    place: 'Hope Street shelter, Washington Street',
    onEnter: { set: { jimmy_lost: true }, journal: ['Jimmy ran. I lost the lead.'] },
    text: [
      'You step back, palms out. Jimmy stares at you with wild, wet eyes and then bolts, shouldering through the fire door and out into the alley. The alarm shrieks.',
      'By the time you reach the street, he is gone. You will not find him again.'
    ],
    next: 'H_loop'
  };

  S.F1 = {
    place: 'Hope Street shelter, Washington Street',
    checkpoint: true,
    text: [
      'He charges. A cot goes over. His shoulder is the size of a refrigerator.'
    ],
    choices: [
      { label: 'Sidestep, catch his wrist and turn him into the wall.', next: 'F2' },
      { label: 'Meet him head on.', effects: { trust: { fightbad: 1 } }, next: 'F2' },
      { label: 'Reach for your sidearm.', effects: { trust: { fightbad: 1 } }, next: 'F2' }
    ]
  };

  S.F2 = {
    place: 'Hope Street shelter, Washington Street',
    text: [
      'He is stronger than you thought. His free hand clamps onto your collar and the world tilts. You can smell the fear on him, sour and old.'
    ],
    choices: [
      { label: 'Break the grip with your thumb and drive your weight into his hip.', next: 'F3' },
      { label: 'Strike him in the face.', effects: { trust: { fightbad: 1 } }, next: 'F3' },
      { label: 'Shout for the volunteers.', next: 'F3' }
    ]
  };

  S.F3 = {
    place: 'Hope Street shelter, Washington Street',
    text: [
      'You are tangled on the floor, his arm across your throat or yours across his. Somewhere a bell is ringing.',
      'Whatever you do in the next few seconds will decide who gets up.'
    ],
    choices: [
      { label: 'Hold him and talk. "Jimmy. It\'s Beth. Rebecca\'s Beth."', next: 'F_route' },
      { label: 'Squeeze harder.', effects: { trust: { fightbad: 1 } }, next: 'F_route' },
      { label: 'Let go and scramble for the door.', effects: { trust: { fightbad: 1 } }, next: 'F_route' }
    ]
  };

  S.F_route = {
    route: [
      { if: { trust: { fightbad: 2 } }, next: 'F_lose' },
      { next: 'F_win' }
    ]
  };

  S.F_win = {
    place: 'Hope Street shelter, Washington Street',
    onEnter: {
      set: { jimmy_subdued: true },
      journal: [
        'Jimmy attacked me at the shelter. I subdued him without hurting him badly. He told me only that Rebecca was kind to him and fixed his hand.'
      ]
    },
    text: [
      'Your voice reaches him in pieces. "Jimmy. Rebecca\'s Beth. Rebecca\'s Beth." His arm slackens. His whole body slackens, and then he is sobbing into the floor with his huge hands over his face, and the volunteers are there with blankets and soft voices.',
      'You sit against a cot with a split lip and your pulse in your ears. When he can speak, he says only this: "She fixed my hand. She was nice to me." He says it over and over.',
      { t: 'You ask about the blood. "On her shoe," he whispers. "I cut it on the gate Friday. She cleaned it. Please don\'t tell."', if: { flags: ['shoe_examined'] } },
      'He has nothing more to give. He is too frightened to give it, and you are too tired to take it.'
    ],
    next: 'H_loop'
  };

  S.F_lose = {
    place: 'Hope Street shelter, Washington Street',
    text: [
      'It turns on a single bad second. Your elbow is where it shouldn\'t be, and his forearm is across your throat, and the strength in it is not cruelty. It is terror, and it does not know how to stop.',
      'The ceiling lights smear into long white streaks. Somewhere a volunteer is screaming a name. Distantly you realize you have stopped hearing it.',
      'You think of the nursery you never got to paint.',
      '— Ending: Killed at the shelter —'
    ],
    recap: true,
    ending: 'Killed at the shelter',
    retry: ['F1'],
    end: true
  };
})();
