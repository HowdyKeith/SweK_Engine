# The turrets' reach, measured (backlog `bomber-turret-reach`)

Keith, 2026-12-09: "#1, with #2 alongside it as a cheap diagnostic". This is #2.

## Why

Seven second-pass rounds inferred the gunners' killing reach from where the trainers fell: "about 300 m", from losses at 260-300 m (`docs/BOMBER-SHORT-DIVE.md`, `docs/BOMBER-SECOND-PASS-PHASE.md`). That is an inference from fights in which the trainer was moving and turning. This measures the reach directly, so later attack designs need not guess.

## REGISTERED 2026-12-09, before its code and before anything is run

**A DIAGNOSTIC, NOT A FIGHT.**
- The default bomber fight (`bomberFight.build`, head-on, the trainer class, scale 2, the `regular` gunners) is built with ONE fighter.
- Before every tick, that fighter is placed at a FIXED OFFSET from the bomber in the bomber's own frame, with the bomber's velocity. Its gun never fires.
- The bomber's gunners shoot at it as at any fighter, through `dogfightArena.stepArena`, which is untouched.
- Measured: the seconds until it is destroyed (20 hit points; a turret round does 1), capped at 60 s.

**The grid:**
- **Directions** (in the bomber's frame, from its centre):
  - behind level (0 degrees off the tail)
  - behind 30 degrees up (inside the tail's 0.6 rad cone)
  - behind 45 degrees up (outside it)
  - straight above
  - abeam level (90 degrees off the tail, the left side)
  - behind 45 degrees down
  - straight below
- **Ranges:** 150, 200, 250, 300, 350, 400, 450, 500 and 600 m.
- **Seeds:** 1301, 1302 and 1303. Only the gunners' aim noise and the bomber's start differ by seed.
- 7 x 9 x 3 = 189 runs.

**Reported:**
- for each direction and range, the median seconds to kill over the three seeds (or "not in 60 s")
- per direction, the **reach**: the largest range at which the median kill is within 10 s

**No readings.** It is a measurement.

**Expectations (written first):**
- The reach straight above is between 250 and 350 m: 60.
- The reach behind level is longer than straight above (the tail turret adds its guns): 55.
- Abeam level has a reach under 300 m: 40.

**What it will not say.** A target held still relative to the bomber is the gunners' easiest case: no crossing speed, no turning. So these reaches are upper bounds for a moving trainer.

**Cost:** 189 runs of at most 60 s, under a minute. The tool will be `tools/ship/bomberTurretReach.mjs`. Its output, `brain/rig-results/bomber-turret-reach.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-turret-reach.json`, 189 cells, committed unread at `82b110c4e`, sha256 556f88d6100ff7ea..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, two cells on seed 9 (not a grid seed). Straight above at 250 m was killed in 18.0 s; at 600 m it was not hit. The gate pins both.

Median seconds to kill a held target (3 seeds; "-" means not killed in 60 s):

| direction | 150 m | 200 m | 250 m | 300 m | 350 m | 400 m | 450-600 m | reach (killed within 10 s) |
|---|---|---|---|---|---|---|---|---|
| behind level | 4.9 | 10.6 | 11.2 | 12.2 | 21.9 | 44.2 | - | 150 m |
| behind 30 up | 2.6 | 4.2 | 7.7 | 14.3 | 29.3 | - | - | 250 m |
| behind 45 up | 3.0 | 5.5 | 16.1 | 32.1 | 52.6 | - | - | 200 m |
| above | 3.2 | 7.2 | 19.8 | 35.7 | - | - | - | 200 m |
| abeam level | - | 20.7 | 23.2 | - | - | - | - | none |
| behind 45 down | 3.1 | 6.8 | 11.5 | 25.4 | 46.9 | - | - | 200 m |
| below | 3.8 | 9.1 | 19.6 | 34.1 | 57.1 | - | - | 200 m |

**What it shows.**
- **Nothing beyond 400 m is ever killed** in 60 s, from any direction, and beyond 350 m only from behind.
- **The killing reach is about 200-250 m**, not the 300 m inferred from where the trainers fell. At 300 m a held target lasts 12-36 s.
  - So the moving trainers of the earlier rounds died at about 265-300 m because they stayed in reach for 20 s and more, not because the turrets kill quickly at 300 m.
- **Behind level is the slowest close in** (10-12 s at 200-300 m), yet it reaches farthest (44 s at 400 m). The tail turret's twin gun alone sees dead astern. The four turrets meet it only at the edge of their hemispheres, so they add little there.
- **Abeam level is the gunners' weak spot.** Nothing was killed at 150 m, and only slowly at 200-250 m. A level target on the beam sits at the edge of every hemisphere turret's arc, and the tail cannot reach it. Why the 150 m cell is slower than 200 m is not shown; it is reported as measured.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| The reach straight above is between 250 and 350 m | 60 | did not (200 m) |
| Behind level reaches farther than straight above | 55 | did not (150 m against 200 m by the 10 s measure; at 400 m it is the only one killing) |
| Abeam level has a reach under 300 m | 40 | **came** (none) |

**What it does not say.** A held target is the gunners' easiest case, so these are upper bounds for a moving one. It is 3 seeds of `regular` gunners on the trainer's 20 hit points.
