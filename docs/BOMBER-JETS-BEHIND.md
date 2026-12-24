# Why jets win from behind (backlog `bomber-jets-behind`)

Keith, 2026-12-23: "Register jets behind", from the round suggested after the page's fights were all found fair.

## What is known before this round

From behind is the bomber's worst start against two jets. With the page's opening gunners as they are now, 90 of 128 bombers go down from behind, 79 head-on, 68 from the mixed start and 30 from the beam (`docs/BOMBER-JET-HEADON-GUNS.md`, BOTH). The fight is fair from every start; it is the least even from this one and from the beam.

## What was found on practice seeds, before registering

Seeds 21-52 (32, not round seeds), two jets as the page flies them.

**It is a race, and the gunners lose it by about a second.** Medians from behind, `green` sight, FLYNET (the page):

| | time | range |
|---|---|---|
| the gunners open fire | 6.8 s | 830 m |
| the jets open fire | 9.8 s | 490 m |
| the first jet hit on the bomber | 10.5 s | |
| the gunners' first hit on a jet | 10.6 s | |
| the bomber goes down | 14.3 s | |
| the first jet is shot down | 15.4 s | |

The gunners have three seconds' start and nothing to show for it.

**One change at a time, from behind.** Bombers down of 32, and jets shot down of 64:

| change | `green`, FLYNET | `regular`, the rule |
|---|---|---|
| none (the page) | 22, 29 jets | 21, 24 jets |
| the hand's aim error halved | 21, 32 | 20, 28 |
| no aim error at all | 20, 33 | 20, 32 |
| the reaction 0.25 s | 20, 34 | 20, 29 |
| turrets three times as fast | 20, 26 | 20, 26 |
| the sight's reach 1200 m | 23, 28 | 21, 24 |
| rounds that last 4 s, not 2 | 22, 29 | 21, 24 |
| half as many rounds again a second | 17, 39 | 20, 27 |
| rounds at 600 m/s, not 300 | 17, 38 | 20, 33 |
| rounds at 800 m/s, as the jets' | 15, 40 | 19, 34 |
| **the `ace` sight's eyes** (range error 0.4%) | **10, 52** | **17, 39** |

Also tried, and set aside: `ace` in every number (8 down for both gunners) and a bomber of 90 hit points, not 60 (9 for both), which are a different fight and not a cause; rounds at 450 m/s (18 and 20); 800 m/s with the reach back at 450 m (21 and 20); and a 1200 m reach with rounds that last 4 s (23 and 21).

The hand's aim, its reaction, how fast the turrets turn and the reach are not what is short. How well the gunners see is, and how long their rounds take to arrive.

**Both act on one error: the guess at the jet's speed.** A gunner's sight sees only where the target is, with an error, and works out its velocity from what it saw over the last 0.5 s (`green`) or 0.6 s (`regular`). Measured on the jets' own paths in the first 40 s of the fights of seeds 21 to 36, 450 to 850 m from the bomber, medians:

| start | sight | as it is | watching 1.0 s | 1.5 s | 2.0 s |
|---|---|---|---|---|---|
| behind | `green` | 34 m/s off, lead 94 m off | 39 m | **25 m** | 19 m |
| behind | `regular` | 14 m/s off, lead 34 m off | 18 m | **12 m** | 10 m |
| beam | `green` | 34 m/s off, lead 90 m off | 44 m | **39 m** | 42 m |
| beam | `regular` | 14 m/s off, lead 36 m off | 26 m | **27 m** | 32 m |
| head-on | `green` | 34 m/s off, lead 90 m off | 45 m | **38 m** | 39 m |
| head-on | `regular` | 14 m/s off, lead 35 m off | 25 m | **23 m** | 21 m |

From behind a jet flies nearly straight, so the longer it is watched the better it is led. From the beam it turns, and past about 1.5 s the watching is of where it used to be going.

**So watching longer should help most from behind, and it does.** FLYNET, bombers down of 32 from each start:

