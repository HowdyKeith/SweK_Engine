# Was the overlap in the correction, or in how I cut the lives? (registration)

**Registered 2026-12-23, before any code of this round exists and before any life of K9 or K10 has been flown by anything.** The row
`fly-gain-even-cut`. Keith asked for the overlap round repeated on fresh lives (one of the five rounds suggested on 2026-12-22).

## 1. What was found before this was written, on lives already read
The overlap round (`brain/FLY_GAIN_LEN_DIR_OVERLAP_WIP.md`) cut each set's lives at the median of their homes flown **OWN**, and
measured on each half X = LEN + DIR - BEFORE - OWN, signed by the half. **OWN is on both sides of that.** A life low in OWN partly
by chance (the gusts of that life met by that tally) is a life where every other way does better by chance, and X holds LEN and DIR
with a plus and BEFORE and OWN with a minus. So X is pushed up on the LOW half and down on the HIGH half whether or not the two
parts interfere. The same committed lives, cut other ways (the signed overlap S, its t):

| the lives cut on | K7 | K8 |
|---|---|---|
| OWN, as the round did | +0.0069 (3.56) | +0.0053 (2.67) |
| BEFORE | +0.0005 (0.25) | +0.0027 (1.36) |
| LEN | -0.0025 (-1.28) | -0.0025 (-1.27) |
| DIR | -0.0049 (-2.50) | -0.0042 (-2.13) |
| **the mean of all four** | **+0.0005 (0.26)** | **-0.0014 (-0.73)** |

**And it is not only that round.** "The correction helps the lives the fly homes badly on and costs those it homes well on" is this
series' most repeated finding, and it was always read on halves cut on OWN. The gain BEFORE - OWN on K7: cut on OWN, LOW +0.049 and
HIGH -0.087; cut on BEFORE, LOW -0.083 and HIGH +0.045; cut on the mean of the two, LOW -0.023 and HIGH -0.015. K8 the same way
round. Cut on the corrected tally's own homes, it is the uncorrected tally that seems to "help the badly homed lives". OWN and
BEFORE correlate 0.74 over lives and have the same spread (sd 0.283 and 0.281), which is all it takes. Splitting the flies into odd
and even draws, as several rounds did, does not remove it: all 48 flies meet the same gusts.

The remedy is old (Bland and Altman's plot; Pitman's and Morgan's test): **set a difference of two ways against their mean, not
against one of them.** If the two ways are equally noisy the chance part of the mean and of the difference do not go together.

## 2. The flies, the lives, the ways
* The overlap round's, unchanged: the 48 committed flies, each life flown OWN, BEFORE, LEN and DIR with `brain/rl/turnTally.mjs` at
  g 2, tau 175. **The lives**: all 1,200 of **K9 = mixedLives(850000000, 1200)** and **K10 = mixedLives(860000000, 1200)**, bases no
  earlier round used (the gate checks every library in tools/ship).
* **The tie**: K1's first 3 lives all four ways to the bit against the two committed files, on K9. **The recheck**: HOMEP draw 1 on
  K9's first 50 lives a second time, the same.

## 3. The questions (alpha 0.01; the checks first)
On each set, over all 1,200 lives, a life's value its mean over the 48 flies: Student's t and a percentile 99% bootstrap (100,000
resamples, **mulberry32 seed 20261223**, one stream in the order Q1 K9, Q1 K10, Q2 K9, Q2 K10, Q3 K9, Q3 K10). ABOVE if both say
above, BELOW if both say below, else CANNOT. A word needs both sets. A cut is at the 601st of the 1,200 sorted values, a tie HIGH.
* **Q1, the overlap with an even cut**: the lives cut on the mean of their four homes. S = X on LOW, -X on HIGH. `CUT EVENLY, THE TWO
  PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE` / `CUT EVENLY, THE TWO PARTS OF THE CORRECTION ADD TO LESS THAN THE WHOLE` /
  `CUT EVENLY, THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE`.
* **Q2, whom the correction helps, with an even cut**: the lives cut on the mean of OWN and BEFORE. H = the gain BEFORE - OWN on LOW,
  minus it on HIGH. `CUT EVENLY, THE CORRECTION HELPS THE POORLY HOMED LIVES MORE THAN THE WELL HOMED` / `CUT EVENLY, THE CORRECTION
  HELPS THE POORLY HOMED LIVES LESS THAN THE WELL HOMED` / `CUT EVENLY, THE CORRECTION CANNOT BE TOLD TO HELP EITHER HALF MORE`.
* **Q3, the overlap round over again**: its own cut on OWN, its own S. `CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES AGAIN` (above)
  / `CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES THE OTHER WAY ROUND` / `CUT ON THE FLY'S OWN HOMES, THE OVERLAP CANNOT BE TOLD`.
* **The checks**: the overlap round's, on K9 and K10.
* **Described, not tested**: S cut on BEFORE, LEN and DIR; the gain on each half under the cuts on OWN, on BEFORE and on their mean;
  the mean gain of BEFORE over all lives with its t; the correlation of OWN and BEFORE and their sds; the lopsidedness the overlap
  round described (X on HIGH against LOW), which on K7 and K8 is what a small overall mean of X (-0.0036, -0.0024) does to two
  halves that chance has pushed equally.

## 4. Expectations, written before the code
* Q1 CANNOT 93, MORE 4, LESS 3. Q2 CANNOT 88, MORE 6, LESS 6. Q3 ABOVE (comes again) 62, CANNOT 37, BELOW 1: K8 cleared its line by
  little, and both sets must.
* Described: S cut on DIR below zero on both sets, 85. The gain cut on BEFORE turned round (LOW below zero, HIGH above) on both, 97.

## 5. What it would and would not mean
* **Q3 again and Q1 CANNOT** would say the overlap round's word was made by its cut, and that word would be withdrawn.
* **Q2 CANNOT** would say the same of "helps the poorly homed, costs the well homed" as a statement about **which lives**: what is
  left is that the two tallies err differently on the same life. It would not touch what was read without a cut (the mean gain over
  all lives; what each way does at the turn), nor the oracle rounds, which chose the better way life by life.
* Each earlier round's words stay as they were read; what they can bear is what would change, and this note would be named in them.
* Of these flies on these lives in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
97 jobs, about 23 core-hours. `node tools/ship/takeFlyGainEvenCut.mjs run [--jobs N]` writes `brain/flyGainEvenCutRound.jsonl`,
committed byte for byte before `... read`. A resumed run is said in the result. The verdict will be section 7, "The result".
