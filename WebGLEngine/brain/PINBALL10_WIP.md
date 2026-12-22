# Pinball round 10: does a brain trained three times as long play unseen tables better? (registration)

**Registered 2026-12-17, before any code of this round exists.** Keith chose this round with the five others of the escape-and-
tally chat's list ("Lets do all 6").

**Seen before this was written:** round 8 (`brain/PINBALL8_WIP.md` section 7): MANY, trained 100 iterations on many drawn tables,
could not be told apart from the script on twelve unseen tables (414 balls to 511, 275 equal; ties dropped SHORTER, p 1.6e-3).
Round 9 (`brain/PINBALL9_WIP.md` section 7): telling the brain where the flippers are did not change that (REL against MANY 418 to
403, 379 equal; ties dropped p 0.63). Both rounds trained 100 iterations. Read from the trainer (`brain/rl/dockPolicy.js`
trainDockES), not from any record: its step size and noise do not change with the iteration count, and each iteration's balls
depend only on the iteration, so a training of 300 iterations from trainer seed s walks exactly round 8's brain s's first 100
iterations and then goes on. Nothing below has been built or trained.

## 1. The tables
* Every table is drawn by round 6's rule (`makeVariant(k)`), played by `PinballSimV`, **the plunger fixed at 0.5**, the limit 60 s
  of play, as rounds 8 and 9.
* **Training:** round 8's recipe with **300 iterations in place of 100**, nothing else changed (population 48, battery 750000,
  fresh balls each iteration, each ball on table makeVariant(its own seed), return = seconds of play, round 8's six numbers).
* **Validation:** 10 fresh tables, k = 321 to 330; balls 870001 to 870100, ball i on table 321 + (i mod 10).
* **The audit: twelve fresh tables, k = 225 to 236,** 100 balls each, seeds **992001 to 993200**, ball j (from 0) on table 225 +
  floor(j / 100). None of these tables or balls was used by rounds 1 to 9 (the gate checks this).
* **Home, described:** round 4's own table, balls 993301 to 993400.

## 2. The players
* **LONG**: `FlightPolicy` 6 -> 16 -> 16 -> 3, trained as above. Eight brains, trainer seeds 1 to 8; brain 1 trained a second time
  and must come out the same. Champion: the highest mean seconds on the validation balls, chosen before the audit, a tie to the
  lower seed.
* **The check that makes it a longer training of the same brains:** each LONG brain also records the trainer's best point over
  its first 100 iterations (by the trainer's own rule, read through its `onPoint` and `onIter` hooks, which change nothing). That
  point must be round 8's brain of the same seed, to the bit, for all eight.
* **MANY**: round 8's champion (brain 5, `brain/pinball8Round.jsonl`, read by its sha256).
* **SCRIPTED** told each table's own flippers (round 6's `scriptedOn`), and **NONE** (never flips).
* MANY, SCRIPTED and NONE are recorded on the audit and home balls and committed **before any LONG training** (the baseline).

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, seconds of play, LONG against MANY** on the twelve audit tables, exact sign test paired by ball (round 6's, in log space).
  Words: `TRAINING THREE TIMES AS LONG KEEPS THE BALL ALIVE LONGER ON NEW TABLES` / `TRAINING THREE TIMES AS LONG KEEPS THE BALL
  ALIVE SHORTER ON NEW TABLES` / `TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES`.
* **Q2, seconds of play, LONG against SCRIPTED** on the same balls, the same test. Words: `TRAINED THREE TIMES AS LONG THE BRAIN
  KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES` / `TRAINED THREE TIMES AS LONG THE BRAIN KEEPS THE BALL ALIVE SHORTER
  THAN THE SCRIPT ON NEW TABLES` / `TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES`.
* **The round's word is the registered test's: a tie counts against the claim**, as in every earlier round. **The ties-dropped
  reading** of each question is printed beside the word and is not the round's word, as rounds 8 and 9.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** every LONG brain once with the recipe; its best point at 100 iterations round 8's brain of its seed to the
  bit; the recheck the same; the champion the one the records choose; the baseline MANY round 8's committed brain 5; every audit
  and home ball once for every player on its own table; every launch at 0.5. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median seconds and points and balls alive at the limit; per table, with the
  gap; LONG against NONE; points; home; each LONG brain's validation return at 300 iterations and at its best point by 100 (the
  same seed, so what the 200 more iterations changed, brain by brain).

