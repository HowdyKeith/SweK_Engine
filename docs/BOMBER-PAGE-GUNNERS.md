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
