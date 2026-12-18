# The stealth series, summarised (101 rounds, numbered 1 to 104; Rounds 65 and 66 were not run; 2026-11-15 to 2026-12-10)

**What this is.** A summary for a reader who has not read `brain/STEALTH_ROUNDS_WIP.md` (about 1,300 lines, the full record: every registration, result, correction and raw table). Everything here is traced to a numbered round in that file; the raw runs are the `brain/*Runs/` directories; the modules and their gates are named below. **Nothing here is a claim about an animal beyond what the data file can bear** (see "Limits").

## 1. The question
Santon et al. 2025 (Sci Adv 11:eadr3686) report that broadclub cuttlefish pass dark stripes DOWNWARD across their body when hunting crabs, and that in a treadmill experiment (55 crabs, an expanding ellipse with no stripes, static stripes or stripes moving down at 4 Hz, Weber contrast 0.2 to 1) moving stripes lower the crabs' response probability. **Can a looming-detector model of the fly or the crab reproduce that pattern, and by what mechanism?** The animal data (Dryad, `vendor/santon2025/Treadmill_data.csv`, 754 trials) became available in Round 31's lead-up; the earlier rounds read the effect off the paper's Figure 2.

## 2. How the work was done (the method matters to how far to trust it)
* **Predictions were registered before each run** (with confidences), the verdict rule was fixed in advance, and from Round 30 on the raw runs were **committed unread** and read once by an aggregator written and committed before the runs.
* **Every module has a self-check gate and was mutation-tested** (mutants applied to scratch copies; survivors closed by new rows or argued equivalent in the gate header).
* **Corrections are recorded, not buried:** Round 21 (a control's polarity), Round 43 (azimuth irrelevant), and several verdict withdrawals.
* The series is mostly NOT SUPPORTED verdicts: that is the record, not an omission; the SUPPORTED ones are listed in section 4 with their caveats.

## 3. Models built (all pure modules in `WebGLEngine/brain/`, each with `-selfcheck.mjs`)
| module | what it is |
|---|---|
| `stealthMotion.mjs` | Santon's elementary-motion-detector analysis (R, M statistics) |
| `flyEmdLplc2Gf.mjs` | Zhao 2023 fly model: EMD array, LPLC2 cross units, Giant Fiber integrate-and-fire; options for polarity, ON gain, surround, downward gain |
| `flyGfLoomModel.mjs` | Ache 2019 Giant Fiber membrane model (size and velocity components) |
| `oppLoom.mjs`, `gfGain.mjs` | downward-alignment inhibition and the contrast-normalised downward-drift output gain (fly) |
| `crabMlg1.mjs` | Luan 2022 crab MLG1 looming-location network, with additions: polarity, combined ON/OFF channels, feed-forward pooling, the downward-drift gain (`driftGain`), texture masking (`textureGain`, `textureScale`), motion multiplier (`textureMotion`); Rounds 51 to 58 added `contrastKnee`, `driveThreshold` and `thresholdStage` |
| `vonReynGf.mjs` | von Reyn 2017 Giant Fiber linear model (angular size and velocity only: it cannot see stripes); ported from `vendor/vonreyn2017/GF_loom_model.m`, gated against an independent numpy port, not against MATLAB |
| `stealthLoomStimuli.mjs` | the cuttlefish ellipse as a looming sequence (collision course or any size law), light or dark plain ellipse, static or moving stripes, stripe delay and edge blur |
Inputs read: Santon 2025, Luan 2022, Zhao 2023 (supplied PDFs), Klapoetke 2017 and Ache 2019 (earlier), Wu 2016 and von Reyn 2017 (read in the series; no LC4 receptive field in either). The earlier fish and fly connectome stages are in `FISH_VISUAL_INPUTS_WIP.md`, `FLY_VISUAL_INPUTS_WIP.md`, `FLY_RETINOTOPY_RF_WIP.md`.

## 4. What holds (with the caveats that go with it)
1. **The fly's looming array is not fooled by the stripes the way the crabs are** (Round 3; the fly arrays are symmetric in ON and OFF, so this survived the polarity correction). The Giant Fiber's velocity pathway (LC4) is barely touched by the stripes' speed (Round 12: at most 3.45 percent).
2. **A downward-alignment signal separates moving stripes from a looming object on the slow stimulus** (Round 15, fly: R_down 0.85 to 0.92, matching the paper's 0.92) but not on fast collision courses (Round 14).
3. **The crab network's receding alarm is a polarity effect of the printed grouping layer** (Rounds 4, 21, 22, 49): with both polarities it alarms on receding light and dark ellipses; restricting it to brightening pixels ("on") removes the alarm on a receding light ellipse and a light contraction (and keeps it for a dark one); "off" is the dual. The paper's statement that a receding object does not alarm is reproduced for a LIGHT ellipse with "on".
4. **A crab-network model with three terms reproduces the animals' contrast pattern on collision-course stimuli near r/v 0.6** (Rounds 28 to 43): a contrast-normalised downward-drift gain on the output drive (the moving stripes' suppression, direction-specific: up-moving stripes untouched), contrast-scaled texture masking (the static stripes' low-contrast drop, with no static masking at high contrast), and a motion multiplier on that masking (the moving stripes' low-contrast drop), read through a logistic readout fitted on the PLAIN trials only. **Cross-validated over held-out crabs (11 folds), it beats the plain-rate null by 28 to 30 log-likelihood units and a two-constant stripes null by 7.5 and 9.0 units at two approach speeds (r/v 0.5 and 0.6), with the contrast-0.2 comparison clear of 0 by bootstrap (Rounds 35 to 41).** The optimum motion multiplier is bracketed (Round 41).
5. **What makes the stripes alarm early on the exponential at contrast 0.2** (Rounds 46 and 47): not the onset, the ellipse's start size, the motion's speed (much), or an unbuilt drift signal; for STATIC stripes it is edge content (softening the edges removes it); for MOVING stripes it is their motion, which survives soft or fewer edges.

6. **The crab model with polarity "on" and constants re-chosen by cross-validation beats the two-constant stripes null on held-out crabs at the two collision-course geometries of the model's calibration** (Round 50: model - null 2 of 5.59 and 7.27, contrast 0.2 not clearing its bootstrap at r/v 0.5). **A threshold on the RAW drive (before the divisive terms) closes the contrast-0.2 gap at r/v 0.5** (Round 56: contrast 0.2 9.29 with the bootstrap above 0, moving response 0.066 against 0.041 observed) **but not at 0.6, and its best constant moves tenfold with r/v** (Round 57: r/v 0.4 uses theta 0.3 in all folds and clears C but not B; r/v 0.45 never uses it). It is a geometry-dependent result, not a general law.

## 5. Withdrawals and corrections (read these before quoting any number)
* **Round 21: the plain-ellipse control of Rounds 3 to 20 was DARK while the animals' striped ellipse has a light body (and probably a light plain ellipse).** Round 8 (a fly array without its ON path is masked by the stripes) is **WITHDRAWN**; Round 11 (ON-gain sweep) and the ON-less rows of Round 13 are void; the crab "off" results of Rounds 7, 9, 10, 13 apply to dark stimuli only. The symmetric-array results (Round 3, the gain rounds) are unaffected.
* **Round 43: azimuth is irrelevant to the crab network** (every azimuth at a segment centre gives identical cells), so the "geometries" of Rounds 28 to 42 differ in approach speed r/v only; the cross-geometry evidence is evidence across speeds.
* **Round 21 and Round 22 re-ran** the crab rounds with the light control; Round 49 closed the "on" polarity gate (see section 6).
* Several "SUPPORTED" or "near-pass" statements in intermediate rounds (for example Round 20's exploratory fit, Round 27's exploratory start size) were exploratory and are labelled so in the record; they are not registered successes.

## 6. What does NOT hold (open problems, stated plainly)
* **No model reproduces the animals' contrast pattern on the animals' OWN stimulus, the 10 s exponential expansion.** The full crab model (constants chosen on collision-course cells) fails it (Round 44: worse than the plain-rate null by 29.6 units, no moving-stripe suppression); re-choosing the constants by cross-validation on the exponential cells does not rescue it (Round 45: -13.4 against the two-constant null); and no strength of the existing terms restores the moving stripes at contrast 0.2 without breaking 0.4 and 1.0 (Round 48: structural). **The model works as a rate predictor in a window of collision-course speeds around r/v 0.6** (Round 43: passes at 0.6, loses C3 at 0.45, fails at 0.8).
* **The "on" polarity (the one that gets the receding alarm right for light ellipses) fails the likelihood test at the constants chosen for "both":** the ordering criteria hold, but the moving stripes are over-suppressed (Round 49: -322.7 against -317.6 for the plain null). Re-choosing the constants for "on" by cross-validation (Round 50) repairs this at the two calibration geometries.
* **Four structures against the moving stripes' drop at contrast 0.2 have been tried and none is general:** the divisive strength sweep (Round 48), a contrast knee on the divisive terms (Rounds 51, 52), a threshold after the divisive terms (Rounds 53, 54) and a threshold before them (Rounds 55 to 58, the one partial success, at r/v 0.5 and 0.4 only). On the exponential stimulus none helps enough (the knee, with its grid extended until the optimum is bracketed on every axis, Round 61: +7.7 units over the divisive terms alone, still 5.7 below the two-constant null and the moving stripes at contrast 0.2 predicted 0.264 against 0.041 observed; the thresholds are never chosen; an onset ramp, Round 62, is chosen in no fold). A graded diagnostic (Round 63) finds the threshold's fit gain comes from mid-contrast cells, not the moving 0.2 cell. With one free offset per contrast (Round 64) the network response adds at most +2.5 held-out log-lik units at one geometry and none at three, so most earlier gains over the plain-rate null come from the contrast mapping.
* **Not available:** the filmed hunting videos (Santon supplement S1 to S6, to be downloaded by the user), ModelDB for Ache's weights (only von Reyn 2017's `GF_loom_model.m` was supplied, now ported), Wu 2016's LC4 receptive field (not in the paper). The trained 4b-E pilot weights exist in the rig's result files and are extracted to `brain/rig-results/fishVestibular4bE-weights.json` (105 circuits; `tools/extractFish4bEWeights.mjs`); they belong to the fish vestibular study, not to this series.

