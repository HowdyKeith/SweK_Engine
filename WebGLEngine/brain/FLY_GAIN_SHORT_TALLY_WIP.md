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

## 7. The result (the results file committed unread at c9b239ae6, sha256 683e6e23...; then read once)
97 records: 48 flies on two sets and the recheck. The run took 88.2 minutes on four cores. **The checks hold**: the
set-off round's file as committed; every fly with its committed weights and a home for every life both ways. The tie lives
remade as OWN and as BEFORE fly the set-off round's committed homes to the bit, and HOMEP draw 1 is the same twice.

* **Q1, the LOW half, LEN less OWN: CANNOT BE TOLD.** J1 +0.0177 (t 3.91, 99% [+0.006, +0.030]) BETTER; J2 +0.0065 (t
  1.29, 99% [-0.007, +0.020]) CANNOT.
* **Q2, the LOW half, DIR less OWN: CANNOT BE TOLD.** J1 +0.0271 (t 2.40, p 0.017, 99% [-0.001, +0.057]) CANNOT; J2 +0.0615
  (t 4.95, 99% [+0.030, +0.094]) BETTER.

Each is told on one set and not on the other, so neither word is given. **The scratch's clean split did not hold.**

Described, gain over OWN (the first 600 lives of each set; OWN's and BEFORE's homes the set-off round's committed ones):

| set, half      | BEFORE  | LEN     | DIR     | LEN + DIR |
|----------------|---------|---------|---------|-----------|
| J1 LOW (301)   | +0.0421 | +0.0177 | +0.0271 | +0.0448   |
| J1 HIGH (299)  | -0.0946 | -0.0183 | -0.0808 | -0.0991   |
| J2 LOW (306)   | +0.0644 | +0.0065 | +0.0615 | +0.0680   |
| J2 HIGH (294)  | -0.0826 | -0.0162 | -0.0698 | -0.0859   |

**What the described numbers add.**
* **The two parts add.** On all four halves LEN + DIR is within 0.005 of BEFORE, so the correction's effect on homing
  splits cleanly into what its direction does and what its length does.
* **On the well-homed half the cost is mostly direction** (DIR about 85% of BEFORE's cost on both sets), as the way-out
  round found at the turn.
* **On the poorly homed half the gain is shared, and the share is not steady**: about 40% length and 60% direction on J1,
  and about 10% and 90% on J2. On 1,200 lives (600 of each set), it cannot be said which carries it.

**Expectations against what came:**
* Q2 BETTER on both sets (85): **did not come** (J1 CANNOT).
* Q1 CANNOT (70): **came**.
* Q1 BETTER on both (20): **did not come**.
* Q1 WORSE (10): **did not come**.
* Described, DIR at least four-fifths of BEFORE's LOW gain on both sets (70): **did not come** (J1 64%, J2 95%).
The scratch's 4 flies on 150 lives (DIR +0.077, LEN +0.011) was one draw of a split that moves between sets.

**What it does not say.** It does not say why the corrected direction turns some lives toward home. The lives are the
first 600 of each of the set-off round's arithmetic sets (the way-out round's exception, kept). Of these flies in this
scene; nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The halves here are cut on OWN, and LEN and
DIR are read as differences from OWN. Cut on the mean of the two homes (at the middle of these 600 lives), the corrected direction
does not help the poorly homed half: DIR is -0.033 (J1) and +0.001 (J2) there, LEN +0.010 and -0.005. The words above stay as they
were read.
