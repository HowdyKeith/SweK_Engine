# The page's default scale, measured for both fighter classes (backlog `bomber-default-scale`)

Keith, 2026-12-22: "lets do 1 through 5, as you suggested". This is round 3 of five.

## What is known before this round

- **The backlog entry `bomber-default-scale`:** the default scale stayed 2 after the faster fighter class came in. Jets reach the bomber at every scale; trainers never hit from astern. Which default to use is a decision, not a measurement. This round gives that decision its numbers. It does not make the decision.
- **Since then:**
  - the page offers a fighter-class box (trainer or jet);
  - the page's jets fly the new setup (`docs/BOMBER-PAGE-CONFIRM.md`);
  - the 1.15x radius default is scale 2's only.
- **The cost of moving the default:** re-fitting the model swap's hull box and the page gates' goldens. Scale 4 is the B-29's own span.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**The fight.** The page's fight at scales **2**, **3** and **4**, `regular` gunners, three fighters, starts `beam`, `stern`, `head-on` and `mixed`, for each class:
- **JET:** as the page builds it: the jet default, 300 s, no radius option (1.15x at scale 2, radii as they were at 3 and 4), then `JL.wrapPage` by each jet's start.
- **TRAINER:** as the page builds it: the trainer class, `BF.SECONDS` (90 s), no wrapping, `BF.build`'s default pilots.

24 arms.

**Seeds and size.** Fresh seeds 8701-8732. 768 fights.

**What is recorded, per fight:** the bomber's end and each fighter's end. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now). Counts are over the four starts, out of 128:**
- **"SCALE s SERVES BOTH"**, one reading for each scale s in 2, 3 and 4. It is shown if, at s, at least 12 JET bombers survive (the jet fight is two-sided) AND at least 4 TRAINER bombers are downed (the trainer fight is not hopeless). "**NOT SHOWN**" otherwise.
- **Reading 4:** "**THE JETS WIN AT EVERY SCALE**" if JET downs at least 64 of 128 at each of 2, 3 and 4. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- If scale 2 serves both, or no scale does, the numbers give no reason to move the default.
- If 3 or 4 serves both and 2 does not, that is a reason to move, against the re-fit cost. Keith's call either way.

**Also reported, per arm:** bombers down; fighters lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Scale 2 serves both | 15 |
| Scale 3 serves both | 30 |
| Scale 4 serves both | 30 |
| Reading 4 | 70 |
| No arm unflyable | 85 |

**What it will not say.**
- It does not say which scale a person would rather watch.
- It covers `regular` gunners only.
- The trainers fly `BF.build`'s default pilots, not every pilot in the page's box.

**Cost:** 768 fights. The tool will be `tools/ship/bomberDefaultScale.mjs`. Its output, `brain/rig-results/bomber-default-scale.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (`node tools/ship/bomberDefaultScale.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The sabotages all went red by name and are in the gate's header. The record was committed unread, then read. No arm was unflyable.

**A correction made after the read.** The tool counted every bomber not shot down as a survivor, so a bomber lost in a collision counted. The registration says "survive". The tool now counts only bombers still airborne at the end, with a gate row that goes red under the old count. The registered rule did not change. No reading changes here; jet survivors at 3 and 4 first printed as 7 and 23.

| scale | JET bombers downed of 128 (beam / behind / head-on / mixed) | JET survivors | TRAINER bombers downed of 128 | trainers lost of 384 |
|---|---|---|---|---|
| 2 | 113 (20 / 31 / 31 / 31) | 15 | **0** | 344 |
| 3 | 121 (29 / 32 / 29 / 31) | 3 (4 more rammed) | **0** | 107 |
| 4 | 105 (23 / 32 / 27 / 23) | 9 (14 more rammed) | **0** | 82 |

**THE READINGS:**
- **SCALE 2, 3 and 4 SERVES BOTH: NOT SHOWN at each.** No trainer downed a bomber at any scale. Scale 2 is the only one whose jet fight is two-sided.
- **4. THE JETS WIN AT EVERY SCALE:** shown.

**What it means (written first).** No scale serves both, so the numbers give no reason to move the default. Scale 2 stays. The trainer fight against regular gunners is hopeless at every scale, so scale is not what would fix it.

**Expectations:** 2, 3 and 4 serve both (15, 30, 30) none shown; reading 4 (70) shown; none unflyable (85) held.

**CORRECTION 2026-12-22 (`docs/BOMBER-TRAINER-240.md`):** the trainers here fly the PD autopilot, `BF.build`'s default, not the pilot bomber.html opens with, which is the fruit fly network trained to fight. So "the trainer fight against regular gunners is hopeless" holds for the autopilot; at scale 2 the page's own pilot, the fruit fly, downed 25 of 128 in a check. The trained pilots were not flown at scales 3 and 4, so "no scale serves both" is known for the autopilot only.

**Settled for the page 2026-12-22 (`docs/BOMBER-BIG-TRAINERS.md`):** the page's trained pilots, with the trim and 240 s, down 4 and 9 of 256 bombers (fruit fly) and 7 and 5 (GPU Brain) at scales 3 and 4, against 111 and 155 at 2. So no scale above 2 serves trainers on the page either, and the default stays 2.
