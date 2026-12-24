# Why the scale-2 beam jets close so fast (backlog `bomber-beam-closing`)

Keith, 2026-12-22: "Register closing round", after `docs/BOMBER-BEAM-COURSE.md`.

## What is known before this round

- **From the beam, inside 650 m** (`docs/BOMBER-BEAM-COURSE.md`), with the jet default:
  - the scale-2 jets close at a median 64 m/s, against 27 m/s at scale 3;
  - both arrive at about 10 s and make one pass;
  - at scale 2 they then die a median 111 s after arriving, against 9 s at scale 3.
- **Read from the code:**
  - The guide asks an airspeed of the bomber's speed + 0.04 x (range - 300 m), held between 110 and 190 m/s (`brain/dogfightTask.mjs` pursuit, `brain/jetFight.mjs` GUIDE_JET). Inside 650 m that is always the 110 m/s floor at both scales.
  - The bomber cruises at 43 m/s at scale 2 and 53 m/s at scale 3. A jet at 110 m/s flying straight at the bomber's tail would close at about 67 m/s at scale 2 and 57 at scale 3.
  - So 64 m/s at scale 2 looks like a straight run in at the speed floor, and 27 at scale 3 like a jet flying across the line of sight. That reading of the numbers has not been measured.
- **The closing speed splits exactly** into the jet's velocity along the line of sight minus the bomber's.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Two arms on `tools/ship/bomberDefaultFights.mjs`'s plain fight with the beam start: the jet default (`pitch-level-floor`), `regular` gunners, three fighters, 300 s.
- **BEAM-S2:** scale 2
- **BEAM-S3:** scale 3

**The fights.** Fresh seeds 6801-6832 (32, fresh in the bomber line). 64 fights.

**What is recorded,** on every tick where a jet and the bomber fly and the jet is inside 650 m, before the step:
- the jet's speed;
- the jet's velocity along the line of sight to the bomber, and the bomber's;
- the angle between the jet's velocity and the line of sight;
- after the step, the airspeed the arena asked of the jet that tick (`craft.last.target.airspeed`, the arena's own).

**Check, not a reading.** On at least **99%** of recorded ticks per arm, the jet's along-sight velocity minus the bomber's must equal the closing speed (`tools/ship/bomberScale4Nose2.mjs` closingOf) to within 1e-6 m/s. If not, the round is VOID.

**THE READINGS (fixed now), on BEAM-S2, with BEAM-S3 for comparison:**
1. **Speed:** "**THEY FLY FASTER THAN ASKED**" if BEAM-S2's median of (the jet's speed - the asked airspeed) is at least 15 m/s. "**NOT SHOWN**" otherwise.
2. **Line:** "**THEY FLY STRAIGHT AT IT**" if BEAM-S2's median angle between the jet's velocity and the line of sight is at most 0.3 rad, and at most half BEAM-S3's. "**NOT SHOWN**" otherwise.
3. **The floor:** "**THE SPEED FLOOR IS ALL IT ASKS**" if the asked airspeed is the guide's 110 m/s floor (to within 0.01 m/s) on at least 80% of BEAM-S2's recorded ticks. "**NOT SHOWN**" otherwise.
4. **Which part:** "**IT IS THE JET'S LINE, NOT THE BOMBER'S**" if the scale-2 minus scale-3 gap in median along-sight velocity is at least three times as large for the jet as for the bomber (sizes compared). "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- the median jet speed;
- the median asked airspeed;
- the median along-sight velocity of the jet and of the bomber;
- the median angle;
- the median closing speed.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THEY FLY FASTER THAN ASKED | 35 |
| Reading 2, THEY FLY STRAIGHT AT IT | 60 |
| Reading 3, THE SPEED FLOOR IS ALL IT ASKS | 75 |
| Reading 4, IT IS THE JET'S LINE, NOT THE BOMBER'S | 65 |
| Not VOID | 90 |

**What it will not say.**
- It explains the closing speed on in-range ticks. It does not test a change: a lower speed floor or a different approach line would be a later round.
- It covers the beam start, the plain fight, `regular` gunners and the jet default.

**Cost:** 64 fights. The tool will be `tools/ship/bomberBeamClosing.mjs`. Its output, `brain/rig-results/bomber-beam-closing.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid.** Both arms flew 32 fights. On every recorded tick, the jet's along-sight velocity minus the bomber's equals closingOf (55,094 of 55,094 at scale 2, 49,178 of 49,178 at scale 3). That is the expected arithmetic identity, so the check confirms the bookkeeping rather than the physics. The tools and gate went in as `e010a01`. The record went in unread as `55340bf`, then I read it once.

| inside 650 m, beam start | BEAM-S2 | BEAM-S3 |
|---|---|---|
| bombers down | 2 of 32 | 30 of 32 |
| median jet speed | 111.6 m/s | 114.8 m/s |
| median asked airspeed | 110 m/s | 110 m/s |
| median (speed - asked) | 1.6 m/s | 4.8 m/s |
| ticks asked at the 110 m/s floor | **100%** | 100% |
| median angle, jet velocity to line of sight | **0.335 rad (19 degrees)** | 1.084 rad (62 degrees) |
| median jet velocity along the line of sight | **106.4 m/s** | 55.2 m/s |
| median bomber velocity along the line of sight | 27.6 m/s | 30.4 m/s |
| median closing speed | 64.2 m/s | 15.3 m/s |

**Readings:**
1. **NOT SHOWN.** The jets fly at what they are asked, within 2 m/s at scale 2.
2. **NOT SHOWN.** The scale-2 jets fly 0.335 rad off the line of sight. That is under half of scale 3's 1.084, but over the registered 0.3 rad bar, so the reading is not shown.
3. **THE SPEED FLOOR IS ALL IT ASKS.** Inside 650 m the arena asked the 110 m/s floor on every recorded tick, at both scales.
4. **IT IS THE JET'S LINE, NOT THE BOMBER'S.** Between the scales the jet's along-sight velocity differs by 51.2 m/s and the bomber's by 2.8, so the gap is about eighteen times as large for the jet.

**Said plainly:**
- **The scale-2 jets close fast because they fly much more nearly at the bomber.** Their speed is the same 110 m/s floor as at scale 3. At scale 2 they come in about 19 degrees off the line of sight, so nearly all of that speed points at the bomber. At scale 3 they come in about 62 degrees off it, mostly across it.
- **Reading 2 missed by its absolute bar.** The angle is a third of scale 3's, but 0.335 rad is not under 0.3. I am not changing the reading after the fact.
- **The floor is all the guide asks at both scales,** so the floor alone does not tell the scales apart. Combined with a straight line, though, it fixes the scale-2 closing at about 110 - 43 = 67 m/s. A jet flying straight at the bomber cannot close more slowly than that.
- **Why the scale-2 jets end up on a straighter line was not measured.** Nor was whether a lower speed floor, or an approach that keeps more angle, would let them shoot. Either would be a round that changes the fight.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
