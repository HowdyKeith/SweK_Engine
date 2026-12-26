# On the lives the fly homes well on, what does the correction change in the tally? (registration)

**Registered 2026-12-03, before any code of this round exists.** Keith: "Let's do the next round", the round the ceiling
round (`brain/FLY_GAIN_CEILING_WIP.md`, section 7) named.

The ceiling round found THE CORRECTION COSTS THE LIVES IT FINDS HOMED: on two fresh sets the corrected tally loses a larger
share of the room below own home on the lives the fly's own way already homes well on (D_loss +0.031, +0.047), while the
share it wins of the room above is flat. **This round asks whether that cost is in the tally's aim at the turn for home.**

## 1. What was measured before this note
On SCOPING lives (390000001 + 7919 k, k < 150; none of any fly round's, and never to be one), four committed flies (HOMEP
draw 1, COURSE64 draw 2, HOME16 draw 3, H16BYC draw 4), both ways, in scratch: a life's **aim error** is the angle between
the direction home the tally shows the fly (minus its home vector) and the true direction home, at the tick the life turns
for home (HOME_AT, 1,000), after that tick's step. Lives cut at the median of the same four flies' own home (not two ways
round):
* The corrected tally's aim is WORSE than the own tally's on both halves: |aim| 0.469 -> 0.527 rad on the low half, 0.363
  -> 0.468 on the high, so the worsening is 0.058 on the low half and **0.105 on the high**.
* Over the 150 lives, the life's gain and its worsening correlate at r -0.35; own home and the own tally's |aim| at -0.32.
* The home vector's length over the true distance: 1.26 -> 1.17 (low), 1.30 -> 1.18 (high): the correction shortens it.
* So on the low half the corrected tally gains home with a WORSE aim at the turn: the aim at the turn is not all of what the
  correction does (the tally keeps going on the way home). That is why the round asks about the aim's share of the cost,
  not about the gain.

## 2. The flies, the lives, the flights
* **C26**: the 48 committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), each flown both ways a life at a time,
  the corrected tally (g 2, tau 175) and the fly's own, 26-type scene. A life's home is the many-lives round's to the bit
  (`PG.flySet`'s); its aim error is recorded beside it in each way, wrapped to (-pi, pi], rounded to 6 decimals.
* **The lives**: **G5** = 340000001 + 7919 k and **G6** = 350000001 + 7919 k, k < 1,200; none of any earlier fly round's,
  nor of SCOPING.
* **The tie**: on G5 also the first 3 of fly-tally-correct's HELD, their homes the audit's committed homes to the bit.
  **The recheck**: HOMEP draw 1 on G5's first 50 lives flown a second time, the same homes and aims.

## 3. The reading (alpha 0.01; the checks first)
On each set, two ways round as the ceiling round: the EVEN draws' flies measured and the ODD draws' flies classify, then
the swap; a life's class is its classifying flies' mean own home cut at the set's median (lower 600 LOW, upper 600 HIGH, a
tie HIGH). On the measured flies, per life: **dA** = mean(|corrected aim| - |own aim|). Over a half, its mean; each
statistic the mean of its two ways round.

A percentile 99% bootstrap over the set's lives (100,000 resamples, mulberry32 seed 20261207, one stream: G5 then G6; one
resample of lives serves every statistic and both ways round, a life keeps its class):
* **T1, the homed lives' aim**: the HIGH half's mean dA. TURNED AWAY on a set if the interval is wholly above 0.
* **T2, more on the homed**: D_aim = dA HIGH - dA LOW. MORE if wholly above 0; LESS if wholly below.
* **The word**: **THE CORRECTION TURNS THE HOMED LIVES' AIM AWAY, MORE THAN THE OTHERS'** if T1 TURNED AWAY and T2 MORE on
  both sets; **IT TURNS THEIR AIM AWAY, NO MORE THAN THE OTHERS' TOLD** if T1 TURNED AWAY on both and T2 MORE on neither;
  **THE AIM AT THE TURN DOES NOT CARRY THE COST** if T1 TURNED AWAY on neither; otherwise **CANNOT BE TOLD**.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1] and an aim in [-pi, pi] for
  every life both ways; the tie the audit's committed homes to the bit; the recheck the same; the audit's file as committed.
* **Described**: each half's mean |own aim|, |corrected aim|, dA and gain; D_aim's interval; each set's mean gain (t), and
  the Pearson r over lives of the 48 flies' mean gain with their mean dA.

