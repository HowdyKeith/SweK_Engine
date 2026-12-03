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
