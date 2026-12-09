# The fly escapes, round 23: the real escape circuit trained in the take-off scene (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith, of the rounds suggested after rounds 20 and 21:
"1 through 5", then "Do 1 and 2, then pause till those are done"; this is 2.
Round 19 (`brain/FLY_ESCAPE_GF_NEAR_WIP.md` section 8) found that in the take-off scene (a jump is out of reach at once and
away 8 ticks) the published Giant Fiber model, as a hand-written fly, escapes better than the steady-bearing reflex. It
does so by feeding while a strike approaches and jumping at about 3 cells. **This round trains the real escape circuit in
that scene and asks whether it beats the reflex and the model.**

## 1. The circuit, the scene, the training
* **The circuit**: round 5's real one (`tools/ship/flyEscapeVision.mjs` GF arm: the two Giant Fibers and each one's 10
  strongest LC4 and LPLC2 cells, 369 real connections; the looming rate into each LC4 cell, the size into each LPLC2 cell;
  read from the two Giant Fibers). No memory, and both eyes in every cell, as in round 5.
* **The scene**: `brain/rl/escapeEnv.mjs` with `takeoff: true`. `tools/ship/flyEscape.mjs`'s makeEscapeRound gains
  `cfg.takeoff` (off by default), which gives every scene it builds the option. That covers the trainer's episodes, its
  battery and the audit.
* **The training**: round 3's recipe (round 5's), started at the reflex (the reflex flown in the take-off scene). Round 5
  trained this circuit surely: 16 of 16 between 0.741 and 0.757.
* **Draws 1001 to 1048** (48), none trained by any escape round. **The recheck**: draw 1001 trained a second time, the same.
* **The floors** in the take-off scene on the 200 audit lives (900001 + 7919 k): the four hand-written rules, the told
  fly, the untrained circuit (the reflex), and **round 19's chosen model fly** (round 14's gfFly at 1.2 mV and 10 ms).

## 2. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact; a tie counted against the claim)
* **T1**: the 48 trained flies' audit scores against the reflex's, the sign test. Words:
  `TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE REFLEX` / `... WORSE THAN THE REFLEX` /
  `... CANNOT BE TOLD APART FROM THE REFLEX`.
* **T2**: the same against the model fly's audit score. Words:
  `TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL` /
  `... WORSE THAN ...` / `... CANNOT BE TOLD APART FROM THE PUBLISHED GIANT FIBER MODEL`.
* **The checks first**: each training once with the recipe, the circuit's weight count and wiring, a history; the recheck
  the same; the floors once, the untrained circuit the reflex to the bit, and the model fly the score of round 19's fly on
  these lives. A failure is the first line, and nothing is weighed.
* **Described, not tested**: the trained flies' mean, median, least and most, strikes caught, passes fled, share of time
  fed; the floors.

## 3. Expectations, written before the code
* T1 BETTER: 80. T1 CANNOT: 17. T1 WORSE: 3.
* T2 BETTER: 25. T2 CANNOT: 35. T2 WORSE: 40.
In the walking scene the trained circuit beat the reflex by about 0.1 (round 5). Here the reflex is much higher (0.92 on
round 19's test lives) and the model higher still (0.956). A trained fly must learn to wait for a strike, and its two inputs
(the looming rate and the size, both eyes) are the model's inputs. Whether 150 iterations find that is the question.

## 4. What it would and would not mean
T2 BETTER would say that the real circuit, trained, makes a better trigger in this scene than the paper's fitted potential
with one threshold. WORSE would say training does not find what the model's shape gives. Either way it says nothing of the
animal's take-off, and the take-off scene's jump and its AWAY are invented. Of this circuit in this scene and this trainer;
nothing here is of the animal.

## 5. The cost and the run (the gate never runs it)
48 trainings plus the recheck, about 2.5 minutes each (round 5's): about half an hour on four cores, after round 22's run.
`node tools/ship/takeFlyEscapeTakeoffTrained.mjs run [--jobs N]` writes `brain/flyEscapeTakeoffTrainedRound.jsonl`, which is
committed byte for byte before `... read`. The verdict will be section 6, "The result".

## 6. The result (the results file committed unread at 1b8fe7a3e, sha256 a329675b...; then read once)
50 records: the floors, 48 trainings and the recheck. The run took 26.6 minutes on four cores. **The checks hold**: every
training once and whole, draw 1001 the same twice, the untrained circuit the reflex, and the reflex and the model fly
flown again to their floors.

The floors in the take-off scene, 200 audit lives: freeze 0.2840, hide 0.5000, flee everything 0.6329, **reflex 0.9183**,
**the model fly 0.9587**, the told fly 0.9345.

The 48 trained flies: mean 0.9386, median 0.9353, least 0.9196, most 0.9590. None catches anything; a fly flees 22 of
about 395 passes and feeds 0.877 of the time.

* **T1: BETTER.** All 48 are above the reflex (p 7.1e-15).
  `TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES BETTER THAN THE REFLEX`.
* **T2: WORSE.** 47 of 48 are below the model fly (p 3.5e-13). One, the best (0.9590), is above it by 0.0003.
  `TRAINED IN THE TAKE-OFF SCENE, THE REAL ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`.

**What it says.** Training finds part of the way from the reflex to the model, a little over half on the mean (0.9183 to
0.9386, against 0.9587). It does not find all of it in 150 iterations. The model's shape fits this scene: a potential that
is flat far away and steep near contact. With one threshold that shape makes the late jump, and a trained circuit on the
same two inputs mostly does not.
**Described, not tested: the model fly beats the told fly (0.9587 against 0.9345).** The told fly is told each mover's kind
and jumps at a strike as soon as it appears. In this scene it is better to know nothing of the kind and jump late, because
a late jump keeps the fly feeding through the approach. That is the scene's lesson, not the animal's.

**Expectations against what came:**
* T1 BETTER (80): **came**.
* T1 CANNOT (17): **did not come**.
* T1 WORSE (3): **did not come**.
* T2 WORSE (40): **came**.
* T2 CANNOT (35): **did not come**.
* T2 BETTER (25): **did not come**.

**What it does not say.** It does not say a longer or different training could not find the model's late jump (round 20's
recipe was not tried here). Nor does it say why the trained circuits jump earlier than the model. The take-off scene's jump
and its AWAY are invented. Of this circuit in this scene and this trainer; nothing here is of the animal.
