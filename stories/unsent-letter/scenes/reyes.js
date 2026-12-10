(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  /* ---------- Reyes arrives ---------- */

  S.U_reyes_arrives = {
    place: `Sam's front yard`,
    onEnter: [
      { advance: 35, meet: ['reyes'], set: { reyes_arrived: true } },
      { if: { notFlags: ['looked_first'] }, lead: 'reyes' },
      { if: { flags: ['looked_first'] }, set: { scene_sealed: true } }
    ],
    text: [
      { t: `From this point the story follows Detective Reyes. John Miller is a witness, and he will keep his own secrets.`, if: { lead: 'reyes' } },
      `Detective Frank Reyes of the Westchester County Police is forty-nine, tired in the way of men who sleep in their cars on stakeouts, and good at his job in the unglamorous way of men who read the paperwork.`,
      { t: `"Mr. Miller? Detective Reyes. I'm very sorry for your loss."`, who: 'reyes' },
      { t: `He takes in the older man on the steps: work boots, a thermos, a box of birthday streamers still on the porch rail. Three minutes later he is in the basement doorway looking at a veteran, a handwritten note and a gun, and what he thinks is the same thing he has thought a dozen times before.`, if: { notFlags: ['looked_first'] } },
      { t: `Reyes stays in the basement doorway longer than the patrol officers did. John has told him a little already, and Reyes has not written any of it down.`, if: { flags: ['looked_first'] } },
      { t: `Reyes's phone buzzes against his hip. A text from a number he does not recognize reads: Monday review. Keep it simple. He does not answer it, and he does not delete it either.`, only: ['reyes'] },
      { t: `"I need to ask you some questions, Mr. Miller. It's routine. It's what we do for any family."`, who: 'reyes' }
    ],
    next: 'U_q1'
  };

  /* ---------- Questioning John ---------- */

  S.U_q1 = {
    place: `Sam's front yard`,
    owner: 'john',
    onEnter: [
      { if: { flags: ['touched_note'] }, suspicion: 1 },
      { if: { flags: ['touched_button'] }, suspicion: 1 }
    ],
    text: [
      `Reyes sits John down on the porch step and takes out a notebook he does not open.`,
      { t: `"Start with when you got here, and how you got in."`, who: 'reyes' },
      `John knows what the question is really asking. There is no alibi in an empty apartment and a locked car. There is only the time on the clock when he stepped through the door.`
    ],
    choices: [
      { label: `Tell it straight: the spare key, about 6:40.`, next: 'U_q2' },
      { label: `Shade it: say you got there around seven.`, effects: { suspicion: 2, set: { lied_timeline: true } }, next: 'U_q2' },
      { label: `Snap at him: your son is dead and he wants a timeline.`, effects: { suspicion: 1 }, next: 'U_q2' }
    ]
  };

  S.U_q2 = {
    place: `Sam's front yard`,
    owner: 'john',
    text: [
      `Reyes writes one line and underlines nothing.`,
      { t: `"When did you last talk to your son?"`, who: 'reyes' },
      `John's phone has the answer in its call log: eleven minutes on Friday, ten past six. Sam's phone has no call log at all. John is the only person left who knows what was said.`
    ],
    choices: [
      { label: `Tell him about Friday's call, including the crayon, the file and the buddy.`, effects: { set: { told_hints: true }, clue: ['C_FILE', 'C_BUDDY'] }, next: 'U_q_route' },
      { label: `Walk him through what you found in the basement.`, requires: { flags: ['looked_first'] }, effects: { suspicion: -1 }, next: 'U_q_route' },
      { label: `Tell him you spoke Friday evening and Sam sounded fine.`, effects: { set: { told_call: true } }, next: 'U_q_route' },
      { label: `Say you have not spoken to Sam since Wednesday.`, effects: { suspicion: 2, set: { lied_call: true } }, next: 'U_q_route' }
    ]
  };

  S.U_q_route = {
    route: [
      { if: function (d) { return d.suspicion >= G.config.suspectAt; }, next: 'U_suspect' },
      { if: { flags: ['looked_first'] }, next: 'U_stay_lead' },
      { next: 'U_sent_home' }
    ]
  };

  /* ---------- The three ways the lead changes hands ---------- */

  S.U_suspect = {
    place: `Sam's front yard`,
    onEnter: [
      { lead: 'reyes', advance: 40, set: { suspects_john: true, scene_sealed: false } },
      { journal: [`Detective Reyes took John in to finish his statement. It looks like he suspects him.`] }
    ],
    text: [
      { t: `From here the story follows Detective Reyes. He now suspects the man on the steps.`, if: { flags: ['looked_first'] } },
      `Reyes closes the notebook he never wrote in. The father found the body, was alone with it for ten minutes before anyone else, and cannot keep his story in one piece. It is not much. Families are always the first thing you check.`,
      { t: `"I'm going to ask you to come down to the station and finish this statement, Mr. Miller. It's standard."`, who: 'reyes' },
      { t: `"Standard."`, who: 'john' },
      `John goes with him. At the station he is given a paper cup of coffee and a chair, and the door closes with the kind of click that is meant to sound like a courtesy. Reyes goes back to the house alone.`
    ],
    next: 'U_loop'
  };

  S.U_sent_home = {
    place: `Sam's front yard`,
    onEnter: { advance: 10 },
    text: [
      `Reyes puts the notebook away. He has what he needs from the father and nothing he can hold against him.`,
      { t: `"Go home, Mr. Miller. Get some rest. We'll call you if we need you."`, who: 'reyes' },
      `John drives away from his son's house at the speed limit. In the rearview mirror a man in a long coat walks back toward the basement door.`,
      { t: `At the first red light he realizes he never mentioned the file or the buddy. He does not turn around.`, only: ['john'], if: { notFlags: ['told_hints'] } },
      `The investigation is Reyes's now. He is alone with it.`
    ],
    next: 'U_loop'
  };

  S.U_stay_lead = {
    place: `Sam's front yard`,
    onEnter: { advance: 20, set: { scene_sealed: true } },
    text: [
      `Reyes has been writing for a while now, which is the opposite of what it was at the start.`,
      { t: `"You did right calling it in without disturbing more than you had to, Mr. Miller. I'll take the house from here. Stay close and stay reachable."`, who: 'reyes' },
      `A patrol officer strings yellow tape across the porch. A second officer starts a list of every item in the basement.`,
      { t: `Reyes's phone buzzes. A text from a number he does not recognize reads: Monday review. Keep it simple. He puts it away without reading it twice.`, only: ['reyes'] }
    ],
    next: 'U_loop'
  };

  S.U_second_guess = {
    place: `Westchester County Police headquarters, interview room`,
    owner: 'john',
    text: [
      `Reyes comes back into the interview room with a clear evidence bag in one hand and a manila folder under the other arm. He does not sit down.`,
      `In the bag is a torn black wool button. The folder holds a photograph of a handwritten note with a violent line dragged off the edge of the page.`,
      { t: `"Mr. Miller, I need you to look at something and tell me if it means anything to you."`, who: 'reyes' },
      `He lays the evidence on the table where John can see it. The old suspicion is still there in the room, but it has company now: the possibility that he got this wrong.`,
      { t: `"Your son's gun was in his right hand. Was your son right-handed, Mr. Miller?"`, who: 'reyes' },
      `John could tell him everything Sam said on the phone. Or he could give Reyes a single true fact and keep the rest.`
    ],
    choices: [
      { label: `Tell him everything Sam said: the crayon, the file and the buddy.`, effects: { set: { second_guess: true, told_hints: true, suspects_john: false }, clue: ['C_HAND', 'C_FILE', 'C_BUDDY'] }, next: 'U_second_after' },
      { label: `Tell him only that Sam was left-handed.`, effects: { set: { second_guess: true, suspects_john: false }, clue: ['C_HAND'] }, next: 'U_second_after' },
      { label: `Tell him nothing. You do not trust him yet.`, effects: { set: { second_guess: true } }, next: 'U_second_after' }
    ]
  };

  S.U_second_after = {
    place: `Westchester County Police headquarters, interview room`,
    onEnter: { advance: 20 },
    text: [
      { t: `Reyes is very quiet for a long moment. He picks the photograph of the note back up and holds it at a different angle.`, if: { flags: ['told_hints'] } },
      { t: `Reyes looks at the photograph of the note for a long time, then at the bag with the torn button in it. He has been wrong in his career maybe four times. It never feels like anything at first.`, if: { notFlags: ['told_hints'], flags: ['suspects_john'] } },
      { t: `Reyes says nothing for a moment. The suspicion he walked in with does not leave the room, but it loosens, the way a knot loosens before it comes apart.`, if: { notFlags: ['told_hints', 'suspects_john'] } },
      { t: `"You can go home, Mr. Miller. I may call you again."`, who: 'reyes' },
      { t: `On the drive back to a house that is no longer his son's, John does not know whether he just saved the case or buried it.`, only: ['john'] }
    ],
    next: 'U_loop'
  };
})();
