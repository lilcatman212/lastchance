# Murder Mystery Games: Complete Project Overview

Paste this whole file into a new chat to continue exactly where the last conversation stopped. It covers what the project is, everything built so far, every design decision and rule agreed with the owner, how the code works, how to run and test it, what is left to build, and a ready-made starter prompt at the end.

Last updated: 10 December 2026. Latest commit when this was written: `a96796d` ("Unsent Letter act 2a: map hub, Rachel's kitchen and laptop, Sam's voice memo, neighbors canvass"). This overview file itself is not committed.

---

## 1. One-paragraph summary

A browser-based, text-driven murder mystery game that can be played alone or with friends in real time. A Node.js server (Express-less `http` plus the `ws` WebSocket library) serves static files and runs multiplayer rooms. The game is written as plain browser JavaScript with no build step. It was originally one mystery ("Last Shift", Chicago 2006) and has now been refactored into a multi-story platform. A second mystery, "The Unsent Letter" (Westchester, NY, 2009), is partly written. Players choose a mystery on the title screen, then either play single-player or host/join a multiplayer room where one person is the narrator (game master), and everyone else claims character roles and reads lines aloud from their phones.

- Repo: https://github.com/lilcatman212/lastchance.git (branch `main`)
- Local folder: `/Users/liamohanlon/murder-mystery`
- Hosting target: Render (free plan, config in `render.yaml`), auto-deploys only if the Render service is linked to the repo; otherwise "Manual Deploy" in the Render dashboard. Pushing to GitHub does not by itself prove Render redeployed.
- Eventual goal: ship on the App Store. Decisions so far: make the web UI phone-first and portrait-only now; native wrapper (e.g. Capacitor), icons and a hosted multiplayer server come later.

---

## 2. How to run, test and deploy

Commands (from the repo root):

- Install: `npm install`
- Start the server: `PORT=3100 node server/server.js` (default port 3000). Prints a localhost URL and a LAN URL for other devices on the same Wi-Fi.
- Tests: `npm test` runs `tools/mp-test.js` (currently 43 checks, all passing, run against the default story Last Shift).
- Story verifier: `node tools/verify.js` (Last Shift: 152 scenes, 10 end scenes) or `node tools/verify.js --story=unsent-letter` (47 scenes, 1 end scene). Checks missing targets, dead ends, router fallbacks, unreachable scenes, unknown clue ids, array-form flags that are checked but never set.
- Scripted playthroughs: `node tools/playtest.js` (19 Last Shift scenarios; these are Last Shift specific).
- Regenerate a story's role list from its scripts: `node tools/roles.js --story=<id>` (must be rerun whenever spoken lines or speakers change; the server reads `roles.js` only at startup, so restart the server after).
- Flowchart generator: `node tools/flowchart.js` (writes `flowchart/*`; regenerating changes files in git, so usually `git checkout flowchart` afterwards).
- Tools accept `--story=<id>` or the `STORY` env var. Note `STORY=unsent-letter npm test` fails four role-distribution and live-room tests because those fixtures use Last Shift role ids (beth, doyle, etc.); that is expected until story-2 fixtures are written. The choice-line checks do pass for story 2.

Environment variables the server reads: `PORT`, `ROOMS_DIR` (persisted rooms, default `server/rooms/`, git-ignored), `GAME_PAUSE_MS` (overrides the pause used for game-played lines and random decisions; tests set 150).

Render notes: free plan sleeps and its disk is ephemeral, so saved rooms in `server/rooms/` do not survive a redeploy. The `healthCheckPath` is `/`. Multiplayer needs a Node server, not a static host.

Git/push habits in this project: tests are run before committing; commits are pushed to `main` when the owner asks ("push the changes"). Never commit `server/rooms/`, `node_modules/`, `image-gen/`, `.DS_Store` (all in `.gitignore`).

---

## 3. Working agreement with the owner (important for the next chat)

The owner prefers to plan first, then approve, then build. Pattern used throughout: owner describes a feature; assistant explores code, proposes a plan with decisions and caveats; owner answers questions and says "proceed"; assistant builds, tests (unit tests, headless simulations, browser checks), commits and pushes; owner then reviews.

Specific rules and lessons:

- Be honest about progress. A previous turn replied "Now the firm and military scenes." when nothing had been written; the owner asked if it worked and it did not exist. Never claim work is done or underway without having done it.
- Keep replies short and impersonal, no emojis, no time estimates.
- Do not create markdown files unless asked (this overview was asked for).
- Prefer editing existing files. Read a file before editing. Files may be changed by the owner or a formatter between turns, so re-read before editing.
- The terminal tool was occasionally disabled by the owner; when it is, use read-only exploration and planning.
- The owner often wants a plan before implementation for anything large (story content, engine features).
- For multiplayer, test with a bot player over WebSocket plus the browser as narrator (details in section 13).
- Playwright note: the shared preview browser is only about 257 CSS pixels wide and `setViewportSize` is ignored, so mobile layouts are checked at that narrow width; real phone widths (about 390px) have not been verified visually. After a server restart, `localStorage` is inaccessible on Chrome error pages, so navigate to the site first, set storage, then reload.
- The owner's wording: they call the narrator "the game master". They want the game to be fun and inviting, with animated transitions (no instant, no extremely slow ones) and soft, non-neon colours.

---

## 4. History of what was built (chronological)

1. **Last Shift timing fix.** The scene `M_job` said "At nine you call the new office" but the clock showed 8:30. Fixed by setting the clock to 9:00 on entry (`atHour: 9`).
2. **Multiplayer redesign** (planned, then built): role-based views with a bottom navigation bar; Continue button in the centre of the bar (thumb zone); removal of the per-line "Reassign" dropdown (and its server code and log file); narrator in-game settings; character cards.
3. **Character cards** with oval portrait frames (portraits already existed for 10 characters), swipeable stack when a player holds several roles, "How to play them" detail sheet with a Close button, secrets shown only to the owner of the role.
4. **Try again / Start over on losing endings** via checkpoints (snapshots taken on entering marked scenes). Narrator decides which choice.
5. **Team score screen**: donut chart with letter grade in the centre, animated fill from coral through gold to sage, confetti on good scores, shake on bad scores. Later changed to have no container box and a softer palette (no neon). Overlay background solid.
6. **Phone-first layout** across all screens (16px base font, sticky header, 44px touch targets, bottom sheets for dialogs, safe-area insets, portrait-only with a rotate prompt in landscape, hover styles only on mouse devices, 16px inputs to prevent iOS zoom).
7. **Desktop scroll fix**: `overscroll-behavior-y: none` had been on `body`, which stopped mouse-wheel scrolling on desktop. Moved to `html`; `body` uses `overflow-x: clip`.
8. **Bottom navigation bar** (final form): fixed bar, raised round Continue button in the centre, tabs left and right, status line above, "Continue for X" and "Skip to options" pills for the narrator; vote sheet that slides up slowly from behind the bar; cards sheet; detail sheet auto-closes when the story advances.
9. **Voting rule**: players tap an option to vote and tap it again to undo; the game proceeds only when every connected player has voted for the same option (unanimous). Narrator has "Decide for the group".
10. **Title screen**: "Continue" became "Join game"; a "Resume saved game" button appears only when a save or rejoinable session exists.
11. **Rounded corners**: first 0.55rem, then set to 10px (`--radius: 10px`) for buttons, inputs, panels, dialogs. Round Continue button and dots stay circles; small pill buttons stay fully rounded; email-list rows in item popups stay square.
12. **Lobby bottom bar**: same bar appears in the lobby with an empty left/right and a centre Ready button (grey to green). The host's Start button was removed: the game starts by itself when every connected player has pressed Ready (minimum 2 players, narrator online). Changing setup, narrator or randomizing roles clears everyone's Ready; claiming a role clears only that player's Ready. Tabs slide in when the game starts.
13. **Local server launch** and a question about whether a new mystery should live in a new repo; decision: same repo with story packs.
14. **Story packs (Phase 1)**: everything about Last Shift moved into `stories/last-shift/`; a runtime story loader; story metadata; per-story server roles; room `storyId`.
15. **Story picker (Phase 2)**: title screen cards, per-story content warnings, story name shown in the lobby, joiners load the room's story automatically.
16. **Engine features for story 2 (Phase 3a)**: switchable lead character, character-owned decisions (hidden or visible), private lines, private journal notes, per-player filtering of what the server sends, narrator "push", random decisions for unplayed roles.
17. **The Unsent Letter first slice (Phase 3b)**: phone call, discovery, three lead-switching branches, basement clues, Rachel scenes. Four stray draft files someone else had created in `stories/unsent-letter/` were deleted and replaced.
18. **Act 2a**: map hub, Rachel's kitchen, laptop and Sam's voice memo, neighbors canvass, Dana's character data.
19. **Act 2 planning** (decisions in section 11), and this overview.

