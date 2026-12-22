# Where the sharp jet's gun points from astern (backlog `bomber-scale4-sternnose`)

Keith, 2026-12-22: "Register that round", after `docs/BOMBER-SCALE4-STERNLOSS.md`.

## What is known before this round

- **The stern re-run** (4301-4332): STERN brought down all 32 bombers and lost 11 of 96 jets. STERN SHARP brought down 11 and lost 72.
- **The stern-loss round** (4401-4432):
  - STERN SHARP's median jet spends 5.28 s inside the gunners' 450 m, against STERN's 0.13 s.
  - It sits a median 14.4 m below the bomber's centre, against 6.0 m.
  - Its bearing rate is higher, not lower.
  - Once in reach, both arms' jets last about 5 s.
- **Head-on, in the nose re-run** (3601-3632): SHARP's gun line pointed a median 0.169 rad low in the last 350 m, mostly through its path. The break's dive asked for it.
- **The recorders are kept as they were:**
  - `tools/ship/bomberScale4Nose.mjs` noseOf is the parts trigger's own arithmetic, held to fireControlParts by its gate.
  - `tools/ship/bomberScale4NoseDown.mjs` splitOf splits the pitch error into its path and attitude terms.
  - The tick-by-tick check against the arena's trigger comes from `tools/ship/bomberScale4Nose2.mjs`.
- Nothing about the gun line astern has been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** The arms are the stern re-run's **STERN** and **STERN SHARP** (`tools/ship/bomberScale4Direction.mjs` armArena, imported).

**The fights.** Fresh seeds 4501-4532 (32, fresh in the bomber line). 64 fights.

**What is recorded.**
- **Which ticks.** Each jet's first attack, on every tick where it and the bomber are flying, the jet has rounds, and it is within its own trigger range (the craft's guide, 650 m).
- **On each tick, before the arena steps,** noseOf gives the relative miss, the pitch error (+ = nose high), the yaw error and whether the trigger would fire. splitOf gives the path and attitude terms, and the recorder also takes the height above the bomber's centre.

**Check, not a reading, the nose re-run's.** After each step, the arena's own trigger decision (`craft.last.fire || craft.last.held`) must equal the recorder's on at least **99%** of the recorded ticks in each arm. If not, the round is VOID.

**THE READINGS (fixed now), STERN SHARP against STERN, over the recorded ticks:**
1. **Pitch:** "**THE NOSE IS OFF IN PITCH**" if STERN SHARP's median absolute pitch error is at least twice STERN's and at least twice its own median absolute yaw error. "**NOT SHOWN**" otherwise.
2. **Yaw:** "**THE NOSE IS OFF SIDEWAYS**", the same test with yaw and pitch exchanged. "**NOT SHOWN**" otherwise.
3. **Low:** "**THE NOSE POINTS LOW**" if STERN SHARP's median signed pitch error is at most -0.05 rad and STERN's is above -0.05 rad. "**NOT SHOWN**" otherwise.

**Also reported:**
- trigger ticks over recorded ticks;
- the median smallest relative miss per jet;
- the median path and attitude terms;
- the median height above the bomber's centre;
- the median range.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE NOSE IS OFF IN PITCH | 55 |
| Reading 2, THE NOSE IS OFF SIDEWAYS | 15 |
| Reading 3, THE NOSE POINTS LOW | 40 |
| Not VOID | 85 |

The reason, written first:
- A jet 14 m below the bomber's centre that holds its height looks up at the parts. Its gun line would then point *low* of them only if it flew level beneath, rather than pitching up.
- Head-on, the low gun line came through the path.
- Which way it goes astern is the question, so "low" is weighted below "off in pitch".

**What it will not say.**
- It covers scale 4, `regular` gunners, the stern start, two gain sets and the first attack.
- It names where the gun line is, not why the sharp jet sits low.
- It changes no default.

**Cost:** 64 fights, about a minute. The tool will be `tools/ship/bomberScale4SternNose.mjs`. Its output, `brain/rig-results/bomber-scale4-sternnose.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. STERN SHARP's median absolute pitch error was 0.022 rad against STERN's 0.006, signed about zero, 16.5 m below the bomber. That was said in the tools' commit before the round was flown.

**The check passed:** every one of 8,822 (STERN) and 23,999 (STERN SHARP) recorded ticks agreed with the arena's own trigger decision.

| first attack, within the trigger range | STERN | STERN SHARP |
|---|---|---|
| recorded ticks | 8,822 | 23,999 |
| trigger ticks | 4,783 (**54%**) | 3,067 (**13%**) |
| median absolute pitch error | 0.0055 rad | **0.0403 rad** |
| median absolute yaw error | 0.0015 rad | 0.0034 rad |
| median signed pitch error | -0.0042 | **-0.0073** |
| median path term | -0.020 | -0.034 |
| median attitude term | +0.013 | +0.024 |
| median height above the bomber's centre | -7.0 m | -13.3 m |
| median range | 510 m | 406 m |

**The readings:**
1. **Pitch: THE NOSE IS OFF IN PITCH.** 0.0403 rad is over seven times STERN's and twelve times its own yaw error.
2. **Yaw: NOT SHOWN.**
3. **Low: NOT SHOWN.** The median signed pitch error is -0.0073, nowhere near the -0.05 bar.

**Expectations:**
- Came true: reading 1 (weight 55) and not VOID (85).
- Did not: reading 2 (15) and reading 3 (40).

**What it shows.**
- **Astern, the sharp jet's gun line is off in pitch, but not one way:** a median absolute error of 0.040 rad around a signed median of almost zero.
- So it is pitched sometimes above and sometimes below the parts, and on the trigger only 13% of the time against STERN's 54%.
- That kills slowly. The stern-loss round showed the cost: a jet that does not bring its bomber down sits under the guns.
- It is not the head-on finding repeated. There the gun line was held low by the break's dive. Here it swings both ways.

**Not measured, said plainly:**
- **The swing itself:** how often the nose crosses the aim, and whether the sharp loop is oscillating. A loop with three times the gain on height and pitch, chasing a bomber that moves, would do this. This round shows only the spread, not its period.
- Which of the height loop and the pitch loop drives it.

No default is changed.
