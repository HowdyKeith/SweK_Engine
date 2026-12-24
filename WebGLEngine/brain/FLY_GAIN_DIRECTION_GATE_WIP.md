# The corrected direction, gated by the tally's length (registration)

**Registered 2026-12-08, before any code of this round exists.** Keith: "Take the direction-on-high-half and takeoff-long
rows"; this is the row `fly-gain-direction-on-high-half` (`tools/ship/nextRounds.mjs`, from another chat's short-tally mixed
round, `brain/FLY_GAIN_SHORT_TALLY_MIXED_WIP.md` section 7). On the well-homed (HIGH) half the corrected direction costs
-0.077 a life against the length's -0.013 to -0.015, while on the poorly homed half it carries most of the gain. The row
asks for a gate on the direction that keeps the help and drops the cost. Main was checked first: no round of this row.

## 1. What was measured before this note (scratch code, not committed)
Four committed flies (HOMEP draw 1, COURSE64 draw 2, HOME16 draw 3, H16BYC draw 4) on 150 mixed lives,
`mixedLives(720000000, 150)`. **Said plainly: those are the first 150 lives of the set-off mixed round's K1**, already
flown and read by another chat; they are not the new round's lives. At the turn the tally was remade four ways
(`brain/rl/turnTally.mjs`: OWN, BEFORE, LEN, DIR), and what the fly holds there was recorded beside each life's homes. The
DIRECTION'S EFFECT is BEFORE less LEN: the same corrected length, the corrected direction against the own.
* **The tallies' length ratio picks it out.** The ratio is the corrected tally's length over the own tally's, lb / lo, at
  the turn. It correlates with the direction's effect at r +0.32, and with the own home at r -0.02, so it does not find
  the poorly homed lives. It finds the lives where the corrected direction helps. By quartile of lb / lo (cuts 0.73, 0.91,
  1.06), the direction's effect is -0.043, -0.056, -0.042 and **+0.085**.
* The angle between the two tallies, the gated round's signal, correlates at r +0.20. The own length does so at r -0.12.
* **A gate at lb / lo above 1** gives the corrected direction where the correction lengthened the tally (35% of fly-lives)
  and the own direction at the corrected length (LEN) elsewhere. On these lives, gain over OWN, LOW / HIGH half:
  BEFORE +0.054 / -0.075, LEN +0.020 / -0.013, **the gate +0.054 / -0.007**. Over all lives the gate is +0.023 and BEFORE
  -0.011.
* **Said plainly: the signal and the gate's two sides were chosen after seeing these 600 fly-lives.** The cut at 1 is not
  fitted: it is where the correction stops shortening the tally and starts lengthening it. The fresh sets below are what
  test it.

## 2. The gate, the flies, the lives
* **The gated tally** (`brain/rl/gatedDirTally.mjs`, to be written): brain/rl/turnTally.mjs's tally. At the turn's tick it
  remakes the tally as BEFORE (the corrected tally as it is) if lb > lo, else as LEN (the own tally's direction at the
  corrected length lb), with g 0 from then on as every TurnTally way. **Checks it must pass to the bit**: where it chose
  BEFORE it flies TurnTally BEFORE's life, and where it chose LEN, LEN's.
* **The flies**: the set-off round's 48 committed flies, in the 26-type scene.
* **The lives**: two fresh mixed sets, **G1 = `mixedLives(760000000, 1200)` and G2 = `mixedLives(770000000, 1200)`**. They
  are disjoint from every set read so far: the set-off mixed round's K1 and K2, J1, J2, the audit's lives and the
  scratch lives.
* **The ways flown**: OWN, BEFORE and GATE, each a whole life. **The recheck**: HOMEP draw 1 on G1's first 50 lives a second
  time, the same.

## 3. The questions (alpha 0.01; the checks first)
A life's difference is its mean over the 48 flies. On each set: Student's t and a percentile 99% bootstrap (100,000
resamples, mulberry32 seed 20261210, one stream: D1 G1, D1 G2, D2 G1, D2 G2). A set's word is BETTER if both say above,
WORSE if both say below, and else CANNOT. A word needs both sets.
* **D1, GATE less BEFORE**: `THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME BETTER THAN THE CORRECTION ON THE WAY
  OUT` / `... WORSE ...` / `CANNOT BE TOLD`.
