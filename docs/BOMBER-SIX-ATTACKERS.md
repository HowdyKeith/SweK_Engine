# Six attackers, or five, where three are no fight (backlog `bomber-six-attackers`)

Keith, 2026-12-25: "Practise more attackers", then "Register six attackers". On `bomber.html` some fights against a trained gunners' hand behind a sharper sight still have three trainers and are nearly no fight (`docs/BOMBER-SHARPER-SIGHTS.md`, `docs/BOMBER-SHIP-SIGHTS.md`). The page allows five attackers at the most. Would six do, and is five really too few?

## What is known before this round

- **Three trainers are sent and have almost no fight:** the GPU Brain's against either of the fruit fly's hands at `regular` and `ace`, and either pilot's against either of the GPU Brain's hands there.
- **Those rounds passed five of the GPU Brain's over** on 32 practice fights each (6 to 8 bombers down) and did not fly them.
- **The limit of five is the page's.** The fight itself takes any number.

The hands: FLYNET and GPUNET are the fruit fly's and the GPU Brain's trained for the bomber, SHIPFLY and SHIPGPU those trained in the battleship.

## What was found on practice seeds, before registering

Seeds 21-28 (32 fights) or 21-52 (128), from `beam`, `stern`, `head-on` and `mixed`, everything else as the page flies it. Bombers down of 128:

| sight | attackers | hand | 3 | 5 | 6 | more |
|---|---|---|---|---|---|---|
| `regular` | GPU Brain trainers | FLYNET | 7 | 33 | **51** | 7: 76 |
| `ace` | GPU Brain trainers | FLYNET | 6 | 35 | **54** | 7: 79 |
| `regular` | GPU Brain trainers | SHIPFLY | 6 | 33 | **51** | 7: 82 |
| `ace` | GPU Brain trainers | SHIPFLY | 5 | 45 | **69** | 7: 83 |
| `regular` | fruit fly trainers | GPUNET | 9 | 31, one from the beam | **45** | 7: 70, 3 of 32 surviving head-on |
| `regular` | GPU Brain trainers | GPUNET | | | (5 of 32) | 8: 53 |
| `regular` | fruit fly trainers | SHIPGPU | | (6 of 32) | (8 of 32) | 7: 51, 3 of 32 surviving head-on; 8: 60, 2 of 32 |
| `regular` | GPU Brain trainers | SHIPGPU | | | (4 of 32) | 8: 38, two from the beam |
| `ace` | either pilot's | GPUNET, SHIPGPU | | (0 to 4 of 32) | (0 to 6 of 32) | 10: 3 to 12 of 32, one of 64 from the beam and behind |

- **In bold** the five registered below.
- **Five of the GPU Brain's trainers are on the edge of fair,** which begins at 32 of 128. The 32 fights of the rounds before made them look worse than they are. So five are flown beside six, and the page's limit is only worth raising where five fail.
- **Seven are nearer the other limit,** and seven or eight do not fit the page: every craft has a window down its right side, and at 760 pixels of height seven windows fit and nine do not.
- **At `ace` the GPU Brain's hands have no fair fight with trainers at any number up to ten.**
- **Six run into each other seldom:** 0.05 or 0.06 of them a fight.

These numbers were seen before registering, and the setups below were chosen from them. The practice's raw output was lost with the machine it was flown on, before this was committed; the totals above were copied from it before that.

## REGISTERED 2026-12-27, before its code and before any fight is flown

**No engine change and no page change.** Every fight is the page's own but for the six: scale 2, the lead carried on, trainers for 240 s with the trim (but for the GPU Brain's that start on the beam), kept apart, and the fruit fly's with the sharper turn. The bomber on the autopilot, one hand in all five seats, every hand as the page loads it.

**Fifteen setups,** each from `beam`, `stern`, `head-on` and `mixed`:

| sight | attackers | hand | six | five | today's three |
|---|---|---|---|---|---|
| `regular` | GPU Brain trainers | FLYNET | **BF-GPU6-REGULAR** | BF-GPU5-REGULAR | BF-GPU3-REGULAR |
| `ace` | GPU Brain trainers | FLYNET | **BF-GPU6-ACE** | BF-GPU5-ACE | BF-GPU3-ACE |
| `regular` | GPU Brain trainers | SHIPFLY | **SF-GPU6-REGULAR** | SF-GPU5-REGULAR | SF-GPU3-REGULAR |
| `ace` | GPU Brain trainers | SHIPFLY | **SF-GPU6-ACE** | SF-GPU5-ACE | SF-GPU3-ACE |
| `regular` | fruit fly trainers | GPUNET | **BG-FLY6-REGULAR** | BG-FLY5-REGULAR | BG-FLY3-REGULAR |

