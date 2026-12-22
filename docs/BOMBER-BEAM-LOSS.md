# How the scale-2 beam jets die (backlog `bomber-beam-loss`)

Keith, 2026-12-22: "Register beam round", after `docs/BOMBER-BANK-TRIM.md`.

## What is known before this round

- **At scale 2, the beam start loses** with the jet default (`pitch-level-floor`):
  - 2 of 32 bombers down in the floor check, and 1-2 in the bank-trim round;
  - 93-95 of 96 jets lost, about 80 of them shot down by the gunners;
  - the trigger fires on about 4% of closing in-range ticks.
  - A better nose (the bank trim) did not change that.
- **At scale 3, the same start wins:** 31 of 32 down, 41 jets lost (floor check). At scale 4: 21 down, 71 lost.
- **The beam start** (`brain/bomberFight.mjs`): each jet starts 500-700 m (x 3.1 for the jet class) to one side and 0-200 m (x 3.1) behind the bomber's centre, nose at the bomber.
- **The gunners** reach 450 m (`physics/mechanics/gunSeats.mjs` handGunner, `maxRange` 450). The jet's trigger reaches 650 m. Its guide breaks off inside 300 m when closing faster than 40 m/s.
- Where, when and doing what the scale-2 beam jets are shot down has not been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Two arms on `tools/ship/bomberDefaultFights.mjs`'s plain fight with the beam start: the jet default (`pitch-level-floor`), `regular` gunners, three fighters, 300 s.
- **BEAM-S2:** scale 2
- **BEAM-S3:** scale 3

**The fights.** Fresh seeds 6601-6632 (32, fresh in the bomber line). 64 fights.

**What is recorded, per jet, before each step while the jet and the bomber fly:**
- the range to the bomber, and whether it is inside the gunners' 450 m;
- whether the jet's guide is breaking off (pursuit's `breaking`, with the jet's own guide);
- whether the jet's trigger fires (the arena's `craft.last.fire`, read after the step);
- the jet's aspect: the angle between the bomber's tail (its velocity reversed) and the line from the bomber to the jet. 0 degrees is dead astern, 90 abeam, 180 dead ahead.

**At a jet's death** (its status becomes `destroyed` in a step), the round keeps that step's pre-step record: range, aspect, breaking. It also keeps whether the jet had ever fired before it.

**No check is needed:** everything is read from the arena's own state and decisions, not predicted.

**THE READINGS (fixed now), on BEAM-S2, with BEAM-S3 for comparison:**
1. **Breaking:** "**THEY DIE BREAKING AWAY**" if at least half of BEAM-S2's jets shot down were breaking off at their death. "**NOT SHOWN**" otherwise.
2. **Shots:** "**THEY DIE BEFORE THEY SHOOT**" if at least half of BEAM-S2's jets shot down had never fired. "**NOT SHOWN**" otherwise.
3. **Time in the guns:** "**THEY SIT IN THE GUNS LONGER**" if BEAM-S2's median time per jet inside 450 m of the bomber without firing is at least twice BEAM-S3's. "**NOT SHOWN**" otherwise.
4. **Side:** "**THE GUNS GET THEM FROM THE SIDE**" if the median aspect at death of BEAM-S2's jets shot down is 60 degrees or more. "**NOT SHOWN**" otherwise.

**Also reported, per arm:**
- bombers down;
- jets lost, by how;
- the median time of death;
- the median range at death;
- the share of in-gunner-range ticks spent breaking off;
- the trigger ticks.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THEY DIE BREAKING AWAY | 45 |
| Reading 2, THEY DIE BEFORE THEY SHOOT | 40 |
| Reading 3, THEY SIT IN THE GUNS LONGER | 55 |
| Reading 4, THE GUNS GET THEM FROM THE SIDE | 50 |

**What it will not say.**
- It describes how the jets die, not which change would stop it.
- It covers the beam start, the plain fight (not the page's line-up), `regular` gunners and the jet default.

**Cost:** 64 fights. The tool will be `tools/ship/bomberBeamLoss.mjs`. Its output, `brain/rig-results/bomber-beam-loss.json`, is committed unread, then read once with `--read`.
