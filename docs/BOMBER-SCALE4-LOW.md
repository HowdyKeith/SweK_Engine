# A low approach at scale 4 (backlog `bomber-scale4-low`)

Keith, 2026-12-21: "Try a low approach".

## What is known before this round

- `docs/BOMBER-SCALE4-PASSHEIGHT2.md` RESULT (seeds 3201-3232):
  - In the last 350 m the jet moves only 1 to 6 m vertically, whatever it is asked for. Its vertical speed is 1 to 4 m/s, and it sinks faster than it climbs.
  - It is level with the bomber (dz 0.1 m) when the window opens, because the pursuit aims it there.
  - Every scale-4 ram struck within 4 m of the bomber's centre height.
- **The trigger needs the gun on a part.** At scale 4 every hull part's centre is within 0.6 m of the bomber's centre height, except the fin at 4.3 m, and their radii are 2 to 3.3 m (`physics/mechanics/bomber.mjs`, measured). The trigger fires within one part radius (fireTolerance 1).
  - So a path flown parallel to the bomber and low misses with its gun by the whole offset at every range, and would never fire.
- **The shape this suggests:** fly the long approach low, then let the pursuit aim normally once the firing window opens.
  - The nose then comes up onto the bomber and the gun with it.
  - The path itself, at 1 to 4 m/s, can rise only a few metres in the 2 to 3 s from 650 m to the pass. So it should pass underneath.
  - That is a reading of the last result, not a measurement of this rule.
- The hull reaches 3.3 m below the bomber's centre, and the arena counts a collision within 8 m, so a pass must be more than about 11.3 m low at the closest.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**THE RULE, LOW THEN AIM** (stated with chosen numbers, not fitted). In every ATTACK, first passes and re-attacks alike, while the jet is **farther than 650 m** from the bomber (the trigger's maxRange), its commanded altitude is the bomber's altitude **minus D**.
- Heading and airspeed stay the pursuit's.
- Within 650 m, the pursuit's own target applies unchanged, the break included. So does the slide, which every arm keeps.
- Everything else is LINE-UP-150's at scale 4.

**Three arms**, all LINE-UP-150 at **scale 4**, HEAD-ON, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s:
- **BASE**
- **LOW 20:** D = 20 m
- **LOW 30:** D = 30 m

**The fights.** Fresh seeds 3301-3332 (32, fresh in the bomber line). 96 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. **The re-attack happens:** at least half the jets that leave begin a second attack.
2. **It lines up:** at least half the hand-backs are within 0.1 rad of the reciprocal and 500 m of the line.

**THE READINGS (fixed now), each treatment against BASE on the same seeds, the scale-4 ram round's:**
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 bombers are shot down by gunfire; "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's; "**NOT SHOWN**" otherwise.

**Also reported:** first-pass rounds fired and hit, and re-attack rounds fired, against BASE's.

**Expectations (written first):**

| expectation | weight |
|---|---|
| LOW 20: reading 1, IT TAKES OUT THE RAMS | 50 |
| LOW 20: reading 2, GUNFIRE STILL WINS | 35 |
| LOW 20: reading 3, IT COSTS THE KILL | 40 |
| LOW 30: reading 1, IT TAKES OUT THE RAMS | 60 |
| LOW 30: reading 2, GUNFIRE STILL WINS | 30 |
| LOW 30: reading 3, IT COSTS THE KILL | 45 |
| No arm VOID | 75 |

Cautions, written first:
- Whether the jet gets 20 or 30 m low from a 3,100 m start, at the 3 to 4 m/s it sinks, is itself uncertain: about 7 to 10 s of sinking are needed in about 13 s of approach.
- Whether the gun comes up onto the bomber fast enough inside 650 m is the other unknown.

**What it will not say.** It covers head-on, scale 4, `regular` gunners, two depths, and 300 s.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4Low.mjs`. Its output, `brain/rig-results/bomber-scale4-low.json`, is committed unread, then read once with `--read`.

## RESULT (2026-12-21; `brain/rig-results/bomber-scale4-low.json`, 96 fights, committed unread at `dd0f8c055`, sha256 b19695957f905839..., then read once with `--read`)

**Seen before the read, said plainly:**
- While building the tool, after registering, both depths were flown on seeds 15 and 23 (not round seeds). Both fired no rounds at all, and the bomber survived.
- On seed 15 two jets collided with each other. The gate pins seed 15.
- That early look pointed at the result below.

**Both checks pass in both treatments:** 92 of 96 jets that left re-attacked, all 92 hand-backs lined up.

| arm | bombers shot down | rammed | rounds fired (first pass / re-attacks) | rounds hit | jets flying at the end | jets lost to the gunners |
|---|---|---|---|---|---|---|
| BASE | **17** | **14** | 1345 / 362 | 1606 | 82 | 0 |
| LOW 20 | **0** | **0** | **0 / 0** | **0** | 88 | 0 |
| LOW 30 | **0** | **0** | **0 / 0** | **0** | 86 | 0 |

**LOW 20 and LOW 30 alike:**
- Reading 1, the rams: **IT TAKES OUT THE RAMS** (0 against 14).
- Reading 2, gunfire: **NOT SHOWN** (0 shot down).
- Reading 3, the cost: **IT COSTS THE KILL** (0 down against 31).

**What it shows.**
- **Not one round was fired in 64 fights.** The trigger never once saw the gun within a part radius of a part.
  - The shape this round was built on assumed the nose would come up onto the bomber inside 650 m while the path lagged below. It did not.
  - The same slowness that keeps the path from climbing keeps the nose from pointing.
  - Not measured here (the record holds no heights or gun angles): whether the jets were 20 to 30 m low at 650 m as asked. The pass-height run suggests they would be partway there.
- **The four scale-4 rounds now say one thing.** Every rule that clears the bomber, whether to the side early (the scaled slide, the early break), vertically late (OVER, UNDER) or low early (LOW 20, LOW 30), either leaves the rams in or takes the gun off the bomber.
  - This jet, under this autopilot, cannot change where it is pointing fast enough to fire at a scale-4 bomber and miss it.
  - At scale 4, head-on, it kills by the pressed-home pass that also rams, or not at all.
- **Eight to ten jets per treatment ended neither flying nor lost to the gunners.** Seed 15 showed two jets colliding with each other. How many of these were jet-on-jet collisions is not counted here.

**Against the expectations (written first):**

| expectation | weight | came? |
|---|---|---|
| LOW 20: IT TAKES OUT THE RAMS | 50 | **came** |
| LOW 20: GUNFIRE STILL WINS | 35 | did not (0) |
| LOW 20: IT COSTS THE KILL | 40 | **came** |
| LOW 30: IT TAKES OUT THE RAMS | 60 | **came** |
| LOW 30: GUNFIRE STILL WINS | 30 | did not (0) |
| LOW 30: IT COSTS THE KILL | 45 | **came** |
| No arm VOID | 75 | **came** |

The second caution written first, whether the gun would come up onto the bomber fast enough inside 650 m, is the one that decided it.

**What it does not say.**
- It covers head-on, scale 4, `regular` gunners, two depths and 300 s.
- For `bomber-default-scale` the four rounds together say this: at scale 4 a ram-free head-on kill was not found by any rule that changes only where this jet is steered. The jet's own response (its autopilot's heading and height loops) is the limit, and none of these rounds opened it.
- Scale 2, where the slide does clear the bomber, remains the scale at which the jets win by gunfire.
