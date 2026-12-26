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

## 7. The result (read once, 2026-12-24, from `brain/flyEscapeOnRound.jsonl` as committed unread at df28ab321; sha256 ae38b3337844...)
The checks held: round 35's file as committed and passing its checks, 64 flies in both arms once each from their committed weights, their
committed audit flown again to the bit, draw 1 of each arm the same twice. The run was in one piece: 131 records in 171.1 minutes.

* **Q1, LONGER against the same flies before**: 31 above, 7 below, 26 equal; exact two-sided p 1.2e-4.
  `TRAINED ON AS LONG AGAIN, THE GOOD FLIES ESCAPE BETTER THAN BEFORE`
* **Q2, FINER against the same flies before**: 51 above, 8 below, 5 equal; p 9.1e-9.
  `TRAINED ON IN FINER STEPS, THE GOOD FLIES ESCAPE BETTER THAN BEFORE`
* **Q3, LONGER against the model's 0.95748**: 0 above, 64 below; p 1.1e-19.
  `TRAINED ON AS LONG AGAIN, THE GOOD FLIES ESCAPE WORSE THAN THE PUBLISHED GIANT FIBER MODEL`
* **Q4, FINER against the model's 0.95748**: 0 above, 64 below; p 1.1e-19.
  `TRAINED ON IN FINER STEPS, THE GOOD FLIES ESCAPE WORSE THAN THE PUBLISHED GIANT FIBER MODEL`

**Described, not tested** (64 flies, 4,000 fresh lives each; no fly and not the model lost a life):

| | mean | median | least | most | jumps at a strike, cells off | gap closed on the mean | came back unchanged |
|---|---|---|---|---|---|---|---|
| before | 0.95547 | 0.95519 | 0.95495 | 0.95658 | 2.95 | | |
| LONGER | 0.95572 | 0.95572 | 0.95498 | 0.95658 | 2.81 | 12.4% | 26 |
| FINER | 0.95614 | 0.95626 | 0.95510 | 0.95688 | 2.56 | 33.2% | 5 |
| the model | 0.95748 | | | | 1.42 | | |

**Against the expectations:** Q1 CANNOT (70): **did not come**; BETTER, given 22, did. Q2 BETTER (60): **came**. Q3 WORSE (97): **came**. Q4 WORSE
(95): **came**. Neither arm closes half the gap on the mean (92): **came**. FINER closes more than LONGER (75): **came**. The model above every fly
before (90): **came**. The miss is the pilot's: three flies had shown nothing at the same step, and three were too few to see an eighth of the gap.

**What it says, and what it does not.**
* **Training on helps, and does not close the gap.** Every one of the 64 flies is still below the model, both ways. At the same step an eighth
  of the gap goes, in finer steps a third.
* The gap is small to begin with: 0.64 of a feeding tick a life, out of 160. It is 0.56 after LONGER and 0.43 after FINER.
* Q2 BETTER with the gap open fits section 1's guess, that the trainer's step makes the flies keep a margin. It does not prove it: FINER differs
  in its step, its rate and the lives its point is chosen on, and which of the three did it was not asked.
* Better than before was the easy side to land on. A fly comes back itself unless a new point beats it on the trainer's lives, so only a point
  that won there and loses on fresh lives can score lower. 7 and 8 flies did.
* Whether the circuit can carry the model's later jump is still not known. Showing it that jump would ask it.

**Read after seeing the scores, and not tested:**
* **Neither arm climbs.** On the trainer's own lives the last point of the walk is below the fly it began from on all 64 flies in LONGER
  (median -0.00420) and on 58 of 64 in FINER (median -0.00067). What is gained is the best of 150 points of a walk that wanders, kept by
  the trainer. So more iterations of the same kind would be more points to pick from, and not a way up.
* **The score is the jump's distance, nearly all of it.** Over the 192 flights (64 before, 128 after) the two go together at r -0.985, and
  a fly that jumps a cell later scores 0.0017 more. The line through them, carried on to the model's 1.42 cells, gives 0.9581, level with
  the model or a little over. No fly is there to check it: the latest jumps at 2.11.
* FINER ends above LONGER on 42 flies, below on 19 and equal on 3 (p 0.0044). The two were not asked against each other.
* FINER closes more than half of a fly's own gap on 16 of the 64, LONGER on 5. The best fly of the round is FINER's draw 19, at 0.95688.
Of this circuit in this scene and this trainer; none of it is of the animal.

**Added 2026-12-24, after round 37 was read** (`brain/FLY_ESCAPE_COPY_WIP.md` section 7):
* **Q1's word did not hold.** All 64 flies here were scored on the same 4,000 lives, so the luck of those lives is in all of them at once, and these
  sign tests are about those lives and not about lives in general. Round 37 asked the four questions again on 8,000 lives of its own for each
  draw. LONGER against before came out 24 above, 14 below, 26 equal, p 0.14: cannot be told apart. FINER better than before, and both worse than the
  model, held. Their shares of the gap are smaller there: 7.9% for LONGER and 24.3% for FINER. So "training on helps" stands for the finer
  steps only.
* **Whether the circuit can carry the model's later jump has its answer.** As the scene tells it now, no: its two numbers stop changing about 2.1
  cells out. With the model's delay, and shown the jump, very nearly: 94.4% of the gap.
* **Corrected above:** a life is 160 ticks and not 320, as this section first said. A tick of feeding is worth 1/320 of the score.

**Added 2026-12-25, after round 38 was read** (`brain/FLY_ESCAPE_OPEN_EYE_WIP.md` section 7): what was left after FINER was for the most part in what
the scene told the flies, and not in the trainer's step, as the list above guessed. The same 64 draws, trained again from nothing by the same rule and
the same finer steps with an eye that does not stop at 29 degrees, close 86.7% of the gap where these close 23.7% on the same lives.
