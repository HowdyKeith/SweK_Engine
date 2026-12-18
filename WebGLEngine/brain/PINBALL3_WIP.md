# Pinball round 3: where do the trained brain's points come from, its flipping or its launch? (registration)

**Registered 2026-12-16, before any code of this round exists.** Stage 1 of the backlog row `swek-brains-play-pinball`,
round 3. Keith asked for it.

**Seen before this was written:** round 2 (`brain/PINBALL2_WIP.md` section 8). On round 2's table (the shooter lane fixed),
its champion, brain 7, could not be told from SCRIPTED on seconds alive and scored more points, 136 balls to 60 on audit
balls 910001 to 910200 (mean 1422 against 945). The two players differ in two ways: how they flip, and how they launch.
SCRIPTED launches at 0.5. Brain 7 launches at 0.079, and on 78 of its 200 balls that launch fell back and the table
relaunched at full strength. Read after seeing the scores, those 78 balls averaged more points than the rest. So the points
lead may be the flipping, the launch, or both. Nothing is trained in this round.

## 1. The table and the players
Round 2's table (`brain/pinball/pinballTable2.mjs`), unchanged. Brain 7's weights from `brain/pinball2Round.jsonl`, unchanged.
Each ball is played by one way of flipping and one plunger strength:
* **BB**: brain 7's flipping and brain 7's launch. This is round 2's champion, played exactly as round 2 played it.
* **SS**: SCRIPTED's flipping and launch (0.5). This is round 2's bar.
* **BS**: brain 7's flipping with SCRIPTED's launch (0.5).
* **SB**: SCRIPTED's flipping with brain 7's launch.

Brain 7 sets its plunger from its first action, which it takes from the same resting observation on every ball, so its
launch is one fixed strength (0.079), read from the weights. A fall-back is relaunched at full strength for every player, as
round 2's table does. Brain 7's flipping is its network acting on what it sees each step, as in round 2.

## 2. The balls
**Balls 920001 to 920200** (200), none used by round 1 or 2. Each of the four players plays each ball once. A ball is fully
decided by its seed, so the four play the same 200 balls.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test paired by ball; a tie counted against the claim)
* **Q1, the flipping**: points, BS against SS (the same launch, the flipping differs). Words: `THE BRAIN'S FLIPPING SCORES
  MORE THAN THE SCRIPT'S` / `THE BRAIN'S FLIPPING SCORES LESS THAN THE SCRIPT'S` / `THE BRAIN'S FLIPPING CANNOT BE TOLD APART
  FROM THE SCRIPT'S ON POINTS`.
* **Q2, the launch**: points, SB against SS (the same flipping, the launch differs). Words: `THE BRAIN'S LAUNCH SCORES MORE
  THAN THE SCRIPT'S` / `THE BRAIN'S LAUNCH SCORES LESS THAN THE SCRIPT'S` / `THE BRAIN'S LAUNCH CANNOT BE TOLD APART FROM THE
  SCRIPT'S ON POINTS`.
