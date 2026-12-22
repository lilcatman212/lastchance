(function () {
  'use strict';
  var S = window.GAME.scenes;

  function has(d, id) { return d.clues.indexOf(id) !== -1; }
  function anyOf(d, ids) { return ids.some(function (id) { return has(d, id); }); }

  // The case is strong when something ties Paiva to the passage and something ties Simon to the gun, the phone or the fuse.
  function strong(d) {
    return anyOf(d, ['C_PAIVA_OUT', 'C_VOICES', 'C_SAILING']) && anyOf(d, ['C_PHONE', 'C_FUSE', 'C_GUN', 'C_GUN2', 'C_ROBBERY', 'C_FRAME']) && window.Conditions.countingClues(d) >= 5;
  }

  function stress(d) {
    var f = d.flags || {};
    return ['kevin_warned_paiva', 'cameron_told', 'nicole_detailed', 'liam_gave_notice', 'dan_pressed_gun', 'kevin_gave_letter', 'weston_truth', 'weston_revenge', 'paiva_passage', 'x_paiva', 'henue_reward', 'liam_said_planted', 'liam_turned_out']
      .filter(function (k) { return !!f[k]; }).length;
  }

  /* ---------- Dawn ---------- */

  S.K_finale = {
    place: `The King's Head`,
    text: [
      `The storm begins breaking up over the hills. Grey light is creeping in at the windows, and the room looks smaller than it did last night.`,
      `{cop} gathers everyone in front of the bar, and lays out what the night has turned up.`,
      { t: `The telephone line was dead from a quarter to eight, whatever Simon claimed about being on hold doesn't seem to line up.`, if: { clues: ['C_PHONE'] } },
      { t: `The main fuse was reseated by a hand. No storm did that.`, if: { clues: ['C_FUSE'] } },
      { t: `The revolver under the bar has been fired, and Simon's story about it does not match the old robbery report.`, if: function (d) { return anyOf(d, ['C_GUN', 'C_GUN2', 'C_ROBBERY']); } },
      { t: `Somebody saw Paiva go through to the back passage before the lights failed, but Paiva claims to have been fetching a new keg.`, if: { clues: ['C_PAIVA_OUT'] } },
      { t: `Two men were heard at the office door, one gruff, one young and quiet, asking if the old man was still in his corner.`, if: { clues: ['C_VOICES'] } },
      { t: `A newspaper notice for a noon sailing to New York was circled in pencil, and it was meant for somebody in this house.`, if: { clues: ['C_SAILING'] } },
      { t: `A bar rag, stiff with powder, was found in Liam's coat. Was it truly from behind the bar or is he hiding something?`, if: { clues: ['C_FRAME'] } },
      { t: `Henue's coat holds pawn tickets and a tailor's final demand. The playboy is penniless, and owes half the room. Was he trying to erase his debts and start over?`, if: { clues: ['C_BROKE'] } },
      { t: `Jimbo carried an old clipping about Arthur Whitmore, and a warning that he knew who was there.`, if: function (d) { return anyOf(d, ['C_PAPER', 'C_ENVELOPE']); } },
      { t: `Simon was seen quarrelling with Arthur Whitmore, and a letter in Arthur's hand says he meant to leave.`, if: function (d) { return anyOf(d, ['C_ARGUMENT', 'C_LETTER']); } },
      `It is not a great deal, or it is exactly enough. Before the road opens and the world comes in, someone has to say a name.`
    ],
    next: 'K_run'
  };

  /* ---------- Paiva's last chance ---------- */

  S.K_run = {
    place: `The King's Head`,
    owner: 'paiva',
    text: [
      { t: `The ledger is sewn into your coat beside the ticket. The ship sails at noon, the sky is clearing, and for the first time all night the door is twenty paces away and nobody is watching it. Go now, or stay and bluff it out.`, who: 'paiva', only: ['paiva'] }
    ],
    choices: [
      { label: `Bolt for the door with the ledger.`, effects: { set: { paiva_run: true } }, next: 'K_run_route' },
      { label: `Stay where you are and bluff it out.`, effects: { set: { paiva_stays: true } }, next: 'K_case' }
    ],
    // He runs when the night has worn him down, and stays when it has not.
    autoPick: function (d) { return stress(d) >= 3 ? 0 : 1; }
  };

  S.K_run_route = {
    route: [
      { if: function (d) { return has(d, 'C_SAILING') || (has(d, 'C_PAIVA_OUT') && has(d, 'C_FUSE')) || !!d.flags.drumm_firm; }, next: 'K_run_caught' },
      { next: 'K_run_escape' }
    ]
  };

  S.K_run_caught = {
    place: `The King's Head`,
    onEnter: { set: { ledger_found: true, paiva_caught: true } },
    text: [
      `Paiva is on his feet and through the room before anyone can speak. But {cop} has been watching the door since the sailing notice turned up, and a hand closes on his collar before he reaches the street.`,
      { t: `"Not so fast, lad. Where is it you are in such a hurry to go?"`, who: 'dan' },
      `The coat tears. A flat book, black and heavy, wrapped in oilcloth, falls to the floor, and a ticket for the noon sailing from Danbury flutters after it.`,
      { t: `"Arthur's ledger!"`, who: 'weston' }
    ],
    next: 'K_case'
  };

  S.K_run_escape = {
    place: `The King's Head`,
    onEnter: { set: { paiva_escaped: true } },
    text: [
      `Paiva is on his feet and through the room before anyone can speak. The door bangs, and by the time {cop} reaches the street there is nothing but rain and the sound of a man running.`,
      { t: `"That crook! He had the ledger all along."`, who: 'simon' },
      `Simon is left looking at the empty doorway as if it has taken the floor from under him.`
    ],
    next: 'K_case'
  };

  /* ---------- The accusation ---------- */

  // What the table can lay out before the vote: shared clues only, never anyone's private notes.
  var CASE_ITEMS = [
    { ids: ['C_GUN', 'C_GUN2'], title: 'The revolver', text: 'It was kept under the bar, and one chamber had been fired.' },
    { ids: ['C_ROBBERY'], title: 'The old robbery report', text: 'It says plainly that Simon never fired a shot.' },
    { ids: ['C_FUSE'], title: 'The fuse', text: 'It was reseated by a hand. No storm did that.' },
    { ids: ['C_PHONE'], title: 'The telephone', text: 'The line was dead from a quarter to eight.' },
    { ids: ['C_PAIVA_OUT'], title: 'The back passage', text: 'Paiva was seen going through before the lights failed.' },
    { ids: ['C_VOICES'], title: 'Voices at the office door', text: 'One gruff, one young and quiet, asking if the old man was still in his corner.' },
    { ids: ['C_SAILING'], title: 'The sailing notice', text: 'A noon sailing to New York, circled in pencil.' },
    { ids: ['C_FRAME'], title: 'The bar rag', text: 'Stiff with powder, and found in Liam\'s coat.' },
    { ids: ['C_BROKE'], title: 'Henue\'s coat', text: 'Pawn tickets and a tailor\'s final demand.' },
    { ids: ['C_PAPER', 'C_ENVELOPE'], title: 'Jimbo\'s warning', text: 'A 1914 clipping about Arthur Whitmore, and a letter saying he knew who was there.' },
    { ids: ['C_ARGUMENT', 'C_LETTER'], title: 'Arthur Whitmore', text: 'Seen quarrelling with Simon, and a letter in his hand saying he meant to leave.' }
  ];

  window.GAME.caseItems = CASE_ITEMS;

  S.K_case = {
    place: `The King's Head`,
    text: [
      `Everything the night has given you is on the table. Before anyone names a name, say out loud what you believe and why.`
    ],
    caseView: function (d) {
      var items = CASE_ITEMS.filter(function (it) { return anyOf(d, it.ids); }).map(function (it) { return { title: it.title, text: it.text }; });
      return {
        title: 'Make your case',
        intro: 'Review the evidence, then discuss your theory aloud.',
        items: items,
        empty: 'You found very little tonight. Talk through what you do know before you vote.',
        note: 'The vote is private. The table must agree unanimously.'
      };
    },
    continueLabel: 'Open ballot',
    next: 'K_final_accuse'
  };

  S.K_final_accuse = {
    place: `The King's Head`,
    checkpoint: true,
    // The ending is the whole room's call, whoever normally picks the options.
    forceVote: true,
    // Nobody sees how anyone else voted, only whether the table agrees.
    privateVote: true,
    text: [
      `Everything the night has given you is on the table. Whoever you name will be taken away, and whoever you do not name will walk out of that door when it opens.`
    ],
    choices: [
      { label: `Name Simon and Paiva as partners in the murder.`, effects: { set: { acc_both: true } }, next: 'K_final_route' },
      { label: `Name Simon alone.`, effects: { set: { acc_simon: true } }, next: 'K_final_route' },
      { label: `Name Paiva alone.`, effects: { set: { acc_paiva: true } }, next: 'K_final_route' },
      { label: `Name Weston, the stranger with a grudge.`, effects: { set: { acc_weston: true } }, next: 'K_final_route' },
      { label: `Name Abaigh and Henue, who had money to protect.`, effects: { set: { acc_money: true } }, next: 'K_final_route' },
      { label: `Name Liam, who had the rag and the torn notice.`, effects: { set: { acc_liam: true } }, next: 'K_final_route' }
    ]
  };

  S.K_final_route = {
    route: [
      { if: { flags: ['acc_weston'] }, next: 'END_wrong' },
      { if: { flags: ['acc_money'] }, next: 'END_wrong' },
      { if: { flags: ['acc_liam'] }, next: 'END_wrong' },
      { if: { flags: ['acc_simon'] }, next: 'END_paiva_free' },
      { if: { flags: ['acc_paiva'] }, next: 'END_simon_free' },
      { if: function (d) { return !!(d.flags.acc_both && d.flags.paiva_escaped); }, next: 'K_weston_last' },
      { if: function (d) { return !!(d.flags.acc_both && (d.flags.ledger_found || strong(d))); }, next: 'K_weston_last' },
      { if: { flags: ['acc_both'] }, next: 'END_unproven' },
      { next: 'END_wrong' }
    ]
  };

  /* ---------- Weston's last chance with Simon ---------- */

  // Only reached when Simon is taken. How Weston asks decides what he hears, and so what became of Arthur.
  S.K_weston_last = {
    place: `The King's Head`,
    owner: 'weston',
    text: [
      `Simon is led towards the door. Weston steps into his path, and the room goes silent.`,
      { t: `This is the only chance you will ever get. The man who was in this room the night your father vanished is an arm's length away, and in a minute he will be gone. If you came for justice you cannot ask quietly. If you came for the truth, you can.`, who: 'weston', only: ['weston'] }
    ],
    choices: [
      { label: `Ask Simon quietly the one question you came to ask.`, requires: { notFlags: ['weston_revenge'] }, effects: { set: { weston_asked_quiet: true } }, next: 'K_weston_last_end' },
      { label: `Take Simon by the collar and demand the truth in front of everyone.`, effects: { set: { weston_demanded: true } }, next: 'K_weston_last_end' },
      { label: `Step aside and say nothing. Some answers weigh more than the question.`, effects: { set: { weston_walked: true } }, next: 'K_weston_last_end' }
    ],
    // A man who came for justice shouts; anyone else asks.
    autoPick: function () { return 0; }
  };

  S.K_weston_last_end = {
    place: `The King's Head`,
    text: [
      { t: `"Simon. One question. What happened to my father?"`, who: 'weston', if: { flags: ['weston_asked_quiet'] } },
      { t: `"After finding out my wife and your father were having an affair I couldn't take it. I was so enraged I clubbed him over the head in the cellar, in the autumn of 'fourteen. I thought he was dead so I left him lying there. When I went back, he was gone. You have to understand boy, he turned my life upside down. My wife was no longer my wife and the son I hoped to have was not my son. He was just an extension of my hatred towards your father and my wife. No boy deserves to grow up fatherless. But it was too late before I realized that. All I could do to square the debt was give him a job and a share of the fortune he deserved."`, who: 'simon', if: { flags: ['weston_asked_quiet'] } },
      { t: `"Tell me what you did to my father!"`, who: 'weston', if: { flags: ['weston_demanded'] } },
      { t: `"All right, you want the truth? Fine. When I found out my wife and your father were carrying on behind my back, something in me snapped! I went down to that cellar in the autumn of '14 and I clubbed him over the head! I left him lying there for dead. Do you have any idea what he did to me, boy? He tore my whole life apart! My wife was not my wife anymore, and the son I prayed for was not even mine, just a living monument to their betrayal! No boy deserves to grow up without a father, even if it took me years to swallow my pride and see it! By then, all I could do was give him a job and a share of the fortune he deserved!"`, who: 'simon', if: { flags: ['weston_demanded'] } },
      { t: `Weston lets go of the collar and steps back. He has what he came for, or what he feared, and he does not stay to hear any more.`, if: function (d) { return !!(d.flags.weston_asked_quiet || d.flags.weston_demanded); } },
      { t: `Weston looks at Simon for a long moment and then steps out of his way. Whatever he came to ask, he keeps it.`, if: { flags: ['weston_walked'] } }
    ],
    next: 'K_weston_route'
  };

  S.K_weston_route = {
    route: [
      { if: { flags: ['paiva_escaped'] }, next: 'END_paiva_gone' },
      { next: 'END_justice' }
    ]
  };

  /* ---------- What happens to Arthur depends on how Weston asked ---------- */

  var ARTHUR = [
    { t: `Simon, broken, has told Weston the whole of it. When he uncovered his wife's affair with Arthur Whitmore, and learned the child he hoped for was not truly his, he cornered Whitmore in the cellar in the autumn of 1914, struck him down, and left him for dead. When he returned at dawn, there was nothing left but a smear on the flags and an open back door.`, if: { flags: ['weston_asked_quiet'] } },
    { t: `Kevin's old letter was never a goodbye from a dead man. Arthur had got up, and walked away from all of it.`, if: { flags: ['weston_asked_quiet'] } },
    { t: `A month later a postcard reaches Weston from a harbour town across the sea. It carries no name, and the writing is one he last saw when he was seven years old. Arthur Whitmore is alive.`, if: { flags: ['weston_asked_quiet'] } },
    { t: `Simon's confession is all that anyone hears: he killed Arthur Whitmore twenty years ago after discovering Arthur's affair with his wife. Weston stops listening there, and never asks whether there is more.`, if: { flags: ['weston_demanded'] } },
    { t: `For the rest of his life Weston believes his father was murdered in this house, and that justice, of a kind, came late. Arthur Whitmore is dead, as far as anyone will ever know.`, if: { flags: ['weston_demanded'] } },
    { t: `Weston never says a word about why he came. Whatever he was looking for, he walks out of the King's Head with it, and what became of Arthur Whitmore stays an open question.`, if: { flags: ['weston_walked'] } }
  ];
  /* ---------- Endings ---------- */

  S.END_justice = {
    place: `The King's Head`,
    recap: true,
    text: [
      `Simon and Paiva are taken away together, and neither of them looks at the other. The ledger goes into an evidence box, with every debt and every secret it holds.`,
      `Jimbo spent twenty years being told he was imagining things. In the end he was the only one in the pub who had it right.`
    ].concat(ARTHUR),
    end: true,
    ending: 'Justice served'
  };

  S.END_unproven = {
    place: `The King's Head`,
    recap: true,
    text: [
      `You named the right two, and it was not enough. With no ledger and no proof that holds, the magistrate sends Simon and Paiva home by Tuesday.`,
      `By Wednesday Paiva is on a ship, and the ledger is in his coat. Jimbo is still dead.`
    ],
    end: true,
    ending: 'Right answer, thin proof',
    retry: ['K_final_accuse']
  };

  S.END_paiva_gone = {
    place: `The King's Head`,
    recap: true,
    text: [
      `Simon is taken away and the whole truth is on his face. Paiva is a name on a passenger list that never reaches America, and the ledger is gone with him.`,
      `Half the town sleeps better. The other half sleeps worse.`
    ].concat(ARTHUR),
    end: true,
    ending: 'One gets away',
    retry: ['K_final_accuse']
  };

  S.END_paiva_free = {
    place: `The King's Head`,
    recap: true,
    text: [
      `Simon is taken. Paiva pours the last of the stout, clears the glasses, and is on the noon sailing to New York with the ledger in his coat.`,
      `Nobody thinks to look at the quiet one.`
    ],
    end: true,
    ending: 'One gets away',
    retry: ['K_final_accuse']
  };

  S.END_simon_free = {
    place: `The King's Head`,
    recap: true,
    text: [
      `Paiva is taken, and he says nothing in his own defence. Simon wipes down his bar, and the old ledger stays wherever he has always kept its secrets.`,
      `Jimbo's stool is never sat in again. Simon still opens at noon.`
    ],
    end: true,
    ending: 'One gets away',
    retry: ['K_final_accuse']
  };

  S.END_wrong = {
    place: `The King's Head`,
    recap: true,
    text: [
      `The room names the wrong people. The real killers watch it happen and say nothing, and by noon the case is closed.`,
      { t: `Liam is led away protesting, and Simon pours him one for the road.`, if: { flags: ['acc_liam'] } },
      `Simon pours drinks. Paiva takes his ship.`
    ],
    end: true,
    ending: 'The wrong people are named',
    retry: ['K_final_accuse']
  };
})();
