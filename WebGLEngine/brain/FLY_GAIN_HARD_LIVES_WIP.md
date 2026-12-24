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

## 7. The result (read once, 2026-12-24, from `brain/flyGainHardLivesRound.jsonl` as committed unread at 06ce100c7; sha256 72d1c61927a2...)
**The run, said plainly: it was stopped once and resumed.** It began at 17:57 UTC on 2026-12-23. The container was taken away some time
after 20:05 UTC with 30 of its 97 records written. The same command, started again at 21:13 UTC, ran the 67 that were missing in 264.4
minutes. The part file was whole and was not read. The checks held: the set-off mixed file as committed, 48 flies on both sets once each
with their committed weights, a home for every life in all four flights, the tie lives to the bit, HOMEP draw 1 the same twice.

| less OWN, sorted by homes flown in other gusts | K11: mean, t, 99% | K12: mean, t, 99% |
|---|---|---|
| Q1, CORR, signed (half of hard less easy; 1,200 lives) | +0.0034, 1.51, [-0.0024, +0.0092] | +0.0080, 3.50, [+0.0022, +0.0140] |
| Q2, CORR on the easy lives (600) | +0.0273, 11.45, [+0.0211, +0.0334] | +0.0241, 9.65, [+0.0175, +0.0304] |
| Q3, AFTER, signed (1,200 lives) | -0.0088, -5.22, [-0.0131, -0.0044] | -0.0088, -5.46, [-0.0130, -0.0047] |

* **Q1**: `SORTED BY HOMES FLOWN IN OTHER GUSTS, THE FULL CORRECTION CANNOT BE TOLD TO HELP EITHER MORE`
* **Q2**: `ON THE EASY LIVES THE FULL CORRECTION FINDS HOME BETTER THAN THE FLY'S OWN TALLY`
* **Q3**: `SORTED BY HOMES FLOWN IN OTHER GUSTS, CORRECTING ONLY ON THE WAY HOME HELPS THE HARD LIVES LESS THAN THE EASY ONES`

**Described, not tested.** Each half's gain over OWN, sorted in other gusts:

| | K11 hard | K11 easy | K12 hard | K12 easy |
|---|---|---|---|---|
| CORR, the full correction | +0.0340 | +0.0273 | +0.0402 | +0.0241 |
| AFTER, on the way home only | +0.0320 | +0.0495 | +0.0306 | +0.0483 |
| CORR - AFTER, what the way out's part does | +0.0021 | -0.0222 | +0.0095 | -0.0242 |

The old way, sorted on the measuring gusts' own OWN homes, gives CORR hard +0.0431 easy +0.0182 on K11 and +0.0431, +0.0211 on K12. SORT
and OWN life means correlate 0.887 and 0.883. By quarters of the sort, hardest first, CORR gains +0.0461 +0.0220 +0.0325 +0.0221 on K11
and +0.0478 +0.0325 +0.0268 +0.0214 on K12.

**Against the expectations:** Q1 MORE (92): **did not come**; CANNOT, given 7, did. Q2 CANNOT (60): **did not come**; BETTER, given 13, did.
Q3 LESS (62): **came**. The old cut's gap for CORR larger than the clean one on both sets (97): **came**. SORT and OWN above 0.8 on both
(85): **came**. The two misses are the prototype's: 8 flies on 120 lives had put the full correction at +0.056 on hard lives and +0.002 on
easy ones, and I leaned on it far too hard.

**What it says.**
* **The full correction does not cost the lives the fly homes well on. It helps them**, by about 0.025 a life on both sets. The even-cut
  round could only withdraw the old claim; sorted fairly, the claim is wrong for these flies and lives.
* **Whether it helps hard lives more is not settled.** K12 alone says so and K11 does not, and a word needs both. Hard less easy is
  +0.0067 and +0.0161; the intervals leave room for anything from nothing to about 0.028.
* **Corrected only on the way home, the easy lives gain more than the hard ones**, by about 0.018 on both sets. So the small lean to the
  hard half that an even cut had left AFTER with (section 8 of the even-cut note) was the cut's too: sorted fairly it leans the other way.
* CANNOT is not a proof of nothing. Hard and easy are this tally's own in this scene; nothing here is of the animal.

**Seen after the reading, and not tested.**
* **Most of what these rounds had called a hard life was that life's gusts.** In the earlier rounds all 48 flies met the same gusts on a
  life; here each fly had its own. The spread of a life's mean OWN home (its sd over lives) falls from 0.278 and 0.282 on the set-off
  mixed round's K1 and K2 to 0.118 and 0.112 here, and that of CORR - OWN from 0.239 and 0.238 to 0.071 and 0.073. The same old cut that
  read LOW +0.1366 HIGH -0.0686 on K1 reads +0.0431 and +0.0182 on K11.
* **Gusts of a fly's own make a set of lives worth about eight times as many.** AFTER less CORR over all lives, CANNOT BE TOLD on four
  sets and closed as too dear to ask (`fly-gain-after-vs-corr-power`, sized at an sd of 0.213 a life), has an sd of 0.073 here: +0.0101
  (t 4.75) on K11 and +0.0073 (t 3.49) on K12, correcting only on the way home the better on both. It was not a question of this round
  and carries no word; two fresh sets of 1,200 to 1,500 lives would do to ask it.
* The full correction's extra gain, if there is one, sits in the hardest quarter: hardest less easiest is +0.0240 (Welch's t 3.85) and
  +0.0264 (4.11). The quarter was picked out after seeing.

**Added 2026-12-24, after `brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md` was read.** What was seen here after the reading was asked on two fresh sets
of 1,500 lives. AFTER less CORR over all lives **cannot be told**: +0.0049 (t 2.48) on K13 and +0.0114 (t 5.90) on K14, one set of two. That
AFTER's lead is **larger on the easy lives** is told on both, sorted by one half of the flies and measured on the other: +0.0199 and +0.0203
there, -0.0100 and +0.0025 on the hard ones.
