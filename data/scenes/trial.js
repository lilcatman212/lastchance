(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // A guilty verdict needs suspicion of config.guiltyAt or more by the end of the trial.

  S.T_charged = {
    place: 'Interview room 2, downtown',
    onEnter: { journal: ['The State charged me with Rebecca\'s murder.'] },
    text: [
      'Doyle doesn\'t look at you when he reads it out. Two counts. The State\'s Attorney filed them before breakfast, and the word murder sounds like it belongs to somebody else.',
      'They take your belt, your shoelaces, your wedding ring. You ask them to keep the ring safe. A uniform nods without meeting your eye.'
    ],
    next: 'T_lockup'
  };

  S.T_lockup = {
    place: 'County lockup',
    onEnter: { meet: ['sully'], set: { jailed: true } },
    text: [
      'Concrete, bleach, and the smell of other people\'s fear. Your cell has two bunks. The man on the lower one watches you with the flat patience of someone who has done this before. He is fifty-one, thick-necked, with an electrician\'s forearms and a split knuckle wrapped in a sock.',
      '"Frank Sullivan. Sully." He nods at the bruise on his hand. "Got into it at Plus 1 last night. Great bar. Everybody there has a story."',
      'Plus 1. You have heard that name from Amir more times than you can count.',
      '"You\'re her," Sully says. "The lady cop. Wife got killed. It\'s all over the TV in the day room." He studies you. "Cops don\'t last long in here."'
    ],
    choices: [
      { label: 'Tell him you\'re not here to arrest anybody. Offer him half your sandwich.', effects: { trust: { sully: 2 } }, next: 'T_sully_calm' },
      { label: 'Say nothing. Let him talk.', effects: { trust: { sully: 0 } }, next: 'T_sully_neutral' },
      { label: 'Warn him off. "Keep your mouth shut and your hands to yourself."', effects: { trust: { sully: -2 } }, next: 'T_sully_cold' }
    ]
  };

  S.T_sully_calm = {
    place: 'County lockup',
    onEnter: {
      set: { tip_richard_forum: true },
      clue: ['C_SULLY_AMIR'],
      journal: [
        'Sully mentioned a radical online chat room. One member posts like a retired professor from my neighborhood.',
        'Sully says Amir left Plus 1 with a girl on Sunday night and walked out on her.'
      ]
    },
    text: [
      'Sully takes the sandwich and eats it in three bites. Something in his face loosens.',
      '"Nobody should get what you got," he says. "I mean it. My sister lost a kid. I know what it does to a house."',
      'He wipes his hands on his thighs. "You want to know who hates people like you two? There\'s a chat room. My buddy\'s nephew showed me once, I only looked. Angry old men, real poison, about folks who live like you and your wife. One goes by ProfessorX. Posts from your neck of the woods. Used to teach. You can tell by how he writes."',
      'Your pulse ticks up. A neighbor. A man who has always watched your windows a beat too long.',
      '"Ask around at Plus 1 too," Sully adds. "Good people. Amir, big guy, drives trucks, tab longer than mine. He walked out on some girl Sunday night. Left her standing outside. Still owes me a beer."',
      'The cell seems to go quiet.',
      '"Amir," you say. "He\'s my wife\'s brother."',
      'Sully raises an eyebrow. "Small world," he says, and lies back on his bunk.'
    ],
    next: 'T_trial1'
  };

  S.T_sully_neutral = {
    place: 'County lockup',
    onEnter: {
      set: { tip_richard_forum: true },
      journal: ['Sully mentioned a radical online chat room. One member posts like a retired professor from my neighborhood.']
    },
    text: [
      'You say nothing, and Sully fills the quiet the way people do in here.',
      '"Don\'t talk much. Fine." He scratches his jaw. "Know what I think? Somebody did your wife and now you\'re paying for it. Happens."',
      'After a while he talks about the forum, mostly to hear himself. "There\'s a chat room. Angry old guys, real poison, about people like you. One of them goes by ProfessorX. Writes like he used to teach. Posts from downtown."',
      'You file it away. He doesn\'t say anything else about it.'
    ],
    next: 'T_trial1'
  };

  S.T_sully_cold = {
    place: 'County lockup',
    onEnter: {
      set: { tip_richard_forum: true },
      journal: ['Sully mentioned a radical online chat room. One member posts like a retired professor from my neighborhood.']
    },
    text: [
      'Sully\'s smile goes thin. "Sure, Detective." He rolls over and faces the wall.',
      'The lights go out at ten. In the dark, a long time later, he speaks without turning around.',
      '"You want to know who hates you? Look at the chat rooms. A guy called ProfessorX. Posts from your neighborhood. That\'s all you get."',
      'He doesn\'t speak again.'
    ],
    next: 'T_trial1'
  };

  S.T_trial1 = {
    place: 'The criminal courthouse',
    checkpoint: true,
    text: [
      'The trial moves fast. The State\'s Attorney wants it finished before the news cycle turns. You have never sat on this side of a courtroom. The wood is harder than it looks.',
      'The prosecutor, Katherine Moss, is thin and precise and has never once raised her voice. She calls you to the stand.',
      '"Detective Beth. You found your wife. Tell the court how that felt."'
    ],
    choices: [
      { label: 'Answer calmly and factually.', effects: { suspicion: -1 }, next: 'T_trial2' },
      { label: 'Let the grief out. You can\'t keep it down.', effects: { suspicion: 1 }, next: 'T_trial2' },
      { label: 'Say nothing. Stare her down.', effects: { suspicion: 2 }, next: 'T_trial2' }
    ]
  };

  S.T_trial2 = {
    place: 'The criminal courthouse',
    onEnter: [{ if: { flags: ['lied_about_scene'] }, suspicion: 2 }],
    text: [
      { t: 'Moss lifts a lab report. "Hair fibers, skin cells, and a smear of your own blood on the kitchen floor. And you told Detective Doyle that you touched nothing." She lets the silence settle. The gallery rustles.', if: { flags: ['lied_about_scene'] } },
      { t: 'Moss walks the court through the scene. Her tone treats you as one more exhibit.', if: { notFlags: ['lied_about_scene'] } },
      '"The last person known to see Rebecca alive," she says, "was the one standing in the kitchen."'
    ],
    choices: [
      {
        label: 'Lay out your alibi.',
        effects: [
          { if: { flags: ['has_friend'] }, suspicion: -2 },
          { if: { flags: ['left_quiet'] }, suspicion: -1 }
        ],
        next: 'T_trial3'
      },
      { label: 'Pick apart the State\'s evidence.', next: 'T_trial3' },
      { label: 'Accuse the investigators of rushing.', effects: { suspicion: 2 }, next: 'T_trial3' }
    ]
  };

  S.T_trial3 = {
    place: 'The criminal courthouse',
    text: [
      'The courtroom smells of floor wax and wet wool. Moss rests her case. The judge looks to you.',
      'It comes down to what you do with the last few minutes.'
    ],
    choices: [
      {
        label: 'Call Marcus Hale to speak to your character.',
        requires: { flags: ['has_friend'] },
        effects: { suspicion: -2, trust: { marcus: 1 } },
        next: 'T_verdict'
      },
      {
        label: 'Let your lawyer close for you.',
        requires: { flags: ['lawyer'] },
        effects: { suspicion: -1 },
        next: 'T_verdict'
      },
      { label: 'Speak for yourself.', next: 'T_verdict' }
    ]
  };

  S.T_verdict = {
    route: [
      { if: function (d) { return d.suspicion >= G.config.guiltyAt; }, next: 'T_guilty' },
      { next: 'T_free' }
    ]
  };

  S.T_free = {
    place: 'The criminal courthouse',
    onEnter: { set: { freed_after_trial: true }, journal: ['Found not guilty. I spent the trial in county lockup.'] },
    text: [
      '"Not guilty."',
      'Two words. The room tilts, and you grip the table until the wood bites your palms.',
      { t: 'Marcus is waiting on the courthouse steps, hands in his pockets. He doesn\'t say anything, just walks you to the car.', if: { flags: ['has_friend'] } },
      { t: 'No one is waiting for you. You take the bus home, and nobody on it looks twice.', if: { notFlags: ['has_friend'] } },
      'You still have no idea who killed her.'
    ],
    next: 'S2_hub'
  };

  S.T_guilty = {
    place: 'The criminal courthouse',
    text: [
      '"Guilty on both counts."',
      'The sentence is life. You hear it as if from the bottom of a well. Your hands are cuffed behind you before the judge finishes speaking.',
      'Somewhere out in the city, the person who did this is eating dinner.',
      '— Ending: Life in prison —'
    ],
    recap: true,
    ending: 'Life in prison',
    retry: ['T_trial1'],
    end: true
  };
})();
