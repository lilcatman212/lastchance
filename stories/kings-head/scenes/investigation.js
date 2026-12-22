(function () {
  'use strict';
  var S = window.GAME.scenes;

  // Paiva's own stress: only what touches him or his partner moves it, not how much of the room has been questioned.
  var STRESS = ['kevin_warned_paiva', 'cameron_told', 'nicole_detailed', 'liam_gave_notice', 'dan_pressed_gun', 'kevin_gave_letter', 'weston_truth', 'weston_revenge', 'paiva_passage', 'x_paiva', 'henue_reward', 'liam_said_planted', 'liam_turned_out'];

  function pressure(d) {
    var f = d.flags || {};
    var n = STRESS.filter(function (k) { return !!f[k]; }).length;
    return n + (f.simon_phone && d.clues.indexOf('C_PHONE') !== -1 ? 1 : 0);
  }

  /* ---------- The Guards arrive ---------- */

  S.K_police = {
    place: `The King's Head`,
    onEnter: [
      { lead: 'dan', journal: [`Jimbo was shot dead in the dark. Dan and Drumm arrived about half an hour later.`] }
    ],
    text: [
      `The Guards are sent for. Two of them arrive within the half hour, wet to the skin, and the room goes quiet.`,
      { t: `"Nobody leaves. I wanted to be home before supper, but that doesn't look likely now."`, who: 'dan' },
      { t: `"The doors are secured, sir. Front and back."`, who: 'drumm' },
      { t: `"Good lad. Nobody touches the body, nobody touches the bar, and nobody talks until I say so. Now, who was sitting with him?"`, who: 'dan' },
      { t: `"I was. He was my husband for forty years."`, who: 'wife' },
      { t: `"I am sorry for it, missus. I will find out who did this."`, who: 'dan' },
      { t: `You were a young constable the autumn Arthur Whitmore vanished. You knew he had a son, but never learned the boy's name. You also remember a robbery at this bar in 1927, and the report said plainly that Simon never fired a shot.`, who: 'dan', only: ['dan'] },
      { t: `While Dan speaks you replay the blackout. The lights went out before the first thunder, and came back while it was still rolling. A storm does not switch a fuse off and on again. You are not yet sure whether to say so.`, who: 'drumm', only: ['drumm'] },
      { t: `You have never had much luck with the Guards. The ringed notice from the newspaper is the only card in your pocket tonight, and a man like you plays his cards for profit or for sport.`, who: 'liam', only: ['liam'] }
    ],
    next: 'K_frame'
  };

  /* ---------- The investigation ---------- */

  S.K_loop = {
    route: [
      { if: { actionsMax: 0, flags: ['paiva_shot'] }, next: 'K_finale' },
      { if: { actionsMax: 0 }, next: 'K_storm2' },
      { if: function (d) { return d.actions <= 4 && !d.flags.henue_stood && !d.flags.paiva_shot; }, effects: { set: { henue_stood: true } }, next: 'K_henue_stand' },
      { next: 'K_hub' }
    ]
  };

  S.K_hub = {
    place: `The King's Head`,
    text: [
      { t: `Dan stands in the middle of the room with his notebook open. The storm rolls on outside, and nobody is going anywhere.`, if: { notFlags: ['paiva_shot'] } },
      { t: `Drumm stands over Dan with Dan's notebook shaking in his hand. The storm rolls on outside, and every face in the room is turned to him.`, if: { flags: ['paiva_shot'] } },
      { t: `{cop}'s eyes drift towards the bar and your stomach turns. The ticket in your coat feels loud. Breathe. You were only fetching a keg.`, who: 'paiva', only: ['paiva'], if: function (d) { return pressure(d) >= 1 && pressure(d) < 4; } },
      { t: `The room is closing in. {cop} keeps writing, and every answer in this pub seems to bring him a step nearer to you. The door is twenty paces away, and the revolver is an arm's reach from where you stand.`, who: 'paiva', only: ['paiva'], if: function (d) { return pressure(d) >= 4; } }
    ],
    choices: [
      { label: `Examine Jimbo and his seat.`, requires: { notFlags: ['x_body'] }, effects: { spend: 1, set: { x_body: true } }, next: 'K_x_body' },
      { label: `Look at the revolver under the bar.`, requires: { notFlags: ['x_bar'] }, effects: { spend: 1, set: { x_bar: true } }, next: 'K_x_bar_route' },
      { label: `Search the office and the back passage.`, requires: { notFlags: ['x_office'] }, effects: { spend: 1, set: { x_office: true } }, next: 'K_x_office' },
      { label: `Search the coats by the door.`, requires: { notFlags: ['x_coats'] }, effects: { spend: 1, set: { x_coats: true } }, next: 'K_x_coats' },
      { label: `Question Cameron.`, requires: { notFlags: ['x_cameron'] }, effects: { spend: 1, set: { x_cameron: true } }, next: 'K_x_cameron' },
      { label: `Question Kevin.`, requires: { notFlags: ['x_kevin'] }, effects: { spend: 1, set: { x_kevin: true } }, next: 'K_x_kevin' },
      { label: `Question Weston.`, requires: { notFlags: ['x_weston'] }, effects: { spend: 1, set: { x_weston: true } }, next: 'K_x_weston' },
      { label: `Question Simon.`, requires: { notFlags: ['x_simon'] }, effects: { spend: 1, set: { x_simon: true } }, next: 'K_x_simon' },
      { label: `Question Abaigh.`, requires: { notFlags: ['x_money'] }, effects: { spend: 1, set: { x_money: true } }, next: 'K_x_money' },
      { label: `Question Henue.`, requires: { notFlags: ['x_henue'] }, effects: { spend: 1, set: { x_henue: true } }, next: 'K_x_henue' },
      { label: `Question Liam.`, requires: { notFlags: ['x_liam'] }, effects: { spend: 1, set: { x_liam: true } }, next: 'K_x_liam' },
      { label: `Question Nicole.`, requires: { notFlags: ['x_nicole'] }, effects: { spend: 1, set: { x_nicole: true } }, next: 'K_x_nicole' },
      { label: `Question Caitlin.`, requires: { notFlags: ['x_caitlin'] }, effects: { spend: 1, set: { x_caitlin: true } }, next: 'K_x_caitlin' },
      { label: `Question Julie.`, requires: { notFlags: ['x_wife'] }, effects: { spend: 1, set: { x_wife: true } }, next: 'K_x_wife' },
      { label: `Question Paiva.`, requires: { flags: ['cameron_told'], notFlags: ['x_paiva'] }, effects: { spend: 1, set: { x_paiva: true } }, next: 'K_x_paiva' },
      { label: `Ask the room who went through the back passage.`, requires: { flags: ['paiva_shot'], notFlags: ['x_drummq'] }, effects: { spend: 1, set: { x_drummq: true } }, next: 'K_x_drummq' },
      { label: `Search Dan's coat and notebook.`, requires: { flags: ['paiva_shot'], notFlags: ['x_notebook'] }, effects: { spend: 1, set: { x_notebook: true } }, next: 'K_x_notebook' }
    ]
  };

  // How each lead reads on the hub: where it is grouped, its name, and a short note. Keyed by the flag that marks it used.
  var LEADS = {
    x_body: ['Search', 'Examine Jimbo', 'His seat in the corner'],
    x_bar: ['Search', 'Look at the revolver', 'Under the bar'],
    x_office: ['Search', 'Office and back passage'],
    x_coats: ['Search', 'Search the coats', 'By the door'],
    x_notebook: ['Search', 'Dan\'s coat and notebook'],
    x_cameron: ['Question', 'Cameron'], x_kevin: ['Question', 'Kevin'], x_weston: ['Question', 'Weston'],
    x_simon: ['Question', 'Simon'], x_money: ['Question', 'Abaigh'], x_henue: ['Question', 'Henue'],
    x_liam: ['Question', 'Liam'], x_nicole: ['Question', 'Nicole'], x_caitlin: ['Question', 'Caitlin'],
    x_wife: ['Question', 'Julie'], x_paiva: ['Question', 'Paiva'],
    x_drummq: ['Question', 'Ask who went through the back passage', 'The whole room']
  };

  S.K_hub.hub = { title: 'Choose a lead', groups: ['Search', 'Question'] };
  S.K_hub.choices.forEach(function (c) {
    var key = Object.keys((c.effects && c.effects.set) || {}).filter(function (k) { return LEADS[k]; })[0];
    var m = LEADS[key];
    c.lead = key;
    c.group = m[0];
    c.title = m[1];
    c.sub = m[2] || '';
  });

  /* ---------- Jimbo ---------- */

  S.K_x_body = {
    place: `The corner seat`,
    onEnter: { clue: ['C_PAPER', 'C_PAYMENT'], journal: [`Jimbo was shot once at close range. A 1914 newspaper clipping about Arthur Whitmore was in his coat, with a pencilled note: Ask Simon who kept the accounts.`] },
    text: [
      `{cop} kneels by the corner seat. Jimbo has been shot once, at close range. The coat is scorched around the hole.`,
      { t: `"One shot, no further than an arm's length. And not one of you heard it."`, who: 'dan', if: { notFlags: ['paiva_shot'] } },
      { t: `"The thunder, sir. It would have covered it."`, who: 'drumm', if: { notFlags: ['paiva_shot'] } },
      { t: `One shot, no further than an arm's length, and the thunder must have swallowed it. Not one person in the room heard it.`, if: { flags: ['paiva_shot'] } },
      `In the inner pocket of the coat, folded small, is a yellowed clipping from the autumn of 1914. The headline reads WHITMORE STILL MISSING. In the margin someone has pencilled: Ask Simon who kept the accounts.`,
      { t: `"Arthur Whitmore. I have not heard that name in this room for twenty years."`, who: 'dan', if: { notFlags: ['paiva_shot'] } },
      { t: `"Arthur Whitmore. That name is in the oldest files at the station."`, who: 'drumm', if: { flags: ['paiva_shot'] } },
      `A small pocketbook lists sums owed to Jimbo. One line, marked with Abaigh's initials and forty pounds, is struck through as paid. A longer line is marked H, two hundred pounds, and has not been struck through.`
    ],
    next: 'K_envelope'
  };

  S.K_envelope = {
    place: `The corner seat`,
    owner: 'wife',
    text: [
      { t: `"Missus, did he give you anything tonight? A letter, a message, anything at all?"`, who: 'dan' },
      { t: `This morning Jimbo gave you a sealed envelope and told you to keep it until he asked. {cop} is waiting. You do not know whether you can trust him with it.`, who: 'wife', only: ['wife'] }
    ],
    choices: [
      { label: `Give the Guard the envelope.`, effects: { set: { wife_gave: true }, clue: ['C_ENVELOPE'], journal: [`Jimbo gave his wife a letter: Twenty years is a long time to keep a secret. I know what happened to Arthur. I know who was there. And I know where the evidence is.`] }, next: 'K_envelope_end' },
      { label: `Keep it for now. You do not trust anyone yet.`, effects: { set: { wife_kept: true } }, next: 'K_envelope_end' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_envelope_end = {
    place: `The corner seat`,
    text: [
      { t: `"He gave me this this morning. He said to keep it until he asked."`, who: 'wife', if: { flags: ['wife_gave'] } },
      { t: `{cop} slits the envelope and reads aloud: Twenty years is a long time to keep a secret. I know what happened to Arthur. I know who was there. And I know where the evidence is. There are no names.`, if: { flags: ['wife_gave'] } },
      { t: `The widow shakes her head and holds her bag tighter against her chest.`, if: { flags: ['wife_kept'] } },
      { t: `"Then he knew something, and somebody here knew he knew it."`, who: 'dan' }
    ],
    next: 'K_loop'
  };

  /* ---------- The bar and the revolver ---------- */

  S.K_x_bar = {
    place: `Behind the bar`,
    onEnter: { clue: ['C_GUN'], journal: [`A revolver is kept under the bar. It has one spent chamber.`] },
    owner: 'dan',
    ownerVisible: true,
    text: [
      `Wedged beside the till is a leather holster nailed under the bar. Dan breaks the revolver open on the counter. Five chambers loaded, and one spent.`,
      { t: `The barrel has been wiped bright. For a gun that has sat unfired for seven years, it looks cleaner than it ought to be.`, if: { flags: ['simon_wiped_gun'] } },
      { t: `There is a faint smell of fresh powder in the chamber.`, if: { flags: ['simon_returned_gun'] } },
      { t: `"Five and one fired. Do you want to tell me about that, Simon?"`, who: 'dan' },
      { t: `"I fired it once in my life, the night a man cleaned out my till. I never replaced the round."`, who: 'simon' },
      { t: `The report from that robbery is in your head as clearly as if it were open in front of you. Simon never fired a shot. He said so himself, to your face. Press him, or hold it back and watch what he does next.`, who: 'dan', only: ['dan'] }
    ],
    choices: [
      { label: `Press Simon: the robbery report says he never fired.`, effects: { set: { dan_pressed_gun: true }, clue: ['C_ROBBERY'], suspicion: 1, journal: [`Dan remembers the 1927 robbery report: Simon never fired his revolver.`] }, next: 'K_bar_end' },
      { label: `Note it and leave the revolver where it is.`, effects: { set: { dan_held_gun: true } }, next: 'K_bar_end' }
    ]
  };

  S.K_bar_end = {
    place: `Behind the bar`,
    text: [
      { t: `"Then my memory is poor. A man is not at his best with a gun in his face."`, who: 'simon', if: { flags: ['dan_pressed_gun'] } },
      { t: `Dan writes it in his book and says nothing more, and Simon's shoulders loosen a little.`, if: { flags: ['dan_held_gun'] } },
      { t: `"It stays where it is. A publican without his protection in a room of strangers is a brawl waiting to happen, and I want no more shooting tonight."`, who: 'dan' }
    ],
    next: 'K_loop'
  };

  /* ---------- The office and the back passage ---------- */

  S.K_x_office = {
    place: `The office and back passage`,
    onEnter: { clue: ['C_PHONE', 'C_FUSE'], journal: [`The exchange says nobody has held a call on the pub line since a quarter to eight. The main fuse was seated crooked and still warm.`] },
    text: [
      `The office behind the bar is cramped: a desk of account books, and a telephone on the wall. The receiver is back in its cradle.`,
      `{cop} cranks the handle and waits for the exchange. The operator takes her time, but she is certain: nobody has held a call on this line since a quarter to eight.`,
      { t: `"Simon said he was on hold for an hour."`, who: 'drumm', if: { notFlags: ['paiva_shot'] } },
      { t: `"Simon says a lot of things. Write it down."`, who: 'dan', if: { notFlags: ['paiva_shot'] } },
      { t: `Drumm writes it in Dan's notebook: Simon claimed an hour on hold. The line says otherwise.`, if: { flags: ['paiva_shot'] } },
      `In the back passage the fuse board hangs beside the door. The main fuse is seated crooked and the porcelain is still warm.`,
      { t: `The dust on the board has been smeared by a sleeve.`, if: { flags: ['paiva_wiped'] } },
      { t: `The dust around the fuse is pressed flat by a bare thumb.`, if: { flags: ['paiva_left_board'] } },
      { t: `"Tripped by the storm, I would say, and put back by somebody with sense."`, who: 'dan', if: { notFlags: ['paiva_shot'] } },
      { t: `"No storm did that. Somebody put this back on purpose."`, who: 'drumm', if: { flags: ['paiva_shot'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Cameron ---------- */

  S.K_x_cameron = {
    place: `The bar`,
    owner: 'cameron',
    text: [
      { t: `"Evening, Guard. Can I get you something? A stout or maybe a joke to take your mind off this nonsense? I have plenty of both."`, who: 'cameron' },
      { t: `"Cameron, please. No jokes."`, who: 'dan' },
      { t: `"Where were you when the lights failed?"`, who: 'dan' },
      { t: `"Behind the bar, pouring a stout and telling it a joke. Nobody laughed. Typical."`, who: 'cameron' },
      { t: `You remember Paiva going through to the back passage a few minutes before the lights failed. You did not think a thing of it. You are not sure you should say so now.`, who: 'cameron', only: ['cameron'] }
    ],
    choices: [
      { label: `Tell the Guard that Paiva went to the back passage.`, effects: { set: { cameron_told: true }, clue: ['C_PAIVA_OUT'], suspicion: 1, journal: [`Cameron saw Paiva go to the back passage minutes before the lights failed.`] }, next: 'K_cameron_end' },
      { label: `Joke it off and say nothing about Paiva.`, effects: { set: { cameron_silent: true } }, next: 'K_cameron_end' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_cameron_end = {
    place: `The bar`,
    text: [
      { t: `"Is that so. And you are only telling me this now?"`, who: 'dan', if: { flags: ['cameron_told'] } },
      { t: `"It slipped my mind. I was too busy being funny."`, who: 'cameron', if: { flags: ['cameron_told'] } },
      { t: `Cameron grins and says nothing more.`, if: { flags: ['cameron_silent'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Kevin ---------- */

  S.K_x_kevin = {
    place: `By the fire`,
    owner: 'kevin',
    text: [
      { t: `"Kevin, you know this town better than the parish priest. What do you remember of Arthur Whitmore?"`, who: 'dan' },
      { t: `"I was just a boy at the time Arthur was still around, Sir. I don't remember much, but I remember who he spoke to, and who shouted at him."`, who: 'kevin' },
      { t: `Back in the autumn of 1912, you played postman for Simon's wife, Susan—right up until Simon intercepted her letter out of your hand at the bar. Two years later, Arthur handed you a reply for her and vanished into thin air before you could pass it on. You still carry that sealed envelope in your coat, tucked right beside a newspaper clipping showing Arthur standing outside this very door—with Simon lurking quietly in the background. Decide how much {cop} gets.`, who: 'kevin', only: ['kevin'] }
    ],
    choices: [
      { label: `Hand over Arthur's letter and tell the Guard everything.`, effects: { set: { kevin_gave_letter: true }, clue: ['C_LETTER', 'C_PHOTO', 'C_ARGUMENT'], suspicion: 1, journal: [`Kevin kept Arthur's undelivered letter to Susan, and a photograph of Arthur outside the pub with Simon behind him. Kevin saw Simon confront Arthur in 1912.`] }, next: 'K_kevin_end' },
      { label: `Tell the Guard only that you saw Simon quarrel with Arthur.`, effects: { set: { kevin_told_argument: true }, clue: ['C_ARGUMENT'], journal: [`Kevin saw Simon grab Arthur by the lapel and tell him to stay away from his wife.`] }, next: 'K_kevin_end' },
      { label: `Say you were only a boy and remember nothing.`, effects: { set: { kevin_silent2: true } }, next: 'K_kevin_end' }
    ],
    autoPick: function () { return 1; }
  };

  S.K_kevin_end = {
    place: `By the fire`,
    text: [
      { t: `From his coat pocket, Kevin draws a sealed letter and a folded clipping. Addressed to Susan, Simon's ex-wife, in a confident, sweeping hand, the envelope finally meets its reader. {cop} slits it open and reads: I cannot acknowledge the child and I will not answer for it. I enclose what I can spare. I must leave for a while. Do not look for me. A. W.`, if: { flags: ['kevin_gave_letter'] } },
      { t: `The clipping shows Arthur Whitmore outside the King's Head. Behind him in the doorway stands a younger Simon.`, if: { flags: ['kevin_gave_letter'] } },
      { t: `"Simon had Arthur by the lapel outside this door and told him to stay away from Susan. I was ten years old and I have never forgotten it."`, who: 'kevin', if: { flags: ['kevin_told_argument'] } },
      { t: `Kevin studies his boots and says nothing, and for a moment {cop} lets the silence sit.`, if: { flags: ['kevin_silent2'] } },
      { t: `Behind the bar Simon has gone very still.`, if: { flags: ['kevin_gave_letter'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Weston ---------- */

  S.K_x_weston = {
    place: `By the fire`,
    owner: 'weston',
    text: [
      { t: `"You told us you had never set foot in this pub, Mr Weston. And yet you have looked at that back wall three times tonight as if you knew it."`, who: 'dan' },
      { t: `{cop} has seen too much. You can lie again, or you can tell him why you really came. Whatever you say will shape what the others believe about your father, alive or dead.`, who: 'weston', only: ['weston'] }
    ],
    choices: [
      { label: `Tell them the truth: you are Arthur Whitmore's son.`, effects: { set: { weston_truth: true }, suspicion: 1, journal: [`Weston is Arthur Whitmore's son and says he came to learn what became of his father.`] }, next: 'K_weston_end' },
      { label: `Say you are here for justice, and will see it done.`, effects: { set: { weston_revenge: true }, suspicion: 1, journal: [`Weston is Arthur Whitmore's son and says he is here for justice.`] }, next: 'K_weston_end' },
      { label: `Hold to your story: a traveller passing through.`, effects: { set: { weston_hidden: true } }, next: 'K_weston_end' }
    ],
    autoPick: function () { return 2; }
  };

  S.K_weston_end = {
    place: `By the fire`,
    text: [
      { t: `"I am Arthur Whitmore's son. I was seven when it all happened. I had to leave out of fear for my own life. I never knew what happened to my father, but I've been searching for answers over the last twenty years."`, who: 'weston', if: { flags: ['weston_truth'] } },
      { t: `"My name is Whitmore. I was seven when I ran out of that door. If someone in this room took my father from me, I mean to see it answered for."`, who: 'weston', if: { flags: ['weston_revenge'] } },
      { t: `"A traveller, sir, and nothing more. I looked at the wall only to admire its design."`, who: 'weston', if: { flags: ['weston_hidden'] } },
      { t: `A hush falls over the room. Simon puts both hands flat on the bar.`, if: function (d) { return !!(d.flags.weston_truth || d.flags.weston_revenge); } },
      { t: `{cop} repeats it slowly, writes it down, and underlines it twice.`, if: { flags: ['weston_hidden'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Simon ---------- */

  S.K_x_simon = {
    place: `Behind the bar`,
    owner: 'simon',
    text: [
      { t: `"Simon. Where were you when the lights failed?"`, who: 'dan' },
      { t: `You were not where you will be asked to say. {cop} knows about the telephone, or will soon. Choose which lie you can live with.`, who: 'simon', only: ['simon'] }
    ],
    choices: [
      { label: `Say you were behind the bar the whole time.`, effects: { set: { simon_bar: true } }, next: 'K_simon_end' },
      { label: `Say you were in the office, still waiting on the telephone.`, effects: { set: { simon_phone: true } }, next: 'K_simon_end' },
      { label: `Demand to know why the landlord is the one being questioned.`, effects: { set: { simon_angry: true } }, next: 'K_simon_end' },
      { label: `Nudge the Guard towards Liam: he has been fidgeting with a torn newspaper all night.`, effects: { set: { simon_blamed_liam: true } }, next: 'K_simon_end' }
    ],
    // A cornered man looks for somebody else to hold up.
    autoPick: function () { return 3; }
  };

  S.K_simon_end = {
    place: `Behind the bar`,
    onEnter: [
      { if: function (d) { return !!(d.flags.simon_phone && d.clues.indexOf('C_PHONE') !== -1); }, suspicion: 1 },
      { if: function (d) { return !!(d.flags.simon_bar && d.clues.indexOf('C_PHONE') !== -1); }, suspicion: 1 }
    ],
    text: [
      { t: `"Behind the bar, pouring. You can ask Cameron."`, who: 'simon', if: { flags: ['simon_bar'] } },
      { t: `"On the telephone, sir. Waiting on that wretched distributor. I put it down only when the thunder started."`, who: 'simon', if: { flags: ['simon_phone'] } },
      { t: `"The exchange says there was no call, Simon."`, who: 'dan', if: { flags: ['simon_phone'], clues: ['C_PHONE'] } },
      { t: `"Then the exchange has it wrong. I held that receiver the whole time."`, who: 'simon', if: { flags: ['simon_phone'], clues: ['C_PHONE'] } },
      { t: `"I have kept this house for twenty years and never once had the police at my bar. Why is it me you are asking?"`, who: 'simon', if: { flags: ['simon_angry'] } },
      { t: `"Because it is your house, Simon, and a man was shot in it."`, who: 'dan', if: { flags: ['simon_angry'] } },
      { t: `"Ask the young man in the good coat, sir. He has been fidgeting a torn scrap of newsprint all night, and he was near the door when the lights went."`, who: 'simon', if: { flags: ['simon_blamed_liam'] } },
      { t: `"I will ask him in my own time."`, who: 'dan', if: { flags: ['simon_blamed_liam'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Abaigh and Henue ---------- */

  S.K_x_money = {
    place: `The girls' table`,
    owner: 'abaigh',
    text: [
      { t: `"Abaigh, there is a note in Jimbo's pocketbook. Forty pounds, marked with your initials. Would you care to explain?"`, who: 'dan' },
      { t: `You did owe Jimbo forty pounds, and you paid it last month. You also gave Henue a hundred in the autumn for an investment and have heard nothing since. But a man who looks at your money will start asking where it came from. Decide how much to give away.`, who: 'abaigh', only: ['abaigh'] }
    ],
    choices: [
      { label: `Admit it was a debt you were repaying, and say no more.`, effects: { set: { abaigh_debt: true } }, next: 'K_money_end' },
      { label: `Deny that any money changed hands.`, effects: { set: { abaigh_denied: true } }, next: 'K_money_end' },
      { label: `Call it charity and change the subject.`, effects: { set: { abaigh_charity: true } }, next: 'K_money_end' }
    ]
  };

  S.K_money_end = {
    place: `The girls' table`,
    text: [
      { t: `"A debt, sir. I repaid it in full. If I had wanted him dead I would have left it unpaid."`, who: 'abaigh', if: { flags: ['abaigh_debt'] } },
      { t: `"No money passed between us. Whatever is in that book is the ramblings of an old man."`, who: 'abaigh', if: { flags: ['abaigh_denied'] } },
      { t: `"Charity, Guard. I am generous by nature. Is it a crime to be generous?"`, who: 'abaigh', if: { flags: ['abaigh_charity'] } },
      { t: `Across the room, Henue lifts his glass in sympathy and says nothing.` }
    ],
    next: 'K_loop'
  };

  /* ---------- Henue ---------- */

  S.K_x_henue = {
    place: `The fireside`,
    owner: 'henue',
    text: [
      { t: `"Henue, Jimbo's pocketbook has you down for two hundred pounds, unpaid. And there is an envelope in your coat that went out of sight very quickly when I looked at it."`, who: 'dan' },
      { t: `The envelope is a final demand from Simon for the room upstairs, and Jimbo's two hundred is the least of what you owe. You are broke, and have been for a year. Every round you buy is on credit, and every smile is a bluff. Decide whether to show it, hide it, or try to buy your way out the only way you know.`, who: 'henue', only: ['henue'] }
    ],
    choices: [
      { label: `Hand it over: a final demand from Simon for the room upstairs.`, effects: { set: { henue_showed: true }, clue: ['C_HENUE'], journal: [`Henue owes Simon rent for the room upstairs and Jimbo two hundred pounds. He is not nearly as rich as he looks.`] }, next: 'K_henue_end' },
      { label: `Refuse: a gentleman's affairs are his own.`, effects: { set: { henue_refused: true } }, next: 'K_henue_end' },
      { label: `Offer to pay the Guard tomorrow to look the other way.`, effects: { set: { henue_bribed: true } }, next: 'K_henue_end' }
    ]
  };

  S.K_henue_end = {
    place: `The fireside`,
    text: [
      { t: `"It was a final demand from Simon, sir, for the room upstairs. I am a little behind."`, who: 'henue', if: { flags: ['henue_showed'] } },
      { t: `"A little behind. Jimbo says two hundred pounds, and Simon says more. For a man who buys rounds for the house, you owe a great deal."`, who: 'dan', if: { flags: ['henue_showed'] } },
      { t: `"My affairs are my own, Guard, and I have broken no law tonight."`, who: 'henue', if: { flags: ['henue_refused'] } },
      { t: `"A quiet word, sir. I will see you right tomorrow. Shall we say fifty pounds?"`, who: 'henue', if: { flags: ['henue_bribed'] } },
      { t: `"Tomorrow? You have the look of a man whose tomorrows are all spoken for. Now sit down."`, who: 'dan', if: { flags: ['henue_bribed'] } },
      `{cop} writes down a name and two sums, and Henue loosens his collar.`
    ],
    next: 'K_loop'
  };

  /* ---------- Liam ---------- */

  S.K_x_liam = {
    place: `By the fire`,
    owner: 'liam',
    text: [
      { t: `"You, sir. You have had your hand in that coat since I walked through the door."`, who: 'dan' },
      { t: `"A man is allowed to keep warm, is he not?"`, who: 'liam' },
      { t: `The ringed notice is the only thing in your pocket worth anything tonight. Hand it over and be a witness, strike a bargain and make a friend, or stir the pot and let the Guards chase somebody else.`, who: 'liam', only: ['liam'] }
    ],
    choices: [
      { label: `Hand over the notice and say where you bought the paper.`, effects: { set: { liam_gave_notice: true }, clue: ['C_SAILING'], suspicion: 1, journal: [`Liam bought the last paper from Kevin for a penny. A noon sailing from Danbury to New York was ringed in pencil.`] }, next: 'K_liam_end' },
      { label: `Strike a bargain: the notice in return for being sent home.`, effects: { set: { liam_bargained: true } }, next: 'K_liam_end' },
      { label: `Stir the pot: tell the Guard the stranger by the fire has been lying all night.`, effects: { set: { liam_stirred: true }, journal: [`Liam accused Weston of lying all night.`] }, next: 'K_liam_end' }
    ],
    autoPick: function () { return 2; }
  };

  S.K_liam_end = {
    place: `By the fire`,
    text: [
      `Liam pulls a torn square of newsprint from his pocket and flattens it on the bar.`, 
      { t: `"Noon tomorrow, Danbury to New York. Somebody circled it. I only came by it fair."`, who: 'liam', if: { flags: ['liam_gave_notice'] } },
      { t: `"It was the last paper in town, and the boy had it set aside for somebody. Ask him who."`, who: 'liam', if: { flags: ['liam_gave_notice'] } },
      { t: `"I have something that might be worth your while, sir. Let me walk out of here and you shall have it."`, who: 'liam', if: { flags: ['liam_bargained'] } },
      { t: `"Nobody is going home. Keep your trinkets, and keep your hands where I can see them."`, who: 'dan', if: { flags: ['liam_bargained'] } },
      { t: `"Him, sir. The traveller with the stories. He told us he had never been in this pub, and I do not believe a word of it."`, who: 'liam', if: { flags: ['liam_stirred'] } },
      { t: `"Says the man who bought a newspaper for a penny and is hiding it in his coat."`, who: 'weston', if: { flags: ['liam_stirred'] } },
      { t: `{cop} looks from one to the other and sighs, and writes both names down.` }
    ],
    next: 'K_loop'
  };

  /* ---------- Nicole ---------- */

  S.K_x_nicole = {
    place: `The girls' table`,
    owner: 'nicole',
    text: [
      { t: `"Miss, I do not like the colour of you. Have you something to tell me?"`, who: 'dan', if: { notFlags: ['nicole_told_table'] } },
      { t: `"You said something about voices at the office door. Tell me what you heard."`, who: 'dan', if: { flags: ['nicole_told_table'] } },
      { t: `One voice was gruff and tired. The other was younger, and quieter, and you almost knew it. You did not say that part to anybody. If you say it now, a lot of people in this room will hate you for it.`, who: 'nicole', only: ['nicole'] }
    ],
    choices: [
      { label: `Tell the Guard exactly what you heard: one gruff voice, one young and quiet.`, effects: { set: { nicole_detailed: true }, clue: ['C_VOICES'], suspicion: 1, journal: [`Nicole heard two men at the office door: one gruff, one younger and quieter. They asked if the old man was still in his corner.`] }, next: 'K_nicole_end' },
      { label: `Tell the Guard only that you heard two voices.`, effects: { set: { nicole_vague: true } }, next: 'K_nicole_end' },
      { label: `Say you were mistaken. It was only the wind.`, effects: { set: { nicole_retracted: true } }, next: 'K_nicole_end' }
    ],
    autoPick: function () { return 1; }
  };

  S.K_nicole_end = {
    place: `The girls' table`,
    text: [
      { t: `"A man, gruff and tired, and another, younger and quiet. They asked if the old man was still in his corner."`, who: 'nicole', if: { flags: ['nicole_detailed'] } },
      { t: `"Two men. It must be someone in this house then."`, who: 'dan', if: { flags: ['nicole_detailed'] } },
      { t: `"Two voices. That is all I know."`, who: 'nicole', if: { flags: ['nicole_vague'] } },
      { t: `"It must've been the wind. I am sorry. I frightened myself."`, who: 'nicole', if: { flags: ['nicole_retracted'] } },
      { t: `"Hm. The wind does not usually ask about old men."`, who: 'dan', if: { flags: ['nicole_retracted'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Caitlin ---------- */

  S.K_x_caitlin = {
    place: `The girls' table`,
    owner: 'caitlin',
    text: [
      { t: `"You were the one who looked at Jimbo when I came in. Did you know him?"`, who: 'dan' },
      { t: `"Everyone knew him. He was the loudest man in the room."`, who: 'caitlin' },
      { t: `Yesterday Jimbo told you he meant to have it out with somebody tonight. He made you swear not to tell. He is dead now, and the promise feels very different.`, who: 'caitlin', only: ['caitlin'] }
    ],
    choices: [
      { label: `Tell the Guard that Jimbo meant to confront somebody tonight.`, effects: { set: { caitlin_told: true }, clue: ['C_CONFRONT'], suspicion: 1, journal: [`Jimbo told Caitlin he meant to confront somebody tonight, and looked towards the bar when he said it.`] }, next: 'K_caitlin_end' },
      { label: `Keep your promise and say he told you nothing.`, effects: { set: { caitlin_silent: true } }, next: 'K_caitlin_end' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_caitlin_end = {
    place: `The girls' table`,
    text: [
      { t: `"He told me yesterday he would have it out with somebody. He would not say who, but he looked at the bar when he said it."`, who: 'caitlin', if: { flags: ['caitlin_told'] } },
      { t: `"The bar. That is a short list."`, who: 'dan', if: { flags: ['caitlin_told'] } },
      { t: `"He told me nothing, sir. We nodded, and that was all."`, who: 'caitlin', if: { flags: ['caitlin_silent'] } },
      { t: `{cop} watches her for a while, and Caitlin does not look away.`, if: { flags: ['caitlin_silent'] } }
    ],
    next: 'K_x_caitlin2'
  };

  S.K_x_caitlin2 = {
    place: `The girls' table`,
    owner: 'caitlin',
    text: [
      { t: `"One more thing, miss. You said Henue was too handsome to be allowed. Have you known him long?"`, who: 'dan' },
      { t: `Two months of secret Thursday afternoons, capped off by sixty pounds borrowed from Evan's tin last week—money Henue promised to return by Saturday. Own up to it, and every friend in the room rewrites their opinion of you. Deny it, and you are lying directly to a Guard.`, who: 'caitlin', only: ['caitlin'] }
    ],
    choices: [
      { label: `Say you hardly know him.`, effects: { set: { caitlin_denied_henue: true } }, next: 'K_caitlin2_end' },
      { label: `Admit you have been seeing him, and that you lent him sixty pounds.`, effects: { set: { caitlin_admitted: true }, clue: ['C_HENUE_LOAN'], journal: [`Caitlin has been seeing Henue and lent him sixty pounds from Evan's savings. Abaigh gave him a hundred in the autumn for an investment.`] }, next: 'K_caitlin2_end' },
      { label: `Turn it on the Guard: a woman may admire a man without being questioned for it.`, effects: { set: { caitlin_deflected: true } }, next: 'K_caitlin2_end' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_caitlin2_end = {
    place: `The girls' table`,
    text: [
      { t: `"Hardly at all, Guard. He is a man one admires from a distance."`, who: 'caitlin', if: { flags: ['caitlin_denied_henue'] } },
      { t: `"You were not admiring from a distance earlier. You were practically eating him with your eyes."`, who: 'nicole', if: { flags: ['caitlin_denied_henue'] } },
      { t: `"Every Thursday for two months, Henue and I met down by the quarry, and every single time I let myself be talked into loaning him money I had no business promising in the first place."`, who: 'caitlin', if: { flags: ['caitlin_admitted'] } },
      { t: `"Caitlin! That tin was for the children. How could you?"`, who: 'nicole', if: { flags: ['caitlin_admitted'] } },
      { t: `"Sixty? He took a hundred from me in the autumn for an investment, and I have not seen a penny of it. He is bleeding us all dry, and he looks so well on it."`, who: 'abaigh', if: { flags: ['caitlin_admitted'] } },
      { t: `"It appears he has played the lot of you for fools. I wish I could say I was surprised, but honestly, if you took away his talent for swindling the man would practically cease to exist."`, who: 'dan', if: { flags: ['caitlin_admitted'] } },
      { t: `"A woman may admire a man without an officer writing it in his book."`, who: 'caitlin', if: { flags: ['caitlin_deflected'] } },
      { t: `"She may. And she may be asked why she minds."`, who: 'dan', if: { flags: ['caitlin_deflected'] } },
      { t: `Nicole will not look at her. For the first time tonight there is a gap on the bench between the three friends.`, if: function (d) { return !!(d.flags.caitlin_denied_henue || d.flags.caitlin_admitted); } }
    ],
    next: 'K_loop'
  };

  /* ---------- Julie, Jimbo's wife ---------- */

  S.K_x_wife = {
    place: `The corner seat`,
    owner: 'wife',
    text: [
      { t: `"Missus, I am sorry to ask it. Was he afraid of anybody?"`, who: 'dan' },
      { t: `Two nights ago Jimbo came home and told you he overheard two men conspiring against him. They thought he was drunk, but he had heard every word. Before he could say whose voices he heard, you told him to go to bed.`, who: 'wife', only: ['wife'] }
    ],
    choices: [
      { label: `Tell the Guard what Jimbo said two nights ago.`, effects: { set: { wife_told_nights: true }, clue: ['C_OVERHEARD'], suspicion: 1, journal: [`Two nights ago Jimbo told his wife they thought he was drunk, but he had heard every word of something shady.`] }, next: 'K_wife_end' },
      { label: `Say he was only a grumpy old man who saw plots everywhere.`, effects: { set: { wife_dismissed: true } }, next: 'K_wife_end' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_wife_end = {
    place: `The corner seat`,
    text: [
      { t: `"Two nights ago he said they thought he was drunk, but he heard every word. He would not tell me whose voices he heard."`, who: 'wife', if: { flags: ['wife_told_nights'] } },
      { t: `"Every word of what, missus?"`, who: 'dan', if: { flags: ['wife_told_nights'] } },
      { t: `"Only that it was shady business, and that it began a long time ago."`, who: 'wife', if: { flags: ['wife_told_nights'] } },
      { t: `"He saw plots in everything, sir. For forty years I told him he was inventing ghosts where none existed."`, who: 'wife', if: { flags: ['wife_dismissed'] } },
      { t: `Yet by the end of the night, the only ghost remaining was the one Julie herself would be left to live with.`, if: { flags: ['wife_dismissed'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Paiva ---------- */

  S.K_x_paiva = {
    place: `Behind the bar`,
    owner: 'paiva',
    text: [
      { t: `"Paiva. Cameron says you went through to the back passage before the lights failed."`, who: 'dan' },
      { t: `{cop} has the whole room watching. The passage is where the fuse board hangs. Pick the answer that gives him least to hold.`, who: 'paiva', only: ['paiva'] }
    ],
    choices: [
      { label: `Say you went for a keg and came straight back.`, effects: { set: { paiva_keg: true } }, next: 'K_paiva_end' },
      { label: `Say you were in the passage and saw nobody.`, effects: { set: { paiva_passage: true }, suspicion: 1 }, next: 'K_paiva_end' },
      { label: `Say you do not remember, you were not watching the time.`, effects: { set: { paiva_vague: true } }, next: 'K_paiva_end' }
    ]
  };

  S.K_paiva_end = {
    place: `Behind the bar`,
    text: [
      { t: `"The new one was not going to tap itself. I was back before the dark."`, who: 'paiva', if: { flags: ['paiva_keg'] } },
      { t: `"In the passage, sir. I saw nobody. I heard the thunder and that was all."`, who: 'paiva', if: { flags: ['paiva_passage'] } },
      { t: `"I could not tell you the minute, sir. I was tired, and thinking of my bed."`, who: 'paiva', if: { flags: ['paiva_vague'] } },
      { t: `"And the fuse board is in that passage, Paiva. You did not touch it?"`, who: 'dan', if: { flags: ['paiva_passage'], clues: ['C_FUSE'] } },
      { t: `"No, sir. Never."`, who: 'paiva', if: { flags: ['paiva_passage'], clues: ['C_FUSE'] } },
      { t: `{cop} studies him for a long moment, and then writes it in his book.` }
    ],
    next: 'K_loop'
  };

  /* ---------- The second blackout ---------- */

  S.K_storm2 = {
    place: `The King's Head`,
    owner: 'paiva',
    text: [
      `Dan snaps his notebook shut and gathers the room with a look.`,
      { t: `"Right. I want every one of you to stay exactly where you are, and I want to know who among you was not in this room when the first light failed."`, who: 'dan' },
      `The thunder breaks overhead before he can say more, and this time the whole street goes dark with it. This is the storm nobody planned for, or at least that's what someone wants you to think.`,
      { t: `In the dark, with the thunder rolling, nobody can see your hands. The revolver is where Simon always keeps it, an arm's length away. Dan is three paces from you. The door is twenty paces off. Decide. Shoot dan or risk getting caught.`, who: 'paiva', only: ['paiva'] }
    ],
    choices: [
      { label: `Draw the revolver and shoot Dan.`, effects: { set: { paiva_shot: true } }, next: 'K_dan_down' },
      { label: `Hold your nerve and stay where you are.`, effects: { set: { paiva_calm: true } }, next: 'K_calm' }
    ],
    // He fires only once the pressure is too much; a quiet room leaves him still.
    autoPick: function (d) { return pressure(d) >= 4 ? 0 : 1; }
  };

  /* ---------- Dan is shot ---------- */

  S.K_dan_down = {
    place: `The King's Head`,
    onEnter: [{ lead: 'drumm', journal: [`Dan was shot dead in a second blackout. Drumm is the only Guard left.`] }],
    text: [
      `A crack, louder than the thunder. Somebody screams. When the lights come back, Dan's body lies lifeless on the ground.`,
      { t: `"Dan? Dan? Oh God. Nobody move! Nobody move, do you hear me?"`, who: 'drumm' },
      `Drumm is twenty-four years old and has been on the force for six weeks. He is the only Guard in the room now, and every face has turned to him. He begins to question whether he can trust the people around him.`,
      { t: `Dan always said, facts first. So start with what you know. The lights failed before the thunder tonight, and it was not the storm that pulled that fuse.`, who: 'drumm', only: ['drumm'] },
      { t: `Dan is dead and his blood is on your hands. Your hands are steady, and that frightens you more than the shot did. The revolver is already back where Simon keeps it.`, who: 'paiva', only: ['paiva'], if: { flags: ['paiva_shot'] } }
    ],
    next: 'K_drumm_lead'
  };

  S.K_drumm_lead = {
    place: `The King's Head`,
    onEnter: { setActions: 3 },
    text: [
      { t: `"That fuse was put back by a hand, not tripped by a storm. Somebody in this room went to that passage tonight."`, who: 'drumm' },
      { t: `"Nobody is leaving. I will find out who did this, even if it takes until morning."`, who: 'drumm' }
    ],
    next: 'K_drumm_command'
  };

  /* ---------- Drumm takes command ---------- */

  S.K_drumm_command = {
    place: `The King's Head`,
    owner: 'drumm',
    text: [
      `Nobody speaks. Dan's cap lies upside down next to his body. Outside the storm is easing, and the nearest barracks is a mile off in the dark.`,
      { t: `You are the only Guard in the room and every face is on you. You can lock the room down and be hard, send somebody running for help and wait, or admit you are out of your depth and ask the people in front of you to help. Whatever you choose, they will remember how you started.`, who: 'drumm', only: ['drumm'] }
    ],
    choices: [
      { label: `Lock the doors and keep every one of them in the room.`, effects: { set: { drumm_firm: true }, journal: [`Drumm locked the doors and refused to let anyone leave.`] }, next: 'K_command_end' },
      { label: `Send Kevin running to the barracks for help.`, effects: { set: { drumm_sent_help: true }, setActions: 4, journal: [`Drumm sent Kevin to the barracks, and used the extra time to question the room.`] }, next: 'K_command_end' },
      { label: `Admit you are out of your depth and ask the room for help.`, effects: { set: { drumm_asked_help: true }, journal: [`Drumm admitted he was out of his depth, and asked the room to help him.`] }, next: 'K_command_end' }
    ],
    autoPick: function () { return 2; }
  };

  // Honesty loosens tongues: anyone who held back may speak when a frightened young Guard asks plainly.
  S.K_command_end = {
    place: `The King's Head`,
    onEnter: [
      { if: function (d) { return !!(d.flags.drumm_asked_help && d.flags.cameron_silent); }, set: { cameron_told: true }, clue: ['C_PAIVA_OUT'], journal: [`Cameron admitted he saw Paiva go to the back passage before the lights failed.`] },
      { if: function (d) { return !!(d.flags.drumm_asked_help && d.flags.nicole_retracted); }, set: { nicole_detailed: true }, clue: ['C_VOICES'], journal: [`Nicole took back her retraction: two men at the office door, one gruff, one young and quiet.`] }
    ],
    text: [
      { t: `"Nobody leaves. Not you, not you, and certainly not you. I will have the truth of this before the road opens."`, who: 'drumm', if: { flags: ['drumm_firm'] } },
      { t: `The room goes very quiet.`, if: { flags: ['drumm_firm'] } },
      { t: `"Kevin, run to the barracks and tell them an officer is dead. Tell them to come at once."`, who: 'drumm', if: { flags: ['drumm_sent_help'] } },
      { t: `Kevin runs out into the rain, and the door bangs shut behind him.`, if: { flags: ['drumm_sent_help'] } },
      { t: `"Listen up. I am not Dan. I do not know what he would do. But two men are dead, and I think some of you know more than you have said."`, who: 'drumm', if: { flags: ['drumm_asked_help'] } },
      { t: `Nicole goes pale and looks at her hands. Cameron stops smiling for the first time all night.`, if: function (d) { return !!(d.flags.drumm_asked_help && (d.flags.cameron_silent || d.flags.nicole_retracted)); } },
      { t: `"There were two of them at the office door, sir. I said it was the wind. It was not the wind."`, who: 'nicole', if: function (d) { return !!(d.flags.drumm_asked_help && d.flags.nicole_retracted); } },
      { t: `"Paiva went through to the back before the lights failed. I should have said before."`, who: 'cameron', if: function (d) { return !!(d.flags.drumm_asked_help && d.flags.cameron_silent); } }
    ],
    next: 'K_loop'
  };

  S.K_x_bar_route = {
    route: [
      { if: { flags: ['paiva_shot'] }, next: 'K_x_gun2' },
      { next: 'K_x_bar' }
    ]
  };

  /* ---------- Drumm's share of the hub ---------- */

  S.K_x_gun2 = {
    place: `Behind the bar`,
    owner: 'drumm',
    ownerVisible: true,
    onEnter: { clue: ['C_GUN2'], journal: [`The revolver under the bar now has two spent chambers.`] },
    text: [
      `Drumm crosses to the bar with his heart in his throat. The revolver sits in its holster beside the till. He breaks it open: four loaded, two spent.`,
      { t: `Whoever fired it last has wiped it clean, and the smell of powder is fresh.`, if: { flags: ['simon_wiped_gun'] } },
      { t: `"Two spent. One for Jimbo, and one for Dan."`, who: 'drumm' },
      { t: `"I fired nothing tonight, sir. Nothing at all. Anyone could have reached that holster in the dark."`, who: 'simon' },
      { t: `He is right, and that is the trouble. Take the gun away, or leave it where it is and see who looks at it.`, who: 'drumm', only: ['drumm'] }
    ],
    choices: [
      { label: `Bag the revolver and keep it on you.`, effects: { set: { drumm_bagged_gun: true } }, next: 'K_gun2_end' },
      { label: `Leave it in its holster and watch who looks at it.`, effects: { set: { drumm_watched_gun: true } }, next: 'K_gun2_end' }
    ]
  };

  S.K_gun2_end = {
    place: `Behind the bar`,
    text: [
      `Drumm wraps the revolver in his handkerchief and pushes it deep into his coat. Nobody breathes.`,
      { t: `Drumm folds his arms and watches the bar. He doesn't see anyone eye the holster as he had hoped they would.`, if: { flags: ['drumm_watched_gun'] } }
    ],
    next: 'K_loop'
  };

  S.K_x_notebook = {
    place: `Beside the bar`,
    onEnter: { clue: ['C_ROBBERY'], journal: [`Dan's notebook: the 1927 robbery report says Simon never fired his revolver. Whitmore had a son, name unknown, about seven when he vanished.`] },
    text: [
      `Drumm kneels by Dan and, with a silent apology, opens the notebook Dan will never read from again.`,
      `The last pages show a detailed scribble. Simon, 1927 robbery: never fired. Ask why one chamber is spent. Below it: Whitmore had a son, name unknown, about seven when he vanished.`,
      { t: `"He knew. Dan knew there was something wrong with that gun before any of us."`, who: 'drumm' }
    ],
    next: 'K_loop'
  };

  S.K_x_drummq = {
    place: `The King's Head`,
    owner: 'drumm',
    text: [
      { t: `"I want to know who went through that door to the back passage tonight, and I want the truth."`, who: 'drumm' },
      { t: `Ask it in front of everyone and you may frighten the room into talking, or into silence. Take people one at a time behind the bar and you get more, but slower, and every minute gives whoever did this time to think.`, who: 'drumm', only: ['drumm'] }
    ],
    choices: [
      { label: `Ask the whole room, plainly and loudly.`, effects: { set: { drummq_loud: true }, clue: ['C_PAIVA_OUT'], journal: [`Asked in front of everyone, Cameron admitted Paiva went through to the back passage before the lights failed.`] }, next: 'K_drummq_end' },
      { label: `Take people aside, one at a time.`, effects: { set: { drummq_quiet: true }, clue: ['C_PAIVA_OUT', 'C_VOICES'], journal: [`Questioned alone, Cameron saw Paiva go to the back passage, and Nicole heard a gruff voice and a young quiet one at the office door.`] }, next: 'K_drummq_end' }
    ],
    autoPick: function () { return 1; }
  };

  S.K_drummq_end = {
    place: `The King's Head`,
    text: [
      { t: `"Paiva did. A few minutes before the lights failed. I thought nothing of it, God forgive me."`, who: 'cameron', if: { flags: ['drummq_loud'] } },
      { t: `"A keg, sir. I was back in a minute."`, who: 'paiva', if: { flags: ['drummq_loud'] } },
      { t: `Simon stares at the floor and says nothing at all.`, if: { flags: ['drummq_loud'] } },
      { t: `"Paiva went through, behind the bar. I did not think a thing of it until now."`, who: 'cameron', if: { flags: ['drummq_quiet'] } },
      { t: `"Two men, at the office door. One gruff, one younger and quiet. They asked if the old man was still in his corner."`, who: 'nicole', if: { flags: ['drummq_quiet'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- Henue steps in ---------- */

  S.K_henue_stand = {
    place: `The King's Head`,
    owner: 'henue',
    text: [
      `Henue pushes back his chair and rises, one hand on his lapel, as though the whole room had been waiting for him all night.`,
      { t: `"Officer, I am a man of means and I dislike a mystery. There is a great deal of money in this room, and it has a way of improving honest memories."`, who: 'henue' },
      { t: `You have never met a problem money could not move, and you have not had the money for a year. Two pounds in your pocket, and a hundred of Abaigh's money that you called an investment and lost at the card table within a week. A reward would loosen tongues and make you look useful, but only if the bluff is large enough. A quiet word with the officer might get you home. Or, for once, you could keep out of it.`, who: 'henue', only: ['henue'] }
    ],
    choices: [
      { label: `Lay fifty pounds on the bar as a reward for the truth.`, effects: { set: { henue_reward: true }, journal: [`Henue put fifty pounds on the bar as a reward for the truth.`] }, next: 'K_henue_stand_end' },
      { label: `Slip the Guard a note: let me go home and there is twenty in it.`, effects: { set: { henue_bribed_cop: true } }, next: 'K_henue_stand_end' },
      { label: `For once, keep your wallet shut.`, effects: { set: { henue_quiet: true } }, next: 'K_henue_stand_end' }
    ],
    autoPick: function () { return 0; }
  };

  // Fifty pounds loosens anyone who held something back.
  S.K_henue_stand_end = {
    place: `The King's Head`,
    onEnter: [
      { if: function (d) { return !!(d.flags.henue_reward && d.flags.kevin_silent2); }, set: { kevin_gave_letter: true }, clue: ['C_LETTER', 'C_PHOTO', 'C_ARGUMENT'], journal: [`Tempted by the reward, Kevin handed over Arthur's undelivered letter and the photograph of Arthur outside the pub with Simon behind him.`] },
      { if: function (d) { return !!(d.flags.henue_reward && d.flags.cameron_silent); }, set: { cameron_told: true }, clue: ['C_PAIVA_OUT'], journal: [`Tempted by the reward, Cameron admitted Paiva went to the back passage before the lights failed.`] }
    ],
    text: [
      { t: `"Fifty pounds in notes, to whoever can put the right name in the officer's book. Memories improve wonderfully for fifty pounds."`, who: 'henue', if: { flags: ['henue_reward'] } },
      { t: `"Put that away, sir. This is a murder, not an auction."`, who: 'dan', if: { flags: ['henue_reward'] } },
      { t: `The notes are thinner than they first looked, and Abaigh notices. She studies the pile, then Henue, and for the first time tonight she is not smiling.`, if: { flags: ['henue_reward'] } },
      { t: `"Fifty pounds. Henue, where does a man in your position come by fifty pounds?"`, who: 'abaigh', if: { flags: ['henue_reward'] } },
      { t: `"Fifty pounds, is it? Well. I may remember a good deal more than I said."`, who: 'kevin', if: function (d) { return !!(d.flags.henue_reward && d.flags.kevin_silent2); } },
      { t: `Kevin takes a sealed letter and a clipping from his coat and puts them into the Guard's hand.`, if: function (d) { return !!(d.flags.henue_reward && d.flags.kevin_silent2); } },
      { t: `"Now that you put it that way, I do recall Paiva going through to the back before the lights failed."`, who: 'cameron', if: function (d) { return !!(d.flags.henue_reward && d.flags.cameron_silent); } },
      { t: `"A word, Officer, in private. There is twenty pounds in it for a man who can see me home."`, who: 'henue', if: { flags: ['henue_bribed_cop'] } },
      { t: `"Twenty pounds will buy you a night in the cells. Now sit down."`, who: 'dan', if: { flags: ['henue_bribed_cop'] } },
      { t: `Henue sits back down and, for once in his life, says nothing. The room is a little unnerved by it.`, if: { flags: ['henue_quiet'] } }
    ],
    next: 'K_loop'
  };

  /* ---------- The room holds, and Drumm speaks up ---------- */

  S.K_calm = {
    place: `The King's Head`,
    text: [
      `The thunder rolls on and the dark holds. Then the lights come back, and nothing has happened.`,
      { t: `Your hands are cold. The revolver is where it was, and you did not reach for it. It is not over, but for now it has not begun.`, who: 'paiva', only: ['paiva'] },
      { t: `"Where was I? Ah yes, I remember now."`, who: 'dan' }
    ],
    next: 'K_drumm_notice'
  };

  S.K_drumm_notice = {
    place: `The King's Head`,
    onEnter: { lead: 'drumm' },
    text: [
      { t: `"Sir, may I ask something?"`, who: 'drumm' },
      { t: `"Go on, lad."`, who: 'dan' },
      { t: `"Tonight the lights failed before the thunder, and came back in the middle of it. A storm cuts the power, sir. Does it switch it on again at once?"`, who: 'drumm' },
      `Dan ponders. For the first time tonight he looks at the door to the back passage instead of at the room.`,
      { t: `"Who among you went through that door tonight?"`, who: 'dan' }
    ],
    next: 'K_back_to_dan'
  };

  S.K_back_to_dan = {
    onEnter: { lead: 'dan' },
    route: [{ next: 'K_finale' }]
  };

  /* ---------- Simon tries to put it on somebody else ---------- */

  S.K_frame = {
    place: `The King's Head`,
    owner: 'simon',
    text: [
      `{cop} has the whole room's attention, and nobody is looking at the coats on the pegs by the door.`,
      { t: `You still have the powder-stained rag from the gun sitting right there in your apron. Fortunately, all you need is a stranger who looks the part. Liam—carrying a torn notice and wearing a coat far too fine for his pocket—is practically begging to be framed.`, who: 'simon', only: ['simon'] }
    ],
    choices: [
      { label: `Slip the powder-stained bar rag into Liam's coat by the door.`, effects: { set: { simon_framed_liam: true } }, next: 'K_loop' },
      { label: `Leave it. Nobody will look at you.`, effects: { set: { simon_no_frame: true } }, next: 'K_loop' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_x_coats = {
    place: `By the door`,
    onEnter: [
      { clue: ['C_BROKE'], journal: [`Henue's coat holds three pawn tickets and a tailor's final demand. He is broke.`] },
      { if: { flags: ['simon_framed_liam'] }, clue: ['C_RAG', 'C_FRAME'], journal: [`A powder-stained rag was found in Liam's coat.`] }
    ],
    text: [
      `The coats hang on pegs by the door, still wet from the rain. {cop} goes through them one at a time.`,
      `The best-cut coat in the room is Henue's. In its pockets are three pawn tickets, a tailor's final demand, and eleven shillings.`,
      { t: `"A fine coat with a pawnbroker's pockets. He has been buying those rounds on borrowed money."`, who: 'dan' },
      { t: `In the pocket of Liam's good coat is a rag, stiff with oil and smelling of powder.`, if: { flags: ['simon_framed_liam'] } },
      { t: `"A rag smelling of powder, in a customer's coat. That needs explaining."`, who: 'dan', if: { flags: ['simon_framed_liam'] } }
    ],
    next: 'K_coats_route'
  };

  S.K_coats_route = {
    route: [
      { if: { flags: ['simon_framed_liam'] }, next: 'K_liam_rag' },
      { next: 'K_loop' }
    ]
  };

  S.K_liam_rag = {
    place: `By the door`,
    owner: 'liam',
    text: [
      { t: `"Liam. A rag in your coat, smelling of powder. Explain it."`, who: 'dan' },
      { t: `You have never touched that rag. Somebody put it there, and it was somebody who walked behind that bar tonight. You can say so, lose your temper, or turn your pockets out and hope the Guard believes a troublemaker.`, who: 'liam', only: ['liam'] }
    ],
    choices: [
      { label: `Say whoever works behind that bar must have planted it.`, effects: { set: { liam_said_planted: true }, journal: [`Liam says the rag was planted by someone who works behind the bar.`] }, next: 'K_rag_end' },
      { label: `Lose your temper and tell the Guard what he can do with his rag.`, effects: { set: { liam_raged: true } }, next: 'K_rag_end' },
      { label: `Turn out your pockets and hand over the torn notice.`, effects: { set: { liam_turned_out: true }, clue: ['C_SAILING'], journal: [`Liam emptied his pockets: nothing but a torn newspaper notice for a noon sailing to New York.`] }, next: 'K_rag_end' }
    ],
    autoPick: function () { return 1; }
  };

  S.K_rag_end = {
    place: `By the door`,
    text: [
      { t: `"Somebody put it there, sir. Somebody who can reach behind that bar without being noticed."`, who: 'liam', if: { flags: ['liam_said_planted'] } },
      { t: `"Sounds like something a guilty man would say. It's also a thing an innocent man would say."`, who: 'dan', if: { flags: ['liam_said_planted'] } },
      { t: `"You can take your rag and your notebook and the pair of you can go jump in a dry lake!"`, who: 'liam', if: { flags: ['liam_raged'] } },
      { t: `"Temper, lad. It does you no favours."`, who: 'dan', if: { flags: ['liam_raged'] } },
      { t: `"Everything I own, sir. A torn bit of newsprint, and nothing else."`, who: 'liam', if: { flags: ['liam_turned_out'] } },
      `{cop} looks from Liam to the bar, and for a long moment does not write anything down.`
    ],
    next: 'K_loop'
  };
})();
