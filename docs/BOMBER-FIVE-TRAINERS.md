# Five trainers of the simpler pilots against trained gunners (backlog `bomber-five-trainers`)

Keith, 2026-12-23: "Register five trainers". `bomber.html` gives the five pilots not trained to fight `middle` gunners on the hand gunner's rule, a fair fight for three trainers. If a person then picks a trained gunners' hand, three have almost none. Do five?

## What is known before this round

- **The five pilots:** the PD autopilot, the fruit fly and the GPU Brain on hand weights, which fly the PD autopilot's fights exactly, and the fruit fly and the GPU Brain trained to fly. They fly without the trim, kept apart (`docs/BOMBER-TRAINER-SKILLS.md`, `docs/BOMBER-APART-PILOTS.md`).
- **The four trained hands,** each behind the `green` sight, which picking one brings: FLYNET and GPUNET, trained for this bomber (the fruit fly's and the GPU Brain's; the page opens with FLYNET), and SHIPFLY and SHIPGPU, trained in the battleship (`docs/BOMBER-SHIP-HANDS.md`).
- **Three trainers against FLYNET are not fair:** 62, 67 and 88 of 512 bombers down for the PD autopilot, the fruit fly trained to fly and the GPU Brain trained to fly, where 128 are needed.
- **Five is the most the page allows.** The page leaves the number at three when such a hand is picked with one of these pilots flying.

## What was found on practice seeds, before registering

Seeds 21-52 (32 a start, not round seeds). Every fight as the page builds it now, the `green` sight. Bombers down of 32 (survivors in brackets):

| pilot, trainers | hand | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|---|
| PD autopilot, 5 | FLYNET | 20 (12) | 15 (17) | 19 (12) | 22 (10) | **76** |
| | GPUNET | 12 (20) | 13 (19) | 11 (20) | 16 (16) | **52** |
| | SHIPFLY | 14 (18) | 13 (19) | 18 (13) | 18 (14) | **63** |
| | SHIPGPU | 5 (27) | 11 (21) | 10 (21) | 14 (18) | **40** |
| fruit fly trained to fly, 5 | FLYNET | 12 (20) | 16 (16) | 17 (14) | 17 (15) | **62** |
| | GPUNET | 10 (22) | 12 (20) | 17 (14) | 16 (16) | **55** |
| | SHIPFLY | 12 (20) | 10 (22) | 22 (9) | 17 (15) | **61** |
| | SHIPGPU | 3 (29) | 10 (22) | 10 (21) | 9 (23) | 32 |
| GPU Brain trained to fly, 5 | FLYNET | 13 (19) | 15 (17) | 19 (12) | 14 (18) | **61** |
| | GPUNET | 10 (22) | 10 (22) | 19 (12) | 19 (13) | **58** |
| | SHIPFLY | 11 (21) | 14 (18) | 16 (15) | 14 (18) | **55** |
| | SHIPGPU | 3 (29) | 6 (26) | 6 (25) | 10 (22) | 25 |
| PD autopilot, 4 | FLYNET | 14 (18) | 12 (20) | 7 (24) | 12 (20) | 45 |
| | SHIPFLY | 12 (20) | 8 (24) | 7 (24) | 14 (18) | 41 |
| PD autopilot, 3 | SHIPFLY | 3 (29) | 7 (25) | 2 (30) | 1 (31) | 13 |
| | SHIPGPU | 1 (31) | 1 (31) | 0 (32) | 0 (32) | 2 |
| fruit fly trained to fly, 3 | SHIPGPU | 0 (32) | 2 (30) | 0 (32) | 1 (31) | 3 |
| GPU Brain trained to fly, 3 | SHIPGPU | 1 (31) | 1 (31) | 3 (29) | 0 (32) | 5 |

- **Five have a fight against three of the four hands,** whichever of the three pilots flies.
- **SHIPGPU is on the edge:** about a quarter of the bombers go down over the three pilots, which is the least a fair fight asks. Five are still far from the 2, 3 and 5 of 128 that three bring down.
- **Four have a fight too, a thinner one** (45 and 41 of 128 where 32 are needed). Five are nearer to even.
- **The two pilots on hand weights fly the PD autopilot's fights exactly** with five trainers as well (96 of 96 the same), so what is flown for it holds for them.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Every fight as the page builds it now, at scale 2, from `beam`, `stern`, `head-on` and `mixed`: trainers without the trim, kept apart, 240 s, against gunners behind the `green` sight who carry the lead on. Each of three pilots, **PD** (the PD autopilot), **FLYER** (the fruit fly trained to fly) and **GFLYER** (the GPU Brain trained to fly), in five setups:

