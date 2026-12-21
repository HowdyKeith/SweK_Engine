# A sharper height loop at scale 4 (backlog `bomber-scale4-sharp`)

Keith, 2026-12-21: "Open jet autopilot".

## What is known before this round

- Four scale-4 rounds (`docs/BOMBER-SCALE4-RAMS.md`, `-VERTICAL.md`, `-PASSHEIGHT2.md`, `-LOW.md`): every rule that clears a scale-4 bomber either leaves the rams in or takes the gun off it. In the last 350 m the jet moves only 1 to 6 m vertically, whatever it is asked for.
- **The autopilot, read** (`brain/autopilotFlight.mjs`, AUTOPILOT_JET_FIGHT):
  - The height loop asks for a climb rate of kAltVs (0.25 /s) times the height error, so a 25 m error asks for about 6 m/s.
  - The pitch loop closes on that climb rate with kVsPitch 0.12 (divided by 5).
  - The heading loop has a 2.5 s time constant and a 1.1 rad bank limit.
- **Step responses, measured on the bare autopilot (no fight, no seed), at 170 m/s and 1,000 m, before this was written:**
  - With the fighting gains, a +25 m step gains 5.0 m in 1.7 s (the window's length), and a -25 m step loses 4.9 m. They take about 7 s to reach 22 m.
  - A 0.3 rad heading step moves the jet 17 m sideways in 1.7 s. The bank reaches its 1.1 rad limit within 1 s, so shortening the heading time constant to 1.25 s, or raising the bank limit to 1.3, moves it 17.5 to 18.5 m. Roll rate, not the heading gain, is the sideways limit.
  - Four sharper height sets were tried on the same step:

    | set | +25 m step, at 1.7 s | -25 m step, at 1.7 s | settling |
    |---|---|---|---|
    | kAltVs 1.0 | +14 m | -17.6 m | overshoots to +29.9 |
    | kAltVs 1.0, kVsPitch 0.36 | +16.5 m | -28.7 m | +25 by 4 s, no overshoot climbing; down it passes -25 by 3.7 m |
    | kAltVs 1.0, kVsPitch 0.6 | +18.2 m | -30.1 m | settles |

  - The middle set is chosen: about three times the response, and it settles. This is design on the bare autopilot, said plainly; no fight was flown with any of these gains before this registration.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**SHARP GAINS:** AUTOPILOT_JET_FIGHT with **kAltVs 1.0** and **kVsPitch 0.36**, everything else unchanged. They are given to the three fighters' pilots in place of the fighting gains, for the whole fight. The bomber's pilot is untouched.

**Three arms**, all LINE-UP-150 at **scale 4**, HEAD-ON, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s:
- **BASE:** the fighting gains, with the slide
- **SHARP:** the sharp gains, with the slide
- **SHARP UNDER:** the sharp gains, with the vertical round's UNDER pass (the bomber's altitude -25 m inside 350 m, `tools/ship/bomberScale4Vertical.mjs` verticalPilot) in place of the slide

**The fights.** Fresh seeds 3401-3432 (32, fresh in the bomber line). 96 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. **The re-attack happens:** at least half the jets that leave begin a second attack.
2. **It lines up:** at least half the hand-backs are within 0.1 rad of the reciprocal and 500 m of the line.

**THE READINGS (fixed now), each treatment against BASE on the same seeds, the scale-4 ram round's:**
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 bombers are shot down by gunfire; "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.

**Also reported:** first-pass and re-attack rounds fired and hit, jets lost to the gunners, jets on the ground.

**Expectations (written first):**

| expectation | weight |
|---|---|
| SHARP: reading 1, IT TAKES OUT THE RAMS | 30 |
| SHARP: reading 2, GUNFIRE STILL WINS | 45 |
| SHARP: reading 3, IT COSTS THE KILL | 25 |
| SHARP UNDER: reading 1, IT TAKES OUT THE RAMS | 55 |
| SHARP UNDER: reading 2, GUNFIRE STILL WINS | 40 |
| SHARP UNDER: reading 3, IT COSTS THE KILL | 35 |
| No arm VOID | 75 |

A caution, written first: the sharper height loop also tracks the pursuit's own aim height more tightly, so it changes every approach, not only the pass. Whether that helps or harms the first-pass fire is unknown.

**What it will not say.** It covers head-on, scale 4, `regular` gunners, one gain set and 300 s. It does not change the autopilot's defaults; that would be a decision after a reading.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4Sharp.mjs`. Its output, `brain/rig-results/bomber-scale4-sharp.json`, is committed unread, then read once with `--read`.
