# How many attackers the trained gunners need behind a sharper sight (backlog `bomber-sharper-sights`)

Keith, 2026-12-25: "Practise bomber gunner", then "Register fair numbers". On `bomber.html` a gunners' hand trained for this bomber goes with the `green` sight. Give it a sharper one in the box beside it and the page still sends three trainers or two jets. How many make a fair fight of it?

## What is known before this round

- **The page opens with** the fruit fly's trained hand at the guns, the `green` sight, and three trainers flown by the fruit fly trained to fight (`docs/BOMBER-TRAINED-GUNNERS.md`). Picking either trained hand sets `green`, and the skill box can still be changed after.
- **With a trained hand the page sets** three trainers, whichever of the two pilots trained to fight flies them, or two jets. It sets the same at every sight.
- **At the most five** attackers can be picked.

## What was found on practice seeds, before registering

Seeds 21-28 (32 fights) or 21-52 (128), from `beam`, `stern`, `head-on` and `mixed`, everything as the page flies it. The practice flyer gave the same fights as the tools of three earlier rounds in 24 of 24 compared.

**It began as another question, and the answer to that was no.** The battleship's fruit fly gunner always aimed beside its target, and taking that out helped it (`docs/BATTLESHIP-FLY-AIM.md`). The bomber's does it too: 0.028 rad up and 0.024 to one side, whatever it sees. Taken out, the fights the page sets up hardly change, 128 each:

| attackers, `green` | bombers down as it is | with that taken out |
|---|---|---|
| three trainers, the fruit fly | 50 | 46 |
| three trainers, the GPU Brain | 60 | 50 |
| two jets | 58 | 64 |

- **Why:** this hand fires nearly all the time (83 of 100 decisions at `green`, 97 at `regular`), so its rounds spread. Behind the `ace` sight taking it out doubles the hits per hundred rounds, 3.9 to 7.6, but three trainers bring down one bomber of 32 either way.
- **It is left as it is.**

**With today's numbers a sharper sight leaves the trainers almost no fight. With more of them there is one.** Bombers down of 128, `today -> more`:

| sight | attackers | the fruit fly's hand | the GPU Brain's hand |
|---|---|---|---|
| `middle` | fruit fly trainers, 3 -> 4 | 25 -> **64** | 15 -> **48** |
| `middle` | GPU Brain trainers, 3 -> 5 | 21 -> **88** | 11 -> **61** |
| `regular` | fruit fly trainers, 3 -> 5 | 10 -> **60** | 9 -> 31 (one from the beam) |
| `regular` | jets, 2 -> 3 | 32 -> **92** | 19 -> **71** |
| `ace` | fruit fly trainers, 3 -> 5 | 9 -> **75** | (4 of 32) |
| `ace` | jets, 2 -> 3 | 35 -> **91** | (6 of 32) |
| `middle` | jets, 2 -> 3 | 43 -> 105 | 36 -> 100 |

- **In bold** what is registered below.
- **For the jets it is close on both sides.** Two against the fruit fly's hand at `regular` and `ace` bring down 32 and 35 of 128, where a fair fight begins at 32; three bring down 92 and 91, where it ends at 96. So today's numbers have to be flown beside the new ones.
- **At `middle` two jets look fair and three too many.**
- **Passed over:** five GPU Brain trainers at `regular` and `ace` (7 and 7 of 32 against the fruit fly's hand, none against the GPU Brain's); four fruit fly trainers at `regular` (7 and 5 of 32); four jets (27 to 30 of 32, but 14 against the GPU Brain's hand at `ace`: eight head-on, four from behind, one from the beam and one mixed).
- **At `ace` the fruit fly's hand does no better than at `regular`:** five trainers bring down 75 at `ace` and 60 at `regular`. With its aim put right they bring down 20, all head-on, and 30, of which 21 are head-on: neither is a fair fight.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-25, before its code and before any fight is flown

**No engine change and no page change.** Every fight is the page's own: scale 2, the lead carried on, trainers for 240 s with the trim (but for the GPU Brain's that start on the beam), kept apart, and the fruit fly's with the sharper turn; jets for 300 s with the page's aim, the line-up, the gunners' reach of 900 m and their watch of 1.5 s. The bomber on the autopilot, one hand in all five seats.

