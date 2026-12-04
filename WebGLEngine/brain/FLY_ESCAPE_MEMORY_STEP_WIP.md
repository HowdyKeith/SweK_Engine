# The fly escapes, round 13: why the fly's circuit with memory fails a third of its trainings (registration)

**Registered 2026-12-04, before any code of this round exists.** Keith, of the rounds suggested after the gated-tally round:
"Let's do 2 then 1, then 3 ..."; this is 3, the escape line's open row "why the fly's circuit with memory fails a third of
its trainings" (round 12, `brain/FLY_ESCAPE_FISH_MEMORY_WIP.md` section 7: FLY with memory 11 of 32 below 0.72, 7 of them
below the reflex; the fish's circuit with memory none).

## 1. What was measured before this note (scratch code; not committed; round 12's draws, never to be one of a round's)
* **Without memory the fly's circuit does not fail** (round 3: FLY 0.7432, sd 0.0113). It fails once memory is added
  (round 4: sd 0.053; round 12: 11 of 32). So the question is what memory does to its training.
* **The first step.** The trainer starts at the reflex (the network's output layer at zero) and scores each point of its
  walk on its battery AFTER each step; the start itself is never scored, so it cannot be the point handed back. Round 12's
  histories, the battery's mean return at iteration 0 (after the first step): **the fish's circuit without memory 0.65 on
  all 32 draws** -- its first step changes nothing the battery sees; **with memory the fish's 0.57 to 0.67, the fly's 0.51 to
  0.70**. The fly's failed trainings start lower (mean 0.586 against 0.626 for those that passed). With memory a step of the
  same size moves the fly's behaviour much further, and some walks start in a bad place and do not climb out.
* **Two remedies tried on round 12's 11 failed draws.** **300 iterations** (the same walk, longer; the trainer keeps its best
  point, so it keeps all the first 150 found): 4 of 11 end at 0.72 or above (314, 327, 329, 332); 7 still fail, most never
  climbing above about 0.6. **A smaller step** (lr 0.025, sigma 0.07, 150 iterations): 9 of 11 at 0.72 or above, two just
  below (0.714, 0.719); but 1 of 4 draws that passed in round 12 (312) fell to 0.712 with it, and a smaller step is a new walk
  -- a training re-rolled at round 12's failure rate passes about 7 of 11 by chance. **The scratch cannot tell the smaller
  step from a re-roll; that is this round's question.**

## 2. The draws and the trainings
**Draws 401 to 448** (48), none trained by any escape round (rounds 1 to 12 used 1 to 208 and 301 to 332). The fly's circuit
with memory, round 12's (round 3's recipe and start with round 4's memory: `makeEscapeRound` with ROUND3, memory, these
draws), three recipes a draw -- 144 trainings:
* **BASE**: round 3's recipe (maxSteps 160, iters 150, pop 96, sigma 0.14, lr 0.05, trainEps 8, fresh, battery 200).
* **SMALL**: BASE with lr 0.025 and sigma 0.07 (both halved).
* **LONG**: BASE with iters 300. The same draw seeds the same start and trainer stream, so LONG's first 150 iterations are
  BASE's walk to the bit, and its point handed back is at least as good on the battery as BASE's.
**The recheck**: SMALL draw 401 trained a second time, the same. The floors with memory once (the reflex 0.6465; the
untrained fly the reflex to the bit).

