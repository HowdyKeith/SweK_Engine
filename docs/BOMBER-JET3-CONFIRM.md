# Three jets against the GPU Brain's gunners at `regular`, confirmed or not (backlog `bomber-jet3-confirm`)

Keith, 2026-12-25: "Register jets confirm", after `docs/BOMBER-SHARPER-SIGHTS.md`. That round found three jets a fair fight for the GPU Brain's gunners trained for this bomber behind the `regular` sight, where the page sends two and two are not one. It passed by 2 head-on. By the rule kept in these rounds, a pass within 2 of a limit that a change to the page would rest on is confirmed on fresh seeds first.

## What is known before this round

Bombers shot down (survivors in brackets), GPUNET at the guns, `regular`:

| fight | seeds | beam | behind | head-on | mixed | down in all | fair? |
|---|---|---|---|---|---|---|---|
| **three jets** | 15101-15228 | 70 (58) | 66 (62) | **114 (14)** | 76 (52) | 326 of 512 | yes, by 2 head-on |
| | 21-52, practice | 13 (19) | 15 (17) | 27 (5) | 16 (16) | 71 of 128 | |
| **two jets,** today's | 15101-15228 | 26 (102) | **10 (118)** | 20 (108) | 29 (99) | **85 of 512** | no: from behind and in all |
| | 21-52, practice | 5 (27) | 3 (29) | 5 (27) | 6 (26) | 19 of 128 | |

- **Head-on, together:** 19 of 160 bombers survive three jets, 11.9 %. The limit is 9.4 %.
- **It is the only one of that round's seven usable numbers the page does not have.** The other six had room to spare and are on `bomber.html` since the same day.

No practice was flown for this round.

## REGISTERED 2026-12-25, before its code and before any fight is flown

**No engine change and no page change.** The two fights as that round built them and the page flies them, at scale 2: **JET3,** three jets, and **JET2,** today's two, each from `beam`, `stern`, `head-on` and `mixed`. The jets for 300 s with the page's aim and the line-up, the gunners' lead carried on, their reach of 900 m and their watch of 1.5 s, GPUNET in all five seats behind `regular`, the bomber on the autopilot.

**Seeds and size.** Fresh seeds 15301-15556 (256), twice the number of that round. 8 arms, 2048 fights.

**What is recorded, per fight:** as in that round: how the bomber ended and when, how each jet ended, the hits on the bomber, the rounds its gunners fired and the hits they made, and the tick the fight ended on.

**FAIR,** the same rule doubled: from each start at least 24 of 256 bombers are shot down and at least 24 survive, and in all between 256 and 768 of 1024 are shot down. A rammed bomber is neither down nor a survivor. An arm in which 16 or more bombers fall without being shot down is unflyable, and a reading that needs it is VOID.

**THE READINGS (fixed now):**
1. "**THREE JETS ARE A FAIR FIGHT**" if JET3 is fair. "**NOT SHOWN**" otherwise, naming what fails.
2. "**TODAY'S TWO ARE NOT**" if JET2 is not fair. "**NOT SHOWN**" otherwise.
3. "**HEAD-ON IS WHERE THE BOMBER IS THINNEST**" if, in JET3, fewer bombers survive head-on than from any other start. "**NOT SHOWN**" otherwise, saying which start it is.

**What the readings mean (written now):**
- **This is the confirmation.** A pass counts whatever its margin, and the margin is said.
- **1 and 2 shown:** the page could send three jets when that hand, that sight and the jets are picked.
- **1 not shown:** two jets stay, though they are not a fair fight either, and that round's word that three are stands corrected by this one, which has twice its fights. No fair number is then known there.
- **1 shown and 2 not:** two stay. The page would gain nothing by a change.
- **3 shown:** if anybody wants the three evener, head-on is the start to look at.
- Changing the page is Keith's call in every case.

**Also reported:** this round and that one together, over 384 seeds, by start; the jets lost a fight, the hits per hundred rounds, and the median length of a fight.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 78 |
| Reading 2 | 98 |
| Reading 3 | 98 |
| No arm unflyable | 97 |

**What it will not say.** No other hand, sight, number or attacker is flown. Three jets against this hand at `ace` brought down 6 of 32 on practice seeds and are not flown again.

**Cost:** 2048 fights of up to 300 s, about two and a half minutes. The tool will be `tools/ship/bomberJet3Confirm.mjs`, flying the seeds in parallel shares through that round's own `armArena`. Its output, `brain/rig-results/bomber-jet3-confirm.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-25 (read once, `node tools/ship/bomberJet3Confirm.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The fights are flown by the sharper-sights round's own tool. Thirty-one sabotages went red by name, none got through, and they are in the gate's header. The record was committed unread, then read once.

**Valid: all 2048 fights.** No arm was unflyable; one bomber fell and two were rammed. Bombers shot down of 256 (survivors in brackets):

| fight | beam | behind | head-on | mixed | down of 1024 | fair? |
|---|---|---|---|---|---|---|
| **JET3** | 128 (128) | 140 (116) | **215 (40)** | 134 (122) | **617** | **yes** |
| JET2, today's | 42 (214) | **23** (233) | 31 (223) | 45 (211) | **141** | no: from behind and in all |

| fight | jets lost a fight | hits per hundred rounds | length, median by start |
|---|---|---|---|
| **JET3** | 1.97 | 3.10 | 15 to 184 s |
| JET2 | 1.84 | 3.12 | 14 to 108 s |

**With the round before, over 384 seeds:** three jets bring down 198, 206, 329 and 210 (943 of 1536, 61 %), and head-on 54 bombers survive, 14.1 %, where the limit is 9.4 %. Two bring down 68, 33, 51 and 74 (226, 15 %).

**THE READINGS:**
1. **THREE JETS ARE A FAIR FIGHT.** Closest: 40 bombers survive head-on, where 24 are needed.
2. **TODAY'S TWO ARE NOT:** 141 of 1024 bombers down, where 256 are needed, and 23 from behind, where 24 are.
3. **HEAD-ON IS WHERE THE BOMBER IS THINNEST:** 40 survive there and 116 or more from every other start.

**What it means (per the meaning written first).**
- **1 and 2 are shown:** the page could send three jets when the GPU Brain's gunners trained for the bomber, the `regular` sight and the jets are picked. The pass is confirmed, and this time it is not narrow.
- **3 is shown:** if anybody wants the three evener, head-on is the start to look at.
- Changing the page is Keith's call.

**The expectations were right on all four** (78, 98, 98, 97).

## KEITH'S CALL 2026-12-25: "Set three jets"

**On `bomber.html`, with the jets as the attackers, the GPU Brain's gunners trained for the bomber and the `regular` sight, the page now sets three jets,** whichever of the three is picked last. The number can still be changed after.
- **Two jets everywhere else, as before,** but for `ace` gunners on the hand gunner's rule, who have had three since 2026-12-23.
- With this the page has all seven of the usable numbers of `docs/BOMBER-SHARPER-SIGHTS.md`.
