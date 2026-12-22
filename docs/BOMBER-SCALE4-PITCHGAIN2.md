# The pitch gain alone, head-on, the re-run (backlog `bomber-scale4-pitchgain2`)

Keith, 2026-12-22: "Register the re-run", after `docs/BOMBER-SCALE4-PITCHGAIN.md`.

## What is known before this round, said plainly

- **The first run's PITCH arm was VOID.** Every bomber came down on the first pass, so no jet left, and the ram round's re-attack checks could not pass. Seed 15 showed it before the round, and I missed it.
- **Seen in the VOID arm** (seeds 4701-4732, not readings):

  | arm | shot down | rammed | first-pass rounds fired / hit | jets lost |
  |---|---|---|---|---|
  | PITCH (kVsPitch 0.36 alone) | 32 | 0 | 2,196 / 1,928 | 0 |
  | BASE | 25 | 7 | 1,496 / 1,414 | 0 |
  | SHARP | 21 | 0 | 116 / 115 | 0 |

- So the expectations below are not blind. It is said here so it is not hidden.
- **The stern re-run** (`docs/BOMBER-SCALE4-STERN.md`) used a check fit for an attack that does not come round again: half the jets fire in their first attack. It passed there.
- **Reading 1 can only be shown if BASE rams at least 6.** BASE has rammed 7 to 14 of 32 across this series.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Three arms**, the first run's (`tools/ship/bomberScale4PitchGain.mjs` armArena, imported; head-on, LINE-UP-150 at scale 4, the slide, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s):
- **BASE:** the fighting gains
- **SHARP:** kAltVs 1.0, kVsPitch 0.36
- **PITCH:** kAltVs 0.25, kVsPitch 0.36

**The fights.** Fresh seeds 4801-4832 (32, fresh in the bomber line). 96 fights.

**Check, not a reading, per treatment arm, the stern re-run's.** At least half of the arm's 96 jets must fire at least one round in their first attack. If not, that arm is VOID.

**THE READINGS (fixed now), each of PITCH and SHARP against BASE on the same seeds:**
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES**" if its first-attack rounds fired are at least half of BASE's. "**NOT SHOWN**" otherwise.
5. **The gunners:** "**THE GUNNERS TAKE THE JETS**" if jets lost to the gunners are at least 12 more than BASE's. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-attack rounds fired and hit;
- re-attack rounds;
- jets that left;
- the median time to the bomber's loss.

**Expectations (written first, after seeing the VOID arm):**

| expectation | weight |
|---|---|
| PITCH: reading 1, IT TAKES OUT THE RAMS | 70 |
| PITCH: reading 2, GUNFIRE STILL WINS | 85 |
| PITCH: reading 3, IT COSTS THE KILL | 10 |
| PITCH: reading 4, THE FIRST PASS FIRES | 85 |
| PITCH: reading 5, THE GUNNERS TAKE THE JETS | 5 |
| No arm VOID | 90 |

The weight on reading 1 is below reading 2's because it also needs BASE to ram at least 6.

**What it will not say.**
- It covers head-on, scale 4, `regular` gunners, and one gain set against BASE and SHARP.
- It does not change the default. That would be a decision after a reading, and it would move every jet-class fight's numbers.

**Cost:** 96 fights, about a minute. The tool will be `tools/ship/bomberScale4PitchGain2.mjs`. Its output, `brain/rig-results/bomber-scale4-pitchgain2.json`, is committed unread, then read once with `--read`.
