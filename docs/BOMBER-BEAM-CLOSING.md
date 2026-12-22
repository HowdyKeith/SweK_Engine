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
