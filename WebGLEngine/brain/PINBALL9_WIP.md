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

## 7. The result (read once, 2026-12-17, from `brain/pinball9Round.jsonl` as committed unread at d31076abf; sha256 140c2b828406...)
The checks held: eight REL brains once with the recipe on the drawn tables, brain 1 the same twice, the champion the one the
records choose, the baseline round 8's champion (brain 5), SCRIPTED and NONE, every audit and home ball once for every player on
its own table, every launch at 0.5. The round ran once, in one run of 119.5 minutes at 2 jobs, with no restart (the brains took
22.3 to 25.7 minutes each, the recheck 24.2).

REL validation mean seconds by brain (100 balls, 860001 to 860100, on tables 311 to 320): 1 36.34, 2 35.66, 3 37.42, **4 39.24**,
5 33.45, 6 37.09, 7 36.17, 8 35.94. The champion is brain 4.

| player (1,200 audit balls, 990001 to 991200, on tables 213 to 224) | mean s | median s | mean points | median points | alive at 60 s |
|---|---|---|---|---|---|
| REL (brain 4) | 36.05 | 38.90 | 1321 | 1200 | 467 |
| MANY (round 8's brain 5) | 35.45 | 36.18 | 1245 | 1100 | 453 |
| SCRIPTED | 37.50 | 42.77 | 937 | 800 | 501 |
| NONE | 5.03 | 5.16 | 104 | 0 | 0 |

| question | sign test, paired by ball, a tie counted against the claim | word |
|---|---|---|
| Q1 | REL against SCRIPTED on seconds: 392 above, 452 below, 356 equal, p 1.0 | `TOLD WHERE THE FLIPPERS ARE THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES` |
| Q2 | REL against MANY on seconds: 418 above, 403 below, 379 equal, p 1.0 | `TELLING THE BRAIN WHERE THE FLIPPERS ARE CANNOT BE TOLD APART ON NEW TABLES` |

Two tests at alpha 0.01 each, no correction across them. The ties-dropped readings, registered beside the words and not the
words: Q1 392 to 452, p 4.2e-2, CANNOT; Q2 418 to 403, p 0.63, CANNOT.

| table | slope | gap | bumpers | REL s | MANY s | SCRIPTED s | REL against SCRIPTED | REL against MANY |
|---|---|---|---|---|---|---|---|---|
| 213 | 20.15 | 0.108 | 2 | 22.85 | 21.61 | 24.35 | 27 above, 41 below, 32 equal | 31 above, 32 below, 37 equal |
| 214 | 25.38 | 0.343 | 2 | 29.59 | 28.98 | 28.85 | 48 above, 50 below, 2 equal | 46 above, 48 below, 6 equal |
| 215 | 28.05 | -0.170 | 3 | 36.38 | 33.53 | 43.16 | 24 above, 41 below, 35 equal | 43 above, 30 below, 27 equal |
| 216 | 24.64 | 0.380 | 4 | 28.30 | 28.43 | 29.34 | 37 above, 48 below, 15 equal | 45 above, 38 below, 17 equal |
| 217 | 21.95 | -0.354 | 3 | 57.24 | 56.42 | 53.57 | 19 above, 8 below, 73 equal | 10 above, 7 below, 83 equal |
| 218 | 29.16 | -0.061 | 3 | 37.80 | 41.35 | 45.00 | 33 above, 49 below, 18 equal | 34 above, 50 below, 16 equal |
| 219 | 24.05 | -0.394 | 2 | 56.52 | 56.13 | 55.85 | 13 above, 10 below, 77 equal | 7 above, 11 below, 82 equal |
| 220 | 22.81 | 0.174 | 2 | 39.69 | 36.84 | 40.93 | 42 above, 45 below, 13 equal | 50 above, 35 below, 15 equal |
| 221 | 27.15 | 0.294 | 3 | 16.07 | 17.04 | 18.40 | 36 above, 37 below, 27 equal | 30 above, 36 below, 34 equal |
| 222 | 25.06 | -0.137 | 4 | 49.57 | 48.40 | 46.09 | 35 above, 24 below, 41 equal | 29 above, 25 below, 46 equal |
| 223 | 27.46 | 0.136 | 5 | 33.01 | 32.23 | 36.20 | 39 above, 46 below, 15 equal | 48 above, 43 below, 9 equal |
| 224 | 31.75 | 0.385 | 2 | 25.56 | 24.38 | 28.25 | 39 above, 53 below, 8 equal | 45 above, 48 below, 7 equal |

Described: on seconds, REL against NONE 1,062 above, 58 below, 80 equal; on points, REL against SCRIPTED 699 above, 349 below,
152 equal. At home (round 4's table, balls 991301 to 991400) REL kept the ball 40.05 s a ball; against SCRIPTED 40 above, 40
below, 20 equal; against MANY 40 above, 38 below, 22 equal.

**Against the expectations:** Q1 CANNOT (70): **came**; Q1 SHORTER (20): **did not come**; Q1 LONGER (10): **did not come**.
Ties-dropped Q1 SHORTER (45): **did not come**; ties-dropped Q1 CANNOT (40): **came**. Q2 CANNOT (75): **came**; Q2 LONGER (20):
**did not come**; Q2 SHORTER (5): **did not come**. Ties-dropped Q2 LONGER (50): **did not come**; ties-dropped Q2 CANNOT (40):
**came**.

**What it says.** Both questions are CANNOT, and this time not only by the tie rule: with ties dropped both are CANNOT too.
Telling the brain where the flippers are did not make it keep the ball longer on tables it has never seen (418 balls to 403
against round 8's MANY; 36.1 s a ball against 35.5). So this round does not show that round 8's gap to the script was the brain
not knowing where the flippers are, at this recipe and budget. REL keeps the points lead over the script (1,321 a ball to 937).

**Read after seeing the scores, and not tested:**
* The gap split that prompted this round is still there. On the seven tables whose gap is positive (213, 214, 216, 220, 221, 223,
  224) REL is below the script on every one, as MANY was on round 8's seven; against MANY it is above on three of the seven and
  below on four. On the five with a negative gap REL is above the script on three (217, 219, 222). Knowing the flipper positions
  did not remove the positive-gap shortfall, so that split is not explained by the brain being blind to the gap.
* The ties-dropped Q1 reading came out at p 4.2e-2 (392 to 452), weaker than round 8's MANY against the script (p 1.6e-3) on
  other tables. The two rounds' audit tables differ, so this is not a comparison of REL with MANY; on this round's own tables
  MANY against the script is not computed by the registered reading.
* REL's validation spread (33.5 to 39.2 s) is like round 8's (32.9 to 41.0); the champion's lead on validation (39.2) did not
  carry to the audit (36.1), as round 8's did not (41.0 to 37.8).
Of tables drawn by one rule in one simulation and this trainer; nothing here is of Visual Pinball X or a real machine.
