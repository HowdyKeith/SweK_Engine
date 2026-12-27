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
