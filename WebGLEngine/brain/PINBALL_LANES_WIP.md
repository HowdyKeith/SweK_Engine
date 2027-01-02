# Pinball, the lit lanes: can a brain complete a row by moving the lights under the ball? (registration)

**Registered 2027-01-02, before any training.** Keith asked for it on 2026-12-26 (step 1 of 4: "a missing light at the top") and took it up on 2027-01-02 ("1, 2, 3, 4, and 5"). The forecasts below are mine, not Keith's.

**Seen before this was written, said plainly:** the table and the hand players were built first (`brain/pinball/pinballLanes.mjs`), because the entry asks that they be committed before any training, and I watched them on 300 scouting balls
(seeds 5000001 to 5000300, used for nothing else): STILL 0.327 rows a ball, FLIPS 0.293, AIMED 0.853, all three 42.4 seconds of play and 3.52 passes through a lane a ball. AIMED lit a new light at every one of its passes, so it cannot do
better with the same passes. I timed three iterations of training (trainer seed 999, thrown away): 2.2 seconds. Nothing else has been trained.

## 1. The table
Round 4's table with four posts near its top, which make three lanes, a light in each. A ball that goes through a lane, up or down, lights it. All three lit is a row: counted, 1,000 points, and the lights go out. The moment a flipper's
button goes down, the lit pattern moves one lane, left button to the left, right button to the right, round the end. One table, for everybody; the plunger at 0.5; a ball ends at 60 seconds of play, as in rounds 1 to 11.

## 2. The players
* **STILL**: round 1's rule for the flippers, on a table whose lights no press moves. What rows come to by themselves.
* **AIMED**: the same hands, and one press when the lane the ball is about to go through is lit already. It is told the ball's path by the law of falling.
* **FLIPS** (described only): the same hands on the real table, the lights moved by whatever presses the ball needs.
* **BRAIN**: round 8's network and trainer (hidden 16 and 16, population 48, sigma 0.1, lr 0.05, 8 fresh balls an iteration, 24 battery balls from base 750,000), seeing the six numbers of rounds 1 to 12 and the three lights, for **300
  iterations**. It is paid the seconds of play, 5 for a light and 20 for a row. Eight brains, trainer seeds 1 to 8; brain 1 twice. The champion is the one paid most on average on the validation balls 890001 to 890200; a tie goes to the lower seed.
* **UNTOLD**: the champion again, each light shown to it as out, whatever it is. What it does without being told.

## 3. The questions (read ONCE, from the committed records)
1,200 fresh balls, 1030001 to 1031200, every player the same ones. For each: the mean over the balls of the difference in rows, tested by flipping the sign of each ball's difference at random, 100,000 times from seed 20270102, two-sided,
alpha 0.01 each, no correction across them. Earlier rounds used a sign test that counts a tie against the claim; rows are small whole numbers and nearly half the balls complete none, so that test could hardly ever say anything here.
* **Q1**, BRAIN against STILL: `THE BRAIN COMPLETES MORE ROWS THAN COME BY THEMSELVES` / `... FEWER ROWS THAN ...` / `THE BRAIN'S ROWS CANNOT BE TOLD FROM THOSE THAT COME BY THEMSELVES`.
* **Q2**, BRAIN against AIMED: `THE BRAIN COMPLETES MORE ROWS THAN THE HAND PLAYER THAT AIMS` / `... FEWER ...` / `THE BRAIN'S ROWS CANNOT BE TOLD FROM THE HAND PLAYER'S THAT AIMS`.
* **Q3**, BRAIN against UNTOLD: `THE BRAIN USES THE LIGHTS IT IS TOLD` / `THE BRAIN DOES BETTER UNTOLD` / `IT CANNOT BE SAID THAT THE BRAIN USES THE LIGHTS`.

Described beside them, not tested: seconds, points, passes a ball, lights a pass and rows per 100 passes of every player; how many balls complete no row; the eight brains' validation means.

## 4. Forecasts
| id | forecast | % |
|---|---|---|
| L0 | brain 1 trained twice is the same to the bit | 97 |
| L1 | Q1 says MORE | 75 |
| L2 | Q2: FEWER 60, CANNOT 15, MORE 25 | (as listed) |
| L3 | Q3 says it uses the lights | 65 |
| L4 | the brain's mean seconds of play are above those of the hands (42.4 on the scouting balls) | 55 |
| L5 | the brain lights a new light at fewer than 9 of 10 passes | 70 |
| L6 | every training takes under 15 minutes, three at a time | 80 |

## 5. What it would and would not mean
MORE in Q1 with a yes in Q3 says that a small network, paid for it, learns to play for a goal that is not staying alive. MORE in Q1 and a no in Q3 says that its rows come of more passes, not of moving the lights. FEWER in Q2 says that knowing
how things fall is still worth more here than 300 iterations. None of it says anything of a real machine, of another table, or of aiming a shot, which is the next step (`pinball-aim`).
