# On which lives does the corrected tally gain? (registration)

**Registered 2026-12-01, before any code of this round exists.** Keith: "Let's do the next round"; the next round named
in the backlog was `fly-gain-set-gap` (do the many-lives round's two sets differ by more than chance?). **Its answer was
already seen**: the many-lives round's section 9 printed, from scratch code after the reading, set 2 less set 1 as
+0.0185 for C26 (z 1.86) and +0.0286 for C2 (z 2.61), the two arms' per-life differences correlating 0.92. A test
registered now would test a number already seen. Asked, Keith chose **which lives gain** in its place: no new flight, a
question nobody has looked at, the gap reported as seen and not tested.

**What has been looked at in the many-lives records before this note**: the reading (each set's mean, sd, t, interval,
median and sign test of the per-life difference over all units), the two arms' per-life correlation, the set gap and
the pooled means. **Nothing of the own home alone** -- its level, its spread, its sets' means, its relation to the gain
-- has been computed or printed.

## 1. The records
`brain/flyGainManyLivesRound.jsonl` as committed (sha256 6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac),
passing the many-lives round's own checks. No flight.

## 2. The readings and the split
* **C26**: the 48 fly records of a set (arms HOMEP, COURSE64, HOME16, H16BYC; draws 1 to 12). **C2**: the 12 tally-trained
  draw records of a set (draws 1 to 12). A unit's two homes on a life are `corr` and `own`.
* **The split**, so a life's own home is never on both sides: the **even** draws (2, 4, ..., 12; for C26 of every arm)
  give the life's **gain**, the mean over them of corr less own; the **odd** draws (1, 3, ..., 11) give the life's
  **own home**, the mean over them of own. C26: 24 units and 24; C2: 6 and 6.

## 3. The questions (alpha 0.01; the checks first)
* **Q1. Does a life's gain depend on its own home?** On each set, the least-squares slope of gain on own home over the
  set's 1,200 lives: its t (df 1,198, two-sided, its p from the incomplete beta) and a percentile 99% bootstrap interval
  (100,000 resamples of the lives, pairs kept), a direction only if both give it (the mean round's rule). A reading
  **FALLS WITH OWN HOME** if the slope is below zero on both sets, **RISES WITH OWN HOME** if above on both; otherwise
  **CANNOT BE TOLD**.
* **Q2. Do the two sets differ in their lives' own home?** Each life's own home now over **all** the reading's units
  (C26 48, C2 12); set 2's mean less set 1's: Welch's t (two-sided, the Welch-Satterthwaite df) and a percentile 99%
  bootstrap interval (100,000 resamples, each set resampled on its own, set 1 first), a direction only if both give it:
  **SET 2 HIGHER**, **SET 2 LOWER**, or **CANNOT BE TOLD**.
* **Q3. Does the own home account for the gap?** Over both sets' 2,400 lives, the least-squares fit of gain on own home
  and an indicator of set 2 (with an intercept); the **adjusted gap** is the indicator's coefficient, the **unadjusted
  gap** set 2's mean gain less set 1's (both with the split's gain). A reading's own home **ACCOUNTS FOR THE GAP** if the
  adjusted gap's size is at most half the unadjusted's; otherwise **DOES NOT ACCOUNT FOR IT**. A description with a
  word written before it is seen; no test (the gap itself was seen).
* **The bootstrap's one stream**: mulberry32 seed 20261203, in this order: Q1 C26 set 1, C26 set 2, C2 set 1, C2 set 2;
  then Q2 C26, C2.
* **The checks**: the many-lives file is the one committed and passes its own round's checks; the round's records are
  that file as this round's library measures it, to the bit; each t's p by the incomplete beta and by the t density's
  integral agree.
* **Described**: each set's mean own home and its sd; the slope with the halves swapped (odd draws' gain on even draws'
  own home); the correlation of gain and own home.

## 4. Expectations, written before the code
Q1: C26 FALLS WITH OWN HOME 55 (a life the fly already homes on well leaves the correction less room; but the correction
may as well help most where the fly is near home), C2 FALLS 50. Q2: either reading's sets differ 10 (the two sets come
from the same arithmetic, 200000001 and 210000001 plus 7919 k). Q3: either reading ACCOUNTS FOR THE GAP 10.

## 5. What it would and would not mean
A slope says on which lives the correction gains, on these flies in this scene. It says nothing of why the two sets
differ unless Q2 finds they differ in own home and Q3 finds that accounts for it; a gap not accounted for stays what
the many-lives round left it, seen and not tested. Nothing here is of the animal.

## 6. The run
`node tools/ship/takeFlyGainWhichLives.mjs run` -> `brain/flyGainWhichLivesRound.jsonl` (seconds; prints no score),
committed byte for byte before `node tools/ship/takeFlyGainWhichLives.mjs read` prints the checks and the words. The
verdict will be section 7, "The result".

## 7. The result
`brain/flyGainWhichLivesRound.jsonl` (9 records, sha256 8ab5c24f3bcab2b223ff81d655a4045841c298cbf21419bbb8c866068f3b57d1),
measured in 10.5 s, committed unread at 5e7346cec and read once. **The checks hold**: the many-lives file as committed and
passing its own round's checks; every record that file as this library measures it, to the bit; each t's p the same by
the incomplete beta and the density's integral.

| reading | Q1 set 1 slope (t; 99%) | Q1 set 2 slope (t; 99%) | Q1 | Q2 own home set 1 / set 2 (diff, t) | Q2 | Q3 gap unadjusted / adjusted | Q3 |
|---|---|---|---|---|---|---|---|
| C26 | -0.390 (-17.60; [-0.452, -0.330]) | -0.413 (-18.93; [-0.472, -0.356]) | **FALLS WITH OWN HOME** | 0.619 / 0.581 (-0.038, -3.39, p 7.0e-4) | **SET 2 LOWER** | +0.0170 / +0.0010 | **ACCOUNTS FOR THE GAP** |
| C2 | -0.468 (-20.27; [-0.532, -0.407]) | -0.519 (-22.62; [-0.583, -0.456]) | **FALLS WITH OWN HOME** | 0.633 / 0.588 (-0.045, -3.93, p 8.9e-5) | **SET 2 LOWER** | +0.0284 / +0.0059 | **ACCOUNTS FOR THE GAP** |

Described: the halves swapped give the same slopes (C26 -0.422 and -0.445, C2 -0.499 and -0.544); gain and own home
correlate -0.45 to -0.55; a life's own home has sd about 0.27 to 0.29 on either set.

**Against the expectations**: Q1 FALLS for C26 (55) and C2 (50) -- both did, and far past alpha. Q2 the sets differ (10)
-- both did; **that expectation was wrong**. Q3 accounts for the gap (10) -- both did; **wrong too**, and for the same
reason.

**What it means.** The corrected tally gains on the lives where the fly homes badly and loses where it homes well: about
four tenths of a home's gain for each unit of own home, the same on both sets and for both readings. The many-lives
round's two sets differ in their lives, not in the correction: set 2's lives are harder for these flies (own home lower
by about 0.04), and on harder lives the correction gains more, which is the whole of the gap (adjusted, +0.001 and
+0.006 of +0.017 and +0.028). The gap the many-lives round left seen and untested is a property of the lives.

**What it does not say.** Why the sets differ. Both readings are flown on the same lives, so Q2's two words are one
finding seen twice; at p 7e-4 and 9e-5 it is unlikely to be a draw of 1,200 lives from one population, but whether the
lives' seeds (200000001 and 210000001 plus 7919 k) are exchangeable is not tested here. If they are not, every earlier
round's two-sets rule compared sets that differ in difficulty -- a paired comparison on one set is unaffected, but a
comparison of a mean gain across sets is. Nor does a gain that falls with own home say whether the correction helps the
hard lives or only reaches a ceiling the fly's own way hits on easy ones. Nothing here is of the animal.

**Next** (backlog `fly-life-sets-exchangeable`): are the lives' seed ranges exchangeable, or do the sets the fly rounds
draw differ in difficulty by where they start?

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The gain is a home flown corrected less a
home flown OWN, and here it is set against OWN, which is in it: a life low in OWN partly by chance gains by chance. Against the
**mean** of the two the slope is not -0.4 but about -0.03 to -0.08 (on the fourteen later sets of 1,200 lives). So "gains on the
lives where the fly homes badly and loses where it homes well" says mostly how the lives were sorted. The halves of the flies do
not help: they meet the same gusts. Q3 (own home accounts for the gap) used that slope and rests on it; Q2 (the sets differ in
their lives) does not. The words above stay as they were read.
