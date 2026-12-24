# The old jet's aim astern at scale 2 (backlog `bomber-stern-aim-old`)

Keith, 2026-12-22: "Compare the old jet", after `docs/BOMBER-STERN-AIM.md`.

## What is known before this round

- **`docs/BOMBER-STERN-AIM.md`** (6001-6032), the plain default jet astern, `regular` gunners:
  - At scale 2 the gun line's median angular error was 0.0182 rad, almost all pitch, against 0.0043 at scale 4.
  - The trigger fired on 17% of ticks against 78%, and 12 bombers came down against 32.
- **The default** (`docs/BOMBER-JET-DEFAULT.md`) raised kVsPitch from 0.12 to 0.36 and added the level break. `jet: "fighting"` is the old jet.
- At scale 4 astern, kVsPitch 0.36 tightened the gun line (`docs/BOMBER-SCALE4-STERNSWING.md`: 0.0033 against 0.0059). It has not been compared at scale 2.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Three arms, `tools/ship/bomberDefaultFights.mjs`'s plain fight (the stern start, `regular` gunners, three fighters, 300 s):
- **OLD-S2:** scale 2, `jet: "fighting"`
- **NEW-S2:** scale 2, the default
- **NEW-S4:** scale 4, the default (the reference)

**The fights.** Fresh seeds 6101-6132 (32, fresh in the bomber line). 96 fights.

**What is recorded:** the stern aim round's recorder (noseOf on every closing tick in trigger range), and per fight the bomber's fate and the jets lost to the gunners.

**Check, not a reading, the nose re-run's.** At least **99%** of recorded ticks per arm must agree with the arena's own trigger (`craft.last.fire || craft.last.held`). If not, the round is VOID.

**THE READINGS (fixed now):**
1. **The default's part:** "**THE NEW DEFAULT MADE IT WORSE**" if NEW-S2's median angular error is at least 1.5 times OLD-S2's. "**NOT SHOWN**" otherwise.
2. **The old jet:** "**THE OLD JET HAS IT TOO**" if OLD-S2's median angular error is at least twice NEW-S4's. "**NOT SHOWN**" otherwise.

**Also reported:**
- bombers shot down;
- jets lost;
- median absolute pitch and yaw errors;
- relative miss;
- trigger ticks over recorded ticks.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE NEW DEFAULT MADE IT WORSE | 35 |
| Reading 2, THE OLD JET HAS IT TOO | 60 |
| Not VOID | 85 |

**What it will not say.**
- It covers the stern start, `regular` gunners and scale 2, with one scale-4 reference.
- It changes nothing.

**Cost:** 96 fights. The tool will be `tools/ship/bomberSternAimOld.mjs`. Its output, `brain/rig-results/bomber-stern-aim-old.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. The old jet's angular error at scale 2 was 0.0198 rad, the new's 0.0195. That was said in the tools' commit before the round was flown.

**A slip of mine, said plainly:** the tools' commit was pushed with the definition gate red. The stern aim module's new export `flyCond` was not named in its own gate. It is named now, and the gate is green. The round's tools and record are unaffected.

**The check passed:** every recorded tick in all three arms agreed with the arena's own trigger decision.

| arm | shot down (of 32) | jets lost (of 96) | median angular error | median absolute pitch error | median absolute yaw error | relative miss | trigger ticks |
|---|---|---|---|---|---|---|---|
| OLD-S2 | 11 | 67 | **0.0171** | 0.0169 | 0.0015 | 4.0 | 2,999 of 18,711 (16%) |
| NEW-S2 | 15 | 53 | **0.0177** | 0.0173 | 0.0015 | 4.3 | 3,238 of 18,991 (17%) |
| NEW-S4 | 32 | 2 | 0.0044 | 0.0034 | 0.0019 | 0.70 | 4,838 of 6,495 (74%) |

**The readings:**
1. **The default's part: NOT SHOWN.** The new jet aims within 4% of the old: 0.0177 against 0.0171.
2. **The old jet: THE OLD JET HAS IT TOO.** 0.0171 rad, 3.9 times the scale-4 reference.

**Expectations:**
- Came true: reading 2 (weight 60); not VOID (85).
- Did not: reading 1 (35), which was expected not to.

**What it shows.**
- **The scale-2 stern aim problem was there before the default changed.** Both jets aim about four times worse in pitch at scale 2 than at scale 4. Neither the pitch gain nor the level break caused it.
- The new jet does a little better on the outcome: 15 bombers down and 53 jets lost, against 11 and 67.
- The cause lies in the scale-2 stern geometry itself: a bomber at about 43 m/s and 500 m, chased from behind by a 140 m/s jet. It is the same for both jets.

**Not measured, said plainly:**
- Whether the pitch error swings or sits to one side.
- Which part of the geometry drives it: the slow closing, the low height, or the jet's speed.

No default is changed.
