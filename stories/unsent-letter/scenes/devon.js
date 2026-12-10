(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Until a scene switches it, John leads.
  function leadOf(d) { return d.lead || G.meta.protagonist; }

  function has(d, id) { return d.clues.indexOf(id) !== -1; }

  function johnLeads(d) { return leadOf(d) === 'john'; }
  function reyesLeads(d) { return leadOf(d) === 'reyes'; }

  var MON = 4320;

  /* ---------- Sunday night, Paterson ---------- */

  S.U_devon_gate = {
    place: `Paterson, New Jersey`,
    onEnter: [
      { atHour: 20, meet: ['devon'], set: { devon_met: true } }
    ],
    text: [
      `Devon Brooks rents the apartment over a two-bay garage on a street of two-bay garages. The light in the window is on, and a car with its hood up sits in the driveway as if it has been that way for weeks.`,
      { t: `"I know who you are. I saw Sam's picture on the news. Whatever you want, I don't have it."`, who: 'devon' },
      `He stands in the doorway with one hand on the frame and the other out of sight. His eyes go past the lead to the street, and then back.`
    ],
    next: 'U_devon_open'
  };

  S.U_devon_open = {
    place: `Paterson, New Jersey`,
    owner: 'lead',
    ownerVisible: true,
    text: [
      `Devon has not asked them in and has not shut the door. He is waiting to hear which kind of visit this is.`
    ],
    choices: [
      { label: `Tell him you are not here to hurt him.`, next: 'U_devon_l1_route' },
      { label: `Tell him you know about the burner and the six calls.`, next: 'U_devon_bolt' }
    ]
  };

  /* ---------- Layer 1: the text ---------- */

  S.U_devon_l1_route = {
    route: [
      { if: function (d) { return has(d, 'C_TEXT'); }, next: 'U_devon_l1' },
      { next: 'U_devon_stall' }
    ]
  };

  S.U_devon_stall = {
    place: `Paterson, New Jersey`,
    onEnter: [
      { advance: 20, set: { devon_stalled: true }, journal: [`Devon Brooks would not talk. Without something that tied Friday night to a man in a uniform, there was nothing to put in front of him.`] }
    ],
    text: [
      { t: `"I haven't talked to Sam since we rotated out. You've got the wrong guy, friend. Go home."`, who: 'devon' },
      `The door closes quietly, which is worse than if he had slammed it. The light in the window goes out a minute later.`
    ],
    next: 'U_devon_end'
  };

  S.U_devon_bolt = {
    place: `Paterson, New Jersey`,
    onEnter: [
      { advance: 20, set: { devon_bolted: true }, journal: [`Devon Brooks ran. He was out the back of the building before anyone could say another word, and there is no way to find him tonight.`] }
    ],
    text: [
      { t: `"Burner? Six calls? Who told you that?"`, who: 'devon' },
      `He is gone before there is an answer. The door swings, the stairs clatter, a car starts in the lot behind the garage, and a pair of taillights turns onto the avenue and does not look back.`
    ],
    next: 'U_devon_end'
  };

  S.U_devon_l1 = {
    place: `Paterson, New Jersey`,
    text: [
      `The lead holds up the BlackBerry log, or the paper copy of it, with the one line circled. Outside. Let me in the side door. A Friday, 10:14 PM, from a number that does not belong to anyone.`,
      { t: `"Where did you get that? That's... no. I don't know whose that is."`, who: 'devon' },
      { t: `He knows exactly whose it is, or he knows exactly what kind of man would send it. He has been waiting a week for somebody to say it out loud.`, only: ['devon'] }
    ],
    next: 'U_devon_l2_route'
  };

  /* ---------- Layer 2: Rachel's quote ---------- */

  S.U_devon_l2_route = {
    route: [
      { if: function (d) { return has(d, 'C_QUOTE'); }, next: 'U_devon_l2' },
      { next: 'U_devon_stall' }
    ]
  };

  S.U_devon_l2 = {
    place: `Paterson, New Jersey`,
    text: [
      { t: `"Sam's wife heard him on the phone in the backyard on Thursday. He said, I don't care what rank he holds, I'm not burying this. She thought it was office politics."`, who: 'john', if: johnLeads },
      { t: `"Sam's wife heard him on the phone in the backyard on Thursday. He said, I don't care what rank he holds, I'm not burying this. Who was he talking to?"`, who: 'reyes', if: reyesLeads },
      `Devon sits down on the top step as though his knees had made the decision for him.`
    ],
    next: 'U_devon_decide'
  };

  /* ---------- Devon decides ---------- */

  S.U_devon_decide = {
    place: `Paterson, New Jersey`,
    owner: 'devon',
    text: [
      `Devon looks at the street again. This time he does not see anyone in it.`,
      { t: `You gave Sam the files. You called him six times to say they knew. If you say it now, you are a witness against a man with a promotion board and friends. If you do not, Sam died for nothing.`, only: ['devon'] }
    ],
    choices: [
      { label: `Tell them everything about the files and Mercer.`, effects: { set: { devon_testimony: true, devon_hint: true }, clue: ['C_DEVON'] }, next: 'U_devon_truth' },
      { label: `Say nothing and order them out.`, effects: { set: { devon_silent: true } }, next: 'U_devon_silent' }
    ]
  };

  S.U_devon_truth = {
    place: `Paterson, New Jersey`,
    onEnter: [
      { advance: 60, journal: [`Devon Brooks leaked the files to Sam. They are records of sexual assault cases that Staff Sergeant Caleb Mercer buried in Iraq. Devon called Sam six times on Friday afternoon to warn him that Mercer knew about the leak. He believes Mercer took the drive Sam copied the files to. He says Sam used his children's dates for everything.`] }
    ],
    text: [
      { t: `"It was me. I sent Sam the files. I couldn't take them to anyone in the Army. Everyone in the chain was someone Mercer had signed off on."`, who: 'devon' },
      { t: `"I called him six times on Friday. I told him Mercer found out about the leak. I told him to go to CID and not to wait. He said he had one more thing to copy, and he said it was nothing."`, who: 'devon' },
      { t: `"Mercer will have taken the drive. Sam kept everything in a folder with a name nobody could guess. Except he used the kid's dates for every password he ever had."`, who: 'devon' },
      `The street is quiet. Somewhere in the building a television is playing a game show to nobody.`
    ],
    next: 'U_devon_end'
  };

  S.U_devon_silent = {
    place: `Paterson, New Jersey`,
    onEnter: [
      { advance: 20, journal: [`Devon Brooks knew something and ordered them out. Without him there is no one who can place Staff Sergeant Mercer anywhere near the files.`] }
    ],
    text: [
      { t: `"Leave. Please. I can't. I'm sorry about Sam. I mean that. I can't."`, who: 'devon' },
      `He closes the door gently, as if there were a sleeping child inside. There is no one in the apartment but him.`
    ],
    next: 'U_devon_end'
  };

  S.U_devon_end = {
    place: `Garden State Parkway, northbound`,
    onEnter: [
      { setTime: MON + 540 }
    ],
    text: [
      `The Parkway at night is a river of brake lights and sodium glare. Nobody in the car says much until the George Washington Bridge is behind them.`,
      `By the time the lights of Hawthorne Road come up, the clock has been quietly running for hours. It is Monday, and it is almost nine.`
    ],
    next: 'U_loop'
  };

  /* ---------- Monday: records ---------- */

  S.U_lab = {
    place: `Westchester County forensic lab`,
    onEnter: [
      { set: { button_lab_done: true }, clue: ['C_BUTTON_LAB'] },
      { if: { flags: ['touched_button'] }, journal: [`The lab matched the torn button to black wool, the type used in a peacoat, but a note on the chain of custody says it was handled before it was bagged. A defense lawyer will use that.`] },
      { if: function (d) { return !d.flags.touched_button; }, journal: [`The lab matched the torn button to black wool, the type used in a military dress peacoat. It was never handled before it was bagged, so the chain of custody is clean.`] }
    ],
    text: [
      `The technician holds the button under a lamp. It is a plain black plastic disc with four holes and a thread of black wool still wound through two of them.`,
      `The technician says it is a heavy worsted wool, the kind military coats are cut from. She will put that in writing, and if anyone finds the coat she can do the rest.`,
      `The technician fills out a form and attaches a label. The label is the only thing in the room that does not look tired.`
    ],
    next: 'U_loop'
  };

  S.U_pings = {
    place: `Westchester County courthouse`,
    onEnter: [
      { set: { pings_done: true }, clue: ['C_PINGS'], journal: [`The carrier's records show the phone that texted Sam at 10:14 PM on Friday was on a tower on the Hudson at 8:51 and then on Hawthorne Road until just before midnight, when it moved north again. It had been moving south on I-87 from the direction of Fort Drum all evening.`] }
    ],
    text: [
      `A judge in a quiet courtroom signs the warrant without much argument. The captain's hold makes it look like the sort of thing a department would do about a death it was unsure of.`,
      `The carrier answers by afternoon. The phone moved south on I-87 from the north country through the evening, passed the Tappan Zee a little after eight, and stopped near Hawthorne Road. Then it moved north again, a few minutes before midnight.`
    ],
    next: 'U_loop'
  };

  S.U_sfolder = {
    place: `Sam and Rachel's kitchen`,
    onEnter: [
      { set: { sfolder_done: true }, clue: ['C_SFOLDER'], journal: [`The folder named S opens with Marley's birthday. It holds a full copy of the files Devon gave Sam, a typed timeline of the Iraq cases that names Staff Sergeant Caleb Mercer, and the half-finished letter to the Army's Criminal Investigation Command.`] }
    ],
    text: [
      { t: `John types a date and the folder opens on the first try. It was never going to be anything else. Sam used the children's dates for everything, as men do who want to remember what they are protecting.`, if: johnLeads },
      { t: `Reyes types the date Devon described, then the date Rachel gave him. The second one works. He sits very still for a moment before he opens anything.`, if: reyesLeads },
      `Inside is everything. The scans, the names, a typed timeline that ends in the middle of a sentence. It is not a letter that stops. It is a man who ran out of time.`
    ],
    next: 'U_loop'
  };
})();
