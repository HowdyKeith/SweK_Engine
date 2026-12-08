# The set-off round's S2 again, on mixed lives (registration)

**Registered 2026-12-08, before any code of this round exists.** Keith, of the rounds suggested after rounds 20 and 21:
"1 through 5", then "Do 1 and 2, then pause", then "Let's do 3, 4, and 5"; this is 3.
`brain/FLY_LIFE_SEEDS_MIXED_WIP.md` found that the compass scene's lives, drawn as arithmetic runs (base + 7919 k) as every
compass round drew them, are mildly patterned in the landmarks' azimuths even in sets of 1,200. Every committed compass
verdict was read on such lives, each on two sets, the same lives for every arm. **This round reads one of them again on
mixed lives**: the set-off round's S2 (`brain/FLY_GAIN_SET_OFF_WIP.md` section 7), "CORRECTING ONLY AFTER THE TURN FINDS
HOME BETTER THAN THE FLY'S OWN", BETTER on both J1 (+0.0368, t 9.22) and J2 (+0.0328, t 8.55).

## 1. The flies, the lives, the ways
* **The flies**: the set-off round's 48 committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 12), in the 26-type
  scene.
* **The lives**: **M1 = `mixedLives(800000000, 1200)` and M2 = `mixedLives(810000000, 1200)`**
  (`brain/rl/mixedLives.mjs`), the same size as J1 and J2. The gate checks they share no life with J1, J2, the set-off round's
  scoping lives, the audit's, or the mixed scratch lives used so far.
* **The ways**: OWN (`brain/rl/splitTally.mjs` (0, 0)) and AFTER ((0, 2)), tau 175, as the set-off round flew them; each
  life a whole flight, its home recorded.
* **The tie**: on M1, also the first 3 of J1's lives, flown OWN and AFTER, which must match the set-off round's committed
  homes to the bit. **The recheck**: HOMEP draw 1 on M1's first 50 lives flown a second time, the same.

## 2. The question (alpha 0.01; the checks first)
* **S2M, AFTER less OWN**: a life's difference is its mean over the 48 flies. The set-off round's rule on each set:
  Student's t and a percentile 99% bootstrap (100,000 resamples, mulberry32 seed 20261208, one stream: M1 then M2). A
  set's word is BETTER if both say above, WORSE if both say below, and else CANNOT. The pair's word is a set's word on both
  sets. Words: `ON MIXED LIVES, CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S OWN` / `... WORSE ...` /
  `CANNOT BE TOLD`.
* **The checks**: the set-off round's file as committed (sha256 11040ccad...); every fly once on each set with its
  committed weights, a home in [0, 1] for every life both ways; the tie; the recheck.
* **Described**: each set's mean gain and t beside the set-off round's on J1 and J2; the halves (cut at each set's median
  48-fly OWN home, a tie HIGH) and their gains.

## 3. Expectations, written before the code
* S2M BETTER on both sets: 85.
* Described: the mean gain on each mixed set within 0.015 of the set-off round's (+0.033 to +0.037): 65.

## 4. What it would and would not mean
BETTER on both would say this verdict does not rest on the patterned lives: on lives drawn from a mixed stream, a tally
corrected only after the turn still finds home better than the fly's own. It says nothing of the other committed verdicts,
which are not read here. Of these flies in this scene; nothing here is of the animal.

## 5. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 1,200 lives two ways, at about 0.18 s a life: about three hours on four cores.
`node tools/ship/takeFlyGainSetOffMixed.mjs run [--jobs N]` writes `brain/flyGainSetOffMixedRound.jsonl`, which is committed
byte for byte before `... read`. The verdict will be section 6, "The result".
