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

## 7. The result (read once, 2026-12-17, from `brain/pinball8Round.jsonl` as committed unread at e03cc0a81; sha256 d02521937f47...)
The checks held: eight MANY brains once with the recipe on the drawn tables, brain 1 the same twice, the champion the one the
records choose, the baseline round 5's TIME brain 1, SCRIPTED and NONE, every audit and home ball once for every player on its
own table, every launch at 0.5. The round ran once, in one run of 113.5 minutes at 2 jobs, with no restart (the brains took 21.1
to 25.8 minutes each, the recheck 21.0; the registration's estimate of about an hour each was too high).

MANY validation mean seconds by brain (100 balls, 850001 to 850100, on tables 301 to 310): 1 32.90, 2 36.01, 3 38.19, 4 37.31,
**5 40.98**, 6 36.01, 7 38.56, 8 38.00. The champion is brain 5.

| player (1,200 audit balls, 980001 to 981200, on tables 201 to 212) | mean s | median s | mean points | median points | alive at 60 s |
|---|---|---|---|---|---|
| MANY (brain 5) | 37.77 | 41.36 | 1540 | 1500 | 453 |
| ONE (round 5's TIME brain 1) | 35.78 | 36.19 | 1629 | 1500 | 418 |
| SCRIPTED | 40.23 | 48.94 | 1131 | 1000 | 530 |
| NONE | 5.23 | 5.36 | 131 | 100 | 0 |

| question | sign test, paired by ball, a tie counted against the claim | word |
|---|---|---|
| Q1 | MANY against SCRIPTED on seconds: 414 above, 511 below, 275 equal, p 1.0 | `TRAINED ON MANY TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES` |
| Q2 | MANY against ONE on seconds: 525 above, 412 below, 263 equal, p 1.0 | `TRAINING ON MANY TABLES CANNOT BE TOLD APART FROM TRAINING ON ONE ON NEW TABLES` |

Two tests at alpha 0.01 each, no correction across them. The ties-dropped readings, registered beside the words and not the
words: Q1 414 to 511, p 1.6e-3, SHORTER; Q2 525 to 412, p 2.5e-4, LONGER.

| table | slope | gap | bumpers | MANY s | ONE s | SCRIPTED s | MANY against SCRIPTED |
|---|---|---|---|---|---|---|---|
| 201 | 29.44 | 0.188 | 4 | 32.90 | 29.94 | 34.53 | 39 above, 47 below, 14 equal |
| 202 | 27.67 | -0.163 | 2 | 39.12 | 42.00 | 46.24 | 22 above, 46 below, 32 equal |
| 203 | 30.01 | -0.106 | 3 | 46.41 | 40.53 | 48.82 | 33 above, 37 below, 30 equal |
| 204 | 27.70 | -0.159 | 2 | 41.49 | 38.99 | 40.21 | 34 above, 30 below, 36 equal |
| 205 | 25.16 | -0.385 | 3 | 56.10 | 56.60 | 56.91 | 9 above, 9 below, 82 equal |
| 206 | 23.32 | -0.225 | 4 | 47.64 | 50.12 | 40.52 | 40 above, 24 below, 36 equal |
| 207 | 20.41 | 0.185 | 3 | 29.63 | 30.43 | 34.22 | 37 above, 54 below, 9 equal |
| 208 | 31.61 | 0.346 | 4 | 27.43 | 25.01 | 29.34 | 44 above, 51 below, 5 equal |
| 209 | 22.47 | 0.266 | 4 | 32.99 | 25.79 | 37.71 | 37 above, 58 below, 5 equal |
| 210 | 23.15 | 0.112 | 4 | 38.25 | 32.84 | 40.61 | 40 above, 47 below, 13 equal |
| 211 | 22.40 | 0.242 | 2 | 29.23 | 29.65 | 34.64 | 39 above, 52 below, 9 equal |
| 212 | 20.30 | 0.283 | 4 | 32.03 | 27.51 | 38.95 | 40 above, 56 below, 4 equal |

Described: on seconds, MANY against NONE 1,110 above, 57 below, 33 equal; on points, MANY against SCRIPTED 709 above, 385 below,
106 equal. At home (round 4's table, balls 981301 to 981400) MANY kept the ball 42.27 s a ball; against SCRIPTED 45 above, 37
below, 18 equal; against ONE 45 above, 35 below, 20 equal.

**Against the expectations:** Q1 SHORTER (40): **did not come**; Q1 CANNOT (55): **came**; Q1 LONGER (5): **did not come**.
Ties-dropped Q1 SHORTER (55): **came**. Q2 LONGER (30): **did not come**; Q2 CANNOT (62): **came**; Q2 SHORTER (8): **did not
come**. Ties-dropped Q2 LONGER (45): **came**.

**What it says.** By the registered test both questions are CANNOT, and both are again partly the tie rule's: a quarter of the
balls end equal, and those count against each claim. Read with ties dropped, as registered beside the words, training on many
tables does help on tables the brain has never seen (525 balls to 412 against the brain trained on one table; 37.8 s a ball
against 35.8, 453 balls alive at 60 s against 418), and it still does not reach the script on time (414 to 511; 37.8 s against
40.2). It keeps its points lead over the script (1,540 a ball to 1,131). So drawing tables while training closes part of the gap
round 6 found, not all of it, at this recipe and budget.

**Read after seeing the scores, and not tested:**
* The per-table rows split by the flipper gap. On the seven tables where the gap is positive (201, 207 to 212), MANY is below the
  script on every one, and above ONE on five of them (209: 33.0 s against 25.8). On the five where it is negative (202 to 206),
  MANY is above the script on two (204, 206) and the three are near even on 205, where 82 balls of 100 end equal.
* MANY is cheaper to train than the registration thought: about 22 minutes a brain at 2 jobs, against round 7's hour.
* At home MANY plays round 4's table about as well as ONE (42.3 s; 45 to 35), so the drawn tables did not cost it the table it
  was not trained on specifically.
Of tables drawn by one rule in one simulation and this trainer; nothing here is of Visual Pinball X or a real machine.
