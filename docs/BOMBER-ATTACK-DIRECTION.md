# The trainers' attack direction against the gunners (backlog `bomber-trainer-gunner-survival`)

Keith, 2026-12-05: "yes, register 1 and 2, and 3, 4, and 5, after the three rounds"; this is the fourth.

## What is known before this round

- `docs/BOMBER-PARTS-TRIGGER.md`: the parts trigger lands 85-96 % of its rounds (the span trigger 4 %); with the gunners silent every bomber goes down; with them firing, the gunners shoot down 39 of 48 trainers.
- `docs/BOMBER-FIGHTER-SPACING.md`: aiming at different parts cuts collisions from 12 to 4 of 48 with the gunners silent; with them firing, 42-44 of 48 trainers fall to the gunners and a hit lands in 2 fights of 16 either way.
- Both rounds flew only the STERN attack, where a trainer closes slowly from behind, inside the tail and upper turrets' reach the whole way in. `brain/bomberFight.mjs` already places BEAM and HEAD-ON attacks (its KINDS); no registered round has compared them.

## REGISTERED 2026-12-06, before its code and before any fight is flown

**THE ONE CHANGE: the attack's direction.** `bomberFight.build`'s kind: STERN (as the two rounds before), BEAM (from the side, 500-700 m out) or HEAD-ON (ahead, 900-1,100 m out, the reciprocal heading), as the file places them now, unchanged. A head-on pass closes at the two aircraft's speeds added, so it changes the time in the gunners' reach by itself; that is the question, not a confound.

**Every arm uses the parts trigger** (`partsTrigger: true`), as the spacing round did. `aimPart` stays off (its gain was against collisions, not the gunners). Everything else is the spacing round's: the trainer class, scale 2, three fighters, the `regular` gunners, 90 s.

**The fights. Fresh seeds 401-432** (32; the bomber rounds so far used 1-5, 101-108, 201-216 and 301-316). **Six arms over the same 32 seeds:** STERN, BEAM, HEAD-ON, each with the gunners firing and SILENT (the bomber's seats never firing). 192 fights.

**Reported per arm:** fights with a hit on the bomber (of 32), rounds hit / fired, bombers down; fighters lost to the gunners, to collisions (fighter with fighter, fighter with the bomber) and to the ground; fighters still flying; and **each fighter's seconds inside 600 m of the bomber before it was shot down or the fight ended** (the time in the gunners' reach).

**THE READINGS (fixed now), gunners firing, each against STERN on the same seeds:**
1. **Survival:** for BEAM and for HEAD-ON, "**IT LIVES LONGER**" if it loses at least 8 fewer of 96 fighters to the gunners than STERN; "**NOT SHOWN**" otherwise.
2. **The bomber:** for BEAM and for HEAD-ON, "**IT HURTS THE BOMBER MORE**" if it has a hit in at least 6 more of 32 fights than STERN; "**NOT SHOWN**" otherwise.
3. **Reported beside them, no reading:** the SILENT arms (what each direction does with no one shooting back, so a direction that cannot hit at all is told from one that the gunners stop).

**Expectations (written first).** HEAD-ON, reading 1 LIVES LONGER 55, reading 2 HURTS MORE 40 (a fast pass is short for the gunners and for the trainer's own aim). BEAM, reading 1 LIVES LONGER 35, reading 2 HURTS MORE 25 (the beam crosses the waist and both turrets' arcs). SILENT HEAD-ON downs fewer bombers than SILENT STERN: 60.

**The separate decision, not this round's:** whether the parts trigger becomes the trainers' default in `bomberFight.build`. It changes every bomber fight's numbers and every gate golden that flies one, so it is Keith's call, asked when this round's result is in; nothing here changes the default.

**Cost:** 192 fights, a few minutes. The tool will be `tools/ship/bomberAttackDirection.mjs`; its output (`brain/rig-results/bomber-attack-direction.json`) is committed unread, then read once with `--read`.
