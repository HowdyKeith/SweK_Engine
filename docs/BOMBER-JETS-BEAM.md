# Why jets do badly from the beam (backlog `bomber-jets-beam`)

Keith, 2026-12-23: "Register jets from beam", from the round suggested after the page's gunners began to watch jets for 1.5 s.

## What is known before this round

From the beam two jets bring down 23% of bombers with the page's gunners as they are now, against 57% from behind and 44% head-on and mixed (`docs/BOMBER-WATCH-CONFIRM.md`, both rounds). Many rounds have looked at jets from the beam. What they settled:
- **It is not** the trigger, the jets' speed floor, the approach's height or the gun seats (`docs/BOMBER-BEAM-TRIGGER.md`, `-SLOW`, `-HEIGHT`, `-SIZE`). Bigger hit spheres do help; against jets the page's bomber has them at 1.15 times their size for that reason.
- **They die on the first attack and hardly fire on it.** What differs on that first pass from the beam "was not measured" (`docs/BOMBER-LINEUP-PATH.md`).
- **A nose that sits low in a bank is not enough to explain it.** `docs/BOMBER-BANK-TRIM.md` mended half of that and downed no more bombers: "something else keeps the beam jets from getting a shot".

## What was found on practice seeds, before registering

Seeds 21-52 (32, not round seeds), two jets as the page flies them now.

**The first pass, measured.** Medians over the ticks inside 650 m while the range closes:

| start | jets that fire on it, of 64 | trigger ticks | line to the bomber swings | bank | gun off sideways | gun off in height |
|---|---|---|---|---|---|---|
| behind | 58 | 45% | 0.007 rad/s | 4 deg | 0.001 rad | 0.005 rad |
| head-on | 62 of 62 | 40% | 0.011 rad/s | 11 deg | 0.002 rad | 0.006 rad |
| **beam** | **10** | **1.2%** | **0.078 rad/s** | **42 deg** | **0.049 rad** | **0.019 rad** |

From the beam the line to the bomber swings some ten times as fast, the jet has to turn to follow it, and its gun is off both ways.

**Sideways, the gun is ahead of the line, not behind it.** The jets' guidance steers ahead of a swinging line by `leadTime`, 2.5 s, because a jet turning after a heading trails it. Measured from 650 to 300 m, that is too much: the gun points 0.53 s ahead of where it should.

**In height, the gun is low,** by 0.012 rad, some 6 m at 500 m. The guidance aims the flight path low so that the gun and not the nose is on target (`alphaTrim`), and applies all of it in a bank, where part of the lift is sideways. `alphaTrimBank` corrects that; it exists since the bank trim round and is off.

**Both settings, from the beam.** FLYNET, bombers down of 32:

| `leadTime` | gun behind the line | off in height | fire on the first pass, of 64 | bombers down |
|---|---|---|---|---|
| 2.5 (the page) | -0.53 s | -0.012 | 10 | 7 |
| 0 | 1.74 s | -0.015 | 0 | 0 |
| 1.0 | 0.89 s | -0.014 | 0 | 1 |
| 1.75 | 0.20 s | -0.013 | 5 | 9 |
| 2.0 | -0.03 s | -0.013 | 1 | 8 |
| 3.0, 3.5, 4.0, 5.0 | -1.06 to -3.42 s | -0.012 to -0.009 | 0 | 2, 0, 0, 0 |
| 2.5 and the bank trim | -0.54 s | -0.006 | 11 | 3 |
| 1.5 and the bank trim | 0.43 s | -0.006 | 24 | 2 |
| 1.75 and the bank trim | 0.19 s | -0.006 | 41 | 15 |
| **2.0 and the bank trim** | **-0.04 s** | -0.006 | 30 | **12** |
| 2.25 and the bank trim | -0.29 s | -0.006 | 13 | 18 |

**Neither correction does it alone, and together they do.** With 2.0 s alone the gun is on the line and still low, and one jet of 64 fires; with the bank trim alone it is higher and still ahead.

**2.0 s is chosen because it puts the gun on the line,** and not because it downed the most: 2.25 downed more here, on second passes.

**From every start, for the page's three gunners.** Bombers down of 32, the page and with both corrections (AIM) for every jet:

| gunners | | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|---|
| FLYNET | page | 7 | 14 | 12 | 18 | 51 |
| FLYNET | **AIM** | **12** | 16 | 14 | 16 | 58 |
| GPUNET | page | 5 | 13 | 15 | 15 | 48 |
| GPUNET | **AIM** | **15** | 16 | 16 | 16 | 63 |
| the rule | page | 10 | 16 | 10 | 18 | 54 |
| the rule | **AIM** | **17** | 15 | 10 | 21 | 63 |

These numbers were seen before registering.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Both corrections are settings the jets' guidance has. Every setup is two jets as the page flies them at scale 2, with the page's gunners as they are now (the lead carried on, a 900 m reach, a 1.5 s watch):