---

## 5. Architecture

### 5.1 Tech stack and conventions

- Plain ES5-style browser scripts (IIFEs, `var`, no modules, no bundler). Everything attaches to `window` (`State`, `Engine`, `UI`, `Stage`, `Conditions`, `Story`, `Score`, `Props`, `MPNet`, `MPLobby`, `MPGame`, `MPNarrator`, `MPRoles`, `GAME`).
- Node server: built-in `http`, `ws`, `qrcode`; `js/mp/roles.js` is a UMD module shared with the browser.
- No frameworks. CSS is a single file `css/style.css` (about 930 lines). Dark theme: `--bg #0e0f11`, `--panel #16181b`, `--ink #e6e1d6`, `--dim #8d8a82`, `--accent #c0553b`, `--line #2a2d31`, serif body font, monospace for UI labels, `--radius: 10px`.
- Story data are scripts that write into `window.GAME`: `GAME.meta`, `GAME.characters`, `GAME.clues`, `GAME.config`, `GAME.art`, `GAME.roles`, `GAME.cards`, `GAME.choiceLines`, `GAME.scenes`.

### 5.2 File map

```
index.html                 single page; screens: warning, title, mp-lobby, mp-game, single-player game; dialogs: journal, people, menu; script tags
css/style.css              all styles
assets/                    manifest.webmanifest, portraits/ (10 PNGs), backdrops/ (PNG per place), plus index.html and stage-review.html (dev helpers)
js/state.js                State: save/load, effects (State.apply), per-story save keys
js/conditions.js           Conditions.check, countingClues
js/story.js                Story loader (manifest, load(id), choose, preferred, acknowledged/acknowledge warning, asset path helper)
js/audio.js                optional sound
js/props.js                interactive item screens: blackberry, computer, case, shoe
js/stage.js                Stage.beats (paragraphs to spoken/narration beats), speakerFor, bgFor, nameOf, hasPortrait, lead handling
js/ui.js                   single-player UI, title/picker, journal/people dialogs, clock text, hints
js/score.js                Score.compute/show (donut)
js/engine.js               Engine: enter/choose/start/resume, rendering, checkpoints, retry/restart, owner/visible passthrough
js/mp/roles.js             role assignment helpers shared with the server
js/mp/net.js               WebSocket client; delivers messages in order and loads the room's story first
js/mp/lobby.js             lobby UI, host/join forms, Ready bar, warning gate, story label
js/mp/game.js              in-game UI: script, bottom nav, vote/decision sheet, cards, settings, private lines
js/mp/narrator.js          narrator-side hook: runs the real Engine and sends scenes to the server
js/main.js                 boot: Story.boot, handlers for title buttons, mode (single/multi)
server/server.js           static files, /qr, WebSocket rooms, per-player redaction, timers, persistence
stories/manifest.json      list of stories and their file lists
stories/last-shift/        meta, characters, clues, config, art, roles (generated), cards, choice-lines, scenes/ (10 files)
stories/unsent-letter/     same layout, scenes/ (prologue, hub, reyes, rachel, act2)
tools/                     mp-test.js, verify.js, playtest.js, roles.js, flowchart.js, story.js (resolves --story)
flowchart/                 generated diagrams for Last Shift
render.yaml, package.json  deployment and scripts
```

Script load order in `index.html`: state, conditions, story, audio, props, stage, ui, score, engine, mp/roles, mp/net, mp/lobby, mp/game, mp/narrator, main. Story data is not in `index.html`; `js/story.js` injects a story's scripts (files then scenes, sequentially) after resetting the story collections of `GAME`.

### 5.3 Story packs

`stories/manifest.json`: `{ default: 'last-shift', stories: [ { id, title, subtitle, pitch, dir, files: [...], scenes: [...] } ] }`. Files list is always `meta, characters, clues, config, art, roles, cards, choice-lines`. Scene files are listed by name without `.js`; order matters only for shared globals. The Unsent Letter entry currently lists scenes `prologue, hub, reyes, rachel, act2`.

`stories/<id>/meta.js` sets `GAME.meta` with:

- `id`, `title`, `subtitle`, `warning` (array of paragraphs shown on the content-warning screen)
- `startScene`, `epoch` `[year, monthIndex, day]` (month is zero-based), `startTime` (minutes after midnight of day 0), `startMet` (character ids)
- `protagonist` (default lead role id), `narratorSpeakers` (speakers the narrator voices; Last Shift: `['rebecca']`), `minorRoles`
- `assets: { portraits, backdrops }` base paths (Last Shift: `assets/portraits/`, `assets/backdrops/`; The Unsent Letter: `stories/unsent-letter/assets/`, which does not exist yet)
- `propLabels` (item names for the multiplayer waiting message), `suspicionLabel` (score row), `leads` (recap follow-up list; empty for story 2, in which case the recap hides those lines)
- `endings: { sceneId: { score: 0..1, text } }` used by the score screen (unknown endings default to 0.3)

The server, on startup, reads `meta.js` and `roles.js` of every manifest story. A room stores `storyId` (default `last-shift`), and it is included in the public room. A client that receives a room for a different story than it has loaded loads that story before rendering (done in `net.js` `deliver`).

Per-story save keys: Last Shift keeps `lastshift.save.v1` and `lastshift.mp.save.v1`; other stories use `lastshift.<id>.save.v1` and `lastshift.<id>.mp.save.v1`. Content-warning acknowledgement: `lastshift.warned` for Last Shift, `lastshift.warned.<id>` otherwise. Other storage keys: `lastshift.story` (selected story), `lastshift.mode` (`single` or `multi`), `lastshift.speed`, `lastshift.sound`, `lastshift.mp.session` (room code and token), `lastshift.mp.name`.

### 5.4 State and effects

`State.data` fields: `scene`, `flags{}`, `clues[]`, `trust{}`, `suspicion`, `actions`, `journal[]`, `read[]`, `time` (minutes since the epoch midnight; day = floor(time/1440)), `met[]`, plus `lead` (optional role id), `priv{ roleId: [notes] }`, `ending`, `cp{}` and `cpn` (checkpoints), and in multiplayer `seen[]`.

`State.apply(effects)` accepts an object or an array (array items may carry an `if` condition; a single object does not honour `if`, so wrap in an array when conditional). Effect keys:

- `set: {flag: value}`, `clue: [ids]`, `trust: {who: delta}`, `suspicion: delta`
- `spend: n` (actions), `advance: minutes`, `setTime: absoluteMinutes`, `setActions: n`, `atHour: hour` (raise time to that hour of the current day, never backwards; fractional hours work), `nextMorning: true` (jump to 08:00 of the next day unless before 06:00)
- `stamp: [flags]`, `journal: [strings]`, `meet: [character ids]`
- `lead: 'roleId'` (switches the lead), `journalPrivate: { roleId: [strings] }` (private notes per role, de-duplicated)

### 5.5 Conditions

`Conditions.check(req)` accepts a function `(d) => bool` or an object. Object keys: `flags`, `notFlags`, `clues`, `anyClues`, `trust: {who: min}`, `countingMin`, `suspicionMin`, `suspicionMax`, `actionsMin`, `actionsMax`, `lead` (default lead is `meta.protagonist` when `d.lead` is unset), `notLead`. `countingClues(d)` counts clues whose registry entry has `counts: true`.

A subtle trap: `d.lead` is undefined until a scene sets it. Write function conditions with a helper such as `leadOf(d) = d.lead || GAME.meta.protagonist` (the Unsent Letter hub does this). An earlier bug came from `d.lead === 'john'` being false by default.

### 5.6 Scene format

```js
S.SceneId = {
  place: 'string or function(d)',      // location line, also maps to a backdrop via art.backdrops
  text: [ 'narration paragraph', { t: '"A spoken line."', who: 'roleId', if: condition, only: ['roleId'] } ],
  choices: [ { label, requires: condition, effects: fx, next: 'SceneId' } ],
  next: 'SceneId',                      // used when there are no (visible) choices; engine shows a Continue choice
  route: [ { if: condition, effects: fx, next: 'SceneId' } ],   // router scene: first match wins; throws if none
  onEnter: fx,                          // applied on first entry, not on resume/replay
  prop: { type, closeLabel, ... },      // interactive item (blackberry, computer, case, shoe), then continues to next
  once: true,                           // multiplayer: narrate the scene's opening only the first time it is shown
  checkpoint: true,                     // snapshot taken on entry (for Try again)
  end: true, ending: 'Name', retry: ['checkpointSceneId', ...], recap: true,   // ending scenes
  owner: 'roleId' | 'lead', ownerVisible: true,   // character-owned decision (see 7.6)
  continueLabel: 'text'
}
```

