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
