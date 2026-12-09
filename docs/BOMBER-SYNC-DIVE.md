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