| setup | gunners | `leadTime` | `alphaTrimBank` | starts |
|---|---|---|---|---|
| **PAGE** | `green`, FLYNET | 2.5 | off | all four |
| **AIM** | `green`, FLYNET | 2.0 | on | all four |
| **LEAD** | `green`, FLYNET | 2.0 | off | beam |
| **BANK** | `green`, FLYNET | 2.5 | on | beam |
| **GPAGE** | `green`, GPUNET | 2.5 | off | all four |
| **GAIM** | `green`, GPUNET | 2.0 | on | all four |
| **RPAGE** | `regular`, the rule | 2.5 | off | all four |
| **RAIM** | `regular`, the rule | 2.0 | on | all four |

The settings are given to every jet, whatever its start.

**Seeds and size.** Fresh seeds 11501-11628 (128). 26 arms, 3328 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, how many jets had fired by 60 s (on the practice seeds no jet fired from the beam between 20 and 90 s: the first pass is over by then and the second has not begun), the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**THE TWO CORRECTIONS OPEN THE BEAM FOR THE JETS**" if, from the beam, AIM downs at least 12 more of 128 bombers than PAGE. "**NOT SHOWN**" otherwise, saying both.
2. "**THEY GET THEIR SHOT ON THE FIRST PASS**" if, from the beam, at least 32 more of 256 jets have fired by 60 s in AIM than in PAGE. "**NOT SHOWN**" otherwise, saying both.
3. "**NEITHER DOES IT ALONE**" if, from the beam, LEAD and BANK each down fewer than 12 more of 128 bombers than PAGE. "**NOT SHOWN**" otherwise, naming which does.
4. "**THE FIGHT STAYS FAIR**" if AIM is fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**THE OTHER STARTS STAY AS THEY WERE**" if, from behind, head-on and mixed, AIM downs within 12 of 128 bombers of PAGE each. "**NOT SHOWN**" otherwise, naming the starts.
6. "**THE FOUR STARTS ARE MORE ALIKE**" if the most bombers down from any start less the fewest is at least 12 smaller for AIM than for PAGE. "**NOT SHOWN**" otherwise, saying both.
7. "**THE WHOLE IS MORE EVEN**" if AIM's bombers down are closer to 256 of 512 than PAGE's. "**NOT SHOWN**" otherwise, saying both.
8. "**THE SAME AGAINST THE GPU BRAIN'S GUNNERS**" if GAIM is fair and, from the beam, downs at least 12 more of 128 bombers than GPAGE. "**NOT SHOWN**" otherwise, saying what fails.
9. "**THE SAME AGAINST THE RULE'S GUNNERS**" if RAIM is fair and, from the beam, downs at least 12 more of 128 bombers than RPAGE. "**NOT SHOWN**" otherwise, saying what fails.

**What the readings mean (written now):**
- **1 and 2 shown:** the jets' aim in a turn is what kept them from the beam. **1 without 2:** more bombers go down from the beam, but not for the reason given here.
- **3 shown:** the two errors hid each other, which is why the bank trim round found nothing. **Not shown:** the one that does it alone is the simpler change, and the other may not be needed.
- **1, 4 and 6 shown:** the page's jets could fly both corrections. With 7 shown they would also give back some of what the longer watch took from the jets in all.
- **5 not shown:** the corrections are for more than the beam, and the starts named should be looked at before the page changes; giving them only to jets that start on the beam would be the next thing to try.
- **8 or 9 not shown:** the page's jets do not know who is at the guns, so the change would still be one for all three, and what fails is what it would cost.
- By the rule kept in these rounds, a pass within 2 of a limit that the case for the page rests on (1, 4 or 6) is confirmed on fresh seeds before it goes on the page.
- Changing the page, or the jets' default in the engine, is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; jets that had fired by 60 s; hits landed by the gunners; the median length of a fight and the median rounds fired.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 91 |
| Reading 2 | 97 |
| Reading 3 | 82 |
| Reading 4 | 97 |
| Reading 5 | 70 |
| Reading 6 | 72 |
| Reading 7 | 85 |
| Reading 8 | 94 |
| Reading 9 | 86 |
| No arm unflyable | 96 |

**What it will not say.** Jets only, at scale 2 and two at a time. The jets' fights with each other, and the bomber at other scales, use the same guidance and are not flown.

