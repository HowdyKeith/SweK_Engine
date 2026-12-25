# Watching a jet for longer, confirmed or not (backlog `bomber-watch-confirm`)

Keith, 2026-12-23: "Register confirmation", after `docs/BOMBER-JETS-BEHIND.md`.

## What is known before this round

In that round the page's opening gunners (`green` sight, FLYNET) met two jets watching each for 0.5 s, as they do now, and for 1.5 s. Bombers down of 128 from each start:

| setup | beam | behind | head-on | mixed | down of 512 | most less fewest |
|---|---|---|---|---|---|---|
| PAGE, 0.5 s | 36 | 96 | 79 | 67 | 278 | 60 |
| WATCH, 1.5 s | 30 | 76 | 48 | 66 | 220 | 46 |

- **Solid:** from behind 20 fewer bombers lost where 12 were asked for, head-on 31 fewer, and fair from every start.
- **On its limit:** that the four starts are more alike. The most bombers down from any start less the fewest was 14 smaller, where 12 was asked for. It is one of the three readings that round's own meaning named as the case for the page, and by the rule kept in these rounds a pass within 2 of a limit is confirmed on fresh seeds before it goes on the page.

## REGISTERED 2026-12-23, before its code and before any fight is flown

**No engine change and no page change.** The two setups above, flown exactly as in that round: two jets at scale 2 from `beam`, `stern`, `head-on` and `mixed`, the lead carried on and a 900 m reach.

