# Do the fly rounds' life sets differ by where their seeds start? (registration)

**Registered 2026-12-01, before any code of this round exists.** Keith: "Let's do the next round"; the next round named
in the backlog is `fly-life-sets-exchangeable`. The which-lives round (`brain/FLY_GAIN_WHICH_LIVES_WIP.md`, section 7)
found the many-lives round's set 2 harder than its set 1 for the same flies (own home lower by 0.038 for C26 and 0.045
for C2, p 7e-4 and 9e-5), which accounts for the gap between the sets.

## 1. What was read before this note (code only; nothing computed)
A life is `brain/rl/compassEnv.mjs`'s `reset(seed)`: its stream is `stream(seed)`, **xorshift32 seeded with the life's
number as it is, unscrambled**. The life's first five draws are, in order: u1 the first landmark's azimuth (u1 x 2 pi),
u2 its strength (0.5 + u2), u3 and u4 the second landmark's, u5 the first gust's wait (40 + floor(u5 x 40)); goals and
later gusts come from the same stream as the life goes on. The 26-type scene (`brain/rl/typedSceneEnv.mjs`) draws the
other classes' landmarks from `stream(seed XOR 0x165667b1)`, likewise unscrambled.

**The hypothesis this note writes down before looking**: xorshift32's first outputs are linear over GF(2) in the seed's
bits; a set of 1,200 seeds (200000001 + 7919 k, or 210000001 + 7919 k) spans about 9.5 million, so its seeds share their
top bits; so a set's first draws need not be uniform, and two sets' need not be alike. **No draw of any life has been
computed** for this note. The backlog row proposed flying committed flies on fresh seed ranges; this round asks the
cause directly and flies nothing (Keith asked for "the next round"; the change of method is this note's).

## 2. The lives and the records
The many-lives round's **SET_1** and **SET_2** (1,200 lives each) and its committed records
(`brain/flyGainManyLivesRound.jsonl`, sha256 6d8a17a645849994bfa40d348dbb16c8a2a34228665851d928c2d255484170ac, passing its
own round's checks). A life's draws u1 to u5 are taken from `stream` exactly as `reset` takes them. A life's **own home**
is the mean over the 48 C26 fly records of `own` on that life (C2's, over its 12 draws, described).

## 3. The questions (the checks first)
* **Q1. Are a set's first five draws uniform?** On each set, each of u1 to u5 against the uniform on [0, 1): the
  one-sample Kolmogorov-Smirnov D and its asymptotic p (Stephens' form, lambda = (sqrt n + 0.12 + 0.11 / sqrt n) D,
  p = 2 sum over k >= 1 of (-1)^(k-1) exp(-2 k^2 lambda^2), 100 terms). A set is **NOT UNIFORM** if any of its five p is at
  or under 0.002 (0.01 over five); else **CANNOT BE TOLD**. The reading is **NOT UNIFORM** only if both sets are.
* **Q2. Do the two sets' first draws differ?** Each of u1 to u5, SET_1 against SET_2: the two-sample D and its p (the
  same form with n = n1 n2 / (n1 + n2)). **THE SETS DIFFER** if any of the five p is at or under 0.002; else **CANNOT BE
  TOLD**.
* **Q3. Do the first draws account for the own-home gap?** Over both sets' 2,400 lives, least squares of own home on an
  intercept, cos and sin of 2 pi u1, u2, cos and sin of 2 pi u3, u4, u5, and an indicator of set 2 (nine columns). The
  **adjusted gap** is the indicator's coefficient; the **unadjusted gap** set 2's mean own home less set 1's (already
  seen: -0.038). The first draws **ACCOUNT FOR THE GAP** if the adjusted gap's size is at most half the unadjusted's;
  otherwise **DO NOT ACCOUNT FOR IT**. A description with a word written before it is seen.
* **The checks**: the many-lives file is the one committed and passes its round's checks; the round's records are this
  library's measurement of it to the bit; each life's u1 to u5 are the draws `CompassEnv.reset` makes (the gate holds
  this by reading `marks` and `gustAt` from a reset env).
* **Described**: each draw's mean on each set; the same Q1 and Q2 tests on the 26-type scene's salted stream's first
  four draws; the fit's R squared, with and without the indicator; Q3 for C2's own home.

## 4. Expectations, written before the code
Q1 NOT UNIFORM on both sets: 60. Q2 THE SETS DIFFER: 60. Q3 the first draws ACCOUNT FOR THE GAP: 35 (a life's
difficulty may sit in its goals and gusts, drawn later and better mixed, more than in its landmarks).

## 5. What it would and would not mean
NOT UNIFORM and DIFFER would say the fly rounds' life sets are not samples of one population, by construction: the two-
sets rule compared sets that differ in their scenes. A paired comparison on one set stands; a mean carried from one set
to another does not. ACCOUNTS would say how much of the harder set is its landmarks. A remedy (scrambling a life's seed
before its stream) would change every life of every round and is not this round's. Nothing here is of the animal.

## 6. The run
`node tools/ship/takeFlyLifeSetsExchangeable.mjs run` -> `brain/flyLifeSetsExchangeableRound.jsonl` (seconds; no flight;
prints no score), committed byte for byte before `node tools/ship/takeFlyLifeSetsExchangeable.mjs read`. The verdict will
be section 7, "The result".

## 7. The result
`brain/flyLifeSetsExchangeableRound.jsonl` (6 records, sha256 3295bfb6c891da560fc22c87ace720328b0215f913048c859bf967181430f53d)
committed unread at 2837e12e1 and read once. **The checks hold**: the many-lives file as committed and passing its round's
checks; every record the lives and that file as this library measures them, to the bit.

| | u1 | u2 | u3 | u4 | u5 | word |
|---|---|---|---|---|---|---|
| Q1 set 1 (KS p) | 0.91 | 0.71 | 0.0051 | 0.39 | 0.69 | CANNOT BE TOLD |
| Q1 set 2 (KS p) | 0.47 | 0.74 | 0.87 | 0.91 | 0.98 | CANNOT BE TOLD |
| Q2 set 1 against set 2 (KS p) | 0.75 | 0.61 | 0.020 | 0.87 | 0.75 | CANNOT BE TOLD |

**Q1: CANNOT BE TOLD. Q2: CANNOT BE TOLD. Q3: THE FIRST DRAWS DO NOT ACCOUNT FOR THE GAP** -- C26's own-home gap is
-0.0384 unadjusted and -0.0374 adjusted, the draws explaining 0.19% of a life's own home (R squared 0.0019; 0.0064 with
the indicator). C2 (described) the same: -0.0448 and -0.0436.

