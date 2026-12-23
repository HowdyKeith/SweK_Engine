# The page's new jet setup against each gunner skill (backlog `bomber-page-gunners`)

Keith, 2026-12-22: "lets do 1 through 5, as you suggested". This is round 2 of five.

## What is known before this round

- **With `regular` gunners, the new page downs 118 of 128 bombers** (`docs/BOMBER-PAGE-CONFIRM.md`). Its two-sided reading was not shown, and Keith kept the page as is.
- **The page offers four gunner skills:** `perfect`, `ace`, `regular` (the default) and `green`.
- **Not measured:** whether a better skill gives the bomber a fight under the new setup.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**The fight.** The page's jet fight exactly as bomber.html builds it now: scale 2, the jet default, 300 s, three fighters, no radius option (so 1.15x), then `JL.wrapPage` by each jet's start. Gunners are `perfect`, `ace`, `regular` and `green`, and the starts are `beam`, `stern`, `head-on` and `mixed`. 16 arms.

**Seeds and size.** Fresh seeds 8601-8632. 512 fights.

**What is recorded, per fight:** the bomber's end and each jet's end. The height round's unflyable-arm rule applies.

**THE READINGS (fixed now). Survivors are counted over the four starts, out of 128:**
1. "**ACE GUNNERS MAKE IT TWO-SIDED**" if at least 12 `ace` bombers survive. "**NOT SHOWN**" otherwise.
2. "**PERFECT GUNNERS MAKE IT TWO-SIDED**" if at least 12 `perfect` bombers survive. "**NOT SHOWN**" otherwise.
3. "**SKILL ORDERS THE FIGHT**" if survivors hold perfect >= ace >= regular >= green. "**NOT SHOWN**" otherwise.
4. "**THE JETS STILL WIN AGAINST PERFECT GUNNERS**" if at least 32 `perfect` bombers are downed. "**NOT SHOWN**" otherwise.

**What the readings mean (written now):**
- If reading 1 or 2 is shown, the page already has a way to give the bomber a fight: its gunners box. No change to the jets is needed for that.
- If neither is shown, the new page is one-sided at every skill it offers.

**Also reported, per arm:** bombers down; jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1 | 45 |
| Reading 2 | 65 |
| Reading 3 | 70 |
| Reading 4 | 75 |
| No arm unflyable | 90 |

**What it will not say.**
- It covers the hand gunner's rule only. The networks in the page's hand box are not flown.
- It covers scale 2 only.

**Cost:** 512 fights. The tool will be `tools/ship/bomberPageGunners.mjs`. Its output, `brain/rig-results/bomber-page-gunners.json`, is committed unread, then read once with `--read`.

## RESULT 2026-12-22 (`node tools/ship/bomberPageGunners.mjs --read`)

**Pre-round notes.** Seed 15 was flown when the tool was written, to pin the gate; it is not a round seed. The sabotages all went red by name and are in the gate's header. The record was committed unread, then read. No arm was unflyable.

**A correction made after the read.** The tool counted every bomber not shot down as a survivor, so a bomber lost in a collision counted. The registration says "survive". The tool now counts only bombers still airborne at the end, with a gate row that goes red under the old count. The registered rule did not change. No reading changes here; the counts first printed as 37, 38, 12 and 2.

Bombers shot down of 32:

| gunners | beam | behind | head-on | mixed | survive of 128 | jets lost |
|---|---|---|---|---|---|---|
| perfect | **0** | 31 | 31 | 29 | **36** | 172 |
| ace | **0** | 31 | 31 | 28 | **37** | 159 |
| regular | 23 | 31 | 31 | 31 | 11 | 65 |
| green | 31 | 32 | 31 | 32 | 1 | 13 |

(One head-on bomber was rammed at every skill.)

**THE READINGS:**
1. **ACE GUNNERS MAKE IT TWO-SIDED** (37; 12 needed).
2. **PERFECT GUNNERS MAKE IT TWO-SIDED** (36).
3. **NOT SHOWN:** ace is one above perfect. The other steps are in order.
4. **THE JETS STILL WIN AGAINST PERFECT GUNNERS** (91 downed; 32 needed).

**What it means.** The page's gunners box already gives the bomber a fight, as registered. But it is nearly all in one start: from the beam, ace and perfect gunners lose no bomber, so the jets' beam win holds only against regular and green gunners. From behind and head-on, skill barely changes whether the bomber dies.

**Expectations:** 1 (45) shown; 2 (65) shown; 3 (70) not shown; 4 (75) shown; none unflyable (90) held.
