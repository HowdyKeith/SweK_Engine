# Escape round 40: trained at every speed, and practice after the lesson (registered 2027-01-01, before any fly of it was trained)

The library, command and gate were written in a session of 2026-12-25 and saved unfinished (commit 59247d992); nothing of the round was run. This registration is written by
another session, which ran that gate, read its pilots (section 5) and changed none of its arithmetic. Library `tools/ship/flyEscapeEvery.mjs`, command `tools/ship/takeFlyEscapeEvery.mjs`, gate
`tools/ship/flyEscapeEvery-selfcheck.mjs`, results `brain/flyEscapeEveryRound.jsonl`.

## 1. What is asked
Round 39 flew round 38's flies at strikes slower and faster than the 0.4 to 0.7 cells a tick they learned on. The trained one (OPEN2) lost 69.85 percent of the strikes at 0.15 and nearly none at 1.2; the published
model the other way about. Is the slow weakness the training's range, or the circuit's limit? And round 38's flies that were shown the model's jump lose no life at the old speeds or slower and score a little under
the model: does trial and error after the lesson better them, and does it bring the slow weakness with it?

## 2. The two trainings, on round 38's 64 draws (k = 1 to 66 without 12 and 42)
* **WIDE**: from nothing, by round 38's recipe, seeds and open eye, with every mover's speed drawn from 0.15 to 1.2 cells a tick. The start-again rule is unchanged: a try whose own return at iteration 149 is
  under 0.935 is low and the next seed is tried, three tries at most; the first that is not low is kept, or the highest of three low ones. That is WIDE1. It is then trained on in round 36's finer steps, seed 20,000
  more than the try's, at the same wide speeds; the fly itself is kept if nothing beats it on its own returns. That is WIDE2.
* **PRACTISED**: round 38's SHOWN fly of the draw, trained on in the same finer steps with the same seed that round's OPEN2 had, at the old speeds.

## 3. The flights
Each draw has 8,000 lives of its own, mixedLives(1,950,000,000 + 10,000 k, 8,000), none of them a life of rounds 37 to 39 or a trial life: 3,000 at every speed (0.15 to 1.2 cells a tick), 3,000 at the old speeds
(0.4 to 0.7), 1,000 at 0.15 alone and 1,000 at 1.2 alone. Nine ways: HELD2, MODELOPEN, OPEN2 and SHOWN as committed; WIDE1, WIDE2 and PRACTISED; MODELWIDE, the model set for every speed; and RULEWIDE, the
hand rule "jump when the rate reads 2.5".

The two settings were chosen on 4,000 trial lives at every speed, mixed, base 1,900,000,000, before this was written: the model at **1.5 mV at 40 ms** (0.95827); the rate rule at 2.5 (0.95827); the best rule that
goes by size, 1.05, came under both (0.95806) and is not flown.

## 4. The questions
The exact sign test is over the 64 draws, ties left out, two-sided. Ten tests at 0.01 each, no correction across them.

