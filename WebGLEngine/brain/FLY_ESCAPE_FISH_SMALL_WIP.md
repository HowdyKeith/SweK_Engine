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
