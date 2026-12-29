# One escort beside the battleship (backlog `battleship-one-escort`)

Keith, 2026-12-27: "Practise two ships", then "Register one escort". `space-battleship.html` offers a second battleship and up to twelve escorts, fighters of the ship's own side. Its fair numbers were all flown with one ship and none.

## What is known before this round

- **The page sets the gunners' skill and the number of attackers** for each of its three hands at all the guns and its four choices of attacker, from `docs/BATTLESHIP-AIM.md`, `-MIDDLE.md`, `-LEAGUE.md`, `-TRAINED.md` and `-FLY-AIM.md`. It sets the same whatever stands beside the ship.
- **An escort is flown by the arena's own autopilot** at the nearest enemy fighter. The attackers win only when the ship and every escort are gone; the ship's side wins when every attacker is.

The hands: RULE is the hand gunner's rule, FIX the trained fruit fly with its aim put right, as the page flies it, and GPUNET the trained GPU Brain.

## What was found on practice seeds, before registering

Seeds 21-28 (32 fights) or 21-52 (128), 120 s, from bow, beam, stern and swarm. The practice flyer gave the same fights as the fly-aim round's tool in 24 of 24 compared.

**Two battleships have no fair number.** With today's the ships win at least 124 of 128 in every one of the twelve pairs. With twelve attackers, the page's most, they are beaten from the beam and win from the bow: RULE against the autopilot's twelve wins 27, 8, 25 and 20 of 32 from bow, beam, stern and swarm, and loses 0, 21, 0 and 3. Ten at `green`, fourteen or sixteen, and the second ship keeping its station do not mend it (32 fights each).

**With one escort most of today's are fair.** Wins of 128, the ship's side's and the attackers':

| hand | autopilot, 8 | mix, 8 | league-trained, 7 | shipped |
|---|---|---|---|---|
| RULE | **77, 50** | **69, 43** | 69, 5 | **8: 56, 33** |
| FIX | **68, 59** | **59, 54** | 80, 5 | 9: 82, 37 (one of them from the swarm); **10: 58, 57** |
| GPUNET | **60, 66** | **57, 54** | 80, 5 | 9: 74, 42 (two); **10: 44, 73** |

- **In bold** the nine registered below. The gunners' skill is the page's: `regular` for RULE against the autopilot, the mix and the league-trained pilot and for both trained hands against the shipped one, `middle` for the rest.
- **The league-trained pilot is left out.** With eight and nine it wins 12 to 23 of 128, and 55 to 65 fights end with neither side gone.
- **RULE against the shipped pilot's eight is thin:** 33 won by the attackers where a fair fight begins at 32, 4 of them from the swarm, and 39 fights without a winner.
- **Two escorts or four** leave many fights without a winner, and were seen on 16 or 32 fights only.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-27, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, ONE ESCORT, 120 s, the engine's own rotation step (RK4), one hand in every seat, the attackers as the page flies them.

**Eleven setups,** each from `bow`, `beam`, `stern` and `swarm`:

| hand | autopilot | mix | shipped | the page's number, where it is another |
|---|---|---|---|---|
| RULE | **RULE-PD8**, `regular` | **RULE-MIX8**, `regular` | **RULE-SHIPPED8**, `middle` | |
| FIX | **FIX-PD8**, `middle` | **FIX-MIX8**, `middle` | **FIX-SHIPPED10**, `regular` | FIX-SHIPPED9, `regular` |
| GPUNET | **GPU-PD8**, `middle` | **GPU-MIX8**, `middle` | **GPU-SHIPPED10**, `regular` | GPU-SHIPPED9, `regular` |

**Seeds and size.** Fresh seeds 16201-16456 (256), as many as a confirmation has. 44 arms, 11264 fights.

**What is recorded, per fight:** who won, the attackers shot down, whether the battleship and the escort are left, the ship's hit points left, the rounds it fired, and the tick the fight ended on.

**FAIR,** the page's rule doubled: from each start each side wins at least 24 of 256, and in all each side wins between 256 and 768 of 1024. A fight in which neither side is gone is nobody's.

**THE READINGS (fixed now):**
1. "**TODAY'S SEVEN ARE FAIR WITH AN ESCORT**" if RULE-PD8, RULE-MIX8, RULE-SHIPPED8, FIX-PD8, FIX-MIX8, GPU-PD8 and GPU-MIX8 all are. "**NOT SHOWN**" otherwise, naming which are not and what fails. Each is also said by itself.
2. "**TEN OF THE SHIPPED PILOT'S ARE FAIR**" if FIX-SHIPPED10 and GPU-SHIPPED10 both are. "**NOT SHOWN**" otherwise, naming which is not and what fails.
3. "**NINE ARE NOT**" if neither FIX-SHIPPED9 nor GPU-SHIPPED9 is fair. "**NOT SHOWN**" otherwise, naming which is.
4. "**NEARLY EVERY FIGHT HAS A WINNER**" if in each of the nine of readings 1 and 2 at most 128 of 1024 have none. "**NOT SHOWN**" otherwise, naming which and how many.

**What the readings mean (written now):**
- **A pass counts whatever its margin,** since this round has a confirmation's seeds, and the margin is said.
- **A pair of reading 1 that is fair:** the page is right as it is when one escort is chosen. **One that is not:** the document says so; no other number was looked for.
- **Ten fair and nine not, hand by hand:** the page could send ten when one escort is chosen with that hand and that pilot. **Both fair:** nine stay.
- **4 not shown:** those fights are fair by who wins, but a good many end by the clock, and it is said which.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; how often the battleship is lost, and the escort; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, all seven | 42 |
| RULE-SHIPPED8 fair | 46 |
| each of the other six | 96 |
| Reading 2 | 55 |
| Reading 3 | 68 |
| Reading 4 | 3 |

