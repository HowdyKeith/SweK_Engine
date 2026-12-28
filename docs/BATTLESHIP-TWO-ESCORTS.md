# Two escorts that stay by the battleship (backlog `battleship-two-escorts`)

Keith, 2026-12-28: "lets do the more escorts", then "Register two escorts". One escort beside one ship on `space-battleship.html` stays by it, and every pair of a hand and a pilot has a fair number with it (`docs/BATTLESHIP-NEAR-ESCORT.md`, `docs/BATTLESHIP-NEAR-EIGHT.md`). With two or more the page's escorts still go where the attackers go, and no fair number is known. Would two that stay by their ship do as one does?

The hands: RULE is the hand gunner's rule, FIX the trained fruit fly with its aim put right, GPUNET the trained GPU Brain.

## What was found on practice seeds, before registering

One ship, from bow, beam, stern and swarm. First 96 setups of 32 fights (seeds 21-28), then 59 of 128 (seeds 21-52); the numbers below are from the 128. Each near escort has a pilot of its own, `brain/escortNear.mjs` as it is.

**Two near escorts.** Wins of 128, the ship's side's and the attackers', in bold what is registered below:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| RULE | **8: 80, 48**; 9: 59, 66 | 7: 87, 40; **8: 57, 71** | 8: 79, 49; 9: 72, 56; **10: 62, 64** | 6: 115, 10; **7: 64, 62** |
| FIX | **8: 73, 55**; 9: 53, 73 | 7: 83, 45; **8: 53, 75** | 8: 78, 50; 9: 72, 55; **10: 64, 64** | 7: 97, 31; **8: 75, 53** |
| GPUNET | **8: 73, 55**; 9: 53, 71 | 7: 80, 47; **8: 52, 76** | 8: 77, 50; 9: 70, 55; **10: 62, 64** | 7: 96, 32; **8: 69, 59** |

- **The fewest wins from one start,** of 32, in the twelve in bold: the ship's side's 5 from the stern, for RULE against the mix's eight. The others have at least 7.
- **Fights without a winner:** at most 2 of 128 in the twelve.
- **How near they stay:** where the ship and an escort are left, the furthest escort left is within 200 units in 97 to 100 of 100, and never past 214.

**Two of today's escorts,** eight pairs at the page's numbers: the attackers win 0 to 17 of 128, and 27 to 70 fights have no winner. None is fair.

**Three near escorts** passed too at some number for every pair, but from the swarm the attackers win only 3 to 7 of 32. They are left out.

These numbers were seen before registering, and the setups and the lines below were chosen from them.

## REGISTERED 2026-12-28, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, TWO ESCORTS, 120 s, the engine's own rotation step (RK4), one hand in every seat, the attackers as the page flies them. A near escort is flown by `brain/escortNear.mjs` as it is, turned back at 100 units, each by a pilot of its own.

**Sixteen setups,** each from `bow`, `beam`, `stern` and `swarm`:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| RULE, near | **RULE-PD8** | **RULE-MIX8** | **RULE-LEAGUE10** | **RULE-SHIPPED7**, `middle` |
| FIX, near | **FIX-PD8** | **FIX-MIX8** | **FIX-LEAGUE10** | **FIX-SHIPPED8**, `regular` |
| GPUNET, near | **GPU-PD8** | **GPU-MIX8** | **GPU-LEAGUE10** | **GPU-SHIPPED8**, `regular` |

and with two of today's escorts, at the page's numbers, four pairs, one with each choice of attackers: **RULE-PD8-FAR**, **RULE-LEAGUE7-FAR**, **FIX-MIX8-FAR** and **FIX-SHIPPED9-FAR**, the last with `regular` sight. RULE's sight is `regular` and the trained hands' `middle` where none is said.

**Seeds and size.** Fresh seeds 17101-17356 (256), as many as a confirmation has. 64 arms, 16384 fights.

**What is recorded, per fight:** who won, the attackers shot down, whether the battleship is left, how many escorts are, how far the furthest of them is from the ship at the end, the ship's hit points left, the rounds it fired, and the tick the fight ended on.

**FAIR,** as in the rounds before: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**WITH TWO NEAR ESCORTS ALL TWELVE ARE FAIR**" if the twelve in the table are. "**NOT SHOWN**" otherwise, naming which are not and what fails. Each is also said by itself.
2. "**NEARLY EVERY FIGHT HAS A WINNER**" if in each of the twelve at most 51 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.
3. "**TODAY'S FOUR ARE NOT FAIR**" if none of the four FAR setups is. "**NOT SHOWN**" otherwise, naming which is.
4. "**THEY STAY BY THEIR SHIP**" if, in each of the twelve, of the fights that end with the ship and an escort left, at least 9 of 10 have every escort left within 200 units. "**NOT SHOWN**" otherwise, naming which and the share. The line is measured on practice seeds, where the round before had guessed 150.

**What the readings mean (written now):**
- **A pass counts whatever its margin,** since this round has a confirmation's seeds, and the margin is said.
- **1 shown:** the page could fly two escorts beside one ship by the near rule too, and set these twelve numbers with them.
- **1 not shown:** the pairs that fail need another number and a round of their own. Until then two escorts on the page stay as they are unless Keith says otherwise.
- **2 not shown:** it is said which fights still end by the clock.
- **4 not shown:** the rule does not hold two escorts as it holds one, and 1 and 2 are then not to be laid to it.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; how often the battleship is lost and how many escorts are; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, all twelve | 68 |
| RULE-MIX8 fair | 82 |
| each of the other eleven fair | 96 |
| Reading 2 | 88 |
| Reading 3 | 97 |
| Reading 4 | 97 |

