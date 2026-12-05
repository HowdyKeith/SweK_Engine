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

## RESULT (2026-12-05; `brain/rig-results/bomber-trainer-stern.json`, 32 fights, committed unread at `d20da2267`, then read once with `--read`)

| arm | fights with a hit | hits | bomber down | fighters to the gunners | collided | to the ground | still flying |
|---|---|---|---|---|---|---|---|
| BASE | 0/8 | 0 | 0 | 12 | 12 | 0 | 0 |
| SILENT | 1/8 | 60 | 1 | 0 | 16 | 0 | 8 |
| WIDE | 0/8 | 0 | 0 | 12 | 12 | 0 | 0 |
| SILENT + WIDE | 1/8 | 60 | 1 | 0 | 16 | 0 | 8 |

**THE READING, BY THE RULE FIXED FIRST: THE GUIDANCE** (no arm landed a hit in 6 of 8 fights, nor in 3 to 5). As expected.

**But the log does not bear out the reading's gloss** ("the pursuit does not put the gun on the bomber"), and that has to be said plainly:
- **The gun IS put on the bomber.** With the gunners silent, the fighter that survives each fight holds about 222 m astern (the guidance's 220 m standoff) for over a minute, its trigger says fire on 600 ticks, and it fires all 300 rounds. Its predicted miss gets as small as 2.2-2.7 m, and is within the 7.4 m aim radius 22-30 % of its time inside 450 m.
- **And still nothing hits:** 0 hits from 300 rounds, in 7 of the 8 fights. The one exception (seed 104, fighter 2) landed 60 hits from 75 rounds, with a predicted miss as small as 1.8 m.
- **Why, from the bomber's own numbers** (looked at after the read, unregistered): the trigger fires when the predicted miss is within 0.35 of the span, 7.4 m at scale 2. But the bomber is hit only through its parts' spheres, radius 0.9-1.7 m. From astern it presents the fuselage, a disc about 3 m across, with the wings as thin lines out to 10 m either side. **A round the trigger calls a hit, 2-7 m off the centre, from astern misses almost everything.** So the WIDE arm could only make it worse, and it changed nothing. The registered arms asked the wrong side of the trigger: it is already far too generous for a stern shot, and the guidance's aim, about 2 m at its standoff, is not fine enough for what the trigger lets it shoot at.
- **Half the fighters are lost to each other, not to the ground.** In BASE, 12 of 24 fighters collide, in pairs, at the same tick, 310 m or more from the bomber: team-mates flying the same pursuit into the same point. **`docs/BOMBER-FASTER-FIGHTER.md`'s "12 to the ground" was these collisions**: its tally counted "collided" as grounded.
- The hold-fire rule: in BASE it held one fighter's trigger on 179 ticks, in one fight. With the gunners silent it held most of seed 104's trigger pulls (1,813 ticks over two fighters), and that is the one fight with hits. Breaking off never happened (0 in every fighter).

**So, answering the backlog's question:** it is the guidance and the trigger together, and not the gunners. The trigger's aim radius is the bomber's span, right for a beam shot and about five times too big for a stern shot, so the fighters fire from 220 m at a miss the hit volume cannot take. The guidance then holds that standoff and puts three fighters on one line, where they collide. The gunners only finish what is left: silenced, they change one fight of eight.

**Nothing in the tree changes on this round.** Two candidate next steps, neither built:
- a trigger that asks the bomber's PARTS (the predicted miss against the nearest part sphere, or the cross-section the bomber presents along the line of fire), not a span-sized sphere;
- spacing for the fighters (a lateral or height offset per fighter in the pursuit), so team-mates stop flying into one point.
Either is a change to the fight, and then `bomber-default-scale` can be decided against a stern attack that works.
