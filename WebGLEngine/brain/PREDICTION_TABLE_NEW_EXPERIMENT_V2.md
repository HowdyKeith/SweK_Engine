# Predictions of the model families for a new treadmill experiment: stripes static, moving down, up, sideways (version 3, 2026-12-13: with reading guide, design, crabs needed and status)

Produced by `python3 -I tools/predTable96.py` from committed runs and flows (no new simulation); it joins the tables of Rounds 90, 94 and 95 and supersedes `PREDICTION_TABLE_NEW_EXPERIMENT.md` (Round 90, down and up only). **These are model outputs, tuned on the 754 Santon et al. 2025 trials; the data file contains no up-moving and no sideways-moving stripe trial, so every up, right and left number below is a prediction no animal has tested.** Neither model is claimed to be right. Probabilities use a readout fitted on the 257 grey trials (plain ellipse). The 'stripes down' column is the animals' condition. Contrast columns 0.2 0.4 0.6 0.8 1.0; 'hi' is the mean over 0.6, 0.8, 1.

## How to read an outcome of an up versus down comparison (high contrasts 0.6 to 1; probability of response, up minus down)

| observed up - down | reads as | models |
|---|---|---|
| at least +0.15 | up-moving stripes are much easier to detect than down-moving ones: the response to downward motion is specifically suppressed | the default crab network (predicts +0.27 to +0.31) |
| between -0.05 and +0.05 | no direction dependence of the stripe effect | the Zhou unit (predicts -0.02 to +0.01); any model with no direction-specific mechanism |
| at most -0.10 | up-moving stripes suppress at least as much as down-moving ones (a motion-blind masking) | the direction-blind crab variants (predict -0.18 at G1) |
| anything else | none of the three clearly | all three need revision or the experiment is underpowered |

A replication control belongs in the same session: static versus down-moving stripes at contrasts 0.6 to 1 should reproduce the Santon et al. gap (+0.174 in this data, Rounds 77 and 78; the crab network predicts +0.12 to +0.18, the Zhou unit about -0.04 in the same sign convention, i.e. no gap). If it is not reproduced, an up versus down result cannot be read.

## Suggested design (a suggestion from the analyses of Rounds 77 to 102, not a power analysis of a particular protocol)

- Same apparatus and scoring as Santon et al. 2025 (tethered crabs on a treadmill, expanding ellipse, response scored within the 10 s expansion, blind to stimulus). Conditions: grey ellipse, static stripes, stripes moving down (4 Hz), stripes moving up (4 Hz); sideways bars optional (the models separate less on them).
- Contrasts 0.6, 0.8 and 1 only: the moving-below-static gap is a high-contrast effect (+0.174 at 0.6 to 1, -0.047 at 0.2 to 0.4 in the Santon data; Round 78, a post hoc split). Each crab sees every condition at each contrast, twice (6 trials per condition per crab), in a random order that is RECORDED.
- Record the trial position: in the Santon file the response falls with the within-crab row position (coefficient -1.56, permutation p 0.0002, Round 100; the file order is not documented as presentation order), and a position term changes the held-out ranking of the models (Rounds 101 and 102); the Drerup et al. data (documented order) show a decline in one of two experiments (Round 103). Keep at least 30 s between presentations as in the original, and consider a cap on the number of trials per crab.
- Clustering by crab: the intraclass correlation of the striped responses in the Santon data (contrast means removed, ANOVA estimator) is 0.042; with 6 trials per condition per crab the design effect is 1.21. A crab-clustered analysis (logistic mixed model with a crab intercept, as in the original paper) is the intended one; a paired within-crab comparison is more efficient than the between-arm numbers below.

## Crabs needed (floor; design effect included, 6 trials per condition per crab)

| comparison | model that predicts it | trials per arm | crabs |
|---|---|---|---|
| up vs down, Crab (default, down-only terms) G1 | predicts +0.265 | 50 | 11 |
| up vs down, Crab (default, down-only terms) G2 | predicts +0.305 | 39 | 8 |
| up vs down, Crab variant 'vertical' (direction-blind terms) G1 | predicts -0.183 | 112 | 23 |
| minimum detectable difference with 55 crabs (330 trials per condition) at 0.7 response probability, 80 percent power, design effect 1.21 | none | 330 | 55 → 0.110 |
| the same with 100 crabs (600 per condition) | none | 600 | 100 → 0.082 |

So 55 crabs could distinguish the default crab network (+0.27 to +0.31) from a null and from the direction-blind variants (-0.18), but could not separate the Zhou unit's about 0.02 from zero: its prediction is a null, and a null only excludes effects larger than the minimum detectable difference above.

