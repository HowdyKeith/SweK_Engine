# Trainers, their pilots and the gunners' skill (backlog `bomber-trainer-skills`)

Keith, 2026-12-23: "Register trainer skills", the question `docs/BOMBER-JET-SKILLS.md` answered for jets: does the number of trainers the page sets suit every skill in the gunners box? Practice answered that and found something worse.

## What is known before this round

- `bomber.html` offers seven pilots for the trainers and sets three trainers, two when the GPU Brain trained to fight flies them against the rule.
- **Since 2026-12-22 every one of them flies with the trim** (`alphaTrim`), which points a trainer's gun and not its flight path at the lead point: "Put trim on the page", "whichever pilot is chosen" (`docs/BOMBER-TRIM-CONFIRM.md`). The rounds behind it flew the fruit fly trained to fight, and later the GPU Brain trained to fight. **The other five were never flown with it.**
- The gunners box says that `middle` "suits trainers flown by the PD autopilot, which regular gunners stop every time". That is from `docs/BOMBER-TRAINER-CHANCE.md`, flown before the trim: three such trainers brought down 41 of 128 bombers in 90 s.

## What was found on practice seeds, before registering

Seeds 21-52 (32 a start, not round seeds), or 21-36 where it says 64 fights. Trainers and gunners as on the page now but for what is named; the rule at the guns.

**The trim keeps the PD autopilot from firing at all.** Three trainers, `middle` gunners, bombers down of 128:

| the PD autopilot's trainers | down | rounds a trainer team fires in a fight |
|---|---|---|
| as before the trim round (no trim, not kept apart, the lead as it was) | 64 | 43 |
| ... kept apart | 80 | 53 |
| ... the gunners' lead carried on | 65 | 44 |
| ... **the trim** | **1** | **4** |
| all three: **the page** | **0** | 3 |
| the page without the trim | **81** | 53 |

On the page it wins no fight against `regular` or `green` gunners either (0 of 128 each).

**And it hurts every pilot but the two trained to fight.** Three trainers, `middle` gunners, bombers down of 64:

| pilot | with the trim (the page) | without |
|---|---|---|
| PD autopilot | 0 of 128 | 81 of 128 |
| fruit fly, hand weights; GPU Brain, hand weights | 0 | 41 |
| fruit fly trained to fly | 17 | 42 |
| GPU Brain trained to fly | 6 | 41 |

The two on hand weights fly the PD autopilot's fights exactly (32 of 32 the same), so what is flown for it holds for them. Against the page's opening gunners (FLYNET, `green`) the PD autopilot and the two trained to fly bring down none of 64 with the trim, and 7, 5 and 13 without.

**On the question asked: the number of trainers cannot answer the gunners' skill.** The two pilots trained to fight, bombers down of 128:

| gunners | fruit fly | GPU Brain |
|---|---|---|
| `ace` | 5 trainers: 7 | 5 trainers: 8 |
| `regular` | 3: 63 (none head-on) | 2: 70 |
| `middle` | 3: 121, 2: 120, **1: 110** | 2: 106, **1: 77** |
| `green` | 3: 123, 1: 122 | 1: 89 |

