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
