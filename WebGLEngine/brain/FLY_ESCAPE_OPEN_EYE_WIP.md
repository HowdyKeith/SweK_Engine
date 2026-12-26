# Trained from nothing with an eye that does not stop, does the escape circuit find the model's late jump? (registration)

**Registered 2026-12-25, before any fly of this round has been trained, taught, or flown on the round's lives.** The scene's new option, two
throwaway trials (section 1) and a draft of the round's library, command and gate were written first. Escape round 38 of this series, the row
`fly-escape-open-eye`. Keith chose it: let the fly's view of a strike go on growing, train from scratch, and score it against the model.

## 1. What was looked at before this was written
* **Round 37** (`brain/FLY_ESCAPE_COPY_WIP.md` section 7) showed the trained circuit the published Giant Fiber model's jump. It could not copy it:
  the scene holds a mover's size and its looming rate to 1, both read 1 from about 2.1 cells out, and the model jumps at 1.41. No eye stops there. A strike
  fills 29 degrees of the view when the size first reads 1, and it catches at 0.7 cells, where it fills 81.
* **The open eye** (`brain/rl/escapeEnv.mjs`, `open: true`) takes the hold off those two numbers and nothing else. On 600 lives (91,000,001 +
  7,919 k; 45,710 ticks) every number under 1 is the same to the bit, no other number, reward or life differs, and a harmless pass never
  reads over 1. A strike reads a size of 1.0 at 2.25 cells, 1.4 at 1.5 and 2.0 at 1.0, and a rate of 1.8, 3.3 and 5.8.
  **The lives are the same lives**, so a score with the open eye can be set beside one with the held eye.
* **The model's setting** was chosen again by round 14's rule (the highest mean, ties to the first), for a threshold from 0.05 to 4.00 mV at ticks of
  5, 10, 20, 40 and 80 ms, on 4,000 trial lives (mixed, base 1,700,000,000). With the open eye it is **2.3 mV at 20 ms**: 0.95839, jumping at 1.22 cells, no life
  lost. With the held eye it is still 1.2 mV at 10 ms, round 19's: 0.95766 at 1.42.
* **A hand rule** that needs no memory: jump when the size reads this much. On the same trial lives the best is **when the size reads 1.6**: 0.95858 at 1.15 cells, no life
  lost. At 1.7 it loses 96 lives, at 2.0 it loses 1,511. So a circuit without memory can have the model's score with the open eye, and going past it is dear.
* **Shown the jump**, a pilot on one draw outside this round (k = 67; 4,000 lives of 93,000,003 + 7,919 k; the open-eyed model 0.95776 at 1.22 cells): the fly trained
  with the open eye went from 0.95513 at 2.69 cells to 0.95735 at 1.36, and the fly of the same draw trained with the held one from 0.95480 at 2.97 to 0.95752
  at 1.32. No life lost.
* **Trained from nothing**, the same draw: its first try was kept (0.95513 at 2.69 cells), and the finer steps took it to 0.95723 at 1.26 cells, with 3 of 4,000
  lives lost. No held-eyed fly of round 36 jumped so late. A second draw (k = 68) was kept at its second try, 0.95519 at 2.68; its finer steps were not done
  when this was written.

## 2. The flies, and what is done to them
* **The draws**: round 36's 64, k = 1 to 66 without 12 and 42. They were chosen there because the held-eyed rule found a good fly in each, so a draw that
  fails with the open eye counts against the open eye.
* **OPEN1, trained from nothing**: the 42-cell circuit with round 35's rule, recipe and seeds (up to three tries, 4,000 + k, 4,200 + k and 4,400 + k; the first whose
  own return at iteration 149 is 0.935 or more, and if none is, the highest), in the scene with the open eye. No hand-set start.
* **OPEN2, trained on**: from OPEN1 by round 36's finer steps (step 0.07, rate 0.0125, 150 iterations, the point chosen on the trainer's own 1,000 lives, the fly
  itself kept when nothing beats it, seed 20,000 + the try's), with the open eye.
