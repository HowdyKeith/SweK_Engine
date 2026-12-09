# The fly escapes, round 22: the fish's circuit against the fly's, trained surely (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith, of the rounds suggested after rounds 20 and 21:
"1 through 5"; this is 1.
Round 12 (`brain/FLY_ESCAPE_FISH_MEMORY_WIP.md` section 7) found that with memory the fish's circuit escapes better than the
fly's (ranks 1329 of a middle 1040, p 6.3e-5). It said: "mostly the fly's failed trainings (11 of 32 below 0.72, the fish's
none), not wholly (5 of the fly's 32 above the fish's median)". Round 20 (`brain/FLY_ESCAPE_SMALL_LONG_WIP.md` section 6)
found a recipe that trains the fly's circuit with memory surely: the smaller step (lr 0.025, sigma 0.07) for 300
iterations, with 1 failure in 96. **This round asks round 12's question again with that recipe.**

## 1. The draws, the arms, the training
* **Draws 801 to 848** (48), none trained by any escape round. Rounds 1 to 20 used 1 to 208, 301 to 332, 401 to 448, 501
  to 532 and 601 to 696.
* **The arms**: the fly's circuit with memory (FLY) and the fish's circuit with memory (FISH), round 12's (`makeEscapeRound`
  with round 3's cfg, memory, these draws). Each is trained once on each draw: 96 trainings.
* **The recipe**: round 20's SMALL300 (round 3's recipe with lr 0.025, sigma 0.07, iters 300), the same for both arms.
* **The recheck**: FISH draw 801 trained a second time, the same. **The floors** with memory once.

## 2. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact)
* **H1, FISH against FLY**: round 12's F2 test, the exact rank-sum, 48 against 48. Words:
  `TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY ESCAPES BETTER THAN THE FLY'S` /
  `TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY ESCAPES WORSE THAN THE FLY'S` /
  `TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY CANNOT BE TOLD APART FROM THE FLY'S`.
* **The checks first**: each training once with the recipe, its arm's weight count and wiring, a history; the recheck the
  same; the floors the registration's and both untrained flies the reflex. A failure is the first line, and nothing is
  weighed.
* **Described, not tested**: each arm's mean, median, sd, least, most, failures below 0.72 and below the reflex; how many
  of FLY's 48 are above FISH's median; the paired sign test by draw.

## 3. Expectations, written before the code
* FLY fails 0 to 3 of 48: 80.
* H1 CANNOT: 55. H1 BETTER (the fish's still better): 35. H1 WORSE (the fly's better): 10.
The reason for CANNOT: round 12's gap was mostly the fly's failures. Round 20's fly with SMALL300 has a mean of 0.7525,
above round 12's fish (0.7460). But the fish's circuit may gain from the recipe too, and that is not measured.

## 4. What it would and would not mean
CANNOT would say that, trained surely, the fly's circuit with memory and the fish's escape alike on 48 draws, and that
round 12's finding was the training. BETTER would say the fish's circuit is the better escaper even then. Neither says why
the fly's circuit is harder to train. Of these circuits in this scene and this trainer; nothing here is of the animals.

## 5. The cost and the run (the gate never runs it)
96 trainings of 300 iterations plus the recheck, about 4.7 minutes each: about two hours on four cores.
`node tools/ship/takeFlyEscapeFishSmall.mjs run [--jobs N]` writes `brain/flyEscapeFishSmallRound.jsonl`, which is committed
byte for byte before `... read`. The verdict will be section 6, "The result".

## 6. The result (the results file committed unread at becb93978, sha256 0b48aba8...; then read once)
98 records: the floors, 96 trainings and the recheck. The run took 94.5 minutes on four cores. **The checks hold.**

| arm (with memory, SMALL300) | n  | mean   | median | sd     | least  | most   | below the reflex | below 0.72 |
|-----------------------------|----|--------|--------|--------|--------|--------|------------------|------------|
| FLY                         | 48 | 0.7548 | 0.7557 | 0.0181 | 0.7079 | 0.7939 | 0                | 2          |
| FISH                        | 48 | 0.7586 | 0.7580 | 0.0142 | 0.7232 | 0.7855 | 0                | 0          |

* **H1: CANNOT BE TOLD.** FISH's ranks sum to 2463 (the middle is 2328), p 0.33.
  `TRAINED SURELY, THE FISH'S CIRCUIT WITH MEMORY CANNOT BE TOLD APART FROM THE FLY'S`.
* **Described.** 21 of FLY's 48 are above FISH's median. Paired by draw, FISH is above on 28 and below on 20 (p 0.31). The
  fly's circuit fails 2 trainings and the fish's none; neither has any below the reflex.

**What it says.** Round 12's finding was the training. With round 3's recipe the fly's circuit with memory failed a third
of its trainings, and the fish's escaped better by a wide margin (p 6.3e-5). With the recipe round 20 found, the fly's
circuit fails 2 of 48, and the two circuits cannot be told apart on 48 draws. Both arms' means are above any earlier
round's (FLY 0.7548 against round 12's 0.7020; FISH 0.7586 against 0.7460). The fish's circuit leans a little higher, but
that is not told.

**Expectations against what came:**
* FLY fails 0 to 3 of 48 (80): **came** (2).
* H1 CANNOT (55): **came**.
* H1 BETTER (35): **did not come**.
* H1 WORSE (10): **did not come**.

**What it does not say.** It does not say the two circuits are the same: 48 draws a side tell a difference of about a
hundredth, not less. Nor does it say why the fly's circuit needs the smaller step. Of these circuits in this scene and this
trainer; nothing here is of the animals.
