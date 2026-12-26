# Why the sharp jets are lost astern (backlog `bomber-scale4-sternloss`)

Keith, 2026-12-22: "Register that round", after `docs/BOMBER-SCALE4-STERN.md`.

## What is known before this round

- **The stern re-run** (seeds 4301-4332), from astern at scale 4:
  - STERN (the fighting gains) brought down all 32 bombers by gunfire with no ram, a median 16 s in, and lost 11 of 96 jets.
  - STERN SHARP (kAltVs 1.0, kVsPitch 0.36) brought down 11, a median 18 s in for those, and lost **72 jets**.
  - The direction round's VOID stern arms showed the same: 10 and 73.
- **The gunners** (`physics/mechanics/gunSeats.mjs` handGunner):
  - They shoot within their own maxRange.
  - They act a delay after a target comes inside it.
  - They fit a straight line through noisy measurements of a recent window and lead along that line.
  - A target that moves steadily, with a line of sight that changes slowly, is the easiest to lead.
- **The sharp height loop** holds a commanded height about three times as tightly as the fighting gains.
- Nothing about where the jets sit astern, or for how long, has been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** The arms are the stern re-run's **STERN** and **STERN SHARP** (`tools/ship/bomberScale4Direction.mjs` armArena, imported).

**The fights.** Fresh seeds 4401-4432 (32, fresh in the bomber line). 64 fights.

**What is recorded.**
- **Which ticks.** Each jet's first attack, on every tick where it and the bomber are both flying and it is within **the gunners' reach**. The reach is the arena's own gunners' maxRange, read off the arena's seats when the code is written and stated in the tool. The jet's place is recorded before the arena steps.
- **On each tick:**
  - the range;
  - the height above the bomber's centre;
  - the **bearing rate**: the angular rate of the jet's line of sight as seen from the bomber's centre, in rad/s, from the relative position and velocity.
- **Per jet:** the seconds within reach; whether and when it was destroyed; and the bomber's hits taken while the jet was in reach.

**Check, not a reading.** Every jet the arena reports destroyed by the gunners must have at least one recorded tick within reach, for at least **95%** of such jets in each arm. If not, the round is VOID.

**THE READINGS (fixed now), STERN SHARP against STERN on the same seeds:**
1. **Time:** "**IT STAYS LONGER**" if STERN SHARP's median seconds within reach per jet are at least 1.5 times STERN's. "**NOT SHOWN**" otherwise.
2. **Height:** "**IT SITS IN LINE**" if STERN SHARP's median absolute height offset over the in-reach ticks is at most half of STERN's. "**NOT SHOWN**" otherwise.
3. **Steadiness:** "**IT HOLDS STILL**" if STERN SHARP's median bearing rate over the in-reach ticks is at most half of STERN's. "**NOT SHOWN**" otherwise.

**Also reported:**
- jets destroyed;
- the median seconds from first in reach to destroyed;
- the median range in reach;
- the median signed height offset;
- the bomber's hits per in-reach second.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT STAYS LONGER | 50 |
| Reading 2, IT SITS IN LINE | 35 |
| Reading 3, IT HOLDS STILL | 55 |
| Not VOID | 85 |

The reason, written first:
- A height loop that holds its height tightly gives the gunners a steady line to fit.
- A jet that kills more slowly spends longer in reach.
- These are guesses.

**What it will not say.**
- It covers scale 4, `regular` gunners, the stern start, two gain sets and the first attack.
- It describes where the jets were, not which gunner hit them.
- It changes no default.

**Cost:** 64 fights, about a minute. The tool will be `tools/ship/bomberScale4SternLoss.mjs`. Its output, `brain/rig-results/bomber-scale4-sternloss.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. STERN SHARP lost one jet after 5.0 s in reach, flown 13 m below the bomber's centre. That was said in the tools' commit before the round was flown.

**The gunners' reach,** read off the arena: `regular` names no maxRange, so every seat uses handGunner's default, **450 m** from the bomber's centre, not scaled with the bomber.

**The check passed:** all 10 (STERN) and 79 (STERN SHARP) destroyed jets were recorded in reach.

| over each jet's first attack, in reach | STERN | STERN SHARP |
|---|---|---|
| jets lost (of 96) | 10 | 79 |
| median seconds in reach, per jet | **0.13 s** | **5.28 s** |
| median seconds from first in reach to lost | 4.3 s | 5.5 s |
| median height above the bomber's centre | -6.0 m | **-14.4 m** |
| median absolute height offset | 6.1 m | 15.1 m |
| median bearing rate | 0.0129 rad/s | 0.0207 rad/s |
| median range | 363 m | 302 m |

**The readings:**
1. **Time: IT STAYS LONGER.** 5.28 s against 0.13 s, forty times STERN's.
2. **Height: NOT SHOWN.** STERN SHARP sits further from the bomber's height, not nearer: 15.1 m against 6.1 m.
3. **Steadiness: NOT SHOWN.** Its bearing rate is higher, 0.0207 against 0.0129.

**Expectations:**
- Came true: reading 1 (weight 50) and not VOID (85).
- Did not: reading 2 (35) and reading 3 (55). The sharp jets were neither in line nor steadier.

**What it shows.**
- **The sharp jets are lost by exposure, not by being easy to lead.**
  - Once in reach, a jet in either arm lasts about the same before the gunners take it (4.3 s and 5.5 s).
  - STERN's typical jet is in reach for a tenth of a second, because its bombers come down first: a median 16 s into the fight in the stern re-run.
  - STERN SHARP's jets sit in reach for over five seconds.
- They also sit lower, 14 m below the bomber's centre against 6 m, and closer.
- That fits a sharp jet that does not bring its bomber down quickly, and so stays under the guns. The stern re-run's 11 bombers down against 32 says the same.
- Why the sharp jets sit lower and kill more slowly from astern is not measured. It may be the same low-gun-line effect the head-on rounds found, from below instead of on the pass.

**Not measured, said plainly:**
- Where STERN SHARP's gun line points from astern.
- Which gunner seat takes the jets.
- Whether fighting-gains jets held under the guns as long would be lost as often.

No default is changed.
