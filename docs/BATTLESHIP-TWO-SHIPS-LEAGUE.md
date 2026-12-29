# Two battleships, the GPU Brain against eleven or twelve league-trained (backlog `battleship-two-ships-league`)

Keith, 2026-12-28: "Register thin pair". With two battleships and an escort that stays by each, `space-battleship.html` sets twelve of the league-trained pilot's against the trained GPU Brain at all the guns. That pair passed its round exactly at the limit: from the stern its ships win 24 of 256, the least that counts (`docs/BATTLESHIP-TWO-SHIPS.md`, RESULT). Does twelve pass again, and is eleven safer?

## What is known before this round

Wins of the ships' side and of the attackers, then the fights with no winner:

| attackers | seeds | bow | beam | stern | swarm | in all |
|---|---|---|---|---|---|---|
| 12 | 17401-17656, the round | 42, 164, 50 | 137, 56, 63 | 24, 196, 36 | 133, 55, 68 | 336, 471, 217 of 1024 |
| 12 | 21-52, practice | 4, 22, 6 | 15, 9, 8 | 4, 24, 4 | 21, 5, 6 | 44, 60, 24 of 128 |
| 11 | 21-52, practice | 7, 12, 13 | 17, 8, 7 | 5, 22, 5 | 27, 3, 2 | 56, 45, 27 of 128 |

- **Eleven is the evener in all, but hardly better from the stern:** the ships won 5 of 32 there and 4 against twelve. From the swarm the attackers won only 3 of 32, the least that counts.
- **So eleven may fail at either end,** and twelve, at the limit once, may as easily fall short of it on other seeds.

Both were seen before registering, and this round was chosen from them.

## REGISTERED 2026-12-28, before its code and before any fight is flown

**No engine change and no page change.** The fight is the two-ships round's own, `battleshipTwoShips`'s GPU-LEAGUE12, and the same with one attacker fewer: two ships facing their enemy, two escorts flown by `brain/escortNear.mjs` as it is (turned back at 100 units), the first by the first ship and the second by the second, and by the other ship once its own is lost; 120 s, the engine's own rotation step (RK4), the trained GPU Brain in every seat of both ships, `green` sight, the league-trained pilot with its aim trimmed as the page has it.

**Two setups, GPU-LEAGUE11 and GPU-LEAGUE12,** each from `bow`, `beam`, `stern` and `swarm`, on the same seeds.

**Seeds and size.** Fresh seeds 18701-18956 (256). 8 arms, 2048 fights.

**What is recorded, per fight:** what the two-ships round records.

**FAIR,** as there: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE LEAST** of a setup is the fewest wins either side has from any one start.

**THE READINGS (fixed now):**
1. "**ELEVEN ARE FAIR**" if GPU-LEAGUE11 is. "**NOT SHOWN**" otherwise, saying what fails.
2. "**TWELVE ARE FAIR AGAIN**" if GPU-LEAGUE12 is. "**NOT SHOWN**" otherwise, saying what fails.
3. "**ELEVEN IS THE SAFER**" if GPU-LEAGUE11 is fair and its least is larger than GPU-LEAGUE12's. "**NOT SHOWN**" otherwise, giving both.
4. "**TWO FIGHTS IN THREE HAVE A WINNER**" if in each of the two at most 341 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.
5. "**THEY STAY BY THEIR SHIPS**" if, in each of the two, of the fights that end with a ship and an escort left, at least 9 of 10 have every escort left within 250 units of its ship. "**NOT SHOWN**" otherwise, naming which and the share.

**What the readings mean (written now):**
- **3 shown:** the page should set eleven for this pair, and that is proposed.
- **3 not shown and 2 shown:** twelve stays, having passed twice.
- **Neither 1 nor 2 shown:** neither number holds on these seeds. The page would then be setting a number that passed once and failed once, and it is proposed that it says so or sets another gunner sight after a round of its own.
- **1 shown is a pass whatever its margin,** and the margin is said.
- **4 or 5 not shown:** it is said beside the number.
- The round before stands as it was read. If twelve fails here, both results are given together, and neither is dropped.
- Changing the page is Keith's call in every case.

**Also reported:** who wins from each start; how many ships and escorts are lost; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 66 |
| Reading 2 | 54 |
| Reading 3 | 55 |
| Readings 1 or 2, at least one | 84 |
| Reading 4 | 98 |
| Reading 5 | 98 |

**What it will not say.** The rule's or the fruit fly's twelve league-trained, which passed with 28 and 27 from the stern; any other pair, number or sight; other numbers of escorts; the ships in formation; rocks; or the page's other options.

**Cost:** 2048 fights, about fifteen minutes in four parallel shares. The tool will be `tools/ship/battleshipTwoShipsLeague.mjs`. Its output, `brain/rig-results/battleship-two-ships-league.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-28, read once with `--read`; the record was committed unread)

**Valid:** 2048 fights, each seed and arm once. Before the round, seed 15 and practice fights of seeds 21-26 were flown with this tool, in and beside its gate.

1. **ELEVEN ARE FAIR.**
2. **NOT SHOWN** that twelve are fair again: from the stern the ships win 21 of 256, where 24 are needed. All else in it passes.
3. **ELEVEN IS THE SAFER.** Its least is 36, and twelve's 21.
4. **TWO FIGHTS IN THREE HAVE A WINNER.**
5. **THEY STAY BY THEIR SHIPS.**

Wins of 256 from bow, beam, stern and swarm, and of 1024 in all:

| setup | the ships' side | the attackers | no winner | median |
|---|---|---|---|---|
| GPU-LEAGUE11 | 59, 160, 36, 174: 429 | 130, 56, 158, 40: 384 | 211 | 64 s |
| GPU-LEAGUE12 | 39, 141, 21, 139: 340 | 175, 63, 210, 58: 506 | 178 | 56 s |

- **The margins with eleven.** The fewest from one start are the ships' 36 from the stern and the attackers' 40 from the swarm, where 24 are needed: room at both ends. In all 429 and 384 are inside 256 to 768.
- **Twelve, both rounds together:** its ships win 45 of 512 from the stern, where 48 would be in proportion. It passed once at the limit (24) and failed once by three (21).
- **Near their ships:** within 250 units in all but one of the 769 fights that end with a ship and an escort left; that one ended 456 off, with eleven.
- **What is lost:** with eleven 68 of 100 escorts and 48 of 100 ships; with twelve 70 and 57.

**Expectations against the result:** reading 1 was forecast at 66, reading 3 at 55, and readings 4 and 5 at 98 each, and all came. Reading 2, at 54, did not.

**What follows, as written before:** the page should set eleven for this pair and not twelve, and that is proposed. It is Keith's call. The page is not changed, and until it is it sets a number that has passed once and failed once.

## KEITH'S CALL (2026-12-28): "Set eleven on the page"

With two ships and two escorts `space-battleship.html` sets eleven of the league-trained pilot's against the trained GPU Brain, where it set twelve. The gunners stay green, and the other eleven pairs are as they were. `tools/ship/battleshipPage-selfcheck.mjs` holds the pair as this round's own fight.
