# Pinball round 12: trained with the limit at 600 seconds, does the brain keep the ball alive longer? (registration)

**Registered 2026-12-19, before any code of this round exists.** Keith asked for "1 through 4" of the four suggested rounds; this is the
third (the first two are the housekeeping round and the sprite-stacking round). Nothing below has been built or trained.

**Seen before this was written, said plainly:**
* Round 11 (`brain/PINBALL11_WIP.md` section 7, results `75fa41765`): with the limit LIFTED to 600 seconds and nothing trained, on twelve fresh tables the
  brains still could not be told apart from the script on seconds of play (LONG against SCRIPTED 509 above, 619 below, 72 equal; MANY 491, 638, 71 equal). Means of seconds: LONG 115.57,
  MANY 108.42, SCRIPTED 130.25; balls alive at 600 seconds of 1,200: LONG 24, MANY 14, SCRIPTED 28. On points the brains were ahead (LONG 5,117 a ball, SCRIPTED 3,410). That round said, in its last
  paragraph, that it "does not say a brain trained with the limit lifted could not do better: the trainer's reward, seconds capped at 60, never rewarded a ball for lasting longer".
  **This round is that round.**
* A cost probe I ran this session before writing this, to price the run (not a brain of any round, weights thrown away, trainer seed 999, nothing read but the clock): three iterations of round 8's recipe
  took 10.0 seconds with the limit at 60 and 11.1 seconds with the limit at 600. The early iterations of a training are cheap because a random brain's ball ends early; round 8's hundred
  iterations took about 22 minutes a brain (round 10's section 6). The lifted limit lets a ball that lasts last up to 36,600 action steps instead of 4,200.
* I have trained nothing at a limit above 60 beyond those three iterations.

## 1. The design
* **The limit is 600 seconds of play everywhere in this round**: in training, in validation and in the audit. The step limit moves with it, to (600 + the lane grace) seconds of action steps, 36,600
  steps, exactly as round 11's `brainBallAt`. The plunger is fixed at 0.5, every table is drawn by round 6's rule (`makeVariant(k)`), every other rule is as in rounds 8 to 11.
* **Training: round 8's recipe, with the environment's limit at 600 and nothing else changed** (a hundred iterations, population 48, sigma 0.1, lr 0.05, 8 training balls, fresh balls each iteration,
  24 battery balls from base 750,000, hidden 16 and 16; each training ball is on `makeVariant(its own seed)`; the return is the seconds of play, which can now run to 600 and no longer stop at 60).
  A new environment class is needed because round 8's reads a constant 60; **a check that it is the same thing at limit 60: three iterations of trainer seed 1 with the new environment at limit 60
  give the same history and the same parameters, to the bit, as three iterations with round 8's environment.**
* **Eight brains, trainer seeds 1 to 8**, and brain 1 trained a second time, which must come out the same to the bit. **The champion** is the brain with the highest mean seconds on the validation balls
  (played at limit 600), chosen before the audit, a tie to the lower seed.
* **Validation: ten fresh tables k = 341 to 350, balls 880001 to 880100, ball i on table 341 + (i mod 10).**
* **The audit: twelve fresh tables, k = 501 to 512**, 100 balls each, seeds **1020001 to 1021200**, ball j (from 0) on table 501 + floor(j / 100). **Home, described:** round 4's own table, balls 1021301 to 1021400.
  None of these tables or balls was used by rounds 1 to 11, and none is one of the trainers' own (training balls are seeds above 100,000 on tables of their own seeds). The gate checks all of it.
* **The baseline, recorded and committed before any L600 training:** round 10's champion LONG (brain 8 of `brain/pinball10Round.jsonl`, by sha), round 8's champion MANY (brain 5, by sha), SCRIPTED (told each
  table's own flippers, round 6's `scriptedOn`) and NONE, every one on the audit and home balls at limit 600.

## 2. The players
* **L600**: the champion of the eight brains trained as above. **LONG**: round 10's champion (a brain trained 300 iterations with the reward capped at 60). **MANY**: round 8's champion (100 iterations, capped).
  **SCRIPTED**, **NONE**. Every player plays every audit and home ball once, on that ball's own table, at limit 600.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided, no correction across them)
* **Q1, seconds of play, L600 against SCRIPTED**, the same ball, the twelve audit tables, round 6's exact sign test in log space (the same test as rounds 8 to 11). Words:
  `TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT ON NEW TABLES` /
  `TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN KEEPS THE BALL ALIVE SHORTER THAN THE SCRIPT ON NEW TABLES` /
  `TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES`.
* **Q2, seconds of play, L600 against LONG** (round 10's brain trained with the reward capped at 60), the same test, the same balls. Words:
  `TRAINING WITH THE LIMIT AT 600 SECONDS KEEPS THE BALL ALIVE LONGER THAN TRAINING WITH IT AT 60 ON NEW TABLES` /
  `... KEEPS THE BALL ALIVE SHORTER THAN ...` / `TRAINING WITH THE LIMIT AT 600 SECONDS CANNOT BE TOLD APART FROM TRAINING WITH IT AT 60 ON NEW TABLES`.
* **Described, beside the words and not as words:** the ties-dropped counts of both tests; L600 against MANY; points a ball (L600 against SCRIPTED and against LONG); balls alive at 60, 120, 300 and
  600 seconds; the per-table lines; the home balls; the eight brains' validation seconds; the training histories (best battery score by iteration); the share of L600's balls that end `still`.
  Nothing in this paragraph is a test.

## 4. Expectations, written before the code (my probabilities)
| id | expectation | % |
|---|---|---|
| R0 | the new environment at limit 60 reproduces round 8's environment to the bit over three iterations of trainer seed 1 | 95 |
| R1 | brain 1 trained twice comes out the same to the bit | 95 |
| Q1 | word: LONGER 35, CANNOT 40, SHORTER 25 | (as listed) |
| Q2 | word: LONGER 55, CANNOT 35, SHORTER 10 | (as listed) |
| P | L600's mean points a ball is below LONG's (a brain rewarded for lasting trades points for seconds) | 60 |
| A | at least 60 of L600's 1,200 audit balls (5 percent) are alive at 600 seconds (round 11: LONG 24, SCRIPTED 28) | 40 |
| V | the champion's validation mean seconds exceeds the validation mean of round 10's LONG on the same balls | 65 |
| C | all nine trainings finish inside 8 hours of wall time at four jobs | 55 |
| S | the share of L600's audit balls that end `still` (a ball lying still outside the lane for 5 seconds) is above 2 percent (round 11: four balls of 3,600) | 25 |

I priced Q2 higher than Q1 because LONG and MANY were trained on a reward that never saw a second past 60; Q1 is harder, the script lasted longest of the three in round 11 (median 73.99 s), and I have no
evidence that a hundred iterations of evolution on a 16 by 16 network finds a policy that outlasts a script told where the flippers are.

## 5. What it would and would not mean
* **Q1 LONGER**: with the reward for seconds uncapped the training can find play that lasts longer than the script on tables it has not seen, in this simulation. **CANNOT or SHORTER**: it cannot, at this recipe
  and this training length, and "the cap was the reason" is closed. Neither says anything about Visual Pinball X or a real machine, and neither says a longer or larger training would not.
* **Q2 LONGER** says the capped reward was the ruler's fault for LONG and MANY; **CANNOT** says it was not, at 100 iterations; **SHORTER** says the lifted reward did worse than the capped one, and I report it as such.
* A ball that lasts is not a ball that scores: a brain that learns to keep the ball in play by holding the flippers or by the lane's rules (the `still` end is the rule that catches the worst of it) would lengthen
  seconds and lose points. That is why the points are described beside the words.
* One simulation, tables drawn by one rule, one recipe, one champion of eight.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takePinball12.mjs baseline` records LONG, MANY, SCRIPTED and NONE at limit 600 on the audit and home balls, committed before any training. Then
`node tools/ship/takePinball12.mjs run [--jobs N]`: nine trainings and their audit, into `brain/pinball12Round.jsonl`, committed whole before `... read`. A resumed run is said in the result.
The verdict will be section 7, "The result". The run is the only long job; it is started in the background by me, polled, and nothing else heavy runs beside it.

## 7. Not in this round
Any edit to `brain/pinball/*`, `tools/ship/pinball8.mjs` or `tools/ship/pinball10.mjs`; a longer training; a larger network; a different reward (points, or a mix); any change to the table; Visual Pinball X;
the planner's `nextRounds.mjs` entry, which is not mine to edit and still reads round 1's flaw.

## 8. The result (read once, 2026-12-19, from the records committed unread at `c40f25608`)

This is the section section 6 called "section 7"; section 7 above is "Not in this round", so the result is section 8. The registration text is not edited.

**What was run, said plainly.** The training was run three times. Runs 1 and 2 (about 64 and 77 minutes) were killed by container restarts while the session sat idle, and recorded no brain; only finished jobs persist, so
nothing in the records comes from them except R0 (round 8's environment at limit 60, recorded in run 1 and kept). Run 3 resumed from that and finished the other nine jobs (eight brains, the repeat of brain 1, the audit) in
243.0 minutes, exit 0, four jobs at a time. A brain depends on its seed alone (R1 below says so to the bit), so the resumes cost wall time and nothing else. **Light work ran beside the training**, which the round's own rule
("nothing else heavy runs beside it") allows only as far as it was light: single-core gate runs and sabotage sweeps of other rounds (round H's gates, the backlog gates, round J's pure gate and its 73-sabotage sweep), each about
six seconds on one of the four cores. The jobs ran at load 4.0 throughout. It could slow a job a little and cannot change a brain; it bears on row C only (below).

### The words
| | words | counts | exact two-sided p |
|---|---|---|---|
| **Q1**, seconds, L600 against SCRIPTED, 1,200 balls on tables 501 to 512 | **TRAINED WITH THE LIMIT AT 600 SECONDS THE BRAIN CANNOT BE TOLD APART FROM THE SCRIPT ON NEW TABLES** | 609 above, 496 below, 95 equal | 0.6236 |
| **Q2**, seconds, L600 against LONG, the same balls | **TRAINING WITH THE LIMIT AT 600 SECONDS CANNOT BE TOLD APART FROM TRAINING WITH IT AT 60 ON NEW TABLES** | 616 above, 500 below, 84 equal | 0.3709 |

The ties-dropped readings, registered beside the words and not as words, say LONGER for both (Q1 609 against 496, p 7.465e-4; Q2 616 against 500, p 5.706e-4). The words are the registered ones; I report CANNOT twice and do not promote
the beside-reading. The ties are 95 and 84 of 1,200 balls; I have not looked at what they are (at most 34 of the Q1 ties can be balls both ending at the limit, since SCRIPTED has 34 balls alive at 600).

### The rows
| id | forecast | what happened | |
|---|---|---|---|
| R0 | 95 | the new environment at limit 60 is round 8's to the bit over three iterations of trainer seed 1 (the read's checks hold) | HELD |
| R1 | 95 | brain 1 trained twice is the same to the bit (the recheck; the read's checks hold) | HELD |
| Q1 | LONGER 35, CANNOT 40, SHORTER 25 | CANNOT | the word I rated most likely, at 40 |
| Q2 | LONGER 55, CANNOT 35, SHORTER 10 | CANNOT | **MISSED**: the word I rated most likely (LONGER, 55) is the one the registered test did not give |
| P | 60 | L600 808 points a ball against LONG 4,691 (and SCRIPTED 2,932, MANY 3,836) | HELD |
| A | 40 | 480 of 1,200 audit balls alive at 600 seconds (40 percent; the line was 60 balls) | HELD, and my size was far off: eight times the line, against 24 (LONG) and 28 (SCRIPTED) in round 11 |
| V | 65 | champion brain 4 validation mean 277.35 s; round 10's LONG on the same balls 76.51 | HELD |
| C | 55 | run 3: 243.0 min (4.05 h) at four jobs; counting the roughly 141 minutes the two killed runs lost, about 6.4 h | HELD, inside 8 h either way |
| S | 25 | 0 of 1,200 L600 audit balls end `still` | **MISSED** as a claim (the claim was "above 2 percent"; the 75 I put on "not" was right) |

Six of the seven yes/no claims came true; the two wrong forecasts are Q2's favoured word and S, and A held with the size wrong by a factor of eight.

### What the numbers beside the words say (described, not tested)
| player | mean s | median s | mean points | alive at 60 / 120 / 300 / 600 | still | home mean s |
|---|---|---|---|---|---|---|
| L600 (brain 4) | 251.96 | 34.92 | 808 | 516 / 482 / 480 / 480 | 0 | 212.22 |
| LONG | 98.48 | 42.57 | 4,691 | 477 / 252 / 111 / 35 | 1 | 74.86 |
| MANY | 91.66 | 43.88 | 3,836 | 483 / 242 / 89 / 35 | 2 | 60.38 |
| SCRIPTED | 101.36 | 48.93 | 2,932 | 531 / 283 / 101 / 34 | 1 | 68.85 |
| NONE | 5.49 | 5.56 | 126 | 0 / 0 / 0 / 0 | 0 | 6.44 |

The mean seconds of L600 is two and a half times LONG's and SCRIPTED's, and its median is lower than both. The sign test sees the median side of that and not the size of the other. **The champion is two-humped**, which
I counted from the committed audit records after the read (an unregistered look, described and not scored): 720 of its 1,200 balls drain after a mean of 19.9 seconds (median 14.0), and 480 run to the 600-second limit
(end `time`, none `still`) and score a mean 962 points (median 500) in those ten minutes, against 705 points for the balls that drain. At the limit by table: 22, 79, 39, 41, 40, 59, 25, 34, 19, 64, 23, 35 of 100
(tables 501 to 512). On points L600 is behind SCRIPTED (275 above, 798 below, 127 equal) and LONG (197, 880, 123). That is the trade section 5 named: a brain rewarded for seconds can lengthen seconds and lose points. **I have
not watched what the 480 balls do** (the `still` rule is the rule that was meant to catch the worst of it, and it caught none); what they do is the next question and I do not call it holding the flippers or any other
name here.

L600 against MANY on seconds: 639 above, 478 below, 83 equal. Against NONE: 1,028, 102, 70. At home (round 4's table, balls 1021301 to 1021400): L600 212.22 s a ball, LONG 74.86, SCRIPTED 68.85; L600 against SCRIPTED 51 above, 49
below, 0 equal; against LONG 50, 49, 1.

The eight brains' validation mean seconds at limit 600 (ten tables, 100 balls): 1: 78.15, 2: 251.11, 3: 87.80, 4: 277.35, 5: 102.16, 6: 96.57, 7: 88.40, 8: 55.03. Two of eight (brains 2 and 4) found something that lasts; six sit
where round 10's LONG sits (76.51). The champion is the best of eight on a hundred validation balls and then audited on fresh tables, so the audit is not selected on; "one champion of eight" is the section 5 caveat and it
stands. The last battery return of each brain's training (iteration 99; first record at iteration 0): 1: 109.7, 2: 184.5, 3: 80.5, 4: 280.6, 5: 73.5, 6: 114.1, 7: 100.7, 8: 136.5. Brain 4 and brain 2 are the two highest in
training too.

### What it says and what it does not
* **Q1, Q2 CANNOT**: on the registered sign test, at this recipe and this training length, the brain trained with the limit at 600 cannot be told apart from the script, nor from the brain trained with the limit at 60, on
  whether a new table's ball lasts longer. Section 5 reads this as closing "the cap was the reason" at this recipe. I add that the test does not see the size of what changed: the mean seconds rose two and a half times and
  40 percent of the balls now last the whole ten minutes, while the points fell to under a fifth of LONG's.
* It does **not** say the lifted reward found nothing. It says what it found, by the registered test, is not "lasts longer on most balls", and by the described numbers is "lasts to the limit on two balls in five and drains
  quickly on the rest, at much lower points". One simulation, one rule for the tables, one recipe, one champion of eight, nothing said about Visual Pinball X or a real machine.
* **Not done:** watching the 480 balls; anything with a reward that includes points; a longer training; checking the ties. Pinball round 13 (backlog entry `pinball-round-13`) names this round's words as its upstream; its text said "section 7"
  and now says section 8, which is this one (a correction to my own entry, in the same commit as this section).

**Gate and sabotage record.** The gate of this round (`tools/ship/pinball12-selfcheck.mjs`, swept by sabotages S01 to S41, each logged in its header) was green before the training began and is re-run after this
section was written; this section changes no code. No threshold or word was moved after the registration.
