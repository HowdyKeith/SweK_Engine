# The jet fighter against the bomber, under today's default (backlog `bomber-jet-class`)

Keith, 2026-12-09: "lets do The jet fighter against the bomber."

## What is known before this round

- **Eight trainer rounds** (`docs/BOMBER-HEAD-ON-SECOND-PASS.md` through `docs/BOMBER-SYNC-DIVE.md`): a returning head-on trainer can be made to fire (the gun dive), but it is always lost, and no tactic brought a bomber down with the gunners firing.
  - `docs/BOMBER-TURRET-REACH.md`: the turrets kill a held target within 10 s out to 200-250 m, and never beyond 400 m.
  - A trainer at about 45 m/s closes on the bomber at only about 9 m/s from behind, so it lingers in that reach for tens of seconds.
- **`docs/BOMBER-FASTER-FIGHTER.md` (2026-11-30)** built the "jet" class: `brain/jetFight.mjs`'s light jet, 137-149 m/s, its gun and guidance, starts scaled x 3.1.
  - In the STERN attack, jets landed hits in every fight at every scale from 2 to 8. From scale 3 they shot every bomber down. In BEAM at scales 2-4 they were almost all lost, without a hit.
  - **That round flew the SPAN trigger** (the parts trigger became the default on 2026-12-08, `2ddd09972`), the `regular` gunners, 90 s, and never the HEAD-ON attack.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: the fighter class, `trainer` to `jet`** (`bomberFight.build`'s `fighterClass`).
- Both classes are flown as `bomberFight` builds them, the default fight: the parts trigger (now the default), the `regular` gunners, three fighters, scale 2, hold-fire on.
- No dive law and no height rule: each class's own pursuit and pilot, unchanged.

**The fights.** Fresh seeds 1401-1432 (32). The bomber rounds so far used 1-5, 101-108, 201-216, 301-316, 401-432, 501-532, 601-632, 701-732, 801-832, 901-932, 1001-1032, 1101-1132, 1201-1232 and 1301-1303. Every fight is 300 s.

**Eight arms, 256 fights:** {TRAINER, JET} x {HEAD-ON, STERN} x {gunners firing, SILENT}.
- HEAD-ON is the attack the trainer series studied.
- STERN replicates the faster-fighter round's finding under today's trigger.

**Reported per arm:**
- fights with a hit on the bomber; rounds hit / fired; bombers down
- fighters lost to the gunners, to collisions and to the ground; still flying
- **second passes:** fighters that left 600 m of the bomber after being within it, how many came back within 600 m, and how many fired after leaving

**THE READINGS (fixed now), gunners firing, JET against TRAINER of the same kind on the same seeds; for HEAD-ON and for STERN each:**
1. **The bomber:** "**THE JET BRINGS THE BOMBER DOWN**" if at least 8 more of 32 bombers are down.
2. **Survival:** "**THE JET LIVES LONGER**" if at least 8 fewer of 96 fighters are lost to the gunners.
3. **The second pass (HEAD-ON only):** "**THE JET'S SECOND PASS FIRES**" if at least 10 jets fire after first leaving 600 m. The trainer's head-on second pass has never fired without the dive law.

Otherwise each is "**NOT SHOWN**".

**Reported beside them, no reading:** the SILENT arms.

**Expectations (written first):**

| expectation | HEAD-ON | STERN |
|---|---|---|
| Reading 1, THE JET BRINGS THE BOMBER DOWN | 55 | 70 |
| Reading 2, THE JET LIVES LONGER | 50 | 45 |
| Reading 3, THE JET'S SECOND PASS FIRES | 65 | - |

**What it will not say.**
- It covers scale 2 only. The faster-fighter round showed the scale matters, and at scale 2 the bomber flies at 500 m, the jet guidance's altitude floor.
- One gunner setting, `regular`.
- The jet's starts are the trainer's scaled by 3.1. Its guidance was built for a duel, not for a bomber.

**Cost:** 256 fights of up to 300 s, a few minutes. The tool will be `tools/ship/bomberJetClass.mjs`. Its output, `brain/rig-results/bomber-jet-class.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-jet-class.json`, 256 fights, committed unread at `9b7bc6866`, sha256 e00a8201ba4bdeae..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, the eight arms on seed 9 (the gate's seed, not a round seed). Jets from astern brought the bomber down at 14 s and lost none. Jets head-on landed 58 hits, and all three were lost without firing after leaving. Trainers head-on landed 6. The gate pins these.

| arm | fights with a hit | rounds hit / fired | bomber down | lost to the gunners | collided (fighter / **bomber**) | flying at the end | left 600 m / came back / fired after leaving |
|---|---|---|---|---|---|---|---|
| TRAINER head-on | 5/32 | 42 / 42 | 0 | 94 | 2 / 0 | 0 | 47 / 47 / 0 |
| **JET head-on** | **32/32** | 1404 / 1533 | **21** (10 shot down, **11 rammed**) | **31** | 2 / **11** | 52 | 33 / 33 / 0 |
| TRAINER stern | 5/32 | 103 / 108 | 1 | 81 | 12 / 0 | 3 | 0 / 0 / 0 |
| **JET stern** | 29/32 | 1365 / 1475 | **14** (all shot down) | **57** | 2 / 0 | 37 | 8 / 6 / 0 |
| SILENT TRAINER head-on | 32/32 | 1920 / 2285 | 32 | 0 | 26 / 0 | 70 | 92 / 88 / 32 |
| SILENT JET head-on | 32/32 | 1404 / 1533 | 21 | 0 | 6 / 11 | 79 | 33 / 33 / 0 |
| SILENT TRAINER stern | 32/32 | 1920 / 2266 | 32 | 0 | 22 / 0 | 74 | 0 / 0 / 0 |
| SILENT JET stern | 29/32 | 1365 / 1475 | 14 | 0 | 6 / 0 | 90 | 54 / 50 / 0 |

**READING 1 (the bomber):**
- HEAD-ON **THE JET BRINGS THE BOMBER DOWN** (21 against 0). Said plainly: 11 of the 21 were a jet flying into the bomber, which the reading counts as down. By gunfire alone it is still 10 against 0, past the bar of 8.
- STERN **THE JET BRINGS THE BOMBER DOWN** (14 against 1, all by gunfire).

**READING 2 (survival):** HEAD-ON **THE JET LIVES LONGER** (31 lost to the gunners against 94); STERN **THE JET LIVES LONGER** (57 against 81).

**READING 3 (the second pass, head-on):** **NOT SHOWN.** 33 jets came back within 600 m, and none fired after leaving.

**What the fights show.**
- **It was the trainer, not the tactic.** The same attacks, by a fighter three times as fast, hit in every head-on fight and in 29 of 32 stern fights.
  - The bombers they brought down by gunfire fell fast: a median of 15.4 s head-on and 13.1 s from astern, each with the full 60 hits.
  - So a jet closes through the turrets' 200-250 m reach (`docs/BOMBER-TURRET-REACH.md`) in seconds, where a trainer lingered for tens of seconds.
- **The bomber's fate is settled before the gunners matter.** The firing and SILENT jet arms are identical in hits, rounds and bombers down, to the round.
  - The gunners take their toll on the jets afterwards: a median of 72 s into the fight head-on, and 17 s from astern. Jets survive more when they come head-on (52 still flying, against 37 from astern).
- **The head-on jet rams.** In 11 of 32 head-on fights a jet and the bomber collided. With the gunners silent, too, so it is the jet's guidance at 180+ m/s of closure, not the gunners. The jet's break-off (`dogfightTask.pursuit`'s break, built for a duel) does not keep it out of a target this size at this speed. That is a reading of the code, not measured.
- **The jet's second pass does not fire** (0 of 33 returners), as with the trainer's before the dive law.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| HEAD-ON reading 1, THE JET BRINGS THE BOMBER DOWN | 55 | **came** (21; 10 by gunfire) |
| STERN reading 1, THE JET BRINGS THE BOMBER DOWN | 70 | **came** (14) |
| HEAD-ON reading 2, THE JET LIVES LONGER | 50 | **came** (31 against 94) |
| STERN reading 2, THE JET LIVES LONGER | 45 | **came** (57 against 81) |
| HEAD-ON reading 3, THE JET'S SECOND PASS FIRES | 65 | did not (0) |

**What it does not say.**
- It covers scale 2 only, with `regular` gunners, and the jet's guidance as built for a duel.
- The rams are a guidance limit, not a tactic: a real pilot would not count a collision as a kill.
- Not registered: a jet break-off that keeps it out of the bomber. Then whether head-on still brings bombers down by gunfire alone, and whether a jet's second pass can be made to fire (the gun-dive law is the trainer's, written for its gains).