## 3. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact, a tie counted against the claim)
A training **fails** if its audit score is below 0.72 (round 6's mark).
* **S1, the step and the score**: SMALL against BASE, the same draw -- the exact sign test over the 48 pairs. Words:
  `A SMALLER STEP TRAINS THE FLY'S CIRCUIT WITH MEMORY TO A BETTER ESCAPE` / `... TO A WORSE ESCAPE` /
  `A SMALLER STEP CANNOT BE TOLD APART FROM ROUND 3'S FOR THE FLY'S CIRCUIT WITH MEMORY`.
* **S2, the step and the failures**: SMALL against BASE over the draws where exactly one of the two fails -- the exact sign
  test (McNemar's). Words: `A SMALLER STEP FAILS FEWER TRAININGS` / `A SMALLER STEP FAILS MORE TRAININGS` /
  `A SMALLER STEP'S FAILURES CANNOT BE TOLD APART FROM ROUND 3'S`.
* **L1, the length and the failures**: LONG against BASE, the same way. Words: `300 ITERATIONS FAIL FEWER TRAININGS THAN 150`
  / `300 ITERATIONS FAIL MORE TRAININGS THAN 150` / `300 ITERATIONS' FAILURES CANNOT BE TOLD APART FROM 150'S`.
* **The checks first**: each training once with its recipe, the fly's weight count (824) and wiring, a history from
  iteration 0 to its last, SMALL draw 401 the same twice, the floors the registration's and the untrained fly the reflex;
  LONG's history at iterations 0 to 125 BASE's to the bit (the same walk). A failure is the first line and nothing is weighed.
* **Described, not tested**: each recipe's mean, median, sd, least, most, failures, below the reflex; the battery's return
  at iteration 0 for BASE's failed and passed trainings, and SMALL's; which of BASE's failures LONG and SMALL each rescue.

## 4. Expectations, written before the code
BASE fails 10 to 22 of 48 (a third is 16): 80. S2 FEWER: 40 (the scratch's 9 of 11 against a re-roll's 7). S1 BETTER: 45.
S1 WORSE: 5. L1 FEWER: 45 (4 of 11 rescued in the scratch; with no training made worse by length, 5 or 6 rescued of 16
would be told). SMALL's iteration-0 returns nearer the reflex's than BASE's on the mean: 85.

## 5. What it would and would not mean
S2 FEWER would say the fly's circuit with memory fails its trainings because round 3's step is too large for it once memory
carries activity, and a step half the size trains it surely. CANNOT BE TOLD would say the failures are not cured by a
smaller step at what 48 draws can tell. L1 FEWER would say the failed walks are slow rather than lost. None would say why
memory makes the fly's circuit more sensitive to a step than the fish's (its 313 connections spreading what is carried is
the guess, not tested here). Of these circuits in this model and this trainer; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
144 trainings, LONG twice the length: about 3.3 minutes a BASE or SMALL training on one core (round 12: 79.2 minutes for 96,
four at a time), about 2.7 hours on four cores. `node tools/ship/takeFlyEscapeMemoryStep.mjs run [--jobs N]` ->
`brain/flyEscapeMemoryStepRound.jsonl`, committed byte for byte before `... read`. The verdict will be section 7, "The
result".

## 7. The result (the results file committed unread at c819d4995, sha256 843952c8...; then read once)
146 records: the floors, 144 trainings and the recheck. The run took 120.3 minutes on four cores. **The checks hold.** One
difference from section 3 is stated here: the code checks LONG's walk against BASE's at the iterations both histories hold
(0, 50 and 100, since a history is kept every iters/6 iterations: every 25 at 150, every 50 at 300), not at 0 to 125.

| way   | n  | mean   | median | sd     | least  | most   | below the reflex | below 0.72 | battery at iteration 0 (all, failed, passed) |
|-------|----|--------|--------|--------|--------|--------|------------------|------------|----------------------------------------------|
| BASE  | 48 | 0.7199 | 0.7402 | 0.0487 | 0.5643 | 0.7654 | 7                | 11         | 0.6214, 0.5969, 0.6287                       |
| SMALL | 48 | 0.7359 | 0.7367 | 0.0144 | 0.7056 | 0.7839 | 0                | 7          | 0.6503, 0.6588, 0.6489                       |
| LONG  | 48 | 0.7487 | 0.7564 | 0.0383 | 0.5942 | 0.7870 | 4                | 4          | 0.6214, 0.5942, 0.6239                       |

* **S1: CANNOT BE TOLD.** SMALL is above BASE on 22 draws and below on 26 (p 0.666). `A SMALLER STEP CANNOT BE TOLD APART
  FROM ROUND 3'S FOR THE FLY'S CIRCUIT WITH MEMORY`.
* **S2: CANNOT BE TOLD.** SMALL fails 7 and BASE 11. Of the 18 draws where exactly one fails, SMALL passes 11 and BASE 7
  (p 0.481). `A SMALLER STEP'S FAILURES CANNOT BE TOLD APART FROM ROUND 3'S`.
* **L1: CANNOT BE TOLD, at p 0.0156.** LONG fails 4 and BASE 11. All 7 discordant draws go LONG's way: LONG rescues 7 of
  BASE's 11 failures (401, 405, 409, 419, 423, 434, 437) and fails none that BASE passes. Seven of seven is the most this
  round could see, and it is not enough at alpha 0.01: a two-sided exact test needs 8 of 8 (p 0.0078).
  `300 ITERATIONS' FAILURES CANNOT BE TOLD APART FROM 150'S`.
* **Described.** SMALL passes all 11 of BASE's failures. It fails 7 other draws (406, 407, 411, 415, 417, 429, 445) that BASE
  passes, all of them only just below the mark (0.706 to 0.720). None of SMALL's trainings is below the reflex; 7 of
  BASE's are. SMALL's sd is 0.0144, against BASE's 0.0487. **The smaller step removes the deep failures but not the shallow
  ones.** BASE's failures run from 0.564 to 0.705; SMALL's lie in a band just under 0.72, and its best is no higher than
  BASE's. The failure count, which is what was tested, cannot tell this apart. It is a description of 48 draws, not a
  result. LONG's 4 remaining failures (0.594 to 0.646) are all at or below the reflex: walks that never climbed. **BASE's
  failed trainings again start lower** after the first step (0.597 against 0.629), as in round 12.

**Expectations against what came:**
* BASE fails 10 to 22 (80): **came** (11).
* S2 FEWER (40): **did not come**.
* S1 BETTER (45): **did not come**.
* S1 WORSE (5): **did not come**.
* L1 FEWER (45): **did not come**, by the narrowest margin a 7-draw split allows.
* SMALL's iteration-0 return nearer the reflex's on the mean (85): **came** (0.6503 against BASE's 0.6214; the reflex is
  0.6465).

**What it means.** At what 48 draws tell, neither cure is a result. Halving the step does not make the fly's circuit with
memory train better or fail less often. Doubling the length rescued 7 of 11 failures and broke none, but that falls short
of a result at this round's alpha. The described pattern fits section 1's guess: the large first step throws some walks
into a bad place, and the small step does not. But the small step pays for that with a lower ceiling, so the failure
count does not move. A round that wants L1 told needs more draws (or a registered one-sided test). A round that wants the
deep failures counted needs "below the reflex" as its registered measure, not 0.72. Neither is registered here.
