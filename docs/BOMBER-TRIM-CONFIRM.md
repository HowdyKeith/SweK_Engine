# The trim confirmed on fresh seeds, for the page's three fighting pilots (backlog `bomber-trim-confirm`)

Keith, 2026-12-22: "Register confirmation", after the aim and gunners round.

## What is known before this round

- **The trim** (`alphaTrim`: the gun is pointed at the lead point, not the flight path) is an option the trainers' guide has and does not use.
- **With it, the page's trainer fight was fair** against its default `regular` gunners (`docs/BOMBER-AIM-GUNNERS.md`): 70 of 128 bombers down, every start a contest. Today's aim downed 25 and was not fair.
- **It passed on a thin margin:** head-on, 3 of 32 down with 3 needed. On the head-on aim round's seeds it was 7 of 64 (`docs/BOMBER-HEADON-AIM.md`). Together that is 10 of 96, about 1 in 10.
- **Both rounds flew one pilot,** the fruit fly trained to fight, which the page opens with. The page's box also offers the GPU Brain trained to fight and the PD autopilot, and a change to the trainers' guide would reach them too. In a check at 240 s with today's aim, the GPU Brain downed 48 of 128 bombers (`docs/BOMBER-TRAINER-240.md`), and in that round the autopilot downed 0.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight: three trainers, `regular` gunners, scale 2, 240 s, from `beam`, `stern`, `head-on` and `mixed`. Two aims for each of three pilots:
- **Aims:** BASE (the page today) and TRIM (`alphaTrim` on), as the head-on aim round set them.
- **Pilots:** FLY (the fruit fly trained to fight, the page's opening pilot), GPU (the GPU Brain trained to fight, its CPU twin, as the page flies it) and PD (the autopilot).

**Seeds and size.** Fresh seeds 9601-9664 (64). 24 arms, 1536 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. "**THE TRIM IS FAIR ON FRESH SEEDS**" if, with FLY and TRIM, at least 6 of 64 bombers are down and at least 6 survive from each start, and between 64 and 192 of 256 are down in all. This is the aim and gunners round's rule at twice the seeds. "**NOT SHOWN**" otherwise, naming what fails.
2. "**THE TRIM BEATS TODAY'S AIM**" if, with FLY, TRIM downs at least 40 more of 256 bombers than BASE. "**NOT SHOWN**" otherwise.
3. "**THE GPU BRAIN'S FIGHT IS NOT SPOILED**" if, with GPU, TRIM downs no more than 10 fewer of 256 bombers than BASE, and at least 24 of 256 survive. "**NOT SHOWN**" otherwise, saying which fails.
4. "**THE AUTOPILOT'S FIGHT IS NOT SPOILED**", the same for PD.
5. "**THE TRIM DOES NOT RAM**" if, over the three pilots, TRIM loses no more than 3 more of 192 head-on bombers to collisions than BASE. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- **1 to 5 all shown:** the trim can go on the page for every trainer pilot.
- **1 to 2 shown and 3 or 4 not:** the page could give the trim to the fruit fly only.
- **1 fails on head-on alone, with 2 shown:** the trim still makes the page's fight far more even than today, but head-on stays close to out of reach. That would still favour the trim over today's aim, and would be said in those words.
- **2 not shown:** the last two rounds misled, and the page should stay as it is.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 60 |
| Reading 2 | 92 |
| Reading 3 | 65 |
| Reading 4 | 90 |
| Reading 5 | 80 |
| If reading 1 fails, it fails on head-on | 90 |
| No arm unflyable | 90 |

Reading 1 is only 60 because of head-on: at about 1 in 10, 64 fights give 6 or 7 on average, and 6 are needed.

**What it will not say.**
- The page's untrained and trained-to-fly pilots are not flown.
- It covers `regular` gunners and scale 2.

**Cost:** 1536 fights of up to 240 s. The tool will be `tools/ship/bomberTrimConfirm.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-trim-confirm.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberTrimConfirm.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, the GPU Brain with the trim downed the bomber head-on. Thirteen sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 1536 fights.** No arm was unflyable.

Bombers shot down of 64:

| pilot, aim | beam | behind | head-on | mixed | down of 256 | survived | rammed |
|---|---|---|---|---|---|---|---|
| **fruit fly, today** | 22 | 8 | 1 | 7 | **38** | 218 | 0 |
| **fruit fly, trim** | 26 | 33 | **3** | 35 | **97** | 159 | 0 |
| GPU Brain, today | 41 | 27 | 1 | 21 | 90 | 165 | 1 |
| GPU Brain, trim | **11** | 53 | **52** | 44 | 160 | 96 | 0 |
| autopilot, today | 0 | 1 | 0 | 0 | 1 | 254 | 1 |
| autopilot, trim | 0 | 2 | 0 | 1 | 3 | 253 | 0 |

**THE READINGS:**
1. **NOT SHOWN: the trim is not fair on fresh seeds.** Head-on, 3 of 64 were down and 6 were needed. The beam, behind and mixed starts all pass, and so does the total.
2. **THE TRIM BEATS TODAY'S AIM:** 97 against 38, so 59 more. 40 were needed.
3. **THE GPU BRAIN'S FIGHT IS NOT SPOILED:** 160 against 90, with 96 surviving.
4. **THE AUTOPILOT'S FIGHT IS NOT SPOILED:** 3 against 1, with 253 surviving.
5. **THE TRIM DOES NOT RAM:** 0 against 2.

**What it means.** This is the case written first: **reading 1 fails on head-on alone, with 2 shown.** In those words, the trim still makes the page's fight far more even than today, but head-on stays close to out of reach. That favours the trim over today's aim. Whether it goes on the page is Keith's call.

- **The aim and gunners round's "fair" did not hold.** It passed head-on with exactly the 3 of 32 it needed. Over the three rounds that have flown it, the fruit fly with the trim downs 13 of 160 head-on bombers, about 1 in 12. Today's aim downs 4 of 160.
- **The trim does nothing for the autopilot,** good or bad.

**What reading 3 does not show, said plainly.** It was written on the total, and the total hides a loss: with the trim the GPU Brain goes from 41 to **11** of 64 from the beam. It gains far more elsewhere (head-on 1 -> 52, behind 27 -> 53, mixed 21 -> 44). By reading 1's rule, which was registered for the fruit fly only, the GPU Brain's fight with the trim would be fair from every start, and with today's aim it would not.

**Expectations against the outcome:**
- Reading 1 (60): **not shown**.
- Reading 2 (92): shown.
- Reading 3 (65): shown.
- Reading 4 (90): shown.
- Reading 5 (80): shown.
- If reading 1 fails, it fails on head-on (90): it did.
- No arm unflyable (90): held.

**Keith's call, 2026-12-22:** "Put trim on the page". bomber.html's trainers now fly their guide with `alphaTrim` on (`TRAINER_GUIDE`), whichever pilot is chosen. Only the page changes: `dogfightTask.GUIDE` and `BF.build` are as they were, so the finished rounds still reproduce. Where these docs say "the page today" or "today's aim", they mean the page before this change.

**The page's other four pilots (a check, not a registered round).** They were not flown in the rounds, and get the trim too. 64 fights each, seeds 9601-9616 from every start, `regular` gunners: with and without the trim the untrained fruit fly and GPU Brain down 1 bomber each, the trained-to-fly ones none, and no trainer hits the ground.

**Correction, 2026-12-23:** "whichever pilot is chosen" went further than what was flown. The rounds behind the trim flew the fruit fly trained to fight, and later ones the GPU Brain trained to fight. On practice seeds the other five pilots on the page's list do far worse with it: the PD autopilot's three trainers bring down 0 of 128 bombers against `middle` gunners with the trim and 81 without. Registered in `docs/BOMBER-TRAINER-SKILLS.md`.

**And mended the same day** ("Fix the five pilots"): the round found it on fresh seeds as well (9 of 512 bombers down with the trim, 281 without), and `bomber.html` now gives the trim to the two pilots trained to fight and to nobody else. Where this doc says "whichever pilot is chosen", that was so from 2026-12-22 to 2026-12-23.
