# Two battleships, an escort by each (backlog `battleship-two-ships`)

Keith, 2026-12-28: "Yes" to practising two battleships with near escorts, then "Register two ships". `space-battleship.html` offers a second battleship, and no fair number is known with one: at today's numbers the ships win nearly all, and with twelve attackers, the page's most, they are beaten from the beam and win from the bow (`docs/BATTLESHIP-ONE-ESCORT.md`). One or two escorts that stay by a single ship gave every pair of a hand and a pilot a fair number (`docs/BATTLESHIP-TWO-ESCORTS.md`). Would one by each of two ships?

The hands: RULE is the hand gunner's rule, FIX the trained fruit fly with its aim put right, GPUNET the trained GPU Brain.

## What was found on practice seeds, before registering

Two ships, from bow, beam, stern and swarm. First 64 setups of 32 fights (seeds 21-28), then 36 of 128 (seeds 21-52), then 14 of 48 (seeds 21-32) with the escorts' distance noted. The first escort stays by the first ship and the second by the second, by `brain/escortNear.mjs` as it is; one whose ship is lost goes to the other.

**A softer sight for the rule.** RULE wins too often with `middle` and hardly ever with `green`. SOFT, tried between them, has the mean of the two's delay and aim error, 0.52 s and 0.048 rad, and `middle`'s way of seeing (window 0.58 s, range error 0.012).

**With a near escort each,** wins of 128, the ships' side's and the attackers', then the fights with no winner; in bold what is registered below:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| RULE, SOFT | **12: 59, 34, 35** | **12: 45, 47, 36** | **12: 54, 53, 21** | **12: 50, 51, 27** |
| RULE, `middle` | 12: 72, 25, 31 | 12: 57, 32, 39 | 12: 65, 35, 28 | 12: 68, 30, 30 |
| FIX, `green` | 11: 59, 35, 34; **12: 55, 43, 30** | **11: 54, 48, 26**; 12: 32, 69, 27 | 11: 57, 43, 28; **12: 51, 57, 20** | 11: 56, 53, 19; **12: 43, 62, 23** |
| GPUNET, `green` | 11: 50, 39, 39; **12: 42, 48, 38** | **11: 46, 51, 31**; 12: 29, 70, 29 | 11: 56, 45, 27; **12: 44, 60, 24** | 11: 52, 51, 25; **12: 40, 63, 25** |

- **All twelve in bold are fair there, several by little.** The fewest wins from one start, of 32, are 4 or 5 in seven of them, where 3 are needed.
- **Without the escorts** none of eight setups of 128 was fair: RULE with `middle` against twelve of each, FIX with `green` against twelve of the autopilot, the mix and the shipped pilot, and with `middle` against the league-trained. From the beam the ships' side won 0 to 4 of 32.
- **One escort for the two ships,** RULE with `middle`: two of four are fair, by little.
- **Many fights have no winner:** 20 to 38 of 128 in the twelve.
- **How near they stay:** where an escort and a ship for it are left, the furthest is within 200 units in 85 to 100 of 100 and within 250 in all but one fight, which ended 552 units off (8 to 21 fights a setup, so this is rough).

These numbers were seen before registering, and the setups and the lines below were chosen from them.

## REGISTERED 2026-12-28, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: TWO SHIPS facing their enemy, 120 s, the engine's own rotation step (RK4), one hand in every seat of both, the attackers as the page flies them. Two escorts or none. An escort is flown by `brain/escortNear.mjs` as it is, turned back at 100 units, each by a pilot of its own: the first stays by the first ship and the second by the second, and by the other ship once its own is lost.

**Sixteen setups,** each from `bow`, `beam`, `stern` and `swarm`. With an escort by each ship:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| RULE, SOFT | **RULE-PD12** | **RULE-MIX12** | **RULE-LEAGUE12** | **RULE-SHIPPED12** |
| FIX, `green` | **FIX-PD12** | **FIX-MIX11** | **FIX-LEAGUE12** | **FIX-SHIPPED12** |
| GPUNET, `green` | **GPU-PD12** | **GPU-MIX11** | **GPU-LEAGUE12** | **GPU-SHIPPED12** |

