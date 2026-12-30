# Two escorts among the rocks (backlog `battleship-rocks-two-escorts`)

Keith, 2026-12-30: "Practise two escorts", and "Register two escorts". `space-battleship.html` with one ship and two escorts sets the numbers `docs/BATTLESHIP-TWO-ESCORTS.md` found fair in open space, seven to ten attackers, and it sets the same with its rocks on. With one escort and with none the rocks box sets more, by `docs/BATTLESHIP-ROCKS.md`, `docs/BATTLESHIP-ROCKS-ALONE.md` and `docs/BATTLESHIP-ROCKS-NINE.md`. What number is fair among them with two?

## What is known before this round

All on practice seeds 21-52, 128 fights a number; a side is fair there with at least 3 of 32 from each start and 32 to 96 of 128 in all.

- **With the page's numbers** 4 of the twelve pairs were fair among the rocks and all twelve in open space, on the same seeds. In all the ships' side won 1194 of 1536 among them and 784 without.
- **One, two and three more** were flown, to the page's twelve at the most. With two more all twelve pairs were fair, and so were the nine of three more.
- **The starts are nearer each other** than for a ship alone: in the swarm, which favours the attackers there, two escorts hold it for the ship.
- **The escorts seldom meet a rock:** in the twelve below 30 of 3072 were lost to one.

The twelve chosen from that, the ships' wins and the attackers', with the page's own gunners for each pair:

| setup | gunners | bow | beam | stern | swarm | in all | no winner | escorts lost to a rock, of 256 |
|---|---|---|---|---|---|---|---|---|
| RULE-PD11 | `regular` | 19, 13 | 18, 14 | 15, 17 | 21, 10 | 73, 54 | 1 | 1 |
| RULE-MIX11 | `regular` | 14, 18 | 11, 20 | 14, 18 | 21, 11 | 60, 67 | 1 | 3 |
| RULE-LEAGUE12 | `regular` | 17, 15 | 16, 16 | 14, 18 | 18, 11 | 65, 60 | 3 | 2 |
| RULE-SHIPPED9 | `middle` | 13, 19 | 9, 23 | 16, 15 | 17, 11 | 55, 68 | 5 | 1 |
| FIX-PD11 | `middle` | 15, 17 | 18, 14 | 16, 16 | 22, 10 | 71, 57 | 0 | 5 |
| FIX-MIX11 | `middle` | 13, 19 | 11, 21 | 13, 18 | 18, 13 | 55, 71 | 2 | 1 |
| FIX-LEAGUE12 | `middle` | 16, 16 | 15, 16 | 15, 17 | 17, 10 | 63, 59 | 6 | 4 |
| FIX-SHIPPED10 | `regular` | 18, 14 | 14, 18 | 15, 17 | 22, 10 | 69, 59 | 0 | 0 |
| GPU-PD11 | `middle` | 18, 14 | 18, 13 | 13, 19 | 22, 10 | 71, 56 | 1 | 1 |
| GPU-MIX11 | `middle` | 14, 17 | 11, 21 | 12, 20 | 20, 12 | 57, 70 | 1 | 2 |
| GPU-LEAGUE12 | `middle` | 18, 14 | 16, 16 | 14, 18 | 19, 8 | 67, 56 | 5 | 6 |
| GPU-SHIPPED10 | `regular` | 16, 16 | 15, 17 | 16, 16 | 22, 10 | 69, 59 | 0 | 4 |

These were seen before registering, and the round was chosen from them. The league-trained pilot's twelve are the most the page allows.

## REGISTERED 2026-12-30, before its code and before any fight is flown

**No engine change and no page change.** The fight is the two-escort round's (`docs/BATTLESHIP-TWO-ESCORTS.md`) with the page's rocks: one ship, two escorts, each flown by `brain/escortNear.mjs` as it is (turned back at 100 units) by a pilot of its own, 120 s, the engine's own rotation step (RK4), and the field `brain/spaceRocks.mjs` lays for the seed and the start, 24 rocks. The attackers and the escorts do not know of the rocks: the page's navigation layer is off. RULE is the hand gunner's rule in every seat, FIX the trained fruit fly with its aim put right, GPU the trained GPU Brain. The attackers' pilots are the page's, their aim trimmed as it has them.

**Twelve setups,** the twelve above, each from `bow`, `beam`, `stern` and `swarm`, on the same seeds.

**Seeds and size.** Fresh seeds 28701-28956 (256). 48 arms, 12288 fights.

**What is recorded, per fight:** the winner, the attackers shot down and lost to a rock, whether the ship is left, how many escorts are left and how many were lost to a rock, the ship's hit points and rounds and the tick.

**FAIR,** as there: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**ALL TWELVE ARE FAIR**" if they are. "**NOT SHOWN**" otherwise, naming each that is not and what fails.
2. "**THE ESCORTS KEEP CLEAR OF THE ROCKS**" if in each setup at most 40 of 2048 escorts are lost to one, the share the round with one escort allowed. "**NOT SHOWN**" otherwise, naming which and how many.
3. "**NINE FIGHTS IN TEN HAVE A WINNER**" if in each setup at most 102 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.

**What the readings mean (written now):**
- **Each setup is read by itself,** so one that fails does not take the others with it. One that is fair counts whatever its margin, and the margin is said.
- **For those that are fair** it is proposed that the page sets them when the rocks are on, with two escorts beside one ship.
- **For one that is not,** no number is known there, and it is proposed that the page keeps what it sets now for that pair, or sets another number after another round.
- **2 or 3 not shown:** it is said beside the number.
- Changing the page is Keith's call in every case.

**Also reported:** who wins from each start; how many attackers the rocks take, by start; how often the battleship is lost; how many escorts are left; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 94 |
| At least eleven of the twelve fair | 99 |
| Reading 2 | 88 |
| Reading 3 | 94 |
| The rocks take between 18 and 24 of 100 attackers in all | 92 |

**What it will not say.** Rocks with three escorts or two ships; the numbers the page sets now, which were flown among the rocks in practice only; another field than the page's; the navigation layer; a hand in some of the guns only; other sights; or the page's other options.

**Cost:** 12288 fights, about half an hour in four parallel shares. The tool will be `tools/ship/battleshipRocksTwoEscorts.mjs`. Its output, `brain/rig-results/battleship-rocks-two-escorts.json`, is committed unread, then read once with `--read`.
