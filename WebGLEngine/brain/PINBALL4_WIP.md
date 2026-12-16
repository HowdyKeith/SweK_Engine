# Pinball round 4: the table's second flaw closed, then does the brain's flipping score more than the script's? (registration)

**Registered 2026-12-16, before any code of this round exists.** Stage 1 of the backlog row `swek-brains-play-pinball`,
round 4. Keith asked for it.

**Seen before this was written:** round 3 (`brain/PINBALL3_WIP.md` section 7). With the same launch, brain 7's flipping
scored more points than SCRIPTED's on 118 balls to 69 (13 equal) of 200, p 0.013: short of the 0.01 line, so it was not
told. Swapping the flipping moved the mean points by about 400 either way; swapping the launch hardly moved them. That
pattern was seen after reading. Round 3 also found a second flaw in the table: on ball 920110 the ball slipped round the
lower end of the shooter lane's inner wall, lodged under the lane's foot, and was relaunched on every substep until the
10-second backstop ended it. Round 1's walls have the gap, so round 2's table has it too. This round closes it, then asks
round 3's flipping question again on fresh balls, with enough balls to answer it. Nothing is trained.

## 1. The table
**Round 4's table** (`brain/pinball/pinballTable3.mjs`, new) is round 2's table with one wall more: the shooter lane's inner
wall carried on down from the lane's foot (x 18.6, y 1.5) to y -2, below the drain line (a ball below y -0.5 has drained).
The space under the lane's foot is then closed from the playfield. Nothing else changes: walls, flippers, bumpers, coil
timeout, speed cap, gravity, jitter, the full-strength relaunch and the seconds-of-play rule are round 2's.
Round 1's and round 2's files are left byte for byte, as their records are bound to them.

The gate checks the fix three ways:
* **The gap is closed:** balls fired along the bottom of the table toward the lane, across a spread of speeds and angles,
  never end up under the lane's foot on round 4's table. On round 2's table the same set must find the gap at least once, so
  the row shows it can see it.
* **Ball 920110 under BS** (round 3's stuck ball) is relaunched no more than a few times on round 4's table.
* **Only the wall changed:** with the new wall taken out, round 4's code plays balls to the bit as round 2's table does.

## 2. The players and the balls
Round 3's four players, unchanged, brain 7's weights from `brain/pinball2Round.jsonl`:
* **BB**: brain 7's flipping and launch (0.079). **SS**: SCRIPTED's flipping and launch (0.5).
* **BS**: brain 7's flipping, SCRIPTED's launch. **SB**: SCRIPTED's flipping, brain 7's launch.

**Balls 940001 to 940600** (600), none used by rounds 1 to 3. Each player plays each ball once.
**Why 600:** round 3's split, 118 to 69 of 187 untied balls, would on 560 untied balls be told at 0.01 with room to spare;
a real lead half that size would still be told about half the time.

## 3. The question (read ONCE from the committed records; alpha 0.01, two-sided, exact sign test paired by ball; a tie counted against the claim)
* **Q1, the flipping**: points, BS against SS (the same launch, the flipping differs). Words: `THE BRAIN'S FLIPPING SCORES
  MORE THAN THE SCRIPT'S` / `THE BRAIN'S FLIPPING SCORES LESS THAN THE SCRIPT'S` / `THE BRAIN'S FLIPPING CANNOT BE TOLD APART
  FROM THE SCRIPT'S ON POINTS`.
* One test, so no correction is needed. Round 3's Q2 (the launch) is described here, not tested again.
* **The checks first:** every ball played once by every player; the table's hash the one this round's code records; brain
  7's weights the ones round 2 recorded; no ball under the lane's foot at any substep (counted by the table and recorded per
  ball). A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median points and seconds of play, balls alive at the limit, mean launches
  a ball, the most launches of any ball; SB against SS on points (round 3's Q2 again); BB against SS on points and on seconds;
  BB against BS and BB against SB on points.

## 4. Expectations, written before the code (after seeing round 3)
* Q1: MORE 75, CANNOT 23, LESS 2.
* No ball of any player is relaunched more than 20 times (described): 90.

## 5. What it would and would not mean
* **MORE** would say that, with the launch held the same, brain 7's flipping scores more than the script's on this table:
  round 2's points lead is at least partly in how it flips. It would not say how it flips differently.
* **CANNOT** would say round 3's near miss is not borne out on three times the balls.
* Brain 7 was trained on round 2's table; it plays round 4's table untrained on the new wall, as does SCRIPTED. Of this table
  and this brain; nothing here is of a real machine.

## 6. The cost and the gate
Four players on 600 balls, no training: a few minutes. `node tools/ship/takePinball4.mjs run` writes
`brain/pinball4Round.jsonl`, committed byte for byte before `... read`. The gate is new, `tools/ship/pinball4-selfcheck.mjs`,
with each row sabotaged red. The gates of rounds 1 to 3 must stay green: nothing they read is touched. The verdict will be
section 7, "The result".
