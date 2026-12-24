# The correction on the way out, length or direction, on all 1,200 lives of two mixed sets (registration)

**Registered 2026-12-05, before any code of this round exists and before any life of K1 or K2 has been flown by anything.** Keith:
"we also want to have the fly-gain-set-off-mixed, fly-escape-sides-receptive-fields, fly-gain-short-tally-all-lives, all in the
next publish"; this is the row `fly-gain-short-tally-all-lives`. The short-tally round (`brain/FLY_GAIN_SHORT_TALLY_WIP.md`
section 7) read LEN and DIR on the first 600 lives of each of the set-off round's arithmetic sets. On the poorly homed half
neither word was given (each was told on one set and not on the other), and the share of the gain moved from about 40/60
(length/direction, J1) to about 10/90 (J2). This round asks the same two questions on twice the lives.

**Seen before this was written:** the short-tally round's registration and result, the set-off round's, the set-off mixed
round's registration (`brain/FLY_GAIN_SET_OFF_MIXED_WIP.md`), and its library, command and gate (they fly no life).

## 1. Why these lives
The row offered two forms: all 1,200 lives of J1 and J2, or two fresh mixed sets of 1,200. **This round takes the fresh sets.**
The first 600 of J1 and J2 have been read LEN and DIR already, and the flights are deterministic: flying them again would
put a reading already seen inside the new one. The set-off mixed round flies OWN and BEFORE on K1 and K2, as the set-off
round did for J1 and J2, so this round stands to that one as the short-tally round stood to the set-off round.

## 2. The flies, the lives, the ways
* **The flies**: the set-off round's 48 (C26's committed flies in the 26-type scene).
* **The lives**: **all 1,200 of K1 = mixedLives(720000000, 1200) and K2 = mixedLives(730000000, 1200)**
  (`tools/ship/flyGainSetOffMixed.mjs`).
* **The halves**: the set-off round's rule on each K set: cut at the median of the set's 1,200 lives' OWN homes (each a mean
  over the 48 flies, from the set-off mixed round's committed file), a tie HIGH. LOW is below the cut.
* **The ways flown**: LEN and DIR, each a whole life, exactly the short-tally round's (`brain/rl/turnTally.mjs`: the corrected
  tally at g 2, tau 175 before the turn, with the plain sum beside it; at the turn's tick the tally is remade, and g is 0
  from then on). **OWN and BEFORE are not flown again.** Their homes are the set-off mixed round's committed ones. This round's
  library pins that file's sha256 once it is committed, and nothing of this round flies before then.
* **The tie**: on K1, the first 3 lives of every fly flown as OWN and as BEFORE, matching the set-off mixed round's committed
  homes to the bit. **The recheck**: HOMEP draw 1 on K1's first 50 lives a second time, the same.

## 3. The questions (alpha 0.01; the checks first). The short-tally round's, word for word, on K1 and K2
A life's difference is its mean over the 48 flies. On each set: Student's t and a percentile 99% bootstrap (100,000
resamples, **mulberry32 seed 20261211**, one stream: Q1 K1, Q1 K2, Q2 K1, Q2 K2). A set's word is BETTER if both say above,
WORSE if both say below, and else CANNOT. A word needs both sets.
* **Q1, the LOW half, LEN less OWN**: `ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE FLY'S
  OWN` / `... WORSE ...` / `CANNOT BE TOLD`.
* **Q2, the LOW half, DIR less OWN**: `ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN THE
  FLY'S OWN` / `... WORSE ...` / `CANNOT BE TOLD`.
* **The checks**: the set-off mixed round's file as committed; every fly once on each set with its committed weights; a home
  in [0, 1] for every one of the 1,200 lives both ways; the tie and the recheck.
* **Described, and the row's question "does the share settle?"**: each half's mean gain over OWN of BEFORE (from the committed
  homes), LEN and DIR on each set; LEN + DIR against BEFORE; and on the LOW half **the direction's share, DIR / (LEN + DIR)**,
  on each set. The share is said to **SETTLE** if the two sets' shares are within 0.15 of each other, and else **DOES NOT
  SETTLE**. This is a description: no test, no word of the round.

## 4. Expectations, written before the code
* Q2 BETTER on both sets: 65.
* Q1 BETTER on both sets: 30. Q1 CANNOT: 60. Q1 WORSE: 10.
* The direction's share on the LOW half SETTLES: 50.
* LEN + DIR within 0.01 of BEFORE on all four halves: 85.

