# The real fly: a hyper-real fruit fly in the avatar corner (REGISTER, before any code)

Registered 2026-12-24, before any file of the round exists. Written by Claude. Not an engine version; nothing here ships, tags or fast-forwards `main`.

## 0. The request, and what was approved

Keith: **"could we also make a hyper-real fly avatar model to use?"** I looked for a model whose licence allows it, made three still pictures outside the project, showed them, and asked: "Shall I
register and build this fly as a new avatar next to today's, which means adding the flybody model to our `vendor` folder and a new entry to the avatar switch?" **Keith: "Build the real fly".**

So the approval covers: the model in `vendor/flybody/` (Apache-2.0), one new entry in `ui/avatarSwitch.js`, and the page with a larger view that the plan described. A new page also needs a door link in `server.html`, a
place in the page index and rows in the vendored-body ledgers, as every page and every vendored folder in this tree has. **Today's painted fly stays**, as its own choice and as the stand-in on a machine without a graphics card.

## 1. What I have seen before registering, said so it is not mistaken for a forecast

* **The model.** `TuragaLab/flybody` at commit d015e9bf (2025-07-30), one LICENSE for the whole repository, Apache-2.0, its copyright line left as the unfilled template. A female *Drosophila melanogaster* measured by confocal
  microscopy and assembled in Blender by Google DeepMind and HHMI Janelia (Vaxenburg et al., Nature 2025): 67 bodies, 85 meshes, 272,550 triangles, 102 joints that turn about one axis each, with published ranges.
* **Three still pictures** made in scratch with the vendored three.js: a whole fly, a head, and one at the panel's size. Each is the average of 22 to 30 pictures lit from slightly different directions, with 10,714 small
  bristles grown by a rule. Keith saw them. **Nothing in them moved**, and only the wings were posed (folded by the authors' own rest values).
* **Sizes.** Welded and packed to 16-bit positions and 8-bit normals the mesh is 2.61 MB. In scratch, on this sandbox's software renderer, one light sample at 1200 x 860 took about 0.2 s. **I have timed nothing on the rig**
  and nothing while moving.
* **The panel.** On `server.html` the avatar's frame is 315 x 184 to 420 x 230 CSS pixels on a desktop window and 364 x 120 on a phone; today's fly draws a square in it.
* **Today's fly on the rig** (docs/fly-avatar-probe-30s.md): 11.34 and 11.19 percent of 40 s of the page's own thread, 16 percent during a replay, with 21 percent of the late frames longer than one 60 Hz frame.
* **Not tried at all:** moving a leg of this model, putting a foot on the ground, a walk, a groom, a wing beat, live lighting, the page.

## 2. The design, stated before the code

### 2.1 The model: `vendor/flybody/`
LICENSE as upstream has it; PROVENANCE.txt (commit, what was taken, what was not, what was changed: Apache-2.0 section 4(b)); one packed mesh file and one rig file. **The 151 MB of upstream mesh text is not taken.** A tool,
`tools/ship/flyRealBake.mjs`, reads a local clone and writes both files the same way every time. It also bakes one number per vertex: how much of an open sky above the standing fly that point sees, so creases are dark in the live picture.

### 2.2 The movement: pure modules, no clock, no random source, no DOM
* **The rig** computes every body's place from the joint angles, in the order the model's file gives them, and finds a leg's angles for a wanted foot position within the published ranges.
* **The pose map** turns the same nine states today's fly has (rest, groom, walk, feed, freeze, sing, takeoff, flight, caught) into angles of this rig. The state, its start time and the gait come from `ui/flyAvatarDrive.mjs`, and
  the leg timing of the walk from `render/flyBody.mjs`, **both imported and not edited**, so both flies do the same thing at the same moment, and the replays play on both. Standing feet are held at points on the ground while the body moves over
  them; in a walk the ground moves under the fly.
* **At rest it is still, with small movements between**: an antenna, a turn of the head, a few pumps of the abdomen, a leg set down again. A real resting fly is mostly still, and a still fly costs nothing to draw.
* **Every pose is a rule written by me.** None of it is measured from a fly, and the page says so. A wing beat is drawn as a blur of several strokes, as a camera would see it.

### 2.3 The picture: the vendored three.js, WebGL2
The materials of the still pictures, on a skinned mesh with one bone per vertex. While something moves: two shadowed lights with soft edges, reflections, and the baked sky. When nothing moves: the page keeps adding pictures
lit from slightly different directions until the average is clean, then **draws nothing until something moves**. If frames come late it lowers its own resolution, then the bristles.

### 2.4 The page and the switch
`fly-real.html`. With `?embed=1` it is the avatar panel's frame: the fly alone, and a click on it opens the larger view. Without it: the larger view, with the states, the replays, camera views, drag and zoom, and what the model is and whose.
The switch gets one entry, `flyreal`, right after `fly`. **If the model is missing, if there is no WebGL2, or if the "graphics card" is a software renderer, the panel shows today's fly.** A flag (`soft=1`) lets the gates draw it in software.

### 2.5 The gates
`tools/ship/flyReal-selfcheck.mjs` (node only), `tools/ship/flyRealRun-selfcheck.mjs` (the page, headless, software), `tools/ship/flyRealCost-selfcheck.mjs` (40 s of the panel, then the larger view, on the rig's card; here it checks only
that it can measure). Every one is sabotaged by hand and the log goes in its header.

## 3. The rows

**How they are scored.** A HARD row is one the gates must hold before I ask for the rig. Arms A to C are read here, on the first run of the committed gate over the committed modules. I will be working toward some of them while I build (FB3,
FB5, FB6, FC3 are targets as much as forecasts); if I see one red and then change something, the score says what. No bound below moves. Arm D is read once, from one rig job. Arm E is Keith's own words.

| row | what it says | forecast, percent |
|---|---|---|
| FA1 | **HARD.** The bake tool, run on the pinned clone, writes the two packed files byte for byte as committed, and their sha-256 values are pinned in the gate (a machine without the clone checks the pins and says so) | 88 |
| FA2 | The packed fly is the published fly: all 272,550 triangles, every vertex within 0.1 micrometre of its source vertex, 99.9 percent of the normals within 1 degree | 85 |
| FA3 | **HARD.** The rig is right: for eight poses drawn at random inside the published ranges, all 67 bodies' places agree with MuJoCo's own to 1e-5 mm and their turns to 1e-5 | 88 |
| FA4 | What the page downloads for the model is at most 3.0 MB | 88 |
| FB1 | **HARD.** The movement is a pure function: nine states at 2,000 times from 0 to 20 s, and all 18 replay episodes, give finite numbers and the same numbers twice; the modules name no clock, random source or DOM | 90 |
| FB2 | **HARD.** No joint leaves the range the model's authors published, in the same samples and in the blends between states | 88 |
| FB3 | Feet reach: in rest, freeze, feed, sing, the standing legs of a groom and the stance of a walk, every standing foot is within 0.02 mm of its place on the ground, at every sample | 60 |
| FB4 | No sliding: in a walk at gaits 0.5 to 3, a stance foot moves against the moving ground at no more than 2 percent of the ground's speed | 62 |
| FB5 | No sinking: in the states that stand on the ground, no vertex of the model is more than 0.03 mm below it (40 times per state) | 50 |
| FB6 | No leg goes through the body: at the same times in all nine states, no point along a leg's bones is deeper inside the authors' own collision shapes of head, thorax and abdomen than 0.03 mm, beyond what their own standing pose has | 38 |
| FB7 | No jumps: over the 72 changes between states, sampled at 60 Hz with the page's own blend, no joint except a beating wing's turns more than 0.5 rad between two samples | 62 |
| FC1 | **HARD.** `fly-real.html?embed=1`, drawn in software here at 420 x 230: ready, no page error, nothing requested from outside, no controls shown, and the fly covers 8 to 60 percent of the frame | 85 |
| FC2 | **HARD.** The same address without the flag on this software renderer, and with WebGL2 taken away, shows today's fly in the same frame, painted, within 10 s | 87 |
| FC3 | The moving picture is the same fly as the still one: in the resting pose, one live frame against the finished average has a mean brightness over the fly within 5 percent and a mean difference of at most 10 of 255 | 45 |
| FC4 | It stops: once the average is finished and nothing moves, the page draws no frame for 2 s | 80 |
| FC5 | The host moves it: through the real switch, an error gives a takeoff and talking a song within 0.6 s, and each ends in rest as today's fly does | 80 |
| FC6 | **HARD.** The switch has `flyreal` once, right after `fly`; the last three modes are unchanged; the seven files of today's fly are byte-identical to the commit before this round | 92 |
| FD1 | The rig draws it on the GTX 1080 and not in software | 85 |
| FD2 | Over 40 s in the panel, a replay included, the page's own thread is busy with the fly at most 5.7 percent of the time (half of what today's fly takes) | 55 |
| FD3 | The card's time for a moving frame in the panel (420 x 230) is at most 4 ms, the median | 62 |
| FD4 | The card's time for a moving frame in the larger view (1920 x 1080) is at most 10 ms, the median | 52 |
| FD5 | Moving is smooth: in the panel, 95 percent of the frames while it moves come within 20 ms of the one before | 55 |
| FD6 | The first picture is there within 2.0 s of opening the page | 62 |
| FE1 | **Keith's words.** In the panel, on Keith's own screen, it reads as a real fly | 65 |
| FE2 | **Keith's words.** It moves like a fly and not like a puppet | 40 |
| FF1 | Every hand sabotage of the three gates goes red by NAME on its first pass | 42 |
| FF2 | The records are done with no red caused by this round on afterVerdict's first read after them (from the tip before this round, e39426fe9) | 38 |
| FF3 | Here, the node gate takes 60 s or less and the page gate 150 s or less, each alone | 58 |

