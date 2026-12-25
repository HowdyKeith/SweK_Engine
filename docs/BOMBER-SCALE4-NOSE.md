# Why the sharp first pass does not fire (backlog `bomber-scale4-nose`)

Keith, 2026-12-21: "Register that round", after `docs/BOMBER-SCALE4-SHARP.md`.

## What is known before this round

- **The sharp-gains round** (kAltVs 1.0 and kVsPitch 0.36 in place of the fighting gains, LINE-UP-150 at scale 4, seeds 3401-3432):
  - The rams fell from 7 to 0, and the bombers brought down from 32 to 17.
  - First-pass fire fell from 1,402 rounds to 133. Its re-attacks fired about 1,700 rounds against 530.
  - Why the first pass stopped firing was not measured.
- **The trigger** (`brain/dogfightTask.mjs` fireControlParts, the parts trigger, on in every fight):
  - It fires only within MAX_RANGE (450 m) and with rounds left.
  - It fires when some part's predicted miss, along the gun line from the muzzle at that part's time of flight, is within FIRE_TOLERANCE (1) times that part's radius.
  - So a first pass that does not fire either never comes within 450 m with rounds left, or its gun line is off every part while it is. Being off means pitched above or below, or yawed to the side.
- Nothing about this question has been flown or looked at since the sharp round was read.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**CORRECTION, 2026-12-21, after the registration and before any fight of the round (only seed 15, not a round seed, was flown to try the code):**
- The jets' trigger range is **650 m**, not 450 m. 450 m is the default GUIDE's MAX_RANGE; the jet class flies its own guide, with maxRange 650 m and fireTolerance 1 (read off the arena's crafts).
- So every "450 m" below means **the jet's own trigger range, 650 m**. The recorder reads it from each craft's own guide, as the trigger does.
- Without this correction, the agreement check would compare the recorder against shots fired from 450 to 650 m that it never looked at.
- Nothing else changes: the arms, seeds, check, readings and expectations are the same.

**A diagnostic. NO CHANGE TO THE FIGHT.** There are two arms, the sharp round's own arenas imported from `tools/ship/bomberScale4Sharp.mjs` armArena:
- **BASE**
- **SHARP**

**The fights.** Fresh seeds 3501-3532 (32, fresh in the bomber line). 64 fights.

**What is recorded:**
- **Which ticks.** Each jet's FIRST attack (the line-up wrapper's attack count is 1 and its mode is "attack"), on every tick where the jet and the bomber are both airborne, the jet has rounds, and the range is within 450 m. Each is recorded before the arena steps, with the arena's own part centres, muzzle and aim solution.
- **On each tick, for the part with the smallest relative miss:**
  - the relative miss (miss over part radius);
  - the gun line's **pitch error**: its elevation minus the aim solution's, in radians, positive meaning the nose is high;
  - its **yaw error**: the azimuth difference, wrapped, times the cosine of the solution's elevation;
  - whether the trigger would fire.
- **Per jet's first attack:**
  - whether it came within 450 m with rounds;
  - the ticks in range;
  - the smallest relative miss, with its pitch and yaw errors;
  - the trigger ticks.

**Check, not a reading.** The recorder must agree with the arena. In each arm, for at least 90% of the jets' first attacks, "the recorder saw a trigger tick" must equal "the arena counted first-attack rounds fired" (`firedPerAttack[0] > 0`). If not, the round is VOID.

**THE READINGS (fixed now), SHARP against BASE on the same seeds:**
1. **Range:** "**IT NEVER GETS IN RANGE**" if SHARP's first attacks that come within 450 m with rounds are fewer than half of BASE's. "**NOT SHOWN**" otherwise.
2. **Pitch:** "**THE NOSE IS OFF IN PITCH**" if, over every in-range first-attack tick, SHARP's median absolute pitch error meets both conditions below. "**NOT SHOWN**" otherwise.
   - It is at least twice BASE's.
   - It is at least twice SHARP's own median absolute yaw error.
3. **Yaw:** "**THE NOSE IS OFF SIDEWAYS**", the same test with yaw and pitch exchanged. "**NOT SHOWN**" otherwise.

**Also reported:**
- the median signed pitch error (nose high or nose low);
- the median smallest relative miss;
- the trigger ticks per arm;
- the median range at the smallest miss.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT NEVER GETS IN RANGE | 15 |
| Reading 2, THE NOSE IS OFF IN PITCH | 55 |
| Reading 3, THE NOSE IS OFF SIDEWAYS | 20 |
| Not VOID | 70 |

The reason for the pitch weight, written first: the sharper loop puts three times the pitch on the same height error. A nose that pitches to chase height is a nose that leaves the gun line. This is a guess, not a measurement.

**What it will not say.**
- It covers the first attack only, head-on at scale 4, with these two gain sets.
- It names where the gun line is, not which loop put it there.
- It changes nothing in the autopilot.

**Cost:** 64 fights, under a minute. The tool will be `tools/ship/bomberScale4Nose.mjs`. Its output, `brain/rig-results/bomber-scale4-nose.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-21 (the record was committed unread, then read once): VOID

**The check failed, so every reading is VOID.** The recorder agreed with the arena on 92 of BASE's 96 first attacks, but only on **80 of SHARP's 96**, short of the 87 needed (90%).

**Why it failed.** I looked at the 20 disagreements after the read to explain the VOID. Nothing was changed.
- In all 20, the recorder saw a trigger tick but the arena counted no rounds.
- 19 of them are first attacks with **one or two trigger ticks**. The gun banks a fraction of a round per tick (flightGuns' fire: rate times dt), so a trigger held for one tick can fire nothing.
- The 20th (BASE, 21 ticks, 0 rounds) fits fire held for a friendly in the line, which the arena checks after the trigger.
- So the check was too strict for a trigger that fires in fractions. That flaw is in the registration, not the fight. Readings are not changed after a read, so the round stays VOID.

**Seen while explaining the VOID, said plainly and not a reading:**

| arm | median abs pitch error | median abs yaw error | trigger ticks | in-range ticks |
|---|---|---|---|---|
| BASE | 0.063 rad | 0.040 rad | 2,662 | 14,585 |
| SHARP | 0.080 rad | **0.78 rad** | 306 | 19,037 |

- 86 of SHARP's 96 first attacks have a median yaw error above 0.3 rad, against 41 of BASE's.
- The window opens at 650 m, while the jet may still be turning in. So these medians mix the turn-in with the pass itself.
- What it suggests is that SHARP's nose is off **sideways**, not in pitch, against this round's 55-weight guess. It is not a reading.

**Expectations:** "not VOID" (weight 70) did not come true; the other three are unread.

**What a re-run would need, registered first on fresh seeds:**
- The check compares, tick by tick, the recorder's trigger with the arena's own trigger decision before the friendly hold (`craft.last.fire || craft.last.held`), not rounds fired.
- The window is the last part of the pass, so the turn-in is not counted.
