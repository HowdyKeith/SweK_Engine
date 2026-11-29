# Do the lives carry a comparison? How much of it is the lives and how much the flies (registration)

**Registered 2026-11-29, before any code of this round exists.** Keith, of the rounds suggested after the wider-grid
round: "5 and then 2"; this is 2. The wider-grid round (`brain/FLY_TALLY_WIDE_WIP.md`, section 9) read V -- g 2, tau 100
less g 2, tau 175 -- BETTER on HELD-A (45 of 48, p 1.3e-10) and WORSE on HELD-B (1 of 48, p 3.5e-13). Each set's p was
far below what the sign test's own chance allows. **The sign test over flies treats the 48 flies as 48 looks at the
comparison; they all fly the same lives.** This round measures how much of a comparison is carried by the lives.

## 1. What was measured before this note
Nothing new is flown before it. The wider-grid round's committed HELD file: V's mean difference was +0.0079 on HELD-A and
-0.0127 on HELD-B (each over 48 flies and 200 lives); W's, +0.0348 and +0.0302. The life-sets round's committed file:
F3 0.7932 for the course-lift reading over 1000 splits of 400 lives.

## 2. The flies, the lives and the flights (no training)
**The compass-noise round's 48 committed flies** in the 26-type scene. **800 fresh lives, seeds 190000001 + 7919 k**,
which no round has flown. Each fly is flown on each life alone, three ways: with `brain/rl/correctingTally.mjs` at **g 2,
tau 100** (the wider-grid round's choice), at **g 2, tau 175** (the corrected-tally round's), and with today's tally.
**Every life's home is kept**: 2400 numbers a fly.

## 3. The decomposition (the arithmetic, decided here)
For a comparison, d(f, l) is fly f's home on life l under one way less the other: **V = (g 2, tau 100) less (g 2, tau
175); W = (g 2, tau 100) less today's tally.** Over the 48 x 800 table, the two-way analysis of variance without
replication: MS_life (df 799), MS_fly (df 47), MS_int (df 799 x 47). The components: **s2_life = (MS_life - MS_int) / 48,
s2_fly = (MS_fly - MS_int) / 800, s2_int = MS_int** (a negative estimate is reported as it is and read as 0). For a set of
L lives and the 48 flies, the variance of the set's mean difference is s2_life / L + s2_fly / 48 + s2_int / (48 L), and
**S(L), the share of it the lives carry, is (s2_life / L) over that sum.** The sign test over flies on one set of lives
sees the fly and interaction parts and not the life part.

## 4. The readings (alpha 0.01; the checks first)
* **L: do the lives carry V? and W?** The F test MS_life / MS_int on (799, 37553) degrees of freedom, upper tail, from
  the regularized incomplete beta. Words: THE LIVES CARRY IT / THE LIVES CANNOT BE TOLD TO CARRY IT. **AMENDED
  2026-11-29, after registering and before any code: `math/ratioDist.js` regIncBeta, named here at first, returns NaN at
  these degrees of freedom** (its log-beta overflows: tried by hand at F 0.9 to 3). The round's library carries its own
  log-gamma (Lanczos) and continued fraction, and the gate holds them to the exact closed form P(F > f) = (1 + 2 f /
  d2)^(-d2 / 2) at d1 = 2, to the beta's symmetry, and to the Wilson-Hilferty approximation at these degrees of freedom.
* **S(200) for V and for W**, the share at the held sets' size.
* **The checks include**: the scene-tally round's file as committed and passing its own checks (it carries the flies);
  every fly its arm's committed weights; for one fly, the mean of its kept lives in each way is that way's own scorer
  over all 800 to the bit; HOMEP draw 1 flown a second time gives the same 2400 numbers.
* Described: the components themselves; the standard deviation of a 200-life set's mean V the components predict,
  against the wider-grid round's two sets' difference (0.0206); S(L) at L = 100, 400 and 800.

## 5. The rule, decided here before the data
**If L reads THE LIVES CARRY IT for V and S(200) for V is above 0.5, the lives rule is written**: from the next fly
round on, a comparison of arms flown on shared lives is read with the LIFE as the unit -- each life's mean difference
over the flies, an exact two-sided sign test over the lives -- beside the registered test over flies, and it is a result
only when both give the same word (the two-sets rule stands as well). **Otherwise it is not written**, and the wider-grid
round's V is said to be a rarity this measurement puts a number on. Either way the decision goes into
`brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md` and the note.

## 6. Expectations, written before the code
L for V: THE LIVES CARRY IT, about 90. S(200) for V above 0.5: about 75. L for W: THE LIVES CARRY IT, about 80; S(200) for
W above 0.5: about 30. **The lives rule written: about 75.**

## 7. What it would and would not mean
About **these flies, these settings and the 26-type scene**: a large S says these comparisons are mostly a property of
the lives drawn, so a set of lives is one draw however many flies fly it. It does not say every comparison is like this;
W, a larger difference, may not be. Nothing here is of the animal.

## 8. The cost
48 flies x 800 lives x 3 flights, and a second HOMEP draw 1, four at a time: about 90 minutes, in the sandbox.

## 9. The run (the gate never runs it and never gives the command the word `run`)
`node tools/ship/takeFlyLivesCarry.mjs run` -> `brain/flyLivesCarryRound.jsonl`, committed byte for byte, whole, before
it is read; `node tools/ship/takeFlyLivesCarry.mjs read` prints the checks, the decomposition and the rule's decision.
The verdict will be section 10, "The result".
