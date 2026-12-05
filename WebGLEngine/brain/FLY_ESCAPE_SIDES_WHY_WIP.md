# The fly escapes, round 17: why do sided eyes help? (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith, of the rounds suggested after v4938: "... then 2
and 3"; this is 2, the backlog row `fly-escape-sides-why` (round 15, `brain/FLY_ESCAPE_SIDES_WIP.md` section 7: sided
eyes escape better than both eyes in every cell, 26 of 32, and the real sides cannot be told from swapped ones).

## 1. What was measured before this note (scratch code, not committed; 80 scratch lives at 333333 + 7919 k, never the audit's)
* **My guess in round 15 was that the side a mover is on changes as the fly turns or a pass goes by, and that this carries
  some of the bearing.** With the reflex flying, 149 of 151 strikes switch side at least once (the fly turns to run home)
  and 99 of 135 passes do.
* **Holding each mover's side from first sight** did not hurt the first 8 SIDES flies: 7 of 8 scored a little higher.
* **A random side for each mover** (a coin at first sight, held) scored a little lower on 7 of 8.
* **The two Giant Fibres' difference** (the mean of |GF_R - GF_L| on ticks with a mover) did not look larger for SIDES
  flies than for BOTH flies: 0.08 to 0.69 against 0.07 to 0.62.
So the switches are not what helps, and the side at first sight may be. This round asks it of all 32 flies on the 200
audit lives, with no training.

## 2. The flies and the views
Round 15's committed SIDES flies (draws 501 to 532), each flown on round 15's 200 audit lives in the sided scene, three
ways:
* **REAL**: the scene's sided view, as trained.
* **HELD**: each mover's side fixed at its first tick. Its size and rate go to that side's eye for as long as it is seen,
  and the other eye gets 0.
* **COIN**: each mover's side drawn by a coin at its first tick and held. The coin is mulberry32 seeded with 0x5eed00 + the
  draw, one flip a mover, in the order the lives are flown.
Both are rewrites of numbers 13 to 16 of the observation; the scene is not changed. The BOTH flies, flown once (REAL), give
the fibres' difference for W3.

## 3. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact; a tie counted against the claim)
* **W1**: HELD against REAL, the sign test over the 32 flies. Words:
  `HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE BETTER` / `... WORSE` /
  `HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT CANNOT BE TOLD APART FROM THE REAL SIDED VIEW`.
* **W2**: COIN against REAL, the same. Words: `A RANDOM SIDE FOR EACH MOVER MAKES THE SIDED FLIES ESCAPE BETTER` /
  `... WORSE` / `A RANDOM SIDE FOR EACH MOVER CANNOT BE TOLD APART FROM THE REAL SIDED VIEW`.
* **W3**: the fibres' difference, SIDES flies against BOTH flies of the same draw, the same. Words:
  `THE SIDED FLIES' GIANT FIBRES ARE DRIVEN FURTHER APART THAN THE BOTH-EYED FLIES'` / `... LESS FAR APART ...` /
  `THE SIDED FLIES' GIANT FIBRES CANNOT BE TOLD APART FROM THE BOTH-EYED FLIES' IN HOW FAR APART THEY ARE DRIVEN`.
* **The checks first**: round 15's file is the one committed (its hash), and each REAL score is the flight round 15
  recorded, to the bit. A failure is the first line, and nothing is weighed.
* **Described, not tested**: each view's mean; the share of strikes and of passes that switch side at least once with
  each SIDES fly flying; HELD and COIN for the CROSS flies.

## 4. Expectations, written before the code
* W1 BETTER: 50. W1 CANNOT: 45. W1 WORSE: 5.
* W2 WORSE: 55. W2 CANNOT: 40. W2 BETTER: 5.
* W3 CANNOT: 60. W3 FURTHER: 30. W3 LESS: 10.

## 5. What it would and would not mean
W1 not WORSE with W2 WORSE would say that what the sided flies use is the side a mover first appears on, not its
switching. W3 would say whether their two fibres are driven more apart. None of it says why the side at first sight would
matter in this scene. These are trained flies flown in views they were not trained on, so a result is about what these
weights use, not what a fly trained in such a view would learn. Of this circuit in this scene; nothing here is of the
animal.

## 6. The cost and the run (the gate never runs it)
No training: 32 flies three ways and 32 BOTH flies once, on 200 lives each, about two minutes.
`node tools/ship/takeFlyEscapeSidesWhy.mjs run` writes `brain/flyEscapeSidesWhyRound.jsonl`, which is committed byte for byte
before `... read`. The verdict will be section 7, "The result".

## 7. The result (the results file committed unread at 597731a42, sha256 d1245398...; then read once)
96 records: 32 SIDES and 32 CROSS flies three ways and 32 BOTH flies once. The run took 0.7 minutes. **The checks hold**:
every REAL score is round 15's flight to the bit.

| flies (round 15's, 200 audit lives) | REAL   | HELD   | COIN   |
|-------------------------------------|--------|--------|--------|
| SIDES                               | 0.7519 | 0.7505 | 0.7509 |
| CROSS (described)                   | 0.7513 | 0.7501 | 0.7503 |
| BOTH (REAL only)                    | 0.7495 |        |        |

* **W1: WORSE.** HELD is above REAL on 6 flies and below on 26 (p 5.4e-4).
  `HOLDING EACH MOVER'S SIDE FROM FIRST SIGHT MAKES THE SIDED FLIES ESCAPE WORSE`.
* **W2: CANNOT BE TOLD.** COIN is above REAL on 9 flies and below on 23 (p 0.020, short of 0.01).
  `A RANDOM SIDE FOR EACH MOVER CANNOT BE TOLD APART FROM THE REAL SIDED VIEW`.
* **W3: CANNOT BE TOLD.** The sided flies' fibres are further apart than the both-eyed flies' on 11 draws and less on 21
  (p 0.11; means 0.231 and 0.317).
  `THE SIDED FLIES' GIANT FIBRES CANNOT BE TOLD APART FROM THE BOTH-EYED FLIES' IN HOW FAR APART THEY ARE DRIVEN`.

**The scratch pointed the wrong way, and the round corrects it.** Section 1 said holding the side "did not hurt the first 8
SIDES flies: 7 of 8 scored a little higher", and concluded "the switches are not what helps". On all 32 flies and round
15's 200 audit lives, holding the side hurts 26 of 32. Eight flies on 80 scratch lives were too few for effects of a
thousandth. So I take back section 1's conclusion.

**What it says.** The sided flies use the side's switching. With each mover's side frozen at first sight, they lose about
three-fifths of what sides gained over both eyes: 0.0014 of round 15's 0.0024. With the switching kept,
**the guess round 15 made stands as a description**: the side a mover is on changes as the fly turns to run or as a pass
goes by, and the trained flies use that change. In the described counts, with the SIDES flies flying, 97% of strikes and
70% of passes switch side at least once. A random side at first sight cannot be told apart from the real view at 0.01,
although it leans worse (23 of 32 flies). The fibres being driven further apart is not what sides do (W3, leaning the other
way). The CROSS flies, described, lose the same way under HELD (below REAL on 27 of 32).

**Expectations against what came:**
* W1 BETTER (50): **did not come**.
* W1 CANNOT (45): **did not come**.
* W1 WORSE (5): **came**.
* W2 WORSE (55): **did not come**.
* W2 CANNOT (40): **came**.
* W3 CANNOT (60): **came**.

What this does not say: these are trained flies flown in views they were not trained in. It shows what these weights use,
not what a fly trained with held sides would learn. Of this circuit in this scene; nothing here is of the animal.
