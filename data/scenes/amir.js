(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Amir is home at night and at the freight depot during the day.
  function amirPlace(d) {
    return d.flags.daytime ? 'Amir\'s depot, Cicero Avenue' : 'Amir\'s apartment, above a laundromat';
  }
  var DAY = { flags: ['daytime'] };
  var NIGHT = { notFlags: ['daytime'] };

  S.A1_arrive = {
    place: amirPlace,
    onEnter: { meet: ['amir'] },
    text: [
      { t: 'Amir lives above a laundromat on the west side. The stairwell is warm from the dryers and smells of dryer sheets. He opens the door on the second knock and doesn\'t invite you in.', if: NIGHT },
      { t: 'The freight depot on Cicero Avenue is all diesel noise and floodlights. A dispatcher points you to bay six. Amir climbs down from a cab, wiping his hands on a rag, and doesn\'t come any closer than he has to.', if: DAY },
      'He is twenty-eight, six-one, built like a man who drives for a living and eats at gas stations. He leans on the frame with a coffee, arms crossed, very relaxed. A little too relaxed.',
      { t: '"Beth." He takes a sip. "Doyle called. Said something happened to Bec, wouldn\'t say what. I figured you\'d turn up."', if: { flags: ['reported'] } },
      { t: '"Beth." He takes a sip. "You don\'t just drop by. What\'s going on?"', if: { notFlags: ['reported'] } },
      'He knows something is wrong. He is not going to be the one to ask.'
    ],
    choices: [
      { label: 'Tell him Rebecca is dead.', next: 'A1_tell' },
      { label: 'Cold. "Where were you last night?"', effects: { trust: { amir: -2 } }, next: 'A1_cold' }
    ]
  };

  S.A1_tell = {
    place: amirPlace,
    text: [
      { t: '"Rebecca\'s dead, Amir."', who: 'beth' },
      { t: 'The mug stops halfway to his mouth. Something moves across his face, too fast to name. Then his shoulders drop and he slides down the doorframe until he is sitting on the threshold.', if: NIGHT },
      { t: 'The mug stops halfway to his mouth. Something moves across his face, too fast to name. Then his shoulders drop and he sits down hard on an upturned crate.', if: DAY },
      '"No. No, no." He puts the heel of his hand to his eyes. When he speaks again his voice has gone thick. "God. She must have been so cold. Lying there on that floor."',
      'He doesn\'t look up. You do not remember telling him where she was found.'
    ],
    choices: [
      { label: 'Catch it. "Who told you she was on the floor?"', next: 'A1_catch' },
      { label: 'Say nothing. Let it pass.', next: 'A1_menu' }
    ]
  };

  S.A1_catch = {
    place: amirPlace,
    onEnter: {
      clue: ['C_AMIR_SLIP'],
      trust: { amir: -1 },
      journal: ['Amir said Rebecca was "lying there on that floor" before I told him how she was found. He had an excuse ready.']
    },
    text: [
      { t: 'You keep your voice level. "Who told you she was on the floor?"', who: 'beth' },
      'Amir blinks. For half a second there is nothing on his face at all. Then it fills with grief, hard and quick.',
      { t: '"Nobody. Doyle called and wouldn\'t say what happened, so I\'ve been picturing the worst all day. Where else would she be, in the kitchen? Beth, I\'m a mess, don\'t do this."', if: { flags: ['reported'] } },
      { t: '"I don\'t know. I assumed. Where else would she be, in the kitchen? Beth, I\'m a mess, don\'t do this."', if: { notFlags: ['reported'] } },
      { t: 'He gets up, steps back, and lets the door swing open. It could be grief. It could be anything.', if: NIGHT },
      { t: 'He gets up and throws the rag onto the seat of the cab. It could be grief. It could be anything.', if: DAY }
    ],
    next: 'A1_menu'
  };

  S.A1_menu = {
    place: amirPlace,
    once: true,
    text: [
      { t: 'The apartment is small and tidy. A framed photo hangs by the door: Amir, Rebecca and Janice at a lake, squinting into the sun. A duffel bag sits half-unpacked in the corner from his last run.', if: NIGHT },
      { t: 'He walks you around the side of the loading bay where nobody can hear over the idling engines. A picnic table, a coffee can full of cigarette butts. Taped inside the cab window is a photo of Amir, Rebecca and Janice at a lake, squinting into the sun.', if: DAY },
      { t: 'He gets you a glass of water you don\'t want and sits across from you with his knees almost touching yours.', if: NIGHT },
      { t: 'He fetches two bad coffees from the vending machine and sits across from you, knees almost touching yours.', if: DAY }
    ],
    choices: [
      { label: 'Ask about his text to Rebecca.', requires: { notFlags: ['a1_t1'] }, effects: { set: { a1_t1: true } }, next: 'A1_t1' },
      { label: 'Ask where he was last night.', requires: { notFlags: ['a1_t2'] }, effects: { set: { a1_t2: true } }, next: 'A1_t2' },
      { label: 'Ask how he felt about the baby.', requires: { notFlags: ['a1_t3'] }, effects: { set: { a1_t3: true } }, next: 'A1_t3' },
      { label: 'Ask who he thinks did it.', requires: { notFlags: ['a1_t4'] }, effects: { set: { a1_t4: true } }, next: 'A1_t4' },
      { label: 'Leave.', next: 'A1_done' }
    ]
  };

  S.A1_t1 = {
    place: amirPlace,
    onEnter: { journal: ['Amir says his text was about their mother\'s care costs. He would not discuss it over the phone.'] },
    text: [
      '"My text." He rubs his jaw. "It was Ma. Her care costs. The home aide wants more and I can\'t cover it. I couldn\'t say that on the phone. You know how Bec gets about money."',
      'It is plausible. It is exactly the kind of thing he would text her.',
      'His eyes don\'t quite meet yours on the last sentence.'
    ],
    next: 'A1_menu'
  };

  S.A1_t2 = {
    place: amirPlace,
    onEnter: {
      set: { amir_pub: true },
      journal: ['Amir says he spent all of Sunday night at Plus 1. He told me to ask Walt, Tony or Kev.']
    },
    text: [
      '"Plus 1. All night. Ask anyone. Walt, Tony, Kev." He spreads his hands. "I got in off a run Sunday afternoon, I had a few, I went back to my place around midnight and fell asleep on the couch. I didn\'t know she was dead until you came."',
      'He says it too quickly and too neatly, and the last part has the shape of a line you rehearse in a mirror.'
    ],
    next: 'A1_menu'
  };

  S.A1_t3 = {
    place: amirPlace,
    onEnter: { journal: ['Amir would not talk about the baby. His hands shook and he changed the subject.'] },
    text: [
      'The question lands like a dropped plate. Amir\'s hands, which have been still, begin to tremble.',
      '"She was so happy," he says, looking away across the yard. "She\'d wanted it her whole life." He opens his mouth to say more and closes it. "I don\'t want to talk about the baby. I can\'t."',
      'He stands and refills a cup that is already full.'
    ],
    next: 'A1_menu'
  };

  S.A1_t4 = {
    place: amirPlace,
    onEnter: { journal: ['Amir immediately suggested Richard and Jimmy. He volunteered both names, then said Rebecca had told him about them.'] },
    text: [
      '"Who did it?" He answers before you finish asking. "That old guy across the courtyard. The one who stared. Everybody knew he hated you two. Or that patient she looked after. Jimmy. A crazy guy with a record and no one to watch him."',
      'He leans forward. "Look at them first, Beth. Please. I\'ll help you however I can."',
      'You notice that you didn\'t mention either of them.',
      { t: '"How do you know about them?" you ask.', who: 'beth' },
      '"Bec told me." He shrugs, and the grief is back in his voice. "She called me every week. The neighbor who watched the windows. The patient who wouldn\'t stop writing to her. She\'d say it was nothing and then go quiet. I listened. That\'s what I do."'
    ],
    next: 'A1_menu'
  };

  S.A1_cold = {
    place: amirPlace,
    onEnter: {
      set: { amir_cold: true },
      stamp: ['amir_cold_at'],
      journal: ['I pushed Amir and he shut me out. He may not talk to me for a while.']
    },
    text: [
      'He lets go of you slowly, as if you were something he had picked up by mistake.',
      '"Don\'t," Amir says. His voice is low and flat. "Not now. She was my sister."',
      { t: 'The door closes. You stand on the dryer-warm landing with your pulse in your ears, listening to a lock click.', if: NIGHT },
      { t: 'He walks back to the cab and climbs in. The door closes. You stand in the diesel noise with your pulse in your ears, and nobody in the yard looks at you.', if: DAY }
    ],
    next: 'H_loop'
  };

  S.A1_done = {
    place: amirPlace,
    text: [
      { t: 'Amir walks you to the door. He hugs you again, longer than he needs to, and you let him.', if: NIGHT },
      { t: 'Amir walks you to the gate. He hugs you, longer than he needs to, and you let him.', if: DAY },
      '"Call me," he says. "Anything. Anything you need."',
      { t: 'Out on the stairs the dryers rumble below you like something big turning over in its sleep.', if: NIGHT },
      { t: 'Behind you the trucks idle in the yard like something big turning over in its sleep.', if: DAY }
    ],
    next: 'H_loop'
  };
})();
