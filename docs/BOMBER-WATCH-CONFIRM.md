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
