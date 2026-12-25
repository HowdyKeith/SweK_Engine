# The real fly, male: a second lifelike fly next to her (REGISTER, before any code)

Registered 2026-12-24, before any file of the round exists. Written by Claude. Not an engine version; nothing here ships, tags or fast-forwards `main`. The female's register is docs/fly-real.md.

## 0. The request, and what was approved

Keith: **"what about a female fly?"** and then **"oh what about male fly?"** I answered that the fly that was built is a female, showed a picture of her beside a test male, put both on a private page outside the project, and asked: "Shall I register
and build the male as a second real fly, next to her in the avatar switch?" **Keith: "Build the male".**

So the approval covers: him on the same page as her, and one new entry in `ui/avatarSwitch.js` right after hers. **She stays as she is**, and so does today's painted fly.

## 1. What I have seen before registering, said so it is not mistaken for a forecast

* **No published body of a male was found**, in two searches. He has to be made from her.
* **A test male**, made in a scratch folder: her numbers with every plate of the abdomen squeezed by its own factors, the fifth and sixth back plates painted dark, ten teeth on each front foot, drawn 0.88 of her size. Keith has seen one picture of
  him. He read as a male to me. His end was hers pressed flat, not round, and that is what this round does better.
* **How large he is.** David and others, Journal of Genetics 82 (2003), 79 to 88: at 25 degrees females are 1.15 times as long in the thorax and 1.16 times in the wing. I have this from the abstract as a search gave it, twice; the paper itself could not
  be opened from here.
* **What else sets him apart**, each from a paper whose text was read (PMC): the fifth and sixth back plates are "much more completely covered by dark melanins", where she has a stripe (PMC5002358); he has one plate fewer, the seventh is missing
  (PMC3519658), and a horseshoe-shaped arch stands at the end (PMC6988887); the sex comb sits at the far end of the first foot piece of the front leg, in the front lower part, a row of bristles that are "curved and blunt rather than straight
  and pointed", "heavily melanized, and thicker" (PMC3462374), 9 to 11 of them before selection (PMC4191799). Two teaching guides say his abdomen ends round and hers in a point.
* **No measured length or width of a male's abdomen was found.** How much shorter and narrower it is, is my choice by eye.
* **Her abdomen, measured on the model:** seven rings and a tip on one bent axis 1.715 mm long, at most 0.848 mm wide.
* **Not tried at all:** a rounded end, him in the page's own code, him in any state but rest, a page that changes from one fly to the other, the switch with two real flies.

## 2. The design, stated before the code

### 2.1 One rule, in one new module
`render/flyRealMale.mjs`, pure (no clock, no random source, no DOM, no file). It takes her numbers and gives his. **Nothing is added to `vendor/` and nothing new is downloaded but that module.**

* **Size:** everything is drawn at 0.87 of hers (1 / 1.15). Head, thorax, legs, wings and balancers keep her shape, because no numbers for their differences were found; by the ratios above the wings would differ by one part in a hundred.
* **The abdomen** goes through **one smooth map of the space around the standing fly**, the same for every plate: narrower and shorter toward the back, and the last third pushed together and widened into a round end. Because it is one map, what lies inside
  another plate stays inside. The joints between the plates go through the same map and keep their axes and ranges.
* **The colours:** the back plates of the fifth and sixth segment wholly dark; what is left of the seventh and the tip dark brown, in place of the arch.
* **The combs:** ten blunt dark teeth on each front leg, on the first foot piece, near its far end, on its front lower side.

### 2.2 He moves by her rules
The poser is not told which fly it moves. The same states, the same angles, the same replays. The one-wing song that the avatar plays while the AI talks is the male's courtship song, so he is the one it belongs to. What is handed to the graphics
card is scaled at the very end, so a foot that stood on the ground still stands on it.

### 2.3 The page and the switch
`fly-real.html?fly=male` (and `&embed=1` in the panel). The larger view gets one choice, female or male, that keeps the camera and what the fly is doing. **The camera stands where it stands for her, at his height, and shows the same millimetres:** he looks
smaller because he is. The switch gets one entry, `flyrealmale`, right after `flyreal`, with today's painted fly as its stand-in. The page's words say that he is made from her by rule, what of it is published and what is by eye.