**Twenty setups,** each from `beam`, `stern`, `head-on` and `mixed`. FLYNET is the fruit fly's hand trained for this bomber, GPUNET the GPU Brain's, both as they are:

| sight | attackers | hand | new | today's |
|---|---|---|---|---|
| `middle` | fruit fly trainers | FLYNET | **F-FLY4-MIDDLE** | F-FLY3-MIDDLE |
| `middle` | GPU Brain trainers | FLYNET | **F-GPU5-MIDDLE** | F-GPU3-MIDDLE |
| `regular` | fruit fly trainers | FLYNET | **F-FLY5-REGULAR** | F-FLY3-REGULAR |
| `regular` | jets | FLYNET | **F-JET3-REGULAR** | F-JET2-REGULAR |
| `ace` | fruit fly trainers | FLYNET | **F-FLY5-ACE** | F-FLY3-ACE |
| `ace` | jets | FLYNET | **F-JET3-ACE** | F-JET2-ACE |
| `middle` | fruit fly trainers | GPUNET | **G-FLY4-MIDDLE** | G-FLY3-MIDDLE |
| `middle` | GPU Brain trainers | GPUNET | **G-GPU5-MIDDLE** | G-GPU3-MIDDLE |
| `regular` | jets | GPUNET | **G-JET3-REGULAR** | G-JET2-REGULAR |
| `middle` | jets | both | | F-JET2-MIDDLE, G-JET2-MIDDLE |

**Seeds and size.** Fresh seeds 15101-15228 (128). 80 arms, 10240 fights.

**What is recorded, per fight:** how the bomber ended and when, how each attacker ended, the hits on the bomber, the rounds its gunners fired and the hits they made, and the tick the fight ended on.

**FAIR,** as in the rounds before: from each start at least 12 of 128 bombers are shot down and at least 12 survive, and in all between 128 and 384 of 512 are shot down. An arm in which 8 or more bombers fall without being shot down is unflyable, and a reading that needs it is VOID.

**THE READINGS (fixed now):**
1. "**THE NINE NEW NUMBERS ARE FAIR FIGHTS**" if all nine are. "**NOT SHOWN**" otherwise, naming which are not and what fails. Each of the nine is also said by itself, and stands or falls by itself.
2. "**TODAY'S NINE ARE NOT**" if none of their nine counterparts is fair. "**NOT SHOWN**" otherwise, naming which are.
3. "**TWO JETS SUIT THE MIDDLE SIGHT**" if F-JET2-MIDDLE and G-JET2-MIDDLE are both fair. "**NOT SHOWN**" otherwise, saying what fails.
4. "**ACE IS NO BETTER THAN REGULAR FOR THE FRUIT FLY'S HAND**" if at least as many bombers are shot down in F-FLY5-ACE as in F-FLY5-REGULAR. "**NOT SHOWN**" otherwise, saying both.

**What the readings mean (written now):**
- **A new number that is fair where today's is not:** the page could set it when that sight is picked with that hand and those attackers. Each of the nine is a choice of its own.
- **Both fair:** today's number stays. The page would gain nothing by a change.
- **A new number that is not fair:** today's stays, whatever it is, and the document says that no fair number is known there.
- **3 not shown:** nothing changes at `middle` for the jets, since three are too many.
- **4 shown:** the skill box does not do for this hand what it says between those two settings, and the aim that was left alone is the likely reason. Mending it is not offered by this round: on practice seeds no fair number was found for the mended hand there.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported:** for each setup who wins from each start; the attackers lost a fight; the hits per hundred rounds; and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, all nine | 22 |
| F-FLY4-MIDDLE fair | 96 |
| F-GPU5-MIDDLE fair | 87 |
| F-FLY5-REGULAR fair | 93 |
| F-JET3-REGULAR fair | 62 |
| F-FLY5-ACE fair | 92 |
| F-JET3-ACE fair | 72 |
| G-FLY4-MIDDLE fair | 92 |
| G-GPU5-MIDDLE fair | 94 |
| G-JET3-REGULAR fair | 78 |
| Reading 2, all nine | 22 |
| Reading 3 | 72 |
| Reading 4 | 92 |

