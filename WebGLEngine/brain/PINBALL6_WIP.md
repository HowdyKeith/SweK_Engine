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

## 8. The result (read once, 2026-12-16, from `brain/pinball6Round.jsonl` as committed unread at 32b648018; sha256 07016f5d...)
The checks held: round 5's committed TIME champion (brain 1); the twelve tables the rule draws and round 4's; every ball once
for every player on its own table at 0.5. The round ran once, in one run of 1.6 minutes. **Found while building it, before the
run:** `voxelHome.signTest`, which every earlier round used, overflows from n of about 1,021 up (it returns NaN or 1), and this
round weighs 1,200 balls. This round uses its own exact sign test computed in log space, which the gate checks against
voxelHome's to 6e-13 wherever voxelHome's is finite. No earlier round of this chat weighed more than 600.

| player (the twelve new tables, 1,200 balls) | mean s | median s | mean points | median points | alive at 60 s |
|---|---|---|---|---|---|
| BRAIN | 35.87 | 37.08 | 1541 | 1200 | 434 |
| SCRIPTED | 39.19 | 49.71 | 1035 | 800 | 532 |
| NONE | 5.14 | 5.25 | 100 | 0 | 0 |

| table | slope | gap | bumpers | BRAIN s | SCRIPTED s | NONE s | BRAIN against SCRIPTED on seconds |
|---|---|---|---|---|---|---|---|
| 1 | 26.56 | -0.333 | 3 | 54.02 | 54.60 | 5.30 | 19 above, 21 below, 60 equal |
| 2 | 23.43 | 0.292 | 4 | 30.46 | 31.55 | 7.38 | 44 above, 47 below, 9 equal |
| 3 | 23.70 | -0.135 | 4 | 44.43 | 45.91 | 5.65 | 29 above, 26 below, 45 equal |
| 4 | 26.63 | -0.139 | 2 | 40.37 | 45.66 | 4.51 | 23 above, 39 below, 38 equal |
| 5 | 23.78 | -0.059 | 2 | 43.74 | 40.56 | 5.76 | 43 above, 31 below, 26 equal |
| 6 | 23.65 | 0.399 | 2 | 28.68 | 30.33 | 6.45 | 43 above, 56 below, 1 equal |
| 7 | 26.13 | -0.355 | 5 | 54.97 | 55.63 | 6.88 | 12 above, 17 below, 71 equal |
| 8 | 27.31 | 0.003 | 2 | 28.07 | 33.65 | 3.42 | 35 above, 46 below, 19 equal |
| 9 | 28.76 | 0.328 | 3 | 16.89 | 20.73 | 2.95 | 25 above, 36 below, 39 equal |
| 10 | 27.45 | 0.006 | 3 | 27.61 | 36.18 | 3.51 | 27 above, 50 below, 23 equal |
| 11 | 31.23 | 0.111 | 2 | 29.77 | 37.60 | 4.57 | 30 above, 57 below, 13 equal |
| 12 | 24.97 | 0.203 | 2 | 31.47 | 37.84 | 5.32 | 36 above, 54 below, 10 equal |
| home | 25.00 | 0.000 | 3 | 40.10 | 42.51 | 6.15 | 33 above, 44 below, 23 equal |

| question | sign test, paired by ball, a tie counted against the claim | word |
|---|---|---|
| Q1 | BRAIN against SCRIPTED on seconds, new tables: 366 above, 480 below, 354 equal, p 1.0 | `ON NEW TABLES THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON TIME` |
| Q2 | BRAIN against NONE on seconds, new tables: 1,062 above, 55 below, 83 equal, p 4.5e-177 | `ON NEW TABLES THE BRAIN KEEPS THE BALL ALIVE LONGER THAN NOT FLIPPING` |

Two tests at alpha 0.01 each, no correction across them. Described: on points, BRAIN against SCRIPTED on the new tables 719
above, 342 below, 139 equal; at home (round 4's table, balls 961201 to 961300) on seconds 33 above, 44 below, 23 equal.

**Against the expectations:** Q1 SHORTER (55): **did not come**; Q1 CANNOT (40): **came**; Q1 LONGER (5): **did not come**.
Q2 LONGER (97): **came**; Q2 CANNOT (2) and SHORTER (1): **did not come**.

**What it says.** The brain trained on round 4's table still plays every variant: it keeps the ball alive far longer than not
flipping (1,062 balls to 55). Against the script, which is told each table's flippers, the registered test cannot tell them
apart. **Said plainly, that CANNOT is the tie rule's, not a match:** 354 of the 1,200 balls are ties (276 of them balls both
players kept alive the full 60 s), and the registered test counts every tie against the claim. On the 846 balls where they
differ the brain loses 366 to 480. Read with ties dropped, which is not the registered test, that is p 1.0e-4, and the word
would be SHORTER. The means say the same: 35.9 s a ball against 39.2, and 434 balls alive at 60 s against 532.

**Read after seeing the scores, and not tested:**
* At home on these balls the brain is near the script, as in round 5 (33 to 44, p 0.25 with ties dropped). On the variants the
  gap widens where the slope is steeper: tables 8 to 11 (slope 27.3 to 31.2) split 117 to 189 against the brain, and table 11,
  the steepest, 30 to 57. Tables 1, 3, 5 and 7 (slope 23.7 to 26.6) split 103 to 95.
* The flipper gap shows no clear pattern of its own here (table 6, the widest, 43 to 56; table 7, the narrowest, 12 to 17).
* The brain still scores far more points than the script on the new tables (1,541 a ball to 1,035; 719 balls to 342), as at home.
* On 55 balls not flipping kept the ball alive longer than the brain did.
So the brain does try, and does play, any of these tables; it plays them somewhat worse than a rule told where the flippers are,
most on the steeper ones. Of variants of one simulated table with one brain; nothing here is of Visual Pinball X.
