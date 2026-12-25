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
