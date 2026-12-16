# Pinball round 6: does the brain carry over to tables it was never trained on? (registration)

**Registered 2026-12-16, before any code of this round exists.** Keith asked whether our pinball brain could "try and play any
table", and chose this transfer test together with round 7 (`brain/PINBALL7_WIP.md`, the image input).

**Seen before this was written:** round 5 (`brain/PINBALL5_WIP.md` section 8). On round 4's table with the launch at 0.5, TIME
brain 1 (trained for seconds of play alone) could not be told apart from SCRIPTED on time (218 balls to 240, 142 equal) and
scored more points (1,701 a ball to 1,001). Round 4 played brain 7, trained on round 2's table, on round 4's table, which
differs by one wall; nothing has played a brain on a table that differs in layout, slope or flipper gap. No variant table below
has been built or played.

## 1. The tables
Twelve **variants of round 4's table** (`brain/pinball/pinballTable3.mjs`), k = 1 to 12, each drawn once from its own seed
(mulberry32(6000 + k)) and frozen. The walls, the shooter lane, the plunger and every other rule are round 4's. Three things
change, in this order of draws:
* **the slope**: the pull down the table, uniform in [20, 32] units/s^2 (round 4: 25);
* **the flipper gap**: d uniform in [-0.4, 0.4]; the left pivot moves to x 4.9 - d and the right to 13.7 + d, and each inlane's
  lower end moves with its flipper (round 4: d = 0);
* **the bumpers**: a count uniform in 2 to 5; each a radius uniform in [0.9, 1.5] and a centre uniform in x [2.5 + r, 16.5 - r],
  y [14 + r, 31 - r], drawn again until every two bumpers leave a gap of at least 1.5 between them (at most 1,000 tries; a
  table that runs out is a failed check). Round 4: three bumpers of radius 1.2.
They are original tables of this simulation; none is a copy of any real machine or Visual Pinball table.

## 2. The players (nothing is trained in this round)
* **BRAIN**: round 5's TIME champion (brain 1, `brain/pinball5Round.jsonl`, read by its sha256), unchanged. It sees the same
  six numbers as always (the ball's position and speed, both flipper angles) and is told nothing about the table.
* **SCRIPTED**: round 1's rule, given **each table's own flipper pivots** (the script knows where the flippers are; the brain
  does not).
* **NONE**: never flips.
* The plunger at 0.5 for every player and every ball, as in round 5.

## 3. The balls
On table k, balls 960000 + 100(k - 1) + 1 to 960000 + 100k: 1,200 balls in all, seeds **960001 to 961200**, none used by any
earlier round (round 5's audit was 950001 to 950600). As a home control, all three players also play round 4's own table on
seeds **961201 to 961300** (described, not tested).

## 4. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, seconds of play, BRAIN against SCRIPTED on the twelve new tables,** exact sign test paired by ball over all 1,200 balls,
  ties counted against the claim. Words: `ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT` / `ON NEW TABLES
  THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT` / `ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON
  TIME`.
* **Q2, seconds of play, BRAIN against NONE on the twelve new tables** (does it still play at all), the same test. Words: `ON
  NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN NOT FLIPPING` / `ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE SHORTER
  THAN NOT FLIPPING` / `ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM NOT FLIPPING ON TIME`.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** the twelve tables the ones the rule draws; round 5's records the committed file and its TIME champion
  brain 1; every ball once for every player on its own table, the home balls on round 4's table; every launch at 0.5. A failure
  is the first line, and nothing is weighed.
* **Described, not tested:** each table's slope, gap and bumpers; each player's mean seconds and points, overall and table by
  table; BRAIN against SCRIPTED split table by table; the home control's three players.

## 5. Expectations, written before the code
* Q1: SHORTER 55, CANNOT 40, LONGER 5. The brain learned one table's timing and positions; a steeper slope or a moved flipper
  should cost it more than the script, which is told where the flippers are.
* Q2: LONGER 97, CANNOT 2, SHORTER 1. Flipping at a ball near the flippers should still beat not flipping.

## 6. What it would and would not mean
* **Q1 CANNOT or LONGER** would say this brain's flipping carries over to these variants as well as a rule told each table's
  flippers. **SHORTER** says it does not, and the table-by-table split says where.
* **Q2 LONGER** says it still plays on a table it never saw; **CANNOT** would say it plays no better than leaving the flippers.
* Of variants of one simulated table, with one brain; it says nothing yet of Visual Pinball X, whose tables differ far more.

## 7. The cost and the run (the gate never runs it)
No training: 1,300 balls for each of three players, a few minutes. `node tools/ship/takePinball6.mjs run` writes
`brain/pinball6Round.jsonl`, committed whole before `... read`. The verdict will be section 8, "The result".
