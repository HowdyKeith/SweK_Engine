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

## RESULT (2026-12-30, read once with `--read`; the record was committed unread)

**Valid:** 12288 fights, each seed and arm once. Before the round, seed 15 and practice fights of seeds 21-26 were flown with this tool, in and beside its gate.

1. **ALL TWELVE ARE FAIR.**
2. **NOT SHOWN** that the escorts keep clear of the rocks. In six of the twelve more than 40 of 2048 were lost to one: RULE-LEAGUE12 55, FIX-MIX11 41, FIX-LEAGUE12 57, GPU-PD11 45, GPU-MIX11 45, GPU-LEAGUE12 57.
3. **NINE FIGHTS IN TEN HAVE A WINNER.** The most without one is 43 of 1024, RULE-SHIPPED9.

Wins of 256 from bow, beam, stern and swarm, and of 1024 in all; the least is the fewest either side has from one start:

| setup | the ship | the attackers | no winner | least | escorts a rock took, of 2048 | attackers a rock took, of 100 | median | fair |
|---|---|---|---|---|---|---|---|---|
| RULE-PD11 | 170, 167, 148, 160: 645 | 86, 89, 108, 89: 372 | 7 | 86 | 37 | 21 | 22 s | yes |
| RULE-MIX11 | 99, 111, 92, 128: 430 | 157, 144, 163, 124: 588 | 6 | 92 | 36 | 21 | 20 s | yes |
| RULE-LEAGUE12 | 110, 143, 89, 152: 494 | 146, 107, 167, 82: 502 | 28 | 82 | 55 | 20 | 21 s | yes |
| RULE-SHIPPED9 | 133, 129, 113, 125: 500 | 120, 124, 135, 102: 481 | 43 | 102 | 31 | 20 | 22 s | yes |
| FIX-PD11 | 162, 165, 141, 162: 630 | 94, 90, 115, 84: 383 | 11 | 84 | 38 | 21 | 23 s | yes |
| FIX-MIX11 | 91, 109, 84, 129: 413 | 165, 147, 172, 119: 603 | 8 | 84 | 41 | 21 | 20 s | yes |
| FIX-LEAGUE12 | 104, 135, 87, 151: 477 | 152, 111, 168, 82: 513 | 34 | 82 | 57 | 21 | 21 s | yes |
| FIX-SHIPPED10 | 157, 152, 135, 162: 606 | 99, 104, 121, 94: 418 | 0 | 94 | 30 | 19 | 21 s | yes |
| GPU-PD11 | 164, 159, 141, 151: 615 | 92, 94, 115, 89: 390 | 19 | 89 | 45 | 21 | 23 s | yes |
| GPU-MIX11 | 84, 109, 84, 124: 401 | 172, 146, 171, 124: 613 | 10 | 84 | 45 | 21 | 20 s | yes |
| GPU-LEAGUE12 | 101, 138, 89, 142: 470 | 154, 109, 167, 89: 519 | 35 | 89 | 57 | 21 | 21 s | yes |
| GPU-SHIPPED10 | 140, 138, 132, 152: 562 | 116, 118, 124, 104: 462 | 0 | 104 | 29 | 20 | 21 s | yes |

- **The margins** are wide: at least 82 from every start where 24 are needed.
- **The escorts:** 501 of 24576 were lost to a rock, 2.0 of 100, where practice had 1.0. The most in one setup is 57 of 2048, 2.8 of 100.
- **The starts** are near each other: the ships' side wins 1515 of 3072 from the bow, 1655 from the beam, 1335 from the stern and 1738 in the swarm.
- **The rocks** took 20.5 of 100 attackers: 29 from the bow, 16 from the beam, 30 from the stern and 8 in the swarm.

**Expectations against the result:** reading 1, at 94, at least eleven of the twelve, at 99, reading 3, at 94, and the rocks taking 18 to 24 of 100 attackers, at 92, came. Reading 2, at 88, did not: it was judged from 30 escorts of 3072 in practice, too few.

**What follows, as written before:** it is proposed that the page sets the twelve when the rocks are on, with two escorts beside one ship, saying that a rock takes one escort in fifty. The fights are fair with those losses in them. It is Keith's call. The page is not changed.

## KEITH'S CALL (2026-12-30): "Yes" to the twelve on the page

With one ship and two escorts the rocks box of `space-battleship.html` sets the twelve numbers of this round, and unticking it puts back those for open space; so do the lists and a link that names the rocks and no number. The box's note says that the rocks take about one of these escorts in fifty. With three escorts or more, or a second ship, the page sets what it did. Under the navigation layer nothing is set. `tools/ship/battleshipPage-selfcheck.mjs` holds the twelve as this round's own fights.
