# A fair shorter dive (backlog `bomber-short-dive`)

Keith, 2026-12-09: "lets do the next round". This follows `docs/BOMBER-DIVE-SHAPE.md`.

## What is known before this round

- `docs/BOMBER-DIVE-SHAPE.md` RESULT (seeds 801-832):
  - **SHORTER never dived. That was a design error.** Its trainers were held 150 m above the bomber and were to be released under 150 m horizontally. But the pursuit slows a trainer to hold 220 m from the bomber (`dogfightTask.STANDOFF`), which at 150 m up is 161 m out horizontally. So none was ever released.
  - With the gunners firing, SHORTER's 45 returners were shot down while held, at a median of 300 m slant range. With them silent, the trainers parked together, collided 64 times among themselves, and never fired.
  - **STEEPER** (HIGH's hold, but the pilot may sink at 12 m/s instead of 4 after release) shortened the run from 22.8 s to 13.8 s. No trainer fired, and all 45 returners were lost.
  - In every firing arm of the last four rounds, no trainer has fired on a second pass.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE FIX TO SHORTER: release under 200 m horizontally, not 150.** At 150 m up that is a slant range of 250 m. That is outside the pursuit's 220 m standoff, so the trainer is still closing when it is released. It is also 0.64 rad above the bomber's track, just outside the tail's 0.6 rad cone. The 200 m is chosen from that arithmetic, not fitted to any fight.

**Three arms:**
- **HIGH:** as in the dive-shape round. Held at +300 m, released under 300 m horizontally, sink at most 4 m/s.
- **SHORTER:** held at **+150 m**, released under **200 m**, sink at most 4 m/s. Against HIGH, the change is the shorter dive.
- **SHORTER+STEEPER:** SHORTER's hold and release, with the pilot after release sinking at up to **12 m/s**, as STEEPER did. Against SHORTER that is one change. Against HIGH it is two, and the readings say so.

They are flown by `tools/ship/bomberDiveShape.mjs`'s `armArena` and `flyArm`, given these shapes as a new optional argument whose default reproduces the dive-shape round. That round's gate must stay green.

Each arm is flown with the gunners firing and SILENT.

**Everything else** is the dive-shape round's: HEAD-ON, the trainer class, scale 2, three fighters, the `regular` gunners, the parts trigger, 400 s.

**The fights.** Fresh seeds 901-932 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532, 601-632, 701-732 and 801-832. Six arms, 192 fights.

**Two checks, not readings:**
1. **The first-pass check:** each fighter's first leave is the same in the three arms on a seed. If not, the round is void.
2. **THE DIVE HAPPENS** (the dive-shape round's lesson): in each SILENT arm, at least half of the trainers that come back must be released into their dive. If not, that arm is **VOID** and its readings are not given.

**Reported per arm:** the dive-shape round's report. That covers second-pass rounds and hits, returners and their losses, each loss's phase, range and height, and the run's length.

**THE READINGS (fixed now), gunners firing, SHORTER and SHORTER+STEEPER each against HIGH on the same seeds:**
1. **Guns in:** "**IT GETS TO FIRE**" if at least 10 more trainers fire on their second pass; "**NOT SHOWN**" otherwise.
2. **The bomber:** "**IT HURTS THE BOMBER**" if at least 6 more of 32 fights have a second-pass hit; "**NOT SHOWN**" otherwise.
3. **Survival:** "**IT LIVES LONGER**" if at least 8 fewer returners are lost to the gunners; "**NOT SHOWN**" otherwise.
4. **Reported beside them, no reading:**
   - SHORTER+STEEPER against SHORTER (the sink rate alone, at the shorter dive)
   - the SILENT arms

**Expectations (written first):**

| expectation | SHORTER | SHORTER+STEEPER |
|---|---|---|
| Reading 1, IT GETS TO FIRE | 20 | 30 |
| Reading 2, IT HURTS THE BOMBER | 10 | 15 |
| Reading 3, IT LIVES LONGER | 10 | 15 |
| The dive happens (check 2 passes) | 85 | 85 |

The low weights are deliberate. The dive-shape round's SHORTER trainers were reached by the upper turrets while still held at 150 m, and this round does not change the hold.

**What it will not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- It tests one shorter height and one sink rate.
- If SHORTER loses its returners on the approach again, before the release, the length of the dive cannot have mattered. The report's held/released split shows that.

**Cost:** 192 fights of up to 400 s, about a minute. The tool will be `tools/ship/bomberShortDive.mjs`. Its output, `brain/rig-results/bomber-short-dive.json`, is committed unread, then read once with `--read`.