| change | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|
| none (the page) | 5 | 22 | 21 | 19 | 67 |
| watching 1.0 s | 6 | 20 | 13 | 16 | 55 |
| **watching 1.5 s** | 7 | **14** | 12 | 18 | 51 |
| watching 2.0 s | 6 | 15 | 13 | 16 | 50 |
| the `regular` sight's eyes | 3 | 15 | 12 | 12 | 42 |
| rounds at 600 m/s | 1 | 17 | 9 | 6 | 33 |

Better eyes and faster rounds help the bomber from everywhere, and leave the jets almost nothing from the beam. Watching longer helps where the bomber is worst off and leaves the beam as it was.

**The page's other gunners,** watching as they do now and for 1.5 s:

| gunners | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|
| GPUNET, as it is | 8 | 23 | 22 | 18 | 71 |
| GPUNET, 1.5 s | 5 | 13 | 15 | 15 | 48 |
| the rule, as it is | 9 | 21 | 21 | 20 | 71 |
| the rule, 1.5 s | 10 | 16 | 10 | 18 | 54 |

These numbers were seen before registering, and the 1.5 s was chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** How long a gunner watches is `handGunner`'s own `observe.window`. A longer one does not hold back the first shot: the sight acts from three looks on, as now, and goes on collecting. Every setup is two jets as the page flies them at scale 2, from `beam`, `stern`, `head-on` and `mixed`, with the lead carried on and a 900 m reach:

| setup | sight, hand | watching |
|---|---|---|
| **PAGE** | `green`, FLYNET | 0.5 s |
| **WATCH** | `green`, FLYNET | 1.5 s |
| **GPAGE** | `green`, GPUNET | 0.5 s |
| **GWATCH** | `green`, GPUNET | 1.5 s |
| **RPAGE** | `regular`, the rule | 0.6 s |
| **RWATCH** | `regular`, the rule | 1.5 s |

**Seeds and size.** Fresh seeds 11001-11128 (128). 24 arms, 3072 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**WATCHING LONGER OPENS THE ATTACK FROM BEHIND**" if, from behind, WATCH loses at least 12 fewer of 128 bombers than PAGE. "**NOT SHOWN**" otherwise, saying both.
2. "**HEAD-ON GAINS TOO**" if, head-on, WATCH loses at least 12 fewer of 128 bombers than PAGE. "**NOT SHOWN**" otherwise, saying both.
3. "**THE BEAM STAYS AS IT WAS**" if, from the beam, WATCH downs within 12 of 128 bombers of PAGE. "**NOT SHOWN**" otherwise, saying both.
4. "**THE FIGHT STAYS FAIR**" if WATCH is fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**THE FOUR STARTS ARE MORE ALIKE**" if the most bombers down from any start less the fewest is at least 12 smaller for WATCH than for PAGE. "**NOT SHOWN**" otherwise, saying both.
6. "**THE GPU BRAIN'S GUNNERS GAIN TOO**" if GWATCH is fair and, from behind, loses at least 12 fewer of 128 bombers than GPAGE. "**NOT SHOWN**" otherwise, saying what fails.
7. "**THE RULE'S GUNNERS GAIN TOO**" if RWATCH is fair and, from behind, loses at least 12 fewer of 128 bombers than RPAGE. "**NOT SHOWN**" otherwise, saying what fails.
8. "**THE PRICE: THE JETS LOSE GROUND IN ALL**" if WATCH downs at least 26 fewer of 512 bombers than PAGE. "**NOT SHOWN**" otherwise, saying both.

**What the readings mean (written now):**
- **1 shown:** the gunners' guess at the jets' speed is what loses the race from behind. **Not shown:** practice misled, and the cause is still open.
- **1, 4 and 5 shown:** the page's gunners could watch jets for 1.5 s. If 3 is shown too, the beam pays nothing for it.
- **6 or 7 not shown:** only for the gunners that gain.
- **8 shown:** the fight as a whole moves from about even towards the bomber. More alike from every start and less even in all are both true then, and which matters more is Keith's call.
- **4 not shown:** 1.0 s would be the next thing to try.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; hits landed by the gunners; the median length of a fight and the median rounds fired.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 95 |
| Reading 2 | 93 |
| Reading 3 | 85 |
| Reading 4 | 94 |
| Reading 5 | 80 |
| Reading 6 | 90 |
| Reading 7 | 78 |
| Reading 8 | 92 |
| No arm unflyable | 96 |

