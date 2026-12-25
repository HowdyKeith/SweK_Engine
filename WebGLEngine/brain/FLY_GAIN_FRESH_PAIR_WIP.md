# Is the corrected tally's gain there on a fresh pair of sets? (registration and result)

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

## 7. The result
Run at commit d517d2aad (resumed once after a container restart at 17 records, the 17 checked whole and unread): 97
jobs, about 3.5 hours on four cores. `brain/flyGainFreshPairRound.jsonl` (97 records, sha256
3d1e01c4faca4e7621d9b5d11c08665eb919f3464acb16ca35726c1e16683ddd) was committed unread at 5982e70d5 and read once.
**The checks hold**: every committed file as committed and passing its round's checks; 48 flies on both sets once each,
their committed weights, a home in [0, 1] for every life; the tie lives the audit's committed homes to the bit; HOMEP
draw 1 the same flown twice.

| | mean gain | sd | t (p) | 99% bootstrap | median | sign (above/below/ties, p) | word |
|---|---|---|---|---|---|---|---|
| G1 | +0.0271 | 0.2454 | 3.83 (1.3e-4) | [+0.0088, +0.0453] | +0.0218 | 657/535/8, 1.1e-3 | BETTER |
| G2 | +0.0266 | 0.2380 | 3.86 (1.2e-4) | [+0.0090, +0.0441] | +0.0242 | 666/525/9, 1.5e-4 | BETTER |

**C26 HOLDS ON A FRESH PAIR**: the corrected tally less the fly's own, 26-type scene, is BETTER on both fresh sets by
Student's t and by the bootstrap, each, and the sign test says the same on both.

**Described**: own home 0.6036 on G1 and 0.6011 on G2 (the 48 flies); the 4 draw-1 flies' own home 0.6101 (z -0.05)
and 0.6082 (z -0.28) against the fresh-sets round's eight -- **both sets are middling, as sets drawn for nothing should
be**. The which-lives slope of gain on own home is -0.414 (t -18.8) and -0.379 (t -18.1), as that round found (-0.390,
-0.413). Over both sets' 2,400 lives the mean gain is +0.0268 (t 5.44). The two sets agree to 0.0005; the many-lives
pair (+0.0169, +0.0354), its sets the easiest and the hardest of ten, straddled this by about 0.01 each way.

**Against the expectations**: HOLDS ON A FRESH PAIR (60) -- it did. Each set's sd within 0.20 to 0.30 (80) -- both are
(0.245, 0.238). Both 4-fly own homes within 2.6 se of the fresh-sets mean (90) -- both are (z -0.05, -0.28).

**What it means.** On two sets of 1,200 lives chosen for nothing, the corrected tally gives the 48 committed flies about
+0.027 of home in the 26-type scene, told on each set alone. The many-lives round's CANNOT BE TOLD was its pair's
extremes, as the fresh-sets round found: on the easiest set of ten the gain was smaller and not told. The gain is a few
hundredths, it is real for these flies in this scene, and it is smaller where a life's own home is already high -- the
which-lives slope is the same on fresh lives. The many-lives round's word stands as written (it was registered and it
was read); this round's word is on a fresh pair, and the two-sets rule is what made it worth asking. Nothing here is of
the animal.

**Next** (backlog `fly-gain-ceiling`): the gain falls by about 0.4 for each unit of own home. Is that the ceiling (a
life the fly already homes well on has little room to gain), or does the correction cost lives the own way was winning?
A registered round that tells the two apart on fresh lives.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The word (the corrected tally BETTER over
all lives) has no cut in it and stands. The described slope on own home (-0.414, -0.379) does not say what this note says of it:
own home is in the gain. Against the mean of the two homes it is -0.05 and -0.06. The words above stay as they were read.
