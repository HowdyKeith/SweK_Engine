# The sharp jet held a little above the bomber's centre (backlog `bomber-scale4-high`)

Keith, 2026-12-21: "Register that round", after `docs/BOMBER-SCALE4-LATEBREAK.md`.

## What is known before this round

- **The jet's break** (`brain/dogfightTask.mjs` pursuit, under the jet's guide): within 300 m, closing faster than 40 m/s, it asks 90 m of height away from the bomber: **up if the jet is above its centre, down if below**.
- **SHARP** (the sharp gains):
  - In the window (last 350 m, closing), its jets were below the centre on 63% of ticks, BASE's on 36% (`docs/BOMBER-SCALE4-NOSEDOWN.md`).
  - So the break mostly asks SHARP for a dive.
  - The dive keeps it out of the bomber, and points its gun line a median 0.169 rad low.
- **Window medians:** BASE's jets were a median +1.8 m above the centre, SHARP's -2.8 m.
- **Changing the break did not bring the first pass back with the sharp gains:**
  - Climbing brought the rams back.
  - Starting later brought more back.
  - 30 m instead of 90 m changed nothing, because the climb rate is clamped at 25 m/s.
- **The trigger** fires on the gun line, within one part radius (2-3.3 m at scale 4) of a part. A jet flown level a few metres above the centre must point its nose down a little to fire.
- Nothing with an approach height offset has been flown.

## REGISTERED 2026-12-21, before its code and before any fight is flown

**HIGH +H.** On every tick where all of the following hold, the fighter's pilot is given the same target with **altitude + H**:
- the bomber is flying;
- the jet is within its own trigger range (650 m) of the bomber and closing;
- the pursuit's own break test does **not** fire. It is recomputed from the tick's states, on the craft's guide, with the arena's aim state, as the climbing-break round did.

On break ticks and every other tick the target is untouched, so the break itself is unchanged. The rule applies in every attack.

**Four arms**, all the sharp round's arenas (LINE-UP-150 at scale 4, head-on, gunners FIRING `regular`, the jet class, the parts trigger, three fighters, 300 s):
- **BASE:** the fighting gains
- **SHARP:** the sharp gains
- **SHARP HIGH 4:** the sharp gains, H = **4 m**
- **SHARP HIGH 10:** the sharp gains, H = **10 m**

**The fights.** Fresh seeds 4001-4032 (32, fresh in the bomber line). 128 fights.

**Checks, not readings, per treatment arm, the scale-4 ram round's.** If either fails, that arm is VOID.
1. At least half the jets that leave begin a second attack.
2. At least half the hand-backs line up.

**THE READINGS (fixed now), each of SHARP HIGH 4 and SHARP HIGH 10 against BASE.** These are the climbing-break round's four. SHARP is read the same way for comparison.
1. **The rams:** "**IT TAKES OUT THE RAMS**" if bombers rammed are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
2. **Gunfire:** "**GUNFIRE STILL WINS**" if at least 24 of 32 are shot down. "**NOT SHOWN**" otherwise.
3. **The cost:** "**IT COSTS THE KILL**" if bombers down in all are at least 6 fewer than BASE's. "**NOT SHOWN**" otherwise.
4. **The first pass:** "**THE FIRST PASS FIRES AGAIN**" if its first-pass rounds fired are at least half of BASE's and at least three times SHARP's. "**NOT SHOWN**" otherwise.

**Also reported:**
- first-pass and re-attack rounds fired and hit;
- jets lost to the gunners;
- the ticks HIGH changed a target;
- per arm, the share of break ticks on which the jet was above the bomber's centre (so the break asked a climb).

**Expectations (written first):**

| expectation | weight |
|---|---|
| SHARP HIGH 4: reading 1, IT TAKES OUT THE RAMS | 50 |
| SHARP HIGH 4: reading 2, GUNFIRE STILL WINS | 35 |
| SHARP HIGH 4: reading 3, IT COSTS THE KILL | 40 |
| SHARP HIGH 4: reading 4, THE FIRST PASS FIRES AGAIN | 40 |
| SHARP HIGH 10: reading 1, IT TAKES OUT THE RAMS | 55 |
| SHARP HIGH 10: reading 2, GUNFIRE STILL WINS | 25 |
| SHARP HIGH 10: reading 3, IT COSTS THE KILL | 50 |
| SHARP HIGH 10: reading 4, THE FIRST PASS FIRES AGAIN | 25 |
| No arm VOID | 75 |

