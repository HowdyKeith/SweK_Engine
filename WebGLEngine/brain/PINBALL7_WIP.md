# Pinball round 7: can a brain play from a picture of the table instead of the ball's coordinates? (registration)

**Registered 2026-12-16, before any code of this round exists.** Keith asked whether the fly eye could use Mitsuba to find
targets in the pinball game, and chose this round, the image input, together with round 6 (`brain/PINBALL6_WIP.md`).

**Seen before this was written:** round 5 (`brain/PINBALL5_WIP.md` section 8): on round 4's table with the launch at 0.5,
TIME brain 1, given the ball's position and speed and both flipper angles, could not be told apart from SCRIPTED on time (218
balls to 240, 142 equal). Mitsuba 3 is not used here: in this tree it is an offline reference that checks the fly-eye model's
arithmetic (`brain/FLY_EYE_VIEW_WIP.md`), far too slow to render every sixtieth of a second, and not installed in this
container. The fly eye's 5 degree cells are too coarse for a ball of radius 0.5 seen across the whole table. So the picture
here is a plain grid drawn by this round's own code. Nothing below has been built, drawn or trained.

## 1. The table, the launch and the picture
Round 4's table (`brain/pinball/pinballTable3.mjs`), unchanged; **the plunger fixed at 0.5** for every player and every ball,
as in round 5.
**The picture:** the table's 20 x 40 units cut into a grid of **10 columns by 20 rows** (cells 2 x 2 units). A cell's value is
the fraction of its 6 x 6 evenly spaced sample points that lie inside the ball or inside either flipper (each flipper the capsule
the simulation collides with), so 0 to 1. The walls and bumpers are not drawn: on one table they never move, so they tell a
brain nothing. **The brain sees two pictures**, this sixtieth of a second's and the one before (the first is shown twice),
so it can tell which way the ball moves: **400 numbers, and nothing else**, no coordinates, speeds or angles.

## 2. The players
* **IMG**: `FlightPolicy` 400 -> 16 -> 16 -> 3, trained by `trainDockES` with round 2's recipe (100 iterations, population 48,
  sigma 0.1, learning rate 0.05, 8 fresh balls an iteration, a battery of 24 balls) from battery seed **740000**. Return =
  seconds of play only, as round 5's TIME. Eight brains, trainer seeds 1 to 8; brain 1 trained a second time and must come out
  the same. Champion: the highest mean return on 100 validation balls, seeds **840001 to 840100**, chosen before the audit.
* **TIME**: round 5's TIME champion (brain 1, `brain/pinball5Round.jsonl`, read by its sha256), unchanged: the same training,
  given the six numbers. It is the bar for "seeing" against "being told".
