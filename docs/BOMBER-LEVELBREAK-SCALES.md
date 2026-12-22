# The level break at scales 3 and 4 (backlog `bomber-levelbreak-scales`)

Keith, 2026-12-22: "Test scales 3 and 4", after `docs/BOMBER-SCALE2-LEVELBREAK.md`.

## What is known before this round

- **The scale-2 level-break round** (5201-5232). LEVEL BREAK climbs on break ticks within 3 m of the bomber's centre height (`tools/ship/bomberScale2LevelBreak.mjs` levelPilot). With the pitch gain:
  - it took the scale-2 rams from 4 to 0;
  - it brought down 30 of 32 by gunfire.
- **The pitch gain alone** brought down 32 of 32 with no ram:
  - at scale 3 (`docs/BOMBER-PITCHGAIN-REACH.md`, 4901-4932);
  - at scale 4 (`docs/BOMBER-SCALE4-PITCHGAIN2.md`, 4801-4832, and with `perfect` gunners in the reach round).
- At those scales its bombers come down about 15 s in, mostly on the first pass.
- **The climbing break at scale 4** (`docs/BOMBER-SCALE4-CLIMBBREAK.md`), with the sharp gains on every break tick, brought the rams back.
- So LEVEL BREAK could harm where the pitch gain already rams none. That is the question here: does adding it cost anything at scales 3 and 4?

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Four arms**, head-on LINE-UP-150, `regular` gunners, the slide, the jet class, the parts trigger, three fighters, 300 s, all with the pitch gain (the single-gain round's pilot), on the line-up arena:
- **PITCH-S3:** scale 3
- **PITCH-S3 LEVEL:** scale 3, LEVEL BREAK (`tools/ship/bomberScale2LevelBreak.mjs` levelPilot, imported)
- **PITCH-S4:** scale 4
- **PITCH-S4 LEVEL:** scale 4, LEVEL BREAK

**The fights.** Fresh seeds 5301-5332 (32, fresh in the bomber line). 128 fights.

**What is recorded:**
- every collision event a jet is in, with what it hit;
- the targets LEVEL BREAK changed;
- each jet's rounds per attack.

**Checks, not readings, per arm.** If either fails, that arm is VOID.
1. The scale-2 rounds' check: jet-bomber collisions equal the bombers rammed, within one.
2. The stern re-run's check: at least half the arm's jets fire in their first attack.

**THE READINGS (fixed now), each LEVEL arm against the PITCH arm of its scale:**
1. **Harm:** "**THE LEVEL BREAK ADDS RAMS**" if bombers rammed are at least 3 more. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-attack and re-attack rounds;
- jets lost to the gunners;
- jets collided;
- the median time to the bomber's loss.

**Expectations (written first):**

| expectation | S3 | S4 |
|---|---|---|
| reading 1, THE LEVEL BREAK ADDS RAMS | 15 | 15 |
| reading 2, GUNFIRE STILL WINS | 80 | 80 |
| reading 3, IT COSTS THE KILL | 10 | 10 |
| no arm VOID | 85 | |

The reason, written first:
- At scales 3 and 4 the pitch-gain jets mostly bring the bomber down before the break, so LEVEL BREAK should seldom act.
- These are guesses.

**What it will not say.**
- It covers head-on, `regular` gunners, two scales and the pitch gain.
- It changes no default.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberLevelBreakScales.mjs`. Its output, `brain/rig-results/bomber-levelbreak-scales.json`, is committed unread, then read once with `--read`.
