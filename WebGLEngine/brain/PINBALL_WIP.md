# Can a SweK brain play pinball, and be trained to? Stage 1: an original table in the sandbox (registration)

**Registered 2026-12-15, before any code of this round exists.** The backlog row `swek-brains-play-pinball` (tools/ship/nextRounds.mjs),
stage 1. Stage 2 (Visual Pinball X on the rig) is not part of this round; it stays HARDWARE.

**Seen before this was written:** the row itself; `demos_code/pinball.js` (a voxel slope and a bouncing ball, no flippers, nothing to
control); `brain/rl/dockPolicy.js` (the GPU Brain's MLP head and the tree's evolution-strategy trainer, `trainDockES`, which takes any
environment). No pinball table, sim or brain exists in the tree; no branch named for pinball exists on the remote.

## 1. The table (an original one)
A flat, tilted table seen from above, in table units (the ball's radius is 0.5): 20 wide, 40 tall, the slope's pull 25 units/s^2 down
the table. It is not a recreation of any real machine or any VPX table: walls (outer walls, two slanted inlanes down to the flippers),
two flippers, a shooter lane on the right with a plunger, a curved guide at the top of the lane into the table, three round bumpers,
and the drain between the flippers.
* **The sim** is deterministic and fixed-step: 480 substeps a second; the ball a circle against segments (walls) and capsules
  (flippers, which turn about their pivots between a rest and an up angle at a fixed angular speed, and hand the ball the speed of
  the flipper's surface at the contact). Bumpers kick the ball away at a fixed speed. The ball's speed is capped so that no substep
  moves it more than a quarter of its radius.
* **One ball is one episode.** The ball starts in the shooter lane; the plunger launches it at a strength the player sets at the
  start, with a small seeded jitter, so a seed fixes a ball. It ends when the ball drains, or alive at 60 seconds.
* **What is scored:** seconds alive (to 60), and points (100 for each bumper hit).
* The sim's constants are fixed in the commit that adds it, with its gate, BEFORE the baseline is run; they are not tuned after.

## 2. What a brain sees and does
* **Observation:** the ball's position and velocity (four numbers, scaled to about [-1, 1]) and both flipper angles (two numbers,
  0 at rest, 1 up): six numbers, every sixtieth of a second.
* **Action:** three numbers in [-1, 1]: the left flipper held when the first is above 0, the right when the second is; the third is
  the plunger's strength (mapped to [0, 1]) and is read only at the start of the ball.

## 3. The players
* **SCRIPTED, the bar**, written and committed with the sim, and recorded on the audit balls BEFORE any training: a flipper is held
  up while the ball is within its reach (inside the flipper's length plus the ball's radius and a margin, from its pivot, and above
  the drain line); otherwise it rests. The plunger at a fixed strength chosen when it is written.
* **BRAIN:** the GPU Brain's head (`FlightPolicy`, an MLP of 6 -> 16 -> 16 -> 3 with tanh), trained by `trainDockES` with
  this recipe: 100 iterations, population 48, sigma 0.1, learning rate 0.05, 8 fresh balls an iteration, a battery of 24 balls from
  seed 700000 choosing the point handed back. The training's return for a ball is seconds alive plus points / 500. Eight brains,
  trainer seeds 1 to 8.
* **The champion** is the brain with the highest mean return on 100 validation balls (seeds 800001 to 800100), chosen before the
  audit is flown with any brain.
* **Floors, described:** NONE (never flips, plunger at the scripted strength) and RANDOM (each flipper held or not at random each
  sixtieth of a second, seeded) on the audit balls.

## 4. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test paired by ball; a tie counted against the claim)
The audit balls are seeds 900001 to 900200 (200 balls), flown by SCRIPTED before training and by the champion once after.
* **Q1, seconds alive**, CHAMPION against SCRIPTED. Words: `THE TRAINED BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT` / `THE
  TRAINED BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT` / `THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME`.
* **Q2, points**, CHAMPION against SCRIPTED. Words: `THE TRAINED BRAIN SCORES MORE THAN THE SCRIPT` / `THE TRAINED BRAIN SCORES
  LESS THAN THE SCRIPT` / `THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON POINTS`.
* Two tests, no correction across them; said beside the words.
* **The checks first:** every brain trained once with the recipe; the champion's choice reproduced from the records; every audit
  ball flown once by each player; the sim's hash the one the baseline was recorded with; one brain retrained, the same. A failure
  is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median seconds alive and points, balls alive at 60 s, the plunger strength the
  champion chose; the eight brains' validation returns; the training curve.

## 5. Expectations, written before the code
* Q1: LONGER 35, CANNOT 25, SHORTER 40.
* Q2: MORE 40, CANNOT 25, LESS 35.
* The champion beats NONE on mean seconds alive (described): 90.

## 6. What it would and would not mean
* **LONGER / MORE** would say a small trained network, from six numbers, keeps a ball in play better than a hand-written rule on
  this table. It would not say it plays well, or plays a real machine; the table is flat, has one ball, no tilt, no ramps.
* **SHORTER / LESS** would say this trainer, at this budget, does not find what the rule knows, and is said plainly.
* Nothing here touches VPX. Reading a ball's state out of VPX is still unchecked; that is stage 2, on the rig.

## 7. The cost, the page and the gate
The sim, SCRIPTED, the gate and the page come first, then the baseline record on the audit balls (committed and read: it is the bar),
then the training command. The training (8 brains) and the audit write one results file, committed whole before it is read. The page
shows the table, lets a person play it (the left and right Shift keys, Space for the plunger), and lets them watch SCRIPTED or the
champion. The gate holds the sim's energy (with flippers resting and bumpers off, the ball never gains energy), that no ball at the
capped speed passes through a flipper resting or swinging, determinism by seed, and each row sabotaged red. The verdict will be
section 8, "The result".

## 8. The result
Read once, 2026-12-15, from `brain/pinballRound.jsonl`, committed whole and unread at 592271c86 before the reading. The run took
71.3 minutes with no restarts: 8 brains, brain 1 trained again, then the champion's audit.

**The checks hold:** every brain once with the recipe on the baseline's sim, brain 1 the same twice, the champion the records choose,
every audit ball once for every player.

Validation mean return by brain: 1 47.56, 2 49.77, 3 47.21, 4 47.76, 5 45.64, 6 48.93, 7 48.92, 8 49.91. The champion is brain 8.

| Player (200 audit balls) | Mean s | Median s | Mean points | Median points | Alive at 60 s |
|---|---|---|---|---|---|
| CHAMPION | 46.65 | 60.00 | 1216 | 1200 | 114 |
| SCRIPTED | 42.80 | 56.71 | 1044 | 1050 | 95 |
| NONE | 7.27 | 6.71 | 192 | 200 | 0 |
| RANDOM | 27.43 | 20.44 | 987 | 800 | 28 |

* **Q1, seconds alive:** 87 above, 65 below, 48 equal; exact two-sided p 1.000 (a tie counted against the claim).
  `THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME`
* **Q2, points:** 100 above, 93 below, 7 equal; exact two-sided p 1.000.
  `THE TRAINED BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON POINTS`
* Two tests at alpha 0.01 each, no correction across them.

**Expectations against what came:**
* Q1 LONGER (35): **did not come**. Q1 CANNOT (25): **came**. Q1 SHORTER (40): **did not come**.
* Q2 MORE (40): **did not come**. Q2 CANNOT (25): **came**. Q2 LESS (35): **did not come**.
* The champion beats NONE on mean seconds alive (90, described): **came**, 46.65 against 7.27.

**A FLAW IN THE TABLE, FOUND AFTER THE READING.** The champion chose the weakest plunger the action allows (strength 0.000, a launch
of 42 plus the seed's jitter of up to 1.5). On 44 of the 200 audit balls that launch does not clear the shooter lane. The ball falls
back to the lane's foot, and the sim relaunches it at the same strength (`pinballSim.mjs` line 83). The still-ball clock does not run
in the lane, so the ball rises and falls in the lane until the 60-second limit, scoring nothing. All 44 of the champion's balls that
ended at the time limit with 0 points are of this kind (one traced: the ball's x stays at 19.3, inside the lane, the whole minute);
SCRIPTED, launching at 0.5, has none. The trainer found the loophole because the return pays for seconds alive. So **Q1's time alive
is not a measure of play on those balls**, and the round's words stand only as the registered reading of a flawed table. They are not
evidence that the brain plays as well as the script.

**Read after seeing the scores, and not tested:**
* With ties dropped the two splits would read p 0.088 (87 to 65) and p 0.67 (100 to 93); neither would reach 0.01.
* On the 156 balls that left the lane, the champion's mean seconds alive are 42.88 against SCRIPTED's 43.34 (58 above, 65 below),
  and its mean points 1558 against 1111. The brain scores more per ball once it plays; whether that is real is a question for a
  round on a fixed table, not something this round shows.
* 48 balls lasted the full 60 s for both players; that is most of Q1's ties.

**What it means:** on this table, as built, a trained brain cannot be told apart from the scripted player on either measure. Half the
reason is a flaw in the table, which the brain found and the gate did not guard. The next stage-1 round should first close the
loophole: a launch that cannot clear the lane, or time in the lane not counted. Then it can ask the same two questions again on fresh
balls. Stage 2 (VPX on the rig) is unchanged and still HARDWARE.
