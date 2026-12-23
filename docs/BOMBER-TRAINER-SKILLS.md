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

## RESULT 2026-12-23 (read once, `node tools/ship/bomberTrainerSkills.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber went down in 17 of the 36 fights, none of them the PD autopilot's with the trim or five trainers' against `ace`. Twenty-seven sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid: all 4608 fights.** No arm was unflyable. Eight bombers were rammed, all head-on.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | fair? |
|---|---|---|---|---|---|---|
| PD: autopilot, the trim (the page) | 0 (128) | 6 (122) | 0 (127) | 3 (125) | **9** | no |
| **PDPLAIN: without it** | 90 (38) | 88 (40) | 34 (93) | 69 (59) | **281** | **yes** |
| FLYER: fruit fly trained to fly, the trim (the page) | 27 (101) | 16 (112) | 1 (126) | 0 (128) | 44 | no |
| **FLYERPLAIN: without it** | 93 (35) | 96 (32) | 29 (98) | 66 (62) | **284** | **yes** |
| GFLYER: GPU Brain trained to fly, the trim (the page) | 6 (122) | 5 (123) | 0 (128) | 0 (128) | 11 | no |
| **GFLYERPLAIN: without it** | 90 (38) | 94 (34) | 48 (76) | 55 (73) | **287** | **yes** |
| ACE5: 5 fruit fly trained to fight, `ace` | 1 (127) | 2 (126) | 12 (116) | 2 (126) | 17 | no |
| ONE: 1 fruit fly trained to fight, `middle` | 124 (4) | 128 (0) | 53 (75) | 128 (0) | 433 | no |
| **GONE: 1 GPU Brain trained to fight, `middle`** | 57 (71) | 93 (35) | 84 (44) | 93 (35) | **327** | **yes** |

**THE READINGS:**
1. **THE TRIM SILENCES THE PD AUTOPILOT:** 9 of 512 bombers down with it, 281 without. With it, its trainers fire no round at all in 416 of 512 fights (128, 101, 94 and 93 of 128: beam, behind, head-on, mixed).
2. **WITHOUT IT MIDDLE GUNNERS SUIT IT.** Closest: head-on, 34 down where 12 are needed.
3. **IT HURTS THE FRUIT FLY TRAINED TO FLY:** 44 with it, 284 without.
4. **AND THE GPU BRAIN TRAINED TO FLY:** 11 with it, 287 without.
5. **ACE GUNNERS STOP FIVE TRAINERS:** 17 of 512 down.
6. **ONE FRUIT FLY TRAINER IS TOO MANY FOR MIDDLE GUNNERS:** 433 of 512 down.
7. **ONE GPU BRAIN TRAINER SUITS THEM.** Closest: from behind, 35 surviving where 12 are needed.

**What it means (per the meaning written first).**
- **1, 3 and 4 are shown:** the trim is wrong on the page for the PD autopilot, for the two pilots on hand weights, which fly its fights, and for the two trained to fly. The page should fly them without it, as it did before 2026-12-22.
- **2 is shown:** the gunners box is right about `middle` and the PD autopilot once the trim is off. The two trained to fly are fair against `middle` without it too, and nearly even: 281, 284 and 287 of 512.
- **5 and 6 are shown:** no number of trainers the page allows suits the fruit fly trained to fight against `ace` or `middle` gunners. The box can say so, and the number stays three.
- **7 is shown:** the page could set one trainer for the GPU Brain trained to fight against `middle` gunners. Its mixed arm is its arm from behind again; over the three starts that differ it is 234 of 384, 61%.
- None of the passes a change would rest on is within 2 of a limit, so nothing waits for a confirmation.
- Changing the page is Keith's call.

**Expectations against the outcome:**
- Readings 1 (99), 2 (92), 3 (99), 4 (99), 5 (98), 6 (96) and 7 (95): shown.
- No arm unflyable (92): held.

## KEITH'S CALL 2026-12-23: "Fix the five pilots"

**On `bomber.html` only the two pilots trained to fight fly with the trim.** The PD autopilot, the two on hand weights and the two trained to fly have `dogfightTask.GUIDE` again, as before 2026-12-22.
- **It goes by the pilot that flies.** A trained pilot whose file does not load is replaced by the PD autopilot, and that flies without it.
- **The page's opening fight does not change,** nor any fight of the two pilots trained to fight.
- **The gunners box is corrected:** `middle` is the fair fight for those five pilots, the ones trained to fight beat it nearly always, the fruit fly even with one trainer, and `ace` stops the trainers however many there are.
- On practice seeds (21-36, 64 fights each) `regular` gunners stop the PD autopilot's and the two trained to fly's trainers without the trim as well: 0, 0 and 1 bomber down.

**Keith's second call, 2026-12-23:** "Set one for middle". While the GPU Brain trained to fight flies the trainers against `middle` gunners, the page sets **one** trainer, as in GONE.
- **With the rule at the guns,** as flown, and with the two networks whose weights are the rule written out. Any other hand behind the `middle` sight keeps that pilot's own number: two, or three for a hand trained for this bomber.
- **A number set after stays,** and leaving `middle` or that pilot sets the number that goes with what is picked. No other pilot's number moves with the skill, and jets keep two against `middle`.