## Where the models stand on the existing Santon data (what the new experiment would add to)

- High-contrast moving-below-static gap in the data: +0.174 (Round 78, within-crab permutation p 0.0017 for contrasts 0.6 to 1; not blind). The crab network predicts +0.14 to +0.18 at G1 and +0.12 at G2 (Rounds 81, 87, 102); the Zhou unit predicts about -0.04 (no gap, Rounds 73 and 74).
- Held-out scoring by crab (11 folds, Rounds 87, 88, 91, 92, 101, 102): the parameter-free crab network sits within a few log-likelihood units of one free moving shift, depending on the treatment of trial position (+3.6 and +2.8 without position, -2.7 and -1.3 with a position coefficient fitted on grey trials, +1.0 and +2.3 with a shared one); the bootstrap intervals of the gain (without position) include 0, with half-widths of about 10 once the selection is redone per resample (Round 92). Round 93: 413 to 1464 crabs would be needed to establish that gain.
- Hence: neither model is established by the existing data. The up-moving condition is where the models differ in sign and size; the Santon-only evidence cannot separate them.

## Crab (default, down-only terms) G1

| condition | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 | hi |
|---|---|---|---|---|---|---|
| plain | 0.256 | 0.607 | 0.665 | 0.729 | 0.772 | 0.722 |
| static | 0.111 | 0.404 | 0.643 | 0.694 | 0.713 | 0.683 |
| down | 0.066 | 0.330 | 0.404 | 0.537 | 0.580 | 0.507 |
| up | 0.552 | 0.737 | 0.737 | 0.790 | 0.790 | 0.772 |
| right | 0.752 | 0.824 | 0.836 | 0.836 | 0.851 | 0.841 |
| left | 0.619 | 0.752 | 0.784 | 0.784 | 0.795 | 0.788 |

## Crab variant 'vertical' (direction-blind terms) G1

| condition | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 | hi |
|---|---|---|---|---|---|---|
| plain | 0.256 | 0.607 | 0.665 | 0.729 | 0.772 | 0.722 |
| static | 0.111 | 0.404 | 0.643 | 0.694 | 0.713 | 0.683 |
| down | 0.066 | 0.330 | 0.404 | 0.537 | 0.580 | 0.507 |
| up | 0.029 | 0.057 | 0.220 | 0.330 | 0.422 | 0.324 |
| right | 0.752 | 0.824 | 0.836 | 0.836 | 0.851 | 0.841 |
| left | 0.619 | 0.752 | 0.784 | 0.784 | 0.795 | 0.788 |

## Crab variant 'any' (direction-blind terms) G1

| condition | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 | hi |
|---|---|---|---|---|---|---|
| plain | 0.256 | 0.607 | 0.665 | 0.729 | 0.772 | 0.722 |
| static | 0.111 | 0.404 | 0.643 | 0.694 | 0.713 | 0.683 |
| down | 0.066 | 0.330 | 0.404 | 0.537 | 0.580 | 0.507 |
| up | 0.029 | 0.057 | 0.220 | 0.330 | 0.422 | 0.324 |
| right | 0.274 | 0.607 | 0.607 | 0.704 | 0.721 | 0.677 |
| left | 0.169 | 0.202 | 0.474 | 0.552 | 0.619 | 0.548 |

## Crab (default, down-only terms) G2

| condition | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 | hi |
|---|---|---|---|---|---|---|
| plain | 0.258 | 0.587 | 0.696 | 0.722 | 0.765 | 0.728 |
| static | 0.126 | 0.497 | 0.643 | 0.651 | 0.651 | 0.648 |
| down | 0.068 | 0.273 | 0.361 | 0.472 | 0.555 | 0.463 |
| up | 0.445 | 0.745 | 0.750 | 0.770 | 0.783 | 0.767 |
| right | 0.734 | 0.795 | 0.819 | 0.819 | 0.839 | 0.826 |
| left | 0.755 | 0.783 | 0.802 | 0.802 | 0.802 | 0.802 |

## Zhou inward unit T 1.25 s

| condition | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 | hi |
|---|---|---|---|---|---|---|
| plain | 0.258 | 0.573 | 0.689 | 0.738 | 0.770 | 0.733 |
| static | 0.082 | 0.430 | 0.628 | 0.720 | 0.769 | 0.706 |
| down | 0.107 | 0.468 | 0.676 | 0.765 | 0.802 | 0.748 |
| up | 0.119 | 0.455 | 0.660 | 0.741 | 0.782 | 0.728 |
| right | 0.186 | 0.495 | 0.663 | 0.723 | 0.759 | 0.715 |
| left | 0.183 | 0.500 | 0.664 | 0.731 | 0.762 | 0.719 |