The reason, written first. 4 m puts the sharp jet where BASE's sat (a median +1.8 m) with a margin, so the break climbs away from above, not up through the bomber. 10 m clears more but may put the gun line over the parts. These are guesses.

**What it will not say.**
- It covers head-on, scale 4, `regular` gunners, one gain set and two offsets.
- It does not change the pursuit's default aim.

**Cost:** 128 fights, about a minute and a half. The tool will be `tools/ship/bomberScale4High.mjs`. Its output, `brain/rig-results/bomber-scale4-high.json`, is committed unread, then read once with `--read`.

## RESULT, read 2026-12-22 (the record was committed unread, then read once)

**Seen early, said again:** seed 15 (not a round seed) was flown while the tool was written. HIGH 4 rammed (32 hits). HIGH 10 left the bomber flying with 2 hits, and every one of its break ticks was above the centre. That was said in the tools' commit before the round was flown.

| arm | shot down | rammed | hits | first pass: fired / hit | re-attack fired | break ticks above the centre | checks |
|---|---|---|---|---|---|---|---|
| BASE | 19 | 10 | 1,755 | 1,429 / 1,377 | 463 | 2,390 of 3,766 (63%) | -- |
| SHARP | 16 | 2 | 1,584 | 165 / 165 | 1,494 | 2,052 of 7,406 (28%) | both pass |
| SHARP HIGH 4 | **0** | **0** | 627 | 131 / 131 | 496 | 5,236 of 8,832 (59%) | both pass |
| SHARP HIGH 10 | **0** | 4 | 172 | 142 / 140 | 32 | 7,017 of 8,016 (88%) | both pass |

**The readings:**
- **SHARP HIGH 4:**
  - IT TAKES OUT THE RAMS (10 to 0); gunfire NOT SHOWN (0); IT COSTS THE KILL (29 to 0); first pass NOT SHOWN (131).
  - It took out the rams by taking out every kill.
- **SHARP HIGH 10:** IT TAKES OUT THE RAMS (10 to 4); gunfire NOT SHOWN (0); IT COSTS THE KILL (29 to 4); first pass NOT SHOWN (142).
- **SHARP, for comparison:** IT TAKES OUT THE RAMS (10 to 2); gunfire NOT SHOWN (16); IT COSTS THE KILL (29 to 18); first pass NOT SHOWN (165).
- No arm is VOID.

**Expectations:**
- Came true: HIGH 4 readings 1 (weight 50) and 3 (40); HIGH 10 readings 1 (55) and 3 (50); no VOID (75).
- Did not: readings 2 and 4 for both arms (35, 40, 25, 25).
- The readings that came true came true the wrong way: by an arm that no longer brings bombers down.

**What it shows.**
- **The offset did what it was asked:** the share of break ticks above the centre rose from SHARP's 28% to 59% (HIGH 4) and 88% (HIGH 10), so the break climbed away.
- **It took the gun with it:** no bomber in either arm was shot down. The first pass fired no more than SHARP's (131 and 142 rounds against 165), and the re-attacks fell from SHARP's 1,494 rounds to 496 and 32. HIGH applies in every attack, so it ruined the re-attacks that SHARP's kills came from.
- With the sharp gains, a few metres of height decides both things at once. Below the centre, the break dives and the gun points low. Above it, the gun line passes over the parts.
- The pass is not being lost to a loop that is too slow. It is being lost to a gun fixed along the jet's path, which cannot both clear a 10 m hull and point at it from 300 m.

**Not measured, said plainly:**
- An offset applied in the first attack only.
- An offset that ends before the trigger range, so the jet descends onto the aim again.
- A fighter whose gun is not fixed along its path.

The pursuit's default aim is not changed.