**Against the expectations: all three were wrong.** NOT UNIFORM on both sets (60), THE SETS DIFFER (60), ACCOUNT FOR THE
GAP (35): none. The hypothesis this note wrote down -- that an unscrambled xorshift32 on a 9.5-million-wide seed range
leaves a set's first draws non-uniform -- is not borne out on these two sets: the closest is set 1's u3 (p 0.005, against
a cut of 0.002). And even had they differed, the first draws carry almost none of a life's difficulty for these flies.

**Seen once and not tested**: on both sets, the salted stream's third draw is the one nearest a cut (v3 p 0.003 on set 1;
its two-sample D against set 2 is 0.0617, the same as u3's to four places). xorshift32 is linear over GF(2), so a stream
seeded with seed XOR c is the life's own stream XOR a fixed stream: the 26-type scene's "own" landmarks for the other
classes are a fixed bitwise function of the life's, not an independent draw. Whether that matters to any fly is not
asked here.

**What it means.** The many-lives round's set 2 is harder for these flies (own home lower by about 0.04, p 7e-4), and
it is not because of where its seeds start in any way the life's landmarks or first gust show. What makes a life hard for
these flies -- its goals, its later gusts, or nothing that differs between sets beyond chance at about 1 in 1,400 -- is
not answered. A paired comparison on one set still stands; a mean carried between sets still carries this gap. Nothing
here is of the animal.

**Next** (backlog `fly-life-sets-fresh`): do fresh sets' own homes vary more than sampling allows? A few committed flies'
own home on several fresh sets, registered, by the method the backlog first proposed.