**What it will not say.** Jets only: trainers turn harder and are met inside 450 m, and none are flown. Nor are the other sights, or the battleship's two gunner networks.

**Cost:** 3072 fights of up to 300 s, about five minutes. The tool will be `tools/ship/bomberJetsBehind.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-jets-behind.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberJetsBehind.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber went down in 10 of the 24 fights, once behind the page's gunners and twice behind the same ones watching longer. Twenty-six sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 3072 fights.** No arm was unflyable. Six bombers were rammed, all head-on on seed 11001, one in each setup.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | most less fewest | fair? |
|---|---|---|---|---|---|---|---|
| PAGE: FLYNET, 0.5 s | 36 (92) | 96 (32) | 79 (48) | 67 (61) | **278** | 60 | yes |
| **WATCH: FLYNET, 1.5 s** | 30 (98) | **76** (52) | **48** (79) | 66 (62) | **220** | 46 | **yes** |
| GPAGE: GPUNET, 0.5 s | 38 (90) | 94 (34) | 86 (41) | 67 (61) | 285 | 56 | yes |
| **GWATCH: GPUNET, 1.5 s** | 29 (99) | **57** (71) | **53** (74) | 51 (77) | **190** | 28 | **yes** |
| RPAGE: the rule, 0.6 s | 37 (91) | 95 (33) | 81 (46) | 71 (57) | 284 | 58 | yes |
| **RWATCH: the rule, 1.5 s** | 47 (81) | **70** (58) | **30** (97) | 80 (48) | **227** | 50 | **yes** |

**THE READINGS:**
1. **WATCHING LONGER OPENS THE ATTACK FROM BEHIND:** 96 of 128 bombers down on the page, 76 watching for 1.5 s. On the same seeds, 21 bombers lost before now live and one that lived is lost.
2. **HEAD-ON GAINS TOO:** 79 to 48.
3. **THE BEAM STAYS AS IT WAS:** 36 and 30.
4. **THE FIGHT STAYS FAIR.** Closest: the beam, 30 down where 12 are needed.
5. **THE FOUR STARTS ARE MORE ALIKE,** narrowly: the most bombers down from any start less the fewest was 60 and is 46, 14 smaller where 12 were needed.
6. **THE GPU BRAIN'S GUNNERS GAIN TOO:** from behind 94 to 57, and fair.
7. **THE RULE'S GUNNERS GAIN TOO:** from behind 95 to 70, and fair.
8. **THE PRICE: THE JETS LOSE GROUND IN ALL:** 278 of 512 bombers down on the page, 220 watching longer.

**What it means (per the meaning written first).**
- **1 is shown:** the gunners' guess at the jets' speed is what loses the race from behind. It is not all of it: 76 of 128 still go down there.
- **1, 4 and 5 are shown:** the page's gunners could watch jets for 1.5 s, and with 3 shown the beam pays nothing for it. **5 is within 2 of its limit,** and by the rule kept in these rounds a pass that close is confirmed on fresh seeds before it goes on the page.
- **6 and 7 are shown:** it is for all three of the page's gunners, not one.
- **8 is shown, and the price differs.** How far from an even 256 the whole fight is: FLYNET 22 as it is and 36 watching longer, GPUNET 29 and 66, the rule 28 and 29. All three move from the jets' side of even to the bomber's.
- **For the rule's gunners the jets gain from two starts:** the beam (37 to 47) and mixed (71 to 80). Nothing was registered on that.
- Changing the page is Keith's call.

**Against practice:** the gain from behind is smaller than the practice seeds had it (22 of 32 to 14, which would be 32 fewer of 128; it is 20).

**Expectations against the outcome:**
- Readings 1 (95), 2 (93), 3 (85), 4 (94), 5 (80), 6 (90), 7 (78) and 8 (92): shown.
- No arm unflyable (96): held.

**Keith's call, 2026-12-23:** "Put it on the page", after `docs/BOMBER-WATCH-CONFIRM.md`. `bomber.html`'s gunners now watch jets for 1.5 s, all three kinds, and trainers as before.
