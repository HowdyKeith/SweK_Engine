# The page's new jet setup at scales 3 and 4 (backlog `bomber-page-scales`)

Keith, 2026-12-22: "lets do 1 through 5, as you suggested". This is round 1 of five.

## What is known before this round

- **The new setup was measured at scale 2 only** (`docs/BOMBER-PAGE-CONFIRM.md`). The beam went 1 -> 23 of 32, and 118 of 128 bombers were downed in all.
- **The 1.15x radius default is scale 2's only** (`BF.DEFAULT_RADIUS_SCALE = { 2: 1.15 }`). At scales 3 and 4 a jet fight built with no radius option has radii as they were.
- **bomber.html has no scale picker today.** It builds at `BM.DEFAULT_SCALE` (2). So this round says what the page would do if the default scale moved (round 3, `bomber-default-scale`), not what it does now.
- **At scale 2, wrapPage without the radius did not win the beam** (`docs/BOMBER-PAGE-BEAMFIX.md`, FIX-1.0: 0 of 32).

## REGISTERED 2026-12-22, before its code and before any fight is flown

**The fight.** The page's jet fight at scales **3** and **4**: the jet default, 300 s, `regular` gunners, three fighters, starts `beam`, `stern`, `head-on` and `mixed`. Each scale and start gets three arms:
- **OLD:** `bomberRadiusScale` null, then `JL.wrapJets`.
- **NEW:** `BF.build` with no radius option (so radii as they were at these scales), then `JL.wrapPage` by each jet's start. This is what the page would build at that scale.
- **NEW-1.15:** as NEW, with `bomberRadiusScale` 1.15.

**Seeds and size.** Fresh seeds 8501-8532. 24 arms, 768 fights.

**What is recorded, per fight:** the bomber's end and each jet's end. The height round's unflyable-arm rule applies.

**THE READINGS, for each scale s in 3 and 4 (eight readings, fixed now):**
1. "**THE NEW PAGE WINS MORE BEAMS AT s**" if beam NEW downs at least 8 more of its 32 bombers than beam OLD.
2. "**THE RADIUS IS NEEDED AT s**" if beam NEW-1.15 downs at least 8 more than beam NEW.
3. "**NO START IS WORSE AT s**" if, from behind, head-on and mixed, NEW downs no more than 2 fewer than OLD in each.
4. "**THE NEW PAGE STAYS TWO-SIDED AT s**" if, over the four starts, at least 12 of NEW's 128 bombers survive.

Any reading that is not shown reads "**NOT SHOWN**".

**What the readings mean (written now):**
- If readings 1 and 3 are shown at a scale, the page's new setup carries to that scale as built.
- If reading 1 is not shown but reading 2 is, the scale needs its own radius default before the page could move there.

**Also reported, per arm:** bombers down; jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 at 3 | 40 |
| Reading 1 at 4 | 40 |
| Reading 2 at 3 | 55 |
| Reading 2 at 4 | 50 |
| Reading 3 at both | 65 |
| Reading 4 at both | 50 |
| No arm unflyable | 85 |

**What it will not say.**
- It covers `regular` gunners only.
- It flies no trainer fights (round 3 does).

**Cost:** 768 fights. The tool will be `tools/ship/bomberPageScales.mjs`. Its output, `brain/rig-results/bomber-page-scales.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (`node tools/ship/bomberPageScales.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The sabotages all went red by name and are in the gate's header. The record was committed unread, then read. No arm was unflyable.

**A correction made after the read.** The tool counted every bomber not shot down as a survivor, so a bomber lost in a collision counted. The registration says "survive". The tool now counts only bombers still airborne at the end, with a gate row that goes red under the old count. The registered rule did not change. It changes one reading: 4 at scale 3 first printed "TWO-SIDED" on 12, of which 9 had been rammed. It is 3.

Bombers shot down of 32 (rammed in brackets):

| start | s3 OLD | s3 NEW | s3 NEW-1.15 | s4 OLD | s4 NEW | s4 NEW-1.15 |
|---|---|---|---|---|---|---|
| beam | 0 | **29** | 29 | 0 | **14** | 14 |
| behind | 32 | 32 | 32 | 32 | 32 | 32 |
| head-on | 32 | 26 (+6) | 24 (+8) | 32 | 20 (+12) | 22 (+10) |
| mixed | 32 | 29 (+3) | 31 (+1) | 32 | 23 (+9) | 21 (+11) |

| reading | scale 3 | scale 4 |
|---|---|---|
| 1. wins more beams | **SHOWN** (+29) | **SHOWN** (+14) |
| 2. the radius is needed | NOT SHOWN (0) | NOT SHOWN (0) |
| 3. no start is worse | **NOT SHOWN** (head-on -6, mixed -3) | **NOT SHOWN** (head-on -12, mixed -9) |
| 4. two-sided | **NOT SHOWN** (3 survive) | **SHOWN** (18 survive, all from the beam) |

**What it means.**
- **The beam carries to both scales, without the radius.** The larger spheres do reach the bomber at 3 and 4, but no beam fight ended differently with them.
- **Reading 3 fails on ramming.** Every head-on and mixed bomber NEW did not shoot down at these scales was lost in a collision. Head-on, NEW and OLD differ only by the slide, so there the slide was preventing collisions.
- **The setup does not carry as built.** If the default scale moves, head-on jets need the slide, or another way to avoid ramming, put back.

**Expectations:** reading 1 at 3 and 4 (40, 40) shown; reading 2 (55, 50) not shown; reading 3 at both (65) not shown; reading 4 at both (50) not shown; none unflyable (85) held.