* **HELD1 and HELD2**: the same draws with the held eye, from their committed weights: round 35's kept flies, and round 36's trained on in the same finer steps.
* **SHOWN**: OPEN1 shown the open-eyed model's jump by round 37's teaching to the letter (1,500 lives, mixed, base 1,750,000,000; 8 times through; the last point kept),
  with no delay.
* **MODEL** has the held eye and 1.2 mV at 10 ms; **MODELOPEN** the open eye and 2.3 mV at 20 ms; **RULE** jumps when the size reads 1.6, with the open eye.
* These are the eight ways. All are flown on each draw's lives.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided; the checks first)
**Each draw has 8,000 lives of its own**, mixedLives(1,600,000,000 + 10,000 k, 8,000), the same for every way; none is a trial life, a lesson or one of round 37's. A draw
gives one difference; the exact sign test is over the 64 draws, ties left out.
* **Q1, OPEN2 against HELD2, the score.** `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT ESCAPES BETTER THAN WITH ONE THAT DOES` /
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT ESCAPES WORSE THAN WITH ONE THAT DOES` /
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT CANNOT BE TOLD APART FROM THE ONE TRAINED WITH AN EYE THAT DOES`.
* **Q2, OPEN2 against MODELOPEN, the score.** `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT ESCAPES BETTER THAN THE MODEL` /
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT ESCAPES WORSE THAN THE MODEL` /
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT CANNOT BE TOLD APART FROM THE MODEL`.
* **Q3, OPEN2 against HELD2, the distance of a jump at a strike** (more cells is sooner; a fly that never jumps at one is a tie).
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT JUMPS SOONER THAN WITH ONE THAT DOES` /
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT JUMPS LATER THAN WITH ONE THAT DOES` /
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT CANNOT BE TOLD APART ON WHEN IT JUMPS`.
* **Q4, SHOWN against MODELOPEN, the score.** `WITH AN EYE THAT DOES NOT STOP, THE CIRCUIT SHOWN THE JUMP ESCAPES BETTER THAN THE MODEL` /
  `WITH AN EYE THAT DOES NOT STOP, THE CIRCUIT SHOWN THE JUMP ESCAPES WORSE THAN THE MODEL` /
  `WITH AN EYE THAT DOES NOT STOP, THE CIRCUIT SHOWN THE JUMP CANNOT BE TOLD APART FROM THE MODEL`.
* **Q5, MODELOPEN against MODEL, the score.** `WITH AN EYE THAT DOES NOT STOP, THE MODEL ESCAPES BETTER THAN WITH ONE THAT DOES` /
  `WITH AN EYE THAT DOES NOT STOP, THE MODEL ESCAPES WORSE THAN WITH ONE THAT DOES` /
  `WITH AN EYE THAT DOES NOT STOP, THE MODEL CANNOT BE TOLD APART FROM ITSELF WITH ONE THAT DOES`.
* Five tests at 0.01 each, no correction across them.
* **The checks**: rounds 35's and 36's files as committed; every try the rule asks for and no other, every finer training and every draw once and whole; the weights by
  their hashes, 454 finite numbers; the registered seeds, recipes, settings, lessons and lives; draw 1 done a second time (its first try, its finer steps and its
  flights) the same to the bit.
* **Described, not tested**: each way's mean, its mean difference from the open-eyed model with a 99% interval over draws, the share it closes of the gap from HELD1 to
  that model, the distance it jumps at, lives lost, jumps at passes; how many tries were begun and how many were low.

## 4. Expectations, written before any fly of the round
* Q1 BETTER 95, CANNOT 4, WORSE 1. Q2 WORSE 92, CANNOT 6, BETTER 2. Q3 LATER 97, CANNOT 2, SOONER 1. Q4 WORSE 90, CANNOT 9, BETTER 1. Q5 BETTER 97, CANNOT 3.
* Described: OPEN2 closes more than half the gap from HELD1 to MODELOPEN (80), and jumps at under 1.7 cells on the mean (75). OPEN1 is above HELD1 on the mean (70). SHOWN closes
  more than 80 percent (80) and loses fewer lives than OPEN2 (75). RULE is above MODELOPEN on the mean (75). OPEN2 loses more lives than HELD2 (85).
* With the held eye 16 of the 64 first tries were low. With the open one 8 to 26 (85).

## 5. What it would and would not mean
* **Q1 BETTER with Q3 LATER** would say that a good part of what the trained flies lacked was in what the scene told them and not in the training. It would put rounds 34 to
  37 in their place: they measured training with an eye that stops.
* **Q2 WORSE** is expected and says little by itself: with 8,000 lives a draw the test tells a tenth of a feeding tick a life. How much of the gap is closed is the thing to read.
* **Q1 CANNOT or WORSE** would say that the trainer does not use what it is newly told, though the pilot's one draw did.
* **Q5** is about a setting chosen for each eye on the same trial lives. It is not about the animal's giant fibre, whose inputs are not this scene's two numbers.
* The held eye was a choice made here when the scene was built (2026-11-14), and so is the open one: the size goes on to where the strike catches, without the loss of
  detail or the saturation a real eye has. It is nearer to an eye than one that stops at 29 degrees, and not the same as one.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapeOpenEye.mjs run [--jobs N]` writes `brain/flyEscapeOpenEyeRound.jsonl`: 64 draws, each with one to three tries of about two and a half minutes, one
