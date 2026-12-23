# Round Q: a fly avatar for server.html -- registered 2026-12-23, before any code

Keith, 2026-12-23: "we have fly world going in 2 other chats. i wonder what we could do with a fly avatar in the server.html. maybe
showing fly activities too. would we want to make a fly avatar model?" I said yes, one shared body, and asked whether either
fly-world chat already had a body to reuse. Keith: "No, build one here."

This file is the register. Results go in a NEW section 6 of this file after the build; the register is not edited afterwards.

## 0. What the round is

A fly in the avatar corner of server.html: one more surface in the rotation, drawn by a software painter (no GPU, no
asset, nothing vendored), moved by the two messages the avatar switch already relays into its frame (a move name, a talking flag),
and able to REPLAY the recorded escape episodes the tree already holds, so the fly shows what a fly in this tree did.
Four arms: A the body and its pose (pure), B the painter (pure), C the avatar in server.html (browser), D the activity replay
(pure plus the page), and H housekeeping.

## 1. What I read before registering (read, not run, except one measurement said below)

* `ui/avatarSwitch.js`: MODES is a list of surfaces, only ONE mounted at a time; a surface is a page opened as `...?embed=1`.
  The host relays two messages into the frame, same origin only: `{type:"swek:move", move}` with move one of idle, nod, wave, cheer,
  spin, dance, error, and `{type:"swek:talking", on}`. The Ultron orb (2026-12-21) went in exactly this way, driven by
  `ui/openUltronDrive.mjs`, a pure file from events to the orb's inputs. A page in the rotation must say "embed" and hide its own
  controls (`ui/avatarSwitch-embed-selfcheck.mjs` census), and `ui/avatarSwitch-selfcheck.mjs` pins the ORDER of the modes and their count.
* `brain/flyEscapeShow.mjs`: `episode(fly, seed)` returns frames `{ t, x, z, heading, home, inRoom, atFood, fed, caught, mover, obs }`
  and four flies are written by hand and need no file (freeze, hide, fleeAll, reflex). Pure, no clock, no Math.random.
* `brain/flyPortrait.mjs` (the 34 neurons drawn as strokes): read, NOT used this round.
* **Not found:** a fly body anywhere in the tree (no mesh, no GLB, no module that names a leg or a wing). `fly-escape.html` ray-casts a
  small fly in an outside view, and that is all. I cannot see what the two fly-world chats have built; Keith says neither has a body.
* **One thing I ran before registering, so the prices below know it:** the four hand-written flies on seeds 1, 2 and 3 (12 episodes)
  take 39 ms in all in node, and their frames carry these combinations of (mover, home, atFood): freeze 7 to 15 frames at the food with no mover and 18 to 33 with a
  mover there, caught in 26 to 41 ticks; hide 56 to 62 frames going home with no mover and 98 to 104 with one, never fed; fleeAll feeds,
  flees (mover and home), walks (neither) and is caught on seed 3; reflex is fed 98 and 132 ticks on seeds 1 and 2 and mixes feeding,
  holding at the food with a mover near, and fleeing, and is caught on seed 3 at tick 20. I did not look at any picture.

## 2. The design, stated before the code

### 2.1 Files planned
`render/flyBody.mjs` (the body and `poseAt`), `render/flyPaint.mjs` (the painter), `ui/flyAvatarDrive.mjs` (events to states, a pure
state machine in the manner of `ui/openUltronDrive.mjs`), `render/flyActivity.mjs` (an episode to a timeline of states),
`fly-avatar.html` (the page). Edits to existing files: ONE entry in `ui/avatarSwitch.js` (after "heerich", before "stage3d": a cheap
non-WebGL surface among its own kind), the order and the count in `ui/avatarSwitch-selfcheck.mjs`, ONE door link in `server.html`
beside the other avatar pages, the sprite-stack and fly entries in `tools/ship/nextRounds.mjs`, and the records. Gates:
`tools/ship/flyAvatar-selfcheck.mjs` (pure, no browser) and `tools/ship/flyAvatarRun-selfcheck.mjs` (headless Chromium).

