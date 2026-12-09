(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  function lead(flag) { return { spend: 1, advance: 60, set: (function () { var o = {}; o[flag] = true; return o; })() }; }

  S.H_hub = {
    place: 'Your apartment',
    text: [
      { t: 'The case is fresh. The trail is still warm, and every hour you spend here will cost you something later.', if: function (d) { return d.actions / G.config.startActions >= 0.8; } },
      { t: 'The days are slipping. People are already starting to forget what they saw.', if: function (d) { var f = d.actions / G.config.startActions; return f >= 0.4 && f < 0.8; } },
      { t: 'The funeral is close. Whatever you are going to find, you are running out of time to find it.', if: function (d) { return d.actions / G.config.startActions < 0.4; } },
      { t: 'It is the middle of the night. The people you need are mostly asleep, and the ones who are not may not want to see you.', if: { notFlags: ['daytime'] } },
      'Where do you look next?'
    ],
    choices: [
      { label: 'Pick up Rebecca\'s BlackBerry from the kitchen table.', next: 'H_blackberry' },
      { label: 'Sit down at the family computer.', next: 'H_computer' },
      { label: 'The black case in the bathroom cabinet.', next: 'H_syringe' },
      { label: 'Rebecca\'s work shoes by the door.', requires: { flags: ['read_josh_exposure'], notFlags: ['shoe_examined'] }, next: 'H_shoe' },

      { label: 'Visit Josh, Rebecca\'s manager.', requires: { flags: ['seen_blackberry'], notFlags: ['lead_josh'], actionsMin: 1 }, effects: lead('lead_josh'), next: 'L_josh' },
      {
        label: 'Visit Richard, the neighbor across the courtyard.',
        requires: function (d) { return (d.flags.seen_blackberry || d.flags.tip_richard_forum) && !d.flags.lead_richard && d.actions >= 1; },
        effects: lead('lead_richard'),
        next: 'L_richard'
      },
      { label: 'Visit Amir, Rebecca\'s brother.', requires: { flags: ['seen_blackberry'], notFlags: ['lead_amir'], actionsMin: 1 }, effects: lead('lead_amir'), next: 'A1_arrive' },
      {
        label: 'Visit Janice, Rebecca\'s mother.',
        requires: function (d) { return d.flags.seen_blackberry && !d.flags.lead_janice && d.actions >= 1 && (d.flags.daytime || !d.flags.tried_janice); },
        next: 'R_janice'
      },
      {
        label: 'Track down where Jimmy is staying.',
        requires: function (d) { return d.flags.knows_jimmy && !d.flags.knows_shelter && !d.flags.lead_find_shelter && d.actions >= 1 && (d.flags.daytime || !d.flags.tried_find); },
        next: 'R_find'
      },
      {
        label: 'Visit Jimmy at the shelter.',
        requires: function (d) { return d.flags.knows_shelter && !d.flags.lead_jimmy && d.actions >= 1 && (d.flags.daytime || !d.flags.tried_jimmy); },
        next: 'R_jimmy'
      },
      {
        label: 'Meet Marcus about the blood on the shoe.',
        requires: function (d) { return d.flags.has_friend && d.flags.shoe_examined && !d.flags.lead_marcus && d.actions >= 1 && (d.flags.daytime || !d.flags.tried_marcus); },
        next: 'R_marcus'
      },
      {
        label: 'Visit Plus 1, Amir\'s bar.',
        requires: function (d) { return (d.flags.amir_pub || d.clues.indexOf('C_SULLY_AMIR') !== -1) && !d.flags.lead_plus1 && d.actions >= 1; },
        effects: lead('lead_plus1'),
        next: 'L_plus1'
      },
      {
        label: 'Find Mari at the diner across from Plus 1.',
        requires: function (d) { return d.flags.knows_mari && !d.flags.lead_mari && d.actions >= 1 && (d.flags.daytime || !d.flags.tried_mari); },
        next: 'R_mari'
      },

      {
        label: 'Confront Amir with what you know.',
        requires: function (d) {
          var cold = d.flags.amir_cold && (d.flags.amir_cold_at - d.actions) < 2;
          return Conditions.countingClues(d) >= G.config.confrontClues && !d.flags.a2_done && !d.flags.amir_locked && !cold && d.actions >= 1;
        },
        effects: { spend: 1, set: { a2_done: true } },
        next: 'A2_start'
      },

      { label: 'Call Doyle and report Rebecca\'s death.', requires: { flags: ['investigating_alone'], notFlags: ['reported'] }, effects: { set: { reported: true, late_report: true } }, next: 'Q0_arrive' },
      { label: 'You know who did it. Make an accusation.', next: 'X_accuse' },
      { label: 'Stop investigating and plan the funeral.', next: 'F0_funeral' }
    ]
  };

  S.H_loop = {
    route: [
      { if: { actionsMax: 0 }, next: 'X_final' },
      { if: function (d) { return d.actions <= 8 && !d.flags.night1_end && !d.flags.daytime; }, next: 'N1_sleep' },
      { if: function (d) { return d.actions <= 4 && !d.flags.night2_end; }, next: 'N2_sleep' },
      { next: 'H_hub' }
    ]
  };

  S.H_blackberry = {
    place: 'The kitchen table',
    onEnter: [
      { meet: ['josh', 'richard', 'amir', 'janice'] },
      { if: { notFlags: ['seen_blackberry'] }, advance: 10 },
      { set: { seen_blackberry: true } }
    ],
    text: ['The BlackBerry is still warm from the charger. Her PIN is the date you met. You tell yourself she would not mind.'],
    prop: {
      type: 'blackberry',
      closeLabel: 'Put it down.',
      messages: [
        {
          id: 'to_richard', dir: 'OUT', who: 'To: Richard', subject: '', time: 'Sun 5:40 PM',
          body: ['Please leave Beth and me alone. If I catch you looking into our windows again, I will call the police.'],
          effects: { journal: ['Rebecca texted the neighbor, Richard, on Sunday evening: stop looking into our windows or she would call the police.'] }
        },
        {
          id: 'from_amir', dir: 'IN', who: 'Amir', subject: '', time: 'Sun 4:12 PM',
          body: ['Need to talk to you about something. Not over the phone. Call me when you\'re free.'],
          effects: { clue: ['C_TEXT_AMIR'], journal: ['Amir texted Rebecca on Sunday afternoon: he needed to talk about something, but not over the phone. There is no reply from her.'] }
        },
        {
          id: 'to_mom', dir: 'OUT', who: 'To: Mom', subject: '', time: 'Sun 2:05 PM',
          body: ['Hi Mom, how are you doing? Call me when you can. xx'],
          effects: { journal: ['Rebecca texted her mother, Janice, on Sunday afternoon. There is no reply.'] }
        },
        {
          id: 'josh_exposure', dir: 'IN', who: 'Josh', subject: 'Exposure report', time: 'Fri 4:51 PM',
          body: [
            'Rebecca,',
            'Facilities found blood on the counter in the ER supply closet this afternoon. That is an exposure. Whoever was in there needs to file the incident form, and any contaminated clothing and shoes go in the biohazard bag. They do not go home with you.',
            'I am assuming that was you. File it Monday or I am writing you up.',
            'Josh'
          ],
          effects: { set: { read_josh_exposure: true }, journal: ['Josh emailed Rebecca on Friday about blood found in the ER supply closet. Any contaminated clothes or shoes were supposed to go in the biohazard bag.'] }
        },
        {
          id: 'josh_boundaries', dir: 'IN', who: 'Josh', subject: 'Boundaries (again)', time: 'Fri 3:30 PM',
          body: [
            'Rebecca,',
            'I am putting this in writing so it is on record. Stop getting attached to patients, especially the ones who have been with us longest. It ends in bad behavior and bad paperwork.',
            'Do not make me bring this upstairs.',
            'Josh'
          ],
          effects: { journal: ['Josh warned Rebecca in writing on Friday not to get attached to patients.'] }
        }
      ]
    },
    next: 'H_hub'
  };

  S.H_computer = {
    place: 'The corner desk',
    onEnter: [
      { if: { notFlags: ['seen_computer'] }, advance: 10 },
      { set: { seen_computer: true } }
    ],
    text: ['The family computer is a beige tower you have been meaning to replace for two years. The monitor wakes with a hum.'],
    prop: {
      type: 'computer',
      closeLabel: 'Walk away from the desk.',
      messages: [
        {
          id: 'clinic', dir: 'IN', who: 'Lakeshore Family Cryobank', subject: 'Confirmation: Paternity Verification Request', time: 'Fri 2:48 PM',
          body: [
            'Dear Rebecca,',
            'This confirms we have received your request for paternity verification relating to your donor conception record. Results typically take about one week. We will contact you with an answer shortly.',
            'Lakeshore Family Cryobank'
          ],
          effects: { clue: ['C_EMAIL_CLINIC'], journal: ['Rebecca emailed Lakeshore Family Cryobank and asked for a paternity verification on Friday. Results take about a week.', 'She never told me about a test.'] }
        },
        {
          id: 'doctor', dir: 'IN', who: 'Dr. Patel\'s Office', subject: 'Appointment reminder', time: 'Thu 9:02 AM',
          body: ['This is a reminder of your 36-week check-up on Thursday, November 30 at 10:30 AM. Please bring your glucose log.'],
          effects: {}
        },
        {
          id: 'registry', dir: 'IN', who: 'BabyBasket Registry', subject: 'You have 3 unclaimed gifts', time: 'Tue 7:15 PM',
          body: ['Three gifts from your registry are waiting to be claimed. Do not forget to send your thank-you notes.'],
          effects: {}
        }
      ]
    },
    next: 'H_hub'
  };

  S.H_syringe = {
    place: 'The bathroom',
    onEnter: [{ if: { notFlags: ['syringe_done'] }, advance: 5 }, { set: { syringe_done: true } }],
    text: [
      'Rebecca\'s insulin lives in a black zip case on the second shelf, behind the cotton balls, where it has lived since she was fourteen. You have watched her click through it a thousand mornings without thinking about it.'
    ],
    prop: {
      type: 'case',
      closeLabel: 'Zip the case shut.',
      effects: { clue: ['C_SYRINGE'], journal: ['Opened Rebecca\'s insulin case: a boxed supply of syringes with a pharmacy label, and a note taped to the lid.'] }
    },
    next: 'H_hub'
  };

  S.H_shoe = {
    place: 'The front hall',
    onEnter: [{ if: { notFlags: ['shoe_examined'] }, advance: 5 }],
    text: [
      'Rebecca\'s work shoes sit by the door: white leather, scuffed at the toes, the laces tied in the double knot she insisted on. You crouch beside them, then carry one to the desk lamp.'
    ],
    prop: {
      type: 'shoe',
      closeLabel: 'Set the shoe down.',
      reveal: {
        effects: { set: { shoe_examined: true }, journal: ['Found a speck of dried blood on the toe of Rebecca\'s left work shoe. I do not know whose it is.'] },
        thought: [
          { t: 'Dried. Rust brown. That is blood.' },
          { t: 'It is not tonight\'s. It was on her shoe before she ever came home, so it was on her at work, or on the way.' },
          { t: 'Whose, you cannot tell. You would need a lab for that.' },
          { t: 'You know exactly who runs one.', if: { flags: ['has_friend'] } },
          { t: 'There is no one left in the department who would run it for you. That was a choice you made.', if: { notFlags: ['has_friend'] } }
        ]
      }
    },
    next: 'H_hub'
  };
})();
