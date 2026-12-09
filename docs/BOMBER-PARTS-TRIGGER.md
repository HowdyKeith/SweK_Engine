# A trigger that asks the bomber's parts (backlog `bomber-trainer-stern-no-hit`'s first candidate)

Keith, 2026-12-05: "Bomber parts-based trigger first, then the PVLP011 model round, all the suggested next rounds."

## What is known before this round

`docs/BOMBER-TRAINER-STERN.md`: from astern the trainers hold the 220 m standoff and fire on a predicted miss up to 7.4 m (the bomber's aim radius, 0.35 of its span), but a round hits the bomber only through its part spheres (radius 0.9-1.7 m). With the gunners silenced, 7 of 8 fights took no hit from 300 rounds. The trigger fires at a miss the hit volume cannot take.

## REGISTERED 2026-12-05, before its code and before any fight is flown

**THE ONE CHANGE: the parts trigger.** When the target is a bomber, the fighter fires only when the gun's round, on the same straight-line prediction `fireControl` already makes, passes within a part's OWN radius of that part's centre, for at least one part (each part's centre moved on the bomber's velocity to the round's time of flight; the tolerance is the guide's `fireTolerance`, 1, times the part's radius). Nothing else changes: the pursuit, the standoff, the range limit (450 m), the hold-fire rule (it still uses the bomber's aim radius as its size), the gunners and the hit test. Built as `dogfightTask.fireControlParts` and a craft option `partsTrigger` in `dogfightArena`, OFF by default, so every existing fight is what it was.

**The fights.** `brain/bomberFight.mjs` as it stands: the trainer class, the stern attack, the bomber at scale 2, three fighters, the `regular` gunners, 90 s. **Fresh seeds 201-216** (16; no bomber result has used them).

**Three arms over the same 16 seeds:**
- **BASE:** as built (the span trigger).
- **PARTS:** every fighter `partsTrigger: true`.
- **SILENT + PARTS:** PARTS with the bomber's seats never firing (as the stern round's SILENT).

**Reported per arm:** fights with a hit on the bomber (of 16), hits, rounds fired, hits per 100 rounds, bombers down, fighters lost to the gunners, to collisions and to the ground.

**THE READING (fixed now), on fights with a hit on the bomber:**
- PARTS: **"THE PARTS TRIGGER HITS"** at 8 or more of 16; **"IN PART"** at 3 to 7; **"NOT ENOUGH"** at 2 or fewer.
- SILENT + PARTS, read the same way, says what the gunners take away from it.
- BASE is the control: if BASE itself lands a hit in 3 or more of these 16 fights, the seeds are not like the stern round's and that is said beside the reading.

**Expectation (written first):** PARTS: IN PART 50, HITS 25, NOT ENOUGH 25 -- the fighters' aim at the standoff (about 2 m) is about a fuselage sphere's radius, so the trigger should find solutions, but half the fighters are still lost to collisions and the gunners still shoot. SILENT + PARTS: HITS. Hits per 100 rounds should rise far above BASE's.

**Cost:** 48 fights, a few minutes. The tool is `tools/ship/bomberPartsTrigger.mjs`; its output (`brain/rig-results/bomber-parts-trigger.json`) is committed unread, then read once.

**Sabotage log (before the flight):** 7 mutants of `fireControlParts` and the arena's option, swept against `brain/dogfightArena-selfcheck.mjs`, 7 red. The first sweep left "the parts are not moved on the target's velocity" green (every test shot flew along the bomber's track); a crossing-target row was added and it then read red.

## RESULT (2026-12-05; `brain/rig-results/bomber-parts-trigger.json`, 48 fights, committed unread at `25ba507b4`, then read once with `--read`)

| arm | fights with a hit (of 16) | rounds hit / fired | per 100 rounds | bomber down | fighters to the gunners | collided | to the ground | still flying |
|---|---|---|---|---|---|---|---|---|
| BASE | 4 | 107 / 2,582 | 4.1 | 1 | 39 | 6 | 0 | 3 |
| PARTS | 4 | 107 / 112 | 95.5 | 1 | 39 | 6 | 0 | 3 |
| SILENT + PARTS | 16 | 960 / 1,130 | 85.0 | 16 | 0 | 14 | 0 | 34 |

**THE READING, BY THE RULE FIXED FIRST: PARTS "IN PART" (4 of 16); SILENT + PARTS "THE PARTS TRIGGER HITS" (16 of 16).** And the control's flag: **BASE itself hit in 4 of these 16 fights**, so these seeds are not like the stern round's (0 of 8 there).

**Expectations against the printed numbers:** PARTS IN PART (50) -- HIT. SILENT + PARTS HITS -- HIT. Hits per 100 rounds far above BASE's -- HIT (96 against 4).

**What it says.**
- **With the gunners firing, the parts trigger changes nothing but the waste.** PARTS lands the same hits as BASE in the same four fights (107 each; 33, 60, 9 and 5) and loses the same 39 fighters to the gunners, but from 112 rounds instead of 2,582. The span trigger's other 2,470 rounds hit nothing. The fights end at the same times, so the outcome is decided by the gunners before the trigger matters: they shoot down 39 of 48 fighters, most within 40-60 s.
- **With the gunners silent, the parts trigger is the whole difference.** The stern round's SILENT arm (the span trigger) hit in 1 of 8 fights, its survivors emptying 300 rounds on misses. Here every one of the 16 bombers goes down, from 71 rounds or fewer each, 85 of every 100 rounds hitting. A fighter that waits for a solution on a part gets one, and keeps the ammunition to use it.
- **So the stern round's question has its full answer:** the span trigger wasted the magazine, and the gunners kill the fighters. Fixing the trigger is necessary and not enough; with the gunners firing, the fighters do not live long enough.
- **Collisions remain:** 14 of 48 fighters collide in SILENT + PARTS, always in pairs, with no gunner to thin them out first. The spacing round is next.

**Nothing in the default fight changes on this round:** `partsTrigger` stays off by default. Making it the trainers' default is a one-line change in `bomberFight.build` that changes every bomber fight's numbers, so it is left to a decision, not taken here.