**Seeds and size.** Fresh seeds 15901-16156 (256), as many as a confirmation has, because five are known to be close. 60 arms, 15360 fights.

**What is recorded, per fight:** how the bomber ended and when, how each attacker ended, the hits on the bomber, the rounds its gunners fired and the hits they made, and the tick the fight ended on.

**FAIR,** the rule of the confirmations: from each start at least 24 of 256 bombers are shot down and at least 24 survive, and in all between 256 and 768 of 1024 are shot down. A rammed bomber is neither down nor a survivor. An arm in which 16 or more bombers fall without being shot down is unflyable, and a reading that needs it is VOID.

**THE READINGS (fixed now):**
1. "**SIX ARE A FAIR FIGHT IN ALL FIVE**" if the five in bold are. "**NOT SHOWN**" otherwise, naming which are not and what fails. Each is also said by itself, and stands or falls by itself.
2. "**FIVE ARE NOT ENOUGH**" if none of the five with five attackers is fair. "**NOT SHOWN**" otherwise, naming which are.
3. "**TODAY'S THREE ARE NOT FAIR**" if none of the five with three is. "**NOT SHOWN**" otherwise, naming which are.
4. "**SIX ARE NEARER TO EVEN THAN FIVE**" if in each of the five the bombers down with six are nearer to 512 of 1024 than with five. "**NOT SHOWN**" otherwise, naming where not.

**What the readings mean (written now):**
- **A pass counts whatever its margin,** since this round has a confirmation's seeds, and the margin is said.
- **Six fair and five not:** the page could send six there, if its limit goes from five to six.
- **Five fair:** the page could send five there with its limit as it is. Where six are fair too, both are put to Keith with how near to even each is; the limit need not move for that fight.
- **Neither fair:** three stay, whatever they are, and the document says that no fair number up to six is known there.
- **2 shown:** the limit of five is what stands in the way.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; the attackers lost a fight, and how many of them by running into something; the hits per hundred rounds; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, all five | 82 |
| BF-GPU6-REGULAR fair | 98 |
| BF-GPU6-ACE fair | 98 |
| SF-GPU6-REGULAR fair | 98 |
| SF-GPU6-ACE fair | 97 |
| BG-FLY6-REGULAR fair | 86 |
| Reading 2, none of five | 12 |
| BF-GPU5-REGULAR fair | 54 |
| BF-GPU5-ACE fair | 55 |
| SF-GPU5-REGULAR fair | 34 |
| SF-GPU5-ACE fair | 54 |
| BG-FLY5-REGULAR fair | 7 |
| Reading 3 | 99 |
| Reading 4 | 94 |

**What it will not say.** Jets, seven attackers or more, the GPU Brain's battleship hand, the five pilots not trained to fight, `middle` and `perfect` are not flown. How the page would look with seven windows is not a question for this round.

**Cost:** 15360 fights, about twenty minutes in four parallel shares. The tool will be `tools/ship/bomberSixAttackers.mjs`. Its output, `brain/rig-results/bomber-six-attackers.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-27 (read once, `node tools/ship/bomberSixAttackers.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The practice was flown again with the tool and gave all fifteen totals for these setups as they stand in the table above, so its lost output is not missed. Forty-seven sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 15360 fights.** No arm was unflyable, no bomber fell, and eighteen were rammed. Bombers shot down of 256 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 1024 | fair? |
|---|---|---|---|---|---|---|
| **BF-GPU6-REGULAR** | 97 (159) | 149 (107) | 107 (148) | 107 (149) | **460** | **yes** |
| BF-GPU5-REGULAR | 36 (220) | 100 (156) | 55 (200) | 81 (175) | 272 | **yes** |
| BF-GPU3-REGULAR | 0 (256) | 30 (226) | 6 (249) | 19 (237) | 55 | no |
| **BF-GPU6-ACE** | 131 (125) | 163 (93) | 69 (186) | 96 (160) | **459** | **yes** |
| BF-GPU5-ACE | 62 (194) | 102 (154) | 32 (224) | 79 (177) | 275 | **yes** |
| BF-GPU3-ACE | 0 (256) | 23 (233) | 3 (253) | 18 (238) | 44 | no |
| **SF-GPU6-REGULAR** | 83 (173) | 151 (105) | 113 (142) | 115 (141) | **462** | **yes** |
| SF-GPU5-REGULAR | 34 (222) | 104 (152) | 44 (211) | 84 (172) | 266 | **yes** |
| SF-GPU3-REGULAR | 0 (256) | 26 (230) | 4 (251) | 18 (238) | 48 | no |
| **SF-GPU6-ACE** | 160 (96) | 183 (73) | 78 (177) | 123 (133) | **544** | **yes** |
| SF-GPU5-ACE | 86 (170) | 123 (133) | 28 (228) | 107 (149) | 344 | **yes** |
| SF-GPU3-ACE | 0 (256) | 24 (232) | 4 (252) | 20 (236) | 48 | no |
| **BG-FLY6-REGULAR** | 28 (228) | 73 (183) | 186 (67) | 82 (172) | **369** | **yes** |
| BG-FLY5-REGULAR | 6 (250) | 23 (233) | 171 (83) | 25 (231) | 225 | no |
| BG-FLY3-REGULAR | 0 (256) | 2 (254) | 88 (165) | 2 (254) | 92 | no |