## 7. Limits
* **One data file** (754 trials, 55 crabs; the earlier text said 753, a `wc -l` undercount of a file with no final newline, corrected 2026-12-10; response counts at contrast 0.2: 4 of 46 static, 2 of 49 moving): every cross-validation round re-scores the SAME trials; the second "geometry" of Round 38 and the later rounds add model cells, not animals.
* **The form of the mechanism was designed after the data were seen** (Rounds 37 and 39): cross-validation removes the choice of the constants from that exposure, not the form.
* **Models, not mechanisms:** the crab network is a rate predictor tuned on these stimuli; nothing here shows how a crab, or a fly, actually does it; some terms are my designs (hard thresholds, a motion multiplier), not published circuits.

## 8. Round index (verdict as registered; details and numbers in the record)
| R | what | verdict |
|---|---|---|
| 1 | Santon's motion analysis on synthetic stimuli | agrees in order and size of R; ratio differs |
| 2 | Zhao's fly model and a lattice variant | reproduces selectivity; first spike 49 deg not 34 |
| 3 | stripes on the fly arrays | NOT SUPPORTED |
| 4 | Luan's crab MLG1 model | built; receding alarm found (explained R49) |
| 5 | stripes on the crab model | NOT SUPPORTED (stripes trigger it) |
| 6 | warning margin against a camouflaged predator | NOT SUPPORTED |
| 7 | held-out crab stripes ("off") | FAILS |
| 8 | fly polarity | SUPPORTED, then **WITHDRAWN (R21)** |
| 9 | exponential stimulus on the crab model | not animal-like |
| 10 | feed-forward-inhibition variants | NOT SUPPORTED (0 of 8) |
| 11 | ON-gain sweep | NOT SUPPORTED; void (R21) |
| 12 | LC4 velocity pathway | NOT SUPPORTED by the letter; effect under 3.5 percent |
| 13 | contrast ordering, all models | NOT SUPPORTED (best 3 of 4; the best was void, R21) |
| 14 | downward-alignment inhibition (fly) | NOT SUPPORTED (gate did not engage) |
| 15 | the same on the 10 s exponential | SUPPORTED |
| 16 | divisive gain control (fly) | NOT SUPPORTED as registered |
| 17 | a graded form | NOT SUPPORTED |
| 18 | output-stage gain: the static artifact | NOT SUPPORTED; artifact fixed |
| 19 | contrast-normalised drift | NOT SUPPORTED by one clause |
| 20 | luminance scale as a fitted parameter | NOT SUPPORTED as registered |
| 21 | polarity audit of the control | **CORRECTION** |
| 22 | crab rounds with "on" and the light control | NOT SUPPORTED |
| 23 | combined ON/OFF channels (crab) | NOT SUPPORTED |
| 24 | downward-drift gain on the crab | NOT SUPPORTED |
| 25, 26 | crab at 2x and 4x resolution | NOT SUPPORTED; 4x: exponential promising |
| 27 | slower collision course | NOT SUPPORTED; exploratory: the paper's start size |
| 28 | held-out test of that start size | NOT SUPPORTED by 0.003 |
| 29 | contrast ordering at 4x | NOT SUPPORTED (3 of 4) |
| 30 | held-out replication | A SUPPORTED, B NOT SUPPORTED |
| 31 | probability readout from plain trials | NOT SUPPORTED (C3) |
| 32 | gain strength on the probability scale | NOT SUPPORTED |
| 33 | static-texture term | NOT SUPPORTED |
| 34 | contrast-scaled texture masking | NOT SUPPORTED (C2 only) |
| 35 | cross-validation over crabs | **SUPPORTED** |
| 36 | stricter two-parameter null | NOT SUPPORTED (2.94) |
| 37 | per-cell comparison at 0.2 | NOT SUPPORTED (bootstrap -0.21) |
| 38 | a second (speed) geometry | A and C SUPPORTED, B NOT |
| 39 | motion multiplier on texture masking | NOT SUPPORTED (C3 at 0.6); C2 holds |
| 40 | cross-validation with q in the grid | **SUPPORTED** |
| 41 | wider q grid | **SUPPORTED** (optimum bracketed) |
| 42 | full model, contrast ordering, r/v 0.8 | NOT SUPPORTED |
| 43 | the full model over 24 geometries | NOT SUPPORTED; azimuth irrelevant |
| 44 | full model on the 10 s exponential | NOT SUPPORTED |
| 45 | cross-validation with exponential cells | NOT SUPPORTED |
| 46 | where the early alarm comes from | NOT SUPPORTED |
| 47 | edge content | NOT SUPPORTED; static explained, moving not |
| 48 | strength sweep | NOT SUPPORTED (structural) |
| 49 | "on" gate with the light control; the receding alarm | gate NOT SUPPORTED; receding alarm SUPPORTED |
| 50 | cross-validation with polarity "on", constants re-chosen | **SUPPORTED** (B 5.59 / 7.27) |
| 51, 52 | contrast knee (exponential; collision course "on") | NOT SUPPORTED, NOT SUPPORTED |
| 53, 54 | threshold after the divisive terms | NOT SUPPORTED, NOT SUPPORTED (never chosen on the exponential) |
| 55, 56 | threshold before the divisive terms | NOT SUPPORTED, NOT SUPPORTED (but B and C pass at r/v 0.5) |
| 57, 58 | the threshold at r/v 0.4 and 0.45; a lower theta grid | NOT SUPPORTED, NOT SUPPORTED (geometry-dependent) |
| 59, 60 | what sets the threshold (the raw drive at the plain alarm; alarm-size diagnostic) | NOT SUPPORTED; SUPPORTED by the letter but not discriminating (theta 0 already good at r/v 0.4 to 0.6) |
| 61 | exponential with the knee grid extended | NOT SUPPORTED (-5.69 against the two-constant null; optimum bracketed) |
| 62 | onset ramp on the exponential | NOT SUPPORTED (ramp chosen in 0 of 11 folds; still -5.69) |
| 63 | graded threshold diagnostic | NOT SUPPORTED (the threshold's gain is in mid-contrast cells; the moving 0.2 cell holds 0% of it) |
| 64 | network or readout: one offset per contrast | NOT SUPPORTED (network adds at most +2.5 held out, at G1 only; a free moving shift gives +1.4) |
| 67 | apparent size of the real approach in movies S2 and S3 | NOT SUPPORTED (width favours the exponential, area the hyperbolic; both clips slow: tau 19 and 41 s against the stimulus's 6 s) |
| 68 | stripe texture motion on the mantle, movies S2 and S3 | NOT SUPPORTED (no consistent downward relative motion detected in ten 1 s windows; not the same as absent) |
| 69 | retraining the Zhou et al. 2022 loom unit (numpy, reduced set) | SUPPORTED (inward, outward and zero solutions at M = 1; inward better; filters kept) |
| 70 | those trained filters on the Santon stimuli | NOT SUPPORTED (the outward unit is driven by moving stripes, the inward unit predicts the wrong direction) |
| 71 | the trained filters with the expansion sped up (1.25, 2.5, 5 s) | SUPPORTED as registered (inward unit at 1.25 s, A +14.5, B +40.3), but post hoc it is the static stripes' drop that is fitted, not the moving stripes' suppression |
| 72 | Round 71's pass over T = 0.75 to 2.0 s, 11-fold by crab, and the moving-below-static ordering | registered SUPPORTED by the letter, NOT in substance (my rule counted native response; on predicted probability moving is above static at all five contrasts at every T; the contrast-curve fit holds out of sample) |
| 73 | are the trained loom filters blind to stripe direction? (up versus down moving stripes) | SUPPORTED as registered (relative difference under 2.5 percent), but for the inward unit the up-down difference is 0.1 to 0.64 of the moving-static gap: mostly non-directional, a minor directional part |
| 74 | Round 64's test (per-contrast offsets, moving shift, then unit response) for the trained inward loom unit | NOT SUPPORTED (inward M2 - M1 +1.47 at 1.25 s, -0.37 at 2.5 s; the pass in R71/72 is the contrast mapping) |
| 75 | bootstrap over crabs for Round 74's held-out gains | NOT SUPPORTED (every interval includes 0: M1 - M0 +1.41 [-3.74, +6.31]; inward M2 - M1 +1.48 [-4.53, +6.87] at 1.25 s) |
| 76 | power of the held-out test to see a moving-stripe shift | NOT SUPPORTED as registered (power 0.48 at 0.5 logit units, 0.91 at 0.75; the observed shift -0.435 is in the range the test cannot separate from zero) |
| 77 | model-free within-crab permutation test of moving below static | SUPPORTED (pooled one-sided p 0.0127, gap +0.086; contrast 0.2 alone p 0.35; the effect sits at contrasts 0.6 to 1; verdict not blind) |
| 78 | where in contrast the moving-below-static gap sits | SUPPORTED as registered (gap +0.174 at 0.6 to 1, p 0.0017; -0.047 at 0.2 to 0.4; interaction p 0.0097); the split was chosen after seeing the rates, so the p values are optimistic |
| 79 | does the crab network's response have the moving-below-static gap at 0.6 to 1? | SUPPORTED as registered (4 of 4 cases: high gap above 0 and above the low gap; sizes 0.006 to 0.096 in R units, small against the animals' 0.17; reads committed runs; first run crashed on a loader slice, fixed before any result) |
| 80 | held-out contrast-by-moving interaction, and the crab network against it | NOT SUPPORTED (two moving shifts add +1.44 over one; the network adds at most +0.29 over the free interaction and is below it in 4 of 4 cases) |
| 81 | the crab network's moving-below-static gap in probability units (grey-fitted readout) | NOT SUPPORTED (2 of 4 cases in the band: high gap G1 +0.176, G2 +0.118, G3 +0.014, exponential +0.085 against observed +0.174; low-contrast reversal not reproduced; target set post hoc) |
| 82 | bootstrap over crabs for Round 81's predicted gap | NOT SUPPORTED (predicted interval includes 0.174 in 1 of 4; but the observed gap is itself [+0.049, +0.295], and the G2 and exponential intervals lie inside it; readout uncertainty only) |
| 83 | paired predicted-minus-observed high-contrast gap over crab resamples | SUPPORTED as registered, not blind (G1, G2, exponential intervals include 0; G3 under by 0.03 to 0.28; compatible with, not evidence of, agreement; constants and split post hoc) |
| 84 | which crab term makes the high-contrast gap? (24 committed settings at G1 and G2) | SUPPORTED (texture masking q: high gap +0.03 / +0.05 at q 0 to +0.54 at q 1000; the drift gain adds less; one term moves both the high and low gaps, so the animals' pair lies between settings) |
| 85 | held-out-by-crab selection of the crab setting by the gap vector | NOT SUPPORTED (beats no gap by 2 percent in squared error, not the pooled gap; fold-level observed gaps are noise-dominated) |
| 86 | the drift gain's part in the high-contrast gap (60 new runs at g = 0) | NOT SUPPORTED, narrowly (g 0 mean high gap +0.041 against +0.215 at G1, +0.104 against +0.199 at G2; without drift and texture terms moving is ABOVE static: both added terms are needed for the animals' direction) |
| 87 | held-out-by-crab selection of the crab setting by likelihood (30 committed settings, G1 and G2), scored held out | SUPPORTED as registered (model - M1 +3.63 at G1, +2.77 at G2; pooled predicted high gap +0.152 and +0.117 against +0.174, intervals include 0); a surprise to my 15 percent; its reading as a held-out win is **withdrawn by Round 88** (interval includes 0) |
| 88 | bootstrap over crabs of Round 87's held-out gain, split by stimulus and contrast group | NOT SUPPORTED (model - M1 +3.63 [-1.20, +8.63] at G1, +2.77 [-2.57, +8.80] at G2; most of the gain is on static trials, +0.5 and +0.8 on moving; Round 87's win withdrawn) |
| 89 | the crab model's response to stripes moving UP (40 new runs) | NOT SUPPORTED as registered (the up response is identical at every g and q; both added terms are downward-only by construction; up - down +0.06 to +0.57 in R); separates the crab model from the direction-blind Zhou unit |
| 90 | prediction table for a new experiment with stripes moving down and up, and trials per arm | SUPPORTED as registered (crab model: up above down by +0.27 and +0.31, 39 to 50 trials per arm; Zhou unit: no difference, thousands per arm); file `brain/PREDICTION_TABLE_NEW_EXPERIMENT.md` |
| 91 | the held-out selection over a grid drawn without the animals (240 new runs) | NOT SUPPORTED (model - M1 +4.14 [-1.98, +10.65] at G1, +5.87 [+1.14, +11.14] at G2; the gain is no longer mostly static; softens Round 88's withdrawal, not established at G1) |
| 92 | bootstrap that redoes the selection and the readout inside every resample | NOT SUPPORTED (model - M1 +4.14 [-7.57, +13.56] and +5.87 [-5.35, +16.75] on the random grid; all four intervals include 0, half-widths about 10) |
| 93 | crabs needed to establish the held-out gain over one moving shift | NOT SUPPORTED (413 to 1464 crabs at 80 percent power at the optimistic point estimate, against 55 in the file; an up-moving-stripe experiment needs far fewer, Round 90) |
| 94 | stripes moving sideways (new `stripeAxis` stimulus, gated, 7 mutants red; 60 crab runs, 4 flow sets) | NOT SUPPORTED (crab sideways R is independent of g, as predicted; right differs from left by +0.028 at G1; the families differ by +0.097 in probability, just under the 0.10 rule; sideways separates them less than up-moving bands, +0.27 to +0.31) |
| 95 | direction-blind crab model (new `driftMode` vertical/any in `crabMlg1.mjs`, gated, 8 mutants red; 120 runs) | NOT SUPPORTED (P1 held: static/down gap +0.176 G1, +0.118 G2, unchanged from the default mode; P2 failed: up minus down gap +0.183 G1, +0.039 G2; the plain-ellipse response is unchanged by the variants: an earlier claim that it collapsed was a worker bug, corrected in the Round 95 erratum) |
| 97 | is the drift estimate itself larger for up-moving bands (the cause of the variants' lower up response)? (stimulus and `segmentDrift` only) | NOT SUPPORTED (|s|/C2 up/down 1.060 at G1, 1.006 at G2; the estimate is symmetric within 6 percent, so the asymmetry lies downstream) |
| 98 | ablation of the variant's up/down asymmetry (60 runs: g only, q only, neither) | NOT SUPPORTED (with both terms off, up is already lower than down: dR -0.024 G1, -0.015 G2; the terms double it at G1 (-0.052) and add nothing at G2; so most of it is in the base network, not in the direction-blindness) |
| 99 | stage-locating: texture term and grouping/adaptation probe, h 0 ablation (20 runs) | NOT SUPPORTED (texture term identical for up and down, ratio 1.001; with h 0 the up/down asymmetry is as large, dR -0.029 G1, -0.026 G2; m is 2.4 percent larger for up yet the alarm later; the carrier is not located, the asymmetry is about one to two frames of alarm time) |
| 100 | trial order (file row order within a crab, unverified as presentation order) as an explanation of the moving-below-static gap | NOT SUPPORTED (moving and static trials sit at the same position, +0.028; the moving coefficient -0.435 is unchanged by position, -0.450; responses do fall with position, coefficient -1.56, p 0.0002) |
| 101 | Round 87's held-out scoring with a within-crab position term (the order check) | NOT SUPPORTED (position helps the free baselines by about 9.5 log-likelihood units and the model by 3 to 5; model - M1 goes from +3.63 and +2.77 to -2.70 and -1.34; position is unverified as presentation order, the paper says the order was randomised) |
| 102 | Round 101 with the position coefficient shared across grey and striped training trials | SUPPORTED (model - M1 +1.04 G1, +2.34 G2, up from -2.70 and -1.34; Round 101's reversal came from the grey-only position fit; no interval computed) |
| 103 | does the response decline with presentation order in a second crab dataset (Drerup et al. 2025, Dryad, new `vendor/drerup2025/`) | NOT SUPPORTED (declines in Experiment 1, coefficient -1.18, p 0.040; not in Experiment 2, -0.05, p 0.39; the pooled test is unreliable, crab IDs reused) |
| 104 | moving-background test: crab network on a synthetic Drerup et al. 2025 stimulus (320 runs) | NOT SUPPORTED (animals: static background 0.875, moving 0.13; the network does not respond to the 33 degree, 2 s disc at all with a static background and responds to the fast moving background itself, more with an invisible disc; outside its calibrated range) |


## 9. Reproducing
Rounds 50 to 58: `node brain/crabCV50Agg.mjs`, `crabCV5152Agg.mjs 51|52`, `crabCV5354Agg.mjs 53|54`, `crabCV5556Agg.mjs 55|56`, `crabCV5758Agg.mjs 57|58` read the committed runs in `brain/crabCV50Runs` to `crabCV58Runs`; workers `crabPolarity50.mjs`, `crabKnee51.mjs`, `crabThr53.mjs`, `crabThr55.mjs`. The von Reyn port: `node brain/vonReynGf-selfcheck.mjs`.
Gates: `node WebGLEngine/brain/<module>-selfcheck.mjs` (for example `crabMlg1`, `flyEmdLplc2Gf`, `gfGain`, `oppLoom`, `stealthLoomStimuli`). Each round's runner and aggregator are named in its record section (for example `brain/crabCV40Agg.mjs` reads `brain/crabCV40Runs/` and `vendor/santon2025/Treadmill_data.csv`); the crab runs take minutes each at 720 x 240. The data file's provenance and checksum are in `vendor/santon2025/PROVENANCE.md`.
