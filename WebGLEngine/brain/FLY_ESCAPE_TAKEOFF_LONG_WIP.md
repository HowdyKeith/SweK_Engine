# The fly escapes, round 24: the real escape circuit trained longer in the take-off scene (registration)

**Registered 2026-12-08, before any code of this round exists.** Keith: "Take the direction-on-high-half and takeoff-long
rows"; this is the row `fly-escape-takeoff-long` (escape round 23, `brain/FLY_ESCAPE_TAKEOFF_TRAINED_WIP.md` section 6).
Main was checked first: no round of this row, and no escape draws above 1232.
**The numbering:** this chat's escape rounds went to 23. Another chat's escape rounds since (receptive fields, field
inputs) are not numbered in this series. This is 24 of this series.

## 1. What round 23 left
Round 5's real escape circuit, trained in the take-off scene with round 3's recipe (150 iterations), escaped better than the
reflex on all 48 draws. It escaped worse than the published Giant Fiber model on 47: mean 0.9386, against the reflex's
0.9183 and the model's 0.9587. Training found a little over half of the way to the model's late jump. Round 20 found a
recipe that trains the fly's circuit with memory surely: SMALL300, round 3's with lr 0.025, sigma 0.07 and iters 300.
**This round asks whether that recipe takes the real circuit the rest of the way in the take-off scene.**

## 2. The circuit, the scene, the training
* Round 23's circuit, scene, start and floors (`tools/ship/flyEscapeTakeoffTrained.mjs`'s ROUND: round 5's GF arm in the
  take-off scene, started at the reflex, no memory) with ONE change: **the recipe is SMALL300**.
* **Draws 1301 to 1348** (48). None are trained by any escape round of either chat: this series used up to 1048, and the
  other chat's 1101 to 1132 and 1201 to 1232.
* **The recheck**: draw 1301 trained a second time, the same.
* **The floors**: not flown again. They are round 23's committed floors (sha256 a329675b...): reflex 0.9183, the model
  fly 0.9587, on the same 200 audit lives.

## 3. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact; a tie counted against the claim)
* **L1, against the model**: the 48 SMALL300 flies' audit scores against the model fly's 0.9587, the sign test. Words:
  `TRAINED LONGER IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL` /
  `... WORSE THAN ...` / `... CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL`.
* **L2, against round 23's flies**: the 48 SMALL300 flies against round 23's 48 committed flies, the exact rank-sum.
  Words: `THE SMALLER STEP FOR 300 ITERATIONS TRAINS A BETTER TAKE-OFF FLY THAN ROUND 3'S RECIPE` / `... A WORSE ...` /
  `... CANNOT BE TOLD APART FROM ROUND 3'S RECIPE`.
* **The checks first**: round 23's file as committed; each training once with SMALL300, the circuit's weight count and
  wiring, a history; the recheck the same. A failure is the first line, and nothing is weighed.
* **Described, not tested**: the mean, median, least and most; how many are above the reflex and the model; strikes
  caught, passes fled, share of time fed.

## 4. Expectations, written before the code
* L2 BETTER: 70. L2 CANNOT: 28.
* L1 WORSE: 55. L1 CANNOT: 35. L1 BETTER: 10.
Round 20's recipe took the fly's circuit with memory from a mean of 0.7413 (round 3's, 300 iterations) to 0.7525. Here the
gap to the model is 0.02, and round 23's best fly already met it.

## 5. What it would and would not mean
L1 CANNOT or BETTER would say that, trained surely, the real circuit finds the model's late jump on its own two inputs.
WORSE again would say this recipe does not either, and that the model's shape carries something training here does not
find. Neither says anything of the animal's take-off; the scene's jump and its AWAY are invented. Of this circuit in this
scene and this trainer; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
48 trainings of 300 iterations plus the recheck, about 4.5 minutes each: about an hour on four cores.
`node tools/ship/takeFlyEscapeTakeoffLong.mjs run [--jobs N]` writes `brain/flyEscapeTakeoffLongRound.jsonl`, which is
committed byte for byte before `... read`. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-08, from `brain/flyEscapeTakeoffLongRound.jsonl` as committed unread at 329d4a828; sha256 0879cb24...)
The checks held: round 23's file as committed and passing its checks, 48 SMALL300 trainings in the take-off scene each once
and whole, and draw 1301 the same twice. The run took 63.8 minutes at three jobs.

* **L1**: 0 above the model fly's 0.9587, 48 below, 0 equal; exact two-sided p 7.105e-15.
  `TRAINED LONGER IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`
* **L2**: the ranks sum to 2389.5 (the middle is 2328), 1 tie; exact two-sided p 0.659.
  `THE SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S RECIPE`
* **Described, not tested**: mean 0.9338, median 0.9276, least 0.9253, most 0.9576 (round 23: mean 0.9386, median
  0.9353, least 0.9196, most 0.9590). All 48 above the reflex, none above the model; nothing caught, 23.3 of 418.2 passes
  fled, fed 0.8677. **Read after seeing the scores, and not tested**: the two sets differ in shape, not in place. 28 of the
  48 longer-trained flies end between 0.925 and 0.930 (round 23: 24 below 0.930), and only 7 pass 0.945 (round 23: 23).
  Round 23's lowest flies sit lower than any of these. Each new fly beats each of round 23's in 52.7% of pairs.

**Against the expectations**: L1 WORSE (55): **came**. L1 CANNOT (35): **did not come**. L1 BETTER (10): **did not
come**. L2 BETTER (70): **did not come**. L2 CANNOT (28): **came**.

**What it says**: round 20's recipe, which helped the fly's circuit with memory, does not help the real escape circuit in
the take-off scene, and does not close the gap to the model. Every longer-trained fly ends below the model's late jump,
not one of 48 reaching it (round 23's best had). I expected the surer trainer to find the model's shape, and it did not.
WORSE twice, under two recipes, says the model's shape carries something this trainer does not find on this circuit's
inputs; it does not say what. Of this circuit in this scene and this trainer; nothing here is of the animal.