### 2.2 The body and the pose
Parts: head, thorax, abdomen; two compound eyes and three ocelli; two wings and two halteres; six legs of three drawn segments
(femur, tibia, tarsus). **The proportions are from my memory of a fruit fly's gross anatomy, not measured from a specimen or from any
model file, and the body makes no claim to be anatomically exact.** A POSE is a flat record of named numbers (radians, or 0 to 1 for an
extension): the head's yaw, pitch and proboscis, the abdomen's pitch and curl, the body's position, yaw, pitch and roll, each wing's
sweep, elevation, pitch and fold, the halteres' phase, and four angles for each leg. `JOINTS` lists the names and the gate pins the
list. The pose is the interface: a mesh or another painter can be driven by the same record, which is how the fly-world chats can use
it if they choose.

### 2.3 The painter
Pure JavaScript, no GPU and no canvas API in the part the gates read. Each primitive (ellipsoid, capsule, a flat ellipse for a wing)
is ray-cast only over its own screen box, with a depth buffer; the wings are blended over what lies behind them. The picture is bytes
(RGBA) and a hash, the same in node and in a page. Redrawn only when the pose changes or at a slow idle rate, and sized to the box it
sits in, so the corner surface stays cheap.

### 2.4 Nine states and what moves them
States: rest, groom, walk, feed, freeze, sing, takeoff, flight, caught. Everything below is a CHOICE of mine, printed on the page, and none
of it is a claim about what a fly feels or means:

| host event | state | why this and not another |
|---|---|---|
| idle | rest | breathing; every nine seconds a two-second groom, an ornament and said to be one |
| nod | feed | the head dips and the proboscis extends |
| wave | groom | a foreleg rubbed over the head, the nearest thing a fly does to a wave |
| cheer | flight | wings up and lifted |
| spin | walk | walking round with a turn |
| dance | sing | courtship song is a wing held out and vibrated, in the real fly a part of a longer courtship |
| error | takeoff | the Giant Fiber circuit this tree holds is the escape circuit |
| talking on / off | sing / back | the same song, for the same reason, as a metaphor only |

Takeoff is ordered by a rule written here (wings raised, then the legs extend, then the first downstroke), NOT taken from a measurement
of a fly. Wing beat in flight and song is DRAWN by a stated rule (two ghosts of the stroke, an envelope), because a painter at ten or
twenty frames a second cannot show a beat of a couple of hundred a second, and the page says so. Walking is a tripod gait (left front,
right middle and left hind together; the other three half a cycle later), which a fly uses at speed and not always at rest.

The REPLAY maps a recorded frame of `brain/flyEscapeShow.mjs`'s episode to a state by a five-line rule that the module prints and the
page shows: no mover and at the food, feed; a mover and the fly going home, flee (walk, fast); going home with no mover, walk home;
a mover and not going home, freeze; neither, walk; and `caught` at the frame the episode ends caught. Nothing else is read from a frame.

### 2.5 What it is NOT, said plainly
Not the fly's brain: the fly is not driven by the Giant Fiber circuit or by the live fly-brain page this round. Not a measurement of
anything: the pose is made by rules. Not the other chats' fly world, and not a mesh. The "fly activities" are replays of what hand-written
flies did in this tree's escape environment, and the page says "replay".

## 3. The rows

Arm A is read in node by the pure gate (cheap, deterministic); arm B in node and in a page; arm C in headless Chromium here (SwiftShader
is not needed: nothing here uses the GPU); arm D in node and in the page. No rig job is planned (see 5). Two rows are Keith's own words.

