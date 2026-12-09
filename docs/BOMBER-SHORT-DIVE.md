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

## RESULT (2026-12-09; `brain/rig-results/bomber-short-dive.json`, 192 fights, committed unread at `4ac21c5d8`, sha256 e014a02e400783be..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, the six arms on seed 9 (the gate's seed, not a round seed). With the gunners silent the shorter dives were released; with them firing, both shorter arms lost their returners while still held.

**Check 1, the first pass, holds** (64 groups). **Check 2, the dive happens, passes for every arm.** With the gunners silent, HIGH released 75 of 75 returners, SHORTER 65 of 81 and SHORTER+STEEPER 65 of 81. The fix worked: the dive-shape round's SHORTER released none.

**But with the gunners firing, no SHORTER trainer reached its release.** All 43 returners in both shorter arms were shot down while still HELD 150 m up. That was at a median slant range of 297 m, before the 250 m where the release would have come. The registration named this case ("If SHORTER loses its returners on the approach again ... the length of the dive cannot have mattered").

So the two shorter arms are the same fight with the gunners firing. Their 12 m/s sink never came into play.

| arm | second-pass rounds fired | fights with a second-pass hit | released | returners | returners lost to the gunners | second-pass losses held / released | median loss range, height | median run |
|---|---|---|---|---|---|---|---|---|
| HIGH | 0 | 0/32 | 43 | 43 | 43 | 0 / 43 | 263 m, +211 m | 23.0 s to loss |
| SHORTER | 0 | 0/32 | **0** | 43 | 43 | **43 / 0** | 297 m, +150 m | - |
| SHORTER+STEEPER | 0 | 0/32 | **0** | 43 | 43 | **43 / 0** | 297 m, +150 m | - |
| SILENT HIGH | 2004 | 30/32 | 75 | 75 | 0 | - | - | 82.1 s to the first second-pass round |
| SILENT SHORTER | 1987 | 30/32 | 65 | 81 | 0 | - | - | **41.9 s** to the first second-pass round |
| SILENT SHORTER+STEEPER | 1974 | 30/32 | 65 | 81 | 0 | - | - | 41.2 s to the first second-pass round |

- Every firing arm had a first-pass hit in 9 of 32 fights (87 rounds hit from 88 fired), and lost 94 trainers to the gunners and 2 to collisions.
- With the gunners silent, every arm brought down 31 of 32 bombers.

**READINGS:**
- SHORTER against HIGH: reading 1 **NOT SHOWN** (0 against 0), reading 2 **NOT SHOWN** (0 against 0), reading 3 **NOT SHOWN** (43 lost against 43).
- SHORTER+STEEPER against HIGH: all three **NOT SHOWN**, the same numbers.

**What the fights show.**
- **The shorter dive does halve the run, but only when no one is shooting.** With the gunners silent, a released SHORTER trainer took a median of 42 s to its first second-pass round, against HIGH's 82 s. The 12 m/s sink added nothing there (41.2 s), since a 150 m drop is short either way.
- **Held 150 m above, a trainer is inside the upper turrets' reach; held 300 m above, it is not.**
  - Across this round and the phase round, no trainer held at +300 m was lost on the approach (one in the phase round's LOW, at -300 m).
  - Every returner held at +150 m was lost on the approach, at about 300 m slant.
  - So in this arena the upper turrets kill at something like 300 m. To be safe while waiting, a trainer has to stay out of that reach. And to fire on the bomber it has to come into it.
- **Not measured, said as a reading of the code, not a finding:** a trainer's gun is fixed to its nose. Held above, or in a 4 m/s sink, its nose never points at the bomber, so its trigger (which fires out to 450 m, `dogfightTask.MAX_RANGE`) never fires. The gunners need no such alignment.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| SHORTER reading 1, IT GETS TO FIRE | 20 | did not |
| SHORTER+STEEPER reading 1, IT GETS TO FIRE | 30 | did not |
| SHORTER reading 2, IT HURTS THE BOMBER | 10 | did not |
| SHORTER+STEEPER reading 2, IT HURTS THE BOMBER | 15 | did not |
| SHORTER reading 3, IT LIVES LONGER | 10 | did not |
| SHORTER+STEEPER reading 3, IT LIVES LONGER | 15 | did not |
| SHORTER: the dive happens (check 2) | 85 | **came** (65 of 81) |
| SHORTER+STEEPER: the dive happens (check 2) | 85 | **came** (65 of 81) |

**What it does not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- The upper turrets' killing range is inferred from where the trainers fell, not measured as a range.
- What the evidence points to next, not registered: a re-attack that points the trainer's nose, and so its gun, at the bomber from outside about 300 m. That would be a real dive at a steep nose-down attitude, which the PD autopilot's altitude-and-rate laws do not fly at all. Or it means accepting that these gunners stop any second pass by this trainer.
