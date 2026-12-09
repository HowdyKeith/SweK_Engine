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
