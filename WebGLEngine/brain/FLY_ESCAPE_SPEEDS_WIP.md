# At strikes slower and faster than the ones they learned on, which flies still get away? (registration)

**Registered 2026-12-25, before any fly has been flown on this round's lives.** The scene's new option, throwaway flights (section 1) and a draft of
the round's library, command and gate were written first. Escape round 39 of this series, the row `fly-escape-speeds`. Keith chose it: send faster
and slower strikes and see who still jumps in time. **Nothing is trained.**

## 1. What was looked at before this was written
* Every escape round so far drew a mover's speed from 0.4 to 0.7 cells a tick. The flies learned there, and the model's threshold and the hand rule's
  size were chosen there.
* **The option** (`brain/rl/escapeEnv.mjs`, `speeds: [least, most]`) changes the range the speed is drawn from and nothing else. Asked for 0.4 to 0.7 by
  name, 600 lives (97,000,003 + 7,919 k; 48,260 ticks) are the same to the bit as without it. The first mover of a life comes at the same tick, from
  the same place and of the same kind at every speed.
* **The four speeds** are 0.15, 0.3, 0.6 and 1.2 cells a tick. The published Giant Fiber model was fitted to disks approaching at r/v of 80, 40, 20 and
  10 ms (`brain/flyGfLoomModel.mjs`). A mover here is 0.6 cells in radius, so at the open-eyed model's tick of 20 ms those are these four speeds. The
  range the flies learned on is 30 to 17 ms.
* **Throwaway flights** of flies outside this round: round 38's two pilot draws, k = 67 and 68, and round 35's flies of the same draws, 1,000 lives
  (96,000,001 + 7,919 k) at each speed. The share of the strikes met that caught the fly:

| | 0.15 | 0.3 | 0.6 | 1.2 |
|---|---|---|---|---|
| trained from nothing with the open eye (67, 68) | 0, 0 | 0, 0 | 0, 0 | 0, 0 |
| and then the finer steps (67 only) | 95.0% | 5.9% | 0 | 0 |
| shown the open-eyed model's jump (67, 68) | 0, 0 | 0, 0 | 0, 0 | 25.0%, 27.2% |
| trained from nothing with the held eye (67, 68) | 0, 0 | 0, 0 | 0, 0 | 0, 0 |
| the open-eyed model | 0 | 0 | 0 | 66.4% |
| the held-eyed model | 0 | 0 | 0 | 100% |
| the hand rule, jump when the size reads 1.6 | 0 | 0 | 0 | 39.4% |

  The first, the second and the last three rows were flown at 0.85, 1.0, 1.5 and 2.0 too: both models and the hand rule lose strikes from 0.85 on.
* **Why, on those flies.** Each was asked for its jump at every size with the looming rate held still. The finer fly of draw 67 never jumps while the rate
  reads 2 or less, and jumps at any size when it reads 3 or more: it goes by the rate alone. The two shown flies go by the size, at about 1.4 to 1.5 for
  most rates. A strike's rate reads 3 at 2.50 cells when it comes at 1.2, at 1.83 at 0.6 and at 0.84 at 0.15, and it catches at 0.7.

## 2. The flies
* **The draws** are round 38's 64, k = 1 to 66 without 12 and 42. The flies are its eight ways, from the weights committed with rounds 35, 36 and 38 and with
  round 38's settings. Nothing is trained, taught or chosen here.
* With the open eye: **OPEN1**, trained from nothing; **OPEN2**, the same fly after the finer steps, "the trained circuit" below; **SHOWN**, OPEN1 shown the
  open-eyed model's jump; **MODELOPEN**, the published model at 2.3 mV and 20 ms, "the model" below; **RULE**, jump when the size reads 1.6.
