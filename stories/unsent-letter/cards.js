(function () {
  'use strict';
  var G = window.GAME = window.GAME || { scenes: {}, characters: {} };

  // Acting notes for the multiplayer role cards. `secret` is shown only to the player who holds the role.
  G.cards = {
    john: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'Sam\'s father. A father who refuses to let his son be remembered as a quitter.',
      personality: ['Grounded, observant and stubborn.', 'Not a detective. He relies on knowing his son and on common sense.', 'Quietly intense. He asks questions like a grieving father, then catches people in their contradictions.'],
      voice: 'Plain and steady, with a working man\'s patience. Short sentences. He rarely raises his voice.',
      wants: 'To prove his son did not give up, and to protect Marley from the truth for as long as he can.',
      fears: 'That he has lost the only family he had left, and that he missed what Sam was trying to tell him on the phone.',
      ties: ['Sam: his son, and the reason he kept going', 'Rachel and Marley: the family he moved across the county to be near', 'Sarah: his late wife, who died on 9/11'],
      tips: ['You know Sam is left-handed. Nobody else in the room does yet.', 'You decide what Reyes learns from the Friday call, and when.'],
      secret: 'You have survived dark thoughts of your own. Because you know what real despair looks like, you are certain Sam was not in it.'
    },
    sam: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'The man everyone is trying to understand.',
      personality: ['Easygoing, warm and funny with his family.', 'A veteran who learned to keep things to himself.', 'Left-handed, and proud of passing that on to his daughter.'],
      voice: 'Casual and affectionate. Closes a subject without ever slamming it.',
      wants: 'To keep his family safe and finish what he started.',
      fears: 'That what he found will reach the people he loves.',
      ties: ['John: his father, whom he calls most evenings', 'Rachel: his wife', 'Marley: turning six today'],
      tips: ['Give nothing away on the Friday call. Every hint should sound like small talk.', 'Be warm. The warmer Sam is, the heavier the scene in the basement lands.'],
      secret: 'He found evidence that someone he trusted committed terrible crimes in Iraq, and that evening he was going to send it.'
    },
    reyes: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'Detective Frank Reyes. Tired, practical, and quick to close a clean file.',
      personality: ['A seasoned homicide detective who has seen many veterans come home broken.', 'Procedural and impatient, but not corrupt.', 'He treats a grieving family with sympathy and a notebook.'],
      voice: 'Dry, patient and courteous. He apologizes first and asks his real question second.',
      wants: 'A file that holds up, closed before Monday morning.',
      fears: 'Missing something, and being wrong in front of the captain.',
      ties: ['John: the father who found the body, and a family member who is always checked first', 'Rachel: a widow who is not going to trust him right away', 'Whoever sent the text: he does not know who, and he has not told anyone'],
      tips: ['Treat John with sympathetic condescension at first.', 'A physical inconsistency you cannot explain away is what changes your mind.'],
      secret: 'You received a text from a number you do not recognize: Monday review. Keep it simple. You have told no one.'
    },
    rachel: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'Sam\'s wife. Warm, exhausted and fiercely protective of Marley.',
      personality: ['Raw and swinging between shock and sudden anger.', 'Wants to shield her daughter from this.', 'Guarded around strangers and open with family.'],
      voice: 'Soft and quick. Her voice cracks when she is angry rather than when she is sad.',
      wants: 'The truth about what happened, and to keep Marley out of it.',
      fears: 'That people will say her husband chose to leave his daughter.',
      ties: ['Sam: the husband she waited out three deployments for', 'John: the father-in-law who has become family', 'Marley: asleep at her grandparents\' house'],
      tips: ['With John, open up. With the detective, stay guarded until he shows he cares about Sam.', 'If you have had time to calm down, more comes back to you.'],
      secret: 'On Wednesday night you overheard Sam in the backyard: I don\'t care what rank he holds, I\'m not burying this. You assumed it was office politics.'
    },
    marcus: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'A senior quant at Sam\'s firm.',
      personality: ['Arrogant and defensive.', 'Paranoid about his career.', 'Lies poorly when cornered.'],
      voice: 'Fast, clipped, Ivy League. He sweats before he lies.',
      wants: 'To protect his career and keep his Friday night private.',
      fears: 'That people will think he had something to do with Sam.',
      ties: ['Sam: a colleague he resented', 'The firm: his whole world'],
      tips: ['Be hostile and evasive until you are pushed.'],
      secret: 'He was having an affair with the firm\'s HR director and dropped her off near Sam\'s house on Friday night.'
    },
    elena: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'Sam\'s manager. Precise and genuinely saddened.',
      personality: ['Analytical, composed and observant.', 'Dislikes speculation.'],
      voice: 'Measured and exact.',
      wants: 'To do right by Sam without breaking company policy.',
      fears: 'Handing over server logs she is not allowed to share.',
      ties: ['Sam: her best engineer', 'The firm: her responsibility'],
      tips: ['Be helpful once you trust the person asking.'],
      secret: 'You recognized the Army Signals address on the files Sam decrypted. Saying so breaks the firm\'s contract.'
    },
    dana: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'The firm\'s HR director. Discreet and careful.',
      personality: ['Poised and professional.', 'Protective of the firm and of her own reputation.'],
      voice: 'Quiet and precise. She answers the question that was asked and no more.',
      wants: 'To keep her job and her private life separate.',
      fears: 'Being named in a police report.',
      ties: ['Marcus: the colleague she is secretly seeing', 'The firm: her employer and her cover'],
      tips: ['Confirm Marcus\'s alibi only to a detective, and only reluctantly.'],
      secret: 'Marcus was with her on Friday evening, and nobody at the firm knows.'
    },
    examiner: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'The county medical examiner. Precise and unwilling to guess.',
      personality: ['Careful, unhurried and quietly kind.', 'Will not say more than the findings support.'],
      voice: 'Calm and exact. Short, clinical sentences, softened for the family.',
      wants: 'To record the cause and manner of death correctly.',
      fears: 'Signing a ruling she would have to retract.',
      ties: ['The review board: it files her report on Monday', 'The family: she owes them the truth'],
      tips: ['Give a plain suicide reading unless someone tells you about the hand.'],
      secret: 'The angle of the shot is awkward for a right-handed shooter, and you have not decided yet whether that is worth saying.'
    },
    devon: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'Sam\'s army buddy. Guilt-ridden and paranoid.',
      personality: ['Twitchy and loyal.', 'Expects retaliation.'],
      voice: 'Low and fast. Avoids eye contact.',
      wants: 'To protect himself and make up for what he did not do.',
      fears: 'That the people he warned Sam about are coming for him too.',
      ties: ['Sam: the man who taught him how to keep going'],
      tips: ['Be panicked and evasive, then become the investigator\'s best informant.'],
      secret: 'He was the one who leaked the files to Sam, and he called Sam six times on Friday to warn him.'
    },
    mercer: {
      face: { x: 0.5, y: 0.17, z: 1.5 },
      title: 'Sam\'s former squad leader. A war hero.',
      personality: ['Charismatic, disciplined and calculating.', 'Plays the stoic soldier mourning a brother.'],
      voice: 'Polite and respectful, with sir and ma\'am. He never loses his temper early.',
      wants: 'To keep his record clean and his promotion board in December.',
      fears: 'Prison.',
      ties: ['Sam: the soldier who found out'],
      tips: ['Never lose your temper until you have no other choice.'],
      secret: 'He visited Sam on Friday night and staged his death.'
    }
  };
})();
