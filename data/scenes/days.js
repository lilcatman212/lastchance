(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Time structure: 10 actions. Sunday night 2, Monday 4, Tuesday 4, then the funeral on Wednesday.
  function lead(flag) {
    var set = {};
    set[flag] = true;
    return { spend: 1, advance: 60, set: set };
  }

  function isDay(d) { return !!d.flags.daytime; }

  /* ---------- Routers: leads that are not reachable at night ---------- */

  function gate(leadFlag, leadScene, triedFlag, naScene) {
    return {
      route: [
        { if: isDay, effects: lead(leadFlag), next: leadScene },
        { effects: { advance: 10, set: (function () { var o = {}; o[triedFlag] = true; return o; })() }, next: naScene }
      ]
    };
  }

  S.R_janice = gate('lead_janice', 'L_janice', 'tried_janice', 'NA_janice');
  S.R_jimmy = gate('lead_jimmy', 'JM_arrive', 'tried_jimmy', 'NA_jimmy');
  S.R_marcus = gate('lead_marcus', 'L_marcus', 'tried_marcus', 'NA_marcus');
  S.R_mari = gate('lead_mari', 'L_mari', 'tried_mari', 'NA_mari');
  S.R_find = gate('lead_find_shelter', 'L_find_shelter', 'tried_find', 'NA_find');

  S.NA_janice = {
    place: 'Your apartment',
    text: [
      'You dial Janice\'s landline. It rings and rings. You picture the phone on the little table by her chair, in a dark house that smells of lavender, and her upstairs asleep with her medications lined up on the nightstand.',
      'You think about driving there and hammering on the door. She is seventy-six and forgetful, and she has just lost a daughter she doesn\'t know is gone. You decide it can wait until morning.'
    ],
    next: 'H_hub'
  };

  S.NA_jimmy = {
    place: 'Hope Street shelter, Washington Street',
    text: [
      'The shelter locks its doors at nine. Through the grille a volunteer in a church sweatshirt shakes his head before you finish the sentence.',
      '"Curfew," he says. "Nobody in or out till six. I don\'t care who you are. Come back in the morning."'
    ],
    next: 'H_hub'
  };

  S.NA_marcus = {
    place: 'Your apartment',
    text: [
      'You dial Marcus. It goes to voicemail on the fourth ring. It is past one, and he has a wife and a toddler and a bed.',
      'You hang up before the beep. Whatever you were going to say needs daylight.'
    ],
    next: 'H_hub'
  };

  S.NA_mari = {
    place: 'The diner across from Plus 1',
    text: [
      'The diner is dark. A handwritten sign on the door says OPEN 6 AM. A cook mopping the floor inside lifts one hand to say they are closed.',
      'You mouth the question through the glass. He holds up fingers: her shift ended at eleven.'
    ],
    next: 'H_hub'
  };

  S.NA_find = {
    place: 'Your apartment',
    text: [
      'Every number you try goes to voicemail or a recording. Social workers, church kitchens and night clerks are all asleep or pretending to be.',
      'It will have to wait for morning.'
    ],
    next: 'H_hub'
  };

  /* ---------- Night one ends ---------- */

  S.N1_sleep = {
    place: 'Your car, outside your building',
    onEnter: [{ set: { night1_end: true, daytime: true } }, { nextMorning: true }],
    text: [
      'It is past two in the morning. Every number you could reasonably dial is asleep, and the ones that aren\'t would remember being woken.',
      'You cannot sleep in that apartment. You sit in the car on the street with the heater running and the engine ticking, watching the fourth-floor windows go from black to gray.',
      'Dawn comes up on the lake side first. By the time it reaches your windshield you have decided nothing and noticed everything.'
    ],
    next: 'M_morning'
  };

  S.M_morning = {
    place: 'Your car, outside your building',
    text: [
      'Monday, eight in the morning. The light is flat and gray, and the world has gone on without being told.',
      'Rebecca\'s BlackBerry is buzzing on the dashboard where you left it. Missed calls: Josh, twice. Janice, three times.',
      'A text from Josh, sent at 7:12: "Rebecca, you didn\'t clock in. No call. Is something wrong? Call me."',
      'A voicemail from Janice: "Rebecca, it\'s Mama. Is it Sunday? Are you coming for dinner? Call me, sweetheart."',
      { t: 'And a text on your own phone from Marcus: "Morning, new girl. Tell Rebecca I said hi."', if: { flags: ['has_friend'] } },
      'Your thumbs hover over the screen.'
    ],
    choices: [
      { label: 'Reply to Josh: "She\'s sick. I\'ll have her call you."', effects: { set: { lied_to_josh: true }, trust: { heat: 1 } }, next: 'M_josh_lie' },
      { label: 'Reply to Josh: "Family emergency. I\'ll call you later."', effects: { set: { deflected_josh: true }, trust: { heat: 1 } }, next: 'M_josh_deflect' },
      { label: 'Reply to Josh: "Rebecca is dead. Please don\'t tell anyone yet."', effects: { set: { told_josh: true }, trust: { heat: 2, josh: 1 } }, next: 'M_josh_truth' },
      { label: 'Don\'t answer.', effects: { trust: { heat: 1 } }, next: 'M_josh_ignore' },
      { label: 'Call Doyle and report it. Now.', effects: { set: { reported: true, late_report: true } }, next: 'Q0_arrive' }
    ]
  };

  S.M_josh_lie = {
    place: 'Your car, outside your building',
    text: [
      'Josh answers inside a minute: "Tell her to rest. Thanks for letting me know."',
      'It was easy to type. It will not be easy to take back.'
    ],
    next: 'M_route'
  };

  S.M_josh_deflect = {
    place: 'Your car, outside your building',
    text: [
      'Josh takes four minutes. "Understood. Take care of yourselves." He does not sound like a man who has understood anything.'
    ],
    next: 'M_route'
  };

  S.M_josh_truth = {
    place: 'Your car, outside your building',
    text: [
      'The phone rings before you have put it down. You watch his name light up the screen and let it ring out.',
      'The text arrives a minute later: "Oh my God. Beth. Oh my God. You have to call the police. Right now. Please."'
    ],
    next: 'M_route'
  };

  S.M_josh_ignore = {
    place: 'Your car, outside your building',
    text: [
      'The phone buzzes twice more and then stops. A silence like that is a kind of answer.'
    ],
    next: 'M_route'
  };

  S.M_route = {
    route: [
      { if: { flags: ['has_friend'] }, next: 'M_marcus' },
      { next: 'M_job' }
    ]
  };

  S.M_marcus = {
    place: 'Your car, outside your building',
    text: [
      'Marcus\'s text is still on the screen: "Tell Rebecca I said hi."',
      'He is the one person at the department who would hear what you are not saying.'
    ],
    choices: [
      { label: 'Reply: "She\'s fine, just tired. Talk later."', effects: { trust: { heat: 1, marcus: -1 } }, next: 'M_marcus_lie' },
      { label: 'Call him and tell him the truth.', effects: { set: { told_marcus: true }, trust: { heat: 2 } }, next: 'M_marcus_truth' },
      { label: 'Leave it unanswered.', next: 'M_job' }
    ]
  };

  S.M_marcus_lie = {
    place: 'Your car, outside your building',
    text: [
      'Marcus replies in seconds: "Good. Take care of her." Then, a moment later: "You okay?"',
      'You don\'t answer that one.'
    ],
    next: 'M_job'
  };

  S.M_marcus_truth = {
    place: 'Your car, outside your building',
    text: [
      'He picks up on the first ring. You tell him in four sentences. When you finish there is nothing on the line at all.',
      '"Beth." His voice is very steady. "Listen to me. You have to call it in. Today. If you don\'t, I will have to."',
      'You tell him you need a day. He doesn\'t say yes.'
    ],
    next: 'M_job'
  };

  S.M_job = {
    place: 'Your car, outside your building',
    onEnter: { advance: 30 },
    text: [
      'At nine you call the new office, because you can still hear Rebecca telling you not to burn bridges.',
      'Your new supervisor, Pruitt, picks up on the second ring. You tell him there has been a family emergency. You do not say whose.',
      '"Of course," he says. "Take the week. We\'ll hold your desk."',
      'It is the kindest thing anyone has said to you since you found her.'
    ],
    next: 'H_hub'
  };

  /* ---------- Night two ends ---------- */

  S.N2_sleep = {
    place: 'Your car, outside your building',
    onEnter: [
      { set: { night2_end: true } },
      { if: { notFlags: ['lead_jimmy'] }, set: { jimmy_bad_night: true } },
      { nextMorning: true }
    ],
    text: [
      'By the time the light goes you are running on coffee and stubbornness. You sleep in the car again, in pieces, with your coat over your face.',
      'You dream about the kitchen floor. When you wake, the dashboard clock says it is Tuesday, and you do not feel any closer.'
    ],
    next: 'N2_route'
  };

  S.N2_route = {
    route: [
      { if: { trust: { heat: 2 }, notFlags: ['reported'] }, next: 'W_welfare' },
      { next: 'T_morning' }
    ]
  };

  S.T_morning = {
    place: 'Your car, outside your building',
    text: [
      'Tuesday. The morning smells of exhaust and cold coffee.',
      'The funeral is Wednesday. There is almost no time left, and everything you haven\'t done is still undone.'
    ],
    next: 'H_hub'
  };

  /* ---------- The welfare check ---------- */

  S.W_welfare = {
    place: 'Your apartment',
    onEnter: [
      { advance: 20 },
      { set: { reported: true, concealed: true } },
      { if: { flags: ['touched_scene'] }, suspicion: 2 },
      { if: { flags: ['left_quiet'] }, suspicion: 1 },
      { if: { flags: ['has_friend'] }, suspicion: -2 },
      { meet: ['doyle'] }
    ],
    text: [
      'The knocking is not a neighbor\'s knocking. "Chicago Police. Open the door. This is a welfare check."',
      'Doyle is in the hallway with two uniforms. His face is gray and his tie is crooked.',
      { t: '"Somebody who cares about you told us what you said," he says. "Beth. Tell me they were wrong."', if: function (d) { return d.flags.told_josh || d.flags.told_marcus; } },
      { t: '"Her manager called the hospital\'s security twice. Her mother called 911 asking where her daughter is. And you haven\'t answered your phone in two days." He looks past you into the apartment. "Tell me nothing\'s wrong."', if: { notFlags: ['told_josh', 'told_marcus'] } },
      'You step aside. There is nothing else to do.',
      'The quilt is where you left it, the shape beneath it very still. One of the uniforms makes a small sound. Doyle goes quiet in a way you have seen on other men\'s faces.',
      '"How long," he says. "How long has she been here?"'
    ],
    choices: [
      { label: 'Tell him the truth. All of it, from Sunday night.', effects: { suspicion: 3, trust: { doyle: -1 } }, next: 'W_truth' },
      { label: 'Tell him you only just got home.', effects: { suspicion: 5, trust: { doyle: -2 } }, next: 'W_lie' }
    ]
  };

  S.W_truth = {
    place: 'Your apartment',
    onEnter: { journal: ['Police found Rebecca. I told Doyle everything, but I had waited two days to report it.'] },
    text: [
      'You tell it in order, flat, without stopping: the party, the pickles, the kitchen floor, the quilt, the two nights in the car.',
      'Doyle listens to all of it with his hand over his mouth. When you finish he says, very quietly, "Why didn\'t you call me?"',
      'You don\'t have an answer he can write down.'
    ],
    next: 'W_station'
  };

  S.W_lie = {
    place: 'Your apartment',
    onEnter: { journal: ['I lied to Doyle about when I found Rebecca. He did not believe me.'] },
    text: [
      '"I got home an hour ago," you say. "I found her. I was about to call."',
      'Doyle looks at the quilt, at the floor, at the dry brown line on the tile, and then at you. You have sat across tables from people who lied this badly, and you remember how it felt to watch them do it.',
      '"Beth," he says. "She\'s been here two days."'
    ],
    next: 'W_station'
  };

  S.W_station = {
    place: 'Area headquarters',
    onEnter: { advance: 300 },
    text: [
      'They take you downtown in the back of a car you used to drive. Nobody speaks. The uniform holding your elbow does not look at you.'
    ],
    next: 'C1_station'
  };
})();
