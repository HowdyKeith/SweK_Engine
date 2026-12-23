# Training the bomber's gunners (the bomber's trained gunner network)

Keith, 2026-11-30: "the bomber's trained gunner network". `brain/bomberFight.mjs` takes a seat-gunner network as the HAND behind the hand gunner's SIGHT (backlog `bomber-gunner-network`, closed 2026-11-29), but says "NOTHING WAS TRAINED FOR THE BOMBER". The only trained seat-gunner weights were trained in the space battleship (`tools/ship/trainSeatGunner.mjs`).

## The method (fixed before any training run)

The battleship's procedure, word for word, on the bomber's fight.

* **The procedure is the same.** `tools/ship/trainSeatGunner.mjs`'s `train` (the sparse-mutation (1+1)-ES from the hand weights; half the children bred from the live weights) and `prune` are CALLED, not copied, with the same recipe: 2 runs of 300 iterations from seed 3000, sigma 0.3, 1 to 4 weights a child, 2 prune passes.
* **The fights:** `brain/bomberFight.mjs`'s, as the page flies them by default: the trainer fighters, the bomber at scale 2, 3 fighters, 90 s. The gun seats are behind the **green** sight, the one with room for a better hand, as the battleship's.
* **The sets** (kinds x seeds), as the battleship's are built:
  * **train** (stern, beam, head-on) x (1, 2): 6 fights;
  * **held-out** (stern, beam, head-on, mixed) x (11, 12): 8 fights;
  * **audit** (stern, beam, head-on, mixed) x (21, 22, 23): 12 fights.
  No search and no choice sees the audit fights. They are read once, at the end.
* **The score of a fight:** the battleship's.
  * The share of the fighters' hit points the bomber took off them (0 to 1),
  * plus half the share of them it shot down,
  * minus half the share of its own hit points lost.
* **The champion** is the run with the best held-out score.
* **IT IS WRITTEN ONLY IF IT QUALIFIES:** it must beat the hand gunner's score on the held-out AND the audit fights, and be behind it in kills on neither (`trainSeatGunner.qualifies`, called). If it does not, nothing is written, and "no learned hand beat the hand gunner" is the result.
* **Also reported, never trained for:** the champion behind the perfect, ace and regular sights, on the audit fights.
* **Both networks:** the fruit fly's (`brain/seatGunnerPolicy.mjs`, the male-cns Giant Fiber circuit) and the GPU Brain's plain one (`brain/seatGunnerMlp.mjs`).
* **The files, written only on qualifying:** `brain/bomberSeatGunnerWeights.json` and `brain/bomberSeatGunnerMlpWeights.json`.
* **What the page does with them:** if a network qualifies, `bomber.html`'s gunners' hand box offers it beside the rule, the hand weights and the battleship's weights.

**Expectation:** the fruit fly qualifies, about 35 %; the plain network, about 35 %.
- The battleship's searches found better hands behind the green sight.
- But the bomber's fights are short and lopsided in places: Part of `docs/BOMBER-FASTER-FIGHTER.md` found the trainers never hit from astern. So a hand can gain only on how fast it kills, not on what it saves.

## The result (2026-11-30; both searches run once, as the method above)

**BOTH NETWORKS QUALIFY**, and both files are written.

| behind the green sight | train | held-out | audit (no search saw it) | fighters down, audit |
|---|---|---|---|---|
| the hand gunner (the rule) | 0.182 | 0.071 | 0.044 | 2 of 36 |
| fruit fly, champion seed 3001 (pruned 11 moved weights to 8) | 1.450 | 1.066 | **1.210** | 26 of 36 |
| GPU Brain, champion seed 3001 (pruned 9 moved weights to 2) | 1.447 | 1.066 | **1.299** | 29 of 36 |

**Against the expectation (written first):** the fruit fly qualifies, about 35: YES. The plain network, about 35: YES.

**What they learned, read off the counts:** mostly to FIRE. The champions fire about ten times the rule's rounds (12,564 and 12,686 on the held-out fights against 1,365). Behind the green sight's 0.6 s delay and 0.06 rad of noise, the rule's own trigger, which fires only when the sight's solution says a round would hit, almost never fires. The bomber has 800 rounds a turret, enough for a hand that sprays.

**Behind the sights they were never trained for** (the audit fights):
- **perfect:** the rule 1.496; the fruit fly 1.411 (WORSE); the GPU Brain 1.496 (the same).
- **ace:** the rule 1.496; the fruit fly 1.461 (worse); the GPU Brain 1.496.
- **regular** (the page's default sight): the rule 1.285; the fruit fly 1.415; the GPU Brain 1.424 (both better).

So a hand that sprays helps a gunner who cannot see well, and costs a little for one who can.

**What the page does:** `bomber.html`'s gunners' hand box offers both ("trained for this bomber (behind the green sight)") beside the rule, the hand weights and the battleship's weights. **The rule stays the default:** a default that is worse behind two of the four sights is a decision, not a result.

**What it does not say:** the trainer fighters only (the fights the page flies by default, scale 2); one sight trained; the score rewards damage dealt, and rounds are free.

**Changed since (2026-12-23, Keith: "Open with trained"):** the page opens with the fruit fly's network behind the green sight, the one it was trained for. `docs/BOMBER-TRAINED-GUNNERS.md` and `docs/BOMBER-TRAINED-CONFIRM.md` have the numbers. Behind the other sights nothing here has changed, and picking either trained hand brings the green sight with it.