## 4. Expectations, written before the code
T1 TURNED AWAY on both sets: 85 (0.105 on the scoping high half). The first word (T2 MORE on both): 45 (0.047 between the
halves on 150 lives of four flies, of a size I have not put an interval on). r of gain with dA negative on both sets: 85.
The LOW half's dA above zero on both (described, no interval): 70.

## 5. What it would and would not mean
The first word would say that at the turn for home the corrected tally points the fly further from home on the lives the
own way homes well on, more than on the others -- a place the cost is, though not shown to be all of it. NO MORE THAN THE
OTHERS' would say the correction worsens the aim alike everywhere, and the cost on homed lives is made later, on the way
home, or by the shorter vector. DOES NOT CARRY would put the cost after the turn. Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets) plus the recheck, about 6 to 8 minutes each, about 2.5 hours on four cores.
`node tools/ship/takeFlyGainHomedCost.mjs run [--jobs N]` -> `brain/flyGainHomedCostRound.jsonl`, committed byte for byte
before `node tools/ship/takeFlyGainHomedCost.mjs read`. The verdict will be section 7, "The result".

## 7. The result
Run at commit 6f4c3f7bd: 97 jobs, 142.8 minutes on four cores, no restart. `brain/flyGainHomedCostRound.jsonl` (97
records, sha256 c5f9de007f1a9b082fd694b81277af44e3a7491f8984dfdb0d488049dc33a6ef) was committed unread at 3f02e2696 and
read once. **The checks hold**: the audit's file as committed and the files the flights rest on passing their rounds'
checks; 48 flies on both sets once each, their committed weights, a home in [0, 1] and an aim in [-pi, pi] for every
life; the tie lives the audit's committed homes to the bit; HOMEP draw 1 the same flown twice, homes and aims.

| | T1: HIGH half's dA, 99% | T2: D_aim, 99% | call |
|---|---|---|---|
| G5 | +0.0792 [+0.0472, +0.1120] TURNED AWAY | +0.0675 [+0.0133, +0.1237] MORE | first word |
| G6 | +0.0590 [+0.0258, +0.0938] TURNED AWAY | +0.0559 [-0.0026, +0.1148] neither | no word |

**CANNOT BE TOLD**: on both sets the corrected tally aims the homed lives further from home at the turn than the own
tally does, but the worsening is told to be larger than the other lives' on G5 only. **G6's D_aim interval misses by
0.0026**, its point (+0.056) near G5's (+0.068); the two-sets rule asked for both, and it was not there on both. The
word is not TURNS ... MORE, and it is not NO MORE THAN THE OTHERS' either (that wanted MORE on neither).

**Described**, LOW then HIGH: |own aim| 0.5445 / 0.3368 (G5), 0.5888 / 0.3583 (G6); |corrected aim| 0.5562 / 0.4160,
0.5919 / 0.4172; **dA +0.0117 / +0.0792 and +0.0030 / +0.0590**; gain +0.1509 / -0.0726 and +0.1488 / -0.0783. The
mean gain is +0.0391 (t 5.64) and +0.0353 (t 4.78); r of a life's gain with its dA -0.313 and -0.305.

**Against the expectations**: T1 TURNED AWAY on both (85) -- it was. The first word (45) -- not given: MORE on G5 only.
r negative on both (85) -- it was. The LOW half's dA above zero on both (70) -- it was, but barely (+0.012, +0.003).

**What it means.** At the turn for home the corrected tally's aim is no better than the own tally's on any life, and on
the homed lives it is worse by about 0.06 to 0.08 radians: the homed lives are where the own tally aims best (0.34 to
0.36 against 0.54 to 0.59), and the correction disturbs it there. Whether that worsening is more than on the others is
told on one set and not the other. **The low half gains +0.15 of home with an aim at the turn almost unchanged**
(+0.012, +0.003): what the correction wins it wins after the turn, on the way home, not in the aim it turns with. The
scoping read that (a worse aim with a gain on the low half) and this round, on 2,400 fresh lives, says the same more
sharply. Nothing here is of the animal.

**Next** (backlog `fly-gain-way-home`): the correction's gain is made after the turn. On the way home, does the
corrected tally's aim improve on the own tally's, and on which lives? A registered round on fresh lives, the aim
recorded along the return.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The halves here are cut on OWN. Lives
chosen for a high own home are lives where the own tally happened to aim well, so the corrected aim looks worse there. Cut on the
mean of the two homes, all 48 flies together, |corrected aim| less |own aim| is +0.0455 on LOW and +0.0455 on HIGH (G5), +0.0388
and +0.0232 (G6). What is left is that the corrected aim at the turn is a little worse over all lives (+0.045, t 4.17; +0.031, t
2.62), not that it is worse on the well homed ones. The words above stay as they were read.
