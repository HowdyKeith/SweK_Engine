# The fly escapes: receptive fields within a side, from the measured lattice (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith: "we also want to have the fly-gain-set-off-mixed,
fly-escape-sides-receptive-fields, fly-gain-short-tally-all-lives, all in the next publish"; this is the row
`fly-escape-sides-receptive-fields`. Escape round 15 (`brain/FLY_ESCAPE_SIDES_WIP.md` section 7) gave each real cell only its
own side's view. The fly escaped slightly better (26 of 32 draws), but swapped sides did as well, and the round "says nothing
of receptive fields within a side". A position within a side was left out because it rested on an unverified 5 degrees a
lattice column.

**Seen before this was written:** round 15's registration and result, round 17's (why sides help), and Part 48's per-cell
angles (`brain/flyLatticeCalibration48Run.json`). The 40 LC4 and LPLC2 cells of round 5's circuit are all among its 311 cells,
each with an azimuth and an elevation. No fly has been trained or flown with them.

## 1. What changes, and what does not
**The positions are measured, not 5 degrees a column.** Part 49 read the calibration as **IN PART**. Every criterion held
on both sides but one: on the LEFT, the runner-up symmetry is 0.23 columns behind the fit, under the 0.5 margin. So the
left side's positions rest on a fit that was not clearly better than its runner-up; this round uses them as given and says so
beside its verdict. One of the 40 cells (LC4 22966, right, azimuth 141 degrees) lies outside the counted lattice and its angle
is an extrapolation; it is used as given.
**The scene is flat** (`brain/rl/escapeEnv.mjs`: a mover has a distance and a bearing in the ground plane, no height). So only
each cell's **azimuth** is used; its elevation is not. A mover is at the fly's height, and the scene cannot say how far above
the horizon a cell looks.
**A cell's receptive field**: a Gaussian in azimuth around the cell's measured azimuth, **sigma 30 degrees for every cell of
both types, stated here and not fitted**. The mover's azimuth is its bearing from the fly's facing, positive to the right, in
the frame of Part 48 (0 ahead). The angular difference is wrapped to [-180, 180]. A cell's weight for a mover is
exp(-0.5 (d / 30)^2). A field crosses the midline as the animal's does: a right cell at 6 degrees sees a mover at -6 almost fully.
**The scene gains, as an option off by default, the receptive-field view.** With the sided view on (round 15's 17 numbers,
the same to the bit), 40 numbers are added (17 -> 57). Each is the weight of one of round 5's 40 visual cells for the mover
this tick, times the number that cell type reads: obs[2], the looming rate, for an LC4 cell, and obs[1], the size, for an
LPLC2 cell. They are 0 when no mover is seen. They are products of numbers already drawn, so the scene draws nothing new.
**With the option off, nothing changes. With it on, the first 17 numbers are round 15's to the bit.**

## 2. The arms, the draws, the training
Three arms, each round 5's `MaskedCircuitPolicy` on the 42 real cells and 369 real connections, read from the two Giant Fibres,
started at the reflex, and trained by round 15's recipe in the scene with the receptive-field view:
* **RF**: each LC4 and LPLC2 cell is given its own receptive field's number (above).
* **SIDES**: round 15's SIDES arm, each cell given its own side's eye. The extra 40 numbers are there and unread.
* **SHIFT**: RF, with each cell given the receptive field of the next cell of its type and side in round 5's cell order (a
  rotation by one within each of the four groups of 10). So no cell keeps its own position, and every cell keeps its side,
  its type and its field's width. This is to the measured positions what round 15's CROSS was to the real sides.
**Draws 1101 to 1132** (32), none trained by any escape round (rounds 1 to 23 used 1 to 208, 301 to 332, 401 to 448, 501 to
532, 601 to 696, 801 to 848, 901 to 904 and 1001 to 1048). Each arm on each draw makes 96 trainings. **The recheck**: RF draw 1101
trained a second time, the same. **The floors** in the receptive-field scene once: the four hand-written flies score as in the
plain scene to the bit (they read only the first 13 numbers).

## 3. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact; a tie counted against the claim)
* **F1, receptive fields against sides**: RF against SIDES, the exact sign test over the 32 draws paired by draw. Words:
  `A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES BETTER THAN ONE WITH SIDED EYES` / `... ESCAPES WORSE
  THAN ...` / `A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS CANNOT BE TOLD APART FROM ONE WITH SIDED EYES`.
* **F2, the measured positions against shifted ones**: RF against SHIFT, the same way. Words:
  `THE MEASURED POSITIONS ESCAPE BETTER THAN SHIFTED ONES` / `THE MEASURED POSITIONS ESCAPE WORSE THAN SHIFTED ONES` /
  `THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES`.
* **The checks first**: each training once with the recipe, its arm's inputs, the 369 real connections and the weight count; a
  history; RF draw 1101 the same twice; the floors those of the plain scene; an untrained fly the reflex. A failure is the first
  line, and nothing is weighed.
* **Beside each verdict**: "the left side's positions rest on a calibration read IN PART (Part 49)".
* **Described, not tested**: each arm's mean, median, sd, least, most, trainings below 0.72 and below the reflex. On the audit
  lives with the reflex flying: the share of mover ticks on which no cell's weight reaches 0.5 (a mover no field covers well),
  split into strikes and passes, and the mean over mover ticks of the largest cell weight.

