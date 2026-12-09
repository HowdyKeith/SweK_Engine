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

## RESULT (2026-12-09; `brain/rig-results/bomber-reattack-heading.json`, 64 fights, committed unread at `22ef82f3c`, sha256 8816da7cb78f6e36..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, seed 11 (not in the round's set).
- There, the WIDE re-attacks were STILL REVERSING, and the STRAIGHT ones LAG AFTER SETTLING (settled at about 2.7 km).
- In both, the commanded heading was moving at about 0.07 rad/s at 650 m.
- The gate pins that fight. The round came out the same.

**The check passes.** The heading the pilot was handed is the pursuit's on all 505,542 attack ticks.

| | attacks | stop | settled | median time to settle | median time to the window | error at entry (median, signed) | commanded heading rate at entry | jet's heading rate | bank |
|---|---|---|---|---|---|---|---|---|---|
| first passes (both arms) | 96 | **ON LINE AT ENTRY 96** | 96 | 1.0 s | 13.5 s | 0.003 rad | **0.002 rad/s** | 0.001 rad/s | 0.02 rad |
| WIDE re-attacks | 150 | **STILL REVERSING 150** | 0 | - | 38.3 s | 0.143 | **0.075** | 0.069 | **0.78** |
| STRAIGHT re-attacks | 104 | **LAG AFTER SETTLING 104** | 104 | 38.8 s | 49.6 s | 0.120 | **0.072** | 0.051 | **0.71** |

**What it shows.**
- **The WIDE re-attack is one long turn.** It starts about 150 degrees off the commanded heading at the turn-in and closes the gap at about 0.07 rad/s for 38 s. It is still 0.14 rad short, banked about 45 degrees, when the window opens.
- **The STRAIGHT re-attack does settle**, about 39 s after the turn-in. In its last 11 s, though, the commanded heading starts to swing at 0.072 rad/s, the jet follows at 0.051, and it falls 0.12 rad behind.
- **The common cause is the moving command.** In both geometries, at 650 m the commanded heading swings 35 to 40 times faster than on the first pass, at about 0.07 rad/s. At these banks that is about as fast as the jet turns, about g·tan(bank)/V.
  - The first pass flies down the bomber's reciprocal track, so its aim point barely moves.
  - A re-attack comes in crossing that track, so its lead point swings as the range shrinks, and the jet cannot keep up.
  - The registered stops name the two routes into that one state.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| The re-attacks' main stop is STILL REVERSING | 50 | **came in WIDE** (150 of 150); not in STRAIGHT |
| The re-attacks' main stop is LAG AFTER SETTLING | 40 | **came in STRAIGHT** (104 of 104); not in WIDE |
| The re-attacks' main stop is ON LINE AT ENTRY | 10 | did not |
| The first passes' main stop is ON LINE AT ENTRY | 80 | **came** (96 of 96) |
| The two arms have the same main stop | 70 | did not |

**What it does not say.**
- That the jet is at its turn-rate limit is an estimate from its bank and speed. The turn-rate cap itself was not read.
- Why the STRAIGHT re-attack, once settled, still comes in crossing the track is not separated out. The likeliest reading: its reversal leaves it well to the side of the bomber's line, and the pursuit points it at the bomber, not along the line.
- It covers head-on only, at scale 2, with the gunners silent.
