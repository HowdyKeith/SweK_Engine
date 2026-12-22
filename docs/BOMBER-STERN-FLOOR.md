# Whether the guide's altitude floor holds the nose up at scale 2 (backlog `bomber-stern-floor`)

Keith, 2026-12-22: "Register nose-up round", after `docs/BOMBER-STERN-PITCH.md`.

## What is known before this round

- **Astern at scale 2, the default jet's pitch error is a steady high offset** (`docs/BOMBER-STERN-PITCH.md`):
  - the median signed error is +0.0132 rad against an absolute 0.0134;
  - no crossings;
  - at scale 4 it sits slightly low (-0.0030).
  - The old jet has the same error (`docs/BOMBER-STERN-AIM-OLD.md`), so neither the level band nor the pitch gain is the cause.
- **Read from the code, not flown:**
  - The pursuit guide (`brain/dogfightTask.mjs` pursuit) asks the pilot for an ALTITUDE: the lead point's height, lowered by range x (angle of attack + boresight) under alphaTrim, and never below `minAltitude`.
  - The jet guide's `minAltitude` is 500.
  - The bomber cruises at 250 x the altitude law: 500 m at scale 2, 750 m at scale 3, 1000 m at scale 4.
  - So astern at scale 2 the ask the guide computes is below 500 whenever the jet is not above the bomber. The floor would then hold the jet level at the bomber's height with its gun angled up by angle of attack + boresight: nose high. At scale 4 the floor is 500 m below the fight.
- No fight has been flown on this idea, and no seed of this round has been looked at.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic with one change to the fight in one arm.** Two arms, both on `tools/ship/bomberDefaultFights.mjs`'s plain fight at **scale 2**: the default jet, the stern start, `regular` gunners, three fighters, 300 s.
- **BASE:** as it is.
- **FLOOR:** every jet's guide has `minAltitude` 250 instead of 500. Nothing else changes.

**The fights.** Fresh seeds 6301-6332 (32, fresh in the bomber line). 64 fights.

**What is recorded:**
- **Per tick, on the pitch round's ticks** (a jet and the bomber fly, the jet has rounds, is in its trigger range and is closing; before the step):
  - noseOf's signed pitch error;
  - whether the trigger would fire;
  - the range;
  - **whether the floor holds the ask:** the guide is not breaking off, and the altitude pursuit computes before the floor (aimZ) is below that jet's `minAltitude`.
- **Per fight:**
  - the bomber's status;
  - each jet's end status (airborne, or lost, with how).

**Check, not a reading, the pitch round's.** At least **99%** of recorded ticks per arm must agree with the arena's own trigger (`craft.last.fire || craft.last.held`). If not, the round is VOID.

**THE READINGS (fixed now):**
1. **The clamp:** "**THE FLOOR HOLDS THE ASK**" if the floor holds the ask on at least half of BASE's recorded ticks. "**NOT SHOWN**" otherwise.
2. **The nose:** "**THE NOSE COMES DOWN**" if both of these hold. "**NOT SHOWN**" otherwise.
   - BASE's median signed pitch error is above 0 (high).
   - FLOOR's is at most half BASE's.
3. **The bombers:** "**MORE BOMBERS GO DOWN**" if FLOOR downs at least 4 more of its 32 bombers than BASE. "**NOT SHOWN**" otherwise.
4. **The cost:** "**THE LOWER FLOOR COSTS JETS**" if FLOOR loses at least 5 more of its 96 jets than BASE. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- the median absolute pitch error;
- the error within 300 m and beyond 450 m;
- the trigger ticks;
- the median range;
- jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE FLOOR HOLDS THE ASK | 80 |
| Reading 2, THE NOSE COMES DOWN | 70 |
| Reading 3, MORE BOMBERS GO DOWN | 55 |
| Reading 4, THE LOWER FLOOR COSTS JETS | 25 |
| Not VOID | 85 |

**What it will not say.**
- It tests the floor at one value (250) at one scale. It does not choose the floor the default should use.
- If reading 2 is not shown, the cause is still open. This round does not test the pilot's height loop or alphaTrim's arithmetic.
- It covers the stern start, `regular` gunners and the default jet.

**Cost:** 64 fights. The tool will be `tools/ship/bomberSternFloor.mjs`. Its output, `brain/rig-results/bomber-stern-floor.json`, is committed unread, then read once with `--read`.
