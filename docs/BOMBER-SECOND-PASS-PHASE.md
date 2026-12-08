# Where the second pass from above or below is stopped (backlog `bomber-second-pass-phase`)

Keith, 2026-12-08: "do the cheapest next round, record the phase".

## What is known before this round

- `docs/BOMBER-SECOND-PASS-ANGLE.md` RESULT (seeds 601-632): the returning head-on trainers were shot down before firing a single second-pass round. This held from behind, from 300 m above (HIGH) and from 300 m below (LOW).
  - The returners from HIGH and LOW lived longer once back within 600 m: a median of 50 s and 48 s, against 35 s from behind.
  - "Not recorded: whether a returner fell while still HELD at its height or after its RELEASE into the dive or climb."
- **The arcs** (`physics/mechanics/bomber.mjs`): the tail turret reaches a cone of +-0.6 rad about straight back. The upper and lower turrets each reach a hemisphere. A trainer shot down more than 0.6 rad off straight back, in the bomber's own frame, can only have been shot by an upper or a lower turret.
  - That is geometry, not attribution. The arena records which aircraft fired a round, not which seat.

## REGISTERED 2026-12-08, before its code and before any fight is flown

**NO CHANGE TO THE FIGHT.** This round flies the angle round's three firing arms exactly, using `tools/ship/bomberSecondPassAngle.mjs`'s `armArena` and height rule, unchanged:
- BEHIND (offset 0), HIGH (+300 m), LOW (-300 m)
- 400 s, head-on, the trainer class, scale 2, three fighters, `regular` gunners, the parts trigger on

It adds RECORDING only. For every trainer lost to the gunners, at the tick it is destroyed:
- **its phase:**
  - FIRST: it never left 600 m, so it was lost on the first pass
  - HELD: it had left 600 m and was being flown at the bomber's altitude plus the offset
  - RELEASED: its horizontal range had fallen under 300 m and it was diving or climbing in
  - In BEHIND, a returner is never held. Its phases are FIRST and RETURNED.
- **where it was:** the range to the bomber, and the angle off the bomber's straight-back axis in the bomber's body frame. Each loss is then marked OUTSIDE THE TAIL'S CONE (more than 0.6 rad off) or INSIDE.

**The fights.** Fresh seeds 701-732 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532 and 601-632. Three arms, gunners firing only, 96 fights. No silent arms: the angle round already showed silent trainers bring every bomber down, and this round asks only where the gunners stop them.

**A check, not a reading.** Each fighter's first-leave time must be the same in the three arms on a seed, as in the angle round. If not, the round is void.

**THE READINGS (fixed now), on the returners lost to the gunners in each of HIGH and LOW:**
1. **Where it is stopped:**
   - "**STOPPED ON THE APPROACH**" if at least two thirds of them were HELD when destroyed
   - "**STOPPED IN THE RUN**" if at least two thirds had been RELEASED
   - "**BOTH**" otherwise
2. **Which guns could reach:** "**OUTSIDE THE TAIL'S CONE**" if at least two thirds of them were more than 0.6 rad off the bomber's straight-back axis when destroyed; "**NOT SHOWN**" otherwise.
3. **Reported beside them, no reading:** BEHIND's returners' angles. This tells whether the chase from behind is really inside the tail's cone, as the angle round assumed.

**Expectations (written first):**

| expectation | HIGH | LOW |
|---|---|---|
| Reading 1, STOPPED ON THE APPROACH | 55 | 50 |
| Reading 1, STOPPED IN THE RUN | 25 | 30 |
| Reading 2, OUTSIDE THE TAIL'S CONE | 70 | 70 |

BEHIND's returners mostly inside the tail's cone (more than half): 65.

**What it will not say.** It does not say which seat fired the killing round, only which seats could have. It covers the trainer class only, at scale 2, against `regular` gunners.

**Cost:** 96 fights, under a minute. The tool will be `tools/ship/bomberSecondPassPhase.mjs`. Its output, `brain/rig-results/bomber-second-pass-phase.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-08; `brain/rig-results/bomber-second-pass-phase.json`, 96 fights, committed unread at `915d0a333`, sha256 1e5c6e54ac6b937f..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, three fights on seed 9 (the gate's seed, not a round seed). In HIGH, both returners were lost RELEASED, outside the tail's cone. The gate pins that.

**The first-pass check holds** on all 32 seeds. The round is not void.

| arm | lost to the gunners | first pass | second pass | held | released | returned (BEHIND) | outside the tail's cone | median angle off the tail | median range | median height vs the bomber |
|---|---|---|---|---|---|---|---|---|---|---|
| BEHIND | 92 | 50 | 42 | 0 | 0 | 42 | 0 of 42 | 0.154 rad | 325 m | 0 m |
| HIGH +300 m | 90 | 50 | 40 | 0 | **40** | 0 | **40 of 40** | 1.077 rad | 267 m | +214 m |
| LOW -300 m | 94 | 50 | 44 | 1 | **43** | 0 | **35 of 44** | 0.649 rad | 312 m | -224 m |

Rounds fired: 85 in each arm. Those are the first passes, which the check holds identical. No arm fired more.

**READING 1 (where it is stopped):** HIGH **STOPPED IN THE RUN** (40 of 40 released); LOW **STOPPED IN THE RUN** (43 of 44 released).

**READING 2 (which guns could reach):** HIGH **OUTSIDE THE TAIL'S CONE** (40 of 40); LOW **OUTSIDE THE TAIL'S CONE** (35 of 44).

**What the fights show.**
- **The approach is safe; the run is not.**
  - Held 300 m above or below while it caught up, a trainer was almost never lost: 1 of 84.
  - Once released into its dive (or climb), it was shot down on the way in. That was at a median range of 267 m from above and 312 m from below, still about 210-220 m above or below the bomber.
  - The release happens at a slant range of at least 424 m (300 m across, 300 m up), so these trainers fell in the first part of the run, well short of firing.
- **From above, every loss was where only the upper turrets reach.** The median was 1.08 rad (62 degrees) off the tail, and none was within the tail's 0.6 rad. So the two upper turrets alone stop the dive.
- **From below, most were outside the tail's cone too (35 of 44), but less clearly.** The median was 0.65 rad, just past its edge: a climbing trainer comes up toward the bomber's tail axis.
- **From behind, the chase is inside the tail's cone, as the angle round assumed.** All 42 were inside, at a median of 0.15 rad. That is about the bomber's own nose-up attitude, so they were nearly dead astern.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| HIGH reading 1 STOPPED ON THE APPROACH | 55 | did not (0 of 40 held) |
| LOW reading 1 STOPPED ON THE APPROACH | 50 | did not (1 of 44 held) |
| HIGH reading 1 STOPPED IN THE RUN | 25 | **came** (40 of 40) |
| LOW reading 1 STOPPED IN THE RUN | 30 | **came** (43 of 44) |
| HIGH reading 2 OUTSIDE THE TAIL'S CONE | 70 | **came** (40 of 40) |
| LOW reading 2 OUTSIDE THE TAIL'S CONE | 70 | **came** (35 of 44) |
| BEHIND's losses mostly inside the tail's cone | 65 | **came** (42 of 42) |

**What it does not say.**
- It does not say which seat fired the killing rounds, only that the tail could not reach them. From above that leaves the upper turrets, from below mostly the lower ones.
- No occlusion is modelled, so a turret's view through its own bomber is not blocked.
- It covers the trainer class only, at scale 2, against `regular` gunners.
- **What would follow:** a faster or steeper run (release closer, or from higher), so less time is spent in the run before reaching firing range. It is not registered.
