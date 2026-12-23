# How many jets for which gunners (backlog `bomber-jet-skills`)

Keith, 2026-12-23: "when they finish, lets do the next round" (the ship checks). The round is mine to pick; this is why it is this one.

## What is known before this round

`bomber.html`'s gunners box offers five skills, and its fighters box one to five jets. The page sets two jets whatever the skill. On 2026-12-23 four things changed for its jets' fights: the gunners' lead is carried on, they see jets out to 900 m, they watch a jet for 1.5 s, and the jets aim in a turn. Since then two jets have been flown against `regular` gunners (RAIM, 301 of 512 bombers down, fair) and against the two networks behind the `green` sight (AIM 285, GAIM 260, fair), in `docs/BOMBER-JETS-BEAM.md`. Not against the rule at any other skill, and no other number of jets.

The box's own text says of `middle` that the jets "beat it nearly always; for them regular is the fair fight or the harder one". It was written on 2026-12-22, before any of that, and it says nothing of `ace`.

## Seen on practice seeds, before registering

Seeds 21-52 (32, not round seeds), the page's jets and gunners as they are now, the rule at the guns. Bombers down of 32 (survivors in brackets):

| gunners | jets | beam | behind | head-on | mixed | down of 128 |
|---|---|---|---|---|---|---|
| `perfect` | 2 | 0 (32) | 0 (32) | 0 (32) | 0 (32) | 0 |
| `ace` | 2 | 3 (29) | 0 (32) | 2 (30) | 2 (30) | **7** |
| `regular` | 2 | 17 (15) | 15 (17) | 10 (22) | 21 (11) | 63 |
| `middle` | 2 | 27 (5) | 25 (7) | 20 (12) | 29 (3) | **101** |
| `green` | 2 | 31 (1) | 29 (3) | 27 (5) | 30 (2) | 117 |
| `ace` | **3** | 8 (24) | 7 (25) | 25 (7) | 12 (20) | **52** |
| `ace` | 4 | 16 (16) | 20 (12) | 28 (4) | 23 (9) | 87 |
| `ace` | 5 | 26 (6) | 25 (7) | 32 (0) | 31 (1) | 114 |
| `perfect` | 5 | 4 (28) | 23 (9) | 30 (2) | 22 (10) | 79 |
| `middle` | 1 | 5 (27) | 6 (26) | 0 (32) | 6 (26) | 17 |
| `green` | 1 | 9 (23) | 10 (22) | 0 (32) | 10 (22) | 29 |

- **`ace` gunners stop two jets.** With three they have a fight on their hands.
- **For `middle` there is no right number:** two jets are a little too many and one is too few.

**Looked at first, and dropped: the trainers' aim in a turn.** The jets' gun was off wherever they had to turn, and the page's trainers fly the same guidance with the trim and without the bank trim or a lead. On the same practice seeds the bank trim does nothing for them: the fruit fly's three from the beam 12 of 32 down and 10 with it, from behind 14 and 15, the GPU Brain's from behind 20 and 20; and given with the trim to the GPU Brain's trainers that start on the beam, which fly without it, 9 becomes 3. What is off is their gun sideways, for want of a lead, and that was flown in `docs/BOMBER-SMALL-LEAD.md` and left as it is by Keith.

These numbers were seen before registering, and the setups below were chosen from them.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** Jets and gunners fly exactly as on the page now, at scale 2, from `beam`, `stern`, `head-on` and `mixed`, the rule at the guns:

| setup | jets | gunners |
|---|---|---|
| **ACE2** (what the page sets) | 2 | `ace` |
| **ACE3** | 3 | `ace` |
| **ACE4** | 4 | `ace` |
| **MIDDLE2** (what the page sets) | 2 | `middle` |

**Seeds and size.** Fresh seeds 11701-11828 (128). 16 arms, 2048 fights.

**What is recorded, per fight:** the bomber's end and when, each fighter's end, the hits on the bomber, the hits its gunners landed, the rounds they fired and the tick it stopped on.

**How bombers are counted:** down is shot down; survived is still airborne; rammed is lost in a collision, and is neither. An arm is unflyable with 8 bombers fallen (touchdown or crashed).

**FAIR,** as in the rounds before: at least 12 of 128 down and at least 12 surviving from each start, and between 128 and 384 of 512 down in all.

**THE READINGS (fixed now):**
1. "**ACE GUNNERS STOP TWO JETS**" if fewer than 128 of ACE2's 512 bombers go down. "**NOT SHOWN**" otherwise, saying how many.
2. "**THREE JETS GIVE THEM A FIGHT**" if ACE3 is fair. "**NOT SHOWN**" otherwise, naming what fails.
3. "**SO DO FOUR**" if ACE4 is fair. "**NOT SHOWN**" otherwise, naming what fails.
4. "**THREE IS THE EVENER NUMBER**" if ACE3's bombers down are at least 20 closer to 256 of 512 than ACE4's. "**NOT SHOWN**" otherwise, saying both.
5. "**TWO JETS ARE TOO MANY FOR MIDDLE GUNNERS**" if more than 384 of MIDDLE2's 512 bombers go down. "**NOT SHOWN**" otherwise, saying how many, and whether it is fair.

