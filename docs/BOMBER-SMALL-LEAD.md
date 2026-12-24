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

## RESULT 2026-12-22 (read once, `node tools/ship/bomberSmallLead.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it, FLY with PASS downed the head-on bomber and with TRIM did not. Thirteen sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 1536 fights.** No arm was unflyable.

Bombers shot down of 64:

| pilot, aim | beam | behind | head-on | mixed | down of 256 | survived | rammed |
|---|---|---|---|---|---|---|---|
| **fruit fly, TRIM (the page)** | 29 | 39 | **7** | 38 | **113** | 143 | 0 |
| fruit fly, SMALL | 51 | 48 | 9 | 38 | 146 | 110 | 0 |
| fruit fly, PASS | 29 | 39 | **13** | 38 | 119 | 134 | 3 |
| GPU Brain, TRIM | 11 | 58 | 52 | 49 | 170 | 86 | 0 |
| GPU Brain, SMALL | 4 | 59 | 46 | 47 | 156 | 100 | 0 |
| GPU Brain, PASS | 11 | 58 | **36** | 48 | 153 | 103 | 0 |

**THE READINGS:**
1. **THE LEAD ON THE PASS IS FAIR.** The closest start is head-on, 13 down where 6 are needed.
2. **NOT SHOWN: it does not win head-on by enough.** 13 against 7, so 6 more; 8 were needed.
3. **IT TOUCHES ONLY HEAD-ON:** 0 of 256 beam and stern fights differ.
4. **THE SMALL LEAD IS FAIR.** The closest is head-on, 9 down.
5. **NOT SHOWN: it spoils the GPU Brain's fight.** 153 down against 170 in all, and head-on 36 against 52. Both rules fail.
6. **IT DOES NOT RAM:** 3 against 0, the most the rule allows. All three are the fruit fly's.

**What it means, and what readings 1 and 4 do not.**
- **Today's page is fair on these seeds too.** By the same rule TRIM passes every start, with 7 down head-on. That was not registered as a reading. So "fair" for PASS and SMALL here is not something either of them added.
- **SMALL adds almost nothing head-on** (9 against 7) and makes the beam easier for the trainers (51 against 29). The registered preference for it, "if 4 and 1 are shown", assumed fairness would tell the aims apart, and on these seeds it does not.
- **PASS probably helps the fruit fly head-on, by less than the practice seeds promised** (0 -> 8 of 24 there; 7 -> 13 of 64 here), and it costs the GPU Brain a third of its head-on wins and some rammings.
- **Neither is a clear gain, so nothing here is a reason to change the page.** Keith's call.

**Where head-on stands.** Over the four rounds that have flown the page's aim with the fruit fly, 20 of 224 head-on bombers came down: about 1 in 11, or 5.7 of 64, right at the rule's limit of 6. That is why it has passed on some seeds (7 of 64, 3 of 32, 7 of 64) and failed on others (3 of 64). Head-on is hard for the trainers but not hopeless, and "fair" by this rule is close to a coin toss for it.

**Expectations against the outcome:**
- Reading 1 (80): shown.
- Reading 2 (85): **not shown**.
- Reading 3 (90): shown.
- Reading 4 (15): **shown**.
- Reading 5 (70): **not shown**.
- Reading 6 (80): shown.
- No arm unflyable (90): held.

**Keith's call, 2026-12-22:** "Leave it as is". The page's trainers keep the trim alone, with no lead.
