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

## RESULT (read 2026-12-22)

**Valid.** Both arms flew 32 fights. The tools and gate went in as `65b712b`. The record went in unread as `e955545`, then I read it once.

| beam start | BEAM-S2 | BEAM-S3 |
|---|---|---|
| bombers down | 1 of 32 | 29 of 32 |
| jets lost (of 96) | 94 (80 shot down, 14 collisions) | 45 (39 shot down, 6 collisions) |
| shot down while breaking off | 19 of 80 | 0 of 39 |
| shot down never having fired | **61 of 80** | 33 of 39 |
| median time per jet inside 450 m without firing | 12.5 s | 7.6 s |
| median aspect at death | 36.5 degrees (rear quarter) | 66 degrees |
| median range at death | 124 m | 178 m |
| median time of death | **120 s** | 21 s |
| share of in-gun-range ticks breaking off | 35% | 22% |
| trigger ticks | 1,134 | 3,956 |

**Readings:**
1. **NOT SHOWN.** Only 19 of the 80 jets shot down were breaking off when they died.
2. **THEY DIE BEFORE THEY SHOOT.** 61 of the 80 had never fired.
3. **NOT SHOWN.** 12.5 s inside the guns without firing is 1.65 times scale 3's 7.6 s, short of twice.
4. **NOT SHOWN.** The median aspect at death is 36.5 degrees. The guns get them from the rear quarter, not the side.

**Also described from the same record, after the reading (not registered):** when the scale-2 jets die. Half of the 80 deaths fall between 106 s and 124 s (10th to 90th percentile: 22 s to 124 s). At scale 3 they fall between 19 s and 23 s. In the 24 scale-2 fights with two or more deaths, the median spread between the first and last is 23 s, against 4 s at scale 3.

**Said plainly:**
- **The scale-2 beam jets die late, close behind the bomber, without having fired.** Most deaths come about two minutes in, at about 120 m, 30-40 degrees off the tail, and not while breaking off.
- **Dying before firing is not special to scale 2.** At scale 3, 33 of the 39 jets shot down had not fired either. The difference is that at scale 3 the other jets kill the bomber within about 20 s.
- **What the scale-2 jets do in the two minutes before they die was not measured.** Neither was why a jet 120 m behind the bomber does not fire. The deaths clustering near 120 s points at something in the fight's course (the approach from the side, the re-attacks, or the line the jets settle on). The next round should look at that course.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It showed the same pattern: three deaths at 121-123 s, close in, none having fired. It is not a round seed.