**What the readings mean (written now):**
- **1 and 2 shown:** the page could set three jets while `ace` is picked, as it sets the trainers' number by who flies them and who is at the guns. A number set after would stay, as it does there.
- **1 shown, 2 not and 3 shown:** the same with four.
- **1 shown, 2 and 3 both not:** no number suits `ace`, and the box could say that it stops the jets.
- **1 not shown:** practice misled, and two jets can stay.
- **5 shown:** the box's word on `middle` holds against today's jets, and it could name the jets' own numbers. **Not shown but fair:** the word is out of date, and `middle` is a fair choice against jets. **Not shown and not fair:** what fails is named, and the word can stay.
- By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on (2, or 3 where 2 fails) is confirmed on fresh seeds first.
- Changing the page is Keith's call in every case.

**Also reported, per arm:** bombers down, survived and rammed; fighters lost, by how; hits landed by the gunners; the median length of a fight and the median rounds fired.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 99 |
| Reading 2 | 93 |
| Reading 3 | 64 |
| Reading 4 | 80 |
| Reading 5 | 74 |
| If reading 3 fails, it fails with too few surviving head-on | 85 |
| No arm unflyable | 95 |

**What it will not say.** `perfect` and `green` with the rule are not flown: on practice seeds the first loses no bomber to two jets and the second loses nearly every one. `perfect` against three or four jets was not tried. Nor are the networks behind any sight but `green`, one jet, or five.

**Cost:** 2048 fights of up to 300 s, about three minutes. The tool will be `tools/ship/bomberJetSkills.mjs`, flying the seeds in parallel shares. Its output, `brain/rig-results/bomber-jet-skills.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberJetSkills.mjs --read`)

**Pre-round notes.** Beside the practice seeds above, seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. On it the bomber went down in 4 of the 16 fights. Twenty-six sabotages went red by name and are in the gate's header; one first went unnoticed, and the gate was extended before the round. The record was committed unread, then read once.

**Valid: all 2048 fights.** No arm was unflyable and no bomber was rammed.

Bombers shot down of 128 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 512 | fair? |
|---|---|---|---|---|---|---|
| ACE2: 2 jets, `ace` (the page) | 11 (117) | 3 (125) | 3 (125) | 14 (114) | **31** | no |
| **ACE3: 3 jets, `ace`** | 49 (79) | 42 (86) | 101 (27) | 54 (74) | **246** | **yes** |
| ACE4: 4 jets, `ace` | 86 (42) | 88 (40) | 124 (4) | 84 (44) | 382 | no |
| MIDDLE2: 2 jets, `middle` (the page) | 106 (22) | 107 (21) | 85 (42) | 115 (13) | **413** | no |

**THE READINGS:**
1. **ACE GUNNERS STOP TWO JETS:** 31 of 512 bombers down.
2. **THREE JETS GIVE THEM A FIGHT.** Closest: head-on, 27 surviving where 12 are needed.
3. **NOT SHOWN** (head-on: 4 survive).
4. **THREE IS THE EVENER NUMBER:** 246 of 512 is 10 from even, 382 is 126 from it.
5. **TWO JETS ARE TOO MANY FOR MIDDLE GUNNERS:** 413 of 512 down.

**What it means (per the meaning written first).**
- **1 and 2 are shown:** the page could set three jets while `ace` is picked, as it sets the trainers' number by who flies them and who is at the guns. A number set after would stay. 2 is nowhere near a limit, so nothing waits for a confirmation.
- **3 is not shown:** four jets leave `ace` gunners almost nothing head-on.
- **5 is shown:** the box's word on `middle` holds against today's jets: they bring down 81% of bombers. It says nothing of `ace`, whose gunners stop two jets 94 times in 100.
- **With three jets, head-on is the bomber's worst start by far,** 101 of 128 down, and the other starts lean to the bomber, 42 to 54. In all it is even; start by start it is not as alike as the opening gunners' fight (AIM, 61 to 81).
- **Only the rule was at the guns.** What a trained hand does behind the `ace` sight was not flown.
- Changing the page is Keith's call.

**Expectations against the outcome:**
- Readings 1 (99), 2 (93), 4 (80) and 5 (74): shown.
- Reading 3 (64): **not shown,** and it failed as expected if it did, on too few surviving head-on (85).
- No arm unflyable (95): held.

**Keith's call, 2026-12-23:** "Use three jets for ace". On `bomber.html`, `ace` gunners against jets now set three jets, whichever of the two is picked last, and leaving `ace` sets two.
- **With the rule at the guns,** as flown, and with the two networks whose weights are the rule written out, which fly its fight to the tick. Any other hand behind the `ace` sight keeps two: that was not flown.
- **A number set after stays,** through a change of attack or of anything else that does not cross that line.
- **Trainers' numbers do not move,** and `middle` keeps two jets: this round has no better number for it.
- The gunners' and the fighters' boxes say so.