| row | what it says | forecast, percent |
|---|---|---|
| QA1 | **HARD.** `render/flyBody.mjs` names the parts above (three body segments, two eyes, three ocelli, two wings, two halteres, six legs of three segments) and the rest pose is a mirror image: every left joint equals its right twin, sign-flipped where mirroring flips it, to 1e-12 | 90 |
| QA2 | **HARD.** The pose is a pure function: `poseAt(state, t)` gives the same record twice; 9 states at 2,000 times from 0 to 20 s hold no NaN or infinity; and no new module's source names Math.random, Date, performance, fetch, document or window (the page file is exempt, the modules are not) | 92 |
| QA3 | The nine states are distinct: any two differ by at least 0.08 rad RMS over the joints at t = 0.5 s and again at t = 1.3 s | 85 |
| QA4 | Walking is the tripod gait as 2.4 says: over four cycles of `poseAt("walk", t)` the three legs of a tripod swing together and the other three half a cycle later, no instant has all six in swing, and stance is at least half of each leg's cycle | 88 |
| QA5 | Takeoff is ordered by its own table: the times the module's `TAKEOFF` gives for wings raised, legs extended and first downstroke are in that order and the sampled poses show each joint passing its mark in that order (a claim about the rule, not the fly) | 80 |
| QA6 | A change of state is smooth: for each of the 72 ordered pairs of states, `blend` over 0.25 s sampled at 60 Hz moves no joint by more than 0.35 rad between consecutive samples | 70 |
| QB1 | **HARD.** `paintFly(pose, cam, 160, 160)` is byte-deterministic (two calls, the same hash) and the nine states at t = 0.5 s from the default camera give nine different hashes, each pinned in the gate | 92 |
| QB2 | The rest pose seen from above, filling the frame, is bilaterally symmetric (the mirror IoU of the covered pixels about the body axis at least 0.97) and covers between 6 and 40 percent of the frame | 78 |
| QB3 | The wings are translucent: in the flight picture some pixels where a wing lies over the thorax are strictly between the wing's colour and the thorax's in every channel, and some where a wing lies over the background strictly between the wing's and the background's | 75 |
| QB4 | Cost: one 192 x 192 frame takes at most 6 ms (the median of 60 frames) for each of the nine states, in node on this sandbox | 60 |
| QB5 | The same hashes in a page: the Run gate's headless Chromium paints the nine states at t = 0.5 s from the same inputs and gets the pure gate's nine hashes | 85 |
| QB6 | **Keith's words.** After he looks at the page, Keith says the picture reads as a fruit fly. NOT READ if he does not look; a "no" is a miss and what he says is the finding | 70 |
| QC1 | **HARD.** `ui/avatarSwitch.js` has a `fly` mode after `heerich` and before `stage3d`, kind frame, src `/fly-avatar.html?embed=1`, with no `heavy`, no `needs` and no `needsWebGPU`; `ui/avatarSwitch-selfcheck.mjs` (order and count updated by me) and `ui/avatarSwitch-embed-selfcheck.mjs` read green | 92 |
| QC2 | **HARD.** In headless Chromium `/fly-avatar.html?embed=1` sets its ready flag, raises no page error, requests nothing from outside this origin, shows none of its own controls, and its canvas holds a picture (covered pixels between 6 and 40 percent) | 88 |
| QC3 | Through the real relay (a `swek:move` error and a `swek:talking` on, dispatched on a host window with the avatar switch mounted over the page): the page's state is takeoff within 300 ms of an error and sing within 300 ms of talking on, and is rest within 4 s of the move's end and within 1 s of talking off | 85 |
| QC4 | Idle cost: with the fly at rest in embed mode for 5 s, the time the page spent painting is at most 10 percent of the wall time | 70 |
| QC5 | Opened by itself (no embed) the page shows its controls (a state picker, camera drag, the replay) and prints what its mapping is and is not; the lines come from the modules, not from the page | 80 |
| QD1 | **HARD.** `render/flyActivity.mjs` turns a recorded episode into a timeline of states by the rule it prints; for the four hand-written flies on seeds 1 to 3 (12 episodes) the timeline's hash is the same on two runs and each is pinned in the gate | 90 |
| QD2 | The printed rule is the rule applied: the gate re-derives the state of every frame of the 12 episodes from the frame's own fields by an independent reading of the five lines and finds no frame that differs | 85 |
| QD3 | The replay is not one pose: every one of the 12 episodes shows at least 2 states, and the reflex and fleeAll episodes of seeds 1 and 2 at least 4 | 65 |
| QD4 | The page replays an episode: for 10 sampled ticks of one episode the state the page shows (read from `window.__fly`) equals the module's | 80 |
| QD5 | **Keith's words.** After he looks, Keith says the replay reads as the fly doing things (feeding, freezing, running from the mover). NOT READ if he does not look | 55 |
| QH1 | After the build, `afterVerdict --changed` reads every gate of the round green on the FIRST read | 60 |
| QH2 | The only existing files edited are `ui/avatarSwitch.js` (one mode), `ui/avatarSwitch-selfcheck.mjs` (order and count), `server.html` (one door link), `tools/ship/nextRounds.mjs` (entries) and the records; every file pinned by Rounds K to P is byte-identical; nothing under `vendor/` is edited | 85 |
| QH3 | The pure gate takes 30 s or less alone and the Run gate 110 s or less alone, both on this sandbox | 75 |
| QH4 | orphanScan, baselineHygiene, referenceKind and graveyard show no red caused by this round's files, and `tools/ship/orphan-baseline.json` does not grow | 80 |
| QH5 | Nothing outside enters: no vendored file, no mesh, no image, no font; every shape the page draws comes from the rules in `render/flyBody.mjs` | 95 |

