# The King's Head: Complete Project Overview

Paste this whole file into a new chat to continue exactly where this one stopped. It records every design decision made for the third mystery, "The King's Head", the hidden truth, every character secret, every clue and flag, the engine work that was needed, what exists in the repo, how it was tested, what is still unverified, and the next steps. It sits alongside `PROJECT_OVERVIEW.md`, which covers the whole platform and the first two mysteries (Last Shift and The Unsent Letter).

Last updated: 11 December 2026. Nothing described here has been committed or pushed. Git shows modified `js/engine.js`, `js/mp/game.js`, `js/mp/narrator.js`, `js/score.js`, `js/stage.js`, `server/server.js`, `stories/manifest.json`, `tools/mp-test.js`, `package.json`, and new untracked `stories/kings-head/`, `tools/kings-head-accusation.js`, `tools/kings-head-story.js`, `PROJECT_OVERVIEW.md` and this file.

---

## 1. One-paragraph summary

"The King's Head" is a 1934 Irish pub murder mystery for the existing multiplayer story platform. A narrator (game master) runs a branching, script-based game on the owner's laptop, and players claim characters and read scripted lines aloud from their phones, making private decisions that only they can see. Fourteen characters can be human-played or game-played (a minimum of three humans). Jimbo, an old regular, is shot dead in a blackout during a thunderstorm. The murder is a distraction from the real story: a stolen ledger and a buried secret from twenty years ago involving Arthur Whitmore, a vanished philanthropist. The group investigates under Constable Dan, who is shot dead in a second blackout if the bartender Paiva cracks under stress, after which Constable Drumm takes over. The game ends with an accusation vote and one of six endings, with Arthur's fate (alive, dead or unresolved) depending on how Weston chose to answer why he came.

- Repo: `/Users/liamohanlon/murder-mystery` (GitHub `lilcatman212/lastchance`, branch `main`). The story is a story pack at `stories/kings-head/`.
- Source material: the owner's brainstorm transcripts `/Users/liamohanlon/Downloads/Kings Head.txt` and `/Users/liamohanlon/Downloads/Untitled document.txt` (an earlier AI-assisted design chat plus the owner's revisions).
- Status: playable from the prologue to six endings. Automated tests and 31 headless playthroughs pass, and two full games (one through the investigation and finale, one through the early accusation round) were played in a live room with two bot players and the browser as narrator. It has not yet been played by real people on phones.

---

## 2. How to run and test

From the repo root `/Users/liamohanlon/murder-mystery`:

- Install: `npm install`
- Start the server: `PORT=3100 node server/server.js` (default 3000). Choose "The King's Head" on the title screen, host a room, share the code or QR.
- Whole test suite (default story is Last Shift): `npm test` currently runs 54 checks, all passing. It includes new live-room tests for the collect round, forced votes and the story-named default option.
- Story checks for this story: `node tools/verify.js --story=kings-head` (currently "86 scenes, all reachable, no dead ends, 9 end scenes"). Also passes for the other stories (Last Shift 152 scenes, The Unsent Letter 112).
- Regenerate this story's roles list after any change to spoken lines or speakers: `node tools/roles.js --story=kings-head`, then restart the server (the server reads `roles.js` only at startup).
- `STORY=kings-head npm test` runs the choice-line checks against this story. Two live tests fail by design (they use Last Shift role ids and a role-playing narrator): "an unknown option is rejected and the round waits for everyone" and "the narrator receives every pick once all have answered". Everything else passes. This is expected until story-specific fixtures are written.
- Terminal quirk during development: the shared terminal sometimes started in the home directory, so always `cd /Users/liamohanlon/murder-mystery` first. Workspace text search timed out repeatedly, so file lookups used the terminal or direct reads.

### Story playthrough tests (in the repo)

`npm run test:kings-head` runs two headless playthrough scripts. They load the story files into a Node `vm`, stub the engine hook, and drive choices by label or by hidden-decision index. Exit code is non-zero on any failure.

- `tools/kings-head-accusation.js`: the first-blackout accusation round. Seven cases: everyone calls the police, a right accusation with everyone agreeing, Simon alone, a wrong accusation, a disregarded first accusation then a right second one, all disregarded falling back to the police, and "Try again" returning to the choice with a clean slate.
- `tools/kings-head-story.js`: 29 cases covering the calm and shoot paths (stress driven), minor character defaults, Henue's reward loosening silent witnesses, Drumm sharing the hub after Dan dies, all three of Drumm's command options (locked room catches Paiva, asking for help makes silent witnesses talk, sending Kevin adds an action), the finale and every ending, all three Weston outcomes (alive, believed dead, open question), the score rows, Simon framing Liam, Henue's debts and Caitlin's admission.

Two earlier throwaway scripts in `/tmp` (opening beat attribution, the Dan-to-Drumm stand-in check) were not kept.

### Live playtest harness (not in the repo)

A live run was done with a temporary bot script at `/tmp/bots.js` (two WebSocket players, one claiming Paiva, Nicole, Kevin and the wife, the other Simon, Liam, Cameron and Weston), with the narrator played in the shared browser by an autoplay loop that clicks Continue and picks hub options. Rebuild this if a live regression run is wanted.

---

## 3. Working agreement with the owner (carry into the next chat)

- Short, impersonal replies. No emojis. No time estimates.
- The owner prefers to plan, approve, then build. For this project: ideas were worked out in conversation, the plan was approved, then the engine and story were built.
- Be honest about progress. Never claim work is done without having done it.
- Do not create markdown files unless asked (this file and `PROJECT_OVERVIEW.md` were both requested).
- Prefer editing existing files and read before editing. Files may be changed by a formatter or the owner between turns, so re-read before editing.
- The owner calls the narrator "the game master". They want the game fun and inviting, phone-first, soft non-neon colours, animated transitions.
- Do not commit or push unless asked.
- The owner makes creative decisions ("I like Kevin's connection with the letter"); the assistant proposes options with a recommendation and flags contradictions. Open questions that were left to be "figured out as we write the scene play" include Weston's choices (now done) and other items listed in section 14.

---

## 4. The hidden truth (game master only)

### 4.1 Setting and dates

- Place: a small Irish town, the King's Head pub at the top of the high street. Time: Saturday 8 December 1934, evening, a cold wet night with a storm coming. Engine epoch `[1934, 11, 8]`, start time 19:00.
- Twenty years earlier is autumn 1914, the autumn the Great War began. This gives the town a believable rumour that Arthur had "gone to the war".
- The currency and period details used: pennies and twopence for the paper, pounds and shillings, stout, the Guards (the Irish police, a shift from the earlier "constables" wording), Cobh to New York sailings, the telephone exchange, mains electricity with a fuse board (a town, not rural Ireland, which got electricity in the 1940s). The Economic War with Britain and the Depression make secret debts, loans and emigration plausible.