- **`ace` stops as many trainers as the page allows.**
- **`middle` loses to a single fruit fly trainer.** It is a cliff: a trainer takes 20 hits, `regular` gunners land 19 or 20 on it before the fight is decided and `middle` ones 5 to 9. Between the two, the sight's range error does most of it, and how long it watches next; they are what sets how well it guesses the trainer's speed.
- **One GPU Brain trainer may suit `middle`** (13, 23, 18 and 23 of 32 down).

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Trainers and gunners fly as on the page now (kept apart, the gunners' lead carried on, 240 s, scale 2), the rule at the guns, from `beam`, `stern`, `head-on` and `mixed`:

| setup | pilot | trainers | gunners | trim |
|---|---|---|---|---|
| **PD** (the page) | PD autopilot | 3 | `middle` | on |
| **PDPLAIN** | PD autopilot | 3 | `middle` | off |
| **FLYER** (the page) | fruit fly trained to fly | 3 | `middle` | on |
| **FLYERPLAIN** | fruit fly trained to fly | 3 | `middle` | off |
| **GFLYER** (the page) | GPU Brain trained to fly | 3 | `middle` | on |
| **GFLYERPLAIN** | GPU Brain trained to fly | 3 | `middle` | off |
| **ACE5** | fruit fly trained to fight | 5 | `ace` | on |
| **ONE** | fruit fly trained to fight | 1 | `middle` | on |
| **GONE** | GPU Brain trained to fight | 1 | `middle` | on, but not from the beam, as on the page |

**Seeds and size.** Fresh seeds 11901-12028 (128). 36 arms, 4608 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the rounds the trainers fired, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**THE TRIM SILENCES THE PD AUTOPILOT**" if PDPLAIN downs at least 128 more of 512 bombers than PD. "**NOT SHOWN**" otherwise, saying both.
2. "**WITHOUT IT MIDDLE GUNNERS SUIT IT**" if PDPLAIN is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**IT HURTS THE FRUIT FLY TRAINED TO FLY**" if FLYERPLAIN downs at least 64 more of 512 bombers than FLYER. "**NOT SHOWN**" otherwise, saying both.
4. "**AND THE GPU BRAIN TRAINED TO FLY**" if GFLYERPLAIN downs at least 64 more of 512 bombers than GFLYER. "**NOT SHOWN**" otherwise, saying both.
5. "**ACE GUNNERS STOP FIVE TRAINERS**" if fewer than 128 of ACE5's 512 bombers go down. "**NOT SHOWN**" otherwise, saying how many.
6. "**ONE FRUIT FLY TRAINER IS TOO MANY FOR MIDDLE GUNNERS**" if more than 384 of ONE's 512 bombers go down. "**NOT SHOWN**" otherwise, saying how many.
7. "**ONE GPU BRAIN TRAINER SUITS THEM**" if GONE is fair. "**NOT SHOWN**" otherwise, naming what fails.

**What the readings mean (written now):**
- **1, 3 or 4 shown:** the trim is wrong on the page for that pilot, and the page should fly it without, as it did before 2026-12-22. That mends a fault this line of rounds put there. For 1 it covers the two pilots on hand weights, which fly the same fights.
- **2 shown:** the gunners box is right about `middle` and the PD autopilot once the trim is off. **Not shown:** the sentence should go or change.
- **5 and 6 shown:** no number of trainers the page allows suits the fruit fly against `ace` or `middle` gunners. The box can say so, and the number stays three.
- **7 shown:** the page could set one trainer for the GPU Brain trained to fight against `middle` gunners.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on (2 or 7) is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; the rounds the trainers fired; hits landed by the gunners; the median length of a fight; and whether FLYERPLAIN and GFLYERPLAIN are fair.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 99 |
| Reading 2 | 92 |
| Reading 3 | 99 |
| Reading 4 | 99 |
| Reading 5 | 98 |
| Reading 6 | 96 |
| Reading 7 | 95 |
| No arm unflyable | 92 |

**What it will not say.** Why the trim keeps a pilot from firing that was not trained to fight is not measured. The trained gunners are not flown against these pilots, nor `regular` and `green` gunners.

**Cost:** 4608 fights of up to 240 s, about eight minutes. The tool will be `tools/ship/bomberTrainerSkills.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-trainer-skills.json`, is committed unread, then read once with `--read`.

**Noted 2026-12-23, with the tool written and before any round seed is flown:** with one trainer the `mixed` attack is the attack from behind, so ONE's and GONE's mixed arms fly their arms from behind again and that start counts twice in their totals. The practice table above has the same (23 and 23). The setups and the readings stand as registered.
