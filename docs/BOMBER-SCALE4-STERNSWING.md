# Is the sharp jet's nose swinging astern, and which gain drives it? (backlog `bomber-scale4-sternswing`)

Keith, 2026-12-22: "Register that round", after `docs/BOMBER-SCALE4-STERNNOSE.md`.

## What is known before this round

- **The stern-nose round** (4501-4532), each jet's first attack astern, within the trigger range:
  - STERN SHARP's median absolute pitch error is 0.0403 rad against STERN's 0.0055, around a signed median of -0.0073.
  - It is on the trigger 13% of ticks against 54%.
  - Its gun line is spread both ways around the aim. How often it crosses the aim was not measured.
- **The sharp gains change two numbers of AUTOPILOT_JET_FIGHT** (`brain/autopilotFlight.mjs`):
  - **kAltVs** 0.25 to 1.0: the climb rate asked per metre of height error, clamped at 25 m/s.
  - **kVsPitch** 0.12 to 0.36: the pitch asked per m/s of climb-rate error.
- Which of the two puts the spread in has not been flown.
- The recorders are kept: `tools/ship/bomberScale4Nose.mjs` noseOf, and the tick-by-tick check of `tools/ship/bomberScale4Nose2.mjs`.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Four arms**, all the stern re-run's arena (`tools/ship/bomberScale4Direction.mjs`: the stern start, LINE-UP-150 at scale 4, the slide, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s). The fighters' pilot is decide() on the jet's model with these gains:
- **STERN:** AUTOPILOT_JET_FIGHT (kAltVs 0.25, kVsPitch 0.12)
- **STERN SHARP:** kAltVs 1.0, kVsPitch 0.36 (the sharp gains)
- **STERN ALT:** kAltVs **1.0**, kVsPitch 0.12 (only the height gain sharpened)
- **STERN PITCH:** kAltVs 0.25, kVsPitch **0.36** (only the pitch gain sharpened)

**The fights.** Fresh seeds 4601-4632 (32, fresh in the bomber line). 128 fights.

**What is recorded.**
- **Which ticks.** Each jet's first attack, on every tick where it and the bomber fly, it has rounds, and it is within its own trigger range. noseOf runs before the step.
- **On each tick:** the pitch error and whether the trigger would fire.
- **Crossings.** A crossing is a change of sign of the pitch error between two recorded ticks of the same jet that are one arena tick apart. Each jet's crossing rate is its crossings divided by the seconds spanned by such pairs.

**Check, not a reading, the nose re-run's.** After each step, the arena's own trigger decision (`craft.last.fire || craft.last.held`) must equal the recorder's on at least **99%** of recorded ticks in each arm. If not, the round is VOID.

**THE READINGS (fixed now):**
1. **The swing:** "**IT OSCILLATES**" if both of these hold. "**NOT SHOWN**" otherwise.
   - STERN SHARP's median crossing rate per jet is at least twice STERN's.
   - Its median absolute pitch error is at least twice STERN's.
2. **The height gain:** "**THE HEIGHT GAIN DRIVES IT**" if STERN ALT's median absolute pitch error is at least twice STERN's and STERN PITCH's is not. "**NOT SHOWN**" otherwise.
3. **The pitch gain:** "**THE PITCH GAIN DRIVES IT**" if STERN PITCH's median absolute pitch error is at least twice STERN's and STERN ALT's is not. "**NOT SHOWN**" otherwise.

If both single-gain arms, or neither, reach twice STERN's, readings 2 and 3 are both NOT SHOWN.

**Also reported, per arm:**
- trigger ticks over recorded ticks;
- the median crossing rate;
- the median absolute and signed pitch error;
- bombers shot down;
- jets lost to the gunners.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, IT OSCILLATES | 55 |
| Reading 2, THE HEIGHT GAIN DRIVES IT | 35 |
| Reading 3, THE PITCH GAIN DRIVES IT | 30 |
| Not VOID | 85 |

The reason, written first:
- Each gain alone may be stable, and only the pair may swing. That would leave both readings 2 and 3 unshown, so neither is weighted high.
- These are guesses.

**What it will not say.**
- It covers scale 4, `regular` gunners, the stern start, the first attack and these four gain sets.
- The crossing rate is a count, not a fitted frequency.
- It changes no default.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberScale4SternSwing.mjs`. Its output, `brain/rig-results/bomber-scale4-sternswing.json`, is committed unread, then read once with `--read`.
