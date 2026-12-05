# The correction on the way out: length or direction? (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith: "Let's do both open backlog items"; this is the row
`fly-gain-short-tally`. The way-out round (`brain/FLY_GAIN_WAY_OUT_WIP.md` section 7) found that on the poorly homed (LOW)
half the correction laid before the turn does not change how far the tally points from home on average (E2 CANNOT). Yet
the set-off round found BEFORE gains there (+0.054, +0.073). The correction also shortens the tally, which otherwise runs
long (1.33 to 1.19), and the question was whether the gain is the shorter tally.

## 1. What was measured before this note (scratch code, not committed; 4 flies on 150 mixed lives, `mixedLives(710000000, 150)`)
At the turn the tally is remade four ways, and the fly goes home on it with no correction after (g 0, as BEFORE does):
* **OWN**: the plain sum.
* **BEFORE**: the corrected tally.
* **LEN**: the plain sum's direction at the corrected tally's length.
* **DIR**: the corrected tally's direction at the plain sum's length.
Gain over OWN, LOW half / HIGH half: BEFORE +0.074 / -0.097; **LEN +0.011 / -0.016; DIR +0.077 / -0.083.**
**So on these lives the gain, and the cost, are the corrected tally's direction and not its length.** The way-out round's
mean error did not move on the LOW half, but a life's home followed its error change there (r about -0.4). The
direction change helps the lives it turns toward home more than it hurts the others.

## 2. The flies, the lives, the ways
* **The flies**: the set-off round's 48.
* **The lives**: the first 600 of each of the set-off round's sets, J1 and J2. The way-out round's exception is kept, for
  the same reason: this asks about the set-off round's result on its own lives. The halves are that round's (cut at the
  median of each set's 1,200 committed 48-fly OWN homes, a tie HIGH), applied to these 600.
* **The ways flown**: LEN and DIR, each a whole life (`brain/rl/turnTally.mjs`: the corrected tally at g 2, tau 175 before
  the turn, with the plain sum kept beside it; at the turn's tick the tally is remade, and g is 0 from then on).
  **OWN and BEFORE are not flown again.** Their homes are the set-off round's committed ones (sha256 11040ccad...). The gate
  checks that remaking the tally as OWN, or as BEFORE, flies the set-off round's committed homes to the bit.
* **The tie**: on J1, the first 3 lives of every fly flown as OWN and as BEFORE, matching the committed homes to the bit.
  **The recheck**: HOMEP draw 1 on J1's first 50 lives a second time, the same.

## 3. The questions (alpha 0.01; the checks first)
A life's difference is its mean over the 48 flies. On each set: Student's t and a percentile 99% bootstrap (100,000
resamples, mulberry32 seed 20261206, one stream: Q1 J1, Q1 J2, Q2 J1, Q2 J2). A set's word is BETTER if both say above,
WORSE if both say below, and else CANNOT. A word needs both sets.
* **Q1, the LOW half, LEN less OWN**: `ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE FLY'S
  OWN` / `... WORSE ...` / `CANNOT BE TOLD`.
* **Q2, the LOW half, DIR less OWN**: `ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN THE
  FLY'S OWN` / `... WORSE ...` / `CANNOT BE TOLD`.
* **The checks**: the set-off round's file as committed; every fly once on each set with its committed weights; a home in
  [0, 1] for every life both ways; the tie and the recheck.
* **Described**: each half's mean gain over OWN of BEFORE (from the committed homes), LEN and DIR on each set; LEN + DIR
  against BEFORE.

## 4. Expectations, written before the code
* Q2 BETTER on both sets: 85.
* Q1 BETTER on both sets: 20. Q1 CANNOT: 70. Q1 WORSE: 10.
* Described: on the LOW half DIR's gain at least four-fifths of BEFORE's on both sets: 70.

## 5. What it would and would not mean
Q2 BETTER with Q1 CANNOT would say that what the correction laid on the way out gives the poorly homed lives is its
direction, not the shorter tally. Together with the way-out round, the correction then turns the tally on both halves:
toward home on enough of the poorly homed lives, and away from it on the well-homed ones. It would not say why the turn
helps where it does. Of these flies in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 600 lives two ways, at about 0.18 s a life: about an hour and a half on four cores, after
escape round 20's run frees them. `node tools/ship/takeFlyGainShortTally.mjs run [--jobs N]` writes
`brain/flyGainShortTallyRound.jsonl`, which is committed byte for byte before `... read`. The verdict will be section 7,
"The result".
