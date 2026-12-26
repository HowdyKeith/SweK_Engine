# The sharp jet high on the first approach only, released before the pass (backlog `bomber-scale4-highfirst`)

Keith, 2026-12-22: "Register that round", after `docs/BOMBER-SCALE4-HIGH.md`.

## What is known before this round

- **The high approach** (seeds 4001-4032) applied +4 m or +10 m whenever the jet was within 650 m, closing, and off the break, in every attack:
  - The break climbed away: 59% and 88% of break ticks were above the centre, against SHARP's 28%.
  - No bomber was shot down in either arm.
  - The first pass fired 131 and 142 rounds (SHARP 165), and the re-attacks fell from SHARP's 1,494 rounds to 496 and 32.
- **SHARP's kills come from its re-attacks:** 1,494 to 1,743 rounds in the last three rounds, against a first pass of 147 to 235.
- **The sharp height loop** asks kAltVs 1.0 times the height error, clamped at 25 m/s. It closes a 10 m error with a time constant of about 1 s.
- **A head-on pass at scale 4 closes at about 300 m/s:**
  - 650 m is about 2.2 s before the bomber, and 1.2 s before the break at 300 m.
  - 450 m is about 0.5 s before the break.
- Nothing with an offset limited to the first attack, or released before the pass, has been flown.

## REGISTERED 2026-12-22, before its code and before any fight is flown

**HIGH FIRST (release R).** On every tick where all of the following hold, the fighter's pilot is given the same target with **altitude + 10 m**:
- the bomber is flying;
- it is the jet's **first attack** (the line-up wrapper's count 1, mode "attack");
- the jet is closing, between **2,000 m** and **R** of the bomber;
- the pursuit's own break test does not fire (recomputed as the high round's).

Inside R, on later attacks, and on every other tick, the target is untouched. The jet arrives high, then is let back down onto the pursuit's aim before the pass.

**Four arms**, all the sharp round's arenas (LINE-UP-150 at scale 4, head-on, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s):
- **BASE:** the fighting gains
- **SHARP:** the sharp gains
- **SHARP FIRST 650:** the sharp gains, released at R = **650 m**
- **SHARP FIRST 450:** the sharp gains, released at R = **450 m**

**The fights.** Fresh seeds 4101-4132 (32, fresh in the bomber line). 128 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. At least half the jets that leave begin a second attack.
2. At least half the hand-backs line up.

**THE READINGS (fixed now), each of SHARP FIRST 650 and SHARP FIRST 450 against BASE.** These are the climbing-break round's four. SHARP is read the same way for comparison.
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES AGAIN**" if its first-pass rounds fired are at least half of BASE's and at least three times SHARP's. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-pass and re-attack rounds fired and hit;
- jets lost to the gunners;
- the ticks HIGH FIRST changed a target;
- per arm, the share of first-attack break ticks flown above the bomber's centre.

**Expectations (written first):**

| expectation | weight |
|---|---|
| SHARP FIRST 650: reading 1, IT TAKES OUT THE RAMS | 45 |
| SHARP FIRST 650: reading 2, GUNFIRE STILL WINS | 35 |
| SHARP FIRST 650: reading 3, IT COSTS THE KILL | 45 |
| SHARP FIRST 650: reading 4, THE FIRST PASS FIRES AGAIN | 35 |
| SHARP FIRST 450: reading 1, IT TAKES OUT THE RAMS | 50 |
| SHARP FIRST 450: reading 2, GUNFIRE STILL WINS | 25 |
| SHARP FIRST 450: reading 3, IT COSTS THE KILL | 50 |
| SHARP FIRST 450: reading 4, THE FIRST PASS FIRES AGAIN | 30 |
| No arm VOID | 75 |

The reason, written first:
- Released at 650 m, the jet has about 1.2 s to come down before the break. With a 1 s time constant it should be about 3 m above its aim when the break starts: perhaps above the centre, with the gun nearer the parts.
- Released at 450 m, it is higher at the break and its gun is further over.
- Keeping the re-attacks untouched should keep SHARP's kills.
- These are guesses.

**What it will not say.**
- It covers head-on, scale 4, `regular` gunners, one gain set, one offset and two release ranges.
- It does not change the pursuit's default aim.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberScale4HighFirst.mjs`. Its output, `brain/rig-results/bomber-scale4-highfirst.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. Both FIRST arms shot the bomber down, every first-attack break tick was above the centre, and the first passes fired 8 and 11 rounds. That was said in the tools' commit before the round was flown.

| arm | shot down | rammed | down in all | first pass: fired / hit | re-attack fired | first-attack break ticks above the centre | checks |
|---|---|---|---|---|---|---|---|
| BASE | 15 | 14 | 29 | 1,258 / 1,224 | 524 | 2,178 of 3,624 (60%) | -- |
| SHARP | 19 | 0 | 19 | 163 / 163 | 1,691 | 1,395 of 4,461 (31%) | both pass |
| SHARP FIRST 650 | 18 | 2 | 20 | 156 / 156 | 1,583 | 3,213 of 4,435 (72%) | both pass |
| SHARP FIRST 450 | 22 | 0 | 22 | 146 / 145 | 1,746 | 3,859 of 4,483 (86%) | both pass |

**The readings:**
- **SHARP FIRST 650:** IT TAKES OUT THE RAMS (14 to 2); gunfire NOT SHOWN (18); IT COSTS THE KILL (29 to 20); first pass NOT SHOWN (156).
- **SHARP FIRST 450:** IT TAKES OUT THE RAMS (14 to 0); gunfire NOT SHOWN (22); IT COSTS THE KILL (29 to 22); first pass NOT SHOWN (146).
- **SHARP, for comparison:** IT TAKES OUT THE RAMS (14 to 0); gunfire NOT SHOWN (19); IT COSTS THE KILL (29 to 19); first pass NOT SHOWN (163).
- No arm is VOID.

**Expectations:**
- Came true: readings 1 and 3 for both arms (weights 45, 45, 50, 50); no VOID (75).
- Did not: readings 2 and 4 for both arms (35, 35, 25, 30).

**What it shows.**
- **Keeping the re-attacks untouched kept SHARP's kills:** 18 and 22 shot down against SHARP's 19, with re-attacks of 1,583 and 1,746 rounds against 1,691. The high round's collapse came from its offset running through the re-attacks.
- **The jet did arrive above the centre:** 72% and 86% of first-attack break ticks, against SHARP's 31%. So the break climbed away, and the rams stayed out.
- **The first pass still did not fire:** 156 and 146 rounds against SHARP's 163, an eighth of BASE's. Arriving high and descending onto the aim, then climbing away at the break, leaves no stretch where the fixed gun points at a part.
- The FIRST arms are SHARP again, with the break flown upward instead of down. Neither direction of the break gives the sharp first pass its gun.

**The scale-4 head-on series, as it stands (ten rounds):**
- Every rule that keeps a sharp-gains jet out of the bomber fires a first pass of about 130 to 320 rounds, against BASE's 1,250 to 1,430.
- Its kills come from the re-attacks.
- Unless the gun can point somewhere the path does not go, the head-on first pass and the clearance look like one trade.

**Not measured, said plainly:**
- A fighter with a gun that is not fixed along its path.
- A first attack that is not head-on.
- The fighting gains with any of these approach rules.

The pursuit's default aim is not changed.
