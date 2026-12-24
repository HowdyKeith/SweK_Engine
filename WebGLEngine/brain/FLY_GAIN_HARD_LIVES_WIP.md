# Does the correction help the hard lives more, when a life's hardness is read in other gusts? (registration)

**Registered 2026-12-23, before any code of this round exists and before any of its lives has been flown.** The compass series, the
row `fly-gain-hard-lives`. Keith chose it, to follow escape round 35.

## 1. Why this is asked, and what was looked at before this was written
* **The even-cut round** (`brain/FLY_GAIN_EVEN_CUT_WIP.md` sections 7 and 8) took back this series' most repeated finding, that the
  correction helps the lives the fly homes badly on and costs the ones it homes well on. The lives had been sorted by homes that also
  stood in the difference measured, so a life with unlucky gusts was called hard and then "helped" back to its usual home. It left one
  thing open: cut evenly, the full correction and the correction laid only on the way home still helped the LOW half a little more,
  and an even cut cannot say whether that is real. Its remedy is this round: **sort the lives by homes flown in other gusts.**
* **A scratch prototype** (120 lives of mixedLives(910000000, 120), no round's; 8 of the 48 flies, each with two gust draws of its own
  a life, one to sort by and one to measure in):
  * A life's hardness outlasts its gusts: the lives' mean OWN homes correlate 0.63 between the two draws. With 48 flies about 0.9 of
    the spread of those means would be the life's own.
  * The full correction less OWN: +0.029 over all lives; on the half sorted LOW in other gusts +0.056, HIGH +0.002. Sorted in the same
    gusts, the old way: +0.070 and -0.012.
  * The correction on the way home only, less OWN: +0.036; LOW +0.027, HIGH +0.044 -- the other way round. In the same gusts +0.049
    and +0.022.
  * From those flights, 48 flies on 1,200 lives would give a standard error of about 0.002 on Q1's signed mean and 0.003 on Q2's.
  Section 4's numbers lean on these. They are 120 lives and 8 flies, and they are not a test.

## 2. The lives, the gusts and the flights
* **The scene** is the 26-type homing life of every round of this series with one change: **the gusts come from a stream of their
  own.** A life's seed still sets its landmarks and its goals; a second number, the gust draw, sets when each gust comes and how large
  it is, by the scene's own rule (every 40 to 79 ticks from tick 500, a normal draw of sd 0.4 radians). So one life can be flown in as
  many different gusts as wanted. Since goals and gusts no longer share a stream, a seed's goals here are not the plain scene's.
* **The flies**: C26, the 48 committed flies of every round of this series (HOMEP, COURSE64, HOME16 and H16BYC, draws 1 to 12).
* **The lives**: **K11** = mixedLives(870000000, 1200) and **K12** = mixedLives(880000000, 1200), no earlier round's.
* **Every fly on every life, four flights.** One in the life's **sorting gusts** for that fly, with its own tally (**SORT**). Three in
  its **measuring gusts**, all three in the same ones: its own tally (**OWN**), the full correction (**CORR**, g 2, tau 175), and the
  correction on the way home only (**AFTER**, g 0 then 2). The fly at place i of the 48 (0 to 47) sorts in gust draw 2i + 1 and
  measures in 2i + 2, so no two flights of a life share gusts but the three compared.
* **Unit: the life.** Each home is the life's mean over the 48 flies. A life is **LOW** (hard) when its mean SORT home is under the set's
  601st of 1,200 sorted, else **HIGH** (easy). Nothing measured is in the sorting.

## 3. The questions (read ONCE from the committed records; alpha 0.01; the checks first)
Each on the many-lives rule (Student's t and a 99% percentile bootstrap over lives, 100,000 resamples, mulberry32 seed 20261224, one
stream: Q1 K11, Q1 K12, Q2 K11, ... Q3 K12; a set's word needs both to agree) and a word needs both sets.
* **Q1**: CORR - OWN on a LOW life, minus it on a HIGH one. `SORTED BY HOMES FLOWN IN OTHER GUSTS, THE FULL CORRECTION HELPS THE HARD
  LIVES MORE THAN THE EASY ONES` / `SORTED BY HOMES FLOWN IN OTHER GUSTS, THE FULL CORRECTION HELPS THE HARD LIVES LESS THAN THE EASY
  ONES` / `SORTED BY HOMES FLOWN IN OTHER GUSTS, THE FULL CORRECTION CANNOT BE TOLD TO HELP EITHER MORE`.
* **Q2**: CORR - OWN on the 600 HIGH lives alone. `ON THE EASY LIVES THE FULL CORRECTION FINDS HOME BETTER THAN THE FLY'S OWN TALLY` /
  `ON THE EASY LIVES THE FULL CORRECTION FINDS HOME WORSE THAN THE FLY'S OWN TALLY` / `ON THE EASY LIVES THE FULL CORRECTION CANNOT BE
  TOLD FROM THE FLY'S OWN TALLY`. This is the withdrawn claim, asked cleanly.
* **Q3**: AFTER - OWN, signed as Q1. `SORTED BY HOMES FLOWN IN OTHER GUSTS, CORRECTING ONLY ON THE WAY HOME HELPS THE HARD LIVES MORE
  THAN THE EASY ONES` / `... HELPS THE HARD LIVES LESS THAN THE EASY ONES` / `... CANNOT BE TOLD TO HELP EITHER MORE`.
* Three words at 0.01, no correction across them.
* **The checks**: every fly on each set once with its committed weights and a home in [0, 1] for every life all four ways; on K11 also
  K1's first three lives in the **plain** scene as OWN, CORR and AFTER, the set-off mixed round's committed homes to the bit; HOMEP
  draw 1 on K11's first 50 lives a second time, the same.
* **Described, not tested**: LOW and HIGH of each way less OWN; the same sorted on the measuring gusts' own OWN homes (the old cut, on
  the same flights); how SORT and OWN life means correlate; CORR - AFTER, what the way out's part does, on each half; the gain by
  quarters of the sort.

## 4. Expectations, written before the code
* Q1 MORE 92, CANNOT 7, LESS 1. Q2 CANNOT 60, WORSE 27, BETTER 13. Q3 LESS 62, CANNOT 23, MORE 15.
* Described: the old cut on these flights shows a larger LOW - HIGH gap for CORR than the clean one on both sets (97). SORT and OWN life
  means correlate above 0.8 on both sets (85).

## 5. What it would and would not mean
* **Q1 MORE** would say that hardness is a property a life keeps, and that the full correction is worth more there: the withdrawn
  finding's first half, on ground that holds. **Q2** says whether its second half, the cost on easy lives, was ever real.
* **Q3 LESS beside Q1 MORE** would say the two corrections help different lives, the way out's part being what serves the hard ones.
* Hard and easy here are of this fly's own tally in this scene. Nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyGainHardLives.mjs run [--jobs N]`: 96 jobs (48 flies on two sets, 4,800 flights each, about 15 minutes) and the
recheck, about 24 core-hours, into `brain/flyGainHardLivesRound.jsonl`, committed whole before `... read`. It starts after escape round
35's run ends. A resumed run is said in the result. The verdict will be section 7, "The result".
