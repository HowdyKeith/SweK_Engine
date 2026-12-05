# The fly escapes, round 16: does a longer training rescue the fly's circuit with memory? (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith, of the rounds suggested after v4938: "... then 2
and 3"; this is 3, the backlog row `fly-escape-long-told` (round 13, `brain/FLY_ESCAPE_MEMORY_STEP_WIP.md` section 7).

## 1. What round 13 left
On draws 401 to 448, 300 iterations rescued 7 of the 11 trainings that failed at 150 and broke none. That was p 0.0156,
the most 7 discordant draws can say, and short of 0.01. The failures LONG did not rescue were all at or below the reflex:
walks that never climbed. Keith offered two ways on: more draws, or the deep failures (below the reflex) as the measure.
This round does both, as two tests.

## 2. One training a draw, both lengths
Round 13 checked that a 300-iteration training's first 150 iterations are the 150-iteration training's walk to the bit (the
same draw seeds the same start and trainer stream). So this round trains each draw ONCE for 300 iterations. Through the
trainer's existing hooks (`onPoint`, `onIter` in `brain/rl/dockPolicy.js`, which draw nothing and change nothing), it keeps
the point the 150-iteration training would have handed back: the best battery score among iterations 0 to 149, by the
trainer's own rule (a strictly better score replaces). Both points are audited.
`tools/ship/flyEscape.mjs`'s trainOne gains an optional last argument that passes those hooks to the trainer (without it,
nothing changes). The gate checks, on a short recipe, that the kept point is the shorter training's to the bit.

## 3. The draws and the training
**Draws 601 to 696** (96), none trained by any escape round (rounds 1 to 15 used 1 to 208, 301 to 332, 401 to 448 and 501
to 532). The fly's circuit with memory, round 12's and 13's (`makeEscapeRound` with ROUND3, memory, these draws). Round 3's
recipe with iters 300 (round 13's LONG). Each draw's record carries BASE's audit (the point at 150) and LONG's (the point at
300). **The recheck**: draw 601 trained a second time, the same. **The floors** with memory once.

## 4. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact)
* **L1, the failures**: a training fails below 0.72 (round 6's mark). McNemar's exact test (the sign test over the draws
  where exactly one of the two fails), LONG against BASE. Words: `300 ITERATIONS FAIL FEWER TRAININGS THAN 150` /
  `300 ITERATIONS FAIL MORE TRAININGS THAN 150` / `300 ITERATIONS' FAILURES CANNOT BE TOLD APART FROM 150'S`.
* **L2, the deep failures**: the same with the reflex as the mark (0.6465). Words: `300 ITERATIONS LEAVE FEWER TRAININGS
  BELOW THE REFLEX THAN 150` / `... MORE ...` / `300 ITERATIONS' DEEP FAILURES CANNOT BE TOLD APART FROM 150'S`.
* **The checks first**: each draw once with the recipe, the fly's weight count (824) and wiring, both points' weights, a
  history from iteration 0 to 299; the recheck the same; the floors the registration's; the untrained fly the reflex. A
  failure is the first line and nothing is weighed.
* **Described, not tested**: BASE's and LONG's mean, median, sd, least, most, failures, below the reflex; the draws each
  rescues and breaks; the mean battery return at iteration 0 for the draws LONG rescues and the draws it does not.

## 5. Expectations, written before the code
* BASE fails 14 to 34 of 96 (round 13: 11 of 48): 80.
* L1 FEWER: 80. L1 MORE: 1. L1 CANNOT: 19.
* L2 FEWER: 45. L2 CANNOT: 54. L2 MORE: 1.

## 6. What it would and would not mean
L1 FEWER would say that the fly's circuit with memory fails at 150 iterations partly because its walks are slow, and that
twice the length rescues some of them. L2 CANNOT, alongside it, would say the deep failures are the ones length does not
reach. Neither says why memory makes the walks slow or lost. Of this circuit in this model and this trainer; nothing here
is of the animal.

## 7. The cost and the run (the gate never runs it)
96 trainings of 300 iterations plus the recheck, about 4.7 minutes each on one core: about two hours on four cores.
`node tools/ship/takeFlyEscapeLongTold.mjs run [--jobs N]` writes `brain/flyEscapeLongToldRound.jsonl`, which is committed
byte for byte before `... read`. The verdict will be section 8, "The result".

## 8. The result (the results file committed unread at 63fe4f53a, sha256 eedfa6e0...; then read once)
98 records: the floors, 96 trainings and the recheck. The run took 120.7 minutes on four cores. **The checks hold**,
including draw 601 the same twice at both lengths.

| length | n  | mean   | median | sd     | least  | most   | below the reflex | below 0.72 |
|--------|----|--------|--------|--------|--------|--------|------------------|------------|
| 150    | 96 | 0.7217 | 0.7363 | 0.0473 | 0.5413 | 0.7613 | 9                | 20         |
| 300    | 96 | 0.7413 | 0.7543 | 0.0492 | 0.5412 | 0.7889 | 8                | 11         |

* **L1: FEWER.** LONG fails 11 and BASE 20. On all 9 draws where exactly one fails, it is BASE that fails (p 0.0039).
  `300 ITERATIONS FAIL FEWER TRAININGS THAN 150`.
* **L2: CANNOT BE TOLD.** LONG has 8 below the reflex and BASE 9. Only 1 draw differs (p 1).
  `300 ITERATIONS' DEEP FAILURES CANNOT BE TOLD APART FROM 150'S`.

**What the two say together** (described): BASE's 20 failures are 11 shallow (between the reflex and 0.72) and 9 deep
(below the reflex). LONG rescues 8 of the 11 shallow ones and 1 of the 9 deep ones, and breaks none of BASE's passes.
**The shallow failures are slow walks, which length mostly rescues. The deep failures are lost walks, which length does
not reach.** Round 13 said the same of 48 draws without being able to tell it (p 0.0156). The battery's return after the
first step sorts them as round 12 and 13 found: the deep failures start lowest (0.577), the shallow next (0.602), and the
trainings that pass highest (0.627).

**Expectations against what came:**
* BASE fails 14 to 34 (80): **came** (20).
* L1 FEWER (80): **came**.
* L1 MORE (1): **did not come**.
* L1 CANNOT (19): **did not come**.
* L2 CANNOT (54): **came**.
* L2 FEWER (45): **did not come**.
* L2 MORE (1): **did not come**.

**What it means.** The fly's circuit with memory fails at 150 iterations in two ways. About half of the failures are walks
that are still climbing, and twice the length rescues nearly all of them. The other half are walks that start badly after
the first step and do not climb out, and length does nothing for them. Neither says why memory makes the first step land
badly (round 13's smaller step removed the deep failures but not the shallow ones). Of this circuit in this model and this
trainer; nothing here is of the animal.
