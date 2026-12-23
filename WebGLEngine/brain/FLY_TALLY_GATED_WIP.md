# A tally that keeps both, and falls back to the fly's own when they disagree (registration)

**Registered 2026-12-03, before any code of this round exists.** Keith, of the rounds suggested after the homed-cost
round: "Let's do fly-gain-way-home, and items 2 and the 2 older rows still open"; this is item 2, "a correction that
leaves the well-homed lives alone".

The ceiling round found THE CORRECTION COSTS THE LIVES IT FINDS HOMED, and the homed-cost round that at the turn for home
the corrected tally aims the homed lives worse (CANNOT BE TOLD whether more than the others). **This round gives the fly a
rule it could follow without knowing its own error -- keep both tallies, and at the turn use the fly's own when the two
disagree by more than a threshold -- and asks whether it finds home better than the correction alone.**

## 1. What was measured before this note (scratch code; not committed)
On SCOPING lives (410000001 + 7919 k, k < 150; none of any fly round's, and never to be one), four committed flies (HOMEP
draw 1, COURSE64 draw 2, HOME16 draw 3, H16BYC draw 4), both ways, 600 fly-lives:
* **How large the compass's corrections were on the way out does not tell the homed lives.** The mean |d| over the ticks
  before the turn against own home: r -0.055; against the correction's gain: r -0.083. By quartile of mean |d| the gain is
  +0.067, -0.021, -0.018, -0.031 -- no order. A gate on "the compass is steady" would not find the lives the correction
  costs. **This was my first idea for this round, and the scoping turned it down.**
* **How far the two tallies disagree at the turn does.** The angle between the corrected tally's home vector and the own
  tally's at tick 1,000: against the gain r -0.285 (against own home r -0.094). By quartile of the disagreement (0.042,
  0.167, 0.345, 0.904 rad) **the gain is +0.062, +0.022, +0.023, -0.111**. Where the two disagree most, the correction
  costs about a tenth of home.
* The home vector's length (either tally's) runs the other way, more weakly (r +0.12 to +0.15): short vectors lose.

## 2. The tally, the flies, the lives
* **The gated tally** (`brain/rl/gatedTally.mjs`, to be written): the corrected tally (`brain/rl/correctingTally.mjs`'s,
  g 2, tau 175, as the fresh-pair round flew it) that also keeps the fly's own home vector (`brain/rl/homingFly.mjs`'s
  sum). At the first tick from HOME_AT it compares the two vectors' directions; if they differ by more than **D** radians
  it shows the fly the own vector's way home for the whole return, else the corrected vector's. Both vectors go on
  integrating as they would alone. **Checks it must pass to the bit**: with D at pi it is the corrected tally; with D
  below 0 it is the own tally.
* **Said plainly:** a fly with two tallies and a switch is a model, not a part of the animal; nothing here says a fly has
  one. The switch uses only what the fly has: its two vectors, not the true way home.
* **C26's 48 committed flies** (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), 26-type scene.
* **DEV: 200 lives, 420000001 + 7919 k.** **HELD: two sets of 1,200, H1 = 430000001 + 7919 k and H2 = 440000001 +
  7919 k.** None of any earlier fly round's, nor of any SCOPING lives.

## 3. The choosing (DEV), then the reading (HELD; alpha 0.01; the checks first)
* **DEV chooses ONE D for all 48 flies** from **0.3, 0.45, 0.6, 0.8, 1.1, and pi** by the 48-fly mean home of the gated
  tally on DEV; a tie to the larger D. DEV is committed before HELD is flown. **If DEV chooses pi, the round ends there**:
  **THE GATE FINDS NOTHING ON DEV**, and HELD is not flown.
* **HELD, once, at the chosen D**: on each set, each fly flown three ways a life at a time -- own, corrected, gated. A
  life's difference is its mean over the 48 flies; the many-lives round's rule on each set (Student's t and a percentile 99%
  bootstrap, 100,000 resamples, mulberry32 seed 20261209, one stream: K1 on H1, K1 on H2, K2 on H1, K2 on H2; BETTER on a
  set if both say BETTER, WORSE if both say WORSE).
  * **K1: gated less corrected.** **THE GATE IMPROVES ON THE CORRECTION** if BETTER on both sets; **THE GATE COSTS** if
    WORSE on both; else **CANNOT BE TOLD**.
  * **K2: gated less own.** **THE GATED TALLY FINDS HOME BETTER THAN THE FLY'S OWN** if BETTER on both; **WORSE** if
    WORSE on both; else **CANNOT BE TOLD**.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1] for every life all three ways;
  the own and corrected ways the many-lives round's flight to the bit (two lives each, the gate re-flies them); the
  chosen D DEV's; the gated tally at pi the corrected and below 0 the own, to the bit; HOMEP draw 1 on H1's first 50
  lives flown a second time, the same.
* **Described**: the share of fly-lives switched to the own; each set's corrected-less-own gain (the fresh-pair rule's,
  to see it again); on each set the ceiling round's halves (lives cut at the median of their 48-fly own home, not two ways
  round), each half's gain of corrected and of gated over own, and each half's loss share.

