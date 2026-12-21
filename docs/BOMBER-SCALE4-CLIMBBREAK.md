# The sharp jet with a break that always climbs (backlog `bomber-scale4-climbbreak`)

Keith, 2026-12-21: "Register that round", after `docs/BOMBER-SCALE4-NOSEDOWN.md`.

## What is known before this round

- **The sharp-gains round** (seeds 3401-3432):
  - SHARP took out every ram (7 to 0) but cost the kill (32 down to 17).
  - Its first pass fired 133 rounds against BASE's 1,402.
- **The nose re-run** (3601-3632): in the last 350 m, SHARP's gun line is a median 0.169 rad low.
- **The nose-down round** (3701-3732):
  - In that window the pursuit's break asks SHARP for **-90 m** and BASE for **+90 m**.
  - The break (`brain/dogfightTask.mjs` pursuit, under the jet's guide: within 300 m, closing faster than 40 m/s) asks 90 m away from the bomber: **up if the jet is above its centre, down if below**.
  - SHARP's jets were below the centre on 63% of window ticks, BASE's on 36%.
  - The low gun line came mostly from the path (Dpath -0.068, under the -0.08 bar).
- **The scale-4 OVER pass** (`docs/BOMBER-SCALE4-VERTICAL.md`) asked +25 m inside 350 m with the fighting gains. It rammed 26 of 32.
- Nothing with a climbing break has been flown with the sharp gains.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**ALWAYS CLIMB.** On every tick where the pursuit's own break test fires, the fighter's pilot is given the same target with **altitude = the jet's own altitude + 90 m** (the guide's breakClimb), whichever side of the bomber's centre it is on.
- The break test is recomputed from the tick's states, on the craft's guide, with the arena's aim state, before the pilot is called.
- On every other tick the target is untouched.
- The rule applies in every attack, not only the first. The bomber's pilot and the gunners are untouched.

**Three arms**, all the sharp round's arenas (LINE-UP-150 at scale 4, head-on, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s):
- **BASE:** the fighting gains, with the slide (the sharp round's BASE)
- **SHARP:** the sharp gains, with the slide (the sharp round's SHARP)
- **SHARP CLIMB:** the sharp gains, with the slide, and ALWAYS CLIMB

**The fights.** Fresh seeds 3801-3832 (32, fresh in the bomber line). 96 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. At least half the jets that leave begin a second attack.
2. At least half the hand-backs line up.

**THE READINGS (fixed now). SHARP CLIMB against BASE**, with SHARP read the same way for comparison:
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down by gunfire. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES AGAIN**" if SHARP CLIMB's first-pass rounds fired meet both conditions below. "**NOT SHOWN**" otherwise.
   - At least half of BASE's.
   - At least three times SHARP's.

**Also reported:**
- first-pass and re-attack rounds fired and hit;
- jets lost to the gunners;
- the ticks on which ALWAYS CLIMB changed a target.

**Expectations (written first):**

| expectation | weight |
|---|---|
| SHARP CLIMB: reading 1, IT TAKES OUT THE RAMS | 40 |
| SHARP CLIMB: reading 2, GUNFIRE STILL WINS | 35 |
| SHARP CLIMB: reading 3, IT COSTS THE KILL | 45 |
| SHARP CLIMB: reading 4, THE FIRST PASS FIRES AGAIN | 50 |
| No arm VOID | 75 |

A caution, written first. A climbing break with a quick height loop puts the jet's path up through the bomber's height when it starts below. That is the geometry the OVER pass rammed in. Whether 90 m asked at three times the climb rate clears it is unknown.

**What it will not say.**
- It covers head-on, scale 4, `regular` gunners, one gain set and one break rule.
- It does not change the pursuit's default break; that would be a decision after a reading.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4ClimbBreak.mjs`. Its output, `brain/rig-results/bomber-scale4-climbbreak.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-21 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. SHARP CLIMB shot the bomber down (60 hits), its first pass fired 18 rounds, and ALWAYS CLIMB changed 88 targets. That was said in the tools' commit before the round was flown.

| arm | shot down | rammed | down in all | first pass: fired / hit | re-attack fired | targets ALWAYS CLIMB changed | checks |
|---|---|---|---|---|---|---|---|
| BASE | 18 | 12 | 30 | 1,309 / 1,242 | 351 | -- | -- |
| SHARP | 22 | **1** | 23 | 235 / 235 | 1,611 | -- | both pass |
| SHARP CLIMB | 15 | **12** | 27 | 316 / 315 | 967 | 2,458 | both pass |

**The readings:**
- **SHARP CLIMB:**
  - **Rams: NOT SHOWN.** 12, the same as BASE.
  - **Gunfire: NOT SHOWN.** 15 of 32.
  - **The cost: NOT SHOWN.** 27 down against 30; it needed 24 or fewer.
  - **The first pass: NOT SHOWN.** 316 rounds; it needed 655 (half BASE's) and 705 (three times SHARP's).
- **SHARP, for comparison:** IT TAKES OUT THE RAMS (12 to 1); gunfire NOT SHOWN (22); IT COSTS THE KILL (30 to 23); first pass NOT SHOWN.
- No arm is VOID.

**Expectations:**
- Came true: no VOID (weight 75).
- Did not: SHARP CLIMB readings 1 (40), 2 (35), 3 (45) and 4 (50).

**What it shows.**
- The climbing break **brought the rams back** (1 to 12, BASE's own count) and **did not bring the first pass back** (235 to 316 rounds, a quarter of BASE's).
- The registration's caution held. A sharp jet that starts below the bomber and is asked to climb 90 m at three times the climb rate goes up through the bomber's height. That is where the OVER pass rammed.
- So the dive the break asked of SHARP in the nose-down round was **what kept it out of the bomber**. The low gun line is the price of that clearance, not a separate fault.
- Six scale-4 rules now find the same thing: clearing the bomber and firing on the head-on pass have not yet been had together.

**Not measured, said plainly:**
- Whether a break that starts later (inside 300 m) or asks less than 90 m would change this.
- Why SHARP's own numbers moved from the sharp round on fresh seeds (shot down 17 to 22, first pass 133 to 235).

The pursuit's default break is not changed.
