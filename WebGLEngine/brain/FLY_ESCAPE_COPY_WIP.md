# Can the escape circuit make the model's late jump, shown it, and shown it with the model's own delay? (registration)

**Registered 2026-12-24, before any code of this round exists and before any fly of it has been taught.** Escape round 37 of this series,
the row `fly-escape-copy`. Keith chose it: show the circuit the published Giant Fiber model's jump and see if it can copy it.

## 1. What was looked at before this was written
* **Round 36** (`brain/FLY_ESCAPE_ON_WIP.md` section 7) trained 64 good flies on. All stay below the model, and the score goes with
  the distance of the jump: the flies jump 2.1 to 3.2 cells from a strike, the model at 1.42.
* **The circuit is blind from about 2.1 cells on, and that was not seen before.** It is told two numbers of a mover: its size (LPLC2 cells) and
  its looming rate (LC4 cells). The scene holds both to 1 (`brain/rl/escapeEnv.mjs`). On 890 strikes at a fly that never jumps (1,000 lives of
  81,000,001 + 7,919 k) both read 1 from 2.08 cells on (median; 1.66 to 2.35), and on none of the 1,845 later ticks does either read anything
  else. The circuit keeps nothing from one tick to the next. So it jumps on the first such tick at the latest, or never. A harmless
  pass never brings the size to 1.
* **The model gets past it by its delays.** It is told the same two numbers and reads them 11 to 37.5 ms late, 1 to 4 ticks of its 10 ms.
* **What that is worth**, on 40,000 lives (82,000,001 + 7,919 k): the model 0.95768; a hand rule that jumps on the first tick the size reads
  1, 0.95659; the same rule one tick later, 0.95762; two ticks later it loses a quarter of its lives (on 4,000 others). So **0.0011 of the gap
  cannot be had by any training of the circuit as it is told now**. Round 36's best training ended just under that rule.
* **How rough a score is.** One life's return has an sd of 0.027, and one tick's difference in a jump draws the rest of the life anew: the
  model less the hand rule has an sd of 0.026 a life. On 4,000 lives a gap is known to about 0.0004. **Round 36 scored its 64 flies on the
  same 4,000 lives, so the luck of those lives is in all 64 at once, and its sign tests are about those lives and not about lives in
  general.** Its four words are asked again here on lives that are not shared.
* **A pilot on 12 of round 35's flies outside this round** (k = 67 to 78), each on 4,000 lives of its own, against the model on the same lives:
  before -0.0021; the hand rule -0.0009; shown the model's jump -0.0011 (none of 12 above); the numbers two ticks late and nothing learned
  -0.0026 (four of the 12 lose lives); late and shown the jump -0.0001 (se 0.00005, 2 of 12 above, no life lost, jumps at 1.49 cells).
* **Trained on with the delay**, four of those flies (k = 67 to 70): -0.0009, -0.0013, -0.0014, -0.0006, no life lost, jumps at 1.95 to 2.42 cells. Three of the
  four jump sooner after the training than with the delay alone. One fly was also shown the jump one tick late and with the scene's hold on the
  two numbers taken off; it jumped at 1.6 to 1.9 cells. Neither is in this round.

## 2. The flies, and what is done to them
* **The flies**: round 36's 64 (round 35's kept NOSTART flies of k = 1 to 66 without 12 and 42), from their committed weights.
* **THE DELAY**: the fly's own two numbers of a mover reach it **two ticks late**; until then they read 0, as they do with no mover. Nothing else
  is late and nothing is added; the circuit and its 454 weights stay as they are. Two ticks is the model's own delay for both numbers (d1 = d2 =
  19 ms at its 10 ms a tick), taken from the paper and not chosen on a score.
* **SHOWN THE JUMP**: a fly that never jumps meets 1,500 lives (mixed, base 1,200,000,000). At every tick the model, told what it is always told, says
  jump or not. The circuit's answer is pressed towards that word from the numbers the fly itself is told: the logistic loss of the read-out before
  its tanh, the two words given the same total weight, gradient by hand through its three steps, Adam (0.9, 0.999) from 0.003 to 0 on a cosine, 256
  ticks a batch, 8 times through, shuffled from the fly's seed + 30,000. **The last point is kept; nothing is chosen**, on a score or on a loss.
* **TRAINED ON**: round 36's FINER to the letter (step 0.07, rate 0.0125, 150 iterations, the point chosen on the trainer's 1,000 lives, the fly itself
  kept when nothing beats it, seed 20,000 + the try's), with the delay.
* **The nine ways**, all flown on each draw's lives: MODEL; CAP, the hand rule (jump when the size reads 1); BEFORE, LONGER and FINER, round 36's flies
  from their committed weights; COPY, shown the jump as it is; DELAYED, the fly before with the delay and nothing learned; DCOPY, with the delay
  and shown the jump; and DTRAINED, with the delay and trained on.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided; the checks first)
