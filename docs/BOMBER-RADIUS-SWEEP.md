# Which hit-sphere radius factor wins the scale-2 beam without a one-sided fight (backlog `bomber-radius-sweep`)

Keith, 2026-12-22: "lets do the next round", after `docs/BOMBER-SPHERES-REACH.md` ("Not yet" to the 1.5x default).

## What is known before this round

- **In the default scale-2 fight, radii x 1.5 win the jets' beam** (`docs/BOMBER-BEAM-SPHERES.md`, `-REACH.md`):
  - beam 2-3 -> 29-31 of 32 down;
  - from behind and head-on a few more go down too;
  - over the three starts about 90 of 96 bombers go down, against 50-55;
  - the trainers' outcomes do not change.
- **Only 1.0 and 1.5 have been flown.** Whether a smaller factor wins the beam while the bomber still survives sometimes is not known.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**No code change.** Twelve arms: the jets' fight at scale 2 as it is (the jet default, `regular` gunners, three fighters, 300 s), built as `tools/ship/bomberBeamSpheres.mjs` builds it.
- **Starts:** `beam`, `stern` and `head-on`.
- **Radius factors** (`bomberRadiusScale`): **1.0** (as it is), **1.15**, **1.3** and **1.5**.

**The fights.** Fresh seeds 7601-7632 (32, fresh in the bomber line). 384 fights.

**What is recorded, per fight:** the bomber's end, and each jet's end. The height round's unflyable-arm rule applies.

**"Wins the beam"** means at least 16 of the beam's 32 bombers down.

**THE READINGS (fixed now):**
1. **1.3:** "**1.3 WINS THE BEAM**" if the beam at 1.3 downs at least 16. "**NOT SHOWN**" otherwise.
2. **1.15:** "**1.15 WINS THE BEAM**" if the beam at 1.15 downs at least 16. "**NOT SHOWN**" otherwise.
3. **Steady:** "**THE BEAM GROWS WITH THE RADIUS**" if the beam's bombers down at each factor are at least those at the factor below, minus 2. "**NOT SHOWN**" otherwise.
4. **Balance:** "**A BALANCED FACTOR EXISTS**" if both of these hold. "**NOT SHOWN**" otherwise.
   - Some factor wins the beam. Take the smallest of 1.15, 1.3 and 1.5 that does.
   - At that factor at least 10 of the 96 bombers survive over the three starts.

**What the readings mean for the default (written now):** if reading 4 is shown, the factor it names is a candidate for the scale-2 default that wins the beam and keeps the fight from being one-sided. Choosing it is Keith's call.

**Also reported, per arm:**
- bombers down and their ends;
- jets lost, by how.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, 1.3 WINS THE BEAM | 65 |
| Reading 2, 1.15 WINS THE BEAM | 35 |
| Reading 3, THE BEAM GROWS WITH THE RADIUS | 80 |
| Reading 4, A BALANCED FACTOR EXISTS | 45 |
| No arm unflyable | 90 |

**What it will not say.**
- It does not fly trainers (their outcomes did not move at 1.5), the page's line-up, or other gunner settings.
- "Balanced" here is a count of surviving bombers. It is not a judgement of how the fight feels.

**Cost:** 384 fights. The tool will be `tools/ship/bomberRadiusSweep.mjs`. Its output, `brain/rig-results/bomber-radius-sweep.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid, and no arm was unflyable.** The tools and gate went in as `727af73`. The record went in unread as `0e2796d`, then I read it once.

| radius factor | beam: down / jets lost | stern: down / jets lost | head-on: down / jets lost | bombers down (of 96) | bombers surviving | jets lost (of 288) |
|---|---|---|---|---|---|---|
| 1.0 (as it is) | 2 / 91 | 28 / 17 | 22 / 62 | 52 | 44 | 170 |
| **1.15** | **20 / 44** | 30 / 14 | 24 / 48 | 74 | **22** | 106 |
| 1.3 | 25 / 31 | 31 / 7 | 26 / 25 | 82 | 14 | 63 |
| 1.5 | 29 / 25 | 32 / 4 | 27 / 17 | 88 | 8 | 46 |

**Readings:**
1. **1.3 WINS THE BEAM:** 25 of 32.
2. **1.15 WINS THE BEAM:** 20 of 32.
3. **THE BEAM GROWS WITH THE RADIUS:** 2, 20, 25, 29.
4. **A BALANCED FACTOR EXISTS (1.15).** 1.15 is the smallest factor tried that wins the beam, and 22 of the 96 bombers survive at it, over the 10 needed.

**What it means for the default (as written before the round):** 1.15 is a candidate for the scale-2 default. It wins the jets' beam (2 -> 20 of 32) and keeps the fight two-sided: 22 bombers survive over the three starts, against 8 at 1.5. Choosing it is Keith's call. Nothing has changed in the default.

**Said plainly:**
- **Most of the beam's gain comes in the first step:** 1.0 -> 1.15 takes the beam from 2 to 20. After that each step adds less.
- **At 1.15 the jets still lose a lot of aircraft:** 106 of 288 over the three starts, against 170 at 1.0 and 46 at 1.5. Their win is not cheap at 1.15.
- **"Balanced" is a count of surviving bombers,** as registered. It is not a judgement of how the fight feels.
- **Not flown at 1.15:** the trainers (no outcome moved at 1.5), the page's line-up, other gunner settings and other scales.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It is not a round seed.