**What it will not say.** Two ships, more escorts than one, the league-trained pilot, a hand in some of the guns only, rocks, and the page's other options are not flown.

**Cost:** 11264 fights, about an hour in four parallel shares. The tool will be `tools/ship/battleshipOneEscort.mjs`. Its output, `brain/rig-results/battleship-one-escort.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-27 (read once, `node tools/ship/battleshipOneEscort.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (88 of 88 compared). Thirty-five sabotages went red by name, one of them only after a planted world was added, and are in the gate's header. The record was committed unread, then read once.

**Valid: all 11264 fights.** Wins of 256, the ship's side's and the attackers', by start:

| setup | bow | beam | stern | swarm | the ship's side, of 1024 | the attackers | neither | fair? |
|---|---|---|---|---|---|---|---|---|
| **RULE-PD8** | 185, 71 | 163, 90 | 135, 121 | 152, 101 | 635 | 383 | 6 | **yes** |
| **RULE-MIX8** | 156, 66 | 162, 50 | 127, 102 | 114, 58 | 559 | 276 | 189 | **yes** |
| **RULE-SHIPPED8** | 127, 90 | 121, 41 | 118, 98 | 73, 24 | 439 | 253 | 332 | no |
| **FIX-PD8** | 183, 72 | 161, 92 | 128, 126 | 149, 101 | 621 | 391 | 12 | **yes** |
| **FIX-MIX8** | 158, 79 | 169, 52 | 108, 122 | 125, 55 | 560 | 308 | 156 | **yes** |
| **GPU-PD8** | 162, 93 | 139, 110 | 98, 152 | 125, 124 | 524 | 479 | 21 | **yes** |
| **GPU-MIX8** | 141, 87 | 159, 58 | 90, 125 | 115, 66 | 505 | 336 | 183 | **yes** |
| **FIX-SHIPPED10** | 99, 156 | 162, 82 | 67, 185 | 130, 45 | 458 | 468 | 98 | **yes** |
| **GPU-SHIPPED10** | 72, 182 | 134, 109 | 44, 207 | 116, 53 | 366 | 551 | 107 | **yes** |
| FIX-SHIPPED9 | 177, 77 | 201, 41 | 152, 101 | 168, 16 | 698 | 235 | 91 | no |
| GPU-SHIPPED9 | 154, 97 | 189, 53 | 124, 127 | 158, 22 | 625 | 299 | 100 | no |

| setup | the battleship lost, of 1024 | the escort lost | length, median by start |
|---|---|---|---|
| **RULE-PD8** | 383 | 1010 | 22 to 23 s |
| **RULE-MIX8** | 276 | 659 | 23 to 46 s |
| **RULE-SHIPPED8** | 256 | 742 | 24 to 120 s |
| **FIX-PD8** | 391 | 989 | 22 to 24 s |
| **FIX-MIX8** | 309 | 659 | 23 to 49 s |
| **GPU-PD8** | 479 | 995 | 21 to 24 s |
| **GPU-MIX8** | 337 | 658 | 23 to 48 s |
| **FIX-SHIPPED10** | 468 | 799 | 20 to 50 s |
| **GPU-SHIPPED10** | 551 | 804 | 19 to 57 s |
| FIX-SHIPPED9 | 235 | 780 | 22 to 51 s |
| GPU-SHIPPED9 | 299 | 789 | 22 to 58 s |

**THE READINGS:**
1. "TODAY'S SEVEN ARE FAIR WITH AN ESCORT": **NOT SHOWN.** Six are. RULE-SHIPPED8 is not: the attackers win 253 of 1024, where 256 are needed.
2. **TEN OF THE SHIPPED PILOT'S ARE FAIR** against both trained hands. Closest: 44 won by the ship's side from the stern against GPUNET, and 45 by the attackers from the swarm against FIX, where 24 are needed.
3. **NINE ARE NOT:** the attackers win 235 against FIX, and 16 and 22 from the swarm.
4. "NEARLY EVERY FIGHT HAS A WINNER": **NOT SHOWN.** The mix's three have 156 to 189 of 1024 without one, and RULE-SHIPPED8 332. The autopilot's have 6 to 21 and the tens 98 and 107.

**What it means (per the meaning written first).**
- **With one escort the page is right as it is for six pairs:** the autopilot's eight and the mix's eight, whoever is at the guns.
- **For RULE against the shipped pilot's eight it is not, by 3 of 1024,** and a third of those fights end by the clock. No other number was looked for.
- **With one escort and either trained hand the page could send ten of the shipped pilot's,** where it sends nine.
- **4 is not shown:** the mix's fights are fair by who wins, but about one in six ends by the clock.
- Changing the page is Keith's call.

**Also seen (no reading rests on it):** the escort seldom lives. It is lost in 64 to 99 of 100 fights; the battleship in 23 to 54.

**The expectations were on the right side on every one** (42 and 46 for what did not come, 96, 55, 68 and 3).

## KEITH'S CALL 2026-12-27: "Send ten with escort"

**`space-battleship.html` sends ten of the shipped pilot's fighters, and not nine, when one escort stands beside one ship and a trained hand is at all the guns.**
- **Whichever of the hand, the pilot and the escort is picked last,** and by a link that names them and no number. The number can still be changed after, and stays while the pair's own does.
- **Without an escort, with more than one, or with a second ship it is nine, as before.** Every other pair keeps its number whatever stands beside the ship.
- The tooltip of the escorts says it.

**2026-12-28:** one escort beside one ship now stays by it and sets numbers of its own, so the ten are no longer sent (`docs/BATTLESHIP-NEAR-ESCORT.md`, KEITH'S CALL).
