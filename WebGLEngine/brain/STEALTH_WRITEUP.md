# Can fly and crab looming-detector models reproduce the stripe effect in Santon et al. 2025?

Draft write-up of the stealth series (64 rounds, 2026-11-15 to 2026-12-10). Every number is from code in `brain/` and traced to a numbered round in `brain/STEALTH_ROUNDS_WIP.md`; `brain/STEALTH_SERIES_SUMMARY.md` has the round index and reproduction commands. Statements marked *Inference* are my reading, not a test result.

## Summary
- **Question.** Santon et al. 2025 report that broadclub cuttlefish pass dark stripes downward over their body when approaching crabs, and that in a treadmill experiment (55 crabs, 754 trials: 257 grey, 497 striped) stripes moving downward lower the crabs' response to an expanding ellipse. Does a looming-detector model reproduce this, and by what mechanism?
- **Answer.** Not in any form that generalises. The fly array is not fooled by stripes. The crab network, with added terms, fits the contrast pattern in a window of collision-course speeds, but not on the experiment's own 10 s exponential expansion. When each contrast level is given its own free offset, the network response adds at most +2.5 held-out log-likelihood units at one geometry and nothing at three others (Round 64).
- **Main caveat.** The data file is one dataset of 55 animals; every cross-validation re-scores the same trials, and the final model form was designed after the data were seen.

## Method
- Predictions and verdict rules were registered before runs; from Round 30 raw runs were committed unread and read once by a pre-committed aggregator.
- Every module has a self-check gate and was mutation-tested; corrections and withdrawals are recorded in the log (Rounds 21, 43 and the 754-trial miscount).
- Scoring: held-out log-likelihood over 11 folds split by crab, with a logistic readout fitted on grey trials only. Rules: A (beats the plain-rate null by >10, ≥8 folds), B (beats a two-constant stripes null by >5, ≥7 folds), C (contrast 0.2 cell: >3 and bootstrap 2.5th percentile >0).

## What was found
1. **Fly model (Zhao/Ache family): not fooled the way crabs are** (Rounds 3, 12). The Giant Fiber velocity pathway is touched by at most 3.45 percent. A downward-alignment signal separates moving stripes from looming on slow stimuli (R_down 0.85–0.92 against the paper's 0.92, Round 15), but not on fast collision courses (Round 14).
2. **Crab MLG1 network (Luan 2022): stripes trigger it** (Round 5) and a receding ellipse alarms it because of the grouping layer's polarity (Rounds 4, 21, 22, 49). Restricting the layer to brightening pixels ("on") removes the receding alarm for a light ellipse.
3. **Three added terms fit the contrast pattern near r/v 0.6** (Rounds 28–43): a contrast-normalised downward-drift gain, contrast-scaled texture masking, and a motion multiplier on that masking. Held-out, this beat the plain-rate null by 28–30 units and the two-constant null by 7.5 and 9.0 at r/v 0.5 and 0.6 (Rounds 35–41). With polarity "on" and re-chosen constants it still passes B at the two calibration geometries (Round 50: 5.59 and 7.27).
4. **A threshold on the raw drive before the divisive terms closes the contrast-0.2 gap at r/v 0.5 only** (Round 56), and its best constant moves tenfold with r/v (0.03 at r/v 0.5, 0.3 at 0.4; Rounds 57–58). It is geometry-dependent, not a law. Neither a contrast knee (Rounds 51–52) nor a threshold after the divisive terms (Rounds 53–54) generalises.
5. **The experiment's own stimulus is never fitted.** On the 10 s exponential expansion the full model is worse than the plain-rate null (Round 44, −29.6) and cross-validated re-choice of constants gives −13.4 against the two-constant null (Round 45), improved to −5.69 with the knee grid extended until the optimum was bracketed on every axis (Round 61). Moving stripes at contrast 0.2 are predicted at 0.264 against 0.041 observed. An onset ramp (Round 62) was chosen in 0 of 11 folds.
6. **Where the threshold's gain comes from** (Round 63): the mid-contrast moving cells (0.4 to 0.8) and, at r/v 0.4, the static cells at 0.6 and above; the moving 0.2 cell holds none of it (−0.20, −2.02, +0.39 at the three geometries).
7. **The decisive check (Round 64).** With one free offset per contrast level shared by static and moving stripes, a single free moving shift gains +1.41 held-out over contrast alone. The network response gains +2.48 (r/v 0.5), +0.77 (0.6), −0.69 (0.4) and −0.20 (exponential). The moving-0.2 rate falls to 0.063 under contrast alone against 0.041 observed, a difference of about 2 of 49 trials.

## Interpretation
- *Inference.* Most of the earlier models' gains over the plain-rate null reflect the mapping from contrast to behaviour. The null used in rules B and C is two constants, which does not allow a free per-contrast curve, so passing B was a weaker test than Round 64's. Round 64 compares models at the same scale, but the earlier B margins (5.6 to 9.0) were not re-scored against a per-contrast null, which I did not do.
- *Inference.* In this data the stripe-specific effect beyond contrast is small, and no model tried separates it from one constant moving shift. That is a statement about this file and these models, not about cuttlefish or crabs.
- The series' honest positive results are narrow: the receding-alarm explanation (polarity), the fly's insensitivity to stripes, and a rate predictor that works in a speed window near r/v 0.6.

## Limits and not checked
- One data file; no independent crabs. The second and later "geometries" add model cells, not animals. Azimuth is irrelevant to the network (Round 43), so geometries differ only in approach speed.
- Model form was designed after the data were seen (Rounds 37, 39); cross-validation removes the choice of constants from that exposure, not the form.
- Some terms are my designs (hard thresholds, a motion multiplier), not published circuits.
- Not checked: the filmed hunting videos (Santon supplement; since measured in a first pass, Round 67: two clips of the approach grow slowly, tau 19 to 41 s against the stimulus's 6 s, and do not separate hyperbolic from exponential growth; Round 68 found no consistent downward motion of the mantle's stripe bands in ten 1 s windows, which is a detection limit, not evidence that none exist), Ache's published weights (only von Reyn 2017's linear model was supplied and ported, and it has no stripe or contrast channel), Wu 2016's LC4 receptive field, a bootstrap interval on the Round 64 network gain, a readout fitted on striped trials in the earlier rounds, and the 4b-E trained circuit on this stimulus (not run: it is a 25-input vestibular circuit with no visual channel, so any mapping of stripes onto it would be my own choice; see the Round 66 note in the log).

## Reproduction
Reproduction commands are in `brain/STEALTH_SERIES_SUMMARY.md`. Round 64: `node brain/crabOffsets64Agg.mjs` (reads committed runs only).
