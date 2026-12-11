(function () {
  'use strict';

  // Multiplayer only: what the deciding character says aloud once an option is picked. Keyed by scene id and option label.
  window.GAME = window.GAME || { scenes: {}, characters: {} };
  window.GAME.choiceLines = {
    [`K_travel|Say the rain drove you in off the road.`]: [`Nothing grand. The weather turned and this was the nearest door.`, `A man learns to take shelter where he finds it.`],
    [`K_travel|Ask, lightly, how long Simon has owned the place.`]: [`Tell me, has the landlord had this house long?`, `It has the look of a place that has been in one family for ages.`],
    [`K_travel|Say nothing and look into your glass.`]: [`Some questions are better left for another night.`, `I only came for a drink and a fire.`],

    [`K_voices|Whisper it to Caitlin and nobody else.`]: [`Caitlin, a word. Quietly.`, `I heard something earlier and I do not know what to make of it.`],
    [`K_voices|Say it out loud to the whole table.`]: [`I have to tell you both. I heard voices behind the office door.`, `They were talking about Jimbo, and I do not like it.`],
    [`K_voices|Keep it to yourself.`]: [`It is nothing. I am being foolish.`, `Pass me that drink and let us talk about something else.`],

    [`K_rain|Tell Paiva quietly that the paper is gone, and who has it.`]: [`Paiva, a word. That paper you wanted, I am sorry.`, `The young man by the fire has it. He drove a hard bargain.`],
    [`K_rain|Ask Liam to hand the paper back at the price he paid.`]: [`Sir, a word about that paper of mine.`, `I will pay you back every penny, if you will give it up.`],
    [`K_rain|Say nothing. It is only a newspaper.`]: [`Ah, let it go. A paper is a paper.`, `Warm yourself, Kevin. The night is long.`],

    [`K_paper|Tear out the ringed notice and pocket it.`]: [`Hmm. Now this is a curious little notice.`, `A man should always keep a good bargain.`],
    [`K_paper|Keep the paper folded in your coat.`]: [`I will hold on to this, thank you.`, `I paid for it fair and square.`],
    [`K_paper|Leave the paper on the bar for anyone to take.`]: [`There, read it if you like. I have finished.`, `Yesterday's news is free to anybody who wants it.`],

    [`K_hub|Examine Jimbo and his seat.`]: [`Start with the dead man.`, `Let us see what Jimbo carried.`],
    [`K_hub|Look at the revolver under the bar.`]: [`I want a look at whatever the landlord keeps behind that bar.`, `Let me see the gun under the bar.`],
    [`K_hub|Search the office and the back passage.`]: [`The office first, then the passage.`, `I want to know what is behind that back door.`],
    [`K_hub|Question Cameron.`]: [`Cameron. A word, and no jokes.`, `You were behind the bar. Let us talk about that.`],
    [`K_hub|Question Kevin.`]: [`Kevin, come here. You see more of this town than most.`, `I have a few questions about the old days.`],
    [`K_hub|Question Weston.`]: [`You, sir, by the fire. A word.`, `A man who has been everywhere should have a good tale for this.`],
    [`K_hub|Question Simon.`]: [`Simon, it is your house. Account for yourself.`, `Landlord, step over here.`],
    [`K_hub|Question Abaigh.`]: [`Abaigh, a word about money, if you please.`, `Money has a way of turning up in this sort of thing.`],
    [`K_hub|Question Henue.`]: [`Henue, you have been very free with your purse tonight.`, `Step over here, sir, and bring your coat.`],
    [`K_hub|Question Liam.`]: [`You there, with the good coat and the hard bargains.`, `Young man, over here, hands in the light.`],
    [`K_hub|Question Nicole.`]: [`Miss Nicole, a quiet word, if you can manage it.`, `I would like a few minutes with the nervous one.`],
    [`K_hub|Question Caitlin.`]: [`Caitlin. You knew the dead man, I think.`, `Come here, miss, and tell me what you saw.`],
    [`K_hub|Question Julie.`]: [`Missus, forgive me. I have to ask a few things.`, `Sit with me a moment, and take your time.`],
    [`K_hub|Question Paiva.`]: [`Paiva. Cameron tells me something I would like to hear from you.`, `Come away from the bar a moment.`],

    [`K_envelope|Give the Guard the envelope.`]: [`Here, Guard. He gave me this and told me to keep it.`, `I did not know what to do with it, and I still do not.`],
    [`K_envelope|Keep it for now. You do not trust anyone yet.`]: [`He gave me nothing, Guard. Nothing I can think of.`, `I am in no state to think.`],

    [`K_x_bar|Press Simon: the robbery report says he never fired.`]: [`I remember that robbery, Simon. You never fired a shot.`, `The report says otherwise, and I wrote half of it.`],
    [`K_x_bar|Note it and leave the revolver where it is.`]: [`Hm. Five and one. Noted.`, `We will come back to this, I think.`],

    [`K_x_cameron|Tell the Guard that Paiva went to the back passage.`]: [`Paiva went through to the back, a few minutes before the dark.`, `I did not think about it until you asked me.`],
    [`K_x_cameron|Joke it off and say nothing about Paiva.`]: [`I was pouring, Guard. I notice only the empty glasses.`, `Ask me something harder next time.`],

    [`K_x_kevin|Hand over Arthur's letter and tell the Guard everything.`]: [`I have kept this for twenty years. I think it is time.`, `Here is the letter, and a picture to go with it.`],
    [`K_x_kevin|Tell the Guard only that you saw Simon quarrel with Arthur.`]: [`I remember one thing, Guard. A quarrel, outside this door.`, `Simon was in a rage. That is all I will swear to.`],
    [`K_x_kevin|Say you were only a boy and remember nothing.`]: [`I was ten years old, Guard. Boys forget.`, `You would do better asking the older heads.`],

    [`K_x_weston|Tell them the truth: you are Arthur Whitmore's son.`]: [`You are right to doubt me, Guard. I have not been honest with you.`, `Arthur Whitmore was my father.`],
    [`K_x_weston|Say you are here for justice, and will see it done.`]: [`I came for justice, and I do not leave without it.`, `Whoever did this will answer to me.`],
    [`K_x_weston|Hold to your story: a traveller passing through.`]: [`I am a traveller, Guard. A man with a good eye for architecture.`, `You will find nothing more in me.`],

    [`K_x_simon|Say you were behind the bar the whole time.`]: [`Where I always am, Guard. Behind my own bar.`, `Ask anyone who was standing in front of it.`],
    [`K_x_simon|Say you were in the office, still waiting on the telephone.`]: [`I was on the telephone, Guard. Where I have been all night.`, `That distributor has cost me a fortune in patience.`],
    [`K_x_simon|Demand to know why the landlord is the one being questioned.`]: [`And why is it me you are leaning on?`, `This is my house, and I want that remembered.`],

    [`K_x_money|Admit it was a debt you were repaying, and say no more.`]: [`It was a debt, and I paid it. That is all there is to say.`, `Forty pounds, to the penny.`],
    [`K_x_money|Deny that any money changed hands.`]: [`There was no payment, Guard. Not that I recall.`, `That book is an old man's scribbling.`],
    [`K_x_money|Call it charity and change the subject.`]: [`I give a great deal away, Guard. I cannot track every pound.`, `Might we talk about something else?`],

    [`K_hub|Ask the room who went through the back passage.`]: [`Somebody in this room has been in that passage tonight.`, `I will have an honest answer, if I have to ask every one of you.`],
    [`K_hub|Search Dan's coat and notebook.`]: [`Forgive me, Dan. I need what is in your pockets.`, `His notebook may say what I cannot work out alone.`],

    [`K_x_gun2|Bag the revolver and keep it on you.`]: [`This comes with me. Nobody touches it again.`, `Evidence, and it stays in my coat.`],
    [`K_x_gun2|Leave it in its holster and watch who looks at it.`]: [`Leave it where it lies. We will see who cannot help glancing at it.`, `Let it sit, and let us see who watches.`],

    [`K_x_drummq|Ask the whole room, plainly and loudly.`]: [`Out loud, then. Somebody went through that door.`, `I will not whisper about a murder.`],
    [`K_x_drummq|Take people aside, one at a time.`]: [`I will speak to each of you alone.`, `You first. Step this way.`],

    [`K_henue_stand|Lay fifty pounds on the bar as a reward for the truth.`]: [`Fifty pounds says there is a name in this room worth knowing.`, `Let it sit there until somebody earns it.`],
    [`K_henue_stand|Slip the Guard a note: let me go home and there is twenty in it.`]: [`Officer, a quiet word about the lateness of the hour.`, `I am sure we can come to an arrangement.`],
    [`K_henue_stand|For once, keep your wallet shut.`]: [`I think I will sit this one out.`, `Not everything has to be bought.`],

    [`K_run|Bolt for the door with the ledger.`]: [`I cannot stay. I cannot.`, `Out of my way, all of you.`],
    [`K_run|Stay where you are and bluff it out.`]: [`I have done nothing. Ask anyone.`, `I will wait for the morning like the rest of you.`],

    [`K_final_accuse|Name Simon and Paiva as partners in the murder.`]: [`It was Simon and Paiva together. One pulled the fuse, and one fired the shot.`, `They planned it between them, and Jimbo paid for it.`],
    [`K_final_accuse|Name Simon alone.`]: [`It was Simon. This is his house, his gun, his secret.`, `The landlord, and nobody else.`],
    [`K_final_accuse|Name Paiva alone.`]: [`It was Paiva. The quiet one, who was in the passage.`, `The bartender with a ticket in his coat.`],
    [`K_final_accuse|Name Weston, the stranger with a grudge.`]: [`The stranger. A man who lies about where he has been.`, `Weston had every reason to hate this house.`],
    [`K_final_accuse|Name Abaigh and Henue, who had money to protect.`]: [`The two with the money. There is always money in these things.`, `Abaigh and Henue, and what they stood to lose.`],

    [`K_fuse|Wipe the fuse board with your sleeve.`]: [`Nobody will know I was here.`, `Clean it, and walk away.`],
    [`K_fuse|Leave the board as you found it.`]: [`Do not linger. Do not touch more than you must.`, `It will look like the storm did it.`],

    [`K_dark|Wipe the revolver on your apron before you put it back.`]: [`Wipe it. Wipe it twice.`, `Nobody has ever held this but me.`],
    [`K_dark|Put the revolver straight back in its holster.`]: [`Back where it belongs. Quickly now.`, `No time. Put it away.`],

    [`K_drumm_command|Lock the doors and keep every one of them in the room.`]: [`Bolt the doors. Every one of you stays where you are.`, `Nobody is walking out of here tonight.`],
    [`K_drumm_command|Send Kevin running to the barracks for help.`]: [`Kevin, you know this town. Fetch help, and be quick about it.`, `Somebody needs to tell the barracks.`],
    [`K_drumm_command|Admit you are out of your depth and ask the room for help.`]: [`I am new to this, and I will not pretend otherwise.`, `Whoever knows something, please say it now.`],

    [`K_weston_last|Ask Simon quietly the one question you came to ask.`]: [`Simon, I will ask you only once.`, `I do not want your name. I want the truth.`],
    [`K_weston_last|Take Simon by the collar and demand the truth in front of everyone.`]: [`You will answer me. Here, now, in front of all of them.`, `Twenty years I have waited for this.`],
    [`K_weston_last|Step aside and say nothing. Some answers weigh more than the question.`]: [`Go on. I have nothing to ask you.`, `Take him out of here.`],

    [`K_hub|Search the coats by the door.`]: [`Somebody take a look at those coats on the pegs.`, `A man's pockets will tell you more than his mouth.`],

    [`K_frame|Slip the powder-stained bar rag into Liam's coat by the door.`]: [`Just a few steps to the door. Nobody is looking.`, `Let the stranger carry it for me.`],
    [`K_frame|Leave it. Nobody will look at you.`]: [`Do nothing. Be nothing. Pour a drink.`, `They will never think of the landlord.`],

    [`K_x_simon|Nudge the Guard towards Liam: he has been fingering a torn newspaper all night.`]: [`If you want a nervous man, Guard, look at that one by the door.`, `Ask him what he is hiding in that coat.`],

    [`K_liam_rag|Say whoever works behind that bar must have planted it.`]: [`I never touched that rag, and you know it.`, `Look at who stands behind that bar, not at me.`],
    [`K_liam_rag|Lose your temper and tell the Guard what he can do with his rag.`]: [`This is a farce, and you are the fool at the centre of it.`, `I came in for a drink, not to be hung for it.`],
    [`K_liam_rag|Turn out your pockets and hand over the torn notice.`]: [`Fine. Look at everything I have.`, `Here is the lot. Make of it what you will.`],

    [`K_x_caitlin2|Say you hardly know him.`]: [`I know him as I know any man in this room.`, `We have met once or twice, and that is the whole of it.`],
    [`K_x_caitlin2|Admit you have been seeing him, and that you lent him sixty pounds.`]: [`I have been a fool, and I might as well say so.`, `Thursdays, for two months, and a loan I should never have made.`],
    [`K_x_caitlin2|Turn it on the Guard: a woman may admire a man without being questioned for it.`]: [`Is that what you came to ask a woman, on a night like this?`, `Admiring a man is hardly a matter for the police.`],

    [`K_final_accuse|Name Liam, who had the rag and the torn notice.`]: [`The troublemaker. A rag from behind the bar in his own coat.`, `Liam, and the things he kept in his pockets.`],

    [`K_x_henue|Hand it over: a final demand from Simon for the room upstairs.`]: [`Here, Guard. I have nothing to hide but my embarrassment.`, `Simon wants his rent, and I am a little behind.`],
    [`K_x_henue|Refuse: a gentleman's affairs are his own.`]: [`I think not, Guard. That is private.`, `A man is entitled to his own correspondence.`],
    [`K_x_henue|Offer to pay the Guard tomorrow to look the other way.`]: [`Perhaps we might settle this like gentlemen.`, `Tomorrow, I promise, there is a figure that would help your memory.`],

    [`K_x_liam|Hand over the notice and say where you bought the paper.`]: [`Oh, very well. I found something in the paper, and I will give it to you.`, `I paid a penny for the last copy in town, and I never saw why.`],
    [`K_x_liam|Strike a bargain: the notice in return for being sent home.`]: [`I might know something, Guard. For the right consideration.`, `Let me go home, and I will make it worth your while.`],
    [`K_x_liam|Stir the pot: tell the Guard the stranger by the fire has been lying all night.`]: [`If it is liars you want, you could do worse than look by that fire.`, `That gentleman has told one tale after another since I sat down.`],

    [`K_x_nicole|Tell the Guard exactly what you heard: one gruff voice, one young and quiet.`]: [`There were two of them. I did not want to say.`, `I was afraid, but I do remember how they sounded.`],
    [`K_x_nicole|Tell the Guard only that you heard two voices.`]: [`I only caught a little, Guard. I could not swear to more.`, `Voices, no more than that.`],
    [`K_x_nicole|Say you were mistaken. It was only the wind.`]: [`I am sorry. I think I frightened myself for nothing.`, `Please forget I said anything.`],

    [`K_x_caitlin|Tell the Guard that Jimbo meant to confront somebody tonight.`]: [`He asked me to keep it to myself. I cannot now.`, `Yesterday he told me something, and I should have listened harder.`],
    [`K_x_caitlin|Keep your promise and say he told you nothing.`]: [`He said little to anyone. I was no exception.`, `You will get nothing more out of me on that.`],

    [`K_x_wife|Tell the Guard what Jimbo said two nights ago.`]: [`Guard, he was not himself these last few days.`, `He came in the door two nights ago with a strange look about him.`],
    [`K_x_wife|Say he was only a grumpy old man who saw plots everywhere.`]: [`Forty years I knew him, and he was never afraid of anything but his dinner.`, `He grumbled at the world, and the world never minded him.`],

    [`K_x_paiva|Say you went for a keg and came straight back.`]: [`The keg, sir. I was gone two minutes.`, `Nothing more to it than that.`],
    [`K_x_paiva|Say you were in the passage and saw nobody.`]: [`I was in the passage, sir. I saw nobody at all.`, `I would have noticed anyone.`],
    [`K_x_paiva|Say you do not remember, you were not watching the time.`]: [`I could not swear to the minute, sir.`, `It has been a long night, and I am tired.`],

    [`K_storm2|Draw the revolver and shoot Dan.`]: [`It is only a moment, and nobody will know.`, `Just this once, and then I am gone.`],
    [`K_storm2|Hold your nerve and stay where you are.`]: [`Steady. Do not move. They have nothing.`, `Wait it out. It will pass.`]
  };
})();
