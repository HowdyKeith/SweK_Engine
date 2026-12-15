# Pinball round 2: the same questions on a table with the shooter-lane loophole closed (registration)

**Registered 2026-12-15, before any code of this round exists.** The backlog row `swek-brains-play-pinball` (tools/ship/nextRounds.mjs),
stage 1, asked again. Keith's request: "Fix the table and rerun the pinball round". Stage 2 (Visual Pinball X on the rig) is not part of
this round; it stays HARDWARE.

**Seen before this was written:** all of round 1 (`brain/PINBALL_WIP.md`, read 2026-12-15 from 592271c86), including its section 8:
* Both questions came back CANNOT BE TOLD APART.
* The champion launched at the weakest strength. On 44 of 200 audit balls the ball never left the shooter lane: it fell back, was
  relaunched at the same strength, and rose and fell in the lane until the 60-second limit, scoring nothing.
* Read after seeing, not tested: on the 156 balls that left the lane the champion's time alive was level with SCRIPTED's (42.88
  against 43.34 s) and its points higher (1558 against 1111).
These numbers were seen before the expectations below were written, and they shape them.

## 1. The fix (two rules, nothing else on the table changes)
* **A ball that falls back down the shooter lane is relaunched at full strength**, not at the player's strength. The player's
  strength is used for the first launch only. So a weak launch costs a moment and cannot be repeated.
* **Seconds alive count only time on the playfield**, outside the shooter lane. The 60-second limit is 60 seconds of play. So time in
  the lane is worth nothing, however it is spent. A ball still in the lane 10 seconds past the limit ends at the limit as a backstop.
* Everything else is round 1's table, built from round 1's unchanged sim file (`brain/pinball/pinballSim.mjs`, whose hash round 1's
  records are bound to): the walls, flippers, bumpers, coil timeout, speed cap, gravity, the seeds' jitter and the reward's shape.
  The new table is a small subclass in a new file, `brain/pinball/pinballTable2.mjs`.
* **The gate proves the fix before anything is recorded:** for every strength from 0 to 1 in steps of 0.05 and 200 seeds, the ball is
  out of the lane by its second launch; a full-strength launch always clears the lane; time in the lane adds nothing to seconds
  alive; and on a ball whose first launch clears the lane and never comes back, the new table moves the ball exactly as round 1's.

## 2. What a brain sees and does
Round 1's, unchanged: six numbers (the ball's position and velocity, both flipper angles) every sixtieth of a second; three action
numbers (left held above 0, right held above 0, the plunger's strength mapped from [-1, 1] to [0, 1] and read only at the start).

## 3. The players
Round 1's, unchanged in rule and recipe:
* **SCRIPTED, the bar**, recorded on this round's audit balls on the new table BEFORE any training (plunger 0.5).
* **BRAIN:** `FlightPolicy` 6 -> 16 -> 16 -> 3, trained by `trainDockES`: 100 iterations, population 48, sigma 0.1, learning rate 0.05,
  8 fresh balls an iteration, a battery of 24 balls from seed **710000**. Return = seconds alive (on the playfield) + points / 500.
  Eight brains, trainer seeds 1 to 8. One brain (1) trained a second time and must come out the same.
* **The champion:** the highest mean return on 100 validation balls, seeds **810001 to 810100**, chosen before the audit.
* **Floors, described:** NONE and RANDOM, as in round 1.

## 4. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test paired by ball; a tie counted against the claim)
The audit balls are seeds **910001 to 910200** (200 balls, none used in round 1), flown by SCRIPTED before training and by the champion
once after.
* **Q1, seconds alive**, CHAMPION against SCRIPTED. Words: `THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT` / `THE
  TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT` / `THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME`.
* **Q2, points**, CHAMPION against SCRIPTED. Words: `THE TRAINED BRAIN SCORES MORE THAN THE SCRIPT` / `THE TRAINED BRAIN SCORES
  LESS THAN THE SCRIPT` / `THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON POINTS`.
* Two tests, no correction across them; said beside the words.
* **The checks first:** every brain trained once with the recipe on the new table; brain 1 the same twice; the champion's choice
  reproduced from the records; every audit ball flown once by each player; the table's hash (the round 1 sim, the new table file and
  the players together) the one the baseline was recorded with. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median seconds alive and points, balls alive at 60 s, **balls at the limit with 0
  points** (the shape of round 1's loophole: any such ball of the champion's is traced and said), **launches per ball**, the plunger
  strength the champion chose; the eight brains' validation returns.

## 5. Expectations, written before the code (after seeing round 1)
* Q1: LONGER 25, CANNOT 50, SHORTER 25.
* Q2: MORE 50, CANNOT 40, LESS 10.
* The champion has no ball at the limit with 0 points (described): 80.

## 6. What it would and would not mean
* **LONGER / MORE** would say that on this table, with the loophole closed, a small trained network keeps a ball in play or scores
  better than the hand-written rule. Not that it plays well, or plays a real machine.
* **CANNOT** on both would say this trainer, at this budget, matches the rule and no more.
* **SHORTER / LESS** would say round 1's level time came from the loophole, and is said plainly.
* A new loophole is possible; the described counts above are there to show one. Nothing here touches VPX.

## 7. The cost, the page and the gate
The new table, its gate and the page's table choice come first; then SCRIPTED's baseline on the audit balls (committed and read: it is
the bar); then the training (8 brains and the recheck, about 70 minutes at 4 at a time) and the audit, into one results file committed
whole before it is read. The page plays the new table by default and keeps round 1's table and champion as a choice. The gate is new,
`tools/ship/pinball2-selfcheck.mjs`, with each row sabotaged red. Round 1's gate must stay green: its sim file is not touched. The
verdict will be section 8, "The result".