| setup | hand | trainers |
|---|---|---|
| **FLYNET5** | FLYNET | 5 |
| **GPUNET5** | GPUNET | 5 |
| **SHIPFLY5** | SHIPFLY | 5 |
| **SHIPGPU5** | SHIPGPU | 5 |
| **SHIPGPU3** (the page) | SHIPGPU | 3 |

**Seeds and size.** Fresh seeds 12501-12628 (128). 60 arms, 7680 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**FIVE SUIT THE GUNNERS THE PAGE OPENS WITH**" if FLYNET5 is fair for each of the three pilots. "**NOT SHOWN**" otherwise, naming the pilots and what fails.
2. "**AND THE GPU BRAIN'S TRAINED FOR THIS BOMBER**" if GPUNET5 is fair for each. "**NOT SHOWN**" otherwise, the same way.
3. "**AND THE FRUIT FLY'S TRAINED IN THE BATTLESHIP**" if SHIPFLY5 is fair for each. "**NOT SHOWN**" otherwise, the same way.
4. "**AND THE GPU BRAIN'S TRAINED IN THE BATTLESHIP**" if SHIPGPU5 is fair for each. "**NOT SHOWN**" otherwise, the same way.
5. "**FIVE HAVE FAR MORE OF A FIGHT THERE THAN THREE**" if for each pilot SHIPGPU5 downs at least 48 more of 512 bombers than SHIPGPU3. "**NOT SHOWN**" otherwise, saying both for the pilots that fail.

**What the readings mean (written now):**
- **1, 2 or 3 shown:** the page could set five trainers when one of the five pilots flies against that hand.
- **4 shown:** the same for SHIPGPU. **4 not shown with 5 shown:** five is still the number to set there, since three have no fight at all and the page allows no more. The page should then not call it fair.
- **1, 2 or 3 not shown for one pilot:** that pilot is said not to have a fair fight against that hand. Five is still nearer to one than three if it downs more than the 62, 67 and 88 of 512 that three did against FLYNET.
- **Too many down, not too few:** five would be too many, and four would need a round of its own.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how; hits landed by the gunners; the median length of a fight and the median rounds the gunners fired; and which of the fifteen are fair.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 95 |
| Reading 2 | 93 |
| Reading 3 | 94 |
| Reading 4 | 12 |
| Reading 5 | 92 |
| No arm unflyable | 95 |

**What it will not say.** Four trainers are not flown, nor these hands behind any sight but `green`, nor the hand gunner's rule against five. The two pilots trained to fight are not flown. It covers scale 2.

