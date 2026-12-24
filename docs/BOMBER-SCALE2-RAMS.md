# What the scale-2 rams are (backlog `bomber-scale2-rams`)

Keith, 2026-12-22: "Study scale-2 rams", after `docs/BOMBER-PITCHGAIN-REACH.md`.

## What is known before this round

- **The pitch-gain reach round** (4901-4932), head-on LINE-UP-150, at scale 2 with `regular` gunners:
  - BASE brought down 24 bombers by gunfire and rammed 5, with 15 jets ending "collided".
  - PITCH brought down 26 and rammed 5, with 13 jets collided, a median 16 s in.
  - At scales 3 and 4, PITCH rammed none.
- **The arena reports a collision** as an event with the craft and what it hit (`brain/dogfightArena.mjs` events, type "collision", `with`). A jet can collide with the bomber or with another jet. More jets collided (13) than bombers were rammed (5).
- **The jet's break** (the pursuit, under the jet's guide): within 300 m, closing faster than 40 m/s, 90 m of height away from the bomber. At scale 2 the bomber spans about 21 m.
- **The line-up wrapper** counts attacks; the first is 1. Re-attacks are flown head-on along the bomber's reciprocal.
- Nothing about the scale-2 collisions has been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** The arms are the reach round's **BASE-S2** and **PITCH-S2** (`tools/ship/bomberPitchGainReach.mjs` armArena, imported).

**The fights.** Fresh seeds 5001-5032 (32, fresh in the bomber line). 64 fights.

**What is recorded, for every collision event a jet is in:**
- what it hit: the bomber, or another jet;
- the jet's attack number and mode at the tick before;
- **whether the pursuit's own break test fired for that jet** on any tick of the same attack before the collision. It is recomputed each tick from the tick-start states, on the craft's guide, as the climbing-break round did.
- at the tick before: the range, the closing speed, and the height above the bomber's centre.

**Check, not a reading.** In each arm, the jet-bomber collision events recorded must equal the bombers the arena reports rammed, to within one either way, summed over the arm. If not, the round is VOID.

**THE READINGS (fixed now), on PITCH-S2:**
1. **Jets on jets:** "**THE JETS HIT EACH OTHER**" if the jets in jet-jet collisions are at least as many as the jets in jet-bomber collisions. "**NOT SHOWN**" otherwise.
2. **When:** "**THE RAMS COME ON THE RE-ATTACK**" if at least half of the jet-bomber collisions come in an attack after the first. "**NOT SHOWN**" otherwise.
3. **The break:** "**THE BREAK HAD FIRED**" if at least half of the jet-bomber collisions come after the break test fired in that attack. "**NOT SHOWN**" otherwise.

BASE-S2 is reported the same way for comparison.

**Also reported:** the median closing speed and height above the bomber's centre at the tick before a jet-bomber collision, per arm.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE JETS HIT EACH OTHER | 50 |
| Reading 2, THE RAMS COME ON THE RE-ATTACK | 45 |
| Reading 3, THE BREAK HAD FIRED | 40 |
| Not VOID | 80 |

**What it will not say.**
- It covers scale 2, `regular` gunners, head-on, two gain sets.
- It says when and where the collisions happen, not how to remove them.
- It changes no default.

**Cost:** 64 fights, about a minute. The tool will be `tools/ship/bomberScale2Rams.mjs`. Its output, `brain/rig-results/bomber-scale2-rams.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seeds 15 and 11 (not round seeds) were flown while the tool was written. There was no collision on 15. On 11, two PITCH jets hit each other while extending, after a break in their first attack. That was said in the tools' commit before the round was flown.

**The check passed:** 4 jet-bomber collisions against 4 bombers rammed, in each arm.

| | BASE-S2 | PITCH-S2 |
|---|---|---|
| bombers rammed | 4 | 4 |
| jets in jet-bomber collisions | 4 | 4 |
| jets in jet-jet collisions | **8** (4 pairs) | **8** (4 pairs) |
| jet-jet, by mode | attack 6, line-up 2 | attack 4, line-up 2, extend 2 |
| jet-bomber rams on a re-attack | 0 of 4 | 0 of 4 |
| jet-bomber rams after the break fired in that attack | **4 of 4** | **4 of 4** |
| median closing speed at the tick before a ram | 134 m/s | 118 m/s |
| median height above the bomber's centre then | -0.8 m | -0.7 m |

**The readings (PITCH-S2):**
1. **Jets on jets: THE JETS HIT EACH OTHER.** 8 jets in jet-jet collisions against 4 in rams.
2. **When: NOT SHOWN.** Every ram came on the first attack.
3. **The break: THE BREAK HAD FIRED.** In every ram, the break had fired in that attack before the collision.

BASE-S2 reads the same way on all three.

**Expectations:**
- Came true: reading 1 (weight 50), reading 3 (40), not VOID (85).
- Did not: reading 2 (45).

**What it shows.**
- **Two thirds of the scale-2 collisions are the jets hitting each other.** Three fighters fly the same head-on attack and line-up at a bomber half the size, and they meet. That happens in both gain sets alike, which is why the pitch gain does not change them.
- **The rams on the bomber come on the first pass, through a break that had fired.** At the tick before, each jet was within 1 m of the bomber's centre height, closing at 70-160 m/s.
- The break sends a jet 90 m *away* from the centre, up or down by which side it is on. A jet within a metre of the centre is on neither side by much, so it may not have moved off the bomber's line before reaching it. That is read off the numbers above and the code, not measured.

**Not measured, said plainly:**
- Whether spacing the three jets (their aim points, or their timing) removes the jet-jet collisions at scale 2. `docs/BOMBER-FIGHTER-SPACING.md` found aiming the fighters at different parts cut collisions from 12 to 4 of 48 at scale 2 with trainers.
- Whether a break that picks a side when the jet is level with the centre removes the four rams.

No default is changed.
