# The fly escapes, round 20: the smaller step and the longer training together (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith: "Let's do both open backlog items"; this is the
row `fly-escape-small-long`. Round 13 found that a smaller step (lr 0.025, sigma 0.07) left no training of the fly's
circuit with memory below the reflex, but failed others just under 0.72. Round 16 found that 300 iterations rescue the
shallow failures (8 of 11) and not the deep ones (1 of 9). This round asks whether the two together, a smaller step for
300 iterations, fail fewer trainings than round 3's step for 300.

## 1. The draws, the training, the pairing
* **The draws**: round 16's, 601 to 696 (96), each trained a second time with another recipe, as round 13 trained its
  draws three ways. A draw seeds the same start and trainer stream whatever the recipe, so the two recipes on one draw are
  a pair.
* **The training**: SMALL300 is round 3's recipe with lr 0.025, sigma 0.07 and iters 300. Through round 16's `trainBoth`
  (`tools/ship/flyEscapeLongTold.mjs`), the point a 150-iteration training would have handed back (SMALL150) is kept too.
* **The other side of each pair**: round 16's committed records (`brain/flyEscapeLongToldRound.jsonl`, sha256 eedfa6e0...),
  its 300-iteration fly (BASE300) and its 150 point (BASE150). They are read from that file and not trained again.
* **The recheck**: draw 601 trained a second time, the same.

## 2. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact)
* **K1, the failures** (below 0.72): McNemar's exact test, SMALL300 against BASE300 over the draws where exactly one fails.
  Words: `A SMALLER STEP FOR 300 ITERATIONS FAILS FEWER TRAININGS THAN ROUND 3'S STEP FOR 300` / `... MORE ...` /
  `A SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S STEP FOR 300 IN ITS FAILURES`.
* **K2, the deep failures** (below the reflex, 0.6465): the same. Words:
  `A SMALLER STEP FOR 300 ITERATIONS LEAVES FEWER TRAININGS BELOW THE REFLEX THAN ROUND 3'S STEP FOR 300` / `... MORE ...` /
  `A SMALLER STEP FOR 300 ITERATIONS CANNOT BE TOLD APART FROM ROUND 3'S STEP FOR 300 IN ITS DEEP FAILURES`.
* **The checks first**: round 16's file as committed; each draw once with SMALL300's recipe, the fly's weight count and
  wiring, both points' weights and a history; the recheck the same; the untrained fly the reflex (the floors are round
  16's). A failure is the first line, and nothing is weighed.
* **Described, not tested**: the four flies' means, failures and deep failures (SMALL150, SMALL300, BASE150, BASE300);
  SMALL300 against SMALL150 (what length does for the smaller step); the draws each way fails.

## 3. Expectations, written before the code
* SMALL150 has no training below the reflex, or one (round 13: 0 of 48): 70.
* K2 FEWER: 45 (round 16's BASE300 has 8 below the reflex; told only if 8 or more draws differ, all one way).
  K2 CANNOT: 54. K2 MORE: 1.
* K1 FEWER: 35. K1 CANNOT: 63. K1 MORE: 2.

## 4. What it would and would not mean
K2 FEWER would say the deep failures of round 3's step are not reached by length but are avoided by a smaller step; K1
FEWER that the two together fail fewer trainings in all. CANNOT would say these 96 draws cannot tell. Neither says why
memory makes a large first step land badly. Of this circuit in this model and this trainer; nothing here is of the animal.

## 5. The cost and the run (the gate never runs it)
96 trainings of 300 iterations plus the recheck, about 4.7 minutes each: about two hours on four cores.
`node tools/ship/takeFlyEscapeSmallLong.mjs run [--jobs N]` writes `brain/flyEscapeSmallLongRound.jsonl`, which is committed
byte for byte before `... read`. The verdict will be section 6, "The result".

## 6. The result (the results file committed unread at aadee98b1, sha256 a690d707...; then read once)
97 records: 96 trainings and the recheck. The run took 126.3 minutes on four cores. **The checks hold**: round 16's file as
committed and passing its own checks, every training once and whole with both points, and draw 601 the same twice.

| fly (96 draws) | mean   | median | least  | most   | below the reflex | below 0.72 |
|----------------|--------|--------|--------|--------|------------------|------------|
| SMALL150       | 0.7392 | 0.7411 | 0.6971 | 0.7758 | 0                | 12         |
| SMALL300       | 0.7525 | 0.7520 | 0.7114 | 0.7911 | 0                | 1          |
| BASE150 (r16)  | 0.7217 | 0.7363 | 0.5413 | 0.7613 | 9                | 20         |
| BASE300 (r16)  | 0.7413 | 0.7543 | 0.5412 | 0.7889 | 8                | 11         |

* **K1: FEWER.** SMALL300 fails 1 training and BASE300 11. Of the 12 draws where exactly one fails, SMALL300 passes on 11
  (p 0.0063). `A SMALLER STEP FOR 300 ITERATIONS FAILS FEWER TRAININGS THAN ROUND 3'S STEP FOR 300`.
* **K2: FEWER.** SMALL300 has none below the reflex and BASE300 8. All 8 discordant draws go the smaller step's way
  (p 0.0078). `A SMALLER STEP FOR 300 ITERATIONS LEAVES FEWER TRAININGS BELOW THE REFLEX THAN ROUND 3'S STEP FOR 300`.

**What it says.** The two cures do two things, and together they nearly remove the failures of the fly's circuit with
memory on these 96 draws: **one failure in 96 (0.7114), and none below the reflex.** The smaller step does what round 13
saw: none of its 192 points, at either length, is below the reflex, against round 3's step's 9 and 8. Its failures are
shallow (12 at 150, between 0.697 and 0.72), and 300 iterations rescue 11 of them and break none. Round 3's step loses walks
deep and length does not find them (round 16). The smaller step does not lose them, and length finishes its slow ones. Its
mean at 300 iterations is the highest of the four (0.7525), but that is described, not tested.

**Expectations against what came:**
* SMALL150 with none below the reflex, or one (70): **came** (none).
* K2 FEWER (45): **came**, with the 8 of 8 it needed.
* K2 CANNOT (54): **did not come**.
* K1 FEWER (35): **came**.
* K1 CANNOT (63): **did not come**.
I had K1 at 35 because I expected the smaller step's shallow failures to keep a few more failures at 300. Length rescued 11
of its 12.

**What it does not say.** It does not say why a large first step lands the fly's circuit with memory badly, and it is one
set of 96 draws. Of this circuit in this model and this trainer; nothing here is of the animal.
