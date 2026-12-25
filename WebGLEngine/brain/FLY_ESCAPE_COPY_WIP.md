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

## 7. The result (read once, 2026-12-24, from `brain/flyEscapeCopyRound.jsonl` as committed unread at b4d3f485e; sha256 c8aeff2822ce...)
The checks held: rounds 35's and 36's files as committed, 64 draws taught, trained and flown once each from their committed flies on lives
of their own, draw 1 done twice the same. The run was in one piece: 130 records in 120.7 minutes. Its first 8 records were also committed
while it ran (34518be8a), unread, to be safe from a restart.

* **Q1, COPY against MODEL**: 0 above, 64 below; exact two-sided p 1.1e-19.
  `SHOWN THE JUMP, THE CIRCUIT AS IT IS ESCAPES WORSE THAN THE MODEL`
* **Q2, COPY against FINER**: 58 above, 6 below; p 9.0e-12.
  `SHOWN THE JUMP, THE CIRCUIT AS IT IS ESCAPES BETTER THAN TRAINED ON IN FINER STEPS`
* **Q3, DCOPY against MODEL**: 9 above, 55 below; p 3.5e-9.
  `WITH THE MODEL'S DELAY AND SHOWN THE JUMP, THE CIRCUIT ESCAPES WORSE THAN THE MODEL`
* **Q4, DTRAINED against MODEL**: 0 above, 64 below; p 1.1e-19.
  `WITH THE MODEL'S DELAY AND TRAINED ON, THE CIRCUIT ESCAPES WORSE THAN THE MODEL`
* **Q5, DCOPY against DTRAINED**: 64 above, 0 below; p 1.1e-19.
  `WITH THE DELAY, BEING SHOWN THE JUMP GIVES A BETTER FLY THAN TRAINING ON`

**Round 36's four questions, on lives no two draws share:**
* **R1, LONGER against BEFORE: DID NOT HOLD.** 24 above, 14 below, 26 equal; p 0.14.
  `TRAINED ON AS LONG AGAIN, THE GOOD FLIES CANNOT BE TOLD APART FROM BEFORE`
* **R2, FINER against BEFORE: HELD.** 49 above, 10 below, 5 equal; p 2.7e-7.
* **R3 and R4, LONGER and FINER against MODEL: HELD.** 0 above, 64 below, both; p 1.1e-19.

**Described, not tested** (64 draws, 8,000 lives each; the gap is BEFORE's to the model):

| | mean | less the model, 99% over draws | gap closed | jumps at a strike, cells off (flies from, to) | lives lost of 512,000 |
|---|---|---|---|---|---|
| MODEL | 0.95757 |  | 100.0% | 1.41 (1.41 to 1.42) | 13 |
| CAP | 0.95670 | -0.00087 [-0.00098, -0.00077] | 58.5% | 2.07 (2.07 to 2.08) | 0 |
| BEFORE | 0.95547 | -0.00211 [-0.00229, -0.00193] | 0.0% | 2.95 (2.27 to 3.26) | 0 |
| LONGER | 0.95564 | -0.00194 [-0.00213, -0.00175] | 7.9% | 2.81 (2.27 to 3.19) | 0 |
| FINER | 0.95598 | -0.00159 [-0.00179, -0.00140] | 24.3% | 2.56 (2.11 to 3.24) | 0 |
| COPY | 0.95648 | -0.00110 [-0.00120, -0.00099] | 48.0% | 2.20 (2.11 to 2.26) | 0 |
| DELAYED | 0.95547 | -0.00211 [-0.00491, +0.00069] | -0.1% | 1.85 (1.20 to 2.15) | 1087 |
| DCOPY | 0.95746 | -0.00012 [-0.00016, -0.00007] | 94.4% | 1.51 (1.46 to 1.57) | 0 |
| DTRAINED | 0.95650 | -0.00107 [-0.00122, -0.00092] | 49.2% | 2.18 (1.89 to 2.44) | 0 |

DTRAINED came back unchanged on no draw. It alone jumps at passes, 0.0011 a life.

**Against the expectations:** Q1 WORSE (98): **came**. Q2 BETTER (93): **came**. Q3 WORSE (85): **came**. Q4 WORSE (97): **came**. Q5 BETTER
(96): **came**. R1 HELD (55): **did not come**. R2 HELD (96), R3 HELD (98), R4 HELD (97): **came**. DCOPY closes more than 85 percent (88):
**came**. COPY's mean under the hand rule's by less than 0.0004 (90): **came**, by 0.00022. DCOPY loses no life (55): **came**. DTRAINED jumps
sooner than DELAYED (80): **came**.

**What it says, and what it does not.**
* **The circuit can carry the model's jump, once it has the model's delay and is shown it.** What is left is 0.00012 a life, one tick of feeding
  in 26 lives. It is a real difference and a very small one: 55 of 64 draws are below the model. The delay sits in front of the circuit and
  not in it; the circuit itself still keeps nothing from one tick to the next.
* **As the scene tells it now, it cannot.** COPY ends 0.00022 under the hand rule that jumps the moment the size reads 1, and that rule is
  0.00087 under the model. So 41.5% of the gap is in what the scene tells the fly and not in its training. Section 1's look, on 40,000 lives, had
  put the same distance at 0.0011.
* **Trial and error does not find it.** With the same delay the same training closes half the gap. That is this trainer, not learning in general.
* **Round 36's word for LONGER is withdrawn as a word about flies in general.** Its 31 flies up and 7 down were counted on 4,000 lives that
  all 64 shared. On lives of their own it cannot be told. FINER's word stands, with a smaller share of the gap: 24.3% here, 33.2% there.
* None of it is of the animal. The delay is the model's own, and this fly needs it because the scene stops its two numbers at 1.

**Read after seeing the scores, and not tested:**
* **The jump tick by tick.** At 881 strikes at a fly that never jumps (1,000 other lives, 84,000,001 + 7,919 k; the end of a life cut off 35 more),
  DCOPY says jump on the model's own tick 83.1% of the time and one tick sooner the other 16.9%. It is never later and misses none. Fly by fly it
  agrees at 69.7% to 91.7% of strikes.
  DTRAINED agrees at 6.5%. COPY never does: it is one tick sooner at 57.6% and two at 42.4%. The hand rule is one sooner at 716 strikes, two at 161,
  and on time at 4.
* **The delay alone does much of it.** With nothing learned, 61 of the 64 flies score higher behind the delay than without it; the median over
  all 64 is +0.00146. Four then lose lives, 1,087 between them (draws 17, 46, 53 and 65), and that takes the whole gain back on the mean.
* **The training then goes the wrong way for most.** DTRAINED loses no life, so the four are mended; but it jumps sooner than the same fly with the
  delay alone on 49 of 64 draws and scores lower on 48. 32 of the 64 also came to jump at a pass now and then.

**Added 2026-12-25, after round 38 was read** (`brain/FLY_ESCAPE_OPEN_EYE_WIP.md` section 7): "Trial and error does not find it" stands for this
scene's eye only. With an eye that does not stop at 29 degrees, no delay and nothing shown, the same training from nothing finds most of it: 86.7% of
the gap, jumping at 1.43 cells where the model, with its setting for that eye, goes at 1.22.