## Zhou inward unit T 2.5 s

| condition | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 | hi |
|---|---|---|---|---|---|---|
| plain | 0.260 | 0.565 | 0.686 | 0.742 | 0.775 | 0.734 |
| static | 0.142 | 0.456 | 0.639 | 0.725 | 0.770 | 0.711 |
| down | 0.276 | 0.552 | 0.691 | 0.760 | 0.794 | 0.749 |
| up | 0.296 | 0.575 | 0.704 | 0.772 | 0.808 | 0.761 |
| right | 0.401 | 0.627 | 0.723 | 0.766 | 0.789 | 0.759 |
| left | 0.389 | 0.612 | 0.710 | 0.758 | 0.785 | 0.751 |

## Contrasts a new experiment would test (hi = mean probability at contrasts 0.6 to 1; n = trials per arm for 80 percent power, two independent proportions, two-sided 0.05, clustering by crab IGNORED so a floor; inf = no predicted difference)

| model | down - static | up - down | right - down | right - left | n (up vs down) | n (right vs down) | n (right vs left) |
|---|---|---|---|---|---|---|---|
| Crab (default, down-only terms) G1 | -0.176 | +0.265 | +0.334 | +0.053 | 50 | 30 | 830 |
| Crab variant 'vertical' (direction-blind terms) G1 | -0.176 | -0.183 | +0.334 | +0.053 | 112 | 30 | 830 |
| Crab variant 'any' (direction-blind terms) G1 | -0.176 | -0.183 | +0.170 | +0.129 | 112 | 130 | 223 |
| Crab (default, down-only terms) G2 | -0.186 | +0.305 | +0.363 | +0.023 | 39 | 26 | 4309 |
| Zhou inward unit T 1.25 s | +0.042 | -0.020 | -0.032 | -0.004 | 7744 | 2933 | 195443 |
| Zhou inward unit T 2.5 s | +0.037 | +0.013 | +0.011 | +0.008 | 17407 | 25057 | 43309 |

## Decomposition of the default crab model's up - down at G1 (Rounds 98 and 99; terms off = g 0, q 0, h 1, same theta)

| quantity (hi probability) | value |
|---|---|
| default down | 0.507 |
| default up | 0.772 |
| terms-off down | 0.830 |
| terms-off up | 0.772 |
| default up - default down | +0.265 |
| = base asymmetry (terms-off up - terms-off down) | -0.058 |
| + effect of the terms on down-moving bands (terms-off down - default down) | +0.323 |
| default up - terms-off up (the terms do not act on up-moving bands) | +0.000 |


## Reading (inferences from the numbers above, labelled)

- *Inference.* Up versus down is the cleanest discriminator: the default crab model predicts a clearly higher response for up-moving bands, the Zhou unit predicts none (see the 'up - down' column).
- *Inference.* The direction-blind crab variants (Round 95) predict the OPPOSITE sign to the default crab model for up versus down at G1 (up LOWER than down by 0.18 in probability, against +0.27 for the default): up-moving bands mask even more than down-moving ones in them. So up versus down separates three outcomes: default crab (up clearly higher), direction-blind crab (up clearly lower), Zhou unit (no difference). Each needs about 50 to 110 trials per arm for the crab outcomes and thousands for the Zhou null (floor, clustering ignored).
- *Inference (Round 98).* The crab model's base network (drift and motion terms off) already predicts a LOWER response to up-moving than to down-moving bands; the default crab model's large up-minus-down difference is therefore produced entirely by the drift and motion terms lowering the response to DOWN-moving bands, and the base asymmetry subtracts from it (see the decomposition). The Round 90 numbers were full-model simulations, so they already include the base asymmetry and are not changed; what changes is their interpretation: an animal result of up above down would support the down-only terms, not the base network.
- *Inference.* Sideways bars separate the families less than up-moving bands (Round 94); I would not spend trials on them first.
- *Not blind and not independent:* the crab constants were chosen using these animals (Rounds 56 to 58, 87); the Zhou readout is fitted on the same grey trials. A model-free reading of a new experiment is the within-crab comparison up versus down; this table only says which models would be embarrassed by which result.

**NOT CHECKED:** clustering by crab (a design effect would raise every n; Round 93 used the within-crab structure only for the held-out gain, not for this), other speeds, widths, bar counts and oblique stripes, G3 and the exponential, trial order effects, Zhou unit with M greater than 1, any animal.
