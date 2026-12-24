# Gunners between regular and green for the battleship page (backlog `battleship-middle-gunners`)

Keith, 2026-12-24: "Practise fair gunners", then "Register middle gunners". On `space-battleship.html` the box for the gunners' skill decides nearly every fight. Is there a setting where either side can win?

## What is known before this round

- **`docs/BATTLESHIP-GUNS.md`,** 256 fights each, eight attackers, 120 s:

| attackers' pilot | gunners | the ship wins | the attackers win | neither |
|---|---|---|---|---|
| PD autopilot (the page) | `regular` (the page) | 255 | 0 | 1 |
| | `green` | 0 | 0 | 256 |
| shipped | `regular` | 189 | 65 | 2 |
| | `green` | 0 | 172 | 84 |
| league-trained | `regular` | 254 | 0 | 2 |
| | `green` | 0 | 0 | 256 |

- **On the bomber's page** the same trouble was mended by a skill halfway between the two, `middle` (`docs/BOMBER-TRAINER-CHANCE.md`), which the page sets with the pilots it suits.
- **The close-quarters pilot** is no longer offered on this page, nor in its mix.

## What was found on practice seeds, before registering

Seeds 21-52 or a part of them (not round seeds), four attacks, eight attackers and 120 s unless said. A **level** is how far every number of the gunners' skill is from `regular` (0) towards `green` (1).

**Halfway is no good here.** At level 0.5, 16 fights each: the shipped pilot wins 13 and loses 1; the autopilot, the league pilot and the mix win none and are shot down in 2 to 4, and the rest have no winner.

**A fifth of the way suits the shipped pilot:**

| level | the ship wins | the attackers win | neither | of |
|---|---|---|---|---|
| 0 (`regular`) | 53 | 11 | 0 | 64 |
| 0.1 | 44 | 18 | 2 | 64 |
| 0.15 | 79 | 45 | 4 | 128 |
| **0.2** | **59** | **49** | **20** | **128** |
| 0.25 | 49 | 54 | 25 | 128 |
| 0.3 | 15 | 30 | 19 | 64 |
| 0.35 | 13 | 33 | 18 | 64 |

- **It is even from every start:** at 0.2 the ship wins 14, 16, 10 and 19 of 32 and the attackers 11, 10, 15 and 13 (bow, beam, stern, swarm).
- **A longer fight does not settle the rest.** Over 240 s the same 10 of 64 have no winner as over 120. In the four looked at, one or two attackers are left, with 10 to 70 of their 100 hit points. They swing out past 400 m and back, and hardly fire.

**No level suits the other pilots.** At 0.2, 64 fights each, the autopilot, the league pilot and the mix win none; the ship wins 45 to 48. Twelve attackers and up to 300 s bring the autopilot and the league pilot no win either, at 0.25, 0.5 or `green` (8 fights each). Twelve of the mix win 2 of 8 at 0.25, and 2 of 8 at 0.5 over 240 s.

**They hardly fire.** At level 0.2, 32 fights each:

| attackers' pilot | rounds fired by an attacker | attackers that never fired, of 256 | damage to the ship, of 1500 |
|---|---|---|---|
| shipped | 10.3 | 2 | 1458 |
| league-trained | 3.7 | 1 | 449 |
| **PD autopilot** | 2.1 | **132** | 208 |

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-24, before its code and before any fight is flown

**No engine change and no page change.** `battleshipFight.build` as the page calls it: one ship facing its enemy, eight attackers, 120 s, the engine's own rotation step (RK4), the hand gunner's rule in every seat.

**MIDDLE** is level 0.2: a delay of 0.44 s, an aim error of 0.036 rad, a target's speed worked out from the last 0.58 s, its place seen to within 1.2 % of the range. (`regular` is 0.4, 0.03, 0.6 and 1 %; `green` 0.6, 0.06, 0.5 and 2 %.) It is not the bomber's `middle`, which is halfway.

