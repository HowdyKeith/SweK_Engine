# Eight of the autopilot's against the fruit fly, with the near escort (backlog `battleship-near-eight`)

Keith, 2026-12-28: "Register eight fighters". With an escort that stays by its battleship eleven of the twelve pairs of `space-battleship.html` are fair (`docs/BATTLESHIP-NEAR-ESCORT.md`, RESULT). The twelfth is the trained fruit fly at all the guns, its aim put right, against seven of the autopilot's: the ship's side wins 803 of 1024 and the attackers 218, where 256 are needed. Are eight fair?

## What is known before this round

On practice seeds 21-52, 128 fights, the ship's side's wins and the attackers':

| attackers | bow | beam | stern | swarm | in all |
|---|---|---|---|---|---|
| 7 | 21, 11 | 21, 11 | 19, 13 | 23, 9 | 84, 44 |
| **8** | 13, 19 | 12, 20 | 6, 26 | 18, 14 | 49, 79 |

No fight of the eight was without a winner. Seven did worse for the attackers on fresh seeds than here: 21 in 100 and not 34. The eight were seen before registering, and this setup was chosen from them.

## REGISTERED 2026-12-28, before its code and before any fight is flown

**No engine change and no page change.** The fight is the near-escort round's own, `battleshipNearEscort`'s FIX-PD7 with one more attacker: one ship, one escort flown by `brain/escortNear.mjs` as it is (turned back at 100 units), 120 s, the engine's own rotation step (RK4), the fruit fly with its aim put right in every seat, `middle` sight.

**One setup, FIX-PD8,** from `bow`, `beam`, `stern` and `swarm`.

**Seeds and size.** Fresh seeds 16801-17056 (256). 4 arms, 1024 fights.

**What is recorded, per fight:** what the near-escort round records.

**FAIR,** as there: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**EIGHT ARE FAIR**" if FIX-PD8 is. "**NOT SHOWN**" otherwise, saying what fails.
2. "**NEARLY EVERY FIGHT HAS A WINNER**" if at most 51 of 1024 have none. "**NOT SHOWN**" otherwise, saying how many.

**What the readings mean (written now):**
- **A pass counts whatever its margin,** since this is a confirmation, and the margin is said.
- **1 shown:** with the near escort every pair of the page has a fair number, eleven from the round before and this one. The page could then fly that escort when one is chosen beside one ship, and set the twelve numbers with it. That round's other two "not shown" stand: the hand gunner's rule against the shipped pilot's seven leaves 81 of 1024 without a winner, and the escort overshoots 150 units more often than one time in ten.
- **1 not shown:** this pair has no fair number known with the near escort, seven winning too seldom and eight failing as said, and the near escort is not proposed for the page as it is.
- Changing the page is Keith's call in every case.

**Also reported:** who wins from each start; how often the battleship and the escort are lost; how many of the escorts left are within 150 and within 200 units of the ship; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 92 |
| Reading 2 | 98 |
| the attackers win between 420 and 660 of 1024 | 75 |

**What it will not say.** Any other pair, number or distance, two escorts, two ships, or the page's other options.

**Cost:** 1024 fights, about two minutes in four parallel shares. The tool will be `tools/ship/battleshipNearEight.mjs`. Its output, `brain/rig-results/battleship-near-eight.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-28 (read once, `node tools/ship/battleshipNearEight.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (48 of 48 compared). Twenty-three sabotages went red by name and are in the gate's header.

**Valid: all 1024 fights.** Of 256 from each start:

| start | the ship's side | the attackers | neither | the battleship lost | the escort lost | escort within 150, where both are left | within 200 | length, median |
|---|---|---|---|---|---|---|---|---|
| bow | 113 | 142 | 1 | 142 | 238 | 18 of 18 | 18 | 20 s |
| beam | 155 | 99 | 2 | 100 | 145 | 89 of 110 | 107 | 24 s |
| stern | 75 | 181 | 0 | 181 | 234 | 21 of 22 | 21 | 20 s |
| swarm | 155 | 100 | 1 | 100 | 150 | 91 of 106 | 103 | 24 s |
| **in all** | **498** | **522** | 4 | 523 | 767 | 219 of 256 | 249 | |

**THE READINGS:**
1. **EIGHT ARE FAIR.** The fewest wins from a start are the ship's side's 75 from the stern, where 24 are needed, and in all the attackers win 522 of 1024.
2. **NEARLY EVERY FIGHT HAS A WINNER.** 4 of 1024 have none.

**What it means, by what was written before:** with the near escort every pair of the page has a fair number:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| the hand gunner's rule | 8 | 7 | 7 | 7 |
| the trained fruit fly | **8** | 7 | 7 | 8 |
| the trained GPU Brain | 7 | 7 | 7 | 8 |

The page could fly that escort when one is chosen beside one ship, and set these numbers with it. Two things from the round before stand: the hand gunner's rule against the shipped pilot's seven leaves 81 of 1024 without a winner, and the escort overshoots 150 units more often than one time in ten. Changing the page is Keith's call.

**Expectations:**

| expectation | weight | came out |
|---|---|---|
| Reading 1 | 92 | yes |
| Reading 2 | 98 | yes |
| the attackers win between 420 and 660 of 1024 | 75 | yes, 522 |

**ON THE PAGE since the same day** (Keith: "Yes"): `docs/BATTLESHIP-NEAR-ESCORT.md`, KEITH'S CALL.
