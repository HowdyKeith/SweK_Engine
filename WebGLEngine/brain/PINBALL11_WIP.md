# Pinball round 11: does the 60-second limit hide a difference between the brains and the script? (registration)

**Registered 2026-12-19, before any code of this round exists.** Keith asked for pinball next ("lets do pinball after ply2d"),
after the sprite-stacking round. Nothing below has been built or run.

**Seen before this was written, said plainly:**
* Round 10 (`brain/PINBALL10_WIP.md` section 7): on twelve fresh tables the trained brains and the script could not be told apart
  on seconds of play (LONG against SCRIPTED 382 above, 406 below, 412 equal; LONG against MANY 383, 401, 416 equal), while on
  points LONG was well ahead (1880 a ball against 1245). Balls alive AT THE 60-SECOND LIMIT, of 1200: LONG 582, MANY 598,
  SCRIPTED 626; the medians of seconds were 55.86, 59.32 and 60.00. So about half of all balls end at the cap, and a ball that ends at
  the cap ties with its pair whenever both do. That is what this round asks about. I have not recomputed any of it from the records.
* **A correction to what I said earlier in this session.** I had described this round as "fix the shooter-lane flaw: the champion
  launches at the weakest strength and 44 of 200 balls never leave the lane". That text is round 1's finding, still the first thing the
  planner's blocker line for `swek-brains-play-pinball` says. **It was closed in round 2** (a ball that falls back down the lane is
  relaunched at full strength and lane time does not count as seconds), and the gap under the lane's foot in round 4. The tree stands
  at round 10. `tools/ship/nextRounds.mjs` is not mine to edit and still reads the old way.
* I timed the simulator on four SCRIPTED balls on table 237 (not a table of this round), with the limit off, each stopped at 3000
  action steps, printing only the step count and the time: 9,017 steps in 233 ms (0.026 ms an action step; 3000 steps are 50 seconds of
  play). It follows that three of the four were still alive at 50 seconds and one ended after 17 steps. That is all I have seen of any ball at a
  limit above 60. A ball of 600 seconds is at most 36,000 steps, about a second.

## 1. The question and the design
Round 10 and its predecessors scored a ball in seconds of play with the limit at 60. Both players of a pair that reach 60 are tied, and
the registered test counts a tie against the claim. If a real difference lies beyond 60 seconds, the cap hides it, and nine rounds of
`CANNOT` on seconds would be partly the ruler's. This round plays the SAME kind of balls with the limit lifted to **600 seconds of play**
and asks the same two questions again. **Nothing is trained**: the brains are round 8's and round 10's, as committed.
* **Every table** is drawn by round 6's rule (`makeVariant(k)`), played by `PinballSimV`, **the plunger fixed at 0.5**, the lane grace and
  every other rule as in rounds 8 to 10. **Only the limit moves: 600 seconds of play in place of 60.** The step limit of a brain's ball moves
  with it, to (600 + the lane grace) seconds of action steps.
* **The audit: twelve fresh tables, k = 401 to 412**, 100 balls each, seeds **1010001 to 1011200**, ball j (from 0) on table 401 + floor(j / 100).
* **Home, described:** round 4's own table, balls 1011301 to 1011400.
* None of these tables or balls was used by rounds 1 to 10, and none is one of the trainers' own (training balls are seeds above 100,000
  on tables of their own seeds, listed by the round-10 gate). The gate checks all of it.

## 2. The players (the same balls for every one)
* **LONG**: round 10's champion, read from `brain/pinball10Round.jsonl` by the rule round 10 chose it by (highest validation mean
  seconds, ties to the lower seed), its weights checked against the record's hash. Expected: brain 8.
* **MANY**: round 8's champion, brain 5, from `brain/pinball8Round.jsonl`, by its hash.
* **SCRIPTED** told each table's own flippers (round 6's `scriptedOn`), and **NONE** (never flips).
* No training and no new weights. The results are one file, committed whole before they are read.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided)
* **Q1, seconds of play at the 600-second limit, LONG against SCRIPTED**, on the twelve audit tables, exact sign test paired by ball (round 6's,
  in log space), a tie counted against the claim, as round 10. Words: `WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE
  LONGER THAN THE SCRIPT ON NEW TABLES` / `... SHORTER THAN THE SCRIPT ON NEW TABLES` / `WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE
  TOLD APART FROM THE SCRIPT ON NEW TABLES`.
* **Q2, the same for MANY against SCRIPTED.** Words as Q1 with `THE EARLIER BRAIN` in place of `THE BRAIN`.
* **The round's word is the registered test's.** The ties-dropped reading of each question is printed beside the word and is not the word.
  Two tests at alpha 0.01 each, no correction across them.
