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

## 7. The result (read once, 2026-12-23, from `brain/flyGainEvenCutRound.jsonl` as committed unread at 65ceb1b24; sha256 b8ff32c1efa9...)
**The run, said plainly: it was stopped twice and resumed.** It began at 1 job while the escape round had the other cores; a restart
of the container stopped it with 1 of its 97 records written, and I stopped it myself at 10 records to give it four jobs. The same
command ran only the missing jobs each time, the last 87 in 396.6 minutes. The part file was whole both times and was not read. The
checks held: both committed files as committed, 48 flies on both sets once each with their committed weights, a home for every
life all four ways, the tie lives to the bit, HOMEP draw 1 the same twice.

| signed, 1,200 lives a set | K9: mean, t, 99% | K10: mean, t, 99% |
|---|---|---|
| Q1, the overlap, cut on the mean of all four | -0.0009, -0.42, [-0.0061, +0.0044] | -0.0007, -0.38, [-0.0058, +0.0041] |
| Q2, the gain, cut on the mean of OWN and BEFORE | +0.0009, 0.13, [-0.0156, +0.0173] | -0.0014, -0.23, [-0.0167, +0.0140] |
| Q3, the overlap, cut on OWN | +0.0094, 4.71, [+0.0044, +0.0147] | +0.0053, 2.81, [+0.0004, +0.0103] |

* **Q1**: `CUT EVENLY, THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE`
* **Q2**: `CUT EVENLY, THE CORRECTION CANNOT BE TOLD TO HELP EITHER HALF MORE`
* **Q3**: `CUT ON THE FLY'S OWN HOMES, THE OVERLAP COMES AGAIN`

**Described, not tested**: the overlap cut on DIR comes the other way round (-0.0099, t -4.97; -0.0050, t -2.63). The gain BEFORE -
OWN cut on OWN is LOW +0.0535 HIGH -0.1005 on K9 and +0.0349, -0.0844 on K10; cut on BEFORE it is LOW -0.0969 HIGH +0.0499 and
-0.0911, +0.0416; cut on their mean, LOW -0.0226 HIGH -0.0244 and -0.0261, -0.0234. Over all lives it is -0.0235 (t -3.71) and
-0.0248 (t -4.17). OWN and BEFORE correlate 0.685 and 0.733, with sds 0.279 and 0.274, 0.282 and 0.281.

**Against the expectations:** Q1 CANNOT (93): **came**. Q2 CANNOT (88): **came**. Q3 ABOVE (62): **came**. The overlap cut on DIR
below zero on both sets (85): **came**. The gain cut on BEFORE turned round on both (97): **came**.

**What it says.**
* **The overlap round's word is withdrawn.** On the same 2,400 fresh lives its own cut finds the overlap again and an even cut finds
  none, so its word was made by the cut. That the two parts of the correction get in each other's way has not been shown.
* **The correction laid on the way out does not sort the lives into helped and harmed.** Cut evenly its two halves come out within
  0.003 of each other on both sets; the 99% interval allows them to differ by about 0.035 at most, where the cut on OWN had set
  them 0.12 to 0.15 apart. It costs both halves about alike, some 0.024 a life.
* CANNOT is not a proof of nothing: a difference inside those intervals would not have been seen.

## 8. What the earlier rounds can bear (worked out after section 7 was read, on lives already read; not tested)
Every round of this series that measured on the poorly and the well homed lives cut them on OWN and measured a difference from OWN (the
two oracle rounds: on BEFORE, and a difference from BEFORE). Their committed homes cut again, each way against OWN on the mean of the
two. The least and the most over the sets, each of 1,200 lives and 48 flies:

| less OWN | sets | all lives | LOW, cut on OWN | HIGH, cut on OWN | LOW, cut evenly | HIGH, cut evenly |
|---|---|---|---|---|---|---|
| CORR, the full correction | 14 | +0.020 to +0.042 | +0.123 to +0.152 | -0.088 to -0.060 | +0.026 to +0.071 | -0.001 to +0.025 |
| AFTER, on the way home only | 4 | +0.033 to +0.040 | +0.071 to +0.082 | -0.006 to -0.001 | +0.046 to +0.052 | +0.020 to +0.029 |
| BEFORE, on the way out only | 10 | -0.025 to -0.008 | +0.035 to +0.073 | -0.100 to -0.078 | -0.028 to -0.001 | -0.024 to -0.009 |
| LEN, the way out's length only | 6 | -0.005 to +0.004 | +0.013 to +0.020 | -0.024 to -0.013 | +0.003 to +0.009 | -0.014 to -0.001 |
| DIR, the way out's direction only | 6 | -0.027 to -0.012 | +0.021 to +0.048 | -0.089 to -0.072 | -0.034 to -0.014 | -0.020 to -0.009 |

**What stands, because no cut is in it:** the full correction homes better than the fly's own over all lives (all 14 sets), and so
does the correction laid only on the way home (all 4); every round's words that compared two ways over all 1,200 lives.

**What does not:**
* **"The correction costs the lives the fly homes well on."** Cut evenly the full correction's HIGH half is not harmed: it is above
  zero on 13 of the 14 sets and -0.001 on the other. The ceiling round's word rested on that cost, and the gated tally was built to
  give it back.
* **"The corrected direction, laid on the way out, helps the poorly homed lives."** Cut evenly it costs them on all 6 sets.
* **"The way out's correction helps the poorly homed and costs the well homed."** Cut evenly it costs both a little, and over all lives
  it is below zero on all 10 sets. The full correction's gain is made on the way home.
* That sorting the lives with one half of the flies and measuring with the other took care of it (the ceiling, homed-cost and
  way-home rounds). Both halves of the flies meet the same gusts. Cut evenly with the flies still split, the ceiling round's HIGH
  half gains +0.012 on both its sets.

**What is left open:** the full correction and AFTER still help the LOW half more than the HIGH one on every set when cut evenly
(CORR by 0.005 to 0.072, AFTER by 0.022 to 0.029). It may be that they help hard lives more. It may be only that a corrected home
has less chance in it than an own one (their spread is a little smaller on every set, and an even cut leans that way when the two
ways are not equally noisy). Lives sorted by homes flown in **other gusts** would tell the two apart; nothing flown so far can.

Also seen, and not tested: with no cut at all, LEN + DIR falls a little short of BEFORE + OWN on all six sets it was flown on
(-0.0010 to -0.0056; the largest, K10's, t -2.96). Of these flies on these lives in this scene; nothing here is of the animal.

**Added 2026-12-24, after `brain/FLY_GAIN_HARD_LIVES_WIP.md` was read (its section 7).** What was left open here has been asked, on 2,400
fresh lives sorted by homes flown in other gusts. The full correction **helps** the easy lives (+0.0273 and +0.0241 over OWN, both sets
told), so the cost is not only withdrawn but wrong there; whether it helps the hard ones more **cannot be told** (hard less easy +0.0067
and +0.0161, one set of two). AFTER helps the hard lives **less** than the easy ones (-0.0175 and -0.0177), so the lean to the LOW half in
the table above was the cut's.
