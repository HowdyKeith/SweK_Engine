# Do the few-hundredths gains hold on the MEAN with the life as the unit? (registration)

**Registered 2026-12-01, before any code of this round exists.** Keith: "Let's do the next round"; the next round named
in the backlog is `fly-life-unit-mean`. The life-unit audit (`brain/FLY_AUDIT_LIFE_UNIT_WIP.md`, section 9) re-read eleven
significant verdicts of the homing arc with the life as the unit and found 3 of 11 survive. Its registered test was an
exact sign test over lives, which asks whether MORE THAN HALF the lives go the claim's way -- a statement about the
median life. Each of the eight that did not survive has a positive mean in the claim's direction (C2 near +0.05 on both
sets). **This round asks the other question: with the life as the unit, is the MEAN difference in the claim's
direction?**

## 1. What is already known, written before the code
**The audit's section 9 printed every reading's mean over lives and its lives above and below; I have read them.** I have
not computed any reading's standard deviation over lives, any t, any interval, or anything else of this round. The
lives-carry round's V had a life part of 1.0e-2 (a per-life standard deviation near 0.1), which is the only scale I
carry into the expectations below.

## 2. The data (no flight, no training)
The audit's committed results file `brain/flyAuditLifeUnitRound.jsonl` (sha256 681fb5e115c760f8..., committed unread at
e2e2c854c), held to its hash and passing the audit's own checks; each reading's per-life means exactly as the audit's
library computes them (`lifeMeans`): the eleven readings, C2 on HELD-A and HELD-B -- twelve sets of lives.

## 3. The reading (alpha 0.01, two-sided; the checks first)
For each set, the per-life differences d_1..d_n (n 200), **two tests of the mean, with the life as the unit**:
* **t**: Student's one-sample t of the mean against zero, n - 1 degrees of freedom, the two-sided p from the
  regularized incomplete beta (the lives-carry round's own, `tools/ship/flyLivesCarry.mjs`).
* **bootstrap**: 100,000 resamples of the n lives with replacement (mulberry32, seed 20261201, the sets in the
  registration's order, one stream), the percentile 99% interval of the mean (the 500th and the 99,501st of the sorted
  resampled means). It gives a direction if the interval excludes zero.
A set's word is the direction (BETTER/ABOVE or WORSE/BELOW in the round's vocabulary) **only if both tests give it**;
otherwise CANNOT. **A reading's MEAN HOLDS if its word is the round's committed word, and does NOT HOLD otherwise.** C2
holds only if both its sets do.
* **The checks**: the audit's file is the one committed and passes the audit's checks; each set's n is its lives'
  count; the t and its p recomputed two ways (the incomplete beta and, at df 199, a direct numeric integral of the t
  density) agree to 1e-9 relative; the bootstrap's stream is the seed's.
* **Described**: each set's mean, its standard deviation over lives, t, the median, the skewness, and **how many lives
  carry the mean** -- the fewest lives, taken largest first in the mean's direction, whose sum equals or exceeds the whole
  set's sum.
* **What a word here is not**: the flies are fixed (the 48, the 24 pairs, the 12 draws): the test is over lives,
  conditional on them. And only C2 has two registered sets of lives, so by the two-sets rule (`fly-life-sets`) only C2's
  word can count as a comparison's; every other reading's word is said of its own lives.

## 4. Expectations, written before the code
MEAN HOLDS: T0 99, T26 99, K3 95, C26 70, C2 70, H11 65, T8 45, Q 35, R26 25, H26 15, L 5. **About 6 of the 11 hold.**

## 5. What it would and would not mean
A reading whose mean holds where its sign test did not is a gain carried by some lives and not most: the round's word is
right about the average and wrong about the typical life; the audit's verdict and this one both stand, and the note says
which question each answers. A reading whose mean does not hold either has nothing to say with the life as the unit.
Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it and never gives the command the word `run`)
Seconds: no flight. `node tools/ship/takeFlyLifeUnitMean.mjs run` -> `brain/flyLifeUnitMeanRound.jsonl`, committed byte
for byte, whole, before it is read; `node tools/ship/takeFlyLifeUnitMean.mjs read` prints the checks and each reading's
word. The verdict will be section 7, "The result".
