# Round R: the fly avatar, five more things (registered before any code)

Registered 2026-12-23, after Round Q's score (docs/fly-avatar.md, sections 6 and 7), on Keith's words "lets do all 5 items". Nothing below is built yet. The rows are
priced before the build and each is read once, by the gate named, and a wrong forecast is reported as wrong. No registered threshold is moved to get green; where a
reading rule changes (RD2) it is a registered row that says so.

## 0. The five items, as Keith accepted them

1. **Trained flies in the replay.** The page replays four hand-written flies on three seeds. Offer the trained flies as episodes, through the same five-line rule.
2. **Brain glow.** Draw the escape circuit's own units on the body as a glow, and let the avatar accept a neural message behind a switch.
3. **The fly world.** Make the body something a world can wear: the pose record as the interface, with a placement adapter.
4. **A cost row that does not flake.** QB4's 6 ms read red one run in six on the host the container restarted on (3.0 to 6.3 ms for the same code).
5. **The rig's read.** The same hashes on a second platform, as peer jobs Keith approves.

## 1. What I read before registering, and what I have NOT read

Read, not run: `brain/flyEscapeShow.mjs` (the escape module the page already uses: `flyOf(kind, {round, draw, record})`, `episode(fly, seed)`, frames
`{t, x, z, heading, home, inRoom, atFood, fed, caught, mover, obs}`, `heading = atan2(dz, dx)` of the last move, y up); `brain/rl/maskedCircuitPolicy.mjs` (a
policy whose `activity(obs)` is the 42 real cells' state: 20 LC4, 20 LPLC2 and 2 Giant Fiber cells of `brain/gfVisualTopology.mjs`, each with a side, R or L);
the result files `brain/flyEscapeFreshRound.jsonl` (round 3, 368 KB, arms PLAIN FISH MLP SHUF FLY, draws 1 to 16, scores 0.70 to 0.77) and
`brain/flyEscapeVisionRound.jsonl` (round 5, 169 KB, arms GNONE FREE GSHUF GF, scores 0.65 to 0.77); `brain/flyPortrait.mjs` (the 34-neuron portrait is of a
SPACESHIP duel, not of an escape episode, so it is not the glow's source); `fly-brain.html` (a WebGPU whole-brain page with `window.__flyBrain`, MN9 watched);
`tools/ship/peerJobsCmd.mjs request --gate`.

**Not read, and said plainly:**
* **No trained episode has been run through the five-line rule.** RA3 is a forecast with nothing behind it but the scores (about 0.75, and round 1 says "they hide").
* **The fly world the other chats are building is NOT in this tree.** I searched every file, every page and every remote branch by name; the only fly pages are
  fly-brain, fly-connectome, fly-escape, fly-portrait, fly-ram and this round's fly-avatar. So item 3 is the interface side only, read against the one fly world
  this tree does have (the escape environment's frames); whether their world can wear the body is NOT read and cannot be until their code can be seen.
* **The live whole-brain page cannot be run here** (it needs WebGPU; headless Chromium here has none). The avatar's side of a neural message can be read; what the
  page would send cannot, and this round does not edit fly-brain.html (another chat's page).
* Host noise: the same pure gate read QB4 at 2.7 to 3.5 ms on one host and 3.0 to 6.3 ms on the next (Round Q, section 6). That is all I know about the noise; I have not
  measured its distribution and have not looked for a cause.

## 2. The design, stated before the code

### 2.1 Trained episodes (item 1)
Six trained episodes, chosen by a rule fixed here and not by looking at the episodes: **FLY draw 1 of round 3** (the 34-unit Giant Fiber circuit, started at the reflex)
and **GF draw 1 of round 5** (the real 42-cell circuit seeing only size and looming), each on seeds 1, 2 and 3. They join the twelve hand-written ones in the picker
(18 in all); the twelve and their pinned hashes do not change. The weights come only from the two committed result files. The page does NOT fetch those files: a tool
(`tools/ship/flyAvatarBake.mjs --write`) records the six episodes in node and writes one small baked file `render/flyTrainedEpisodes.json` (per tick: state, gait,
rule index, the four frame fields the rule reads, and for GF episodes the 42 units' activity rounded to three places); the gate re-records them from the weights and
requires the baked file to equal them, so it cannot drift. The rule is applied unchanged (`stateOfFrame`); I do not extend it if a trained fly does something it cannot say,
I report that.

### 2.2 The glow and the neural switch (item 2)
The glow is a DRAWN RULE, mine and printed on the page: the left eye's glow is the mean activity of the left-side LC4 and LPLC2 cells, the right eye's the same on the
right, and the thorax's is the mean of the two Giant Fiber cells; each divided by the largest value of that group over the episode, then square-rooted (a quiet group still
shows), 0 to 1. A glow g moves a part's colour toward a glow colour by 0.65 g. It is anatomy-flavoured, not anatomy: the eyes are where the optic cells are, the thorax is where
the Giant Fibers end up, and nothing says the fly lights up. The painter gains one additive option, `tint` (a map from part name to a colour and an amount); with no tint it is
byte-identical. Only the GF episodes carry activity; a FLY (34-unit) or hand-written episode has no glow and the page says "no circuit in this one".
The neural switch is the receiving side only: with `?neural=1` the drive accepts `{type: "swek:neural", mn9: 0..1}` from the host window (the same one-way relay as the
other two messages); mn9 of 0.5 or more holds `feed` for one second after the last such message; priority sits below error and talking and above replay and idle; without the
flag, or with a malformed message, it is ignored. **Nothing sends it yet**: fly-brain.html is not edited, so what is read is a host that dispatches the message by hand.

### 2.3 The world interface (item 3)
`render/flyPlace.mjs`: `placePrimitives(prims, {pos, yaw, scale, up})` returns the same primitives in world coordinates. The body frame is +x forward, +y left, +z up. Placement turns
the body by `yaw` about the vertical, scales positions, radii and axes by `scale`, and translates by `pos`; `up: "z"` keeps z up, `up: "y"` re-labels to a right-handed y-up
world (body x to world X, body z to world Y, body -y to world Z), which is what three.js and the escape environment use. `placementOfFrame(frame)` reads an escape frame:
position `(x, z)` on the ground, yaw `heading` so that the body's forward is `(cos heading, 0, sin heading)`, the direction the environment moves the fly in. Scale is a parameter, not a
claim. This is the interface; it is NOT a fly world, not a three.js object and not a mesh.

### 2.4 The cost row (item 4)
Two changes, both registered as rows. (a) The painter counts its work (`stats`: primitives tested, ray tests, hits), which is exact and does not depend on the host, so "the painter
is not heavier" gets a noise-free row (RD1). (b) QB4's timing reading becomes the MINIMUM over nine windows of twenty frames (noise only adds time, so the minimum estimates the
cost), against the same 6 ms, with a fixed reference loop timed beside it and printed (RD2, RD3). The 6 ms does not move. This is a change of how the number is read, made after a flake,
and I say so.

### 2.5 The rig (item 5)
After everything is pushed, four gate requests for win32 (this round's pure and Run gates and Round Q's two) by `peerJobsCmd.mjs request --gate`, each unsigned until Keith approves on the rig.
The read is the rig's verdict and the numbers in its log.

### 2.6 What it is NOT
Not the fly's brain driving the avatar (only a replay of its recorded activity, and a message receiver with no sender). Not the other chats' fly world. Not a measurement of any fly.
The glow is a mapping I chose; the page prints it.

## 3. The rows

Each row is read once by the gate named. Arm A is read in node by `tools/ship/flyAvatarR-selfcheck.mjs` (the pure gate); the page rows by `tools/ship/flyAvatarRRun-selfcheck.mjs` (headless
Chromium, no GPU needed); the rig rows by peer jobs. One row is Keith's words.

| row | what it says | forecast, percent |
|---|---|---|
| RA1 | **HARD.** The baked file `render/flyTrainedEpisodes.json` equals what the gate re-records in node from the committed weights (FLY draw 1 of round 3 and GF draw 1 of round 5, seeds 1 to 3): every tick's state, gait, rule index and four fields, and each episode's hash | 88 |
| RA2 | The five-line rule is the rule applied to the trained frames: an independent truth table over (caught, mover, home, atFood) re-derives the state of every frame of the six trained episodes and none differs | 90 |
| RA3 | The trained flies do things: each of the six episodes shows at least 2 states, and across the six there is at least one flee tick (a walk at gait 2) and at least one freeze tick | 55 |
| RA4 | In the standalone page the picker lists the twelve and the six (18), the page's own play button plays a trained one and the ticks it shows equal the baked timeline (at least 15 of the ticks seen), and no `*.jsonl` is requested and nothing outside the origin | 80 |
| RA5 | The baked file is at most 60 KB and ASCII, and the embed page at load still makes 6 requests and requests the file only when a replay starts | 80 |
| RA6 | The twelve hand-written timeline hashes, the nine picture hashes and `render/flyBody.mjs`'s md5 (e4c1d41df5f8f54b92bbdea1c4b5d530) are unchanged | 90 |
| RB1 | **HARD.** With no tint the painter's bytes are the old bytes: the nine pinned hashes, the 54 fixed pictures and the 500 random cameras of Round Q's gate all read green unchanged, and the only edit to `render/flyPaint.mjs` is the `tint` and `stats` options | 88 |
| RB2 | **HARD.** `render/flyGlow.mjs` is pure and prints its rule; the gate re-derives every tick's three glow numbers of the three GF episodes by an independent reading from the topology's sides and types and finds none different | 85 |
| RB3 | The glow lights what it says: a left-eye glow of 1 moves the left-eye pixels strictly nearer the glow colour in every channel than a glow of 0, changes no pixel of any other part (read by the part plane), and lighting the right eye gives the mirror image of lighting the left | 85 |
| RB4 | The circuit glows when it sees the mover: for each of the three GF episodes the mean eye glow over ticks with a mover present is higher than over ticks with none (where both kinds exist), and the left eye's glow spans at least 0.2 over the episode | 55 |
| RB5 | In the standalone page a "circuit glow" tick box turns the glow on for a GF replay: the page's picture at its own tick equals the modules' (poseAt, glow, tint, paintFly) byte for byte, off equals the plain one, and the embed page shows no glow unless `?glow=1` | 80 |
| RB6 | The neural switch: with `?neural=1`, a relayed `swek:neural` of mn9 0.5 or more shows `feed` within 300 ms and holds it one second, one below 0.5 does nothing, error and talking outrank it; without the flag, or with a malformed message, it is ignored; read in the pure gate and through the real relay in the Run gate with a host that dispatches by hand | 75 |
| RB7 | **Keith's words.** After he looks, Keith says the glow reads as the circuit working. NOT READ if he does not look; a "no" is a miss and what he says is the finding | 50 |
| RC1 | **HARD.** `placePrimitives` with the identity placement returns the primitives of `primitivesOf` to 1e-12; a translation moves every centre and endpoint by exactly `pos`; a yaw turns forward to `(cos yaw, sin yaw)` in the ground plane; a scale multiplies positions, axes and radii | 88 |
| RC2 | Against the environment: for every tick of the 18 episodes where the environment moved the fly, the placed body's forward axis in the y-up world is `(cos h, 0, sin h)` with `h` the frame's heading and the dot product with the direction the fly actually moved is at least 0.999 | 65 |
| RC3 | The y-up output is a rotation of the z-up one (orthonormal, determinant +1, to 1e-12), a mirrored pose stays mirrored, and the picture of a placed body from a camera given in world coordinates equals (same hash) the picture of the unplaced body from the equivalent body-frame camera | 70 |
| RC4 | The interface is one short document, `docs/fly-body-interface.md`, and the gate checks it against the module: every exported name of `flyPlace.mjs` and every pose-record field it relies on is described, and every name the document describes exists | 80 |
| RD1 | **HARD.** `paintFly(..., {stats})` returns exact work counts (primitives, ray tests, hits) that are the same on two runs, pinned for the nine states at 192 x 192, with the bytes unchanged whether stats are on or off; and a painter that does 1.2 times the ray tests (a hand sabotage) goes red on this row by name | 80 |
| RD2 | The gate's QB4 reads the minimum over nine windows of twenty frames against 6 ms for each of the nine states, prints the reference loop beside it, and over 30 consecutive runs of that section on this host at most one is red | 60 |
| RD3 | The calibration explains the host: the ratio of each state's minimum window to the reference loop's minimum has a largest over smallest of at most 1.25 across the 30 runs. A miss says the reference loop does not track the noise and the work count (RD1) is the only noise-free cost claim | 50 |
| RE1 | The four gates (this round's two, Round Q's two) requested as peer jobs for win32 at the final pushed commit and approved by Keith each return ok | 65 |
| RE2 | On the rig the painter costs at most 6 ms a state at 192 x 192 at the first read (its 12 cores and its own V8 build, not the sandbox's) | 80 |
| RE3 | The rig's logs show the same pinned hashes as here: the nine pictures, the twelve and the six timelines, and the glow pictures (read as the gates' hash rows green there) | 85 |
| RH1 | After the build, `afterVerdict --changed` reads every gate of the round green on the FIRST read (Round Q's read was red) | 50 |
| RH2 | The existing files edited are `render/flyPaint.mjs` (tint and stats only), `render/flyActivity.mjs` (the trained list), `ui/flyAvatarDrive.mjs` (the neural message), `fly-avatar.html`, `ui/flyAvatarText.mjs`, `tools/ship/flyAvatar-selfcheck.mjs` and `tools/ship/flyAvatarRun-selfcheck.mjs` (QB4's reading, said in the header), `tools/ship/nextRounds.mjs` and the records; `fly-brain.html`, `render/flyBody.mjs`, the 33 files of Rounds K to P and everything under `vendor/` are byte-identical | 80 |
| RH3 | Each pure gate takes 30 s or less alone and each Run gate 110 s or less alone, on this sandbox | 75 |
| RH4 | orphanScan, baselineHygiene, referenceKind and graveyard show no red caused by this round's files and `tools/ship/orphan-baseline.json` does not grow | 75 |
| RH5 | Nothing outside enters: the weights come only from the two committed result files, nothing is vendored, no image, font or mesh, and the avatar page imports only this tree's own modules | 95 |

(28 rows.) Expected: 20.99 of 28 hold. By arm: RA 4.83 of 6, RB 5.18 of 7, RC 3.03 of 4, RD 1.90 of 3, RE 2.30 of 3, RH 3.75 of 5. Hard rows: RA1, RB1, RB2, RC1, RD1.
**Rows I priced lowest because the number rests on a guess:** RD3 (nobody knows whether a reference loop tracks this host's noise), RB7 (a person's words), RA3 and RB4 (the trained
flies and their activity have not been looked at), RD2 (the flake rate is from one observed host), RE1. **Known weak spots in my own register, said before the read:** the glow
rule is my mapping and RB4 reads only that the circuit's activity moves with the mover, not that the mapping is right; RC reads an interface against the escape environment's frames and
not against the fly world, which I cannot see; the neural switch has no sender.

## 4. What each miss would say, and the lessons carried in

* **Lessons from Round Q, written into this register:** (1) the Run gate's page code is sabotaged by hand BEFORE the gate is believed, and the list is in its header including the ones
  that go 0 red first. Planned: the page ignores the glow box; the glow lights the wrong eye (left and right swapped); the picker plays a hand-written episode when a trained one is chosen;
  the page requests a result file; the neural flag is ignored (a message accepted without `?neural=1`); the neural mapping is inverted (a low mn9 feeds); the neural hold never ends;
  a trained replay shows the plain fly while the box says glow. (2) Every new pure module gets a mutation sweep and each survivor is judged by hand. (3) Records are done in the order
  that found the reds last time: gateReport (numbers stored as numbers, one-row tables labelled), assertionShape, runtimeGap, gateSweep's closing, launch-index, page-index, knowledge index,
  observed-gates, then afterVerdict once. (4) A timing row is read on the first host and again after a restart before it is believed.
* **RA3 missed:** the trained flies mostly hide or mostly run, and a replay of them is one pose; that is a finding about the flies, not an error.
* **RB4 missed:** the circuit's activity does not track the mover in this mapping; the glow is then decoration and the row says so.
* **RC2 missed:** the placed body does not face the way the environment moved the fly; a convention bug found by the gate, fixed, and counted a miss.
* **RD2 or RD3 missed:** timing on this host cannot carry a 6 ms claim; the work count is the claim and the timing is diagnostic, and the QB4 row's reading is revisited with Keith.
* **RE1 or RE3 missed:** a pinned hash differs on Windows; that is a real finding about determinism or about the Chromium there.
* **RH1 missed again:** the records I did not do in the order above, or a red that is not mine; both are named, one by one.

## 5. Not in this round

The fly-brain.html side of the neural message (the sender); the other chats' fly world itself; a mesh or a GLB; sound; the 34-unit circuit's glow for a FLY episode (its units carry a side in their names, but in round 3 every unit is
given the whole observation, so an eye mapping would claim something that circuit does not do); any change to the five-line rule; a ship or a pull request (both need Keith's ask).
## 6. Changes made after the register, and what I saw, said when they happened (2026-12-23)

Written while building, before the Round R gates were read through Chromium or on the rig, and before any score. Nothing in sections 0 to 5 is edited (the pure gate pins their sha-256).

1. **Two extra trained episodes, picked after looking.** Before building the replay I played the registered six and found that FIVE of them are exactly the hand-written reflex's episodes (same episode hash on seeds 2 and 3 for FLY, on seeds 1 to 3 for GF): a trained fly here starts AT the reflex and its network overrules the rule only when its output passes 0.5. Over seeds 1 to 30 FLY draw 1 differs from the reflex on 14 and GF draw 1 on 4. Seed 4 is the first where both differ, so FLY/4 and GF/4 are in the baked file and the picker, labelled "picked after looking". No row forecast them. The picker therefore lists 20 episodes, not the registered 18; RA4's literal count of 18 is not what the page shows (the gate reads the 18 and the two extras).
2. **RC3 (the camera adapter's hash) as registered cannot hold for a turned body.** The painter's light is fixed in the world, so the same body turned is lit from another side. I found this by trying it (a hash of yaw 0.9 differed, mask, part plane and depth agreed to 6e-12), before the gate existed. The gate reads the geometry (mask, part plane, depth to 1e-9) for three placements and the hash only for a zero turn, and pins the registered form's miss as an observation. **Scored as not held as registered.**
3. **RB3's mirror clause has the same cause** (the light has a sideways part), so "the mirror image" is read as geometry; the literal byte comparison is counted and printed.
4. **RC3's picture clause used the body's own turn and offset as the "placed body"** (the painter takes a pose, not primitives, and I did not add a fourth painter option): a z-up placement at scale 1 is the same as the pose with `bodyYaw` and `bodyX/Y/Z` set, so that is an independent route, and placement is checked against it to 1e-12.
5. **The neural message is read by the page's own message listener, not by `ui/avatarSwitch.js`'s relay.** The relay is an allow-list of window events (`swek:move`, `swek:talking`); I did not add a third, so nothing in the tree dispatches `swek:neural`, and RB6's "through the real relay" is the page's same-origin message listener with a host that posts by hand.
6. **Before the pure gate was written I saw:** three readings of `tools/ship/flyAvatarCost.mjs` (the ratio of each state's cost to a 64 x 64 reference moved by 1.1 to 1.9 across just three runs, against RD3's 1.25 over 30), so RD3 is likelier to miss than its 50; the painter at 192 x 192 reads about 3.5 to 4 ms a state on this host now (worst 4.9 in one run of three); `tools/ship/flyAvatarBake.mjs` printed each episode's tick counts and states.
7. **Round Q's gate rows I had to update** (listed in that gate's header): the mapping text is 15 lines, the page imports six modules, the text module four, the page looks up fifteen ids and makes ONE fetch (of the baked file on its own origin), the replay picker lists 20. QB4 now reads the smallest of nine windows' medians of twenty frames, once, against the same 6 ms.
8. **First reads of the pure gate (the reads of record for these rows):** RB3's "strictly nearer in all three channels" is 186 of 230 pixels for the left eye and 153 of 230 for the right (the glow colour is moved toward before shading, so a dark pixel can end farther from the bright colour in one channel; the SUM of the three distances falls at every pixel). **RB3 as registered: not held.** RB4: the mean eye glow is LOWER with a mover in the sky than without in GF/1 and GF/2 (0.527 vs 0.546, 0.734 vs 0.802) and higher in GF/3 and GF/4 (0.495 vs 0.324, 0.348 vs 0.339): **RB4 as registered: not held**, the circuit's eye activity as I drew it does not follow the mover's presence (my guess, untested: those cells follow looming and size, not a mover being present); the left eye's glow does span at least 0.2 in all four. RB4's span half holds. RA3, RA1, RA2, RB1, RB2, RC1, RC2 and RD1 held at the gate's first reads (each row's first run is in the gate's output; the RB6 wantReplay row and the RC3 mirror row and the RC4 doc rows were my own mistakes in writing the rows, fixed before they could count: the wantReplay boundary was off by one, the mirror swap forgot ocelli 1 and 2 and double-swapped the legs, the doc regex missed an underscore).

9. **The mutation sweeps (2026-12-23, after the first gate reads) added 28 rows** to the pure gate, labelled `SW` in its section 7: 22 after the first sweeps, 5 after the second and 1 after a differential check of the placement survivors. Earlier commit messages said 21 and 27; the count in the file is 28 and is the one that stands. Each row answers a named survivor (a mutation of a new module that the gate did not turn red). The tallies and the survivors judged equivalent are in the pure gate's header and are not repeated here; the two survivors on the asin clamp of the placement module are NOT judged equivalent: no camera among 16,000 reaches the clamp, so it is untested, and I say so.
10. **Three of my own new rows were wrong when first written and were fixed before they counted:** a guess that `trainedEpisode` returns null for a missing episode (it throws its own named error), a drive row that ran time backwards, and a mutant I called equivalent that was not (two `*` to `/` mutants in the camera matrix give NaN when the camera targets the body's own place; a row now reads that).
11. **Two small refactors of this round's tools after the register**, each to give a mutation something to be read against and neither changing what a tool prints: the cost tool now exports `DEFAULT_RUNS`, `MAX_RUNS`, `isRed` and `runsOf` (the command line refuses `--runs` that is not a whole number from 1 to 200), and the bake tool's summary names the activity module's mask bits instead of the literals 1, 2, 4 and 8.
12. **The page's sabotages (S1 to S18, in the Run gate's header) found one gap in the gate itself:** the gate pressed stop between episodes, so a glow left over from a glowing replay into the next was never seen (a row now plays them without a stop). A second sabotage went 0 red because of my own form of it: my first form of the neural-above-error sabotage was an equivalent mutant (rewritten). One sabotage (S2) cannot be seen by the Run gate at all, because the module is the same on both sides of its comparison; the pure gate's RB2 catches it by name.
13. **Eight hand sabotages of the text module's new lines** (the mutation harness has six sites in all of that module): four went 0 red first (extras joined with "or", only the first trained fly described, the reflex wording, the RECORDED wording); three text rows were added and all eight now go red by name.
14. **QB4 is not steady on this box.** Round Q's cost row read red in three of eighteen first runs of the page-sabotage harness and in four of its re-runs here, none caused by what was sabotaged, and alone on an idle box in one of four (takeoff 6.53 ms). A probe found no warm-up or varied-JIT effect. Fresh single-run tool processes were clean 8 of 8. I did not move 6 ms and did not change the row's method after the register; the choice (keep the timing as the gate, or make the pinned work counts the gate and print the timing) is Keith's.
15. **Records written by me, not on Keith's direction:** the gate reports, assertionShape's census, runtimeGap's files and capability rows, gateSweep's closing, sweep timings and rotation, the knowledge, launch and observed-gates indexes, my three nextRounds entries and two new ones, and the two sets in orphanSets (referenceKind's 428 -> 429 with two arrivals and one paid down, graveyard's 236 -> 239 with three arrivals). `tools/roundhouse/applyStaged.mjs` left referenceKind's set by the gate's own reading and I did not touch it. **orphanScan's baseline was NOT grown:** render/flyPlace.mjs is a module waiting for its caller (the fly world is not in this tree) and orphanScan reads it red until wired or recorded in its baseline, which is Keith's call.

16. **The merge of the other chats' pushes (2026-12-23)** brought Round T of sprite stacking, the rainbow round and LPLC2's sudden-change round onto this branch, one conflict (gateSweep's closings: theirs keep 674 to 676, mine is 677). Two things followed that are not mine and are said: the records of the merged tree were caught up from the gates' own readings (assertionShape 3103 -> 3108 and runtimeGap 7667 -> 7678 files and the rows beside it, five gates and eleven files that are theirs, and a timing for sprite stacking Round T's Run gate, which came untimed), and Round Q's QH2 went red because Round T APPENDED a section to `docs/sprite-stacking.md`, a file QH2 pinned by whole-file hash. QH2 now pins that one file's first 247,329 bytes (its length before Round Q began; the old file is a strict prefix of the new), a loosening from "unchanged" to "unchanged up to where it was", sabotaged and logged in Round Q's gate header. Still red on the merged tree and not mine: gateReport (afterVerdict's gate and Round T's Run gate print numbers and write no report) and pageSections (the pinball pages at 8 days).

## 7. Score (2026-12-23). Read once each, at the first read of record; the rig rows are pending

Read rows: **19 held, 8 not held as registered, 1 not read (RB7).** The rig rows were read on 2026-12-23 after Keith approved the four peer jobs. Before the rig the forecast for the 24 rows read was 18.19 of 24 and 17 held; with the three rig rows (forecast 2.30) it is 20.49 of 27 and 19 held. The two wrong-direction misses that matter are named below, and none of the seven was moved to get green: no registered threshold was changed.

| row | read | what was seen |
|---|---|---|
| RA1 | held | the baked file equals the gate's re-recording from the committed weights (8 episodes, every tick and hash) |
| RA2 | held | the independent truth table re-derives the state of every frame of the six registered episodes; none differs |
| RA3 | held | the six episodes show at least two states each; flee and freeze both occur (FLY/1: 160 ticks, 14 feed, 33 walk, 80 flee, 34 freeze) |
| RA4 | held in substance | the picker lists the twelve and the six and my two extras (20, not the registered "(18)": section 6 item 1); GF/3 played in the page shows 21 of 21 ticks equal to the baked timeline; no `*.jsonl` requested, nothing outside the origin |
| RA5 | **not held as registered** | the file is 55,299 bytes (limit 61,440), ASCII, and requested once, only when a trained replay starts; but the embed page makes **7 requests at load, not 6**: it imports a seventh module (the glow). My forecast forgot that a new module is a new request |
| RA6 | held | the twelve timeline hashes, the nine picture hashes and `render/flyBody.mjs`'s md5 are unchanged |
| RB1 | held | with no tint the painter's bytes are the old bytes (nine hashes, 54 fixed pictures, 500 random cameras); the edits to the painter are the tint and the counters |
| RB2 | held | the glow module is pure, prints its rule, and an independent reading from the topology's sides and types re-derives every tick's three numbers of the GF episodes |
| RB3 | **not held as registered** | "strictly nearer in all three channels" is true of 186 of 230 left-eye pixels and 153 of 230 right-eye pixels, not all: the glow colour is moved toward before shading, so a dark pixel can end farther in one channel. The SUM of the three distances falls at every pixel, no other part changes, and the mirror clause is read as geometry because the light has a sideways part |
| RB4 | **not held as registered** | the mean eye glow is LOWER with a mover in the sky in GF/1 (0.527 vs 0.546) and GF/2 (0.734 vs 0.802) and higher in GF/3 (0.495 vs 0.324) and in the extra GF/4 (0.348 vs 0.339); the left eye's span of at least 0.2 holds in all four. The glow follows what the circuit's cells do, and these cells follow looming and size, not a mover being present. The glow is not decoration (it moves 0.5 or more), but "it lights when it sees the mover" is not what it does |
| RB5 | held | the page's picture at its own tick equals the modules' (pose, glow, tint, paint) byte for byte; off equals the plain picture; the embed page shows no glow without `?glow=1`; and a glowing replay followed by a plain one without a stop is plain |
| RB6 | held | with `?neural=1` a message of mn9 0.5 or more shows `feed` at 24 ms and holds it about a second, one below does nothing, error and talking outrank it, a malformed message and a missing flag are ignored. The "real relay" is the page's own message listener (section 6 item 5) |
| RB7 | **not read** | Keith's words. Tick "circuit glow" on the standalone page and replay GF seed 3 or 4 |
| RC1 | held | identity placement returns the old primitives to 1e-12; a translation, a yaw and a scale do what the row says |
| RC2 | held | 825 moves of the 20 episodes: the placed body's forward axis against the way the fly moved, worst dot 0.9999999999999996 |
| RC3 | **not held as registered** | a turned placed body cannot give the same HASH as the unplaced one because the painter's light is fixed in the world (section 6 item 2); the geometry (mask, part plane, depth) agrees to 1e-9, which is what the gate reads. The hash is held only for a zero turn |
| RC4 | held | the interface document and the module agree name for name |
| RD1 | held | the work counts are pinned for the nine states and equal on two runs, with the bytes unchanged with stats on or off; a painter doing 1.17 to 1.2 times the ray tests with the same picture went red on the pinned counts by name (Round Q's gate stayed green, so only the counts see it) |
| RD2 | held as registered, and I do not trust it | the cost tool read 0 red of 30 (worst state 3.44 to 5.81 ms, median 4.98; reference loop 0.399 to 0.702). But the same row, in the gate's own process, read red in about one run in five under the sabotage harness and once in four alone (takeoff 6.53 ms). The registered measurement did not predict the gate's behaviour |
| RD3 | **missed** | the largest over smallest of each state's ratio to the reference loop across the 30 runs is 2.823 (rest 1.72, sing 2.82; limit 1.25). The reference loop does not track this host's noise, and as the register said a miss means the work count (RD1) is the only noise-free cost claim |
| RE1 | **not held as registered** | three of the four peer jobs returned ok on win32 (Greener, GTX 1080) at commit ea7c890195: Round Q's pure gate (0 FAIL, 57.7 s), Round R's pure gate (0 FAIL, 65.0 s) and Round R's Run gate (0 FAIL, 83.4 s). **Round Q's Run gate returned red on one row, QC4** (the fly at rest in embed mode for 5 s: the page's painting is at most 10 percent of the wall time): **10.58 percent** (19 frames in 5.0 s, 530 ms painting, about 28 ms a frame), against 3.66 percent (183 ms, about 10 ms a frame) on this sandbox the same day. It is Round Q's row, first read on a rig by this round, and it is NOT a hash or a determinism difference: the page's own painting costs about 2.9 times more there while the painter in node reads the same (RE2). I have not moved the 10 percent or changed the page. Ids: gate-flyavatar-ea7c8901-tqiii6 ok, gate-flyavatarr-ea7c8901-tqiiih ok, gate-flyavatarrun-ea7c8901-tqiiin red, gate-flyavatarrrun-ea7c8901-tqiiiq ok |
| RE2 | held | the painter's cost on the rig, first read, from Round Q's QB4 row in node there: rest 3.79, groom 3.80, walk 3.87, feed 3.82, freeze 3.74, sing 3.85, takeoff 4.34, flight 4.40, caught 3.57 ms (limit 6); reference loop 0.547 ms. My forecast that the rig's 12 cores and its own V8 would be faster did not hold: the numbers are the sandbox's, within its own noise |
| RE3 | held | the pinned hashes are the same on win32: Round Q's pure gate (nine pictures, twelve timelines, the page's text) and Round R's (the eight trained timelines and episode hashes, the glow pictures, RD1's work counts from rest 84504 to caught 79015, the placement) read 0 FAIL there, and in headless Chromium on Windows the pictures the page paints equal the modules' byte for byte in Round R's Run gate (14 of 14 glow pictures) and the nine hashes the pure gate pins in Round Q's (QB5) |
| RH1 | **missed** | `afterVerdict --changed --base f1274ca14` read 114 gates once and found 5 RED: orphanScan (MINE: render/flyPlace.mjs), budgetExile (partly mine: it ran registerResidue, which named the bake command as an artefact tool with no door, and staleness and caseStudy, which read the case-study page's gate count), and inputSets, orreryFleet and pageSections (NOT mine: inputSets was red before any Round Q code, orreryFleet names box3d files baked at other sizes, and pageSections' lease names the pinball chat's vpinball.html and pinball-brain.html at 8 days; the first two traced by Round Q's clean checkouts, the third by the names). Before that read, my own runs of the record gates found referenceKind and graveyard red from my files and I fixed them (section 6 item 15) |
| RH2 | held | the existing files edited are the ones registered and the records, plus three registers I name here: the prose-rescued and orphan sets, the reporting-tools register (one new button row) and the NEWER list of the command-line gate; `fly-brain.html`, `ui/avatarSwitch.js`, `render/flyBody.mjs`, the 33 files of Rounds K to P and `vendor/` are byte-identical (checked against git) |
| RH3 | held | alone on this sandbox: Round Q's pure gate 11.6 s, Round R's 15.7 to 21.7 s, the Run gates about 25 s and 26 s |
| RH4 | **not held as registered** | referenceKind (two commands) and graveyard (those and the placement adapter) read red from this round's files and I recorded the arrivals by name; orphanScan reads red on render/flyPlace.mjs and its baseline was NOT grown (that clause holds); baselineHygiene is green |
| RH5 | held | the weights come only from the two committed result files; nothing vendored; no image, font or mesh |

**Left red, said plainly.** orphanScan on `render/flyPlace.mjs` (a module waiting for the fly world; wiring or recording it in the baseline is Keith's call). staleness and caseStudy (the case-study page claims 3,099 gates and the tree has 3,103; `node tools/ship/staleness.mjs --fix` edits an existing page that neither Round Q's nor Round R's edit list names, so it waits for the ship ritual or for Keith). Round Q's Run gate on the rig: QC4 at 10.58 percent against 10 (RE1), the page's own painting about 2.9 times slower there than here; its cause is not established (the painter's cost in node is the same on both). inputSets, orreryFleet, pageSections are not mine. The record gates I wrote entries into without Keith's direction are listed in section 6 item 15.

**What I want Keith's words on:** (1) RB7, whether the circuit glow reads as the circuit working; (2) QB4: keep the 6 ms timing as the gate, or make the pinned work counts the gate and print the timing; (3) whether to record `render/flyPlace.mjs` in orphanScan's baseline or wait for the fly world; (4) Round Q's QC4 on the rig (10.58 percent against 10): raise the bound for the rig, make the resting fly paint less, or have me split the page's painting into the painter and the canvas write on that machine first.