* **D2, GATE less OWN**: `THE DIRECTION GATED BY THE TALLY'S LENGTH FINDS HOME BETTER THAN THE FLY'S OWN` / `... WORSE ...`
  / `CANNOT BE TOLD`.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1] for every life all three ways,
  and the gate's choice recorded for every life; the recheck the same.
* **Described**: the halves (cut at each set's median 48-fly OWN home, a tie HIGH), each way's gain over OWN on each half;
  the share of fly-lives the gate gave the corrected direction.

## 4. Expectations, written before the code
* D1 BETTER on both sets: 75.
* D2 BETTER on both sets: 80.
* Described: the gate's cost on the HIGH half within 0.03 of 0 on both sets, against BEFORE's below -0.05: 65.

## 5. What it would and would not mean
D1 BETTER would say that giving the fly the corrected direction only where the correction lengthened its tally keeps the
help on the way home and drops most of the cost, and that this signal, unlike the angle between the tallies, separates the
two kinds of life. It would not say why a lengthened tally marks a correction worth taking. Nor would it say a fly does
this; it is a model with two tallies and a switch. Of these flies in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 1,200 lives three ways, at about 0.18 s a life: about four and a half hours on four cores
(slower while escape round 24 of this series trains).
`node tools/ship/takeFlyGainDirectionGate.mjs run [--jobs N]` writes `brain/flyGainDirectionGateRound.jsonl`, which is
committed byte for byte before `... read`. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-09, from `brain/flyGainDirectionGateRound.jsonl` as committed unread at bff3c17df; sha256 6fba4c57...)
The checks held: 48 flies on both sets once each, their committed weights, a home for every life all three ways and the
gate's choice; where the gate chose the corrected direction its home is BEFORE's; HOMEP draw 1 the same twice. The run was
stopped twice by container restarts (after 16 and 72 of 96 jobs) and resumed; the command runs only jobs not yet in the
file, and the checks above read every record.

| | G1 | G2 | word |
|---|---|---|---|
| D1 GATE less BEFORE | +0.0038, t 0.95, p 0.343, 99% [-0.0065, +0.0139]: CANNOT | +0.0107, t 2.69, p 0.0072, 99% [+0.0004, +0.0210]: BETTER | **CANNOT BE TOLD** |
| D2 GATE less OWN | -0.0120, t -2.82, p 0.0049, 99% [-0.0231, -0.0011]: WORSE | -0.0074, t -1.74, p 0.081, 99% [-0.0184, +0.0034]: CANNOT | **CANNOT BE TOLD** |

* **D1**: `CANNOT BE TOLD` (BETTER on G2 only; a word needs both sets).
* **D2**: `CANNOT BE TOLD` (WORSE on G1 only).
* **Described, not tested** (gain over OWN by half of the fly's own home; 600 lives a half):

  | | LOW half BEFORE | LOW half GATE | HIGH half BEFORE | HIGH half GATE | gate chose the direction |
  |---|---|---|---|---|---|
  | G1 | +0.0460 | +0.0232 | -0.0775 | -0.0471 | 36.4% of fly-lives |
  | G2 | +0.0459 | +0.0290 | -0.0822 | -0.0439 | 37.0% |

**Against the expectations**: D1 BETTER on both sets (75): **did not come**. D2 BETTER on both sets (80): **did not come**.
The HIGH half's gate cost within 0.03 of 0 (65): **did not come** (-0.047 and -0.044).

**What it says**: the gate does not separate the direction's help from its cost. It took about 40% of the cost off the
well homed half (-0.078 to -0.047, -0.082 to -0.044), and about 40-50% of the help off the poorly homed half (+0.046 to
+0.023 and +0.029) with it, so on all lives it lands about where BEFORE does, and still at or below the fly's own. The
scratch's split (+0.054 kept, the cost down to -0.007) did not hold on fresh lives. That signal was chosen after seeing it,
on 150 lives, as section 1 said; this is what that disclosure was for, and I expected it to hold at 75 and it did not. The
length of the tally before the turn against after it marks lives where the correction is taken, not lives where it helps.
Of these flies in this scene; nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** D1 and D2 are over all lives and stand. The
described halves are cut on OWN, and the help on one and the cost on the other that the gate was built to separate are mostly the
cut's. Cut on the mean of the two homes, BEFORE costs both halves (LOW -0.020 and -0.028, HIGH -0.011 and -0.009) and so does GATE
(-0.010 and -0.010, -0.014 and -0.005). These numbers show no split between the halves for a signal to find. The words above stay
as they were read.
