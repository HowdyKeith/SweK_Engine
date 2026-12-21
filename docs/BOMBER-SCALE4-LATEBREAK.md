# The sharp jet with a later or a smaller break (backlog `bomber-scale4-latebreak`)

Keith, 2026-12-21: "Register that round", after `docs/BOMBER-SCALE4-CLIMBBREAK.md`.

## What is known before this round

- **The jet's break** (`brain/dogfightTask.mjs` pursuit, under the jet class's guide): within **breakRange 300 m** and closing faster than 40 m/s, the pursuit asks **breakClimb 90 m** of height away from the bomber (up if the jet is above its centre, down if below) and a 0.9 rad turn away.
- **SHARP** (kAltVs 1.0, kVsPitch 0.36) keeps the rams out, but its first pass hardly fires:
  - In the last 350 m its gun line points a median 0.169 rad low (`docs/BOMBER-SCALE4-NOSE2.md`).
  - The break asks it for a dive there (`docs/BOMBER-SCALE4-NOSEDOWN.md`).
- **The climbing break** (seeds 3801-3832) asked +90 m on every break tick:
  - The rams came back (SHARP 1, SHARP CLIMB 12, BASE 12).
  - The first pass did not (316 rounds against BASE's 1,309 and SHARP's 235).
  - The dive was what kept the sharp jet clear.
- **The sharp loop's bare step response** (`docs/BOMBER-SCALE4-SHARP.md`): -25 m asked loses 28.7 m in 1.7 s. A head-on pass at scale 4 closes at roughly 300 m/s, so 300 m is about 1 s.
- Nothing with a changed break range or break height has been flown with either gain set.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**Two break changes, each applied to the three fighters' own guide for the whole fight**, with the sharp gains and the slide. Everything else in the guide, and the break's direction rule, is unchanged.
- **LATE:** breakRange **150 m** (was 300). The break still asks 90 m away.
- **SMALL:** breakClimb **30 m** (was 90). The break still starts at 300 m.

**Four arms**, all the sharp round's arenas (LINE-UP-150 at scale 4, head-on, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s):
- **BASE:** the fighting gains (the sharp round's BASE)
- **SHARP:** the sharp gains (the sharp round's SHARP)
- **SHARP LATE:** the sharp gains, LATE
- **SHARP SMALL:** the sharp gains, SMALL

**The fights.** Fresh seeds 3901-3932 (32, fresh in the bomber line). 128 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. At least half the jets that leave begin a second attack.
2. At least half the hand-backs line up.

**THE READINGS (fixed now), each of SHARP LATE and SHARP SMALL against BASE.** These are the climbing-break round's four. SHARP is read the same way for comparison.
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES AGAIN**" if its first-pass rounds fired are at least half of BASE's and at least three times SHARP's. "**NOT SHOWN**" otherwise.

**Also reported:** first-pass and re-attack rounds fired and hit, and jets lost to the gunners.

**Expectations (written first):**

| expectation | weight |
|---|---|
| SHARP LATE: reading 1, IT TAKES OUT THE RAMS | 25 |
| SHARP LATE: reading 2, GUNFIRE STILL WINS | 30 |
| SHARP LATE: reading 3, IT COSTS THE KILL | 40 |
| SHARP LATE: reading 4, THE FIRST PASS FIRES AGAIN | 45 |
| SHARP SMALL: reading 1, IT TAKES OUT THE RAMS | 45 |
| SHARP SMALL: reading 2, GUNFIRE STILL WINS | 35 |
| SHARP SMALL: reading 3, IT COSTS THE KILL | 40 |
| SHARP SMALL: reading 4, THE FIRST PASS FIRES AGAIN | 35 |
| No arm VOID | 75 |

The reason, written first:
- **LATE** leaves the sharp jet aiming until 150 m. That is about half a second before the bomber, so the dive that cleared it may come too late.
- **SMALL** keeps the dive's timing and asks a third of it. The nose should point less low, but 30 m may not clear a hull 10 m tall.
- These are guesses.

**What it will not say.**
- It covers head-on, scale 4, `regular` gunners, one gain set, and one value each for range and height.
- It does not change the pursuit's default break.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberScale4LateBreak.mjs`. Its output, `brain/rig-results/bomber-scale4-latebreak.json`, is committed unread, then read once with `--read`.
