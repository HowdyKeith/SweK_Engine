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

## RESULT (2026-12-06; `brain/rig-results/bomber-attack-direction.json`, 192 fights, committed unread at `4453a2a04`, sha256 638a20b4..., then read once with `--read`)

| arm | fights with a hit | rounds hit / fired | bomber down | to the gunners | collided (fighter) | still flying | median s within 600 m |
|---|---|---|---|---|---|---|---|
| STERN | 5/32 | 159/159 | 0 | 80 | 16 | 0 | 35.7 |
| BEAM | 0/32 | 0/0 | 0 | 80 | 16 | 0 | 32.7 |
| HEAD-ON | 6/32 | 52/52 | 0 | 52 | 4 | 40 | 8.3 |
| SILENT STERN | 32/32 | 1920/2272 | 32 | 0 | 38 | 58 | 51.9 |
| SILENT BEAM | 32/32 | 1920/2267 | 32 | 0 | 56 | 40 | 48.3 |
| SILENT HEAD-ON | 6/32 | 52/63 | 0 | 0 | 10 | 86 | 13.6 |

No fighter collided with the bomber or hit the ground in any arm.

**READING 1 (survival against the gunners):**
* BEAM against STERN: **NOT SHOWN** (80 against 80).
* HEAD-ON against STERN: **IT LIVES LONGER** (52 against 80, 28 fewer).

**READING 2 (the bomber):**
* BEAM against STERN: **NOT SHOWN** (0 fights with a hit against 5).
* HEAD-ON against STERN: **NOT SHOWN** (6 against 5).

**What the fights show.**
* **HEAD-ON lives longer by leaving.**
  * The 40 trainers still flying at 90 s were within 600 m for a median of 13.6 s, and only 1 of them fired.
  * The fighters it lost fell at a median of 10.7 s, during the one pass.
  * No trainer came back for a second pass within the fight's 90 s.
  * With the gunners silent, HEAD-ON lands the same 52 hits in the same 6 fights and downs no bomber. So the head-on pass is
    what limits it, not the gunners.
* **BEAM never fired.**
  * With the gunners firing, all 96 BEAM trainers were lost (80 to the gunners, 16 to collisions) before any of them fired.
  * With the gunners silent, BEAM downs every bomber, as STERN does.
  * So the gunners stop BEAM before it can shoot. They stop STERN after it has shot a little: 159 rounds, every one a hit, in
    5 fights.
* The parts trigger hit with every round it fired with the gunners firing (159/159 STERN, 52/52 HEAD-ON). With them silent it
  hit 85% (1920/2272).

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| HEAD-ON reading 1 LIVES LONGER | 55 | **came** |
| HEAD-ON reading 2 HURTS MORE | 40 | did not (6 against 5) |
| BEAM reading 1 LIVES LONGER | 35 | did not (80 against 80) |
| BEAM reading 2 HURTS MORE | 25 | did not (0 against 5) |
| SILENT HEAD-ON downs fewer bombers than SILENT STERN | 60 | **came** (0 against 32) |

**What it does not say.** Every arm is the trainer class, at scale 2, with three fighters, the `regular` gunners and 90 s, so
this says nothing of other aircraft. HEAD-ON's survival is the survival of trainers that left the fight; it is not a better
way to attack. Of these trainers in this arena.

**The separate decision is still Keith's:** whether the parts trigger becomes the trainers' default in `bomberFight.build`.
Nothing here changes the default.
