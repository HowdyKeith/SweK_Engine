# The jet's aim astern at scale 2 (backlog `bomber-stern-aim`)

Keith, 2026-12-22: "Measure the aim", after `docs/BOMBER-STERN-SCALE2.md`.

## What is known before this round

- **`docs/BOMBER-STERN-SCALE2.md`** (5901-5932), the plain default jet astern, `regular` gunners:
  - At scale 2 its trigger fired 1.8 ticks a second within 450 m, against 25.3 at scale 4. It closed at the same 67 m/s.
  - 12 bombers came down and 54 of 96 jets were lost, against 32 and 1.
- **The parts trigger** (`brain/dogfightTask.mjs` fireControlParts) fires when the gun line's predicted miss of some part is within one part's radius.
  - At scale 2 every part is half its scale-4 size, so the same angular error is twice the relative miss.
- **The recorder:** `tools/ship/bomberScale4Nose.mjs` noseOf is the trigger's own arithmetic, held to fireControlParts by its gate, with the nose re-run's tick-by-tick check.
- The aim astern at scale 2 has not been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Two arms, `tools/ship/bomberDefaultFights.mjs`'s plain fight (the jet default, the stern start, `regular` gunners, three fighters, 300 s):
- **STERN-S2:** scale 2
- **STERN-S4:** scale 4

**The fights.** Fresh seeds 6001-6032 (32, fresh in the bomber line). 64 fights.

**What is recorded,** on every tick where a jet and the bomber fly, the jet has rounds, it is within its own trigger range and closing, before the step. noseOf gives:
- the relative miss (miss over part radius);
- the pitch and yaw errors;
- the **angular error**, the square root of pitch² + yaw²;
- whether the trigger would fire.

**Check, not a reading, the nose re-run's.** After each step, the arena's own trigger decision (`craft.last.fire || craft.last.held`) must equal the recorder's on at least **99%** of recorded ticks in each arm. If not, the round is VOID.

**THE READINGS (fixed now), STERN-S2 against STERN-S4, over the recorded ticks:**
1. **Size:** "**THE PARTS ARE TOO SMALL**" if both of these hold. "**NOT SHOWN**" otherwise.
   - STERN-S2's median angular error is between 0.8 and 1.25 times STERN-S4's, so the aim is about the same.
   - Its median relative miss is at least 1.5 times STERN-S4's.
2. **Aim:** "**THE AIM IS WORSE**" if STERN-S2's median angular error is at least 1.5 times STERN-S4's. "**NOT SHOWN**" otherwise.

**Also reported:**
- the median absolute pitch and yaw errors;
- the median range;
- trigger ticks over recorded ticks.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE PARTS ARE TOO SMALL | 55 |
| Reading 2, THE AIM IS WORSE | 30 |
| Not VOID | 85 |

**What it will not say.**
- It covers the stern start, `regular` gunners, the jet default, scales 2 and 4.
- It does not change the trigger.

**Cost:** 64 fights. The tool will be `tools/ship/bomberSternAim.mjs`. Its output, `brain/rig-results/bomber-stern-aim.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. At scale 2 the angular error was 0.0195 rad, mostly pitch, against 0.0046 at scale 4. That was said in the tools' commit before the round was flown.

**The check passed:** all 21,039 (S2) and 6,839 (S4) recorded ticks agreed with the arena's own trigger decision.

| closing, in trigger range | STERN-S2 | STERN-S4 |
|---|---|---|
| bombers shot down (of 32) | 12 | 32 |
| recorded ticks / trigger ticks | 21,039 / 3,534 (17%) | 6,839 / 5,364 (78%) |
| median angular error | **0.0182 rad** | **0.0043 rad** |
| median absolute pitch error | 0.0178 rad | 0.0034 rad |
| median absolute yaw error | 0.0016 rad | 0.0020 rad |
| median relative miss | 4.3 part radii | 0.69 |
| median range | 381 m | 548 m |

**The readings:**
1. **Size: NOT SHOWN.** The aim is not about the same: 4.2 times worse.
2. **Aim: THE AIM IS WORSE.** 0.0182 rad against 0.0043.

**Expectations:**
- Came true: reading 2 (weight 30); not VOID (85).
- Did not: reading 1 (55). The smaller parts were not the reason.

**What it shows.**
- **Astern at scale 2, the jet's gun line is off in pitch about five times as much as at scale 4:** 0.0178 rad against 0.0034. Its yaw is the same.
- That puts the miss at 4.3 part radii, where the trigger fires at 1. So the trigger fires on 17% of ticks against 78%.
- The parts being half the size would double the relative miss. The pitch error multiplies it by about five more.
- **This is the stern-swing pattern again** (`docs/BOMBER-SCALE4-STERNSWING.md`): there the sharp height gain swung the nose in pitch astern at scale 4. Here the default jet does it at scale 2, where the bomber is slower and lower.
- Why is not measured. A slower target means a smaller closing angle, so a height loop chasing it has more time to swing.

**Not measured, said plainly:**
- Whether the pitch error swings (crossings) or sits to one side.
- Whether the old jet does the same at scale 2.
- Whether a gentler height response astern at scale 2 would fix it.

No default is changed.
