# fly-life-seeds-mixed: a round's lives drawn from a mixed stream (registration)

**Registered 2026-12-05, before any code of it exists.** Keith, of the rounds suggested after v4938: "Let's do 1 as you
recommended", which was this row with **lives drawn from a mixed stream**. The scene is unchanged and every committed home
is unchanged; only new rounds draw their lives differently.

## 1. Why (`brain/FLY_GATE_WHICH_LIVES_WIP.md` section 3)
`brain/rl/compassEnv.mjs` seeds a xorshift32 stream with the life's seed as it is, and every round so far chose its lives
as an arithmetic run (base + 7919 k). xorshift32's first outputs are a linear function of the seed's bits, so nearby seeds
give patterned first draws: the two landmarks' azimuths. 253 of 400 blocks of 150 such seeds had a lumpy first draw at
p < 0.001, against 0 of 400 blocks of seeds drawn at random.

## 2. What is added
`brain/rl/mixedLives.mjs`: `mixedLives(base, n)` gives n lives, the k-th being murmur3's 32-bit finaliser (fmix32) of
base + k + 1, taken mod 2^32. fmix32 is a bijection of the 32-bit numbers, so n consecutive inputs give n distinct seeds,
and fmix32 is 0 only at 0, so a seed is never 0. Its output bits each depend on every input bit, so consecutive inputs
give seeds that are, for this purpose, scattered. **From here, every new round of the compass scene draws its lives with
it.** Earlier rounds and their files are not touched.

## 3. The test (the gate measures it; written before it is run)
The same measure as section 3 of the gate-lives note: the first draw of each life's stream, its ten-bin chi-square (9 degrees
of freedom; the 99.9th percentile 27.877).
* **M1**: of 400 blocks of 150 mixed lives (bases 1 + 1000003 j), how many are past the 99.9th percentile on draw 0? Under
  chance the count is Binomial(400, 0.001): 0.4 expected; 3 or more has p 0.008. **The rule: at most 2 of 400.** The
  arithmetic runs, measured the same way here, must again show the problem (at least 200 of 400), so the measure is known
  to see it.
* **M2**: the same on draws 1 to 5 (the landmarks' sizes and the next azimuth), at most 2 of 400 each.
* **M3**: of 100 blocks of 1200 mixed lives, the two azimuths jointly (draws 0 and 2, 6 x 6 cells, 35 degrees of freedom,
  99.9th percentile 66.619): at most 2 of 100. The arithmetic runs: 26 of 100 in the earlier measure.
Expectations: M1, M2 and M3 hold: 95. The gate fails if any rule fails.

## 4. What it would and would not mean
Holding would say that lives drawn this way are not lumpy by these measures, as random seeds are not. It says nothing of
whether any committed verdict would read differently on such lives; that is not measured. The escape scene seeds through
mulberry32 with a salt and needs none of this.

## 5. The result (the gate, `tools/ship/mixedLives-selfcheck.mjs`)
* **The measure sees the problem**: the arithmetic runs, 255 of 400 blocks of 150 past the 99.9th percentile on draw 0.
* **M1 holds**: mixed lives, 0 of 400.
* **M2 holds**: draws 1 to 5, 0, 0, 0, 1 and 1 of 400.
* **M3 holds**: the two azimuths jointly, 0 of 100 blocks of 1200 (the arithmetic runs 25 of 100).
* The expectation (95) came.
* Found in the sabotages: a mix of ONE multiply also passes M1 to M3, so this measure alone cannot tell a weak mix from
  murmur3's finaliser. The gate pins fmix32's published values, which can.

**From here, a new compass-scene round draws its lives with `mixedLives(base, n)`, and its registration says so.** No
committed round or file changes. Whether any earlier verdict would read differently on mixed lives is not measured.
