# The gunners' hands trained in the battleship (backlog `bomber-ship-hands`)

Keith, 2026-12-23: "Register ship hands". `bomber.html` offers two gunners' hands that were trained in the space battleship and not for this bomber. Which sight do they belong behind, and do they give a fight?

## What is known before this round

- **The two hands:** SHIPFLY, the fruit fly's network (`brain/seatGunnerWeightsDefault.json`), and SHIPGPU, the GPU Brain's (`brain/seatGunnerMlpWeightsDefault.json`). Their labels on the page say "trained in the battleship (not for this bomber)".
- **Both were trained behind the battleship's green sight,** against fighters on the PD autopilot (`tools/ship/trainSeatGunner.mjs`).
- **The page does not pair them with a sight.** Picked from the hand gunner's rule they keep `regular`, and picked after a hand trained for this bomber they set `regular`. The two trained for this bomber bring `green` with them, because behind `regular` they leave trainers almost no chance (`docs/BOMBER-TRAINED-GUNNERS.md`).
- **No round has flown them.** Practice for that round had them against three fruit fly trainers: 0 and 1 of 128 bombers down behind `regular`, 40 and 23 behind `green`.
- **Fair fights with a hand trained for this bomber behind `green`:** three trainers of either pilot and two jets, against FLYNET or GPUNET. The narrowest is three fruit fly trainers against GPUNET: 61 of 256 bombers down, 3 short of fair, and then 146 of 512, fair (`docs/BOMBER-PAGE-FIGHTS.md`). The page keeps three there.

## What was found on practice seeds, before registering

Seeds 21-52 (32 a start, not round seeds). Every fight as the page builds it now. Bombers down of 32 (survivors in brackets):

| hand, sight | fighters | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|---|
| SHIPFLY, `regular` | 3 fruit fly trainers (the page) | 0 (32) | 0 (32) | 0 (31) | 0 (32) | **0** |
| | 2 GPU Brain trainers (the page) | 0 (32) | 1 (31) | 0 (32) | 2 (30) | **3** |
| | 2 jets (the page) | 6 (26) | 9 (23) | 6 (26) | 11 (21) | 32 |
| SHIPFLY, `green` | 3 fruit fly trainers | 10 (22) | 12 (20) | 6 (24) | 13 (19) | **41** |
| | 4 fruit fly trainers | 24 (8) | 22 (10) | 12 (17) | 26 (6) | 84 |
| | 2 GPU Brain trainers | 1 (31) | 8 (24) | 7 (25) | 7 (25) | 23 |
| | 3 GPU Brain trainers | 9 (23) | 19 (13) | 19 (12) | 9 (23) | **56** |
| | 2 jets | 10 (22) | 19 (13) | 15 (17) | 15 (17) | **59** |
| SHIPGPU, `regular` | 3 fruit fly trainers (the page) | 0 (32) | 1 (31) | 0 (31) | 0 (32) | **1** |
| | 2 GPU Brain trainers (the page) | 0 (32) | 2 (30) | 0 (32) | 2 (30) | **4** |
| | 2 jets (the page) | 9 (23) | 3 (29) | 5 (27) | 9 (23) | 26 |
| SHIPGPU, `green` | 3 fruit fly trainers | 5 (27) | 7 (25) | 5 (25) | 6 (26) | 23 |
| | 4 fruit fly trainers | 11 (21) | 18 (14) | 13 (15) | 14 (18) | **56** |
| | 2 GPU Brain trainers | 0 (32) | 14 (18) | 18 (14) | 7 (25) | 39 |
| | 3 GPU Brain trainers | 3 (29) | 20 (12) | 24 (7) | 11 (21) | **58** |
| | 2 jets | 21 (11) | 16 (16) | 17 (15) | 20 (12) | **74** |

- **Behind `regular`, the page's sight for them, trainers are hopeless.** Behind `green` both hands leave a fight.
- **SHIPGPU is the harder of the two for fruit fly trainers:** three win too seldom, four do not.
- **From the beam, three GPU Brain trainers against SHIPGPU are on the limit** (3 of 32, where 12 of 128 are asked).
- **The five pilots not trained to fight have no fight with either hand** as the page sets them, with three trainers. The PD autopilot brings down 6 and 0 of 128 behind `middle`, 13 and 2 behind `green`. Five trainers have one behind `green` (63 and 40). The page gives those pilots the rule and `middle`, so a person meets this only by picking one of these hands after.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Every fight as the page builds it now, at scale 2, from `beam`, `stern`, `head-on` and `mixed`:

| setup | hand | sight | fighters |
|---|---|---|---|
| **FPAGE** (the page) | SHIPFLY | `regular` | 3 fruit fly trainers |
| **FFLY3** | SHIPFLY | `green` | 3 fruit fly trainers |
| **FBRAIN3** | SHIPFLY | `green` | 3 GPU Brain trainers |
| **FJET2** | SHIPFLY | `green` | 2 jets |
| **GPAGE** (the page) | SHIPGPU | `regular` | 3 fruit fly trainers |
| **GFLY3** | SHIPGPU | `green` | 3 fruit fly trainers |
| **GFLY4** | SHIPGPU | `green` | 4 fruit fly trainers |
| **GBRAIN3** | SHIPGPU | `green` | 3 GPU Brain trainers |
| **GJET2** | SHIPGPU | `green` | 2 jets |

- **The trainers:** both pilots are the ones trained to fight. 240 s, the trim except for the GPU Brain's that start on the beam, kept apart.
- **The jets:** the jet default, 300 s, their aim in a turn corrected (lead time 2, the bank trim), then `JL.wrapPage` by each jet's start.
- **The gunners** carry the lead on. Against jets they see out to 900 m and watch for 1.5 s.

**Seeds and size.** Fresh seeds 12301-12428 (128). 36 arms, 4608 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**BEHIND THE PAGE'S SIGHT THE TRAINERS ARE HOPELESS**" if FPAGE and GPAGE each down at most 24 of 512. "**NOT SHOWN**" otherwise, saying both.
2. "**GREEN MAKES THE FRUIT FLY'S HAND A FAIR FIGHT**" if FFLY3 is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**THREE TRAINERS ARE TOO FEW FOR THE GPU BRAIN'S HAND**" if GFLY3 downs fewer than 128 of 512. "**NOT SHOWN**" otherwise, saying how many.
4. "**FOUR ARE ENOUGH**" if GFLY4 is fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**THREE GPU BRAIN TRAINERS SUIT THE FRUIT FLY'S HAND**" if FBRAIN3 is fair. "**NOT SHOWN**" otherwise, naming what fails.
6. "**AND THE GPU BRAIN'S HAND**" if GBRAIN3 is fair. "**NOT SHOWN**" otherwise, naming what fails.
7. "**TWO JETS SUIT BOTH**" if FJET2 and GJET2 are each fair. "**NOT SHOWN**" otherwise, naming what fails.

**What the readings mean (written now):**
- **1 and 2 shown:** picking SHIPFLY should bring `green` with it, as the hands trained for this bomber do. With 5 and 7 shown too, that one change makes every fight the page sets up with it fair for the pilots trained to fight and the jets, with three trainers of either pilot.
- **1 shown and any of 3, 4, 6 and 7:** the same for SHIPGPU, which leaves trainers more behind `green` than behind `regular` whether or not each fight is fair. **3 and 4 shown:** the page could also set four fruit fly trainers against it. It keeps three against GPUNET, where three are fair.
- **2 not shown:** `green` is still nearer to a fight than `regular` if FFLY3 downs more than FPAGE. What fails says how far off it is.
- **6 not shown because of the beam alone:** the three other starts are a fight, and the number stays three.
- **1 not shown:** the page's sight for these hands is not the fault it looks like, and nothing changes.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; hits landed by the gunners; the median length of a fight and the median rounds the gunners fired; and for each hand the setups that are fair.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 98 |
| Reading 2 | 88 |
| Reading 3 | 93 |
| Reading 4 | 95 |
| Reading 5 | 95 |
| Reading 6 | 55 |
| Reading 7 | 96 |
| No arm unflyable | 95 |

**What it will not say.** The five pilots not trained to fight are not flown, nor these hands behind `middle`, `ace` and `perfect`, nor two GPU Brain trainers or the jets behind `regular`. It covers scale 2. These networks reward firing, and rounds are free.