Behaviour notes: scenes with `end` replace their choices with "See final score" plus (when `retry` is set) "Try again" and "Start over". An ending sets `State.data.ending` to the scene id and clears the save. A scene with no choices and no `next` shows a dead-end message. Checkpoints are flat snapshots in `State.data.cp[sceneId] = { n, state }` (no nesting); "Try again" restores the latest snapshot among the ids in `retry`, using `enter(id, true)` so `onEnter` is not re-applied.

### 5.7 Speaker attribution (how quotes become roles)

`Stage.beats(paragraphs, stageSpeaker)` converts text into beats `{type: 'narr' | 'say', who, text, only?}`:

- A paragraph with an odd number of double quotes, or none, is narration.
- Otherwise it splits on quotes. Speech counts as dialogue if it has three or more words, ends in punctuation, or is followed by an attribution.
- Speaker priority: explicit paragraph `who`; trailing attribution ("Tony says", "you say", names built from `art.names` minus the lead and narrator speakers); previous speaker in the same paragraph; a name or "You" at the start of the sentence before the quote; the on-stage character; the lead.
- Authoring rule used in story 2: give every spoken line its own paragraph with an explicit `who`, and never put double quotes in narration or private text (it would be parsed as dialogue). Journal strings and prop message bodies may contain quotes.
- Private paragraphs (`only: [roles]`): every resulting beat gets `only` and `who` set to the first listed role.

`GAME.roles` is generated by `tools/roles.js`: it counts `say` beats per speaker across all scenes and keeps every id in `art.names` that has at least one line or is the protagonist, excluding narrator speakers. A character with zero lines is not a claimable role. `minor` comes from `meta.minorRoles`.

`GAME.choiceLines['sceneId|choice label']`: lines spoken aloud (as `say` beats) by the deciding character after a choice is picked in multiplayer. Value is an array of 2 or 3 strings, or an object keyed by role id (plus optional `any`) of such arrays. Tests require every scene choice to have lines, no orphan keys, and no sentence of 14+ characters repeated verbatim in the next scene. Speaker: the scene's `owner` if set, otherwise the current lead.

---

## 6. Multiplayer in detail

### 6.1 Concept

One player is the **narrator** (game master). The narrator's browser runs the real `Engine` (via `Engine.hook`), so story logic lives on the narrator's device. Everyone else is a **player** who claims one or more **roles** (characters). The script of the current scene is shown on every device. Each beat is "delivered" by someone: the narrator for narration, a role's player for that role's lines, or "the game" for roles nobody claimed (those lines appear and advance by themselves after a reading pause). The player whose turn it is presses Continue; if a player cannot, the narrator can press "Continue for X". Choices at the end of a scene are made by the narrator, by a vote, by the lead, or by a character's owner depending on the setting and the scene.

### 6.2 Server (`server/server.js`)

- Serves `index.html` plus the directories `css`, `js`, `stories`, `assets` (static, `no-cache`); `/qr?text=<url>` returns an SVG QR code; WebSocket upgrade at `/ws` (same-origin check, 512 KB max payload).
- Room object: `{ code, storyId, created, updated, phase: 'lobby'|'play'|'ended', hostId, narratorId, setup: { narratorPlays, chooser: 'narrator'|'vote'|'lead', assignMode: 'pick'|'random', speed: 'fast'|'normal'|'slow' }, players: [{id, token, name, ready, connected}], assignments: {roleId: playerId}, scene, state }`. Persisted to `ROOMS_DIR/<CODE>.json` (debounced 300 ms), 24 hour TTL, max 200 rooms, 10 creates per hour per IP, max 12 players per room, names sanitized to 20 characters.
- `scene` held by the server: `{ id, place, bg, clock, beats[], choices[{label}], prop, final, choiceOwner, choiceVisible, seq, cursor, chosen, votes{}, propDone }`.
- Game-played lines: `armGame` timer advances lines whose role has no player, pause 2.5 to 15 seconds by text length multiplied by the speed setting (fast 0.6, normal 1, slow 1.7).
- Owned decisions on a role nobody plays: `armOwned` picks a random option after 3.5 seconds (or `GAME_PAUSE_MS`).

### 6.3 Message protocol

Client to server: `create {name, storyId}`, `join {code, name}`, `rejoin {code, token}`; lobby: `ready {ready}`, `claim {role}`, `release {role}`, `setup {setup}`, `setNarrator {playerId}`, `randomize {all?}`, `kick {playerId}`, `start` (legacy; host only, requires others ready); play: `scene {scene, state, resume}` (narrator), `advance {seq, cursor}`, `skip {seq}`, `vote {seq, index}`, `choose {seq, index}`, `push {seq}` (narrator, owned decisions only), `settings {settings: {chooser, speed}}` (narrator), `assign {role, playerId|null}` (narrator), `propDone {seq, state}`, `ended`.

Server to client: `joined {code, playerId, token, joinUrl, lanUrl}`, `room {room, you}` (a per-player filtered view), `chosen {seq, index}` (to the narrator only), `propDone {seq, state}` (to the narrator), `error {message}`, `gone`.

Guards: stale messages are dropped by comparing `seq` and `cursor`; all play messages are ignored when the narrator is offline (`paused`).

### 6.4 Lobby and start

- Host creates a room (`create` includes the story chosen on the title screen). Others join by code or QR or `?room=CODE`. Role assignment is "pick" (claim/release) or "random" (host randomizes). Cap per player is `ceil(roleCount / poolSize)`. The narrator also plays roles by default (`narratorPlays`); unclaimed roles are played by the game.
- Everyone taps the Ready button in the lobby bar. The game starts automatically when at least 2 players are all ready and connected and the narrator is connected.
- The host can set: narrator plays, who makes story choices (narrator / players vote unanimously / whoever plays the lead decides), role assignment mode, pace of lines the game reads.
- A joiner who has not acknowledged the story's content warning sees it in the lobby and cannot ready up until they tap "I understand".

### 6.5 In-game UI

- Header: clock and place. Script list of beats with the current turn highlighted. Past lines dimmed. On phones the page scrolls; on desktop the script area is a nested scroller.
- **Bottom navigation bar** (fixed, centred, max width 34rem): status line, narrator pills ("Continue for X", "Skip to options"), tabs, and the raised round **Continue** button in the centre. Continue is live (accent colour, pulsing) only for the reader of the current turn; disabled otherwise. Tabs by role: everyone with roles gets **Cards**; whoever plays the current lead gets **Journal** and **People**; the narrator gets **Settings** and **Menu**.
- **Cards sheet**: swipeable stack of the player's characters (scroll snap, dots, arrows); each card shows an oval portrait (or an initial if no portrait exists), name and age, title, summary, and a "How to play them" button opening a detail sheet (personality, voice, wants, fears, relationships, acting tips, and a dashed "Secret (only you can see this)" block). The detail sheet closes by itself when the story advances. Portrait framing per character comes from `cards[id].face` `{x, y, z}` (face centre fractions and zoom).
- **Decision sheet** (slides up slowly from behind the bar): for normal choices, either a vote (tap to vote, tap again to undo, bars show counts, unanimity required) or the deciding player's options; non-deciders see a waiting note. For narrator-decided single options the narrator confirms.
- **Settings dialog** (narrator): chooser mode, pace, and a role-to-player assignment list. Changes apply immediately.
- Private lines and decisions: see 6.6.
- The ended state shows the score donut once per room, then a "Return to title" button.

### 6.6 Character-owned decisions, private lines and filtering (Phase 3a)

