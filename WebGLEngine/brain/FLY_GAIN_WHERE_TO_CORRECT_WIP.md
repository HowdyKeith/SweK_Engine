# Correct only on the way home, or all the way? (registration)

**Registered 2026-12-24, before any code of this round exists and before any of its lives has been flown.** The compass series, the row
`fly-gain-where-to-correct`. It reopens `fly-gain-after-vs-corr-power`, which Keith had closed on 2026-12-17 as too small to matter for
its price; Keith reopened it on 2026-12-24, once the price had fallen, ahead of escape round 36.

## 1. Why this is asked, and what was looked at before this was written
* **The question has been left open four times.** The fly's own tally can be corrected all the way (**CORR**, g 2 on the way out and on
  the way home) or only after the turn (**AFTER**, g 0 and then 2). Both home better than the fly's own over all lives. AFTER less CORR
  was CANNOT BE TOLD on four sets (J1 +0.0119, J2 -0.0022, K1 +0.0064, K2 +0.0078), and telling a difference that small was sized at about
  130 core-hours, because a life's difference had a spread (sd) of 0.213.
* **That spread was mostly weather.** All 48 flies had met the same gusts on a life. The hard-lives round (`brain/FLY_GAIN_HARD_LIVES_WIP.md`
  section 7) gave each fly gusts of its own and the sd fell to 0.073. AFTER less CORR over all its lives was +0.0101 (t 4.75) and +0.0073
  (t 3.49). That was seen after the reading, was not a question of that round and carries no word. This round asks it on lives no one has
  flown.
* **Also looked at, on that round's committed homes** (K11 and K12, already read): sorting each life as hard or easy by one half of the
  flies and measuring it with the other half, both ways round, as section 3 lays down. AFTER's lead was larger on the easy lives: signed
  +0.0097 (t 4.78) and +0.0096 (t 4.87), hard +0.0004 and -0.0022, easy +0.0198 and +0.0169. The two halves' scores correlate 0.861 and
  0.854. Section 4's numbers lean on these; they are not a test.

## 2. The lives, the gusts and the flights
* **The scene** is the hard-lives round's (`brain/rl/gustDrawEnv.mjs`): the 26-type homing life whose gusts come from a stream of their
  own, set by the life's seed and a gust draw.
* **The flies**: C26, the 48 committed flies of every round of this series (HOMEP, COURSE64, HOME16 and H16BYC, draws 1 to 12).
* **The lives**: **K13** = mixedLives(930000000, 1500) and **K14** = mixedLives(940000000, 1500), no earlier round's.
* **Every fly on every life, two flights in the same gusts**: CORR and AFTER, tau 175. The fly at place i of the 48 (0 to 47) flies in gust
  draw i + 1, so no two flies share a life's gusts and each fly's two flights do.
* **Unit: the life.** 1,500 because at an sd of 0.073 a set of 1,472 tells +0.0073, the smaller of the two leads seen, nine times in ten.

## 3. The questions (read ONCE from the committed records; alpha 0.01; the checks first)
Each on the many-lives rule (Student's t and a 99% percentile bootstrap over lives, 100,000 resamples, mulberry32 seed 20261225, one
stream: Q1 K13, Q1 K14, Q2 K13, Q2 K14; a set's word needs both to agree) and a word needs both sets.
* **Q1**: a life's AFTER - CORR, the mean over the 48 flies. `CORRECTING ONLY ON THE WAY HOME FINDS HOME BETTER THAN CORRECTING ALL THE
  WAY` / `CORRECTING ONLY ON THE WAY HOME FINDS HOME WORSE THAN CORRECTING ALL THE WAY` / `CORRECTING ONLY ON THE WAY HOME CANNOT BE TOLD
  FROM CORRECTING ALL THE WAY`.
* **Q2**: whether that lead is larger on easy lives. The flies are split by place, even and odd (six draws of every arm in each half). For
  each half a life is hard when its mean home over that half's flies and both ways is under the set's 751st of 1,500 sorted, else easy.
  A life's number is the mean of two: the even flies' AFTER - CORR, plus if the **odd** flies call it easy and minus if hard, and the same
  with the halves changed about. No flight is both in the sorting and in what it sorts, and no gust is shared between them. `THE LEAD OF
  CORRECTING ONLY ON THE WAY HOME IS LARGER ON THE EASY LIVES THAN ON THE HARD ONES` / `THE LEAD OF CORRECTING ONLY ON THE WAY HOME IS
  SMALLER ON THE EASY LIVES THAN ON THE HARD ONES` / `THE LEAD OF CORRECTING ONLY ON THE WAY HOME CANNOT BE TOLD TO DIFFER BETWEEN THE
  EASY LIVES AND THE HARD ONES`.
* Two words at 0.01, no correction across them.
* **The checks**: every fly on each set once with its committed weights and a home in [0, 1] for every life both ways; on K13 also K11's
  first three lives in the fly's measuring gusts of the hard-lives round, that round's committed CORR and AFTER homes to the bit; HOMEP
  draw 1 on K13's first 50 lives a second time, the same.
* **Described, not tested**: AFTER - CORR on the hard and on the easy lives, each half of the flies on the other's sorting; how the two
  halves' scores correlate; AFTER - CORR of each of the four arms, and on how many of the 48 flies AFTER is ahead.

## 4. Expectations, written before the code
* Q1 BETTER 88, CANNOT 11, WORSE 1. Q2 LARGER 95, CANNOT 5, SMALLER under 1.
* Described: AFTER - CORR on the hard lives lies between -0.010 and +0.010 on both sets (88). AFTER is ahead on more than 30 of the 48 flies
  on both sets (70).

## 5. What it would and would not mean
* **Q1 BETTER** would close the question: the way out is better left alone, and AFTER is the correction to use in this series from here.
  The difference is small whatever the word (under 0.02 of a home), and the result will say so.
* **Q1 CANNOT** would leave CORR and AFTER as alike as 3,000 lives can show, and the question would be closed for good.
* **Q2 LARGER** would say the way out's correction costs the lives that were going well and gives about nothing on the others. It would
  not say how a fly could know which life it is in.
* Of these flies in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyGainWhereToCorrect.mjs run [--jobs N]`: 96 jobs (48 flies on two sets, 3,000 flights each, about 10 minutes) and
the recheck, about 16 core-hours, into `brain/flyGainWhereToCorrectRound.jsonl`, committed whole before `... read`. A resumed run is said in
the result. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-24, from `brain/flyGainWhereToCorrectRound.jsonl` as committed unread at 3bcf2e1a5; sha256 8b993198cc87...)
**The run, said plainly: it was stopped once and resumed.** It began at 03:06 UTC on 2026-12-24. The container was taken away at 05:07 with
45 of its 97 records written. The same command, started again at 08:19, ran the 52 that were missing in 176.2 minutes. The part file was
whole and was not read. The checks held: the hard-lives file as committed, 48 flies on both sets once each with their committed weights,
a home for every life both ways, the tie lives to the bit, HOMEP draw 1 the same twice.