finer training of about six, then the teaching and the flights; three rechecks; about 11 core-hours. It prints no score, no return and no draw's number of tries. The file is committed whole before it is
read. Partial copies may be committed on the way, unread, to be safe from a restart, and are said so. Then `... read`. A resumed run is said in the result. The verdict will be
section 7, "The result".

## 7. The result (read once, 2026-12-25, from `brain/flyEscapeOpenEyeRound.jsonl` as committed unread at 025107522; sha256 13fa54816f20...)
The checks held: rounds 35's and 36's files as committed; 64 draws, each with the tries the rule asks for, trained on, shown the jump and flown eight
ways on lives of its own; draw 1's first try, finer training and flights done twice the same. The run was stopped once, by a restart of the machine
after 101 of its 212 records, and resumed, doing only what was missing. Four partial copies were committed on the way, unread, to be safe from a
restart.

* **Q1, OPEN2 against HELD2**: 64 above, 0 below; exact two-sided p 1.1e-19.
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT ESCAPES BETTER THAN WITH ONE THAT DOES`
* **Q2, OPEN2 against MODELOPEN**: 8 above, 56 below; p 5.6e-10.
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT ESCAPES WORSE THAN THE MODEL`
* **Q3, OPEN2 against HELD2, the distance of a jump**: 0 above, 64 below; p 1.1e-19.
  `WITH AN EYE THAT DOES NOT STOP, THE TRAINED CIRCUIT JUMPS LATER THAN WITH ONE THAT DOES`
* **Q4, SHOWN against MODELOPEN**: 6 above, 58 below; p 9.0e-12.
  `WITH AN EYE THAT DOES NOT STOP, THE CIRCUIT SHOWN THE JUMP ESCAPES WORSE THAN THE MODEL`
* **Q5, MODELOPEN against MODEL**: 63 above, 1 below; p 7.0e-18.
  `WITH AN EYE THAT DOES NOT STOP, THE MODEL ESCAPES BETTER THAN WITH ONE THAT DOES`