### 2.4 The gates
`tools/ship/flyRealMale-selfcheck.mjs` (node only) is new. `tools/ship/flyRealRun-selfcheck.mjs`, the page's gate, gets a part about him. The rows of docs/fly-real.md stay as they are. Both are sabotaged by hand and the logs go in their headers.

## 3. The rows

**How they are scored.** A HARD row is one the gates must hold before the round is called built. Arms A to C are read here, on the first run of the committed gates over the committed modules. I will work toward some of them while I build (MA4, MA5, MB3
and MC6 are targets as much as forecasts); if I see one red and then change something, the score says what. No bound below moves. Arm E is Keith's own words.

| row | what it says | forecast, percent |
|---|---|---|
| MA1 | **HARD.** She is as she was: what the page hands to the graphics card for her (skin, wings, small bristles, roughness) is byte for byte what it was at 81f67318c, and so are the two packed files and the seven files of today's fly | 93 |
| MA2 | **HARD.** He is a pure function of her: made twice he is the same to the last bit, making him changes nothing of hers, and his module names no clock, random source, DOM or file | 90 |
| MA3 | Only the abdomen has another shape: every corner and every normal of all the rest is hers to the last bit before the size, and he has her 272,550 triangles in her order | 92 |
| MA4 | No plate comes apart: with the abdomen straight, and bent to both ends of every joint's range, no two neighbouring points on two neighbouring plates are more than 0.02 mm further apart than on her | 60 |
| MA5 | The light falls right on the new shape: his abdomen's normals are as close to his own triangles as hers are to hers, the mean angle at most 1 degree more and the 99th percentile at most 5 degrees more | 62 |
| MA6 | The combs: ten teeth on each front leg and nowhere else, rooted in the skin (within 0.01 mm), on the far half of the first foot piece, on its front lower side, and none of them reaches into the leg or the ground when he stands | 80 |
| MB1 | **HARD.** He moves as she does: nine states at 2,000 times each give her angles, her places and her wing beats to the last bit | 92 |
| MB2 | What is drawn is right at his size: in the states that stand on the ground every standing foot is within 0.02 mm of it, no corner of him is more than 0.03 mm under it, and in a walk no standing foot slips by more than 2 percent of the ground's speed, all measured on what is handed to the card | 75 |
| MB3 | Nothing goes through him: in all nine states, 40 times each, no point along a leg's bones is more than 0.03 mm inside the real skin of his abdomen | 70 |
| MC1 | **HARD.** `fly-real.html?embed=1&fly=male`, drawn in software here at 420 x 230: ready, no page error, nothing requested from outside, no controls shown, and he covers 5 to 60 percent of the frame | 88 |
| MC2 | **HARD.** The picture is of him: in four states every corner of his solid skin has a covered pixel beside it and every covered pixel a corner within 3, by the gate's own sums, and with her corners the same test fails | 78 |
| MC3 | The choice on the larger view changes the fly, keeps the camera and what the fly is doing, and says so in the address; and back again her resting picture is the one from before, to the last byte | 62 |
| MC4 | The switch has `flyrealmale` once, right after `flyreal`; through it an error gives a takeoff and talking a song within 0.6 s; and without the model, or without a graphics card, it shows today's painted fly | 75 |
| MC5 | He costs what she costs: the same number of drawing orders a picture, at most 0.5 percent more triangles, and one more file asked for | 88 |
| MC6 | His moving picture is the same fly as his finished one: the mean brightness over him within 5 percent and a mean difference of at most 10 of 255 | 70 |
| ME1 | **Keith's words.** Beside her he reads as a male | 60 |
| ME2 | **Keith's words.** He looks as real as she does | 60 |
| MF1 | Every hand sabotage of his gate and of his part of the page's gate goes red by NAME on its first pass | 42 |
| MF2 | The records are done with no red caused by this round on the first read after them, **in the wide check and in the quick gates** (from the tip before this round, 81f67318c) | 22 |
| MF3 | Here, his node gate takes 20 s or less and the page's gate 150 s or less, each alone | 78 |

(20 rows.) Expected: 14.37 of 20. Hard rows: MA1, MA2, MB1, MC1, MC2. **Rows priced lowest because the number rests on a guess or on past misses:** MF2 (missed in the last three rounds, and this time the quick gates count too), MF1, ME1 and ME2, MA4 and
MA5 (a round end made from a pointed one).

