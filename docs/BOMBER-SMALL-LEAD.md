# A small lead, or a lead on the head-on pass only, with the page's trim (backlog `bomber-small-lead`)

Keith, 2026-12-22: "Register small lead", after the trim went on the page.

## What is known before this round

- **The page's trainers now fly the trim** (`alphaTrim`; `docs/BOMBER-TRIM-CONFIRM.md`). With the fruit fly, the pilot the page opens with, the fight is a contest from the beam, behind and mixed, and head-on it is nearly out of reach: 3 of 64 on fresh seeds, 13 of 160 over three rounds.
- **The trim with the full lead** (`leadTime` 3) downed 22 of 64 head-on, but left almost no bomber from the beam or behind (`docs/BOMBER-HEADON-AIM.md`, `docs/BOMBER-AIM-GUNNERS.md`).
- **The idea asked for:** a smaller lead might bring head-on into range without that.

## What was measured on practice seeds, before registering

Seeds 21-44 (24, the head-on aim round's practice seeds, not round seeds), `regular` gunners, 240 s, the trim on. Bombers down of 24 per start:

| lead | fruit fly: beam, behind, head-on, mixed | of 96 | GPU Brain: beam, behind, head-on, mixed | of 96 |
|---|---|---|---|---|
| none (the page) | 6, 15, 0, 14 | 35 | 2, 20, 19, 18 | 59 |
| 0.5 s | 19, 17, 1, 18 | 55 | 2, 21, 18, 18 | 59 |
| 1 s | 19, 20, 3, 20 | 62 | 2, 22, 14, 18 | 56 |
| 1.5 s | 21, 21, 3, 17 | 62 | 1, 23, 12, 17 | 53 |
| 2 s | 23, 21, 5, 17 | 66 | 1, 22, 11, 18 | 52 |
| 3 s | 23, 22, 6, 19 | 70 | 3, 23, 12, 18 | 56 |
| **3 s, only while closing faster than 65 or 75 m/s** (the same fights) | **6, 15, 8, 16** | 45 | 2, 20, 17, 18 | 57 |

- **A small lead does not separate the starts.** The beam goes from 6 to 19 with the first half second; head-on comes up slowly.
- **A lead only while closing fast does.** Inside 450 m the fruit fly's closing speed is about 90 m/s on the head-on pass and never much above 30 from the beam or 10 from behind, so a threshold between them touches only head-on trainers. 4 s and 5 s were no better than 3 (7 of 24 each).
- These numbers were seen before registering, and the settings below were chosen from them. The round tests them on fresh seeds.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The page's trainer fight as it now is (three trainers, `regular` gunners, scale 2, 240 s, the trim) from `beam`, `stern`, `head-on` and `mixed`. Three aims:
- **TRIM:** the page today.
- **SMALL:** the trim and `leadTime` 1 at all times. This is the small lead asked for; 1 s is the smallest that moved head-on on the practice seeds.
- **PASS:** the trim, and `leadTime` 3 on every tick a trainer is closing on the bomber faster than **70 m/s**, 0 otherwise. The tool sets it before each tick from the states the tick starts with.

Two pilots: **FLY** (the fruit fly trained to fight, the page's opening pilot) and **GPU** (the GPU Brain trained to fight).

**Seeds and size.** Fresh seeds 9701-9764 (64). 24 arms, 1536 fights.

**What is recorded, per fight:** the bomber's end and when, each trainer's end, the hits on the bomber and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**FAIR** means what the trim confirmation round fixed: at least 6 of 64 down and at least 6 surviving from each start, and between 64 and 192 of 256 down in all.

**THE READINGS (fixed now):**
1. "**THE LEAD ON THE PASS IS FAIR**" if FLY with PASS is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**THE LEAD ON THE PASS WINS HEAD-ON**" if FLY with PASS downs at least 8 more of 64 head-on bombers than with TRIM. "**NOT SHOWN**" otherwise.
3. "**IT TOUCHES ONLY HEAD-ON**" if, for both pilots, every beam and stern fight records the same with PASS as with TRIM. "**NOT SHOWN**" otherwise, counting those that differ.
4. "**THE SMALL LEAD IS FAIR**" if FLY with SMALL is fair. "**NOT SHOWN**" otherwise, naming what fails.
5. "**THE GPU BRAIN'S FIGHT IS NOT SPOILED**" if GPU with PASS downs no more than 10 fewer of 256 bombers than with TRIM, at least 24 of 256 survive, and no single start downs more than 12 fewer of 64. "**NOT SHOWN**" otherwise, saying which fails. (The single-start rule is new: the trim confirmation's total hid a loss from the beam.)
6. "**IT DOES NOT RAM**" if, over the two pilots, PASS loses no more than 3 more of 128 head-on bombers to collisions than TRIM. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- **1, 2, 3, 5 and 6 shown:** the page's trainer fight would be fair from every start with its own pilot and gunners, and the lead on the pass could go on the page. It should still be confirmed if a start passes within 2 of its limit; the aim and gunners round's "fair" passed on the limit and did not hold.
- **2 shown and 1 not:** head-on is better but something still fails, and the reading names it.
- **4 shown:** the simpler setting would do, and would be preferred to PASS if 1 is shown too, since it needs no new rule.
- **2 not shown:** the practice seeds misled.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; trainers lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 80 |
| Reading 2 | 85 |
| Reading 3 | 90 |
| Reading 4 | 15 |
| Reading 5 | 70 |
| Reading 6 | 80 |
| No arm unflyable | 90 |

**What it will not say.**
- The autopilot and the page's other pilots are not flown.
- It covers `regular` gunners and scale 2.

**Cost:** 1536 fights of up to 240 s. The tool will be `tools/ship/bomberSmallLead.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-small-lead.json`, is committed unread, then read once with `--read`.
