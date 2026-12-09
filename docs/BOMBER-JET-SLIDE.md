# A head-on jet pass offset to one side (backlog `bomber-jet-slide`)

Keith, 2026-12-09: "1 and 2 and 5". This is #1.

## What is known before this round

- `docs/BOMBER-JET-CLASS.md` and `docs/BOMBER-JET-BREAK.md`: the head-on jet, breaking off at 300 m (as built), shot down 13 and 10 bombers and rammed 11 in each set of 32. Breaking off at 400 m rammed none, but shot down only 1: its firing window was too short to reach the bomber's 60 hit points.
- So pressing in to about 300 m is what makes both the kills and the rams. The as-built break turns the jet 0.9 rad away and asks for 90 m of height, about 1.6 s before impact, which is too late to clear a 21 m span.

## REGISTERED 2026-12-09, before its code and before any fight is flown

**THE ONE CHANGE: a SLIDE.** It is stated, with chosen numbers, not fitted.
- Inside **SLIDE_RANGE = 350 m** of the bomber's centre, while closing faster than **40 m/s** (the jet's own break-closing), the jet's target HEADING is replaced.
- The new heading is the line of sight to the bomber's centre, turned to pass **OFFSET = 40 m** to the side the jet is already on (to the right when dead ahead): `heading = losHeading +- atan(40 / range)`.
- Its target altitude and airspeed are the pursuit's, unchanged, including the break's climb inside 300 m. Only the heading is replaced, and only inside 350 m while closing.
- Outside that, the jet flies its pursuit as built, so its firing window from 650 m in is untouched down to 350 m.
- 40 m is about twice the bomber's half-span plus the jet's own size. 350 m is just outside the as-built 300 m break.
- Applied by wrapping each jet's pilot. `brain/dogfightArena.mjs`, `dogfightTask.pursuit`, `GUIDE_JET` and the trigger are untouched.

**Everything else** is the jet-class round's: HEAD-ON, the jet class, the parts trigger, the `regular` gunners, three fighters, scale 2, 300 s.

**The fights.** Fresh seeds 1601-1632 (32). Four arms, 128 fights: {JET as built, JET-SLIDE} x {gunners firing, SILENT}.

**A check, not a reading:** in SILENT JET-SLIDE at least half the jets must have flown a slide. If not, the arm is VOID.

**Reported per arm:** bombers shot down and rammed, fights with a hit, rounds hit / fired, jets lost to the gunners and in the bomber, still flying, jets firing after first leaving 600 m.

**THE READINGS (fixed now), gunners firing, JET-SLIDE against JET on the same seeds** (the jet break-off round's bars):
1. "**IT STOPS RAMMING**" if its rams are at most a quarter of JET's and at least 5 fewer; "**NOT SHOWN**" otherwise.
2. "**IT SHOOTS DOWN AT LEAST AS MANY**" if its bombers shot down are at least JET's minus 2; "**IT SHOOTS DOWN FEWER**" otherwise.
3. "**ITS SECOND PASS FIRES**" if at least 10 of its jets fire after first leaving 600 m; "**NOT SHOWN**" otherwise.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT STOPS RAMMING | 60 |
| Reading 2, IT SHOOTS DOWN AT LEAST AS MANY | 45 |
| Reading 3, ITS SECOND PASS FIRES | 15 |

**What it will not say.** It tests one offset and one slide range, head-on only, at scale 2.

**Cost:** 128 fights, under a minute. The tool will be `tools/ship/bomberJetSlide.mjs`. Its output, `brain/rig-results/bomber-jet-slide.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-09; `brain/rig-results/bomber-jet-slide.json`, 128 fights, committed unread at `203ecef51`, sha256 33feade7a8140861..., then read once with `--read`)

**Seen before the read, said plainly:** while building the tool, the four arms on seed 9 (the gate's seed, not a round seed). JET-SLIDE brought the bomber down with 60 hits and every jet flew on, while JET landed 58 hits and lost all three jets. The gate pins it.

**The check holds:** 94 of 96 silent JET-SLIDE jets slid.

| arm | fights with a hit | rounds hit / fired | bombers shot down | **rammed** | jets lost to the gunners | jets in the bomber | jets flying at the end | came back / fired after leaving |
|---|---|---|---|---|---|---|---|---|
| JET | 31/32 | 1290 / 1383 | 6 | **15** | 27 | 15 | 48 | 29 / 0 |
| JET-SLIDE | 31/32 | 1349 / 1385 | 5 | **1** | **68** | 1 | 17 | 70 / 0 |
| SILENT JET | 31/32 | 1290 / 1383 | 6 | 15 | 0 | 15 | 65 | 29 / 0 |
| SILENT JET-SLIDE | 31/32 | 1349 / 1385 | 5 | 1 | 0 | 1 | 75 | 70 / 0 |

**READING 1 (the rams): IT STOPS RAMMING** (15 to 1).

**READING 2 (the gunfire): IT SHOOTS DOWN AT LEAST AS MANY** (5 against 6, within the registered slack of 2).

**READING 3 (the second pass): NOT SHOWN** (0 of 70).

**What the fights show.**
- **The slide keeps the gunfire and drops the rams,** which the 400 m break-off did not. It lands slightly MORE hits than the jet as built (1,349 against 1,290): it fires all the way down to 350 m and a little while sliding.
- **SAID PLAINLY: the bombers DOWN fall from 21 to 6.** On these seeds the jet as built SHOT DOWN only 6 of 32 (13 and 10 in the two earlier rounds). Its other 15 were rams. Without the rams, about 40 hits a fight (1,349 across 32) is short of the bomber's 60, so most bombers survive the first pass.
- **And a surviving bomber costs the jets:** 68 lost to the gunners against 27, as in the break-off round. The jets come back 70 times and never fire.
- The firing and SILENT arms are again identical in hits and bombers down.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| Reading 1, IT STOPS RAMMING | 60 | **came** |
| Reading 2, IT SHOOTS DOWN AT LEAST AS MANY | 45 | **came** (5 against 6) |
| Reading 3, ITS SECOND PASS FIRES | 15 | did not |

**What it does not say.** With the rams gone, a single head-on pass by three jets at scale 2 is usually not enough to bring the bomber down. What would finish it is a second pass that fires, and `docs/BOMBER-JET-SECOND-PASS.md` measures why that does not happen.
