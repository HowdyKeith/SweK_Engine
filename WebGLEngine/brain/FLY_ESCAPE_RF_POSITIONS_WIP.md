# The fly escapes: do the measured field positions matter, asked of flies that learn with fields? (registration)

**Registered 2026-12-10, before any code of this round exists.** Escape round 27 of this series, the backlog row
`fly-escape-rf-positions-after-fix`. Keith asked for it.

**Seen before this was written:** the receptive-fields round (`brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md`), whose F2 asked
whether the measured positions beat shifted ones and could not tell them apart. Both arms there learned almost nothing
beyond the reflex, so F2 was asked of flies that had learned little from either. The width round
(`brain/FLY_ESCAPE_RF_WIDTH_WIP.md` section 7) then found fields that flies do learn from: at sigma 90, W90 could not be
told from SIDES (19 to 13). Its six trainings below 0.72 against SIDES's none were described, not tested. No fly of this
round has been trained.

## 1. The arms
* **W90**: the width round's W90, each of the 40 field cells reading its own field at its Part 48 azimuth, sigma 90.
* **W90S**: W90 with each cell given the field of the next cell of its type and side, the receptive-fields round's SHIFT
  order (`NEXT`, a rotation by one in each group), at sigma 90. The cells, their wiring and the scene are W90's; only which
  field each cell reads changes.
* **SIDES**: round 15's SIDES, unchanged.

**The scene** is the sided view with one block of 40 fields after it, at sigma 90 (57 numbers). With no fields it is the
plain sided scene, to the bit. W90 here reads the same numbers as the width round's W90 did from its middle block.

At sigma 90 neighbouring fields overlap a great deal, so a shift by one moves what a cell sees less than it did at sigma 30.
That is the cost of asking with flies that learn; it is said here, and the mean azimuth each cell is moved by is described.

## 2. The draws and the training
* **Draws 1501 to 1532** (32). No escape round on any branch has trained them: rounds have used up to 1432.
* Three arms on each draw: 96 trainings, round 15's recipe, started at the reflex, the real circuit's 42 cells and 369
  connections read from the two Giant Fibres.
* **The recheck:** W90S draw 1501 trained a second time, with the same result.
* **The floors** in the new scene, once: the hand-written flies score as in the plain scene; every untrained fly of every
  arm scores the reflex's number.

## 3. The questions (each read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test paired by draw; a tie counted against the claim)
Two tests, with no correction across them. That is said beside the verdicts.
* **P1**: W90 against W90S. Words: `THE MEASURED POSITIONS ESCAPE BETTER THAN SHIFTED ONES` / `THE MEASURED POSITIONS ESCAPE
  WORSE THAN SHIFTED ONES` / `THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES`.
* **P2**: W90 against SIDES, the width round's Q90 on fresh draws. Words: `W90 ESCAPES BETTER THAN SIDES` / `W90 ESCAPES
  WORSE THAN SIDES` / `W90 CANNOT BE TOLD APART FROM SIDES`.
* **The checks first:** each training there once, with the recipe, its arm's inputs, the real wiring and the weight count;
  every training has a history; the recheck the same; the floors the plain scene's; every untrained fly the reflex. A failure
  is the first line, and nothing is weighed.
* **Described, not tested:** each arm's mean, median, sd, least and most; how many below the reflex and below 0.72; the mean
  training return at iterations 0, 25, 75 and 149; the mean azimuth, in degrees, each field cell is moved by in W90S.

## 4. Expectations, written before the code
* P1: CANNOT 65, BETTER 25, WORSE 10.
* P2: CANNOT 60, WORSE 30, BETTER 10.
* W90 with more trainings below 0.72 than SIDES (described): 70.

## 5. What it would and would not mean
* **P1 BETTER** would say that, in flies that learn from fields, the measured positions help over positions moved by one
  within each type and side. **P1 CANNOT** would say this recipe does not use the positions at this width; it would not say
  that positions do not matter at a narrower width, where flies did not learn.
* **P2** asks again whether W90 matches SIDES; a second CANNOT would make the width round's reading firmer, a WORSE would say
  its 19 to 13 was the luck of those draws.
* The left side's positions rest on a calibration read IN PART (Part 49), and the scene is flat, so only azimuth is used. Of
  this circuit in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 trainings plus the recheck, at about 4 to 6 minutes each: about two hours on four cores, longer while the oracle-signal
round runs beside it. `node tools/ship/takeFlyEscapeRfPositions.mjs run [--jobs N]` writes
`brain/flyEscapeRfPositionsRound.jsonl`, committed byte for byte before `... read`. The command trains only jobs not yet in
the file, so a container restart mid-run is resumed, and said in the result. The verdict will be section 7, "The result".