## 4. Expectations, written before the code
* F1 CANNOT: 45. F1 WORSE: 35. F1 BETTER: 20. Why WORSE has weight: these are the Giant Fibre's 10 strongest cells of each
  type and side, not a tiling of the eye. Their azimuths run from about 6 to 141 degrees on the right and -6 to -134 on the
  left, and the LPLC2 cells cluster between 22 and 86 degrees. A mover dead behind is seen weakly or not at all, where SIDES
  sees it with a whole side.
* F2 CANNOT: 75. F2 BETTER: 20. F2 WORSE: 5.

## 5. What it would and would not mean
F1 BETTER would say that giving each real cell the part of its side it looks at, as measured, makes a better escape fly than
giving it the whole side. F1 WORSE would say that, in this scene, the Giant Fibre's strongest cells alone do not cover enough
of the fly's surroundings, which is a fact about the scene's movers as much as the eye. F2 would say whether the measured
positions matter beyond each cell having some position. None of it uses elevation, which this flat scene does not have. The
width is one stated number, not a measured field. The left side's positions rest on a calibration read IN PART. Of this circuit
in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 trainings plus the recheck, at about the cost of round 15's (the same 42-cell net; the observation is longer, but each cell
reads one number): about an hour on four cores, after the cores are free. `node tools/ship/takeFlyEscapeReceptiveFields.mjs run
[--jobs N]` writes `brain/flyEscapeReceptiveFieldsRound.jsonl`, which is committed byte for byte before `... read`. The verdict
will be section 7, "The result".

## 7. The result (read once, 2026-12-06, from brain/flyEscapeReceptiveFieldsRound.jsonl as committed unread at 55f531efe, sha256 28398ac8...)
**The checks hold.** All 96 trainings ran once and whole with round 15's recipe, on the real circuit's 454 weights and
wiring. RF draw 1101 came out the same twice. The floors are the plain scene's, and every untrained fly is the reflex.

| arm | n | mean | median | sd | least | most | below the reflex | below 0.72 |
|---|---|---|---|---|---|---|---|---|
| RF | 32 | 0.6551 | 0.6465 | 0.0181 | 0.6379 | 0.7138 | 22 | 32 |
| SIDES | 32 | 0.7516 | 0.7520 | 0.0021 | 0.7467 | 0.7553 | 0 | 0 |
| SHIFT | 32 | 0.6651 | 0.6658 | 0.0193 | 0.6322 | 0.6992 | 13 | 32 |

* **F1 (RF against SIDES, paired by draw):** 0 above, 32 below, 0 equal. Exact two-sided p is 4.657e-10.
  **A FLY WHOSE CELLS SEE ONLY THEIR OWN RECEPTIVE FIELDS ESCAPES WORSE THAN ONE WITH SIDED EYES.** (The left side's
  positions rest on a calibration read IN PART (Part 49).)
* **F2 (RF against SHIFT):** 11 above, 21 below, 0 equal. p is 0.110.
  **THE MEASURED POSITIONS CANNOT BE TOLD APART FROM SHIFTED ONES.** (The left side's positions rest on a calibration read
  IN PART (Part 49).)
* **Described:** there were 20,252 mover ticks on the audit lives, with the reflex flying. On 0.0430 of them no field reached
  0.5 (0.0511 on strikes, 0.0394 on passes). The mean largest weight was 0.9270.

**Against the expectations.** F1 WORSE came; I had given it 35. F2 CANNOT came; I had given it 75. But the reason I gave for
WORSE does not hold. I said a mover dead behind would be seen weakly or not at all. The fields left only 4.3% of mover ticks
poorly covered, and the best-covering cell averaged 0.93. So coverage does not explain a gap of about 0.10.

**What it says, and what it does not.**
* The RF and SHIFT flies ended below the reflex (0.6465) on 22 and 13 of 32 draws. Every SIDES fly ended above it.
* **CORRECTED 2026-12-06, the same day.** The two bullets as first written said training made these flies worse than the
  reflex they started from. The training histories, from the same committed records and described after the reading, show
  otherwise. The mean training return of all three arms starts at about 0.57 to 0.58 at iteration 0. Here it is at iterations
  0, 25, 75 and 149:
  * RF: 0.578, 0.643, 0.651, 0.654
  * SHIFT: 0.581, 0.635, 0.647, 0.653
  * SIDES: 0.567, 0.699, 0.734, 0.741

  So the RF and SHIFT flies climbed and then stopped at about the reflex. SIDES went on climbing. The fault is that the
  receptive-field inputs taught this recipe almost nothing beyond the reflex, not that they made it worse. Measured positions
  or positions rotated by one made no difference that could be told.
* This round does not say that receptive fields within a side carry nothing. It says this recipe, with these inputs, did worse
  with them than with whole sides.
* Some possible causes, none tested:
  * Each cell reads one product that is mostly small.
  * SIDES's cells each read a whole side's numbers.
  * The fixed width of 30 degrees.
  * Training steps that suit 17 inputs and not 57.
* Of this circuit in this scene. Nothing here is of the animal.
