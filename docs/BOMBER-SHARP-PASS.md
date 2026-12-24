# A sharper turn on the head-on pass (backlog `bomber-sharp-pass`)

Keith, 2026-12-23: "lets do all 4 rounds", the second of the four suggested: head-on against the standard gunners. Three trainers flown by the fruit fly trained to fight hardly ever bring the bomber down head-on when `regular` gunners, on the hand gunner's rule, defend it. What stops them, and can it be mended?

## What is known before this round

- **Head-on they win or lose on the first pass.** They close at about 95 m/s, so they have the bomber within range for some 3 s. Those that turn back come up from behind one at a time and are shot down (`docs/BOMBER-HEAD-ON-SECOND-PASS.md`).
- **The pass fails on aim** (`docs/BOMBER-TRAINER-HEADON.md`): nine in ten of the autopilot's trainers never have the bomber in their sights.
- **Today's aim is at the rule's limit:** 20 of 224 head-on bombers came down over four rounds, about 1 in 11 (`docs/BOMBER-SMALL-LEAD.md`).
- **A lead on the pass was tried there** (`leadTime` 3 while a trainer closes faster than 70 m/s): 13 of 64 down against 7. It touched no other start. It was not enough by the rule registered, and it cost the GPU Brain some of its head-on wins. Keith: "Leave it as is".
- **Since then the page changed:** its gunners carry their lead on, and its trainers keep apart.

## What was found on practice seeds, before registering

**The page's changes are not the cause.** With either or both undone, the same 12 head-on fights end the same way (none down).

**The guns come round too slowly.** They start on the bomber's reciprocal heading, up to 150 m to one side. At 400 to 500 m they still point 32 m to one side of it by the median (24 seeds), and 8 % of the time they are on target. In height they are 2 m off. The pilot is asked for a small turn and makes it gently.

**Ideas tried head-on, 12 seeds each** (seeds 21-32), hits on the bomber on the first pass, where 60 bring it down:

| on the pass | hits a fight | down of 12 |
|---|---|---|
| today's page | 12 | 0 |
| a lead of 2, 3, 4 or 6 s | 22 to 26 | 1 to 3 |
| lining up on the bomber's track first (6 ways, with a lead) | 9 to 22 | 0 to 2 |
| firing from 600 m, with a lead of 3 s | 31 | 3 |
| breaking off at 100 m, not 140, with a lead of 3 s | 26 | 2 |
| twice the turn, and a lead of 2 s | 33 | 2 |
| five times the turn | 2 | 0 |

**The best of them on 32 seeds** (21-52), bombers down of 32:

| on the pass | head-on | mixed |
|---|---|---|
| today's page | **0** | 21 |
| a lead of 3 s | 10 | 20 |
| a lead of 3 s, firing from 600 m | 11 | 19 |
| **twice the turn, and a lead of 2 s** | **13** | 23 |
| the same, firing from 600 m | 14 | 24 |
| five settings near it (1.5, 2 or 2.5 times the turn, a lead of 1, 2 or 3 s) | 8 to 10 | not flown |

- **Ten of the thirteen come down on the pass itself,** between 8.5 and 10.9 s.
- **It is chosen for being simple as well as best:** firing from further out adds one, which is nothing. The settings near it do a little worse, so some of the 13 is luck.
- **In the page's opening fight** (FLYNET behind the `green` sight) it brings down 10 of 32 head-on against 8, and 14 mixed against 11. Against `middle` gunners, 29 against 25: that fight is the trainers' either way.
- **Behind and from the beam the fights are the same** (16 of 16).
- **The GPU Brain trained to fight is not helped:** its two trainers bring down 10 of 32 head-on with it and 13 without. It is not flown here.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-24, before its code and before any fight is flown

**No engine change and no page change.** Three trainers flown by the fruit fly trained to fight, at scale 2, 240 s, from `beam`, `stern`, `head-on` and `mixed`, as the page builds them now: the trim, kept apart, the gunners' lead carried on. Two sets of gunners:
- **REG:** `regular`, on the hand gunner's rule.
- **OPEN:** the ones the page opens with, FLYNET behind the `green` sight.

Each with two aims:
- **PAGE:** today's.
- **SHARP:** while a trainer closes on the bomber faster than 70 m/s and is more than 140 m from it, `leadTime` is 2 s and its pilot is asked for twice the turn the guidance asks for. Inside 140 m, where the guidance breaks off, the turn is the guidance's own; at every other time all of it is today's. What the trainers do to keep apart is added after, and is not doubled.

**Seeds and size.** Fresh seeds 13901-14028 (128). 16 arms, 2048 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber, how many of them came in the first 20 s, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen.

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**THE SHARP PASS WINS HEAD-ON**" if in REG, head-on, SHARP brings down at least 16 more of 128 than PAGE. "**NOT SHOWN**" otherwise, saying both.
2. "**A FAIR FIGHT AGAINST REGULAR GUNNERS**" if REG with SHARP is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**THE OPENING FIGHT STAYS FAIR**" if OPEN with SHARP is fair. "**NOT SHOWN**" otherwise, naming what fails.
4. "**IT TOUCHES ONLY HEAD-ON**" if none of the 512 pairs of fights from the beam and from behind differ. "**NOT SHOWN**" otherwise, saying how many.
5. "**IT DOES NOT RAM**" if over REG and OPEN, head-on, SHARP loses at most 6 more of 256 bombers to collisions than PAGE. "**NOT SHOWN**" otherwise, saying both.

