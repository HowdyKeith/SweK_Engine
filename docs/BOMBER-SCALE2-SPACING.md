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
