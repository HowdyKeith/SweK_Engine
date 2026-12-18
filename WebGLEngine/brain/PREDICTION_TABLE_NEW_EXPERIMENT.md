# Predictions of the two model families for a treadmill experiment with stripes moving down and up (Round 90)

> Superseded by `PREDICTION_TABLE_NEW_EXPERIMENT_V2.md` (Round 96): up and down only here; V2 adds sideways bars and the direction-blind crab variants.

Produced by `tools/predTable90Agg.py` from committed runs and flows (no new simulation). **These are model outputs, tuned on the 754 Santon et al. 2025 trials; no animal has been shown upward-moving stripes in the data file.** The crab model has downward-only drift and texture-motion terms by construction (Rounds 24, 39, 89); the Zhou unit treats up and down alike (Round 73). Probabilities use a readout fitted on the 257 grey trials. Power is a floor: two independent proportions, two-sided 0.05, 80 percent power, clustering by crab ignored.

```
crab G1: predicted response probability by contrast [0.2, 0.4, 0.6, 0.8, 1.0]
   plain   [0.256 0.607 0.665 0.729 0.772]
   static  [0.111 0.404 0.643 0.694 0.713]
   down    [0.066 0.33  0.404 0.537 0.58 ]
   up      [0.552 0.737 0.737 0.79  0.79 ]
   up - down (mean over 0.6, 0.8, 1) +0.265 (down 0.507, up 0.772); trials per arm for 80% power: 50
crab G2: predicted response probability by contrast [0.2, 0.4, 0.6, 0.8, 1.0]
   plain   [0.258 0.587 0.696 0.722 0.765]
   static  [0.126 0.497 0.643 0.651 0.651]
   down    [0.068 0.273 0.361 0.472 0.555]
   up      [0.445 0.745 0.75  0.77  0.783]
   up - down (mean over 0.6, 0.8, 1) +0.305 (down 0.463, up 0.767); trials per arm for 80% power: 39
Zhou inward T 1.25: predicted response probability by contrast [0.2, 0.4, 0.6, 0.8, 1.0]
   plain   [0.258 0.573 0.689 0.738 0.77 ]
   static  [0.082 0.43  0.628 0.72  0.769]
   down    [0.107 0.468 0.676 0.765 0.802]
   up      [0.119 0.455 0.66  0.741 0.782]
   up - down (mean over 0.6, 0.8, 1) -0.020 (down 0.748, up 0.728); trials per arm for 80% power: 7744
Zhou inward T 2.5: predicted response probability by contrast [0.2, 0.4, 0.6, 0.8, 1.0]
   plain   [0.26  0.565 0.686 0.742 0.775]
   static  [0.142 0.456 0.639 0.725 0.77 ]
   down    [0.276 0.552 0.691 0.76  0.794]
   up      [0.296 0.575 0.704 0.772 0.808]
   up - down (mean over 0.6, 0.8, 1) +0.013 (down 0.749, up 0.761); trials per arm for 80% power: 17407
P1 (crab up - down at least +0.15 at G1 and G2) True | P2 (Zhou |up - down| at most 0.02 at both T) True | P3 (crab n per arm at most 60) True | P4 (Zhou n per arm at least 1000) True
VERDICT: SUPPORTED (needs P1 and P2: the two families differ by at least 0.13 in predicted response probability for up versus down stripes at high contrast)
```

**Reading.** Stripes moving up separate the two families: the crab model predicts about +0.27 to +0.31 higher response than for downward stripes at contrasts 0.6 to 1 (about 40 to 50 trials per arm), the Zhou unit predicts no difference (|difference| 0.02 or less; thousands of trials per arm to see it). The crab model's upward response sits at or above its plain-ellipse response at contrasts 0.4 to 0.6, which would also be a prediction to check. Neither model is claimed to be right.
