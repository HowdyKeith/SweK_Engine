# The bomber's faster fighter class, and the scale sweep (backlog `bomber-faster-fighter-class`)

Keith, 2026-11-30: "fly-lplc2-population-gf and bomber-faster-fighter-class".

## Why

`physics/mechanics/bomber.mjs` keeps the bomber at scale 2 (a 21 m span) and says why: a bomber of scale s cruises at about 30 sqrt(s) m/s, and the trainer-class fighters top out at 52.8 m/s. At s = 2 (42.4 m/s) a trainer can close on it from behind; at s = 4 (the B-29's own span, 60 m/s) it cannot. Raising the scale needed a faster fighter class.

## What was built (before the sweep below is run)

* **`brain/bomberFight.mjs` has fighter classes:**
  * **"trainer"** is the default, and the fight as it always was, to the bit (the gate's sections 1-6 and the page gate unchanged).
  * **"jet"** is `brain/jetFight.mjs`'s light jet: `JET_TRAINER`'s model, `JET_GUN` (800 m/s, 1.5 s rounds), `GUIDE_JET` and `jetFightPilot`. Its fight is laid out as jetFight lays out the trainer's: every start distance and height offset x 3.1, every speed x 140/45 (44-48 m/s becomes 137-149).
* **`brain/dogfightArena.mjs`:** a round now lives as long as its OWN gun says. Before, every round took the first craft's life, which is wrong for a jet's 1.5 s gun beside the bomber's 2 s. Every fight before this had one round life throughout, so nothing else changed (the arena's, jetFight's and the bomber page's gates green).
* **Gated:** `brain/bomberFight-selfcheck.mjs` section 7, with 13 mutants, all red.

## The sweep (its method fixed before it is run)

* **Cells:** the bomber at scales 2, 3, 4, 6 and 8; each fighter class; the stern, beam and head-on attacks; seeds 101 to 108. Three fighters, the `regular` gunners, 90 s: 240 fights, each flown once by `tools/ship/bomberScaleSweepCmd.mjs` to `brain/rig-results/bomber-scale-sweep.json`, committed unread, then read once.
  * **The seeds are fresh.** Seeds 1 to 5 appear in the gates. One fight (seed 1, stern, jet, scale 4) was flown as a smoke test before this was written and its end time was seen (15.1 s). So was the gate's seed 3 beam jet fight (21.4 s).
* **Reported per (class, scale, attack):**
  * the fights in which the fighters land at least one hit on the bomber;
  * the hits on the bomber;
  * the fights the bomber is shot down in;
  * the fighters shot down, and the fighters lost to the ground;
  * the bomber's engines lost.
* **The reading per (class, scale), on the STERN attack** (the one the speed argument is about):
  * **"REACHES"** if at least 6 of the 8 fights land a hit;
  * **"DOES NOT REACH"** if at most 2;
  * **else "SOMETIMES".**
  It is descriptive: nothing in the tree changes on it.
* **Expected:** the trainer REACHES at scale 2 and DOES NOT REACH by scale 4. The jet REACHES at every scale, though at scale 2 the bomber flies at 500 m, which is the jet guidance's altitude floor.
* **THE DEFAULT SCALE IS NOT DECIDED HERE.** Moving it above 2 would change the bomber page and its model swap's fit; it is a separate step, offered with the result.

## The sweep's result (2026-11-30; `brain/rig-results/bomber-scale-sweep.json`, 240 fights, committed unread at `9ebcdf08d`, then read once)

**The stern reading (fixed first):**

| scale | 2 | 3 | 4 | 6 | 8 |
|---|---|---|---|---|---|
| **trainer** | DOES NOT REACH (0/8) | DOES NOT REACH (0/8) | DOES NOT REACH (0/8) | DOES NOT REACH (0/8) | DOES NOT REACH (0/8) |
| **jet** | REACHES (8/8) | REACHES (8/8) | REACHES (8/8) | REACHES (8/8) | REACHES (8/8) |

**Each cell** (fights with a hit on the bomber / 8; the bomber shot down; fighters shot down / 24):

| | stern | beam | head-on |
|---|---|---|---|
| trainer, scale 2 | 0; 0; 12 (and 12 to the ground) | 0; 0; 16 | 2; 0; 11 |
| trainer, scale 4 | 0; 0; 0 | 0; 0; 0 | 4; 0; 4 |
| trainer, scale 8 | 0; 0; 0 | 0; 0; 0 | 6; 2; 2 |
| jet, scale 2 | 8; 5; 6 | 0; 0; 22 | 8; 5; 7 |
| jet, scale 4 | 8; **8**; 2 | 0; 0; **24** | 8; 5; 9 |
| jet, scale 8 | 8; 8; 0 | 8; 8; 1 | 8; 8; 0 |

(Scales 3 and 6 are in the file and lie between.)

**Against the expectation (written first):**
- The jet REACHES at every scale: YES.
- The trainer REACHES at scale 2: **NO.** It lands no hit in a stern attack at any scale.

**What it says.**
- **The jet class does what the class was for.** In the stern attack (the one the speed argument is about) jets land hits in every fight at every scale from 2 to 8, including the B-29's own scale 4. From scale 3 they shoot the bomber down in every stern fight.
- **THE TRAINER'S STERN ATTACK NEVER LANDED A HIT, AT SCALE 2 EITHER, and that is not this round's doing.** The gate's own seeds 1 to 4 (the fights as pinned before this round) give 0 hits on the bomber in all four stern fights too. The fighters are shot down or fly into the ground.
  - So `bomber.mjs`'s header is right that a trainer can CLOSE on a scale-2 bomber (a 10 m/s gap) and wrong to imply that closing is enough. The default of 2 was chosen to give the trainers a stern attack that, measured, they never complete.
  - The trainers do hit in head-on attacks, more as the bomber grows (a bigger target): 2 of 8 fights at scale 2, 6 of 8 at scale 8.
- **The jets' beam attack fails at scales 2 to 4:** almost every jet is shot down (22 to 24 of 24) and none hits. It works from scale 6. Not looked into: the beam layout is the trainer's scaled by 3.1, and the jet's guidance was built for a duel.
- **The fights are lopsided both ways:** trainers cannot hurt the bomber from behind, and jets from scale 3 always kill it from behind. Neither is a balanced default.

**The default scale is unchanged (2), as this note said it would be.** Two candidate next steps, neither built:
- why the trainers' stern attack never lands a hit (backlog `bomber-trainer-stern-no-hit`);
- a page choice of fighter class, and the default scale with it, as a decision (backlog `bomber-default-scale`).

**Correction (2026-12-05, `docs/BOMBER-TRAINER-STERN.md`):** "12 to the ground" in the trainer's scale-2 stern cell were mid-air collisions between team-mates, not crashes. The tally counts "collided" with the ground losses.