**Cost:** 4608 fights of up to 300 s, about seven minutes. The tool will be `tools/ship/bomberShipHands.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-ship-hands.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberShipHands.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber went down in 15 of the 36 fights, none of them behind `regular`. Thirty-eight sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 4608 fights.** No arm was unflyable. Three bombers were rammed, all head-on.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | fair? |
|---|---|---|---|---|---|---|
| FPAGE: SHIPFLY, `regular`, 3 fruit fly trainers (the page) | 0 (128) | 3 (125) | 2 (126) | 4 (124) | **9** | no |
| **FFLY3: SHIPFLY, `green`, 3 fruit fly trainers** | 36 (92) | 63 (65) | 32 (95) | 48 (80) | **179** | **yes** |
| **FBRAIN3: SHIPFLY, `green`, 3 GPU Brain trainers** | 31 (97) | 77 (51) | 79 (49) | 54 (74) | **241** | **yes** |
| **FJET2: SHIPFLY, `green`, 2 jets** | 65 (63) | 76 (52) | 53 (75) | 79 (49) | **273** | **yes** |
| GPAGE: SHIPGPU, `regular`, 3 fruit fly trainers (the page) | 0 (128) | 1 (127) | 2 (126) | 1 (127) | **4** | no |
| GFLY3: SHIPGPU, `green`, 3 fruit fly trainers | 9 (119) | 22 (106) | 26 (101) | 25 (103) | 82 | no |
| **GFLY4: SHIPGPU, `green`, 4 fruit fly trainers** | 33 (95) | 51 (77) | 59 (68) | 50 (78) | **193** | **yes** |
| **GBRAIN3: SHIPGPU, `green`, 3 GPU Brain trainers** | 14 (114) | 80 (48) | 97 (31) | 58 (70) | **249** | **yes** |
| **GJET2: SHIPGPU, `green`, 2 jets** | 88 (40) | 65 (63) | 63 (65) | 89 (39) | **305** | **yes** |

**THE READINGS:**
1. **BEHIND THE PAGE'S SIGHT THE TRAINERS ARE HOPELESS:** 9 and 4 of 512 bombers down.
2. **GREEN MAKES THE FRUIT FLY'S HAND A FAIR FIGHT:** 179 of 512. Closest: head-on, 32 down where 12 are needed.
3. **THREE TRAINERS ARE TOO FEW FOR THE GPU BRAIN'S HAND:** 82 of 512, where 128 are needed.
4. **FOUR ARE ENOUGH:** 193 of 512. Closest: the beam, 33 down.
5. **THREE GPU BRAIN TRAINERS SUIT THE FRUIT FLY'S HAND:** 241 of 512. Closest: the beam, 31 down.
6. **AND THE GPU BRAIN'S HAND, narrowly:** 249 of 512, but 14 down from the beam where 12 are needed.
7. **TWO JETS SUIT BOTH:** 273 and 305 of 512. Closest: 39 surviving, GJET2 mixed.

**What it means (per the meaning written first).**
- **1 and 2 are shown, and so are 5 and 7:** picking SHIPFLY should bring `green` with it, as the hands trained for this bomber do. That one change makes every fight the page sets up with it fair, for the pilots trained to fight and the jets.
- **1 is shown, with 3, 4, 6 and 7:** the same for SHIPGPU. **3 and 4 are shown:** the page could also set four fruit fly trainers against it.
- **6 is within 2 of a limit.** Bringing `green` with SHIPGPU does not rest on it: the registration says that holds whether or not each fight is fair, and that the number stays three if the beam alone falls short. A claim that three GPU Brain trainers have a fight from the beam against SHIPGPU would need fresh seeds first. **Corrected 2026-12-24 (`docs/BOMBER-NARROW-PASSES.md`):** on 256 fresh seeds they brought down 18 from the beam, where 24 are asked. Reading 6 does not hold up: that fight is not fair.
- Changing the page is Keith's call.

**Expectations against the outcome:**
- Readings 1 (98), 2 (88), 3 (93), 4 (95), 5 (95), 6 (55) and 7 (96): shown.
- No arm unflyable (95): held.

## KEITH'S CALL 2026-12-23: "Pair with green"

**On `bomber.html`, picking either hand trained in the battleship now brings the `green` sight,** as the two trained for this bomber do.
- **From one trained hand to another the sight stays,** and so does one set by hand since. Leaving them for the rule or the hand weights sets `regular`, or `middle` while one of the five pilots not trained to fight flies the trainers.
- **The GPU Brain trained to fight gets three trainers against them,** where it had two (FBRAIN3 and GBRAIN3).
- **A link that names one of them** and no sight opens behind `green`. One that names a sight gets it.
- **Not fair as the page sets it:** three fruit fly trainers against SHIPGPU (GFLY3, 82 of 512 bombers down). Four are (GFLY4, 193). Set later the same day, below.
- The five pilots not trained to fight, with three trainers, have no fight against these hands behind `green` either (13 and 2 of 128 down on practice seeds). The page gives those pilots the rule and `middle`. Since later the same day it gives them five trainers against a trained hand (`docs/BOMBER-FIVE-TRAINERS.md`).

**Keith's second call, 2026-12-23:** "Set four trainers". While the fruit fly trained to fight flies the trainers against SHIPGPU behind `green`, the page sets **four**, as in GFLY4.
- **Whichever is picked last,** the pilot, the hand or the sight, and back from the jet. Leaving any of them sets the number that goes with what is picked.
- **A number set after stays.** No other pilot, hand or sight has four, and the jets keep two.
- **A link sets the number too** (Keith's third call, 2026-12-23: "Fix links too"). One that names no number of fighters opens with the number the boxes would set for what it opens on, for this pair and for the page's others: two GPU Brain trainers against the rule, one against `middle` (`docs/BOMBER-GPU-FAIR.md`, `docs/BOMBER-TRAINER-SKILLS.md`). Until then every link opened with three unless it named a number, and one that names a number still gets it.