### 4.2 The people and their relationships

- **Arthur Whitmore**: a wealthy businessman, investor and local benefactor who gave the church its roof and the school its books. He secretly controlled the town through money and favours, owned or lent to nearly every shop on the high street, and ran a private financial arrangement among prominent locals, recorded in the Black Ledger. He vanished in autumn 1914.
- **Simon**: owner of the King's Head, born in 1890 (44 now). His family has kept the pub for four generations; he has lived above the bar for twenty years. His wife was **Susan**. Arthur seduced Susan; she became pregnant. Simon found Susan's 1912 letter to Arthur (the letter predates Paiva's birth, which hints Paiva's age to observant players), confronted Arthur outside the pub (Kevin saw it), and left Susan because he could no longer see her the same way. He feels guilty and later hired Paiva as his bartender, though he is hard on him.
- **Paiva**: Arthur's illegitimate son by Susan, born 1912 (22). Susan remarried a cruel man and Paiva had a hard upbringing. Paiva knows Arthur as the man who hurt his mother and knows Simon is in the crime. He does not care about Simon, who has always been hard on him. He plans to leave tomorrow on a noon sailing from Cobh to New York and to steal the entire ledger (and money) from Simon first.
- **Weston**: Arthur's legitimate son, born 1907 (27). He was seven when he ran out of the pub in a panic, twenty years ago, and has travelled the world since. He tells everyone he has never set foot in the King's Head, which is false. Why he came back is his decision in the game (section 8).
- **Kevin**: now about 32; as a boy of about ten he was a newsboy who carried a letter from Susan to Arthur in autumn 1912. Simon took it from his hand at the bar. Kevin saw Simon confront Arthur outside the pub. In 1914 Arthur gave him an undelivered reply for Susan and vanished before Kevin could deliver it. Kevin has kept the sealed reply and a clipping with a photograph of Arthur outside the pub with Simon in the background for twenty years.
- **Jimbo**: about 68, a regular for thirty years, grumpy and sure everyone is out to get him. He knew Arthur. He was one of the last to see Arthur and knows Simon lied about that night. Nobody believed him for twenty years. Two nights before the story he lay with his head on the table pretending to sleep off the drink and overheard Simon and Paiva talking about the ledger and about him.
- **Julie** (Jimbo's wife): about 64, optional character (the game can play her). Sweet and welcoming; she keeps Jimbo in check. Her role id is `wife` and she is displayed as "Julie".
- **Dan**: about 41, a Garda officer. He was a young constable in 1914, knew Arthur had a son but never learned the boy's name, and handled the 1927 robbery report in which Simon never fired his revolver. He wants cold facts and to be home before supper.
- **Drumm**: about 24, six weeks on the force. Fresh eyes, big shoes to fill, occasionally wrong. He notices that the first blackout did not look like the storm.
- **Abaigh**: wealthy and extravagant, about 38. Her father was one of the four men connected to Arthur's arrangement; her family's money came from it and she hides that. A red herring: she owed Jimbo forty pounds and repaid it, which looks like blackmail money.
- **Nicole**: about 36, fearful but adventurous. She passed the office door in the back passage and heard two low voices: "is the old man still in his corner?" and "same as always" (one gruff, one younger and quieter). She is afraid to say so.
- **Caitlin**: about 37, intimidating but kind once you know her. Jimbo told her yesterday that he meant to have it out with somebody tonight, and looked at the bar when he said it. She also lacks loyalty to her husband Evan and her friends: she remarks aloud how handsome Henue is (Nicole: "Caitlin! You have Evan at home."), has been seeing Henue on Thursday afternoons for two months, and last week lent him sixty pounds from Evan's savings tin.
- **Cameron**: about 28, bartender 1. He cannot be serious until it stops being funny. He saw Paiva go to the back passage before the lights failed, and knows where Simon keeps the revolver.
- **Henue**: about 45, the playboy philanthropist everyone sees as rich, who thinks everyone has a price and that anything can be bought. He is actually broke and has been for a year. Every round he buys is on a tab he cannot pay, he owes Jimbo two hundred pounds, Simon is pressing him for rent on the private room upstairs, in the autumn he took a hundred pounds from Abaigh for an "investment" and lost it gambling within a week (Abaigh still thinks it is invested), and sixty came from Caitlin's husband Evan's tin. His envelope is Simon's final demand, and his coat holds pawn tickets and a tailor's final demand. He is the red herring: broke men with debts to a victim look guilty. His fifty-pound reward is a bluff funded by Abaigh's loan.
- **Liam**: about 30, "Me", the troublemaker (Liam and "Me" are the same character). He bought the last paper from Kevin for a penny, bargaining him down. A sailing notice for the noon ship was ringed in pencil in that paper.
- **The fourth person tied to 1914** (alongside Simon, Jimbo and Kevin, with Weston as the returning son): Abaigh's father, who is not present.

### 4.3 What really happened to Arthur

- The owner's settled position: Arthur's fate is an outcome that depends on how Weston answers why he came. The reconciliation used: **Simon believes he killed Arthur** (he struck him down in the cellar in autumn 1914 and left him for dead) but **Arthur survived**, got up and walked away. Simon took the ledger from Arthur's desk after he vanished, as payback, and has hidden it for twenty years. The town originally suspected Simon of murder and was just beginning to forget; Simon lied about that night to avoid drawing attention.
- Evidence for Arthur leaving voluntarily: Kevin's undelivered reply: "I cannot acknowledge the child and I will not answer for it. I enclose what I can spare. I must leave for a while. Do not look for me. A."

### 4.4 The Black Ledger

- A handwritten private book of who borrowed from Arthur and on what terms: names, sums, dates, collateral, promissory notes, guarantors, bribes paid and favours owed. It is believable for 1934 because lenders could call in the notes (legal and economic leverage), a trading history could vouch for a stranger's credit when loans ran on character and references (Paiva in America), and it is blackmail material about who borrowed secretly and which families hide how they got rich. It deliberately avoids anything like modern account numbers.
- It is what Simon wants to keep hidden, what Jimbo threatened to expose, and what Paiva intends to steal.
- In the game the ledger is sewn into Paiva's coat lining beside his ticket.

### 4.5 The crime in order

1. Jimbo told Simon earlier (in the brainstorm) that he knows. Two nights ago Jimbo overheard Simon and Paiva.
2. Tonight Simon is "on hold" on the telephone, but the line has been dead since a quarter to eight; he keeps the receiver off the hook as an alibi.
3. Kevin sells his last paper outside to Liam, who haggles it down. Kevin had promised that paper to Paiva (it carries the ringed sailing notice).
4. Rain begins; Kevin comes inside. The storm builds.
5. **First thunder**: Paiva leaves for the back passage "to tap a keg" (Cameron sees him go), pulls the main fuse (lights out), and wipes or leaves the board. In the dark Simon takes the revolver from beside the till, crosses to the corner seat and shoots Jimbo on the thunderclap, which masks the shot ("nobody heard anything but the thunder"). Simon wipes the revolver or puts it straight back. Paiva reseats the fuse and is back behind the bar before anyone counts to twenty. The lights return. The shot being masked by thunder replaced the earlier "breeze" clue.
6. The group decides to call the Guards or accuse (section 7). Dan and Drumm arrive.
7. Investigation (section 9).
8. **Second thunder**: the storm itself cuts the power. If Paiva's stress is high enough, he reaches under the bar, draws the same revolver and shoots Dan in a panic. Nobody suspects the quiet bartender. The lead then switches to Drumm.
9. Finale: Paiva decides whether to bolt for the noon sailing; the group votes on who to name; endings follow.

---

## 5. Design decisions (what was agreed and what was dropped)

These are the final answers the owner gave, including changes of mind.

- Time period: 1920s to 1940s traditional pub, finalised as Ireland 1934.
- Format: originally an in-person party game with character sheets. It became a hybrid script game on the existing multiplayer platform (phones, narrator laptop), with unclaimed characters played by the game.
- Murderers: two people conspiring. Simon and Paiva decided together. The shape changed: they are partners, but Paiva double-crosses Simon. Simon shoots Jimbo; Paiva pulls the fuse; Paiva later shoots Dan.
- Tone: a serious murder mystery with comedic characters.
- Ending: multiple possible endings based on discoveries.
- Jimbo's death: a distraction from a larger crime (the ledger and 1914).
- Wife: an optional character with an alternative clue if absent (her envelope is a physical clue anyone can find through the clipping and pencilled note).
- Duration: under 90 minutes. The owner later said the scripted format would move faster than 90 minutes.
- Minimum human players: 3. NPC operation: a combination of narrator roleplay and written responses. Character switching: originally "scheduled switching periods", later dropped (see below).
- Final correct accusation: Simon and Paiva. Naming Simon alone is partial. Guessing with no evidence for a low score is acceptable.
- Newspaper 3: tonight's last paper with the ringed sailing notice, used as a later clue.
- Kevin and the letter: Kevin was a trusted newsboy used as a discreet courier for private notes, because a small town's post and servants gossip and a boy delivering papers is invisible.
- The breeze and hidden cellar door: **stripped from the story**. The replacement first clues are the thunder-masked shot, the telephone line, the fuse and the revolver.
- The lightning-flash witness idea (Nicole sees a silhouette in a flash) was suggested and left unresolved; it is not in the game.
- Setting country: Ireland. Weston 27, Paiva 22. Simon born 1890 (moved from 1895 to avoid him being a father at 18). The letter is dated 1912. The setting year is 1934.
- Lead character: Dan by default; the lead switches. Early on the room has no real lead, then Dan leads from the police arrival, and Drumm takes over if Dan is shot or contributes via a temporary switch if not.
- Opening group decision (call the police or accuse), the accusation pitch and agree/disregard vote, the retry-from-checkpoint on wrong answers, and the fallback to calling the police automatically: all built (section 7).
- Paiva's anxiety: private notes through the game, then a hidden decision. It depends on Paiva's own stress, not on how much the room has questioned. If Paiva is game-played, a stress threshold decides.
- Drumm shares the hub once Dan dies (three more actions with extra options).
- Henue gets a bigger role: the man who tries to buy anything.
- Liam gets his own troublemaker note and questioning scene, like Dan's note about Simon and the robbery.
- The less important characters (Nicole, Caitlin, Julie, Henue, Abaigh, Liam) all get a reason to be questioned.

### Dropped or not adopted from the original brainstorm

- The scheduled character-switching periods and the "two minutes to swap character cards" idea: dropped. The game is a script, and players only switch when the script says.
- The compatibility matrix (which characters may not be played by the same person, e.g. Simon and Paiva): **not implemented**. The engine has no per-role pairing restriction. The current lobby caps roles per player but does not forbid pairs. See next steps.
- The "Rules of Identity" handbook text, character packets with sealed envelopes and IDs (ABA-01 and so on), the master spreadsheet registers, and the physical-table version: replaced by the app's private lines, role cards and decisions.
- Ending D ("the bigger picture": a hidden second beneficiary of the ledger, as a sequel hook): not implemented. Henue is deliberately not connected to the ledger; his story is debt and gambling, tied to Abaigh's lost investment.
- The "Arthur is alive and returning" photograph twist ("To Simon. Twenty years was long enough. I'm coming home.", dated three days earlier): not used. A softer version exists as the postcard in the "Arthur is alive" epilogue.
- The earlier proposal that the pub's own accounts were the crime (a separate financial scheme): replaced by the single ledger from Arthur's desk.

### Information design rules from the brainstorm that still guide writing

- Every character's information is unique and consistent; no two packets give different versions of a fact. Characters may lie, but the narrator's record is the truth.
- Essential discoveries should have at least two routes so the mystery is solvable whichever roles are human-played.
- Character knowledge and game evidence are separate: a player knows what they read, a character only knows what they have discovered.
- Information classes: public, character-private, conditional (needs a trigger), and game-master-only.

---

## 6. Characters, secrets and their private knowledge in the game

Role ids: `abaigh, nicole, caitlin, cameron, jimbo, wife, paiva, kevin, dan, drumm, henue, liam, weston, simon`. Display names live in `art.js`; `wife` displays as "Julie". Ages and several details are drafts. Each has a role card in `cards.js` (personality, voice, wants, fears, ties, tips and a hidden `secret`).

Private beats delivered in the opening, by character:

- Abaigh: Henue's talk of prices tightens her stomach, because her father's money had a price nobody has heard.
- Henue: the envelope in his coat is Simon's final demand for the room upstairs; the round he buys goes on a tab he cannot pay; he has two pounds, a hundred of Abaigh's money, called an investment, lost gambling within a week, and nobody can know he is broke.
- Caitlin: Jimbo caught her eye and told her yesterday he meant to have it out with somebody tonight; separately, she has been seeing Henue on Thursdays and lent him sixty pounds from Evan's tin, and Nicole's look says she heard too much.
- Cameron: the revolver is wedged beside the till; he has never seen Simon touch it.
- Paiva: a steamer ticket sewn into his coat for tomorrow's noon sailing. Tonight he and Simon finish what they agreed. He thinks Simon is getting a partner but means to leave him nothing.
- Simon: the line has been dead since 7:45; he keeps the receiver off the hook as an alibi.
- Simon (after the Guards arrive, `K_frame`): the powder-stained rag he wiped the gun with is still in his apron, and Liam, with his torn notice and good coat, would make a good suspect. He may slip the rag into Liam's coat on the pegs by the door.
- Jimbo: he heard Simon and the quiet bartender talking about the ledger and about him.
- Wife: Jimbo gave her a sealed envelope that morning and told her to keep it until he asks.
- Kevin (corner scene): he promised that paper to the quiet bartender.
- Liam (corner scene): the paper has a pencil-ringed notice for the noon sailing to New York.
- Weston: he told everyone he has never been in the pub; he fled it at seven; he came to learn about his father.
- Nicole: she heard two voices through the office door.
- Dan (police scene): 1914 and the 1927 robbery report (Simon never fired a shot).
- Drumm: the lights went out before the first thunder and came back during it, and a storm does not do that.
- Liam (police scene): the notice is his only card; a man like him plays his cards for profit or for sport.

---

## 7. Game structure and flow

```
K_prologue
  -> K_corner (Kevin and Liam: the last paper)
  -> K_arrive (the bar: all conversations, private beats)
  -> K_travel (Weston decision)
  -> K_voices (Nicole decision) -> K_hush
  -> K_rain (Kevin decision)
  -> K_paper (Liam decision)
  -> K_storm (Paiva leaves for the keg; Simon hangs up)
  -> K_fuse (Paiva decision) -> K_dark (Simon decision; Jimbo private beat) -> K_lights
  -> K_found (Jimbo is dead)
  -> ACC_choice  [checkpoint]  call the police or accuse
        all police -> K_police
        some accuse -> ACC_pick -> ACC_pitch -> ACC_vote -> ACC_tally
              agreed accusation -> ACC_resolve -> ACC_end_right | ACC_end_partial | ACC_end_wrong (retry)
              not agreed, more accusers -> ACC_pitch (next accuser)
              none agreed -> K_police
  -> K_police (Dan leads) -> K_loop (router) -> K_hub (investigation, 7 actions)
        mid-way: K_henue_stand (Henue steps in; happens once when 4 or fewer actions remain)
  -> K_storm2 (second blackout; Paiva decision)
        shoot -> K_dan_down (lead = Drumm) -> K_drumm_lead -> K_drumm_command (Drumm decision) -> K_command_end -> K_loop -> K_hub (3 more actions, 4 if help was sent for)
        hold -> K_calm -> K_drumm_notice (Drumm temporarily leads) -> K_back_to_dan
  -> K_finale -> K_run (Paiva decision) -> K_run_route -> K_run_caught | K_run_escape
  -> K_final_accuse [checkpoint, forced group vote] -> K_final_route
        -> K_weston_last (Weston decision) -> K_weston_last_end -> K_weston_route -> END_justice | END_paiva_gone   (Simon taken)
        -> END_unproven | END_paiva_free | END_simon_free | END_wrong
```

### 7.1 The early accusation round (a new engine mechanic)

After the first blackout every player privately chooses to call the police or accuse someone. If everybody calls the police, Dan and Drumm arrive. If anybody accuses, the accusers each privately pick one or two targets (any pub character except Jimbo and the two police), one at a time make their case aloud in character to the room, and then everyone except the accuser votes agree or disregard in a private round. The first accusation with unanimous agreement ends the game:

- Naming exactly Simon and Paiva: "Right answer, no evidence" (score 0.5).
- Naming exactly Simon: "Half the truth" (0.3).
- Anything else: "The wrong people are named" (0), game over with "Try again" back to the checkpoint at the choice (so the round replays cleanly).
- If nobody's accusation is agreed, the engine falls back to calling the police.

Game-played roles do not pick or vote and never block a round. Accusing and agreeing are by human players only. If the narrator only narrates, the narrator does not vote.

### 7.2 The investigation hub (Dan leads)

A group of seven actions (`config.startActions: 7`), chosen by the table's setting (narrator, vote or lead) from fifteen options. Each action may be taken once. Most open a scene with a hidden character decision.

| Option | Scene | What it yields |
|---|---|---|
| Examine Jimbo and his seat | `K_x_body` then `K_envelope` | One shot at close range; the 1914 clipping "WHITMORE STILL MISSING" with a pencilled "Ask Simon who kept the accounts"; the pocketbook entry for Abaigh's forty pounds. Then the wife's hidden decision to hand over or keep Jimbo's sealed letter |
| Look at the revolver under the bar | `K_x_bar_route` then `K_x_bar` (or `K_x_gun2` once Dan is dead) | Five loaded, one spent. Dan's decision to press Simon with the robbery report. Wiped or fresh-powder variant from Simon's earlier choice |
| Search the office and the back passage | `K_x_office` | The exchange says no call since 7:45; the fuse crooked and warm; the smeared dust or a bare thumbprint depending on Paiva's earlier choice |
| Question Cameron | `K_x_cameron` | Whether he admits Paiva went to the back passage |
| Question Kevin | `K_x_kevin` | Hand over Arthur's letter and the photograph, tell only of the quarrel, or claim to remember nothing |
| Question Weston | `K_x_weston` | His answer to why he came (section 8) |
| Question Simon | `K_x_simon` | Three lies about where he was, or a fourth option: nudge the Guard towards Liam, who has been fingering a torn newspaper all night (unplayed Simon does this) |
| Question Abaigh | `K_x_money` | The forty-pound red herring |
| Question Henue | `K_x_henue` | Jimbo's pocketbook has him down for two hundred pounds unpaid. His envelope is Simon's final demand. Hand it over, refuse, or offer to pay the Guard tomorrow to look the other way |
| Search the coats by the door | `K_x_coats` | Henue's coat: three pawn tickets, a tailor's final demand and eleven shillings (he is broke). If Simon framed Liam: a powder-stained bar rag in Liam's coat, then Liam's own decision (`K_liam_rag`): say it was planted by whoever works behind the bar, lose his temper, or turn out his pockets and hand over the torn notice |
| Question Liam | `K_x_liam` | His notice: hand over, bargain (and be refused), or stir trouble |
| Question Nicole | `K_x_nicole` | Exactly what she heard, only that she heard two voices, or retract |
| Question Caitlin | `K_x_caitlin` then `K_x_caitlin2` | Whether she breaks Jimbo's confidence, then Dan asks about her remark on Henue: say she hardly knows him, admit the Thursdays and the sixty pounds (Nicole is hurt, Abaigh says he took a hundred from her in the autumn for an investment), or turn it on the Guard |
| Question Julie | `K_x_wife` | What Jimbo said two nights ago |
| Question Paiva | `K_x_paiva` | Only available after Cameron admitted Paiva left. Three answers about the back passage |
| (after Dan dies) Ask the room who went through the back passage | `K_x_drummq` | Ask loudly (Cameron admits Paiva left) or take people aside (Cameron and Nicole too) |
| (after Dan dies) Search Dan's coat and notebook | `K_x_notebook` | Dan's last page: "Simon, 1927 robbery: never fired. Ask why one chamber is spent. Whitmore had a son, name unknown, about seven" |

Henue's interruption (`K_henue_stand`) occurs once when four or fewer actions remain and Dan is alive. His hidden decision: lay fifty pounds on the bar as a reward, slip the Guard twenty to be let go (Dan refuses and threatens the cells), or keep his wallet shut. The reward adds to Paiva's stress, and loosens anyone who held something back: Kevin hands over Arthur's letter and photograph if he said nothing, and Cameron admits Paiva left if he joked it off.

### 7.3 Paiva's stress and the shoot decision

- The stress counter (not the shared suspicion number) is computed in `investigation.js` as the count of true flags among: `kevin_warned_paiva, cameron_told, nicole_detailed, liam_gave_notice, dan_pressed_gun, kevin_gave_letter, weston_truth, weston_revenge, paiva_passage, x_paiva, henue_reward`, plus one more if Simon lied about the phone and the phone clue has been found.
- Paiva's player gets private anxiety notes in the hub at stress 1 to 3 (uneasy) and 4 or more (the room closing in, the revolver an arm's reach away).
- At `K_storm2` Paiva's player decides to shoot Dan or hold. If Paiva is game-played the option is chosen by stress: 4 or more shoots, below that holds. A thorough room that never touches Paiva leaves him calm (this is tested).
- If he shoots, `K_dan_down` sets the lead to Drumm. `K_drumm_lead` sets 3 actions (`setActions: 3`) and then Drumm takes command (below) before the hub resumes. Dan's lines in every investigation scene are then spoken by Drumm (stand-in), narration names "Drumm" via a token, and Dan-specific lines have Drumm alternatives. After the three actions the story goes to the finale.
- Drumm's command (`K_drumm_command`, owner Drumm; unplayed default is to ask for help): lock the doors and keep everyone in (`drumm_firm`; Paiva's later run is always caught and the ledger found), send Kevin running to the barracks for help (`drumm_sent_help`; sets the action count to 4), or admit he is out of his depth and ask the room for help (`drumm_asked_help`; Cameron admits Paiva left if he had joked it off, and Nicole takes back her retraction if she had retracted).
- If he holds, Drumm asks his question in `K_drumm_notice` (the lights failed before the thunder and came back during it; a storm does not switch a fuse on again), temporarily leading, then the lead returns to Dan and the story goes to the finale. Dan then asks who went through that door.

