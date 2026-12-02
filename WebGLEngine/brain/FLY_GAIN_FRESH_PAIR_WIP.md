# Is the corrected tally's gain there on a fresh pair of sets? (registration)

**Registered 2026-12-02, before any code of this round exists.** Keith: "Let's do fly-gain-fresh-pair", the round the
fresh-sets round (`brain/FLY_LIFE_SETS_FRESH_WIP.md`, section 7) named.

The many-lives round (`brain/FLY_GAIN_MANY_LIVES_WIP.md`, section 9) found C26's gain BETTER on its SET_2 (+0.035, t 4.92)
and not told on its SET_1 (+0.017, t 2.46): CANNOT BE TOLD ON MANY LIVES. The fresh-sets round then found sets built
alike are alike (F 1.09, p 0.36), and that SET_1 was the easiest of ten and SET_2 the hardest -- and the which-lives
round found the gain falls with own home. **This round flies C26 on a fresh pair, neither chosen for anything.**

## 1. What was measured before this note
Nothing of these lives. Pooled over the many-lives round's 2,400 lives (scratch, after its reading, not registered), C26's
mean gain was +0.0261 (t 5.26).

## 2. The flies, the lives, the flights
* **C26**: the 48 committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), each flown both ways a life at a
  time exactly as the many-lives round flew them (`PG.flySet`: the corrected tally, g 2 tau 175, and the fly's own,
  26-type scene).
* **The lives**: **G1** = 300000001 + 7919 k and **G2** = 310000001 + 7919 k, k < 1,200; none of any earlier fly round's.
* **The tie**: on G1 also the first 3 of fly-tally-correct's HELD, the audit's committed homes to the bit (as the
  many-lives round's set 1). **The recheck**: HOMEP draw 1 on G1's first 50 lives flown a second time, the same.

## 3. The reading (alpha 0.01; the checks first)
On each set, each life's mean difference (corrected less own) over the 48 flies; **the many-lives round's rule**:
Student's t of the mean over lives (two-sided) and a percentile 99% bootstrap interval (100,000 resamples, mulberry32 seed
20261205, one stream: G1 then G2), a direction only if both give it. **C26 HOLDS ON A FRESH PAIR if BETTER on both
sets**; WORSE if WORSE on both; otherwise **CANNOT BE TOLD**.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1] for every life both ways; the
  tie the audit's committed homes to the bit; the recheck the same; the audit's and the committed files as committed.
* **Described**: each set's mean, sd, median and sign test; each set's mean own home (the 48 flies) and where the 4
  draw-1 flies' own home falls among the fresh-sets round's eight (z against their mean and the sampling se); the
  which-lives slope of gain on own home (even draws' gain on odd draws' own home) on each set; the mean over both sets'
  2,400 lives.

## 4. Expectations, written before the code
C26 HOLDS ON A FRESH PAIR: 60 (at the pooled +0.026 and sd 0.245 a set's t is near 3.7, told about 0.85 a set and 0.72
on both; the pooled mean may still sit high). Each set's per-life sd within 0.20 to 0.30: 80. Both sets' 4-fly own homes
within 2.6 se of the fresh-sets mean: 90.

## 5. What it would and would not mean
HOLDS would say the corrected tally's gain is real on these flies in this scene, about a few hundredths, on two sets
drawn for nothing; CANNOT BE TOLD after the fresh-sets round would say a gain this round could tell most times (about
0.03) is not there on both, and the arc's few-hundredths gain is smaller than the rounds claimed or not there. Nothing
here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets) plus the recheck, about 8 minutes each, about 3.2 hours on four cores.
`node tools/ship/takeFlyGainFreshPair.mjs run [--jobs N]` -> `brain/flyGainFreshPairRound.jsonl`, committed byte for byte
before `node tools/ship/takeFlyGainFreshPair.mjs read`. The verdict will be section 7, "The result".
