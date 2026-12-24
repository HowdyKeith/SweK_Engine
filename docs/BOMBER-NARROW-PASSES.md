# Two narrow passes, on fresh seeds (backlog `bomber-narrow-passes`)

Keith, 2026-12-23: "lets do all 4 rounds", the fourth of the four suggested. Two of the day's results passed the fairness rule at its very edge, both against SHIPGPU, the GPU Brain's gunners' hand trained in the battleship, behind the `green` sight. By the rule kept in these rounds, a pass within 2 of a limit is confirmed on fresh seeds before anybody leans on it.

## What is known before this round

| fight | round | down, by start (beam, behind, head-on, mixed) | in all | how narrow |
|---|---|---|---|---|
| **FLYER5:** five trainers flown by the fruit fly trained to fly | `docs/BOMBER-FIVE-TRAINERS.md` | 12, 39, 44, 33 of 128 | 128 of 512 | on both limits at once: 12 from a start and 128 in all are asked |
| **GBRAIN3:** three trainers flown by the GPU Brain trained to fight | `docs/BOMBER-SHIP-HANDS.md` | 14, 80, 97, 58 of 128 | 249 of 512 | 2 over the limit from the beam |

- **On the practice seeds of those rounds** (21-52, 32 a start) FLYER5 brought down 3, 10, 10 and 9 (32 of 128 in all), and GBRAIN3 3, 20, 24 and 11 (58).
- **Together, from the beam:** FLYER5 15 of 160 and GBRAIN3 17 of 160, where the limit is the same share as 15 of 160.
- **The page sets both.** Neither setting rests on the fight being fair: five and three are the numbers either way, and the box already says that the bomber wins about three fights in four against this hand when one of the simpler pilots flies.

No practice was flown for this round.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** The two fights as their rounds built them, at scale 2, from `beam`, `stern`, `head-on` and `mixed`, against SHIPGPU behind the `green` sight with the lead carried on, 240 s, kept apart: FLYER5 without the trim, GBRAIN3 with it but for the trainers that start on the beam.

**Seeds and size.** Fresh seeds 13401-13656 (256), twice the number of the rounds before. 8 arms, 2048 fights.

**What is recorded, per fight:** as in those rounds: the bomber's end and when, each trainer's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 16 bombers fallen.

**FAIR,** the same rule doubled: at least 24 of 256 down and at least 24 surviving from each start, and between 256 and 768 of 1024 down in all.

**THE READINGS (fixed now):**
1. "**FIVE OF THE FRUIT FLY'S ARE A FAIR FIGHT**" if FLYER5 is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**THREE OF THE GPU BRAIN'S ARE A FAIR FIGHT**" if GBRAIN3 is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**THE BEAM IS WHERE BOTH ARE THINNEST**" if, in each, the beam brings down the fewest of the four starts. "**NOT SHOWN**" otherwise, saying which start does.

**What the readings mean (written now):**
- **1 or 2 shown:** that fight can be called fair, thin from the beam.
- **1 or 2 not shown:** it is not to be called fair, and the round that said so stands corrected by this one, which has twice its fights. The number stays: the page has no better one.
- **3 shown:** if anybody wants these fights evener, the beam is the start to look at.
- Nothing on the page changes for any of them without Keith's call.

**Also reported:** the two rounds together with this one, fight for fight as far as they are the same fights: the share down from each start over 384 seeds.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 33 |
| Reading 2 | 65 |
| Reading 3 | 96 |
| No arm unflyable | 97 |

**What it will not say.** Why the beam is thin is not measured. No other hand, sight, pilot or number is flown.

**Cost:** 2048 fights of up to 240 s, about seven minutes. The tool will be `tools/ship/bomberNarrowPasses.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-narrow-passes.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-24 (read once, `node tools/ship/bomberNarrowPasses.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. Each of its fights is the one the tool that flew it first flies. Twenty-nine sabotages went red by name and are in the gate's header; one got through the first time and has a check now. The record was committed unread, then read once.

**Valid: all 2048 fights.** No bomber fell. Five were rammed, all in FLYER5 head-on. Bombers shot down of 256 (survivors in brackets); 24 each way are asked from each start and 256 to 768 in all:

| fight | beam | behind | head-on | mixed | down of 1024 | fair? |
|---|---|---|---|---|---|---|
| **FLYER5** | 26 (230) | 81 (175) | 79 (172) | 63 (193) | **249** | **no** |
| **GBRAIN3** | **18** (238) | 145 (111) | 202 (54) | 110 (146) | 475 | **no** |

**THE READINGS:**
1. "Five of the fruit fly's are a fair fight": **NOT SHOWN.** 249 of 1024 down in all, 7 under the 256 asked.
2. "Three of the GPU Brain's are a fair fight": **NOT SHOWN.** 18 of 256 down from the beam, where 24 are asked.
3. **THE BEAM IS WHERE BOTH ARE THINNEST.**

**Together with the rounds before, 384 seeds a start:**

| fight | beam | behind | head-on | mixed | in all |
|---|---|---|---|---|---|
| **FLYER5** | 38 (9.9 %) | 120 (31 %) | 123 (32 %) | 96 (25 %) | 377 of 1536 (24.5 %) |
| **GBRAIN3** | 32 (8.3 %) | 225 (59 %) | 299 (78 %) | 168 (44 %) | 724 of 1536 (47 %) |

The rule asks for 9.4 % from each start and 25 % in all.

**What it means (per the meaning written first).**
- **1 and 2 are not shown:** neither fight is to be called fair. `docs/BOMBER-FIVE-TRAINERS.md` and `docs/BOMBER-SHIP-HANDS.md` stand corrected by this round, and each says so now. The two miss differently. FLYER5 is the bomber's fight from everywhere, by a little. GBRAIN3 is an even fight in all, and hopeless only from the beam.
- **The numbers stay,** five and three: the page has no better ones, and neither setting rested on this.
- **3 is shown:** the beam is the start to look at, if anybody wants these fights evener.
- Nothing on the page tells a visitor that either fight is fair. One line of its source does, a comment beside `GREEN_HANDS`, to be put right with the next change to the page (done 2026-12-24).

**The expectations were right on three of four.** Reading 1 (33) was expected to fail and did; reading 3 (96) and no arm unflyable (97) held; reading 2 failed at 65.
