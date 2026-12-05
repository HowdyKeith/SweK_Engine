# The set-off verdict on mixed lives (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith, 2026-12-05: "Finish round 25, then start the set-off mixed lives round" (the backlog's `fly-gain-set-off-mixed`, one of the other chat's three remaining rounds, now merged here).

## 1. Why
The set-off round (`brain/FLY_GAIN_SET_OFF_WIP.md`, section 7) read **S1 (AFTER less CORR) CANNOT BE TOLD** (J1 +0.0119, J2 -0.0022) and **S2 (AFTER less OWN) BETTER on both sets** (+0.0368, +0.0328). Its lives J1 and J2 were arithmetic runs (base + 7919 k), and the mixed-lives round (`brain/FLY_LIFE_SEEDS_MIXED_WIP.md`) found such runs lumpy in the compass scene: 253 of 400 blocks of 150 had the first landmark's azimuth lumpy at p < 0.001. The later gain rounds (way out, short tally) build on the set-off verdict. **Does it hold on lives drawn from a mixed stream?**

**Seen before this was written:** the set-off round's registration and result (section 7 of its note), the mixed-lives round's note, the way-out and short-tally rounds' notes. Nothing of these flies on any mixed life of this round.

## 2. The ways, the flies, the lives -- the set-off round's, word for word, but the lives
* **The tally, the four ways, tau, the flies, the distance at 1,100:** exactly the set-off round's section 2 (`brain/rl/splitTally.mjs`; OWN (0, 0), CORR (2, 2), BEFORE (2, 0), AFTER (0, 2); tau 175; C26's 48 committed flies in the 26-type scene; `tools/ship/flyGainSetOff.mjs`'s `flyOne` and `lifeOf`, unchanged).
* **The lives, the ONE change:** **K1 = mixedLives(720000000, 1200)** and **K2 = mixedLives(730000000, 1200)** (`brain/rl/mixedLives.mjs`). Neither base has been used by any round (grep of the fly notes and tools, 2026-12-05: 700000000 and 710000000 are the way-out and short-tally scratch's); the gate checks the 2,400 lives are distinct and none is a life of J1, J2, the set-off SCOPING lives, or those two scratch draws.
* **The tie:** on K1 also the first 3 of fly-tally-correct's HELD lives, OWN's and CORR's homes the audit's committed homes to the bit (as the set-off round). **The recheck:** HOMEP draw 1 on K1's first 50 lives flown a second time.

## 3. The reading -- the set-off round's section 3, word for word, on K1 and K2
Alpha 0.01; a life's difference its mean over the 48 flies; Student's t and a percentile 99% bootstrap (100,000 resamples, mulberry32 seed 20261210, one stream: S1 on K1, S1 on K2, S2 on K1, S2 on K2); a set's word BETTER if both say BETTER, WORSE if both say WORSE, else CANNOT.
* **S1: AFTER less CORR**, the set-off round's three words. **S2: AFTER less OWN**, the same.
* **The checks:** the set-off round's (every fly once on each set with its committed weights, every life whole all four ways, the tie the audit's, the audit's file as committed, the recheck the same).
* **Beside each verdict (fixed now):** **"HELD FROM THE ARITHMETIC SETS"** if the word is the set-off round's (S1 CANNOT BE TOLD, S2 BETTER THAN THE FLY'S OWN); **"DID NOT HOLD"** otherwise.
* **Described:** the set-off round's (each way's mean gain over OWN; the LOW and HIGH halves' gains and E100), beside the set-off round's numbers.

## 4. Expectations, written before the code
S2 HELD (BETTER on both sets): 85. S1 HELD (CANNOT BE TOLD): 70; S1 BETTER on both: 20; S1 WORSE on both: 10. Described: the HIGH half's cost laid before the turn (BEFORE's HIGH gain below -0.05 on both sets, AFTER's within 0.02 of 0), 75.

## 5. What it would and would not mean
HELD on both would say the set-off verdict does not hang on the lumpy arithmetic lives, and the rounds built on it stand on that count. DID NOT HOLD would say it did hang on them, and the way-out and short-tally rounds would need re-reading on mixed lives. It would not say anything new of why the correction laid on the way out costs the homed lives. Of these flies in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
97 jobs as the set-off round (about 14 minutes each at four at a time: about five and a half hours on four cores). `node tools/ship/takeFlyGainSetOffMixed.mjs run [--jobs N]` -> `brain/flyGainSetOffMixedRound.jsonl`, committed byte for byte before `node tools/ship/takeFlyGainSetOffMixed.mjs read`. The verdict will be section 7, "The result".
