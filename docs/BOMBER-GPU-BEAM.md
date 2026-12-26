# The GPU Brain's beam attack, lost to the trim (backlog `bomber-gpu-beam`)

Keith, 2026-12-22: "GPU Brain beam", from the rounds suggested after the trainers kept apart.

## What is known before this round

- **The trim cost the GPU Brain its beam attack.** On the same seeds it downed 41 of 64 bombers from the beam without it and 11 with it (`docs/BOMBER-TRIM-CONFIRM.md`); 11 and 9 in the two rounds since. It gained far more from the other starts (head-on 1 -> 52), so the trim went on the page for every trainer pilot.
- **The suggestion was that banking spoils the trim.** In a bank the trim's offset is not all vertical, and an earlier round found that for jets (`docs/BOMBER-BANK-TRIM.md`). The guide has a setting for it, `alphaTrimBank`.

## What was measured on practice seeds, before registering

Seeds 21-52 (32, not round seeds), `regular` gunners, 240 s, the trainers kept apart as on the page. Bombers down of 32:

| pilot, guide | beam | behind | head-on | mixed | of 128 |
|---|---|---|---|---|---|
| GPU Brain, no trim | 26 | 18 | 4 | 10 | 58 |
| **GPU Brain, trim (the page)** | **2** | 29 | 26 | 25 | 82 |
| GPU Brain, trim scaled by the bank | 2 | 29 | 25 | 25 | 81 |
| GPU Brain, a quarter of the trim | 26 | 25 | 10 | 15 | 76 |
| GPU Brain, half | 19 | 30 | 17 | 24 | 90 |
| GPU Brain, three quarters | 14 | 30 | 23 | 26 | 93 |
| GPU Brain, no trim for trainers that start on the beam | 26 | 29 | 26 | 24 | 105 |
| fruit fly, trim (the page) | 19 | 23 | 0 | 21 | 63 |
| fruit fly, no trim for trainers that start on the beam | 24 | 23 | 0 | 20 | 67 |

- **The suggestion was wrong.** Scaling by the bank changes nothing: these trainers are banked a median 13 degrees from the beam.
- **The trim overshoots for this pilot.** Inside 450 m of a beam attack, the gun points a median 0.4 degrees below the lead point without the trim and 0.4 above it with the trim, and has a solution on 6.0 % of ticks without and 1.5 % with. The fruit fly's gun is 0.6 below without and 0.4 below with, so the trim helps it or does nothing.
- These numbers were seen before registering, and the two rules below were chosen from them.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight as it is (three trainers, the trim, kept apart, `regular` gunners, scale 2, 240 s) from `beam`, `stern`, `head-on` and `mixed`. Rules:
- **PAGE:** the page today.
- **START:** a trainer whose own start is the beam flies without the trim (`dogfightTask.GUIDE`) for the whole fight; the others keep it. In the mixed start that is the second trainer.
- **HALF:** every trainer's trim is halved: the height asked is raised by half of range x (angle of attack + the gun's boresight), the trim's own offset, on every tick the guidance is not breaking off.

The GPU Brain trained to fight (**GPU**) flies all three. The fruit fly trained to fight (**FLY**, the page's opening pilot) flies PAGE and START, so that START can be judged as one rule for every pilot.

**Seeds and size.** Fresh seeds 10001-10064 (64). 20 arms, 1280 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now). 1 to 3 are read for GPU, once for START and once for HALF:**
1. "**THE BEAM COMES BACK**" if the rule downs at least 16 more of 64 beam bombers than PAGE. "**NOT SHOWN**" otherwise.
2. "**IT COSTS NOTHING ELSEWHERE**" if no other start downs more than 6 fewer of 64 than PAGE. "**NOT SHOWN**" otherwise, naming the starts.
3. "**THE FIGHT IS FAIR**" if at least 6 of 64 are down and at least 6 survive from each start, and between 64 and 192 of 256 are down in all. "**NOT SHOWN**" otherwise, naming what fails. PAGE's own fairness is reported beside it.
4. "**START SUITS THE FRUIT FLY TOO**" if FLY with START downs no more than 10 fewer of 256 bombers than with PAGE, no single start downs more than 12 fewer of 64, and between 64 and 192 are down in all. "**NOT SHOWN**" otherwise, saying which fails.
5. "**NEITHER RAMS**" if, for GPU, START and HALF each lose no more than 3 more of 256 bombers to collisions than PAGE. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- **1, 2 and 3 shown for one rule:** that rule could go on the page for the GPU Brain. **If for both,** the one whose bombers down are closer to 128 of 256 is the one to prefer.
- **1 and 2 shown and 3 not, because too many are down:** the beam is fixed, but the GPU Brain becomes too strong for `regular` gunners. The page would trade a weak start for a one-sided fight.
- **4 shown with START chosen:** the page can use one rule for every pilot. **4 not shown:** the rule would be the GPU Brain's only.
- Changing the page is Keith's call in every case.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, START | 95 |
| Reading 1, HALF | 85 |
| Reading 2, START | 90 |
| Reading 2, HALF | 35 |
| Reading 3, START | 15 |
| Reading 3, HALF | 40 |
| Reading 4 | 85 |
| Reading 5 | 85 |
| No arm unflyable | 92 |

