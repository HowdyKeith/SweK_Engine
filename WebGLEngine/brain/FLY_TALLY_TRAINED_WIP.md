# Trained with the corrected tally: does training with it in the loop find home better than adding it after? (registration)

**Registered 2026-11-28, before any code of this round exists.** Keith: "So 4, 1 and 2, and 1 through 6"; this is 3. The
corrected-tally round (`brain/FLY_TALLY_CORRECT_WIP.md`, section 10) put `brain/rl/correctingTally.mjs` at g 2, tau 175
on the compass-noise round's 48 committed flies, AFTER they were trained: in the 26-type scene it found home better on
47 of 48 and closed 0.083 of the gap to the perfect tally. **This round trains HOMEP's fly with that tally in the loop
and asks whether training with it adds anything to adding it afterwards.**

## 1. What was measured before this note (scratch code; not committed)
HOMEP's recipe trained in the 26-type scene with the corrected tally (g 2, tau 175) in the loop, draws 1 and 2, on **50
scoping lives** (seeds 30000001 + 7919 k), all four flights in the 26-type scene:
| draw | HOMEC, corrected | HOMEC, today's tally | HOMET, corrected | HOMET, today's tally |
|---|---|---|---|---|
| 1 | 0.6233 | 0.5921 | 0.5993 | 0.5999 |
| 2 | 0.6368 | 0.6018 | 0.5867 | 0.5896 |
Each training took about 21 minutes beside other runs. The weights: draw 1 p_a, p_b, p_c 0.953, -0.818, 2.183 (HOMET's
0.730, -0.414, 1.986); draw 2 1.235, -0.285, 1.723 (HOMET's 0.627, -0.813, 2.043). **Two draws on 50 lives: what moved
the expectations below, not a reading.** Two things in it were not expected: HOMEC with the correction is above HOMET
with it on both (by 0.024 and 0.050), and **HOMET gains nothing from the correction** (-0.0006 and -0.0029), where the
compass-noise round's 48 flies gained on 47.

## 2. The tally, the scene and the trainer
`brain/rl/correctingTally.mjs` at **g 2, tau 175** (the corrected-tally round's committed choice), as committed and not
edited. The trainer needs the inner fly's weights handed to it as `brain/rl/homingTrainFly.mjs` hands them for
HomingFly: **a new file, `brain/rl/correctingTrainTally.mjs`, extends CorrectingTally with paramCount, getParams,
setParams and rates of the inner fly and nothing else.** At g 0 it is HomingTrainFly's training to the bit (checked by
hand on a 2-iteration recipe, draw 1: the same weights hash; the gate holds it). The training life is the 26-type
scene's (`brain/rl/typedHomeTrainEnv.mjs`), as the scene-trained round's.

## 3. The flies
**HOMEC: HOMEP's fly and recipe, trained in the 26-type scene with the corrected tally in the loop, 12 draws** (the
trained-to-home round's draws, each its own seed and battery). The comparison is **HOMET**, the scene-trained round's
fly (`brain/flySceneTrainedRound.jsonl`, sha256 116ab243838357674...): the same recipe, scene and draws, trained with
today's tally. **HOMEC draw 1 is audited a second time.**

## 4. The lives (two held sets, the two-sets rule followed either way)
**HELD-A: 200 lives, seeds 170000001 + 7919 k. HELD-B: 200 lives, seeds 180000001 + 7919 k.** None is any earlier
round's. On each set, each draw: HOMEC flown with the corrected tally, HOMEC with today's tally, HOMET with the corrected
tally, HOMET with today's tally, all in the 26-type scene.

## 5. The readings (alpha 0.01, exact two-sided sign tests over the 12 draws, paired by draw, ties against the claim), on EACH held set
* **C1: does training with the correction find home better than adding it after?** HOMEC with the correction less
  HOMET with the correction.
* **C2: does the fly trained with it find home better than the fly trained without, each as trained?** HOMEC with the
  correction less HOMET with today's tally.
* **A reading is a result only when HELD-A and HELD-B give the same word**; otherwise both words are reported and the
  reading is "NOT REPRODUCED".
* **The checks include**: the scene-trained round's file as committed and passing its own checks; every HOMEC draw there
  once with its seed, battery and HOMEP's recipe, its weights giving its hash; HOMET's weights the committed ones; draw 1
  audited the same twice.
* Described: HOMEC with today's tally against HOMET with today's tally (what the training did to the fly itself); HOMET
  with the correction against HOMET with today's tally (does the correction help the scene-trained fly at all, which the
  scoping doubts); the weights, and the means.

