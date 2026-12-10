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

## 7. The result (read once, 2026-12-10, from `brain/flyEscapeRfWidthRound.jsonl` as committed unread at 1b5c7582a; sha256 ad229e74...)
The checks held: 128 trainings, each once and whole with round 15's recipe and its arm's inputs on the real circuit; W90
draw 1401 the same twice; the floors the plain scene's, every untrained fly the reflex. Three container restarts stopped the
run; each time it was resumed with the same command, which trains only the jobs not yet in the file. The file was neither
read nor committed until the last job was in.

| arm | mean | median | sd | least | most | below the reflex | below 0.72 | mean return at iterations 0, 25, 75, 149 |
|---|---|---|---|---|---|---|---|---|
| SIDES | 0.7510 | 0.7515 | 0.0027 | 0.7460 | 0.7553 | 0 | 0 | 0.5731, 0.6901, 0.7340, 0.7391 |
| W60 | 0.7114 | 0.7135 | 0.0268 | 0.6464 | 0.7505 | 1 | 19 | 0.5875, 0.6729, 0.6922, 0.7037 |
| W90 | 0.7420 | 0.7531 | 0.0207 | 0.6895 | 0.7556 | 0 | 6 | 0.5734, 0.6968, 0.7158, 0.7264 |
| W120 | 0.7485 | 0.7540 | 0.0104 | 0.7194 | 0.7567 | 0 | 1 | 0.5620, 0.7020, 0.7302, 0.7348 |

| question | sign test, paired by draw | word |
|---|---|---|
| Q60 | 2 above, 30 below, p 2.5e-7 | `W60 ESCAPES WORSE THAN SIDES` |
| Q90 | 19 above, 13 below, p 0.377 | `W90 CANNOT BE TOLD APART FROM SIDES` |
| Q120 | 19 above, 13 below, p 0.377 | `W120 CANNOT BE TOLD APART FROM SIDES` |
| U | 20 above, 12 below, p 0.215 | `W120 CANNOT BE TOLD APART FROM W90` |

Four tests at alpha 0.01 each, no correction across them; the left side's positions rest on a calibration read IN PART
(Part 49). **The width: sigma 90** is the narrowest whose word against SIDES is not WORSE.

Described (pinned before any training): the mean field weight on a mover on the cell's own side / the far side, sigma 60
0.6179 / 0.2023, sigma 90 0.7691 / 0.4175, sigma 120 0.8518 / 0.5892.

**Against the expectations:** Q60 WORSE (85): **came**. Q90 WORSE (55): **did not come**; Q90 CANNOT (40): **came**; Q90
BETTER (5): **did not come**. Q120 WORSE (45): **did not come**; Q120 CANNOT (45): **came**; Q120 BETTER (10): **did not
come**. U CANNOT (50): **came**; U BETTER (30): **did not come**; U WORSE (20): **did not come**.

**What it says.** Of the three widths section 5 laid out, the first came: a field that sees enough of a side (sigma 90)
cannot be told from the side itself, though at that width a cell weighs a mover on the far side 0.42 against 0.77 on its
own. Widening past 90 could not be told from 90. **Read after seeing the scores, and not tested:**
* "Cannot be told apart" is not "the same". The sign test counts which arm won each draw, and on 19 of 32 draws the
  wider field won. But W90's spread is nearly eight times SIDES's (sd 0.0207 against 0.0027): six of its trainings ended below
  0.72, and SIDES's least was 0.7460. W120 had one below 0.72. So the wide fields match a side on a typical draw and fail
  more often, which is why their means are below SIDES's while their medians are above.
* The training returns say the same: by iteration 149 W90 and W120 reach 0.726 and 0.735, against SIDES's 0.739 and W60's
  0.704.
* A failure count was described, not tested; whether wider fields fail more often than SIDES would be its own question.
The row `fly-escape-rf-positions-after-fix` can now be asked of flies that learn with fields of sigma 90. Of this circuit in
this scene; the scene is flat, and nothing here is of the animal.