## 5. What it would and would not mean
Q2 BETTER and Q1 CANNOT on 2,400 fresh lives would give the word the short-tally round could not: on the poorly homed lives,
what the correction laid on the way out gives is mostly its direction. Q1 BETTER as well would say that the shorter tally
also helps on its own. A share that does not settle on 1,200 lives a set would say that the split itself varies with the
lives drawn, not just its reading. None of it says why the corrected direction turns some lives toward home. The lives are
mixed draws, not the set-off round's own: a result here is of these flies on these lives, and nothing is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 1,200 lives two ways, at about 0.18 s a life: about three hours on four cores, **after** the
set-off mixed round's file is committed. `node tools/ship/takeFlyGainShortTallyMixed.mjs run [--jobs N]` writes
`brain/flyGainShortTallyMixedRound.jsonl`, which is committed byte for byte before `... read`. The verdict will be section 7,
"The result".

## 7. The result (read once, 2026-12-06, from brain/flyGainShortTallyMixedRound.jsonl as committed unread at eb85f3f32, sha256 9f5daa34...)
**The checks hold.**
* The set-off mixed round's file is as committed.
* All 48 flies ran on both sets once each, with their committed weights.
* Every one of the 1,200 lives has a home both ways.
* The tie lives match the set-off mixed round's OWN and BEFORE homes to the bit.
* HOMEP draw 1 came out the same twice.

| LOW half | mean | sd | t | p | 99% interval | word |
|---|---|---|---|---|---|---|
| Q1 LEN less OWN, K1 | +0.0198 | 0.0832 | 5.82 | 9.5e-9 | [+0.0112, +0.0287] | BETTER |
| Q1 LEN less OWN, K2 | +0.0148 | 0.0816 | 4.43 | 1.1e-5 | [+0.0063, +0.0235] | BETTER |
| Q2 DIR less OWN, K1 | +0.0372 | 0.2145 | 4.25 | 2.5e-5 | [+0.0150, +0.0598] | BETTER |
| Q2 DIR less OWN, K2 | +0.0381 | 0.2059 | 4.53 | 7.1e-6 | [+0.0169, +0.0601] | BETTER |

* **Q1: ON THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE FLY'S OWN.**
* **Q2: ON THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN THE FLY'S OWN.**

**Described:** each half's gain over OWN, with 600 lives in each half.

| half | BEFORE | LEN | DIR | LEN + DIR |
|---|---|---|---|---|
| K1 LOW | +0.0529 | +0.0198 | +0.0372 | +0.0570 |
| K1 HIGH | -0.0824 | -0.0125 | -0.0768 | -0.0893 |
| K2 LOW | +0.0485 | +0.0148 | +0.0381 | +0.0528 |
| K2 HIGH | -0.0845 | -0.0145 | -0.0763 | -0.0908 |

The direction's share of the LOW half's gain is 0.653 on K1 and 0.721 on K2, so it **SETTLES**.

**Against the expectations.** All four came:
* Q2 BETTER on both sets (I had given it 65).
* Q1 BETTER on both sets (I had given it 30, against 60 for CANNOT).
* The share SETTLES (50).
* LEN + DIR within 0.01 of BEFORE on all four halves (85). LEN + DIR less BEFORE is +0.0041 (K1 LOW), -0.0069 (K1 HIGH),
  +0.0043 (K2 LOW) and -0.0063 (K2 HIGH).
  * **CORRECTED 2026-12-06, the same day, when the gate's verdict row was written.** As first written, this said LEN + DIR was
    "always a little above BEFORE". On the HIGH halves it is below.

**What it says, and what it does not.**
* On twice the lives, each half of the correction alone helps the poorly homed lives on both sets.
* The direction carries about two thirds of the gain (0.65 and 0.72). This settles what the first 600 lives left swinging
  between 40/60 and 10/90.
* The two parts add up to a little more than the whole IN SIZE on every half: more help on the LOW halves (by 0.004) and more
  harm on the HIGH halves (by 0.006 to 0.007). It is described here, not tested. (Corrected the same day; as first written, it
  said the parts were above the whole on every half.)
* On the well homed half, both parts cost, and the direction costs most.
* Of this circuit and these lives. Nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** The halves here are cut on OWN, and both
questions are differences from OWN on the LOW half, so chance alone pushes both up. Cut on the mean of the two homes, DIR on the
LOW half is **-0.030** (K1, t -3.15) and **-0.023** (K2, t -2.42), and LEN is +0.009 (t 2.49) and +0.003 (t 0.72). **So neither of
this round's two words can be borne by it, and the corrected direction laid on the way out costs the poorly homed lives if it does
anything.** Over all lives DIR is -0.020 (t -3.36) and -0.019 (t -3.29), LEN +0.004 and +0.000. The words above stay as they were
read.