## 6. Expectations, written before the code
Moved by the scoping (section 1), and said so: C1: BETTER on both sets about 50, CANNOT or NOT REPRODUCED 45, WORSE on
both 5. C2: BETTER on both about 55, CANNOT or NOT REPRODUCED 40, WORSE 5. (Written before the scoping: C1 CANNOT 75,
C2 BETTER 65.)

## 7. What it would and would not mean
About **this fly, this trainer, this tally and the 26-type scene**. C1 CANNOT says this trainer, in 12 draws, cannot
tell training with the correction from adding it after; it does not say the two are the same fly. Which landmarks each
ring type sees is invented. Nothing here is of the animal.

## 8. The cost
12 trainings of about 21 minutes alone and their audits (4 flights of 400 lives each), four at a time: about 90
minutes, in the sandbox.

## 9. The run (the gate never runs it and never gives the command the word `run`)
`node tools/ship/takeFlyTallyTrained.mjs run` -> `brain/flyTallyTrainedRound.jsonl`, committed byte for byte, whole,
before it is read; `node tools/ship/takeFlyTallyTrained.mjs read` prints the checks and the reading. The verdict will be
section 10, "The result".

## 10. The result (the whole results file committed unread at bbdaa5b4e, then read once)
One start, 163.0 minutes, beside the wider-grid round's HELD flight and the libm gate's sabotages; 13 records (sha256
10eb2e073907bf01...). **The checks hold**: the scene-trained round's file as committed and passing its own checks; 12
HOMEC draws, each once, HOMEP's recipe on its own battery at g 2, tau 175, each compared with HOMET's committed draw;
draw 1 audited the same eight numbers twice.

| set | HOMEC, corrected | HOMEC, today's tally | HOMET, corrected | HOMET, today's tally |
|---|---|---|---|---|
| HELD-A | 0.6392 | 0.5851 | 0.6359 | 0.5866 |
| HELD-B | 0.6266 | 0.5765 | 0.6202 | 0.5799 |

* **C1: TRAINED WITH THE CORRECTION THE FLY CANNOT BE TOLD APART FROM IT ADDED AFTER**, on both sets (HELD-A 7 above, 5
  below, p 0.774; HELD-B 10 above, 2 below, p 0.039) -- **a result**: training with the correction in the loop adds
  nothing this trainer can find in 12 draws to adding it to the scene-trained fly afterwards.
* **C2: TRAINED WITH THE CORRECTION THE FLY FINDS HOME BETTER THAN THE FLY TRAINED WITHOUT**, on both sets (12 above, 0
  below, p 4.883e-4, on each) -- **a result.**
* Described: HOMEC and HOMET each with today's tally, 6 above and 6 below on both sets (p 1.0) -- the training did not
  change the fly as flown without the correction. **HOMET with the correction above HOMET with today's tally on all 12,
  on both sets** (p 4.883e-4; by 0.049 and 0.040). HOMEC's mean weights p_a, p_b, p_c 1.1687, -0.6402, 1.8927.

**AND THE SCOPING WAS WRONG, WHICH IS THE CORRECTION THIS SECTION LEADS WITH.** Section 1's two draws on 50 lives showed
HOMEC corrected above HOMET corrected by 0.024 and 0.050 and HOMET gaining nothing from the correction (-0.0006 and
-0.0029). Section 6 moved the expectations on that: **C1 BETTER on both about 50 -- it did not come**; C2 BETTER about
55 came. On the held sets HOMET gains from the correction on every draw, as the compass-noise round's 48 flies did, and
C1's lead is gone. **The expectation written before the scoping (C1 CANNOT about 75) was the better one.** The scoping
was two draws on one set of 50 lives, which is exactly what the life-sets and wider-grid rounds have just shown carries
a strong-looking difference that the next set of lives does not keep; it moved a registered expectation the wrong way,
and is said so here rather than smoothed over.

**What it says and does not.** About this fly, this trainer, this tally and the 26-type scene: the corrected tally helps
the scene-trained fly as much whether it is in the training or put in after, as far as 12 draws on two sets of 200 lives
tell -- so the fly the trainer finds does not depend on whether the tally corrects itself, and the correction is a thing
to add, not to train for. C1 CANNOT does not say the two are the same fly. Nothing here is of the animal.