* With the held eye, which stops at 29 degrees: **HELD1** and **HELD2**, trained the same two ways; **MODEL**, the published model at 1.2 mV and 10 ms.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided; the checks first)
**Each draw has 2,000 lives of its own at each speed**: mixedLives(1,800,000,000 + 10,000 k, 8,000), the first 2,000 at 0.15, the next at 0.3, then at 0.6 and at
1.2, the same for every way; none is a life of round 37 or 38, a lesson, a trial life or one of section 1's flights. In a life every mover goes at that one speed. What is weighed is **the
lives lost of the 2,000**, or the distance of a jump. A draw gives one difference; the exact sign test is over the 64 draws, ties left out, and two flies that
lose no life are a tie. Fast is 1.2, slow is 0.15.
* **Q1, fast, OPEN2 against MODELOPEN.** `AT FAST STRIKES THE TRAINED CIRCUIT LOSES FEWER LIVES THAN THE MODEL` /
  `AT FAST STRIKES THE TRAINED CIRCUIT LOSES MORE LIVES THAN THE MODEL` / `AT FAST STRIKES THE TRAINED CIRCUIT CANNOT BE TOLD APART FROM THE MODEL`.
* **Q2, slow, OPEN2 against MODELOPEN.** `AT SLOW STRIKES THE TRAINED CIRCUIT LOSES FEWER LIVES THAN THE MODEL` /
  `AT SLOW STRIKES THE TRAINED CIRCUIT LOSES MORE LIVES THAN THE MODEL` / `AT SLOW STRIKES THE TRAINED CIRCUIT CANNOT BE TOLD APART FROM THE MODEL`.
* **Q3, fast, SHOWN against OPEN2.** `AT FAST STRIKES THE CIRCUIT SHOWN THE JUMP LOSES FEWER LIVES THAN THE TRAINED ONE` /
  `AT FAST STRIKES THE CIRCUIT SHOWN THE JUMP LOSES MORE LIVES THAN THE TRAINED ONE` /
  `AT FAST STRIKES THE CIRCUIT SHOWN THE JUMP CANNOT BE TOLD APART FROM THE TRAINED ONE`.
* **Q4, slow, SHOWN against OPEN2.** `AT SLOW STRIKES THE CIRCUIT SHOWN THE JUMP LOSES FEWER LIVES THAN THE TRAINED ONE` /
  `AT SLOW STRIKES THE CIRCUIT SHOWN THE JUMP LOSES MORE LIVES THAN THE TRAINED ONE` /
  `AT SLOW STRIKES THE CIRCUIT SHOWN THE JUMP CANNOT BE TOLD APART FROM THE TRAINED ONE`.
* **Q5, slow, OPEN2 against OPEN1.** `AT SLOW STRIKES THE TRAINED CIRCUIT LOSES FEWER LIVES THAN BEFORE ITS FINER STEPS` /
  `AT SLOW STRIKES THE TRAINED CIRCUIT LOSES MORE LIVES THAN BEFORE ITS FINER STEPS` /
  `AT SLOW STRIKES THE TRAINED CIRCUIT CANNOT BE TOLD APART FROM ITSELF BEFORE ITS FINER STEPS`.
* **Q6, OPEN2 at 1.2 against OPEN2 at 0.6, the distance of a jump at a strike** (more cells is sooner; a fly that never jumps at one is a tie).
  `AT FAST STRIKES THE TRAINED CIRCUIT JUMPS SOONER THAN AT THE ONES IT LEARNED ON` /
  `AT FAST STRIKES THE TRAINED CIRCUIT JUMPS LATER THAN AT THE ONES IT LEARNED ON` /
  `AT FAST STRIKES THE TRAINED CIRCUIT CANNOT BE TOLD APART ON WHEN IT JUMPS`.
* Six tests at 0.01 each, no correction across them.
* **The checks**: rounds 35's, 36's and 38's files as committed; every draw once and whole; its flies by their weights' hashes; the registered settings, speeds and
  lives; draw 1 done a second time the same to the bit.
* **Described, not tested**, for each way at each speed: lives lost of the 128,000, the share of the strikes met that caught it, how many of the 64 draws lost a life,
  the distance it jumps at, the score, jumps at passes.

## 4. Expectations, written before any flight of the round
* Q1 FEWER 97, CANNOT 2, MORE 1. Q2 MORE 92, CANNOT 7, FEWER 1. Q3 MORE 95, CANNOT 4, FEWER 1. Q4 FEWER 92, CANNOT 7, MORE 1. Q5 MORE 88, CANNOT 11, FEWER 1.
  Q6 SOONER 95, LATER 3, CANNOT 2.
