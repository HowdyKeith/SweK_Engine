# Why the sharp first pass does not fire, the re-run (backlog `bomber-scale4-nose2`)

Keith, 2026-12-21: "Register the re-run", after `docs/BOMBER-SCALE4-NOSE.md` came back VOID.

## What is known before this round, said plainly

- **The first run was VOID.** Its check compared the recorder with rounds fired. One- or two-tick triggers bank less than a round, and 19 of SHARP's 20 disagreements were those.
- **Seen in the VOID run's record, while explaining the VOID** (seeds 3501-3532, not a reading):
  - SHARP's median absolute yaw error was 0.78 rad, against BASE's 0.040.
  - Its median absolute pitch error was 0.080, against BASE's 0.063.
  - The window opened at the jets' 650 m trigger range, so those medians include the turn-in.
- That is why the expectations below lean to yaw. It is the reason the re-run is not blind, and it is said here so it is not hidden.
- The recorder, `noseOf`, is unchanged. It is the trigger's own arithmetic, and its gate holds it to `fireControlParts` exactly. The jets' trigger range is 650 m, their own guide's.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** The arms are the sharp round's BASE and SHARP arenas (`tools/ship/bomberScale4Sharp.mjs` armArena, imported).

**The fights.** Fresh seeds 3601-3632 (32, fresh in the bomber line). 64 fights.

**What is recorded.** Each jet's first attack, as before: the line-up wrapper's count is 1, its mode is "attack", both aircraft are flying, the jet has rounds, and the range is within the jet's own trigger range. On each such tick, before the arena steps, the recorder takes `noseOf`: the relative miss, pitch error, yaw error, range, and whether the trigger would fire. It also records whether the jet is closing.

**THE WINDOW, for the readings:** the recorded ticks within **350 m** of the bomber and **closing**. That is the last part of the pass, the same 350 m the scale-4 series used, with the turn-in left out.

**Check, not a reading, changed from the first run.**
- After each tick, the arena's own trigger decision for that jet on that tick is `craft.last.fire || craft.last.held`. It is taken from the same tick-start states, before the friendly hold.
- It must equal the recorder's "would fire" on at least **99%** of the recorded ticks in each arm.
- If not, the round is VOID.

**THE READINGS (fixed now), SHARP against BASE on the same seeds, over the window's ticks:**
1. **Range:** "**IT NEVER GETS IN RANGE**" if SHARP's first attacks with any window tick are fewer than half of BASE's. "**NOT SHOWN**" otherwise.
2. **Pitch:** "**THE NOSE IS OFF IN PITCH**" if SHARP's median absolute pitch error over the window is both at least twice BASE's and at least twice SHARP's own median absolute yaw error. "**NOT SHOWN**" otherwise.
3. **Yaw:** "**THE NOSE IS OFF SIDEWAYS**", the same test with yaw and pitch exchanged. "**NOT SHOWN**" otherwise.

**Also reported:**
- the same medians over every recorded tick, the first run's window, for comparison;
- the median signed pitch and yaw error over the window;
- trigger ticks in the window;
- the median smallest relative miss.

**Expectations (written first, after seeing the VOID run's record):**

| expectation | weight |
|---|---|
| Reading 1, IT NEVER GETS IN RANGE | 5 |
| Reading 2, THE NOSE IS OFF IN PITCH | 20 |
| Reading 3, THE NOSE IS OFF SIDEWAYS | 55 |
| Not VOID | 85 |

**What it will not say.**
- It covers the first attack only, head-on at scale 4, with two gain sets.
- It names where the gun line is, not which loop put it there.
- It changes nothing in the autopilot.

**Cost:** 64 fights, under a minute. The tool will be `tools/ship/bomberScale4Nose2.mjs`. Its output, `brain/rig-results/bomber-scale4-nose2.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-21 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. In its window SHARP's median pitch error was 0.221 rad against BASE's 0.120, and its yaw error 0.022 against 0.026. That went against this registration's lean to yaw, and it was said in the tools' commit before the round was flown.

**The check passed:** every one of the 12,784 (BASE) and 18,488 (SHARP) recorded ticks agreed with the arena's own trigger decision.

| over the window (within 350 m, closing) | BASE | SHARP |
|---|---|---|
| first attacks with a window tick | 85 of 96 | 96 of 96 |
| median absolute pitch error | 0.110 rad | **0.252 rad** |
| median absolute yaw error | 0.018 rad | 0.070 rad |
| median signed pitch error | +0.000 | **-0.169 (nose low)** |
| median signed yaw error | -0.002 | -0.001 |
| trigger ticks | 627 of 4,033 | **126 of 5,196** |
| median smallest relative miss | 0.50 | 1.10 |
| over every recorded tick (the VOID run's window): pitch / yaw | 0.047 / 0.021 | 0.082 / **0.478** |

**The readings:**
1. **Range: NOT SHOWN.** All 96 SHARP first attacks reached the window, against BASE's 85.
2. **Pitch: THE NOSE IS OFF IN PITCH.** SHARP's 0.252 rad is at least twice BASE's 0.110 (needs 0.221) and at least twice its own yaw 0.070 (needs 0.141).
3. **Yaw: NOT SHOWN.**

**Expectations:**
- Came true: reading 2 (weight 20) and not VOID (85).
- Did not: reading 3 (55) and reading 1 (5).
- The lean to yaw came from the VOID run's medians, which were the turn-in. Over every recorded tick SHARP's yaw is still 0.478 rad. Inside the last 350 m it is 0.070.

**What it shows.** In the last 350 m of the first pass, the sharp jet's gun line points **low**: a median of 0.17 rad (about 10 degrees) below the aim solution. Its median smallest miss is 1.1 part radii, just outside the trigger's 1.0, so it fires on 2% of those ticks against BASE's 16%. It gets in range, and it is not yawed off. The sharper height loop flies the pass with the nose down.

**Not measured, said plainly:**
- Which part of the loop pitches the nose down. The pursuit's commanded height, the slide, and the pitch law's own response are candidates; this round names where the gun line is, not why.
- Whether the jet is below the bomber or only pitched down while level with it.
