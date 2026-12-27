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
