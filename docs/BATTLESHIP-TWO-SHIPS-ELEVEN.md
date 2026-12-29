# Two battleships, the GPU Brain against eleven of the shipped pilot's (backlog `battleship-two-ships-eleven`)

Keith, 2026-12-28: "Register the last pair". With two battleships and an escort that stays by each, eleven of the twelve pairs of `space-battleship.html` are fair (`docs/BATTLESHIP-TWO-SHIPS.md`, RESULT). The twelfth is the trained GPU Brain at all the guns against twelve of the shipped pilot's: the ships' side wins 240 of 1024, where 256 are needed, and the attackers 569. Are eleven fair?

## What is known before this round

Wins of the ships' side and of the attackers, then the fights with no winner:

| attackers | seeds | bow | beam | stern | swarm | in all |
|---|---|---|---|---|---|---|
| 12 | 17401-17656, the round | 59, 138, 59 | 51, 189, 16 | 42, 156, 58 | 88, 86, 82 | 240, 569, 215 of 1024 |
| 12 | 21-52, practice | 9, 16, 7 | 6, 25, 1 | 7, 16, 9 | 18, 6, 8 | 40, 63, 25 of 128 |
| **11** | 21-52, practice | 18, 7, 7 | 4, 24, 4 | 9, 17, 6 | 21, 3, 8 | 52, 51, 25 of 128 |

- **Eleven were fair there, by little from two starts:** the ships won 4 of 32 from the beam and the attackers 3 of 32 from the swarm, where 3 are needed.
- **Twelve looked fair there too,** and were not: on fresh seeds the ships did worse in all, 23 in 100 and not 31. So practice alone does not settle eleven.

The eleven were seen before registering, and this setup was chosen from them.

## REGISTERED 2026-12-28, before its code and before any fight is flown

**No engine change and no page change.** The fight is the two-ships round's own, `battleshipTwoShips`'s GPU-SHIPPED12 with one attacker fewer: two ships facing their enemy, two escorts flown by `brain/escortNear.mjs` as it is (turned back at 100 units), the first by the first ship and the second by the second, and by the other ship once its own is lost; 120 s, the engine's own rotation step (RK4), the trained GPU Brain in every seat of both ships, `green` sight.

**One setup, GPU-SHIPPED11,** from `bow`, `beam`, `stern` and `swarm`.

**Seeds and size.** Fresh seeds 18401-18656 (256). 4 arms, 1024 fights.

**What is recorded, per fight:** what the two-ships round records.

**FAIR,** as there: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**ELEVEN ARE FAIR**" if GPU-SHIPPED11 is. "**NOT SHOWN**" otherwise, saying what fails.
2. "**TWO FIGHTS IN THREE HAVE A WINNER**" if at most 341 of 1024 have none. "**NOT SHOWN**" otherwise, saying how many.
3. "**THEY STAY BY THEIR SHIPS**" if, of the fights that end with a ship and an escort left, at least 9 of 10 have every escort left within 250 units of its ship. "**NOT SHOWN**" otherwise, saying the share.

**What the readings mean (written now):**
- **A pass counts whatever its margin,** since this is a confirmation, and the margin is said.
- **1 shown:** with an escort by each ship every pair of the page has a fair number for two ships, eleven from the round before and this one. The page could then fly the escorts so when two are chosen beside two ships, and set the twelve numbers and their gunners with them.
- **1 not shown:** this pair has no fair number known for two ships, twelve and eleven both failing as said. The page could still set the other eleven, with none for this pair.
- **2 or 3 not shown:** it is said beside the number.
- The round before stands as it was read, GPU-LEAGUE12's pass at exactly the limit with it. It is not flown again here.
- Changing the page is Keith's call in every case.

**Also reported:** who wins from each start; how many ships and escorts are lost; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 82 |
| Reading 2 | 98 |
| Reading 3 | 98 |
| the ships' side wins between 270 and 420 of 1024 | 80 |

**What it will not say.** Any other pair, number or sight, other numbers of escorts, the ships in formation, rocks, or the page's other options.

**Cost:** 1024 fights, about six minutes in four parallel shares. The tool will be `tools/ship/battleshipTwoShipsEleven.mjs`. Its output, `brain/rig-results/battleship-two-ships-eleven.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-28, read once with `--read`; the record was committed unread)

**Valid:** 1024 fights, each seed and start once. Before the round, seed 15 and practice fights of seeds 21-32 were flown with this tool, in and beside its gate.

1. **ELEVEN ARE FAIR.**
2. **TWO FIGHTS IN THREE HAVE A WINNER.**
3. **THEY STAY BY THEIR SHIPS.**

Wins of 256 from bow, beam, stern and swarm, and of 1024 in all:

| setup | the ships' side | the attackers | no winner | median |
|---|---|---|---|---|
| GPU-SHIPPED11 | 112, 76, 72, 114: 374 | 76, 165, 122, 61: 424 | 226 | 55 s |

- **The margins.** The fewest from one start are the ships' 72 from the stern and the attackers' 61 from the swarm, where 24 are needed. In all 374 and 424 are inside 256 to 768.
- **One attacker matters:** with twelve, on other seeds, the ships won 240 and the attackers 569.
- **Near their ships:** all 197 fights that end with a ship and an escort left have every escort left within 250 units; the furthest was 213.
- **What is lost:** 87 of 100 escorts and 52 of 100 ships.

**Expectations against the result:** readings 1 to 3 were forecast at 82, 98 and 98, and all came. The ships' 374 is inside the 270 to 420 expected (80).

**What follows, as written before:** with an escort by each ship every pair of the page now has a fair number for two ships, eleven from the round before (GPU-LEAGUE12 exactly at the limit) and this one. The page could fly two escorts beside two ships so, and set the twelve numbers and their gunners. That is Keith's call. The page is not changed.

## KEITH'S CALL (2026-12-28): "Put it on the page"

`space-battleship.html` flies two escorts beside two ships by the near rule, the first by the first ship and the second by the second, or by the other once its own is lost. Choosing two ships and two escorts sets the numbers of the two rounds, and their gunners, where one hand works all the guns:

| hand | gunners | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|---|
| RULE | soft | 12 | 12 | 12 | 12 |
| FIX | green | 12 | 11 | 12 | 12 |
| GPUNET | green | 12 | 11 | 12 | 11 |

`soft` is a new choice of gunners there, the two-ships round's SOFT (`brain/battleshipFight.mjs`). A link that names no number or gunners gets the same. Going back to one ship, or to another number of escorts, puts back what was there. One escort, or three or more, beside two ships go where the attackers go as before, and no fair number is known for them. `tools/ship/battleshipPage-selfcheck.mjs` holds the twelve as the two rounds' own fights.

Later the same day GPUNET's twelve league-trained became eleven, after a round of its own (`docs/BATTLESHIP-TWO-SHIPS-LEAGUE.md`).
