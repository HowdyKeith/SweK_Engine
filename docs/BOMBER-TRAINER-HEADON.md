# Why trainers never win head-on, and whether time fixes it (backlog `bomber-trainer-headon`)

Keith, 2026-12-22: "Register head-on round", after middle gunners went into the page.

## What is known before this round

- **No trainer has shot the bomber down head-on with the gunners firing.** 0 of 160 in the trainer chance round, over every number of trainers and gunner skill flown there (`docs/BOMBER-TRAINER-CHANCE.md`). The one bomber listed as down in `docs/BOMBER-HEAD-ON-SECOND-PASS.md` was rammed (its record says `collided`).
- **One pass is all a 90 s fight holds** (`docs/BOMBER-HEAD-ON-SECOND-PASS.md`). Trainers do turn back, but reach the bomber again at a median of 135 s, as stern attackers.
- **That pass does not land enough.** The bomber takes 60 hits. In the trainer chance round the most any head-on fight landed was 10 with three trainers, 16 with five and 17 with eight, and most fights landed none.
- **Easier gunners do not help the pass.** REG-3 and MID-3 landed the same hits, fight for fight (50 in all).
- **The pass is short, by arithmetic.** The two close at about 90 m/s. The trigger works from 450 m and the guidance breaks off at 140 m. That is about 3.4 s, or about 52 rounds at 15 a second: not enough for one trainer even if every round hit, and enough for two or three.
- **Given time, `regular` gunners stop the return.** Over 300 s all 49 returners were shot down before firing a round. With the gunners silent, all 32 bombers came down.
- **From behind, `middle` gunners do not always stop them:** three trainers down 14 of 32 (`docs/BOMBER-TRAINER-CHANCE.md`), and a returner is a stern attacker.

**Not known:** whether returners win against `middle` gunners, and why most first passes land nothing.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No engine or page change.** The fight is the page's trainer fight, head-on, at scale 2, with `BF.build`'s default pilots and the hand gunner's rule, flown for **300 s** instead of 90 s. Three setups:

| setup | trainers | gunners |
|---|---|---|
| **REG-3** | 3 | `regular` |
| **MID-3** | 3 | `middle` |
| **MID-5** | 5 | `middle` |

**Seeds and size.** Fresh seeds 9201-9264 (64, since only one start is flown). 192 fights.

**A check, not a reading.** For the first 8 seeds of each setup, the fight is also flown at 90 s. Its end must be the 300 s fight's state at 90 s: the same crafts flying and the same hits. If any differs, the round is VOID.

**What is recorded, per fight:**
- the bomber's end and when, each trainer's end and when, and the hits on the bomber, all also as they stood at 90 s and at 180 s;
- **per trainer, on its first pass:** from the tick it first comes inside 450 m to the first of: the range passes 140 m, the range starts to open, or the trainer is lost. Recorded: how long that lasted, whether it was lost in it, on how many ticks the parts trigger had a solution, on how many the trigger was held for a team-mate, rounds fired, hits landed, and the smallest predicted miss in part radii.

**How bombers are counted:** down is shot down; survived is still airborne at the end; rammed is lost in a collision, and is neither. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now), out of 64 per setup:**
1. "**TIME MAKES HEAD-ON TWO-SIDED**" if, in MID-3 at 300 s, at least 8 bombers are down and at least 8 survive. If at least 8 are down and fewer than 8 survive, it reads "**TIME WINS IT FOR THE TRAINERS**". "**NOT SHOWN**" otherwise.
2. The same for MID-5, with "**(FIVE)**" added.
3. "**REGULAR GUNNERS STILL STOP THEM**" if REG-3 at 300 s downs at most 2. "**NOT SHOWN**" otherwise.
4. "**MOST FIRST PASSES NEVER GET A SHOT**" if, over MID-3's trainers that finish their first pass without being lost in it, at least half had no tick with a solution. "**NOT SHOWN**" otherwise. VOID if fewer than 40 trainers finish it.

**What the readings mean (written now):**
- **1 or 2 two-sided:** a longer trainer fight would give the page a head-on fight either side can win, against `middle` gunners. The 90 s and 180 s counts say how long it needs. Changing the page's length is Keith's call, and it would lengthen the other starts too, which this round does not fly.
- **1 and 2 the trainers' win:** time overshoots; a length between 90 and 300 s would be the next question.
- **1 and 2 not shown:** time is not enough even against `middle` gunners, and the first pass is what has to change.
- **3 shown:** whatever 1 and 2 say, the page's default gunners still make head-on hopeless.
- **4 shown:** the first pass fails on aim (the nose is never on the bomber), not on the rounds a short pass allows. The guidance's aim in the pass would then be the thing to change. **4 not shown:** they do shoot, and the pass is too short or too scattered; the hits and rounds per pass say which.

