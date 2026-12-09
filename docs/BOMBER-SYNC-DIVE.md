# The trainers dive together (backlog `bomber-sync-dive`)

Keith, 2026-12-09: "#1, with #2 alongside it as a cheap diagnostic". This is #1.

## What is known before this round

- `docs/BOMBER-GUN-DIVE.md` RESULT (seeds 1001-1032): the DIVE law gets a returning trainer to fire (37 of 39) and hit the bomber (144 of 148 rounds, 23 of 32 fights). Every returner was still lost, a median of 6.7 s after its first round. No bomber came down.
- `docs/BOMBER-BOOM-ZOOM.md` RESULT: breaking away does not save the trainer. With the gunners silent, pressing in brings down 31 of 32 bombers.
- **In every round so far the trainers come back ONE AT A TIME.** Each releases when it happens to reach its point, so each dive faces every turret that can reach it.
  - From above at 45 degrees that is the two upper turrets (`docs/BOMBER-SECOND-PASS-PHASE.md`: 40 of 40 losses outside the tail's cone).
  - Each gunner engages one target at a time (`physics/mechanics/gunSeats.mjs`'s hand gunner takes the target it can reach soonest).

## A DESIGN POINT, STATED BEFORE REGISTERING

The attack is from ABOVE ONLY. The dive law clamps its flight-path angle to +0.3 rad, so it cannot climb at a bomber 45 degrees above it. An attack from below would need another law. So "from different sides" becomes "together, from above", and that is what is tested.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: a SYNCHRONISED RELEASE.** It is stated, with chosen numbers, not fitted.

- As in the gun-dive round, a returning trainer is HELD at the bomber's altitude + 300 m.
- **WAIT:** once its horizontal range to the bomber is under **WAIT_RANGE = 340 m**, it is asked for the bomber's own airspeed plus **0.05 per metre** of horizontal range over **WAIT_POINT = 320 m**. So it closes slowly and stations about 320 m behind, still 300 m up, at a slant of about 440 m.
- **GO:** every waiting trainer is released together into the gun-dive round's DIVE law (imported, unchanged) at the first tick that either:
  - every trainer still flying that has left 600 m is waiting, or
  - the first of them has waited **WAIT_MAX = 45 s**.
- A trainer that arrives after a GO dives on its own as soon as it waits.

The rule is the run pilot given to the dive-shape tool's `heightRule`. The height rule's own release is set to 340 m horizontal, so the rule takes over as the trainer reaches the wait ring. The arms share one coordinator object per fight.

**Two arms:**
- **DIVE:** the gun-dive round's, unchanged (released under 300 m horizontally, one at a time).
- **SYNC:** the rule above.

Each arm is flown with the gunners firing and SILENT. Everything else is the gun-dive round's: HEAD-ON, the trainer class, scale 2, three fighters, the `regular` gunners, the parts trigger, 400 s.

**The fights.** Fresh seeds 1201-1232 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532, 601-632, 701-732, 801-832, 901-932, 1001-1032 and 1101-1132; the turret-reach diagnostic uses 1301-1303. Four arms, 128 fights.

**Checks, not readings:**
1. **The first pass** is the same in both arms on every seed, or the round is void.
2. **They go together:** in firing SYNC, among fights with two or more trainers released, at least half must have two or more trainers released within the same second. If not, SYNC is VOID.
3. **The rule flies:** in SILENT SYNC fewer than a quarter of the released trainers end on the ground or in the bomber, or SYNC is VOID.

**Reported per arm:** the gun-dive round's report; fights with a group release and the group sizes; seconds waited; and second-pass rounds hit per fight.

**THE READINGS (fixed now), gunners firing, SYNC against DIVE on the same seeds:**
1. **Survival:** "**IT LIVES LONGER**" if at least 8 fewer returners are lost to the gunners.
2. **More fire on the bomber:** "**IT HURTS THE BOMBER MORE**" if SYNC lands at least half again as many second-pass hits as DIVE, and at least 20 more.
3. **The bomber:** "**IT BRINGS THE BOMBER DOWN**" if at least 4 more of 32 bombers are down.

Otherwise each is "**NOT SHOWN**". If SYNC is void, each is "VOID".

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT LIVES LONGER | 20 |
| Reading 2, IT HURTS THE BOMBER MORE | 45 |
| Reading 3, IT BRINGS THE BOMBER DOWN | 25 |
| Check 2, they go together | 70 |
| Check 3, the rule flies | 80 |

**What it will not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- It tests one wait point, the arrival from above only, and at most three trainers (fewer if the first pass costs some).
- How the hand gunner chooses among several targets is the gunner model's, unchanged and unexamined here.

**Cost:** 128 fights of up to 400 s, about a minute. The tool will be `tools/ship/bomberSyncDive.mjs`. Its output, `brain/rig-results/bomber-sync-dive.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-sync-dive.json`, 128 fights, committed unread at `82b110c4e`, sha256 a574209c9e08d05d..., then read once with `--read`)

**Seen before the read, said plainly:**
- Building the tool, I flew seed 9 (the gate's seed, not a round seed). It found a bug: a trainer still on its way was counted as waiting, so the GO came at once. That was fixed before any round fight, at `871c2125b`, and the gate guards it (sabotage Q1).
- After the fix, on seed 9, SYNC grouped two returners into one dive, and both were lost about 11 s later.
- In SILENT SYNC two waiters collided with each other. The registered rule does not space waiters, and it was not changed.

**All three checks pass:**
- check 1, the first pass, in 64 groups
- check 2, they go together: 11 of 11 fights with two or more diving had two dive within a second
- check 3, the rule flies: none of 81 on the ground or in the bomber

| arm | returners | shot down | **collided with a fighter** | still flying | fired on the second pass | second-pass rounds hit / fired | fights with a second-pass hit | bomber down |
|---|---|---|---|---|---|---|---|---|
| DIVE | 43 | 43 | 0 | 0 | 43 | 171 / 173 | 26/32 | 0 |
| SYNC | 43 | 31 | **12** (4 still waiting) | 0 | 38 | 149 / 149 | 26/32 | 0 |
| SILENT DIVE | 82 | 0 | (22 all fighters) | - | 79 | 1871 / 2482 | 32/32 | 32 |
| SILENT SYNC | 82 | 0 | **50** (38 still waiting) | 32 | 42 | 1860 / 2569 | 32/32 | 31 |

**READING 1 (survival): IT LIVES LONGER -- BY ITS LETTER ONLY, AND SAID PLAINLY.**
- The reading counted returners lost TO THE GUNNERS: 31 against 43, which is 12 fewer, so the bar of 8 is met.
- But the 12 that the gunners did not get COLLIDED WITH EACH OTHER, 4 of them while still waiting. No returner in either arm was flying at the end.
- The reading as I registered it counted one cause of death. The true count is that SYNC loses 43 of 43, as DIVE does.

**READING 2 (more fire on the bomber): NOT SHOWN.** 149 second-pass hits against 171; fewer, not more.

**READING 3 (the bomber): NOT SHOWN.** 0 against 0.

**What the fights show.**
- **Most dives were not together.** Of 38 SYNC trainers that dove, 26 waited no time at all. They reached the wait ring with no other trainer back (the rest were lost on the first pass or still coming), so the rule released them at once.
  - A group dive happened in only 11 of 32 fights. Those that waited waited a median of 13 s.
- **Waiting together is dangerous to the trainers themselves.** The rule sends every waiter to the same station, 320 m behind and 300 m up, so they collide. That was 12 in the firing arm, and 50 with the gunners silent, where waiters lived long enough to meet.
  - With the gunners silent, SYNC still brought down 31 of 32 bombers. DIVE brought down 32.
- **A group dive did not save its trainers.** In the 11 fights with a group, the returners were still shot down.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, IT LIVES LONGER | 20 | came by its letter; **not in substance** (collisions, not survival) |
| Reading 2, IT HURTS THE BOMBER MORE | 45 | did not (149 against 171) |
| Reading 3, IT BRINGS THE BOMBER DOWN | 25 | did not |
| Check 2, they go together | 70 | **came** (11 of 11) |
| Check 3, the rule flies | 80 | **came** |

**What it does not say.**
- It covers the trainer class only, at scale 2, against `regular` gunners.
- A sync rule that spaces its waiters (different stations, or different directions) was not tested.
- The turret-reach diagnostic (`docs/BOMBER-TURRET-REACH.md`) puts the killing reach at about 200-250 m, and finds the beam, level, to be the gunners' weak spot. A beam-level attack that points its gun is the design that measurement points to. It is not registered.
