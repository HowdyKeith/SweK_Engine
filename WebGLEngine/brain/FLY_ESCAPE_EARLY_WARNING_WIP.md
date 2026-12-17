# The fly escapes: does a later warning catch more failed trainings? (registration)

**Registered 2026-12-17, before any code of this round exists.** Escape round 31 of this series. Keith chose it, together with
pinball round 8 (`brain/PINBALL8_WIP.md`).

**Seen before this was written:** round 29 (`brain/FLY_ESCAPE_W90_RESCUE_WIP.md` section 7): a W90 training whose own return at
iteration 25 is below 0.673 fails (ends below 0.72) more often, but that warning caught only 28 of 57 failures and 72 of the 100
trainings it flagged went on to pass. Round 30 (`brain/FLY_ESCAPE_TWO_OR_LONG_WIP.md`) found two short trainings fail less often
than one long one.

**THE LOOK, done before this was written and said plainly:** the new rule was chosen on the committed, already-read records of
rounds 28 and 29: all 480 W90 trainings (96 of round 28, draws 1601-1696; 384 of round 29, draws 1701-1892 and 1901-2092), 68 of
them failed. For each iteration the histories record (25, 50, 75, 100, 125) the share of trainings flagged and the failures
caught were tabled at several cutoffs. On those 480:

| rule | flagged | failures caught (of 68) | passing trainings flagged |
|---|---|---|---|
| OLD: return below 0.673 at iteration 25 (round 29's) | 127 | 38 | 89 |
| iteration 50, below 0.677 | 97 | 43 | 54 |
| **NEW: return below 0.680 at iteration 75** | **96** | **51** | **45** |
| iteration 100, below 0.704 | 96 | 64 | 32 |

Iteration 75 was chosen as half of the training's 150 iterations: a warning there leaves a restart cheaper than training twice.
Its cutoff 0.680 flags a fifth of the trainings, the share chosen before the cutoffs were tabled. On those records NEW caught 18
failures OLD missed, and OLD 5 that NEW missed. Because the rule was chosen on these 480, they prove nothing about it; this round
weighs it on draws none of them used.

## 1. The arm and the draws
* **W90** exactly as rounds 28 and 29: round 15's recipe (150 iterations, population 96), started at the reflex, the real
  circuit's 42 cells and 369 connections read from the two Giant Fibres, round 27's scene of 57 numbers at sigma 90.
* **Draws 2101 to 2388** (288 trainings), used by no earlier round of this series (the gate checks this).
* **The recheck:** draw 2101 trained a second time, with the same result. The floors of the scene, once.

## 2. The rules (fixed here; nothing below is chosen from this round's records)
* A training **FAILS** when its audit score is below **0.72** (rounds 28 to 30).
* **OLD** flags a training whose own return on the trainer's battery at iteration **25** is below **0.673**.
* **NEW** flags a training whose own return at iteration **75** is below **0.680**.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **R1, does NEW's flag mark failures?** Over all 288 trainings, flagged by NEW against failed: Fisher's exact test. Words:
  `A TRAINING BEHIND AT ITERATION 75 FAILS MORE OFTEN` / `A TRAINING BEHIND AT ITERATION 75 FAILS LESS OFTEN` / `A TRAINING
  BEHIND AT ITERATION 75 CANNOT BE TOLD APART ON FAILING`.
* **R2, does NEW catch more failures than OLD?** Over the trainings that failed, those NEW flags and OLD does not against those
  OLD flags and NEW does not: the exact binomial test at one half (McNemar's exact test). Words: `THE WARNING AT ITERATION 75
  CATCHES MORE FAILURES THAN THE WARNING AT ITERATION 25` / `THE WARNING AT ITERATION 75 CATCHES FEWER FAILURES THAN THE WARNING
  AT ITERATION 25` / `THE WARNING AT ITERATION 75 CANNOT BE TOLD APART FROM THE WARNING AT ITERATION 25 ON FAILURES CAUGHT`.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** every training once and whole with the recipe, the real circuit and W90's inputs, each with its return at
  iterations 25 and 75; the recheck the same; the floors the plain scene's; every untrained fly the reflex. A failure is the first
  line, and nothing is weighed.
* **Described, not tested:** for each rule the trainings flagged, failures caught and passing trainings flagged; the failure count;
  the scores' mean and spread.

## 4. Expectations, written before the code
* R1: MORE 95, CANNOT 5, LESS 0.
* R2: MORE 55, CANNOT 44, FEWER 1. On the 480 the split was 18 to 5; on 288 fresh trainings with about 40 failures that would be
  near 11 to 3, which is close to the edge at 0.01.

## 5. What it would and would not mean
* **R2 MORE** would say waiting until iteration 75 gives a warning worth acting on: restart only the flagged trainings.
  **CANNOT** says this round cannot tell the two warnings apart on fresh trainings, whatever the 480 suggested.
* Of W90 on this scene with this recipe; nothing here is of the real fly.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapeEarlyWarning.mjs run [--jobs N]`: the floors, 288 trainings and the recheck, into
`brain/flyEscapeEarlyWarningRound.jsonl` (about three core-minutes a training), committed whole before `... read`. A resumed run
is said in the result. The verdict will be section 7, "The result".
