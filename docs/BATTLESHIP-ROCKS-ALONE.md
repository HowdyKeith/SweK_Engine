# One battleship alone among the rocks (backlog `battleship-rocks-alone`)

Keith, 2026-12-29: "Practise no escort", and "Yes" to a round for the twelve numbers. `space-battleship.html` opens with one ship and no escort. With its rocks on it sets there the numbers found in open space, seven to nine attackers. With one escort it sets nine or ten among the rocks since `docs/BATTLESHIP-ROCKS.md`. What number is fair among them for the ship alone?

## What is known before this round

All on practice seeds 21-52, 128 fights a number; a side is fair there with at least 3 of 32 from each start and 32 to 96 of 128 in all.

- **With the page's numbers** 3 of the twelve pairs were fair among the rocks, those of the league-trained pilot, and all twelve in open space, on the same seeds. In all the ships won 1206 of 1536 among them and 662 without. The rocks took 2080 of 12160 attackers.
- **The rocks set the starts apart.** They stand before the ship from bow and stern, and all round it in the swarm, where few attackers meet one. So a number that is fair from the bow gives the ship little chance in the swarm.
- **Every pair has a number that passed,** some with little to spare. Seven to eleven were flown of the league-trained pilot's, and of the others' the page's number and nine to eleven.

The twelve chosen from that, the ships' wins and the attackers', with the page's own gunners for each pair:

| setup | gunners | bow | beam | stern | swarm | in all |
|---|---|---|---|---|---|---|
| RULE-PD10 | `regular` | 24, 7 | 10, 22 | 19, 12 | 4, 28 | 57, 69 |
| RULE-MIX9 | `regular` | 24, 8 | 15, 17 | 22, 10 | 9, 23 | 70, 58 |
| RULE-LEAGUE8 | `regular` | 23, 9 | 14, 18 | 18, 14 | 8, 24 | 63, 65 |
| RULE-SHIPPED10 | `middle` | 18, 9 | 9, 21 | 15, 10 | 8, 24 | 50, 64 |
| FIX-PD10 | `middle` | 18, 13 | 8, 24 | 22, 10 | 4, 28 | 52, 75 |
| FIX-MIX9 | `middle` | 22, 9 | 13, 19 | 22, 10 | 9, 23 | 66, 61 |
| FIX-LEAGUE8 | `middle` | 19, 13 | 12, 20 | 15, 17 | 7, 25 | 53, 75 |
| FIX-SHIPPED11 | `regular` | 28, 4 | 12, 20 | 21, 11 | 6, 26 | 67, 61 |
| GPU-PD9 | `middle` | 27, 4 | 14, 18 | 21, 10 | 8, 24 | 70, 56 |
| GPU-MIX9 | `middle` | 22, 10 | 9, 23 | 19, 13 | 5, 27 | 55, 73 |
| GPU-LEAGUE8 | `middle` | 17, 15 | 8, 24 | 13, 19 | 6, 26 | 44, 84 |
| GPU-SHIPPED11 | `regular` | 27, 5 | 11, 21 | 20, 12 | 10, 22 | 68, 60 |

These were seen before registering, and the round was chosen from them. Six have only 4 or 5 of 32 for one side from one start: RULE-PD10, FIX-PD10, FIX-SHIPPED11, GPU-PD9, GPU-MIX9 and GPU-SHIPPED11.

## REGISTERED 2026-12-29, before its code and before any fight is flown

**No engine change and no page change.** The fight is `docs/BATTLESHIP-ROCKS.md`'s without the escort: one ship, 120 s, the engine's own rotation step (RK4), and the field `brain/spaceRocks.mjs` lays for the seed and the start, 24 rocks. The attackers do not know of the rocks: the page's navigation layer is off. RULE is the hand gunner's rule in every seat, FIX the trained fruit fly with its aim put right, GPU the trained GPU Brain. The attackers' pilots are the page's, their aim trimmed as it has them.

**Twelve setups,** the twelve above, each from `bow`, `beam`, `stern` and `swarm`, on the same seeds.

**Seeds and size.** Fresh seeds 19701-19956 (256). 48 arms, 12288 fights.

**What is recorded, per fight:** the winner, the attackers shot down and lost to a rock, whether the ship is left, its hit points and rounds and the tick.

**FAIR,** as there: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**ALL TWELVE ARE FAIR**" if they are. "**NOT SHOWN**" otherwise, naming each that is not and what fails.
2. "**FOUR FIGHTS IN FIVE HAVE A WINNER**" if in each setup at most 204 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.

**What the readings mean (written now):**
- **Each setup is read by itself,** so one that fails does not take the others with it. One that is fair counts whatever its margin, and the margin is said.
- **For those that are fair** it is proposed that the page sets them when the rocks are on, with one ship and no escort.
- **For one that is not,** no number is known for the ship alone among the rocks, and it is proposed that the page keeps what it sets now for that pair, or sets another number after a round of its own.
- **2 not shown:** it is said beside the number.
- Changing the page is Keith's call in every case.

**Also reported:** who wins from each start; how many attackers the rocks take, by start; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 15 |
| At least ten of the twelve fair | 70 |
| At least eight of the twelve fair | 95 |
| Reading 2 | 97 |
| The rocks take between 15 and 21 of 100 attackers in all | 90 |

**What it will not say.** Rocks with two escorts or two ships; the numbers the page sets now, which were flown among the rocks in practice only; another field than the page's; the navigation layer; a hand in some of the guns only; other sights; or the page's other options.

**Cost:** 12288 fights, about half an hour in four parallel shares. The tool will be `tools/ship/battleshipRocksAlone.mjs`. Its output, `brain/rig-results/battleship-rocks-alone.json`, is committed unread, then read once with `--read`.
