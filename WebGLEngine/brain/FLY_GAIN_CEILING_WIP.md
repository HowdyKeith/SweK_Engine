# Does the corrected tally's gain fall with own home because of the ceiling, or does it cost the lives the fly homes well on? (registration)

**Registered 2026-12-03, before any code of this round exists.** Keith: "After that, back to fly-gain-ceiling", the round the
fresh-pair round (`brain/FLY_GAIN_FRESH_PAIR_WIP.md`, section 7) named.

The fresh-pair round found C26's gain (the corrected tally less the fly's own, 26-type scene) BETTER on both of a fresh pair of
sets, about +0.027, and the which-lives slope of gain on own home about -0.4 on both (t -18). **This round asks what that slope
is made of.**

## 1. What was measured before this note
Nothing of these lives. On the fresh pair's committed records (scratch, after their reading, not registered), with each set's
lives cut at the median of one half of the flies' own home and measured on the other half (both ways round):
* **The ceiling alone cannot be it.** If the correction took a fixed share k of the room above own home, gain = k (1 - own):
  k is 0.064 to 0.072, which makes the slope about -0.07, not -0.4, and the gain never negative. The high-own half's mean gain
  is NEGATIVE, -0.066 to -0.085, on both sets both ways.
* **Two rooms.** The wins as a share of the room ABOVE own home (1 - own) are 0.26 to 0.29 in both halves; the losses as a share
  of the room BELOW it (own) are 0.12 to 0.16, and higher in the high half on all four readings (0.117 -> 0.143, 0.122 -> 0.156,
  0.122 -> 0.134, 0.134 -> 0.141). A correction that took fixed shares of both rooms would have a gain that falls with own home
  and crosses zero (about 0.27 (1 - own) - 0.13 own, zero near own 0.68) with no cost peculiar to the good lives; one that takes
  MORE of the room below on the lives the fly already homes well on would be a cost.

## 2. The flies, the lives, the flights
* **C26**: the 48 committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), each flown both ways a life at a time
  exactly as the many-lives and fresh-pair rounds flew them (`PG.flySet`: the corrected tally, g 2 tau 175, and the fly's own,
  26-type scene).
* **The lives**: **G3** = 320000001 + 7919 k and **G4** = 330000001 + 7919 k, k < 1,200; none of any earlier fly round's.
* **The tie**: on G3 also the first 3 of fly-tally-correct's HELD, the audit's committed homes to the bit (as the fresh pair's G1).
  **The recheck**: HOMEP draw 1 on G3's first 50 lives flown a second time, the same.

## 3. The reading (alpha 0.01; the checks first)
On each set, two ways round: the EVEN draws' flies measured and the ODD draws' flies classify, then the swap. A life's class is
its classifying flies' mean own home, cut at that set's median (the lower 600 lives LOW, the upper 600 HIGH; a tie at the median
goes HIGH). On the measured flies, per life: gain = mean(corr - own), win = mean(max(corr - own, 0)), loss = mean(max(own - corr,
0)), up-room = mean(1 - own), down-room = mean(own). Over a half's lives, a share is a ratio of means: **win share** = mean win /
mean up-room, **loss share** = mean loss / mean down-room. Each statistic below is the mean of its two ways round.

A percentile 99% bootstrap over the set's lives (100,000 resamples, mulberry32 seed 20261206, one stream: G3 then G4; one
resample of lives serves every statistic and both ways round, and a life keeps its class):
* **T1, the ceiling alone**: the HIGH half's mean gain. BELOW ZERO on a set if the interval is wholly under 0.
* **T2, the cost**: D_loss = loss share HIGH - loss share LOW. COSTS on a set if wholly above 0; SPARES if wholly below.
* **The word**: **THE CORRECTION COSTS THE LIVES IT FINDS HOMED** if T1 is BELOW ZERO and T2 COSTS on both sets; **TWO ROOMS, NO
  EXTRA COST TOLD** if T1 is BELOW ZERO on both and T2 COSTS on neither; **SPARES THEM** if T2 SPARES on both; otherwise
  **CANNOT BE TOLD**. TWO ROOMS is the word for a cost this round cannot see, said as that, not as no cost.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1] for every life both ways; the tie the
  audit's committed homes to the bit; the recheck the same; the audit's file as committed.
* **Described**: each set's mean gain (the fresh-pair rule's t, to see the gain again on fresh lives); D_win = win share HIGH -
  win share LOW and its interval; each half's gain, win share and loss share; the which-lives slope of gain on own home; the
  zero crossing of the two-rooms line (win share LOW-and-HIGH pooled, loss share pooled).

