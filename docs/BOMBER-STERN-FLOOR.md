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

## RESULT (read 2026-12-22)

**Valid.** Every checked tick agrees with the arena's own decision: 20,581 of 20,581 in BASE and 13,256 of 13,256 in FLOOR. The tools and gate went in as `01de349`. The record went in unread as `9974dce`, then I read it once.

| scale 2, astern | BASE (floor 500) | FLOOR (floor 250) |
|---|---|---|
| bombers down | 9 of 32 | **26 of 32** |
| jets lost (of 96) | 70 (66 shot down, 4 collisions) | **21** (17 shot down, 4 collisions) |
| recorded ticks where the floor holds the ask | **63.6%** | 0% |
| median signed pitch error (rad) | +0.0177 (high) | **-0.0040** (slightly low) |
| median absolute pitch error (rad) | 0.0177 | 0.0048 |
| within 300 m | 0.151 | 0.283 |
| beyond 450 m | 0.0076 | 0.0045 |
| trigger ticks | 2,771 of 20,581 (13%) | 4,309 of 13,256 (33%) |
| median range (m) | 383 | 444 |

**Readings:**
1. **THE FLOOR HOLDS THE ASK.** On 64% of BASE's closing in-range ticks, the guide's altitude ask was below 500 m and the floor replaced it.
2. **THE NOSE COMES DOWN.** With the floor at 250, the nose goes from +0.0177 to -0.0040. That is the same small low offset as scale 4 in the pitch round (-0.0030), and the absolute error falls to 0.0048 against scale 4's 0.0035.
3. **MORE BOMBERS GO DOWN:** 26 against 9.
4. **NOT SHOWN.** The lower floor did not cost jets; it saved them: 21 lost against 70. No jet hit the ground in either arm. Every loss was to the gunners or a collision.

**Said plainly:**
- **This is the cause of the scale-2 stern aim fault.** The bomber cruises at 500 m at scale 2, exactly the jet guide's `minAltitude`. The guide's aim ask sits just below that, so the floor held the jet level at the bomber's height with its gun angled up.
- **The fix is one number, but this round did not choose it.** It tested 250 at scale 2 only. It did not test scales 3 and 4 (where the floor never bites, so nothing should change), head-on, beam, the line-up of bomber.html, or the old jet. Changing the default is a separate decision.
- **Close in, FLOOR's error is larger** (0.283 against 0.151 within 300 m), but those ticks are few. FLOOR's jets kill sooner and spend less time close (median range 444 m against 383 m).
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It showed the clamp (58%) and the nose coming down (-0.0053 against +0.0195), but no bomber went down in either arm. It is not a round seed.
- **Every earlier scale-2 jet round flew with this floor in place,** the pitch-gain, level-break, spacing, rams and stern rounds included. Their scale-2 numbers carry it.