| AFTER less CORR (1,500 lives a set) | K13: mean, t, 99% | K14: mean, t, 99% |
|---|---|---|
| Q1, over all lives | +0.0049, 2.48, [-0.0003, +0.0100] | +0.0114, 5.90, [+0.0064, +0.0164] |
| Q2, + on the easy lives and - on the hard (half the gap) | +0.0150, 8.02, [+0.0102, +0.0198] | +0.0089, 4.92, [+0.0042, +0.0136] |

* **Q1**: `CORRECTING ONLY ON THE WAY HOME CANNOT BE TOLD FROM CORRECTING ALL THE WAY`
* **Q2**: `THE LEAD OF CORRECTING ONLY ON THE WAY HOME IS LARGER ON THE EASY LIVES THAN ON THE HARD ONES`

**Described, not tested.**

| | K13 | K14 |
|---|---|---|
| mean home, CORR and AFTER | 0.6346, 0.6395 | 0.6338, 0.6452 |
| AFTER less CORR on the hard lives | -0.0100 | +0.0025 |
| AFTER less CORR on the easy lives | +0.0199 | +0.0203 |
| by arm: HOMEP, COURSE64, HOME16, H16BYC | +0.0020 +0.0097 +0.0031 +0.0049 | +0.0080 +0.0156 +0.0089 +0.0130 |
| flies on which AFTER is ahead | 33 of 48 | 40 of 48 |

The two halves of the flies agree on what is a hard life: their scores correlate 0.853 and 0.861, and they call 1,218 and 1,238 of the 1,500
lives the same.

**Against the expectations:** Q1 BETTER (88): **did not come**; CANNOT, given 11, did. Q2 LARGER (95): **came**. AFTER less CORR between -0.010
and +0.010 on the hard lives of both sets (88): **did not come**, by 0.00003 (K13's is -0.01003). AFTER ahead on more than 30 of the 48
flies on both sets (70): **came**.

**What it says.**
* **Over all lives the round does not settle it.** K14 alone says correcting only on the way home is better; K13 leans the same way and falls
  short (its interval reaches 0.0003 below nothing), and a word needs both. I had expected both sets to tell it.
* **Section 5 says that this answer closes the question for good, and it does.** No third pair of sets is asked for. But that section's
  "as alike as 3,000 lives can show" was badly put: K14 by itself tells them apart. CANNOT is a rule's answer here, not a sign of no
  difference.
* **Where the lead sits is told, on both sets.** On the lives that go well, correcting the way out as well costs about 0.020 of a home. On
  the hard lives the two are about level, on one set a little behind and on the other a little ahead.
* What a user of the tally can take from it: neither way is shown better over all lives, and correcting only on the way home is the one that
  spares the lives that go well. That is a choice and not a verdict.
* Hard and easy are this tally's own in this scene, and how a fly could know which life it is in is not asked. Nothing here is of the animal.

**Seen after the reading, and not tested.**
* The lead has the same sign on all four sets flown with gusts of each fly's own: K11 +0.0101 (t 4.75), K12 +0.0073 (3.49), K13 +0.0049
  (2.48), K14 +0.0114 (5.90). K13 and K14 taken as one set of 3,000 lives give +0.0082 (t 5.88). The rule registered was two sets that each
  tell it, and this is not that rule; pooling was thought of after K13 had fallen short, so it carries no word.
* A true lead of 0.0082 with this spread is told on both sets 89 times in 100, by the same arithmetic. So the miss is of the ordinary kind.
* 33 of the 48 flies are ahead on both sets and 8 are behind on both.
