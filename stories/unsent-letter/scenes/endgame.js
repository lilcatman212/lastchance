(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Until a scene switches it, John leads.
  function leadOf(d) { return d.lead || G.meta.protagonist; }

  function has(d, id) { return d.clues.indexOf(id) !== -1; }

  function johnLeads(d) { return leadOf(d) === 'john'; }
  function reyesLeads(d) { return leadOf(d) === 'reyes'; }

  /* ---------- Sunday afternoon: the medical examiner ---------- */

  S.U_me_call = {
    place: `By phone, county medical examiner`,
    checkpoint: true,
    owner: 'lead',
    ownerVisible: true,
    text: [
      `Sunday, three in the afternoon. The medical examiner finished her examination an hour ago, and whatever she says on this call will be written into the file the review reads at nine tomorrow.`,
      { t: `While the phone rings, a second message arrives from the same unlisted number as yesterday. It says only that Monday is not a good morning for surprises. Reyes reads it and puts the phone face down.`, only: ['reyes'] },
      { t: `"This is Dr. Nair. I finished a little while ago. A single gunshot wound to the left temple, close contact, with the weapon found in the right hand. It is not the usual arrangement, but I have seen it before."`, who: 'examiner' },
      { t: `"Unless there is something I should know, I will sign it as self-inflicted tonight. I would rather hear it from you than guess."`, who: 'examiner' }
    ],
    choices: [
      {
        label: `Tell the examiner Sam was left-handed.`,
        requires: function (d) { return has(d, 'C_HAND'); },
        effects: { set: { me_call_done: true, shared_hand_me: true }, clue: ['C_ME_ANGLE'] },
        next: 'U_me_after'
      },
      {
        label: `Say nothing about the hand.`,
        requires: function (d) { return has(d, 'C_HAND'); },
        effects: { set: { me_call_done: true } },
        next: 'U_me_after'
      },
      {
        label: `Listen to the preliminary findings.`,
        requires: function (d) { return !has(d, 'C_HAND'); },
        effects: { set: { me_call_done: true } },
        next: 'U_me_after'
      }
    ]
  };

  S.U_me_after = {
    place: `By phone, county medical examiner`,
    onEnter: [
      { advance: 30 },
      { if: { flags: ['shared_hand_me'] }, journal: [`Dr. Nair now knows Sam was left-handed. She will hold the manner of death open pending review. A left-handed man shot on the left side with the pistol in his right hand does not add up.`] },
      { if: function (d) { return !d.flags.shared_hand_me; }, journal: [`Dr. Nair will sign Sam's death as self-inflicted tonight, unless someone gives her a reason to hold it.`] }
    ],
    text: [
      { t: `"Left-handed. Then the pistol in the right hand across the body is wrong, and the angle I thought was awkward is the angle of someone standing close and to the side. I will hold the manner of death open and write down who told me."`, who: 'examiner', if: { flags: ['shared_hand_me'] } },
      { t: `"Then I will sign it as it stands. Please understand I can only rule on what is in front of me."`, who: 'examiner', if: function (d) { return !d.flags.shared_hand_me; } },
      { t: `The call ends. A held ruling will not stop Monday on its own, but it is a loose thread the review cannot easily tuck away.`, if: { flags: ['shared_hand_me'] } },
      { t: `The call ends. By tonight the file will say what the file was always going to say.`, if: function (d) { return !d.flags.shared_hand_me; } }
    ],
    next: 'U_loop'
  };

  /* ---------- Accusing Marcus ---------- */

  S.U_accuse_marcus = {
    place: `Hawthorne Road, Westchester`,
    owner: 'lead',
    ownerVisible: true,
    text: [
      { t: `John could take Marcus Vance's name to the review as the man who stood near Sam's street. He has no way to prove that anything more than a lie happened there.`, if: johnLeads },
      { t: `Reyes could put Marcus Vance's name in front of the captain tonight. A man who lied about Friday night and then asked for a lawyer looks, on paper, like a man with something to hide.`, if: reyesLeads },
      `Once a name is in the file, it is hard to take out.`
    ],
    choices: [
      { label: `Put Marcus Vance's name in front of the review.`, next: 'U_end_wrongful' },
      { label: `Hold off for now.`, next: 'U_loop' }
    ]
  };

  S.U_end_wrongful = {
    place: `County courthouse, White Plains`,
    text: [
      `On Monday morning the review hears a tidy story. A resentful colleague, a lie about Friday night, a lawyer arriving too fast. By ten Marcus Vance is being walked through the lobby with a coat over his hands.`,
      { t: `John watches it on the courthouse steps and cannot feel anything. He got a man arrested, and it was not the man who wrote Sam's last words.`, if: johnLeads },
      { t: `Reyes signs the paperwork with a steady hand. It is the best-looking case he has ever built, and he suspects it is wrong.`, if: reyesLeads },
      `The man who came to the side door on Friday night is, somewhere, reading about it.`
    ],
    ending: 'The wrong man is named',
    end: true,
    recap: true,
    retry: ['U_map', 'U_me_call']
  };

  /* ---------- The case closes ---------- */

  S.U_end_closed = {
    place: `Westchester County Police headquarters`,
    text: [
      `At nine on Monday the weekend's cases come before the review. Sam Miller's is the fourth of nine. It takes less than two minutes.`,
      { t: `John is told in a hallway. The house will go back to Rachel. The phone and the computers will go back too. Nobody will ask who was at the side door.`, if: johnLeads },
      { t: `Reyes stands at the back of the room with his arms folded. A captain says suicide, a clerk stamps a form, and the room moves on to the fifth case.`, if: reyesLeads },
      `The pen that dragged an S off the page stays in a plastic bag in a box that nobody will open again.`
    ],
    ending: 'The case is closed as a suicide',
    end: true,
    recap: true,
    retry: ['U_map', 'U_me_call']
  };

  S.U_deadline = {
    place: `Westchester County Police headquarters`,
    text: [
      `Nine o'clock Monday morning arrives while there is still a thing left to try. Nobody is ever ready for a deadline, and this one does not wait.`
    ],
    next: 'U_deadline_route'
  };

  // A hold needs Devon's trail plus enough evidence to ask a captain for time.
  S.U_deadline_route = {
    route: [
      {
        if: function (d) { return d.flags.gate2_open && (has(d, 'C_ME_ANGLE') || Conditions.countingClues(d) >= 6); },
        next: 'U_hold'
      },
      { next: 'U_end_closed' }
    ]
  };

  S.U_hold = {
    place: `Westchester County Police headquarters`,
    onEnter: [
      { set: { case_held: true }, journal: [`The captain agreed to hold the ruling until Tuesday. The house, the phone and the computers stay where they are, and the lab will take a warrant. Sam's memorial is Tuesday at eleven.`] }
    ],
    text: [
      `At nine the weekend's cases come before the review, and Sam Miller's is fourth of nine. It takes much longer than two minutes this time.`,
      { t: `Reyes puts the open question from the medical examiner, the logs, and a soldier in New Jersey in front of a captain who would rather not look at any of it. The captain looks at it anyway and says he will give them until Tuesday.`, if: reyesLeads },
      { t: `John is not in the room. He waits in the hallway until Reyes comes out and says the word hold, and then he sits down on a bench because his legs stop working.`, if: johnLeads },
      `Sam's memorial is Tuesday at eleven. After that nobody will care to reopen it.`
    ],
    next: 'U_loop'
  };

  /* ---------- Gate 2: toward Devon ---------- */

  S.U_gate2 = {
    place: `Route 9 toward New Jersey`,
    onEnter: [
      { advance: 60, set: { gate2_open: true } }
    ],
    text: [
      `It is nearly dark when the road to New Jersey opens in front of them. Sam's logs, the address range that belongs to the Army Signal Command, the night logins and the toolkit request all point the same way. Someone inside the military sent Sam something he could not carry alone.`,
      { t: `The medical examiner's open question is the only paper in the building that says what Sam's family already knows.`, if: { flags: ['shared_hand_me'] } },
      `The man who had the file before Sam is called Devon Brooks. He served under Sam, he bought a phone he does not want traced, and he is not expecting company.`
    ],
    next: 'U_devon_gate'
  };
})();
