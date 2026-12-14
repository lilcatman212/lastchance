# The King's Head: the full script

This is the whole story as the table meets it: the narrator's lines, every character's lines, the private lines only one player sees, and every decision with the words the player says aloud.

## How to send your revisions back

- Edit any text in place. Every line has an ID like `K_arrive.07`. Keep the ID with the line so I can find it.
- To add a line, write `[NEW after K_arrive.07] NAME: the line`. To remove one, write `[CUT]` before it.
- `[only if ...]` shows when a line appears. Lines without it always show.
- `(private: only X sees this)` means only the player of that character sees the line. The other players see only a neutral "a private note was delivered" line, and the story does not wait for it.
- `{cop}` is replaced in the game by Dan, or by Drumm once Dan has been shot.
- Under each decision, "Says aloud" is what the player speaks after choosing. These are separate lines you can rewrite too.
- Inside `sets`/`finds` notes, ignore the technical names unless you want to change what a choice does.

---

# Part 1: The evening before the blackout

## `K_prologue` - The town

- `K_prologue.01` **NARRATOR**: Welcome to the King's Head. Tonight a small town, a storm, and a locked pub will bring a dozen people together. However, one of them will not leave the way they came in. Each of you holds a character and a secret. Listen closely, play your part, and keep your secrets as long as you can.
- `K_prologue.02` **NARRATOR**: Saturday, the eighth of December, 1934. A cold, wet evening in a small Irish town with one main street, one church, and a pub on every corner.
- `K_prologue.03` **NARRATOR**: The King's Head is the one at the top of the high street. Simon, the bar owner, was born in the room directly above the bar, and he has lived over it ever since. His family has been here for more than three generations.
- `K_prologue.04` **NARRATOR**: Everybody has a stool they call their own. Jimbo has the one in the corner by the back wall, and has had it for thirty years. He complains about the draught, the prices, and the way the young ones look at him.
- `K_prologue.05` **JIMBO**: Draught's worse than last winter. The stout costs more every month. And look at that lot over there, staring at me like I owe them money.
- `K_prologue.06` **JULIE**: Nobody is staring at you, Jimbo. Drink your stout and be quiet.
- `K_prologue.07` **NARRATOR**: Twenty years ago, in the autumn of 1914, a rich man named Arthur Whitmore walked out of town and was never seen again. He had arrived as a young man with money nobody could quite account for, and within fifteen years he owned half the shops on the high street and lent money to the other half. He bought the church a roof and the school its books—because he liked having everyone in town in his debt. He was forty, a widower, with a son of seven. The war had only just begun, so some said he had gone to enlist while others said he had gone to America with whatever he could carry. The King's Head was the last place anyone saw him, and for a while some said Simon knew more than he told. Then the talk faded, as talk does.

_Next: K_corner_

## `K_corner` - Outside the King's Head

- `K_corner.01` **NARRATOR**: On the corner under the lamp, Kevin stamps his feet and holds up the last paper of the night.
- `K_corner.02` **KEVIN**: Evening paper! Last copy, get it before it's gone!
- `K_corner.03` **NARRATOR**: A young man stops under the lamp to look the paper over. Liam can smell a bargain from across the street, and he has never once paid the asking price.
- `K_corner.04` **LIAM**: What are you asking for it?
- `K_corner.05` **KEVIN**: Twopence, sir, same as it was this morning.
- `K_corner.06` **LIAM**: Twopence for yesterday's news with tonight's date on it? I'll give you a penny and you can go home out of the cold.
- `K_corner.07` **KEVIN**: It's my last one, sir. And it was spoken for, only the man never came.
- `K_corner.08` **LIAM**: Then you have no buyer at all. A penny, and you're home before the weather breaks.
- `K_corner.09` **KEVIN**: Ah, take it. God knows I'm tired of the wind.
- `K_corner.10` **KEVIN** (private: only Kevin sees this): You had promised that paper to the quiet bartender from the King's Head. He has asked for tonight's edition every week for a month and he always tips well. You tell yourself he will understand.
- `K_corner.11` **LIAM** (private: only Liam sees this): As you walk to the door you glance at the paper. On an inside page a small notice is circled in pencil: a sailing from Danbury to New York, noon tomorrow. Somebody wanted this paper badly. You wonder why.
- `K_corner.12` **NARRATOR**: Liam folds the paper into his coat and pushes through the door of the King's Head.

_Next: K_arrive_

## `K_arrive` - The King's Head

- `K_arrive.01` **NARRATOR**: Inside it's warm and loud. The fire is lit, the stout is flowing, and every stool is taken.
- `K_arrive.02` **ABAIGH**: Tonight nobody is going to spoil my mood. Not the children, not the husbands, and not even the weather.
- `K_arrive.03` **CAITLIN**: You say that every month Abaigh, and you always end up being home by ten.
- `K_arrive.04` **NICOLE**: I love being out with the two of you. I only wish this place didn't creak so much.
- `K_arrive.05` **ABAIGH**: That's only the building settling, Nicole.
- `K_arrive.06` **NICOLE**: Seems like it's been settling for two hundred years now.
- `K_arrive.07` **NARRATOR**: The door swings open and Henue sweeps in, shaking the damp from his coat to a chorus of greetings and a few groans.
- `K_arrive.08` **HENUE**: Friends! Neighbours! A round for the house, and put it on me. Who am I to let a dry evening go to waste?
- `K_arrive.09` **CAMERON**: That's the third round you've bought this month, Henue. Are you buying friends or silence?
- `K_arrive.10` **HENUE**: Why not both? In my experience everyone has a price, boy I only like to pay it early.
- `K_arrive.11` **CAITLIN**: Would you look at Henue. A man ought not to be allowed to be that handsome.
- `K_arrive.12` **NICOLE**: Caitlin! You have Evan at home.
- `K_arrive.13` **CAITLIN**: I have eyes, Nicole. They came with Evan.
- `K_arrive.14` **ABAIGH**: Henue has a way of making every woman forget herself.
- `K_arrive.15` **ABAIGH** (private: only Abaigh sees this): Every time Henue talks about prices your stomach tightens. Your father's money had a price too, and nobody in this room has ever heard what it was. The hundred you gave Henue in the autumn for his sure-thing investment has never been mentioned since, and every time you ask, he buys another round. Keep smiling to avoid revealing your true nature.
- `K_arrive.16` **HENUE** (private: only Henue sees this): The envelope in your coat is Simon's final demand for the room upstairs, and the round you just bought goes on a tab you cannot pay. You are broke, and have been for a year. Two pounds in your pocket, a hundred of Abaigh's money lost at cards before the autumn was out, and a smile. She still thinks it is invested. Nobody can know you are lying about your status.
- `K_arrive.17` **CAITLIN** (private: only Caitlin sees this): Every Thursday afternoon for two months, plus sixty pounds lifted from Evan's tin last week—money Henue swore he'd return by Saturday. One look at Nicole's face says she caught way too much of that. Laugh it off, and say nothing about the cash.
- `K_arrive.18` **CAITLIN** (private: only Caitlin sees this): Jimbo caught your eye on the way in and held it a moment longer than he ever has. Yesterday he told you he meant to have it out with somebody tonight. He would not say who.
- `K_arrive.19` **PAIVA**: Cam, I open in the morning. Would you mind locking up for me tonight? I'd like to get some rest before coming back.
- `K_arrive.20` **CAMERON**: And miss the chance to watch you sulk? I'll think about it.
- `K_arrive.21` **PAIVA**: I'm not sulking. I'm tired.
- `K_arrive.22` **CAMERON**: That's what sulking is, my friend.
- `K_arrive.23` **CAMERON** (private: only Cameron sees this): Wedged beside the till is Simon's revolver. He has kept it there since the night he was robbed, and you have never once seen him touch it.
- `K_arrive.24` **PAIVA** (private: only Paiva sees this): There is a steamer ticket sewn into the lining of your coat, for the noon sailing from Danbury tomorrow. Tonight you and Simon finish what you agreed on doing, and then you are gone. He thinks he is getting a partner. You intend to leave him with nothing.
- `K_arrive.25` **NARRATOR**: Simon comes out of the office behind the bar with the telephone receiver still swinging in his hand.
- `K_arrive.26` **SIMON**: An hour on hold. An hour! This is the third time I've called them this week and still nobody can help me with my orders.
- `K_arrive.27` **CAMERON**: Give it up, boss. They're never going to help us.
- `K_arrive.28` **SIMON**: I'll wait. I'm owed a delivery and I'll get it eventually.
- `K_arrive.29` **SIMON** (private: only Simon sees this): The line has been dead since a quarter to eight. You keep the receiver off the hook so that anyone looking in will think you are still waiting. The longer they think so, the better.
- `K_arrive.30` **NARRATOR**: In the corner Jimbo has the seat against the back wall. His wife sits beside him with her knitting.
- `K_arrive.31` **JIMBO**: That fellow by the fire gave me a look. A long look. He's up to something, mark my words.
- `K_arrive.32` **JULIE**: Nobody is up to anything, Jimbo. Drink your stout.
- `K_arrive.33` **JIMBO**: There is something shady going on around here. But nobody believes an old grump like me.
- `K_arrive.34` **JULIE**: I believe you, love.
- `K_arrive.35` **JIMBO** (private: only Jimbo sees this): Two nights ago you lay with your head on this table, pretending to sleep off the drink. You heard Simon and the quiet bartender talking about a ledger, and about you. You have told nobody. You are not sure anybody would listen.
- `K_arrive.36` **JULIE** (private: only Julie sees this): Jimbo has been acting strange all week. This morning he gave you a sealed envelope and told you to keep it in your bag until he asked for it. You have not opened it.

_Next: K_travel_

## `K_travel` - The King's Head

_Decision belongs to Weston (only they see the options)._

- `K_travel.01` **NARRATOR**: By the fire a stranger is telling a story, and Henue is pretending not to be impressed.
- `K_travel.02` **WESTON**: I have been to every port worth the name. Strange to say, I have never set foot in this pub.
- `K_travel.03` **HENUE**: And that Galapagos place you keep on about. What did it cost you, all this wandering?
- `K_travel.04` **WESTON**: The Galapagos? A great deal more time than money. I sailed in on a fishing boat, and the whole island turned out to look at a man in a collar.
- `K_travel.05` **HENUE**: I'd buy the island and put a fence round it. What is the use of money if you can't own the scenery?
- `K_travel.06` **WESTON**: I once helped a family there mend a roof before the rains. They fed me for a week and would take nothing. I have never felt richer.
- `K_travel.07` **HENUE**: Sentimental talk. You can buy anything in this world.
- `K_travel.08` **WESTON**: You can buy almost anything, my friend. But there are some things money cannot bring back.
- `K_travel.09` **HENUE**: Spare me the poetry. Tell me what brings a man like you to a place like this.
- `K_travel.10` **WESTON** (private: only Weston sees this): You told them you have never set foot in this pub. That is not true. You were seven years old last time you stepped foot in Danbury. You have come back to learn what happened to your father. Decide how much of that to give away.

**Decision**
1. Say the rain drove you in off the road. _(sets weston_cover; goes to K_voices)_
   - Says aloud: "Nothing grand. The weather turned and this was the nearest door."
   - Says aloud: "A man learns to take shelter where he finds it."
2. Ask, lightly, how long Simon has owned the place. _(sets weston_asked_history; goes to K_voices)_
   - Says aloud: "Tell me, has the landlord had this house long?"
   - Says aloud: "It has the look of a place that has been in one family for ages."
3. Say nothing and look into your glass. _(sets weston_silent; goes to K_voices)_
   - Says aloud: "Some questions are better left for another night."
   - Says aloud: "I only came for a drink and the fire."

## `K_voices` - The King's Head

_Decision belongs to Nicole (only they see the options)._

- `K_voices.01` **NARRATOR**: Across the room the three friends have their heads together. Far off, over the hills, there is a low rumble, and Nicole flinches.
- `K_voices.02` **CAITLIN**: It's only the wind, Nicole.
- `K_voices.03` **NICOLE** (private: only Nicole sees this): Earlier, on your way to the washroom, you passed the office door in the back passage and heard two low voices. One said, is the old man still in his corner? The other said, same as always. You could not tell whose voices they were. You have told nobody. Decide whether to keep it that way.

**Decision**
1. Whisper it to Caitlin and nobody else. _(sets nicole_told_caitlin; goes to K_hush)_
   - Says aloud: "Caitlin, a word. Quietly."
   - Says aloud: "I heard something earlier and I do not know what to make of it."
2. Say it out loud to the whole table. _(sets nicole_told_table; goes to K_hush)_
   - Says aloud: "I have to tell you both. I heard voices behind the office door."
   - Says aloud: "They were talking about Jimbo, and I do not like it."
3. Keep it to yourself. _(sets nicole_silent; goes to K_hush)_
   - Says aloud: "It is nothing. I am being foolish."
   - Says aloud: "Pass me that drink and let us talk about something else."

## `K_hush` - The King's Head

- `K_hush.01` **CAITLIN** _[only if nicole_told_table]_: Say that again, Nicole, and slowly this time.
- `K_hush.02` **NICOLE** _[only if nicole_told_table]_: I only heard it through a door. I could not tell you whose voices they were.
- `K_hush.03` **ABAIGH** _[only if nicole_told_table]_: You are hearing things, the pair of you. It's the stout talking.
- `K_hush.04` **NARRATOR** _[only if nicole_told_caitlin]_: Caitlin says nothing aloud. She sets her glass down and looks across at the door to the back passage for a long moment.
- `K_hush.05` **NARRATOR** _[only if nicole_silent]_: Nicole stares into her glass and does not say another word.
- `K_hush.06` **NARRATOR**: The wind rattles the windows. Somewhere over the hills, thunder rolls.

