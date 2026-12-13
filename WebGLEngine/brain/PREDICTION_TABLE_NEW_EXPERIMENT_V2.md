# Predictions of the model families for a new treadmill experiment: stripes static, moving down, up, sideways (version 2, Round 96)

Produced by `python3 -I tools/predTable96.py` from committed runs and flows (no new simulation); it joins the tables of Rounds 90, 94 and 95 and supersedes `PREDICTION_TABLE_NEW_EXPERIMENT.md` (Round 90, down and up only). **These are model outputs, tuned on the 754 Santon et al. 2025 trials; the data file contains no up-moving and no sideways-moving stripe trial, so every up, right and left number below is a prediction no animal has tested.** Neither model is claimed to be right. Probabilities use a readout fitted on the 257 grey trials (plain ellipse). The 'stripes down' column is the animals' condition. Contrast columns 0.2 0.4 0.6 0.8 1.0; 'hi' is the mean over 0.6, 0.8, 1.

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
