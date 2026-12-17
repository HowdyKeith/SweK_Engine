# The fly escapes: does restarting a training on the warning fail less often? (registration)

**Registered 2026-12-17, before any code of this round exists.** Escape round 32 of this series. Keith chose it, together with
pinball round 9 (`brain/PINBALL9_WIP.md`).

**Seen before this was written:** round 31 (`brain/FLY_ESCAPE_EARLY_WARNING_WIP.md` section 7): a W90 training whose own return
at iteration 75 is below 0.680 fails (ends below 0.72) more often, and that warning caught 43 of 51 failures on fresh trainings
while flagging 22 that passed. Round 29 (`brain/FLY_ESCAPE_W90_RESCUE_WIP.md` section 7): two trainings of a draw, keeping the one
with the higher own return at the end, fail less often than one (4 of 192 against 28). Round 30: two short trainings fail less
often than one long one. No record of this round exists; the warning and its cutoff are round 31's, unchanged.

## 1. The arm and the draws
* **W90** exactly as rounds 28 to 31: round 15's recipe (150 iterations, population 96), started at the reflex, the real circuit's
  42 cells and 369 connections read from the two Giant Fibres, round 27's scene of 57 numbers at sigma 90.
* **192 pairs of draws:** FIRST 2401 to 2592 and SECOND 2601 to 2792 (draw 2400+k paired with 2600+k), 384 trainings, used by no
  earlier round of this series (the gate checks this against every earlier library).
* **The recheck:** draw 2401 trained a second time, with the same result. The floors of the scene, once.

## 2. The three ways to train a draw (all read from the same 384 trainings; nothing is chosen by the audit score)
* **ONE:** the training on 2400+k.
* **RESTART:** the training on 2400+k, unless its own return at iteration 75 is below 0.680 (round 31's warning); then the
  training on 2600+k, kept whatever it scores. This is a restart from scratch on a new seed when the warning fires.
* **TWO:** round 29's rule: the training on 2400+k or on 2600+k, whichever has the higher own return at iteration 149 (the first
  on a tie).
* A training **FAILS** when its audit score is below **0.72**.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, does RESTART fail less often than ONE?** Paired by k, the pairs where exactly one of RESTART and ONE fails: the exact
  binomial test at one half (McNemar's exact test). Words: `RESTARTING ON THE WARNING FAILS LESS OFTEN THAN ONE TRAINING` /
  `RESTARTING ON THE WARNING FAILS MORE OFTEN THAN ONE TRAINING` / `RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM ONE
  TRAINING ON FAILING`.
* **Q2, RESTART against TWO:** the same test. Words: `RESTARTING ON THE WARNING FAILS LESS OFTEN THAN THE BETTER OF TWO` /
  `RESTARTING ON THE WARNING FAILS MORE OFTEN THAN THE BETTER OF TWO` / `RESTARTING ON THE WARNING CANNOT BE TOLD APART FROM THE
  BETTER OF TWO ON FAILING`. Said plainly: a CANNOT here is not a showing that the two are as good; a two-sided test cannot show
  that.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** every training once and whole with the recipe, the real circuit and W90's inputs, each with its return at
  iterations 75 and 149; the recheck the same; the floors the plain scene's; every untrained fly the reflex. A failure is the first
  line, and nothing is weighed.
* **Described, not tested:** failures under each way; how many draws RESTART restarted; the cost in trainings of each way (ONE 1 a
  draw; RESTART 1, or 1.5 when it restarts, since the first training stops at iteration 75; TWO 2); the scores' mean and spread.

## 4. Expectations, written before the code
* Q1: LESS 90, CANNOT 10, MORE 0. On round 31's numbers ONE fails on about 34 of 192 and RESTART on about 13.
* Q2: MORE 50, CANNOT 49, LESS 1. Round 29's TWO failed on 4 of 192; RESTART keeps the 8 or so failures the warning misses, so
  the split could be near 10 to 1, which is at the edge at 0.01.

## 5. What it would and would not mean
* **Q1 LESS** would say the warning is worth acting on: restarting on it fails less often at about 1.2 trainings a draw.
  **Q2 MORE** would say best of two still fails less often, for about 0.8 more trainings a draw; the trade is said, not tested.
* Of W90 on this scene with this recipe; nothing here is of the real fly.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapeRestart.mjs run [--jobs N]`: the floors, 384 trainings and the recheck, into
`brain/flyEscapeRestartRound.jsonl` (about three core-minutes a training), committed whole before `... read`. Every training runs
the full 150 iterations so TWO can be read; RESTART's cost is counted as if the first stopped at 75. A resumed run is said in the
result. The verdict will be section 7, "The result".
