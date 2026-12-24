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
