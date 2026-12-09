# The re-attack's approach: where the gun points while closing (backlog `bomber-reattack-approach`)

Keith, 2026-12-09: "lets do the next round". This is the diagnostic the last two rounds named as the next question.

## What is known before this round

- `docs/BOMBER-REATTACK-RECORD.md` RESULT (seeds 2001-2032): no re-attack fired. The main stop is IN RANGE, GUN OFF.
  - Within 650 m the median gun angle is 78 degrees off the line of sight, and the median closing speed is -7 m/s, so the range is opening.
  - Those medians are over all in-range ticks, and most of those come after the pass. The short closing part of the approach is not separated out.
- `docs/BOMBER-REATTACK-STRAIGHT.md` RESULT (seeds 2101-2132): a re-attack turning in 5.7 degrees off the nose also fired 0 of 102. The turn-in angle is not the cause.
- The jets' FIRST pass, from the scripted start, does fire: about 45 hits a fight.
- The pursuit (`brain/dogfightTask.mjs` `pursuit`) is computed fresh every tick and holds no state from the first pass. That was read in the code, not measured.

## REGISTERED 2026-12-09, before its code and before anything is run

**NO CHANGE TO THE FIGHT.** The re-attack rule exactly (`tools/ship/bomberJetReattack.mjs` `armArena`, imported), gunners SILENT so the turrets do not cut approaches short. Two arms:
- **WIDE:** the re-attack round's geometry
- **STRAIGHT:** the straight round's geometry (5,500 / 500 / 5,000)

**Fresh seeds 2201-2232**, 64 fights.

**THE APPROACH WINDOW** of an attack is its ticks within the trigger's 650 m with the range CLOSING (closing speed above 0). It is recorded for every attack, the jet's FIRST pass included, as the control: that pass fires.

**Recorded on each attack:**
- the rounds it fired
- the number of approach ticks
- at the window's FIRST tick:
  - the gun's angle off the line of sight, split into its horizontal part (azimuth) and vertical part (elevation)
  - the jet's heading error to the pursuit's commanded heading
  - the jet's height above the bomber
  - the closing speed
  - the range
- over the window: the median gun angle, and the smallest of the trigger's closest-miss ratios (`tools/ship/bomberJetSecondPass.mjs` `triggerView`)

**A check, not a reading:** the recorder's trigger agrees with the arena's on every tick, or the record is VOID.

**Each attack's APPROACH STOP**, where it did not fire:
- **NEVER CLOSING IN RANGE:** no approach tick
- **NOSE OFF ON THE APPROACH:** the window's median gun angle over 0.2 rad (11.5 degrees; chosen, not fitted)
- **NOSE ON, MISSING:** otherwise

**No readings.** It reports per arm, for re-attacks and first passes apart:
- the stops
- the main stop
- the medians at the window's first tick, and which of azimuth and elevation is the larger there

**Expectations (written first):**

| expectation | weight |
|---|---|
| The re-attacks' main stop is NOSE OFF ON THE APPROACH | 45 |
| The re-attacks' main stop is NEVER CLOSING IN RANGE | 35 |
| The re-attacks' main stop is NOSE ON, MISSING | 20 |
| At the re-attacks' first approach tick, the elevation part is the larger | 40 |
| The first passes' window median gun angle is under 0.2 rad | 80 |
| The two arms have the same main stop | 70 |

**What it will not say.** It covers head-on only, at scale 2, with the gunners silent. It names where the approach goes wrong. It does not fix it.

**Cost:** 64 fights, under a minute. The tool will be `tools/ship/bomberReattackApproach.mjs`. Its output, `brain/rig-results/bomber-reattack-approach.json`, is committed unread, then read once with `--read`.