## 4. Expectations, written before the code
DEV chooses a D below pi: 85 (the scoping's top quartile costs -0.111). K1 BETTER on both sets: 55 (if the top quarter's
cost were recovered, about +0.028, near the size the two-sets rule has told before but not by much). K2 BETTER on both:
70 (the corrected tally's gain was BETTER on the fresh pair, +0.027, and the gate should add to it).

## 5. What it would and would not mean
THE GATE IMPROVES would say a rule the fly could follow -- trust the correction only when it agrees with the own tally --
keeps the correction's gain and gives back some of its cost, for these flies in this scene. It would not say a fly does
this, nor that this D is right outside these flies. CANNOT BE TOLD would say the gate's gain, if any, is smaller than two
sets of 1,200 lives can show. Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
DEV: 48 flies x 200 lives x 6 settings. HELD: 48 flies x 2,400 lives x 3 ways, plus the recheck. About 0.15 s a life:
about an hour for DEV and four hours for HELD on four cores. `node tools/ship/takeFlyTallyGated.mjs dev [--jobs N]` ->
`brain/flyTallyGatedDev.jsonl`, committed before `... held`; `node tools/ship/takeFlyTallyGated.mjs held [--jobs N]` ->
`brain/flyTallyGatedRound.jsonl`, committed byte for byte before `... read`. The verdict will be section 7, "The result".

## 7. The result
`brain/flyTallyGatedRound.jsonl` (97 records, sha256 8a7775c2be6538d25cc10a34c247a27b1ad0bb31098302c834aeb0c61c17d757)
was committed unread at 5807e70ec, after DEV's file (48 records, sha256
18d10a999769aec5e875f0e21fcec157980ab3d9e5b4c99bde34ef9723b13a82, committed at 32ce076ea), and read once with
`node tools/ship/takeFlyTallyGated.mjs read`. The checks hold: DEV whole and as chosen, every fly once on each set at DEV's
D with its committed weights, a home in [0, 1] for every life all three ways, and HOMEP draw 1 the same twice.

**DEV chose D = 0.3**, the smallest setting in the grid. The 48-fly mean home on DEV fell as D rose, from 0.6172 at 0.3 to
0.6111 at pi. So the best D may lie below the grid; nothing here tests that.

| | H1 | H2 |
|---|---|---|
| K1 gated less corrected | -0.0041, 99% [-0.0181, +0.0099], p 0.45: CANNOT | -0.0100, 99% [-0.0247, +0.0044], p 0.075: CANNOT |
| K2 gated less own | +0.0317, 99% [+0.0232, +0.0405], p 2.5e-20: BETTER | +0.0240, 99% [+0.0147, +0.0334], p 5.2e-11: BETTER |

**K1: CANNOT BE TOLD. K2: THE GATED TALLY FINDS HOME BETTER THAN THE FLY'S OWN.**

Described, and not weighed by the rule:
* The gate switched to the own tally on 40.4% of fly-lives on H1 and 38.2% on H2.
* The corrected tally's gain over the own was +0.0358 (t 5.37) on H1 and +0.0341 (t 4.91) on H2. This is the third time it
  has come out ahead on fresh lives.
* By half (lives cut at the median of their 48-fly own home):

  | | LOW half, corrected | LOW half, gated | HIGH half, corrected | HIGH half, gated |
  |---|---|---|---|---|
  | gain over own, H1 | +0.1315 | +0.0681 | -0.0599 | -0.0046 |
  | gain over own, H2 | +0.1291 | +0.0640 | -0.0610 | -0.0160 |
  | loss share, H1 | 0.1065 | 0.0295 | 0.1310 | 0.0449 |
  | loss share, H2 | 0.1323 | 0.0358 | 0.1286 | 0.0588 |

**What it means.** The gate does what it was built to do on the homed lives: it gives back most of the correction's cost
there. But it gives back about half of the gain on the lives the correction helps, so the two come out about even, and
the gated tally cannot be told from the corrected one on either set. **Disagreement at the turn does not pick out the lives
the correction costs**: it switches about as readily on the lives the correction would have saved. The gated tally still
finds home better than the fly's own on both sets, by less than the corrected tally does, though that gap is not tested.

**What it does not mean.** It does not say no gate can work, only that this signal, at these settings, does not separate
the two kinds of life. It does not say anything about D below 0.3, about other flies, or about the animal.

**Expectations, as registered:** DEV chooses a D below pi, 85: **came** (0.3). K1 BETTER on both sets, 55: **did not
come** (CANNOT on both, with the point estimates below zero). K2 BETTER on both, 70: **came**.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** K1 and K2 are over all lives and stand. The
described halves are cut on OWN and hold a difference from OWN, so chance alone sets them apart. Cut on the mean of the two homes,
the corrected tally does not cost the well homed half (HIGH +0.025 on H1, +0.019 on H2; LOW +0.047 and +0.049), and the gated one
gains on both as well (HIGH +0.018 and +0.008, LOW +0.045 and +0.040). So the cost this gate was built to give back was mostly the
cut's, and "gives back most of the correction's cost" should not be read as a finding about those lives. The words above stay as
they were read.
