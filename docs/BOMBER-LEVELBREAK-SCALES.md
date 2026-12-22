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

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seeds 15 and 22 (not round seeds) were flown while the tool was written. On 15, LEVEL BREAK never acted. On 22 it acted (21 and 19 targets) and changed no outcome. That was said in the tools' commit before the round was flown.

**The checks passed in all four arms:** no bomber was rammed, and every arm's jets fired in their first attack (91-94 of 96).

| arm | shot down | rammed | jets in jet-jet collisions | first attack fired | re-attack fired | targets LEVEL changed | jets lost | median time to the bomber's loss |
|---|---|---|---|---|---|---|---|---|
| PITCH-S3 | 31 | 0 | 4 | 2,053 | 100 | -- | 0 | 15.4 s |
| PITCH-S3 LEVEL | 31 | 0 | 6 | 2,015 | 114 | 557 | 0 | 15.4 s |
| PITCH-S4 | 32 | 0 | 2 | 2,107 | 77 | -- | 0 | 14.7 s |
| PITCH-S4 LEVEL | 32 | 0 | 2 | 2,071 | 92 | 480 | 0 | 14.7 s |

**The readings:**
- **S3:** harm NOT SHOWN (0 rams against 0); GUNFIRE STILL WINS (31); the cost NOT SHOWN (31 against 31).
- **S4:** harm NOT SHOWN (0 against 0); GUNFIRE STILL WINS (32); the cost NOT SHOWN (32 against 32).
- No arm is VOID.

**Expectations:**
- Came true: reading 2 at both scales (weights 80, 80); no VOID (85).
- Did not: reading 1 at either scale (15, 15) and reading 3 at either scale (10, 10). Those were the outcomes expected *not* to happen, and they did not.

**What it shows.**
- **At scales 3 and 4, LEVEL BREAK costs nothing:**
  - the same bombers down;
  - no rams;
  - the same median time;
  - first-pass fire within 2%.
- It acted on 480-557 ticks per arm and changed no outcome. The pitch-gain jets bring the bomber down before the break matters.
- **With the scale-2 round, pitch gain plus LEVEL BREAK has now been flown head-on at scales 2, 3 and 4.** It brought down 30, 31 and 32 of 32 by gunfire, with no ram on the bomber and no jet lost.
- Jet-jet collisions remain: 6, 6 and 2 jets of 96.

**Not measured, said plainly:**
- LEVEL BREAK astern, or with `perfect` gunners.
- Jet-jet collisions, which remain at a few per 96 jets and vary between seed sets.

The default is not changed: that is Keith's decision.
