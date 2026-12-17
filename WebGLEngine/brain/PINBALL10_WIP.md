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
