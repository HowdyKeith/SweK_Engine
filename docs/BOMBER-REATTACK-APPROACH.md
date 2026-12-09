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

## RESULT (2026-12-09; `brain/rig-results/bomber-reattack-approach.json`, 64 fights, committed unread at `e22d63655`, sha256 3e971bf3ddf78df2..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- There, every re-attack was NOSE ON, MISSING. Each entered 650 m with the gun about 0.055 rad off, mostly in azimuth, and the heading about 0.15 rad short of the commanded one. The predicted miss was 3 to 5 part radii.
- The first passes entered with the gun about 0.004 rad off.
- The gate pins that fight.
- One thing was added after that look: the tool also records ticks HELD for a friend in line, after one first pass there showed a 0.07 miss ratio and no rounds. It was held for 48 ticks. This records more and leaves the registered stops unchanged.

**The check passes.** The recorder's trigger agrees with the arena's on all 1,000,352 ticks.

| | attacks | fired | NOSE ON, MISSING | NOSE OFF | NEVER CLOSING | window, median ticks | window gun angle, median | smallest miss ratio, median | at 650 m: gun angle | azimuth / elevation | heading error | height | closing |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| first passes (both arms) | 96 | **84** | 12 (4 held) | 0 | 0 | 112 | **0.012 rad** | **0.07** | 0.008 | 0.006 / 0.004 | **0.020** | 5 m | 173 m/s |
| WIDE re-attacks | 159 | **0** | **159** | 0 | 0 | 133 | **0.105 rad** | **3.48** | 0.055 | **0.053** / 0.014 | **0.147** | 4 m | 152 m/s |
| STRAIGHT re-attacks | 106 | **0** | **106** | 0 | 0 | 117 | **0.104 rad** | **5.13** | 0.057 | **0.057** / 0.002 | **0.120** | 17 m | 172 m/s |

**MAIN STOP: NOSE ON, MISSING, for every one of the 265 re-attacks**, in both geometries.
- Every re-attack does close inside 650 m: about 2.3 s of approach.
- Not one was held.
- On the approach the trigger's best predicted miss is 3.5 part radii (WIDE) or 5.1 (STRAIGHT). It fires at 1, and the first pass gets to 0.07.

**Said plainly: the registered name understates it.**
- "NOSE ON" means the window's median gun angle is under the 0.2 rad line I chose.
- The re-attack's 0.105 rad (6 degrees) is under that line, but it is nine times the first pass's 0.012 rad. That is enough to miss a part by several radii at these ranges.
- In plain words: the gun is a few degrees off, not far off, and a few degrees is enough.

**Where the error is.**
- It is in **azimuth**, not elevation: 0.053 to 0.057 rad, against 0.002 to 0.014 vertically.
- The jet reaches 650 m with its heading still **0.12 to 0.15 rad (7 to 8 degrees) short of the pursuit's commanded heading**. The first pass is 0.02 short.
- The re-attacking jet is still turning onto its line when the window opens, and the window lasts only about 2.3 s.
- The STRAIGHT geometry does not help. It enters at the same azimuth error with 5,000 m to settle. So what stops the turn from finishing is not the turn-in angle.

**The re-attacks are almost identical.** The medians across 32 fresh seeds match seed 11's to the third decimal (0.0547 against 0.0546). The bomber flies straight, and the extension point is fixed to it, so every re-attack flies the same manoeuvre. Whatever is wrong is systematic, not chance.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| The re-attacks' main stop is NOSE OFF ON THE APPROACH | 45 | did not (0) |
| The re-attacks' main stop is NEVER CLOSING IN RANGE | 35 | did not (0) |
| The re-attacks' main stop is NOSE ON, MISSING | 20 | **came** (265 of 265) |
| At the re-attacks' first approach tick, the elevation part is the larger | 40 | did not (azimuth) |
| The first passes' window median gun angle is under 0.2 rad | 80 | **came** (0.012) |
| The two arms have the same main stop | 70 | **came** |

**What it does not say.**
- It does not say why the heading still lags 7 to 8 degrees after 3,000 to 5,000 m of approach. Two candidates are not measured:
  - the jet is still finishing its roughly 180-degree reversal from the extension, which flies away from the bomber;
  - it settles into a steady lag behind a commanded heading that moves as the lead changes.
  - Heading error over time, from the turn-in to 650 m, would tell them apart.
- It does not say why 12 first passes did not fire: 4 were held, and the other 8 are not explained here.
- It covers head-on only, at scale 2, with the gunners silent.