_Next: K_rain_

## `K_rain` - The King's Head

_Decision belongs to Kevin (only they see the options)._

- `K_rain.01` **NARRATOR**: The first drops hit the glass, and then the whole sky opens. The door bangs back and Kevin pushes in, hat dripping, with a few damp papers held against his chest.
- `K_rain.02` **KEVIN**: God help the man who sells newspapers in December. Is there room by the fire?
- `K_rain.03` **SIMON**: Sit, Kevin. You'll catch a cold standing out there any longer.
- `K_rain.04` **NARRATOR**: As the storm raged on, the chance of anyone getting out was growing slimmer by the minute. Thankfully, not a soul realized it yet, though the truth was plain enough—they were not going anywhere anytime soon.
- `K_rain.05` **KEVIN** (private: only Kevin sees this): The paper you promised the quiet bartender is folded in the coat of the young man by the fire, and the bartender is looking your way. You never did tell him it was sold.

**Decision**
1. Tell Paiva quietly that the paper is gone, and who has it. _(sets kevin_warned_paiva; goes to K_paper)_
   - Says aloud: "Paiva, a word. That paper you wanted, I am sorry."
   - Says aloud: "The young man by the fire has it. He drove a hard bargain."
2. Ask Liam to hand the paper back at the price he paid. _(sets kevin_asked_liam; goes to K_paper)_
   - Says aloud: "Sir, a word about that paper of mine."
   - Says aloud: "I will pay you back every penny, if you will give it up."
3. Say nothing. It is only a newspaper. _(sets kevin_silent; goes to K_paper)_
   - Says aloud: "Ah, let it go. A paper is a paper."
   - Says aloud: "Warm yourself, Kevin. The night is long."

## `K_paper` - The King's Head

_Decision belongs to Liam (only they see the options)._

- `K_paper.01` **KEVIN** _[only if kevin_asked_liam]_: Sir, that last paper was promised to another man. I'd be glad of it back, for the price you paid.
- `K_paper.02` **LIAM** _[only if kevin_asked_liam]_: A deal is a deal, friend.
- `K_paper.03` **NARRATOR** _[only if kevin_warned_paiva]_: Behind the bar Paiva has stopped wiping the same glass.
- `K_paper.04` **LIAM** (private: only Liam sees this): The paper is in your coat, the circled notice for the noon sailing to New York still inside it. Somebody wanted this badly. Decide what to do with it.

**Decision**
1. Tear out the ringed notice and pocket it. _(sets liam_tore_notice; goes to K_storm)_
   - Says aloud: "Hmm. Now this is a curious little notice."
   - Says aloud: "A man should always keep a good bargain."
2. Keep the paper folded in your coat. _(sets liam_kept_paper; goes to K_storm)_
   - Says aloud: "I will hold on to this, thank you."
   - Says aloud: "I paid for it fair and square."
3. Leave the paper on the bar for anyone to take. _(sets liam_left_paper; goes to K_storm)_
   - Says aloud: "There, read it if you like. I finished reading it anyway."
   - Says aloud: "Yesterday's news is free to anybody who wants it."

## `K_storm` - The King's Head

- `K_storm.01` **NARRATOR**: The storm presses down over the town. The windows rattle in their frames, and a cold draught under the door sends the fire guttering.
- `K_storm.02` **PAIVA**: Back in a minute. The new keg won't tap itself.
- `K_storm.03` **NARRATOR**: In the office the telephone receiver clatters into its cradle, and Simon comes back behind the bar.
- `K_storm.04` **SIMON**: That's it. Not one more minute on hold.
- `K_storm.05` **JIMBO**: Hear that thunder, Julie? That's a bad omen. Something is coming tonight.
- `K_storm.06` **JULIE**: It is telling you to drink up and go home.
- `K_storm.07` **NARRATOR**: The thunder is closer now. Every glass on the shelf trembles.

_Next: K_fuse_

## `K_fuse` - The King's Head

_Decision belongs to Paiva (only they see the options)._

- `K_fuse.01` **NARRATOR**: A minute passes. Behind the door to the back passage a floorboard creaks, and then there is only the storm.
- `K_fuse.02` **PAIVA** (private: only Paiva sees this): The back passage is cold and dark, and the fuse board hangs where it always has. You have Simon's signal. When the lights go, the room will go blind, and so will anyone who looks at you afterwards. Your hand is on the porcelain. Decide how careful to be.

**Decision**
1. Wipe the fuse board with your sleeve. _(sets paiva_wiped; goes to K_dark)_
2. Leave the board as you found it. _(sets paiva_left_board; goes to K_dark)_

_If nobody plays this character, the game picks for them automatically._

## `K_dark` - The King's Head

_Decision belongs to Simon (only they see the options)._

- `K_dark.01` **NARRATOR**: The lights go out without a flicker. Somebody gasps. The room waits, blind, for whatever comes next.
- `K_dark.02` **JIMBO** (private: only Jimbo sees this): A shape moves in the dark behind your chair. You open your mouth to complain about the draught, and the thunder takes whatever you were going to say.
- `K_dark.03` **SIMON** (private: only Simon sees this): The dark is complete and the revolver is in your hand. You have counted the thunder. When it breaks, you will not hear yourself fire. Afterwards you have a few seconds to put the gun back where it lives, and one question: how much of yourself is on it.

**Decision**
1. Wipe the revolver on your apron before you put it back. _(sets simon_wiped_gun; goes to K_lights)_
2. Put the revolver straight back in its holster. _(sets simon_returned_gun; goes to K_lights)_

_If nobody plays this character, the game picks for them automatically._

## `K_lights` - The King's Head

- `K_lights.01` **NARRATOR**: The thunder breaks right overhead, so loud the shelves ring, and inside it comes one flat crack that nobody can place. It rolls on for what feels like an age.
- `K_lights.02` **PAIVA** (private: only Paiva sees this): You reseat the fuse and are back behind the bar before anyone has counted to twenty. Nobody looks at you. Everybody is looking at the lights.
- `K_lights.03` **SIMON** (private: only Simon sees this): The revolver is in its holster, and your hands are steady. Nobody saw you cross the room.
- `K_lights.04` **NARRATOR**: And then the lights come back.

_Next: K_found_

## `K_found` - The King's Head

- `K_found.01` **NARRATOR**: Jimbo is slumped in his corner seat. Nobody in the room needs a doctor to tell them that he is dead.
- `K_found.02` **JULIE**: Jimbo? Jimbo, answer me!
- `K_found.03` **NARRATOR**: Nobody heard anything but the thunder. Nobody saw anything. Nobody has moved.

_Next: ACC_choice_

---

# Part 2: The first accusation round (before the police are called)

## `ACC_choice` - The King's Head

_Every player answers privately: "Call the police, or accuse someone?"_

- `ACC_choice.01` **NARRATOR**: Nobody can say what happened. The room has to decide: send for the police, or name the killer yourselves.

**Options:** Call the police / Accuse someone

_Next: ACC_route_

## `ACC_pick` - The King's Head

_Every player answers privately: "Who do you accuse? Pick one or two."_

- `ACC_pick.01` **NARRATOR**: Those who chose to accuse now decide, privately, who they believe did it.

**Options:** Abaigh / Nicole / Caitlin / Cameron / Paiva / Kevin / Henue / Liam / Weston / Simon / Julie

_Next: ACC_pitch_

## `ACC_pitch` - (names the accuser and the accused)

- `ACC_pitch.01` **NARRATOR**: Stand and make your case. Say, out loud and in character, why you believe it. The room will decide whether it is convinced.

_Next: ACC_vote_

## `ACC_vote` - (names the accuser and the accused)

_Every player answers privately: "Do you agree with this accusation?"_

- `ACC_vote.01` **NARRATOR**: Does the room believe it?

**Options:** Agree / Disregard

_Next: ACC_tally_

## `ACC_end_right` - The King's Head

- `ACC_end_right.01` **NARRATOR**: You named Simon and Paiva, and you were right. You have no proof and no ledger, but you have the truth.

_THE END: Right answer, no evidence_

## `ACC_end_partial` - The King's Head

- `ACC_end_partial.01` **NARRATOR**: You named Simon, and you were right as far as it goes. Somebody else in the room walks away free.

_THE END: Half the truth_

## `ACC_end_wrong` - The King's Head

- `ACC_end_wrong.01` **NARRATOR**: The room names the wrong people. The real killers watch it happen and say nothing.

_THE END: The wrong people are named (offers Try again)_

---

# Part 3: The Guards arrive and the investigation

## `K_police` - The King's Head

_On entering: lead becomes Dan, journal: Jimbo was shot dead in the dark. Dan and Drumm arrived about half an hour later.._

- `K_police.01` **NARRATOR**: The Guards are sent for. Two of them arrive within the half hour, wet to the skin, and the room goes quiet.
- `K_police.02` **DAN**: Nobody leaves. I wanted to be home before supper, but that doesn't look likely now.
- `K_police.03` **DRUMM**: The doors are secured, sir. Front and back.
- `K_police.04` **DAN**: Good lad. Nobody touches the body, nobody touches the bar, and nobody talks until I say so. Now, who was sitting with him?
- `K_police.05` **JULIE**: I was. He was my husband for forty years.
- `K_police.06` **DAN**: I am sorry for it, missus. I will find out who did this.
- `K_police.07` **DAN** (private: only Dan sees this): You were a young constable the autumn Arthur Whitmore vanished. You knew he had a son, but never learned the boy's name. You also remember a robbery at this bar in 1927, and the report said plainly that Simon never fired a shot.
- `K_police.08` **DRUMM** (private: only Drumm sees this): While Dan speaks you replay the blackout. The lights went out before the first thunder, and came back while it was still rolling. A storm does not switch a fuse off and on again. You are not yet sure whether to say so.
- `K_police.09` **LIAM** (private: only Liam sees this): You have never had much luck with the Guards. The ringed notice from the newspaper is the only card in your pocket tonight, and a man like you plays his cards for profit or for sport.

_Next: K_frame_

## `K_frame` - The King's Head

_Decision belongs to Simon (only they see the options)._

- `K_frame.01` **NARRATOR**: {cop} has the whole room's attention, and nobody is looking at the coats on the pegs by the door.
- `K_frame.02` **SIMON** (private: only Simon sees this): You still have the powder-stained rag from the gun sitting right there in your apron. Fortunately, all you need is a stranger who looks the part. Liam—carrying a torn notice and wearing a coat far too fine for his pocket—is practically begging to be framed.

**Decision**
1. Slip the powder-stained bar rag into Liam's coat by the door. _(sets simon_framed_liam; goes to K_loop)_
2. Leave it. Nobody will look at you. _(sets simon_no_frame; goes to K_loop)_

_If nobody plays this character, the game picks for them automatically._

## `K_hub` - The King's Head