## 4. What each outcome says

* **MA1 misses:** the round changed her, which nobody asked for. It is mended before anything else.
* **MA4 or MA5 misses:** the map is too steep where the end is rounded; a gentler end, not a looser row.
* **MB3 misses:** the hind legs were placed for her longer abdomen; his would need places of their own, which is a second rule and a second round.
* **MC6 misses:** the wholly dark plates shine differently under the live light than under the average.
* **ME1 or ME2 misses:** what Keith says is the finding, and it decides what is changed: the numbers of the shape are by eye, so an eye may move them.

## 5. Not in this round

* Any change to her, or to today's painted fly. The open rows of docs/fly-real.md (the rig's six speed rows, Keith's words about her) stay hers.
* Movements of his own: following, circling, tapping, choosing the nearer wing for the song.
* A measured male. If a scan of one is published under a licence that allows it, it takes this one's place.
* A timing of him on the rig: MC5 says why he should cost what she costs, and her timing is already asked for.
* Publishing: another chat does that when it is ready.

## 6. The score

### 6.1 Arms A, B, C and row MF3: read on 2026-12-24, on the first run of the committed gates over the committed modules (d0fffc2ce)

His node gate: 34 rows passed, 4 failed, 10.1 s. The page's gate: 64 passed, none failed, 94.4 s. This sandbox: Linux, 4 cores, no graphics card.

| row | forecast | what was read | |
|---|---|---|---|
| MA1 | 93 | her skin, wings, small bristles and roughness, the two packed files and the seven files of today's fly: the same bytes | held |
| MA2 | 90 | the same to the last bit when made twice, nothing of hers changed, nothing named that it must not name | held |
| MA3 | 92 | 70 of 70 other parts hers to the last bit, 272,550 triangles in her order | held |
| MA4 | 60 | at most 0.0112 mm further apart than on her (plates 6 and 7, bent sideways), 1,870 pairs in 31 postures | held |
| MA5 | 62 | mean angle 7.23 degrees against her 7.38, 99th percentile 59.11 against 55.70 | held |
| MA6 | 80 | ten and ten, at most 0.0032 mm from the skin, 0.60 to 0.93 of the way along; **but on the front UPPER side of the foot** (0.12 to 0.20 of the way out is up), where the row says lower | **missed** |
| MB1 | 92 | 18,000 poses, the same to the last bit | held |
| MB2 | 75 | feet at most 0.0044 mm off the ground, the lowest corner 0.0048 mm under it, slip 0.67 percent | held |
| MB3 | 70 | no point of a leg under his skin at all, in any of the nine states | held |
| MC1 | 88 | ready after 3.5 s in software, no error, nothing from outside, no controls; he covers 8.9 percent | held |
| MC2 | 78 | four states: none of 92,478 corners without a pixel, no pixel without a corner; with her corners 928 to 1,798 are lost | held |
| MC3 | 62 | camera, doing and address as they should be; her resting picture back again to the last byte (read without her small bristles, see 6.2) | held |
| MC4 | 75 | takeoff after 191 ms, song after 214 ms; the painted fly without the model and without a card | held |
| MC5 | 88 | 12 and 80 drawing orders for both flies, 0.055 and 0.098 percent more triangles, one more file | held |
| MC6 | 70 | 0.989 times as bright and 7.77 of 255 apart; without the wings 1.005 and 7.33 | held |
| MF3 | 78 | 10.1 s and 94.4 s | held |

**The miss, and what was wrong with the check.** The row about the comb's place was red at once, but for a reason of its own: it also wanted the teeth to end further forward than they start, which the register does not say, and on the right foot they ended 0.0002 mm further
back. Measuring what the register does say showed that the row was missed anyway: the skin the teeth grew out of faced forward and slightly up. So my check had asked for something the register does not want and had not asked for something it does. The comb was turned after the
read to the side that faces forward and down (0.34 to 0.51 forward, 0.08 to 0.16 down), and the row now measures that.

**The three other reds were the gate's and not his:** it looked for the ground at the height of his body instead of under his feet; it expected the balls that throw the shadow of his abdomen where her longer abdomen has them; and it took the depth of a point under a
plate as the distance to the nearest wall, which may be the plate's own inner one. No bound of section 3 was moved. All rows are green since 32c1d4c30.