**What the readings mean (written now):**
- **1, 2, 3 and 5 shown:** the page could put it on the trainers whenever the fruit fly trained to fight flies them. Whether it should is Keith's call.
- **1 not shown:** head-on stays as it is, and what practice showed was luck.
- **3 not shown, with 1 and 2 shown:** it is for `regular` gunners only.
- **4 not shown:** something else changed, to be found before anything is put on the page.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how; the hits on the bomber in the first 20 s and in all; how many bombers came down in the first 20 s; the median length of a fight; and whether REG with PAGE is itself fair.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 93 |
| Reading 2 | 92 |
| Reading 3 | 95 |
| Reading 4 | 97 |
| Reading 5 | 92 |

**What it will not say.** Whether another turn or lead is better is not measured. `middle`, `ace` and `perfect` gunners, the other trained hands, other numbers of trainers, other pilots and the jets are not flown. It covers scale 2.

**Cost:** 2048 fights of up to 240 s, about four minutes. The tool will be `tools/ship/bomberSharpPass.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-sharp-pass.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-24 (read once, `node tools/ship/bomberSharpPass.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The tool flies the practice fights exactly (64 of 64 compared). Thirty-nine sabotages went red by name and are in the gate's header; one got through the first time and has a check now. The record was committed unread, then read once.

**Valid: all 2048 fights.** No arm was unflyable and no bomber fell. Bombers shot down of 128 (survivors in brackets):

| gunners | aim | beam | behind | head-on | mixed | down of 512 | rammed | fair? |
|---|---|---|---|---|---|---|---|---|
| **REG** | PAGE | 93 (35) | 92 (36) | **13** (114) | 71 (57) | **269** | 1 | yes, by 1 head-on |
| | SHARP | 93 (35) | 92 (36) | **48** (80) | 73 (55) | **306** | 0 | **yes** |
| **OPEN** | PAGE | 47 (81) | 61 (67) | **37** (88) | 47 (81) | **192** | 3 | **yes** |
| | SHARP | 47 (81) | 61 (67) | **58** (70) | 52 (76) | **218** | 0 | **yes** |

The head-on pass, the first 20 s:

| gunners | aim | hits on the bomber, a fight | bombers down by then |
|---|---|---|---|
| REG | PAGE | 13 | 2 |
| | SHARP | 39 | 37 |
| OPEN | PAGE | 14 | 2 |
| | SHARP | 39 | 38 |

**THE READINGS:**
1. **THE SHARP PASS WINS HEAD-ON:** 48 down against 13, 35 more where 16 were asked.
2. **A FAIR FIGHT AGAINST REGULAR GUNNERS.** Closest: 35 surviving from the beam, where 12 are needed.
3. **THE OPENING FIGHT STAYS FAIR,** and comes nearer to even: 218 of 512 against 192. Closest: 47 down from the beam.
4. **IT TOUCHES ONLY HEAD-ON:** none of the 512 pairs from the beam and from behind differ.
5. **IT DOES NOT RAM:** none rammed head-on against today's 4.

**What it means (per the meaning written first).**
- **1, 2, 3 and 5 are shown:** the page could put it on the trainers whenever the fruit fly trained to fight flies them. No pass is near a limit.
- **4 is shown:** the beam and the attack from behind stay as they are, to the tick.
- Changing the page is Keith's call.

**Today's page, on the same seeds,** is fair against `regular` gunners by one bomber: 13 down head-on where 12 are asked. With the four rounds before that is 33 of 352, 9.4 %, the rule's limit exactly. None of 32 on the practice seeds was bad luck.

**The expectations were right on all five** (93, 92, 95, 97, 92).

## KEITH'S CALL 2026-12-24: "Make all three"

**On `bomber.html`, trainers flown by the fruit fly trained to fight now fly SHARP,** whatever gunners the boxes set. It is `brain/bomberSharpPass.mjs`, which this round's tool flies too.
- **The page's opening fight has it.** From the beam and from behind nothing changes, so what a visitor sees first is the same fight as before.
- **Their brain windows show the target with the sharper turn in it.**
- **No other pilot flies it:** not the GPU Brain trained to fight, which practice showed it does not help, nor the other five.
- **The numbers of trainers stay as they were.** Three of the page's pairs with this pilot were not flown in the round. On the practice seeds (21-52, 32 a start) each stays a fight either side can win:

| gunners' hand, behind `green` | trainers | head-on: before, now | mixed: before, now |
|---|---|---|---|
| the GPU Brain's, trained for this bomber | 3 | 7, 10 | 11, 14 |
| the fruit fly's, trained in the battleship | 3 | 6, 10 | 13, 14 |
| the GPU Brain's, trained in the battleship | 4 | 13, 21 | 14, 15 |

- The engine's own fights (`brain/bomberFight.mjs`) do not know it and are as they were.
