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
