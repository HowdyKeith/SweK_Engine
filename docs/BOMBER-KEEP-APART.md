# Keeping the page's trainers apart (backlog `bomber-keep-apart`)

Keith, 2026-12-22: "start with the collisions", then bigger bombers. This is the first of the two.

## What is known before this round

- **The page's trainers still fly into each other.** With the trim and the fruit fly, the pilot the page opens with, 82 of 768 trainers were lost in collisions in the small lead round (`docs/BOMBER-SMALL-LEAD.md`): 44 of 192 from the beam, 32 of 192 from behind, 4 head-on, 2 mixed.
- **The engine has an option, unused by the page:** `aimPart`, each trainer steering for its own part of the bomber (the centre and the two wing tips). With the autopilot and the gunners silent it cut collisions from 12 to 4 of 48; with them firing nothing showed (`docs/BOMBER-FIGHTER-SPACING.md`). It was never flown with a trained pilot.

## What was measured on practice seeds, before registering

Seeds 21-52 (32, not round seeds), the fruit fly, the page's trim, `regular` gunners, 240 s.

- **They drift together; they do not cross.** Of 19 pairs lost, all but one closed at 3 m/s or less (16 at 1 or less). They were 286 to 395 m from the bomber, settling in behind it, and 7 pairs had not fired a round.
- **Rules tried** (bombers down of 128; trainers lost in collisions of 384): the page 48 and 39; `aimPart` 63 and 12; climbing or diving away from a near team-mate, five settings, 32 to 55 and 1 to 6; turning away from one, five settings, 54 to 63 and 1 to 3.
- **The gentlest turn does as well as any:** within 30 m, up to 0.15 rad. 63 down, 3 lost in collisions. By start: beam 9 -> 19 down, behind 22 -> 23, head-on 0 -> 0, mixed 17 -> 21.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight (three trainers, the trim, `regular` gunners, scale 2, 240 s) from `beam`, `stern`, `head-on` and `mixed`. Three rules:
- **PAGE:** the page today.
- **PARTS:** `aimPart`: trainer 1 the centre, trainer 2 the left wing tip, trainer 3 the right wing tip, as the fighter spacing round set them.
- **APART:** while a flying team-mate is within **30 m**, the heading asked of the pilot is turned away from the side the nearest one is on, by 0.15 rad x (1 - distance / 30). Within 0.5 m of dead ahead or astern, the trainer with the higher number turns right and the other left. The rest of what the guidance asks is unchanged.