## 4. Expectations, written before the code
T1 BELOW ZERO on both sets: 95 (-0.07 on four readings of the fresh pair). T2 COSTS on both sets (the word THE CORRECTION COSTS
...): 40 (the fresh pair's differences were +0.007 to +0.034, all the same sign, of a size I have not put an interval on). D_win
not told on either set: 70. The mean gain BETTER on both sets by the fresh-pair rule: 75.

## 5. What it would and would not mean
COSTS would say the corrected tally loses more of the home the fly's own way had on the lives it already homes well on than on
the others: the correction is not a fixed nudge but one that undoes good lives, and a later round should look at what the tally
reads on them. TWO ROOMS would say the falling gain is arithmetic: a correction that wins a fixed share of the room above and
loses a fixed share of the room below must lose on the lives with little room above -- and that a cost peculiar to good lives,
if there is one, is smaller than 1,200 lives a set can show. Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets) plus the recheck, about 8 minutes each, about 3.5 hours on four cores.
`node tools/ship/takeFlyGainCeiling.mjs run [--jobs N]` -> `brain/flyGainCeilingRound.jsonl`, committed byte for byte before
`node tools/ship/takeFlyGainCeiling.mjs read`. The verdict will be section 7, "The result".

## 7. The result
Run at commit 2a4be9786: 97 jobs, 140.2 minutes on four cores, no restart. `brain/flyGainCeilingRound.jsonl` (97
records, sha256 edc9949d0e630c4431350b12f1187edd22309ee738f1f4dcbb965ffc846b694d) was committed unread at 006dd37d8 and
read once. **The checks hold**: the audit's file as committed and the files the flights rest on passing their rounds'
checks; 48 flies on both sets once each, their committed weights, a home in [0, 1] for every life; the tie lives the
audit's committed homes to the bit; HOMEP draw 1 the same flown twice.

| | T1: HIGH half's gain, 99% | T2: D_loss, 99% | D_win, 99% (described) | word |
|---|---|---|---|---|
| G3 | -0.0733 [-0.0936, -0.0536] BELOW ZERO | +0.0314 [+0.0004, +0.0616] COSTS | -0.0116 [-0.0564, +0.0331] | COSTS |
| G4 | -0.0851 [-0.1068, -0.0642] BELOW ZERO | +0.0473 [+0.0163, +0.0779] COSTS | +0.0018 [-0.0432, +0.0467] | COSTS |

**THE CORRECTION COSTS THE LIVES IT FINDS HOMED**: on both sets the high half's gain is below zero and the loss share of
the room below own home is higher on the high half than on the low. **G3's cost interval clears zero by 0.0004**: it is
told at the registered alpha, and only just; G4's clears it by 0.016. The word needed both, and has both.

**Described**: the halves, LOW then HIGH -- gain +0.1285 / -0.0733 (G3), +0.1244 / -0.0851 (G4); win share 0.2698 /
0.2582, 0.2742 / 0.2761; loss share 0.1153 / 0.1467, 0.1070 / 0.1543. **The win share does not move with own home**
(D_win -0.012 and +0.002, neither told); **the loss share does** (by about a quarter on G3 and nearly half on G4). The
mean gain is +0.0276 (t 4.04, p 5.6e-5) and +0.0197 (t 2.84, p 4.6e-3); the which-lives slope -0.372 (t -17.1) and
-0.394 (t -17.9), as the fresh pair found; the two-rooms line, pooled shares, crosses zero at own home 0.668 and 0.678.

**Against the expectations**: T1 BELOW ZERO on both (95) -- it was. COSTS on both (40) -- it did. D_win not told on
either (70) -- it was not. The mean gain BETTER on both by the fresh-pair rule (75) -- by its t, yes on both (p 5.6e-5,
4.6e-3); this round's reading does not compute that rule's bootstrap and sign test, so the expectation is scored on the
t alone, and G4's gain (+0.020) is the smallest of the four fresh sets so far.

**What it means.** The falling gain is not the ceiling alone (the high half loses on average, which a share of the room
above cannot do) and it is not only two fixed rooms: the correction wins the same share of the room above own home
whatever the life, but loses a larger share of the room below on the lives the fly's own way already homes well on. On
those lives the corrected tally undoes some of what the own way had. How much of the slope that cost is, and what the
tally reads on those lives that makes it, this round does not say. Nothing here is of the animal.

**Next** (backlog `fly-gain-homed-cost`): on the lives the fly homes well on, what does the correction change in the
tally -- does the corrected tally's end error grow there while the own tally's is small, and is the cost on the lives
where the compass's correction is largest? A registered round on fresh lives, the tally's own readings recorded.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The halves here are cut on OWN, and T1 and
T2 are both differences from OWN: a life high in OWN partly by chance loses by chance when flown another way. The registered split
of the flies does not remove it, since both halves of the flies meet the same gusts. Cut on the mean of the two homes, the flies
split as here, the HIGH half **gains** +0.0120 (G3) and +0.0115 (G4) where T1 read -0.0733 and -0.0851. **THE CORRECTION COSTS THE
LIVES IT FINDS HOMED is therefore not something this round can bear.** The mean gain over all lives stands. The words above stay
as they were read.
