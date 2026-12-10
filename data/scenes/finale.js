(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // How sure Beth can be at the end depends on how many real clues she gathered.
  function evidence(min, max) {
    return function (d) {
      var n = Conditions.countingClues(d);
      return n >= min && n <= max;
    };
  }

  function enoughEvidence(d) {
    return d.clues.indexOf('C_SYRINGE') !== -1 && Conditions.countingClues(d) >= G.config.clueThreshold;
  }

  /* ---------- Confrontation with Amir ---------- */

  S.A2_start = {
    place: 'Amir\'s apartment, above a laundromat',
    onEnter: [{ if: { flags: ['daytime'] }, atHour: 19 }],
    text: [
      'The dryers are running when you climb the stairs. The door opens before you knock. Amir looks at your face and doesn\'t ask what you want.',
      'He lets you in. He doesn\'t offer water this time. He stands by the window with his back to the light, and you can\'t read his face.',
      'This is the one conversation you cannot take back.'
    ],
    choices: [
      { label: 'Lay it out calmly. Everything you have. Give him the chance to say it himself.', next: 'A2_calm_route' },
      { label: 'Hit him with everything. "I know what you did."', next: 'A2_hostile' },
      { label: 'Bluff. Tell him you have proof you don\'t have.', next: 'A2_bluff_route' }
    ]
  };

  S.A2_calm_route = {
    route: [
      { if: enoughEvidence, next: 'E_confession' },
      { next: 'A2_calm_short' }
    ]
  };

  S.A2_calm_short = {
    place: 'Amir\'s apartment, above a laundromat',
    onEnter: {
      set: { amir_locked: true },
      journal: ['I tried to reason with Amir, but I did not have enough. He sent me away.']
    },
    text: [
      'You lay out what you have, one piece at a time, in a voice that never rises. Amir listens to all of it with his hands hanging at his sides.',
      'When you finish he is quiet for a long time. Then he says, very gently, "Beth. You\'ve lost your wife. You aren\'t thinking straight."',
      'He opens the door. It is the kindest, most reasonable thing anyone has said to you all week. You realize, standing on the dryer-warm landing, that every piece you laid down could be explained, and that he has just explained it.',
      'You leave with nothing he hasn\'t already explained away. The only door left is Doyle\'s.'
    ],
    next: 'X_amir'
  };

  S.A2_hostile = {
    place: 'Amir\'s apartment, above a laundromat',
    onEnter: {
      set: { amir_locked: true },
      journal: ['I accused Amir outright and he threw me out. He will not talk to me again.']
    },
    text: [
      '"I know what you did," you say, and watch his face do something terrible. Then it hardens.',
      '"Get out." His voice is low. "Get out of my house. She was my sister."',
      'You say more. You say too much. By the time you stop, he has opened the door and is standing beside it like a man holding something heavy.',
      'He closes it behind you and the lock turns twice.'
    ],
    next: 'X_amir'
  };

  S.A2_bluff_route = {
    route: [
      { if: { clues: ['C_AMIR_SLIP'], flags: ['a1_t3'] }, next: 'E_confession' },
      { next: 'A2_bluff_fail' }
    ]
  };

  S.A2_bluff_fail = {
    place: 'Amir\'s apartment, above a laundromat',
    onEnter: {
      set: { amir_locked: true },
      journal: ['I bluffed Amir with evidence I did not have. He saw through it and threw me out.']
    },
    text: [
      '"I have a witness," you say. "I have a tape. I have everything, Amir."',
      'He watches you the way he would watch a man trying to sell him a car. "Then take it to Doyle," he says. "Go on."',
      'He knows you are lying, and you both know it. He holds the door for you with terrible politeness.',
      'You have just taught him exactly how little you have.'
    ],
    next: 'X_amir'
  };

  S.E_confession = {
    place: 'Amir\'s apartment, above a laundromat',
    onEnter: { set: { confessed: true } },
    text: [
      { t: 'You put the black case on the kitchen table without a word and tell him about the missing syringes.', if: { clues: ['C_SYRINGE'] } },
      { t: 'You tell him about the bar camera, and the hallway it never watched.', if: { flags: ['camera_gap'] } },
      { t: 'You tell him what a waitress named Mari saw in the alley behind Plus 1: a man walking away mid-sentence, muttering about the same damn clinic.', if: { clues: ['C_MARI'] } },
      { t: 'You tell him what you noticed on his doorstep: what he said about the floor, and who told him. You say you have more. You watch his face while he works out how much.', if: function (d) { return d.clues.indexOf('C_SYRINGE') === -1 && !d.flags.camera_gap && d.clues.indexOf('C_MARI') === -1; } },
      'You watch the words land one at a time. Somewhere around the last one something in Amir\'s face gives way, like a floor.',
      '"Ma called me," he says. He is talking to the window. "At the bar. Rambling, you know how she gets. She said Rebecca had picked Lakeshore for the baby. The place by Halsted. I\'d donated at Lakeshore in the spring. For the rent. The same damn clinic."',
      '"I did the math standing in an alley, Beth. I did the math in my head, and I got it wrong."',
      'He goes on in a flat voice, like a man reading from a card. "I only wanted to talk. I went over to talk. She let me in. She poured juice for us both. She told me the baby had nothing to do with me, that it was hers and yours, and she was so calm, and she was so happy, and I couldn\'t stand it."',
      '"She went to the bathroom. I took the case. I put something from the cabinet in the juice and I used what was in the case and I didn\'t know how much. I thought it would just put her out. I thought if she were asleep for a while I could think. I thought I could fix it before she woke up."',
      'His hands are shaking so hard that the water glass chatters on the table. "She fell, Beth. She fell and she was cold and I called nobody. I sat on your kitchen floor and I called nobody."',
      'He folds forward at the waist and the sound that comes out of him is the sound you made on your own kitchen floor.',
      'You call Doyle from the landing. Amir doesn\'t run. He asks you, quietly, if you\'ll sit with him until they come.',
      'You sit with him until they come.'
    ],
    next: 'EP_clinic_news'
  };

  /* ---------- Accusations ---------- */

  S.X_accuse = {
    place: 'Your apartment',
    text: [
      'You stand in the middle of the kitchen where it happened. The apartment holds its breath around you.',
      'There is no taking this back. Once you say a name, you have said it.',
      'Who killed Rebecca?'
    ],
    choices: [
      { label: 'Amir, her brother.', effects: { set: { accused: true } }, next: 'A2_start' },
      { label: 'Richard, the neighbor.', effects: { set: { accused: true } }, next: 'E_acc_richard' },
      { label: 'Jimmy, her former patient.', effects: { set: { accused: true } }, next: 'E_acc_jimmy' },
      { label: 'Josh, her manager.', effects: { set: { accused: true } }, next: 'E_acc_josh' },
      { label: 'Janice, her mother.', effects: { set: { accused: true } }, next: 'E_acc_janice' },
      { label: 'Not yet. Keep looking.', next: 'H_loop' }
    ]
  };

  S.X_final = {
    place: 'Your apartment',
    checkpoint: true,
    text: [
      'You are out of days. The funeral is tomorrow, and the case is exactly as far along as you have left it.',
      'You can name a killer now, or you can bury your wife and see who comes.'
    ],
    choices: [
      { label: 'Make an accusation.', next: 'X_accuse' },
      { label: 'Bury her. Plan the funeral.', next: 'F0_funeral' }
    ]
  };

  S.X_amir = {
    place: 'Area headquarters',
    text: [
      { t: 'You walk into the station where you made your name and ask for Doyle. He puts down his coffee when he sees your face.', if: { flags: ['reported'] } },
      { t: 'You walk into the station you left on Sunday night with a box under your arm. You never called this in, and you know how that will sound. You ask for Doyle anyway.', if: { notFlags: ['reported'] } },
      'You put everything you have on the desk: your notes, your journal, every detail you found. You say a name. You keep your voice level.',
      { t: 'The black insulin case goes on top.', if: { clues: ['C_SYRINGE'] } },
      'Doyle listens without interrupting. When you finish, he picks up the phone and doesn\'t say anything for a very long time.'
    ],
    next: 'X_amir_route'
  };

  S.X_amir_route = {
    route: [
      { if: enoughEvidence, next: 'E_justice' },
      { next: 'E_walks' }
    ]
  };

  S.E_justice = {
    place: 'Area headquarters',
    text: [
      '"I\'ll get the lab on the case tonight," Doyle says. "Now they know what to look for, they might find it." He rubs his eyes.',
      { t: '"And Beth. If you\'re right, I\'m sorry I ever had you in that room."', if: function (d) { return d.flags.released || d.flags.freed_after_trial; } },
      { t: '"And Beth. Next time you find something like that, you call it in. You hear me?"', if: { flags: ['investigating_alone'] } },
      'The lab finds it. Amir is picked up two days later at a truck stop outside Gary, Indiana, asleep in the cab with the radio on. He doesn\'t run. He asks for coffee.',
      'He confesses in the interview room, in a voice you will never be able to forget, to Doyle and a tape recorder and a mirror that is not a mirror.'
    ],
    next: 'EP_clinic_news'
  };

  S.E_walks = {
    place: 'Area headquarters',
    text: [
      'Doyle listens to all of it, then folds his hands.',
      { t: '"It\'s thin, Beth. A count of syringes in a case, and a story with holes. The State\'s Attorney won\'t touch it."', if: { clues: ['C_SYRINGE'] } },
      { t: '"It\'s thin, Beth. A hunch and a grudge. Nothing ties him to her. Nothing ties anybody to her."', if: { notFlags: ['syringe_done'] } },
      'He sounds as if it hurts him to say it. He doesn\'t take it any further.',
      { t: 'Amir hears about it within the day. He shows up at your door, hurt, bewildered, a man who has just been accused of killing his own sister. "I loved her," he says. "How could you?"', who: 'amir' },
      'He believes it, or he is very good at the part. Either way he closes your door softly behind him, and the case closes with it.',
      'You will never know. Not for sure.',
      '— Ending: The killer walks —'
    ],
    recap: true,
    ending: 'The killer walks',
    retry: ['X_final', 'H_hub'],
    end: true
  };

  S.E_acc_richard = {
    place: 'Area headquarters',
    text: [
      'You bring Doyle everything you have on Richard: the window, the text, the chat room. The paper makes it sound like a case.',
      { t: 'You had seen his logs. You knew he was online all night. You accused him anyway.', if: { flags: ['richard_cleared'] } },
      'Doyle arrests him on a Tuesday. The papers print his name next to the word "suspect," along with every post he has ever written under his handle.',
      'Richard is released after thirty hours, because he was exactly where his computer said he was. By then somebody has thrown a brick through his window, and the university has pulled his emeritus parking pass, and nobody apologizes for any of it.',
      'You watch him come home on a gray afternoon, stooped, carrying a bag of groceries he can barely hold. He doesn\'t look across the courtyard.',
      'Somewhere out in the city the person who killed Rebecca is eating dinner.',
      '— Ending: The wrong man —'
    ],
    recap: true,
    ending: 'The wrong man',
    retry: ['X_final', 'H_hub'],
    end: true
  };

  S.E_acc_jimmy = {
    place: 'Area headquarters',
    text: [
      'You tell Doyle about the blood on Rebecca\'s shoe, the patient with the violent record, the shelter on Washington Street.',
      'It is the easiest case in the world. A man with a diagnosis, a history, no one to speak for him. Doyle has him picked up that night.',
      { t: 'You remember the shelter floor, and the sound he made when he thought you were taking him back.', if: { flags: ['jimmy_subdued'] } },
      'They return him to the hospital, to a ward, to a bed with straps. Josh signs the transfer papers with a face like stone.',
      'Jimmy asks for Rebecca every day for a month. Then he stops asking.',
      'Somewhere out in the city, someone else goes on with their life.',
      '— Ending: The easy answer —'
    ],
    recap: true,
    ending: 'The easy answer',
    retry: ['X_final', 'H_hub'],
    end: true
  };

  S.E_acc_josh = {
    place: 'Area headquarters',
    text: [
      'You tell Doyle about the warning email, the Friday phone call, the policy he enforced to the letter. A strict man with a motive for silence, you say. It sounds almost reasonable.',
      'Josh is brought in. His timesheet and half the ER staff put him on the ward all night. He is released within hours.',
      'The hospital suspends him pending an inquiry that never quite ends. He loses his job by spring. At Rebecca\'s old station, someone leaves a small paper cup of coffee on his desk every morning for a week, and he never learns who.',
      'You wrote his name on a piece of paper and it ended him.',
      '— Ending: The wrong man —'
    ],
    recap: true,
    ending: 'The wrong man',
    retry: ['X_final', 'H_hub'],
    end: true
  };

  S.E_acc_janice = {
    place: 'Area headquarters',
    text: [
      'You hear yourself say it and it sounds insane. A seventy-six-year-old woman who can no longer remember what day it is.',
      'Doyle looks at you the way he looked at you in the interview room, except that this time there is no suspicion in it. Only pity.',
      'They bring Janice in for a statement. She asks the interviewing officer three times where Rebecca is. She cries in the corridor. A social worker takes her home.',
      'Doyle doesn\'t say a word to you afterward. He doesn\'t need to.',
      'There is no case. There was never a case.',
      '— Ending: Grief makes fools —'
    ],
    recap: true,
    ending: 'Grief makes fools',
    retry: ['X_final', 'H_hub'],
    end: true
  };

  /* ---------- Epilogue: the clinic's news ---------- */

  S.EP_clinic_news = {
    place: 'Doyle\'s car, outside the county jail',
    text: [
      'A week to the day after Rebecca died, a letter arrived at the address Lakeshore Family Cryobank had on file for her next of kin. Amir\'s. Doyle forwards you a copy.',
      'Doyle reads it out in the car, with the engine off. "The clinic\'s answer. Rebecca asked them to verify her donor\'s records. Family medical history. Diabetes, mostly. She wanted to know what she might be passing to the baby."',
      '"Amir wasn\'t the donor. His sample was never used. Different donor number entirely." Doyle looks at the dashboard. "He killed her over a guess."',
      'You think of the nursery you never painted. You think of the way she held her belly, and of a man in an alley doing the wrong arithmetic.',
      'You read the letter three times. Then you fold it and put it in your pocket, where it will stay for the rest of your life.'
    ],
    next: 'EP_route'
  };

  S.EP_route = {
    route: [
      { if: { flags: ['confessed'] }, next: 'END_confession' },
      { next: 'END_justice' }
    ]
  };

  S.END_justice = {
    place: 'Your apartment',
    text: ['— Ending: Justice served —'],
    recap: true,
    ending: 'Justice served',
    end: true
  };

  S.END_confession = {
    place: 'Your apartment',
    text: ['— Ending: The confession —'],
    recap: true,
    ending: 'The confession',
    end: true
  };

  /* ---------- Funeral and the no-show ---------- */

  S.F0_funeral = {
    place: 'Your apartment',
    text: [
      'There is one more thing you can do for Rebecca. You can bury her.',
      'You choose the funeral home on Clark Street because she walked past it every day on her way to the train and once said it had the nicest awning in Chicago. You choose a closed casket. You choose the flowers, yellow, because she loved them, and then you stand in the aisle of a florist with your hand over your mouth.',
      'Then you make the calls. Janice, who doesn\'t quite understand. Josh, who stays on the line for a long time without saying anything.',
      'And Amir. The last name on the list.'
    ],
    choices: [
      { label: 'Call him.', next: 'F1_invite_call' },
      { label: 'Go to his door and ask in person.', next: 'F1_invite_door' }
    ]
  };

  S.F1_invite_call = {
    place: 'Your apartment',
    text: [
      'He picks up on the fourth ring. His voice is flat and tired. "Beth."',
      'You tell him the day and the time. He is quiet for a few seconds. "I\'ll be there," Amir says. "Of course I\'ll be there. She\'s my sister."',
      'The line clicks.'
    ],
    next: 'F2_service'
  };

  S.F1_invite_door = {
    place: 'Amir\'s apartment, above a laundromat',
    text: [
      'You climb the stairs and knock. When Amir opens the door he looks as if he hasn\'t slept in days. The dryers thrum below.',
      'You tell him the day and the time. He hugs you, hard, for a long time. "I\'ll be there," he says into your hair. "Of course I\'ll be there. She\'s my sister."',
      'You walk back down the stairs and don\'t look at the window.'
    ],
    next: 'F2_service'
  };

  S.F2_service = {
    place: 'The funeral home on Clark Street',
    text: [
      'It rains. It always rains at funerals, and you hate that it\'s true.',
      'The chapel is small and warm and smells of lilies. The casket is closed, a small one beside it. You do not look at that one.',
      'Janice sits in the front pew holding a photograph, asking the usher every few minutes when Rebecca will arrive.',
      { t: 'Marcus is there with his wife, a little boy on his hip, James, asleep with a stuffed rabbit in his fist. Marcus finds your hand and holds on.', if: { flags: ['has_friend'] } },
      { t: 'Marcus sends flowers. He is not there. You told yourself you didn\'t mind.', if: { notFlags: ['has_friend'] } },
      'Josh stands at the back with his hands folded in front of him, silent, in a suit that doesn\'t fit.',
      { t: 'Jimmy stands outside the doors in the rain, unable to come in, a huge man in a borrowed coat with his hands over his mouth.', if: { clues: ['C_JIMMY_CLOSE'] } },
      { t: 'An old man in a gray coat stands across the street under a broken umbrella, his hat in his hands. He is there for the whole service and does not cross.', if: { flags: ['richard_cleared'], trust: { richard: 2 } } },
      'You keep turning to look at the doors.',
      'The service begins. The priest begins to speak. The seat that Janice kept beside her stays empty.',
      'The service ends. Amir never comes.'
    ],
    next: 'F3_door'
  };

  S.F3_door = {
    place: 'Amir\'s apartment, above a laundromat',
    text: [
      'You drive there in your funeral black with the wipers going. His truck isn\'t outside. The dryers are quiet. The stairwell smells of nothing at all.',
      'You knock. You knock again. Nobody answers. You think of a man in an alley, and of an arithmetic that came out wrong.'
    ],
    choices: [
      { label: 'Find the landlord.', next: 'F3_landlord' },
      { label: 'Put your shoulder to the door.', next: 'F3_break' }
    ]
  };

  S.F3_landlord = {
    place: 'Amir\'s apartment, above a laundromat',
    text: [
      'The landlord is a bald man in a bathrobe who eats cereal standing up. "Haven\'t seen him since Monday," he says. "Truck\'s gone. He paid up through the month in cash, which he\'s never done." He hands you the key without being asked twice. "You\'re family, right? He said family might come."'
    ],
    next: 'F4_mail'
  };

  S.F3_break = {
    place: 'Amir\'s apartment, above a laundromat',
    text: [
      'It takes three tries. A detective has no business doing this, but a widow has every right. The frame splinters and the door swings in on dusty light.'
    ],
    next: 'F4_mail'
  };

  S.F4_mail = {
    place: 'Amir\'s apartment',
    text: [
      'The apartment is stripped. The bed is bare. The duffel is gone. The closet door hangs open on empty wire hangers.',
      'The photograph by the door is still there: Amir, Rebecca and Janice at the lake, squinting into the sun. He took everything else and left that.',
      'A drift of mail lies behind the door where the carrier pushed it through the slot. Most of it is junk. One envelope isn\'t. Lakeshore Family Cryobank, in a small clean typeface.',
      'You open it standing in the empty room. A check for $150, made out to Amir. A short printed note: "Thank you for your generous donation. Your gift helps families grow."',
      'You read it three times. Lakeshore is the clinic where you and Rebecca spent a year choosing a donor. Amir gave a sample at the same place his sister walked into to build a family.',
      { t: 'You think of Janice\'s voice: easy money, he said.', if: { clues: ['C_JANICE_RENT'] } },
      { t: 'You think of Mari in the alley behind Plus 1: the same damn clinic.', if: { clues: ['C_MARI'] } },
      { t: 'You think of the email on the family computer, the paternity check Rebecca never told you about.', if: { clues: ['C_EMAIL_CLINIC'] } },
      { t: 'You remember how he knew where she was lying before you told him.', if: { clues: ['C_AMIR_SLIP'] } },
      { t: 'You remember how his hands shook when you asked about the baby.', if: { flags: ['a1_t3'] } },
      { t: 'It all comes together, finally. Somehow he found out where she had gone, and somehow he decided the baby was his. He went to your kitchen, and he killed his sister to stop it.', if: evidence(3, 99) },
      { t: 'You can only half put it together. Maybe he found out where she had gone, and maybe he decided the baby was his. If he did, it would explain the kitchen, the lies and the way he ran. You cannot prove any of it.', if: evidence(1, 2) },
      { t: 'You do not have enough to say what happened. You have a brother who gave a sample at his sister\'s clinic, a man who vanished the moment the funeral came, and a feeling in your stomach that will not go away. Nothing you could take to Doyle.', if: evidence(0, 0) },
      'No note. No message. No clue where he went.',
      { t: 'For the rest of your life you will look at the back of every man\'s head, hoping to spot the one who murdered your wife.', if: evidence(1, 99) },
      { t: 'For the rest of your life you will look at the back of every man\'s head, hoping to spot him, and hoping you were wrong.', if: evidence(0, 0) }
    ],
    next: 'END_fled'
  };

  S.END_fled = {
    place: 'Amir\'s apartment',
    text: ['— Ending: Gone —'],
    recap: true,
    ending: 'Gone',
    retry: ['X_final', 'H_hub'],
    end: true
  };
})();
