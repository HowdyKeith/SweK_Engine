# The pitch gain alone, head-on at scale 4 (backlog `bomber-scale4-pitchgain`)

Keith, 2026-12-22: "Register that round", after `docs/BOMBER-SCALE4-STERNSWING.md`.

## What is known before this round

- **The stern-swing round** (4601-4632), astern:
  - kAltVs 1.0 alone (ALT) carries all of the sharp loop's stern trouble: spread 0.0463 rad, 10 bombers down, 77 jets lost.
  - kVsPitch 0.36 alone (PITCH) beats the fighting gains: spread 0.0033 rad, on the trigger 75% of ticks, 32 down, 1 jet lost against 9.
- **Head-on, the sharp gains (both changes)** take out the rams. Its first pass then hardly fires:
  - The break's dive points the gun line low (`docs/BOMBER-SCALE4-NOSEDOWN.md`).
  - Its kills come from the re-attacks.
  - BASE (the fighting gains) fires its first pass and rams 7 to 14 of 32.
- **The bare step responses** (`docs/BOMBER-SCALE4-SHARP.md`) were measured for kAltVs 1.0 alone and with kVsPitch 0.36. They were not measured for kVsPitch 0.36 alone.
- Neither single gain has been flown head-on.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**Four arms**, all the sharp round's head-on arena (LINE-UP-150 at scale 4, the slide, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s). The fighters' pilot is decide() on the jet's model with:
- **BASE:** the fighting gains (the sharp round's BASE)
- **SHARP:** kAltVs 1.0, kVsPitch 0.36 (the sharp round's SHARP)
- **PITCH:** kAltVs 0.25, kVsPitch **0.36**
- **ALT:** kAltVs **1.0**, kVsPitch 0.12

**The fights.** Fresh seeds 4701-4732 (32, fresh in the bomber line). 128 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. At least half the jets that leave begin a second attack.
2. At least half the hand-backs line up.

**THE READINGS (fixed now), each of PITCH and ALT against BASE.** These are the climbing-break round's four. SHARP is read the same way for comparison.
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES AGAIN**" if its first-pass rounds fired are at least half of BASE's and at least three times SHARP's. "**NOT SHOWN**" otherwise.

**Also reported:** first-pass and re-attack rounds fired and hit, and jets lost to the gunners.

**Expectations (written first):**

| expectation | weight |
|---|---|
| PITCH: reading 1, IT TAKES OUT THE RAMS | 25 |
| PITCH: reading 2, GUNFIRE STILL WINS | 45 |
| PITCH: reading 3, IT COSTS THE KILL | 20 |
| PITCH: reading 4, THE FIRST PASS FIRES AGAIN | 55 |
| ALT: reading 1, IT TAKES OUT THE RAMS | 70 |
| ALT: reading 2, GUNFIRE STILL WINS | 15 |
| ALT: reading 3, IT COSTS THE KILL | 65 |
| ALT: reading 4, THE FIRST PASS FIRES AGAIN | 10 |
| No arm VOID | 75 |

The reason, written first:
- PITCH keeps the fighting loop's slow height response, so it should fly a pass like BASE's: it fires, and it rams.
- ALT has the height response that cleared the bomber in SHARP.
- If PITCH keeps BASE's first pass and BASE's rams, the head-on trade is not one this gain changes.
- These are guesses.

**What it will not say.**
- It covers head-on, scale 4, `regular` gunners, and these four gain sets.
- It changes no default.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberScale4PitchGain.mjs`. Its output, `brain/rig-results/bomber-scale4-pitchgain.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again, with a miss of my own:**
- Seed 15 (not a round seed) was flown while the tool was written. PITCH shot the bomber down on its first pass with no ram, and ALT fired 2 rounds. That was said in the tools' commit.
- **What I did not see, though seed 15 showed it,** was that none of PITCH's jets made a second attack. So the ram round's re-attack checks could fail in this arm, as they did for the stern arms in `docs/BOMBER-SCALE4-DIRECTION.md`.
- I should have caught it before the round was flown. The registration was not changed, and the round is read as registered.

| arm (kAltVs, kVsPitch) | shot down | rammed | first pass: fired / hit | re-attack fired | jets that left | jets lost | checks |
|---|---|---|---|---|---|---|---|
| BASE (0.25, 0.12) | 25 | 7 | 1,496 / 1,414 | 480 | 45 | 0 | -- |
| SHARP (1.0, 0.36) | 21 | 0 | 116 / 115 | 1,699 | 94 | 0 | both pass |
| PITCH (0.25, **0.36**) | **32** | **0** | **2,196 / 1,928** | 0 | **0** | **0** | **fail: VOID** |
| ALT (**1.0**, 0.12) | 0 | 7 | 389 / 385 | 0 | 71 | 0 | both pass |

**PITCH is VOID.** Every bomber came down on the first pass, so no jet ever left and the re-attack checks could not pass.

**The readings:**
- **ALT:** rams NOT SHOWN (7, as BASE); gunfire NOT SHOWN (0); IT COSTS THE KILL (32 to 7); first pass NOT SHOWN (389).
- **SHARP, for comparison:** IT TAKES OUT THE RAMS (7 to 0); gunfire NOT SHOWN (21); IT COSTS THE KILL (32 to 21); first pass NOT SHOWN (116).
- **PITCH:** VOID.

**Expectations:**
- Came true: ALT reading 3 (weight 65).
- Did not: ALT readings 1 (70), 2 (15) and 4 (10); no VOID (75).
- PITCH's are unread.

**Seen in the VOID arm, said plainly and not readings:**
- **PITCH, head-on, brought down all 32 bombers by gunfire on the first pass, with no ram and no jet lost.**
- It fired 2,196 first-pass rounds and hit with 1,928, against BASE's 1,496 and 1,414.
- With the stern re-run's STERN, and with STERN PITCH in the stern-swing round (32 down, 1 jet lost), that is the third arm to show all kills and no rams. It cannot be counted here.

**What it shows.**
- **ALT, the height gain alone, ruins the head-on pass:** no bomber shot down and 7 rams, the same as BASE.
- So the sharp loop's head-on clearance did not come from the height gain alone. With both gains, SHARP kept the rams out and its kills came from re-attacks.
- **PITCH's numbers, if a re-run reads them, would answer this series.** A sharper pitch loop on the fighting height loop flies a head-on pass that fires and does not ram.

**What a re-run needs, registered first on fresh seeds:** the stern re-run's check (half the jets fire on their first attack), which fits an arm that never needs to come round again.
