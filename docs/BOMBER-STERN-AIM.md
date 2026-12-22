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
