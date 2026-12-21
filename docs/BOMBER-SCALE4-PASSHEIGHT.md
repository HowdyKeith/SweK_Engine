# How high the jet gets through the pass at scale 4 (backlog `bomber-scale4-passheight`)

Keith, 2026-12-21: "Measure pass height". A diagnostic: the measurement the vertical round named.

## What is known before this round

- `docs/BOMBER-SCALE4-VERTICAL.md` RESULT (seeds 3001-3032): asking for the bomber's altitude +25 m (OVER) or -25 m (UNDER) inside 350 m did not take the jet over or under the bomber. OVER rammed 26 times, UNDER 14, BASE 13. That record holds no heights, so why was not measured.
- The look at seeds 15 and 23 (`docs/BOMBER-SCALE4-RAMS.md`) found BASE's rams 5-6 m above the bomber's centre.
- At scale 4 the hull reaches from 3.3 m below the bomber's centre to 7.1 m above it, and the arena counts a collision within 8 m.

## REGISTERED 2026-12-21, before its code and before anything is run

**NO CHANGE TO THE FIGHT.** The vertical round's three arms exactly (`tools/ship/bomberScale4Vertical.mjs` `armArena`, imported): BASE, OVER, UNDER, LINE-UP-150 at scale 4, head-on, gunners firing. **Fresh seeds 3101-3132**, 96 fights.

**A PASS** is one approach of one jet: from the first tick within 650 m and closing until the range stops closing, the jet rams, or the attack ends.

**Recorded on each pass:**
- its attack number (1 is the first pass)
- the jet's height above the bomber's centre (dz) at the 650 m entry, at the 350 m entry, and at the closest approach
- the closest approach's range and its sideways offset
- over the ticks from 350 m to the closest approach, the median climb rate, and the median COMMANDED dz:
  - the vertical pass's ±25 m where it acts;
  - otherwise the pursuit's own target altitude less the bomber's (`brain/dogfightTask.mjs` `pursuit`, which carries the break's ±90 m inside 300 m)
- the time from 350 m to the closest approach
- whether it ended in a ram

**A check, not a reading:** every pass recorded as a ram has a collision with the bomber in the arena's events on that tick, and every such collision is a recorded ram. If not, VOID.

**No readings.** It reports per arm, for first passes and re-attacks apart:
- the medians of each field
- the height GAINED from the 350 m entry to the closest approach
- the same for the rammed passes alone

**Expectations (written first):**

| expectation | weight |
|---|---|
| OVER: the median height gained from 350 m to the closest approach is under 12.5 m (half of the 25 asked) | 70 |
| UNDER: the median height lost is under 12.5 m | 65 |
| OVER: the rammed passes are, at the closest approach, under 10 m above the bomber's centre (median) | 70 |
| BASE: the median dz at the closest approach of a rammed pass is between 0 and 10 m | 65 |

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4PassHeight.mjs`. Its output, `brain/rig-results/bomber-scale4-passheight.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-21; `brain/rig-results/bomber-scale4-passheight.json`, 96 fights, committed unread at `5ac7ed06b`, sha256 051947299db6f571..., then read once with `--read`): VOID

**The check failed, so the record is VOID by its registered rule:** 45 recorded rams against 51 collisions with the bomber. No figure from this run is claimed.

**Seen before the read, said plainly:** on seed 15 (not a round seed), while building the tool, the jet climbed or sank at 1 to 5 m/s through the window, against the roughly 15 m/s 25 m would need, even with the break asking +94 m. The gate pins that fight.

**Why the check failed, found after the read.**
- The six disagreeing fights are 3101, 3111, 3114 and 3127 in BASE, 3118 in OVER and 3119 in UNDER, each with one collision and no recorded ram.
- Two of them (3101 BASE, 3118 OVER) were replayed in a scratch script after the read, to look at the recorder, not to read the fight again. Said plainly.
- In both, the jet passed within 6 to 8 m of the bomber. On the next tick the range was opening, and the recorder closed the pass there, as written. The arena then reported the collision on the tick after, because it detects a collision from the closest approach between two ticks.
- So the recorder ends a pass one tick before a ram can be reported. That ram belongs to no pass. This is a defect of the instrument, not of the fight: the six rams were real, the arena's count was right, and the recorder missed them.

**What follows.** The corrected recorder attributes a collision to the pass that has just ended, within 0.2 s of its end. It is registered as a new run on fresh seeds in `docs/BOMBER-SCALE4-PASSHEIGHT2.md`. Its readings and expectations are this one's, written again before it runs.