| | weighed | the words |
|---|---|---|
| Q1 | WIDE2 against OPEN2, every speed, the score | `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES BETTER THAN THE ONE TRAINED AT THE OLD ONES`; `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES WORSE THAN THE ONE TRAINED AT THE OLD ONES`; `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE TRAINED AT THE OLD ONES` |
| Q2 | WIDE2 against OPEN2, 0.15, lives lost | `AT SLOW STRIKES THE CIRCUIT TRAINED AT EVERY SPEED LOSES FEWER LIVES THAN THE ONE TRAINED AT THE OLD ONES`; `AT SLOW STRIKES THE CIRCUIT TRAINED AT EVERY SPEED LOSES MORE LIVES THAN THE ONE TRAINED AT THE OLD ONES`; `AT SLOW STRIKES THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE TRAINED AT THE OLD ONES` |
| Q3 | WIDE2 against OPEN2, the old speeds, the score | `AT THE OLD SPEEDS THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES BETTER THAN THE ONE TRAINED AT THEM`; `AT THE OLD SPEEDS THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES WORSE THAN THE ONE TRAINED AT THEM`; `AT THE OLD SPEEDS THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE TRAINED AT THEM` |
| Q4 | WIDE2 against HELD2, every speed, the score | `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES BETTER THAN THE ONE WHOSE EYE STOPS`; `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES WORSE THAN THE ONE WHOSE EYE STOPS`; `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE ONE WHOSE EYE STOPS` |
| Q5 | WIDE2 against MODELWIDE, every speed, the score | `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES BETTER THAN THE MODEL SET FOR THEM`; `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED ESCAPES WORSE THAN THE MODEL SET FOR THEM`; `AT EVERY SPEED THE CIRCUIT TRAINED AT EVERY SPEED CANNOT BE TOLD APART FROM THE MODEL SET FOR THEM` |
| P1 | PRACTISED against SHOWN, the old speeds, the score | `THE CIRCUIT THAT PRACTISED AFTER THE LESSON ESCAPES BETTER THAN BEFORE IT PRACTISED`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON ESCAPES WORSE THAN BEFORE IT PRACTISED`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON CANNOT BE TOLD APART FROM ITSELF BEFORE IT PRACTISED` |
| P2 | PRACTISED against OPEN2, the old speeds, the score | `THE CIRCUIT THAT PRACTISED AFTER THE LESSON ESCAPES BETTER THAN THE ONE THAT PRACTISED WITHOUT IT`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON ESCAPES WORSE THAN THE ONE THAT PRACTISED WITHOUT IT`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON CANNOT BE TOLD APART FROM THE ONE THAT PRACTISED WITHOUT IT` |
| P3 | PRACTISED against MODELOPEN, the old speeds, the score | `THE CIRCUIT THAT PRACTISED AFTER THE LESSON ESCAPES BETTER THAN THE MODEL`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON ESCAPES WORSE THAN THE MODEL`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON CANNOT BE TOLD APART FROM THE MODEL` |
| P4 | PRACTISED against SHOWN, 0.15, lives lost | `AT SLOW STRIKES THE CIRCUIT THAT PRACTISED AFTER THE LESSON LOSES FEWER LIVES THAN BEFORE IT PRACTISED`; `AT SLOW STRIKES THE CIRCUIT THAT PRACTISED AFTER THE LESSON LOSES MORE LIVES THAN BEFORE IT PRACTISED`; `AT SLOW STRIKES THE CIRCUIT THAT PRACTISED AFTER THE LESSON CANNOT BE TOLD APART FROM ITSELF BEFORE IT PRACTISED` |
| P5 | PRACTISED against SHOWN, the old speeds, the distance of a jump at a strike | `THE CIRCUIT THAT PRACTISED AFTER THE LESSON JUMPS SOONER THAN BEFORE`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON JUMPS LATER THAN BEFORE`; `THE CIRCUIT THAT PRACTISED AFTER THE LESSON CANNOT BE TOLD APART ON WHEN IT JUMPS` |

The checks: rounds 35's, 36's and 38's files as committed; every draw with the tries the rule asks for and no other, its finer training, practice and flights, each once and as registered; every weight finite and
with its hash; and draw 1 done a second time, all four jobs, the same. If one fails nothing is weighed. The results file is committed before it is read; partial copies may be committed on the way, unread, so that
a restart costs little. The run goes on from what the file holds.

## 5. What was known when this was written
Rounds 38, 39 and 41 whole. Pilots outside the round, draws 67 to 69, on 1,500 other lives: 67 kept its first try and after the finer steps scored 0.95779 at every speed (the model set for them 0.95621, the rate
rule 0.95744) and lost 9 lives at 0.15, where before the finer steps it lost none; 68's first try was low; 69's first try never jumped, and its second scored 0.95859 and lost none. No pilot of the practice was
finished. Of the 64 draws themselves nothing at these speeds is known.

## 6. What is expected (percent)
* Q1 BETTER 92, CANNOT 6, WORSE 2. Q2 FEWER 92, CANNOT 5, MORE 3. Q3 WORSE 60, CANNOT 25, BETTER 15. Q4 BETTER 88, CANNOT 8, WORSE 4. Q5 BETTER 88, CANNOT 8, WORSE 4.
* P1 BETTER 60, CANNOT 28, WORSE 12. P2 BETTER 65, CANNOT 27, WORSE 8. P3 WORSE 45, CANNOT 35, BETTER 20. P4 MORE 80, CANNOT 19, FEWER 1. P5 LATER 60, CANNOT 20, SOONER 20.
* Described: WIDE2 loses fewer than 1 in 50 of the strikes at 0.15 (70); WIDE2 loses fewer than 1 in 200 at 1.2 (85); WIDE2 above RULEWIDE on the mean score at every speed (60); PRACTISED loses more than 1 in
  10 at 0.15 (55); 10 to 26 first tries are low (80); at most one draw ends with no try at 0.935 (80).
A word that does not come is said so.
