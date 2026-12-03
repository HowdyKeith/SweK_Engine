# Is the corrected tally's gain there on enough lives to tell it? (registration)

**Registered 2026-12-01, before any code of this round exists.** Keith: "Let's do the next round"; the next round named
in the backlog is `fly-gain-many-lives`. Asked the scope, Keith chose **the tally pair on two sets**: C26 and C2 only,
two fresh sets of 1,200 lives each (about four hours), over all four gains on two sets (about fourteen) or on one.

The life-unit mean round (`brain/FLY_LIFE_UNIT_MEAN_WIP.md`, section 7) found one life's difference has a standard
deviation of about 0.25, so on 200 lives a gain of a few hundredths cannot be told; C26 (+0.029) and C2 (+0.053 and
+0.047) lean the claimed way and are not told. **This round flies the same flies on enough fresh lives to tell them.**

## 1. What was measured before this note (scratch code; not committed)
Each scorer's time on 8 lives of HOMEP draw 3, a life at a time, printing no score: about 0.19 to 0.21 s a life for
every one (the plain, class, own, perfect, 26-type and corrected homes). Nothing else of this round was flown.

## 2. The readings
| reading | units | the difference, per life | committed word |
|---|---|---|---|
| C26 | the 48 committed flies (fly-tally-correct) | the corrected tally (g 2, tau 175) less the fly's own, 26-type scene | BETTER |
| C2 | the 12 tally-trained draws (fly-tally-trained) | HOMEC corrected (g 2, tau 175) less HOMET with its own tally, 26-type | BETTER |
Each exactly as the life-unit audit flew it (`tools/ship/flyAuditLifeUnit.mjs`: `flyOne`'s held ways and `trainedOne`).

## 3. The lives
**SET_1**: 1,200 lives, 200000001 + 7919 k; **SET_2**: 1,200 lives, 210000001 + 7919 k (k 0 to 1199). None of any earlier
fly round's lives (the gate holds them apart from every set the fly libraries name).

## 4. The flights (no training)
Every fly and draw flown a life at a time on both sets in both its ways, every life's home kept; and, to tie the flight to
the committed experiment, on the first 3 lives of the set its audit reading was flown on (C26: fly-tally-correct's HELD;
C2: fly-tally-trained's HELD-A), held to the audit's committed per-life homes to the bit. HOMEP draw 1 flown a second
time on SET_1's first 50 lives, the same.

## 5. The reading (alpha 0.01; the checks first)
On each set, each life's mean difference over the reading's units; **the life-unit mean round's rule**: Student's t of the
mean over lives (two-sided) and a percentile 99% bootstrap interval (100,000 resamples, mulberry32 seed 20261202, one
stream: C26 on SET_1, C26 on SET_2, C2 on SET_1, C2 on SET_2), a direction only if both give it. **A reading HOLDS ON MANY
LIVES if it is BETTER on both sets** (the two-sets rule); it is WORSE if WORSE on both; otherwise CANNOT.
* **The checks**: every fly and draw once with its committed weights (and C2's HOMET its committed weights); a home for
  every life in each way, each in [0, 1]; the tie lives equal to the audit's committed homes to the bit; the second
  flight the same.
* **Described**: each set's mean, its standard deviation over lives, the median, the sign test over lives, and the
  audit's 200-life mean beside it.

## 6. Expectations, written before the code
C26 HOLDS ON MANY LIVES 50 (at its audit mean and spread the t on 1,200 lives is near 3.9, about 0.9 a set, 0.83 both;
an audit mean chosen by being significant is likely high); C2 HOLDS 75. Each set's per-life sd within 0.20 to 0.32: 80.

## 7. What it would and would not mean
C26 or C2 holding says the corrected tally's gain is real on these flies and the scene, and about the size the rounds
said; not holding on both sets says a gain this round could tell (about 0.03 four times in five, at alpha 0.01, on each
set) is not there. Nothing here is of the animal.

## 8. The cost and the run (the gate never runs it and never gives the command the word `run`)
120 flights a life on 2,400 lives: about 288,000 flights at 0.2 s, about four hours on four cores.
`node tools/ship/takeFlyGainManyLives.mjs run` -> `brain/flyGainManyLivesRound.jsonl`, committed byte for byte, whole,
before it is read; `node tools/ship/takeFlyGainManyLives.mjs read` prints the checks and each reading's word. The verdict
will be section 9, "The result".

## 9. The result
Run at commit d7a045230: 121 jobs, 237.9 minutes on four cores. `brain/flyGainManyLivesRound.jsonl` (121 records,
sha256 6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac) was committed unread at bc537e07c and read once.
**The checks hold**: every committed file as committed and passing its round's checks; 48 flies and 12 draws on both sets
once each with their committed weights; a home in [0, 1] for every life; the tie lives the audit's committed homes to the
bit; HOMEP draw 1 the same flown twice.

| reading | set | mean | sd | t | p | 99% bootstrap | median | sign (above/below/ties, p) | set's word |
|---|---|---|---|---|---|---|---|---|---|
| C26 (audit +0.0292) | 1 | +0.0169 | 0.2374 | 2.46 | 1.393e-2 | [-0.0008, +0.0345] | +0.0127 | 637/556/7, 3.505e-2 | CANNOT |
| | 2 | +0.0354 | 0.2488 | 4.92 | 9.649e-7 | [+0.0169, +0.0537] | +0.0328 | 684/506/10, 1.377e-6 | BETTER |
| C2 (audit +0.0526) | 1 | +0.0139 | 0.2613 | 1.84 | 6.620e-2 | [-0.0057, +0.0334] | +0.0129 | 631/560/9, 7.821e-2 | CANNOT |
| | 2 | +0.0425 | 0.2765 | 5.33 | 1.197e-7 | [+0.0218, +0.0631] | +0.0404 | 693/500/7, 8.757e-8 | BETTER |

**C26: CANNOT BE TOLD ON MANY LIVES. C2: CANNOT BE TOLD ON MANY LIVES.** Each is BETTER on set 2, by both tests, and not
told on set 1, where both tests lean the claimed way and neither clears alpha 0.01. Under the two-sets rule neither holds.

**Against the expectations**: C26 HOLDS at 50 and C2 HOLDS at 75 -- neither did. Each set's per-life sd within 0.20 to
0.32 at 80 -- all four are (0.237 to 0.277). Both 200-life audit means stand above every one of these four set means but
C26's on set 2: the audit means, chosen by being significant, were high, as section 6 said they were likely to be.

**A correction to the reading, made before this section, that moves no word.** The first `read` printed the sign test's
p as NaN on every set. The sign test was voxelHome's, which builds C(n, i) and 2^n as doubles; at 1,200 lives C(1200, 600)
is near 1e359 and the sum is Infinity over Infinity. It is right on the 200 lives every earlier round gave it (it breaks
past about 1,020). The registration describes the sign test and reads no word from it, so no word moved. The library now
sums the tail in logs with voxelHome's convention (ties count in n), and the gate holds it to voxelHome's on 200 values and
to an exact BigInt sum on 1,200 (both agree to about 5e-13). voxelHome itself is unchanged: earlier gates pin its bits.

**Looked at once after the reading, not registered, and not a word** (scratch code, not committed): the two arms' per-life
differences correlate 0.92 on set 1 and 0.91 on set 2 -- C26 and C2 are the same corrected tally against much the same
fly on the same lives, so set 1's low means are one thing seen twice, not two. Set 2 less set 1 is +0.0185 for C26
(z 1.86) and +0.0286 for C2 (z 2.61). Pooled over all 2,400 lives the means are +0.0261 (t 5.26) and +0.0282 (t 5.13);
pooling is not the registered rule and is not read as a word here.

**What it means.** The corrected tally's gain of a few hundredths is not told on many lives by the registered rule: one set
of 1,200 shows it plainly, the other does not show it at alpha 0.01. Section 7's reading applies: a gain the round could
tell four times in five on each set (about 0.03) is not there on both sets. Whether a smaller gain is there, and whether
the sets differ by more than chance, this round does not say. Nothing here is of the animal.

**Next** (backlog `fly-gain-set-gap`): do the two sets differ by more than chance? On the committed records only, no new
flight.