### 7.4 Finale

- `K_finale` summarises the case using only the clues found (phone, fuse, gun, Paiva seen leaving, voices, sailing notice, clipping, quarrel and letter).
- Paiva's last hidden decision (`K_run`): bolt for the door with the ledger, or stay and bluff. Game-played Paiva runs at stress 3 or more.
- If he runs: caught if the group found the sailing notice, or both Paiva leaving and the fuse, or Drumm locked the room (`drumm_firm`). Then the ledger falls out of his coat (`ledger_found`). Otherwise he escapes (`paiva_escaped`).
- The final accusation is always a unanimous group vote even if the table's setting is "narrator decides" (the scene has `forceVote`; the narrator can still "Decide for the group" to break deadlocks).
- Options: Simon and Paiva; Simon alone; Paiva alone; Weston; Abaigh and Henue; Liam (who has the rag and the torn notice). Weston, Abaigh and Henue, and Liam all end in `END_wrong`; naming Liam adds a line where he is led away protesting while Simon pours him one for the road.
- If Simon and Paiva are named and the case stands (or Paiva escaped), Weston gets a last decision (`K_weston_last`) before the ending: how he asks Simon about Arthur (section 8).

### 7.5 Endings (score weights are in `meta.endings`)

| Ending | When | Score |
|---|---|---|
| `END_justice` "Justice served" | Simon and Paiva named, and either the ledger was found or the case is strong | 1 |
| `END_unproven` "Right answer, thin proof" | Both named, weak case; they walk and Paiva sails | 0.5 |
| `END_paiva_gone` "One gets away" | Both named but Paiva had already escaped with the ledger | 0.4 |
| `END_paiva_free` | Simon alone named | 0.3 |
| `END_simon_free` | Paiva alone named | 0.3 |
| `END_wrong` | Weston, or Abaigh and Henue, or any unrouted choice | 0 |
| Early: `ACC_end_right` / `ACC_end_partial` / `ACC_end_wrong` | The first-blackout accusation round | 0.5 / 0.3 / 0 |