* Described: slow strikes catch OPEN2 at 10 to 80 percent of those it meets (75), and more than half of its 64 draws lose a life there (75). Fast strikes
  catch the open-eyed model at more than half (97), SHOWN at 15 to 40 percent (85) and the hand rule at 35 to 45 (95). HELD1 and HELD2 are caught by fewer
  than 1 strike in 1,000 at every speed (85). At 0.6 no way is caught by more than 1 in 1,000 (90).

## 5. What it would and would not mean
* **Q1 FEWER with Q2 MORE** would say that each of the two has a side it was not set for. The trained circuit goes by how fast the view of a strike grows, which
  tells how near it is only while strikes come at the speeds it learned on. The model and the hand rule go by how big it has grown, which is one distance at any
  speed, and at a fast strike that distance is too late.
* **Q5 MORE** would say that the finer steps, which brought the late jump round 38 found, bought it with a cue that holds on one range of speeds.
* The flies were trained, and the model and the hand rule set, on the same range. None has met these speeds, so the comparison is even. It does not say that training
  cannot make a fly that copes with all four: none was trained on them.
* **The scene looks once a tick.** At 1.2 cells a tick a strike covers its last 1.9 cells in one look or two, so a fly that waits for a size is caught when the strike goes from
  short of that size to the catch between two looks. An animal has no ticks. It has a delay between seeing and leaving, which costs the same way.