**What it will not say.** Three escorts or more, two ships, a hand in some of the guns only, another distance than 100, rocks, and the page's other options are not flown.

**Cost:** 16384 fights, about half an hour in four parallel shares. The tool will be `tools/ship/battleshipTwoEscorts.mjs`. Its output, `brain/rig-results/battleship-two-escorts.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-28, read once with `--read`; the record was committed unread)

**Valid:** 16384 fights, each seed and arm once. Before the round only seed 15 was seen, in the gate, as in the rounds before.

1. **WITH TWO NEAR ESCORTS ALL TWELVE ARE FAIR.**
2. **NEARLY EVERY FIGHT HAS A WINNER.**
3. **TODAY'S FOUR ARE NOT FAIR.**
4. **THEY STAY BY THEIR SHIP.**

Wins of 256 from bow, beam, stern and swarm, and of 1024 in all:

| setup | the ship's side | the attackers | no winner | median |
|---|---|---|---|---|
| RULE-PD8 | 157, 191, 122, 216: 686 | 99, 64, 134, 37: 334 | 4 | 22 s |
| RULE-MIX8 | 85, 160, 55, 183: 483 | 171, 96, 201, 69: 537 | 4 | 21 s |
| RULE-LEAGUE10 | 56, 161, 54, 176: 447 | 200, 94, 202, 70: 566 | 11 | 19 s |
| RULE-SHIPPED7 | 103, 164, 57, 197: 521 | 151, 89, 187, 40: 467 | 36 | 23 s |
| FIX-PD8 | 144, 202, 117, 218: 681 | 111, 54, 139, 37: 341 | 2 | 23 s |
| FIX-MIX8 | 77, 167, 61, 188: 493 | 179, 89, 195, 67: 530 | 1 | 21 s |
| FIX-LEAGUE10 | 56, 160, 54, 179: 449 | 200, 94, 202, 68: 564 | 11 | 19 s |
| FIX-SHIPPED8 | 131, 178, 100, 221: 630 | 125, 78, 156, 35: 394 | 0 | 22 s |
| GPU-PD8 | 130, 188, 108, 210: 636 | 126, 66, 148, 44: 384 | 4 | 23 s |
| GPU-MIX8 | 69, 157, 42, 186: 454 | 187, 98, 214, 67: 566 | 4 | 20 s |
| GPU-LEAGUE10 | 56, 156, 54, 169: 435 | 200, 95, 202, 73: 570 | 19 | 19 s |
| GPU-SHIPPED8 | 98, 168, 63, 213: 542 | 157, 88, 193, 43: 481 | 1 | 22 s |
| RULE-PD8-FAR | 185, 205, 136, 141: 667 | 18, 14, 33, 17: 82 | 275 | 55 s |
| RULE-LEAGUE7-FAR | 192, 209, 163, 100: 664 | 0, 0, 0, 0: 0 | 360 | 63 s |
| FIX-MIX8-FAR | 179, 209, 128, 112: 628 | 27, 9, 41, 4: 81 | 315 | 61 s |
| FIX-SHIPPED9-FAR | 203, 214, 175, 136: 728 | 41, 17, 70, 3: 131 | 165 | 31 s |

- **The margins.** The fewest wins from one start are the attackers' 35 from the swarm (FIX-SHIPPED8) and the ship's side's 42 from the stern (GPU-MIX8), where 24 are needed. The most in all is 686 and the least 334, inside 256 to 768. The pair forecast weakest, RULE-MIX8, had 55 at its lowest.
- **The start matters more than the pair.** The stern favours the attackers and the swarm the ship, in every one of the twelve.
- **Near their ship:** within 200 units in at least 97 of 100 of the fights that end with the ship and an escort left, for each of the twelve; the furthest was 218. Of today's, 16 to 26 fights in 530 to 1024 end so, and the furthest was 4338 units off.
- **The escorts pay for it.** With near escorts 65 to 85 of 100 escorts are lost. Of today's, 7 of 100 against the league-trained pilot and 47 to 63 of 100 in the other three.

**Expectations against the result:** readings 1 to 4 were forecast at 68, 88, 97 and 97, and all came.

**What follows, as written before:** the page could fly two escorts beside one ship by the near rule too, and set these twelve numbers with them. That is Keith's call. The page is not changed.

## KEITH'S CALL (2026-12-28): "Put it on the page"

`space-battleship.html` flies two escorts beside one ship by the near rule, each by a pilot of its own, and choosing them sets the round's twelve numbers where one hand works all the guns:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| RULE | 8 | 8 | 10 | 7 |
| FIX | 8 | 8 | 10 | 8 |
| GPUNET | 8 | 8 | 10 | 8 |

The gunners stay the pair's own. A link that names no number gets the same. One escort is as it was; three or more, or any beside two ships, go where the attackers go, and no fair number is known for them. `tools/ship/battleshipPage-selfcheck.mjs` holds the twelve as the round's own fights.