**Seeds and size.** Fresh seeds 11201-11456 (256, twice that round's, because the question is on a limit). 8 arms, 2048 fights.

**What is recorded, per fight,** and how bombers are counted: as in that round. An arm is unflyable with 16 bombers fallen (touchdown or crashed), that round's 8 of 128 doubled.

**Every limit is that round's, doubled with the seeds.** None is changed.

**FAIR:** at least 24 of 256 down and at least 24 surviving from each start, and between 256 and 768 of 1024 down in all.

**THE READINGS (fixed now):**
1. "**THE FOUR STARTS ARE MORE ALIKE**" if the most bombers down from any start less the fewest is at least 24 smaller for WATCH than for PAGE. "**NOT SHOWN**" otherwise, saying both.
2. "**WATCHING LONGER OPENS THE ATTACK FROM BEHIND**" if, from behind, WATCH loses at least 24 fewer of 256 bombers than PAGE. "**NOT SHOWN**" otherwise, saying both.
3. "**HEAD-ON GAINS TOO**" if, head-on, WATCH loses at least 24 fewer of 256 bombers than PAGE. "**NOT SHOWN**" otherwise, saying both.
4. "**THE BEAM STAYS AS IT WAS**" if, from the beam, WATCH downs within 24 of 256 bombers of PAGE. "**NOT SHOWN**" otherwise, saying both.
5. "**THE FIGHT STAYS FAIR**" if WATCH is fair. "**NOT SHOWN**" otherwise, naming what fails.
6. "**THE WHOLE STAYS ABOUT AS EVEN**" if WATCH's bombers down are at most 52 further from 512 of 1024 than PAGE's. "**NOT SHOWN**" otherwise, saying both. (New here. 52 is that round's reading 8, 26 of 512, doubled. There WATCH was 14 of 512 further from even.)

**What the readings mean (written now):**
- **This is the confirmation.** A pass counts whatever its margin, and the margin is said.
- **1, 2 and 5 shown:** the case for the page stands as that round's meaning had it, and the page's gunners could watch jets for 1.5 s.
- **1 not shown, 2 and 5 shown:** watching longer still helps where the bomber is worst off and keeps the fight fair, but it may not be said to even out the starts. The page could take it for the first reason alone.
- **2 or 5 not shown:** the round before would be in doubt, and the page should stay as it is.
- **6 not shown:** what the bomber gains from behind and head-on is paid for by a fight that leans further to it in all.
- Both rounds' 384 seeds are also given together, as information and not as a reading.
- Changing the page is Keith's call in every case. If it changes, it changes for all three of the page's gunners or for the opening ones only; the other two were fair in the round before and are not flown here.

**Also reported, per arm:** as in that round.

**Expectations (written first).** The first number comes from drawing 256 seeds a start from that round's own fights 4000 times; the weight is mine, a little lower where that round may have been lucky:

| expectation | drawn | weight |
|---|---|---|
| Reading 1 | 71 | 66 |
| Reading 2 | 100 | 96 |
| Reading 3 | 100 | 98 |
| Reading 4 | 100 | 95 |
| Reading 5 | 100 | 98 |
| Reading 6 | 82 | 78 |
| No arm unflyable | | 97 |

**Cost:** 2048 fights of up to 300 s, about two and a half minutes. The tool will be `tools/ship/bomberWatchConfirm.mjs`, flying the seeds in parallel shares through that round's own `armArena`. Its output, `brain/rig-results/bomber-watch-confirm.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-23 (read once, `node tools/ship/bomberWatchConfirm.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed, and that round had shown its fights already. Twenty-one sabotages went red by name and are in the gate's header; one first went unnoticed, and the gate was extended before the round. The record was committed unread, then read once.

**Valid: all 2048 fights.** No arm was unflyable and no bomber was rammed.

Bombers shot down of 256 (survivors in brackets):

| setup | beam | behind | head-on | mixed | down of 1024 | most less fewest | fair? |
|---|---|---|---|---|---|---|---|
| PAGE, 0.5 s | 65 (191) | 168 (88) | 171 (85) | 121 (135) | 525 | 106 | |
| **WATCH, 1.5 s** | 60 (196) | **141** (115) | **122** (134) | 104 (152) | **427** | 81 | **yes** |

**THE READINGS:**
1. **THE FOUR STARTS ARE MORE ALIKE,** by one: the most less the fewest was 106 and is 81, 25 smaller where 24 were needed.
2. **WATCHING LONGER OPENS THE ATTACK FROM BEHIND:** 168 to 141, 27 fewer where 24 were needed. On the same seeds 35 bombers lost before now live, and 8 that lived are lost.
3. **HEAD-ON GAINS TOO:** 171 to 122.
4. **THE BEAM STAYS AS IT WAS:** 65 and 60.
5. **THE FIGHT STAYS FAIR.** Closest: the beam, 60 down where 24 are needed.
6. **NOT SHOWN** (525 -> 427 of 1024): the whole is 85 from even watching longer and 13 as it is, 72 further where 52 were allowed.

**What it means (per the meaning written first).**
- **1, 2 and 5 are shown:** the case for the page stands as the round before had it, and the page's gunners could watch jets for 1.5 s.
- **6 is not shown:** what the bomber gains from behind and head-on is paid for by a fight that leans further to it in all.
- **Both narrow readings are narrow in truth and not by luck.** Two rounds now put the evening of the starts at about the size that was asked for, 14 of 128 and 25 of 256, and the gain from behind a little over it, 20 of 128 and 27 of 256. Neither is large.
- Changing the page is Keith's call.

**Both rounds together, 384 seeds, as information:**

| setup | beam | behind | head-on | mixed | down of 1536 |
|---|---|---|---|---|---|
| PAGE | 101 (26%) | 264 (69%) | 250 (65%) | 188 (49%) | 803 (52%) |
| WATCH | 90 (23%) | 217 (57%) | 170 (44%) | 170 (44%) | 647 (42%) |

**Worked out afterwards, and not registered: why the total moves.** The page's fight is even in all because its lopsided starts cancel: the jets win from behind and head-on, the bomber from the beam. Watching longer brings behind and head-on close to even and leaves the beam, so there is less to cancel it. Start by start the fight is nearer even: the four starts' distances from half, added up, go from 225 to 171 of 384 seeds. A person at the page flies one start at a time.

**Expectations against the outcome:**
- Readings 1 (66), 2 (96), 3 (98), 4 (95) and 5 (98): shown.
- Reading 6 (78): **not shown.**
- No arm unflyable (97): held.

## KEITH'S CALL 2026-12-23: "Put it on the page"

**On `bomber.html`, gunners watch a jet for 1.5 s.**
- **Against jets only.** Trainers are watched as before, 0.5 to 0.6 s by the skill.
- **For every kind of gunner the page has:** FLYNET, GPUNET and the rule, which were flown, and the battleship's two networks and the hand weights, which were not.
- **For every skill but `perfect`,** which is told a target's speed and has nothing to watch with. `regular` and `green` were flown; `ace` and `middle` were not.

**The engine's own sights are as they were** (`BF.GUNNERS`), so every finished round still reproduces.

**The page's two-jet fights are now WATCH, GWATCH and RWATCH** of `docs/BOMBER-JETS-BEHIND.md`, all fair. The page gate flies one fight of WATCH and one of RWATCH against that round's tool.

**Later the same day:** the page's jets began to aim in a turn (`docs/BOMBER-JETS-BEAM.md`), so its two-jet fights are that round's AIM, GAIM and RAIM and no longer WATCH, GWATCH and RWATCH. The gunners watch as set here.
