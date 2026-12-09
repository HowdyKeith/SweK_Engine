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
