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

## 7. The result (read once, 2026-12-19, from results 75fa41765, after the amendment of section 6b)
**The run.** One pass of 2.2 minutes at four jobs, no restart: 56 records (meta, three samples, 52 groups of 100 balls). The results file
(sha256 `344d33fa0063a3efe5a3b35482b8b340c37e5bd5388bcb2a090f667b9f8b5821`) was committed whole before it was read. **The first `read` stopped at a check of mine
and weighed nothing** (section 6b: I had allowed only two of the simulation's three ends); this is the second `read` and the first that weighed anything, after the
amendment was committed (`5f216e42f`), the gate swept again (`a66d1b496`) and the whole file left as it was. The checks held, among them the registered
one that the lifted limit changes nothing before 60 seconds: 120 round-10 balls for each of LONG, MANY and SCRIPTED at limit 60 are round 10's records to the bit, and the
ones that reached 60 go on.

**The reading, verbatim:**

    the checks hold: the priors are the committed files by their sha, LONG is round 10's champion (brain 8) and MANY round 8's brain 5, every audit and home ball once for every player on its own table at the 600-second limit, every launch at 0.5, the lifted limit changes nothing before 60 seconds (120 round-10 balls for each of LONG, MANY and SCRIPTED at limit 60 are round 10's records to the bit; the ones that reached 60 go on), and this round's capped balls are the limit-60 balls
    player     mean s  median s  mean pts   alive at 60   120   300   600 s   (the twelve new tables, 1200 balls)
    LONG       115.57     57.86      5117          586         358         133          24
    MANY       108.42     57.71      4214          591         360         103          14
    SCRIPTED   130.25     73.99      3410          666         423         146          28
    NONE         5.58      5.53       152            0           0           0           0
    table  slope  gap     bumpers  LONG s  MANY s  SCRIPTED s   LONG against SCRIPTED on seconds   MANY against SCRIPTED on seconds
      401  28.45  -0.374        3  350.23  293.73      251.68   66 above, 34 below, 0 equal   59 above, 40 below, 1 equal
      402  22.40  -0.196        2  159.05  133.41      199.85   44 above, 56 below, 0 equal   40 above, 60 below, 0 equal
      403  20.35   0.227        4   42.39   44.44       56.26   33 above, 67 below, 0 equal   45 above, 54 below, 1 equal
      404  20.62   0.350        3   14.94   15.46       15.29   19 above, 28 below, 53 equal   22 above, 30 below, 48 equal
      405  23.64  -0.174        4  143.43  140.65      149.93   47 above, 53 below, 0 equal   46 above, 53 below, 1 equal
      406  30.98  -0.256        3  179.55  153.84      197.56   46 above, 54 below, 0 equal   33 above, 67 below, 0 equal
      407  24.29  -0.243        3  137.15  180.41      217.46   37 above, 63 below, 0 equal   40 above, 60 below, 0 equal
      408  30.51   0.022        5   58.51   51.62       77.10   46 above, 54 below, 0 equal   43 above, 57 below, 0 equal
      409  22.08   0.133        2   58.58   58.40       46.69   54 above, 44 below, 2 equal   53 above, 45 below, 2 equal
      410  22.90   0.055        5   56.78   64.64       64.42   47 above, 50 below, 3 equal   49 above, 46 below, 5 equal
      411  20.55  -0.148        2   71.70   72.83      103.67   32 above, 54 below, 14 equal   31 above, 56 below, 13 equal
      412  28.35  -0.190        3  114.50   91.62      183.12   38 above, 62 below, 0 equal   30 above, 70 below, 0 equal
    Q1 (seconds of play at the 600-second limit, LONG against SCRIPTED, the same ball, the twelve new tables): 509 above, 619 below, 72 equal; exact two-sided p 2.855e-1
      WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES
      the ties-dropped reading (registered beside the word, not the word): 509 above, 619 below; p 1.163e-3: WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES
    Q2 (seconds of play at the 600-second limit, MANY against SCRIPTED, the same ball, the twelve new tables): 491 above, 638 below, 71 equal; exact two-sided p 3.034e-2
      WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES
      the ties-dropped reading (registered beside the word, not the word): 491 above, 638 below; p 1.356e-5: WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES
      (two tests at alpha 0.01 each, no correction across them)
    described, the same two tests on each ball's seconds capped at 60 (round 10's rule, on these balls): Q1 322 above, 422 below, 456 equal, p 1.000e+0: WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES; Q2 321 above, 419 below, 460 equal, p 1.000e+0: WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES
    described: on seconds, LONG against MANY 576 above, 556 below, 68 equal, LONG against NONE 1091 above, 41 below, 68 equal; on points, LONG against SCRIPTED 658 above, 447 below, 95 equal; at home (round 4's table, balls 1011301 to 1011400) LONG 72.88 s a ball, MANY 64.25, SCRIPTED 67.91; LONG against SCRIPTED 51 above, 48 below, 1 equal, MANY against SCRIPTED 46 above, 53 below, 1 equal

**Against the expectations.**
* Q1 `WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES`: in my 45 (CANNOT was my most likely word). Ties-dropped, SHORTER (509 against 619,
  p 1.2e-3), in my 45 (my most likely there too).
* **Q2 `WITH THE LIMIT AT 600 SECONDS THE EARLIER BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES` missed my most likely word.** I gave SHORTER 55 and CANNOT 40;
  the word is CANNOT, at exact p 0.030 against alpha 0.01 (491 above, 638 below, 71 equal). Ties-dropped, SHORTER (p 1.4e-5), in my 65.
* Balls alive at 600 seconds, SCRIPTED: 28 of 1,200 (2.3 percent), inside my 1 to 20 percent. At 300: 146 (12.2 percent), inside 3 to 25. HELD.
* Pairs equal at 600: 72 (Q1) and 71 (Q2) of 1,200, 6 percent; fewer than 10 percent as I said (at the cap they were 456 and 460, 38 percent). HELD.
* The capped readings on these balls: CANNOT for both (Q1 322 above, 422 below, 456 equal; Q2 321, 419, 460; p 1.0 each), as forecast (70 each). HELD.
* The run took 2.2 minutes at four jobs, inside the 30 minutes I forecast. HELD.

**Not tested, after seeing the reading (run once from the committed file, not registered).**
* **The cap did not hide the script's lead.** The ties-dropped test on each ball's seconds CAPPED at 60, on these same balls: LONG against SCRIPTED 322 above, 422 below, p 2.8e-4;
  MANY against SCRIPTED 321 above, 419 below, p 3.6e-4. Against the same test at 600: LONG 509 above, 619 below, p 1.2e-3; MANY 491, 638, p 1.4e-5. On these twelve tables the script is
  ahead of both brains at the cap already, and lifting the limit leaves LONG's ties-dropped p weaker and MANY's stronger.
* **Among the pairs the cap tied (both balls at least 60 seconds: 384 of 1,200 for LONG against SCRIPTED), the cap hid no difference for LONG:** LONG lasted longer in 187 and the script in 197.
  For MANY against the script (390 pairs) MANY lasted longer in 170 and the script in 219: described, not tested.
* **Round 10's tables and these tables disagree.** On round 10's tables 225 to 236 LONG against SCRIPTED, ties dropped at the cap, was 382 above, 406 below, p 0.41. On tables 401 to 412 it is 322 above,
  422 below, p 2.8e-4. The per-table lines show the spread: LONG against SCRIPTED is 66 above, 34 below on table 401, and 33 above, 67 below on 403 and 37 above, 63 below on 407; table 409 goes the other way (54 above, 44 below). Twelve tables drawn by one rule do not decide the
  matter in either direction, and that is as far as these two rounds go.
* Points: LONG 5,117 a ball, MANY 4,214, SCRIPTED 3,410 (LONG against SCRIPTED 658 above, 447 below, 95 equal); the mean seconds are 115.6, 108.4 and 130.3 (the medians 57.9, 57.7 and 74.0).
  The brains score more and the script lasts longer, as round 4 first saw.
* Four balls ended `still` (MANY one, SCRIPTED three): a ball that lies still outside the lane for 5 seconds. They are in the counts as the seconds they played.

**What it means.** The registered question was whether the 60-second cap was hiding a difference. **It was not, in the sense registered: with the limit at 600 seconds the brain still cannot be told
apart from the script on seconds (Q1) and neither can round 8's brain (Q2, at p 0.030, which alpha 0.01 does not call).** Round 10's `CANNOT` is not the ruler's. The ties-dropped readings, which are not the
words, say SHORTER at 600 and, after seeing, at the cap on these tables too: the lead the script shows here was there before the limit was lifted, and it is on these tables, not beyond 60 seconds.
It does not say a brain trained with the limit lifted could not do better: the trainer's reward, seconds capped at 60, never rewarded a ball for lasting longer, and that round is registered
later or not at all. Of tables drawn by one rule in one simulation; nothing here is of Visual Pinball X or a real machine.
