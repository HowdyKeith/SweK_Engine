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
