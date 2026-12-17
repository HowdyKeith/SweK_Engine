# Pinball round 8: does training on many tables play unseen tables better? (registration)

**Registered 2026-12-17, before any code of this round exists.** Keith chose this round, together with escape round 31
(`brain/FLY_ESCAPE_EARLY_WARNING_WIP.md`).

**Seen before this was written:** round 6 (`brain/PINBALL6_WIP.md` section 8): round 5's TIME brain 1, trained on round 4's table
alone, played twelve variant tables and could not be told apart from SCRIPTED on time by the registered test (366 balls to 480,
354 equal); with ties dropped that would have read SHORTER (p 1.0e-4), most on the steeper tables. Round 7 found the same tie
pattern. Nothing below has been built or trained.

## 1. The tables
* Every table is drawn by round 6's rule (`brain/pinball/pinballVariant.mjs`, `makeVariant(k)`: the slope 20 to 32, the flipper
  gap -0.4 to 0.4, 2 to 5 bumpers), played by round 6's `PinballSimV`, **the plunger fixed at 0.5**.
* **Training:** each ball the trainer plays (its fresh balls and its battery) is played **on table makeVariant(s)**, where s is
  that ball's own seed. So every training ball is on a table of its own; the trainer's seeds are all 109,729 or more (the gate
  lists them), far from any table below.
* **Validation:** 10 tables, k = 301 to 310; balls 850001 to 850100, ball i on table 301 + (i mod 10).
* **The audit: twelve tables no player trained on, k = 201 to 212,** 100 balls each, seeds **980001 to 981200**, ball j (from 0) on
  table 201 + floor(j / 100). None of these tables or balls was used by rounds 1 to 7 (the gate checks this).
* **Home, described:** round 4's own table, balls 981301 to 981400.

## 2. The players
* **MANY**: `FlightPolicy` 6 -> 16 -> 16 -> 3 trained by `trainDockES` with round 2's recipe (100 iterations, population 48, sigma
  0.1, learning rate 0.05, 8 fresh balls an iteration, a battery of 24 balls) from battery seed **750000**, every ball on its own
  table as above. Return = seconds of play only, as round 5's TIME. Eight brains, trainer seeds 1 to 8; brain 1 trained a second
  time and must come out the same. Champion: the highest mean return on the validation balls, chosen before the audit.
* **ONE**: round 5's TIME champion (brain 1, `brain/pinball5Round.jsonl`, read by its sha256), the brain round 6 played, trained on
  round 4's table alone with the same recipe. The bar for "many tables" against "one".
* **SCRIPTED** told each table's own flippers (round 6's `scriptedOn`), and **NONE** (never flips).
* ONE, SCRIPTED and NONE are recorded on the audit and home balls and committed **before any MANY training** (the baseline).

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, seconds of play, MANY against SCRIPTED** on the twelve audit tables, exact sign test paired by ball (round 6's, in log
  space, as 1,200 balls overflow the older one). Words: `TRAINED ON MANY TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE
  SCRIPT ON NEW TABLES` / `TRAINED ON MANY TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES` /
  `TRAINED ON MANY TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES`.
* **Q2, seconds of play, MANY against ONE** on the same balls, the same test. Words: `TRAINING ON MANY TABLES KEEPS THE BALL ALIVE
  LONGER ON NEW TABLES THAN TRAINING ON ONE` / `TRAINING ON MANY TABLES KEEPS THE BALL ALIVE SHORTER ON NEW TABLES THAN TRAINING ON
  ONE` / `TRAINING ON MANY TABLES CANNOT BE TOLD APART FROM TRAINING ON ONE ON NEW TABLES`.
* **The round's word is the registered test's: a tie counts against the claim**, as in every earlier round. **Also registered
  here, before the code: the ties-dropped reading** of each question (the same sign test on the balls where the two differ), with
  the same three words. It is printed beside the word and is not the round's word. Rounds 6 and 7 showed the two can disagree when
  many balls are ties (both players alive the full minute); saying both before the run stops either from being picked after it.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** every MANY brain once with the recipe on the drawn tables; the recheck the same; the champion the one the
  records choose; the baseline ONE round 5's committed brain 1; every audit and home ball once for every player on its own table;
  every launch at 0.5. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median seconds and points and balls alive at the limit; per table; MANY
  against NONE; points; home; each MANY brain's validation return.

## 4. Expectations, written before the code
* Q1: SHORTER 40, CANNOT 55, LONGER 5. Ties-dropped: SHORTER 55, CANNOT 40, LONGER 5.
* Q2: LONGER 30, CANNOT 62, SHORTER 8. Ties-dropped: LONGER 45, CANNOT 47, SHORTER 8.

## 5. What it would and would not mean
* **Q2 LONGER** would say the gap round 6 found is from training on one table, and drawing tables while training closes some of it.
  **CANNOT** says this recipe at this budget does not show it; it would not say no training could.
* Of tables drawn by one rule in one simulation; nothing here is of Visual Pinball X or a real machine.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takePinball8.mjs baseline` records ONE, SCRIPTED and NONE, committed before any training. Then
`node tools/ship/takePinball8.mjs run [--jobs N]`: nine trainings (about an hour each, as round 5's) and the audit, into
`brain/pinball8Round.jsonl`, committed whole before `... read`. A resumed run is said in the result. The verdict will be section 7,
"The result".
