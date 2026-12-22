# What the scale-2 beam jets do before they die (backlog `bomber-beam-course`)

Keith, 2026-12-22: "Register course round", after `docs/BOMBER-BEAM-LOSS.md`.

## What is known before this round

- **At scale 2, from the beam** (`docs/BOMBER-BEAM-LOSS.md`), with the jet default:
  - 61 of the 80 jets shot down had never fired;
  - they died close behind the bomber (median 124 m, 36.5 degrees off the tail), mostly not breaking off;
  - half the deaths fell between 106 s and 124 s, against 19-23 s at scale 3, where the beam wins (29 of 32).
- **Read from the code:**
  - The jet guide's airspeed is held between 110 and 190 m/s (`brain/jetFight.mjs` GUIDE_JET `speedLimits`).
  - The bomber cruises at 43 m/s at scale 2 and 53 m/s at scale 3. So a jet behind the bomber closes at 57 m/s or more at either scale, and cannot hold station.
  - The guide breaks off inside 300 m when closing faster than 40 m/s, and the trigger reaches 650 m.
- What the jets do between the start and their deaths has not been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Two arms on `tools/ship/bomberDefaultFights.mjs`'s plain fight with the beam start: the jet default (`pitch-level-floor`), `regular` gunners, three fighters, 300 s.
- **BEAM-S2:** scale 2
- **BEAM-S3:** scale 3

**The fights.** Fresh seeds 6701-6732 (32, fresh in the bomber line). 64 fights.

**What is recorded, per jet, before each step while it and the bomber fly:**
- the range;
- the closing speed (positive when closing);
- whether its guide is breaking off (pursuit's `breaking`);
- when inside the trigger's 650 m and the jet has rounds: noseOf's miss in hit radii (`rel`) and whether the trigger would fire.

**Per jet, derived from that:**
- the time it first comes within 650 m;
- its **passes:** each time the range, having fallen below 300 m, turns from falling to rising.

**Check, not a reading, the stern rounds'.** At least **99%** of ticks where noseOf is computed must agree with the arena's own trigger (`craft.last.fire || craft.last.held`), per arm. If not, the round is VOID.

**THE READINGS (fixed now), on BEAM-S2, with BEAM-S3 for comparison:**
1. **Getting there:** "**THEY ARE LATE INTO RANGE**" if BEAM-S2's median jet first comes within 650 m after 60 s, and at least twice as late as BEAM-S3's. "**NOT SHOWN**" otherwise.
2. **Closing:** "**THEY CLOSE TOO FAST TO SHOOT**" if BEAM-S2's median closing speed on ticks inside 650 m is at least 40 m/s and at least 1.5 times BEAM-S3's. "**NOT SHOWN**" otherwise.
3. **Passes:** "**THEY MAKE PASS AFTER PASS**" if BEAM-S2's median jet makes at least 3 passes, and at least twice as many as BEAM-S3's median jet. "**NOT SHOWN**" otherwise.
4. **The gun line:** "**THE GUN LINE IS NEVER ON**" if BEAM-S2's median miss (`rel`) on ticks inside 650 m is at least twice BEAM-S3's. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down and jets lost;
- the median first time within 650 m;
- the median passes per jet;
- the median closing speed in range;
- the median miss in range;
- the share of in-range ticks breaking off;
- the trigger ticks;
- the time from a jet's first entry within 650 m to its death, for jets shot down.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THEY ARE LATE INTO RANGE | 45 |
| Reading 2, THEY CLOSE TOO FAST TO SHOOT | 30 |
| Reading 3, THEY MAKE PASS AFTER PASS | 50 |
| Reading 4, THE GUN LINE IS NEVER ON | 45 |
| Not VOID | 85 |

**What it will not say.**
- It describes the course, not which change would win the fight.
- It covers the beam start, the plain fight, `regular` gunners and the jet default.

**Cost:** 64 fights. The tool will be `tools/ship/bomberBeamCourse.mjs`. Its output, `brain/rig-results/bomber-beam-course.json`, is committed unread, then read once with `--read`.