**What it will not say.** The five pilots not trained to fight, the two hands trained in the battleship, a link that names its own numbers, a pilot other than the autopilot in the bomber, and `perfect` are not flown at these sights. Where no bold number stands in the table above, no fair number is known, and none is claimed.

**Cost:** 10240 fights, about thirteen minutes in four parallel shares. The tool will be `tools/ship/bomberSharperSights.mjs`. Its output, `brain/rig-results/bomber-sharper-sights.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-25 (read once, `node tools/ship/bomberSharperSights.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (160 of 160 compared). Forty-six sabotages: three got through the first time and two stopped the gate with an error, and rows were added for them; one more changes no number and stays. They are in the gate's header. The record was committed unread, then read once.

**Valid: all 10240 fights.** No arm was unflyable, no bomber fell, and one was rammed. Bombers shot down of 128 (survivors in brackets), the new number and today's under it:

| setup | beam | behind | head-on | mixed | down of 512 | fair? |
|---|---|---|---|---|---|---|
| **F-FLY4-MIDDLE** | 65 (63) | 63 (65) | 66 (62) | 61 (67) | **255** | **yes** |
| F-FLY3-MIDDLE | 16 (112) | 25 (103) | 42 (86) | 17 (111) | 100 | no |
| **F-GPU5-MIDDLE** | 78 (50) | 95 (33) | 98 (30) | 86 (42) | **357** | **yes** |
| F-GPU3-MIDDLE | 8 (120) | 47 (81) | 25 (103) | 24 (104) | 104 | no |
| **F-FLY5-REGULAR** | 53 (75) | 48 (80) | 76 (52) | 60 (68) | **237** | **yes** |
| F-FLY3-REGULAR | 2 (126) | 4 (124) | 37 (91) | 7 (121) | 50 | no |
| **F-JET3-REGULAR** | 81 (47) | 101 (27) | 113 (15) | 88 (40) | **383** | yes, by 1 in all |
| F-JET2-REGULAR | 38 (90) | 39 (89) | 23 (105) | 52 (76) | 152 | **yes** |
| **F-FLY5-ACE** | 85 (43) | 51 (77) | 75 (52) | 72 (56) | **283** | **yes** |
| F-FLY3-ACE | 5 (123) | 1 (127) | 34 (94) | 5 (123) | 45 | no |
| **F-JET3-ACE** | 87 (41) | 109 (19) | 104 (24) | 88 (40) | **388** | no, by 4 in all |
| F-JET2-ACE | 44 (84) | 59 (69) | 12 (116) | 54 (74) | 169 | yes, with none to spare head-on |
| **G-FLY4-MIDDLE** | 20 (108) | 44 (84) | 60 (68) | 39 (89) | **163** | **yes** |
| G-FLY3-MIDDLE | 2 (126) | 13 (115) | 38 (90) | 15 (113) | 68 | no |
| **G-GPU5-MIDDLE** | 32 (96) | 87 (41) | 81 (47) | 65 (63) | **265** | **yes** |
| G-GPU3-MIDDLE | 1 (127) | 39 (89) | 15 (113) | 15 (113) | 70 | no |
| **G-JET3-REGULAR** | 70 (58) | 66 (62) | 114 (14) | 76 (52) | **326** | yes, by 2 head-on |
| G-JET2-REGULAR | 26 (102) | 10 (118) | 20 (108) | 29 (99) | 85 | no |
| F-JET2-MIDDLE | 49 (79) | 52 (76) | 38 (90) | 60 (68) | 199 | **yes** |
| G-JET2-MIDDLE | 47 (81) | 37 (91) | 38 (90) | 51 (77) | 173 | **yes** |

