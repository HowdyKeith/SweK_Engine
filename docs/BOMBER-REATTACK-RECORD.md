# Why the jet's re-attack never fires (backlog `bomber-reattack-record`)

Keith, 2026-12-09: "lets do both". This is the cheap one: a diagnostic.

## What is known before this round

- `docs/BOMBER-JET-REATTACK.md` RESULT (seeds 1901-1932): every jet that left re-attacked, 108 re-attacks with the gunners firing and 135 silent. None fired.
  - Each re-attack turns in from 3,000 m ahead and 1,500 m aside, about 27 degrees off the bomber's nose. The first pass starts within about 8 degrees.
  - That the angle is the cause was a reading of the geometry, not measured.
- `docs/BOMBER-JET-SECOND-PASS.md`: the first-pass returners' stop was IN RANGE, GUN OFF. Its recorder (`tools/ship/bomberJetSecondPass.mjs` `triggerView`) is checked tick by tick against the arena's trigger.

## REGISTERED 2026-12-09, before its code and before anything is run

**NO CHANGE TO THE FIGHT.** The re-attack round's SLIDE+REATTACK arm exactly (`tools/ship/bomberJetReattack.mjs` `armArena`, imported), with the gunners firing and SILENT. **Fresh seeds 2001-2032**, 64 fights.

**RECORDED, for every re-attack** (each jet's second and later attacks):
- at the turn-in: the jet's angle off the bomber's nose (the angle between the bomber's track and the line from the bomber to the jet), and its range
- while within the trigger's 650 m, on each tick:
  - `triggerView`'s closest miss ratio, gun angle off the line of sight, closing speed and break
  - whether the SLIDE is steering it (inside 350 m and closing; `tools/ship/bomberJetSlide.mjs` `slideHeading`)
- the rounds it fired

**A check, not a reading:** the recorder's trigger agrees with the arena's on every tick, or the record is VOID.

**Each re-attack's STOP**, where it did not fire:
- **NEVER IN RANGE:** no tick within 650 m
- **IN RANGE, SLIDING:** over half its in-range ticks under the slide
- **IN RANGE, BREAKING:** over half in the break
- **IN RANGE, GUN OFF:** otherwise

**No readings.** It reports the MAIN STOP per arm, the median angle off the nose at the turn-in, and the median closest miss ratio and gun angle.

**Expectations (written first):**
- IN RANGE, GUN OFF is the main stop: 45
- IN RANGE, SLIDING: 20
- NEVER IN RANGE: 25
- IN RANGE, BREAKING: 10
- The median angle off the nose at the turn-in is between 20 and 35 degrees: 70

**Cost:** 64 fights, seconds. The tool will be `tools/ship/bomberReattackRecord.mjs`. Its output, `brain/rig-results/bomber-reattack-record.json`, is committed unread, then read once with `--read`.
