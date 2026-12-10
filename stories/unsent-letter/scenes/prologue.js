(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };
  var S = G.scenes;

  /* ---------- Friday evening: the phone call ---------- */

  S.U_call = {
    place: `John's apartment, Yonkers`,
    owner: 'john',
    ownerVisible: true,
    onEnter: {
      meet: ['sam'],
      journal: [`Friday, November 6, 2009. Sam called at ten past six about Marley's birthday party.`]
    },
    text: [
      `Friday, November 6, 2009. Ten past six and the light is already going. John sits on the edge of the couch in his work boots, a sandwich untouched on the table, when his phone lights up: SAM.`,
      `His son calls most evenings around now, usually from the car, usually with a small voice shouting in the background. Tonight the line is quiet.`,
      { t: `"Hey, Dad. You eaten?"`, who: 'sam' },
      { t: `"Eating is a strong word. There's a sandwich with my name on it."`, who: 'john' },
      { t: `"Come over early tomorrow, then. Rachel wants the folding tables up before the neighbors' kids show. Marley turns six at noon and she has the whole day scheduled."`, who: 'sam' },
      { t: `"Six. I swear she was four last week."`, who: 'john' },
      { t: `"Tell her that. She wrote her own invitations, you know. Left-handed, every letter facing the wrong way. She gets that from me. I'm the one who got the crayon cramps."`, who: 'sam' },
      { t: `"Your mother spent a whole week trying to make you switch. The teacher gave up before she did."`, who: 'john' },
      { t: `"Mom would have loved all of this."`, who: 'sam' },
      `For a moment neither of them says anything. Sarah has been gone eight years and the silence still has her shape.`,
      { t: `"I sent Rachel and Marley to her folks' tonight so I can finish the decorations in peace. And I have a file I need to get through before the weekend. Something I should have dealt with years ago."`, who: 'sam' },
      { t: `"A work file? On a Friday night?"`, who: 'john' },
      { t: `"Not exactly work. Don't worry about it. Oh, and a buddy might stop by later, so if the porch light is on, that's why."`, who: 'sam' },
      `John almost asks which buddy. Sam has a way of closing a subject without ever slamming it.`
    ],
    choices: [
      { label: `Offer to drive over and help him tonight.`, effects: { set: { offered_help: true } }, next: 'U_call_end' },
      { label: `Ask what is really bothering him.`, effects: { set: { asked_sam: true } }, next: 'U_call_end' },
      { label: `Tell him you will be there at nine.`, next: 'U_call_end' }
    ]
  };

  S.U_call_end = {
    place: `John's apartment, Yonkers`,
    onEnter: {
      journalPrivate: {
        john: [
          `Sam said Marley writes with her left hand, "like me." Sam is left-handed, and always has been.`,
          `Sam said he had a file to finish tonight, something he should have dealt with years ago, and that it was not exactly work.`,
          `Sam said a buddy might stop by later. He did not say who.`
        ]
      }
    },
    text: [
      { t: `"No. Stay put, Dad. I mean it, I've got this."`, who: 'sam', if: { flags: ['offered_help'] } },
      { t: `"Sorry. Long week. I'll see you in the morning."`, who: 'sam', if: { flags: ['offered_help'] } },
      { t: `"Nothing a long night and a pot of coffee won't fix."`, who: 'sam', if: { flags: ['asked_sam'] } },
      { t: `"Nine is perfect. Bring the long extension cord."`, who: 'sam', if: { notFlags: ['offered_help', 'asked_sam'] } },
      { t: `"Love you, Dad."`, who: 'sam' },
      { t: `"Love you too, kid."`, who: 'john' },
      `The line goes quiet. The call lasted eleven minutes. John sets the phone face down on the table and finally picks up the sandwich.`,
      { t: `Later he will play the call back like a tape: the crayon, the file, the buddy. Right now it is only a phone call.`, only: ['john'] }
    ],
    next: 'U_wake'
  };

  /* ---------- Saturday morning ---------- */

  S.U_wake = {
    place: `John's apartment, Yonkers`,
    onEnter: { setTime: 1790 },
    text: [
      `Saturday, November 7. Ten minutes to six and John is awake before the alarm, staring at a ceiling he has not painted in four years.`,
      `There is nothing to explain it. No missed calls, no messages. Only a weight under his ribs, the same one that woke him the morning of September 11th, eight years ago.`,
      `He tries his son's number, just to hear it ring. It goes straight to voicemail.`,
      { t: `"You've reached Sam. Leave it and I'll call you back."`, who: 'sam' },
      `Sam is asleep on the couch with the phone on silent, John tells himself. He puts a thermos of coffee and a box of streamers on the passenger seat anyway. Nine o'clock can turn into seven.`
    ],
    next: 'U_arrive'
  };

  S.U_arrive = {
    place: `Hawthorne Road, Westchester`,
    onEnter: { setTime: 1840 },
    text: [
      `Six-forty. The maples along Hawthorne Road have gone the color of rust and brass, and frost is still thick on the lawns.`,
      `Sam's car sits in the driveway. Rachel's is gone, as it should be. The porch light is on.`,
      `John lets himself in with the spare key. Half-inflated balloons sag in the hallway and a banner lies unhung on the floor: HAPPY 6TH MARLEY.`,
      `Light climbs the basement stairs. Sam's office. John calls his name twice.`,
      { t: `"Sam? Buddy, you down there?"`, who: 'john' },
      `Nobody answers. He goes down.`
    ],
    next: 'U_found'
  };

  S.U_found = {
    place: `Sam's basement office`,
    owner: 'john',
    ownerVisible: true,
    text: [
      `Sam is in the desk chair, slumped to one side, and for one second John's mind refuses to name what it is looking at.`,
      `A pistol rests in his right hand. The desk lamp lies on its side, still burning. A single sheet of paper sits on the blotter.`,
      `John does not need to check for a pulse. He checks anyway. The skin at his son's neck is cold.`,
      `It is 6:52 in the morning. Nobody on earth knows yet except the man standing in this room.`,
      `Sam spent six years in places where one stray fingerprint could ruin an operation. He taught John that much over the phone once: touch nothing, think first.`,
      `John's hands are shaking. There is a phone in his pocket and a room in front of him that will never be this untouched again.`
    ],
    choices: [
      { label: `Call 911 right now.`, next: 'U_callin' },
      { label: `Look at the room before anyone else touches it.`, effects: { set: { looked_first: true } }, next: 'U_hub' }
    ]
  };

  S.U_callin = {
    place: `Sam's front yard`,
    onEnter: { advance: 12 },
    text: [
      { t: `John does not remember dialing. He remembers a woman's voice telling him to stay on the line, and himself saying his son's address twice, and then the cold on the front steps where he sits down because his legs stop working.`, if: { notFlags: ['looked_first'] } },
      { t: `John climbs the stairs with the room fixed in his head and makes the call from the front steps. The dispatcher tells him to stay on the line. He gives the address twice and does not leave the porch.`, if: { flags: ['looked_first'] } },
      `A patrol car arrives in eight minutes. A second car follows. By the time the unmarked sedan turns onto Hawthorne Road, the maples are throwing long shadows across a yard full of police.`
    ],
    next: 'U_reyes_arrives'
  };
})();