## 4. Expectations, written before the code
* Q1: CANNOT 60, LONGER 35, SHORTER 5. Ties-dropped: LONGER 50, CANNOT 45, SHORTER 5.
* Q2: CANNOT 70, SHORTER 25, LONGER 5. Ties-dropped: SHORTER 50, CANNOT 40, LONGER 10.
* The described validation: I expect most of the eight brains (6 or more) to be higher at 300 iterations than at their best by 100.

## 5. What it would and would not mean
* **Q1 LONGER** would say round 8's brains were short of training, and the budget, not the inputs, is part of the gap to the
  script. **CANNOT** says this round does not show it; it does not say no budget would.
* Of tables drawn by one rule in one simulation; nothing here is of Visual Pinball X or a real machine.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takePinball10.mjs baseline` records MANY, SCRIPTED and NONE, committed before any training. Then
`node tools/ship/takePinball10.mjs run [--jobs N]`: nine trainings of about an hour each (three times round 8's 22 minutes) and the
audit, into `brain/pinball10Round.jsonl`, committed whole before `... read`. A resumed run is said in the result. The verdict will
be section 7, "The result".

## 7. The result (read once, 2026-12-17, from results 83e08c9b8)
**The run.** One pass of 373.0 minutes at two jobs, no restart; the trainings took 69 to 82 minutes each. The results file (10
records, sha256 `c242b1a8f8e88b16b8d2d9c63d3975389d9b82ee171f3eef5034e0b41878f19b`) was committed whole before it was read. The
checks held, among them the one that makes this a longer training of the same brains: each LONG brain's best point by 100
iterations is round 8's brain of its seed, to the bit, for all eight.

**The reading, verbatim:**

    the checks hold: 8 LONG brains once with the recipe (300 iterations) on the drawn tables, each one's best point by 100 iterations round 8's brain of its seed to the bit, brain 1 the same twice, the champion the one the records choose, the baseline round 8's champion (brain 5), SCRIPTED and NONE, every audit and home ball once for every player on its own table, every launch at 0.5
    LONG validation mean seconds by brain, at 300 iterations (at its best by 100): 1 36.67 (34.43), 2 33.04 (34.07), 3 33.47 (39.78), 4 35.90 (33.85), 5 35.35 (35.35), 6 31.60 (34.51), 7 34.56 (37.16), 8 36.69 (30.06); the champion is brain 8
    player     mean s  median s  mean pts  median pts  alive at 60 s   (the twelve new tables, 1200 balls)
    LONG        41.63     55.86      1880        1700            582
    MANY        41.56     59.32      1677        1500            598
    SCRIPTED    42.90     60.00      1245        1100            626
    NONE         5.36      5.50       155         100              0
    table  slope  gap     bumpers  LONG s  MANY s  SCRIPTED s   LONG against MANY on seconds   LONG against SCRIPTED on seconds
      225  21.33   0.041        2   31.93   35.46       31.47   28 above, 40 below, 32 equal   43 above, 33 below, 24 equal
      226  25.25   0.012        2   39.91   39.17       39.90   40 above, 44 below, 16 equal   49 above, 39 below, 12 equal
      227  21.14  -0.387        5   57.02   57.80       56.91   7 above, 9 below, 84 equal   12 above, 8 below, 80 equal
      228  28.84  -0.018        3   40.65   42.77       43.17   34 above, 43 below, 23 equal   31 above, 43 below, 26 equal
      229  20.41  -0.223        2   40.71   39.90       45.55   27 above, 34 below, 39 equal   19 above, 34 below, 47 equal
      230  24.84  -0.124        3   47.55   49.30       48.43   29 above, 32 below, 39 equal   34 above, 33 below, 33 equal
      231  23.35   0.259        2   31.92   32.93       34.70   44 above, 45 below, 11 equal   44 above, 49 below, 7 equal
      232  20.32  -0.100        5   38.98   37.76       44.43   28 above, 32 below, 40 equal   20 above, 41 below, 39 equal
      233  26.28  -0.323        4   57.06   55.01       54.56   15 above, 9 below, 76 equal   18 above, 11 below, 71 equal
      234  26.01  -0.094        3   44.18   45.61       47.47   38 above, 37 below, 25 equal   30 above, 37 below, 33 equal
      235  27.72   0.008        2   33.42   27.02       32.94   47 above, 31 below, 22 equal   43 above, 32 below, 25 equal
      236  25.49   0.142        5   36.23   36.03       35.25   46 above, 45 below, 9 equal   39 above, 46 below, 15 equal
    Q1 (seconds of play, LONG against MANY, the same ball, the twelve new tables): 383 above, 401 below, 416 equal; exact two-sided p 1.000e+0
      TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES
      the ties-dropped reading (registered beside the word, not the word): 383 above, 401 below; p 5.438e-1: TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES
    Q2 (seconds of play, LONG against SCRIPTED, the same ball, the twelve new tables): 382 above, 406 below, 412 equal; exact two-sided p 1.000e+0
      TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES
      the ties-dropped reading (registered beside the word, not the word): 382 above, 406 below; p 4.126e-1: TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES
      (two tests at alpha 0.01 each, no correction across them)
    described: on seconds, LONG against NONE 1110 above, 34 below, 56 equal; on points, LONG against SCRIPTED 796 above, 312 below, 92 equal; at home (round 4's table, balls 993301 to 993400) LONG 40.18 s a ball, against SCRIPTED 42 above, 38 below, 20 equal, against MANY 37 above, 49 below, 14 equal

**Against the expectations.**
* Q1 `TRAINING THREE TIMES AS LONG CANNOT BE TOLD APART ON NEW TABLES`: in the 60 I gave CANNOT. Ties-dropped, CANNOT too (383
  against 401, p 0.54), in the 45 I gave it there; I had leaned LONGER at 50.
* Q2 `TRAINED THREE TIMES AS LONG THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES`: in the 70 I gave CANNOT.
  Ties-dropped, CANNOT too (382 against 406, p 0.41), where I had leaned SHORTER at 50.
* The described validation missed: I expected 6 or more of the 8 brains to be higher at 300 iterations than at their best by 100.
  Three were (brains 1, 4 and 8), brain 5 was the same, and four were lower (2, 3, 6 and 7). A brain's kept point is chosen by the
  trainer's own score, not by these validation balls, so a later best by its score can do worse on them.

**Not tested, after seeing the reading.**
* The champion moved: brain 8 was the lowest of the eight on validation at its best by 100 (30.06 s) and the highest at 300
  (36.69 s). Round 8's champion was brain 5.
* On points LONG is well ahead of the script (1880 against 1245 a ball, 796 balls above, 312 below) and of MANY (1677), while on
  seconds all three trained or scripted players are within about 1.3 s a ball. This repeats round 4's shape: the brains score more,
  they do not keep the ball longer.
* SCRIPTED keeps more balls alive at the limit (626 of 1200) than LONG (582) or MANY (598). That was described, not weighed.

**What it means.** Three times round 8's training budget is not shown to keep the ball alive longer on new tables, and the longer
trained brain is not shown to be apart from the script. Together with round 9 (inputs relative to the flippers, also CANNOT), the
two cheapest explanations for the brains not beating the script on seconds, the inputs and the budget, have each been tried once
without a showing. CANNOT says neither round showed it; it does not say no input or budget would. Of tables drawn by one rule in one
simulation; nothing here is of Visual Pinball X or a real machine.