**Cost:** 7680 fights of up to 240 s, about twenty minutes. The tool will be `tools/ship/bomberFiveTrainers.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-five-trainers.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberFiveTrainers.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber went down in 12 of the 60 fights. Thirty-four sabotages went red by name and are in the gate's header; one got through the first time and has a planted result of its own. The record was committed unread, then read once.

**Valid: all 7680 fights.** No arm was unflyable and no bomber fell. Twenty-four were rammed, all head-on, on four of the seeds.

Bombers shot down of 128 (survivors in brackets):

| pilot | setup | beam | behind | head-on | mixed | down of 512 | fair? |
|---|---|---|---|---|---|---|---|
| **PD** | FLYNET5 | 68 (60) | 66 (62) | 61 (66) | 66 (62) | **261** | **yes** |
| | GPUNET5 | 42 (86) | 57 (71) | 50 (77) | 68 (60) | **217** | **yes** |
| | SHIPFLY5 | 51 (77) | 62 (66) | 55 (72) | 63 (65) | **231** | **yes** |
| | SHIPGPU5 | 29 (99) | 34 (94) | 40 (87) | 47 (81) | **150** | **yes** |
| | SHIPGPU3 (the page) | 6 (122) | 6 (122) | 7 (120) | 7 (121) | 26 | no |
| **FLYER** | FLYNET5 | 48 (80) | 82 (46) | 72 (55) | 65 (63) | **267** | **yes** |
| | GPUNET5 | 36 (92) | 55 (73) | 68 (59) | 44 (84) | **203** | **yes** |
| | SHIPFLY5 | 44 (84) | 59 (69) | 68 (59) | 54 (74) | **225** | **yes** |
| | SHIPGPU5 | 12 (116) | 39 (89) | 44 (83) | 33 (95) | 128 | yes, with nothing to spare |
| | SHIPGPU3 (the page) | 2 (126) | 8 (120) | 7 (120) | 9 (119) | 26 | no |
| **GFLYER** | FLYNET5 | 60 (68) | 83 (45) | 86 (39) | 79 (49) | **308** | **yes** |
| | GPUNET5 | 38 (90) | 61 (67) | 67 (58) | 56 (72) | **222** | **yes** |
| | SHIPFLY5 | 43 (85) | 71 (57) | 79 (46) | 61 (67) | **254** | **yes** |
| | SHIPGPU5 | 6 (122) | 47 (81) | 42 (83) | 38 (90) | 133 | no |
| | SHIPGPU3 (the page) | 1 (127) | 9 (119) | 11 (115) | 10 (118) | 31 | no |

**THE READINGS:**
1. **FIVE SUIT THE GUNNERS THE PAGE OPENS WITH:** 261, 267 and 308 of 512. Closest: GFLYER head-on, 39 surviving where 12 are needed.
2. **AND THE GPU BRAIN'S TRAINED FOR THIS BOMBER:** 217, 203 and 222. Closest: FLYER from the beam, 36 down where 12 are needed.
3. **AND THE FRUIT FLY'S TRAINED IN THE BATTLESHIP:** 231, 225 and 254. Closest: GFLYER from the beam, 43 down.
4. "And the GPU Brain's trained in the battleship": **NOT SHOWN.** GFLYER brings down 6 of 128 from the beam, where 12 are needed.
5. **FIVE HAVE FAR MORE OF A FIGHT THERE THAN THREE:** 150 against 26, 128 against 26 and 133 against 31.

**What it means (per the meaning written first).**
- **1, 2 and 3 are shown, none of them near a limit:** the page could set five trainers when one of the five pilots flies against FLYNET, GPUNET or SHIPFLY.
- **4 is not shown, with 5 shown:** five is still the number to set against SHIPGPU, since three have no fight at all and the page allows no more. The page should not call it fair. It is thinnest from the beam: 6 and 12 of 128 for the two pilots trained to fly.
- **FLYER against SHIPGPU passes with nothing to spare,** 12 from the beam where 12 are needed and 128 in all where 128 are. It would need fresh seeds before anybody called it fair, and the page's change does not rest on it. **Corrected 2026-12-24 (`docs/BOMBER-NARROW-PASSES.md`):** on 256 fresh seeds a start it brought down 249 of 1024, where 256 are asked. It is not a fair fight.
- For PD this covers the two pilots on hand weights, which fly its fights.
- Changing the page is Keith's call.

**Also seen (no reading rests on it):** against FLYNET, the gunners the page opens with, five trainers bring down a little more than half of the bombers: 51%, 52% and 60%.

**Expectations against the outcome:**
- Readings 1 (95), 2 (93), 3 (94) and 5 (92): shown.
- Reading 4 (12): not shown, as expected.
- No arm unflyable (95): held.

## KEITH'S CALL 2026-12-23: "Set five trainers"

**On `bomber.html`, while one of the five pilots not trained to fight flies the trainers against a trained gunners' hand behind the `green` sight, the page sets five.**
- **Any of the four hands,** whether the hand or the sight is picked last, and a link that names both (`?f=pd&hand=flybomber`).
- **A number set after stays,** through a change of attack, from one trained hand to another and from one of those pilots to another. Leaving the pair sets the number that goes with what is picked, the fruit fly's four against SHIPGPU included.
- **Picking one of those pilots still brings the rule and `middle`,** with three trainers, so this pair comes from picking the hand after the pilot.
- **Against SHIPGPU the page does not call it fair:** the box says the bomber still wins about three fights in four (150, 128 and 133 of 512 down).
