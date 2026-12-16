# The fly escapes: can two trainings rescue W90's failures, and does a failure show early? (registration)

**Registered 2026-12-16, before any code of this round exists.** Escape round 29 of this series. Keith asked for it.

**Seen before this was written:** round 28 (`brain/FLY_ESCAPE_RF_FAIL_WIP.md` section 7): with round 15's recipe, W90
ended a training below 0.72 on 11 of 96 draws against SIDES's none (p 9.77e-4), though its typical training matched. W90 was
behind by iteration 25 on average. **Both rules below were chosen on round 28's committed records, after its verdict:**
* **The rescue rule.** Each training's own return on the trainer's battery at its last iteration (149) separated round 28's
  W90 failures from the rest fairly well: the failures' last return was at most 0.7143, the others' at least 0.6891. Paired up
  on round 28's 96 W90 trainings (draw k with draw k+48), keeping the one with the higher last return cut the failures from 4
  of 48 to 2.
* **The early line.** At iteration 25, a training return below **0.673** caught 10 of round 28's 11 W90 failures and flagged
  17 of its 85 other trainings. That line was the best split on those records, so it is tested here on fresh ones.

The audit score, the round's measure, is never used to choose between trainings.

## 1. The arms
* **W90**: round 28's W90, unchanged: one training on the draw, round 15's recipe, round 27's scene (57 numbers, sigma 90).
* **TWO**: two trainings of W90 on two draws, keeping the one with the higher return on the trainer's battery at iteration
  149. Its first training is W90's.

## 2. The draws and the training
* **Draws 1701 to 1892** (192) for W90's training; **draws 1901 to 2092** (192) for TWO's second. No escape round on any
  branch has trained them: rounds have used up to 1696. TWO on draw k is the better of W90 on 1700+k and W90 on 1900+k.
* 384 trainings, round 15's recipe, started at the reflex, the real circuit's 42 cells and 369 connections read from the two
  Giant Fibres.
* **The recheck:** W90 draw 1701 trained a second time, with the same result.
* **The floors** in this scene, once: the hand-written flies score as in the plain scene; every untrained fly scores the
  reflex's number.
* **Why 192:** at round 28's rates the first training fails on about 22 draws; if the rescue rule works as it did on round 28,
  TWO fails on about 11 of those fewer. 96 draws would leave the test near the 0.01 line.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **R1, the rescue:** a training FAILS when its audit score is below 0.72 (rounds 27 and 28's line). Paired by draw, the draws
  where exactly one of W90 and TWO fails are counted, and tested with the exact binomial test at one half (McNemar's exact
  test), as round 28 did, with both-fail and neither draws left out. Words: `TWO TRAININGS FAIL LESS OFTEN THAN ONE` /
  `TWO TRAININGS FAIL MORE OFTEN THAN ONE` / `TWO TRAININGS CANNOT BE TOLD APART FROM ONE ON FAILING`.
* **R2, the early line:** over all 384 W90 trainings, is a training whose return at iteration 25 is below 0.673 more likely to
  fail than one at or above it? Fisher's exact test, two-sided, on the two-by-two count (behind or not, failed or not).
  Words: `A TRAINING BEHIND AT ITERATION 25 FAILS MORE OFTEN` / `A TRAINING BEHIND AT ITERATION 25 FAILS LESS OFTEN` /
  `A TRAINING BEHIND AT ITERATION 25 CANNOT BE TOLD APART ON FAILING`.
* Two tests at alpha 0.01 each, no correction across them, as this series does; said beside the words.
* **The checks first:** each training there once and whole with the recipe, W90's inputs, the real wiring and the weight
  count; every training with a history that has iteration 25 and 149; the recheck the same; the floors the plain scene's;
  every untrained fly the reflex. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each arm's failures, mean, median, sd, least and most; how often TWO kept its second training;
  the draws where both of TWO's trainings fail; R2's count (behind and failed, behind and not, ahead and failed, ahead and
  not); the scores paired by draw, TWO against W90.

## 4. Expectations, written before the code (after seeing round 28)
* R1: LESS 75, CANNOT 24, MORE 1.
* R2: MORE 80, CANNOT 19, LESS 1.

## 5. What it would and would not mean
* **R1 LESS** would say a cheap fix works with this recipe: train twice and keep the training whose own return is higher,
  and fewer wide-field flies end stuck. It would not say why trainings get stuck, and it costs twice the training.
* **R2 MORE** would say a stuck training shows by iteration 25, so a failing training could be stopped early and restarted.
  The line was picked on round 28; this tests it on fresh draws, not the best line for these.
* Of this circuit in this scene, with this recipe; nothing here is of the animal. The left side's positions rest on a
  calibration read IN PART (Part 49).

## 6. The cost and the run (the gate never runs it)
384 trainings plus the recheck, at about 3 minutes each, 4 at a time: about five hours.
`node tools/ship/takeFlyEscapeW90Rescue.mjs run [--jobs N]` writes `brain/flyEscapeW90RescueRound.jsonl`, committed byte for
byte before `... read`. The command trains only jobs not yet in the file, so a container restart mid-run is resumed, and said
in the result. The verdict will be section 7, "The result".
