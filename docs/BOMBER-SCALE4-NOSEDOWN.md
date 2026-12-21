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