* None of it is of the animal's giant fibre, whose inputs are not this scene's two numbers.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapeSpeeds.mjs run [--jobs N]` writes `brain/flyEscapeSpeedsRound.jsonl`: 64 draws, each flown eight ways on its 8,000 lives, and draw 1 a
second time; about three quarters of a core-hour, no training. It prints no score and no count. The file is committed whole before it is read. Then `... read`. A
resumed run is said in the result. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-25, from `brain/flyEscapeSpeedsRound.jsonl` as committed unread at 4678edf02; sha256 884bd7da66e5...)
The checks held: rounds 35's, 36's and 38's files as committed; 64 draws, each flown eight ways at four speeds on lives of its own; draw 1 done twice the
same. The run went through in one piece, in half an hour.

* **Q1, at 1.2, OPEN2 against MODELOPEN, lives lost**: fewer on 64, more on 0; exact two-sided p 1.1e-19.
  `AT FAST STRIKES THE TRAINED CIRCUIT LOSES FEWER LIVES THAN THE MODEL`
* **Q2, at 0.15, OPEN2 against MODELOPEN, lives lost**: fewer on 0, more on 63, equal on 1; p 2.2e-19.
  `AT SLOW STRIKES THE TRAINED CIRCUIT LOSES MORE LIVES THAN THE MODEL`
* **Q3, at 1.2, SHOWN against OPEN2, lives lost**: fewer on 2, more on 59, equal on 3; p 1.6e-15.
  `AT FAST STRIKES THE CIRCUIT SHOWN THE JUMP LOSES MORE LIVES THAN THE TRAINED ONE`
* **Q4, at 0.15, SHOWN against OPEN2, lives lost**: fewer on 63, more on 0, equal on 1; p 2.2e-19.
  `AT SLOW STRIKES THE CIRCUIT SHOWN THE JUMP LOSES FEWER LIVES THAN THE TRAINED ONE`
* **Q5, at 0.15, OPEN2 against OPEN1, lives lost**: fewer on 2, more on 57, equal on 5; p 6.1e-15.
  `AT SLOW STRIKES THE TRAINED CIRCUIT LOSES MORE LIVES THAN BEFORE ITS FINER STEPS`
* **Q6, OPEN2 at 1.2 against itself at 0.6, the distance of a jump**: sooner on 64, later on 0; p 1.1e-19.
  `AT FAST STRIKES THE TRAINED CIRCUIT JUMPS SOONER THAN AT THE ONES IT LEARNED ON`

**Described, not tested**: lives lost, of the strikes met (the share), and how many cells off a strike is when the fly jumps.

| | at 0.15 | at 0.3 | at 0.6 (as learned) | at 1.2 |
|---|---|---|---|---|
| MODEL | 0 of 68942 (0.00%), 2.29 | 0 of 144439 (0.00%), 1.99 | 0 of 256719 (0.00%), 1.30 | 125352 of 125352 (100.00%), never |
| HELD1 | 0 of 67629 (0.00%), 1.86 | 0 of 147294 (0.00%), 2.47 | 0 of 267987 (0.00%), 3.02 | 0 of 419553 (0.00%), 3.40 |
| HELD2 | 0 of 67470 (0.00%), 1.77 | 0 of 146690 (0.00%), 2.38 | 0 of 265068 (0.00%), 2.57 | 0 of 412175 (0.00%), 2.51 |
| MODELOPEN | 0 of 67318 (0.00%), 1.63 | 0 of 140907 (0.00%), 1.48 | 0 of 255824 (0.00%), 1.17 | 116774 of 172286 (67.78%), 0.91 |
| OPEN1 | 8107 of 66866 (12.12%), 1.29 | 599 of 142923 (0.42%), 1.83 | 0 of 264476 (0.00%), 2.52 | 204 of 419498 (0.05%), 3.34 |
| OPEN2 | 45225 of 64747 (69.85%), 0.76 | 2333 of 136855 (1.70%), 1.06 | 0 of 257308 (0.00%), 1.50 | 999 of 405592 (0.25%), 1.94 |
| SHOWN | 0 of 67226 (0.00%), 1.36 | 0 of 140558 (0.00%), 1.46 | 0 of 256891 (0.00%), 1.38 | 44868 of 331796 (13.52%), 1.25 |
| RULE | 0 of 67295 (0.00%), 1.34 | 0 of 139474 (0.00%), 1.27 | 0 of 255456 (0.00%), 1.12 | 94015 of 239741 (39.22%), 1.08 |

**Against the expectations**, all thirteen: Q1 FEWER (97): **came**. Q2 MORE (92): **came**. Q3 MORE (95): **came**. Q4 FEWER (92): **came**. Q5 MORE (88):
**came**. Q6 SOONER (95): **came**. Slow strikes catch OPEN2 at 10 to 80 percent (75): **came**. More than half of its draws lose a life there (75): **came**.
Fast strikes catch the open-eyed model at more than half (97): **came**. Fast strikes catch SHOWN at 15 to 40 percent (85): **did not come**. Fast strikes
catch the hand rule at 35 to 45 percent (95): **came**. HELD1 and HELD2 under 1 in 1,000 at every speed (85): **came**. At 0.6 no way over 1 in 1,000 (90):
**came**. Fast strikes catch SHOWN at 13.52 percent, just under what was written.

**What it says, and what it does not.**
* **The trained circuit and the model each fail where the other holds.** The trained one goes by how fast a strike grows: the faster it comes, the sooner it
  jumps (0.76 cells at 0.15, 1.94 at 1.2), and what creeps up is on it before it grows fast enough. The model goes by how big a strike has grown, which at
  1.2 is too late.
* **Its late jump holds only at the speeds it learned.** The finer steps that brought it in round 38 took the lives lost at 0.15 from 12.12% of strikes to
  69.85%. Nothing in the training asked for more: no strike there came so slowly.
* **Being shown the model's jump gave a fly that nothing slow catches**, and that a fast strike catches a fifth as often as the model it copied.
* None of these flies was trained at the other speeds, so this is not a limit of the circuit or of the trainer. None of it is of the animal.

**Read after seeing the scores, and not tested:**
* **The flies with the eye that stops at 29 degrees lost no life at any speed**: none of the 1793866 strikes the 128 of them met. They jump at 1.77 cells
  or more on the mean, sooner than OPEN2 at every speed. At the speeds all of them learned on that costs them feeding (round 38). At 1.2 HELD2 scores best of
  the eight ways, 0.92257, and OPEN2 next, 0.92085. For the trained flies the late jump round 38 found pays only while strikes keep to the speeds they learned.
* **Of the 64 trained open-eyed flies one lost no life at any of the four speeds** (draw 11), of the 64 shown the jump 5.
* While the run was going, and after the registration was pushed, a trial of the game page (brain/flyCatchGame.mjs) showed draw 36's trained fly caught 4 times
  of 4 at 0.15 and never in 23 faster tries. Nothing here was changed for it.