* Two tests, no correction across them; said beside the words.
* **The checks first:** every ball played once by every player; the table's hash the one round 2 recorded; brain 7's weights
  the ones round 2 recorded; BB played again on round 2's audit balls 910001, 910100 and 910200 gives round 2's records to the
  bit, and SS on 910001 and 910200 gives round 2's baseline to the bit. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median points and seconds alive, balls alive at 60 s, mean launches a ball,
  balls at the limit with 0 points; BB against SS on points and on seconds, on these fresh balls (round 2's Q2 and Q1 again);
  BB against BS and BB against SB on points.

## 4. Expectations, written before the code (after seeing round 2)
* Q1: MORE 55, CANNOT 40, LESS 5.
* Q2: MORE 30, CANNOT 55, LESS 15.
* BB scores more than SS on these balls (described): 85.

## 5. What it would and would not mean
* **Q1 MORE** would say the brain's flipping, given the script's launch, scores more than the script's flipping: the points
  lead is at least partly in how it flips. **Q1 CANNOT** would say that with the same launch its flipping is not shown to
  score more, so round 2's lead would lean on the launch.
* **Q2 MORE** would say the brain's launch alone, under the script's flipping, scores more: the brain found a better launch on
  this table. **Q2 CANNOT** would say the launch alone is not shown to matter.
* The two can both come MORE; the round does not split the lead into shares. Of this table and this brain; nothing here is of
  a real machine.

## 6. The cost, the page and the gate
Four players on 200 balls, no training: a few minutes. `node tools/ship/takePinball3.mjs run` writes
`brain/pinball3Round.jsonl`, committed byte for byte before `... read`. The gate is new, `tools/ship/pinball3-selfcheck.mjs`,
with each row sabotaged red. Round 1's and round 2's gates must stay green: nothing they read is touched. The verdict will be
section 7, "The result".

## 7. The result
Read once, 2026-12-16, from `brain/pinball3Round.jsonl`, committed whole and unread at 537e46e6c before the reading. The round
was played in 0.6 minutes.

**The checks hold:** round 2's table and brain 7, every ball once for each of the four players; the brain's launch 0.079, the
script's 0.5.

| Player (200 balls) | Mean s | Median s | Mean points | Median points | Alive at 60 s | 0 points at limit | Launches a ball |
|---|---|---|---|---|---|---|---|
| BB (brain flips, brain launch) | 42.12 | 49.14 | 1452 | 1500 | 83 | 0 | 1.480 |
| SS (script flips, script launch) | 43.39 | 57.58 | 1080 | 1000 | 97 | 0 | 1.290 |
| BS (brain flips, script launch) | 42.94 | 54.74 | 1516 | 1600 | 92 | 0 | 149.020 |
| SB (script flips, brain launch) | 42.95 | 49.80 | 1026 | 1000 | 86 | 0 | 1.325 |

* **Q1, the flipping (points, BS against SS):** 118 above, 69 below, 13 equal; exact two-sided p 0.013 (a tie counted against
  the claim). `THE BRAIN'S FLIPPING CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS`
* **Q2, the launch (points, SB against SS):** 91 above, 101 below, 8 equal; exact two-sided p 0.94.
  `THE BRAIN'S LAUNCH CANNOT BE TOLD APART FROM THE SCRIPT'S ON POINTS`
* Two tests at alpha 0.01 each, no correction across them.

**Described:** BB against SS on points, 129 above, 66 below, 5 equal (p 5.0e-5); on seconds, 70 above, 91 below, 39 equal (p 1).
BB against BS on points, 90 above, 102 below (p 0.83). BB against SB on points, 133 above, 54 below (p 3.5e-6).

**Expectations against what came:**
* Q1 MORE (55): **did not come**. Q1 CANNOT (40): **came**. Q1 LESS (5): **did not come**.
* Q2 MORE (30): **did not come**. Q2 CANNOT (55): **came**. Q2 LESS (15): **did not come**.
* BB scores more than SS on these balls (85, described): **came**, 129 to 66.

**A SECOND FLAW IN THE TABLE, FOUND AFTER THE READING.** BS's mean of 149 launches a ball is one ball. On ball 920110 the brain's
flipping sent the ball hard right along the bottom of the playfield (x 9.5, y 3.4, moving right at 58). It passed round the
lower end of the shooter lane's inner wall (x 18.6, y 1.5) and came to rest UNDER the lane's foot (x 18.9, y 1.0). There the sim
counts it as in the lane and below the relaunch height, so it relaunched it on every substep, 29,525 times, and the foot pushed
it straight back. Round 2's backstop ended the ball at 70 seconds of clock, with 7.47 seconds of play and 400 points (SS: 1000).
It is the only such ball of the 800 played here (every other ball of every player has at most 4 launches, and no other ball
ends on the backstop); no ball of round 2's had it. The gap is in round 1's walls, so both tables have it. It does not decide
Q1: with that ball left out the split is 118 to 68, p 0.0105, still not told at 0.01. The registered words stand.

**Read after seeing the scores, and not tested:**
* The points go with the flipping. With the brain's flipping, the launch makes little difference (BB 1452, BS 1516; BB against
  BS 90 to 102). With the script's flipping it makes little difference either (SB 1026, SS 1080). Swap the flipping and the
  points move by about 400 either way. Q1 itself came close to the line (p 0.013) and did not cross it.
* On seconds alive, BB is again level with SS (70 to 91, 39 ties), as in round 2.

**What it means:** neither half alone was shown at 0.01 to score more than the script. The brain's launch on its own adds nothing
that could be seen (Q2, p 0.94); its flipping on its own came near (Q1, p 0.013) but is not shown. Together they score more, as
round 2 found (129 to 66 here, on fresh balls). The pattern points at the flipping, but this round does not show it. Fixing
the gap under the lane's foot is owed before the next table round. Stage 2 (VPX on the rig) is unchanged and still HARDWARE.
