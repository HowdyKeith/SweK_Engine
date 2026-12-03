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

## 7. The result (the whole results file committed unread at 7dab144bc, then read once)
One run, 2.8 seconds; 13 records (sha256 8606b38a6b33a31c...): the source and the twelve sets. **The checks hold**: the
audit's file as committed and passing the audit's own checks; every record the audit file's lives as this library
measures them, to the bit; each t's p the same by the incomplete beta and by the density's integral.

| reading | committed | mean | sd over lives | t (df 199) | p | bootstrap 99% | median | verdict |
|---|---|---|---|---|---|---|---|---|
| T0 | BETTER | +0.3612 | 0.2727 | 18.73 | 8.511e-46 | [+0.3131, +0.4115] | +0.3050 | **MEAN HOLDS** |
| T8 | BETTER | +0.0235 | 0.1703 | 1.95 | 5.273e-2 | [-0.0081, +0.0541] | +0.0145 | DOES NOT HOLD |
| H11 | BETTER | +0.0239 | 0.2340 | 1.45 | 0.150 | [-0.0184, +0.0668] | +0.0066 | DOES NOT HOLD |
| H26 | BETTER | +0.0076 | 0.1397 | 0.77 | 0.443 | [-0.0175, +0.0334] | +0.0050 | DOES NOT HOLD |
| T26 | BETTER | +0.3789 | 0.2717 | 19.72 | 1.068e-48 | [+0.3307, +0.4291] | +0.3185 | **MEAN HOLDS** |
| Q | BETTER | +0.0177 | 0.2204 | 1.14 | 0.257 | [-0.0215, +0.0585] | +0.0081 | DOES NOT HOLD |
| K3 | WORSE | -0.1096 | 0.2979 | -5.20 | 4.828e-7 | [-0.1634, -0.0558] | -0.0724 | **MEAN HOLDS** |
| R26 | BETTER | +0.0111 | 0.0781 | 2.01 | 4.567e-2 | [-0.0032, +0.0252] | +0.0065 | DOES NOT HOLD |
| C26 | BETTER | +0.0292 | 0.2563 | 1.61 | 0.109 | [-0.0178, +0.0750] | +0.0270 | DOES NOT HOLD |
| L | BELOW | -0.0062 | 0.0921 | -0.96 | 0.339 | [-0.0242, +0.0095] | +0.0007 | DOES NOT HOLD |
| C2 on A | BETTER | +0.0526 | 0.2759 | 2.69 | 7.666e-3 | [+0.0031, +0.1031] | +0.0431 | BETTER on A |
| C2 on B | BETTER | +0.0467 | 0.2682 | 2.46 | 1.465e-2 | [-0.0017, +0.0953] | +0.0478 | CANNOT on B: **DOES NOT HOLD** |

**3 OF THE 11 HOLD: T0, T26 AND K3 -- THE SAME THREE THE SIGN TEST LET THROUGH.** In every set the t and the interval gave
the same word. **The expectations, about 6 of 11, did not come**: T0 (99), T26 (99) and K3 (95) came; C26 (70), C2 (70),
H11 (65), T8 (45), Q (35), R26 (25), H26 (15) and L (5) did not hold. C2 holds on HELD-A and misses on HELD-B (its t p
0.015, its interval reaching -0.0017).

**What it says.** The audit's section 9 left open that the few-hundredths gains might be carried by a few lives with a
large gain while most saw none. **They are not**: each such reading's median is on the mean's side and near it (C26
+0.027 against +0.029, C2 +0.043 and +0.048), and no skewness is large but L's. What the life as the unit shows instead is
the spread: **one life's difference has a standard deviation of about 0.25** (0.08 to 0.30), not the 0.1 the
registration carried from the lives-carry round's V, so on 200 lives a mean is known to about 0.018 and a gain of two or
three hundredths cannot be told from none. The homing arc's few-hundredths words were said with 48 flies on one set of
lives; with the life as the unit, neither their medians nor their means can be told on those lives.

**What it does not say.** That those gains are zero: C26, C2, T8 and H11 all lean the claimed way on both tests, and C2
misses on HELD-B narrowly. A gain of 0.025 at a per-life spread of 0.25 would need about 1,200 fresh lives to be told at
alpha 0.01 four times in five; that is a registration of its own, not a reading of these lives. The "lives that carry
it" column the read prints (described) is small wherever the mean is small against the spread -- the largest lives
outweigh the cancelling rest -- and says nothing more than the t does. Nothing here is of the animal.
