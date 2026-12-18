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

## 7. The result (read once, 2026-12-17, from `brain/flyEscapeEarlyWarningRound.jsonl` as committed unread at b2abd1f15; sha256 65f8cf3488d3...)
The checks held: 288 trainings of W90, each once and whole with round 15's recipe on the real circuit, each with its return at
iterations 25 and 75; draw 2101 the same twice; the floors the plain scene's, every untrained fly the reflex.

**Said plainly, the run was resumed twice, and the records are one set all the same.** It started at 3 jobs and was stopped
after 36 trainings (37 lines with the floors) so pinball round 8 could share the cores; it was resumed at 2 jobs, and stopped
again at 141 lines when pinball round 8 had finished; it was resumed at 4 jobs and ran the last 149 jobs in 92.0 minutes. Each
resume ran only the jobs not yet in the file, every training is a pure function of its draw, and the recheck of draw 2101
came out the same twice. Two workers of the second run, left running after it was stopped, wrote only to a pipe nobody read and
were stopped by hand; nothing of theirs is in the file.

Scores: n 288, mean 0.7415, median 0.7530, sd 0.0231, least 0.6717, most 0.7566; below the reflex 0; failed (below 0.72) 51.

| question | test | word |
|---|---|---|
| R1 | below 0.68 at iteration 75: behind and failed 43, behind and not 22, ahead and failed 8, ahead and not 215; Fisher p 1.1e-26 | `A TRAINING BEHIND AT ITERATION 75 FAILS MORE OFTEN` |
| R2 | of the 51 failed: NEW alone 22, OLD alone 2 (both 21, neither 6, left out); exact p 3.6e-5 | `THE WARNING AT ITERATION 75 CATCHES MORE FAILURES THAN THE WARNING AT ITERATION 25` |

Two tests at alpha 0.01 each, no correction across them; NEW was chosen on rounds 28 and 29's records, and these 288 are fresh.

| warning | flagged | failures caught (of 51) | passing trainings flagged |
|---|---|---|---|
| NEW, below 0.680 at iteration 75 | 65 | 43 | 22 |
| OLD, below 0.673 at iteration 25 | 72 | 23 | 49 |

**Against the expectations:** R1 MORE (95): **came**; R1 CANNOT (5): **did not come**; R1 LESS (0): **did not come**.
R2 MORE (55): **came**; R2 CANNOT (44): **did not come**; R2 FEWER (1): **did not come**.

**What it says.** Waiting until iteration 75 of 150 gives a warning worth acting on. On fresh trainings it caught 43 of the 51
failures (84%) while flagging 22 trainings that went on to pass; the warning at iteration 25 caught 23 (45%) and flagged 49 that
passed. The 22 to 2 split is wider than the 18 to 5 seen on the 480 it was chosen from, so it did not shrink on fresh draws, as
round 29's iteration-25 cutoff did.

**Read after seeing the scores, and not tested:**
* As a restart rule: restarting the 65 flagged trainings from iteration 75 would cost about half a training each (about 33
  trainings' worth on 288), against round 29's best of two at a whole second training for all 288. Whether restarts from the
  flag then pass is not measured here; round 29 found a second training of a failed draw usually passes.
* 8 failures were never behind at 75; 6 of them were missed by both warnings. They fail late, after iteration 75.
* The failure rate, 51 of 288 (18%), is above the 68 of 480 (14%) on rounds 28 and 29's trainings the cutoffs were chosen from.
Of W90 on this scene with this recipe; nothing here is of the real fly.
