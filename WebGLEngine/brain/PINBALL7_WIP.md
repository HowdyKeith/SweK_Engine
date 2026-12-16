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