| setup | attackers lost a fight | hits per hundred rounds | length, median by start |
|---|---|---|---|
| **F-FLY4-MIDDLE** / 3 | 3.05 / 2.66 | 3.32 / 2.95 | 31 to 42 s / 29 to 32 s |
| **F-GPU5-MIDDLE** / 3 | 3.41 / 2.66 | 3.91 / 3.18 | 24 to 36 s, 159 s head-on / 26 to 27 s, 159 s |
| **F-FLY5-REGULAR** / 3 | 3.81 / 2.78 | 4.33 / 3.75 | 10 to 35 s / 13 to 30 s |
| **F-JET3-REGULAR** / 2 | 1.67 / 1.64 | 2.86 / 2.91 | 14 to 184 s / 15 to 109 s |
| **F-FLY5-ACE** / 3 | 3.69 / 2.80 | 4.40 / 3.89 | 10 to 38 s / 11 to 31 s |
| **F-JET3-ACE** / 2 | 1.59 / 1.57 | 2.94 / 2.96 | 14 to 183 s / 16 to 102 s |
| **G-FLY4-MIDDLE** / 3 | 3.26 / 2.72 | 3.45 / 3.13 | 27 to 35 s / 26 to 31 s |
| **G-GPU5-MIDDLE** / 3 | 3.80 / 2.76 | 4.13 / 3.44 | 25 to 31 s, 163 s head-on / 25 to 26 s, 158 s |
| **G-JET3-REGULAR** / 2 | 1.95 / 1.80 | 3.09 / 3.04 | 15 to 183 s / 14 to 109 s |
| F-JET2-MIDDLE, G-JET2-MIDDLE | 1.52, 1.60 | 2.58, 2.60 | 15 to 187 s |

**THE READINGS:**
1. "THE NINE NEW NUMBERS ARE FAIR FIGHTS": **NOT SHOWN.** Eight are. F-JET3-ACE is not: 388 of 512 bombers down, where 384 is the most.
2. "TODAY'S NINE ARE NOT": **NOT SHOWN.** Seven are not. F-JET2-REGULAR and F-JET2-ACE are fair.
3. **TWO JETS SUIT THE MIDDLE SIGHT:** 199 and 173 of 512, and no start is near a limit.
4. **ACE IS NO BETTER THAN REGULAR FOR THE FRUIT FLY'S HAND:** five trainers bring down 283 at `ace` and 237 at `regular`.

**What it means (per the meaning written first).**
- **Fair where today's is not, with room to spare, so the page could set them:** four fruit fly trainers or five GPU Brain trainers at `middle`, against either hand; and five fruit fly trainers at `regular` and at `ace`, against the fruit fly's hand. Six numbers.
- **Fair where today's is not, but close:** three jets at `regular` against the GPU Brain's hand. Head-on 14 bombers survive, where 12 are needed. That is within 2, so it is confirmed on fresh seeds before the page has it.
- **Both fair:** three jets at `regular` against the fruit fly's hand, so today's two stay. The three passed by one bomber in all, and nothing rests on it.
- **Not fair:** three jets at `ace` against the fruit fly's hand, so today's two stay. They are fair, with exactly the 12 down head-on that are needed.
- **At `middle` the two jets stay.**
- **4 is shown:** between `regular` and `ace` the skill box does not do for the fruit fly's hand what it says. The aim to one side that was left alone is the likely reason.
- Changing the page is Keith's call.

**The expectations were on the right side but for one:** F-JET3-ACE was given 72 for fair and is not, by 4 of 512. All nine fair was given 22, and all nine of today's unfair 22; neither is so.

## KEITH'S CALL 2026-12-25: "Put six on the page"

**On `bomber.html`, with a gunners' hand trained for this bomber, picking a sharper sight than `green` now sets the number of trainers** where this round found a fair one with room to spare:

| sight | the fruit fly's hand | the GPU Brain's hand |
|---|---|---|
| `middle` | 4 fruit fly trainers, 5 GPU Brain trainers | 4 fruit fly trainers, 5 GPU Brain trainers |
| `regular` | 5 fruit fly trainers | 3, as before |
| `ace` | 5 fruit fly trainers | 3, as before |

- **Whichever of the hand, the sight and the pilot is picked last,** and by a link that names them and no number. The number can still be changed after, and then stays until the page has another number for what is picked. `regular` and `ace` have the same, so between those two it stays.
- **The page's opening fight is the same as before:** the `green` sight and three trainers.
- **The jets keep two at every one of these sights,** but for one: three against the GPU Brain's hand at `regular` waited for their confirmation. It came the same day (`docs/BOMBER-JET3-CONFIRM.md`), and the page sends three there (Keith: "Set three jets").
- **Where the table says 3 as before, three are nearly no fight,** and no fair number is known. The same goes for the GPU Brain's trainers at `regular` and `ace`, against either hand.
- The tooltips of the number, the gunners' hand and the gunners say it.