Two pilots: **FLY** (the fruit fly trained to fight, the page's opening pilot) and **GPU** (the GPU Brain trained to fight).

**Seeds and size.** Fresh seeds 9801-9864 (64). 24 arms, 1536 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How things are counted:** a bomber is down when shot down, survived when still airborne, rammed when lost in a collision. **Lost to each other** is trainers lost in collisions, less one for each rammed bomber. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. "**TURNING AWAY KEEPS THEM APART**" if FLY with APART loses to each other at most a quarter as many of 768 trainers as with PAGE. "**NOT SHOWN**" otherwise.
2. "**IT PAYS**" if FLY with APART downs at least 16 more of 256 bombers than with PAGE. "**NOT SHOWN**" otherwise.
3. "**THE FIGHT STAYS FAIR**" if FLY with APART has at least 6 of 64 down and 6 surviving from the beam, behind and mixed, between 64 and 192 of 256 down in all, and no more than 4 fewer head-on bombers down than PAGE. "**NOT SHOWN**" otherwise, naming what fails. (Head-on is compared, not held to 6: over four rounds the page wins it 5.7 times in 64, so 6 is a coin toss there.)
4. "**THE BUILT-IN OPTION WOULD DO**" if FLY with PARTS loses to each other at most half as many trainers as with PAGE and downs at least 16 more bombers. "**NOT SHOWN**" otherwise.
5. "**THE GPU BRAIN'S FIGHT IS NOT SPOILED**" if GPU with APART downs no more than 10 fewer of 256 bombers than with PAGE, at least 24 survive, and no single start downs more than 12 fewer of 64. "**NOT SHOWN**" otherwise, saying which fails.
6. "**IT DOES NOT RAM**" if, over both pilots and all starts, APART loses no more than 3 more bombers to collisions than PAGE. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- **1, 3, 5 and 6 shown:** the rule could go on the page. **With 2 shown too,** it also makes the trainers stronger; **without 2,** it only stops the crashes, which may be reason enough for a page people watch.
- **4 shown:** the engine's own option is the simpler choice, if it does not lose something APART keeps.
- **3 not shown because too few survive:** it helps the trainers too much.
- Changing the page is Keith's call in every case.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 95 |
| Reading 2 | 65 |
| Reading 3 | 80 |
| Reading 4 | 50 |
| Reading 5 | 75 |
| Reading 6 | 85 |
| No arm unflyable | 92 |

**What it will not say.** The autopilot and the page's other pilots are not flown, nor more than three trainers, where there is more to keep apart.

**Cost:** 1536 fights. The tool will be `tools/ship/bomberKeepApart.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-keep-apart.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberKeepApart.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, the fruit fly downed the beam bomber as the page is and did not with APART. Fourteen sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 1536 fights.** No arm was unflyable.

Bombers shot down of 64, and trainers lost to each other of 192 (in brackets):

| pilot, rule | beam | behind | head-on | mixed | down of 256 | survived | lost to each other, of 768 |
|---|---|---|---|---|---|---|---|
| **fruit fly, PAGE** | 28 (44) | 45 (36) | 5 (8) | 35 (12) | **113** | 142 | **100** |
| fruit fly, PARTS | 50 (18) | 39 (16) | 5 (6) | 40 (4) | 134 | 122 | 44 |
| **fruit fly, APART** | 47 (2) | 50 (2) | 8 (4) | 37 (4) | **142** | 114 | **12** |
| GPU Brain, PAGE | 7 (20) | 49 (10) | 50 (8) | 50 (4) | 156 | 100 | 42 |
| GPU Brain, PARTS | 9 (10) | 56 (4) | 46 (2) | 47 (8) | 158 | 98 | 24 |
| GPU Brain, APART | 9 (4) | 56 (0) | 53 (2) | 49 (2) | 167 | 89 | 8 |

One bomber was rammed: the fruit fly, PAGE, head-on.

**THE READINGS:**
1. **TURNING AWAY KEEPS THEM APART:** 12 trainers lost to each other against 100. A quarter was needed; it is an eighth.
2. **IT PAYS:** 142 bombers down against 113, so 29 more. 16 were needed.
3. **THE FIGHT STAYS FAIR.** The fewest survivors from a start are 14, from behind. Head-on is 8 down against 5.
4. **THE BUILT-IN OPTION WOULD DO:** 44 lost to each other against 100, and 21 more bombers down.
5. **THE GPU BRAIN'S FIGHT IS NOT SPOILED:** 167 down against 156, 89 survive, and no start is worse by more than 1.
6. **IT DOES NOT RAM:** 0 bombers rammed against 1.

**What it means (per the meaning written first).**
- **1, 2, 3, 5 and 6 are all shown,** so the turn could go on the page, and it makes the trainers stronger as well as stopping the crashes. Keith's call.
- **4 is shown too,** and the registration calls the engine's option the simpler choice *if it does not lose something APART keeps*. It does: it still loses 44 trainers to each other where APART loses 12, and it helps less.
- **The balance tips, it does not improve.** The page today is 15 bombers short of half; with APART it is 14 past it. The fight goes from slightly the bomber's to slightly the trainers'.

**Expectations against the outcome:** readings 1 (95), 2 (65), 3 (80), 4 (50), 5 (75) and 6 (85) all shown; none unflyable (92) held.

**Keith's call, 2026-12-22:** "Put it on the page". The rule is now `brain/bomberKeepApart.mjs`, which this round's tool also uses (40 of its recorded fights re-flown on it, none different). bomber.html's trainers fly on it, whichever pilot is chosen and however many there are; its jets do not. The page's brain window shows the heading the pilot is handed, with the turn in it. `BF.build` does not know the rule, so finished rounds still reproduce.

**What the round did not fly (a check, not a registered round).** 64 fights each (seeds 9601-9616 from every start), the page's trim, `regular` gunners, without -> with the rule:

| pilot, trainers | bombers down of 64 | trainers lost in collisions |
|---|---|---|
| fruit fly, 4 | 38 -> 42 | 30 -> 0 |
| fruit fly, 5 | 40 -> 49 | 48 -> 6 |
| GPU Brain, 4 | 45 -> 48 | 14 -> 2 |
| GPU Brain, 5 | 48 -> 48 | 32 -> 6 |
| autopilot, 3 | 1 -> 1 | 24 -> 2 |
| autopilot, 5 | 2 -> 2 | 76 -> 16 |
| untrained fruit fly, untrained GPU Brain, 3 | 1 -> 1 each | 24 -> 2 each |
| trained to fly: fruit fly, GPU Brain, 3 | 0 -> 0 each | 26 -> 6, 26 -> 8 |

No bomber was rammed in any of them. With five trainers the fruit fly's fight leans further to the trainers: 49 of 64 down, and from behind all 16.

**Noted 2026-12-23:** the check above flew every pilot with the trim, which silences the five not trained to fight (`docs/BOMBER-TRAINER-SKILLS.md`), so its bombers down say nothing about the rule for them. They fly without the trim now, and `docs/BOMBER-APART-PILOTS.md` asked it again: the rule helps all five, and the page keeps it.
