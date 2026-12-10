(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  S.U_rachel_arrives = {
    place: `Sam's front yard`,
    onEnter: [
      { atHour: 9, meet: ['rachel'], set: { rachel_arrived: true } }
    ],
    text: [
      `Nine o'clock. A silver minivan turns in at the corner of Hawthorne Road and stops hard at the curb, one wheel up on the grass.`,
      `Rachel is out of the car before the engine stops. She left Marley with her parents and drove back alone, early, because Sam was not answering his phone, and now she is walking across a lawn toward a house with police tape across the porch.`,
      { t: `"Where's my husband? Where is Sam?"`, who: 'rachel' }
    ],
    next: 'U_rachel_route'
  };

  S.U_rachel_route = {
    route: [
      { if: { lead: 'john' }, next: 'U_rachel_john' },
      { next: 'U_rachel_reyes' }
    ]
  };

  /* ---------- Rachel and her father-in-law ---------- */

  S.U_rachel_john = {
    place: `Sam's front yard`,
    owner: 'john',
    ownerVisible: true,
    text: [
      { t: `John crosses the grass and meets her halfway, the way he has met a lot of people halfway in his life.`, if: { flags: ['rachel_told'] } },
      { t: `John was always going to be the one to tell her. He crosses the grass and meets her halfway, and she reads it off his face before he says a word.`, if: { notFlags: ['rachel_told'] } },
      { t: `She has had an hour to turn the news over, and it has settled into something she can hold. Her eyes are red and her voice is steady.`, if: { flags: ['rachel_calm'] } },
      { t: `"Wednesday night. I'd forgotten it until I was on the road. Sam was out in the backyard on his phone, and he thought I was asleep. He said, I don't care what rank he holds, I'm not burying this. I thought it was the firm. I thought it was office politics."`, who: 'rachel', if: { flags: ['rachel_calm'] } },
      { t: `"There were other things too, John. He changed his insurance last month and updated his will. He's been sleeping in the basement all week. Do you think he knew?"`, who: 'rachel', if: { flags: ['rachel_calm'] } },
      { t: `She sags against him and the sound she makes is not a word. It is the sound of a woman discovering what the weight in her chest was all week.`, if: { notFlags: ['rachel_calm'] } }
    ],
    choices: [
      { label: `Hold her and let her cry.`, requires: { notFlags: ['rachel_calm'] }, effects: { set: { rachel_shocked: true } }, next: 'U_rachel_end' },
      { label: `Ask her gently what Sam said this week.`, requires: { notFlags: ['rachel_calm'] }, effects: { set: { rachel_pressed: true } }, next: 'U_rachel_end' }
    ],
    next: 'U_rachel_end',
    // With time to steady herself, Rachel hands over what she remembered.
    onEnter: [{ if: { flags: ['rachel_calm'] }, clue: ['C_QUOTE'], journal: [`Rachel remembered that on Wednesday night she overheard Sam on the phone in the backyard: "I don't care what rank he holds, I'm not burying this."`, `Rachel says Sam updated his will and his insurance last month and slept in the basement all week.`] }]
  };

  /* ---------- Rachel and the detective ---------- */

  S.U_rachel_reyes = {
    place: `Sam's front yard`,
    owner: 'reyes',
    ownerVisible: true,
    onEnter: { meet: ['rachel'] },
    text: [
      `Reyes crosses the lawn to her with his hands where she can see them. She has never seen him before and he knows exactly what he looks like to her: a stranger in a long coat walking out of her husband's house.`,
      { t: `"Mrs. Miller? I'm Detective Reyes, Westchester County. I'm very sorry. I need to ask if we can talk."`, who: 'reyes' },
      { t: `"I want to see him. Is he in there? Why won't anybody tell me anything?"`, who: 'rachel' },
      `He has to tell her. He has to tell her before she sees the tape and the cars and works it out for herself, and he has about ten seconds to decide how.`
    ],
    choices: [
      { label: `Start with Marley's birthday party.`, effects: { trust: { rachel: 2 } }, next: 'U_rachel_reyes_open' },
      { label: `Ask the standard questions: sleep, mood, money, guns in the house.`, effects: { trust: { rachel: -1 } }, next: 'U_rachel_reyes_cold' }
    ]
  };

  S.U_rachel_reyes_open = {
    place: `Sam's front yard`,
    onEnter: [
      { clue: ['C_QUOTE'], journal: [`Rachel told Reyes that on Wednesday night she overheard Sam in the backyard on his phone: "I don't care what rank he holds, I'm not burying this."`] },
      { journal: [`Rachel says Sam updated his will and insurance last month, slept in the basement all week, and hugged Marley for a very long time on Friday.`] }
    ],
    text: [
      `He tells her first, plainly, and he tells her that what he is going to ask her next is not about blame. Her knees go and he catches her by the elbow. She does not pull away.`,
      { t: `"He was so excited about the party. He was going to make pancakes. He spent an hour on a banner I told him to stop making."`, who: 'rachel' },
      `Something in Reyes loosens when she says that. It is not what a woman says about a man she thinks was planning to leave.`,
      { t: `"Wednesday night, in the backyard. I thought I was asleep. He said, I don't care what rank he holds, I'm not burying this. I thought it was office politics."`, who: 'rachel' },
      { t: `"And the rest, Mrs. Miller? I'd like to hear all of it. Even the things that look strange."`, who: 'reyes' },
      { t: `"He updated his will and his life insurance last month. He's been sleeping in the basement all week. On Friday he held Marley so long she told him to stop."`, who: 'rachel' },
      `A tired detective would hear a man putting his affairs in order. Reyes hears it too. But he has also heard a woman who spent an hour describing pancakes.`
    ],
    next: 'U_rachel_end'
  };

  S.U_rachel_reyes_cold = {
    place: `Sam's front yard`,
    onEnter: { journal: [`Rachel was guarded with Reyes. She said Sam updated his will and insurance last month and slept in the basement all week.`] },
    text: [
      `He tells her as gently as the words allow, and then he asks what he is trained to ask. Did her husband sleep? Had his mood changed? Was there money trouble? Were there guns in the house?`,
      { t: `"Why are you asking me that? You're asking if he did it to himself."`, who: 'rachel' },
      { t: `"I ask every family these questions, Mrs. Miller."`, who: 'reyes' },
      { t: `"He updated his will and his insurance last month. He's been sleeping in the basement all week. Is that what you wanted? Is that what you were hoping I'd say?"`, who: 'rachel' },
      `She wipes her eyes with the heel of her hand and does not say anything more. To a tired detective it sounds like a woman describing a man putting his affairs in order. It sounds like a confirmation. She sees the thought arrive on his face.`,
      { t: `"I want John. Where is John? I'm not saying another word to you."`, who: 'rachel' }
    ],
    next: 'U_rachel_end'
  };

  S.U_rachel_end = {
    place: `Sam's front yard`,
    onEnter: { advance: 15 },
    text: [
      { t: `Rachel's grief takes the shape of a woman who is not ready to be examined. John stays with her on the lawn a long time, saying nothing, the two of them looking at the same house.`, if: { lead: 'john', flags: ['rachel_shocked'] } },
      { t: `Rachel stiffens when John asks about the week before. She holds up a hand and he stops. Whatever she remembers, it is not coming today.`, if: { lead: 'john', flags: ['rachel_pressed'] } },
      { t: `She has given up everything she can for today. The rest will have to come later, in a kitchen, from a woman who has had time to breathe.`, if: { lead: 'reyes' } },
      `By ten o'clock the house on Hawthorne Road has been taped off. A white van is parked at the curb. Somewhere across the county a captain is putting Monday's agenda in order.`
    ],
    next: 'U_gate'
  };

  S.U_gate = {
    place: `Hawthorne Road, Westchester`,
    onEnter: { set: { map_open: true } },
    text: [
      `Saturday morning is not over, and neither is anything else. The medical examiner is due Sunday afternoon. The review is Monday at nine.`,
      `The evidence is on the table, and so is everything that is not.`
    ],
    next: 'U_map'
  };

  S.U_tbc = {
    place: `Hawthorne Road, Westchester`,
    text: [
      `To be continued. The rest of the investigation, the firm, the soldiers and the man who came to the side door, is still being written.`
    ],
    recap: true,
    ending: 'The case stays open',
    end: true
  };
})();
