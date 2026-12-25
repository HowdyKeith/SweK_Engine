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


## 6. The score

### 6.1 Arms A, B, C and row FF3: read on 2026-12-24, on the first run of the committed gates over the committed modules (440f8d835)

The node gate: 66 rows passed, none failed, 22.1 s. The page gate: 37 passed, none failed, 51.2 s. This sandbox: Linux, 4 cores, no graphics card.

| row | forecast | what was read | |
|---|---|---|---|
| FA1 | 88 | the bake tool writes both files byte for byte as committed, and their sha-256 values are pinned | held |
| FA2 | 85 | all 272,550 triangles; the worst corner is 0.0000216 mm off, the worst normal 0.017 degrees, none over 1 degree | held |
| FA3 | 88 | against MuJoCo 4.2.0 the worst place is 7.95e-8 mm off and the worst turn 5.00e-8 | held |
| FA4 | 88 | 2.52 MB | held |
| FB1 | 90 | 18,000 poses of the nine states and 8,219 of the page's 20 episodes (the 18 the row names and 2 more), finite and the same twice to the last bit | held |
| FB2 | 88 | nothing outside a published range, in those poses, in the 340 changes inside the episodes or in the 72 changes between states | held |
| FB3 | 60 | the worst standing foot is 0.0057 mm from its place | held |
| FB4 | 62 | the worst stance foot slips by 0.67 percent of the ground's speed | held |
| FB5 | 50 | the lowest vertex is 0.0055 mm under the ground | held |
| FB6 | 38 | the deepest leg is 0.0240 mm in (a hind leg in a walk) | held |
| FB7 | 62 | the largest step between two pictures is 0.272 rad (the mouth, from feeding to takeoff) | held |
| FC1 | 85 | ready after 3.4 s in software, no error, nothing from outside, no controls; the fly covers 12.1 percent with its wings and 8.2 without | held |
| FC2 | 87 | today's fly after 0.4 s, painted | held |
| FC3 | 45 | 0.995 times as bright, 7.96 of 255 apart; without the wings 1.012 and 7.61 | held |
| FC4 | 80 | no picture and no drawing order in 2 s | held |
| FC5 | 80 | takeoff after 29 ms, song after 85 ms, rest 40 ms after the last word, back at rest 3.12 s after the error | held |
| FC6 | 92 | the switch has it once, after `fly`; the last three modes and the seven files are as they were | held |
| FF3 | 58 | 22.1 s and 51.2 s | held |

**This clean sheet is worth less than it looks, because I had seen most of it before.** The register said that I would work toward some of these rows while I built. I tried each gate out before committing it, and these rows were red there first:

* **FB6** was red at 0.39 mm: a front leg went through the head while cleaning it, because the way from one side of the face to the other was a straight line. A search now looks for legs' angles that stay outside. Takeoff and flight were red at 0.036 and
  0.051 mm; the tucked hind legs now stand a little further out.
* **FB7** was red at 1.75 to 2.15 rad: a leg that is off the ground was steered by where its foot should be, and such a leg can snap from one bend to another. It now goes by its angles. On the way to a cleaning a claw was 0.031 mm under the ground; it is now lifted.
* **FC5** was red twice: the error's takeoff came after 1,819 and then 778 ms (the bound is 600), the song after 661 and 869. **Two things changed, and one of them is the measuring.** The page now reads its messages between two pictures and counts a change from the
  last picture on; in software it also draws moving pictures more simply. And the gate now writes the moment down inside the page, where before it asked for it from outside, which could not run while the page was busy. The time counts from the wish to speak to the new
  state being on its way; the first finished picture of it comes about half a second later in software (550 and 599 ms), and the gate says so without judging it.
* FA2 to FA4, FB3 to FB5, FC1 to FC4 were seen green in those try-outs. No bound of section 3 was moved, and nothing was changed after the read above.

### 6.2 Row FF1: the hand sabotages

| row | forecast | what was read | |
|---|---|---|---|
| FF1 | 42 | first pass: 79 faults, 74 red by the row meant, 3 red by another row's name, 2 red by none | **missed** |

A harness outside the project planted one fault at a time in a throw-away copy of the tree, ran the whole gate there and listed its reds; the tree itself was never written. The node gate caught 37 of 41, the page gate 25 of 25, the cost gate
12 of 13. The five that were not caught as meant, and what each one changed:

* **A head that bows away from the legs that clean it: no red at all.** Every row about the legs asked that they do not go *into* the head. None asked that they still touch it. A new row does: the middle line of a cleaning leg comes within 0.06 mm of the head's
  real skin in three of ten moments, and never into it.
* **An import that is not the first thing on its line: no red at all.** The scan for what the page's modules ask for read whole lines. It now reads every import wherever it stands, and has a row that tests the scan.
* **A licence cut short, and a model file that says nothing of what was changed in it:** red, but only by the checksum. The two rows that are about those words now ask for them.
* **A page that asks another host for something, in the cost gate:** red as "did not draw", because the wait gave up at the first complaint. It now gives the page 15 s more, and the row about outside requests names it.

Two more things were changed before the rig was asked, with no number of its own to steer by: the cost gate puts its own fence behind the first picture instead of trusting the page's word that it is finished, and one disturbance of the graphics
card's clock (which can throw away five seconds of readings) is no longer a failure as long as at least half of the pictures have a time. The second passes, on the mended rows, were red by name every time (8 in the node gate, one of them at
my second try because my first named a file that does not exist; 5 in the cost gate). Every unharmed copy and one control stayed green. The gates as they stand now, each run alone on the tree: 68 rows in 23.5 s, 38 rows in 55.4 s, and 11 rows with 6 reference readings in 61.0 s.