* **SCRIPTED** (the rule, told the ball's position and speed) and **NONE** (never flips).
* TIME, SCRIPTED and NONE are recorded on the audit balls and committed **before any IMG training** (the baseline).

## 3. The balls
The audit balls are seeds **970001 to 970600** (600), none used by any earlier round and none among the training, battery or
validation seeds (the gate checks this).

## 4. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, seconds of play, IMG against SCRIPTED,** exact sign test paired by ball, ties counted against the claim. Words: `THE
  BRAIN THAT SEES THE TABLE KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT` / `THE BRAIN THAT SEES THE TABLE KEEPS THE BALL ALIVE
  SHORTER THAN THE SCRIPT` / `THE BRAIN THAT SEES THE TABLE CANNOT BE TOLD APART FROM THE SCRIPT ON TIME`.
* **Q2, seconds of play, IMG against TIME,** the same test. Words: `SEEING THE TABLE KEEPS THE BALL ALIVE LONGER THAN BEING TOLD
  THE BALL'S POSITION` / `SEEING THE TABLE KEEPS THE BALL ALIVE SHORTER THAN BEING TOLD THE BALL'S POSITION` / `SEEING THE TABLE
  CANNOT BE TOLD APART FROM BEING TOLD THE BALL'S POSITION ON TIME`.
* Two tests at alpha 0.01 each, no correction across them.
* **The checks first:** every IMG brain once with the recipe on round 4's table and the picture; the recheck the same; the
  champion the one the records choose; the baseline TIME round 5's committed brain 1; every audit ball once for every player;
  every launch at 0.5. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median seconds and points, balls alive at the limit; IMG against NONE on
  seconds; each IMG brain's validation return.

## 5. Expectations, written before the code
* Q1: SHORTER 60, CANNOT 37, LONGER 3. The trainer must find the ball in 400 numbers with the same 100 iterations it had for
  six; a brain of 6,700 weights is a much larger search.
* Q2: SHORTER 55, CANNOT 42, LONGER 3.

## 6. What it would and would not mean
* **Q1 or Q2 CANNOT** would say a brain can play this table about as well from a coarse picture as from being told where the
  ball is, which is what playing Visual Pinball X from the screen needs. **SHORTER** says this trainer at this budget does not
  get there from the picture, and is said plainly; it would not say no trainer could.
* Of this table, a drawn grid and this trainer; nothing here is of a real machine, the fly's eye or Mitsuba.

## 7. The cost and the run (the gate never runs it)
`node tools/ship/takePinball7.mjs baseline` records TIME, SCRIPTED and NONE on the audit balls, committed before any training.
Then `node tools/ship/takePinball7.mjs run [--jobs N]`: nine trainings (estimated at one to two core-hours each, as the
400-number input makes every step dearer) and the audit, into `brain/pinball7Round.jsonl`, committed whole before `... read`.
A resumed run is said in the result. The verdict will be section 8, "The result".

## 8. The result (read once, 2026-12-17, from `brain/pinball7Round.jsonl` as committed unread at 0b407e1f5; sha256 90d75eb5...)
The checks held: eight IMG brains once with the recipe on round 4's table and the picture, brain 1 the same twice, the champion
the one the records choose, the baseline round 5's TIME brain 1, SCRIPTED and NONE, every audit ball once for every player, every
launch at 0.5. The round ran once, in one run of 157.7 minutes, with no restart (the brains took 55 to 61 minutes each, the
recheck 46.8).

IMG validation return by brain (100 balls, 840001 to 840100): 1 40.92, **2 41.66**, 3 38.86, 4 34.55, 5 39.46, 6 40.24, 7 36.06,
8 38.94. The champion is brain 2.

| player (600 audit balls, 970001 to 970600) | mean s | median s | mean points | median points | alive at 60 s |
|---|---|---|---|---|---|
| IMG (brain 2) | 38.02 | 39.09 | 1494 | 1500 | 204 |
| TIME | 41.52 | 50.26 | 1679 | 1800 | 269 |
| SCRIPTED | 41.99 | 53.57 | 1029 | 900 | 267 |
| NONE | 6.45 | 5.83 | 197 | 100 | 0 |

| question | sign test, paired by ball, a tie counted against the claim | word |
|---|---|---|
| Q1 | IMG against SCRIPTED on seconds: 234 above, 281 below, 85 equal, p 1.0 | `THE BRAIN THAT SEES THE TABLE CANNOT BE TOLD APART FROM THE SCRIPT ON TIME` |
| Q2 | IMG against TIME on seconds: 212 above, 282 below, 106 equal, p 1.0 | `SEEING THE TABLE CANNOT BE TOLD APART FROM BEING TOLD THE BALL'S POSITION ON TIME` |

Two tests at alpha 0.01 each, no correction across them. Described: on seconds, IMG against NONE 571 above, 23 below, 6 equal;
on points, IMG against SCRIPTED 371 above, 203 below, 26 equal.

**Against the expectations:** Q1 SHORTER (60): **did not come**; Q1 CANNOT (37): **came**; Q1 LONGER (3): **did not come**.
Q2 SHORTER (55): **did not come**; Q2 CANNOT (42): **came**; Q2 LONGER (3): **did not come**.

**What it says.** A brain that is given only two coarse pictures of the ball and flippers, and no numbers, learns to play: it
keeps the ball alive far longer than not flipping (571 balls to 23) and scores more points than the script (1,494 a ball to
1,029). **Said plainly, both CANNOTs are partly the tie rule's.** Read with ties dropped, which is not the registered test:
Q1 is 234 to 281, p 4.3e-2, which would still be CANNOT at 0.01; Q2 is 212 to 282, p 1.9e-3, and the word would be SHORTER.
The means say the same direction: 38.0 s a ball against 41.5 for TIME and 42.0 for the script, and 204 balls alive at 60 s
against 269 and 267. So seeing the table gets most of the way to being told the ball's position at this budget, not all of it.

**Read after seeing the scores, and not tested:**
* The eight brains' validation returns spread from 34.6 to 41.7; round 5's TIME brains, given six numbers, were trained with the
  same 100 iterations.
* The champion keeps fewer balls alive to the full minute than TIME (204 to 269), while its median ball (39.1 s) sits far below
  TIME's (50.3 s): it loses more balls in the middle of play.
Of one simulated table, a drawn 10 x 20 grid and this trainer; nothing here is of the fly's eye, Mitsuba or Visual Pinball X.
