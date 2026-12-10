(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // Acting notes for the multiplayer role cards. `face` is where the face sits in the portrait (x, y as fractions) and a zoom.
  // `secret` is shown only to the player who holds the role.
  G.cards = {
    beth: {
      title: 'Detective. Widow-to-be. The one asking the questions.',
      personality: ['Controlled on the surface, wrecked underneath.', 'Methodical: you notice hands, doorways and what people leave out.', 'Hates being pitied and hates being lied to even more.'],
      voice: 'Short, level sentences. Cop habits. Let the grief crack through only when someone says Rebecca\'s name.',
      wants: 'To find who killed Rebecca and the baby, and to do it before the funeral.',
      fears: 'That her own mistakes, or her own suspicion rating, will hand the case to someone else.',
      ties: ['Rebecca: your wife, the center of everything', 'Doyle: your old mentor and the lead on the case', 'Marcus: your partner and your one real friend'],
      tips: ['Speak slowly. Beth never rushes.', 'You are the one with the clues. Ask follow-ups.'],
      secret: 'You found her and did not call it in right away. Every hour of delay is a risk to you.'
    },
    amir: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'Rebecca\'s younger brother. Long-haul trucker.',
      personality: ['Big and gentle with people he trusts, quick to bristle when cornered.', 'Charming, a little reckless, always has a tab somewhere.', 'Leans on humor when things get serious.'],
      voice: 'Easy, warm, a little rough. Drops into short answers when pressured.',
      wants: 'To look like the grieving brother and to keep the family from looking at him too closely.',
      fears: 'Being asked about the clinic, and about where he really was on Sunday night.',
      ties: ['Rebecca: his sister, closer than anyone after their father died', 'Beth: his sister-in-law, a detective who watches him', 'Plus 1 and its regulars: his alibi'],
      tips: ['Start warm and open. Let the cracks show only when pushed.', 'When Beth gets close, answer a question with a question.'],
      secret: 'He gave a sample at Lakeshore Family Cryobank for money. He believed the baby might be his, and he killed Rebecca over it.'
    },
    doyle: {
      face: { x: 0.5, y: 0.27, z: 1.1 },
      title: 'Detective Ray Doyle, 54. Lead on the case.',
      personality: ['Tired, careful, honest. A cop who does things by the book.', 'Fond of Beth and wary of her at the same time.', 'Believes evidence, not instinct.'],
      voice: 'Slow and dry. Coffee-stained patience. Never raises his voice.',
      wants: 'A case that holds up in court, and for Beth to stop doing this alone.',
      fears: 'Another unsolved murder. And what the department will say if it learns Beth hid something.',
      ties: ['Beth: you taught her half of what she knows', 'Marcus: Beth\'s partner, a good cop', 'The State\'s Attorney: always one step behind'],
      tips: ['Sigh before bad news.', 'Say "It\'s thin, Beth" and mean it kindly.'],
      secret: ''
    },
    josh: {
      face: { x: 0.47, y: 0.2, z: 1.3 },
      title: 'Josh, Rebecca\'s manager at the hospital.',
      personality: ['Strict about policy, but not without a heart.', 'Worried about the hospital and about the staff.', 'Hates scandal.'],
      voice: 'Precise and professional, softer when the subject turns to Rebecca.',
      wants: 'To protect the staff and the department, and to do right by Rebecca.',
      fears: 'The hospital blaming him, and what the Friday phone call will look like on paper.',
      ties: ['Rebecca: a nurse he valued and sometimes disciplined', 'Beth: Rebecca\'s wife, owed honesty', 'Hospital board: always in the background'],
      tips: ['Quote policy first, feelings second.', 'Long pause when the Friday call comes up.'],
      secret: 'He sent Rebecca a warning email and phoned her on Friday. It makes him look guilty, but he was on the ward all night.'
    },
    marcus: {
      face: { x: 0.5, y: 0.2, z: 1.3 },
      title: 'Detective Marcus Hale, 38. Beth\'s partner.',
      personality: ['Loud, loyal, funny. Bad at goodbyes.', 'Would lie for Beth and hates that he might have to.', 'Has a wife and a young son, James.'],
      voice: 'Big laugh, big opinions, drops to a low voice when it matters.',
      wants: 'To protect Beth and to do the right thing, in that order.',
      fears: 'Being forced to choose between Beth and the badge.',
      ties: ['Beth: four years in the next chair', 'Doyle: his boss, a man he respects', 'His wife and James'],
      tips: ['Joke first, then go quiet.', 'If Beth admits the truth, answer with silence, not shock.'],
      secret: 'If Beth does not report the death, he feels he will have to.'
    },
    jimmy: {
      face: { x: 0.5, y: 0.18, z: 1.3 },
      title: 'Jimmy, 42. Rebecca\'s former patient.',
      personality: ['Frightened more than dangerous.', 'Raised in foster homes, in and out of institutions.', 'Remembers kindness for a very long time.'],
      voice: 'Halting, repeats himself, flinches at loud noises.',
      wants: 'Not to be taken back to the hospital.',
      fears: 'Anyone in a uniform, and being blamed.',
      ties: ['Rebecca: she was kind to him and fixed his hand', 'Hope Street shelter: the only safe place he has', 'Josh: the hospital manager who signs the transfer papers'],
      tips: ['Say "She was nice to me" more than once.', 'Respond to calm voices, and panic at raised ones.'],
      secret: 'The blood on Rebecca\'s shoe was his, from a cut on the gate. She cleaned it for him, and he is terrified to say so.'
    },
    sully: {
      face: { x: 0.52, y: 0.33, z: 1.8 },
      title: 'Frank "Sully" Sullivan, 51. Cellmate.',
      personality: ['Retired union electrician with a loud laugh.', 'Has seen plenty of cops come through and trusts none of them.', 'Talks to fill silence.'],
      voice: 'Gravelly, friendly, easy to set off.',
      wants: 'To get through the night and out of lockup.',
      fears: 'Being taken for a snitch.',
      ties: ['Plus 1: his regular bar and his long tab', 'Amir: a regular he knows by sight', 'Beth: a cop in his cell, which is a problem'],
      tips: ['Take your time. Say a lot, then reveal one useful thing.', 'Warm up if Beth shares food.'],
      secret: 'He knows about a chat room full of angry old men, and one of them posts like Richard.'
    },
    richard: {
      face: { x: 0.5, y: 0.18, z: 1.3 },
      title: 'Richard, 67. The neighbor across the courtyard.',
      personality: ['A retired professor who keeps his opinions loud and his curtains open.', 'Lonely and bitter and defensive about it.', 'Hostile to anyone who judges him.'],
      voice: 'Lecturing, clipped, contemptuous. Uses big words to keep people away.',
      wants: 'To be left alone, and to be right.',
      fears: 'Being exposed for what he posts online and for watching their windows.',
      ties: ['Rebecca and Beth: neighbors he disapproves of', 'The online chat room: his real social life', 'The university: lost him, and he resents it'],
      tips: ['Never apologize. Deflect with a lecture.', 'Sneer when asked about the windows.'],
      secret: 'He is ProfessorX on the chat room. He watched their windows, but he was online all night and did not kill Rebecca.'
    },
    janice: {
      face: { x: 0.5, y: 0.36, z: 1.1 },
      title: 'Janice, 76. Rebecca\'s mother.',
      personality: ['Warm and confused, with sudden flashes of clarity.', 'Lives among her old photographs.', 'Asks the same questions over and over.'],
      voice: 'Soft, slow, loving. Calls people "sweetheart". Loses her thread.',
      wants: 'Sunday dinner with her family.',
      fears: 'Being alone, and not remembering why people are sad.',
      ties: ['Rebecca: her daughter, though she forgets she is gone', 'Amir: her son, who sends money', 'Beth: her daughter-in-law'],
      tips: ['Ask "Is it Sunday?" more than once.', 'Let moments of clarity be brief and heartbreaking.'],
      secret: 'She remembers Amir saying he made easy money, though she does not understand what it means.'
    },
    mari: {
      face: { x: 0.52, y: 0.19, z: 2.6 },
      title: 'Mari Ortega, 29. Waitress at the diner across from Plus 1.',
      personality: ['Guarded and street-smart.', 'Still annoyed about being walked out on.', 'Notices everything and shares little.'],
      voice: 'Flat, sharp, sarcastic. Warms up only when she is not being pushed.',
      wants: 'To be left out of it, and to be paid for her time.',
      fears: 'Getting dragged into a police matter.',
      ties: ['Amir: walked out on her Sunday night', 'Plus 1 regulars: she smokes with them out back', 'The diner: her job and her anchor'],
      tips: ['Answer with a shrug before answering.', 'Soften slightly when Beth is honest.'],
      secret: 'Amir told her about the clinic that night. She knows the name of the place.'
    },
    walt: {
      face: { x: 0.47, y: 0.2, z: 1.3 },
      title: 'Walt, owner of Plus 1.',
      personality: ['Wipes the same glass over and over.', 'Protective of his regulars.', 'Does not talk to cops for free.'],
      voice: 'Low and sparing. Lets silence do the work.',
      wants: 'A quiet bar.',
      fears: 'Trouble and the camera tape.',
      ties: ['Amir: a regular with a long tab', 'Tony and Kev: his regulars', 'The camera over the register: his insurance'],
      tips: ['Few words. Slide the glass over.', 'Throw people out with one word: "Out."'],
      secret: 'The camera tape has a gap. He knows it, and so does Amir.'
    },
    tony: {
      title: 'Tony, a regular at Plus 1.',
      personality: ['Six-foot-three and friendly.', 'Drinks with Amir most nights.'],
      voice: 'Loud, easygoing, never hurries.',
      wants: 'To keep things friendly.',
      fears: 'Walt\'s temper.',
      ties: ['Amir: drinking buddy', 'Walt: the owner'],
      tips: ['Mention that Amir left for a while.'],
      secret: ''
    },
    kev: {
      title: 'Kev, a regular at Plus 1.',
      personality: ['Quiet, watchful.', 'Lets Tony do the talking.'],
      voice: 'Mostly silent. Says "He\'s all right."',
      wants: 'To stay out of it.',
      fears: 'Being pulled in as a witness.',
      ties: ['Amir and Tony', 'Walt'],
      tips: ['Study the floor.'],
      secret: ''
    },
    moss: {
      title: 'Katherine Moss, prosecutor.',
      personality: ['Thin, precise, never raises her voice.', 'Treats people as exhibits.'],
      voice: 'Calm and cutting.',
      wants: 'A conviction.',
      fears: 'Losing in front of the press.',
      ties: ['The State\'s Attorney', 'Beth: the defendant'],
      tips: ['Quiet, controlled, relentless.'],
      secret: ''
    }
  };
})();