**What I had seen before this read:** MA1 many times, after every change to a module she shares; the behaviour of MC3 in one try-out of the real page; MC4's half without a page through the switch's own check; and, in a picture, that the teeth had vanished (a division by nothing), which
was mended before the gate existed. MA4, MA5, MB2, MB3, MC2 and MC6 had not been measured on him. Both gates were tried on a stand-in only, her own body passed off as his, where every difference has to be nothing.

### 6.2 Row MF1: the hand sabotages

| row | forecast | what was read | |
|---|---|---|---|
| MF1 | 42 | first pass: 84 faults, 77 red by the row meant, 4 by another row or by a crash, 2 by none, 1 was no valid program | **missed** |

The row meant for each fault was written down before the first pass. His node gate caught 41 of 47 by name, his part of the page's gate 36 of 37. What the others changed:

* **An abdomen that is pushed together but neither widened nor curled: no red at all.** "It ends round" was only a width near the end. The row now also asks that her point has gone under: it lies 0.086 mm before his end and 0.153 mm lower.
* **She comes back with other small bristles: no red at all.** The picture that has to be the same to the last byte was taken of a walking fly, and in software a walking fly is drawn without them. It is taken with them now. So the read of MC3 above did not see her small
  bristles; read again with them, the picture is still the same to the last byte.
* **One plate's joint left where hers is:** red only by the shadow, because the plates part by just 0.016 mm. A new row holds all six joints to the map.
* **A tooth whose length is not a number:** the gate crashed before it could say so. It says so first now.
* The other three were faults of mine and not of the gate: one was no valid program, one moved the teeth too little, one was about the size and not about the feet.

In their mended form, with two more written for the feet and for MA4, all of them are red by name. The gates as they stand now: 40 rows in 10.9 s and 64 rows in 107.8 s, each run alone (69 rows in 122.6 s since the changes told in 6.4).

### 6.3 Row MF2: the records

| row | forecast | what was read | |
|---|---|---|---|
| MF2 | 22 | the first read after the records (8d25ba4ed against 81f67318c), on 2026-12-25: the wide check 92 gates, 92 green; the quick gates 1,074 ran, 1,074 green | held |

The first time in four rounds. It held because I went and looked for lists before the checks were started: the list of files that read the published model did not have his gate, and the page index still had the page's old description. A gate looks after each of the two.

### 6.4 What the rig said about the page's gate

Not a row of this round, but his part of the gate had the same fault. The rig ran the gate as it was before him, and three rows were red for a reason of the gate's own: it took the machine to be as fast as this one (docs/fly-real.md, 6.4). His panel's first row made
the same assumption. It is mended for both flies. The mended gate was tried here with the model 3.5 s late, and on one processor core with other gates running beside it. That try found one more row of the kind: once his first picture took more than 20 s, an idle fly had
begun a replay of its own and asked for that one's files, and the two flies' lists of files were no longer the same. That is mended too, and tried with his module 21 s late.

**Then he was drawn on the rig, in software (unscored, at 9d631a226, 2026-12-25).** His node gate: 40 passed, none failed, 20.7 s, and its 40 lines are the ones it prints here, number for number. The page gate: 61 passed, **3 failed**, 296.0 s. MC1, MC2, MC5 and MC6 were
green there too (he covers 8.9 percent, no corner without a pixel, 0.989 times as bright and 7.77 apart). The three reds:

* **MC3, two rows, and this one was the page's fault.** "Male" was pressed on the larger view and he did not come. Her button was pressed again and the address was hers again, which the page does only when it has given a fly up. The gate did not print why, so the reason is
  worked out and not read: the page gave him 30 s to load, and with his module 33 s late the page here ends in the same state, value for value. He is slow there because she went on being drawn while he was prepared, and every step of his waited for a picture of hers.
  **The page now lets her stand still meanwhile when there is no graphics card** (at a third of a processor core his model is there after 7.0 s and not 13.4, he himself after 20.8 s and not 29.8), it says that he is loading, she can still be turned, and a second fly has
  120 s, because one is on the screen already. With a graphics card nothing changed but that limit.
