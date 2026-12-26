# What the scale-2 stern pitch error is (backlog `bomber-stern-pitch`)

Keith, 2026-12-22: "Find the cause", after `docs/BOMBER-STERN-AIM-OLD.md`.

## What is known before this round

- **Astern at scale 2, on the plain fight,** both the old jet and the default aim about four times worse in pitch than at scale 4 (`docs/BOMBER-STERN-AIM.md`, `-AIM-OLD.md`):
  - the median absolute pitch error is 0.017-0.018 rad against 0.0034;
  - the yaw is the same;
  - so the trigger fires on 16-17% of ticks against 74-78%.
- **At scale 4,** the sharp height gain swung the nose through the aim astern (`docs/BOMBER-SCALE4-STERNSWING.md`). The swing was counted there as sign changes of the pitch error per second (`tools/ship/bomberScale4SternSwing.mjs` crossingsOf).
- Whether the scale-2 error is a swing, a steady offset, or grows as the jet closes has not been measured.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**A diagnostic. NO CHANGE TO THE FIGHT.** Two arms, `tools/ship/bomberDefaultFights.mjs`'s plain fight (the default jet, the stern start, `regular` gunners, three fighters, 300 s):
- **STERN-S2:** scale 2
- **STERN-S4:** scale 4

**The fights.** Fresh seeds 6201-6232 (32, fresh in the bomber line). 64 fights.

**What is recorded,** on every tick where a jet and the bomber fly, the jet has rounds, is in its trigger range and is closing, before the step:
- noseOf's signed pitch error and whether the trigger would fire;
- the range.

Per jet, the crossing rate is crossingsOf's: sign changes between ticks one arena tick apart, per second of such pairs.

**Check, not a reading, the nose re-run's.** At least **99%** of recorded ticks per arm must agree with the arena's own trigger (`craft.last.fire || craft.last.held`). If not, the round is VOID.

**THE READINGS (fixed now), on STERN-S2, with STERN-S4 for comparison:**
1. **A swing:** "**THE NOSE SWINGS**" if both of these hold. "**NOT SHOWN**" otherwise.
   - STERN-S2's median crossing rate per jet is at least twice STERN-S4's, and above 0.2 a second.
   - The size of its median signed pitch error is at most 0.3 times its median absolute pitch error.
2. **An offset:** "**THE NOSE SITS OFF THE AIM**" if the size of STERN-S2's median signed pitch error is at least 0.7 times its median absolute pitch error. "**NOT SHOWN**" otherwise. Which way it sits is reported.
3. **Close in:** "**IT IS WORST CLOSE IN**" if STERN-S2's median absolute pitch error on ticks within 300 m is at least twice that on ticks from 450 m to the trigger range. "**NOT SHOWN**" otherwise.

**Also reported:** the same figures for STERN-S4, the trigger ticks, and the median range.

**Expectations (written first):**

| expectation | weight |
|---|---|
| Reading 1, THE NOSE SWINGS | 35 |
| Reading 2, THE NOSE SITS OFF THE AIM | 40 |
| Reading 3, IT IS WORST CLOSE IN | 50 |
| Not VOID | 85 |

**What it will not say.**
- It describes the error's shape, not which loop makes it.
- It covers the stern start, `regular` gunners and the default jet.

**Cost:** 64 fights. The tool will be `tools/ship/bomberSternPitch.mjs`. Its output, `brain/rig-results/bomber-stern-pitch.json`, is committed unread, then read once with `--read`.

## RESULT (read 2026-12-22)

**Valid.** Every checked tick agrees with the arena's own decision: 18,318 of 18,318 at scale 2 and 7,252 of 7,252 at scale 4. The tools and gate went in as `4178a8a`. The record went in unread as `7e85662`, then I read it once.

| | STERN-S2 | STERN-S4 |
|---|---|---|
| bombers down | 15 of 32 | 32 of 32 |
| closing in-range ticks | 18,318 | 7,252 |
| trigger ticks | 3,503 | 5,140 |
| median crossing rate (per s) | 0 | 0 |
| median signed pitch error (rad) | **+0.0132** (high) | -0.0030 (low) |
| median absolute pitch error (rad) | 0.0134 | 0.0035 |
| within 300 m | **0.1488** | 0.1178 |
| 450 m to trigger range | 0.0062 | 0.0039 |
| median range (m) | 399 | 534 |

**Readings:**
1. **NOT SHOWN.** The nose does not swing: the median jet's nose never crosses the aim at either scale. The "twice scale 4" test is trivial, since both rates are 0, so the 0.2-per-second floor and the share bar are what decided it.
2. **THE NOSE SITS OFF THE AIM, high.** At scale 2 the signed error is 0.98 of the absolute error, so almost every tick has the nose above the aim. At scale 4 it sits slightly low and about a quarter as far off.
3. **IT IS WORST CLOSE IN.** At scale 2 the error within 300 m is 24 times the error beyond 450 m.

**Said plainly:**
- **Reading 3 is not special to scale 2.** Scale 4 shows the same blow-up close in (0.118 against 0.004). This comparison was reported, not registered as a reading. The close-in error looks like what any jet does closing on a target, not the scale-2 fault.
- **What does differ at scale 2:**
  - The jet spends more of its time close: median range 399 m against 534 m.
  - Far out it still sits high: 0.0062 against 0.0039.
  - Fewer of its closing ticks are trigger ticks: 19% against 71%.
- **Seed 15 was seen before the round,** while writing the tool, and is pinned in the gate. It showed the same shape: high, no crossings, worst close in. It is not a round seed.
- **This describes the error's shape, not which loop causes it.** The steady high offset points at something that holds the nose up, such as the altitude or level-band hold working against the aim at scale 2's geometry. That was not tested.
