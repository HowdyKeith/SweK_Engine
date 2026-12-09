# A shorter and a steeper dive (backlog `bomber-dive-shape`)

Keith, 2026-12-09: "lets try a shorter and a steeper dive". This follows `docs/BOMBER-SECOND-PASS-PHASE.md`.

## What is known before this round

- `docs/BOMBER-SECOND-PASS-PHASE.md` RESULT (seeds 701-732): returning head-on trainers held 300 m above the bomber are almost never lost on the approach. Once released into the dive, 40 of 40 losses came during the run.
  - They fell at a median range of 267 m, still about 214 m above the bomber.
  - Every loss was more than 0.6 rad off the tail, so the upper turrets alone stopped them.
  - No trainer fired on a second pass, in any arm.

## A FINDING BEFORE REGISTERING (from reading the code, and one traced fight on seed 9)

**The "dive" is a slow sink.** The trainer's pilot, `brain/autopilotFlight.mjs`'s PD autopilot, asks for a climb RATE clamped to `vsMax`, which is 4 m/s (`AUTOPILOT_FLIGHT`). It never asks for a steeper attitude than that.

- **Traced on seed 9** (the gate's seed, not a round seed): fighter 4 was released 300 m above and 300 m out horizontally at 239 s. It then sank at exactly 4.0 m/s. By 260 s it was still 219 m above the bomber and 165 m out horizontally.
- At that rate a 300 m drop takes 75 s, while the trainer closes horizontally at about 9 m/s. So it ends up nearly above the bomber, still high, for over a minute, inside the upper turrets' reach the whole time.
- So the dive's geometry (the 45-degree release) is not what shapes it. The pilot's sink rate is. A steeper release would not make it steeper.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**Three arms, each the angle round's HIGH with at most ONE change:**
- **HIGH:** as in the angle and phase rounds. Held at +300 m until under 300 m horizontally, then the pursuit, flown by the trainer's own pilot (sink at most 4 m/s).
- **SHORTER:** held at **+150 m**, released under **150 m** horizontally (the same 45 degrees, half the height to lose), then the same pilot. The run is half as long.
- **STEEPER:** HIGH's hold and release. After release, the trainer's pilot is the same PD autopilot with **`vsMax` 12 m/s instead of 4**, three times the sink rate. That is about a 15-degree path at 45 m/s. Before release it is the default pilot, and every other gain is the default. The value is chosen, not fitted.

These are applied by `tools/ship/bomberSecondPassAngle.mjs`'s `heightRule`, given two new optional arguments: a release distance and a pilot for the run. Their defaults reproduce the angle round exactly, and that round's gate must stay green. `brain/dogfightArena.mjs`, the pursuit, the autopilot's code and the trigger are untouched.

Each arm is flown with the gunners firing and SILENT.

**Everything else** is the angle round's: HEAD-ON, the trainer class, scale 2, three fighters, the `regular` gunners, the parts trigger, 400 s.

**The fights.** Fresh seeds 801-832 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532, 601-632 and 701-732. Six arms, 192 fights.

**A check, not a reading.** Each fighter's first-leave time must be the same in the three arms on a seed. If not, the round is void.

**Reported per arm:**
- the angle round's report: fights with a hit and with a second-pass hit; rounds hit and fired, and on the second pass; bombers down; losses by cause; returners, how many fired, how many were lost
- the phase round's: each second-pass loss's phase (held or released), range, height and angle off the tail
- **the run's length:** the median seconds from release to loss or to the first second-pass round fired

**THE READINGS (fixed now), gunners firing, SHORTER and STEEPER each against HIGH on the same seeds:**
1. **Guns in:** "**IT GETS TO FIRE**" if at least 10 more trainers fire on their second pass; "**NOT SHOWN**" otherwise.
2. **The bomber:** "**IT HURTS THE BOMBER**" if at least 6 more of 32 fights have a second-pass hit; "**NOT SHOWN**" otherwise.
3. **Survival:** "**IT LIVES LONGER**" if at least 8 fewer returners are lost to the gunners; "**NOT SHOWN**" otherwise.
4. **Reported beside them, no reading:** the SILENT arms. They show whether a shorter or steeper dive can still aim with no one shooting back.

**Expectations (written first):**

| expectation | SHORTER | STEEPER |
|---|---|---|
| Reading 1, IT GETS TO FIRE | 35 | 45 |
| Reading 2, IT HURTS THE BOMBER | 20 | 25 |
| Reading 3, IT LIVES LONGER | 15 | 20 |

Also: a STEEPER trainer hits the ground or the bomber at least once in 32 fights, 30.

**What it will not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- One shorter height and one steeper sink rate are tested, not the best ones.
- A 12 m/s sink is not a dive bomber's dive. It is the steepest this round asks of a pilot tuned for 4.

**Cost:** 192 fights of up to 400 s, a minute or two. The tool will be `tools/ship/bomberDiveShape.mjs`. Its output, `brain/rig-results/bomber-dive-shape.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-dive-shape.json`, 192 fights, committed unread at `d5eb427db`, sha256 7fc5efe1a0c301b2..., then read once with `--read`)

