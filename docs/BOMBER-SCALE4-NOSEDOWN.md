# What points the sharp nose low (backlog `bomber-scale4-nosedown`)

Keith, 2026-12-21: "Register that round", after `docs/BOMBER-SCALE4-NOSE2.md`.

## What is known before this round

- **The nose re-run** (seeds 3601-3632), over the last 350 m of each jet's first attack while closing:
  - SHARP's gun line is a median **0.169 rad low** of the parts trigger's aim solution. BASE's is level.
  - SHARP's absolute pitch error is 0.252 rad against BASE's 0.110. Its yaw error is 0.070.
  - SHARP fires on 2% of those ticks, against 16%.
- **The gun line's elevation splits exactly in two:**
  - **The path term:** the jet's velocity elevation minus the aim solution's elevation. Is the jet flying a line below the target?
  - **The attitude term:** the gun line's elevation minus the velocity's elevation. That is the angle of attack and the gun's boresight. Is the nose lower than the path?
  - Their sum is the pitch error the re-run measured.
- **The arena records the pursuit's target** for each craft on each tick (`craft.last.target`, from the tick-start states). The pilot wrappers see it.
- Nothing about the split has been flown or looked at.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** The arms are the sharp round's **BASE** and **SHARP** arenas (`tools/ship/bomberScale4Sharp.mjs` armArena).

**The fights.** Fresh seeds 3701-3732 (32, fresh in the bomber line). 64 fights.

**What is recorded.** The re-run's recorder and window, unchanged: `tools/ship/bomberScale4Nose.mjs` noseOf, on each jet's first attack, in the window within **350 m** and **closing**. On each window tick, before the arena steps, it records:
- the pitch error, as the re-run did;
- **the path term**, as defined above;
- **the attitude term**, the pitch error minus the path term;
- **the height above the bomber's centre**;
- **the climb rate**;
- after the step, **the height asked**: the arena's `craft.last.target.altitude` minus the jet's altitude.

**Check, not a reading, the re-run's.** After each step, the arena's own trigger decision (`craft.last.fire || craft.last.held`) must equal the recorder's on at least **99%** of the recorded ticks in each arm. If not, the round is VOID.

**THE READINGS (fixed now).** Each compares SHARP's median over the window with BASE's: Dpath is SHARP's median path term minus BASE's, and Datt the same for the attitude term.
1. **The path:** "**THE PATH POINTS LOW**" if Dpath is at most -0.08 rad and its size is at least twice Datt's. "**NOT SHOWN**" otherwise.
2. **The attitude:** "**THE NOSE SITS BELOW THE PATH**" if Datt is at most -0.08 rad and its size is at least twice Dpath's. "**NOT SHOWN**" otherwise.
3. **The ask:** "**IT IS ASKED TO DESCEND**" if both of these hold. "**NOT SHOWN**" otherwise.
   - SHARP's median height asked is at most -10 m.
   - BASE's is above -10 m.

**Also reported:** the median signed pitch error, path term, attitude term, height above the bomber, climb rate and height asked, per arm.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE PATH POINTS LOW | 45 |
| Reading 2, THE NOSE SITS BELOW THE PATH | 25 |
| Reading 3, IT IS ASKED TO DESCEND | 35 |
| Not VOID | 90 |

The reason for leaning to the path, written first: the sharper loop turns a height error into three times the climb rate, so the jet's path follows whatever height it is asked. The attitude term moves only with the angle of attack, which a pass at about 170 m/s changes little. This is a guess.

**What it will not say.**
- It covers the first attack only, with two gain sets.
- If the jet is asked to descend, it does not say why the pursuit asks.
- It changes nothing in the autopilot.

**Cost:** 64 fights, under a minute. The tool will be `tools/ship/bomberScale4NoseDown.mjs`. Its output, `brain/rig-results/bomber-scale4-nosedown.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-21 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. It gave Dpath -0.127 and Datt -0.025, and SHARP was asked -90 m where BASE was asked +90 m. That was said in the tools' commit before the round was flown.

**The check passed:** all 11,851 (BASE) and 18,741 (SHARP) recorded ticks agreed with the arena's own trigger decision.

| median over the window (within 350 m, closing) | BASE | SHARP |
|---|---|---|
| pitch error | +0.020 rad | -0.107 rad |
| path term | -0.001 rad | **-0.069 rad** |
| attitude term | +0.023 rad | +0.004 rad |
| height above the bomber's centre | +1.8 m | -2.8 m |
| climb rate | -0.5 m/s | -6.3 m/s |
| height asked | **+90 m** | **-90 m** |

Dpath is -0.068 and Datt is -0.020.

**The readings:**
1. **The path: NOT SHOWN.** Dpath -0.068 misses the -0.08 bar, though it is 3.5 times Datt.
2. **The attitude: NOT SHOWN.**
3. **The ask: IT IS ASKED TO DESCEND.** SHARP's median height asked is -90 m; BASE's is +90 m.

**Expectations:**
- Came true: reading 3 (weight 35) and not VOID (90).
- Did not: reading 1 (45), which was close, and reading 2 (25).

**Why the ask is exactly 90 m, explained after the read (read off the code and the record, not a reading):**
- The pursuit's break (`brain/dogfightTask.mjs` pursuit) applies under the jet's own guide: within **300 m** and closing faster than **40 m/s**.
- It asks for **90 m** of height *away* from the bomber: **up if the jet is above the bomber's centre, down if it is below**.
- In the window, BASE's jets were above the centre on 2,565 of 4,027 ticks. SHARP's were above on only 1,942 of 5,214.
- So the break asked SHARP for a dive on 2,867 ticks (BASE 1,194), and the sharper loop flies that dive at about 6 m/s.
- A few metres either side of the bomber's centre decides which way the jet is sent. The sharp loop, holding the aim height tightly, more often ends up just below it.

**What it shows.** The low gun line comes mostly from the path, not the attitude (Dpath is 3.5 times Datt), though under the registered bar. The path follows the break's ask, and the ask is a dive because the sharp jet arrives a few metres low.

**Not measured, said plainly:**
- Whether a break that always climbs, or one that starts later, would let the sharp first pass fire.
- An always-climbing break is a change to the fight, and the scale-4 OVER pass rammed often with the fighting gains.
