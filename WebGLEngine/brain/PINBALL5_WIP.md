# Pinball round 5: can a brain trained for time alone keep the ball alive longer than the script? (registration)

**Registered 2026-12-16, before any code of this round exists.** Keith asked for it.

**Seen before this was written:** round 4 (`brain/PINBALL4_WIP.md` section 7). On round 4's table, with the launch held the
same, brain 7's flipping scored more points than SCRIPTED's (367 balls to 202), but did not keep the ball alive longer (BB
against SS on seconds, 245 to 260). Brain 7 was trained on round 2's table with a return of seconds of play plus points / 500,
and set its own plunger. So nothing yet says whether a brain trained for time alone, on the fixed table, can keep a ball alive
longer than the rule.

## 1. The table and the launch
Round 4's table (`brain/pinball/pinballTable3.mjs`), unchanged. **The plunger is fixed at SCRIPTED's 0.5 for every player and
every ball**, trained or not: the brain's third output is ignored. Round 4 found the launch adds nothing, and fixing it leaves
only the flipping to train and to compare.

## 2. The players
* **SCRIPTED, the bar** (round 1's rule, unchanged), recorded on this round's audit balls before any training.
* **TIME**: `FlightPolicy` 6 -> 16 -> 16 -> 3, trained by `trainDockES` with round 2's recipe (100 iterations, population 48,
  sigma 0.1, learning rate 0.05, 8 fresh balls an iteration, a battery of 24 balls) from battery seed **730000**. **Return =
  seconds of play only.** Eight brains, trainer seeds 1 to 8; brain 1 trained a second time and must come out the same.
* **MIX**: the same, but with round 2's return, seconds of play plus points / 500. Eight brains, trainer seeds 1 to 8; brain 1
  trained a second time. This is the control: the same table, launch and recipe, only the return differs.
* **The champions:** in each group, the highest mean return of its own on 100 validation balls, seeds **830001 to 830100**,
  chosen before the audit.

## 3. The balls
The audit balls are seeds **950001 to 950600** (600), none used by any earlier round (round 4 used 940001 to 940600) and none
among the training, battery or validation seeds (the gate checks this). SCRIPTED, NONE and RANDOM are recorded on them before
training; each champion plays them once.

## 4. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, seconds of play, TIME against SCRIPTED,** exact sign test paired by ball, ties counted against the claim. Words:
  `THE TIME-TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT` / `THE TIME-TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER
  THAN THE SCRIPT` / `THE TIME-TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME`.
* **Q2, seconds of play, TIME against MIX,** the same test. Words: `TRAINING FOR TIME ALONE KEEPS THE BALL ALIVE LONGER THAN
  TRAINING FOR TIME AND POINTS` / `TRAINING FOR TIME ALONE KEEPS THE BALL ALIVE SHORTER THAN TRAINING FOR TIME AND POINTS` /
  `TRAINING FOR TIME ALONE CANNOT BE TOLD APART FROM TRAINING FOR TIME AND POINTS ON TIME`.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** every brain of both groups once with its recipe and return on the baseline's table; both rechecks the
  same; each champion the one the records choose; every audit ball once for every player; every launch at 0.5. A failure is
  the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median seconds and points, balls alive at the limit, mean launches; TIME
  and MIX against SCRIPTED on points; MIX against SCRIPTED on seconds; each brain's validation return.

## 5. Expectations, written before the code
* Q1: LONGER 30, CANNOT 50, SHORTER 20. Three rounds of brains have matched the rule on time but not beaten it.
* Q2: LONGER 25, CANNOT 65, SHORTER 10. Points / 500 is a small part of the return (a 100-point bumper is worth 0.2 s).

## 6. What it would and would not mean
* **Q1 LONGER** would say a small network from six numbers, trained for time on this table, keeps a ball in play longer than
  the hand-written rule. **CANNOT** or **SHORTER** says this trainer at this budget does not, and is said plainly.
* **Q2** says whether dropping the points from the return changes how long the ball lives. A CANNOT would mean round 4's
  result (more points, no more time) is not because the points pulled the training away from time.
* Of this table, this simulation and this trainer; it says nothing yet of Visual Pinball X (stage 2).

## 7. The cost and the run (the gate never runs it)
`node tools/ship/takePinball5.mjs baseline` records SCRIPTED, NONE and RANDOM first and is committed before any training. Then
`node tools/ship/takePinball5.mjs run [--jobs N]`: 18 trainings (about 30 core-minutes each) and the two audits, into
`brain/pinball5Round.jsonl`, committed whole before `... read`. A resumed run is said in the result. The verdict will be
section 8, "The result".
