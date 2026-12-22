# Correcting the trainers' aim on the head-on pass (backlog `bomber-headon-aim`)

Keith, 2026-12-22: "lets do the next round."

## What is known before this round

- **The pilot here is the one bomber.html opens with:** the fruit fly network trained to fight (`pilotDogfightWeightsDefault.json`). Against `regular` gunners at 240 s it downed 25 of 128 bombers, and 0 of 32 head-on (the check in `docs/BOMBER-TRAINER-240.md`).
- **The autopilot's head-on pass fails on aim** (`docs/BOMBER-TRAINER-HEADON.md`): nine in ten never have the bomber in their sights.

## What was measured on practice seeds, before registering

Seeds 21-44 (24, not round seeds), head-on, the first 30 s, 72 trainers a setting. This is where the change and its numbers come from.

- **The miss is sideways.** On the fruit fly's pass the nose is a median 3.5 degrees off the lead point in bearing at 400 m, 5 at 200 m and 7 at 150 m. Up and down it is off by 0.6 to 2. The autopilot is the same shape and worse (4.6 to 10.5 degrees in bearing).
- **It is a lag.** The bearing to the bomber turns faster as the range closes, and a pilot that holds a heading runs behind it. The guidance already has a setting for that: `leadTime`, which adds the turn rate times that many seconds. It is 0 for trainers. `alphaTrim` points the gun, not the flight path, at the lead point; the jets use it and trainers do not.
- **Trainers that finished the pass and had a shot, and hits in the first 30 s:**

| leadTime | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| alphaTrim off: with a shot | 15 of 72 | 26 of 72 | 29 of 72 | 35 of 72 | 38 of 71 |
| hits (bombers down) | 192 (0) | 311 (0) | 394 (0) | 399 (0) | 442 (0) |
| alphaTrim on: with a shot | 14 of 70 | 20 of 66 | 31 of 64 | 34 of 64 | 32 of 59 |
| hits (bombers down) | 290 (0) | 443 (2) | 527 (2) | 619 (4) | 676 (4) |

- **3 s is chosen:** 4 adds little and fewer trainers finish the pass. It is fitted to those seeds, so this round tests it on fresh ones.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The fight is the page's trainer fight as it opens: three trainers, the fruit fly trained to fight, `regular` gunners, scale 2, 240 s, from `beam`, `stern`, `head-on` and `mixed`. Four guides, set on every trainer for the whole fight:
- **BASE:** the trainers' guide as it is (`dogfightTask.GUIDE`);
- **LEAD:** `leadTime` 3;
- **TRIM:** `alphaTrim` on;
- **BOTH:** `leadTime` 3 and `alphaTrim` on.

**Seeds and size.** Fresh seeds 9401-9464 (64). 16 arms, 1024 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber, the tick it stopped on, and, head-on, each trainer's first pass as the trainer head-on round defines it (from 450 m to 140 m, or until the range opens or it is lost) with the ticks it had a solution, its rounds and its hits.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now):**
1. "**THE LEAD PUTS THEM ON TARGET**" if, head-on, the share of finished first passes with at least one tick on target is at least 15 percentage points higher in LEAD than in BASE. "**NOT SHOWN**" otherwise.
2. "**THE AIM WINS HEAD-ON**" if BOTH downs at least 6 more of its 64 head-on bombers than BASE. "**NOT SHOWN**" otherwise.
3. "**NO OTHER START IS WORSE**" if, from the beam, behind and mixed, BOTH downs no more than 5 fewer of 64 than BASE in each. "**NOT SHOWN**" otherwise, naming the starts.
4. "**THE FIGHT STAYS TWO-SIDED**" if, over the four starts, at least 24 of BOTH's 256 bombers are down and at least 24 survive. "**NOT SHOWN**" otherwise.
5. "**IT IS NOT RAMMING**" if BOTH loses no more than 2 more head-on bombers to collisions than BASE. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- **1 to 5 all shown:** the page's trainers could fly this guide. Head-on would become winnable against the page's own gunners, at no cost elsewhere. Keith's call.
- **2 shown and 3 not:** the correction should be used on the head-on pass only, which would be another round.
- **1 shown and 2 not:** they aim better, but one pass still does not land enough.
- **1 not shown:** the practice seeds misled, and the lag is not the answer.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how; head-on, bombers down within 40 s (on the first pass). LEAD and TRIM alone say which correction does the work.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 90 |
| Reading 2 | 65 |
| Reading 3 | 60 |
| Reading 4 | 75 |
| Reading 5 | 80 |
| No arm unflyable | 90 |

**What it will not say.**
- It covers one trained pilot. The GPU Brain and the autopilot are not flown.
- It covers `regular` gunners and scale 2.

**Cost:** 1024 fights of up to 240 s. The tool will be `tools/ship/bomberHeadonAim.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-headon-aim.json`, is committed unread, then read once with `--read`.