- `K_hub.01` **NARRATOR** _[only if not paiva_shot]_: Dan stands in the middle of the room with his notebook open. The storm rolls on outside, and nobody is going anywhere.
- `K_hub.02` **NARRATOR** _[only if paiva_shot]_: Drumm stands over Dan with Dan's notebook shaking in his hand. The storm rolls on outside, and every face in the room is turned to him.
- `K_hub.03` **PAIVA** (private: only Paiva sees this) _[only if Paiva's stress is at least 1 and below 4]_: {cop}'s eyes drift towards the bar and your stomach turns. The ticket in your coat feels loud. Breathe. You were only fetching a keg.
- `K_hub.04` **PAIVA** (private: only Paiva sees this) _[only if Paiva's stress is at least 4]_: The room is closing in. {cop} keeps writing, and every answer in this pub seems to bring him a step nearer to you. The door is twenty paces away, and the revolver is an arm's reach from where you stand.

**Decision**
1. Examine Jimbo and his seat. _(goes to K_x_body)_
   - Says aloud: "Start with the dead man."
   - Says aloud: "Let us see what Jimbo carried."
2. Look at the revolver under the bar. _(goes to K_x_bar_route)_
   - Says aloud: "I want a look at whatever the landlord keeps behind that bar."
   - Says aloud: "Let me see the gun under the bar."
3. Search the office and the back passage. _(goes to K_x_office)_
   - Says aloud: "The office first, then the passage."
   - Says aloud: "I want to know what is behind that back door."
4. Search the coats by the door. _(goes to K_x_coats)_
   - Says aloud: "Somebody take a look at those coats on the pegs."
   - Says aloud: "A man's pockets will tell you more than his mouth."
5. Question Cameron. _(goes to K_x_cameron)_
   - Says aloud: "Cameron, a word."
   - Says aloud: "You were behind the bar. Let us talk about that."
6. Question Kevin. _(goes to K_x_kevin)_
   - Says aloud: "Kevin, come here. You see more of this town than most."
   - Says aloud: "I have a few questions about the old days."
7. Question Weston. _(goes to K_x_weston)_
   - Says aloud: "You, sir, by the fire. A word."
   - Says aloud: "A man who has been everywhere should have a good tale for this."
8. Question Simon. _(goes to K_x_simon)_
   - Says aloud: "Simon, it is your house. Account for yourself."
   - Says aloud: "Please, step over here."
9. Question Abaigh. _(goes to K_x_money)_
   - Says aloud: "Abaigh, a word about money, if you please."
   - Says aloud: "Money has a way of turning up in this sort of thing."
10. Question Henue. _(goes to K_x_henue)_
   - Says aloud: "Henue, you have been very free with your purse tonight."
   - Says aloud: "Step over here, sir, and bring your coat."
11. Question Liam. _(goes to K_x_liam)_
   - Says aloud: "You there, with the hard bargains."
   - Says aloud: "Please, over here, hands in the light."
12. Question Nicole. _(goes to K_x_nicole)_
   - Says aloud: "Miss Nicole, a word, if you can manage it."
   - Says aloud: "I would like a few minutes to talk to you."
13. Question Caitlin. _(goes to K_x_caitlin)_
   - Says aloud: "Caitlin. You knew the dead man, I think."
   - Says aloud: "Come here, miss, and tell me what you saw."
14. Question Julie. _(goes to K_x_wife)_
   - Says aloud: "Missus, forgive me. I have to ask a few things."
   - Says aloud: "Sit with me a moment, and take your time."
15. Question Paiva. _(only if cameron_told; goes to K_x_paiva)_
   - Says aloud: "Paiva. Cameron tells me something I would like to hear from you."
   - Says aloud: "Come away from the bar a moment."
16. Ask the room who went through the back passage. _(only if paiva_shot; goes to K_x_drummq)_
   - Says aloud: "Somebody in this room has been in that passage tonight."
   - Says aloud: "I will have an honest answer, if I have to ask every one of you."
17. Search Dan's coat and notebook. _(only if paiva_shot; goes to K_x_notebook)_
   - Says aloud: "Forgive me, Dan. I need what's in your pockets."
   - Says aloud: "His notebook may say what I cannot work out alone."

## `K_x_body` - The corner seat

_On entering: finds C_PAPER, C_PAYMENT, journal: Jimbo was shot once at close range. A 1914 newspaper clipping about Arthur Whitmore was in his coat, with a pencilled note: Ask Simon who kept the accounts.._

- `K_x_body.01` **NARRATOR**: {cop} kneels by the corner seat. Jimbo has been shot once, at close range. The coat is scorched around the hole.
- `K_x_body.02` **DAN** _[only if not paiva_shot]_: One shot, no further than an arm's length. And not one of you heard it.
- `K_x_body.03` **DRUMM** _[only if not paiva_shot]_: The thunder, sir. It would have covered it.
- `K_x_body.04` **NARRATOR** _[only if paiva_shot]_: One shot, no further than an arm's length, and the thunder must have swallowed it. Not one person in the room heard it.
- `K_x_body.05` **NARRATOR**: In the inner pocket of the coat, folded small, is a yellowed clipping from the autumn of 1914. The headline reads WHITMORE STILL MISSING. In the margin someone has pencilled: Ask Simon who kept the accounts.
- `K_x_body.06` **DAN** _[only if not paiva_shot]_: Arthur Whitmore. I have not heard that name in this room for twenty years.
- `K_x_body.07` **DRUMM** _[only if paiva_shot]_: Arthur Whitmore. That name is in the oldest files at the station.
- `K_x_body.08` **NARRATOR**: A small pocketbook lists sums owed to Jimbo. One line, marked with Abaigh's initials and forty pounds, is struck through as paid. A longer line is marked H, two hundred pounds, and has not been struck through.

_Next: K_envelope_

## `K_envelope` - The corner seat

_Decision belongs to Julie (only they see the options)._

- `K_envelope.01` **DAN**: Missus, did he give you anything tonight? A letter, a message, anything at all?
- `K_envelope.02` **JULIE** (private: only Julie sees this): This morning Jimbo gave you a sealed envelope and told you to keep it until he asked. {cop} is waiting. You do not know whether you can trust him with it.

**Decision**
1. Give the Guard the envelope. _(sets wife_gave, finds C_ENVELOPE, journal: Jimbo gave his wife a letter: Twenty years is a long time to keep a secret. I know what happened to Arthur. I know who was there. And I know where the evidence is.; goes to K_envelope_end)_
   - Says aloud: "Here, Guard. He gave me this and told me to keep it."
   - Says aloud: "I did not know what to do with it, and I still do not."
2. Keep it for now. You do not trust anyone yet. _(sets wife_kept; goes to K_envelope_end)_
   - Says aloud: "He gave me nothing, Guard. Nothing I can think of."
   - Says aloud: "I am in no state to think."

_If nobody plays this character, the game picks for them automatically._

## `K_envelope_end` - The corner seat

- `K_envelope_end.01` **JULIE** _[only if wife_gave]_: He gave me this this morning. He said to keep it until he asked.
- `K_envelope_end.02` **NARRATOR** _[only if wife_gave]_: {cop} slits the envelope and reads aloud: Twenty years is a long time to keep a secret. I know what happened to Arthur. I know who was there. And I know where the evidence is. There are no names.
- `K_envelope_end.03` **NARRATOR** _[only if wife_kept]_: The widow shakes her head and holds her bag tighter against her chest.
- `K_envelope_end.04` **DAN**: Then he knew something, and somebody here knew he knew it.

_Next: K_loop_

## `K_x_bar` - Behind the bar

_Decision belongs to Dan (everyone can see the options)._
_On entering: finds C_GUN, journal: A revolver is kept under the bar. It has one spent chamber.._

- `K_x_bar.01` **NARRATOR**: Wedged beside the till is a leather holster nailed under the bar. Dan breaks the revolver open on the counter. Five chambers loaded, and one spent.
- `K_x_bar.02` **NARRATOR** _[only if simon_wiped_gun]_: The barrel has been wiped bright. For a gun that has sat unfired for seven years, it looks cleaner than it ought to be.
- `K_x_bar.03` **NARRATOR** _[only if simon_returned_gun]_: There is a faint smell of fresh powder in the chamber.
- `K_x_bar.04` **DAN**: Five and one fired. Do you want to tell me about that, Simon?
- `K_x_bar.05` **SIMON**: I fired it once in my life, the night a man cleaned out my till. I never replaced the round.
- `K_x_bar.06` **DAN** (private: only Dan sees this): The report from that robbery is in your head as clearly as if it were open in front of you. Simon never fired a shot. He said so himself, to your face. Press him, or hold it back and watch what he does next.

**Decision**
1. Press Simon: the robbery report says he never fired. _(sets dan_pressed_gun, finds C_ROBBERY, journal: Dan remembers the 1927 robbery report: Simon never fired his revolver.; goes to K_bar_end)_
   - Says aloud: "I remember that robbery, Simon. You never fired a shot."
   - Says aloud: "The report says otherwise, and I wrote half of it."
2. Note it and leave the revolver where it is. _(sets dan_held_gun; goes to K_bar_end)_
   - Says aloud: "Hm. Five and one. Noted."
   - Says aloud: "We will come back to this, I think."

## `K_bar_end` - Behind the bar

- `K_bar_end.01` **SIMON** _[only if dan_pressed_gun]_: Then my memory is poor. A man is not at his best with a gun in his face.
- `K_bar_end.02` **NARRATOR** _[only if dan_held_gun]_: Dan writes it in his book and says nothing more, and Simon's shoulders loosen a little.
- `K_bar_end.03` **DAN**: It stays where it is. A publican without his protection in a room of strangers is a brawl waiting to happen, and I want no more shooting tonight.

_Next: K_loop_

## `K_x_office` - The office and back passage

_On entering: finds C_PHONE, C_FUSE, journal: The exchange says nobody has held a call on the pub line since a quarter to eight. The main fuse was seated crooked and still warm.._

- `K_x_office.01` **NARRATOR**: The office behind the bar is cramped: a desk of account books, and a telephone on the wall. The receiver is back in its cradle.
- `K_x_office.02` **NARRATOR**: {cop} cranks the handle and waits for the exchange. The operator takes her time, but she is certain: nobody has held a call on this line since a quarter to eight.
- `K_x_office.03` **DRUMM** _[only if not paiva_shot]_: Simon said he was on hold for an hour.
- `K_x_office.04` **DAN** _[only if not paiva_shot]_: Simon says a lot of things. Write it down.
- `K_x_office.05` **NARRATOR** _[only if paiva_shot]_: Drumm writes it in Dan's notebook: Simon claimed an hour on hold. The line says otherwise.
- `K_x_office.06` **NARRATOR**: In the back passage the fuse board hangs beside the door. The main fuse is seated crooked and the porcelain is still warm.
- `K_x_office.07` **NARRATOR** _[only if paiva_wiped]_: The dust on the board has been smeared by a sleeve.
- `K_x_office.08` **NARRATOR** _[only if paiva_left_board]_: The dust around the fuse is pressed flat by a bare thumb.
- `K_x_office.09` **DAN** _[only if not paiva_shot]_: Tripped by the storm, I would say, and put back by somebody with sense.
- `K_x_office.10` **DRUMM** _[only if paiva_shot]_: No storm did that. Somebody put this back on purpose.

_Next: K_loop_

## `K_x_coats` - By the door

_On entering: finds C_BROKE, journal: Henue's coat holds three pawn tickets and a tailor's final demand. He is broke.; if simon_framed_liam:, finds C_RAG, C_FRAME, journal: A powder-stained rag was found in Liam's coat.._

- `K_x_coats.01` **NARRATOR**: The coats hang on pegs by the door, still wet from the rain. {cop} goes through them one at a time.
- `K_x_coats.02` **NARRATOR**: The best-cut coat in the room is Henue's. In its pockets are three pawn tickets, a tailor's final demand, and eleven shillings.
- `K_x_coats.03` **DAN**: A fine coat with a pawnbroker's pockets. He has been buying those rounds on borrowed money.
- `K_x_coats.04` **NARRATOR** _[only if simon_framed_liam]_: In the pocket of Liam's good coat is a rag, stiff with oil and smelling of powder.
- `K_x_coats.05` **DAN** _[only if simon_framed_liam]_: A rag smelling of powder, in a customer's coat. That needs explaining.

_Next: K_coats_route_

## `K_liam_rag` - By the door

_Decision belongs to Liam (only they see the options)._

- `K_liam_rag.01` **DAN**: Liam. A rag in your coat, smelling of powder. Explain it.
- `K_liam_rag.02` **LIAM** (private: only Liam sees this): You have never touched that rag. Somebody put it there, and it was somebody who walked behind that bar tonight. You can say so, lose your temper, or turn your pockets out and hope the Guard believes a troublemaker.

**Decision**
1. Say whoever works behind that bar must have planted it. _(sets liam_said_planted, journal: Liam says the rag was planted by someone who works behind the bar.; goes to K_rag_end)_
   - Says aloud: "I never touched that rag, and you know it."
   - Says aloud: "Look at who stands behind that bar, not at me."
2. Lose your temper and tell the Guard what he can do with his rag. _(sets liam_raged; goes to K_rag_end)_
   - Says aloud: "This is a farce, and you are the fool at the centre of it."
   - Says aloud: "I came in for a drink, not to be hung for it."
3. Turn out your pockets and hand over the torn notice. _(sets liam_turned_out, finds C_SAILING, journal: Liam emptied his pockets: nothing but a torn newspaper notice for a noon sailing to New York.; goes to K_rag_end)_
   - Says aloud: "Fine. Look at everything I have."
   - Says aloud: "Here is the lot. Make of it what you will."

_If nobody plays this character, the game picks for them automatically._

## `K_rag_end` - By the door

- `K_rag_end.01` **LIAM** _[only if liam_said_planted]_: Somebody put it there, sir. Somebody who can reach behind that bar without being noticed.
- `K_rag_end.02` **DAN** _[only if liam_said_planted]_: Sounds like something a guilty man would say. It's also a thing an innocent man would say.
- `K_rag_end.03` **LIAM** _[only if liam_raged]_: You can take your rag and your notebook and the pair of you can go jump in a dry lake!
- `K_rag_end.04` **DAN** _[only if liam_raged]_: Temper, lad. It does you no favours.
- `K_rag_end.05` **LIAM** _[only if liam_turned_out]_: Everything I own, sir. A torn bit of newsprint, and nothing else.
- `K_rag_end.06` **NARRATOR**: {cop} looks from Liam to the bar, and for a long moment does not write anything down.

_Next: K_loop_

## `K_x_cameron` - The bar

_Decision belongs to Cameron (only they see the options)._

- `K_x_cameron.01` **CAMERON**: Evening, Guard. Can I get you something? A stout or maybe a joke to take your mind off this nonsense? I have plenty of both.
- `K_x_cameron.02` **DAN**: Cameron, please. No jokes.
- `K_x_cameron.03` **DAN**: Where were you when the lights failed?
- `K_x_cameron.04` **CAMERON**: Behind the bar, pouring a stout and telling it a joke. Nobody laughed. Typical.
- `K_x_cameron.05` **CAMERON** (private: only Cameron sees this): You remember Paiva going through to the back passage a few minutes before the lights failed. You did not think a thing of it. You are not sure you should say so now.

**Decision**
1. Tell the Guard that Paiva went to the back passage. _(sets cameron_told, finds C_PAIVA_OUT, journal: Cameron saw Paiva go to the back passage minutes before the lights failed.; goes to K_cameron_end)_
   - Says aloud: "Paiva went through to the back, a few minutes before the dark."
   - Says aloud: "I did not think about it until you asked me."
2. Joke it off and say nothing about Paiva. _(sets cameron_silent; goes to K_cameron_end)_
   - Says aloud: "I was pouring, sir. I notice only the empty glasses."
   - Says aloud: "Ask me something harder next time."

_If nobody plays this character, the game picks for them automatically._

## `K_cameron_end` - The bar

- `K_cameron_end.01` **DAN** _[only if cameron_told]_: Is that so. And you are only telling me this now?
- `K_cameron_end.02` **CAMERON** _[only if cameron_told]_: It slipped my mind. I was too busy being funny.
- `K_cameron_end.03` **NARRATOR** _[only if cameron_silent]_: Cameron grins and says nothing more.

_Next: K_loop_

## `K_x_kevin` - By the fire

_Decision belongs to Kevin (only they see the options)._

- `K_x_kevin.01` **DAN**: Kevin, you know this town better than the parish priest. What do you remember of Arthur Whitmore?
- `K_x_kevin.02` **KEVIN**: I was just a boy at the time Arthur was still around, Sir. I don't remember much, but I remember who he spoke to, and who shouted at him.
- `K_x_kevin.03` **KEVIN** (private: only Kevin sees this): Back in the autumn of 1912, you played postman for Simon's wife, Susan—right up until Simon intercepted her letter out of your hand at the bar. Two years later, Arthur handed you a reply for her and vanished into thin air before you could pass it on. You still carry that sealed envelope in your coat, tucked right beside a newspaper clipping showing Arthur standing outside this very door—with Simon lurking quietly in the background. Decide how much {cop} gets.

**Decision**
1. Hand over Arthur's letter and tell the Guard everything. _(sets kevin_gave_letter, finds C_LETTER, C_PHOTO, C_ARGUMENT, journal: Kevin kept Arthur's undelivered letter to Susan, and a photograph of Arthur outside the pub with Simon behind him. Kevin saw Simon confront Arthur in 1912.; goes to K_kevin_end)_
   - Says aloud: "I have kept this for twenty years. I think it is time."
   - Says aloud: "Here is the letter, and a picture to go with it."
2. Tell the Guard only that you saw Simon quarrel with Arthur. _(sets kevin_told_argument, finds C_ARGUMENT, journal: Kevin saw Simon grab Arthur by the lapel and tell him to stay away from his wife.; goes to K_kevin_end)_
   - Says aloud: "I remember one thing, sir. A quarrel, outside this very door."
   - Says aloud: "Simon was in a rage. That is all I will swear to."
3. Say you were only a boy and remember nothing. _(sets kevin_silent2; goes to K_kevin_end)_
   - Says aloud: "I was ten years old, sir. Boys forget."
   - Says aloud: "You would do better asking the older heads."

_If nobody plays this character, the game picks for them automatically._

## `K_kevin_end` - By the fire

- `K_kevin_end.01` **NARRATOR** _[only if kevin_gave_letter]_: From his coat pocket, Kevin draws a sealed letter and a folded clipping. Addressed to Susan, Simon's ex-wife, in a confident, sweeping hand, the envelope finally meets its reader. {cop} slits it open and reads: I cannot acknowledge the child and I will not answer for it. I enclose what I can spare. I must leave for a while. Do not look for me. A. W.
- `K_kevin_end.02` **NARRATOR** _[only if kevin_gave_letter]_: The clipping shows Arthur Whitmore outside the King's Head. Behind him in the doorway stands a younger Simon.
- `K_kevin_end.03` **KEVIN** _[only if kevin_told_argument]_: Simon had Arthur by the lapel outside this door and told him to stay away from Susan. I was ten years old and I have never forgotten it.
- `K_kevin_end.04` **NARRATOR** _[only if kevin_silent2]_: Kevin studies his boots and says nothing, and for a moment {cop} lets the silence sit.
- `K_kevin_end.05` **NARRATOR** _[only if kevin_gave_letter]_: Behind the bar Simon has gone very still.

_Next: K_loop_

## `K_x_weston` - By the fire

_Decision belongs to Weston (only they see the options)._

- `K_x_weston.01` **DAN**: You told us you had never set foot in this pub, Mr Weston. And yet you have looked at that back wall three times tonight as if you knew it.
- `K_x_weston.02` **WESTON** (private: only Weston sees this): {cop} has seen too much. You can lie again, or you can tell him why you really came. Whatever you say will shape what the others believe about your father, alive or dead.

**Decision**
1. Tell them the truth: you are Arthur Whitmore's son. _(sets weston_truth, journal: Weston is Arthur Whitmore's son and says he came to learn what became of his father.; goes to K_weston_end)_
   - Says aloud: "You are right to doubt me, sir. I have not been honest with you."
   - Says aloud: "Arthur Whitmore was my father."
