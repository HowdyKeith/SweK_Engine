# Starting again when a training is failing: does it keep the late jump without the lost flies? (registration)

**Registered 2026-12-23, before any code of this round exists and before any of its draws has been trained.** Escape round 35 of
this series, the row `fly-escape-again`. Keith chose it, ahead of the compass round on sorting lives by other gusts.

## 1. What was looked at before this was written
* **Round 34** (`brain/FLY_ESCAPE_LATE_JUMP_WIP.md` section 7): without the hand-written reflex start no trained fly ends at the
  early jump, but about one training in five is LOST (audit score below 0.90): 10 of 48. With the start none is lost, and about half
  end at the early jump (24 of 48 in round 23, 27 of 48 in round 34's NEAR arm).
* **The trainings' own returns at the last iteration (149), in those committed records.** Without the start: the lost ones 0.269 to
  0.753, the late ones 0.947 to 0.957 (both arms, 96 trainings). With the start: the early ones 0.926 to 0.931, the late ones 0.940
  to 0.954 in round 23, and 0.926 to 0.955 in NEAR. Nothing lies between 0.931 and 0.940. So one cutoff, **0.935**, marks a lost
  training without the start and an early one with it.
* **Round 32** (`brain/FLY_ESCAPE_RESTART_WIP.md`) restarted another circuit's trainings on a warning at iteration 75 and could not
  be told apart from one training. This round waits for the last iteration, where round 34's groups are clean.
* **How many draws**, from those rates alone (a try without the start is late 79 times in 100, with it 44 to 50): 128 draws and up to
  three tries give Q1 all but certain and Q2 a 90 to 99 in 100 chance of its word.
  **Corrected 2026-12-23, before any training of this round:** one return does lie between them, 0.937 (NEAR draw 3508, a late fly:
  audit 0.9419); the gap the cutoff sits in is 0.931 to 0.937. The gate found it. The cutoff has not moved, and it still sorts all 192
  as said: every lost and every early training below it, and above it only late ones.
* The cutoff was chosen after seeing those 192 trainings. No training of this round has been seen.

## 2. The rule and the two arms (128 draws)
* **A try** is one training with round 3's recipe on round 5's real escape circuit (454 weights) in the take-off scene, exactly as
  rounds 23 and 34 trained it. Draw k (1 to 128) has three tries: **4000 + k, 4200 + k and 4400 + k**, used by no earlier round.
  A try's number sets both its random network and the lives it trains on.
* **The rule:** train the first try. **If its own return at iteration 149 is below 0.935, start again** with the next, up to three
  tries. The fly kept is the first try at or above 0.935, or, when none is, the one with the highest own return (the first on a tie).
  The audit score never chooses.
* **NOSTART**: round 34's NOSTART arm, no reflex start. **START**: round 23's arm, the reflex start. Both under the same rule, on the
  same tries.
* Only the tries the rule asks for are trained.

## 3. The questions (read ONCE from the committed records; alpha 0.01 each, two-sided; the checks first)
* **Q1, does the rule lose fewer flies?** NOSTART under the rule against NOSTART's first try kept whatever comes (ONE), paired by k:
  the draws where exactly one of the two is LOST (audit below 0.90), McNemar's exact test. Words: `STARTING AGAIN WHEN A TRAINING'S
  OWN RETURN IS LOW LOSES FEWER FLIES THAN ONE TRY` / `STARTING AGAIN WHEN A TRAINING'S OWN RETURN IS LOW LOSES MORE FLIES THAN ONE
  TRY` / `STARTING AGAIN WHEN A TRAINING'S OWN RETURN IS LOW CANNOT BE TOLD APART FROM ONE TRY ON LOST FLIES`.
* **Q2, is the reflex start still in the way when it gets the same rule?** NOSTART against START, both under the rule, paired by k:
  the draws where exactly one of the two is LATE (audit 0.935 or above), the same test. Words: `UNDER THE SAME RULE, TRAINING WITHOUT
  THE REFLEX START FINDS THE LATE JUMP MORE OFTEN THAN TRAINING FROM IT` / `UNDER THE SAME RULE, TRAINING WITHOUT THE REFLEX START
  FINDS THE LATE JUMP LESS OFTEN THAN TRAINING FROM IT` / `UNDER THE SAME RULE, TRAINING WITHOUT THE REFLEX START CANNOT BE TOLD APART
  FROM TRAINING FROM IT ON THE LATE JUMP`.
* **Q3, the model:** NOSTART's 128 kept flies against the published Giant Fiber model fly's committed 0.9587, the exact sign test.
  Words: `STARTED AGAIN WHEN ITS RETURN IS LOW, THE TRAINED ESCAPE CIRCUIT ESCAPES BETTER THAN THE PUBLISHED GIANT FIBER MODEL` /
  `... ESCAPES WORSE THAN ...` / `... CANNOT BE TOLD APART FROM ...`.
* Three tests at 0.01 each, no correction across them.
* **The checks**: every try the rule asks for is there once and whole, and no other; the registered recipe, wiring and weights that
  hash; first try 4001 of each arm trained a second time, the same to the bit; round 23's file as committed and passing its checks.
* **Described, not tested**: each way's LOST, EARLY (0.90 to 0.935) and LATE flies, its mean, median and least score, and its cost in
  trainings a draw; how often the cutoff and the audit disagree (a kept fly at or above 0.935 on its own return that is not LATE, a
  try thrown away that was).

## 4. Expectations, written before the code
* Q1 FEWER 97, CANNOT 3, MORE 0. Q2 MORE 88, CANNOT 12, LESS 0. Q3 WORSE 97, CANNOT 2, BETTER 1.
* Described: NOSTART under the rule loses 0 to 5 of 128 (85), and START none (92). Trainings a draw: NOSTART 1.15 to 1.45 (85), START
  1.55 to 2.05 (85). NOSTART's mean above START's (75): a lost fly costs far more than an early one, so three or four lost ones
  would be enough to undo it.

## 5. What it would and would not mean
* **Q1 FEWER** is close to built in: it follows if a training's own return goes on telling a lost fly, as it did in round 34. What it
  would add is that this holds on fresh draws, and that a second try is not lost too (round 32's restarts failed about twice as often
  as its first tries).
* **Q2 MORE** would say the hand-written start costs the late jump even when its early flies are thrown away by the same rule. The
  cost in trainings is said beside it.
* **Q3** is the bar the series has not reached by training alone.
* None of it is of the animal.

## 6. The cost and the run (the gate never runs it)
`node tools/ship/takeFlyEscapeAgain.mjs run [--jobs N]` writes `brain/flyEscapeAgainRound.jsonl`: the 256 first tries and two
rechecks, then the second tries the rule asks for, then the third; about 390 trainings at about 2.4 minutes. The command must read the
returns to know which tries to start; it prints none of them, nor which draws went on, and the count of jobs it prints is all that can
be seen before the file is committed whole. Then `... read`. A resumed run is said in the result. The verdict will be section 7, "The
result".

## 7. The result (read once, 2026-12-23, from `brain/flyEscapeAgainRound.jsonl` as committed unread at 00e3f02fa; sha256 e81feef9e3b0...)
The checks held: round 23's file as committed and passing its checks, every try the rule asks for there once and whole and no other,
and try 4001 of each arm the same twice. The run was at 4 jobs, in one piece: 418 records (416 trainings and the two rechecks) in 254.6
minutes.

* **Q1, lost flies**: the rule alone loses 0, one try alone 32, both 4, neither 92; exact two-sided p 4.7e-10.
  `STARTING AGAIN WHEN A TRAINING'S OWN RETURN IS LOW LOSES FEWER FLIES THAN ONE TRY`
* **Q2, late flies**: NOSTART alone is late on 22 draws, START alone on 3, both 102, neither 1; p 1.6e-4.
  `UNDER THE SAME RULE, TRAINING WITHOUT THE REFLEX START FINDS THE LATE JUMP MORE OFTEN THAN TRAINING FROM IT`
* **Q3, the model**: 13 of 128 above the model fly's 0.9587, 115 below; p 1.4e-21.
  `STARTED AGAIN WHEN ITS RETURN IS LOW, THE TRAINED ESCAPE CIRCUIT ESCAPES WORSE THAN THE PUBLISHED GIANT FIBER MODEL`

**Described, not tested** (128 draws each):

| | mean | median | least | LOST | EARLY | LATE | trainings a draw |
|---|---|---|---|---|---|---|---|
| NOSTART, one try | 0.8474 | 0.9557 | 0.2840 | 36 | 0 | 92 | 1 |
| NOSTART, the rule | 0.94837 | 0.9560 | 0.5992 | 4 | 0 | 124 | 1.336 |
| START, one try | 0.9357 | 0.9260 | 0.9196 | 0 | 77 | 51 | 1 |
| START, the rule | 0.94842 | 0.9525 | 0.9226 | 0 | 23 | 105 | 1.914 |

NOSTART began 128, 36 and 7 tries, of them low 36, 7 and 4. START began 128, 77 and 40, of them low 77, 40 and 24. The cutoff and the
audit disagreed on two trainings of 416: START's tries 4309 and 4491 were thrown away (returns 0.9259 and 0.9338) and were late.

**Against the expectations:** Q1 FEWER (97): **came**. Q2 MORE (88): **came**. Q3 WORSE (97): **came**. NOSTART loses 0 to 5 of 128 (85):
**came** (4). START none (92): **came**. Trainings a draw, NOSTART 1.15 to 1.45 (85) and START 1.55 to 2.05 (85): **came**, both (1.336 and
1.914). NOSTART's mean above START's (75): **missed**. START's is above by 0.00005: they are level.

**What it says, and what it does not.**
* The rule works on fresh draws: from 36 lost flies in 128 to 4, for a third more training. The lost flies are thrown away by their own
  return, without a look at a test score.
* The hand-written start is in the way even when its early flies are thrown away by the same rule: 105 late flies against 124, for 1.914
  trainings a draw against 1.336.
* **On the mean the two are level**, and which to use depends on what a lost fly costs. Four lost flies in 128 are enough to undo what
  the other 124 gain. With the start no fly is lost, and the least is 0.9226; without it the least is 0.5992.
* Q1 was close to built in, as section 5 says. What it adds is that second tries are mostly good: 29 of 36.
* The model's lead stands. It is small for the flies the rule finds (median 0.9560 against 0.9587), and only 13 of 128 are above it.

**Read after seeing the scores, and not tested:**
* **The four lost flies are the draws where all three tries were low** (k = 12, 42, 96 and 106). The rule knows them: each ends below the
  cutoff, so "no fly from this draw" could be said, or a fourth try begun, still without a test score. 47 of the 171 trainings
  without the start were lost.
* They are lost in round 34's two ways. 15 of the 47 never take off (177 of 200 lives caught, 0.2840, the return flat at 0.27 from the
  first iteration to the last); 29 take off at every pass; the other three at all but 2 to 5.
* **Waiting to the end was right.** The lost end at a return of 0.787 at most and the late begin at 0.949, so any cutoff between
  sorts the 171 alike. At iteration 100 some flies that end late are still at 0.27; at 125 no longer. A rule that stopped a flat training
  sooner would have thrown good ones away.
Of this circuit in this scene and this trainer; none of it is of the animal.

**Added 2026-12-24, a look while the next escape round was being designed (not a test): the 13 flies above the model were above it on
the 200 audit lives only.** On 2,000 other lives (70,000,003 + 7,919 k) the model fly scores 0.9579, and none of the 128 kept flies
reaches it: median 0.9558, best 0.9568. The 26 that score over 0.9575 on the audit have a median of 0.95645 there. So Q3's word stands,
and the lead is steadier than 13 against 115 makes it look: about 0.002, two thirds of a feeding tick a life. All 124 late flies'
scores on the two sets of lives go together (r 0.82), so the audit does rank them; it is too short to say which passes the model.