and four of them with no escorts: **RULE-PD12-NONE**, **RULE-SHIPPED12-NONE**, **FIX-PD12-NONE** and **FIX-SHIPPED12-NONE**. SOFT is `{ delay: 0.52, sigma: 0.048, observe: { window: 0.58, sigmaRange: 0.012 } }`.

**Seeds and size.** Fresh seeds 17401-17656 (256), as many as a confirmation has. 64 arms, 16384 fights.

**What is recorded, per fight:** who won, the attackers shot down, how many ships are left, how many escorts are, how far the furthest escort left is at the end from the ship it stays by (none where no ship is left), the hit points left of both ships together, the rounds they fired, and the tick the fight ended on.

**FAIR,** as in the rounds before: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**WITH AN ESCORT BY EACH SHIP ALL TWELVE ARE FAIR**" if the twelve in the table are. "**NOT SHOWN**" otherwise, naming which are not and what fails. Each is also said by itself, and it is each by itself that the page would go by.
2. "**TWO FIGHTS IN THREE HAVE A WINNER**" if in each of the twelve at most 341 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.
3. "**THE ESCORTS HELP FROM THE BEAM**" if, in each of the four flown both ways, the ships' side wins more fights from the beam with the escorts than without. "**NOT SHOWN**" otherwise, naming which. Whether any of the four without is fair is said too.
4. "**THEY STAY BY THEIR SHIPS**" if, in each of the twelve, of the fights that end with a ship and an escort left, at least 9 of 10 have every escort left within 250 units of its ship. "**NOT SHOWN**" otherwise, naming which and the share.

**What the readings mean (written now):**
- **A pass counts whatever its margin,** since this round has a confirmation's seeds, and the margin is said.
- **A pair that is fair** could be set by the page for two ships with two escorts, its gunners with it. The rule's pairs would need SOFT as a new choice of gunners there.
- **A pair that is not** needs another number or sight and a round of its own. Twelve attackers is the page's most, so there is little room above.
- **2 not shown:** those fights end by the clock too often, and it is said beside their number.
- **4 not shown:** the rule does not hold an escort to each of two ships as it holds them to one.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; how many ships and escorts are lost; and the median length of a fight.

**Expectations (written first).** From the practice wins, start by start, about nine of the twelve should pass and all twelve hardly ever:

| expectation | weight |
|---|---|
| Reading 1, all twelve | 4 |
| at least nine of the twelve fair | 60 |
| GPU-PD12, FIX-PD12, RULE-MIX12, FIX-SHIPPED12 fair, each | 91 |
| GPU-SHIPPED12, RULE-SHIPPED12, FIX-MIX11 fair, each | 78 |
| RULE-LEAGUE12, GPU-MIX11, FIX-LEAGUE12, RULE-PD12 fair, each | 62 |
| GPU-LEAGUE12 fair | 42 |
| Reading 2 | 65 |
| Reading 3 | 88 |
| Reading 4 | 85 |

**What it will not say.** One escort for two ships, or more than one for each, other sights, a hand in some of the guns only, the ships in formation, rocks, and the page's other options are not flown.

