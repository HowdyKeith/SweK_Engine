# Fair fights for the battleship's trained gunners (backlog `battleship-trained-gunners`)

Keith, 2026-12-24: "Practise trained gunners", then "Register gunners round". `space-battleship.html` offers two trained networks as the hand in every gun seat, the fruit fly's and the GPU Brain's. Every fair fight found for that page so far is with the hand gunner's rule at the guns. Is there one for each of these, against each of the page's attackers?

## What is known before this round

- **The fair fights with the rule at the guns,** 512 fights each: the autopilot's eight against `regular` gunners, 200 wins to the ship's 311 (`docs/BATTLESHIP-AIM.md`); seven of the league-trained pilot's, 304 to 207, and the mix's eight, 236 to 274, against `regular` (`docs/BATTLESHIP-LEAGUE.md`); the shipped pilot's eight against `middle`, 191 to 236 (`docs/BATTLESHIP-MIDDLE.md`).
- **How the two were trained** (`brain/seatGunnerWeightsDefault.json`, `brain/seatGunnerMlpWeightsDefault.json`): on this ship, behind the `green` sight, 40 s at a time, against the autopilot's fighters as they then were. Those hardly fired. The page's list calls both "trained (for the green sight)".
- **What the page does with them now:** nothing. Picking one leaves the sight and the number of fighters as they are, `regular` and eight.

## What was found on practice seeds, before registering

Seeds 21-28 (32 fights) or 21-52 (128), 120 s, from bow, beam, stern and swarm, the attackers as the page flies them. Seeds 21-23 are also the fights the two networks were audited on after their training; none was trained on.

**At the sights the page offers,** 32 fights each, the ship's wins and the attackers':

| hand | sight | autopilot, 8 | shipped, 8 | league-trained, 7 | mix, 8 |
|---|---|---|---|---|---|
| fruit fly | `ace` | 4, 28 | 15, 15 | 2, 30 | 4, 28 |
| | `regular` | 10, 22 | 26, 6 | 7, 25 | 9, 23 |
| | `middle` | 7, 24 | 19, 11 | 5, 27 | 6, 24 |
| | `green` | 0, 29 | 1, 21 | 0, 32 | 0, 31 |
| GPU Brain | `ace` | 32, 0 | | | |
| | `regular` | 27, 5 | 30, 2 | 23, 9 | 25, 7 |
| | `middle` | 10, 22 | 22, 10 | 9, 23 | 11, 21 |
| | `green` | 1, 31 | 3, 23 | 0, 32 | 0, 31 |

- **`green` is the worst of them for both,** whoever attacks.
- **The fruit fly does worse with a sharper sight than `regular`.** Why is not known.
- **It is a little too weak at the usual numbers,** and a better sight does not mend that. One fighter fewer does.

**The pairings chosen,** 128 fights each:

| hand | attackers | sight | the ship wins | the attackers win | neither |
|---|---|---|---|---|---|
| fruit fly | autopilot, 7 | `middle` | 77 | 44 | 7 |
| | mix, 7 | `middle` | 72 | 48 | 8 |
| | league-trained, 6 | `middle` | 84 | 43 | 1 |
| | shipped, 8 | `middle` | 72 | 49 | 7 |
| GPU Brain | autopilot, 8 | `middle` | 52 | 74 | 2 |
| | mix, 8 | `middle` | 42 | 85 | 1 |
| | league-trained, 7 | `middle` | 38 | 90 | 0 |
| | shipped, 9 | `regular` | 72 | 56 | 0 |

- **They are made of what the page already offers:** its sights and its number of fighters.
- **The shipped pilot's eight against the GPU Brain at `middle`** win 32 of 128, a quarter, which is the least that counts as fair. Nine at `regular` are nearer to even.
- **Passed over, 128 fights each:** the fruit fly at `regular` with the usual numbers (the ship wins 36 against the autopilot, 32 against the mix and 24 against the league-trained pilot); the GPU Brain with a sight a little sharper than `middle`, which is nearer to even (68, 54 and 43 against the same three) and would be one more setting in the box.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-24, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, 120 s, the engine's own rotation step (RK4), one trained network as the hand in every seat. The attackers as the page flies them: the autopilot aiming 0.6 s ahead, the shipped pilot, the league-trained pilot with its trim, and the mix of the three in turn.

**Ten setups,** each from `bow`, `beam`, `stern` and `swarm`:
- **The fruit fly's four,** at `middle`: **FLY-PD** (the autopilot's seven), **FLY-MIX** (seven of the mix), **FLY-LEAGUE** (the league-trained pilot's six) and **FLY-SHIPPED** (the shipped pilot's eight).
- **The GPU Brain's four:** **GPU-PD** (the autopilot's eight), **GPU-MIX** (eight of the mix) and **GPU-LEAGUE** (the league-trained pilot's seven) at `middle`, and **GPU-SHIPPED** (the shipped pilot's nine) at `regular`.
- **FLY-GREEN** and **GPU-GREEN:** each hand at `green` against the autopilot's eight.

**Seeds and size.** Fresh seeds 14701-14828 (128). 40 arms, 5120 fights.

**What is recorded, per fight:** what `docs/BATTLESHIP-LEAGUE.md` recorded: the winner, the attackers shot down, rammed and still flying, the ship's hit points left, the rounds each attacker fired and the tick it ended on.

**FAIR,** as there: from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512.

**THE READINGS (fixed now):**
1. "**THE FRUIT FLY'S FOUR ARE FAIR FIGHTS**" if all of its four are fair. "**NOT SHOWN**" otherwise, naming which are not and what fails.
2. "**THE GPU BRAIN'S FOUR ARE FAIR FIGHTS**" if all of its four are fair. "**NOT SHOWN**" otherwise, naming which are not and what fails.
3. "**NEARLY EVERY FIGHT HAS A WINNER**" if in each of the eight at most 64 of 512 have none. "**NOT SHOWN**" otherwise, naming which and how many.
4. "**GREEN IS NOT THEIR SIGHT HERE**" if the ship wins at most 51 of 512 in each of FLY-GREEN and GPU-GREEN. "**NOT SHOWN**" otherwise, saying both.

**What the readings mean (written now):**
- **Each of the eight stands alone.** Where one is fair, the page could set that sight and that number when that hand and those attackers are picked together. Where one is not, that pair goes on as it is, whatever the other seven do, and what fails says which way to move.
- **1 and 2 shown:** every choice of attackers would have a fair fight with either trained hand at all the guns.
- **3 not shown:** the pairs named end undecided too often to be set by the page, fair or not.
- **4 shown:** the list's "for the green sight" says how they were trained and not what suits them, and the page should say so or drop it. **Not shown:** it may stay.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start, and whether it is fair; the attackers shot down, and the ship's hit points left, by the median; the rounds fired by an attacker; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 90 |
| Reading 2 | 65 |
| Reading 3 | 95 |
| Reading 4 | 97 |

Reading 2 asks for four at once, and GPU-LEAGUE and GPU-MIX are the nearest to a limit, both in all and from astern.

**What it will not say.** A trained hand in the turrets, the mounts or single seats alone, an imported one, `ace` and `regular` sights but where named, two ships, escorts, rocks and the page's other options are not flown. Why a sharper sight hurts the fruit fly is not measured.

**Cost:** 5120 fights, most of them about 25 s long, about eight minutes. The tool will be `tools/ship/battleshipTrained.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/battleship-trained.json`, is committed unread, then read once with `--read`.