**Cost:** 3328 fights of up to 300 s, about five minutes. The tool will be `tools/ship/bomberJetsBeam.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-jets-beam.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberJetsBeam.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber went down in 9 of the 26 fights. Twenty-seven sabotages went red by name and are in the gate's header; two first went unnoticed and one crashed the gate, and the gate was mended before the round. The record was committed unread, then read once.

**Valid: all 3328 fights.** No arm was unflyable and no bomber was rammed. Two touched down late in the fight, head-on on seed 11598, with both corrections.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | most less fewest | fair? |
|---|---|---|---|---|---|---|---|
| PAGE: FLYNET, steering as now | 28 (100) | 75 (53) | 55 (73) | 56 (72) | 214 | 47 | yes |
| **AIM: FLYNET, both corrections** | **61** (67) | 81 (47) | 72 (55) | 71 (57) | **285** | **20** | **yes** |
| LEAD: `leadTime` 2.0 alone | 29 (99) | | | | | | |
| BANK: the bank trim alone | 21 (107) | | | | | | |
| GPAGE: GPUNET, steering as now | 27 (101) | 56 (72) | 55 (73) | 53 (75) | 191 | 29 | yes |
| **GAIM: GPUNET, both corrections** | **61** (67) | 67 (61) | 69 (58) | 63 (65) | **260** | **8** | **yes** |
| RPAGE: the rule, steering as now | 41 (87) | 61 (67) | 38 (90) | 72 (56) | 212 | 34 | yes |
| **RAIM: the rule, both corrections** | **89** (39) | 69 (59) | 51 (77) | 92 (36) | **301** | 41 | **yes** |

**THE READINGS:**
1. **THE TWO CORRECTIONS OPEN THE BEAM FOR THE JETS:** 28 of 128 bombers down on the page, 61 with both, 33 more where 12 were asked for.
2. **THEY GET THEIR SHOT ON THE FIRST PASS:** 45 of 256 jets had fired by 60 s, and 126 with both.
3. **NEITHER DOES IT ALONE:** 29 with the lead time and 21 with the bank trim, against 28.
4. **THE FIGHT STAYS FAIR.** Closest: from behind, 47 surviving where 12 are needed.
5. **NOT SHOWN** (head-on: 55 -> 72; mixed: 56 -> 71). Behind moved from 75 to 81.
6. **THE FOUR STARTS ARE MORE ALIKE:** the most less the fewest was 47 and is 20.
7. **THE WHOLE IS MORE EVEN,** by a little: 214 of 512 down is 42 from even, 285 is 29 from it on the jets' side.
8. **THE SAME AGAINST THE GPU BRAIN'S GUNNERS:** from the beam 27 to 61, and fair.
9. **THE SAME AGAINST THE RULE'S GUNNERS:** from the beam 41 to 89, and fair. Closest: mixed, 36 surviving.

**What it means (per the meaning written first).**
- **1 and 2 are shown:** the jets' aim in a turn is what kept them from the beam.
- **3 is shown:** the two errors hid each other, which is why `docs/BOMBER-BANK-TRIM.md` mended one and found nothing.
- **1, 4, 6 and 7 are shown:** the page's jets could fly both corrections, and the jets would have back in all what the longer watch took. None of these passes is within 2 of its limit, so nothing here waits for a confirmation.
- **5 is not shown:** the corrections are for more than the beam, and head-on and mixed are to be looked at before the page changes. They are, below.
- **8 and 9 are shown.**
- Changing the page, or the engine's default, is Keith's call.

**Head-on and mixed, looked at in the record afterwards; not registered.**
- **Head-on every bomber goes down after 60 s, as before,** 55 then and 72 now: on the jets' second pass, for which they turn round and come back turning. The first pass is as it was (249 and 250 of 256 jets fire on it).
- **Mixed is one jet from behind and one from the beam,** so it has a beam attack in it.
- So it is one thing and not three: the corrections help wherever a jet has to turn onto the bomber.
- **For FLYNET no start but behind is further from half and half for it:** the distances from 64 of 128 go from 36, 11, 9 and 8 (beam, behind, head-on, mixed) to 3, 17, 8 and 7. For GPUNET all four are nearer: 37, 8, 9 and 11 to 3, 3, 5 and 1.
- **Against the rule's gunners the fight changes sides and is no more even:** 23, 3, 26 and 8 become 25, 5, 13 and 28, and in all it is 44 from even as it is and 45 with the corrections, on the jets' side.

**From the beam the bomber still falls on the second pass.** Of the 61 brought down, 2 fell before 60 s. The first pass now has shots in it, and what they do for the second was not measured, nor how much of the gain is better aim on the second pass, which turns too.

**Expectations against the outcome:**
- Readings 1 (91), 2 (97), 3 (82), 4 (97), 6 (72), 7 (85), 8 (94) and 9 (86): shown.
- Reading 5 (70): **not shown.**
- No arm unflyable (96): held.

## KEITH'S CALL 2026-12-23: "Put it on the page"

**On `bomber.html`, every jet flies both corrections,** `leadTime` 2.0 and the bank trim, whatever its start, as in this round.
- **Trainers are as they were.** They have their own guide.
- **The engine's jets are as they were** (`BF.GUIDE_JET_BOMBER_FLOOR`), so every finished round still reproduces.

**The page's two-jet fights are now AIM, GAIM and RAIM,** all fair. The page gate flies AIM from the beam and head-on and RAIM from the mixed start against this round's tool.

**Any other number of jets was not flown with the corrections.** The page sets two, and a person can set one to five.