- `scene.owner = 'roleId'` (or `'lead'`): only that role's player may choose. It bypasses voting and the chooser setting. The engine resolves `'lead'` to the current lead.
- `scene.ownerVisible = true`: everyone can see the options but only the owner can click them (disabled buttons for others). Without it, the options are hidden: other players see "X is deciding…" and the server sends blank labels.
- If the owner role is unclaimed, the server picks a random option after a pause. The narrator never chooses for an owner; they have a **Push it along** button that picks at random.
- `only: ['roleId']` on a paragraph: the resulting beats are shown highlighted ("only you") to players holding that role, and as a dashed placeholder ("X is reading something only they can see") to everyone else, including the narrator. The server blanks the text for non-owners.
- Private notes: `journalPrivate` entries live in `State.data.priv[role]`; the Journal shows shared entries plus the viewer's own roles' notes (marked). In single player all private notes are shown.
- Server filtering (`redactScene`, `redactState`, `publicRoom(room, viewerId)`): every player gets a separate view. The narrator and the current lead receive the full story state; everyone else receives only `journal, met, clues, time, actions, suspicion, scene, lead, ending`. Flags starting with `priv_` are removed for everyone except the narrator. `cp`, `cpn`, `seen` are removed for non-narrators. `priv` is filtered to the viewer's roles. The lead's device returns state after item screens; the narrator merges `flags` and `trust` and ignores `priv`, `cp`, `cpn`, `seen` in that return so nothing private is overwritten.
- Honour-system caveat: the narrator's browser runs the engine and therefore holds everything; a narrator who also plays a role could in principle inspect other roles' secrets with developer tools. Recommendation for story 2: narrator-only (not yet enforced as a default). Role card secrets are also shipped to every browser in `cards.js`; they are only hidden by the UI.
- Single-player ignores `owner` entirely.

### 6.7 Roles and leads

The "lead" is the character the story follows and who decides in "lead decides" mode, examines items on their device, and gets the Journal and People tabs. It defaults to `meta.protagonist` and can switch mid-game with the `lead` effect. Server `leadRole(room)` = `room.state.lead || meta.protagonist`; client `leadRole(room)` does the same.

---

## 7. Single-player UI and shared UI features

- Title screen: story picker cards (shown only when two or more stories exist), New game, Join game, Resume saved game (hidden unless a save/session exists), Sound toggle, Game mode toggle (Single player / Multiplayer). Heading and subtitle change with the selected story and the browser tab title follows.
- Content warning screen per story; acknowledgement stored per story.
- Single-player game screen: clock and place, text typewriter with tap/click/space to skip ("Tap to skip" on touch devices), numbered choices, stage with backdrop and character portrait and speech bubble (Last Shift only; Unsent Letter has no art), Journal, People, Sound, Menu (text speed, return to title).
- Item screens (`js/props.js`): `blackberry` and `computer` are data-driven mail readers (`messages: [{id, dir: 'IN'|'OUT', who, subject, time, body[], effects}]`); `case` and `shoe` are hand-drawn SVG specific to Last Shift. A new story can reuse `blackberry` and `computer` with data only. Chrome strings in the BlackBerry (carrier, "Inbox") are hard-coded.
- Score screen (`js/score.js`): score = 50% outcome (from `meta.endings`) + 30% clues found out of counting clues + 20% low suspicion (relative to `config.guiltyAt`). Grades: S ≥ 95, A ≥ 85, B ≥ 70, C ≥ 55, D ≥ 40, F below. Ring colour interpolates coral (217,138,122) to gold (227,194,125) to sage (143,191,159). Animations use the Web Animations API; reduced motion shows the final state immediately. Rows shown: outcome text, clues found, the story's suspicion label. Story-specific extra rows are planned but not built (see 11.2).
- Phone-first CSS: below 640px width the base font is 16px, headers stick to the top, buttons are at least 44px, dialogs become bottom sheets, landscape phones show a "Turn your phone upright" overlay, inputs are 16px.
- Web manifest (`assets/manifest.webmanifest`): name "Last Shift" (not yet per story), portrait orientation, no icons.

---

## 8. Mystery 1: "Last Shift" (Chicago, 2006), complete

Story data lives in `stories/last-shift/`. It is complete and playable in single-player and multiplayer.

- **Premise.** You are Beth, a detective on her last night shift before a desk job. You come home on Sunday night (26 November 2006) and find your pregnant wife Rebecca (an ER nurse) murdered in the kitchen. You decide whether to report it right away or investigate on your own before the funeral on Wednesday.
- **Cast / roles (14).** Beth (protagonist; 40 lines), Amir (39), Doyle (39), Josh (21), Marcus (18), Jimmy (17), Sully (16), Richard (15), Janice (12), Mari (7), plus minor roles Walt, Tony, Kev, Moss. Rebecca is a character voiced by the narrator (`narratorSpeakers`). Portraits exist for amir, doyle, janice, jimmy, josh, marcus, mari, richard, sully, walt; Beth, Tony, Kev and Moss use initials.
- **Truth.** Amir, Rebecca's brother, killed her. He had donated at Lakeshore Family Cryobank for money and, when Rebecca requested a paternity verification, he believed the baby might be his and killed her to stop it (a later epilogue reveals the clinic confirmed he was not the donor).
- **Structure.** 152 scenes, 10 endings. Night one and two, mornings, a hub with ten actions (`startActions: 10`), leads to follow (Josh, Richard, Amir, Janice, Jimmy, Marcus, Plus 1 bar, Mari), custody and trial branches, the funeral and the accusation menu.
- **Config values.** `startActions 10, clueThreshold 4, suspectAt 3, chargeAt 6, guiltyAt 10`. Evidence rule for convicting Amir: clue `C_SYRINGE` plus at least four counting clues.
- **Clues (13).** `C_SYRINGE, C_EMAIL_CLINIC, C_TEXT_AMIR, C_SULLY_AMIR, C_PUB_GIRL, C_CAMERA, C_MARI, C_JANICE_RENT, C_RICHARD_SIGHTING, C_JIMMY_CLOSE, C_JOSH_CALL, C_AMIR_SLIP, C_SHOE_BLOOD` (the non-counting ones are the email, text, camera and shoe blood).
- **Endings (scene ids and outcome score).** `END_confession` (best win, 1.0), `END_justice` (0.85), `END_fled` (0.2), `E_walks` (0.2, accuse Amir with thin evidence), `E_acc_richard`, `E_acc_josh`, `E_acc_jimmy`, `E_acc_janice` (0.05, wrong person), `F_lose` (killed at the shelter, 0), `T_guilty` (life in prison, 0). Losing endings carry `retry` targets (hub or `X_final` for accusations and the funeral, `F1` for the shelter fight, `T_trial1` for the trial).
- **Checkpoint scenes.** `H_hub`, `X_final`, `F1`, `T_trial1`.
- **Items.** BlackBerry, family computer, insulin case, shoe.
- **Flowchart** tooling documents the Last Shift scene graph.
- Spoken choice lines exist for every choice (Beth says them aloud in multiplayer).

---

## 9. Mystery 2: "The Unsent Letter" (Westchester, NY, November 2009), design bible

This section records the owner's original document in full detail, then the changes agreed in conversation.

### 9.1 Original document: premise and backstory

- **Setting:** Westchester, New York. **Time:** November 2009, early fall, trees turning (upstate New York feel).
- **Sam** is a recently retired soldier who served four tours in Iraq over six years. Back home he is a cybersecurity specialist at a local quant firm: good benefits, close to his children, comforting and easy compared with Iraq.
- **John**, Sam's father, has been working overtime for months to move out of his apartment into a house near Sam's family. John's wife **Sarah** was the breadwinner until she died on 9/11. John never finished college and lost his house in the crash; he stopped feeling life was worth living, until Sam and **Rachel** had **Marley**, and John found a reason to live for family.
- That weekend is Marley's **6th birthday**. On Friday night Sam sends Rachel and Marley to Rachel's parents' house so he can finish decorations and some work in peace.
- Late Friday night Sam's **former Staff Sergeant** arrives under the pretense of catching up off the record. Sam trusts him and lets him into the basement office. In truth Sam has uncovered confidential military evidence tying the Staff Sergeant to serious sexual assault incidents in Iraq and cannot keep it secret. Before Sam can report it the Sergeant ambushes him; after a brief struggle he subdues him, forces Sam at gunpoint to write a suicide note in his own handwriting, and stages the death as a suicide.
- Early Saturday morning John arrives before Rachel and Marley are back and finds Sam dead in the basement office.
- The only thing left is the note: "I'm sorry, I couldn't take it any longer. I had to do it." ending with "Love," and a half-written "S" where the pen was dragged violently downward off the paper. To local police a four-tour veteran with a handwritten note looks like an open-and-shut tragedy. The dragged signature and subtle signs of a struggle tell John his son did not give up.

### 9.2 Left hand / right hand clue

Sam is left-handed (this is the key). The Sergeant knew Sam only from unit work, not daily habits.

- The note is in Sam's left-handed slant (forced at gunpoint). After Sam's last-ditch lunge drags the "S" off the page, the Sergeant stages the scene by placing the pistol (or pill bottle) in Sam's right hand and leaves the pen uncapped on the right side of the desk.
- Struggle marks: Sam swung with his dominant left hand, leaving bruised knuckles on his left hand and a matching bruise or scratch on the attacker; the right hand shows no defensive marks.
- How the player catches it: John knows Sam is a lefty, or sees family photos on the desk of Sam holding a bat, fork or pen left-handed.

