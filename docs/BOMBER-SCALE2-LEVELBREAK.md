# A break that picks a side when the jet is level with the bomber, at scale 2 (backlog `bomber-scale2-levelbreak`)

Keith, 2026-12-22: "Try that break", after `docs/BOMBER-SCALE2-SPACING.md`.

## What is known before this round

- **The scale-2 rams round** (5001-5032): every ram on the bomber came on the first pass, after the break had fired, with the jet within 1 m of the bomber's centre height (a median -0.7 m), closing at 70-160 m/s.
- **The jet's break** (`brain/dogfightTask.mjs` pursuit): within 300 m, closing faster than 40 m/s, it asks 90 m away from the bomber's centre: up if the jet is above it, down if below. A jet a few tenths of a metre below the centre is sent down, and may barely move off the bomber's line before reaching it.
- **The scale-2 spacing round** (5101-5132):
  - Aim parts cut the jets' collisions with each other (PITCH 8 to 4) but not the rams (7 to 6).
  - PITCH-S2 rammed 7 of 32.
- **The climbing break** (`docs/BOMBER-SCALE4-CLIMBBREAK.md`), at scale 4 with the sharp gains: always climbing brought the rams back, because jets below the centre climbed through it. That was every break tick, at any height.
- Nothing has changed the break only near the centre.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**LEVEL BREAK.** On every tick where both of these hold, the fighter's pilot is given the same target with altitude = its own altitude + the guide's breakClimb (90 m), a climb, whichever side of the centre it is on:
- the pursuit's own break test fires (recomputed as the climbing-break round's);
- the jet is within **3 m** of the bomber's centre height.

On break ticks farther from the centre, and on every other tick, the target is untouched. The rule applies in every attack.

**Three arms**, all the reach round's scale-2 arena (`tools/ship/bomberPitchGainReach.mjs`: head-on LINE-UP-150, scale 2, `regular`, the slide, the jet class, the parts trigger, three fighters, 300 s), with the pitch gain:
- **PITCH-S2**
- **PITCH-S2 LEVEL:** LEVEL BREAK
- **PITCH-S2 SPACED LEVEL:** LEVEL BREAK and the spacing round's aim parts

**The fights.** Fresh seeds 5201-5232 (32, fresh in the bomber line). 96 fights.

**What is recorded:**
- every collision event a jet is in, with what it hit (the scale-2 rounds' record);
- the ticks LEVEL BREAK changed a target.

**Check, not a reading, the scale-2 rounds'.** In each arm, the jet-bomber collision events must equal the bombers rammed, within one. If not, the round is VOID.

**THE READINGS (fixed now), each treatment against PITCH-S2 on the same seeds:**
1. **The rams:** "**THE LEVEL BREAK TAKES OUT THE RAMS**" if bombers rammed are at least 3 fewer. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer. "**NOT SHOWN**" otherwise.
4. **Jets on jets, SPACED LEVEL only:** "**THE JET COLLISIONS FALL**" if its jets in jet-jet collisions are at most half of PITCH-S2's, and at least 4 fewer. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-attack and re-attack rounds;
- jets lost to the gunners;
- jets collided in all.

**Expectations (written first):**

| expectation | LEVEL | SPACED LEVEL |
|---|---|---|
| reading 1, THE LEVEL BREAK TAKES OUT THE RAMS | 40 | 40 |
| reading 2, GUNFIRE STILL WINS | 55 | 50 |
| reading 3, IT COSTS THE KILL | 15 | 20 |
| reading 4, THE JET COLLISIONS FALL | -- | 50 |
| not VOID | 85 | |

The reason, written first:
- The rams came within a metre of the centre. A 3 m band holds them and leaves the break alone elsewhere.
- PITCH-S2 rams only about 4 to 7 of 32, so a fall of 3 is a large share of what is there.
- These are guesses.

**What it will not say.**
- It covers scale 2, `regular` gunners, head-on, the pitch gain, and one band.
- It changes no default.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale2LevelBreak.mjs`. Its output, `brain/rig-results/bomber-scale2-levelbreak.json`, is committed unread, then read once with `--read`.
