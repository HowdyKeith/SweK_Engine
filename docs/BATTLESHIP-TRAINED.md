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

## RESULT 2026-12-24 (read once, `node tools/ship/battleshipTrained.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (160 of 160 compared). Thirty-nine sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 5120 fights.** Nobody was rammed. Wins of 128, the ship's and the attackers', by start:

| setup | bow | beam | stern | swarm | the ship, of 512 | the attackers | neither | fair? |
|---|---|---|---|---|---|---|---|---|
| **FLY-PD** (7, `middle`) | 78, 37 | 93, 29 | 85, 34 | 84, 37 | 340 | 137 | 35 | **yes** |
| **FLY-MIX** (7, `middle`) | 68, 50 | 90, 33 | 68, 48 | 85, 39 | 311 | 170 | 31 | **yes** |
| **FLY-LEAGUE** (6, `middle`) | 82, 41 | 94, 32 | 76, 48 | 90, 38 | 342 | 159 | 11 | **yes** |
| **FLY-SHIPPED** (8, `middle`) | 60, 52 | 98, 26 | 73, 40 | 77, 45 | 308 | 163 | 41 | **yes** |
| **GPU-PD** (8, `middle`) | 57, 65 | 75, 52 | 51, 71 | 60, 66 | 243 | 254 | 15 | **yes** |
| **GPU-MIX** (8, `middle`) | 53, 74 | 71, 51 | 49, 78 | 56, 71 | 229 | 274 | 9 | **yes** |
| **GPU-LEAGUE** (7, `middle`) | 46, 81 | 54, 73 | 33, 95 | 44, 84 | 177 | 333 | 2 | **yes** |
| **GPU-SHIPPED** (9, `regular`) | 89, 38 | 84, 44 | 71, 57 | 85, 43 | 329 | 182 | 1 | **yes** |
| FLY-GREEN | 0, 110 | 1, 110 | 0, 114 | 0, 116 | 1 | 450 | 61 | no |
| GPU-GREEN | 0, 109 | 3, 105 | 0, 115 | 2, 115 | 5 | 444 | 63 | no |

| setup | rounds fired by an attacker | attackers shot down, median by start | ship's hit points left, of 1500, median by start | length, median by start |
|---|---|---|---|---|
| **FLY-PD** | 10.9 | 7 | 96 to 150 | 29 to 35 s |
| **FLY-MIX** | 11.2 | 7 | 78 to 114 | 28 to 31 s |
| **FLY-LEAGUE** | 13.1 | 6 | 60 to 114 | 25 to 27 s |
| **FLY-SHIPPED** | 9.8 | 7 to 8 | 60 to 132 | 48 to 60 s |
| **GPU-PD** | 10.2 | 3 to 8 | 0 to 42 | 21 to 25 s |
| **GPU-MIX** | 10.3 | 2 to 8 | 0 to 24 | 20 to 25 s |
| **GPU-LEAGUE** | 12.0 | 2 to 3 | 0 | 20 to 21 s |
| **GPU-SHIPPED** | 8.7 | 9 | 24 to 114 | 23 to 24 s |
| FLY-GREEN | 10.8 | 1 | 0 | 19 to 20 s |
| GPU-GREEN | 10.8 | 1 | 0 | 19 to 20 s |

**THE READINGS:**
1. **THE FRUIT FLY'S FOUR ARE FAIR FIGHTS.** Closest: the autopilot's seven win 137, where 128 are asked, and the shipped pilot's eight 26 from the beam, where 12 are.
2. **THE GPU BRAIN'S FOUR ARE FAIR FIGHTS.** Closest: the league-trained pilot's seven win 333, where 384 are the most.
3. **NEARLY EVERY FIGHT HAS A WINNER:** at most 41 of 512 have none (the fruit fly against the shipped pilot), where 64 were allowed.
4. **GREEN IS NOT THEIR SIGHT HERE:** at it the ship wins 1 of 512 with the fruit fly and 5 with the GPU Brain.

**What it means (per the meaning written first).**
- **1 and 2 are shown:** every choice of attackers the page offers has a fair fight with either trained hand at all the guns. The page could set that sight and that number when a hand and its attackers are picked together. No pass is within 2 of a limit.
- **3 is shown:** none of the eight ends undecided too often.
- **4 is shown:** the list's "for the green sight" says how the two were trained and not what suits them, and the page should say so or drop it.
- Changing the page is Keith's call.

**Also seen (no reading rests on it):**
- **The practice seeds were 1 to 13 points off, and flattered the attackers in all eight.** The furthest are the GPU Brain against the mix, 33 % for the ship there and 45 % here, and against the shipped pilot, 44 % for the attackers there and 36 % here.

**The expectations were right on all four** (90, 65, 95, 97).

## KEITH'S CALL 2026-12-24: "Put them on the page"

**On `space-battleship.html` a trained hand at all the guns sets the gunners' skill and the number of fighters** of its pair with the fighters picked, the eight pairs above as they were flown.
- **Whichever of the two is picked last,** the hand or the pilot. Changing either sets the new pair's.
- **What was there comes back** when the pair is left: with the hand gunner's rule at the guns, or with a choice no pair is known for (the autopilot written into a network, an imported pilot or hand). With the rule at the guns the shipped pilot keeps its own `middle` gunners and the league-trained pilot its seven fighters.
- **Gunners or a number picked by hand while a pair stands** stay, and are what the next pair gives back.
- **Only where the round flew it:** a trained hand in the turrets alone, the mounts alone or a single seat sets nothing, and neither does anything under the navigation layer. One hand in both groups is a hand at all the guns.
- **A link that names a trained hand** opens with its pair. One that names gunners or a number gets those.
- **One table on the page holds every pair,** these eight and the two from `docs/BATTLESHIP-MIDDLE.md` and `docs/BATTLESHIP-LEAGUE.md`, and one rule applies it.
- **The list calls the two "trained"** and no longer "for the green sight". The note on it says which sight suits each, that they were trained at the green one, and that with it the ship hardly ever wins here.
- **The page opens as it did,** on the rule, the autopilot, eight fighters and `regular` gunners.
- **2026-12-25: the fruit fly's aim is put right there** (`docs/BATTLESHIP-FLY-AIM.md`), and its four pairs above gave way to the GPU Brain's sights and numbers, which it was flown at. What is measured above is the fruit fly as it was trained.
