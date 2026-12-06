# The fly escapes: why the receptive-field inputs taught almost nothing (registration)

**Registered 2026-12-06, before any code of this round exists.** Keith asked for the follow-up of whichever of the three fly
rounds was least clear. The receptive-fields round was least clear. Its two answers were plain: F1 WORSE and F2 CANNOT. But
the reason the receptive-field flies did badly was not one I had foreseen.

This is the backlog row `fly-escape-rf-training-below-reflex`. Its "what" was corrected the same day as written (see
`brain/FLY_ESCAPE_RECEPTIVE_FIELDS_WIP.md` section 7).

**Seen before this was written:**
* That round's registration, its result, and its training histories, which are described after the reading.
  * The mean training return of RF, SHIFT and SIDES starts at about 0.57 to 0.58.
  * RF and SHIFT stop at about the reflex (0.654 and 0.653 at iteration 149; the reflex is 0.6465).
  * SIDES goes on to 0.741.
  * The fields leave only 4.3% of mover ticks covered by no field to 0.5.
* The round's code:
  * `tools/ship/flyEscapeReceptiveFields.mjs`
  * `brain/rl/escapeEnv.mjs`, the `fields` option
  * `brain/rl/maskedCircuitPolicy.mjs`: a cell may be given more than one input. Each input weight starts uniform in
    ±sqrt(1 / the cell's count of inputs).

No fly of this round has been trained.

## 1. Three ways the inputs could fail, and one arm for each
An RF cell reads one number: the field weight (a Gaussian in azimuth, sigma 30 degrees, around the cell's Part 48 azimuth)
times the size (for LPLC2) or the looming rate (for LC4). A SIDES cell reads the size or looming rate of its own side's eye,
whole. So an RF cell's number is never more than the matching SIDES number would be on that side, and a field can reach
across the midline. There are three ideas of why the RF numbers taught little. Each gets one arm, and each arm changes ONE
thing from RF:
* **GAIN (the numbers are too small):** RF's numbers, each times one constant G.
  * Over the mover ticks of the round's audit lives, with the reflex flying, G is (the mean over the 40 cells of the SIDES
    factor) divided by (the mean over the 40 cells of the field weight).
  * The SIDES factor is 1 when the mover is on the cell's side and 0 otherwise. A mover dead ahead or behind counts as on both
    sides, as the sided view counts it.
  * So GAIN's cells, on average over those ticks, carry as large a factor as SIDES's do.
  * G is computed once by the code from the scene, never from any score. It is written into every record and pinned by the
    gate before any training.
* **BOTH (the side is what teaches):** each of the 40 cells is given two inputs, its SIDES number and its RF number.
  * The input count goes from 40 to 80. Each input weight then starts in ±sqrt(1/2), not ±1, as the policy does for any
    cell with two inputs. That is said here as part of the arm.
* **WIDE (the fields are too narrow):** RF with sigma 60 degrees for every field, not 30. It is one stated number, not fitted.

Two reference arms are flown on the same fresh draws:
* **RF**: the read round's RF, unchanged.
* **SIDES**: round 15's SIDES, unchanged.

**The scene** is the read round's receptive-field scene with two more blocks of 40 numbers after the RF block: first the WIDE
fields, then the GAIN fields. The scene gives a field an optional width and an optional factor, both off by default. All of
these numbers are products of numbers already drawn. The first 57 numbers are the read round's to the bit, and with the new
options off nothing changes.

## 2. The draws and the training
* **Draws 1201 to 1232** (32). No escape round on any branch has trained them: the read rounds used up to 1132.
* Five arms on each draw make 160 trainings. All use round 15's recipe, start at the reflex, and use the real circuit's 42
  cells and 369 connections, read from the two Giant Fibres.
* **The recheck:** GAIN draw 1201 trained a second time, with the same result.
* **The floors** in the new scene, once: the four hand-written flies score as in the plain scene, to the bit. Every untrained
  fly of every arm scores the reflex's number.

## 3. The questions (each read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test paired by draw; a tie counted against the claim)
Six tests, with no correction across them. That is said beside the verdicts.
* **R1, R2, R3:** GAIN, BOTH and WIDE, each against RF. Words: `<ARM> ESCAPES BETTER THAN RF` / `<ARM> ESCAPES WORSE THAN RF`
  / `<ARM> CANNOT BE TOLD APART FROM RF`.
* **S1, S2, S3:** GAIN, BOTH and WIDE, each against SIDES. Words: `<ARM> ESCAPES BETTER THAN SIDES` / `... WORSE THAN SIDES` /
  `<ARM> CANNOT BE TOLD APART FROM SIDES`.
* **The checks come first:**
  * Each training is there once, with the recipe, its arm's inputs, the real wiring and the weight count.
  * Every training has a history.
  * G is the pinned number.
  * The recheck is the same.
  * The floors match the plain scene's.
  * Every untrained fly is the reflex.

  If any check fails, that failure is the first line, and nothing is weighed.
* **Described, not tested:**
  * Each arm's mean, median, sd, least and most score.
  * How many trainings ended below the reflex, and how many below 0.72.
  * The mean training return at iterations 0, 25, 75 and 149.
  * G.
  * With the reflex flying on the audit lives, WIDE's coverage: the share of mover ticks that no field covers to 0.5.

## 4. Expectations, written before the code
* R1 GAIN: BETTER 40, CANNOT 50, WORSE 10.
* R2 BOTH: BETTER 75, CANNOT 23, WORSE 2.
* R3 WIDE: BETTER 45, CANNOT 50, WORSE 5.
* S2 BOTH against SIDES: CANNOT 65, WORSE 25, BETTER 10.
* S1 and S3 (GAIN and WIDE against SIDES): WORSE 80 each.

## 5. What it would and would not mean
* If **BOTH** catches up with SIDES and neither GAIN nor WIDE beats RF, then the whole side's number is what this recipe
  learns from. The fields do no harm, but they do not carry it. A field crossing the midline blurs which side a mover is on.
* If **GAIN** beats RF, the RF numbers were too small for this recipe. That is a fault of scale, not of fields.
* If **WIDE** beats RF, then with 30 degrees each cell saw too little of the scene, even though some cell nearly always saw the
  mover.
* More than one can hold. None of it tests the positions themselves. That is the next row,
  `fly-escape-rf-positions-after-fix`, which waits on this one and reuses none of these draws.
* As before, the left side's positions rest on a calibration read IN PART (Part 49). The scene is flat, so only azimuth is
  used.
* Of this circuit in this scene. Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
* 160 trainings plus the recheck, at about 3.5 minutes each on four cores: about 2.5 hours, run after the cores are free.
* `node tools/ship/takeFlyEscapeRfInputs.mjs run [--jobs N]` writes `brain/flyEscapeRfInputsRound.jsonl`.
* That file is committed byte for byte before `... read`.
* The verdict will be section 7, "The result".
