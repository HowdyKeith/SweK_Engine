# Where after the turn does the correction make its gain? (registration)

**Registered 2026-12-03, before any code of this round exists.** Keith: "Let's do fly-gain-way-home", the round the
homed-cost round (`brain/FLY_GAIN_HOMED_COST_WIP.md`, section 7) named.

The homed-cost round found the low half of lives gains about +0.15 of home with its aim at the turn almost unchanged
(dA +0.012, +0.003), and the homed half loses with its aim worse. **This round asks whether the gain, and the cost, are made
in the first 100 ticks of the way home.**

## 1. What was measured before this note
On SCOPING lives (400000001 + 7919 k, k < 150; none of any fly round's, and never to be one), four committed flies (HOMEP
draw 1, COURSE64 draw 2, HOME16 draw 3, H16BYC draw 4), both ways, in scratch: every 25 ticks from the turn (HOME_AT,
1,000), the distance from home over the distance at the turn, and |aim|; lives cut at the median of the same four flies'
own home (not two ways round). The two ways fly the same path until the turn, so both start the return at 1.
* **Low half** (gain +0.116): the own tally's fly goes AWAY at first (1.061 at 1,050, 1.109 at 1,100), the corrected one
  holds (1.010, 0.977): **0.13 ahead by tick 1,100, the whole of the half's gain**. Their mean |aim| is the same over those
  ticks (0.773 / 0.767 at 1,050, 0.964 / 0.956 at 1,100): the difference is not in the mean |aim|.
* **High half** (gain -0.096): both come in, the corrected one slower: 0.763 / 0.814 at 1,050, 0.558 / 0.622 at 1,100,
  0.361 / 0.446 at 1,200 -- **0.064 behind by 1,100**, 0.085 by 1,200.
* |aim| grows along the return on both halves and both ways (to about 1.5 by the end), as it must once a fly is near home
  or past it; the aim late in the return is not a reading of the tally, and this round does not use it.

## 2. The flies, the lives, the flights
* **C26**: the 48 committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), each flown both ways a life at a time,
  the corrected tally (g 2, tau 175) and the fly's own, 26-type scene. A life's home is the many-lives round's to the bit
  (`PG.flySet`'s). Recorded beside it in each way: **the distance from home over the distance at the turn at ticks 1,050,
  1,100 and 1,200** (after each tick's step), rounded to 4 decimals, and **the tick of the closest approach** (the first, if
  two are equal).
* **The lives**: **G7** = 360000001 + 7919 k and **G8** = 370000001 + 7919 k, k < 1,200; none of any earlier fly round's,
  nor of either round's SCOPING lives.
* **The tie**: on G7 also the first 3 of fly-tally-correct's HELD, their homes the audit's committed homes to the bit.
  **The recheck**: HOMEP draw 1 on G7's first 50 lives flown a second time, everything the same.

## 3. The reading (alpha 0.01; the checks first)
On each set, two ways round as the ceiling round: the EVEN draws' flies measured and the ODD draws' flies classify, then
the swap; a life's class is its classifying flies' mean own home cut at the set's median (lower 600 LOW, upper 600 HIGH, a
tie HIGH). On the measured flies, per life: **E100** = mean(own distance at 1,100 - corrected distance at 1,100), positive
when the corrected fly is nearer home. Over a half, its mean; each statistic the mean of its two ways round.

A percentile 99% bootstrap over the set's lives (100,000 resamples, mulberry32 seed 20261208, one stream: G7 then G8; one
resample of lives serves every statistic and both ways round, a life keeps its class):
* **T1, the gain made early**: the LOW half's mean E100. AHEAD on a set if the interval is wholly above 0.
* **T2, the cost made early**: the HIGH half's mean E100. BEHIND on a set if the interval is wholly below 0.
* **The word**: **THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME** if T1 AHEAD and T2 BEHIND on both sets;
  **THE GAIN IS MADE EARLY, THE COST NOT TOLD THERE** if T1 AHEAD on both and T2 BEHIND on neither; **THE GAIN IS NOT MADE
  IN THE FIRST 100 TICKS** if T1 AHEAD on neither; otherwise **CANNOT BE TOLD**.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1], three distances that are finite
  and not below 0, and a closest tick in [1,000, 1,500] for every life both ways; the tie the audit's committed homes to
  the bit; the recheck the same; the audit's file as committed.
* **Described**: each half's mean gain, E50 (at 1,050), E100, E200 (at 1,200) and E100 over the gain; each half's mean
  closest tick both ways; each set's mean gain (t).