* **MC4, one row, and this one was the gate's.** His takeoff came 714 ms and his song 905 ms after the gate's wish to speak; the bound is 600. A word is heard when the picture that is being drawn is finished. Here 302 of 312 ms are such a picture and 10 are the page's
  own. The gate now tells the two apart: a longer wait is let through only if that machine needs that long for a picture, and the page's own time has to be within the 600 all the same. The panel is never drawn in software for a reader; without a card it shows the
  painted fly.

**And one more fault of the page came out here, when the gate was run at half a processor core.** The larger view was told "frozen", and four minutes later the fly did
not stand frozen. A fly that has been idle for 20 s loads an episode of its own to act out, and the page took that episode up when it came, whatever the reader had
pressed in between. "Stop" and a second "play" were forgotten the same way, and so was a message of the host: after an error the fly took off, then acted the episode out,
and was at rest after 22.8 s and not 2.8. The gap is short (in a browser that draws nothing an episode takes 40 ms to load the first time and 5 to 11 ms later), but it
was there for her from the first day. The last wish counts now, and four rows of the gate hold it. In today's painted fly a pressed state is safe, because it has
precedence over an episode; "stop", a second "play" and the host's message can be forgotten there in the same short gap. That page was left as it is.

The scores of MC3 and MC4 in 6.1 stay what they were read as. After these changes 47 faults were planted in the four parts of the gate that changed: 43 red by the row
meant on the first pass, the other four after the gate itself was mended (in two it waited minutes for what could not come; in one a new row did two things in one breath,
and the first hid the second; in one the row looked at a page that was too young for the fault to show). And the whole gate was run here at half a processor core, where a
picture takes 0.7 to 0.9 s, about what it takes on the rig: 69 passed, none failed, 613.3 s. At a third of a core its three stages ran side by side: 25, 24 and 20 passed,
none failed.

**Drawn on the rig once more (unscored, at eec52c99b, 2026-12-25).** The page gate: 68 passed, **1 failed**, 241.7 s. All of his rows were green there: MC1, MC2, MC5 and MC6, MC3 (he stood there 11.1 s after he was chosen) and MC4 (takeoff after 209 ms, song after 117).
The one red was hers: her song came 948 ms after the gate's wish to speak, and the bound is 600. **That was the gate's stopwatch, not the page.** A word is acted on when the picture that is being drawn is finished, and a picture takes 711 to 730 ms there. The gate knew
that and took the wait off, but it looked for it before the page had been handed the word. Here it always falls there, because the page stands still while it draws. On the rig the page goes on listening, so the wait came after the word, and the gate counted it as the
page's own time. It now takes off the time a picture was being drawn wherever that falls, and nothing at all for a page that begins two or more pictures of the old state after the word. The bounds did not move. In the rig's state of affairs, made here, the old text went
red in 5 of 9 runs and the new one in none. Eight faults were planted with the new text, and all eight are red here. Six of them were planted in the rig's state as well: four are red there too, and two go unnoticed (his page hears the words 0.7 s late, and thirty light
samples before a still fly can hear anybody), because both are over before a picture on that machine is. The whole gate with the new text, here: 69 passed, none failed, 126.0 s.

**And with the mended stopwatch (unscored, at 799ce2cc7, 2026-12-25).** The page gate on the rig: **69 passed, none failed**, 232.8 s. Two songs came later than 600 ms there and count as heard in time, by the rule above: hers 808 ms after the gate's wish to speak, 799 of
them a picture that was being drawn, and his 720 ms, 711 of them such a picture. The page's own part is 9 ms in both. One picture took 707 to 830 ms on that machine without a card. He stood there 9.7 s after he was chosen, and covers 8.9 percent of the panel.

### 6.5 Arm E: read on 2026-12-25

ME1 (beside her he reads as a male) and ME2 (he looks as real as she does) are Keith's words, and both **held**. Keith first wrote "flys look good", which does not say that he reads as a male, so nothing was scored from it. Asked for each of the four open rows of the two
flies, these two among them, Keith answered: "yes to all 4. i will alert you if i notice anything off". What I had given Keith to look at is the private page that shows both flies live (docs/fly-real.md, 6.5). It is one person's one-line word: his shape and his colours are
by eye, and nobody who knows flies has judged them.

**All 20 rows are read: 18 held, 2 missed.** The forecast was 14.37.
