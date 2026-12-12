(function () {
  'use strict';
  var S = window.GAME.scenes;

  /* ---------- Prologue ---------- */

  S.K_prologue = {
    place: `The town`,
    text: [
      `Welcome to the King's Head. Tonight a small town, a storm and a locked pub will bring a dozen people together, and one of them will not leave the way they came in. Each of you holds a character and a secret. Listen closely, play your part, and keep your secrets as long as you can.`,
      `Saturday, the eighth of December, 1934. A cold, wet evening in a small Irish town with one main street, one church, and a pub on every corner that matters.`,
      `The King's Head is the one at the top of the high street. Simon's family has kept it for four generations. Simon was born in the room above the bar, and he has lived over it ever since.`,
      `Everybody has a stool they call their own. Jimbo has the one in the corner by the back wall, and has had it for thirty years. He complains about the draught, the prices, and the way the young ones look at him.`,
      { t: `"Draught's worse than last winter. The stout costs more every month. And look at that lot over there, staring at me like I owe them money."`, who: 'jimbo' },
      { t: `"Nobody is staring at you, Jimbo. Drink your stout and be quiet."`, who: 'wife' },
      `Twenty years ago, in the autumn of 1914, a rich man named Arthur Whitmore walked out of town and was never seen again. He had arrived as a young man with money nobody could quite account for, and within fifteen years he owned half the shops on the high street and lent money to the other half. He gave the church its roof and the school its books, and he liked everybody in town to owe him something. He was forty, a widower, with a son of seven. The war had only just begun, so some said he had gone to enlist, though a man in his position had no need to. Others said he had gone to America with whatever he could carry. The King's Head was the last place anyone saw him, and for a while some said Simon knew more than he told. Then the talk faded, as talk does.`,
      `The pub keeps its habits. The only telephone on the street sits in the office behind the bar. A fuse board hangs in the back passage, untouched since the last storm. And ever since the night a stranger cleaned out his till, Simon keeps something under the bar that he hopes he will never have to take out.`,
      `Tonight the glass is falling, and a storm is coming up from the sea.`
    ],
    next: 'K_corner'
  };

  /* ---------- Outside: the last paper ---------- */

  S.K_corner = {
    place: `Outside the King's Head`,
    text: [
      `The wind has turned. On the corner under the lamp, Kevin stamps his feet and holds up the last paper of the night.`,
      { t: `"Evening paper! Last copy, and the best one I've sold all week!"`, who: 'kevin' },
      `A young man in a good coat stops under the lamp to look the paper over. Liam can smell a bargain from across the street, and he has never once paid the asking price.`,
      { t: `"What are you asking for it?"`, who: 'liam' },
      { t: `"Twopence, sir, same as it was this morning."`, who: 'kevin' },
      { t: `"Twopence for yesterday's news with tonight's date on it? I'll give you a penny and you can go home out of the cold."`, who: 'liam' },
      { t: `"It's my last one, sir. And it was spoken for, only the man never came."`, who: 'kevin' },
      { t: `"Then you have no buyer at all. A penny, and you're home before the weather breaks."`, who: 'liam' },
      { t: `"Ah, take it. God knows I'm tired of the wind."`, who: 'kevin' },
      { t: `You had promised that paper to the quiet bartender from the King's Head. He has asked for tonight's edition every week for a month and he always tips well. You tell yourself he will understand.`, who: 'kevin', only: ['kevin'] },
      { t: `As you walk to the door you glance at the paper. On an inside page a small notice is ringed in pencil: a sailing from Cobh to New York, noon tomorrow. Somebody wanted this paper badly. You wonder why.`, who: 'liam', only: ['liam'] },
      `Liam folds the paper into his coat and pushes through the door of the King's Head.`
    ],
    next: 'K_arrive'
  };

  /* ---------- Inside: an ordinary night ---------- */

  S.K_arrive = {
    place: `The King's Head`,
    text: [
      `Inside it is warm and loud. The fire is lit, the stout is flowing, and every stool is taken.`,
      { t: `"Tonight nobody is going to spoil my mood. Not the children, not the husbands, and not the weather."`, who: 'abaigh' },
      { t: `"You say that every month, and you are home by ten."`, who: 'caitlin' },
      { t: `"I love being out with the two of you. I only wish this place didn't creak so much."`, who: 'nicole' },
      { t: `"That's only the building settling, Nicole. It's been settling for two hundred years."`, who: 'abaigh' },
      `The door swings open and Henue sweeps in, shaking the damp from his coat to a chorus of greetings and a few groans.`,
      { t: `"Friends! Neighbours! A round for the house, and put it on me. Who am I to let a dry evening go to waste?"`, who: 'henue' },
      { t: `"That is the third round you've bought this month, Henue. Are you buying friends or silence?"`, who: 'cameron' },
      { t: `"Why not both? In my experience everyone has a price, Cameron. I only like to pay it early."`, who: 'henue' },
      { t: `"Would you look at Henue. A man ought not to be allowed to be that handsome."`, who: 'caitlin' },
      { t: `"Caitlin! You have Evan at home."`, who: 'nicole' },
      { t: `"I have eyes, Nicole. They came with Evan."`, who: 'caitlin' },
      { t: `"Henue has a way of making every woman forget herself."`, who: 'abaigh' },
      { t: `Every time Henue talks about prices your stomach tightens. Your father's money had a price too, and nobody in this room has ever heard what it was. The hundred you gave Henue in the autumn for his sure thing has never been mentioned since, and every time you ask, he buys another round. Keep smiling.`, who: 'abaigh', only: ['abaigh'] },
      { t: `The envelope in your coat is Simon's final demand for the room upstairs, and the round you just bought goes on a tab you cannot pay. You are broke, and have been for a year. Two pounds in your pocket, a hundred of Abaigh's money lost at cards before the autumn was out, and a smile. She still thinks it is invested. Nobody can know.`, who: 'henue', only: ['henue'] },
      { t: `Thursday afternoons for two months, and last week sixty pounds from Evan's tin, which Henue swore to return by Saturday. Nicole's look says she heard more than she should have. Laugh it off, and say nothing about the money.`, who: 'caitlin', only: ['caitlin'] },
      { t: `Jimbo caught your eye on the way in and held it a moment longer than he ever has. Yesterday he told you he meant to have it out with somebody tonight. He would not say who.`, who: 'caitlin', only: ['caitlin'] },
      { t: `"Cam, I open in the morning. Would you mind locking up for me tonight?"`, who: 'paiva' },
      { t: `"And miss the chance to watch you sulk? I'll think about it."`, who: 'cameron' },
      { t: `"I'm not sulking. I'm tired."`, who: 'paiva' },
      { t: `"That is what sulking is, my friend."`, who: 'cameron' },
      { t: `Wedged beside the till is Simon's revolver. He has kept it there since the night he was robbed, and you have never once seen him touch it.`, who: 'cameron', only: ['cameron'] },
      { t: `There is a steamer ticket sewn into the lining of your coat, for the noon sailing from Cobh tomorrow. Tonight you and Simon finish what you agreed, and then you are gone. He thinks he is getting a partner. You intend to leave him with nothing.`, who: 'paiva', only: ['paiva'] },
      `Simon comes out of the office behind the bar with the telephone receiver still swinging in his hand.`,
      { t: `"An hour on hold. An hour! There's a distributor in this country that has never heard of a customer."`, who: 'simon' },
      { t: `"Give it up, boss. They're all at the pictures."`, who: 'cameron' },
      { t: `"I'll wait. I'm owed a delivery and I will have it."`, who: 'simon' },
      { t: `The line has been dead since a quarter to eight. You keep the receiver off the hook so that anyone looking in will think you are still waiting. The longer they think so, the better.`, who: 'simon', only: ['simon'] },
      `In the corner Jimbo has the seat against the back wall. His wife sits beside him with her knitting.`,
      { t: `"That fellow by the fire gave me a look. A long look. He's up to something, mark my words."`, who: 'jimbo' },
      { t: `"Nobody is up to anything, Jimbo. Drink your stout."`, who: 'wife' },
      { t: `"There is something shady going on around here. But nobody believes an old grump like me."`, who: 'jimbo' },
      { t: `"I believe you, love. Now drink."`, who: 'wife' },
      { t: `Two nights ago you lay with your head on this table, pretending to sleep off the drink. You heard Simon and the quiet bartender talking about a ledger, and about you. You have told nobody. You are not sure anybody would listen.`, who: 'jimbo', only: ['jimbo'] },
      { t: `Jimbo has been strange all week. This morning he gave you a sealed envelope and told you to keep it in your bag until he asked for it. You have not opened it.`, who: 'wife', only: ['wife'] }
    ],
    next: 'K_travel'
  };

  /* ---------- The traveller ---------- */

  S.K_travel = {
    place: `The King's Head`,
    owner: 'weston',
    text: [
      `By the fire a stranger in a well-cut coat is telling a story, and Liam is pretending not to be impressed.`,
      { t: `"I have been to every port worth the name. Strange to say, I have never set foot in this pub."`, who: 'weston' },
      { t: `"And that Galapagos place you keep on about. What did it cost you, all this wandering?"`, who: 'liam' },
      { t: `"The Galapagos? A great deal more time than money. I sailed in on a fishing boat, and the whole island turned out to look at a man in a collar."`, who: 'weston' },
      { t: `"I'd buy the island and put a fence round it. What is the use of money if you can't own the scenery?"`, who: 'liam' },
      { t: `"I once helped a family there mend a roof before the rains. They fed me for a week and would take nothing. I have never felt richer."`, who: 'weston' },
      { t: `"Sentimental talk. You can buy anything in this world."`, who: 'liam' },
      { t: `"You can buy almost anything, my friend. But there are some things money cannot bring back."`, who: 'weston' },
      { t: `"Spare me the poetry. Tell me what brings a man like you to a place like this."`, who: 'liam' },
      { t: `You told them you have never set foot in this pub. That is not true. You were seven years old, and you ran out of this room twenty years ago and did not stop for a very long time. You have come back to learn what happened to your father. Decide how much of that to give away.`, who: 'weston', only: ['weston'] }
    ],
    choices: [
      { label: `Say the rain drove you in off the road.`, effects: { set: { weston_cover: true } }, next: 'K_voices' },
      { label: `Ask, lightly, how long Simon has owned the place.`, effects: { set: { weston_asked_history: true } }, next: 'K_voices' },
      { label: `Say nothing and look into your glass.`, effects: { set: { weston_silent: true } }, next: 'K_voices' }
    ]
  };

  /* ---------- What Nicole heard ---------- */

  S.K_voices = {
    place: `The King's Head`,
    owner: 'nicole',
    text: [
      `Across the room the three friends have their heads together. Far off, over the hills, there is a low rumble, and Nicole flinches.`,
      { t: `"It's only the wind, Nicole."`, who: 'caitlin' },
      { t: `Earlier, on your way to the washroom, you passed the office door in the back passage and heard two low voices. One said, is the old man still in his corner? The other said, same as always. You could not tell whose voices they were. You have told nobody. Decide whether to keep it that way.`, who: 'nicole', only: ['nicole'] }
    ],
    choices: [
      { label: `Whisper it to Caitlin and nobody else.`, effects: { set: { nicole_told_caitlin: true } }, next: 'K_hush' },
      { label: `Say it out loud to the whole table.`, effects: { set: { nicole_told_table: true } }, next: 'K_hush' },
      { label: `Keep it to yourself.`, effects: { set: { nicole_silent: true } }, next: 'K_hush' }
    ]
  };

  S.K_hush = {
    place: `The King's Head`,
    text: [
      { t: `"Say that again, Nicole, and slowly."`, who: 'caitlin', if: { flags: ['nicole_told_table'] } },
      { t: `"I only heard it through a door. I could not tell you whose voices they were."`, who: 'nicole', if: { flags: ['nicole_told_table'] } },
      { t: `"You are hearing things, the pair of you. It's the stout talking."`, who: 'abaigh', if: { flags: ['nicole_told_table'] } },
      { t: `Caitlin says nothing aloud. She sets her glass down and looks across at the door to the back passage for a long moment.`, if: { flags: ['nicole_told_caitlin'] } },
      { t: `Nicole stares into her glass and does not say another word.`, if: { flags: ['nicole_silent'] } },
      { t: `The wind rattles the windows. Somewhere over the hills, thunder rolls.` }
    ],
    next: 'K_rain'
  };

  /* ---------- The rain, and Kevin ---------- */

  S.K_rain = {
    place: `The King's Head`,
    owner: 'kevin',
    text: [
      `The first fat drops hit the glass, and then the whole sky opens. The door bangs back and Kevin pushes in, hat dripping, with a few damp papers held against his chest.`,
      { t: `"God help the man who sells newspapers in December. Is there room by the fire?"`, who: 'kevin' },
      { t: `"Sit, Kevin. You'll catch your death out there."`, who: 'simon' },
      `Nobody is going anywhere in this weather.`,
      { t: `The paper you promised the quiet bartender is folded in the coat of the young man by the fire, and the bartender is looking your way. You never did tell him it was sold.`, who: 'kevin', only: ['kevin'] }
    ],
    choices: [
      { label: `Tell Paiva quietly that the paper is gone, and who has it.`, effects: { set: { kevin_warned_paiva: true } }, next: 'K_paper' },
      { label: `Ask Liam to hand the paper back at the price he paid.`, effects: { set: { kevin_asked_liam: true } }, next: 'K_paper' },
      { label: `Say nothing. It is only a newspaper.`, effects: { set: { kevin_silent: true } }, next: 'K_paper' }
    ]
  };

  S.K_paper = {
    place: `The King's Head`,
    owner: 'liam',
    text: [
      { t: `"Sir, that last paper was promised to another man. I'd be glad of it back, for the price you paid."`, who: 'kevin', if: { flags: ['kevin_asked_liam'] } },
      { t: `"A deal is a deal, friend."`, who: 'liam', if: { flags: ['kevin_asked_liam'] } },
      { t: `Behind the bar Paiva has stopped wiping the same glass.`, if: { flags: ['kevin_warned_paiva'] } },
      { t: `The paper is in your coat, the ringed notice for the noon sailing to New York still inside it. Somebody badly wanted this. Decide what you do with it.`, who: 'liam', only: ['liam'] }
    ],
    choices: [
      { label: `Tear out the ringed notice and pocket it.`, effects: { set: { liam_tore_notice: true } }, next: 'K_storm' },
      { label: `Keep the paper folded in your coat.`, effects: { set: { liam_kept_paper: true } }, next: 'K_storm' },
      { label: `Leave the paper on the bar for anyone to take.`, effects: { set: { liam_left_paper: true } }, next: 'K_storm' }
    ]
  };

  /* ---------- The storm builds ---------- */

  S.K_storm = {
    place: `The King's Head`,
    text: [
      `The storm settles over the town. The windows shake, and the fire gutters in the draught from the door.`,
      { t: `"Back in a minute. The new keg won't tap itself."`, who: 'paiva' },
      `In the office the telephone receiver clatters into its cradle, and Simon comes back behind the bar.`,
      { t: `"That's it. Not one more minute on hold."`, who: 'simon' },
      { t: `"Hear that thunder, wife? Bad omen, that. Something is coming tonight."`, who: 'jimbo' },
      { t: `"It is telling you to drink up and go home."`, who: 'wife' },
      `The thunder is closer now. Every glass on the shelf trembles.`
    ],
    next: 'K_fuse'
  };

  /* ---------- The first blackout: the killers act, in private ---------- */

  S.K_fuse = {
    place: `The King's Head`,
    owner: 'paiva',
    text: [
      `A minute passes. Behind the door to the back passage a floorboard creaks, and then there is only the storm.`,
      { t: `The back passage is cold and dark, and the fuse board hangs where it always has. You have Simon's signal and the thunder is a few breaths away. When the lights go, the room will go blind, and so will anyone who looks at you afterwards. Your hand is on the porcelain. Decide how careful to be.`, who: 'paiva', only: ['paiva'] }
    ],
    choices: [
      { label: `Wipe the fuse board with your sleeve.`, effects: { set: { paiva_wiped: true } }, next: 'K_dark' },
      { label: `Leave the board as you found it.`, effects: { set: { paiva_left_board: true } }, next: 'K_dark' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_dark = {
    place: `The King's Head`,
    owner: 'simon',
    text: [
      `The lights go out without a flicker. Somebody gasps. The room waits, blind, for whatever comes next.`,
      { t: `A shape moves in the dark behind your chair. You open your mouth to complain about the draught, and the thunder takes whatever you were going to say.`, who: 'jimbo', only: ['jimbo'] },
      { t: `The dark is complete. The revolver is in your hand, the corner seat is twelve paces away, and every glass in the room is about to ring. You have counted the thunder. When it breaks, you will not hear yourself fire. Afterwards you have a few seconds to put the gun back where it lives, and one question: how much of yourself is on it.`, who: 'simon', only: ['simon'] }
    ],
    choices: [
      { label: `Wipe the revolver on your apron before you put it back.`, effects: { set: { simon_wiped_gun: true } }, next: 'K_lights' },
      { label: `Put the revolver straight back in its holster.`, effects: { set: { simon_returned_gun: true } }, next: 'K_lights' }
    ],
    autoPick: function () { return 0; }
  };

  S.K_lights = {
    place: `The King's Head`,
    text: [
      `The thunder breaks right overhead, so loud the shelves ring, and inside it comes one flat crack that nobody can place. It rolls on for what feels like an age.`,
      { t: `You reseat the fuse and are back behind the bar before anyone has counted to twenty. Nobody looks at you. Everybody is looking at the lights.`, who: 'paiva', only: ['paiva'] },
      { t: `The revolver is in its holster, and your hands are steady. Nobody saw you cross the room. That is what you tell yourself.`, who: 'simon', only: ['simon'] },
      `And then the lights come back.`
    ],
    next: 'K_found'
  };

  S.K_found = {
    place: `The King's Head`,
    text: [
      `Jimbo is slumped in his corner seat. He is dead.`,
      { t: `"Jimbo? Jimbo, answer me!"`, who: 'wife' },
      `Nobody heard anything but the thunder. Nobody saw anything. Nobody has moved.`
    ],
    next: 'ACC_choice'
  };
})();
