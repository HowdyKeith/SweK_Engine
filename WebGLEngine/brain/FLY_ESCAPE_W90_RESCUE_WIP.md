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

## 7. The result (read once, 2026-12-16, from `brain/flyEscapeW90RescueRound.jsonl` as committed unread at c5bbbf3fe; sha256 d8f187cd...)
The checks held: 384 trainings of W90, each once and whole with round 15's recipe on the real circuit, each with its return at
iterations 25 and 149; draw 1701 the same twice; the floors the plain scene's, every untrained fly the reflex. The run went
through in one pass (293.5 minutes, 4 at a time) and was not resumed: the log shows all 386 jobs in one run. The file was
neither read nor committed until the last job was in.

| arm | n | mean | median | sd | least | most | below the reflex | below 0.72 |
|---|---|---|---|---|---|---|---|---|
| W90 (first training) | 192 | 0.7446 | 0.7531 | 0.0194 | 0.6670 | 0.7564 | 0 | 28 |
| TWO (the better of two by its own return) | 192 | 0.7522 | 0.7540 | 0.0075 | 0.6863 | 0.7573 | 0 | 4 |
| SECOND (second training alone) | 192 | 0.7434 | 0.7531 | 0.0216 | 0.6678 | 0.7573 | 0 | 29 |

| question | test | word |
|---|---|---|
| R1 | McNemar's exact, paired by draw: W90 alone fails on 24 draws, TWO alone on 0; both on 4, neither on 164 (left out); p 1.192e-7 | `TWO TRAININGS FAIL LESS OFTEN THAN ONE` |
| R2 | Fisher's exact, all 384 trainings: behind and failed 28, behind and not 72, ahead and failed 29, ahead and not 255; p 5.691e-5 | `A TRAINING BEHIND AT ITERATION 25 FAILS MORE OFTEN` |

Two tests at alpha 0.01 each, no correction across them; both rules were chosen on round 28's records; the left side's
positions rest on a calibration read IN PART (Part 49). Described: TWO kept its second training on 92 of 192 draws; both of
its trainings failed on 4; scores paired by draw, TWO against W90, 71 above, 21 below, 100 equal.

**Against the expectations:** R1 LESS (75): **came**; R1 CANNOT (24) and MORE (1): **did not come**. R2 MORE (80): **came**;
R2 CANNOT (19) and LESS (1): **did not come**.

**What it says.** Training a wide-field fly twice and keeping the training whose own return at the end is higher takes the
failures from 28 of 192 to 4, on draws no round had trained; the 4 are the draws where both trainings failed, so the rule
never picked a failing training over a good one. And a training whose return is below 0.673 at iteration 25 fails more often
than one at or above it, on fresh trainings. Section 5 said what that does and does not mean: it says the fix works with this
recipe and that a stuck training often shows early, not why trainings get stuck. It costs twice the training.

**Read after seeing the results, and not tested:**
* **The early line is far weaker here than on the records it was chosen on.** On round 28 it caught 10 of 11 failures with 17
  false flags. Here it caught 28 of 57 failures (49%) and flagged 72 trainings that went on to pass, so 72 of the 100 it
  flagged were fine. It separates failing from passing trainings (R2), but as a rule for stopping and restarting a training at
  iteration 25 it would miss half the failures and restart many good ones. That is the cost of choosing a line on 11 failures.
* W90 failed more often here (28 of 192, 14.6%) than in round 28 (11 of 96, 11.5%); section 2 sized the round on about 22.
  The first and second trainings failed at the same rate (28 and 29), as two trainings on fresh draws should.
* Two failures in one draw happened on 4 draws; at about 15% each, independent trainings would give about 4 (192 times
  0.146 times 0.151). So nothing here says a draw itself makes failing more likely; that was not tested.
* TWO's median (0.7540) is a little above W90's (0.7531), and TWO came out ahead on 71 draws against 21: keeping the better of
  two lifts the typical fly slightly as well as the failures. Round 28's SIDES median was 0.7519, from other draws; no SIDES
  fly was trained here, so TWO against SIDES is not compared.
Of this circuit in this scene, with this recipe; the scene is flat, and nothing here is of the animal.
