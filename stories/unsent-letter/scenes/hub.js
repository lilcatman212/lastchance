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
        requires: { notFlags: ['photos_done', 'scene_sealed'] },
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
    onEnter: { set: { desk_done: true } },
    text: [
      `Sam's desk is the neatest thing in the room. A sheet of lined paper lies squared in the middle of the blotter. A birthday card in a pink envelope leans against the lamp base. The pen is uncapped on the right side of the blotter, and the pistol is in Sam's right hand, where it fell.`
    ],
    choices: [
      { label: `Read the note where it lies.`, next: 'U_x_note' },
      { label: `Pick up the note and read it closer.`, requires: { lead: 'john' }, effects: { set: { touched_note: true } }, next: 'U_x_note' },
      { label: `Open the birthday card.`, next: 'U_x_card' },
      { label: `Step back from the desk.`, next: 'U_loop' }
    ]
  };

  S.U_x_note = {
    place: `Sam's basement office`,
    text: [`The sheet is a page from a legal pad. The ink is blue.`],
    prop: { type: 'evidence', ref: 'E_note', closeLabel: `Put the note down.` },
    next: 'U_x_desk'
  };

  S.U_x_card = {
    place: `Sam's basement office`,
    text: [`The envelope is not sealed. The card inside has a hot air balloon on the front.`],
    prop: { type: 'evidence', ref: 'E_card', closeLabel: `Put the card back.` },
    next: 'U_x_desk'
  };

  S.U_x_floor = {
    place: `Sam's basement office`,
    onEnter: { set: { floor_done: true }, clue: ['C_STRUGGLE'], journal: [`The desk lamp was knocked over, there is a scuffed rubber heel mark on the floor, and Sam's left knuckles are bruised. His right hand is unmarked.`] },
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
    onEnter: { set: { photos_done: true } },
    text: [`One whole wall of the basement is shelves, and half of the shelves are photographs in cheap frames, taken down one at a time and set in a row.`],
    prop: { type: 'evidence', ref: 'E_photos', closeLabel: `Put them back.` },
    next: 'U_loop'
  };

  S.U_x_phone = {
    place: `Sam's basement office`,
    onEnter: { set: { phone_done: true } },
    text: [`Sam's BlackBerry lies face up beside the keyboard. The screen is dark until it is touched.`],
    prop: { type: 'evidence', ref: 'E_phone', closeLabel: `Put the phone down.` },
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