**What it will not say.** It covers `regular` gunners, three trainers and scale 2. The page's other GPU Brain pilots (untrained, and trained only to fly) are not flown; the trim made no difference to them.

**Cost:** 1280 fights. The tool will be `tools/ship/bomberGpuBeam.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-gpu-beam.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberGpuBeam.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, the GPU Brain downed the beam bomber with START and with HALF and not as the page is. Sixteen sabotages went red by name and are in the gate's header, with one planted-reading error fixed before them. The record was committed unread, then read once.

**Valid: all 1280 fights.** No arm was unflyable.

Bombers shot down of 64:

| pilot, rule | beam | behind | head-on | mixed | down of 256 | survived | rammed |
|---|---|---|---|---|---|---|---|
| **GPU Brain, PAGE** | **10** | 58 | 53 | 50 | **171** | 84 | 1 |
| **GPU Brain, START** | **48** | 58 | 53 | 50 | **209** | 46 | 1 |
| GPU Brain, HALF | 35 | 60 | 32 | 54 | 181 | 75 | 0 |
| fruit fly, PAGE | 46 | 43 | 3 | 33 | 125 | 131 | 0 |
| fruit fly, START | 50 | 43 | 3 | 32 | 128 | 128 | 0 |

**THE READINGS:**

| reading | START | HALF |
|---|---|---|
| 1. the beam comes back | **SHOWN** (+38) | **SHOWN** (+25) |
| 2. it costs nothing elsewhere | **SHOWN** (no other start loses a bomber down) | **NOT SHOWN** (head-on 32 against 53) |
| 3. the fight is fair | **NOT SHOWN** (209 down in all, 192 allowed) | **NOT SHOWN** (from behind, 4 survive) |

4. **START SUITS THE FRUIT FLY TOO:** 128 down against 125.
5. **NEITHER RAMS.**

The page as it is reads fair for the GPU Brain on these seeds, on its limit from behind (6 survive).

**What it means (per the meaning written first).**
- **START: 1 and 2 shown, 3 not, because too many are down.** The beam is fixed, but over the four starts the GPU Brain becomes too strong for `regular` gunners: 82 % of bombers down, against 67 % today. As written first, the page would trade a weak start for a one-sided fight.
- **HALF is out.** It gives back less of the beam, loses a third of the head-on wins, and is not fair either.
- **For the fruit fly START does nothing that shows,** good or bad. The page's opening fight has no need of it.

**Worth knowing, not registered.** START fails on the total alone: every start passes on its own (6 survive from behind, as on the page). And no start gets less even. The beam goes from 10 of 64, 22 short of half, to 48, 16 past it, and the others do not move. The page's total looks fairer only because a beam the trainers nearly always lose is set against three starts they nearly always win.

**Expectations against the outcome:**
- Reading 1, START (95) and HALF (85): shown.
- Reading 2, START (90): shown. HALF (35): not shown.
- Reading 3, START (15) and HALF (40): not shown.
- Reading 4 (85) and 5 (85): shown.
- No arm unflyable (92): held.

**Keith's call, 2026-12-22:** "Put it on for GPU". When bomber.html's trainers fly the GPU Brain trained to fight, those that start on the beam fly without the trim (`dogfightTask.GUIDE`). Every other pilot, and the GPU Brain's other two (untrained, and trained only to fly), keep the trim from every start. Where this doc says PAGE for the GPU Brain, it means the page before this change.

**What the round did not fly (a check, not a registered round).** The GPU Brain, seeds 9601-9632 (32 a start), bombers down of 128 without the change -> with it:

| trainers, gunners | beam, of 32 | all four starts, of 128 |
|---|---|---|
| 4, `regular` | 7 -> 31 | 97 -> 120 |
| 5, `regular` | 8 -> 31 | 99 -> 125 |
| 3, `ace` | 0 -> 0 | 6 -> 6 |
| 5, `ace` | 0 -> 0 | 12 -> 12 |

With four or five GPU Brain trainers the bomber's only chance against `regular` gunners was the beam, and it is gone now. `ace` gunners are no middle ground: they stop the GPU Brain nearly every time, five of them included.
