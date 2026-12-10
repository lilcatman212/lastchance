(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  var SAT = 1440;

  // Until a scene switches it, John leads.
  function leadOf(d) { return d.lead || G.meta.protagonist; }

  function trustOf(d, who) { return (d.trust && d.trust[who]) || 0; }

  var MAP_SEEN = { set: { map_visited: true } };

  function go(n) { return { advance: n, set: { map_visited: true } }; }

  /* ---------- Saturday, after Rachel ---------- */

  S.U_map = {
    place: `Hawthorne Road, Westchester`,
    checkpoint: true,
    once: true,
    text: [
      { t: `Saturday, late morning. The tape is up, the van is gone, and the street has started to notice. Curtains move. Somebody's kid rides a scooter past the house and is called back inside.`, if: function (d) { return !d.flags.map_visited; } },
      { t: `John has nowhere to be and no authority anywhere. He has the family, the facts he gathered with his own eyes, and a son who is still, officially, a suicide.`, if: { lead: 'john' } },
      { t: `Reyes has a badge, a phone and until Monday at nine a case that is still, officially, a suicide. Nobody on this street is going to open a door for him if he can help it.`, if: { lead: 'reyes' } },
      { t: `A word from the narrator. Think about who you are in this scene. What you can do depends on it: a father is trusted by the family and ignored by every official door, and a detective is the other way around.`, if: function (d) { return !d.flags.map_visited; } }
    ],
    choices: [
      {
        label: `Sit with Rachel in the kitchen.`,
        requires: function (d) { return !d.flags.kitchen_done && (leadOf(d) === 'john' || trustOf(d, 'rachel') >= 1); },
        effects: go(40),
        next: 'U_kitchen'
      },
      {
        label: `Ask John to speak to Rachel for you.`,
        requires: function (d) { return leadOf(d) === 'reyes' && !d.flags.kitchen_done && !d.flags.relay_done && trustOf(d, 'rachel') < 1; },
        effects: go(15),
        next: 'U_rachel_relay'
      },
      {
        label: `Open Sam's laptop.`,
        requires: { flags: ['laptop_ready'], notFlags: ['laptop_done'] },
        effects: go(30),
        next: 'U_laptop'
      },
      {
        label: `Knock on the neighbors' doors along Hawthorne Road.`,
        requires: { notFlags: ['neighbors_done'] },
        effects: go(40),
        next: 'U_neighbors'
      },
      {
        label: `Go back down to the basement office.`,
        requires: function (d) {
          return leadOf(d) === 'reyes' && !d.flags.scene_sealed
            && (!d.flags.desk_done || !d.flags.floor_done || !d.flags.entry_done || !d.flags.phone_done || !d.flags.desktop_done);
        },
        effects: MAP_SEEN,
        next: 'U_hub'
      },
      {
        label: `Drive to the firm and ask for Elena.`,
        requires: function (d) { return d.clues.indexOf('C_VPN') !== -1 && Conditions.countingClues(d) >= 4; },
        effects: MAP_SEEN,
        next: 'U_firm_gate'
      }
    ]
  };

  /* ---------- Rachel's kitchen ---------- */

  S.U_kitchen = {
    place: `Sam and Rachel's kitchen`,
    owner: 'rachel',
    text: [
      `Rachel sits at the kitchen table with a mug she has not touched. The birthday banner Sam never hung lies folded on the chair beside her, and on the counter is a stack of paper plates printed with a cartoon fish.`,
      { t: `She does not look up when the lead sits down across from her. She looks at the mug.`, if: function (d) { return leadOf(d) === 'john'; } },
      { t: `She watches Reyes sit down the way a person watches a stranger take a chair at a funeral.`, if: function (d) { return leadOf(d) === 'reyes'; } },
      { t: `"He's been backing everything up. Photos, passwords, the insurance papers in a folder with my name on it. I thought he was surprising me with something for Marley."`, who: 'rachel' },
      { t: `John hears a man making sure his family is taken care of. Nothing in it frightens him, and he cannot say why it should.`, if: function (d) { return leadOf(d) === 'john'; } },
      { t: `Reyes writes it down. A tired detective sees a man putting his affairs in order. He has seen exactly this in a dozen kitchens like this one.`, if: function (d) { return leadOf(d) === 'reyes'; } },
      { t: `Rachel keeps turning the mug a quarter-turn at a time. There is something she has not said yet, and she is the only one in the room who knows it.`, only: ['rachel'] }
    ],
    choices: [
      { label: `Tell him about the argument on Thursday night.`, effects: { set: { told_argument: true }, trust: { rachel: 1 }, clue: ['C_ARGUMENT'] }, next: 'U_kitchen_end' },
      { label: `Keep it to yourself.`, effects: { set: { priv_kept_argument: true } }, next: 'U_kitchen_end' }
    ]
  };

  S.U_kitchen_end = {
    place: `Sam and Rachel's kitchen`,
    onEnter: [
      { set: { kitchen_done: true, laptop_ready: true } },
      { if: { flags: ['told_argument'] }, journal: [`Rachel and Sam argued on Thursday night. She told him she was tired of his secrets, and he said he was keeping them for the family.`] },
      { journalPrivate: { rachel: [`I never apologized for what I said to Sam on Thursday night.`] } }
    ],
    text: [
      { t: `"We fought on Thursday. I told him I was tired of him keeping things from me, and he said he was keeping them for us. I told him that wasn't an answer. That was the last time I really talked to him."`, who: 'rachel', if: { flags: ['told_argument'] } },
      { t: `Rachel says nothing more. The question hangs in the kitchen and neither of them tries to pick it up.`, if: { notFlags: ['told_argument'] } },
      `After a while she gets up and goes down the hall, and comes back with a battered gray laptop under her arm. It has a sticker of a cartoon fish on the lid, a gift from a six-year-old.`,
      { t: `"This is his work computer. He never let it out of his sight. If there's anything on it, it's yours."`, who: 'rachel' }
    ],
    next: 'U_loop'
  };

  S.U_rachel_relay = {
    place: `Sam and Rachel's front porch`,
    owner: 'john',
    onEnter: { set: { relay_done: true } },
    text: [
      `Rachel will not talk to the detective. She has said so twice, the second time through a screen door.`,
      `John came back to the house as soon as he was free. Reyes finds him on the porch, a man holding a thermos he never opened.`,
      { t: `"Mr. Miller, your daughter-in-law won't talk to me. There's a work laptop in that house. If it has anything on it, I need it before Monday."`, who: 'reyes' },
      `The laptop is the last thing Sam touched that nobody has searched. John could put it in Reyes's hands, or he could put it somewhere only he can reach.`
    ],
    choices: [
      { label: `Persuade Rachel to give the laptop to Reyes.`, effects: { set: { laptop_reyes: true, laptop_ready: true, kitchen_done: true }, trust: { rachel: 1 } }, next: 'U_relay_after' },
      { label: `Take the laptop yourself and tell no one.`, effects: { set: { laptop_john: true, withheld_laptop: true, kitchen_done: true } }, next: 'U_relay_after' }
    ]
  };

  S.U_relay_after = {
    place: `Sam and Rachel's front porch`,
    text: [
      { t: `Rachel hands over a battered gray laptop with a fish sticker on the lid. She does it for John and not for the detective, and the detective has the sense to say nothing.`, if: { flags: ['laptop_reyes'] } },
      { t: `John carries the laptop out to his truck under his coat. Reyes is already walking away, and he does not look back.`, if: { flags: ['laptop_john'] } },
      { t: `John knows what he has just done. He knows how it will look.`, only: ['john'], if: { flags: ['laptop_john'] } }
    ],
    next: 'U_relay_route'
  };

  S.U_relay_route = {
    route: [
      { if: { flags: ['laptop_john'] }, next: 'U_laptop_john' },
      { next: 'U_loop' }
    ]
  };

  S.U_laptop_john = {
    place: `John's truck, Hawthorne Road`,
    onEnter: [
      { advance: 30, set: { laptop_seen_by_john: true } },
      { journalPrivate: { john: [`Sam's laptop has a voice memo for Marley's sixth birthday, and a log of remote logins to his firm at all hours.`] } }
    ],
    text: [
      { t: `He opens it on the steering wheel with the engine off. The first thing on the screen is a voice memo called Marley six. He puts a hand over his mouth before he presses play.`, only: ['john'] },
      { t: `Sam's voice fills the cab, easy and warm, a man making his daughter a birthday present. John hears the whole thing without moving, and then he plays it again.`, only: ['john'] },
      { t: `Under the memo is a log of remote logins to Sam's firm, night after night, three weeks of them. The last was Friday afternoon, a request for a decryption toolkit.`, only: ['john'] },
      `Half an hour passes in the front seat of the truck. When he looks up, the street has not changed.`
    ],
    next: 'U_laptop_found_out'
  };

  S.U_laptop_found_out = {
    place: `Sam and Rachel's front porch`,
    onEnter: [
      { advance: 20, suspicion: 1, set: { laptop_reyes: true, laptop_ready: true, laptop_done: true }, clue: ['C_VPN'] },
      { journal: [`John handed Reyes Sam's laptop after keeping it for half an hour. It holds a log of Sam's remote logins to his firm, night after night, and a decryption toolkit request from Friday afternoon.`] }
    ],
    text: [
      `Rachel tells Reyes without meaning to. She mentions that John took Sam's laptop to his truck, in the voice of a woman who assumes everyone knows.`,
      { t: `"Mr. Miller. Mrs. Miller tells me you took something from the house."`, who: 'reyes' },
      { t: `"I wanted to see what was on it before anybody else did. It's my son's."`, who: 'john' },
      { t: `Reyes holds out his hand and John puts the laptop in it. Neither of them says what it costs.`, if: { notFlags: ['told_hints'] } },
      { t: `"There's a log on there of him logging in to his firm at all hours. Three weeks of it. The last one was Friday afternoon."`, who: 'john' },
      `Reyes takes that down. He takes down the half hour too.`
    ],
    next: 'U_loop'
  };

  /* ---------- Sam's laptop ---------- */

  S.U_laptop = {
    place: `Sam and Rachel's kitchen`,
    onEnter: [
      { set: { laptop_done: true }, clue: ['C_VPN'], journal: [`Sam's laptop shows remote logins to his firm every night for three weeks, usually between eleven and three in the morning. The last was Friday afternoon, a request for a decryption toolkit. One folder is locked and named only S.`] }
    ],
    text: [
      `The laptop boots to a photograph of Marley asleep on a beanbag chair. There are four folders on the desktop: Work, Taxes, Marley's Birthday, and one called S that will not open.`,
      `Marley's Birthday holds a single file, a voice memo recorded at 4:12 on Friday afternoon. It is three minutes long.`,
      { t: `"Hey, Marley-bug. Happy birthday. You're six, which means you're a big kid, which means you get to hold the syrup bottle yourself. By the time you hear this I'll have burned the first pancake and Mommy will have told me I used too much syrup, and she'll be right."`, who: 'sam' },
      { t: `"I want to tell you something. Daddy's whole job is making a world where you never have to be scared. Some days that job's hard and some days it's easy. Today it's easy. Today it's pancakes."`, who: 'sam' },
      { t: `"I love you more than all the stars and all the crayons. Keep drawing with your left hand, okay? It's the best hand. Love, Daddy."`, who: 'sam' },
      { t: `John does not say anything for a long time. There is nothing in the recording he can use, and he knows it, and he plays the last line again anyway.`, if: function (d) { return leadOf(d) === 'john'; } },
      { t: `Reyes lets it play to the end. It has nothing to do with the case. He writes down the time it was recorded, 4:12, and does not write down anything else.`, if: function (d) { return leadOf(d) === 'reyes'; } },
      `The other thing on the laptop is a remote-access log from the firm's server. Night after night for three weeks, usually between eleven and three. The last entry was Friday at 4:48 in the afternoon: a request for a decryption toolkit.`
    ],
    next: 'U_loop'
  };

  /* ---------- Hawthorne Road ---------- */

  S.U_neighbors = {
    place: `Hawthorne Road, Westchester`,
    onEnter: { set: { neighbors_done: true } },
    text: [
      { t: `Doors open for John. A man who found his son this morning gets a casserole offer from the first house and a chair from the second.`, if: function (d) { return leadOf(d) === 'john'; } },
      { t: `Mrs. Halloran across the road has been up with her insomnia, and she tells him what she saw without being asked twice. A dark BMW sat at the corner of Hawthorne and Birch from a little after eight-thirty on Friday night, engine running, headlights off. She remembers because the vanity plate began with a V. After a while it drove away.`, if: function (d) { return leadOf(d) === 'john'; } },
      { t: `Reyes knocks on six doors. Four do not open. A fifth opens on a chain, and a woman tells him in a voice like a locked car that she did not see anything and does not want to be on a list.`, if: function (d) { return leadOf(d) === 'reyes'; } },
      { t: `Nobody on this street opens a door to a detective on a Saturday morning if they can avoid it. He writes down the six addresses and what each person said, which is nothing.`, if: function (d) { return leadOf(d) === 'reyes'; } }
    ],
    next: 'U_neighbors_end'
  };

  S.U_neighbors_end = {
    place: `Hawthorne Road, Westchester`,
    onEnter: [
      { if: function (d) { return leadOf(d) === 'john'; }, clue: ['C_BMW'], journal: [`A neighbor, Mrs. Halloran, saw a dark BMW idling at the corner of Hawthorne and Birch from about 8:30 PM Friday, headlights off, with a vanity plate beginning with V.`] },
      { if: function (d) { return leadOf(d) === 'reyes'; }, journal: [`The neighbors on Hawthorne Road would not talk to Reyes.`] }
    ],
    text: [
      `The street has gone back to its Saturday. A leaf blower starts up three houses down. Somebody has decided that life should keep going, and it is hard to say whether that is courage or just manners.`
    ],
    next: 'U_loop'
  };

  /* ---------- The firm (placeholder until the next stretch is written) ---------- */

  S.U_firm_gate = {
    place: `Sam's firm, White Plains`,
    text: [
      `The firm is a glass box on a corporate park lot, empty on a Saturday except for one car near the door. A woman in a gray cardigan is waiting at the front desk with a visitor badge already printed.`,
      `The next stretch of the investigation, Elena, Marcus and the logs, is still being written.`
    ],
    next: 'U_tbc'
  };
})();