* **The checks first** (a failure is the first line, and nothing is weighed):
  1. LONG is the champion the records choose and its weights hash to the record; MANY is round 8's brain 5 by its hash; the simulation's own
     hash is round 10's.
  2. **The lifted limit changes nothing before 60 seconds.** On the first 10 balls of each of round 10's twelve audit tables (120 balls) and for each
     of LONG, MANY and SCRIPTED: the ball played at limit 60 by this round's code is round 10's recorded ball to the bit (seconds, points, end,
     launches); and the ball at limit 600 either equals it to the bit (it ended before 60) or, where round 10's ball ended at the limit, ends
     with MORE seconds than 60 or at 600.
  3. Every audit and home ball once for every player on its own table; every launch at 0.5; every `seconds` at most 600.
  4. The capped reading used below (`min(seconds, 60)`) is checked on the first 10 balls of each of THIS round's twelve tables (120 balls) for each of
     LONG, MANY and SCRIPTED: the ball played at limit 60 has the seconds of the ball played at limit 600, capped at 60, to the bit.
* **Described, not tested:** each player's mean and median seconds and points; **balls alive at 60, 120, 300 and 600 seconds**; the same
  Q1 and Q2 tests read on each ball's seconds CAPPED at 60 (round 10's rule, on THESE balls, so the lifted limit's effect is read on one set of
  balls); per table; LONG against MANY; LONG against NONE; home.

## 4. Expectations, written before the code
* Balls alive at 600 seconds: SCRIPTED between 1 and 20 percent of the 1,200 (my 80 percent interval); at 300 seconds between 3 and 25 percent.
* Pairs equal (Q1 and Q2): fewer than 10 percent of the 1,200 (at the cap they were about a third).
* **Q1: SHORTER 40, CANNOT 45, LONGER 15.** Ties-dropped: SHORTER 45, CANNOT 40, LONGER 15.
* **Q2: SHORTER 55, CANNOT 40, LONGER 5.** Ties-dropped: SHORTER 65, CANNOT 30, LONGER 5. (Round 8's ties-dropped reading was already SHORTER.)
* The capped readings on these balls: CANNOT for both Q1 and Q2, as round 10 (70 percent each).
* The run is under 30 minutes at four jobs.

## 5. What it would and would not mean
* **SHORTER** for either would say the 60-second cap was hiding a real deficit: the brains, trained on a return capped at 60 seconds, were never
  rewarded for surviving beyond it. It would NOT say a brain trained with the limit lifted is no better; that is a different round, registered
  later and not here.
* **LONGER** would say the brains outlast the script beyond 60 seconds, which the cap hid.
* **CANNOT at 600** would say the cap was not what made the earlier `CANNOT`s; it does not say no limit would.
* Of tables drawn by one rule in one simulation; nothing here is of Visual Pinball X or a real machine.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takePinball11.mjs run [--jobs N]` plays every audit and home ball for the four players into `brain/pinball11Round.jsonl`,
committed whole before `... read`. A resumed run is said in the result. The verdict will be section 7, "The result".

## 6b. A slip found at the first read, before any test was weighed (2026-12-19)
I committed the results (sha256 344d33fa0063a3efe5a3b35482b8b340c37e5bd5388bcb2a090f667b9f8b5821, 56 records, one pass of 2.2 minutes at four
jobs, no restart) and ran `read` once. **It stopped at the checks and weighed nothing**: four balls (MANY group 10, SCRIPTED groups 4, 6 and 11) had an `end`
my own check did not allow. The registration said only "every `seconds` at most 600"; the allowed set of ends, `drain` and `time`, was **my addition to the
check, copied from round 10's 60-second balls, and it was too tight**: the simulation has a third end, `still` (the ball lay still outside the lane for 5
seconds), which a ball plays long enough to meet only with a longer limit. To find out which condition failed I printed, from the committed file, the end
counts by player and the four offending balls, and nothing else. **So before the registered read I have seen**, plainly: the ends of the 5,200 balls
(1300 a player): LONG drain 1261, time 39; MANY drain 1270, time 29, still 1; SCRIPTED drain 1266, time 31, still 3; NONE drain 1300; and for the four `still` balls their
seconds (47.8, 322.4, 347.3, 166.0). That is a count of balls ALIVE at 600 seconds (`time`) for each player, in the 1 to 20 percent interval I registered for SCRIPTED
(31 of 1,300 with home) and not a comparison of any pair: **no sign test, no paired count, no mean has been seen.** I also saw, earlier, from my own smoke test and the
gate's detail line, one SCRIPTED ball at limit 60 (1010001, alive at 60) and NONE's three balls on table 404 (all under 7 seconds).
**The fix** is to the check and nothing else: `still` is allowed, with the seconds bound as registered; the lifted-limit sample rule now reads "a round-10 ball that
did not reach the limit (end other than `time`) is the same at 600" instead of "drained". No registered threshold, question, word or expectation moves. The results
file is not touched. The gate gained a row for the third end (found-at-the-read), its broken-set row for an unknown end now uses `stuck`, and the whole sabotage sweep is run again on the amended files.
