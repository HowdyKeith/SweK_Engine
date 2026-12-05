# Spacing the trainers so they stop flying into each other (the stern round's second candidate)

Keith, 2026-12-05: "Bomber parts-based trigger first, then the PVLP011 model round, all the suggested next rounds."

## What is known before this round

- `docs/BOMBER-TRAINER-STERN.md`: in BASE, 12 of 24 trainers collided, in pairs, 310 m or more from the bomber -- team-mates flying the same pursuit to the same point.
- `docs/BOMBER-PARTS-TRIGGER.md`: with the parts trigger and the gunners silent, every bomber went down, but 14 of 48 fighters still collided; with the gunners firing, 39 of 48 fell to the gunners and 6 collided.

## REGISTERED 2026-12-05, before its code and before any fight is flown

**THE ONE CHANGE: each fighter steers for its own part of the bomber.** The pursuit (`dogfightTask.pursuit`, unchanged) is handed, as the opponent's position, the centre of one named part of the bomber's hull (`bomber.mjs` `partCentres`, the bomber's real attitude) instead of the bomber's centre; the opponent's velocity is the bomber's. **Fighter 1 keeps the centre; fighter 2 steers for the left wing tip's sphere, fighter 3 for the right wing tip's** -- the principle: the two parts of the hull farthest apart, 17 m at scale 2, so the three aim points are 8.6 m apart, 1.4 times the trainers' 6 m collision range. Nothing else changes: the trigger, the hold-fire rule, the hit test and the gunners still use the whole bomber. Built as a craft option `aimPart` (a part's name) in `dogfightArena`, OFF by default, so every existing fight is what it was. The guidance's break-off then measures range to the aim point (a few metres different at 200 m and more; said, not hidden).

**Every arm uses the parts trigger** (`partsTrigger: true`), so the trigger's waste is not in the comparison.

**The fights.** `brain/bomberFight.mjs` as it stands (the trainer class, the stern attack, scale 2, three fighters, the `regular` gunners, 90 s). **Fresh seeds 301-316** (16; no bomber result has used them).

**Four arms over the same 16 seeds:** PARTS; SPACED (PARTS with the aim parts); SILENT + PARTS; SILENT + SPACED (the bomber's seats never firing, as before).

**Reported per arm:** fights with a hit on the bomber (of 16), rounds hit / fired, bombers down; fighters lost to the gunners, to collisions (split into a fighter with a fighter, and a fighter with the bomber, from the collision events) and to the ground; fighters still flying.

**THE READINGS (fixed now).**
1. **Collisions, with the gunners silent** (where they are not thinned out first): **"SPACING STOPS THE COLLISIONS"** if SILENT + SPACED loses at most 2 of 48 fighters to fighter-with-fighter collisions and fewer than SILENT + PARTS; **"FEWER COLLISIONS"** if fewer but more than 2; **"IT DOES NOT"** if not fewer.
2. **Against the gunners:** **"SPACING HELPS AGAINST THE GUNNERS"** if SPACED has a hit in at least 3 more fights than PARTS; **"NOT SHOWN"** otherwise.

**Expectation (written first).** Reading 1: STOPS 40, FEWER 45, DOES NOT 15. Reading 2: NOT SHOWN 75 (the gunners kill most fighters before collisions matter).

**Cost:** 64 fights, a few minutes. The tool is `tools/ship/bomberFighterSpacing.mjs`; its output (`brain/rig-results/bomber-fighter-spacing.json`) is committed unread, then read once.