### 6.3 Row FF2: the records

| row | forecast | what was read | |
|---|---|---|---|
| FF2 | 38 | the first wide check after the records (a2b92f327 against the tip before the round): 97 gates, 94 green, 3 red, all three caused by this round | **missed** |

Two causes. The tool that packs the model is a command run by hand that nothing but its gate calls, and two registers want such a tool by name; the same thing happened to the painted fly's tool a day earlier, and I did not think of it. And the
node gate's report stored 21 numbers as text, which a gate for reports forbids since long. Both are fixed (2a323e95f) and the three gates are green. This is the third round in a row that misses this row.

The quick gates (those under three seconds, which the wide check leaves out) then found **six more, again all from this round**: 1,072 ran on the tree that held the fixes above, 1,066 were green. Five were lists that a new file must enter or a date it must carry: two
counts of files with shaders in them, the list of gates that open a graphics context, the date on the file with MuJoCo's numbers, and the painted fly's gate report, older than that gate's last edit. The sixth was an invented import inside a test's own text, which another
scan took for a real one. All six are fixed (ae082b886) and green. So this row was wrong by nine, not by three, and a forecast for it should count both checks.

### 6.4 Arm D: read once on 2026-12-25, from one run of the cost gate on the rig (at a34b8c120)

The rig: Windows, GeForce GTX 1080, its card quiet before and after. The gate's 11 rows passed in 85.5 s.

| row | forecast | what was read | |
|---|---|---|---|
| FD1 | 85 | drawn by the GeForce GTX 1080 (Direct3D 11) | held |
| FD2 | 55 | the page's thread is busy with the fly 6.04 percent of 40 s; the bound is 5.7 | **missed** |
| FD3 | 62 | 5.75 ms of the card for a moving picture at 420 x 230, the median of 1,091; the bound is 4 | **missed** |
| FD4 | 52 | 6.28 ms at 1920 x 1080, the median of 813; the bound is 10 | held |
| FD5 | 55 | 99.63 percent of 1,085 moving pictures came within 20 ms of the one before | held |
| FD6 | 62 | 4.23 s from opening the page to the first finished picture in the panel, 3.28 s in the larger view; the bound is 2 | **missed** |

**What the three misses say, in the words of section 4 where it has any:**

* **FD2:** the real fly is not the cheap answer to the painted fly's cost, and the deferred question about the painted fly stays as it was. She takes a little more than half of what the painted fly takes (11.4 percent), where the row asked for half or less.
* **FD3:** fewer triangles for the panel. The larger view is drawn with 5.4 times as many pixels (the panel's picture is drawn at twice its size and made smaller) and costs only 9 percent more, so most of the work is not in the picture's pixels. What stays the same is the
  fly: her solid skin is drawn three times for every moving picture, once for the eye and once for the shadow of each of the two lamps. How the time splits between those was not measured. Section 5 left a version with fewer triangles out unless section 4 calls for it. It does
  now; it is a round of its own and not part of this one.
* **FD6:** no outcome was written down for it. The model was in memory 1.59 s after the page's script began. The rest is building the fly from it, getting the card's programs ready and the first picture, and how that splits was not measured.

**Also read there, without a row:** the larger view's median hides two dear states. A takeoff costs 24.18 ms a picture and a flight 23.86, where the others cost 4 to 10, so on this card a fly in the air does not reach 60 pictures a second in the large view, and the page went
down one level of its fineness. Over the whole 40 s, pauses included, the panel keeps the card busy 16.88 percent of the time.

**The two other gates ran there too, unscored.** The node gate: 66 passed, none failed, 14.9 s. The page gate: 35 passed, **3 failed**, 88.6 s, and all three were the gate's own. In software the rig needs 6.9 s to its first picture, this sandbox 3.4. An idle fly cleans
itself from 6.0 to 8.4 s, so there the gate looked at a fly at work where it expected one at rest (two rows), and of the replay's 21 ticks it saw two where it wants four. The gate now says "idle" to the fly before it looks, as the host does, and plays the replay again until
it has seen four ticks. The page is as it was. (It was changed later, for a reader who changes from one fly to the other without a graphics card: docs/fly-real-male.md, 6.4.)

**Arm E: FE1 and FE2 held (Keith's words, 2026-12-25).** After looking, Keith wrote "flys look good". That does not say how she moves, so no row was scored from it, and the four open rows of the two flies were put as questions; hers were: she reads as a real fly, and she
moves like a fly and not like a puppet. The answer: "yes to all 4. i will alert you if i notice anything off". Two things belong beside it. FE1 says "in the panel", and my question left those words out: what I had given Keith to look at is the private page of 6.5, and its
small picture has the panel's size and camera but is not the panel. And it is one person's one-line word: it does not say which part of her convinces, or how she would look to someone who knows flies.

**All 28 rows are read: 23 held, 5 missed.** The forecast was 18.82.

### 6.5 Two questions that came while this was checked, and what was made for them outside the project

Keith asked about a female and about a male fly. **This fly is a female:** the published model was built from microscope pictures of one. No published body of a male was found in one search. To show what a male could look like, a test male was made from her by rule, in
a scratch folder: drawn 0.88 of her size, a shorter and blunter abdomen, the fifth and sixth back plates dark, ten blunt teeth on each front foot. None of it is measured, and that test is not in this tree; the male that is was built after it as a round of its own (docs/fly-real-male.md). A private page outside the project shows both flies live, so that Keith
can look at arm E's fly on a screen of their own before the round is published; its small picture has the size and the camera of the avatar's panel, but it is not the panel.
