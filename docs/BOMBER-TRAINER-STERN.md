# Why the trainers' stern attack never hits the bomber (backlog `bomber-trainer-stern-no-hit`)

Keith, 2026-12-05: "Bomber stern first" (the suggested rounds: the bomber stern diagnostic, then the stations learner change, then where a size-tuned inhibition could live).

## What is known before this round

`docs/BOMBER-FASTER-FIGHTER.md`'s sweep: trainer fighters attacking the scale-2 bomber from astern land NO hit in any of 8 fights (seeds 101-108), nor in the gate's own seeds 1-4. At scale 2 they lose 12 of 24 to the gunners and 12 to the ground. That outcome is known; this round asks WHY, and it is a diagnostic: nothing in the tree changes on its reading.

## REGISTERED 2026-12-05, before its code and before any fight is flown

**The fights.** `brain/bomberFight.mjs` as it stands: the trainer class, the stern attack, the bomber at scale 2, three fighters, the `regular` gunners, 90 s, seeds 101-108 (the sweep's, whose totals are already read; the per-tick numbers below have never been looked at).

**Four arms, each over the same 8 seeds** (the arena built by `build()` and changed only as said, before its first tick):
- **BASE:** as the sweep.
- **SILENT:** every gun seat of the bomber decides as before but never fires (its command's `fire` forced false). Asks: is it the gunners?
- **WIDE:** every fighter's trigger tolerance x 3 (`guide.fireTolerance` 1 -> 3: fire when the predicted miss is within 3 aim radii, about 22 m at scale 2). The pursuit is unchanged. Asks: is it the trigger's aim radius?
- **SILENT + WIDE:** both.

**Logged per fighter, every tick, from the states the tick started with** (written to `brain/rig-results/bomber-trainer-stern.json`): the range to the bomber, the closing speed, whether the guidance is breaking off, `fireControl`'s answer (fire, miss, range), whether the trigger was held for a team-mate, rounds fired, hits on the bomber, friendly hits, the craft's status and altitude.

**Reported per arm and per fighter:** the time it first comes inside 450 m (the trigger's reach) and the time it spends there; its closest range; the ticks on which `fireControl` says fire, and of those the ticks held for a team-mate; rounds fired; hits on the bomber; friendly hits; how and when it ended (shot down, the ground, a collision, still flying); the smallest predicted miss it saw inside 450 m, and the share of its time inside 450 m with the predicted miss within 1 and within 3 aim radii; the share of its time breaking off. Per arm: the fights with a hit on the bomber (of 8), the hits, the fighters lost to the gunners and to the ground.

**The reading (fixed now), on the fights with a hit on the bomber:**
- **"THE GUNNERS"** if SILENT lands a hit in at least 6 of 8 fights;
- else **"THE TRIGGER"** if WIDE does;
- else **"THE GUNNERS AND THE TRIGGER TOGETHER"** if SILENT + WIDE does;
- else **"THE GUIDANCE"**: with no gunners and a trigger three times as wide the trainers still do not hit, so their pursuit does not put the gun on the bomber. The log then says how (never inside 450 m, the nose off, breaking off, the ground, or held for a team-mate).
- An arm landing a hit in 3 to 5 fights is reported as "IN PART" beside the reading, which is still taken from the first arm at 6 or more.

**Expectation (written first):** THE GUIDANCE. A 10 m/s closing speed from 400-600 m takes most of a minute to reach the 220 m standoff the guidance holds, all of it inside the gunners' reach; the 12 fighters to the ground say the pursuit is flown low.

**Cost:** 32 fights, a few minutes. The tool is `tools/ship/bomberTrainerStern.mjs`; its output is committed unread, then read once.
