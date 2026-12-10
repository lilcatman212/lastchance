(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  var SAT = 1440;
  var SUN = 2880;
  var MON = 4320;
  var TUE = 5760;

  // Until a scene switches it, John leads.
  function leadOf(d) { return d.lead || G.meta.protagonist; }

  // Opening the hub once is enough to hear the clock explained.
  var SEEN = { set: { hub_visited: true } };

  function act(n) { return { spend: 1, advance: n || 20, set: { hub_visited: true } }; }

  // Everything that costs time ends here so the clock can interrupt it.
  S.U_loop = {
    route: [
      { if: function (d) { return d.time >= SAT + G.config.rachelArrives && !d.flags.rachel_arrived; }, next: 'U_rachel_arrives' },
      { if: function (d) { return d.flags.suspects_john && !d.flags.second_guess && Conditions.countingClues(d) >= 2 && leadOf(d) === 'reyes'; }, next: 'U_second_guess' },
      { if: function (d) { return d.flags.case_held && d.time >= TUE + 660 && !d.flags.memorial_done; }, next: 'U_memorial' },
      { if: function (d) { return d.time >= MON + 540 && !d.ending && !d.flags.case_held; }, next: 'U_deadline' },
      { if: function (d) { return d.flags.sunday && d.time >= SUN + 900 && !d.flags.me_call_done; }, next: 'U_me_call' },
      { if: { flags: ['map_open'] }, next: 'U_map' },
      { next: 'U_hub' }
    ]
  };

  S.U_hub = {
    place: `Sam's basement office`,
    checkpoint: true,
    once: true,
    text: [
      { t: `The basement smells of coffee gone cold and gun oil. Sam's desk sits under a single window painted shut, shelves of family photographs on one wall, a desktop computer humming against another.`, if: { notFlags: ['scene_sealed'] } },
      { t: `Rachel's car is due back any minute. Whatever happens next happens with her on the way.`, if: { flags: ['scene_sealed'] } },
      { t: `A word from the narrator, for everyone at the table. The clock matters here. The county medical examiner performs the autopsy Sunday afternoon. At nine o'clock Monday morning the weekend's cases go in front of the review, and a death like this one, a veteran, a handwritten note and a gun in his hand, is routinely closed as a suicide. Once it is closed, the house, the phone and the computers go back to the family, the lab stops looking, and reopening it means going over a lot of heads. Somebody would also like it closed. Nobody has said who.`, if: function (d) { return !d.flags.hub_visited; } },
      { t: `Rachel is expected home at nine.`, if: function (d) { return d.time < SAT + G.config.rachelArrives; } }
    ],
    choices: [
      { label: `The desk: the note, the pen and the pistol.`, requires: { notFlags: ['desk_done', 'scene_sealed'] }, effects: act(), next: 'U_x_desk' },
      { label: `The floor around the desk and the chair.`, requires: { notFlags: ['floor_done', 'scene_sealed'] }, effects: act(), next: 'U_x_floor' },
      { label: `The doors and windows.`, requires: { notFlags: ['entry_done', 'scene_sealed'] }, effects: act(), next: 'U_x_entry' },
      {
        label: `The family photos on the shelf.`,
        requires: function (d) { return leadOf(d) === 'reyes' && d.clues.indexOf('C_HAND') === -1 && !d.flags.photos_done && !d.flags.scene_sealed; },
        effects: act(),
        next: 'U_x_photos'
      },
      { label: `Sam's BlackBerry on the desk.`, requires: { notFlags: ['phone_done', 'scene_sealed'] }, effects: act(), next: 'U_x_phone' },
      { label: `The desktop computer.`, requires: { notFlags: ['desktop_done', 'scene_sealed'] }, effects: act(), next: 'U_x_desktop' },
      {
        label: `Call Rachel.`,
        requires: function (d) { return leadOf(d) === 'john' && !d.flags.rachel_called && d.time < SAT + G.config.rachelArrives; },
        effects: SEEN,
        next: 'U_call_rachel'
      },
      {
        label: `Call it in. That is enough for now.`,
        requires: function (d) { return leadOf(d) === 'john' && d.flags.looked_first && !d.flags.scene_sealed && !d.flags.reyes_arrived; },
        effects: SEEN,
        next: 'U_callin'
      },
      {
        label: `Wait outside for Rachel's car.`,
        requires: function (d) { return !d.flags.rachel_arrived && (d.flags.scene_sealed || Conditions.countingClues(d) >= 4); },
        effects: SEEN,
        next: 'U_rachel_wait'
      }
    ]
  };

  S.U_rachel_wait = {
    place: `Sam's front yard`,
    onEnter: { atHour: 9 },
    text: [`The sun clears the maples. Nobody on Hawthorne Road is awake yet to see what is about to arrive on it. A pair of headlights turns in at the corner.`],
    next: 'U_loop'
  };

  /* ---------- The scene ---------- */

  S.U_x_desk = {
    place: `Sam's basement office`,
    onEnter: [
      { set: { desk_done: true }, clue: ['C_NOTE'], journal: [`Sam's note: "I'm sorry, I couldn't take it any longer. I had to do it. Love," and then a violent downward drag of the pen where the signature should be.`] },
      { if: { lead: 'john' }, clue: ['C_HAND'], set: { hand_known: true }, journal: [`The pistol was in Sam's right hand and the pen on the right of the desk. Sam is left-handed.`] }
    ],
    text: [
      `The note is short. I'm sorry, I couldn't take it any longer. I had to do it. Love, and then the beginning of an S that is not a letter at all but a hard dragging line down and off the edge of the paper, as if the pen had been torn away mid-stroke.`,
      `The pen sits uncapped on the right side of the desk. The pistol is in Sam's right hand.`,
      { t: `Sam is left-handed. He wrote left-handed, ate left-handed, swung a bat left-handed. His father knows it the way he knows his own name. A left-handed man did not put that pistol in his right hand, and he did not leave that pen where he could not reach it.`, if: { lead: 'john' } },
      { t: `Reyes has seen this picture a dozen times: a veteran, a note, a gun. But the dragged letter bothers him. People who write a note and mean it usually finish it.`, if: { lead: 'reyes' } }
    ],
    choices: [
      { label: `Lift the note to read it closer.`, requires: { lead: 'john' }, effects: { set: { touched_note: true } }, next: 'U_loop' },
      { label: `Read it where it lies.`, requires: { lead: 'john' }, next: 'U_loop' }
    ],
    next: 'U_loop'
  };

  S.U_x_floor = {
    place: `Sam's basement office`,
    onEnter: { set: { floor_done: true }, clue: ['C_STRUGGLE'], journal: [`The desk lamp was knocked over, there is a scuffed rubber heel mark on the floor, and Sam's left knuckles are bruised. His right hand is unmarked. Something happened in this room.`] },
    text: [
      `The lamp lies on its side, its cord pulled taut across the floorboards. Beside the chair is a long black scuff, the kind a rubber heel leaves when someone braces against a shove.`,
      `Sam's left hand rests on his thigh, the knuckles purple and split. The right hand, the one holding the pistol, is clean. No bruise, no scratch, not so much as a torn nail.`,
      `Under the wheel of the desk chair, bright against the dark wood, is a torn black wool button with a few threads still attached. It does not belong to anything in this house.`
    ],
    choices: [
      { label: `Pick up the torn button.`, requires: { lead: 'john' }, effects: { set: { touched_button: true }, clue: ['C_BUTTON'] }, next: 'U_loop' },
      { label: `Leave the button where it is.`, requires: { lead: 'john' }, effects: { clue: ['C_BUTTON'] }, next: 'U_loop' }
    ],
    next: 'U_loop'
  };

  S.U_x_entry = {
    place: `Sam's house`,
    onEnter: { set: { entry_done: true }, clue: ['C_ENTRY'], journal: [`Every window in the house is latched and there are no pry marks on any door. Whoever came in was let in.`] },
    text: [
      `Every window on the first floor is latched from the inside. The basement's one small window has been painted shut for years. There is no glass on any sill and no pry mark on any frame.`,
      `The side door is the interesting one. It has a spring latch that locks itself when it is pulled closed, so someone could walk out of it without a key. Nobody could walk in without being let in, and the porch light that stayed on all night would have lit them up like a stage.`,
      `Sam let his visitor in. Sam, who locked three bolts every night, opened the door himself.`
    ],
    next: 'U_loop'
  };

  S.U_x_photos = {
    place: `Sam's basement office`,
    onEnter: { set: { photos_done: true, hand_known: true }, clue: ['C_HAND'], journal: [`The family photos on Sam's shelf all show him doing things with his left hand: swinging a bat, grilling, signing a card. Sam was left-handed. The pistol was in his right.`] },
    text: [
      `Reyes works his way along the shelf. Sam at a barbecue, a fork in his left hand. Sam at a ballgame, a bat on his left shoulder. A birthday card on the desk signed in a hard left-leaning scrawl, and a child's crayon drawing taped beside it, every letter pointing the wrong way.`,
      `He looks back at the chair, at the pistol in the dead man's right hand, and at a pen laid down on the wrong side of the desk. Nobody makes a mistake that perfect on their own.`
    ],
    next: 'U_loop'
  };

  S.U_x_phone = {
    place: `Sam's basement office`,
    onEnter: { set: { phone_done: true } },
    text: [`Sam's BlackBerry lies face up beside the keyboard. Its screen is dark. The call log has been wiped clean, every entry deleted. The messages are still there.`],
    prop: {
      type: 'blackberry',
      closeLabel: `Put the phone down.`,
      messages: [
        {
          id: 'unknown', dir: 'IN', who: 'Unknown', subject: '', time: 'Fri 10:14 PM',
          body: [`Outside. Let me in the side door.`],
          effects: { clue: ['C_TEXT'], journal: [`A text arrived on Sam's phone at 10:14 PM Friday from a number with no name: "Outside. Let me in the side door." There is no reply.`] }
        },
        {
          id: 'to_rachel', dir: 'OUT', who: 'To: Rachel', subject: '', time: 'Fri 9:30 PM',
          body: [`Tell her yes, pancakes tomorrow. Finishing a file. Love you both.`],
          effects: {}
        },
        {
          id: 'from_rachel', dir: 'IN', who: 'Rachel', subject: '', time: 'Fri 8:40 PM',
          body: [`Marley won't sleep. She wants to know if you'll still make the birthday pancakes. xo`],
          effects: {}
        }
      ]
    },
    next: 'U_loop'
  };

  S.U_x_desktop = {
    place: `Sam's basement office`,
    onEnter: { set: { desktop_done: true } },
    text: [`Sam's desktop is still awake behind a screensaver of Marley's face. A dust outline on the desk beside it shows where something square sat for a long time. A USB cable runs from the back of the machine to nowhere.`],
    prop: {
      type: 'computer',
      closeLabel: `Step away from the desk.`,
      messages: [
        {
          id: 'draft', dir: 'OUT', who: 'Draft (never sent)', subject: '(no subject)', time: 'Fri 9:51 PM',
          body: [
            `To the Criminal Investigation Division,`,
            `I am writing about something I should have reported years ago. Between 2006 and 2008, while serving in Iraq, I came to know of`
          ],
          effects: { clue: ['C_DRAFT'], journal: [`On Sam's computer is an email addressed to the Army's Criminal Investigation Division, saved but never sent. It stops in the middle of a sentence.`] }
        },
        {
          id: 'drive', dir: 'IN', who: 'Windows', subject: 'Hardware removed', time: 'Fri 10:41 PM',
          body: [`The device USB Mass Storage (1 TB) was removed unsafely.`],
          effects: { clue: ['C_DRIVE'], journal: [`Sam's computer logged a one-terabyte external drive being yanked out at 10:41 PM Friday. There is no drive anywhere in this room.`] }
        }
      ]
    },
    next: 'U_loop'
  };

  /* ---------- Calling Rachel ---------- */

  S.U_call_rachel = {
    place: `Sam's front steps`,
    owner: 'john',
    ownerVisible: true,
    onEnter: { advance: 10, set: { rachel_called: true } },
    text: [
      `John steps out of the basement and onto the porch where he can breathe. Rachel will be at her parents' house in Rye. She was never supposed to hear this on a phone.`,
      `The call rings four times. He can hear a child's cartoon in the background before she picks up.`,
      { t: `"John? Is everything okay? Sam isn't picking up and I've called him twice."`, who: 'rachel' }
    ],
    choices: [
      { label: `Tell her the truth.`, effects: [{ set: { rachel_told: true } }, { if: function (d) { return d.time < SAT + 510; }, set: { rachel_calm: true } }], next: 'U_call_rachel_end' },
      { label: `Ask her to come home and say nothing else.`, next: 'U_call_rachel_end' }
    ]
  };

  S.U_call_rachel_end = {
    place: `Sam's front steps`,
    onEnter: { journal: [`I called Rachel from the porch.`] },
    text: [
      { t: `She does not scream. There is a long, awful silence and then a sound like someone setting something heavy down very carefully. Then the line fills with her breathing and a child's cartoon in the background that nobody has thought to turn off.`, if: { flags: ['rachel_told'] } },
      { t: `Rachel hangs up the phone so quietly he almost doesn't hear it. She will drive over the way she is, with the thing she most fears sitting in the passenger seat.`, if: { notFlags: ['rachel_told'] } },
      { t: `The call ends with her saying she is on her way. She will have an hour with her thoughts before she gets here.`, if: { flags: ['rachel_calm'] } }
    ],
    next: 'U_loop'
  };
})();
