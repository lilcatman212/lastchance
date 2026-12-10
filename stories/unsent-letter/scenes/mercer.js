(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Until a scene switches it, John leads.
  function leadOf(d) { return d.lead || G.meta.protagonist; }

  function has(d, id) { return d.clues.indexOf(id) !== -1; }

  function johnLeads(d) { return leadOf(d) === 'john'; }
  function reyesLeads(d) { return leadOf(d) === 'reyes'; }

  // The four things that can hold up in court; the button only counts if nobody touched it.
  function evidence(d) {
    var f = d.flags || {};
    return (has(d, 'C_BUTTON_LAB') && !f.touched_button ? 1 : 0) + (f.devon_testimony ? 1 : 0)
      + (has(d, 'C_PINGS') ? 1 : 0) + (has(d, 'C_SFOLDER') ? 1 : 0);
  }

  function pressed(d) {
    var f = d.flags || {};
    return (f.pressed_button ? 1 : 0) + (f.pressed_devon ? 1 : 0) + (f.pressed_pings ? 1 : 0) + (f.pressed_sfolder ? 1 : 0);
  }

  function last(d, k) { return d.flags && d.flags.last_pressed === k; }

  /* ---------- The memorial ---------- */

  S.U_memorial = {
    place: `Sam's memorial service, Westchester`,
    checkpoint: true,
    onEnter: [
      { meet: ['mercer'], set: { memorial_done: true } }
    ],
    text: [
      `Tuesday, eleven in the morning. The church hall has folding chairs in rows, a table of photographs, and a long Army banner that Sam would have found funny. Marley is in the front row on her grandmother's lap, left hand holding a crayon drawing of a balloon.`,
      `Rachel stands at the door shaking hands. She has not cried yet in public. Everyone in the room is waiting for it.`,
      { t: `"Mr. Miller. It's an honor to meet Sam's father. Sam was one of the finest soldiers I ever led. It breaks my heart that the war finally caught up to him."`, who: 'mercer', if: johnLeads },
      { t: `"Detective. It's good of you to come. Sam was one of the finest soldiers I ever led. It breaks my heart that the war finally caught up to him."`, who: 'mercer', if: reyesLeads },
      `He is a compact man in his mid-thirties with a straight back and a black wool peacoat, buttoned except for the third button down, where there are two loose threads and no button at all.`
    ],
    next: 'U_mercer_talk'
  };

  S.U_mercer_talk = {
    place: `Sam's memorial service, Westchester`,
    owner: 'lead',
    ownerVisible: true,
    text: [
      `Staff Sergeant Caleb Mercer waits for the lead to speak. He is patient in the way of a man who has never needed to hurry anyone's grief.`
    ],
    choices: [
      { label: `Ask Mercer where he was on Friday night.`, next: 'U_mercer_alibi' },
      { label: `Shake his hand and let him go.`, next: 'U_end_closed' }
    ]
  };

  S.U_mercer_alibi = {
    place: `Sam's memorial service, Westchester`,
    text: [
      { t: `"Friday? Fort Drum, sir. Poker in the barracks until midnight. Ask Specialist Holt, he lost forty dollars."`, who: 'mercer' },
      { t: `"I drove down this morning. Five hours. I would have driven twice as far for Sam."`, who: 'mercer' },
      `It is a good answer, rehearsed and warm and with the right amount of weariness at the edges. He does not once look at the lead's face for approval.`
    ],
    next: 'U_mercer_decide'
  };

  /* ---------- Mercer decides ---------- */

  S.U_mercer_decide = {
    place: `Sam's memorial service, Westchester`,
    owner: 'mercer',
    text: [
      `The lead does not say anything for a long moment, and Mercer meets the silence without blinking.`,
      { t: `Every line you give them can be checked. Every one you refuse tells them what to check next. You can hold the lie until someone makes it break, or you can decide in advance where you will stop.`, only: ['mercer'] }
    ],
    choices: [
      { label: `Stonewall and never admit a thing.`, effects: { set: { mercer_bluff: true } }, next: 'U_mercer_pressure' },
      { label: `Give up the lie if they show real proof.`, effects: { set: { mercer_fold: true } }, next: 'U_mercer_pressure' }
    ]
  };

  /* ---------- The confrontation ---------- */

  S.U_mercer_pressure = {
    place: `Sam's memorial service, Westchester`,
    owner: 'lead',
    ownerVisible: true,
    text: [
      `Behind them the service goes on, a murmur of folding chairs and low voices that has nothing to do with this corner of the hall.`,
      { t: `The lead steps closer to Mercer, away from the family, to the end of the hall where the folding chairs have been stacked.`, if: function (d) { return !d.flags.last_pressed && !d.flags.slip_done; } },
      { t: `Mercer has admitted what he did. His voice is level, and he looks at the lead the way a man looks at a ledger he has finally closed.`, if: { flags: ['mercer_confessed'] } }
    ],
    choices: [
      {
        label: `Point out the missing button on his peacoat.`,
        requires: function (d) { return has(d, 'C_BUTTON_LAB') && !d.flags.pressed_button; },
        effects: { set: { pressed_button: true, last_pressed: 'button' } },
        next: 'U_mercer_react'
      },
      {
        label: `Tell him Devon Brooks has already talked.`,
        requires: function (d) { return d.flags.devon_testimony && !d.flags.pressed_devon; },
        effects: { set: { pressed_devon: true, last_pressed: 'devon' } },
        next: 'U_mercer_react'
      },
      {
        label: `Tell him the burner phone's tower pings put him on Hawthorne Road.`,
        requires: function (d) { return has(d, 'C_PINGS') && !d.flags.pressed_pings; },
        effects: { set: { pressed_pings: true, last_pressed: 'pings' } },
        next: 'U_mercer_react'
      },
      {
        label: `Tell him about the folder Sam left behind.`,
        requires: function (d) { return has(d, 'C_SFOLDER') && !d.flags.pressed_sfolder; },
        effects: { set: { pressed_sfolder: true, last_pressed: 'sfolder' } },
        next: 'U_mercer_react'
      },
      {
        label: `Ask what he remembers of the desk in Sam's basement.`,
        requires: { notFlags: ['slip_done', 'trap_tried'] },
        next: 'U_mercer_trap_route'
      },
      {
        label: `Make the arrest.`,
        requires: function (d) { return pressed(d) >= 1 || d.flags.slip_done; },
        next: 'U_mercer_arrest'
      },
      {
        label: `Walk away from Mercer.`,
        next: 'U_end_closed'
      }
    ]
  };

  S.U_mercer_react = {
    place: `Sam's memorial service, Westchester`,
    text: [
      { t: `Mercer glances down at his own coat, and then back up.`, if: function (d) { return last(d, 'button'); } },
      { t: `"A button. I lose them in the field all the time. You will need more than a missing button, sir."`, who: 'mercer', if: function (d) { return last(d, 'button'); } },
      { t: `"Brooks. I'm sorry to hear that. He was not well when we rotated out. Anything he says should be read with that in mind."`, who: 'mercer', if: function (d) { return last(d, 'devon'); } },
      { t: `"A burner? Sir, I am a soldier. I do not own a burner. I own a phone with a Fort Drum number, and I have never turned it off."`, who: 'mercer', if: function (d) { return last(d, 'pings'); } },
      { t: `"Sam was always collecting things. Nobody ever read half of what he kept. I could not tell you what is in a folder."`, who: 'mercer', if: function (d) { return last(d, 'sfolder'); } },
      { t: `Something in the set of his jaw changes. For a second the polite sergeant is gone, and then he is back.`, if: function (d) { return pressed(d) >= 2; } }
    ],
    next: 'U_mercer_check'
  };

  S.U_mercer_check = {
    route: [
      { if: function (d) { return d.flags.mercer_fold && pressed(d) >= 2 && !d.flags.mercer_confessed; }, next: 'U_mercer_confess' },
      { next: 'U_mercer_pressure' }
    ]
  };

  S.U_mercer_trap_route = {
    route: [
      { if: { flags: ['mercer_bluff'] }, next: 'U_mercer_slip' },
      { next: 'U_mercer_nothing' }
    ]
  };

  S.U_mercer_slip = {
    place: `Sam's memorial service, Westchester`,
    onEnter: [
      { set: { slip_done: true, trap_tried: true }, journal: [`Mercer described the pen on the right side of Sam's desk, uncapped. That detail was never released, and nobody but the killer would know it.`] }
    ],
    text: [
      { t: `"The desk? I imagine it was a mess. A man like that, hunched over. The pen on the right side, still uncapped, like he put it down mid-thought."`, who: 'mercer' },
      `For a moment nobody breathes. Mercer has said it kindly and without effort, the way a man says a thing he has seen.`,
      { t: `He realizes it a half-second after the lead does. His face does not change, and that is how the lead knows.`, if: { flags: ['mercer_bluff'] } }
    ],
    next: 'U_mercer_pressure'
  };

  S.U_mercer_nothing = {
    place: `Sam's memorial service, Westchester`,
    onEnter: [
      { set: { trap_tried: true } }
    ],
    text: [
      { t: `"I never went into the house, sir. I wouldn't know. I am sorry, I wish I could help."`, who: 'mercer' },
      `He gives nothing away. If there was a slip to be had, he is not going to make it today.`
    ],
    next: 'U_mercer_pressure'
  };

  S.U_mercer_confess = {
    place: `Sam's memorial service, Westchester`,
    onEnter: [
      { set: { mercer_confessed: true }, journal: [`Mercer confessed in the memorial hall to the staging of Sam's death.`] }
    ],
    text: [
      `Mercer's shoulders settle, as if a weight he had been carrying all day has been put into someone else's hands.`,
      { t: `"He let me in the side door at ten fourteen. He thought we were going to talk about the soldiers. When he saw the gun he lunged. I was faster."`, who: 'mercer' },
      { t: `"I put the pen in his hand and made him write it. He got as far as the S. Then he dragged it off the page, and I knew it would not hold. I did not care."`, who: 'mercer' },
      `He is quiet. It is the quiet of a man who has finished a report.`
    ],
    next: 'U_mercer_pressure'
  };

  S.U_mercer_arrest = {
    route: [
      { if: function (d) { return evidence(d) >= 3 && (d.flags.mercer_confessed || d.flags.slip_done); }, next: 'U_end_airtight' },
      { next: 'U_end_slippery' }
    ]
  };

  /* ---------- Endings ---------- */

  S.U_end_airtight = {
    place: `Sam's memorial service, Westchester`,
    text: [
      `Mercer does not run. He puts his hands where he is told to, and the hall goes silent around him. In the doorway Rachel holds Marley against her coat and does not look away.`,
      { t: `John stands by the photographs with the one of Sam holding a bat in the wrong hand. He says nothing. For the first time in a week, nobody is asking him to.`, if: johnLeads },
      { t: `Reyes walks Mercer out through the front doors. The case he was told to close on Monday is the strongest of his career, and he does not once pretend it is his alone.`, if: reyesLeads },
      `The files go to the Army's Criminal Investigation Command by courier that afternoon. The letter Sam never finished is finished by other hands.`
    ],
    ending: 'Airtight conviction',
    end: true,
    recap: true
  };

  S.U_end_slippery = {
    place: `Sam's memorial service, Westchester`,
    text: [
      `The arrest is made in front of the family and a hall full of people in black. It is the right man, and everyone in the room knows it, and it will not hold.`,
      `A decorated staff sergeant, a defense lawyer, and a case that rests on what Mercer never admitted to and on evidence a good attorney can take apart one piece at a time. By Friday he is back at Fort Drum on administrative leave.`,
      { t: `John is told in a hallway that the evidence is not strong enough. He is told it kindly.`, if: johnLeads },
      { t: `Reyes writes the report for the file. He writes it well. It is a very good report about a man who walked.`, if: reyesLeads }
    ],
    ending: 'The hero slips away',
    end: true,
    recap: true,
    retry: ['U_memorial']
  };
})();
