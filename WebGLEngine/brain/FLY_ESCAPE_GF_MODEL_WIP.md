# The fly escapes, round 14: the published Giant Fiber model as a hand-written fly (registration)

**Registered 2026-12-04, before any code of this round exists.** Keith, of the rounds suggested after the gated-tally
round: "... thinking about 4"; the threshold to be "chosen on trial lives" (his answer to my question), and then "go ahead
with the tick length chosen on trial lives". This is the escape line's open row "the published Giant Fiber model as a
hand-written fly beside the reflex".

## 1. What the fly is
The membrane-potential model of Ache et al. 2019 (Current Biology 29:1073), as `brain/flyGfLoomModel.mjs` implements it:
V_GF = 1.45 V_LPLC2(size) + 1.62 V_LC4(expansion rate) + 2.27 V_i1(size) + 1 V_i2(size), each component reading the
disk as it was its own sensory delay earlier (11 to 37.5 ms). The constants are used as printed, including the printed
W_i1 that the model file flags as twice the measured tonic hyperpolarisation; nothing is refitted.
**The fly reads only what every escape fly reads** (`brain/rl/escapeEnv.mjs`'s observation). Each tick it takes the
mover's angular size, obs[1] / 2 radians, as theta in degrees. It takes the size's change in a tick, obs[2] / 20 radians,
divided by the tick length, as dtheta/dt in degrees a second. It keeps these since the mover appeared, and evaluates each
component at its delay by linear interpolation between ticks (0 before the mover has been seen for that delay).
**It jumps when V_GF reaches a threshold, and a jump is a jump:** from the first tick the potential reaches the threshold,
it goes home until that mover is gone (the animal's take-off is ballistic). The latch is the rule, written once and not
tuned. Otherwise it feeds.
**Said plainly, what the scene does to the model:**
* The observation's size saturates at 0.5 radians (28.6 degrees). The model's size term peaks at 42 degrees, which the
  fly never sees.
* The rate is seen through 20 percent noise, and a receding pass gives a negative rate. The LC4 term is linear through the
  origin as printed, so it goes negative.
* The paper's 2.5 ms smoothing is shorter than any tick on the grid, so it does nothing here.
* The model has no spatial term. It was fitted to one disk at 50 degrees azimuth.
* A tick has no length in the scene, which is why the tick length is chosen with the threshold.

## 2. What was measured before this note (scratch code; not committed; 100 scratch lives at 80000001 + 7919 k, never a round's)
* The reflex scored 0.6265 and fleeing everything 0.5324.
* The model fly is far worse at every threshold from 0.2 to 2.0 mV, at every tick length from 5 to 80 ms: 0.29 to 0.39,
  with 54 to 88 of about 190 strikes caught. It jumps too late.
* A strike must be fled while it is about 8 cells away: home is 6 to 16 ticks of walking, and a strike closes at 0.4 to 0.7
  cells a tick. At 8 cells the mover is 8.6 degrees wide. **There the model's potential is at the value any small disk
  gives it (about 0.12 to 0.13 mV, the tonic term), whatever the disk is doing.**
* Below about 0.11 mV the fly jumps at anything it sees: fleeing everything, a tick or so late. With ticks of 20 ms or
  longer it scored 0.523 to 0.526, just under fleeing everything.
* So I expect the chosen fly to sit at a threshold under the model's potential for a far disk, and to lose to the reflex.
  This round is the test of that, on lives the scratch never saw, with the choice made by rule.

## 3. The grid, the lives, the choice
* **The grid**: thresholds 0.05 to 2.00 mV in steps of 0.05 (40), by tick lengths 5, 10, 20, 40 and 80 ms (5): 200 flies.
* **TRIAL**: 200 lives at 60000001 + 7919 k. **TEST**: 400 lives at 70000001 + 7919 k. They are disjoint from each other,
  from the audit lives (900001 + 7919 k) and from every trainer's episodes (all below 32 million). The escape scene salts
  its seed (mulberry32 of seed xor 0x2545f491), so a run of arithmetic seeds is not the compass scene's lumpy block.
* **The choice**: the grid's fly with the highest mean return on TRIAL. On a tie, the shorter tick, then the lower
  threshold. It is chosen once, and then scored once on TEST beside the reflex and fleeing everything, the same 400 lives
  each.

## 4. The questions (read ONCE from the committed records; alpha 0.01, two-sided, exact; a tie counted against the claim)
* **G1**: the chosen fly against the reflex, per TEST life, the exact sign test of the two returns. Words:
  `THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN THE REFLEX` / `... ESCAPES WORSE THAN THE REFLEX` /
  `THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD APART FROM THE REFLEX`.
* **G2**: the chosen fly against fleeing everything, the same way. Words: `THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER
  THAN FLEEING FROM EVERYTHING` / `... WORSE THAN FLEEING FROM EVERYTHING` / `THE PUBLISHED GIANT FIBER MODEL CANNOT BE TOLD
  APART FROM FLEEING FROM EVERYTHING`.
* **The checks first**: the grid whole and once; each point's trial score recomputed from its lives; the choice the rule's;
  the test lives' returns 400 per fly; the reflex on TEST recomputed. A failure is the first line, and nothing is weighed.
* **Described, not tested**: the chosen threshold and tick, and whether either is at the grid's edge. The chosen fly's
  strikes caught, passes fled and share of the time fed. The model's potential for a strike seen at 16, 12, 8, 4 and 2
  cells (size alone, and with the expansion of a strike at 0.55 cells a tick at the chosen tick). The grid's best trial
  score at each tick length.

## 5. Expectations, written before the code
* G1 WORSE: 95.
* G2 WORSE: 45. G2 CANNOT: 50. G2 BETTER: 5.
* The chosen threshold under the model's potential for a far disk, so that it jumps at anything seen: 85.
* The chosen tick 20 ms or longer: 70.

## 6. What it would and would not mean
G1 WORSE would say that the paper's fitted sub-threshold potential, used as a trigger with one threshold, does not escape
this scene's strikes as well as a rule that asks for a steady bearing. The reason I expect is distance: the scene asks for
the decision at 8 to 9 degrees, where the model is flat. It would NOT say the Giant Fiber is a poor escape neuron. The
animal takes off in milliseconds, while this fly must walk 3 to 8 cells home, and the scene's movers and timings are
not a fly's world. It would also not test the printed W_i1 against the original MATLAB, which was never compared. Of this
model in this scene; nothing here is of the animal.

## 7. The cost and the run (the gate never runs it)
No training. 200 grid flies on 200 lives, then three flies on 400: about a minute on one core.
`node tools/ship/takeFlyEscapeGfModel.mjs run` writes `brain/flyEscapeGfModelRound.jsonl`, which is committed byte for
byte before `... read`. The verdict will be section 8, "The result".

## 8. The result (the results file committed unread at 83c30db4a, sha256 cc203f8b...; then read once)
204 records: the 200 grid flies, the choice and the three test flies. The run took 6 seconds. **The checks hold.**

**The choice**: a threshold of 0.05 mV with a 20 ms tick, trial mean 0.5446. **The threshold is at the grid's lowest
edge.** At every tick length the best threshold was 0.05 mV: 0.5070, 0.5327, 0.5446, 0.5356 and 0.5356 at 5, 10, 20, 40
and 80 ms.

| fly (400 test lives) | mean   | caught / strikes | fled passes | share of time fed |
|----------------------|--------|------------------|-------------|-------------------|
| GF (chosen)          | 0.5476 | 9 / 873          | 750 / 750   | 0.1178            |
| reflex               | 0.6377 | 99 / 766         | 161 / 674   | 0.5230            |
| fleeing everything   | 0.5352 | 6 / 933          | 784 / 784   | 0.0853            |

* **G1: WORSE.** The GF fly is above the reflex on 107 lives and below on 293 (p 4.2e-21).
  `THE PUBLISHED GIANT FIBER MODEL ESCAPES WORSE THAN THE REFLEX`.
* **G2: BETTER.** It is above fleeing everything on 374 lives and below on 15, with 11 equal (p 4.1e-80).
  `THE PUBLISHED GIANT FIBER MODEL ESCAPES BETTER THAN FLEEING FROM EVERYTHING`.

**What G2 is, said plainly: fleeing everything a little later.** A threshold of 0.05 mV is under the potential any
visible disk gives the model once its delays have passed (0.109 mV for a still disk at 8 cells, and about 0.11 to 0.12
for any small one). So the chosen fly flees every mover it sees. It fled 750 of 750 passes. It does not tell a strike
from a pass. It goes home one or two ticks after first sight rather than at once, because until the tonic term's
37.5 ms delay has passed the model's potential is near 0. Those ticks are spent feeding: it fed 0.118 of the time against
fleeing everything's 0.085, and was caught 9 times against 6. G2's word is a result about that delay, not about the
model telling looms apart. At every threshold that would ask the model to tell them apart, the scratch showed the fly
jumping too late (section 2).

**Described, the potential the model gives a strike** (computed from the geometry, the disk held until every delay has
passed, at the chosen 20 ms tick; "closing" adds a strike's expansion at 0.55 cells a tick):

| distance | size        | still    | closing  |
|----------|-------------|----------|----------|
| 16 cells | 4.3 degrees | 0.121 mV | 0.124 mV |
| 12 cells | 5.7 degrees | 0.114 mV | 0.120 mV |
| 8 cells  | 8.6 degrees | 0.109 mV | 0.121 mV |
| 4 cells  | 17.1 degrees | 0.401 mV | 0.449 mV |
| 2 cells  | 33.4 degrees | 1.976 mV | 2.156 mV |

Out to 8 cells, where a strike must already be fled, the model's potential is flat and the closing term adds a hundredth
of a millivolt. It rises only from about 4 cells, by which time a strike is a few ticks from the fly. The 2 cell row is
above the observation's 28.6 degree cap; the fly itself never sees more than 28.6 degrees.

**A correction to this note:** section 2 gave the far-disk potential as "about 0.12 to 0.13 mV". That was a hand
estimate. The model gives 0.109 mV at 8 cells (the tonic term less a little of i2), and the gate pins 0.109.

**Expectations against what came:**
* G1 WORSE (95): **came**.
* G2 WORSE (45): **did not come**.
* G2 CANNOT (50): **did not come**.
* G2 BETTER (5): **came**, for the reason above.
* The chosen threshold under the model's potential for a far disk (85): **came** (0.05 mV, at the grid's edge).
* The chosen tick 20 ms or longer (70): **came** (20 ms).

**What it means.** Used as a trigger with one threshold, the published sub-threshold potential does not escape this
scene's strikes as well as the steady-bearing reflex. The best it does on trial lives is to flee everything, slightly
late. The reason is distance. The model is flat until a disk is about 15 degrees wide, and this scene needs the
decision at under 9. The paper's model was fitted to looms that end in contact tens of milliseconds later, for an animal
that takes off at once. This fly must walk 3 to 8 cells home. None of this says the Giant Fiber is a poor escape neuron,
and it does not test the printed W_i1 against the original MATLAB. Of this model in this scene; nothing here is of the
animal.
