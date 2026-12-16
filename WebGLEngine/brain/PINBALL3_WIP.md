# Pinball round 3: where do the trained brain's points come from, its flipping or its launch? (registration)

**Registered 2026-12-16, before any code of this round exists.** Stage 1 of the backlog row `swek-brains-play-pinball`,
round 3. Keith asked for it.

**Seen before this was written:** round 2 (`brain/PINBALL2_WIP.md` section 8). On round 2's table (the shooter lane fixed),
its champion, brain 7, could not be told from SCRIPTED on seconds alive and scored more points, 136 balls to 60 on audit
balls 910001 to 910200 (mean 1422 against 945). The two players differ in two ways: how they flip, and how they launch.
SCRIPTED launches at 0.5. Brain 7 launches at 0.079, and on 78 of its 200 balls that launch fell back and the table
relaunched at full strength. Read after seeing the scores, those 78 balls averaged more points than the rest. So the points
lead may be the flipping, the launch, or both. Nothing is trained in this round.

## 1. The table and the players
Round 2's table (`brain/pinball/pinballTable2.mjs`), unchanged. Brain 7's weights from `brain/pinball2Round.jsonl`, unchanged.
Each ball is played by one way of flipping and one plunger strength:
* **BB**: brain 7's flipping and brain 7's launch. This is round 2's champion, played exactly as round 2 played it.
* **SS**: SCRIPTED's flipping and launch (0.5). This is round 2's bar.
* **BS**: brain 7's flipping with SCRIPTED's launch (0.5).
* **SB**: SCRIPTED's flipping with brain 7's launch.

Brain 7 sets its plunger from its first action, which it takes from the same resting observation on every ball, so its
launch is one fixed strength (0.079), read from the weights. A fall-back is relaunched at full strength for every player, as
round 2's table does. Brain 7's flipping is its network acting on what it sees each step, as in round 2.

## 2. The balls
**Balls 920001 to 920200** (200), none used by round 1 or 2. Each of the four players plays each ball once. A ball is fully
decided by its seed, so the four play the same 200 balls.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided, exact sign test paired by ball; a tie counted against the claim)
* **Q1, the flipping**: points, BS against SS (the same launch, the flipping differs). Words: `THE BRAIN'S FLIPPING SCORES
  MORE THAN THE SCRIPT'S` / `THE BRAIN'S FLIPPING SCORES LESS THAN THE SCRIPT'S` / `THE BRAIN'S FLIPPING CANNOT BE TOLD APART
  FROM THE SCRIPT'S ON POINTS`.
* **Q2, the launch**: points, SB against SS (the same flipping, the launch differs). Words: `THE BRAIN'S LAUNCH SCORES MORE
  THAN THE SCRIPT'S` / `THE BRAIN'S LAUNCH SCORES LESS THAN THE SCRIPT'S` / `THE BRAIN'S LAUNCH CANNOT BE TOLD APART FROM THE
  SCRIPT'S ON POINTS`.
* Two tests, no correction across them; said beside the words.
* **The checks first:** every ball played once by every player; the table's hash the one round 2 recorded; brain 7's weights
  the ones round 2 recorded; BB played again on round 2's audit balls 910001, 910100 and 910200 gives round 2's records to the
  bit, and SS on 910001 and 910200 gives round 2's baseline to the bit. A failure is the first line, and nothing is weighed.
* **Described, not tested:** each player's mean and median points and seconds alive, balls alive at 60 s, mean launches a ball,
  balls at the limit with 0 points; BB against SS on points and on seconds, on these fresh balls (round 2's Q2 and Q1 again);
  BB against BS and BB against SB on points.

## 4. Expectations, written before the code (after seeing round 2)
* Q1: MORE 55, CANNOT 40, LESS 5.
* Q2: MORE 30, CANNOT 55, LESS 15.
* BB scores more than SS on these balls (described): 85.

## 5. What it would and would not mean
* **Q1 MORE** would say the brain's flipping, given the script's launch, scores more than the script's flipping: the points
  lead is at least partly in how it flips. **Q1 CANNOT** would say that with the same launch its flipping is not shown to
  score more, so round 2's lead would lean on the launch.
* **Q2 MORE** would say the brain's launch alone, under the script's flipping, scores more: the brain found a better launch on
  this table. **Q2 CANNOT** would say the launch alone is not shown to matter.
* The two can both come MORE; the round does not split the lead into shares. Of this table and this brain; nothing here is of
  a real machine.

## 6. The cost, the page and the gate
Four players on 200 balls, no training: a few minutes. `node tools/ship/takePinball3.mjs run` writes
`brain/pinball3Round.jsonl`, committed byte for byte before `... read`. The gate is new, `tools/ship/pinball3-selfcheck.mjs`,
with each row sabotaged red. Round 1's and round 2's gates must stay green: nothing they read is touched. The verdict will be
section 7, "The result".
