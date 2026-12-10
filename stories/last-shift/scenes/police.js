(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Suspicion is the police's view of Beth. Thresholds live in config.js.
  function atLeast(key) { return function (d) { return d.suspicion >= G.config[key]; }; }

  S.Q0_arrive = {
    place: 'Your apartment, downtown',
    onEnter: [
      { meet: ['doyle'] },
      { if: { flags: ['touched_scene'] }, suspicion: 2 },
      { if: { flags: ['left_quiet'] }, suspicion: 1 },
      { if: { flags: ['has_friend'] }, suspicion: -2 },
      { if: { flags: ['late_report', 'daytime'] }, suspicion: 3 },
      { if: { flags: ['late_report'], notFlags: ['daytime'] }, suspicion: 1 }
    ],
    text: [
      { t: 'You call it in from the hallway, because you cannot make yourself use the kitchen phone. The dispatcher asks if you are safe. You almost laugh.', if: { notFlags: ['late_report'] } },
      { t: 'You ask for Doyle by name instead of dialing the dispatcher. You have been sitting on this for hours, and you can hear exactly how that is going to sound.', if: { flags: ['late_report'] } },
      'They come in eleven minutes. Red and blue light crawls up the stairwell wall, and the whole building wakes in its slippers to watch.',
      'Detective Ray Doyle takes the stairs two at a time and stops in the kitchen doorway. He is fifty-four, gray at the temples, with a coffee-stained tie and a way of looking at a room that you taught him half of. He looks at Rebecca for a long time. Then he looks at you.',
      {
        t: 'Marcus is right behind him, still smelling of cake and bourbon. He doesn\'t say a word. He puts a hand on the back of your neck and holds on.',
        if: { flags: ['has_friend'] }
      },
      {
        t: 'Marcus isn\'t with him. "Hale\'s not coming," Doyle says. "Said you left tonight without a word. Figured you needed space." It lands harder than it should.',
        if: { flags: ['left_quiet'] }
      },
      'Doyle\'s voice is gentle. His eyes are not. "Beth. I\'m sorry. I have to ask you some things, and you know why."'
    ],
    choices: [
      { label: 'Stay composed. Give them what they need.', effects: { trust: { doyle: 1 } }, next: 'Q1_where' },
      { label: 'Let it hit you. You can\'t hold it back.', effects: { suspicion: -1 }, next: 'Q1_where' },
      { label: 'Take charge. Start directing the scene.', effects: { suspicion: 2, trust: { doyle: -1 } }, next: 'Q1_where' }
    ]
  };

  S.Q1_where = {
    place: 'The stairwell landing',
    text: [
      'He walks you out to the landing, where the air is thinner and a uniform keeps the neighbors back. Doyle opens his notebook and clicks his pen.',
      '"Start with tonight. Where were you?"'
    ],
    choices: [
      {
        label: 'Tell it straight, start to finish.',
        effects: [
          { if: { flags: ['has_friend'] }, suspicion: -1, journal: ['Told Doyle where I was tonight. Half the department can vouch for me.'] },
          { if: { flags: ['left_quiet'] }, journal: ['Told Doyle where I was tonight. The corner-store receipt is the only thing that backs me up.'] }
        ],
        next: 'Q2_marriage'
      },
      { label: 'Keep it vague. "At work."', effects: { suspicion: 2, set: { where_vague: true }, trust: { doyle: -1 } }, next: 'Q2_marriage' },
      { label: 'Snap. "Am I a suspect?"', effects: { suspicion: 2, set: { where_snap: true }, trust: { doyle: -1 } }, next: 'Q2_marriage' }
    ]
  };

  S.Q2_marriage = {
    place: 'The stairwell landing',
    text: [
      { t: 'Doyle\'s pen stops. "At work," he repeats. "Until when?" You tell him eventually. He writes something down and underlines it twice.', if: { flags: ['where_vague'] } },
      { t: '"Not yet," Doyle says quietly. "Don\'t make me change my mind."', if: { flags: ['where_snap'] } },
      { t: 'He nods and writes it down. The pen scratches too loudly on the quiet stairs.', if: { notFlags: ['where_vague', 'where_snap'] } },
      'He turns the page. "How were things between you and Rebecca?"'
    ],
    choices: [
      { label: '"Good. We were counting the days."', effects: { trust: { doyle: 1 } }, next: 'Q3_scene' },
      { label: '"Fine. Money, the move. Nothing that matters."', effects: { suspicion: 1 }, next: 'Q3_scene' },
      { label: '"Don\'t you dare."', effects: { suspicion: 2, set: { marriage_snap: true }, trust: { doyle: -1 } }, next: 'Q3_scene' }
    ]
  };

  S.Q3_scene = {
    place: 'The stairwell landing',
    text: [
      { t: 'He leaves the question about your wife alone for the moment. His eyes drop to your knees, to the damp fabric and the slivers of glass caught in your cuffs. "You were in there with her," he says. "Tell me."', if: { flags: ['touched_scene'] } },
      { t: 'He watches your face. "Did anybody touch anything before we got here? You know how this goes."', if: { flags: ['scene_preserved'] } }
    ],
    choices: [
      {
        label: 'Admit it. "I held her."',
        requires: { flags: ['touched_scene'] },
        effects: { trust: { doyle: 1 }, journal: ['Told Doyle the truth: I held Rebecca and disturbed the scene.'] },
        next: 'Q_route1'
      },
      {
        label: '"I didn\'t touch anything."',
        requires: { flags: ['touched_scene'] },
        effects: { suspicion: 3, set: { lied_about_scene: true }, trust: { doyle: -1 } },
        next: 'Q_route1'
      },
      {
        label: 'Walk him through everything you noticed: the unlocked door, the juice, the BlackBerry.',
        requires: { flags: ['scene_preserved'] },
        effects: { suspicion: -1, trust: { doyle: 1 }, set: { told_scene_details: true } },
        next: 'Q_route1'
      },
      {
        label: 'Keep it short. "Nobody touched anything."',
        requires: { flags: ['scene_preserved'] },
        next: 'Q_route1'
      }
    ]
  };

  S.Q_route1 = {
    route: [
      { if: atLeast('suspectAt'), next: 'Q_suspect' },
      { next: 'Q_cleared' }
    ]
  };

  S.Q_cleared = {
    place: 'The stairwell landing',
    onEnter: { set: { not_suspect: true }, journal: ['Doyle cleared me for now.'] },
    text: [
      'Doyle closes his notebook. For a moment he is just a man who has known you nine years.',
      '"That\'s enough for tonight. Go stay with someone. Don\'t leave the city." He puts a hand on your arm. "We\'ll find who did this."',
      'You nod. You are already deciding that you won\'t wait for him to.'
    ],
    next: 'S2_hub'
  };

  S.Q_suspect = {
    place: 'The stairwell landing',
    onEnter: [
      { journal: ['Doyle took me downtown for further questioning. I am a suspect in my own wife\'s murder.'] },
      { if: { flags: ['has_friend'] }, suspicion: -1, trust: { marcus: 1 } }
    ],
    text: [
      'Doyle doesn\'t close the notebook.',
      '"Beth, I need you to come downtown. It\'s procedure." He says it the way you have said it yourself, to people you were already sure about.',
      { t: '"She\'s one of ours, Ray," Marcus says from the doorway. "Treat her like it."', if: { flags: ['has_friend'] } },
      { t: 'Nobody says anything on the way down the stairs. A uniform holds your elbow, and you can feel who isn\'t standing in your corner.', if: { notFlags: ['has_friend'] } }
    ],
    next: 'C1_station'
  };

  S.C1_station = {
    place: 'Interview room 2, downtown',
    text: [
      'You know this room. The table bolted to the floor, the mirror that is not a mirror, the coffee that comes in a cup that burns your fingers. You have sat on the other chair a hundred times.',
      'It is much smaller from this side.',
      'Doyle sets a tape recorder on the table. "Walk me through it again."'
    ],
    choices: [
      { label: 'Tell it again, same details, same order.', effects: { trust: { doyle: 1 } }, next: 'C2_father' },
      { label: 'Fill the gaps. Make it sound cleaner.', effects: { suspicion: 2, set: { embellished: true } }, next: 'C2_father' },
      { label: 'Say nothing more until he gives you something back.', effects: { suspicion: 2 }, next: 'C2_father' }
    ]
  };

  S.C2_father = {
    place: 'Interview room 2, downtown',
    text: [
      { t: 'Doyle turns a page. Your story has one detail now that it didn\'t have the first time. He doesn\'t say which. He just writes it down.', if: { flags: ['embellished'] } },
      'Doyle leans back. "Rebecca was thirty-three weeks. Used a donor, right? Who was the donor, Beth? Somebody gets cold feet about fatherhood, they do stupid things."'
    ],
    choices: [
      {
        label: 'Tell him everything: the clinic, the anonymous donor, how long you both waited.',
        effects: { set: { told_police_clinic: true }, journal: ['Told Doyle about the donor clinic. We never met the donor.'] },
        next: 'C3_lawyer'
      },
      { label: '"You\'re accusing my wife of cheating?"', effects: { suspicion: 2, trust: { doyle: -1 } }, next: 'C3_lawyer' }
    ]
  };

  S.C3_lawyer = {
    place: 'Interview room 2, downtown',
    text: [
      'Doyle switches off the recorder and slides a form across the table. His voice is almost kind.',
      '"Last chance. You want a lawyer? You know what I\'d tell anybody else."'
    ],
    choices: [
      { label: 'Ask for a lawyer.', effects: { suspicion: 1, set: { lawyer: true } }, next: 'C_route' },
      { label: '"I\'ve got nothing to hide."', next: 'C_route' }
    ]
  };

  S.C_route = {
    route: [
      { if: atLeast('chargeAt'), next: 'T_charged' },
      { next: 'C_released' }
    ]
  };

  S.C_released = {
    place: 'Downtown police station',
    onEnter: { set: { released: true }, journal: ['Doyle let me go after four hours. "For now," he said.'] },
    text: [
      'It is almost dawn when Doyle opens the door. His tie is loose and his eyes are red.',
      '"You\'re free to go," he says. Then, quieter: "For now. Don\'t leave town."',
      'You walk out into a gray Chicago morning with a hole in your chest the exact shape of your wife.'
    ],
    next: 'S2_hub'
  };

  S.S2_hub = {
    place: 'Your apartment, downtown',
    onEnter: [
      { if: { notFlags: ['investigating_alone'] }, setActions: 8, set: { daytime: true, night1_end: true }, setTime: 1920 },
      { if: { flags: ['freed_after_trial'], notFlags: ['investigating_alone'] }, setTime: 6300 }
    ],
    text: [
      { t: 'Doyle\'s people finish near dawn. You are back in your own kitchen with tape across the door and a chalk outline you refuse to look at.', if: { flags: ['not_suspect'] } },
      { t: 'The apartment has been searched. Drawers sit half closed, the doorknob is gray with powder, and somebody has taken the broken pickle jar away in an evidence bag.', if: { flags: ['released'] } },
      { t: 'Home again. The apartment smells of dust and fingerprint powder, and the kitchen floor has been scrubbed clean by strangers.', if: { flags: ['freed_after_trial'] } },
      'Whatever the police find, you intend to find it first.'
    ],
    next: 'H_hub'
  };
})();