A strong case means one clue linking Paiva (Paiva seen leaving, the voices, or the sailing notice), one linking Simon (phone, fuse, either gun clue, the robbery report, or the rag that proves Liam was framed), and at least five counting clues. All endings except Justice and the early right answers offer "Try again" back to the final accusation checkpoint.

---

## 8. Weston and Arthur's fate

Weston has three decision points:

1. In the opening (`K_travel`), he decides how much to give away to Liam: say the rain drove him in (`weston_cover`), ask lightly how long Simon has owned the place (`weston_asked_history`), or say nothing (`weston_silent`).
2. In the hub (`K_x_weston`), he decides why he came: the truth (`weston_truth`: "I am Arthur Whitmore's son"), justice (`weston_revenge`: "If someone in this room took my father from me, I mean to see it answered for"), or hold to his story (`weston_hidden`: a traveller passing through). Truth and revenge reveal his identity and raise Paiva's stress; hiding does not. If Weston is game-played, the default is to hide.
3. In the finale (`K_weston_last`), when Simon is about to be taken away, Weston chooses how to ask him about Arthur. If Weston is game-played the default is to ask quietly (or to demand, if he came for justice).
   - **Ask quietly** (`weston_asked_quiet`): not available if he came for justice. Simon tells him the whole of it: he struck Arthur down in the cellar in autumn 1914, left him for dead, and when he went back at dawn there was a smear on the flags and an open back door. Kevin's old letter was a goodbye from a man who got up. A month later an unsigned postcard arrives from a harbour town across the sea, in a hand Weston last saw when he was seven. **Arthur is alive.**
   - **Take Simon by the collar and demand it in front of everyone** (`weston_demanded`): Simon panics and shouts "I killed him! God forgive me, I killed him!" and Weston stops listening. He believes for the rest of his life that his father was murdered in this house. **Arthur is dead** (as far as anyone knows).
   - **Step aside and say nothing** (`weston_walked`): he never learns more. **Arthur's fate stays an open question.**

