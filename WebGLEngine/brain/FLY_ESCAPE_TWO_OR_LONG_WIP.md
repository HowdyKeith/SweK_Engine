# The fly escapes: is it the second try, or just the doubled training? (registration)

**Registered 2026-12-16, before any code of this round exists.** Escape round 30 of this series. Keith asked for it.

**Seen before this was written:** round 29 (`brain/FLY_ESCAPE_W90_RESCUE_WIP.md` section 7). Training W90 twice, on two draws,
and keeping the training with the higher return of its own at iteration 149 (TWO) took the failures below 0.72 from 28 of 192
draws to 4. But TWO costs two trainings. This round asks whether one training given the same budget does as well.

**A fact of the trainer, read before this was written** (`brain/rl/dockPolicy.js`, `trainDockES`): nothing in the walk depends
on the number of iterations. The noise, the steps and the episodes of iteration `it` are the same whether the training runs 150
iterations or 300, and the trainer hands back the best point of the whole walk on its battery. So a training of 300 iterations
on draw k IS round 29's W90 training on draw k, carried on for 150 more. The question is therefore **keep going against start
again**, at the same cost.

## 1. The arms
* **LONG** (new): W90 on draw k with round 15's recipe but **300 iterations** instead of 150. Nothing else changes: round 27's
  scene (57 numbers, sigma 90), started at the reflex, the real circuit's 42 cells and 369 connections read from the two Giant
  Fibres, population 96, the same battery.
