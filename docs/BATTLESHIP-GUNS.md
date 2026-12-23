# The space battleship's guns, and its attackers (backlog `battleship-guns`)

Keith, 2026-12-23: "lets do all 4 rounds", the first of the four suggested. On the bomber's page the gunners' lead calculation gave up on fast targets, and no gunner could hit a jet coming head-on (`docs/BOMBER-JET-HEADON-GUNS.md`). The space battleship's gunners use the same calculation. Are they silenced too?

## What is known before this round

- **The calculation** (`flightGuns.aimSolution`) repeats a step at most 40 times. For a target that closes or leaves at more than about half the round's speed that is too few, and it answers that no round can reach it. `handGunner`'s `fullLead` carries it on. `bomber.html` asks for that; `space-battleship.html` does not.
- **The battleship's rounds are fast:** 500 units a second from the main turrets, 1100 from the point defence.
- **Its attackers** start at rest 350 to 500 units out. The page offers four pilots for them (and two on hand weights or imported, and a mix): the PD autopilot, which it opens with, and three trained networks: shipped, league-trained and close-quarters.

## What was found on practice seeds, before registering

Seeds 21-36 or 21-28 (not round seeds), eight attackers, 120 s.

**The guns are not silenced.** No attacker in reach moved faster than 44.7 units a second against the ship, a twelfth of the slowest round. Every fight flown with the lead as it is and carried on came out the same in every number: 128 of 128 with the PD autopilot, 256 of 256 over the four pilots.

**The close-quarters pilot cannot fly there.** Its fighters turn faster and faster, by about 18 rad/s every second. Of 256, all passed 100 rad/s (16 turns a second), at 5.6 s by the median, and 206 went on to numbers no fighter can have (past a million), from 8.1 s. The other pilots' fighters peaked at 40.1 rad/s.

| attackers' pilot, `regular` gunners | the ship wins | the attackers win | neither, at 120 s | of | most spin, median |
|---|---|---|---|---|---|
| PD autopilot (the page) | 32 | 0 | 0 | 32 | 0.3 rad/s |
| shipped | 28 | 4 | 0 | 32 | 4.7 |
| league-trained | 32 | 0 | 0 | 32 | 7.2 |
| **close-quarters** | 3 | 0 | **29** | 32 | out of control |

- **Why nobody saw it:** `brain/battleshipFight-selfcheck.mjs` holds that this pilot "does the ship NO damage" and that the ship wins all twelve of its fights, and puts it down to the pilot's training. That gate, and the page's own, fly the first-order rotation step they were measured with (`physics/mechanics/rigidBody6dofEuler.mjs`). The page flies RK4. Under the old step the fighters spin out of control just the same (256 of 256 past a million), and the ship still shoots them down. Under RK4 their positions go with their spin, nobody can hit them, and the clock runs out.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, eight attackers, 120 s, the engine's own rotation step (RK4), the hand gunner's rule in every seat. Every pair of:
- **four pilots for the attackers:** **PD**, **SHIPPED**, **LEAGUE** and **CLOSE** (the page's own files);
- **two gunners:** `regular`, the page's, and `green`;
- **four attacks:** `bow`, `beam`, `stern` and `swarm`;

each flown twice, with the lead **AS** it is and carried on (**FULL**).

**Seeds and size.** Fresh seeds 12901-12964 (64). 64 arms, 4096 fights.

**What is recorded, per fight:** the winner, the attackers shot down and rammed, the ship's hit points left, the tick it ended on; a digest of the whole tally; the fastest any attacker in reach (600 units) and still under control moved against the ship; the most any attacker spun; how many **lost control** (passed 100 rad/s); and how many were **gone** (a spin or a speed past a million).

**THE READINGS (fixed now):**
1. "**THE LEAD NEVER GIVES UP**" if all 2048 fights flown AS and FULL have the same digest. "**NOT SHOWN**" otherwise, saying how many differ and for which pilot.
2. "**THE BATTLESHIP'S TARGETS ARE SLOW**" if no attacker in reach and under control moves faster than 125 units a second, a quarter of its slowest round. "**NOT SHOWN**" otherwise, saying how fast.
3. "**THE CLOSE-QUARTERS PILOT LOSES CONTROL**" if at least half of CLOSE's 4096 attackers do, AS. "**NOT SHOWN**" otherwise, saying how many.
4. "**NOBODY ELSE DOES**" if at most 12 of the other three's 12288 do, AS. "**NOT SHOWN**" otherwise, naming the pilots and how many.
5. "**ITS FIGHTS DO NOT END**" if, AS and with `regular` gunners, neither side wins at least 192 of CLOSE's 256 fights, and at most 26 of PD's. "**NOT SHOWN**" otherwise, saying both.

**What the readings mean (written now):**
- **1 and 2 shown:** the battleship's guns are not silenced, and `fullLead` would change nothing there. The page needs no change for it.
- **1 not shown:** some fights are changed by it. What differs says whether it is worth having.
- **3 and 5 shown:** the page offers a pilot whose fighters leave the simulation, and a fight against them never ends. The page should not go on doing so: it could stop offering it, as `bomber.html` stopped offering the pilot that crashes the bomber, or say so. The mix, which gives one fighter in four to this pilot, has the same fault.
- **4 not shown:** the same for whoever else does.
- Changing the page is Keith's call in every case.

**Also reported:** for each pilot and gunner who wins; and the ship's hit points left, by the median.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 97 |
| Reading 2 | 98 |
| Reading 3 | 99 |
| Reading 4 | 95 |
| Reading 5 | 96 |

**What it will not say.** Why this pilot spins is not measured, nor whether it could be mended. The trained gunners' hands, two ships, escorts, rocks and the cannon's part are not flown apart. The ship-against-ship page is not flown: a ship is slower than a fighter.

**Cost:** 4096 fights of up to 120 s, about thirteen minutes. The tool will be `tools/ship/battleshipGuns.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/battleship-guns.json`, is committed unread, then read once with `--read`.
