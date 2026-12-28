# An escort that stays by the battleship (backlog `battleship-near-escort`)

Keith, 2026-12-28: "Practise longer fights", "Practise near escort", then "Register near escort". With one escort beside the battleship of `space-battleship.html` a good many fights end by the clock, and the league-trained pilot hardly ever wins (`docs/BATTLESHIP-ONE-ESCORT.md`). Would an escort that stays by its ship mend both?

## What is known before this round

- **With today's escort** six of the page's twelve pairs were fair as they are and two with ten of the shipped pilot's. Of 1024 fights the mix's had 156 to 189 without a winner, and the hand gunner's rule against the shipped pilot's eight 332.
- **The page's escort** is flown by the arena's autopilot at the nearest enemy fighter, wherever that leads. `battleshipFight.build` takes another pilot for it, `escortPilot`, which the page does not use.

The hands: RULE is the hand gunner's rule, FIX the trained fruit fly with its aim put right, GPUNET the trained GPU Brain.

## What was found on practice seeds, before registering

Seeds 21-28 (32 fights) or 21-52 (128), one ship, one escort, from bow, beam, stern and swarm.

**Longer fights do not help.** Flown to 360 s and not 120, thirteen pairs of 128 fights each leave nearly as many without a winner: 39 become 38, 54 become 50, 17 stay 17. In eighteen such fights looked at, most had one or two attackers and the escort drifting away together, 2 to 3.5 thousand units from the ship after three minutes, and seldom hitting one another.

**An escort held by its ship does.** It flies as today, but turns, brakes and comes back when its drift would carry it further than a set distance (THE RULE, below). At 180 units most fights end and the balance is today's, but the league-trained pilot still wins 6 or 7 of 128. At 100 all but a few end, the attackers win more, and every pair has a fair number. Wins of 128 at 100, the ship's side's and the attackers', in bold what is registered below:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| RULE | 7: 98, 30; **8: 58, 69** | **7: 78, 49**; 8: 43, 85 | 6: 103, 25; **7: 51, 77** | **7: 50, 67**; 8: 22, 100 |
| FIX | **7: 84, 44**; 8: 49, 79 | **7: 68, 60**; 8: 40, 88 | 6: 96, 32; **7: 63, 65** | **8: 65, 63**; 9: 40, 88 |
| GPUNET | **7: 80, 47**; 8: 45, 82 | **7: 65, 63**; 8: 37, 91 | 6: 88, 39; **7: 48, 80** | **8: 69, 59**; 9: 37, 91 |

- **Fights without a winner:** at most one of 128 in the twelve in bold, but 11 for RULE against the shipped pilot's seven.
- **The gunners' skill is the page's:** `regular` for RULE but against the shipped pilot, and for both trained hands against the shipped pilot; `middle` for the rest.
- **With today's escort** the league-trained pilot's seven win 5 of 128 against each hand, and 43 to 54 fights have no winner.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-28, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, one escort, 120 s, the engine's own rotation step (RK4), one hand in every seat, the attackers as the page flies them.

**THE RULE of the near escort.** Each tick it works out what the arena's autopilot would do, as today. With `r` its place and `v` its velocity from the ship, `d` the distance and `o` the speed outward:
- **It turns back** when it moves outward and `d + o^2 / 10` is more than 100 units.
- **Coming back** it points its nose along `-0.12 r - 0.9 v` and thrusts by the autopilot's own rule for a point a thousand units that way. Its trigger stays the one the autopilot would have pulled.
- **It fights again** once it moves inward faster than 3 units a second and is within 90.
- **With the ship lost** it flies as today.

**Sixteen setups,** each from `bow`, `beam`, `stern` and `swarm`:

| hand | autopilot | mix | league-trained | shipped |
|---|---|---|---|---|
| RULE, near | **RULE-PD8** | **RULE-MIX7** | **RULE-LEAGUE7** | **RULE-SHIPPED7**, `middle` |
| FIX, near | **FIX-PD7** | **FIX-MIX7** | **FIX-LEAGUE7** | **FIX-SHIPPED8**, `regular` |
| GPUNET, near | **GPU-PD7** | **GPU-MIX7** | **GPU-LEAGUE7** | **GPU-SHIPPED8**, `regular` |

and with today's escort, at the page's numbers, the four that it leaves unfair: **RULE-LEAGUE7-FAR**, **FIX-LEAGUE7-FAR**, **GPU-LEAGUE7-FAR** and **RULE-SHIPPED8-FAR**. RULE's sight is `regular` and the trained hands' `middle` where none is said.

**Seeds and size.** Fresh seeds 16501-16756 (256), as many as a confirmation has. 64 arms, 16384 fights.

**What is recorded, per fight:** who won, the attackers shot down, whether the battleship and the escort are left, how far the escort is from the ship at the end, the ship's hit points left, the rounds it fired, and the tick the fight ended on.

**FAIR,** as in the round before: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**WITH THE NEAR ESCORT ALL TWELVE ARE FAIR**" if the twelve in the table are. "**NOT SHOWN**" otherwise, naming which are not and what fails. Each is also said by itself.
2. "**NEARLY EVERY FIGHT HAS A WINNER**" if in each of the twelve at most 51 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.
3. "**TODAY'S FOUR ARE NOT FAIR**" if none of the four FAR setups is. "**NOT SHOWN**" otherwise, naming which is.
4. "**IT STAYS BY ITS SHIP**" if, in each of the twelve, of the fights that end with ship and escort both left, at least 9 of 10 have the escort within 150 units. "**NOT SHOWN**" otherwise, naming which and the share.

**What the readings mean (written now):**
- **A pass counts whatever its margin,** since this round has a confirmation's seeds, and the margin is said.
- **1 shown:** the page could fly its escort by THE RULE when one is chosen beside one ship, and set these twelve numbers with it. It would take the place of the ten that the page sends with one escort since 2026-12-27, which were found for today's escort.
- **1 not shown:** the page would need numbers for the pairs that fail. A page that flew the near escort for some pairs only would be hard to explain, so today's escort stays unless Keith says otherwise.
- **2 not shown:** it is said which fights still end by the clock.
- **4 not shown:** the rule does not do what it is for, and 1 and 2 are then not to be laid to it.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; how often the battleship and the escort are lost; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, all twelve | 60 |
| RULE-PD8 fair | 83 |
| RULE-LEAGUE7 fair | 84 |
| each of the other ten fair | 96 |
| Reading 2 | 4 |
| Reading 3 | 90 |
| Reading 4 | 80 |

**What it will not say.** Two escorts or more, two ships, a hand in some of the guns only, another distance than 100, rocks, and the page's other options are not flown.

**Cost:** 16384 fights, about half an hour in four parallel shares. The tool will be `tools/ship/battleshipNearEscort.mjs`. Its output, `brain/rig-results/battleship-near-escort.json`, is committed unread, then read once with `--read`.
