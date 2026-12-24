# Does training the good flies on close the last gap to the published model? (registration)

**Registered 2026-12-24, before any code of this round exists and before any of its flies has been trained on.** Escape round 36 of
this series, the row `fly-escape-on`. Keith chose it, to follow the compass round on where to correct.

## 1. What was looked at before this was written
* **Round 35** (`brain/FLY_ESCAPE_AGAIN_WIP.md` section 7) keeps a good fly on 124 draws of 128: its own return ends at 0.935 or
  above. Their median is 0.9560 on the 200 audit lives, and the published Giant Fiber model's score there is 0.9587.
* **On 2,000 other lives** (70,000,003 + 7,919 k) the model scores 0.9579 and none of the 128 reaches it (median 0.9558, best 0.9568).
  The 13 that pass it on the audit do so by those 200 lives. So this round scores on many more.
* **Where the lead is** (1,000 of those lives, 11 of the flies): neither jumps at a harmless pass, and a jump keeps both away as long
  (7.8 ticks). The flies jump sooner, at 2.5 to 3.2 cells against 1.41, so they are done with each strike sooner and meet more of them.
* **Longer training looked idle in the records**: the good flies' own return is level from iteration 50 of 150 on.
* **Why, a guess with a look behind it** (two of round 34's flies, 60 variations each at four step sizes): at the trainer's step, 0.14,
  12 and 19 of 60 variations lose a life, which costs half that life's return; the returns spread by 0.28 to 0.32, and what a later
  jump gains is about 0.002. At a quarter of the step at most 1 in 60 loses one.
* **A pilot on three of round 34's flies** (3501, 3503, 3504; 150 iterations on from each, scored on 2,000 other lives), change against
  the fly itself: the same step -0.0004, -0.0003, +0.0001; half the step -0.0001, 0.0000, 0.0000; a quarter -0.0001, 0.0000, 0.0000; half
  the step with the point chosen on 1,000 lives and not 200: -0.0001, +0.0001, +0.0006. Walks followed as they went, with four
  times the lives a variation, four times the iterations or a larger rate, wander or fall and do not climb. **The gap is 0.002, and nothing in the pilot closes a
  third of it.** The expectations below come from it. No fly of this round has been trained on.

## 2. The flies and the two arms
* **The flies**: round 35's NOSTART flies kept by its rule on the first 64 draws where the kept one is not low: k = 1 to 66 without 12
  and 42. 48 are first tries, 16 later ones.
* **LONGER**: 150 more iterations from the fly's committed weights with the recipe it was trained by (step 0.14, rate 0.05, 96 variations on
  8 lives each, the point chosen on the trainer's 200 lives).
* **FINER**: the same from the same weights, with half the step (0.07), a quarter of the rate (0.0125, so that a move stays the same
  share of the step), and the point chosen on the trainer's first 1,000 lives.
* In both the fly itself stays in the running: when no new point's own return on those lives is above the fly's, the fly comes back
  unchanged. That is what one training of 300 iterations does. The scoring lives never choose.
  **Added 2026-12-24, before any fly of the round was trained on:** above means above by more than a rounding (1e-9; returns move in whole
  feeding ticks). The gate found a fly "beaten" by an equal return. The same holds for the ties of section 3.
* The variations are drawn from a new stream (seed 20,000 + the try's seed). The training lives of iteration i are the ones every
  training has at i, so the second 150 iterations meet the first ones' lives again.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided; the checks first)
Every fly, before and after, and the model are scored on **4,000 fresh lives**, 95,000,003 + 7,919 k. The exact sign test over the 64
flies, ties left out (a fly that comes back unchanged is a tie).
* **Q1, LONGER against the same flies before.** Words: `TRAINED ON AS LONG AGAIN, THE GOOD FLIES ESCAPE BETTER THAN BEFORE` / `TRAINED ON
  AS LONG AGAIN, THE GOOD FLIES ESCAPE WORSE THAN BEFORE` / `TRAINED ON AS LONG AGAIN, THE GOOD FLIES CANNOT BE TOLD APART FROM BEFORE`.
* **Q2, FINER against the same flies before.** Words: `TRAINED ON IN FINER STEPS, THE GOOD FLIES ESCAPE BETTER THAN BEFORE` / `TRAINED ON
  IN FINER STEPS, THE GOOD FLIES ESCAPE WORSE THAN BEFORE` / `TRAINED ON IN FINER STEPS, THE GOOD FLIES CANNOT BE TOLD APART FROM BEFORE`.
* **Q3 and Q4, LONGER and FINER against the model's score.** Words: `TRAINED ON AS LONG AGAIN, THE GOOD FLIES ESCAPE BETTER THAN THE PUBLISHED
  GIANT FIBER MODEL` / `... ESCAPE WORSE THAN ...` / `... CANNOT BE TOLD APART FROM ...`, and the same with `TRAINED ON IN FINER STEPS`.
* Four tests at 0.01 each, no correction across them.
* **The checks**: round 35's file as committed and passing its checks; every fly in each arm once, from its committed weights; its 200-life
  audit flown again and equal to the committed score to the bit; the registered recipe; weights that hash; a fly said to be unchanged
  has its own weights; the before scores the same in both arms; the model's record once; the first fly of each arm trained a second
  time, the same to the bit.
* **Described, not tested**: each arm's mean, median, least and best, before and after; the share of the gap to the model closed on the
  mean; how many flies came back unchanged; how many are above the model; the distance at which they jump at a strike.

## 4. Expectations, written before the code
* Q1 CANNOT 70, BETTER 22, WORSE 8. Q2 BETTER 60, CANNOT 37, WORSE 3. Q3 WORSE 97, CANNOT 2, BETTER 1. Q4 WORSE 95, CANNOT 4, BETTER 1.
* Described: neither arm closes half the gap on the mean (92). FINER closes more of it than LONGER (75). The model is above every fly
  before (90).

## 5. What it would and would not mean
* **WORSE than the model twice over** would say the lead is not a matter of more of this training, at this step or at half of it. It would
  not say the circuit cannot carry the later jump; that is asked by showing it the model's jump, which this round does not do.
* **Q2 BETTER with the gap open** would fit the guess in section 1 (the step keeps a margin) without proving it: FINER differs from LONGER
  in its step, its rate and the lives its point is chosen on.
* None of it is of the animal.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapeOn.mjs run [--jobs N]` writes `brain/flyEscapeOnRound.jsonl`: the model's record, 128 trainings (2.5 minutes in
LONGER, about 4 in FINER) and two rechecks, about 7 core-hours. It prints no score. The file is committed whole before it is read. Then
`... read`. A resumed run is said in the result. The verdict will be section 7, "The result".