**Seen before the read, said plainly:**
- Building the tool, I traced one fight on seed 9 (the gate's seed, not a round seed); that trace is in the finding above.
- The gate then flew the three arms on seed 9. No arm fired a second-pass round. SHORTER lost both returners while still held. STEEPER lost them about 14 s after release, against about 25 s for HIGH.

**The first-pass check holds** in 64 groups. The round is not void, but **SHORTER did not test a shorter dive**, as follows.

**A DESIGN ERROR IN THIS REGISTRATION, FOUND IN THE READ: SHORTER's dive never began.**
- No SHORTER trainer was ever released, in either arm (released: 0 and 0).
- The pursuit slows a trainer to hold 220 m from the bomber (`dogfightTask.STANDOFF`). Held 150 m above, that is a horizontal range of 161 m, just outside the 150 m release. So the trainers stopped short and never dived.
- I set the release inside the pursuit's own standoff ring without checking. HIGH and STEEPER (+300 m) were not affected: 300 m up is already beyond 220 m, so the pursuit keeps closing.
- What SHORTER did measure:
  - With the gunners firing, all 45 returners were shot down while HELD, at a median of 300 m slant range and 150 m above. The upper turrets reached them on the way in.
  - With the gunners silent, they parked together: 64 fighter-with-fighter collisions, no second-pass round, and no bomber down.
- So SHORTER's readings below say nothing about a shorter dive. A fair shorter dive needs its release outside the standoff ring: about 165 m or more at 150 m up, or a lower standoff. It is not registered.

| arm | fights with a second-pass hit | second-pass rounds fired | released | returners | fired on the second pass | returners lost to the gunners | second-pass losses held / released | median loss range, height | median run (release to loss) |
|---|---|---|---|---|---|---|---|---|---|
| HIGH | 0/32 | 0 | 45 | 45 | 0 | 45 | 0 / 45 | 264 m, +211 m | 22.8 s |
| SHORTER | 0/32 | 0 | **0** | 45 | 0 | 45 | 45 / 0 | 300 m, +150 m | - |
| STEEPER | 0/32 | 0 | 42 | 45 | 0 | 45 | 3 / 42 | 227 m, +153 m | **13.8 s** |
| SILENT HIGH | 32/32 | 2140 | 80 | 80 | 35 | 0 | - | - | 82.1 s to the first second-pass round |
| SILENT SHORTER | 0/32 | 0 | **0** | 80 | 0 | 0 | - | - | - |
| SILENT STEEPER | 32/32 | 2108 | 80 | 80 | 44 | 0 | - | - | 51.2 s to the first second-pass round |

- All three firing arms had a first-pass hit in 12 of 32 fights (68 rounds hit from 84 fired), and lost 90 trainers to the gunners and 6 to collisions.
- With the gunners silent, HIGH and STEEPER brought down all 32 bombers, and SHORTER none.
- No trainer hit the ground or the bomber.

**READINGS:**
- SHORTER: reading 1 **NOT SHOWN**, reading 2 **NOT SHOWN**, reading 3 **NOT SHOWN**. All three are void in meaning: it never dived (see above).
- STEEPER: reading 1 **NOT SHOWN** (0 fired against 0), reading 2 **NOT SHOWN** (0 against 0), reading 3 **NOT SHOWN** (45 lost against 45).

**What the fights show.**
- **A 12 m/s sink shortens the run but not enough.**
  - STEEPER's trainers were lost 13.8 s after release, against HIGH's 22.8 s. They got closer before falling: a median of 227 m out and 153 m above, against 264 m and 211 m.
  - Still none fired. With the gunners silent, STEEPER needed a median of 51 s from release to its first round, against HIGH's 82 s.
  - So even the steeper run is several times longer than these gunners take to stop it.
- **The upper turrets reach the trainers before the run starts as well.** SHORTER's trainers were all shot down while still held at 150 m. So the 150 m height is not out of reach either.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| SHORTER reading 1, IT GETS TO FIRE | 35 | did not (and it never dived) |
| STEEPER reading 1, IT GETS TO FIRE | 45 | did not |
| SHORTER reading 2, IT HURTS THE BOMBER | 20 | did not |
| STEEPER reading 2, IT HURTS THE BOMBER | 25 | did not |
| SHORTER reading 3, IT LIVES LONGER | 15 | did not |
| STEEPER reading 3, IT LIVES LONGER | 20 | did not |
| a STEEPER trainer hits the ground or the bomber | 30 | did not (0) |

**What it does not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- A shorter dive is NOT tested, for the reason above.
- 12 m/s is the steepest sink tested. A trainer this slow, with a pilot this gentle, spends tens of seconds in the run whatever the geometry.
