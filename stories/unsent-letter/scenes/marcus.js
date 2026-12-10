(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  // Until a scene switches it, John leads.
  function leadOf(d) { return d.lead || G.meta.protagonist; }

  function has(d, id) { return d.clues.indexOf(id) !== -1; }

  function johnLeads(d) { return leadOf(d) === 'john'; }
  function reyesLeads(d) { return leadOf(d) === 'reyes'; }

  /* ---------- Saturday night ---------- */

  S.U_sat_evening = {
    place: `Hawthorne Road, Westchester`,
    onEnter: [
      { nextMorning: true, set: { sunday: true } },
      { if: function (d) { return reyesLeads(d) && has(d, 'C_LOGS'); }, clue: ['C_TOLLS'], journal: [`Overnight records came back on Marcus Vance. His car crossed the Hudson on an E-ZPass at 8:04 on Friday night, northbound, and his phone stayed near Sam's street until almost ten.`] }
    ],
    text: [
      `The house lights go out one at a time. By evening the tape is the only thing on Hawthorne Road that looks like it expects to be here tomorrow.`,
      { t: `John does not sleep. He sits in his truck outside his own building for an hour with the engine off, then goes up and lies on top of the covers in his clothes.`, if: johnLeads },
      { t: `Reyes does not sleep either. A favor he has not used in years buys him a records pull from the toll authority and the phone carrier, on a name Elena's logs gave him. It lands in his inbox before dawn.`, if: function (d) { return reyesLeads(d) && has(d, 'C_LOGS'); } },
      { t: `Reyes sits up with the case file and a cold coffee. There is nothing in it he did not already have at noon.`, if: function (d) { return reyesLeads(d) && !has(d, 'C_LOGS'); } },
      `Sunday comes up gray. The medical examiner will do the autopsy this afternoon, and on Monday at nine somebody signs a form.`
    ],
    next: 'U_loop'
  };

  /* ---------- Finding Marcus ---------- */

  S.U_marcus_gate = {
    place: `Marcus Vance's building, Scarsdale`,
    onEnter: [
      { meet: ['marcus'], set: { marcus_met: true } }
    ],
    text: [
      `Marcus Vance lives in a new condo building with a doorman, a gym in the basement and a view of a retention pond. He comes down in a quarter-zip with a towel around his neck, as if somebody had asked him to be seen exercising.`,
      { t: `"Mr. Miller. I'm sorry about Sam, truly. But this is a Sunday and I barely knew the guy outside work."`, who: 'marcus', if: johnLeads },
      { t: `"Detective. I figured somebody would come. I'll say what I said Thursday. I barely knew the guy outside work."`, who: 'marcus', if: reyesLeads }
    ],
    next: 'U_marcus_route'
  };

  S.U_marcus_route = {
    route: [
      { if: { flags: ['marcus_l1_done'] }, next: 'U_marcus_l2' },
      { next: 'U_marcus_open' }
    ]
  };

  S.U_marcus_open = {
    place: `Marcus Vance's building, Scarsdale`,
    owner: 'lead',
    ownerVisible: true,
    text: [
      `Marcus keeps wiping his neck with the towel. He looks at the door twice while they stand in the lobby, and it is not clear whether he wants to leave or wants someone to come in.`
    ],
    choices: [
      { label: `Ask him what Sam was really working on.`, next: 'U_marcus_l1_route' },
      { label: `Accuse him of being at the house on Friday night.`, next: 'U_marcus_cold' }
    ]
  };

  /* ---------- Layer 1: the espionage theory ---------- */

  S.U_marcus_l1_route = {
    route: [
      { if: function (d) { return has(d, 'C_LOGS'); }, next: 'U_marcus_l1' },
      { next: 'U_marcus_stall' }
    ]
  };

  S.U_marcus_stall = {
    place: `Marcus Vance's building, Scarsdale`,
    onEnter: [
      { advance: 15, set: { marcus_stalled: true }, journal: [`Marcus Vance would not say what Sam was working on. Without proof of what Sam was doing on the firm's servers, there is nothing to put in front of him.`] }
    ],
    text: [
      { t: `"Working on? Trading models. That's what we all work on. If you want to know more, ask Elena, and tell her I said hello."`, who: 'marcus' },
      `He gives an easy smile with nothing under it. It is the smile of a man who has noticed that nobody here can prove anything.`
    ],
    next: 'U_loop'
  };

  S.U_marcus_l1 = {
    place: `Marcus Vance's building, Scarsdale`,
    onEnter: [
      { advance: 20, set: { marcus_l1_done: true }, journal: [`Marcus Vance thought Sam was stealing from the firm. He argued with Sam on Thursday because he had seen him pulling files at night. The logs show military records, not trading code.`] }
    ],
    text: [
      `The lead sets out what Elena's logs show. Three weeks of night logins, a decryption toolkit, files whose headers are military forms and not trading code.`,
      { t: `"Military? That's not... Look, I saw him on the servers at two in the morning. Everyone knows what that looks like. I told Elena I thought he was selling our models."`, who: 'marcus' },
      { t: `"I wasn't wrong to wonder. I was wrong about what I was looking at."`, who: 'marcus' },
      { t: `The espionage story was easy because it let him stop thinking about Friday. The man in front of you has just lost it, and he knows what comes next.`, only: ['marcus'] }
    ],
    next: 'U_marcus_l2'
  };

  /* ---------- Layer 2: the alibi ---------- */

  S.U_marcus_l2 = {
    place: `Marcus Vance's building, Scarsdale`,
    owner: 'lead',
    ownerVisible: true,
    text: [
      { t: `"And Friday night? Where were you?"`, who: 'john', if: johnLeads },
      { t: `"Friday night, Mr. Vance. Walk me through it."`, who: 'reyes', if: reyesLeads },
      { t: `"Home. Alone. I watched the game and went to bed. Ask my doorman."`, who: 'marcus' }
    ],
    choices: [
      {
        label: `Tell him a neighbor saw his BMW at Hawthorne and Birch on Friday night.`,
        requires: function (d) { return johnLeads(d) && has(d, 'C_BMW'); },
        next: 'U_marcus_decide'
      },
      {
        label: `Put the toll and phone records on the table.`,
        requires: function (d) { return reyesLeads(d) && has(d, 'C_TOLLS'); },
        next: 'U_marcus_decide'
      },
      { label: `Ask whether anyone can vouch for him.`, next: 'U_marcus_alibi' }
    ]
  };

  S.U_marcus_alibi = {
    place: `Marcus Vance's building, Scarsdale`,
    onEnter: [
      { advance: 10, set: { marcus_stalled: true }, journal: [`Marcus Vance says he was home alone on Friday night. Nobody has contradicted him yet.`] }
    ],
    text: [
      { t: `"The doorman goes off at eight. You will have to take my word for it. Is that a crime?"`, who: 'marcus' },
      `He holds the lobby door open without being asked. It is the politest way anyone has ever told two people to leave.`
    ],
    next: 'U_loop'
  };

  /* ---------- The cold accusation ---------- */

  S.U_marcus_cold = {
    place: `Marcus Vance's building, Scarsdale`,
    text: [
      { t: `"I'm done. You walk into my building on a Sunday and tell me I was at a dead man's house? You will talk to my attorney, and you will do it in writing."`, who: 'marcus' },
      `He is already holding his phone. The doorman has stopped pretending not to listen.`
    ],
    next: 'U_marcus_lawyer'
  };

  /* ---------- Marcus decides ---------- */

  S.U_marcus_decide = {
    place: `Marcus Vance's building, Scarsdale`,
    owner: 'marcus',
    text: [
      `The towel stops moving. Marcus looks at the paper, or at the lead's face, for a long moment, and the color leaves his neck.`,
      { t: `If you tell the truth, Dana's name goes into a police file and her job goes with it. If you lie, a man who might have killed Sam goes on being the only person who cares what you say.`, only: ['marcus'] }
    ],
    choices: [
      { label: `Admit he was with Dana and tell the whole truth.`, effects: { set: { marcus_admitted: true } }, next: 'U_marcus_admit' },
      { label: `Keep lying and ask for a lawyer.`, effects: { set: { marcus_lawyer: true } }, next: 'U_marcus_lawyer' }
    ]
  };

  S.U_marcus_admit = {
    place: `Marcus Vance's building, Scarsdale`,
    onEnter: [
      { advance: 30, journal: [`Marcus Vance says he spent Friday evening with Dana Whitfield, the firm's HR director, and dropped her off a block from Sam's street at 8:30 PM. He saw nothing at the house.`] },
      { if: johnLeads, set: { marcus_trusted_unverified: true } }
    ],
    text: [
      { t: `"I was with Dana. We've been together since the spring. I dropped her at the corner of Birch at half past eight because she lives two streets over and nobody must see my car."`, who: 'marcus' },
      { t: `"I never went near Sam's house. I swear on my mother."`, who: 'marcus' },
      { t: `John has no way to check a word of it. He will have to decide, on nothing but a frightened man's face, whether to believe him.`, if: johnLeads },
      { t: `Reyes writes it down. It will not mean anything until Dana Whitfield says the same thing, and she has a lot more to lose than Marcus does.`, if: reyesLeads }
    ],
    next: 'U_loop'
  };

  S.U_marcus_lawyer = {
    place: `Marcus Vance's building, Scarsdale`,
    onEnter: [
      { advance: 15, set: { marcus_lawyer: true }, journal: [`Marcus Vance has asked for a lawyer. He will not talk again without one.`] }
    ],
    text: [
      `Marcus turns his back and walks to the elevator. The doors close on him, and a card from a law firm with three names on it slides across the lobby floor.`,
      { t: `Nobody will get another word out of him this weekend. The only door left is whoever he was protecting, and a father has no way to reach her.`, if: johnLeads },
      { t: `Nobody will get another word out of him this weekend. Reyes has her number. He does not look forward to the call.`, if: reyesLeads }
    ],
    next: 'U_loop'
  };

  /* ---------- Dana ---------- */

  S.U_dana = {
    place: `Hawthorne Road, Westchester`,
    owner: 'dana',
    onEnter: [
      { advance: 15, meet: ['dana'] }
    ],
    text: [
      `Dana Whitfield answers on the fourth ring, in the voice of someone who has been staring at the phone since breakfast.`,
      { t: `"This is Dana. I assume this is about Sam. I'm sorry. I didn't do anything. Please say what you need."`, who: 'dana' },
      { t: `"Ms. Whitfield, I need to know where Marcus Vance was on Friday night, and I need it from you."`, who: 'reyes' },
      { t: `If you answer, you are named in a police report and your name sits in a file at the firm that signs your paychecks. If you do not, Marcus stays a suspect, and he is not the one who did it.`, only: ['dana'] }
    ],
    choices: [
      { label: `Confirm that Marcus was with her on Friday evening.`, effects: { set: { dana_done: true, dana_confirmed: true }, clue: ['C_MARCUS_CLEARED'] }, next: 'U_dana_end' },
      { label: `Deny it and end the call.`, effects: { set: { dana_done: true, dana_denied: true } }, next: 'U_dana_end' }
    ]
  };

  S.U_dana_end = {
    place: `Hawthorne Road, Westchester`,
    onEnter: [
      { if: { flags: ['dana_confirmed'] }, journal: [`Dana Whitfield confirms that Marcus Vance was with her from about six on Friday until he dropped her off at 8:30. Marcus is not a suspect.`] },
      { if: { flags: ['dana_denied'] }, journal: [`Dana Whitfield denied knowing where Marcus Vance was on Friday night and ended the call. Marcus's story is still unchecked.`] }
    ],
    text: [
      { t: `"Yes. He was with me. From six until half past eight. I would like very much for that not to be written anywhere you can be asked about it."`, who: 'dana', if: { flags: ['dana_confirmed'] } },
      { t: `Reyes promises what he can. He does not promise it will hold, and she is not stupid enough to ask.`, if: { flags: ['dana_confirmed'] } },
      { t: `"I'm sorry. I don't know what you are talking about. Please do not call this number again."`, who: 'dana', if: { flags: ['dana_denied'] } },
      { t: `The line goes dead. Reyes holds the phone a moment longer than he needs to.`, if: { flags: ['dana_denied'] } }
    ],
    next: 'U_loop'
  };
})();