**Each draw has 8,000 lives of its own**, mixedLives(1,100,000,000 + 10,000 k, 8,000), the same for every way. A draw gives one difference; the exact
sign test is over the 64 draws, ties left out. A draw's luck is its own, so the word is about flies and lives.
* **Q1, COPY against MODEL.** `SHOWN THE JUMP, THE CIRCUIT AS IT IS ESCAPES BETTER THAN THE MODEL` / `... WORSE THAN THE MODEL` / `... CANNOT BE TOLD APART FROM
  THE MODEL`.
* **Q2, COPY against FINER.** `SHOWN THE JUMP, THE CIRCUIT AS IT IS ESCAPES BETTER THAN TRAINED ON IN FINER STEPS` / `... WORSE THAN ...` / `... CANNOT BE
  TOLD APART FROM ...`.
* **Q3, DCOPY against MODEL.** `WITH THE MODEL'S DELAY AND SHOWN THE JUMP, THE CIRCUIT ESCAPES BETTER THAN THE MODEL` / `... WORSE
  THAN THE MODEL` / `... CANNOT BE TOLD APART FROM THE MODEL`.
* **Q4, DTRAINED against MODEL.** `WITH THE MODEL'S DELAY AND TRAINED ON, THE CIRCUIT ESCAPES BETTER THAN THE MODEL` / `... WORSE THAN THE
  MODEL` / `... CANNOT BE TOLD APART FROM THE MODEL`.
* **Q5, DCOPY against DTRAINED.** `WITH THE DELAY, BEING SHOWN THE JUMP GIVES A BETTER FLY THAN TRAINING ON` / `... GIVES A WORSE FLY THAN TRAINING
  ON` / `... CANNOT BE TOLD APART FROM TRAINING ON`.
* **R1 to R4, round 36's four questions again**: LONGER against BEFORE, FINER against BEFORE, LONGER against MODEL, FINER against MODEL. Beside each, HELD if the word
  is round 36's (BETTER, BETTER, WORSE, WORSE) and DID NOT HOLD otherwise.
* Nine tests at 0.01 each, no correction across them.
* **The checks**: rounds 35's and 36's files as committed; every draw once and whole; the committed weights by their hashes; the taught weights
  hash and are 454 finite numbers; the registered lives, recipe and teaching; the model's and the hand rule's flights there on every draw;
  draw 1 taught, trained and flown a second time the same to the bit.
* **Described, not tested**: each way's mean, its mean difference from the model with a 99% interval over draws, the share of BEFORE's gap to the
  model it closes, the distance it jumps at, lives lost, jumps at passes; the hand rule beside COPY.

## 4. Expectations, written before the code
* Q1 WORSE 98, CANNOT 2. Q2 BETTER 93, CANNOT 6, WORSE 1. Q3 WORSE 85, CANNOT 14, BETTER 1. Q4 WORSE 97, CANNOT 3. Q5 BETTER 96, CANNOT 3, WORSE 1.
* R1 HELD 55, R2 HELD 96, R3 HELD 98, R4 HELD 97.
* Described: DCOPY closes more than 85 percent of BEFORE's gap to the model (88). COPY's mean is under the hand rule's by less than 0.0004 (90).
  DCOPY loses no life in 512,000 (55). DTRAINED jumps sooner than DELAYED on the mean (80).

## 5. What it would and would not mean
* **Q1 WORSE with COPY at the hand rule** would say the last 0.0011 is not in the circuit or its training but in what the scene tells it.
  Together with section 1 that is close to certain before the run; the round puts a number on it for 64 flies.
* **Q3 CANNOT, or WORSE by a small part of the gap**, would say the circuit can carry the model's jump once it has the model's delay. The size of what
  is left is given whatever the word: with 8,000 lives a draw the test tells differences far smaller than any that matter.
* **Q5** compares two ways of teaching with the same fly and the same numbers. DTRAINED climbs a noisy return and DCOPY is told the answer, so a word for
  DCOPY is about this trainer and not about learning in general.
* The delay is the model's, a sensory one measured in the animal. That this scene's fly needs it comes from the scene holding its numbers to 1,
  which no eye does. None of it is of the animal.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapeCopy.mjs run [--jobs N]` writes `brain/flyEscapeCopyRound.jsonl`: 64 draws taught two ways and flown nine ways, 64 trainings of about
six minutes, two rechecks; about 9 core-hours. It prints no score and no return. The file is committed whole before it is read. Then `... read`. A
resumed run is said in the result. The verdict will be section 7, "The result".