So the answer Weston gave to why he came still shapes Arthur's fate: choosing "justice" removes the quiet option. The epilogue appears in the two endings where Simon is taken, `END_justice` and `END_paiva_gone`.

---

## 9. Clues, flags and decisions

### 9.1 Clue registry (`clues.js`; `counts: true` means it counts toward the "strong case" total)

`C_MUTTER` (unused, counts), `C_PAPER` (the 1914 clipping), `C_ENVELOPE` (Jimbo's letter), `C_ROBBERY` (the 1927 report: Simon never fired), `C_GUN` and `C_GUN2` (the revolver now has one or two spent chambers), `C_PHONE` (line dead since 7:45), `C_FUSE` (fuse crooked and warm), `C_PAIVA_OUT` (Paiva went through before the blackout), `C_ARGUMENT` (Simon quarrelled with Arthur), `C_LETTER` (Arthur's undelivered reply), `C_PHOTO` (Arthur outside the pub, Simon behind), `C_SAILING` (the ringed notice), `C_VOICES` (a gruff and a young quiet voice), `C_CONFRONT` (Jimbo meant to confront someone), `C_OVERHEARD` (Jimbo told his wife they thought he was drunk but he heard every word). Non-counting: `C_HENUE` (Henue's debts to Simon and Jimbo), `C_PAYMENT` (the forty pounds). Added later: `C_FRAME` (counts: the bar rag in Liam's coat came from behind the bar, so he was framed), `C_RAG` (the rag itself, does not count), `C_BROKE` (Henue's pawn tickets and tailor's demand, does not count), `C_HENUE_LOAN` (Caitlin's admission that she lent Henue sixty pounds, does not count); `C_HENUE` now means Henue's debts to Simon and Jimbo.

### 9.2 Hidden decisions, options and what a game-played role does

All options are in `scenes/*.js`, spoken lines in `choice-lines.js`. A decision owned by a role nobody plays is made by the scene's `autoPick` when it has one (deterministic) and otherwise at random.

| Scene | Owner | Options (flag set) | Unplayed default |
|---|---|---|---|
| `K_travel` | Weston | rain drove you in (`weston_cover`); ask about Simon (`weston_asked_history`); silent (`weston_silent`) | random |
| `K_voices` | Nicole | whisper to Caitlin (`nicole_told_caitlin`); tell the table (`nicole_told_table`); keep quiet (`nicole_silent`) | random |
| `K_rain` | Kevin | warn Paiva (`kevin_warned_paiva`); ask Liam for the paper (`kevin_asked_liam`); say nothing (`kevin_silent`) | random |
| `K_paper` | Liam | tear out the notice (`liam_tore_notice`); keep the paper (`liam_kept_paper`); leave it on the bar (`liam_left_paper`) | random |
| `K_fuse` | Paiva | wipe the board (`paiva_wiped`); leave it (`paiva_left_board`) | wipe |
| `K_dark` | Simon | wipe the revolver (`simon_wiped_gun`); put it straight back (`simon_returned_gun`) | wipe |
| `K_envelope` | Wife | give the envelope (`wife_gave`); keep it (`wife_kept`) | give |
| `K_x_bar` | Dan | press Simon (`dan_pressed_gun`); leave it (`dan_held_gun`) | random |
| `K_x_cameron` | Cameron | tell about Paiva (`cameron_told`); joke it off (`cameron_silent`) | tell |
| `K_x_kevin` | Kevin | hand over letter and everything (`kevin_gave_letter`); only the quarrel (`kevin_told_argument`); remember nothing (`kevin_silent2`) | only the quarrel |
| `K_x_weston` | Weston | truth (`weston_truth`); justice (`weston_revenge`); hold the story (`weston_hidden`) | hold |
| `K_x_simon` | Simon | behind the bar (`simon_bar`); in the office on the phone (`simon_phone`); demand why him (`simon_angry`); nudge the Guard towards Liam (`simon_blamed_liam`) | nudge towards Liam |
| `K_x_money` | Abaigh | a debt repaid (`abaigh_debt`); deny (`abaigh_denied`); charity (`abaigh_charity`) | random |
| `K_x_henue` | Henue | hand over the final demand (`henue_showed`); refuse (`henue_refused`); offer to pay the Guard tomorrow (`henue_bribed`) | random |
| `K_frame` | Simon | slip the rag into Liam's coat (`simon_framed_liam`); leave it (`simon_no_frame`) | frame Liam |
| `K_liam_rag` | Liam | say it was planted (`liam_said_planted`); lose his temper (`liam_raged`); turn out his pockets (`liam_turned_out`) | lose his temper |
| `K_x_caitlin2` | Caitlin | hardly know him (`caitlin_denied_henue`); admit the affair and loan (`caitlin_admitted`); turn it on the Guard (`caitlin_deflected`) | deny |
| `K_x_liam` | Liam | hand over the notice (`liam_gave_notice`); bargain (`liam_bargained`); stir the pot, accusing Weston (`liam_stirred`) | stir |
| `K_x_nicole` | Nicole | exactly what she heard (`nicole_detailed`); only two voices (`nicole_vague`); retract (`nicole_retracted`) | vague |
| `K_x_caitlin` | Caitlin | tell (`caitlin_told`); silent (`caitlin_silent`) | tell |
| `K_x_wife` | Wife | tell what Jimbo said (`wife_told_nights`); dismiss (`wife_dismissed`) | tell |
| `K_x_paiva` | Paiva | keg (`paiva_keg`); in the passage and saw nobody (`paiva_passage`); do not remember (`paiva_vague`) | random |
| `K_henue_stand` | Henue | reward (`henue_reward`); bribe the Guard (`henue_bribed_cop`); wallet shut (`henue_quiet`) | reward |
| `K_storm2` | Paiva | shoot (`paiva_shot`); hold (`paiva_calm`) | stress 4 or more shoots |
| `K_x_gun2` | Drumm | bag the revolver (`drumm_bagged_gun`); watch it (`drumm_watched_gun`) | random |
| `K_x_drummq` | Drumm | ask loudly (`drummq_loud`); one at a time (`drummq_quiet`) | one at a time |
| `K_run` | Paiva | bolt (`paiva_run`); stay (`paiva_stays`) | stress 3 or more runs |
| `K_drumm_command` | Drumm | lock the room (`drumm_firm`); send Kevin for help (`drumm_sent_help`); ask the room for help (`drumm_asked_help`) | ask for help |
| `K_weston_last` | Weston | ask quietly (`weston_asked_quiet`, unavailable if `weston_revenge`); demand (`weston_demanded`); walk away (`weston_walked`) | ask quietly (demand if `weston_revenge`) |
| Group vote `K_final_accuse` | everyone | the five accusations (`acc_both`, `acc_simon`, `acc_paiva`, `acc_weston`, `acc_money`) | n/a |

New flags from the frame, Henue and Caitlin work: `simon_framed_liam`/`simon_no_frame`, `simon_blamed_liam`, `x_coats`, `liam_said_planted`/`liam_raged`/`liam_turned_out`, `caitlin_denied_henue`/`caitlin_admitted`/`caitlin_deflected`, `acc_liam`.

Other flags: `ledger_found`, `paiva_caught`, `paiva_escaped` (the run); `x_body, x_bar, x_office, x_cameron, x_kevin, x_weston, x_simon, x_money, x_henue, x_liam, x_nicole, x_caitlin, x_wife, x_paiva, x_drummq, x_notebook` (an action has been used); `henue_stood` (his interruption happened); `ledger_found`, `paiva_caught`, `paiva_escaped`; the early round stores `acc_call`, `acc_pick`, `acc_vote_0, acc_vote_1, ...` (arrays of `{player, name, roles, ids}`).

The scores also use the generic fields: `State.suspicion` (shared pressure number, rises with many of the decisions above; shown on the score screen as "Suspicion on the room") and counting clues out of the registry.

---

## 10. Engine changes made for this story

All changes keep Last Shift and The Unsent Letter working (full tests pass, `verify.js` passes for all three).

1. **Collect rounds** (simultaneous private picks). A scene can have `collect: { prompt, options: [{id, label}], max, players, exclude, store }` (each field may be a function of the story state). Every named connected player picks privately; when all have answered, the server sends the narrator one `collected` message with `[{player, name, roles, ids}]`, the narrator stores it in `State.data.flags[store]`, and the story continues. Details:
   - `server/server.js`: `sanitizeScene` whitelists `collect`; scene gets `picks` and `collected` (kept on resume); new `pick` message; `collectors(room)` (pool members who are connected, in `players`, not in `exclude`); `tryCollect` runs from `broadcast`; `redactScene` shows each player only their own picks plus `pickedBy` and `collectors`; `attach` resends `collected` to a reconnecting narrator. Single-choice scenes with `collect` no longer count as "single" (the Continue button does not skip them).
   - `js/engine.js`: `resolveCollect` and passing `collect` to the hook.
   - `js/mp/narrator.js`: sends `collect`, handles `collected`.
   - `js/mp/game.js`: `renderCollect` sheet, status text, voteShows, isSingle.
2. **Narrator-computed default options** (`autoPick`): a scene may name the option an unplayed owner takes instead of random. `armOwned` uses it if valid.
3. **Forced group vote** (`forceVote`): a scene can require a unanimous group vote regardless of the table's setting. `vote` handler, client `deciderId` and `voting` honour it.
4. **Stand-in speaker and name tokens**: `meta.standIn` maps a role to another role's voice based on state (Dan becomes Drumm once `paiva_shot`), and `meta.tokens` fills `{cop}` in text (Dan or Drumm). Applied in `render()` in `js/engine.js`.
5. **No fallback lead**: `Stage.lead()` and the client `leadRole()` no longer fall back to `'beth'`; they return an empty id. The story sets `protagonist: 'dan'` so there is always a valid lead.
6. **Score screen rows** (`js/score.js`): a story can set `meta.hideSuspicion` to drop the shared suspicion row and score on `meta.scoreRows` instead (the weighting becomes 40% outcome, 20% clues, 40% story rows). King's Head's rows are: who was in the passage, tested Simon's story, dug into 1914, the ledger, and Dan came through the night.
7. **Tests**: `tools/mp-test.js` now has live tests for collect (private picks, redaction, rejected options, named-player rounds, narrator receives all answers), the story-named default option, and the forced vote. 54 checks total. The story playthroughs live in `tools/kings-head-accusation.js` and `tools/kings-head-story.js` (run with `npm run test:kings-head`).

Not changed but relevant: the server default for `chooser` is still the narrator for every story.

---

## 11. Files in the story pack (`stories/kings-head/`)

- `meta.js`: id `kings-head`, title, subtitle "Ireland, 1934", content warning, `startScene: 'K_prologue'`, epoch, `startTime 1140`, `startMet` (eleven pub characters), `protagonist: 'dan'`, `narratorPlays: false` (the narrator only narrates by default), `minorRoles ['wife','drumm']`, `standIn`, `tokens`, `hideSuspicion`, `scoreRows`, `endings` with scores.
- `characters.js`: 14 characters with name, age, role, summary, default mood (ages and some details are drafts).
- `art.js`: display names only; no portraits or backdrops exist (`assets/` folder is empty; scenes show text on a plain background).
- `config.js`: `startActions: 7`, `guiltyAt: 6`.
- `clues.js`: the registry above.
- `cards.js`: 14 role cards (drafts) with `secret` fields.
- `choice-lines.js`: spoken lines for every decision option (two lines each).
- `roles.js`: generated by `tools/roles.js` (14 roles).
- `scenes/opening.js` (prologue to the discovery), `scenes/accuse.js` (the early accusation round and its three endings), `scenes/investigation.js` (police arrival, hub, all question scenes, Henue's interruption, the storm, Dan's death, Drumm's command and section), `scenes/finale.js` (dawn summary, Paiva's run, final accusation, Weston's last scene, six endings).
- Registered in `stories/manifest.json` with scene order `opening, investigation, finale, accuse`.

Authoring conventions (from the platform): every spoken line is its own paragraph with an explicit `who`; never put double quotes in narration or private text; private paragraphs use `only: ['role']`; conditions are flag arrays or functions; array effects honour `if`; choice labels are keys for choice lines (changing a label orphans its lines); no sentence of 14 or more characters in a choice line may repeat in the next scene (a test enforces this).

---

## 12. What has been verified, and what has not

Verified:
- `npm test` 54 checks pass; `node tools/verify.js` passes for all three stories (King's Head: 93 scenes, 9 end scenes); `npm run test:kings-head` passes 36 playthroughs.
- Two full games in a live room (real server, two bot players over WebSocket, the browser as narrator): one through the investigation, Paiva shooting Dan, Drumm sharing the hub, the finale and "Justice served" (team score B, 71/100, 11 of 16 clues, about 2.5 minutes with the game's reading pauses cut to 0.4 s), and one through the early accusation round (Bob accused Simon and Paiva, Cy voted agree, "Right answer, no evidence", D, 45/100). In both, private beats and hidden decisions stayed hidden from other players and the narrator, the private-pick sheet worked, the forced final vote worked, the lead switched to Drumm, and unclaimed roles played themselves.
- The score screen now shows the story's own rows instead of the misleading suspicion row (checked in simulation, not yet re-seen on screen).

Not verified:
- **No playtest by real people on phones.** Human pacing, how long the game really takes (the game was meant to be under 90 minutes), readability of private beats and the hub, and how slow unanimous hub voting feels have not been judged.
- The stress-driven unplayed-Paiva default was only run in simulation; the live runs had a bot playing Paiva.
- `STORY=kings-head npm test` live fixtures (two known failures; they assume a role-playing narrator and Last Shift role ids).
- Phone widths; the preview browser is about 257 CSS pixels wide.

---

## 13. Known issues, caveats and gotchas

- Only characters with spoken lines become claimable roles. Dan and Drumm have the fewest early lines; they appear mainly in the investigation.
- A game-played role's private beats still show as "X is reading something only they can see" to everyone, including the narrator, and the game reads them after a pause.
- The lobby text says "Each player can hold up to 0" roles before any players have joined a narrator-only room; this is existing platform wording and cosmetic.
- The narrator's browser holds the full story state; a narrator who also plays roles could in principle inspect secrets. The story defaults to `narratorPlays: false`. Role card secrets are shipped to every client and hidden only by the UI.
- With the table setting "Everyone votes", every hub choice needs unanimity (the narrator can "Decide for the group"). This may be slow with many players; the default is the narrator chooses. The final accusation always uses a group vote.
- Dan's decision at the revolver (`K_x_bar`) leaves the gun under the bar (he reasons that a landlord needs protection). This is deliberate: it is how Paiva reaches it during the second blackout, and it is Dan's lapse.
- `Question Paiva` stays locked until Cameron admits he saw Paiva leave (or Henue's reward or Drumm's plea gets him to).
- After Dan dies, other scenes use the same text with Drumm speaking Dan's lines; any new Dan-only memory must have a Drumm alternative.
- The old shared suspicion counter is still incremented by many choices but is no longer shown for this story.
- The early accusation round happens before the police scene; if the group names the right people with no evidence, the game ends before the investigation (intended as a low-scoring lucky guess).

---

## 14. Open questions and unfinished writing

- **Names**: first names only are enough for Julie and Evan. When the game is finished, every character will be renamed to suit their personality and characteristics (a planned renaming pass; role ids such as `wife` and display names in `art.js`, `characters.js` and any lines that mention them will need updating together).
- **Ages, details and role cards** for all characters are drafts and should be rewritten with the owner's voice.
- **Simon and Paiva**: their scripted moments are the first blackout, questioning, the second blackout (Paiva) and the finale (Paiva's run). Simon has no decision in the finale. Paiva's shot has no consequence scene beyond Drumm taking over.
- **Newspaper 3** (the sailing notice) is wired as clue `C_SAILING` (via Liam or the run) but could be used earlier or in more scenes.
- **Newspaper 2 / the photograph** exists only as a clipping from Kevin; "Simon will not want it made public" has no reaction beyond Simon going still.
- **Lightning-flash witness for Nicole**: undecided and not in the game.
- **Ending D** (a hidden second beneficiary of the ledger, as a sequel hook; not Henue) and the "I'm coming home" photograph are not written.
- **The character pairing restrictions** (Simon and Paiva must not be played by one person; Weston must not be played with Simon, Paiva or Kevin without isolation) are not enforced.
- **Art and audio**: no portraits, backdrops, icons, thunder or rain sound, or per-story web manifest.
- **Setting detail**: the town and parish have no name; Galapagos stories are generic (the 1934 Floreana events were deliberately avoided).

---

## 15. Next steps, in recommended order

1. **Playtest with real people** on phones with a narrator laptop: timing, the private beats, the collect sheet, the agree/disregard round, hub choice flow (narrator versus vote), Dan-to-Drumm stand-in lines, the finale and the new score rows. Fix whatever it shows.
2. **Commit and push** when the owner asks (engine changes, story pack, tests, scripts and the two overview files).
3. **Rewrite drafts with the owner** (and, once the game is finished, rename every character to suit their personality and characteristics): ages, role cards, tone of Simon's and Paiva's private beats, the prologue and clue wording. Consider Nicole's lightning clue, and using the photograph (newspaper 2) and sailing notice (newspaper 3) earlier.
4. **Add story-specific fixtures** to `tools/mp-test.js` so `STORY=kings-head npm test` passes fully, and turn the `/tmp` live-room bot script into a repo tool.
5. **Implement role pairing restrictions** in the lobby (a list of role pairs one player may not hold) if the owner still wants Simon and Paiva kept apart.
6. **Optional expansions**: Ending D and the "I'm coming home" photograph as a sequel hook; a final Simon decision in the finale; deeper Drumm-led investigation; extra red herring scenes for Abaigh and Henue.
7. **Polish and shipping**: portraits and backdrops, rain and thunder sound, a per-story web manifest and title-screen pitch review, phone-width verification, deployment (Render free plan loses saved rooms on redeploy), and the App Store plan from `PROJECT_OVERVIEW.md`.

---

## 16. Starter prompt for a new chat

Copy this block as the first message after pasting this file:

"This continues the King's Head mystery inside /Users/liamohanlon/murder-mystery (also read PROJECT_OVERVIEW.md for the platform). The story pack is stories/kings-head and its overview is KINGS_HEAD_OVERVIEW.md. Everything is built through to six endings, including Drumm's command scene, Weston's last scene and the story score rows. Tests pass (npm test: 54 checks; npm run test:kings-head: 36 playthroughs; node tools/verify.js --story=kings-head), and two full games were run in a live room with bot players, but nothing is committed and it has not been played by real people. Follow the working agreement in section 3: be brief, plan before big changes, be honest about progress, re-read files before editing, and do not commit or push unless I ask. Start by confirming which of the next steps in section 15 I want to do first."