**Cost:** 16384 fights, about 100 minutes in four parallel shares. The tool will be `tools/ship/battleshipTwoShips.mjs`. Its output, `brain/rig-results/battleship-two-ships.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-28, read once with `--read`; the record was committed unread)

**Valid:** 16384 fights, each seed and arm once. Before the round only seed 15 was seen, in the gate.

1. **NOT SHOWN** that all twelve are fair: **eleven are, and GPU-SHIPPED12 is not.** Its ships win 240 of 1024, where 256 are needed. It passes from each start by itself.
2. **TWO FIGHTS IN THREE HAVE A WINNER.** The most without one is 314 of 1024 (RULE-MIX12).
3. **THE ESCORTS HELP FROM THE BEAM.**
4. **THEY STAY BY THEIR SHIPS.**

Wins of 256 from bow, beam, stern and swarm, and of 1024 in all:

| setup | the ships' side | the attackers | no winner | median |
|---|---|---|---|---|
| RULE-PD12 | 136, 76, 108, 109: 429 | 51, 119, 61, 65: 296 | 299 | 64 s |
| RULE-MIX12 | 58, 79, 48, 107: 292 | 85, 146, 105, 82: 418 | 314 | 56 s |
| RULE-LEAGUE12 | 53, 152, 28, 160: 393 | 126, 55, 174, 52: 407 | 224 | 57 s |
| RULE-SHIPPED12 | 89, 61, 73, 109: 332 | 65, 175, 71, 70: 381 | 311 | 54 s |
| FIX-PD12 | 113, 79, 101, 114: 407 | 77, 113, 98, 65: 353 | 264 | 65 s |
| FIX-MIX11 | 98, 79, 63, 129: 369 | 63, 144, 105, 67: 379 | 276 | 60 s |
| FIX-LEAGUE12 | 47, 156, 27, 152: 382 | 156, 60, 196, 49: 461 | 181 | 59 s |
| FIX-SHIPPED12 | 79, 62, 59, 112: 312 | 113, 178, 131, 82: 504 | 208 | 53 s |
| GPU-PD12 | 113, 69, 88, 85: 355 | 82, 124, 114, 74: 394 | 275 | 67 s |
| GPU-MIX11 | 73, 76, 50, 120: 319 | 101, 149, 122, 71: 443 | 262 | 58 s |
| GPU-LEAGUE12 | 42, 137, 24, 133: 336 | 164, 56, 196, 55: 471 | 217 | 59 s |
| GPU-SHIPPED12 | 59, 51, 42, 88: 240 | 138, 189, 156, 86: 569 | 215 | 53 s |
| RULE-PD12-NONE | 41, 5, 55, 25: 126 | 79, 251, 74, 201: 605 | 293 | 43 s |
| RULE-SHIPPED12-NONE | 54, 33, 105, 69: 261 | 61, 211, 50, 139: 461 | 302 | 47 s |
| FIX-PD12-NONE | 24, 2, 44, 23: 93 | 109, 252, 123, 212: 696 | 235 | 44 s |
| FIX-SHIPPED12-NONE | 51, 33, 101, 55: 240 | 71, 208, 71, 164: 514 | 270 | 53 s |

- **The margins.** The thinnest pass is GPU-LEAGUE12: its ships win 24 of 256 from the stern, exactly the least that counts. Next are FIX-LEAGUE12 with 27 and RULE-LEAGUE12 with 28, from the stern too. Among the other eight fair ones the fewest from one start is 48. In all, the fair eleven run from 292 to 504, inside 256 to 768.
- **The start matters still.** Against the league-trained pilot the ships' side wins 24 to 28 of 256 from the stern and 133 to 160 from the swarm. The beam favours the attackers against the other three.
- **From the beam,** with the escorts and without: RULE-PD12 76 and 5, RULE-SHIPPED12 61 and 33, FIX-PD12 79 and 2, FIX-SHIPPED12 62 and 33.
- **Without escorts** RULE-SHIPPED12-NONE is fair by the rule, by little: 261 in all and 33 from the beam. The other three are not.
- **Fights without a winner,** 181 to 314 of 1024 in the twelve and 3046 in all: 1961 end with one ship left, 555 with both and 530 with none but an escort still flying.
- **Near their ships:** within 250 units in all but four of the 3326 fights that end with a ship and an escort left, and within 200 in 90 to 98 of 100 for each setup. The furthest was 421.
- **What is lost:** 70 to 89 of 100 escorts, and 46 to 66 of 100 ships.

**Expectations against the result:** reading 1 was forecast at 4 and did not come; at least nine of twelve, at 60, did, with eleven. Readings 2, 3 and 4, at 65, 88 and 85, came. GPU-SHIPPED12 was thought likely fair (78) and is not; GPU-LEAGUE12, the one thought more likely to fail (42), passed with nothing to spare.

**What follows, as written before:** the page could set the eleven fair numbers for two ships with two escorts, the rule's four with SOFT as a new choice of gunners. GPU-SHIPPED needs another number and a round of its own: with eleven of the shipped pilot's it was fair on practice seeds (52 and 51 of 128). Both are Keith's call. The page is not changed.

## KEITH'S CALL (2026-12-28): "Register the last pair", then "Put it on the page"

Eleven of the shipped pilot's against the GPU Brain are fair (`docs/BATTLESHIP-TWO-SHIPS-ELEVEN.md`), and the page has all twelve since; what it flies is written there.