* **TWO** (round 29's, from its committed records, not trained again): the better of W90 on draw 1700+k and on draw 1900+k by
  the trainer's own return at iteration 149.
* **W90** (round 29's, the same records): one training of 150 iterations on draw 1700+k. Described only.

## 2. The draws and the training
* **Draws 1701 to 1892** (192), the draws of round 29's W90, on purpose: LONG on draw k carries on W90's walk on draw k, so the
  pairing is exact. They are not fresh draws; TWO and W90 are already read (round 29's verdict), and LONG is not.
* 192 trainings of 300 iterations.
* **The recheck:** LONG on draw 1701 trained a second time, with the same result.
* **The carry-on check:** LONG's history at iterations 0, 50 and 100 must equal round 29's W90 history at those iterations on the
  same draw, to the bit, on every draw. This shows the first half of each LONG walk is W90's.
* Round 29's results file is read by its sha256 (d8f187cd...) as committed at c5bbbf3fe; a different file is a failed check.
* No floors: the scene and the hand-written flies are round 29's, and its floors held.
* **What the test can see:** TWO fails on 4 draws. If LONG fails about as often as W90 (28), Q1 tells them apart; if LONG
  rescues about half of W90's failures (about 14), Q1 probably cannot. More draws would need more of TWO's trainings too.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, failing:** a training FAILS when its audit score is below 0.72. Paired by draw, the draws where exactly one of LONG and
  TWO fails are tested with the exact binomial test at one half (McNemar's exact test); both-fail and neither draws are left
  out. Words: `ONE LONG TRAINING FAILS LESS OFTEN THAN TWO TRAININGS` / `ONE LONG TRAINING FAILS MORE OFTEN THAN TWO
  TRAININGS` / `ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON FAILING`.
* **Q2, the score:** LONG's audit score against TWO's, paired by draw, the exact two-sided sign test, ties left out of the
  test and counted against the claim in the words (a word needs p at most 0.01). Words: `ONE LONG TRAINING SCORES HIGHER
  THAN TWO TRAININGS` / `ONE LONG TRAINING SCORES LOWER THAN TWO TRAININGS` / `ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO
  TRAININGS ON SCORE`.
* Two tests at alpha 0.01 each, no correction across them, as this series does; said beside the words.
* **The checks first:** each LONG training there once and whole with the 300-iteration recipe, W90's inputs, the real wiring
  and the weight count; its history with iterations 0, 50, 100 and 299; the carry-on check; the recheck the same; round 29's
  file the committed one. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each arm's failures, mean, median, sd, least and most; LONG against W90 on failing and on score
  (how many of W90's failures carrying on rescued); how often LONG's handed-back point came from its second half (its battery
  return then above W90's).

## 4. Expectations, written before the code
* Q1: LONG FAILS MORE OFTEN 50, CANNOT 45, LESS 5. A stuck walk may stay stuck, and starting again escapes it; but the test is
  weak if carrying on rescues half.
* Q2: HIGHER 35, CANNOT 45, LOWER 20. 150 more iterations may lift the typical fly more than a second try does.

## 5. What it would and would not mean
* **Q1 MORE** would say, with this recipe, a stuck W90 training is better restarted on another draw than carried on, at the
  same cost. **Q1 LESS** would say carrying on is the cheaper fix. **CANNOT** says this round cannot choose between them on
  failing.
* Q2 is about the typical fly, not the failures.
* Of this circuit in this scene, with this recipe; nothing here is of the animal. The left side's positions rest on a
  calibration read IN PART (Part 49).

## 6. The cost and the run (the gate never runs it)
193 trainings of 300 iterations, about 6 to 7 minutes each, 4 at a time: about five and a half hours, longer while the pinball
round shares the cores. `node tools/ship/takeFlyEscapeTwoOrLong.mjs run [--jobs N]` writes `brain/flyEscapeTwoOrLongRound.jsonl`,
committed byte for byte before `... read`. The command trains only jobs not yet in the file, so a container restart mid-run is
resumed, and said in the result. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-16, from `brain/flyEscapeTwoOrLongRound.jsonl` as committed unread at 5209f3283; sha256 5aa7f681...)
The checks held: 192 LONG trainings of W90, each once and whole with 300 iterations on the real circuit, each carrying on round
29's W90 walk at iterations 0, 50 and 100; draw 1701 the same twice; round 29's records the committed file. The run went through
in one pass (412.9 minutes, 3 at a time, sharing the cores with pinball round 5 for its first 216 minutes) and was not resumed:
the log shows all 193 jobs in one run. The file was neither read nor committed until the last job was in.

| arm | n | mean | median | sd | least | most | below the reflex | below 0.72 |
|---|---|---|---|---|---|---|---|---|
| LONG (one training, 300 iterations) | 192 | 0.7484 | 0.7543 | 0.0167 | 0.6670 | 0.7578 | 0 | 15 |
| TWO (round 29: the better of two by its own return) | 192 | 0.7522 | 0.7540 | 0.0075 | 0.6863 | 0.7573 | 0 | 4 |
| W90 (round 29: one training, 150 iterations) | 192 | 0.7446 | 0.7531 | 0.0194 | 0.6670 | 0.7564 | 0 | 28 |

| question | test | word |
|---|---|---|
| Q1 | McNemar's exact, paired by draw: LONG alone fails on 12 draws, TWO alone on 1; both on 3, neither on 176 (left out); p 3.418e-3 | `ONE LONG TRAINING FAILS MORE OFTEN THAN TWO TRAININGS` |
| Q2 | sign test, paired by draw: LONG above TWO on 108, below on 70, equal on 14; p 9.668e-2 | `ONE LONG TRAINING CANNOT BE TOLD APART FROM TWO TRAININGS ON SCORE` |

Two tests at alpha 0.01 each, no correction across them; TWO and W90 are round 29's, already read; the left side's positions
rest on a calibration read IN PART (Part 49). Described: against W90 on failing, LONG alone 0, W90 alone 13, both 15, so carrying
on rescued 13 of W90's 28 failures and made no good training fail; LONG handed back a point other than W90's on 160 of 192
draws; scores paired by draw, LONG against W90, 130 above, 30 below, 32 equal.

**Against the expectations:** Q1 MORE (50): **came**; Q1 CANNOT (45) and LESS (5): **did not come**. Q2 CANNOT (45): **came**;
Q2 HIGHER (35) and LOWER (20): **did not come**.

**What it says.** At the same cost, two trainings of W90 with the better one kept fail less often than one training carried on
twice as long: 15 failures against 4 of 192, and the draws that split went 12 to 1. Section 5 said what that means: with this
recipe a stuck W90 training is better restarted on another draw than carried on. Carrying on is not useless -- it rescued 13 of
W90's 28 failures and never made a good training fail -- but a second draw rescues more. On the typical fly the two cannot be
told apart.

**Read after seeing the scores, and not tested:**
* On score LONG sits above TWO on more draws (108 to 70) and has the higher median (0.7543 against 0.7540), while its mean is
  lower (0.7484 against 0.7522). The pattern is a slightly better typical fly with a longer tail of failures, but the median gap
  is 0.0003 and Q2 did not reach 0.01.
* The 15 failures LONG leaves are W90's own failures carried on (W90 alone 13, both 15): a training that is stuck at 150
  iterations stays stuck at 300 about half the time, at the same least score, 0.6670.
* Round 29's limit held as written: TWO fails on only 4 draws, so the round could only find MORE or CANNOT on failing; it found
  MORE.
Of this circuit in this scene, with this recipe; nothing here is of the animal.
