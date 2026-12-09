# The fly escapes: how wide must a cell's field be to match a whole side? (registration)

**Registered 2026-12-09, before any code of this round exists.** Escape round 25 of this series, the backlog row
`fly-escape-rf-width`. Keith asked for it.

**Seen before this was written:** the inputs round (`brain/FLY_ESCAPE_RF_INPUTS_WIP.md`): its registration, result and
code. With fields of sigma 60 degrees (WIDE), every fly ended above the reflex, mean 0.719, against RF's 0.660 at sigma 30,
but below SIDES (0.752) on 31 of 32 draws. In that round, BOTH (each cell given its side's number and its field's) could
not be told from SIDES. `brain/rl/escapeEnv.mjs`'s fieldWeight takes a width. No fly of this round has been trained.

## 1. The arms
Each arm is the inputs round's RF with one stated width for every field (the cells' Part 48 azimuths unchanged), or SIDES:
* **W60**: sigma 60, the inputs round's WIDE again, on fresh draws.
* **W90**: sigma 90.
* **W120**: sigma 120.
* **SIDES**: round 15's SIDES, unchanged.

A wider Gaussian field covers more of its side, but also reaches further across the midline: at sigma 120 a field centred
60 degrees left weighs a mover 60 degrees right at about 0.61. So wider is not certain to be better. The widths are stated,
not fitted.

**The scene** is the receptive-field scene with three blocks of 40 numbers after the sided view: the fields at sigma 60, 90
and 120. With no fields it is the plain sided scene, to the bit.

## 2. The draws and the training
* **Draws 1401 to 1432** (32). No escape round on any branch has trained them: rounds have used up to 1348.
* Four arms on each draw: 128 trainings, round 15's recipe, started at the reflex, the real circuit's 42 cells and 369
  connections read from the two Giant Fibres.
* **The recheck:** W90 draw 1401 trained a second time, with the same result.
* **The floors** in the new scene, once: the hand-written flies score as in the plain scene; every untrained fly of every
  arm scores the reflex's number.

## 3. The questions (each read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test paired by draw; a tie counted against the claim)
Four tests, with no correction across them. That is said beside the verdicts.
* **Q60, Q90, Q120**: each width against SIDES. Words: `<ARM> ESCAPES BETTER THAN SIDES` / `<ARM> ESCAPES WORSE THAN
  SIDES` / `<ARM> CANNOT BE TOLD APART FROM SIDES`.
* **U**: W120 against W90. Words: `W120 ESCAPES BETTER THAN W90` / `... WORSE THAN W90` / `W120 CANNOT BE TOLD APART FROM
  W90`.
* **The width** (a reading of the three Q words, not a fourth test): the narrowest of 60, 90 and 120 whose Q word is not
  WORSE, or "none of the three".
* **The checks first:** each training there once, with the recipe, its arm's inputs, the real wiring and the weight count;
  every training has a history; the recheck the same; the floors the plain scene's; every untrained fly the reflex. A failure
  is the first line, and nothing is weighed.
* **Described, not tested:** each arm's mean, median, sd, least and most; how many below the reflex and below 0.72; the mean
  training return at iterations 0, 25, 75 and 149; and, with the reflex flying on the audit lives, each width's mean field
  weight on movers on the cell's own side and on the far side.

## 4. Expectations, written before the code
* Q60 WORSE: 85 (the inputs round again).
* Q90: WORSE 55, CANNOT 40, BETTER 5.
* Q120: WORSE 45, CANNOT 45, BETTER 10.
* U: CANNOT 50, BETTER 30, WORSE 20.

## 5. What it would and would not mean
* **A width that matches SIDES** would say that a field which sees enough of a side does what the side does, and the
  position of its centre does not stop it. The positions themselves are the next row, `fly-escape-rf-positions-after-fix`.
* **All three WORSE**, with W120 no better than W90, would say widening stops helping before it matches a side; the
  leak across the midline is the likely cost, which the described weights show but do not test.
* As before, the left side's positions rest on a calibration read IN PART (Part 49), and the scene is flat, so only azimuth
  is used. Of this circuit in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
128 trainings plus the recheck, at about 3.5 minutes each: about two hours on four cores, longer while the oracle round
runs beside it. `node tools/ship/takeFlyEscapeRfWidth.mjs run [--jobs N]` writes `brain/flyEscapeRfWidthRound.jsonl`,
committed byte for byte before `... read`. The verdict will be section 7, "The result".
