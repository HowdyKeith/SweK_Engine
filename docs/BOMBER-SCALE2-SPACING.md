# Spacing the three jets at scale 2 (backlog `bomber-scale2-spacing`)

Keith, 2026-12-22: "Try jet spacing", after `docs/BOMBER-SCALE2-RAMS.md`.

## What is known before this round

- **The scale-2 rams round** (5001-5032), head-on LINE-UP-150 at scale 2, `regular` gunners, in both BASE and PITCH:
  - 8 jets per arm were in jet-jet collisions, against 4 that rammed the bomber.
  - Every ram came on the first pass, after the break had fired, within 1 m of the bomber's centre height.
- **`docs/BOMBER-FIGHTER-SPACING.md`** (trainers, astern, scale 2) gave each fighter its own aim part:
  - fighter 1 the centre, fighter 2 the left wing tip, fighter 3 the right wing tip (`tools/ship/bomberFighterSpacing.mjs` AIM_PARTS);
  - collisions fell from 12 to 4 of 48.
- **The arena's aimPart** (`brain/dogfightArena.mjs`) hands the pursuit that part's centre as the opponent's position, off by default.
  - The slide (`tools/ship/bomberJetSlide.mjs`) steers by the bomber's centre inside 350 m and overrides the pursuit's heading there.
  - So spacing shapes the approach outside 350 m, and the height everywhere.
- Spacing has not been flown with jets.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**SPACED:** each fighter's aimPart is the spacing round's AIM_PARTS, imported (centre, left wing tip, right wing tip), set on the crafts of the arena before the fight. Nothing else changes.

**Four arms**, all the pitch-gain reach round's scale-2 arena (`tools/ship/bomberPitchGainReach.mjs`: head-on LINE-UP-150, scale 2, `regular`, the slide, the jet class, the parts trigger, three fighters, 300 s):
- **BASE-S2**
- **PITCH-S2**
- **BASE-S2 SPACED**
- **PITCH-S2 SPACED**

**The fights.** Fresh seeds 5101-5132 (32, fresh in the bomber line). 128 fights.

**What is recorded:** every collision event a jet is in, with what it hit, as the scale-2 rams round recorded them.

**Check, not a reading, the scale-2 rams round's.** In each arm, the jet-bomber collision events must equal the bombers the arena reports rammed, within one. If not, the round is VOID.

**THE READINGS (fixed now). PITCH-S2 SPACED against PITCH-S2,** with BASE-S2 SPACED against BASE-S2 read the same way for comparison:
1. **Jets on jets:** "**SPACING CUTS THE JET COLLISIONS**" if its jets in jet-jet collisions are at most half, and at least 4 fewer. "**NOT SHOWN**" otherwise.
2. **The rams:** "**SPACING TAKES OUT THE RAMS**" if its bombers rammed are at least 3 fewer. "**NOT SHOWN**" otherwise.
3. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
4. **The cost:** "**IT COSTS THE KILL**" if its bombers down in all are at least 6 fewer. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-attack and re-attack rounds;
- jets lost to the gunners;
- jets collided in all.

**Expectations (written first):**

| expectation | weight |
|---|---|
| PITCH SPACED: reading 1, SPACING CUTS THE JET COLLISIONS | 50 |
| PITCH SPACED: reading 2, SPACING TAKES OUT THE RAMS | 30 |
| PITCH SPACED: reading 3, GUNFIRE STILL WINS | 60 |
| PITCH SPACED: reading 4, IT COSTS THE KILL | 15 |
| Not VOID | 85 |

The reason, written first:
- The wing tips are about 10 m either side at scale 2.
- The slide pulls all three back towards one line inside 350 m, so spacing may separate them less than it did for trainers.
- These are guesses.

**What it will not say.**
- It covers scale 2, `regular` gunners, head-on, and one spacing.
- It changes no default.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberScale2Spacing.mjs`. Its output, `brain/rig-results/bomber-scale2-spacing.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seeds 15 and 11 (not round seeds) were flown while the tool was written. On 11, SPACED removed PITCH's jet-jet collision. That was said in the tools' commit before the round was flown.

**The check passed:** jet-bomber collisions equalled the bombers rammed in every arm.

| arm | shot down | rammed | jets in jet-jet collisions | jets collided in all | first attack fired | re-attack fired | jets lost to the gunners |
|---|---|---|---|---|---|---|---|
| BASE-S2 | 26 | 1 | 10 | 11 | 1,309 | 660 | 0 |
| BASE-S2 SPACED | 26 | 4 | **2** | 6 | 891 | 1,039 | 0 |
| PITCH-S2 | 23 | 7 | 8 | 15 | 1,311 | 519 | 0 |
| PITCH-S2 SPACED | 24 | 6 | **4** | 10 | 812 | 991 | 0 |

**The readings:**
- **PITCH SPACED:** SPACING CUTS THE JET COLLISIONS (8 to 4); rams NOT SHOWN (7 to 6); GUNFIRE STILL WINS (24); cost NOT SHOWN.
- **BASE SPACED:** SPACING CUTS THE JET COLLISIONS (10 to 2); rams NOT SHOWN (1 to 4, more, not fewer); GUNFIRE STILL WINS (26); cost NOT SHOWN.
- Not VOID.

**Expectations:**
- Came true: reading 1 (weight 50), reading 3 (60), not VOID (85).
- Did not: reading 2 (30) and reading 4 (15).

**What it shows.**
- **Spacing does what it did for trainers:** jets hitting jets fall by half to four fifths in both gain sets.
- **It does not touch the rams on the bomber:** 7 to 6 for PITCH, and 1 to 4 for BASE.
- **It moves fire from the first pass to the re-attacks** (first pass about 1,310 to 810-890 rounds, re-attacks about 520-660 to 990-1,040). The wing-tip jets' first passes fire less; the kills hold.
- At scale 2 the collisions with the bomber are a separate problem from the collisions between jets. The scale-2 rams round found they come on the first pass, within a metre of the bomber's centre height, after the break had fired.

**Not measured, said plainly:**
- A break that picks a side when the jet is level with the centre, which the scale-2 rams round named for the remaining rams.
- Spacing at scales 3 and 4, where PITCH already rams none.

No default is changed.
