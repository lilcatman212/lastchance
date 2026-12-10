(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  /* ---------- Josh ---------- */

  S.L_josh = {
    place: 'St. Anne\'s Memorial, ER',
    text: [
      'St. Anne\'s smells like floor cleaner and burned coffee. Rebecca\'s colleagues part around you in the corridor as if you were carrying something heavy. Josh finds you before you find him.',
      'He is heavy-set, fifty, scrubs under a cardigan, a lanyard weighed down with keys. He stops six feet away and doesn\'t come closer.',
      { t: 'It is the dead hours of the night shift. The ER hums and a monitor chirps somewhere behind a curtain.', if: { notFlags: ['daytime'] } },
      { t: '"You told me she was sick," he says, before you can open your mouth. His jaw is tight. "You looked me in the eye. Well, you texted me in the eye."', if: { flags: ['lied_to_josh'] } },
      { t: '"You told me," he says quietly. "You told me she was dead and you didn\'t call the police. I\'ve been sick about it for a day."', if: { flags: ['told_josh'] } },
      '"You\'re Beth. You can\'t be back here. I\'m sorry. Whatever this is, it needs to go through administration."'
    ],
    choices: [
      { label: 'Tell him you\'re not here as a cop. You\'re here because she was yours.', effects: { trust: { josh: 2 } }, next: 'L_josh_calm' },
      { label: 'Ask him plainly who Rebecca was close to.', next: 'L_josh_neutral' },
      { label: 'Flash your badge. "You will answer my questions."', effects: { trust: { josh: -2 } }, next: 'L_josh_hostile' }
    ]
  };

  S.L_josh_calm = {
    place: 'St. Anne\'s Memorial, ER',
    onEnter: {
      meet: ['jimmy'],
      set: { knows_jimmy: true, knows_shelter: true },
      clue: ['C_JOSH_CALL'],
      journal: [
        'Josh feels guilty. He signed Jimmy\'s early discharge because Rebecca vouched for him. Jimmy is staying at the Hope Street shelter.',
        'On Friday Rebecca took a call during her shift, left the ward pale and came back silent. Josh did not ask.',
        'Josh worked the night shift on Sunday. The timesheet and the staff can confirm it.'
      ]
    },
    text: [
      { t: '"Josh. Rebecca is dead. Someone killed her on Sunday night."', who: 'beth', if: { notFlags: ['told_josh'] } },
      'His face crumples before he can stop it. He pulls you into an empty supply room and shuts the door.',
      '"I wrote her up last month. For staying late with a patient. I told her a hundred times, you get close, it ends badly." He presses the heels of his hands to his eyes. "I wrote her up and now I\'m the one who\'s going to have to sign her file."',
      'He tells you about Jimmy, the patient she wouldn\'t stop fighting for. "Strapped to a bed for months. Rebecca sat with him anyway. When he calmed down she vouched for him. I signed the early discharge because she said he was ready. He left Saturday."',
      '"Hope Street shelter, on Washington Street. I didn\'t tell you that."',
      'He hesitates. "And Friday. She took a call on the ward. Went white as a sheet. Left for ten minutes. Came back and finished her shift without a word, and I didn\'t ask. I should have asked."',
      '"I worked nights Sunday," he adds, almost to himself. "Ask anyone. The sheet\'s on the board."'
    ],
    next: 'H_loop'
  };

  S.L_josh_neutral = {
    place: 'St. Anne\'s Memorial, ER',
    onEnter: {
      meet: ['jimmy'],
      set: { knows_jimmy: true, knows_shelter: true },
      journal: [
        'Josh says Rebecca was close to a patient named Jimmy, released early. He is staying at the Hope Street shelter.'
      ]
    },
    text: [
      { t: 'You tell him first, because he has to hear it. "Rebecca is dead, Josh. Someone killed her on Sunday night. I need to know who she was close to."', who: 'beth', if: { notFlags: ['told_josh'] } },
      { t: 'The color leaves his face. For a moment he says nothing at all.', if: { notFlags: ['told_josh'] } },
      'Josh folds his arms. "Close to who? She was close to everybody, that was her problem."',
      'You wait. After a while he exhales. "Jimmy. A patient. Long stay, rough history. She went to bat for him. I signed the discharge Saturday against my better judgment."',
      '"He\'s at the Hope Street shelter on Washington Street. Don\'t tell anybody you heard that from me." He turns away. "I need to get back to the floor."'
    ],
    next: 'H_loop'
  };

  S.L_josh_hostile = {
    place: 'St. Anne\'s Memorial, ER',
    onEnter: {
      meet: ['jimmy'],
      set: { knows_jimmy: true },
      journal: ['Josh shut me out. All he gave me was a name: Jimmy, a patient Rebecca was close to. I will have to find him myself.']
    },
    text: [
      { t: '"Rebecca is dead, Josh. Someone killed her on Sunday night. You will answer my questions."', who: 'beth', if: { notFlags: ['told_josh'] } },
      'Josh looks at the badge, then at you. His jaw sets.',
      '"Official channels," he says. "Administration. Not in my corridor."',
      'You press. He gives you one thing, to be rid of you: "Jimmy. A patient she was too close to. That\'s all you get. Find him yourself."'
    ],
    next: 'H_loop'
  };

  S.L_find_shelter = {
    place: 'Your kitchen table',
    onEnter: {
      set: { knows_shelter: true },
      journal: ['I found where Jimmy is staying: the Hope Street shelter on Washington Street.']
    },
    text: [
      'You spend the morning on the phone, working the numbers the way you used to work informants: hospital social workers, church kitchens, a night clerk who owes you from a case three years ago.',
      'By noon you have it. Hope Street shelter, Washington Street. A man matching his description checked in Saturday night.'
    ],
    next: 'H_loop'
  };

  /* ---------- Marcus ---------- */

  S.L_marcus = {
    place: 'A booth at a diner on Halsted',
    onEnter: {
      meet: ['jimmy'],
      set: { knows_jimmy: true, knows_shelter: true, blood_confirmed: true },
      clue: ['C_SHOE_BLOOD'],
      trust: { marcus: 1 },
      journal: [
        'Marcus had the lab match the blood on Rebecca\'s shoe. It is Jimmy\'s, from a wound she treated Friday at work. His discharge papers list the Hope Street shelter.'
      ]
    },
    text: [
      'Marcus is already in the back booth at six in the morning, his hands wrapped around a cup he hasn\'t touched. There is a paper bag on the seat beside him.',
      '"Don\'t say it," he says. "Baby clothes. James\'s old stuff. I brought them before I thought." He pushes the bag under the table with his foot. Neither of you mentions it again.',
      'He slides a folded sheet toward you. "Not a word to Doyle. I had a guy at the lab run your speck against a sample the ER sent over Friday. It\'s a match. A patient named Jimmy. Rebecca treated a wound on his hand, got it on her shoe."',
      '"His discharge papers have an address. Hope Street shelter, Washington Street." He finally looks up. "Whatever you\'re doing, Beth, do it fast. And do it carefully."'
    ],
    next: 'H_loop'
  };

  /* ---------- Richard ---------- */

  S.L_richard = {
    place: 'Richard\'s apartment, across the courtyard',
    onEnter: { meet: ['richard'] },
    text: [
      'For two years the man across the courtyard has watched your windows. You have never been inside his apartment. It smells of pipe smoke, bourbon and old paper, and books are stacked along the walls like furniture.',
      'Richard opens the door on the chain, then wider. He is sixty-seven, thick, gray, with blue eyes that miss nothing.',
      '"Detective," he says. "Come to arrest me over a text message?"'
    ],
    choices: [
      { label: 'Tell him you aren\'t here to arrest anyone. Ask to come in.', effects: { trust: { richard: 2 } }, next: 'L_richard_calm' },
      { label: 'Ask him where he was last night.', next: 'L_richard_neutral' },
      {
        label: 'Confront him with the chat room.',
        requires: { flags: ['tip_richard_forum'] },
        effects: { trust: { richard: -1 } },
        next: 'L_richard_forum'
      },
      { label: 'Accuse him. "You hated us. Where were you?"', effects: { trust: { richard: -2 } }, next: 'L_richard_hostile' }
    ]
  };

  S.L_richard_calm = {
    place: 'Richard\'s apartment, across the courtyard',
    onEnter: {
      set: { richard_cleared: true },
      clue: ['C_RICHARD_SIGHTING'],
      journal: [
        'Richard, a retired professor, is bitter and bigoted but not a killer. His forum logs show he was online all night.',
        'Richard says Rebecca once helped him after a fall on the ice, and he never thanked her.',
        'Richard saw a big man in a work jacket leave our building in a hurry around half past ten on Sunday night. The man drove away a minute later.'
      ]
    },
    text: [
      'He eyes you for a long moment, then steps back. "Wipe your feet."',
      'He talks, once he starts. The university. The student he refused to teach, and how the dean called it bigotry and he called it principle. Eleanor, his wife, and the winter she wasted away in the next room. "After that," he says, "the world looked different. It looked worse. I looked for company that agreed with me and found it."',
      '"I look at your windows because I have nothing else to look at," he says flatly. "I see a lot. It doesn\'t mean I do anything."',
      'He shows you his computer without being asked. The forum posts march down the screen, timestamped until four in the morning. He was online, in front of this screen, all night. You have seen enough alibis to know a real one.',
      'He turns toward the window. "Last winter I went down on the ice outside. Your wife was the one who got me up. Checked my wrist. Didn\'t say a word about the things I\'d written. I never thanked her."',
      'Then, quieter: "Sunday night I was at the glass. A big man, work jacket, came out of your building around half past ten in a hurry. Got in a truck and was gone inside a minute. I thought nothing of it. I think something of it now."'
    ],
    next: 'H_loop'
  };

  S.L_richard_neutral = {
    place: 'Richard\'s apartment, across the courtyard',
    onEnter: {
      set: { richard_cleared: true },
      journal: ['Richard admits he watches the courtyard. His forum logs show he was online all night, so he has an alibi.']
    },
    text: [
      'Richard lets you into the hall but not further. "At my desk. Where I always am. Draw your own conclusions."',
      'He turns the monitor toward you. The forum posts are timestamped from nine until four in the morning, long, bitter and unambiguous. He doesn\'t apologize for any of it.',
      '"Yes, I watch your windows," he admits. "A man needs something to look at. I\'ve never touched your wife. I\'ve never touched anyone."',
      'He shuts the door before you can ask him anything else.'
    ],
    next: 'H_loop'
  };

  S.L_richard_forum = {
    place: 'Richard\'s apartment, across the courtyard',
    text: [
      '"ProfessorX," you say.',
      'Richard goes still, then raises his chin, and for a moment he looks almost proud. "Words," he says. "Opinions. I\'m allowed to have them. They aren\'t actions."',
      'He lets you in anyway, just to prove it. The screen shows the posts, hour after hour, from nine at night until four in the morning. He was here the whole time.',
      'His hands are shaking.'
    ],
    choices: [
      { label: 'Ease off. Tell him what you really came to ask.', effects: { trust: { richard: 1 } }, next: 'L_richard_calm' },
      { label: 'Keep pushing. "You still wished her harm."', effects: { trust: { richard: -1 } }, next: 'L_richard_hostile' }
    ]
  };

  S.L_richard_hostile = {
    place: 'Richard\'s apartment, across the courtyard',
    onEnter: { journal: ['Richard slammed the door on me. I learned nothing.'] },
    text: [
      'Richard\'s face closes like a fist. "Get off my landing."',
      'He tells you what he thinks of you and your wife in language you have heard on a hundred street corners. He doesn\'t wait for an answer. The door slams, the chain rattles, and a minute later a curtain across the courtyard twitches.'
    ],
    next: 'H_loop'
  };

  /* ---------- Janice ---------- */

  S.L_janice = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { meet: ['janice'] },
    text: [
      'Janice\'s brownstone is warm and silent and smells of lavender and old paper. Photographs cover every flat surface. Her husband, young and grinning. Two small children on a beach. A wedding, yours.',
      'Janice sits on the sofa with a photo album in her lap, turning the cover over and over without opening it.',
      'She looks up with a smile that doesn\'t quite land. "Oh. Hello, dear. Is it Sunday dinner?"'
    ],
    choices: [
      { label: 'Sit beside her.', next: 'J_menu' }
    ]
  };

  S.J_menu = {
    place: 'Janice\'s brownstone, Rogers Park',
    once: true,
    text: [
      'Janice rests her thin hands on the cover of the photo album in her lap. The clock on the mantel ticks. She is watching you with polite, patient interest, as if you had just arrived.'
    ],
    choices: [
      { label: 'Open the photo album with her.', requires: { notFlags: ['j1'] }, next: 'J_route' },
      { label: 'Turn the page.', requires: { flags: ['j1'], notFlags: ['j4'] }, next: 'J_route' },
      { label: 'Tell her gently that Rebecca is gone.', requires: { notFlags: ['j_truth'] }, effects: { trust: { janice: -1 } }, next: 'J_truth' },
      { label: 'Press her. "Janice, think. Who came to see Rebecca?"', requires: { notFlags: ['j_press'] }, effects: { trust: { janice: -2 } }, next: 'J_press' },
      { label: 'Say goodbye and leave.', next: 'J_leave' }
    ]
  };

  S.J_leave = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { set: { janice_done: true } },
    text: [
      'You kiss her on the forehead. Janice pats your hand and says to give her love to the children.',
      'On the stoop the cold hits you, and you stand there for a minute with the door closed behind you.'
    ],
    next: 'H_loop'
  };

  S.J_route = {
    route: [
      { if: { notFlags: ['j1'] }, next: 'J_f1' },
      { if: { notFlags: ['j2'] }, next: 'J_f2' },
      { if: { notFlags: ['j3'] }, next: 'J_f3' },
      { next: 'J_f4' }
    ]
  };

  S.J_f1 = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { set: { j1: true }, journal: ['Janice mistook me for Rebecca and asked if I had brought the photos.'] },
    text: [
      'You open the album. Janice takes your hand and pats it with both of hers.',
      '"Did you bring the photos, sweetheart? The ones from the lake?" She looks at your face, and her smile wavers. "You look tired, Rebecca. Are you sleeping?"',
      'You turn the pages with her. She asks the same question twice more and gets the same answer. It costs you more than you expected.'
    ],
    next: 'J_menu'
  };

  S.J_f2 = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: {
      set: { j2: true },
      clue: ['C_JANICE_RENT'],
      journal: ['Janice said Amir paid off his back rent last spring. "Easy money," he told her.']
    },
    text: [
      'She is calmer now. She turns the pages herself, tapping the pictures with a thin finger.',
      '"That\'s Amir at the lake. He was always the one who worried." She laughs. "He worries about money, that boy. He paid off all his back rent last spring, did I tell you? Easy money, he said. I don\'t know how. Such a good boy."',
      'She is already turning the page. The thought has gone, like a bird off a wire.'
    ],
    next: 'J_menu'
  };

  S.J_f3 = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { set: { j3: true }, journal: ['Janice talked about the accident that killed her husband, Raj. After that, Rebecca and Amir only had each other.'] },
    text: [
      'She stops at a photograph of a tall man in a pressed shirt, laughing at someone out of frame.',
      '"Raj." She says it like a prayer. "The accident was on Lake Shore Drive. A truck. A wet night. He called to say he was on his way home."',
      'She is silent for a while. "After that, those two only had each other. Rebecca and Amir. They held each other up. You couldn\'t put a knife between them."',
      'She looks up at you with sudden clarity, and then it clouds again. "Where is Rebecca today?"'
    ],
    next: 'J_menu'
  };

  S.J_f4 = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { set: { j4: true }, journal: ['Janice asked when Rebecca would visit. She has forgotten, again.'] },
    text: [
      'Janice sets the album aside and looks at the door. "Is Rebecca coming? She said she would bring the baby\'s things for me to look at."',
      'The room feels very small. You can tell her, or you can let her keep the afternoon.'
    ],
    choices: [
      { label: 'Tell her the truth, softly.', requires: { notFlags: ['j_truth'] }, effects: { trust: { janice: -1 } }, next: 'J_f4_truth' },
      { label: 'Tell her Rebecca will come soon.', next: 'J_f4_lie' }
    ]
  };

  S.J_f4_truth = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { set: { j_truth: true } },
    text: [
      'You tell her. Her face folds in on itself, and she makes a sound you will remember for the rest of your life.',
      'Ten minutes later she asks you who died.'
    ],
    next: 'J_menu'
  };

  S.J_f4_lie = {
    place: 'Janice\'s brownstone, Rogers Park',
    text: [
      '"Soon," you say. "She\'s running late."',
      'Janice smiles and settles into the cushions. "She always is."'
    ],
    next: 'J_menu'
  };

  S.J_truth = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { set: { j_truth: true }, journal: ['I told Janice Rebecca was gone. She cried, then forgot within minutes.'] },
    text: [
      'You tell her as gently as you know how. Janice goes very quiet, and then very small.',
      'She weeps for a long time. Then she wipes her eyes, looks at you with polite confusion, and asks whether you\'d like some tea.'
    ],
    next: 'J_menu'
  };

  S.J_press = {
    place: 'Janice\'s brownstone, Rogers Park',
    onEnter: { set: { j_press: true }, journal: ['I pushed Janice too hard. She panicked.'] },
    text: [
      'Janice shrinks back into the cushions. "I don\'t know. I don\'t know. Who are you? I want my daughter."',
      'Her hands flutter at her collar. You apologize, and it doesn\'t help. After a while she calms and looks at the album again, as if nothing had been said.'
    ],
    next: 'J_menu'
  };

  /* ---------- Plus 1 ---------- */

  S.L_plus1 = {
    place: 'Plus 1, downtown',
    text: [
      'Plus 1 has been a bar since before Prohibition ended and looks it. Dark wood, a jukebox that skips, and a single camera bolted above the register that the owner installed after a break-in in \'98.',
      { t: 'It is mid-afternoon. A handful of regulars hold up the bar. The owner, Walt, wipes the same glass over and over. Two big men by the window, Tony and Kev, stop talking as you walk in.', if: { flags: ['daytime'] } },
      { t: 'It is nearly two in the morning and the last of the regulars are still on their stools. Walt keeps the lights low and wipes the same glass over and over. Two big men by the window, Tony and Kev, stop talking as you walk in.', if: { notFlags: ['daytime'] } },
      { t: 'A stool at the end of the bar has a lemon wedge sitting on its seat. Somebody\'s been keeping Sully\'s place.', if: { clues: ['C_SULLY_AMIR'] } }
    ],
    choices: [
      { label: 'Order a ginger ale and ask like a neighbor.', effects: { trust: { walt: 2 } }, next: 'L_plus1_calm' },
      { label: 'Show your badge. Ask about Sunday night.', next: 'L_plus1_neutral' },
      { label: 'Slap the bar. "Somebody here knows something."', effects: { trust: { walt: -2 } }, next: 'L_plus1_hostile' }
    ]
  };

  S.L_plus1_calm = {
    place: 'Plus 1, downtown',
    onEnter: {
      set: { knows_mari: true },
      clue: ['C_PUB_GIRL'],
      journal: [
        'The regulars at Plus 1 confirm Amir was there Sunday. He left to talk to a girl and was gone about an hour. When he came back he drank hard.',
        'The girl was Mari, a waitress at the diner across the street.'
      ]
    },
    text: [
      'Walt slides the glass over without a word. Tony drags a stool out with his boot. By the second round, you aren\'t a cop at the bar. You\'re Rebecca\'s wife.',
      '"Amir? Sunday? Sure, he was here," Tony says. "Most of the night. He left for a while, though. Some girl. Went to talk to her outside, took the best part of an hour. Came back looking like he\'d seen a ghost, and drank like it too."',
      'Kev snorts. "Amir\'s all right. His ethics bend, mind you. But he\'s all right."',
      '"The girl\'s Mari," Walt says. "Waitress at the diner across the street. She comes in for a smoke."',
      'Walt hesitates, then nods at the camera over the register. "You want to see the tape from Sunday? Amir\'s on it. He\'s on it plenty."'
    ],
    choices: [
      { label: 'Watch the tape closely, frame by frame.', next: 'L_plus1_tape_close' },
      { label: 'Take Walt\'s word for it. Amir was here.', next: 'L_plus1_tape_loose' }
    ]
  };

  S.L_plus1_tape_close = {
    place: 'Plus 1, back office',
    onEnter: {
      set: { camera_gap: true },
      clue: ['C_CAMERA'],
      journal: [
        'The Plus 1 camera shows only the bar. Amir is on it at the bar until 9:36 PM, then walks toward the back hallway, off camera. He does not reappear until 11:21.'
      ]
    },
    text: [
      'Walt\'s back office has a VCR the size of a suitcase and a tape that has been recorded over so many times the picture swims.',
      'You watch the whole night. The camera covers the bar and nothing else: the register, the near end of the counter, a slice of the floor. There is Amir at 8:00, laughing with Tony. At 9:36 he gets up and walks toward the back hallway, the one that leads to the restrooms and the side door to the alley.',
      'The hallway is not on camera.',
      'The tape rolls. The stool beside Tony stays empty. At 11:21 he walks back into frame, wiping his face with his sleeve.',
      'An hour and forty-five minutes. The bar camera says he was here. The bar camera is lying by omission.'
    ],
    next: 'H_loop'
  };

  S.L_plus1_tape_loose = {
    place: 'Plus 1, back office',
    onEnter: {
      clue: ['C_CAMERA'],
      journal: ['The Plus 1 camera shows Amir at the bar on Sunday night. Walt says it proves he was there.']
    },
    text: [
      'Walt runs you through the highlights. Amir at the bar, Amir laughing, Amir sinking a beer.',
      'The footage fits what the regulars said. You nod and leave it there.'
    ],
    next: 'H_loop'
  };

  S.L_plus1_neutral = {
    place: 'Plus 1, downtown',
    onEnter: {
      clue: ['C_PUB_GIRL'],
      journal: ['The regulars at Plus 1 say Amir was there Sunday but left to talk to some girl. They would not say more.']
    },
    text: [
      'The badge does what it always does. Conversation stops, then reluctantly restarts.',
      '"Amir? He was here Sunday," Tony says. "Went off to talk to some girl for a bit. That\'s all I know."',
      'Kev adds nothing. Walt wipes his glass. Nobody offers a name for the girl, and nobody offers you a drink.'
    ],
    next: 'H_loop'
  };

  S.L_plus1_hostile = {
    place: 'Plus 1, downtown',
    onEnter: { journal: ['I got thrown out of Plus 1. The regulars closed ranks.'] },
    text: [
      'The room goes dead quiet. Walt sets the glass down very carefully.',
      '"Out," he says. Tony stands, all six-foot-three of him. Kev finds the floor very interesting.',
      'You are on the sidewalk before you finish your next sentence. Through the window, nobody looks at you.'
    ],
    next: 'H_loop'
  };

  /* ---------- Mari ---------- */

  S.L_mari = {
    place: 'The diner across from Plus 1',
    onEnter: { meet: ['mari'] },
    text: [
      'The diner is all vinyl and fluorescent light and the smell of a grill that has not been cleaned since the nineties. Mari Ortega is out back, smoking by the dumpsters in a green apron. Twenty-nine, small, tired, her eyeliner redone one too many times.',
      'She sees you coming and doesn\'t like it. "I\'m on my break."'
    ],
    choices: [
      { label: 'Tell her you aren\'t police. You\'re a widow looking for a witness.', effects: { trust: { mari: 2 } }, next: 'L_mari_calm' },
      { label: 'Show your badge. Keep it brief.', next: 'L_mari_neutral' },
      { label: 'Block her path. "You were with Amir Sunday night."', effects: { trust: { mari: -2 } }, next: 'L_mari_hostile' }
    ]
  };

  S.L_mari_calm = {
    place: 'The diner across from Plus 1',
    onEnter: {
      clue: ['C_MARI'],
      journal: [
        'Mari says Amir left her mid-sentence outside Plus 1 around 9:40 PM on Sunday after checking his phone. He said "the same damn clinic" and walked away.'
      ]
    },
    text: [
      'Mari looks at you for a long time, then at the cigarette in her hand. "A widow. Jesus. I\'m sorry."',
      'She sits on an upturned crate and tells it quickly, the way you tell something you were embarrassed by. "Big guy. Funny. I thought he was, you know. He bought me a drink, then said it was too loud and took me out back. Ten minutes, maybe."',
      '"Then his phone buzzed. He looked at it and went white. Not mad. White. He said, \'The same damn clinic.\' Like he\'d been punched. Then he just walked off. No sorry, nothing. About nine-forty. I was due back at ten. I stood out here like an idiot."',
      'She flicks the ash. "I thought he\'d come back. He didn\'t."',
      'The same clinic. You hold the words very still. You do not know what they mean yet, only that your mouth has gone dry.'
    ],
    next: 'H_loop'
  };

  S.L_mari_neutral = {
    place: 'The diner across from Plus 1',
    onEnter: { journal: ['Mari says Amir walked away from her outside Plus 1 on Sunday night. She would not say why.'] },
    text: [
      'Mari takes a drag and shrugs. "Yeah, I talked to a guy outside Sunday. He left. Weird. That\'s all."',
      'She\'s not lying, exactly. She just isn\'t giving you anything. She stubs out the cigarette and goes back inside before you can ask again.'
    ],
    next: 'H_loop'
  };

  S.L_mari_hostile = {
    place: 'The diner across from Plus 1',
    onEnter: { journal: ['Mari walked away from me. She will not talk.'] },
    text: [
      'Mari flicks the cigarette at your feet. "I don\'t owe you anything."',
      'She shoulders past you and the kitchen door swings shut. Through the window you see her say something to the cook, and he looks out at you with open dislike.'
    ],
    next: 'H_loop'
  };
})();