| setup | attackers lost a fight | of them by running into something | hits per hundred rounds | length, median by start |
|---|---|---|---|---|
| **BF-GPU6-REGULAR** | 4.93 | 0.15 | 5.08 | 25 to 166 s |
| BF-GPU5-REGULAR | 4.40 | 0.10 | 4.66 | 26 to 164 s |
| BF-GPU3-REGULAR | 2.91 | 0.01 | 4.02 | 22 to 121 s |
| **BF-GPU6-ACE** | 5.02 | 0.14 | 5.20 | 25 to 164 s |
| BF-GPU5-ACE | 4.46 | 0.10 | 4.80 | 26 to 158 s |
| BF-GPU3-ACE | 2.93 | 0.01 | 4.10 | 14 to 27 s |
| **SF-GPU6-REGULAR** | 4.93 | 0.15 | 5.01 | 25 to 165 s |
| SF-GPU5-REGULAR | 4.40 | 0.10 | 4.60 | 26 to 163 s |
| SF-GPU3-REGULAR | 2.92 | 0.02 | 4.00 | 17 to 28 s |
| **SF-GPU6-ACE** | 4.85 | 0.14 | 4.97 | 26 to 164 s |
| SF-GPU5-ACE | 4.35 | 0.10 | 4.60 | 27 to 158 s |
| SF-GPU3-ACE | 2.93 | 0.02 | 3.97 | 14 to 27 s |
| **BG-FLY6-REGULAR** | 4.53 | 0.06 | 5.28 | 9 to 33 s |
| BG-FLY5-REGULAR | 4.13 | 0.04 | 4.89 | 9 to 32 s |
| BG-FLY3-REGULAR | 2.78 | 0.01 | 4.46 | 11 to 30 s |

**THE READINGS:**
1. **SIX ARE A FAIR FIGHT IN ALL FIVE.** Closest: BG-FLY6-REGULAR, 28 down from the beam, where 24 are needed. The other four have at least 69 down and 73 surviving from every start.
2. "FIVE ARE NOT ENOUGH": **NOT SHOWN.** Five of the GPU Brain's are fair in all four of their fights: 272, 275, 266 and 344 of 1024, where 256 are needed. Five of the fruit fly's are not: 225, six of them from the beam.
3. **TODAY'S THREE ARE NOT FAIR:** 44 to 92 of 1024.
4. **SIX ARE NEARER TO EVEN THAN FIVE** in each of the five. Even is 512: six bring down 460, 459, 462, 544 and 369.

**What it means (per the meaning written first).**
- **For the GPU Brain's trainers against either of the fruit fly's hands, at `regular` and at `ace`,** both five and six are fair. The page could send five with its limit as it is: the bomber then wins about three fights in four, and two in three against SHIPFLY at `ace`. With six it is close to even, 45 to 53 of 100, but the limit has to go from five to six.
- **For the fruit fly's trainers against GPUNET at `regular`** six are fair and five are not. The page could send six there only with the limit at six.
- **2 is not shown:** the limit of five stands in the way of one fight of the five, and of an even one in the other four.
- Changing the page is Keith's call.

**The expectations were on the right side but for one:** SF-GPU5-REGULAR was given 34 for fair and is, by 10 of 1024.

## KEITH'S CALL 2026-12-27: "Yes", to the limit at six and six in these five fights

**`bomber.html` allows six attackers, and sets six in the five fights of this round:** the GPU Brain's trainers against either of the fruit fly's trained hands at `regular` and at `ace`, and the fruit fly's trainers against the GPU Brain's hand trained for the bomber at `regular`.
- **Whichever of the hand, the sight and the pilot is picked last,** and by a link that names them and no number. The number can still be changed after.
- **Any other fight can have six by hand.** None but these five is set to six, and none was flown with it in a round.
- The sixth fighter has a colour of its own, and its window fits: seven windows are what a page 760 pixels tall has room for.
- **Still three, and nearly no fight:** either pilot's trainers against either of the GPU Brain's hands at `ace`, either's against its battleship hand at `regular`, and the GPU Brain's against its hand trained for the bomber at `regular`.
