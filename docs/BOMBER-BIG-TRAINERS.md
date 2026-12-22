# The page's trainers against bigger bombers (backlog `bomber-big-trainers`)

Keith, 2026-12-22: collisions first, then "Bigger bombers. I haven't flown the fruit fly with trim at scales 3 and 4." This is the second of the two.

## What is known before this round

- **`docs/BOMBER-DEFAULT-SCALE.md` found no scale that serves both fighter classes,** because trainers downed 0 of 128 bombers at scales 2, 3 and 4. Those trainers were flown by the autopilot, with the old aim, for 90 s. The page's pilots are trained ones, with the trim, for 240 s. So that finding does not speak for the page.
- **At scale 2 the page's trainers win about four fights in ten** (113 of 256 in `docs/BOMBER-SMALL-LEAD.md`).
- **A bigger bomber is faster and an easier target.** It cruises at about 30 x sqrt(scale) m/s plus 2 %: 43 at scale 2, 53 at 3, 61 at 4. A trainer tops out near 53 m/s level. So at 4 it cannot catch the bomber from behind, and at 3 only just or not at all.
- **Jets win at every scale** (113, 121 and 105 of 128 bombers down at 2, 3 and 4 in the default scale round).
- **No fight of this round's kind has been flown at scale 3 or 4,** and no practice seeds were used to set it up.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight as it is at registration (three trainers, the trim, `regular` gunners, 240 s) from `beam`, `stern`, `head-on` and `mixed`, at scales **2**, **3** and **4**, for two pilots: **FLY** (the fruit fly trained to fight, the page's opening pilot) and **GPU** (the GPU Brain trained to fight).

**Seeds and size.** Fresh seeds 9901-9964 (64). 24 arms, 1536 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. "**THE PAGE'S TRAINERS CAN WIN AT s**", one reading each for s = 3 and 4, if FLY downs at least 24 of 256 bombers there. "**NOT SHOWN**" otherwise.
2. "**THE GPU BRAIN CAN WIN AT s**", the same for GPU.
3. "**SCALE 2 IS THE EVENEST**" if FLY's bombers down at scale 2 are closer to 128 of 256 than at 3 and at 4. "**SCALE s IS THE EVENEST**" otherwise.
4. "**FROM BEHIND IS LOST AT 4**" if FLY downs at most 2 of 64 bombers from behind at scale 4. "**NOT SHOWN**" otherwise.
5. "**A SCALE ABOVE 2 SERVES THE PAGE: <scales>**", naming s = 3 or 4 where FLY has at least 6 of 64 down and 6 surviving from each of the beam, behind and mixed starts and between 64 and 192 of 256 down in all. "**NO SCALE ABOVE 2 SERVES THE PAGE**" if neither does.

**What the readings mean (written now):**
- **3 says scale 2 and 5 names none:** the default scale stays 2, now on the page's own pilots.
- **5 names a scale:** the page could offer a bigger bomber to trainers as well as jets. Moving the default, or adding a scale box, is Keith's call, with the re-fit cost the default scale round names.
- **1 shown and 5 not:** trainers can win there, but not from every start.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 at 3 | 45 |
| Reading 1 at 4 | 25 |
| Reading 2 at 3 | 65 |
| Reading 2 at 4 | 45 |
| Reading 3, scale 2 | 85 |
| Reading 4 | 90 |
| Reading 5 names none | 88 |
| No arm unflyable | 85 |

**What it will not say.** It covers `regular` gunners and radii as they are for trainers at every scale. Jets are not flown.

**Cost:** 1536 fights. The tool will be `tools/ship/bomberBigTrainers.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-big-trainers.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberBigTrainers.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, neither pilot downed a bomber at scale 3 or 4. Ten sabotages went red by name and are in the gate's header, with one planted-reading error fixed before them. The record was committed unread, then read once.

**Valid: all 1536 fights.** No arm was unflyable.

Bombers shot down of 64:

| pilot, scale | beam | behind | head-on | mixed | down of 256 | survived | trainers shot down of 768 |
|---|---|---|---|---|---|---|---|
| **fruit fly, 2 (the page)** | 23 | 47 | 4 | 37 | **111** | 145 | 489 |
| fruit fly, 3 | 0 | 0 | 3 | 1 | **4** | 251 | 138 |
| fruit fly, 4 | 0 | 0 | 9 | 0 | **9** | 246 | 92 |
| GPU Brain, 2 | 11 | 50 | 51 | 43 | 155 | 101 | 432 |
| GPU Brain, 3 | 2 | 1 | 3 | 1 | 7 | 249 | 137 |
| GPU Brain, 4 | 0 | 0 | 5 | 0 | 5 | 251 | 86 |

One bomber was rammed at each of 3 and 4, by the fruit fly head-on.

**THE READINGS:**
1. **NOT SHOWN at 3 (4 down) or 4 (9 down):** the page's trainers cannot win there. 24 of 256 were needed.
2. **NOT SHOWN at 3 (7) or 4 (5):** nor can the GPU Brain.
3. **SCALE 2 IS THE EVENEST:** 111 of 256, against 4 and 9.
4. **FROM BEHIND IS LOST AT 4:** 0 of 64.
5. **NO SCALE ABOVE 2 SERVES THE PAGE.**

**What it means (per the meaning written first).**
- **The default scale stays 2,** now on the page's own pilots, aim and length. The default scale round's finding was the autopilot's; for scales 3 and 4 it holds for the trained pilots as well.
- **They cannot get to it.** Far fewer trainers are shot down than at scale 2, though the gunners are as good: most fly on out of reach. From behind and from the beam a trainer has to catch a bomber as fast as itself (53 m/s at 3) or faster (61 at 4).
- **Head-on is the one start with anything in it,** 9 of 64 for the fruit fly at 4, because there the bomber does the closing. It is one pass, at a bigger target.
- **A bigger bomber is a jet's target.** Jets won at every scale in the default scale round.

**Expectations against the outcome:**
- Reading 1 at 3 (45) and 4 (25): not shown.
- Reading 2 at 3 (65) and 4 (45): not shown.
- Reading 3, scale 2 (85): yes.
- Reading 4 (90): shown.
- Reading 5 names none (88): yes.
- No arm unflyable (85): held.