## 4. Expectations, written before the code
T1 AHEAD on both sets: 90 (+0.13 on the scoping low half). T2 BEHIND on both: 75 (-0.064, smaller and on 150 lives of four
flies). The first word: 70. The LOW half's E100 at least half its gain on both sets (described): 75.

## 5. What it would and would not mean
The first word would say what the correction does to a life is done in the first tenth of a second of the fly's way home in
this model's ticks -- where it sets off -- not on the long way in, and on the lives the own tally already homes well on it
sets off worse. It would not say why the corrected fly sets off better with the same mean |aim|; that would be the next
question (the sign of the aim, or how the fly steers on it). Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets) plus the recheck, about 6 minutes each, about 2.5 hours on four cores.
`node tools/ship/takeFlyGainWayHome.mjs run [--jobs N]` -> `brain/flyGainWayHomeRound.jsonl`, committed byte for byte
before `node tools/ship/takeFlyGainWayHome.mjs read`. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-03, from `brain/flyGainWayHomeRound.jsonl` as committed unread at 07d28a83b)
97 records, sha256 3cfe6888d3dadfff3e47602d6436a44ef7af79e2e2a2d63113cbe57346038146; one start, 338.7 minutes (three runs
shared four cores), no restart. The checks hold: the audit's file as committed, 48 flies on both sets once each with their
committed weights, every life's home, three distances and closest tick both ways, the tie lives the audit's homes to the bit,
HOMEP draw 1 the same twice.

**THE GAIN AND THE COST ARE BOTH MADE IN THE FIRST 100 TICKS HOME.**
* **G7**: T1 the LOW half's E100 +0.1058 99% [+0.0587, +0.1648] AHEAD; T2 the HIGH half's E100 -0.0802 99% [-0.1199,
  -0.0491] BEHIND. Mean gain +0.0422 (t 5.92).
* **G8**: T1 +0.0627 99% [+0.0161, +0.1124] AHEAD; T2 -0.0864 99% [-0.1710, -0.0418] BEHIND. Mean gain +0.0271 (t 3.98).

Described (LOW, then HIGH; G7 / G8):
* LOW: gain +0.1513 / +0.1288; E50 +0.0396 / +0.0193; E100 +0.1058 / +0.0627; E200 +0.2283 / +0.1591; E100 over the gain
  0.699 / 0.487; closest tick own 1197.2 / 1199.0, corrected 1251.3 / 1247.6.
* HIGH: gain -0.0670 / -0.0745; E50 -0.0465 / -0.0412; E100 -0.0802 / -0.0864; E200 -0.0956 / -0.1162; E100 over the gain
  1.197 / 1.160; closest tick own 1294.5 / 1297.3, corrected 1264.9 / 1267.4.

**The expectations, against what came.** T1 AHEAD on both (90): came. T2 BEHIND on both (75): came. The first word (70):
came. **The LOW half's E100 at least half its gain on both sets (75): missed on G8, 0.487** (G7 0.699).

**What the described numbers add.** On both halves the gap opens slowly in the first 50 ticks (E50 about a third of E100 or
less) and is still widening at 1,200: **at 1,200 the LOW half's corrected fly is further ahead than its whole final gain
(E200 1.5 and 1.2 times the gain), and the HIGH half's further behind than its whole final cost.** So the lead is made on
setting off and part of it is given back late in the return; the end of the life is not where it is made. The own tally's fly
on LOW lives comes closest earlier (about tick 1,198) than the corrected one (about 1,250) and the other way on HIGH lives:
described, and the closest tick is not tested (the gate's W8 finding).

**What it means.** What the correction does to a life is done where the fly sets off: by tick 1,100 the corrected fly is
ahead on the lives the own tally homes poorly and behind on those it homes well, on both sets. **What it does not mean**: it
does not say why the corrected fly sets off better on the LOW lives with the same mean |aim| at the turn (the homed-cost
round), nor why it gives some of the lead back. Nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The halves here are cut on OWN, and E100
and the gain are both differences from OWN; splitting the flies does not remove it. Cut on the mean of the two homes, the flies
split as here, E100 is +0.032 on LOW and -0.006 on HIGH (G7), -0.024 and +0.000 (G8). So THE GAIN AND THE COST ARE BOTH MADE IN
THE FIRST 100 TICKS HOME rests on the cut, and there is no cost left to place. Over all lives E100 is not told from zero on either
set (t 1.01, -0.74), while the gain at the end of the life is (t 5.92, 3.98). The words above stay as they were read.
