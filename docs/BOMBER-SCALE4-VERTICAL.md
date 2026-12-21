# A vertical pass at scale 4 (backlog `bomber-scale4-vertical`)

Keith, 2026-12-21: "Try a vertical break".

## What is known before this round

- `docs/BOMBER-SCALE4-RAMS.md` RESULT (seeds 2901-2932): at scale 4, head-on, with the 150 m/s line-up:
  - BASE brings down all 32 bombers, 19 by gunfire and 13 by rams.
  - Clearing the bomber sideways cost every kill: 0 of 64 shot down. The early break at 600 m took out the rams, the scaled slide took out 4. Both gave up the first-pass window from 650 m inward, where BASE lands about 42 hits a fight.
- The look at seeds 15 and 23 written into that registration: the rams struck 1 m off the centre line, 5-6 m above the centre.
- **The hull is wide and flat:** at scale 4 its seventeen spheres reach from 3.3 m below the bomber's centre to 7.1 m above it, against a 42.4 m span (`physics/mechanics/bomber.mjs`, measured). The arena counts a collision within 8 m (`collisionRange`, GUIDE_JET).
- So a pass over or under needs about 25 m of height where a pass to the side needs about 30 m of width.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**THE RULE, A VERTICAL PASS** (stated with chosen numbers, not fitted). It replaces the slide, in the slide's own window: inside **350 m** of the bomber's centre and closing faster than 40 m/s.
- The jet's commanded **altitude** becomes the bomber's altitude **+25 m (OVER)** or **-25 m (UNDER)**.
- The commanded **heading and airspeed stay the pursuit's**, so the gun stays on the bomber as long as the jet can hold it.
- Inside 300 m the pursuit's own break still turns the jet, as in every arm; the vertical pass overrides only its altitude.
- Everything else is LINE-UP-150's (`tools/ship/bomberReattackLineup150.mjs`).

**Three arms**, all LINE-UP-150 at **scale 4**, HEAD-ON, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s:
- **BASE:** with the slide, as flown before.
- **OVER:** the vertical pass +25 m in place of the slide.
- **UNDER:** the vertical pass -25 m in place of the slide.

**The fights.** Fresh seeds 3001-3032 (32, fresh in the bomber line). 96 fights.

**Checks, not readings, per treatment arm.** If either fails, that arm is VOID.
1. **The re-attack happens:** at least half the jets that leave begin a second attack.
2. **It lines up:** at least half the hand-backs are within 0.1 rad of the reciprocal and 500 m of the line.

**THE READINGS (fixed now), each treatment against BASE on the same seeds**, the scale-4 ram round's:
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 bombers are shot down by gunfire; "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.

**Also reported:** first-pass and re-attack rounds fired and hit, jets lost to the gunners, jets on the ground.

**Expectations (written first):**

| expectation | weight |
|---|---|
| OVER: reading 1, IT TAKES OUT THE RAMS | 55 |
| OVER: reading 2, GUNFIRE STILL WINS | 45 |
| OVER: reading 3, IT COSTS THE KILL | 35 |
| UNDER: reading 1, IT TAKES OUT THE RAMS | 55 |
| UNDER: reading 2, GUNFIRE STILL WINS | 40 |
| UNDER: reading 3, IT COSTS THE KILL | 35 |
| No arm VOID | 80 |

Cautions, written first:
- Whether the jet can change height by 25 m in the 1.5 s the window lasts at these closing speeds is not known.
- Climbing or diving pitches the nose, and the gun with it, off the bomber.

**What it will not say.** It covers head-on, scale 4, `regular` gunners, one clearance, and 300 s.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4Vertical.mjs`. Its output, `brain/rig-results/bomber-scale4-vertical.json`, is committed unread, then read once with `--read`.
