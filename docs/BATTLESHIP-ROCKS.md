# One battleship and its near escort among the rocks (backlog `battleship-rocks`)

Keith, 2026-12-28: "Practise the rocks", "Practise more in rocks", "Register rocks round". `space-battleship.html` can put a field of 24 rocks between the attackers and the ship. A fighter that touches one is lost, and the attackers' pilots do not know the rocks are there. The page sets the numbers found in open space, seven or eight attackers, with the rocks as without. What number is fair among them, with one escort that stays by its ship?

## What is known before this round

All on practice seeds 21-52, 128 fights a number; a side is fair there with at least 3 of 32 from each start and 32 to 96 of 128 in all.

- **With the page's numbers** 3 of the twelve pairs were fair among the rocks and all twelve in open space, on the same seeds. In all the ships won 1204 of 1536 among them and 744 without. The rocks took 2381 of 11264 attackers, about one in five.
- **The near escort** was lost to a rock in 3 of 1536 fights. The rocks lie 150 to 330 units from the ship, and it turns back at 100. The arena's own escort, which goes where the fighters go, was in 46 of 384.
- **With nine and with ten attackers** all twelve pairs were fair. With eleven four were not: the mix against each of the three hands, and the shipped pilot against the hand gunner's rule.

The twelve chosen from that, the ships' wins and the attackers', with the page's own gunners for each pair:

| setup | gunners | bow | beam | stern | swarm | in all |
|---|---|---|---|---|---|---|
| RULE-PD10 | `regular` | 23, 9 | 15, 17 | 16, 16 | 18, 14 | 72, 56 |
| RULE-MIX9 | `regular` | 21, 11 | 11, 21 | 15, 17 | 13, 19 | 60, 68 |
| RULE-LEAGUE9 | `regular` | 20, 12 | 11, 21 | 17, 15 | 19, 13 | 67, 61 |
| RULE-SHIPPED9 | `middle` | 16, 15 | 8, 22 | 16, 12 | 11, 20 | 51, 69 |
| FIX-PD10 | `middle` | 19, 13 | 12, 20 | 14, 18 | 17, 15 | 62, 66 |
| FIX-MIX9 | `middle` | 18, 14 | 10, 22 | 14, 18 | 13, 19 | 55, 73 |
| FIX-LEAGUE9 | `middle` | 18, 14 | 8, 24 | 16, 16 | 19, 13 | 61, 67 |
| FIX-SHIPPED10 | `regular` | 20, 12 | 10, 22 | 20, 12 | 16, 16 | 66, 62 |
| GPU-PD10 | `middle` | 19, 12 | 12, 20 | 14, 18 | 17, 15 | 62, 65 |
| GPU-MIX9 | `middle` | 18, 14 | 9, 23 | 14, 18 | 13, 19 | 54, 74 |
| GPU-LEAGUE9 | `middle` | 18, 14 | 9, 23 | 16, 16 | 18, 12 | 61, 65 |
| GPU-SHIPPED10 | `regular` | 19, 13 | 10, 22 | 19, 13 | 15, 17 | 63, 65 |

These were seen before registering, and the round was chosen from them.

## REGISTERED 2026-12-28, before its code and before any fight is flown

**No engine change and no page change.** The fight is the near-escort round's (`docs/BATTLESHIP-NEAR-ESCORT.md`) with the page's rocks: one ship, one escort flown by `brain/escortNear.mjs` as it is (turned back at 100 units), 120 s, the engine's own rotation step (RK4), and the field `brain/spaceRocks.mjs` lays for the seed and the start, 24 rocks. The attackers and the escort do not know of the rocks: the page's navigation layer is off. RULE is the hand gunner's rule in every seat, FIX the trained fruit fly with its aim put right, GPU the trained GPU Brain. The attackers' pilots are the page's, their aim trimmed as it has them.

**Twelve setups,** the twelve above, each from `bow`, `beam`, `stern` and `swarm`, on the same seeds.

**Seeds and size.** Fresh seeds 19401-19656 (256). 48 arms, 12288 fights.

**What is recorded, per fight:** what the near-escort round records, and how many attackers and whether the escort were lost to a rock.

**FAIR,** as there: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**ALL TWELVE ARE FAIR**" if they are. "**NOT SHOWN**" otherwise, naming each that is not and what fails.
2. "**THE ESCORT KEEPS CLEAR OF THE ROCKS**" if in each setup at most 20 of 1024 escorts are lost to one. "**NOT SHOWN**" otherwise, naming which and how many.
3. "**NINE FIGHTS IN TEN HAVE A WINNER**" if in each setup at most 102 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.

**What the readings mean (written now):**
- **A setup that is fair counts whatever its margin,** and the margin is said. Each is read by itself, so one that fails does not take the others with it.
- **For those that are fair** it is proposed that the page sets them when the rocks are on, with one escort beside one ship.
- **For one that is not,** no number is known among the rocks, and it is proposed that the page keeps what it sets now, or another number after a round of its own.
- **2 or 3 not shown:** it is said beside the number.
- Changing the page is Keith's call in every case.

**Also reported:** who wins from each start; how many attackers the rocks take, by start; how often the battleship and the escort are lost; how many of the escorts left are within 150 and within 200 units of the ship; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 90 |
| At least eleven of the twelve fair | 97 |
| Reading 2 | 96 |
| Reading 3 | 93 |
| The rocks take between 17 and 23 of 100 attackers in all | 88 |

**What it will not say.** Rocks with no escort, two escorts or two ships; the numbers the page sets now, which were flown among the rocks in practice only; another field than the page's; the navigation layer; a hand in some of the guns only; other sights; or the page's other options.

**Cost:** 12288 fights, perhaps forty minutes in four parallel shares. The tool will be `tools/ship/battleshipRocks.mjs`. Its output, `brain/rig-results/battleship-rocks.json`, is committed unread, then read once with `--read`.