**Also reported, per setup:** bombers down, survived and rammed at 90, 180 and 300 s; the median time a bomber was lost; trainers lost, by how; the first-pass numbers.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 two-sided | 55 |
| Reading 1 the trainers' win | 10 |
| Reading 2 two-sided | 55 |
| Reading 2 the trainers' win | 15 |
| Reading 3 | 85 |
| Reading 4 | 75 |
| The 90 s check holds | 97 |
| No arm unflyable | 95 |

**What it will not say.**
- It covers scale 2 and the page's default pilots, not the trained brains in the page's box.
- It changes no guidance, so it cannot say that a better-aimed pass would win.

**Cost:** 192 fights of up to 300 s, plus 24 of 90 s for the check. The tool will be `tools/ship/bomberTrainerHeadon.mjs`, and it can fly the seeds in parallel shares. Its output, `brain/rig-results/bomber-trainer-headon.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (read once, `node tools/ship/bomberTrainerHeadon.mjs --read`)

**Pre-round notes.**
- **Seen early:** seeds 15 and 16, and seed 9006 of the trainer chance round, were flown when the tool was written, to pin the gate. None is a round seed. On seed 16, MID-5 had already downed a bomber.
- **An addition to the log, before any round fight:** a trainer may fire a round or two just inside 140 m, where the pass as registered ends. Those are counted separately (`firedAll`), so that hits are set against all the rounds that could have made them.
- **The check also compares the tick,** after a sabotage showed a mark taken 5 s late could pass on quiet seeds.
- Eleven sabotages went red by name and are in the gate's header. The record was committed unread, then read once.

**Valid.** All 192 fights, and all 24 of the 90 s fights were the long fight at 90 s. No arm was unflyable and no bomber was rammed.

Bombers shot down of 64, as the fight goes on:

| setup | by 90 s | by 180 s | by 300 s | survived | median time of loss | trainers lost (shot down / collided) |
|---|---|---|---|---|---|---|
| REG-3 | 0 | 0 | **0** | 64 | -- | 186 / 6 of 192 |
| MID-3 | 0 | 2 | **14** | 50 | 199 s | 150 / 22 of 192 |
| MID-5 | 0 | 8 | **40** | 24 | 196 s | 131 / 90 of 320 |

The first pass, over the trainers that finished it (none was lost in it):

| setup | finished | never had a solution | median length | median best miss | rounds fired | hits |
|---|---|---|---|---|---|---|
| REG-3 | 190 | **169 (89 %)** | 3.4 s | 13 part radii | 157 | 154 |
| MID-3 | 190 | **169 (89 %)** | 3.4 s | 13 part radii | 157 | 157 |
| MID-5 | 318 | **286 (90 %)** | 3.4 s | 14 part radii | 242 | 242 |

**THE READINGS:**
1. **TIME MAKES HEAD-ON TWO-SIDED:** 14 down, 50 survive.
2. **TIME MAKES HEAD-ON TWO-SIDED (FIVE):** 40 down, 24 survive.
3. **REGULAR GUNNERS STILL STOP THEM:** 0 down of 64, even with 300 s.
4. **MOST FIRST PASSES NEVER GET A SHOT:** 169 of 190.

**What it means (per the meaning written first).**
- **A longer trainer fight against `middle` gunners gives the page a head-on fight either side can win.** Changing the page's length is Keith's call. It would lengthen the other starts too, and those were not flown.
- **The page's default gunners still make head-on hopeless,** whatever the length.
- **The first pass fails on aim, not on rounds.** Nine in ten trainers never have the bomber in their sights. When one does, nearly every round hits (154 of 157), but it is on target for only about half a second. The guidance's aim in the pass is what would have to change.
- **The gunners do not spoil the pass:** no trainer was lost in it, in any setup. They shoot them down afterwards.

**How long it needs (from the same record, not registered).** The earliest loss was at 125 s and the latest at 222 s. By 210 s, 13 of MID-3's 14 and 33 of MID-5's 40 had come down, and by 240 s all of them. Every fight was over before 300 s, so 240 s would have lost nothing here; 180 s would have lost most.

**Expectations against the outcome:**
- Reading 1 two-sided (55), the trainers' win (10): two-sided.
- Reading 2 two-sided (55), the trainers' win (15): two-sided.
- Reading 3 (85): shown.
- Reading 4 (75): shown.
- The 90 s check holds (97): held.
- No arm unflyable (95): held.

**CORRECTION 2026-12-22 (`docs/BOMBER-TRAINER-240.md`):** the trainers here fly the PD autopilot, `BF.build`'s default, not the pilot bomber.html opens with, which is the fruit fly network trained to fight. So what it says of the page's default gunners making head-on hopeless holds for the fruit fly too in a check (0 of 32), but the GPU Brain downed 2 of 32.
