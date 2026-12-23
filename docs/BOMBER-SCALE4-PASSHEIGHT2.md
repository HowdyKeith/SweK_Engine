# How high the jet gets through the pass at scale 4, the re-run (backlog `bomber-scale4-passheight2`)

Keith, 2026-12-21: "Measure pass height". The first run (`docs/BOMBER-SCALE4-PASSHEIGHT.md`) was VOID by its own check.

## What is known before this round

- `docs/BOMBER-SCALE4-PASSHEIGHT.md` RESULT (seeds 3101-3132): VOID, 45 recorded rams against 51 collisions.
  - The recorder ended a pass on the tick the range began to open. The arena detects a collision from the closest approach between two ticks, so it reported those six rams one tick later, outside any pass.
  - No figure from that run is claimed, and none is used here.
- Everything else is as written in that registration.

## REGISTERED 2026-12-21, before its code and before anything is run

**THE SAME DIAGNOSTIC, ONE CORRECTION.** A collision with the bomber is credited to the jet's current pass if one is open, else to its last pass if that pass ended within **0.2 s** (six ticks) before. Everything else is the first run's, word for word: the three arms, a pass, the recorded fields, the check, and the report.

**Fresh seeds 3201-3232**, 96 fights. No seed of the first run is reused.

**The check, unchanged:** every recorded ram is a collision with the bomber, and every such collision is a recorded ram. If not, VOID.

**Expectations, the first run's, written again before this one runs:**

| expectation | weight |
|---|---|
| OVER: the median height gained from 350 m to the closest approach is under 12.5 m (half of the 25 asked) | 70 |
| UNDER: the median height lost is under 12.5 m | 65 |
| OVER: the rammed passes are, at the closest approach, under 10 m above the bomber's centre (median) | 70 |
| BASE: the median dz at the closest approach of a rammed pass is between 0 and 10 m | 65 |

**Cost:** 96 fights, about a minute. The tool is `tools/ship/bomberScale4PassHeight.mjs`, corrected, with its OUT, SEEDS and registration now this run's. The first run's record stays as it was committed. Output: `brain/rig-results/bomber-scale4-passheight2.json`, committed unread, then read once with `--read`.

## RESULT (2026-12-21; `brain/rig-results/bomber-scale4-passheight2.json`, 96 fights, committed unread at `78d5d7a85`, sha256 c1d0b5f3104d3f6c..., then read once with `--read`)

**Seen before the read, said plainly:**
- Seed 15 (not a round seed), as in the first run: climb rates of 1 to 5 m/s through the window.
- After the first run's read, two of its seeds (3101, 3118) were replayed in a scratch script to find its defect. 3101 is now pinned by the gate, to prove the correction.
- No seed of this run was flown before it.

**The check passes:** 55 recorded rams, 55 collisions with the bomber.

First passes (96 per arm), medians:

| arm | asked (dz, from 350 m) | dz at 350 m | dz at the closest | height gained, 350 m to the closest | climb rate | time | rammed |
|---|---|---|---|---|---|---|---|
| BASE | -1.3 m (the pursuit's; +91 m on the rammed passes, the break) | 0.1 m | 2.7 m | **-0.7 m** | -1.4 m/s | 1.7 s | 11 |
| OVER | **+25 m** | 0.1 m | 2.1 m | **+1.0 m** | **+1.0 m/s** | 1.6 s | 28 |
| UNDER | **-25 m** | 0.1 m | -3.1 m | **-4.0 m** | **-3.0 m/s** | 1.7 s | 15 |

Rammed passes alone, medians:

| arm | n | dz at the closest | gained | climb rate | asked |
|---|---|---|---|---|---|
| BASE | 11 | **4.0 m** | +2.5 m | +1.5 m/s | +91 m (the break) |
| OVER | 28 | **0.9 m** | +2.3 m | +1.6 m/s | +25 m |
| UNDER | 16 | **-2.7 m** | -6.4 m | -4.2 m/s | -25 m |

**What it shows.**
- **The jet moves 1 to 6 metres vertically in the last 350 m, whatever it is asked for.**
  - Asked for +25 m it gains 1. Asked for -25 m it loses 4. Asked for +91 m by its own break it gains 2.5.
  - The vertical speeds it reaches in the window are 1 to 4 m/s, against the roughly 15 m/s that 25 m in 1.7 s would need.
  - The rams all happen within 4 m of the bomber's centre height. The hull reaches 3.3 m below to 7.1 m above it.
- **So no height change started at 350 m can clear the bomber.** The jet is already level with it when the window opens: dz at 350 m is 0.1 m in every arm, because the pursuit aims it at the bomber.
- **The jet sinks faster than it climbs** (3 to 4 m/s down against 1 to 1.6 m/s up). UNDER is the direction that moves at all.
- **A reading of the numbers, not a finding:** to come in 25 m low at these rates, the jet would have to start sinking 6 to 8 s out, about 1.5 to 2 km at these closing speeds. That is before the firing window opens, so the approach would be flown offset. The nose would then point down at the bomber by about 2 degrees at 650 m, which the pursuit's own aim allows. That is the candidate for a next round: an offset approach altitude, not a late pass.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| OVER: the median height gained is under 12.5 m | 70 | **came** (+1.0 m) |
| UNDER: the median height lost is under 12.5 m | 65 | **came** (-4.0 m) |
| OVER: the rammed passes are under 10 m above the centre at the closest (median) | 70 | **came** (0.9 m) |
| BASE: the rammed passes' median dz at the closest is between 0 and 10 m | 65 | **came** (4.0 m) |

**What it does not say.** It does not say why the jet's height loop is slow; that lives in the jet's autopilot, which this does not open. It covers scale 4, head-on, and the three arms of the vertical round.