Expected: 21.50 of 27 hold. By arm: A 5.05 of 6, B 4.60 of 6, C 4.15 of 5, D 3.75 of 5, H 3.95 of 5. Hard rows: QA1, QA2, QB1, QC1, QC2, QD1.
**Rows I priced lowest because the number rests on a guess:** QB4 (6 ms is from the cost of the tree's other software ray casters, not a
measure of this one), QA6 (0.35 rad is a guess at what reads as smooth), QD5 and QB6 (a person's words), QC4 and QD3. **Known weak spots in my own
register, said before the read:** the proportions are from memory; the state table is my choice, so QC3 reads that the page does what the table
says and not that the table is right; QA5 is a rule, not biology; a picture hash is a change detector and says nothing about how the fly looks.

## 4. What each miss would say, and the lessons carried in
* **Lessons from Round P, written into this register:** (1) the Run gate's page code is sabotaged by hand BEFORE the gate is believed: in Round P ten of
  fourteen page-code sabotages went 0 red against the first Run gate. This round lists them in the Run gate's header as they are run, including the ones
  that go 0 red first, and fixes each with a row. Planned: the drive maps error to the wrong state; the drive ignores talking; the relay's message type is
  not read; embed does not hide the controls; the page paints a blank canvas; the painter skips the wings; a state's joints are the next state's; the
  replay maps a frame to the wrong state; the replay does not advance; the mode is missing from the switch or in the wrong place; the page requests an
  outside host. (2) Every pure module gets a mutation sweep and the survivors are judged one by one. (3) A bound fitted to one read says so.
  (4) An element screenshot is a screenshot of the page inside the box, so a read of a canvas uses the canvas.
* **QA4 or QB2 missed:** a bug in the mirror or the gait, found by the gate and fixed, not a finding about flies.
* **QB4 over 6 ms:** the painter is too heavy for a corner avatar at that size; the answer is a lower default size or rate, and the row stays missed.
* **QB6 a "no":** the proportions or the paint do not read as a fruit fly; what Keith says is the finding, and nothing about anatomy is claimed either way.
* **QC3 missed:** the relay, the drive or the state machine is wrong; the table is still my choice.
* **QD3 missed:** the hand-written flies do not do enough different things for a replay to be worth watching; the trained flies' episodes (which need the
  rounds' result files) would be the next step.

## 5. Not in this round
The 34-neuron glow (`brain/flyPortrait.mjs`) on the body; the live whole-brain page driving the fly; a mesh or a GLB; the fly-world chats' own body, if they
make one (the pose record is the interface); sound; the trained flies' episodes; a rig job (the one thing a rig would add is the same nine hashes on
Windows; I would ask for one only if Keith wants it).