(28 rows.) Expected: 18.82 of 28. Hard rows: FA1, FA3, FB1, FB2, FC1, FC2, FC6. **Rows priced lowest because the number rests on a guess:** FB6 (a grooming fly puts its legs on its own face), FF2 (I have missed it twice), FE2 (movement is where such
models usually fail), FC3 and FB5.

## 4. What each outcome says

* **FC3 misses:** the picture changes visibly when the fly stops or starts. The fix is the live light, not a slower average.
* **FB3, FB4, FB5 or FB6 miss:** the movement will look wrong close up even if the still picture is right. In the panel at 230 px a miss of a few hundredths of a millimetre is under a pixel; in the larger view it is not.
* **FD2 misses:** the real fly is not the cheap answer to the painted fly's cost, and the deferred question (paint today's fly in a worker, or less often) stays as it was. **FD2 holds:** the real fly is lighter on the server page than the painted one, on a machine with a card.
* **FD3 or FD4 miss:** fewer triangles for the panel, or a smaller picture for the larger view. The panel's fly has more triangles than the panel has pixels, so there is room.
* **FE1 or FE2 miss:** what Keith says is the finding, and it decides the next step, not the numbers above it.

## 5. Not in this round

* Any change to today's fly: how it is painted, how often, and its gates. That question is still Keith's.
* The circuit glow of the trained replays on this body, the voice's loudness, and the AI's feelings. The page ignores those messages, as today's fly does.
* A fly's measured movement. The authors published recordings and trained controllers; none of it is taken or read here.
* A world for it to stand in, other than a patch of ground.
* A version with fewer triangles, unless section 4 calls for it.
* Publishing: another chat does that when it is ready.