**Five setups,** each from `bow`, `beam`, `stern` and `swarm`:
- **SHIPPED-REG:** the shipped pilot against `regular` gunners.
- **SHIPPED-MID, PD-MID, LEAGUE-MID, MIX-MID:** the shipped pilot, the autopilot, the league-trained pilot and the page's mix of the three in turn, against MIDDLE.

**Seeds and size.** Fresh seeds 14101-14228 (128). 20 arms, 2560 fights.

**What is recorded, per fight:** the winner, the attackers shot down and rammed, how many are still flying, the ship's hit points left, the rounds each attacker fired and the tick it ended on.

**FAIR:** from each start each side wins at least 12 of 128, and in all each side wins between 128 and 384 of 512.

**THE READINGS (fixed now):**
1. "**MIDDLE IS A FAIR FIGHT FOR THE SHIPPED PILOT**" if SHIPPED-MID is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**MOST FIGHTS HAVE A WINNER**" if at most 128 of SHIPPED-MID's 512 have none. "**NOT SHOWN**" otherwise, saying how many.
3. "**MORE EVEN THAN REGULAR**" if the two sides' wins in SHIPPED-MID differ by at most half as many as in SHIPPED-REG. "**NOT SHOWN**" otherwise, saying both.
4. "**THE OTHER PILOTS CANNOT WIN**" if the attackers win at most 12 of the 1536 fights of PD-MID, LEAGUE-MID and MIX-MID. "**NOT SHOWN**" otherwise, saying how many for each.
5. "**MANY OF THE AUTOPILOT'S NEVER FIRE**" if at least 1536 of PD-MID's 4096 attackers fire no round, and at most 205 of SHIPPED-MID's. "**NOT SHOWN**" otherwise, saying both.

**What the readings mean (written now):**
- **1 and 2 shown:** the page could offer `middle` in its box and set it when the shipped pilot is picked, as `bomber.html` does with its own. It would be a setting of `brain/battleshipFight.mjs`, whose others stay as they are.
- **1 not shown:** the page goes on as it is, and what fails says which way to move the level.
- **2 not shown:** the fight is even and too often left open. How the last attackers fly would have to change first.
- **3 shown:** the reason to prefer it to `regular` for that pilot.
- **4 shown:** `middle` is for the shipped pilot alone. For the others the skill of the gunners cannot make a fight of it.
- **5 shown:** that is where to look next: at the fighters' trigger or their aim, not at the ship's gunners.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; whether SHIPPED-REG is itself fair; the attackers shot down, and the ship's hit points left, by the median; the rounds fired by an attacker; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 94 |
| Reading 2 | 95 |
| Reading 3 | 97 |
| Reading 4 | 93 |
| Reading 5 | 95 |

**What it will not say.** Why the autopilot's fighters do not fire is not measured. The trained gunners' hands, `ace` and `perfect`, other numbers of attackers, two ships, escorts, rocks and the page's other options are not flown. The cannon's part is not flown apart.

**Cost:** 2560 fights of up to 120 s, about ten minutes. The tool will be `tools/ship/battleshipMiddle.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/battleship-middle.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-24 (read once, `node tools/ship/battleshipMiddle.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (64 of 64 compared). Thirty-three sabotages went red by name and are in the gate's header; one got through the first time and has a check now. The record was committed unread, then read once.

**Valid: all 2560 fights.** Nobody was rammed. Wins of 128, the ship's and the attackers', by start:

| attackers' pilot | gunners | bow | beam | stern | swarm | the ship, of 512 | the attackers | neither | fair? |
|---|---|---|---|---|---|---|---|---|---|
| **SHIPPED** | **MIDDLE** | 61, 41 | 70, 40 | 48, 54 | 57, 56 | **236** | **191** | 85 | **yes** |
| | `regular` | 101, 25 | 103, 25 | 93, 33 | 95, 33 | 392 | 116 | 4 | no |
| **PD** (the page's) | MIDDLE | 91, 0 | 102, 0 | 89, 0 | 91, 0 | 373 | 0 | 139 | no |
| **LEAGUE** | MIDDLE | 99, 0 | 110, 0 | 89, 0 | 96, 0 | 394 | 0 | 118 | no |
| **MIX** | MIDDLE | 95, 0 | 98, 0 | 93, 0 | 96, 0 | 382 | 0 | 130 | no |

| attackers' pilot | gunners | rounds fired by an attacker | attackers that never fired, of 4096 | ship's hit points left, of 1500, median by start |
|---|---|---|---|---|
| **SHIPPED** | MIDDLE | 9.9 | 55 | 42 to 96 |
| | `regular` | 9.4 | 101 | 114 to 186 |
| **PD** | MIDDLE | 1.8 | **2344** | 1293 to 1374 |
| **LEAGUE** | MIDDLE | 3.6 | 76 | 1050 to 1068 |
| **MIX** | MIDDLE | 5.4 | 906 | 753 to 816 |

**THE READINGS:**
1. **MIDDLE IS A FAIR FIGHT FOR THE SHIPPED PILOT.** Closest: 40 wins for the attackers from the beam, where 12 are asked.
2. **MOST FIGHTS HAVE A WINNER:** 85 of 512 have none, where 128 were allowed.
3. **MORE EVEN THAN REGULAR:** the two sides' wins differ by 45, against 276.
4. **THE OTHER PILOTS CANNOT WIN:** none of 1536.
5. **MANY OF THE AUTOPILOT'S NEVER FIRE:** 2344 of 4096, and 55 of the shipped pilot's.

**What it means (per the meaning written first).**
- **1 and 2 are shown:** the page could offer `middle` in its box and set it when the shipped pilot is picked, as `bomber.html` does with its own. No pass is near a limit.
- **3 is shown:** that is the reason to prefer it to `regular` for that pilot. `regular` is not a fair fight for it: 116 wins of 512, where 128 are asked. `docs/BATTLESHIP-GUNS.md` had 65 of 256, a quarter, without asking whether that was fair.
- **4 is shown:** `middle` is for the shipped pilot alone. For the autopilot, which the page opens with, the league pilot and the mix, the skill of the gunners cannot make a fight of it.
- **5 is shown:** the fighters are where to look next, not the ship's gunners. More than half of the autopilot's never fire a round.
- Changing the page is Keith's call.

**The expectations were right on all five** (94, 95, 97, 93, 95).

## KEITH'S CALL 2026-12-24: "Put middle on the page"

**`space-battleship.html` offers `middle` gunners,** between `regular` and `green`, and picking the shipped pilot for the fighters sets them. They are `brain/battleshipFight.mjs`'s `GUNNERS.middle`; its other settings are as they were.
- **Leaving that pilot puts back the gunners that were there.** Ones picked by hand while it flies stay.
- **Only where the round flew it:** nothing is set while a trained or an imported hand works any of the guns, or under the navigation layer, which sets the pilot aside. The two networks on hand weights are the rule written out, and count as the rule.
- **A link that names the shipped pilot and no gunners** (`?f=shipped`) opens on `middle` too. One that names gunners gets them.
- **The page opens as it did,** on the autopilot and `regular` gunners, which the ship nearly always wins. Opening on this pair was offered beside it and not asked for.
- **Both boxes say it:** that the shipped pilot is the one that can destroy the ship, and that the other pilots cannot whatever the gunners' skill.
- **The ship-against-ship page** (`space-duel.html`) lists the same module's settings and keeps its four: this one was found against fighters.
- **Later the same day the autopilot's fighters aim ahead on the page** (`docs/BATTLESHIP-AIM.md`), so the page's opening fight is no longer nearly always the ship's, and both boxes say so. Everything measured above is the autopilot as it was.
- **And the league-trained pilot's aim is trimmed there** (`docs/BATTLESHIP-LEAGUE.md`), with seven fighters when it is picked, so it and the mix have a fair fight with `regular` gunners. That neither wins against any gunners, above, is the pilot as it was.
- **And a trained hand at all the guns sets a pair of its own there** (`docs/BATTLESHIP-TRAINED.md`), `middle` gunners for most of them. Before, nothing was set while one worked them.
