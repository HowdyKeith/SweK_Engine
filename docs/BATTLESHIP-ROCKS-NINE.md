# The two pairs that fell short, with nine (backlog `battleship-rocks-nine`)

Keith, 2026-12-30: "Yes" to a round with nine attackers for the two. `docs/BATTLESHIP-ROCKS-ALONE.md` found ten of the twelve pairs fair with one ship alone among the rocks. Ten of the shipped pilot's against the hand gunner's rule and ten of the autopilot's against the fruit fly were too many: in the swarm the ship won 21 and 22 of 256, where 24 are needed. `space-battleship.html` keeps eight for both there. Is nine fair?

## What is known before this round

- **Practice,** seeds 21-52, 32 fights a start, where a side is fair with at least 3 of 32 from each start and 32 to 96 of 128 in all. Both passed with nine, and with eight neither did:

| setup | gunners | | bow | beam | stern | swarm | in all |
|---|---|---|---|---|---|---|---|
| RULE-SHIPPED9 | `middle` | the ship, the attackers | 22, 3 | 16, 14 | 20, 5 | 11, 20 | 69, 42 |
| FIX-PD9 | `middle` | the ship, the attackers | 27, 4 | 16, 16 | 25, 7 | 13, 19 | 81, 46 |
| RULE-SHIPPED8 | `middle` | the ship, the attackers | 25, 0 | 21, 6 | 24, 1 | 23, 9 | 93, 16 |
| FIX-PD8 | `middle` | the ship, the attackers | 32, 0 | 23, 9 | 29, 3 | 19, 13 | 103, 25 |

- **With ten,** in the round, the attackers won 68 and 70 of 256 from the bow and the ship 21 and 22 in the swarm. One attacker fewer helps the ship in the swarm, and the danger is then the bow, where the attackers have the least.
- **Nine from the bow** gave the attackers 41 to 48 of 256 in the four of that round's setups that sent nine.

## REGISTERED 2026-12-30, before its code and before any fight is flown

**No engine change and no page change.** The fight is `docs/BATTLESHIP-ROCKS-ALONE.md`'s in all but the number: one ship and no escort, 120 s, the engine's own rotation step (RK4), 24 rocks laid for the seed and the start, the navigation layer off, `middle` gunners.

**Two setups:** RULE-SHIPPED9, the hand gunner's rule in every seat against nine of the shipped pilot's; FIX-PD9, the trained fruit fly with its aim put right against nine of the autopilot's. Each from `bow`, `beam`, `stern` and `swarm`, on the same seeds.

**Seeds and size.** Fresh seeds 25701-25956 (256). 8 arms, 2048 fights.

**What is recorded, per fight:** as there: the winner, the attackers shot down and lost to a rock, whether the ship is left, its hit points and rounds and the tick.

**FAIR,** as there: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**NINE OF THE SHIPPED PILOT'S ARE FAIR AGAINST THE RULE**" if RULE-SHIPPED9 is. "**NOT SHOWN**" otherwise, naming what fails.
2. "**NINE OF THE AUTOPILOT'S ARE FAIR AGAINST THE FRUIT FLY**" if FIX-PD9 is. "**NOT SHOWN**" otherwise, naming what fails.
3. "**FOUR FIGHTS IN FIVE HAVE A WINNER**" if in each setup at most 204 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.

**What the readings mean (written now):**
- **1 and 2 are read by themselves.** One that is fair counts whatever its margin, and the margin is said. For it, it is proposed that the page sets nine when the rocks are on, with one ship and no escort.
- **For one that is not,** eight, nine and ten have then all been tried: it is proposed that the page keeps eight and says that no fair number is known with those gunners. Another skill of gunner would be the next thing to try.
- **3 not shown:** it is said beside the number.
- Changing the page is Keith's call in every case.

**Also reported:** who wins from each start; how many attackers the rocks take; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 60 |
| Reading 2 | 75 |
| Both | 47 |
| Reading 3 | 95 |
| Where one fails, it fails by the attackers' wins from the bow or the stern | 90 |

**What it will not say.** The other ten pairs; other sights; rocks with escorts or two ships; another field than the page's; the navigation layer; or the page's other options.

**Cost:** 2048 fights, about five minutes in four parallel shares. The tool will be `tools/ship/battleshipRocksNine.mjs`. Its output, `brain/rig-results/battleship-rocks-nine.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-30, read once with `--read`; the record was committed unread)

**Valid:** 2048 fights, each seed and arm once. Before the round, seed 15 and the practice seeds 21-52 were flown with this tool, in and beside its gate.

1. **NINE OF THE SHIPPED PILOT'S ARE FAIR AGAINST THE RULE.**
2. **NINE OF THE AUTOPILOT'S ARE FAIR AGAINST THE FRUIT FLY.**
3. **FOUR FIGHTS IN FIVE HAVE A WINNER.** RULE-SHIPPED9 leaves 112 of 1024 without one, FIX-PD9 7.

Wins of 256 from bow, beam, stern and swarm, and of 1024 in all; the least is the fewest either side has from one start:

| setup | the ship | the attackers | no winner | least | median |
|---|---|---|---|---|---|
| RULE-SHIPPED9 | 187, 150, 189, 60: 586 | 36, 83, 37, 170: 326 | 112 | 36 | 25 s |
| FIX-PD9 | 206, 129, 181, 72: 588 | 47, 124, 74, 184: 429 | 7 | 47 | 23 s |

- **The margins** are 12 and 23 above the 24 needed. As expected, the least is now the attackers' from the bow, and no longer the ship's in the swarm.
- **The rocks** took 19.0 of 100 attackers.

**Expectations against the result:** reading 1, at 60, reading 2, at 75, both, at 47, and reading 3, at 95, all came. The last asked where one fails, and none did.

**What follows, as written before:** it is proposed that the page sets nine for both when the rocks are on, with one ship and no escort. With the ten of `docs/BATTLESHIP-ROCKS-ALONE.md` every one of the twelve pairs then has a fair number there. It is Keith's call. The page is not changed.

## KEITH'S CALL (2026-12-30): "Set nine on the page"

With one ship and no escort the rocks box of `space-battleship.html` sets nine for these two pairs, beside the ten numbers of `docs/BATTLESHIP-ROCKS-ALONE.md`: every pair of a hand at all the guns and one of the four choices of attackers now has a fair number there. Unticking it puts back the one for open space; so do the lists and a link that names the rocks and no number. All else is as it was. `tools/ship/battleshipPage-selfcheck.mjs` holds the two as this round's own fights.