**Described, not tested** (64 draws, 8,000 lives each; the gap is HELD1's to the open-eyed model):

| | mean | less the open-eyed model, 99% over draws | gap closed | jumps at a strike, cells off (flies from, to) | lives lost of 512,000 |
|---|---|---|---|---|---|
| MODEL | 0.95758 | -0.00034 [-0.00039, -0.00029] | 86.5% | 1.41 (1.41 to 1.42) | 14 |
| HELD1 | 0.95540 | -0.00251 [-0.00269, -0.00234] | 0.0% | 2.95 (2.27 to 3.25) | 0 |
| HELD2 | 0.95600 | -0.00192 [-0.00210, -0.00173] | 23.7% | 2.56 (2.11 to 3.24) | 0 |
| MODELOPEN | 0.95792 | | 100.0% | 1.22 (1.22 to 1.22) | 7 |
| OPEN1 | 0.95624 | -0.00168 [-0.00194, -0.00141] | 33.3% | 2.42 (1.17 to 2.87) | 26 |
| OPEN2 | 0.95758 | -0.00033 [-0.00045, -0.00022] | 86.7% | 1.43 (1.13 to 2.14) | 70 |
| SHOWN | 0.95769 | -0.00022 [-0.00028, -0.00017] | 91.1% | 1.40 (1.32 to 1.63) | 0 |
| RULE | 0.95806 | +0.00014 [+0.00010, +0.00018] | 105.6% | 1.14 (1.14 to 1.15) | 0 |

Tries begun 64, 15, 2; of them low 15, 2, 0; draws with none at the cut 0; the finer steps gave back the same fly on 4. No way ever jumps at a pass.

**Against the expectations**, all thirteen: Q1 BETTER (95): **came**. Q2 WORSE (92): **came**. Q3 LATER (97): **came**. Q4 WORSE (90): **came**. Q5
BETTER (97): **came**. OPEN2 closes more than half the gap (80): **came**. OPEN2 jumps at under 1.7 cells on the mean (75): **came**. OPEN1 above
HELD1 on the mean (70): **came**. SHOWN closes more than 80 percent (80): **came**. SHOWN loses fewer lives than OPEN2 (75): **came**. RULE above
MODELOPEN on the mean (75): **came**. OPEN2 loses more lives than HELD2 (85): **came**. 8 to 26 low first tries (85): **came**.

**What it says, and what it does not.**
* **Most of what the trained flies lacked was in what the scene told them.** The circuit, the trainer, the draws, the strikes and the lives are the
  same; only two of the numbers a fly is told differ. With the eye that stops the trained flies close 23.7% of the gap, with the one that does not
  86.7%, with no delay and nothing shown to them. They wait until 1.43 cells where the others go at 2.56.
* **Not all of it.** 56 of the 64 are still under the model, by 0.00033 a life on the mean, one tick of feeding in 9 lives.
* **Rounds 34 to 37 measured training with an eye that stops at 29 degrees.** Their words stand as words about that scene. What they say of the
  trainer does not carry over: it was the scene that kept the late jump from it.
* **The finer steps are needed.** The first trainings alone close 33.3% and go at 2.42 cells.
* **Being shown the jump comes out a little ahead, and safer**: 91.1% of the gap and no life lost in 512,000. The two were not asked against each
  other.
* **The published model is a yardstick here and not the best there is.** The hand rule, jump when the size reads 1.6, ends 0.00014 above it and loses
  no life. The model was fitted to a fly's giant fiber and not to this scene.
* The open eye is nearer to an eye than one that stops at 29 degrees, and not the same as one (section 5). None of it is of the animal.

**Read after seeing the scores, and not tested:**
* **The jump tick by tick.** At 887 strikes at a fly that never jumps (1,000 other lives, 95,000,001 + 7,919 k; the end of a life cut off 33 more),
  OPEN2 says jump on the model's own tick 52.9% of the time, one tick sooner 33.9% and one later 9.9%; the other 3.4% are two or three off. SHOWN is
  on it 71.8% of the time and one sooner 28.1%. OPEN1 is on it 12.1% of the time and two or three sooner 77.9%. None of the three misses a strike.
* **Every life lost is lost by a fly that waits past 1.25 cells.** On the mean of a draw 22 of the 64 trained flies do; 14 of them lose the 70 lives,
  12 at most. The other 42 lose none.
* **With this eye the trained flies score what the model scores with the other**: 32 above it, 31 below, 1 equal. The flies trained with the held eye
  are under it on all 64 draws.
* **A bad beginning is bad with either eye.** The 15 draws whose first training ended low here are 15 of the 16 that ended low with the held eye; draw 6
  alone came good.
* **Added after round 39** (brain/FLY_ESCAPE_SPEEDS_WIP.md, section 7): the late jump OPEN2 found here holds at the speeds it was trained on. Strikes at 0.15
  cells a tick catch it 69.85% of the time, and the flies with the eye that stops never.
