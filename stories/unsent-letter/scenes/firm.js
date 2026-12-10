(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Until a scene switches it, John leads.
  function leadOf(d) { return d.lead || G.meta.protagonist; }

  function has(d, id) { return d.clues.indexOf(id) !== -1; }

  // Reyes needs physical evidence of a struggle plus the login log before Elena will weigh handing over logs.
  function reyesCase(d) {
    return (has(d, 'C_HAND') || has(d, 'C_STRUGGLE')) && has(d, 'C_VPN') && Conditions.countingClues(d) >= 3;
  }

  /* ---------- Arrival ---------- */

  S.U_firm_gate = {
    place: `Sam's firm, White Plains`,
    onEnter: [
      { advance: 30, meet: ['elena'], set: { firm_visited: true, marcus_reachable: true } }
    ],
    text: [
      `The firm is a glass box on a corporate park lot, empty on a Saturday except for one car near the door. A woman in a gray cardigan is waiting at the front desk with a visitor badge already printed.`,
      { t: `"I'm Elena Rostova. I ran Sam's team. I am so sorry. Come up, please. I would rather not do this in the lobby."`, who: 'elena' },
      `Her office is on the third floor, with a long window over the parking lot and a desk with nothing on it but a laptop and a framed photograph of a team at a barbecue. Sam is in the back row, laughing at something out of frame.`
    ],
    next: 'U_elena_route'
  };

  S.U_elena_route = {
    route: [
      { if: function (d) { return leadOf(d) === 'john'; }, next: 'U_elena_john' },
      { if: reyesCase, next: 'U_elena_case' },
      { next: 'U_elena_weak' }
    ]
  };

  /* ---------- John: a father with no authority ---------- */

  S.U_elena_john = {
    place: `Sam's firm, White Plains`,
    owner: 'john',
    ownerVisible: true,
    text: [
      { t: `"Mr. Miller, I will tell you what I can. Everything on our servers belongs to the firm and to clients who pay us not to talk about them. If I hand it to a private citizen I lose my job, and anything in it is worthless to a court."`, who: 'elena' },
      `John has nothing to show her but himself. He is a night-shift warehouse supervisor in a borrowed jacket, and she is watching him decide what to say.`
    ],
    choices: [
      { label: `Tell her about the pistol in his right hand and the dragged S.`, effects: { set: { told_elena_hand: true } }, next: 'U_elena_john_end' },
      { label: `Tell her you are his father and you will not leave without an answer.`, next: 'U_elena_john_end' }
    ]
  };

  S.U_elena_john_end = {
    place: `Sam's firm, White Plains`,
    onEnter: [
      { advance: 20, set: { elena_partial: true }, clue: ['C_ELENA_WORD'], journal: [`Elena says Sam asked for decryption tools on Friday afternoon. Nothing the firm does needs them. She will not give John the logs. She will give them to a detective with a subpoena, or to anyone who brings her enough to defend to the firm's lawyers.`] }
    ],
    text: [
      { t: `"On Friday at four, Sam asked me for a decryption toolkit. We do not decrypt things here. We guard them. I asked what it was for and he said it was personal, and that he would explain on Monday."`, who: 'elena' },
      { t: `"He was opening something that was not ours, Mr. Miller. That is all I can say. I will not hand you the logs. A detective with a subpoena can have every line."`, who: 'elena' },
      { t: `"And if you find more than you have today, I will call our counsel myself. I mean that."`, who: 'elena' }
    ],
    next: 'U_firm_end'
  };

  /* ---------- Reyes without enough ---------- */

  S.U_elena_weak = {
    place: `Sam's firm, White Plains`,
    onEnter: [
      { advance: 20, set: { elena_subpoena: true }, journal: [`Elena Rostova would not release the server logs without a subpoena. Reyes does not yet have enough to make her believe it was murder, and no judge will sign anything before Monday.`] }
    ],
    text: [
      `Reyes puts what he has on her desk. It is a good deal for a suicide and not nearly enough for a homicide.`,
      { t: `"Detective, I liked Sam and I want to help. But you are asking me to open client systems on a feeling. Bring me a subpoena, or bring me something that says this was not his own hand."`, who: 'elena' },
      { t: `"A subpoena needs a judge, and the nearest one will not look at it before Monday morning."`, who: 'reyes' },
      `Elena folds her hands. She does not say it is the same hour the case closes.`
    ],
    next: 'U_firm_end'
  };

  /* ---------- Reyes with enough: Elena decides ---------- */

  S.U_elena_case = {
    place: `Sam's firm, White Plains`,
    owner: 'elena',
    text: [
      `Reyes lays it out the way he would for a lieutenant. The pistol in the wrong hand, the note that stops at a dragged line, the night after night of logins, the toolkit request on Friday afternoon.`,
      { t: `"Ms. Rostova, I will tell you plainly. Somebody wants this closed by Monday and I would like to know why."`, who: 'reyes' },
      { t: `She has already pulled the logs up on her laptop. The files Sam was opening came from a range she recognized on Friday, and has not stopped thinking about since. Naming it breaks the firm's contract, and it puts her in front of people who do not forgive.`, only: ['elena'] },
      `Elena looks at the photograph on her desk for a long moment.`
    ],
    choices: [
      { label: `Hand over the logs and tell him about the Army address.`, effects: { set: { elena_logs_done: true }, clue: ['C_LOGS', 'C_ARMY_IP'] }, next: 'U_elena_logs' },
      { label: `Hand over the logs and say nothing about where the files came from.`, effects: { set: { elena_logs_done: true, elena_hid_ip: true }, clue: ['C_LOGS'] }, next: 'U_elena_logs' },
      { label: `Tell him to come back with a subpoena.`, effects: { set: { elena_subpoena: true } }, next: 'U_elena_subpoena' }
    ]
  };

  S.U_elena_subpoena = {
    place: `Sam's firm, White Plains`,
    onEnter: [
      { advance: 15, journal: [`Elena Rostova told Reyes to come back with a subpoena. No judge will sign one before Monday. She may reconsider if the case grows.`] }
    ],
    text: [
      { t: `"I'm sorry. I believe you. I cannot be the person who opened those servers without paper."`, who: 'elena' },
      `Reyes thanks her in the flat voice he uses when he is angry and has nowhere to put it. She walks him to the elevator herself.`
    ],
    next: 'U_firm_end'
  };

  /* ---------- Second attempt ---------- */

  S.U_elena_retry = {
    place: `Sam's firm, White Plains`,
    onEnter: [
      { set: { elena_logs_done: true }, clue: ['C_LOGS', 'C_ARMY_IP'] }
    ],
    text: [
      `Elena is at the same desk. She has clearly not gone home, and the barbecue photograph has been turned face down.`,
      { t: `"I spoke to counsel at lunch. They said the file may be mine to share if a death is under review, and that I should write down who asked. So I am writing it down."`, who: 'elena' },
      { t: `"Everything I would not say earlier, I will say now."`, who: 'elena' }
    ],
    next: 'U_elena_logs'
  };

  /* ---------- What the logs show ---------- */

  S.U_elena_logs = {
    place: `Sam's firm, White Plains`,
    onEnter: [
      { advance: 30, journal: [`The server logs show Sam spent three weeks pulling encrypted files that have nothing to do with the firm's trading code. They are military documents.`] },
      { if: { clues: ['C_ARMY_IP'] }, journal: [`The files came from an address block that belongs to the Army Signal Command. Whoever sent them to Sam is, or was, inside the military.`] }
    ],
    text: [
      `Elena turns the screen toward them. Line after line, the same pattern: Sam's remote login at eleven, a file pulled over a secure channel, three hours of decryption attempts, a logout before dawn.`,
      { t: `"This is not trading code. The headers are military. Forms, rosters, what looks like incident reports. I did not know what I was looking at until I read one."`, who: 'elena' },
      { t: `"And the source address is an Army Signals range. Somebody on the inside sent him this."`, who: 'elena', if: { clues: ['C_ARMY_IP'] } },
      `She does not say anything more. When she closes the laptop it is with both hands.`
    ],
    next: 'U_elena_logs_route'
  };

  S.U_elena_logs_route = {
    route: [
      { if: function (d) { return d.flags.elena_hid_ip && !d.flags.elena_called_back && !has(d, 'C_ARMY_IP'); }, next: 'U_elena_callback' },
      { next: 'U_firm_end' }
    ]
  };

  S.U_elena_callback = {
    place: `Hawthorne Road, Westchester`,
    onEnter: [
      { advance: 90, set: { elena_called_back: true }, clue: ['C_ARMY_IP'], journal: [`Elena Rostova phoned back with what she held back. The files Sam decrypted came from an address block belonging to the Army Signal Command.`] }
    ],
    text: [
      `Ninety minutes later, back on Hawthorne Road, the phone rings. The caller is the firm's main number.`,
      { t: `"It's Elena. I left something out of my office. The source address on those files is an Army Signals range. I recognized it Friday and I should have said so while you were standing there."`, who: 'elena' },
      { t: `"I am not going to sleep tonight if I let that stay in a drawer. Please do not make me regret this."`, who: 'elena' }
    ],
    next: 'U_loop'
  };

  /* ---------- Leaving the firm ---------- */

  S.U_firm_end = {
    place: `Sam's firm, White Plains`,
    text: [
      `The parking lot is as empty as it was. The sky over White Plains has gone the color of a dirty nickel.`
    ],
    choices: [
      { label: `Drive back to Hawthorne Road.`, next: 'U_loop' }
    ]
  };
})();
