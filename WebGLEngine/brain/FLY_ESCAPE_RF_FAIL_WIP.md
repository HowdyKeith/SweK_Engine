# The fly escapes: do wide fields fail to train more often than sides? (registration)

**Registered 2026-12-16, before any code of this round exists.** Escape round 28 of this series. Keith asked for it.

**Seen before this was written:** two rounds trained W90 (each of the 40 field cells reading its own field at its Part 48
azimuth, sigma 90) beside SIDES on the same draws, with round 15's recipe. Both times W90 ended more trainings below 0.72
than SIDES, and both times that was described, not tested:
* the width round (`brain/FLY_ESCAPE_RF_WIDTH_WIP.md` section 7), draws 1401 to 1432: W90 6 of 32, SIDES 0;
* round 27 (`brain/FLY_ESCAPE_RF_POSITIONS_WIP.md` section 7), draws 1501 to 1532: W90 5 of 32, SIDES 1.

The pattern was chosen as a question after it was seen twice. That is why it is asked here on fresh draws, and why the two
earlier counts are not pooled into this round's test. No fly of this round has been trained.

## 1. The arms
* **W90**: round 27's W90, unchanged (the same scene, cells, wiring and inputs).
* **SIDES**: round 15's SIDES, unchanged, in the same scene.

The scene is round 27's: the sided view with one block of 40 fields at sigma 90 after it (57 numbers).

## 2. The draws and the training
* **Draws 1601 to 1696** (96). No escape round on any branch has trained them: rounds have used up to 1532.
* Two arms on each draw: 192 trainings, round 15's recipe, started at the reflex, the real circuit's 42 cells and 369
  connections read from the two Giant Fibres.
* **The recheck:** W90 draw 1601 trained a second time, with the same result.
* **The floors** in this scene, once: the hand-written flies score as in the plain scene; every untrained fly of either arm
  scores the reflex's number.
* **Why 96:** across the two earlier rounds W90 failed on 11 of 64 trainings and SIDES on 1. At those rates 32 draws would give
  about 5 draws where only W90 fails, which the test below cannot tell from chance at 0.01; 96 draws would give about 16.

## 3. The question (read ONCE from the committed records; alpha 0.01, two-sided)
**F1, failing to train:** a training FAILS when its score is below 0.72, round 27's line. Paired by draw, the draws where
exactly one arm fails are counted: W90 fails and SIDES does not, against SIDES fails and W90 does not. The test is the exact
binomial test at one half on those draws (McNemar's exact test). Words: `WIDE FIELDS FAIL TO TRAIN MORE OFTEN THAN SIDES` /
`WIDE FIELDS FAIL TO TRAIN LESS OFTEN THAN SIDES` / `WIDE FIELDS CANNOT BE TOLD APART FROM SIDES ON FAILING TO TRAIN`.
* **A departure from this series, said plainly:** elsewhere a tie counts against the claim. Here a draw where both arms fail,
  or neither does, says nothing about which fails more often, so it is left out of the test, as McNemar's test does. With
  ties counted against the claim the question could not be answered at any size this round could afford.
* One test, so no correction is needed.
* **The checks first:** each training there once, with the recipe, its arm's inputs, the real wiring and the weight count;
  every training has a history; the recheck the same; the floors the plain scene's; every untrained fly the reflex. A failure
  is the first line, and nothing is weighed.
* **Described, not tested:** each arm's failures, mean, median, sd, least and most; how many below the reflex; the draws where
  both fail; the mean training return at iterations 0, 25, 75 and 149; the scores paired by draw (W90 above, below, equal),
  read as round 27's P2 was.

## 4. Expectations, written before the code (after seeing the two earlier rounds)
* F1: MORE 65, CANNOT 33, LESS 2.
* W90's sd larger than SIDES's (described): 85.

## 5. What it would and would not mean
* **MORE** would say that, with this recipe, a fly reading wide fields is more likely to end a training stuck well below
  where it could get, though its typical training matches SIDES. It would not say why: whether the 40 extra inputs make the
  start harder, or the fields mislead some draws.
* **CANNOT** would say the two earlier counts may have been the luck of those draws.
* Of this circuit in this scene, with this recipe; nothing here is of the animal. The left side's positions rest on a
  calibration read IN PART (Part 49).

## 6. The cost and the run (the gate never runs it)
192 trainings plus the recheck, at about 4 to 6 minutes each: about four hours on four cores.
`node tools/ship/takeFlyEscapeRfFail.mjs run [--jobs N]` writes `brain/flyEscapeRfFailRound.jsonl`, committed byte for byte
before `... read`. The command trains only jobs not yet in the file, so a container restart mid-run is resumed, and said in
the result. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-16, from `brain/flyEscapeRfFailRound.jsonl` as committed unread at 9badabadf; sha256 f1e8273b...)
The checks held: 192 trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; W90
draw 1601 the same twice; the floors the plain scene's, every untrained fly the reflex. The run went through in one pass
(138 minutes, 4 at a time) and was not resumed. **A correction:** the commit that holds the results (9badabadf) says the run
was resumed once after a container restart. That is wrong: the log shows all 194 jobs in one run. The commit cannot be
rewritten, so the correction is here. The file was neither read nor committed until the last job was in.

| arm | mean | median | sd | least | most | below the reflex | below 0.72 | mean return at iterations 0, 25, 75, 149 |
|---|---|---|---|---|---|---|---|---|
| SIDES | 0.7516 | 0.7519 | 0.0023 | 0.7442 | 0.7574 | 0 | 0 | 0.5724, 0.6956, 0.7333, 0.7398 |
| W90 | 0.7438 | 0.7523 | 0.0183 | 0.6806 | 0.7564 | 0 | 11 | 0.5725, 0.6856, 0.7160, 0.7304 |

| question | McNemar's exact test, paired by draw | word |
|---|---|---|
| F1 | W90 alone fails on 11 draws, SIDES alone on 0; both on 0, neither on 85 (left out); p 9.77e-4 | `WIDE FIELDS FAIL TO TRAIN MORE OFTEN THAN SIDES` |

One test at alpha 0.01; the left side's positions rest on a calibration read IN PART (Part 49). Described: the scores paired
by draw, W90 above SIDES on 46 draws, below on 50, equal on none.

**Against the expectations:** F1 MORE (65): **came**; F1 CANNOT (33): **did not come**; F1 LESS (2): **did not come**.
W90's sd larger than SIDES's (85, described): **came**, 0.0183 against 0.0023.

**What it says.** With round 15's recipe, a fly reading the 40 wide fields ends a training below 0.72 more often than a fly
reading the sides alone: 11 of 96 draws against none, on draws no round had trained. It is the third time the pattern has
been seen and the first time it was tested. Section 5 said what that does and does not mean: it says a wide-field training is
more likely to end stuck well below where it could get, not why.

**Read after seeing the scores, and not tested:**
* The typical training still matches. W90's median (0.7523) sits on SIDES's (0.7519), and the paired scores split 46 to 50.
  The gap in the mean (0.0078) is the eleven failures.
* The trouble shows early. By iteration 25 W90's mean return is already 0.010 below SIDES's, and by 75 it is 0.017 below,
  from the same start (0.5725 against 0.5724). Whether the failing draws are the ones that fall behind early was not looked at.
* SIDES's spread here (sd 0.0023, least 0.7442) is the narrowest of the three rounds; in round 27 one SIDES training fell
  below 0.72. So SIDES is not immune, but on these 96 draws it never failed.
Of this circuit in this scene, with this recipe; the scene is flat, and nothing here is of the animal.
