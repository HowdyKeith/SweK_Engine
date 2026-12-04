# What at the turn tells the lives the correction costs from those it saves? (scratch; no round registered)

**2026-12-04.** Keith, of the rounds suggested after the gated-tally round: "Let's do 2 then 1, then 3 ...". This is 1,
the backlog's `fly-gate-which-lives`, whose row says: scratch first, "then a registered round only if one separates them".
**None did, so no round is registered.** What the scratch found, and one thing it found on the way that is larger than the
question, are below. The scratch code was not committed; every number here is from it and no gate checks it.

## 1. What was measured
Twelve committed flies (HOMEP, COURSE64, HOME16, H16BYC, draws 1 to 3), 26-type scene, each flown the own way and the
corrected way (g 2, tau 175) on **two scoping sets**: the way-home round's (400000001 + 7919 k, k < 150) and the gated
round's (410000001 + 7919 k, k < 150); 1,800 fly-lives a set. At the turn (HOME_AT), from what the corrected fly holds:
each tally's home-vector length, the angle between the two tallies (the disagreement), the sum of |d| and |the sum of d|
over the compass's corrections on the way out, the sum of |d| over the last 100 ticks out, and the length of the memory.
Beside them, what it does not hold: each tally's error from the true home direction, the distance out, the own home.
The target: corrected home less own home, a life at a time.

## 2. What came
**Nothing the fly holds at the turn tells the two kinds of life apart in the same direction on both sets.** Correlation
with the gain, pooled over the twelve flies (the first set / the second):
* disagreement +0.009 / **-0.257**; |the sum of d| (the net correction laid on the way out) **-0.158** / +0.016;
  the corrected tally's length +0.021 / +0.135; the own tally's -0.012 / +0.107; the rest within 0.09 of 0 on both.
* Switching to the own tally at the turn when a feature is past a threshold, best on each set: on disagreement +0.019 /
  +0.025 over the corrected tally (but the gated round's held lives found -0.004 and -0.010 at D 0.3); on the net
  correction +0.017 on the first set and **nothing** (+0.001 at best) on the second.
* What holds on both sets is what the fly does not hold: the corrected tally's error from home (-0.23 / -0.36) and the own
  home (-0.49 / -0.55).

So the gated round's scoping (disagreement r -0.285 on its 150 lives) was a property of those lives; on the way-home
round's 150 it is +0.009. That is why K1 could not be told.

## 3. What was found on the way: the scoping sets are not random draws of the scene
Within each set the twelve flies agree (net correction -0.19 to -0.14 on the first set on every fly), and the two halves
of a set (k even, k odd) agree (-0.16 / -0.13), **yet the two sets disagree**. Halves of one block should agree no better
than two blocks. They do because **the lives in a block are not independent draws of the scene**:
* `brain/rl/compassEnv.mjs` seeds its xorshift32 stream with the life's seed as it is, with no mixing and no draws
  thrown away, and a round's lives are an arithmetic run (base + 7919 k). xorshift32's first outputs are a fixed linear
  function of the seed's bits, so a run of nearby seeds gives patterned first draws -- **the two landmarks' azimuths
  (draws 0 and 2)**, which the 26-type scene's first ring class sees.
* Measured: in **253 of 400** blocks of 150 seeds (base + 7919 k, bases spread over the range) the first draw's
  ten-bin chi-square is past its 99.9th percentile (0.4 expected); draw 2 in 22, draw 4 in 19; the odd draws (the
  landmarks' sizes) in none. The gated round's scoping set: 37.2 on draw 0. Its DEV set (200 lives): 35.2. **Seeds drawn
  at random instead: 0 of 400.**
* The 1,200-life sets the rounds' verdicts read are far better and not clean: by draw, 3 of 100 such blocks past the
  99.9th percentile on draw 2, none on the others; jointly (the two azimuths in 6 x 6 cells, 35 degrees of freedom,
  99.9th percentile 66.6) 26 of 100. The rounds' own sets read G7 49.7, G8 37.4, H1 49.4, H2 57.4, J1 36.7, J2 50.2 --
  none past the 99.9th, H2 at about the 99th, four of six above what a random set would usually give (about 35).

What it would and would not mean: it says **a 150- or 200-life scoping or DEV set of this scene is a lumpy sample of
landmark placements**, so a scoping signal can belong to the set, as here twice; and that the 1,200-life sets are mildly
patterned too. It does not say any registered verdict is wrong: each was read on two sets and every set's lives were
the same for every arm, so the patterning is shared by the arms compared. Whether the verdicts would read the same on
randomly drawn lives is not measured. The escape scene (`brain/rl/escapeEnv.mjs`) seeds through mulberry32 with a salt,
which mixes the seed, and is not affected.

## 4. What is next
Two ways on, and the choice is Keith's: draw a round's lives from a mixed stream (the scene unchanged, every committed
home unchanged, new rounds only), or mix the seed inside the scene (every committed home of this scene changes, and every
round's gate that pins them). Backlog row `fly-life-seeds-mixed`.
