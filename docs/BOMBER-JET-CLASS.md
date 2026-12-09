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
