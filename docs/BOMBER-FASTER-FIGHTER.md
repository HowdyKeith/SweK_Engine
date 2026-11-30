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