2. Say you are here for justice, and will see it done. _(sets weston_revenge, journal: Weston is Arthur Whitmore's son and says he is here for justice.; goes to K_weston_end)_
   - Says aloud: "Why pretend any longer? I came here for justice, and I have no intention of leaving without it."
   - Says aloud: "Whoever killed Arthur Whitmore is going to answer to me."
3. Hold to your story: a traveller passing through. _(sets weston_hidden; goes to K_weston_end)_
   - Says aloud: "I am merely a traveller, sir. A man with a good eye for architecture."
   - Says aloud: "Search all you like, you will not find a mystery under my coat."

_If nobody plays this character, the game picks for them automatically._

## `K_weston_end` - By the fire

- `K_weston_end.01` **WESTON** _[only if weston_truth]_: I am Arthur Whitmore's son. I was seven when it all happened. I had to leave out of fear for my own life. I never knew what happened to my father, but I've been searching for answers over the last twenty years.
- `K_weston_end.02` **WESTON** _[only if weston_revenge]_: My name is Whitmore. I was seven when I ran out of that door. If someone in this room took my father from me, I mean to see it answered for.
- `K_weston_end.03` **WESTON** _[only if weston_hidden]_: A traveller, sir, and nothing more. I looked at the wall only to admire its design.
- `K_weston_end.04` **NARRATOR** _[only if (weston_truth or weston_revenge)]_: A hush falls over the room. Simon puts both hands flat on the bar.
- `K_weston_end.05` **NARRATOR** _[only if weston_hidden]_: {cop} repeats it slowly, writes it down, and underlines it twice.

_Next: K_loop_

## `K_x_simon` - Behind the bar

_Decision belongs to Simon (only they see the options)._

- `K_x_simon.01` **DAN**: Simon. Where were you when the lights failed?
- `K_x_simon.02` **SIMON** (private: only Simon sees this): You were not where you will be asked to say. {cop} knows about the telephone, or will soon. Choose which lie you can live with.

**Decision**
1. Say you were behind the bar the whole time. _(sets simon_bar; goes to K_simon_end)_
   - Says aloud: "Where I always am, sir. Behind my own bar."
   - Says aloud: "Ask anyone who was standing in front of it."
2. Say you were in the office, still waiting on the telephone. _(sets simon_phone; goes to K_simon_end)_
   - Says aloud: "I was on the telephone, sir. Where I have been all night."
   - Says aloud: "That distributor has cost me a fortune in patience."
3. Demand to know why the landlord is the one being questioned. _(sets simon_angry; goes to K_simon_end)_
   - Says aloud: "And why is it me you are leaning on?"
   - Says aloud: "This is my house, and I want that remembered."
4. Nudge the Guard towards Liam: he has been fidgeting with a torn newspaper all night. _(sets simon_blamed_liam; goes to K_simon_end)_
   - Says aloud: "If you want a nervous man, sir, look at that one by the door."
   - Says aloud: "Ask him what he is hiding in that coat."

_If nobody plays this character, the game picks for them automatically._

## `K_simon_end` - Behind the bar

_On entering: if (simon_phone and clue C_PHONE found):; if (simon_bar and clue C_PHONE found):._

- `K_simon_end.01` **SIMON** _[only if simon_bar]_: Behind the bar, pouring. You can ask Cameron.
- `K_simon_end.02` **SIMON** _[only if simon_phone]_: On the telephone, sir. Waiting on that wretched distributor. I put it down only when the thunder started.
- `K_simon_end.03` **DAN** _[only if simon_phone and clue C_PHONE found]_: The exchange says there was no call, Simon.
- `K_simon_end.04` **SIMON** _[only if simon_phone and clue C_PHONE found]_: Then the exchange has it wrong. I held that receiver the whole time.
- `K_simon_end.05` **SIMON** _[only if simon_angry]_: I have kept this house for twenty years and never once had the police at my bar. Why is it me you are asking?
- `K_simon_end.06` **DAN** _[only if simon_angry]_: Because it is your house, Simon, and a man was shot in it.
- `K_simon_end.07` **SIMON** _[only if simon_blamed_liam]_: Ask the young man in the good coat, sir. He has been fidgeting a torn scrap of newsprint all night, and he was near the door when the lights went.
- `K_simon_end.08` **DAN** _[only if simon_blamed_liam]_: I will ask him in my own time.

_Next: K_loop_

## `K_x_money` - The girls' table

_Decision belongs to Abaigh (only they see the options)._

- `K_x_money.01` **DAN**: Abaigh, there is a note in Jimbo's pocketbook. Forty pounds, marked with your initials. Would you care to explain?
- `K_x_money.02` **ABAIGH** (private: only Abaigh sees this): You did owe Jimbo forty pounds, and you paid it last month. You also gave Henue a hundred in the autumn for an investment and have heard nothing since. But a man who looks at your money will start asking where it came from. Decide how much to give away.

**Decision**
1. Admit it was a debt you were repaying, and say no more. _(sets abaigh_debt; goes to K_money_end)_
   - Says aloud: "It was a debt, and I paid it. That is all there is to say."
   - Says aloud: "Forty pounds, to the penny."
2. Deny that any money changed hands. _(sets abaigh_denied; goes to K_money_end)_
   - Says aloud: "There was no payment, sir. Not that I recall."
   - Says aloud: "That book is an old man's scribbling."
3. Call it charity and change the subject. _(sets abaigh_charity; goes to K_money_end)_
   - Says aloud: "I give a great deal away, sir. I cannot track every pound."
   - Says aloud: "Might we talk about something else?"

## `K_money_end` - The girls' table

- `K_money_end.01` **ABAIGH** _[only if abaigh_debt]_: A debt, sir. I repaid it in full. If I had wanted him dead I would have left it unpaid.
- `K_money_end.02` **ABAIGH** _[only if abaigh_denied]_: No money passed between us. Whatever is in that book is the ramblings of an old man.
- `K_money_end.03` **ABAIGH** _[only if abaigh_charity]_: Charity, Guard. I am generous by nature. Is it a crime to be generous?
- `K_money_end.04` **NARRATOR**: Across the room, Henue lifts his glass in sympathy and says nothing.

_Next: K_loop_

## `K_x_henue` - The fireside

_Decision belongs to Henue (only they see the options)._

- `K_x_henue.01` **DAN**: Henue, Jimbo's pocketbook has you down for two hundred pounds, unpaid. And there is an envelope in your coat that went out of sight very quickly when I looked at it.
- `K_x_henue.02` **HENUE** (private: only Henue sees this): The envelope is a final demand from Simon for the room upstairs, and Jimbo's two hundred is the least of what you owe. You are broke, and have been for a year. Every round you buy is on credit, and every smile is a bluff. Decide whether to show it, hide it, or try to buy your way out the only way you know.

**Decision**
1. Hand it over: a final demand from Simon for the room upstairs. _(sets henue_showed, finds C_HENUE, journal: Henue owes Simon rent for the room upstairs and Jimbo two hundred pounds. He is not nearly as rich as he looks.; goes to K_henue_end)_
   - Says aloud: "Here, sir. I have nothing to hide but my embarrassment."
   - Says aloud: "Simon wants his rent, and I am a little behind."
2. Refuse: a gentleman's affairs are his own. _(sets henue_refused; goes to K_henue_end)_
   - Says aloud: "I think not, sir. That is private."
   - Says aloud: "A man is entitled to his own correspondence."
3. Offer to pay the Guard tomorrow to look the other way. _(sets henue_bribed; goes to K_henue_end)_
   - Says aloud: "Perhaps we might settle this like gentlemen."
   - Says aloud: "Tomorrow, I promise, there is a figure that would help your memory."

## `K_henue_end` - The fireside

- `K_henue_end.01` **HENUE** _[only if henue_showed]_: It was a final demand from Simon, sir, for the room upstairs. I am a little behind.
- `K_henue_end.02` **DAN** _[only if henue_showed]_: A little behind. Jimbo says two hundred pounds, and Simon says more. For a man who buys rounds for the house, you owe a great deal.
- `K_henue_end.03` **HENUE** _[only if henue_refused]_: My affairs are my own, Guard, and I have broken no law tonight.
- `K_henue_end.04` **HENUE** _[only if henue_bribed]_: A quiet word, sir. I will see you right tomorrow. Shall we say fifty pounds?
- `K_henue_end.05` **DAN** _[only if henue_bribed]_: Tomorrow? You have the look of a man whose tomorrows are all spoken for. Now sit down.
- `K_henue_end.06` **NARRATOR**: {cop} writes down a name and two sums, and Henue loosens his collar.

_Next: K_loop_

## `K_x_liam` - By the fire

_Decision belongs to Liam (only they see the options)._

- `K_x_liam.01` **DAN**: You, sir. You have had your hand in that coat since I walked through the door.
- `K_x_liam.02` **LIAM**: A man is allowed to keep warm, is he not?
- `K_x_liam.03` **LIAM** (private: only Liam sees this): The ringed notice is the only thing in your pocket worth anything tonight. Hand it over and be a witness, strike a bargain and make a friend, or stir the pot and let the Guards chase somebody else.

**Decision**
1. Hand over the notice and say where you bought the paper. _(sets liam_gave_notice, finds C_SAILING, journal: Liam bought the last paper from Kevin for a penny. A noon sailing from Danbury to New York was ringed in pencil.; goes to K_liam_end)_
   - Says aloud: "Oh, very well. I found something in the paper, and I will give it to you."
2. Strike a bargain: the notice in return for being sent home. _(sets liam_bargained; goes to K_liam_end)_
   - Says aloud: "I might know something, sir. For the right considerations that is."
   - Says aloud: "Let me go home, and I will make it worth your while."
3. Stir the pot: tell the Guard the stranger by the fire has been lying all night. _(sets liam_stirred, journal: Liam accused Weston of lying all night.; goes to K_liam_end)_
   - Says aloud: "If it is liars you want, you could do worse than look by that fire."
   - Says aloud: "That gentleman has told one tale after another since I sat down."

_If nobody plays this character, the game picks for them automatically._

## `K_liam_end` - By the fire

- `K_liam_end.01` **NARRATOR**: Liam pulls a torn square of newsprint from his pocket and flattens it on the bar.
- `K_liam_end.02` **LIAM** _[only if liam_gave_notice]_: Noon tomorrow, Danbury to New York. Somebody circled it. I only came by it fair.
- `K_liam_end.03` **LIAM** _[only if liam_gave_notice]_: It was the last paper in town, and the boy had it set aside for somebody. Ask him who.
- `K_liam_end.04` **LIAM** _[only if liam_bargained]_: I have something that might be worth your while, sir. Let me walk out of here and you shall have it.
- `K_liam_end.05` **DAN** _[only if liam_bargained]_: Nobody is going home. Keep your trinkets, and keep your hands where I can see them.
- `K_liam_end.06` **LIAM** _[only if liam_stirred]_: Him, sir. The traveller with the stories. He told us he had never been in this pub, and I do not believe a word of it.
- `K_liam_end.07` **WESTON** _[only if liam_stirred]_: Says the man who bought a newspaper for a penny and is hiding it in his coat.
- `K_liam_end.08` **NARRATOR**: {cop} looks from one to the other and sighs, and writes both names down.

_Next: K_loop_

## `K_x_nicole` - The girls' table

_Decision belongs to Nicole (only they see the options)._

- `K_x_nicole.01` **DAN** _[only if not nicole_told_table]_: Miss, I do not like the colour of you. Have you something to tell me?
- `K_x_nicole.02` **DAN** _[only if nicole_told_table]_: You said something about voices at the office door. Tell me what you heard.
- `K_x_nicole.03` **NICOLE** (private: only Nicole sees this): One voice was gruff and tired. The other was younger, and quieter, and you almost knew it. You did not say that part to anybody. If you say it now, a lot of people in this room will hate you for it.

**Decision**
1. Tell the Guard exactly what you heard: one gruff voice, one young and quiet. _(sets nicole_detailed, finds C_VOICES, journal: Nicole heard two men at the office door: one gruff, one younger and quieter. They asked if the old man was still in his corner.; goes to K_nicole_end)_
   - Says aloud: "There were two of them. I did not want to say."
   - Says aloud: "I was afraid at first, but I do remember how they sounded."
2. Tell the Guard only that you heard two voices. _(sets nicole_vague; goes to K_nicole_end)_
   - Says aloud: "I only caught a little, sir."
   - Says aloud: "Voices, no more than that."
3. Say you were mistaken. It was only the wind. _(sets nicole_retracted; goes to K_nicole_end)_
   - Says aloud: "I am sorry. I think I frightened myself for nothing."
   - Says aloud: "Please forget I said anything."

_If nobody plays this character, the game picks for them automatically._

## `K_nicole_end` - The girls' table

- `K_nicole_end.01` **NICOLE** _[only if nicole_detailed]_: A man, gruff and tired, and another, younger and quiet. They asked if the old man was still in his corner.
- `K_nicole_end.02` **DAN** _[only if nicole_detailed]_: Two men. It must be someone in this house then.
- `K_nicole_end.03` **NICOLE** _[only if nicole_vague]_: Two voices. That is all I know.
- `K_nicole_end.04` **NICOLE** _[only if nicole_retracted]_: It must've been the wind. I am sorry. I frightened myself.
- `K_nicole_end.05` **DAN** _[only if nicole_retracted]_: Hm. The wind does not usually ask about old men.

_Next: K_loop_

## `K_x_caitlin` - The girls' table

_Decision belongs to Caitlin (only they see the options)._

- `K_x_caitlin.01` **DAN**: You were the one who looked at Jimbo when I came in. Did you know him?
- `K_x_caitlin.02` **CAITLIN**: Everyone knew him. He was the loudest man in the room.
- `K_x_caitlin.03` **CAITLIN** (private: only Caitlin sees this): Yesterday Jimbo told you he meant to have it out with somebody tonight. He made you swear not to tell. He is dead now, and the promise feels very different.

**Decision**
1. Tell the Guard that Jimbo meant to confront somebody tonight. _(sets caitlin_told, finds C_CONFRONT, journal: Jimbo told Caitlin he meant to confront somebody tonight, and looked towards the bar when he said it.; goes to K_caitlin_end)_
   - Says aloud: "He asked me to keep it to myself but I suppose he won't be upset if I tell."
   - Says aloud: "Yesterday he told me something, and I should have listened harder."
2. Keep your promise and say he told you nothing. _(sets caitlin_silent; goes to K_caitlin_end)_
   - Says aloud: "He said little to anyone. I was no exception."
   - Says aloud: "You will get nothing more out of me on that."

_If nobody plays this character, the game picks for them automatically._

## `K_caitlin_end` - The girls' table

- `K_caitlin_end.01` **CAITLIN** _[only if caitlin_told]_: He told me yesterday he would have it out with somebody. He would not say who, but he looked at the bar when he said it.
- `K_caitlin_end.02` **DAN** _[only if caitlin_told]_: The bar. That is a short list.
- `K_caitlin_end.03` **CAITLIN** _[only if caitlin_silent]_: He told me nothing, sir. We nodded, and that was all.
- `K_caitlin_end.04` **NARRATOR** _[only if caitlin_silent]_: {cop} watches her for a while, and Caitlin does not look away.

_Next: K_x_caitlin2_

## `K_x_caitlin2` - The girls' table

_Decision belongs to Caitlin (only they see the options)._

- `K_x_caitlin2.01` **DAN**: One more thing, miss. You said Henue was too handsome to be allowed. Have you known him long?
- `K_x_caitlin2.02` **CAITLIN** (private: only Caitlin sees this): Two months of secret Thursday afternoons, capped off by sixty pounds borrowed from Evan's tin last week—money Henue promised to return by Saturday. Own up to it, and every friend in the room rewrites their opinion of you. Deny it, and you are lying directly to a Guard.

**Decision**
1. Say you hardly know him. _(sets caitlin_denied_henue; goes to K_caitlin2_end)_
   - Says aloud: "I know him as I know any man in this room."
   - Says aloud: "We have met once or twice, and that is the whole of it."
2. Admit you have been seeing him, and that you lent him sixty pounds. _(sets caitlin_admitted, finds C_HENUE_LOAN, journal: Caitlin has been seeing Henue and lent him sixty pounds from Evan's savings. Abaigh gave him a hundred in the autumn for an investment.; goes to K_caitlin2_end)_
   - Says aloud: "I have been a fool, and I might as well say so."
3. Turn it on the Guard: a woman may admire a man without being questioned for it. _(sets caitlin_deflected; goes to K_caitlin2_end)_
   - Says aloud: "Is that what you came to ask a woman, on a night like this?"
   - Says aloud: "Admiring a man is hardly a matter for the police."

_If nobody plays this character, the game picks for them automatically._

## `K_caitlin2_end` - The girls' table

- `K_caitlin2_end.01` **CAITLIN** _[only if caitlin_denied_henue]_: Hardly at all, Guard. He is a man one admires from a distance.
- `K_caitlin2_end.02` **NICOLE** _[only if caitlin_denied_henue]_: You were not admiring from a distance earlier. You were practically eating him with your eyes.
- `K_caitlin2_end.03` **CAITLIN** _[only if caitlin_admitted]_: Every Thursday for two months, Henue and I met down by the quarry, and every single time I let myself be talked into loaning him money I had no business promising in the first place.
- `K_caitlin2_end.04` **NICOLE** _[only if caitlin_admitted]_: Caitlin! That tin was for the children. How could you?
- `K_caitlin2_end.05` **ABAIGH** _[only if caitlin_admitted]_: Sixty? He took a hundred from me in the autumn for an investment, and I have not seen a penny of it. He is bleeding us all dry, and he looks so well on it.
- `K_caitlin2_end.06` **DAN** _[only if caitlin_admitted]_: It appears he has played the lot of you for fools. I wish I could say I was surprised, but honestly, if you took away his talent for swindling the man would practically cease to exist.
- `K_caitlin2_end.07` **CAITLIN** _[only if caitlin_deflected]_: A woman may admire a man without an officer writing it in his book.
- `K_caitlin2_end.08` **DAN** _[only if caitlin_deflected]_: She may. And she may be asked why she minds.
- `K_caitlin2_end.09` **NARRATOR** _[only if (caitlin_denied_henue or caitlin_admitted)]_: Nicole will not look at her. For the first time tonight there is a gap on the bench between the three friends.

_Next: K_loop_

## `K_x_wife` - The corner seat

_Decision belongs to Julie (only they see the options)._

- `K_x_wife.01` **DAN**: Missus, I am sorry to ask it. Was he afraid of anybody?
- `K_x_wife.02` **JULIE** (private: only Julie sees this): Two nights ago Jimbo came home and told you he overheard two men conspiring against him. They thought he was drunk, but he had heard every word. Before he could say whose voices he heard, you told him to go to bed.

**Decision**
1. Tell the Guard what Jimbo said two nights ago. _(sets wife_told_nights, finds C_OVERHEARD, journal: Two nights ago Jimbo told his wife they thought he was drunk, but he had heard every word of something shady.; goes to K_wife_end)_
   - Says aloud: "Guard, he was not himself these last few days."
   - Says aloud: "He came in the door two nights ago with a strange look on his face."
2. Say he was only a grumpy old man who saw plots everywhere. _(sets wife_dismissed; goes to K_wife_end)_
   - Says aloud: "Forty years I knew him, and he was never afraid of anything but his dinner."
   - Says aloud: "He grumbled at the world, and the world never minded him."

_If nobody plays this character, the game picks for them automatically._

## `K_wife_end` - The corner seat

- `K_wife_end.01` **JULIE** _[only if wife_told_nights]_: Two nights ago he said they thought he was drunk, but he heard every word. He would not tell me whose voices he heard.
- `K_wife_end.02` **DAN** _[only if wife_told_nights]_: Every word of what, missus?
- `K_wife_end.03` **JULIE** _[only if wife_told_nights]_: Only that it was shady business, and that it began a long time ago.
- `K_wife_end.04` **JULIE** _[only if wife_dismissed]_: He saw plots in everything, sir. For forty years I told him he was inventing ghosts where none existed.
- `K_wife_end.05` **NARRATOR** _[only if wife_dismissed]_: Yet by the end of the night, the only ghost remaining was the one Julie herself would be left to live with.

_Next: K_loop_

## `K_x_paiva` - Behind the bar

_Decision belongs to Paiva (only they see the options)._

- `K_x_paiva.01` **DAN**: Paiva. Cameron says you went through to the back passage before the lights failed.
- `K_x_paiva.02` **PAIVA** (private: only Paiva sees this): {cop} has the whole room watching. The passage is where the fuse board hangs. Pick the answer that gives him least to hold.

**Decision**
1. Say you went for a keg and came straight back. _(sets paiva_keg; goes to K_paiva_end)_
   - Says aloud: "The keg, sir. I was gone two minutes."
   - Says aloud: "Nothing more to it than that."
2. Say you were in the passage and saw nobody. _(sets paiva_passage; goes to K_paiva_end)_
   - Says aloud: "I was in the passage, sir. I saw nobody at all."
   - Says aloud: "I would have noticed anyone."
3. Say you do not remember, you were not watching the time. _(sets paiva_vague; goes to K_paiva_end)_
   - Says aloud: "I could not swear to the minute, sir."
   - Says aloud: "It has been a long night, and I am tired."

## `K_paiva_end` - Behind the bar

- `K_paiva_end.01` **PAIVA** _[only if paiva_keg]_: The new one was not going to tap itself. I was back before the dark.
- `K_paiva_end.02` **PAIVA** _[only if paiva_passage]_: In the passage, sir. I saw nobody. I heard the thunder and that was all.
- `K_paiva_end.03` **PAIVA** _[only if paiva_vague]_: I could not tell you the minute, sir. I was tired, and thinking of my bed.
- `K_paiva_end.04` **DAN** _[only if paiva_passage and clue C_FUSE found]_: And the fuse board is in that passage, Paiva. You did not touch it?
- `K_paiva_end.05` **PAIVA** _[only if paiva_passage and clue C_FUSE found]_: No, sir. Never.
- `K_paiva_end.06` **NARRATOR**: {cop} studies him for a long moment, and then writes it in his book.

_Next: K_loop_

## `K_henue_stand` - The King's Head

_Decision belongs to Henue (only they see the options)._

- `K_henue_stand.01` **NARRATOR**: Henue pushes back his chair and rises, one hand on his lapel, as though the whole room had been waiting for him all night.
- `K_henue_stand.02` **HENUE**: Officer, I am a man of means and I dislike a mystery. There is a great deal of money in this room, and it has a way of improving honest memories.
- `K_henue_stand.03` **HENUE** (private: only Henue sees this): You have never met a problem money could not move, and you have not had the money for a year. Two pounds in your pocket, and a hundred of Abaigh's money that you called an investment and lost at the card table within a week. A reward would loosen tongues and make you look useful, but only if the bluff is large enough. A quiet word with the officer might get you home. Or, for once, you could keep out of it.

**Decision**
1. Lay fifty pounds on the bar as a reward for the truth. _(sets henue_reward, journal: Henue put fifty pounds on the bar as a reward for the truth.; goes to K_henue_stand_end)_
   - Says aloud: "Fifty pounds says there is a name in this room worth knowing."
   - Says aloud: "Let it sit there until somebody earns it."
2. Slip the Guard a note: let me go home and there is twenty in it. _(sets henue_bribed_cop; goes to K_henue_stand_end)_
   - Says aloud: "Officer, a quiet word about the lateness of the hour."
   - Says aloud: "I am sure we can come to an arrangement."
3. For once, keep your wallet shut. _(sets henue_quiet; goes to K_henue_stand_end)_
   - Says aloud: "I think I will sit this one out."
   - Says aloud: "Not everything has to be bought."

_If nobody plays this character, the game picks for them automatically._

## `K_henue_stand_end` - The King's Head

_On entering: if (henue_reward and kevin_silent2):, sets kevin_gave_letter, finds C_LETTER, C_PHOTO, C_ARGUMENT, journal: Tempted by the reward, Kevin handed over Arthur's undelivered letter and the photograph of Arthur outside the pub with Simon behind him.; if (henue_reward and cameron_silent):, sets cameron_told, finds C_PAIVA_OUT, journal: Tempted by the reward, Cameron admitted Paiva went to the back passage before the lights failed.._

- `K_henue_stand_end.01` **HENUE** _[only if henue_reward]_: Fifty pounds in notes, to whoever can put the right name in the officer's book. Memories improve wonderfully for fifty pounds.
- `K_henue_stand_end.02` **DAN** _[only if henue_reward]_: Put that away, sir. This is a murder, not an auction.
- `K_henue_stand_end.03` **NARRATOR** _[only if henue_reward]_: The notes are thinner than they first looked, and Abaigh notices. She studies the pile, then Henue, and for the first time tonight she is not smiling.
- `K_henue_stand_end.04` **ABAIGH** _[only if henue_reward]_: Fifty pounds. Henue, where does a man in your position come by fifty pounds?
- `K_henue_stand_end.05` **KEVIN** _[only if (henue_reward and kevin_silent2)]_: Fifty pounds, is it? Well. I may remember a good deal more than I said.
- `K_henue_stand_end.06` **NARRATOR** _[only if (henue_reward and kevin_silent2)]_: Kevin takes a sealed letter and a clipping from his coat and puts them into the Guard's hand.
- `K_henue_stand_end.07` **CAMERON** _[only if (henue_reward and cameron_silent)]_: Now that you put it that way, I do recall Paiva going through to the back before the lights failed.
- `K_henue_stand_end.08` **HENUE** _[only if henue_bribed_cop]_: A word, Officer, in private. There is twenty pounds in it for a man who can see me home.
- `K_henue_stand_end.09` **DAN** _[only if henue_bribed_cop]_: Twenty pounds will buy you a night in the cells. Now sit down.
- `K_henue_stand_end.10` **NARRATOR** _[only if henue_quiet]_: Henue sits back down and, for once in his life, says nothing. The room is a little unnerved by it.

_Next: K_loop_

---

# Part 4: The second blackout, Dan, and Drumm

## `K_storm2` - The King's Head

_Decision belongs to Paiva (only they see the options)._

- `K_storm2.01` **NARRATOR**: Dan snaps his notebook shut and gathers the room with a look.
- `K_storm2.02` **DAN**: Right. I want every one of you to stay exactly where you are, and I want to know who among you was not in this room when the first light failed.
- `K_storm2.03` **NARRATOR**: The thunder breaks overhead before he can say more, and this time the whole street goes dark with it. This is the storm nobody planned for, or at least that's what someone wants you to think.
- `K_storm2.04` **PAIVA** (private: only Paiva sees this): In the dark, with the thunder rolling, nobody can see your hands. The revolver is where Simon always keeps it, an arm's length away. Dan is three paces from you. The door is twenty paces off. Decide. Shoot dan or risk getting caught.

**Decision**
1. Draw the revolver and shoot Dan. _(sets paiva_shot; goes to K_dan_down)_
2. Hold your nerve and stay where you are. _(sets paiva_calm; goes to K_calm)_

_If nobody plays this character, the game picks for them automatically._

## `K_calm` - The King's Head

- `K_calm.01` **NARRATOR**: The thunder rolls on and the dark holds. Then the lights come back, and nothing has happened.
- `K_calm.02` **PAIVA** (private: only Paiva sees this): Your hands are cold. The revolver is where it was, and you did not reach for it. It is not over, but for now it has not begun.
- `K_calm.03` **DAN**: Where was I? Ah yes, I remember now.

_Next: K_drumm_notice_

## `K_drumm_notice` - The King's Head

_On entering: lead becomes Drumm._

- `K_drumm_notice.01` **DRUMM**: Sir, may I ask something?
- `K_drumm_notice.02` **DAN**: Go on, lad.
- `K_drumm_notice.03` **DRUMM**: Tonight the lights failed before the thunder, and came back in the middle of it. A storm cuts the power, sir. Does it switch it on again at once?
- `K_drumm_notice.04` **NARRATOR**: Dan ponders. For the first time tonight he looks at the door to the back passage instead of at the room.
- `K_drumm_notice.05` **DAN**: Who among you went through that door tonight?

_Next: K_back_to_dan_

## `K_dan_down` - The King's Head

_On entering: lead becomes Drumm, journal: Dan was shot dead in a second blackout. Drumm is the only Guard left.._

- `K_dan_down.01` **NARRATOR**: A crack, louder than the thunder. Somebody screams. When the lights come back, Dan's body lies lifeless on the ground.
- `K_dan_down.02` **DRUMM**: Dan? Dan? Oh God. Nobody move! Nobody move, do you hear me?
- `K_dan_down.03` **NARRATOR**: Drumm is twenty-four years old and has been on the force for six weeks. He is the only Guard in the room now, and every face has turned to him. He begins to question whether he can trust the people around him.
- `K_dan_down.04` **DRUMM** (private: only Drumm sees this): Dan always said, facts first. So start with what you know. The lights failed before the thunder tonight, and it was not the storm that pulled that fuse.
- `K_dan_down.05` **PAIVA** (private: only Paiva sees this) _[only if paiva_shot]_: Dan is dead and his blood is on your hands. Your hands are steady, and that frightens you more than the shot did. The revolver is already back where Simon keeps it.

_Next: K_drumm_lead_

## `K_drumm_lead` - The King's Head

_On entering: actions become 3._

- `K_drumm_lead.01` **DRUMM**: That fuse was put back by a hand, not tripped by a storm. Somebody in this room went to that passage tonight.
- `K_drumm_lead.02` **DRUMM**: Nobody is leaving. I will find out who did this, even if it takes until morning.

_Next: K_drumm_command_

## `K_drumm_command` - The King's Head

_Decision belongs to Drumm (only they see the options)._

- `K_drumm_command.01` **NARRATOR**: Nobody speaks. Dan's cap lies upside down next to his body. Outside the storm is easing, and the nearest barracks is a mile off in the dark.
- `K_drumm_command.02` **DRUMM** (private: only Drumm sees this): You are the only Guard in the room and every face is on you. You can lock the room down and be hard, send somebody running for help and wait, or admit you are out of your depth and ask the people in front of you to help. Whatever you choose, they will remember how you started.

**Decision**
1. Lock the doors and keep every one of them in the room. _(sets drumm_firm, journal: Drumm locked the doors and refused to let anyone leave.; goes to K_command_end)_
   - Says aloud: "Bolt the doors. Every one of you stays where you are."
   - Says aloud: "Nobody is walking out of here tonight."
2. Send Kevin running to the barracks for help. _(sets drumm_sent_help, actions become 4, journal: Drumm sent Kevin to the barracks, and used the extra time to question the room.; goes to K_command_end)_
   - Says aloud: "Kevin, you know this town right? Fetch help, and be quick about it."
   - Says aloud: "Somebody needs to tell the barracks."
3. Admit you are out of your depth and ask the room for help. _(sets drumm_asked_help, journal: Drumm admitted he was out of his depth, and asked the room to help him.; goes to K_command_end)_
   - Says aloud: "I am new to this, and I will not pretend otherwise."
   - Says aloud: "Whoever knows something, please say it now."

_If nobody plays this character, the game picks for them automatically._

## `K_command_end` - The King's Head

_On entering: if (drumm_asked_help and cameron_silent):, sets cameron_told, finds C_PAIVA_OUT, journal: Cameron admitted he saw Paiva go to the back passage before the lights failed.; if (drumm_asked_help and nicole_retracted):, sets nicole_detailed, finds C_VOICES, journal: Nicole took back her retraction: two men at the office door, one gruff, one young and quiet.._

- `K_command_end.01` **DRUMM** _[only if drumm_firm]_: Nobody leaves. Not you, not you, and certainly not you. I will have the truth of this before the road opens.
- `K_command_end.02` **NARRATOR** _[only if drumm_firm]_: The room goes very quiet.
- `K_command_end.03` **DRUMM** _[only if drumm_sent_help]_: Kevin, run to the barracks and tell them an officer is dead. Tell them to come at once.
- `K_command_end.04` **NARRATOR** _[only if drumm_sent_help]_: Kevin runs out into the rain, and the door bangs shut behind him.
- `K_command_end.05` **DRUMM** _[only if drumm_asked_help]_: Listen up. I am not Dan. I do not know what he would do. But two men are dead, and I think some of you know more than you have said.
- `K_command_end.06` **NARRATOR** _[only if (drumm_asked_help and (cameron_silent or nicole_retracted))]_: Nicole goes pale and looks at her hands. Cameron stops smiling for the first time all night.
- `K_command_end.07` **NICOLE** _[only if (drumm_asked_help and nicole_retracted)]_: There were two of them at the office door, sir. I said it was the wind. It was not the wind.
- `K_command_end.08` **CAMERON** _[only if (drumm_asked_help and cameron_silent)]_: Paiva went through to the back before the lights failed. I should have said before.

_Next: K_loop_

## `K_x_gun2` - Behind the bar

_Decision belongs to Drumm (everyone can see the options)._
_On entering: finds C_GUN2, journal: The revolver under the bar now has two spent chambers.._

- `K_x_gun2.01` **NARRATOR**: Drumm crosses to the bar with his heart in his throat. The revolver sits in its holster beside the till. He breaks it open: four loaded, two spent.
- `K_x_gun2.02` **NARRATOR** _[only if simon_wiped_gun]_: Whoever fired it last has wiped it clean, and the smell of powder is fresh.
- `K_x_gun2.03` **DRUMM**: Two spent. One for Jimbo, and one for Dan.
- `K_x_gun2.04` **SIMON**: I fired nothing tonight, sir. Nothing at all. Anyone could have reached that holster in the dark.
- `K_x_gun2.05` **DRUMM** (private: only Drumm sees this): He is right, and that is the trouble. Take the gun away, or leave it where it is and see who looks at it.

**Decision**
1. Bag the revolver and keep it on you. _(sets drumm_bagged_gun; goes to K_gun2_end)_
   - Says aloud: "This comes with me. Nobody touches it again."
   - Says aloud: "Evidence, and it stays in my coat."
2. Leave it in its holster and watch who looks at it. _(sets drumm_watched_gun; goes to K_gun2_end)_
   - Says aloud: "Leave it where it lies. We will see who cannot help glancing at it."
   - Says aloud: "Let it sit, and let us see who watches."

## `K_gun2_end` - Behind the bar

- `K_gun2_end.01` **NARRATOR**: Drumm wraps the revolver in his handkerchief and pushes it deep into his coat. Nobody breathes.
- `K_gun2_end.02` **NARRATOR** _[only if drumm_watched_gun]_: Drumm folds his arms and watches the bar. He doesn't see anyone eye the holster as he had hoped they would.

_Next: K_loop_

## `K_x_notebook` - Beside the bar

_On entering: finds C_ROBBERY, journal: Dan's notebook: the 1927 robbery report says Simon never fired his revolver. Whitmore had a son, name unknown, about seven when he vanished.._

- `K_x_notebook.01` **NARRATOR**: Drumm kneels by Dan and, with a silent apology, opens the notebook Dan will never read from again.
- `K_x_notebook.02` **NARRATOR**: The last pages show a detailed scribble. Simon, 1927 robbery: never fired. Ask why one chamber is spent. Below it: Whitmore had a son, name unknown, about seven when he vanished.
- `K_x_notebook.03` **DRUMM**: He knew. Dan knew there was something wrong with that gun before any of us.

_Next: K_loop_

## `K_x_drummq` - The King's Head

_Decision belongs to Drumm (only they see the options)._

- `K_x_drummq.01` **DRUMM**: I want to know who went through that door to the back passage tonight, and I want the truth.
- `K_x_drummq.02` **DRUMM** (private: only Drumm sees this): Ask it in front of everyone and you may frighten the room into talking, or into silence. Take people one at a time behind the bar and you get more, but slower, and every minute gives whoever did this time to think.

**Decision**
1. Ask the whole room, plainly and loudly. _(sets drummq_loud, finds C_PAIVA_OUT, journal: Asked in front of everyone, Cameron admitted Paiva went through to the back passage before the lights failed.; goes to K_drummq_end)_
   - Says aloud: "Somebody went through that door and I need answers now."
   - Says aloud: "I will not whisper about a murder."
2. Take people aside, one at a time. _(sets drummq_quiet, finds C_PAIVA_OUT, C_VOICES, journal: Questioned alone, Cameron saw Paiva go to the back passage, and Nicole heard a gruff voice and a young quiet one at the office door.; goes to K_drummq_end)_
   - Says aloud: "I will speak to each of you alone."
   - Says aloud: "You first. Step this way."

_If nobody plays this character, the game picks for them automatically._

## `K_drummq_end` - The King's Head

- `K_drummq_end.01` **CAMERON** _[only if drummq_loud]_: Paiva did. A few minutes before the lights failed. I thought nothing of it, God forgive me.
- `K_drummq_end.02` **PAIVA** _[only if drummq_loud]_: A keg, sir. I was back in a minute.
- `K_drummq_end.03` **NARRATOR** _[only if drummq_loud]_: Simon stares at the floor and says nothing at all.
- `K_drummq_end.04` **CAMERON** _[only if drummq_quiet]_: Paiva went through, behind the bar. I did not think a thing of it until now.
- `K_drummq_end.05` **NICOLE** _[only if drummq_quiet]_: Two men, at the office door. One gruff, one younger and quiet. They asked if the old man was still in his corner.

_Next: K_loop_

---

# Part 5: Dawn, the accusation and the endings

## `K_finale` - The King's Head

- `K_finale.01` **NARRATOR**: The storm begins breaking up over the hills. Grey light is creeping in at the windows, and the room looks smaller than it did last night.
- `K_finale.02` **NARRATOR**: {cop} gathers everyone in front of the bar, and lays out what the night has turned up.
- `K_finale.03` **NARRATOR** _[only if clue C_PHONE found]_: The telephone line was dead from a quarter to eight, whatever Simon claimed about being on hold doesn't seem to line up.
- `K_finale.04` **NARRATOR** _[only if clue C_FUSE found]_: The main fuse was reseated by a hand. No storm did that.
- `K_finale.05` **NARRATOR** _[only if any of C_GUN, C_GUN2, C_ROBBERY]_: The revolver under the bar has been fired, and Simon's story about it does not match the old robbery report.
- `K_finale.06` **NARRATOR** _[only if clue C_PAIVA_OUT found]_: Somebody saw Paiva go through to the back passage before the lights failed, but Paiva claims to have been fetching a new keg.
- `K_finale.07` **NARRATOR** _[only if clue C_VOICES found]_: Two men were heard at the office door, one gruff, one young and quiet, asking if the old man was still in his corner.
- `K_finale.08` **NARRATOR** _[only if clue C_SAILING found]_: A newspaper notice for a noon sailing to New York was circled in pencil, and it was meant for somebody in this house.
- `K_finale.09` **NARRATOR** _[only if clue C_FRAME found]_: A bar rag, stiff with powder, was found in Liam's coat. Was it truly from behind the bar or is he hiding something?
- `K_finale.10` **NARRATOR** _[only if clue C_BROKE found]_: Henue's coat holds pawn tickets and a tailor's final demand. The playboy is penniless, and owes half the room. Was he trying to erase his debts and start over?
- `K_finale.11` **NARRATOR** _[only if any of C_PAPER, C_ENVELOPE]_: Jimbo carried an old clipping about Arthur Whitmore, and a warning that he knew who was there.
- `K_finale.12` **NARRATOR** _[only if any of C_ARGUMENT, C_LETTER]_: Simon was seen quarrelling with Arthur Whitmore, and a letter in Arthur's hand says he meant to leave.
- `K_finale.13` **NARRATOR**: It is not a great deal, or it is exactly enough. Before the road opens and the world comes in, someone has to say a name.

_Next: K_run_

## `K_run` - The King's Head

_Decision belongs to Paiva (only they see the options)._

- `K_run.01` **PAIVA** (private: only Paiva sees this): The ledger is sewn into your coat beside the ticket. The ship sails at noon, the sky is clearing, and for the first time all night the door is twenty paces away and nobody is watching it. Go now, or stay and bluff it out.

**Decision**
1. Bolt for the door with the ledger. _(sets paiva_run; goes to K_run_route)_
   - Says aloud: "I cannot stay. I cannot."
   - Says aloud: "Out of my way, all of you."
2. Stay where you are and bluff it out. _(sets paiva_stays; goes to K_final_accuse)_
   - Says aloud: "I have done nothing. Ask anyone."
   - Says aloud: "I will wait for the morning like the rest of you."

_If nobody plays this character, the game picks for them automatically._

## `K_run_caught` - The King's Head

_On entering: sets ledger_found, paiva_caught._

- `K_run_caught.01` **NARRATOR**: Paiva is on his feet and through the room before anyone can speak. But {cop} has been watching the door since the sailing notice turned up, and a hand closes on his collar before he reaches the street.
- `K_run_caught.02` **DAN**: Not so fast, lad. Where is it you are in such a hurry to go?
- `K_run_caught.03` **NARRATOR**: The coat tears. A flat book, black and heavy, wrapped in oilcloth, falls to the floor, and a ticket for the noon sailing from Danbury flutters after it.
- `K_run_caught.04` **WESTON**: Arthur's ledger!

_Next: K_final_accuse_

## `K_run_escape` - The King's Head

_On entering: sets paiva_escaped._

- `K_run_escape.01` **NARRATOR**: Paiva is on his feet and through the room before anyone can speak. The door bangs, and by the time {cop} reaches the street there is nothing but rain and the sound of a man running.
- `K_run_escape.02` **SIMON**: That crook! He had the ledger all along.
- `K_run_escape.03` **NARRATOR**: Simon is left looking at the empty doorway as if it has taken the floor from under him.

_Next: K_final_accuse_

## `K_final_accuse` - The King's Head

_The whole room votes, and everyone must agree._

- `K_final_accuse.01` **NARRATOR**: Everything the night has given you is on the table. Whoever you name will be taken away, and whoever you do not name will walk out of that door when it opens.

**Decision**
1. Name Simon and Paiva as partners in the murder. _(sets acc_both; goes to K_final_route)_
   - Says aloud: "It was Simon and Paiva together. One pulled the fuse, and one fired the shot."
   - Says aloud: "They must've planned it between themselves, and Jimbo paid for it."
2. Name Simon alone. _(sets acc_simon; goes to K_final_route)_
   - Says aloud: "It was Simon. This is his house, his gun, his secret."
   - Says aloud: "The landlord, and nobody else."
3. Name Paiva alone. _(sets acc_paiva; goes to K_final_route)_
   - Says aloud: "It was Paiva. The quiet one, who was in the passage."
   - Says aloud: "The bartender with a ticket in his coat."
4. Name Weston, the stranger with a grudge. _(sets acc_weston; goes to K_final_route)_
   - Says aloud: "The stranger. A man who lies about where he has been."
   - Says aloud: "Weston had every reason to hate this house."
5. Name Abaigh and Henue, who had money to protect. _(sets acc_money; goes to K_final_route)_
   - Says aloud: "The two with the money. There is always money in these things."
   - Says aloud: "Abaigh and Henue, and what they stood to lose."
6. Name Liam, who had the rag and the torn notice. _(sets acc_liam; goes to K_final_route)_
   - Says aloud: "The troublemaker. A rag from behind the bar in his own coat."
   - Says aloud: "Liam, and the things he kept in his pockets."

## `K_weston_last` - The King's Head

_Decision belongs to Weston (only they see the options)._

- `K_weston_last.01` **NARRATOR**: Simon is led towards the door. Weston steps into his path, and the room goes silent.
- `K_weston_last.02` **WESTON** (private: only Weston sees this): This is the only chance you will ever get. The man who was in this room the night your father vanished is an arm's length away, and in a minute he will be gone. If you came for justice you cannot ask quietly. If you came for the truth, you can.

**Decision**
1. Ask Simon quietly the one question you came to ask. _(only if not weston_revenge; sets weston_asked_quiet; goes to K_weston_last_end)_
   - Says aloud: "Simon, I will ask you only once."
   - Says aloud: "I do not want your name. I want the truth."
2. Take Simon by the collar and demand the truth in front of everyone. _(sets weston_demanded; goes to K_weston_last_end)_
   - Says aloud: "You will answer me. Here, now, in front of all of them."
   - Says aloud: "Twenty years I have waited for this."
3. Step aside and say nothing. Some answers weigh more than the question. _(sets weston_walked; goes to K_weston_last_end)_
   - Says aloud: "Go on. I have nothing to ask you."
   - Says aloud: "Take him out of here."

_If nobody plays this character, the game picks for them automatically._

## `K_weston_last_end` - The King's Head

- `K_weston_last_end.01` **WESTON** _[only if weston_asked_quiet]_: Simon. One question. What happened to my father?
- `K_weston_last_end.02` **SIMON** _[only if weston_asked_quiet]_: After finding out my wife and your father were having an affair I couldn't take it. I was so enraged I clubbed him over the head in the cellar, in the autumn of 'fourteen. I thought he was dead so I left him lying there. When I went back, he was gone. You have to understand boy, he turned my life upside down. My wife was no longer my wife and the son I hoped to have was not my son. He was just an extension of my hatred towards your father and my wife. No boy deserves to grow up fatherless. But it was too late before I realized that. All I could do to square the debt was give him a job and a share of the fortune he deserved.
- `K_weston_last_end.03` **WESTON** _[only if weston_demanded]_: Tell me what you did to my father!
- `K_weston_last_end.04` **SIMON** _[only if weston_demanded]_: All right, you want the truth? Fine. When I found out my wife and your father were carrying on behind my back, something in me snapped! I went down to that cellar in the autumn of '14 and I clubbed him over the head! I left him lying there for dead. Do you have any idea what he did to me, boy? He tore my whole life apart! My wife was not my wife anymore, and the son I prayed for was not even mine, just a living monument to their betrayal! No boy deserves to grow up without a father, even if it took me years to swallow my pride and see it! By then, all I could do was give him a job and a share of the fortune he deserved!
- `K_weston_last_end.05` **NARRATOR** _[only if (weston_asked_quiet or weston_demanded)]_: Weston lets go of the collar and steps back. He has what he came for, or what he feared, and he does not stay to hear any more.
- `K_weston_last_end.06` **NARRATOR** _[only if weston_walked]_: Weston looks at Simon for a long moment and then steps out of his way. Whatever he came to ask, he keeps it.

_Next: K_weston_route_

## `END_justice` - The King's Head

- `END_justice.01` **NARRATOR**: Simon and Paiva are taken away together, and neither of them looks at the other. The ledger goes into an evidence box, with every debt and every secret it holds.
- `END_justice.02` **NARRATOR**: Jimbo spent twenty years being told he was imagining things. In the end he was the only one in the pub who had it right.
- `END_justice.03` **NARRATOR** _[only if weston_asked_quiet]_: Simon, broken, has told Weston the whole of it. When he uncovered his wife's affair with Arthur Whitmore, and learned the child he hoped for was not truly his, he cornered Whitmore in the cellar in the autumn of 1914, struck him down, and left him for dead. When he returned at dawn, there was nothing left but a smear on the flags and an open back door.
- `END_justice.04` **NARRATOR** _[only if weston_asked_quiet]_: Kevin's old letter was never a goodbye from a dead man. Arthur had got up, and walked away from all of it.
- `END_justice.05` **NARRATOR** _[only if weston_asked_quiet]_: A month later a postcard reaches Weston from a harbour town across the sea. It carries no name, and the writing is one he last saw when he was seven years old. Arthur Whitmore is alive.
- `END_justice.06` **NARRATOR** _[only if weston_demanded]_: Simon's confession is all that anyone hears: he killed Arthur Whitmore twenty years ago after discovering Arthur's affair with his wife. Weston stops listening there, and never asks whether there is more.
- `END_justice.07` **NARRATOR** _[only if weston_demanded]_: For the rest of his life Weston believes his father was murdered in this house, and that justice, of a kind, came late. Arthur Whitmore is dead, as far as anyone will ever know.
- `END_justice.08` **NARRATOR** _[only if weston_walked]_: Weston never says a word about why he came. Whatever he was looking for, he walks out of the King's Head with it, and what became of Arthur Whitmore stays an open question.

_THE END: Justice served_

## `END_unproven` - The King's Head

- `END_unproven.01` **NARRATOR**: You named the right two, and it was not enough. With no ledger and no proof that holds, the magistrate sends Simon and Paiva home by Tuesday.
- `END_unproven.02` **NARRATOR**: By Wednesday Paiva is on a ship, and the ledger is in his coat. Jimbo is still dead.

_THE END: Right answer, thin proof (offers Try again)_

## `END_paiva_gone` - The King's Head

- `END_paiva_gone.01` **NARRATOR**: Simon is taken away and the whole truth is on his face. Paiva is a name on a passenger list that never reaches America, and the ledger is gone with him.
- `END_paiva_gone.02` **NARRATOR**: Half the town sleeps better. The other half sleeps worse.
- `END_paiva_gone.03` **NARRATOR** _[only if weston_asked_quiet]_: Simon, broken, has told Weston the whole of it. When he uncovered his wife's affair with Arthur Whitmore, and learned the child he hoped for was not truly his, he cornered Whitmore in the cellar in the autumn of 1914, struck him down, and left him for dead. When he returned at dawn, there was nothing left but a smear on the flags and an open back door.
- `END_paiva_gone.04` **NARRATOR** _[only if weston_asked_quiet]_: Kevin's old letter was never a goodbye from a dead man. Arthur had got up, and walked away from all of it.
- `END_paiva_gone.05` **NARRATOR** _[only if weston_asked_quiet]_: A month later a postcard reaches Weston from a harbour town across the sea. It carries no name, and the writing is one he last saw when he was seven years old. Arthur Whitmore is alive.
- `END_paiva_gone.06` **NARRATOR** _[only if weston_demanded]_: Simon's confession is all that anyone hears: he killed Arthur Whitmore twenty years ago after discovering Arthur's affair with his wife. Weston stops listening there, and never asks whether there is more.
- `END_paiva_gone.07` **NARRATOR** _[only if weston_demanded]_: For the rest of his life Weston believes his father was murdered in this house, and that justice, of a kind, came late. Arthur Whitmore is dead, as far as anyone will ever know.
- `END_paiva_gone.08` **NARRATOR** _[only if weston_walked]_: Weston never says a word about why he came. Whatever he was looking for, he walks out of the King's Head with it, and what became of Arthur Whitmore stays an open question.

_THE END: One gets away (offers Try again)_

## `END_paiva_free` - The King's Head

- `END_paiva_free.01` **NARRATOR**: Simon is taken. Paiva pours the last of the stout, clears the glasses, and is on the noon sailing to New York with the ledger in his coat.
- `END_paiva_free.02` **NARRATOR**: Nobody thinks to look at the quiet one.

_THE END: One gets away (offers Try again)_

## `END_simon_free` - The King's Head

- `END_simon_free.01` **NARRATOR**: Paiva is taken, and he says nothing in his own defence. Simon wipes down his bar, and the old ledger stays wherever he has always kept its secrets.
- `END_simon_free.02` **NARRATOR**: Jimbo's stool is never sat in again. Simon still opens at noon.

_THE END: One gets away (offers Try again)_

## `END_wrong` - The King's Head

- `END_wrong.01` **NARRATOR**: The room names the wrong people. The real killers watch it happen and say nothing, and by noon the case is closed.
- `END_wrong.02` **NARRATOR** _[only if acc_liam]_: Liam is led away protesting, and Simon pours him one for the road.
- `END_wrong.03` **NARRATOR**: Simon pours drinks. Paiva takes his ship.

_THE END: The wrong people are named (offers Try again)_

---

# Appendix A: how the story is routed

- `K_loop`: if paiva_shot and actions left at most 0 go to K_finale; if actions left at most 0 go to K_storm2; if actions left <= 4 and !henue_stood and !paiva_shot go to K_henue_stand; otherwise go to K_hub
- `K_x_bar_route`: if paiva_shot go to K_x_gun2; otherwise go to K_x_bar
- `K_back_to_dan`: otherwise go to K_finale
- `K_coats_route`: if simon_framed_liam go to K_liam_rag; otherwise go to K_loop
- `K_run_route`: if clue C_SAILING found or (clue C_PAIVA_OUT found and clue C_FUSE found) or drumm_firm go to K_run_caught; otherwise go to K_run_escape
- `K_final_route`: if acc_weston go to END_wrong; if acc_money go to END_wrong; if acc_liam go to END_wrong; if acc_simon go to END_paiva_free; if acc_paiva go to END_simon_free; if (acc_both and paiva_escaped) go to K_weston_last; if (acc_both and (ledger_found or strong(d))) go to K_weston_last; if acc_both go to END_unproven; otherwise go to END_wrong
- `K_weston_route`: if paiva_escaped go to END_paiva_gone; otherwise go to END_justice
- `ACC_route`: if !(flags(d).acc_call or []).some(isAccuse) go to K_police; otherwise go to ACC_pick
- `ACC_tally`: if agreed(d, lastDone(d)) go to ACC_resolve; if current(d) !== -1 go to ACC_pitch; otherwise go to K_police
- `ACC_resolve`: if accusers(d)[lastDone(d)].ids.slice().sort().join() === TRUTH.join() go to ACC_end_right; if accusers(d)[lastDone(d)].ids.join() === 'simon' go to ACC_end_partial; otherwise go to ACC_end_wrong

---

# Appendix B: the cast and their role cards

Each card is shown to the player who holds the character. The secret is only for that player.

## Abaigh (`abaigh`, 38)

- **Role:** Wealthy and extravagant.
- **Summary:** Rich, generous with her money and careful never to explain where it came from.
- **Card title:** Rich, extravagant, and not telling.
- **Personality:** Generous and theatrical. Deflects questions about money with a laugh.
- **Voice:** Warm, grand and a little too loud.
- **Wants:** To enjoy a night away from the children and keep her family's past buried.
- **Fears:** That people learn how the family fortune was made.
- **Ties:** Nicole and Caitlin: friends for years; Henue: you gave him a hundred pounds in the autumn for an investment and have heard nothing since
- **Acting tips:** Buy a round when the mood turns. Change the subject when money comes up.
- **Secret (only this player sees it):** Your father was one of the men in Arthur Whitmore's arrangement, and your family's money came from it.

## Nicole (`nicole`, 36)

- **Role:** Fearful but adventurous.
- **Summary:** Curious about everything and startled by most of it.
- **Card title:** Nervous, curious, sees too much.
- **Personality:** Jumps at noises and asks the questions others avoid. Brave in short bursts.
- **Voice:** Quick and breathless.
- **Wants:** A good night out, and to feel safe.
- **Fears:** The dark, and being the one who spoke up.
- **Ties:** Abaigh and Caitlin: oldest friends
- **Acting tips:** Let your fear show before you let your courage show.
- **Secret (only this player sees it):** You overheard something about Jimbo earlier tonight and have told nobody.

## Caitlin (`caitlin`, 37)

- **Role:** Intimidating, kind once you know her.
- **Summary:** Blunt on the surface, loyal underneath.
- **Card title:** Hard to approach, loyal once you have.
- **Personality:** Direct and unimpressed by charm. Protective of her friends.
- **Voice:** Low, flat and exact.
- **Wants:** To keep her friends out of trouble.
- **Fears:** Being made to speak before she is ready.
- **Ties:** Abaigh and Nicole: closest friends
- **Acting tips:** Say less than you know.
- **Secret (only this player sees it):** You know Jimbo meant to confront somebody tonight, and you have been secretly seeing Henue on Thursdays and lent him sixty pounds from your husband's tin.

## Cameron (`cameron`, 28)

- **Role:** Bartender.
- **Summary:** Finds everything a joke until it stops being funny.
- **Card title:** The bartender who cannot take anything seriously.
- **Personality:** Jokes through every awkward moment. Notices more than he lets on.
- **Voice:** Easy, teasing, quick.
- **Wants:** A quiet shift and a laugh.
- **Fears:** Being the one the police look at.
- **Ties:** Paiva: the other bartender; Simon: his employer
- **Acting tips:** Keep joking until the moment it genuinely stops being funny.
- **Secret (only this player sees it):** You know where Simon keeps the revolver behind the bar, and you saw Paiva leave shortly before the lights went out.

## Jimbo (`jimbo`, 68)

- **Role:** A regular for decades.
- **Summary:** Grumpy, suspicious, and convinced everyone is out to get him.
- **Card title:** The old man everybody ignores.
- **Personality:** Grumpy and distrustful. Has been right for twenty years and nobody believed him.
- **Voice:** Gravelly and complaining.
- **Wants:** For somebody to finally listen.
- **Fears:** Being proved right too late.
- **Ties:** His wife: the only one who steadies him; Simon: knows he lied about 1914
- **Acting tips:** Mutter your suspicions where others can hear them.
- **Secret (only this player sees it):** Two nights ago you overheard Simon and Paiva talking about the ledger while pretending to sleep.

## Julie (`wife`, 64)

- **Role:** Jimbo's wife.
- **Summary:** Sweet and welcoming, and the only person who keeps Jimbo in check.
- **Card title:** The gentle one who keeps Jimbo in line.
- **Personality:** Warm and patient. Worried for her husband.
- **Voice:** Soft and kind.
- **Wants:** To get Jimbo home safely.
- **Fears:** What he has been keeping from her.
- **Ties:** Jimbo: forty years married
- **Acting tips:** Treat his suspicions kindly, even when you doubt them.
- **Secret (only this player sees it):** Jimbo said something shady was going on, and you have an envelope he asked you to keep.

## Paiva (`paiva`, 22)

- **Role:** Bartender.
- **Summary:** Quiet, dependable, and eager to get home.
- **Card title:** The quiet bartender with somewhere else to be.
- **Personality:** Reserved and impatient. Hides his nerves behind tiredness.
- **Voice:** Short, polite, distant.
- **Wants:** To leave on tomorrow's ship with the ledger.
- **Fears:** Being stopped before he reaches the boat.
- **Ties:** Simon: his employer and his partner in this; Cameron: the other bartender
- **Acting tips:** Stay quiet. Your impatience is your cover.
- **Secret (only this player sees it):** You and Simon have been planning to silence Jimbo, but you mean to take the whole ledger, leave Simon with nothing, and take the earliest ship tomorrow morning.

## Kevin (`kevin`, 32)

- **Role:** Newsboy on the corner.
- **Summary:** Knows everyone, and everyone knows him.
- **Card title:** He knows everyone and everyone knows him.
- **Personality:** Chatty and watchful. Keeps old clippings and old guilt.
- **Voice:** Quick, friendly, a seller's patter.
- **Wants:** To sell his last paper and get out of the rain.
- **Fears:** Saying the one thing that unlocks the past.
- **Ties:** Jimbo: an old regular; Simon: saw him with Arthur in 1914
- **Acting tips:** Let people underestimate you.
- **Secret (only this player sees it):** As a boy you carried Susan's letter to Arthur in 1912, and you still hold Arthur's undelivered reply. Susan is Simon's wife.

## Constable Dan (`dan`, 41)

- **Role:** Garda officer.
- **Summary:** Wants cold facts and to be home before supper.
- **Card title:** Wants the facts and his supper.
- **Personality:** Methodical and dry. Impatient with guesswork.
- **Voice:** Level, official.
- **Wants:** Cold facts and a quick close.
- **Fears:** An open file that follows him home.
- **Ties:** Drumm: his new partner
- **Acting tips:** Ask for facts, not opinions.
- **Secret (only this player sees it):** You were a young constable in 1914 and knew Arthur Whitmore had a son, but never learned his name.

## Constable Drumm (`drumm`, 24)

- **Role:** New to the force.
- **Summary:** Fresh eyes, big shoes to fill, and the occasional wrong conclusion.
- **Card title:** New on the force and seeing it fresh.
- **Personality:** Keen and earnest. Sometimes confidently wrong.
- **Voice:** Bright, a little formal.
- **Wants:** To prove he belongs.
- **Fears:** Getting it wrong in front of Dan.
- **Ties:** Dan: his senior partner
- **Acting tips:** Ask the question nobody else thought to ask.
- **Secret (only this player sees it):** You noticed something about the room that Dan overlooked, and you are not sure it matters.

## Henue (`henue`, 45)

- **Role:** Looks rich. Is broke.
- **Summary:** A playboy philanthropist on the surface, living on credit and other people's money underneath.
- **Card title:** Looks like money. Is broke.
- **Personality:** Charming, generous and careless with other people's cash. Thinks everything and everyone can be bought, because it is how he survives.
- **Voice:** Smooth, amused, a little too loud.
- **Wants:** To keep the party going and nobody finding out.
- **Fears:** The tab coming due, and everyone in the room finding out he has nothing.
- **Ties:** Abaigh: gave him a hundred pounds in the autumn for an "investment" he lost gambling; Caitlin: sees him on Thursdays and gave him sixty; Simon: the final demand for the room upstairs
- **Acting tips:** Buy a round before anybody asks who is paying. The more it costs, the larger you smile.
- **Secret (only this player sees it):** You are penniless. Your envelope is a final demand from Simon, you owe Jimbo two hundred pounds, and half the room has lent you money without knowing it. Abaigh's hundred, which you called an investment, went on the cards in a week.

## Liam (`liam`, 30)

- **Role:** Troublemaker.
- **Summary:** Only interested in what things cost and who can be talked round.
- **Card title:** The troublemaker.
- **Personality:** Cheeky and acquisitive. Looks for the angle in everything.
- **Voice:** Cocky and quick.
- **Wants:** To come out ahead.
- **Fears:** Being caught with something he should not have.
- **Ties:** Weston: tonight's conversation partner; Kevin: the newsboy he haggled with
- **Acting tips:** Boast about money. Scoff at sentiment.
- **Secret (only this player sees it):** You bargained Kevin down for the last paper of the night and tore a notice out of it.

## Weston (`weston`, 27)

- **Role:** Well-travelled stranger.
- **Summary:** Has been everywhere in the world, he says, except this pub.
- **Card title:** The traveller who has not been here before. Or so he says.
- **Personality:** Polished and measured. Turns every question back on the asker.
- **Voice:** Calm, cultured, a storyteller's pace.
- **Wants:** To learn what happened to his father.
- **Fears:** That the answer is worse than not knowing.
- **Ties:** Simon, Kevin and Jimbo: all knew his father
- **Acting tips:** Tell travel stories that circle the real one.
- **Secret (only this player sees it):** You are Arthur Whitmore's son, and you fled this town as a seven-year-old. What you do with that tonight is your choice.

## Simon (`simon`, 44)

- **Role:** Owner of the King's Head.
- **Summary:** Has lived above the bar for twenty years and never had trouble with the locals.
- **Card title:** The owner, with a call on hold and a secret in the cellar of his past.
- **Personality:** Harassed and proud. A man guarding his reputation.
- **Voice:** Gruff, hospitable, defensive when pressed.
- **Wants:** To keep the ledger and his name.
- **Fears:** The old suspicion returning.
- **Ties:** Paiva: bartender, and more than that; Jimbo: the man who knows too much
- **Acting tips:** Complain about the distributor to explain why you are distracted.
- **Secret (only this player sees it):** You discovered Arthur and your wife were having an affair, so you attacked Arthur in a fit of rage. Your wife raised Paiva, but you kicked her out after discovering the affair. You employ Paiva to make yourself feel like a good man. You took the ledger from Arthur's desk after he vanished, you believe you killed him, and you and Paiva have decided Jimbo must be silenced. You are ready to put it on somebody else.

---

# Appendix C: the endings and what they score

- `ACC_end_right`: Right answer, no evidence (outcome score 50%)
- `ACC_end_partial`: Half the truth (outcome score 30%)
- `ACC_end_wrong`: The wrong people are named (outcome score 0%)
- `END_justice`: Justice served (outcome score 100%)
- `END_unproven`: Right answer, thin proof (outcome score 50%)
- `END_paiva_gone`: Paiva got away with the ledger (outcome score 40%)
- `END_paiva_free`: Paiva walked free (outcome score 30%)
- `END_simon_free`: Simon walked free (outcome score 30%)
- `END_wrong`: The wrong people are named (outcome score 0%)

_383 script lines in all._