### 9.3 Crime scene clues (the basement office)

1. No signs of break-in: every door and window locked from the inside, so Sam knew his killer and let him in.
2. Struggle: tipped desk lamp, scuffed rubber heel mark on the hardwood, torn button from a jacket or shirt under the desk chair wheel.
3. Note and handedness mismatch: violent downward slash at the "S" in "Love, Sam", weapon in the non-dominant right hand.
4. Digital clues (2009 tech: BlackBerry and home desktop). Per the progression section: a BlackBerry with a deleted call log except a 10:14 PM text from an unregistered number ("Outside. Let me in the side door") and an empty USB cable plus dust outline showing a stolen external drive.

### 9.2/9.4 Suspect and witness roster (6 in the first table, expanded to 7 in the profiles)

- **Detective Frank Miller** (lead investigator, Westchester PD): clean, impatient, tunnel vision. Rules it a suicide because of four Iraq tours and the handwritten note. Gives initial autopsy basics (time of death between 10:30 PM and midnight) and reluctantly lets John look around. (Renamed to **Reyes** in the game to avoid clashing with John's surname Miller.)
- **Rachel** (Sam's wife): clean, emotional anchor. Confirms Sam was excited for the birthday and would never leave Marley on her 6th birthday, confirms Sam is left-handed, says he seemed stressed all week and stayed up late on his work computer.
- **Marcus Vance** (senior quant analyst): red herring #1. Argued heatedly with Sam at the office on Thursday; his car was seen near Sam's neighborhood on Friday evening and he lies about his alibi. Truth: he was having an affair with the firm's HR director nearby and discovered Sam using firm servers after hours to crack encrypted files; he thought it was corporate espionage, not military crimes. (Profile: Ivy League finance shark, resents Sam's easygoing attitude, arrogant, defensive, fast-talking, paranoid; sweats and lies poorly. BMW spotted near Sam's house Friday 8:30 PM.)
- **Elena Rostova** (VP of cybersecurity, Sam's manager): clean, provides the tech clue. Sam's work was effortless; no job trouble. She reveals Sam requested high-level decryption tools on Friday afternoon, proving he was investigating something, not planning to die. Former telecom security architect who hired Sam for his military cyber-intelligence background; analytical, composed; no secret, but hesitates to hand over server logs without a subpoena unless convinced it was murder.
- **Cpl. Devon Brooks** (army buddy who served under Sam): red herring #2. Called Sam six times Friday afternoon, has PTSD and anger issues, bought a burner phone recently. Truth: he was the whistleblower who leaked the encrypted file to Sam because he was too scared to go to the authorities, and he was calling to warn Sam the Sergeant knew about the leak. Served two tours with Sam and Mercer, works odd auto-mechanic jobs in New Jersey, insomnia, distrusts brass, twitchy and paranoid; becomes John's most valuable informant once he realizes John is hunting the real killer.
- **Staff Sgt. Caleb Mercer** (the killer, Sam's former squad leader, active-duty at Fort Drum, mid-30s): claims he never left Fort Drum (about five hours upstate) and a loyal subordinate vouches he played poker in the barracks until midnight. How he is caught: the torn button from Sam's basement matches a missing button on Mercer's civilian peacoat (black wool), and cell tower records place his burner phone along I-87 South into Westchester on Friday night. Decorated career NCO, untouchable "war hero", abused rank and covered up assaults; promotion board in December 2009, so Sam's discovery risked Leavenworth for life. Charismatic, disciplined, calculating; polite, respectful ("Sir"); only lets the cold soldier show when confronted with physical evidence.

Character profile data from the document:

- **John** (late 50s; Sam's father and Marley's grandfather; warehouse supervisor / night-shift logistics): grounded, observant, fiercely protective, stubborn; not tech-savvy; secret: survivor's guilt from 9/11 and past dark thoughts, so he knows Sam was not suicidal; plays quietly intense, asks questions as a grieving father "getting affairs in order", catches contradictions when people underestimate him.
- **Rachel** (early 30s; widow and Marley's mother; part-time elementary school librarian): met Sam between his second and third deployments; endured sleepless nights; warm, exhausted, raw; shields Marley; secret: earlier that week she overheard Sam arguing quietly on the phone in the backyard: "I don't care what rank he holds, I'm not burying this", and assumed office politics.
- **Detective Frank Miller/Reyes** (late 40s): cynical suburban homicide detective; did not know Sam was left-handed so did not question the weapon on the right; has not requested cell tower pings because suicides get no priority forensics; treats John with sympathetic condescension; only gives case details if John points out a physical inconsistency he cannot explain.
- The document left blanks (marked "What You Know", "Your Secret", "Fatal Mistakes", ending texts, most dialogue node bodies). These were to be drafted by the assistant and reviewed by the owner.

### 9.5 Progression and gating (from the document)

- **Act 1: the basement.** Before anyone else the player collects four foundational clues: A handedness mismatch; B forced note and struggle (violent slash, tipped lamp, scuffed heel, torn black wool button under the chair wheel); C no forced entry; D burner SMS and missing drive (BlackBerry deleted call log except the 10:14 PM text "Outside. Let me in the side door"; empty USB cord and dust outline for a stolen external drive). **Gate 1:** collecting A to D unlocks Detective Miller and Rachel for full questioning and opens the Quant Firm location.
- **Act 2: corporate misdirection (red herring #1).** Presenting A and B to Rachel confirms left-handedness, reveals an argument on the phone earlier that week ("I don't care what rank he holds"), and gives John Sam's work laptop. Visiting the Quant Firm unlocks Marcus and Elena. Investigating Marcus reveals a Thursday argument and his BMW spotted near Sam's house Friday 8:30 PM. Breaking red herring #1: confronting Marcus with Elena's server logs (showing Sam was decrypting military files, not trading algorithms) forces him to confess his real secret (dropping off the HR director, his secret affair, down the street at 8:30). **Gate 2:** Elena's logs reveal the files came from an Army Signals IP address, unlocking Devon in New Jersey.
- **Act 3: military conspiracy (red herring #2 and the trap).** Sam's phone records show Devon called six times Friday afternoon and bought a burner phone. Breaking red herring #2: presenting the 10:14 PM text and Rachel's overheard quote convinces Devon that John already knows it is a cover-up; Devon confesses he leaked the encrypted files, implicating Mercer in suppressed Iraq sexual assault cases, and was calling to warn Sam. Final confrontation: unlocks Mercer at Fort Drum (or in Westchester for the funeral or memorial).
- **Endings (document):** 1 Airtight Conviction (true ending), 2 The Slippery Hero (partial failure), 3 Wrongful Accusation (false trail), 4 Closed File (give-up ending). John presents his case to the detective at the climax and branches by what evidence the player connected.
- **Dialogue trees (document, only openings given):** Miller: "I'm sorry for your loss, Mr. Miller. Four tours in Iraq... sometimes the war follows them home. The note is in his handwriting." Rachel: "He told me to take Marley to my parents' house so he could blow up balloons and finish a work file. He kissed us goodbye at 6:00 PM." Marcus: "Look, tragic about Sam, really. Great guy. I barely knew him outside the office." Elena: "Sam was the most stable engineer on my team. There is zero chance he took his own life." Devon: "I haven't talked to Sam since we rotated out of Baghdad. You got the wrong guy, man." Mercer: "Mr. Miller. It's an honor to meet Sam's father. Sam was one of the finest soldiers I ever led. It breaks my heart that the war finally caught up to him." Locked nodes unlock when the player has the required clue.

### 9.6 Decisions made in conversation (override or extend the document)

- Title: **The Unsent Letter**. Subtitle: Westchester, 2009. Pitch on the picker: "Your son is dead and the police call it suicide. You know he was left-handed." The title echoes Sam's unsent email to the Army's Criminal Investigation Division, which stops mid-sentence like the note's half-written S.
- Detective renamed **Frank Reyes**. Family surname is Miller (Reyes addresses John as "Mr. Miller").
- Sam died by his own **pistol, in his right hand**. Lab residue testing is "pending until Monday" (suicides get no priority forensics), which is why Reyes has not already caught the mismatch.
- **Narrator** is a game master exactly like in Last Shift (outside the cast).
- **Opening is a Friday-evening phone call** between John and Sam, heard by all players, with Sam as a claimable role. It plants three loose hints: Marley writes left-handed "like me" (Sam is left-handed); Sam has "a file I need to get through... something I should have dealt with years ago... not exactly work"; and "a buddy might stop by later" (the word "army" was deliberately removed from "buddy").
- John wakes before the alarm Saturday, tries Sam's phone (voicemail), and drives over early.
- **The lead can switch** between John and Reyes. Triggers: (1) John calls it in before investigating; (2) Reyes questions John and actually suspects him (then a "second guess" scene where Reyes returns to John with evidence and John decides what to reveal); (3) Reyes does not suspect John and sends him home (since John never investigated, Reyes becomes the investigator). If John investigates first and is not suspected, John stays lead. If John investigates first and Reyes suspects him, the lead switches to Reyes.
- **Private decisions:** what a character knows is unique to that player. Decisions about secrets (for example, whether John reveals Sam's subtle hints) are made only by the player of that character, with the options hidden from others; the group vote does not apply to them. If the game plays the character, the choice is random, never the "best" one. The narrator can only push it along.
- **Time pressure:** the case is formally closed Monday at 9 AM. The narrator explains it to everyone: the medical examiner performs the autopsy Sunday afternoon; at nine on Monday the weekend's cases go before the review; a death like this is routinely closed as a suicide; once closed, the house, phone and computers return to the family, the lab stops looking, and reopening means going over many heads. **Someone wants it closed, and the source is intentionally never named** (a private unnamed text to Reyes reads: "Monday review. Keep it simple.").
- Rachel and Marley: Rachel arrives at **9:00 AM Saturday** alone (Marley stays with her parents). If John calls Rachel early and tells her the truth she has time to calm and remembers the overheard quote on arrival. If she is called late or told nothing, she arrives raw. With Reyes as lead Rachel is standoffish: a stranger-cop asking suicide-risk questions, and Sam's recent behaviour (new will and insurance, sleeping in the basement all week, long hug with Marley Friday) looks harmless to a father but like preparation to a cop. Reyes can win her trust by starting with Marley's birthday party.
- Narration style for story 2 is **third person** ("John...", "Reyes...") so the same scenes can serve either lead; lead-specific knowledge uses conditional paragraphs.
- No portraits or backdrops for story 2 yet (initials ovals, text only).
- Sam is a claimable role; lines for him include the Friday call, the voicemail greeting, and the birthday voice memo.
- Elena's authority limit will be **hard**. John trusting Marcus without verification (only Reyes can phone Dana to confirm) should matter **only in the final score**, not the plot. A Sam voice memo on his laptop was approved and built.

---

## 10. What has been built for The Unsent Letter (scene by scene)

Files (in `stories/unsent-letter/`): `meta.js`, `characters.js` (john, sam, reyes, rachel, marcus, elena, dana, devon, mercer), `clues.js`, `config.js`, `art.js` (names only), `cards.js` (all nine characters including secrets), `choice-lines.js`, `roles.js` (generated; currently 4 roles: Reyes, Sam, Rachel, John, because only they have spoken lines), and `scenes/` `prologue.js`, `hub.js`, `reyes.js`, `rachel.js`, `act2.js`.

Config: `startActions 99` (unused; the story runs on a clock), `clueThreshold 5`, `suspectAt 3`, `guiltyAt 6`, `rachelArrives 540` (9:00), `day 1440`. Meta: `startTime 1090` (Friday 6:10 PM), epoch Friday 6 November 2009, endings `{U_tbc: 0.5}`.

Clues in the registry: `C_NOTE, C_HAND, C_STRUGGLE, C_ENTRY, C_TEXT, C_DRAFT, C_DRIVE, C_QUOTE, C_VPN, C_BMW` count toward the evidence total; `C_BUTTON, C_FILE, C_BUDDY, C_ARGUMENT` do not.

### 10.1 Prologue (`prologue.js`)

- **U_call** (Fri 6:10 PM, John's apartment in Yonkers; owner john, options visible): John and Sam talk (Sam and John lines alternate). Choices: "Offer to drive over and help him tonight." (flag `offered_help`), "Ask what is really bothering him." (`asked_sam`), "Tell him you will be there at nine."
- **U_call_end**: Sam answers differently per flag ("No. Stay put, Dad...", "Nothing a long night and a pot of coffee won't fix.", "Nine is perfect. Bring the long extension cord."), then "Love you, Dad." The scene adds three private notes for John (`journalPrivate.john`): Marley's left hand like Sam's; the file he should have dealt with years ago; a buddy might stop by. A private line for John only.
- **U_wake** (`setTime` Saturday 5:50): John wakes, calls Sam (Sam's voicemail line, read by Sam's role), packs streamers and coffee, leaves early.
- **U_arrive** (Saturday 6:40): Hawthorne Road, spare key, balloons and a HAPPY 6TH MARLEY banner, calls down the stairs.
- **U_found** (owner john, options visible): the discovery. Choices: "Call 911 right now." goes to U_callin; "Look at the room before anyone else touches it." sets `looked_first` and goes to the hub.
- **U_callin** (+12 minutes): different text if `looked_first`. Leads to U_reyes_arrives.

### 10.2 Reyes, questioning and lead switches (`reyes.js`)

- **U_reyes_arrives** (+35 minutes, `meet reyes`, `reyes_arrived`): if not `looked_first` the lead switches to Reyes (narrator says the story now follows Reyes); if `looked_first` the crime scene gets `scene_sealed`. Contains Reyes's private unnamed text.
- **U_q1** (owner john, hidden options): touching evidence adds suspicion (+1 for `touched_note`, +1 for `touched_button`). Choices: "Tell it straight: the spare key, about 6:40." (0); "Shade it: say you got there around seven." (+2, flag `lied_timeline`); "Snap at him..." (+1).
- **U_q2** (owner john, hidden): "Tell him about Friday's call, including the crayon, the file and the buddy." (flag `told_hints`, clues `C_FILE`, `C_BUDDY`); "Walk him through what you found in the basement." (only if `looked_first`; suspicion -1); "Tell him you spoke Friday evening and Sam sounded fine." (`told_call`); "Say you have not spoken to Sam since Wednesday." (+2, `lied_call`).
- **U_q_route**: suspicion ≥ `suspectAt` (3) goes to U_suspect; else if `looked_first` goes to U_stay_lead; else to U_sent_home.
- **U_suspect**: lead becomes Reyes, +40 minutes, `suspects_john`, `scene_sealed` cleared; John is taken to the station.
- **U_sent_home**: Reyes sends John home (+10 minutes); John's private line if he never mentioned the file or buddy.
- **U_stay_lead**: John stays lead; +20 minutes, `scene_sealed`; Reyes's private text again.
- **U_second_guess** (owner john, hidden): reached from the loop when `suspects_john`, not yet `second_guess`, Reyes leads and at least 2 counting clues. Choices: "Tell him everything Sam said: the crayon, the file and the buddy." (clues `C_HAND, C_FILE, C_BUDDY`, `told_hints`, clears `suspects_john`); "Tell him only that Sam was left-handed." (`C_HAND`, clears `suspects_john`); "Tell him nothing. You do not trust him yet." (`second_guess` only).
- **U_second_after** (+20 minutes): Reyes's reaction varies by what John told him; John goes home; private line.

### 10.3 Basement hub and clue scenes (`hub.js`)

- **U_loop** (router): at or after Saturday 9:00 and not yet `rachel_arrived` goes to U_rachel_arrives; the second-guess trigger; if `map_open` goes to the map U_map; else the basement hub U_hub.
- **U_hub** (checkpoint, once): narration depends on whether the scene is sealed; first visit includes the narrator's deadline briefing (medical examiner Sunday, review Monday 9 AM, evidence returned, "somebody would also like it closed. Nobody has said who."). Choices (each action spends 1 action and 20 minutes unless noted): desk; floor; doors and windows; family photos (Reyes only, while `C_HAND` is missing); BlackBerry; desktop; "Call Rachel." (John lead, before 9:00); "Call it in. That is enough for now." (John lead, `looked_first`, scene not sealed, Reyes not yet arrived); "Wait outside for Rachel's car." (before Rachel arrives, if sealed or at least 4 counting clues).
- **U_x_desk**: clue `C_NOTE`; for John also `C_HAND` and `hand_known`. Pistol in right hand, pen uncapped on the right, the dragged S. John-lead choices: "Lift the note to read it closer." (sets `touched_note`) or "Read it where it lies."
- **U_x_floor**: `C_STRUGGLE`; lamp, heel scuff, left knuckles bruised and right hand clean, torn black wool button (`C_BUTTON`). John-lead choices: "Pick up the torn button." (sets `touched_button`) or "Leave the button where it is."
- **U_x_entry**: `C_ENTRY`; windows latched, basement window painted shut, side door has a spring latch that locks itself, no pry marks; Sam let the visitor in.
- **U_x_photos** (Reyes): `C_HAND` via photographs (left-handed bat, fork, card signature, child's crayon drawing).
- **U_x_phone** (BlackBerry item): call log wiped; messages: unknown number "Outside. Let me in the side door." Fri 10:14 PM (`C_TEXT`), Sam to Rachel Fri 9:30 PM, Rachel to Sam Fri 8:40 PM.
- **U_x_desktop** (computer item): unsent draft email to the Army CID stopping mid-sentence (`C_DRAFT`); Windows log of a 1 TB USB drive removed unsafely at 10:41 PM (`C_DRIVE`).
- **U_call_rachel** (owner john, visible) and **U_call_rachel_end**: "Tell her the truth." (`rachel_told`, and `rachel_calm` only if before 8:30 AM Saturday) or "Ask her to come home and say nothing else."; +10 minutes.
- **U_rachel_wait**: raises the clock to 9:00 and goes to the loop.

### 10.4 Rachel (`rachel.js`)

- **U_rachel_arrives** (clock to at least 9:00, `rachel_arrived`, meet Rachel): silver minivan, Rachel's first line.
- **U_rachel_route**: lead john goes to U_rachel_john, otherwise U_rachel_reyes.
- **U_rachel_john** (owner john, visible): if `rachel_calm` she gives the overheard quote (`C_QUOTE`) and the will, insurance and basement sleeping details; otherwise John chooses "Hold her and let her cry." (`rachel_shocked`) or "Ask her gently what Sam said this week." (`rachel_pressed`), both going to U_rachel_end.
- **U_rachel_reyes** (owner reyes, visible): "Start with Marley's birthday party." (trust rachel +2) or "Ask the standard questions: sleep, mood, money, guns in the house." (trust rachel -1).
- **U_rachel_reyes_open**: gives `C_QUOTE` plus the will, insurance and hug details. **U_rachel_reyes_cold**: she shuts down and asks for John.
- **U_rachel_end** (+15 minutes), **U_gate** (sets `map_open`, goes to the map), and **U_tbc** (the temporary ending "The case stays open", `recap: true`).

### 10.5 Act 2a: map, kitchen, laptop, neighbors (`act2.js`)

- **U_map** (checkpoint, once; Saturday late morning): narration differs by lead. Choices: "Sit with Rachel in the kitchen." (+40 minutes; John always, Reyes only if Rachel trust ≥ 1); "Ask John to speak to Rachel for you." (Reyes, trust < 1, not yet done; +15); "Open Sam's laptop." (needs `laptop_ready`; +30); "Knock on the neighbors' doors along Hawthorne Road." (+40); "Go back down to the basement office." (Reyes, scene not sealed, anything still unexamined); "Drive to the firm and ask for Elena." (needs `C_VPN` and at least 4 counting clues; goes to the placeholder U_firm_gate).
- **U_kitchen** (owner rachel, hidden options; private beat for Rachel): she says Sam backed up photos, passwords and insurance papers; the lead reads it differently (John: care; Reyes: affairs in order). Choices: "Tell him about the argument on Thursday night." (`told_argument`, trust +1, clue `C_ARGUMENT`) or "Keep it to yourself." (`priv_kept_argument`).
- **U_kitchen_end**: sets `kitchen_done` and `laptop_ready`; Rachel's private note; she hands over the laptop (cartoon fish sticker).
- **U_rachel_relay** (owner john, hidden; Reyes lead with low Rachel trust): "Persuade Rachel to give the laptop to Reyes." (`laptop_reyes`, `laptop_ready`, trust +1) or "Take the laptop yourself and tell no one." (`laptop_john`, `withheld_laptop`). **U_relay_after** and **U_relay_route**: if John kept it, **U_laptop_john** (30 minutes; private scene: the voice memo and login log), then **U_laptop_found_out** (Rachel mentions it; Reyes gets the laptop; suspicion +1; `C_VPN` granted; journal entry).
- **U_laptop**: sets `laptop_done`; clue `C_VPN`. Boots to a photograph of Marley; folders Work, Taxes, Marley's Birthday and a locked folder named S. The voice memo (Sam's role reads three lines) is a birthday message to Marley, recorded Friday 4:12 PM, with no clue. Then the remote-access log: nightly logins to the firm's server for three weeks (usually 11 PM to 3 AM), last Friday 4:48 PM requesting a decryption toolkit.
- **U_neighbors** and **U_neighbors_end**: John-lead gets Mrs. Halloran's sighting (dark BMW idling at Hawthorne and Birch from about 8:30 PM Friday, headlights off, vanity plate starting with V; clue `C_BMW`); Reyes-lead gets closed doors and nothing.
- **U_firm_gate** (placeholder): arrival at the firm, then "to be continued", which leads to `U_tbc`.

### 10.6 State flags used so far (glossary)

`looked_first`, `offered_help`, `asked_sam`, `reyes_arrived`, `scene_sealed`, `touched_note`, `touched_button`, `lied_timeline`, `told_hints`, `told_call`, `lied_call`, `suspects_john`, `second_guess`, `hand_known`, `desk_done`, `floor_done`, `entry_done`, `photos_done`, `phone_done`, `desktop_done`, `rachel_called`, `rachel_told`, `rachel_calm`, `rachel_arrived`, `rachel_shocked`, `rachel_pressed`, `hub_visited`, `map_open`, `map_visited`, `kitchen_done`, `laptop_ready`, `told_argument`, `priv_kept_argument`, `relay_done`, `laptop_reyes`, `laptop_john`, `withheld_laptop`, `laptop_seen_by_john`, `laptop_done`, `neighbors_done`. Also `State.data.lead`, `State.data.priv`, `State.data.suspicion` (Reyes's suspicion of John), `State.data.trust.rachel`.

### 10.7 Verified paths

Headless walkthrough scripts (kept in `/tmp/sim2.js` during the session, not in the repo) covered: John investigates, stays lead, calls Rachel and reaches the firm; call 911 early and sent home; call 911 early with lies and suspected, second guess, Rachel; investigate with two touches and snapping but cooperating (stays lead); Reyes-led map with the withheld laptop; Reyes-led with Rachel's trust and laptop. A live multiplayer smoke test with a bot playing John and Reyes (via WebSocket) and a browser narrator reached U_sent_home through the real server, confirming hidden private lines and owner decisions.

---

## 11. What is left to do

### 11.1 Act 2 (agreed plan, 2b to 2d)

**Decisions already made for Act 2:** Elena's authority limit is hard. Marcus's reveal must not be one-document easy: three layers. Dana is a minor claimable role who can only be phoned by Reyes. The trust-versus-verify difference matters only in the final score. Sam's voice memo (done). Endings added in this act: wrongful accusation (Marcus) and Closed File (accepting the suicide ruling). A medical examiner mid-point on Sunday afternoon. Elena works Saturday at quarter-end; Marcus is reached at his gym or home on Sunday morning. Reyes receives a second private pressure text Sunday.

**2b: Elena (Saturday afternoon at the firm).**
- Replace the placeholder `U_firm_gate`. Elena's role gets lines; she needs a real case: at least three clues including the left-hand or struggle evidence and a good approach. No judge is available before Monday, so Reyes cannot just demand logs; she demands a subpoena unless convinced. John (a father) can persuade emotionally but has no authority.
- Elena's private decision (owner elena, hidden options): hand over the logs or demand a subpoena, and whether to mention the Army address. If nobody plays Elena the game decides at random.
- Her analysis shows the files came from an Army Signals IP block (Gate 2 clue, to unlock Devon in Act 3). Proposed new clues: `C_LOGS` (military files, not trading code), `C_ARMY_IP`.
- Marcus becomes reachable once the firm is visited.

**2c: Marcus (Sunday morning).**
- Layer 1: the logs destroy his espionage theory.
- Layer 2: break his "home all night" alibi with a different kind of evidence. John: the neighbors' BMW sighting (`C_BMW`, already collected). Reyes: E-ZPass and phone records (new clue, for example `C_TOLLS`), which a father cannot obtain.
- Layer 3: approach matters. Accusing him cold makes him ask for a lawyer and closes that route, leaving Dana as the only way back.
- Marcus's private decision (owner marcus, hidden options): admit or keep lying; random if unplayed.
- **Dana** (minor claimable role, new lines): reached only by Reyes by phone, who then verifies the alibi. If John is lead he has no way to verify and simply trusts or doubts Marcus's word. This difference feeds the score only.
- Marcus's Thursday argument motives and his secret affair are private beats for his player.

**2d: the clock and the endings.**
- Sunday around 3 PM medical examiner call (narrator exposition plus the call): if the left-hand clue was shared with the examiner, he flags an awkward shot angle for a right-handed shooter; if not, it reads as a plain suicide. Reyes also receives a second private pressure text.
- Accusation option on the map hub. Endings: Wrongful Accusation (accuse Marcus) and Closed File (accept the suicide ruling). Each needs a recap, an `endings` entry with a score, a `retry` target and a checkpoint.
- Gate 2 summary scene leading to Devon.
- New roles claimable: Marcus, Elena, Dana. Add their choice lines, character cards (already drafted), and regenerate roles.

**Scoring additions (all of Act 2 and 3).** Extend `js/score.js` and `meta.js` so a story can add its own rows or modifiers. Proposed rows for this story: verified Marcus's alibi through Dana versus trusted him unverified; avoided contaminating the scene (touched note or button); shared the left-hand clue with the medical examiner; cooperated (laptop shared versus withheld, which is already recorded as `withheld_laptop`); how early the key clues were found; Reyes's suspicion of John. The Last Shift score must stay exactly as it is.

### 11.2 Act 3 and the final endings

- **Devon** (New Jersey; red herring #2): called Sam six times Friday afternoon, burner phone, PTSD and anger issues; he becomes the informant when John or Reyes presents the 10:14 PM text and Rachel's overheard quote. Devon's private decision to reveal he leaked the files and that he called to warn Sam.
- **Mercer** (Fort Drum or at Sam's memorial/funeral): the Mercer confrontation, with smooth respectful dialogue. Evidence to break him: the torn black wool button matching his peacoat, burner phone cell-tower pings along I-87 South, and Devon's testimony. His alibi (poker in the barracks until midnight vouched by a loyal subordinate) must be dismantled. His fatal mistakes (blanks in the document) still need to be drafted, for example placing the pistol in the wrong hand, forgetting the button, the burner phone route, and knowing details only the killer knew.
- **Endings still to write:** Ending 1 Airtight Conviction (true ending), Ending 2 The Slippery Hero (partial failure: accuse Mercer with insufficient evidence). Meta `endings` entries, recaps, score weights and retry points for all four endings (wrongful and closed file arrive in Act 2).
- The "S" folder on Sam's laptop and the stolen 1 TB drive should pay off here (what is in the evidence, where Mercer took it).
- Reyes's unnamed pressure source must remain unnamed unless the owner decides otherwise.
- Final accusation flow with the detective, branching on which evidence was connected.
- Funeral or memorial scene (the document mentions Mercer attending).

### 11.3 Other work still open

- **Tests for story 2:** story-specific fixtures in `tools/mp-test.js` (role-distribution and live-room tests currently assume Last Shift role ids), scripted playthroughs for story 2 in `tools/playtest.js`, a flowchart for story 2, and automated checks that choice lines and roles stay in sync.
- **Content and balance:** playtest the whole Unsent Letter with real players; tune clue gates, times and the 9:00 arrival; review all drafted prose, cards, secrets and choice lines (owner review of drafted text was requested). Watch for repeated lines in choice lines and next scenes (the test catches exact sentences).
- **Art:** no portraits or backdrops for story 2; `meta.assets` points at `stories/unsent-letter/assets/` which does not exist. Last Shift lacks portraits for Beth, Tony, Kev and Moss. Image generation exists in `image-gen/` (git-ignored, local only).
- **Per-story web manifest and metadata:** `assets/manifest.webmanifest` and `apple-mobile-web-app-title` still say "Last Shift".
- **Narrator-only default for story 2:** recommended to protect secrets; not enforced.
- **Card secrets** are shipped to all clients; moving secrets server-side would be needed for real secrecy.
- **Host cannot change the story** after the lobby is created.
- **App Store:** a native wrapper (e.g. Capacitor), app icons and splash screens, a hosted multiplayer server (LAN-only play will not pass review), privacy details, per-story manifest, and verification on real phones. Pinch zoom is deliberately left enabled for accessibility.
- **Render deployment:** confirm the service redeploys on push; rooms are lost on redeploy on the free plan.
- **Minor:** `U_hub` is `once` (multiplayer narrates its opening only the first visit); the Reyes first-visit hub briefing is shared via `hub_visited`; the map's "Wait outside" option was gated with `!rachel_arrived`.

---

## 12. Known issues, caveats and gotchas

- Do not use double quotes in narration or private text for story 2; the speaker parser will treat them as dialogue. Use explicit `who` on spoken paragraphs.
- State effects in an array honour `if`; a single effect object does not. Conditional `onEnter` effects must be arrays.
- `d.lead` is unset until a scene sets it; use `leadOf(d)`.
- Roles appear in the lobby only after they have spoken lines and `node tools/roles.js --story=<id>` has been rerun; restart the server afterwards.
- Choice labels are the keys for choice lines; changing a label orphans its lines (the test fails). Choice-line sentences must not repeat in the next scene.
- If the lead's device returns state after an item screen, `priv`, `cp`, `cpn`, `seen` are ignored by the narrator merge; `flags` and `trust` are merged.
- Single-player ignores owned decisions and private lines (shown to the one player).
- A conversion quirk: in the vm used by the tests, objects from the story sandbox have different prototypes, so compare with `JSON.stringify`, not `deepStrictEqual`.
- The preview browser is narrow (about 257px). The old stub story used for testing was deleted before commit.
- Last Shift's flowchart regenerates with spurious diffs if scene order changes; revert them.
- The overview author (the assistant) once wrote a misleading progress message; double-check claims against the repo.

---

## 13. How to test and verify (recipes)

1. `npm test` (43 checks): unit tests for role assignment and speaker mapping, plus live room tests that spawn the server on a random port, cover ready/start, turns, voting (split vote does not proceed; undo; unanimous), owned decisions, private lines, filtering, push, random choice for unplayed roles, switched lead, props, rejoin and pause.
2. Verify a story: `node tools/verify.js --story=<id>`.
3. Regenerate roles: `node tools/roles.js --story=<id>`.
4. Headless playthrough pattern (used to test branches): load `js/state.js`, `js/conditions.js`, the story files, `js/stage.js`, `js/score.js`, `js/engine.js` in a Node `vm` context with `window = context`, stub `UI.showScene` to capture `{place, paragraphs, choices}`, stub `Props.open` to apply every message's effects and call `done()`, make `setTimeout` immediate, then drive `Engine.choose(choice)` by label.
5. Multiplayer smoke test: start the server (`PORT=3100 node server/server.js`), open the site in a browser as the host (narrator), then run a WebSocket bot script that joins with the room code, claims roles, readies, advances its own beats and chooses option 0 on decisions it owns. Run an autoplay loop in the browser to press Continue and pick options.
6. UI checks: render a fake room with `MPGame.render(room, playerId)` in the browser console to inspect nav, sheets and private lines without a live game.

---

## 14. Suggested next steps in order

1. Owner reviews the drafted Unsent Letter content so far (scenes, cards, choice lines) and plays through it.
2. Build Phase 2b (Elena) and register new roles; extend tests and add story-2 fixtures.
3. Build Phase 2c (Marcus, Dana) and the three-layer break.
4. Build Phase 2d (medical examiner call, accusation menu, wrongful and closed-file endings, Gate 2, score additions).
5. Build Act 3 (Devon, Mercer, endings 1 and 2).
6. Polish, art, per-story manifest, narrator-only default, real-device phone testing, deployment, App Store preparation.

---

## 15. Starter prompt for a new chat

Copy this block as the first message after pasting this overview:

"This is the continuation of a project. Read the pasted PROJECT_OVERVIEW.md carefully. The repo is at /Users/liamohanlon/murder-mystery (GitHub lilcatman212/lastchance, branch main, last commit a96796d). We have a multi-story browser murder mystery platform (Last Shift is finished; The Unsent Letter has the prologue, discovery, lead switching, basement clues, Rachel scenes and Act 2a map/laptop/neighbors built). The next task is Phase 2b: write Elena's scenes (hard authority limit), replace the placeholder U_firm_gate, add her private decision, the logs and the Army Signals IP clue, then continue to Marcus, Dana, the medical examiner call, the two Act 2 endings and the score additions, exactly as described in section 11.1. Follow the working agreement in section 3: plan first for big pieces, be honest about progress, test before committing, and push only when I ask. Start by re-reading the current files in stories/unsent-letter/ and confirm the plan for Phase 2b before building."
