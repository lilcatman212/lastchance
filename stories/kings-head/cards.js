(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // Drafts for the multiplayer role cards. `secret` is shown only to the player who holds the role.
  var face = { x: 0.5, y: 0.17, z: 1.5 };

  G.cards = {
    abaigh: {
      face: face, title: 'Rich, extravagant, and not telling.',
      personality: ['Generous and theatrical.', 'Deflects questions about money with a laugh.'],
      voice: 'Warm, grand and a little too loud.',
      wants: 'To enjoy a night away from the children and keep her family\'s past buried.',
      fears: 'That people learn how the family fortune was made.',
      ties: ['Nicole and Caitlin: friends for years', 'Henue: you gave him a hundred pounds in the autumn for an investment and have heard nothing since'],
      tips: ['Buy a round when the mood turns.', 'Change the subject when money comes up.'],
      secret: 'Your father was one of the men in Arthur Whitmore\'s arrangement, and your family\'s money came from it.'
    },
    nicole: {
      face: face, title: 'Nervous, curious, sees too much.',
      personality: ['Jumps at noises and asks the questions others avoid.', 'Brave in short bursts.'],
      voice: 'Quick and breathless.',
      wants: 'A good night out, and to feel safe.',
      fears: 'The dark, and being the one who spoke up.',
      ties: ['Abaigh and Caitlin: oldest friends'],
      tips: ['Let your fear show before you let your courage show.'],
      secret: 'You overheard something about Jimbo earlier tonight and have told nobody.'
    },
    caitlin: {
      face: face, title: 'Hard to approach, loyal once you have.',
      personality: ['Direct and unimpressed by charm.', 'Protective of her friends.'],
      voice: 'Low, flat and exact.',
      wants: 'To keep her friends out of trouble.',
      fears: 'Being made to speak before she is ready.',
      ties: ['Abaigh and Nicole: closest friends'],
      tips: ['Say less than you know.'],
      secret: 'You know Jimbo meant to confront somebody tonight, and you have been secretly seeing Henue on Thursdays and lent him sixty pounds from your husband\'s tin.'
    },
    cameron: {
      face: face, title: 'The bartender who cannot take anything seriously.',
      personality: ['Jokes through every awkward moment.', 'Notices more than he lets on.'],
      voice: 'Easy, teasing, quick.',
      wants: 'A quiet shift and a laugh.',
      fears: 'Being the one the police look at.',
      ties: ['Paiva: the other bartender', 'Simon: his employer'],
      tips: ['Keep joking until the moment it genuinely stops being funny.'],
      secret: 'You know where Simon keeps the revolver behind the bar, and you saw Paiva leave shortly before the lights went out.'
    },
    jimbo: {
      face: face, title: 'The old man everybody ignores.',
      personality: ['Grumpy and distrustful.', 'Has been right for twenty years and nobody believed him.'],
      voice: 'Gravelly and complaining.',
      wants: 'For somebody to finally listen.',
      fears: 'Being proved right too late.',
      ties: ['His wife: the only one who steadies him', 'Simon: knows he lied about 1914'],
      tips: ['Mutter your suspicions where others can hear them.'],
      secret: 'Two nights ago you overheard Simon and Paiva talking about the ledger while pretending to sleep.'
    },
    wife: {
      face: face, title: 'The gentle one who keeps Jimbo in line.',
      personality: ['Warm and patient.', 'Worried for her husband.'],
      voice: 'Soft and kind.',
      wants: 'To get Jimbo home safely.',
      fears: 'What he has been keeping from her.',
      ties: ['Jimbo: forty years married'],
      tips: ['Treat his suspicions kindly, even when you doubt them.'],
      secret: 'Jimbo said something shady was going on, and you have an envelope he asked you to keep.'
    },
    paiva: {
      face: face, title: 'The quiet bartender with somewhere else to be.',
      personality: ['Reserved and impatient.', 'Hides his nerves behind tiredness.'],
      voice: 'Short, polite, distant.',
      wants: 'To leave on tomorrow\'s ship with the ledger.',
      fears: 'Being stopped before he reaches the boat.',
      ties: ['Simon: his employer and his partner in this', 'Cameron: the other bartender'],
      tips: ['Stay quiet. Your impatience is your cover.'],
      secret: 'You and Simon have been planning to silence Jimbo, but you mean to take the whole ledger, leave Simon with nothing, and take the earliest ship tomorrow morning.'
    },
    kevin: {
      face: face, title: 'He knows everyone and everyone knows him.',
      personality: ['Chatty and watchful.', 'Keeps old clippings and old guilt.'],
      voice: 'Quick, friendly, a seller\'s patter.',
      wants: 'To sell his last paper and get out of the rain.',
      fears: 'Saying the one thing that unlocks the past.',
      ties: ['Jimbo: an old regular', 'Simon: saw him with Arthur in 1914'],
      tips: ['Let people underestimate you.'],
      secret: 'As a boy you carried Susan\'s letter to Arthur in 1912, and you still hold Arthur\'s undelivered reply. Susan is Simon\'s wife.'
    },
    dan: {
      face: face, title: 'Wants the facts and his supper.',
      personality: ['Methodical and dry.', 'Impatient with guesswork.'],
      voice: 'Level, official.',
      wants: 'Cold facts and a quick close.',
      fears: 'An open file that follows him home.',
      ties: ['Drumm: his new partner'],
      tips: ['Ask for facts, not opinions.'],
      secret: 'You were a young constable in 1914 and knew Arthur Whitmore had a son, but never learned his name.'
    },
    drumm: {
      face: face, title: 'New on the force and seeing it fresh.',
      personality: ['Keen and earnest.', 'Sometimes confidently wrong.'],
      voice: 'Bright, a little formal.',
      wants: 'To prove he belongs.',
      fears: 'Getting it wrong in front of Dan.',
      ties: ['Dan: his senior partner'],
      tips: ['Ask the question nobody else thought to ask.'],
      secret: 'You noticed something about the room that Dan overlooked, and you are not sure it matters.'
    },
    henue: {
      face: face, title: 'Looks like money. Is broke.',
      personality: ['Charming, generous and careless with other people\'s cash.', 'Thinks everything and everyone can be bought, because it is how he survives.'],
      voice: 'Smooth, amused, a little too loud.',
      wants: 'To keep the party going and nobody finding out.',
      fears: 'The tab coming due, and everyone in the room finding out he has nothing.',
      ties: ['Abaigh: gave him a hundred pounds in the autumn for an "investment" he lost gambling', 'Caitlin: sees him on Thursdays and gave him sixty', 'Simon: the final demand for the room upstairs'],
      tips: ['Buy a round before anybody asks who is paying.', 'The more it costs, the larger you smile.'],
      secret: 'You are penniless. Your envelope is a final demand from Simon, you owe Jimbo two hundred pounds, and half the room has lent you money without knowing it. Abaigh\'s hundred, which you called an investment, went on the cards in a week.'
    },
    liam: {
      face: face, title: 'The troublemaker.',
      personality: ['Cheeky and acquisitive.', 'Looks for the angle in everything.'],
      voice: 'Cocky and quick.',
      wants: 'To come out ahead.',
      fears: 'Being caught with something he should not have.',
      ties: ['Weston: tonight\'s conversation partner', 'Kevin: the newsboy he haggled with'],
      tips: ['Boast about money. Scoff at sentiment.'],
      secret: 'You bargained Kevin down for the last paper of the night and tore a notice out of it.'
    },
    weston: {
      face: face, title: 'The traveller who has not been here before. Or so he says.',
      personality: ['Polished and measured.', 'Turns every question back on the asker.'],
      voice: 'Calm, cultured, a storyteller\'s pace.',
      wants: 'To learn what happened to his father.',
      fears: 'That the answer is worse than not knowing.',
      ties: ['Simon, Kevin and Jimbo: all knew his father'],
      tips: ['Tell travel stories that circle the real one.'],
      secret: 'You are Arthur Whitmore\'s son, and you fled this town as a seven-year-old. What you do with that tonight is your choice.'
    },
    simon: {
      face: face, title: 'The owner, with a call on hold and a secret in the cellar of his past.',
      personality: ['Harassed and proud.', 'A man guarding his reputation.'],
      voice: 'Gruff, hospitable, defensive when pressed.',
      wants: 'To keep the ledger and his name.',
      fears: 'The old suspicion returning.',
      ties: ['Paiva: bartender, and more than that', 'Jimbo: the man who knows too much'],
      tips: ['Complain about the distributor to explain why you are distracted.'],
      secret: 'You discovered Arthur and your wife were having an affair, so you attacked Arthur in a fit of rage. Your wife raised Paiva, but you kicked her out after discovering the affair. You employ Paiva to make yourself feel like a good man. You took the ledger from Arthur\'s desk after he vanished, you believe you killed him, and you and Paiva have decided Jimbo must be silenced. You are ready to put it on somebody else.'
    }
  };
})();
