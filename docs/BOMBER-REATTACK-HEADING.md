# Why the re-attacking jet's heading lags (backlog `bomber-reattack-heading`)

Keith, 2026-12-09: "lets do the next 2 rounds as you described". This is the first of the two: a diagnostic. The second, a fix, is registered only after this one is read, so that its rule is chosen from what this finds.

## What is known before this round

- `docs/BOMBER-REATTACK-APPROACH.md` RESULT (seeds 2201-2232): all 265 re-attacks are NOSE ON, MISSING, in both geometries.
  - The jet reaches 650 m with its heading 0.12 to 0.15 rad short of the pursuit's commanded heading. The first pass is 0.02 short.
  - The gun is about 0.055 rad off in azimuth there, and the predicted miss is 3.5 to 5.1 part radii.
- Two candidates, neither measured:
  - (a) the jet is still finishing its roughly 180-degree reversal from the extension, which flies away from the bomber;
  - (b) it settled and then lags a commanded heading that moves.

## REGISTERED 2026-12-09, before its code and before anything is run

**NO CHANGE TO THE FIGHT.** As the approach round: the re-attack rule (`tools/ship/bomberJetReattack.mjs`, imported), gunners SILENT, in the WIDE and STRAIGHT geometries. **Fresh seeds 2301-2332**, 64 fights.

**THE COMMANDED HEADING** is the heading the arena hands the jet's pilot on that tick. It is captured by wrapping the pilot, a wrapper that passes everything through unchanged.

**Recorded for every attack** (re-attacks from the turn-in, first passes from the start, as the control), up to its approach window's first tick (within 650 m and closing):
- every 0.5 s: the heading error (commanded minus the jet's heading, wrapped), the range, and the jet's bank
- the first time after the start that |error| falls below **0.05 rad** (SETTLED)
- at the window's first tick: the error, and over the second before it the commanded heading's rate and the jet's heading rate

**A check, not a reading:** on every attack-mode tick, the captured commanded heading equals the pursuit's (`brain/dogfightTask.mjs` `pursuit`, the bomber's centre), except on the slide's ticks. If they do not match, the record is VOID.

**Each re-attack's HEADING STOP:**
- **STILL REVERSING:** it never SETTLED before the window opened
- **LAG AFTER SETTLING:** it SETTLED, and |error| at the window's first tick is over 0.1 rad
- **ON LINE AT ENTRY:** |error| at the window's first tick is 0.1 rad or less

**No readings.** It reports per arm, for re-attacks and first passes apart:
- the stops
- the main stop
- the median time from the start to SETTLED and to the window
- at entry, the median commanded and heading rates

**Expectations (written first):**

| expectation | weight |
|---|---|
| The re-attacks' main stop is STILL REVERSING | 50 |
| The re-attacks' main stop is LAG AFTER SETTLING | 40 |
| The re-attacks' main stop is ON LINE AT ENTRY | 10 |
| The first passes' main stop is ON LINE AT ENTRY | 80 |
| The two arms have the same main stop | 70 |

**Cost:** 64 fights, under a minute. The tool will be `tools/ship/bomberReattackHeading.mjs`. Its output, `brain/rig-results/bomber-reattack-heading.json`, is committed unread, then read once with `--read`.
