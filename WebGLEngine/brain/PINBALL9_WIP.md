# Pinball round 9: does a brain told where the ball is relative to the flippers play unseen tables better? (registration)

**Registered 2026-12-17, before any code of this round exists.** Keith chose this round, together with escape round 32
(`brain/FLY_ESCAPE_RESTART_WIP.md`).

**Seen before this was written:** round 8 (`brain/PINBALL8_WIP.md` section 7): MANY, trained on many drawn tables and given the
ball's position in table coordinates, could not be told apart from the script on twelve unseen tables by the registered test
(414 balls to 511, 275 equal); with ties dropped it would read SHORTER (p 1.6e-3). Read after the scores and not tested: MANY was
below the script on all seven tables whose flipper gap was positive. Round 6's rule moves each flipper (and its inlane wall)
sideways by the gap, so a brain given table coordinates cannot see where the flippers are. Nothing below has been built or
trained.

## 1. The tables
* Every table is drawn by round 6's rule (`makeVariant(k)`), played by `PinballSimV`, **the plunger fixed at 0.5**, as round 8.
* **Training:** exactly round 8's: each ball the trainer plays is on table makeVariant(its own seed), with round 8's trainer seeds
  and battery seed 750000. So REL trains on the very balls and tables MANY trained on; only the inputs differ.
* **Validation:** 10 fresh tables, k = 311 to 320; balls 860001 to 860100, ball i on table 311 + (i mod 10).
* **The audit: twelve fresh tables, k = 213 to 224,** 100 balls each, seeds **990001 to 991200**, ball j (from 0) on table 213 +
  floor(j / 100). None of these tables or balls was used by rounds 1 to 8 (the gate checks this).
* **Home, described:** round 4's own table, balls 991301 to 991400.

## 2. The players
* **REL**: `FlightPolicy` 7 -> 16 -> 16 -> 3, trained as round 8's MANY (round 2's recipe, 100 iterations, population 48, battery
  750000, return = seconds of play), given **seven numbers**: the ball's x less the left flipper's pivot x, over 10; the ball's x
  less the right flipper's pivot x, over 10; the ball's y less the flippers' pivot y, over 20; the ball's speed across and down,
  over 40; and the two flipper angles as round 8's. The resting observation in the shooter lane is the same seven numbers of the
  resting ball. Said plainly: the two x numbers together tell the brain the gap, which MANY was never told; REL is "told where the
  flippers are", not merely "given other coordinates". Eight brains, trainer seeds 1 to 8; brain 1 trained a second time and must
  come out the same. Champion: the highest mean seconds on the validation balls, chosen before the audit.
* **MANY**: round 8's champion (brain 5, `brain/pinball8Round.jsonl`, read by its sha256), given round 8's six numbers.
* **SCRIPTED** told each table's own flippers (round 6's `scriptedOn`), and **NONE** (never flips).
* MANY, SCRIPTED and NONE are recorded on the audit and home balls and committed **before any REL training** (the baseline).

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, seconds of play, REL against SCRIPTED** on the twelve audit tables, exact sign test paired by ball (round 6's, in log
  space). Words: `TOLD WHERE THE FLIPPERS ARE THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES` / `TOLD WHERE
  THE FLIPPERS ARE THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES` / `TOLD WHERE THE FLIPPERS ARE THE BRAIN
  CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES`.
* **Q2, seconds of play, REL against MANY** on the same balls, the same test. Words: `TELLING THE BRAIN WHERE THE FLIPPERS ARE
  KEEPS THE BALL ALIVE LONGER ON NEW TABLES` / `TELLING THE BRAIN WHERE THE FLIPPERS ARE KEEPS THE BALL ALIVE SHORTER ON NEW
  TABLES` / `TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES`.
* **The round's word is the registered test's: a tie counts against the claim**, as in every earlier round. **The ties-dropped
  reading** of each question (the same sign test on the balls where the two differ, the same three words) is printed beside the
  word and is not the round's word, as round 8.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** every REL brain once with the recipe on the drawn tables; the recheck the same; the champion the one the
  records choose; the baseline MANY round 8's committed brain 5; every audit and home ball once for every player on its own
  table; every launch at 0.5. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median seconds and points and balls alive at the limit; per table, with the
  gap; REL against NONE; points; home; each REL brain's validation return.

## 4. Expectations, written before the code
* Q1: CANNOT 70, SHORTER 20, LONGER 10. Ties-dropped: SHORTER 45, CANNOT 40, LONGER 15.
* Q2: CANNOT 75, LONGER 20, SHORTER 5. Ties-dropped: LONGER 50, CANNOT 40, SHORTER 10.

## 5. What it would and would not mean
* **Q2 LONGER** (or its ties-dropped reading) would say part of round 8's gap to the script was the brain not knowing where the
  flippers are. **CANNOT** says this round does not show it at this recipe and budget.
* Of tables drawn by one rule in one simulation; nothing here is of Visual Pinball X or a real machine.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takePinball9.mjs baseline` records MANY, SCRIPTED and NONE, committed before any training. Then
`node tools/ship/takePinball9.mjs run [--jobs N]`: nine trainings (about 22 minutes each, as round 8's) and the audit, into
`brain/pinball9Round.jsonl`, committed whole before `... read`. A resumed run is said in the result. The verdict will be section
7, "The result".
