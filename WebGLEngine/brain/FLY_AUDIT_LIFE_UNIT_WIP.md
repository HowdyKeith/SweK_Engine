# The earlier fly verdicts with the life as the unit: which survive? (registration)

**Registered 2026-11-29, before any code of this round exists.** Keith: "Let's do the next round"; the next round named
in the backlog is `fly-audit-life-unit`. The lives-carry round (`brain/FLY_LIVES_CARRY_WIP.md`, section 10) found 98% of
the variance of a 200-life set's mean difference carried by which lives were drawn, so a sign test over flies on one
set of lives is close to one look at the comparison; with the life as the unit its V turned from WORSE (p 3e-6) to
CANNOT (p 0.27). The homing arc's verdicts were all read by sign tests over flies (or draws) on shared lives. **This
round re-reads the significant ones with the life as the unit.**

## 1. What was measured before this note (scratch code; not committed)
Each scorer the audit uses was flown on 5 audit lives of two flies (HOMEP draw 3, H16BYC draw 8), once over the 5 and
once a life at a time with a fresh fly each life: **the same to the bit, for every one** -- N.homeScore at sigma 0 and
0.8, Q.trueHome at sigma 0 and 0.8, H.homeScore, S.homeIn in the class and type scenes, TS.trueIn in the type scene,
and G.homeOf with the corrected tally. So a life-at-a-time re-flight can be held to each round's committed means to the
bit, which is what makes it the same experiment.

## 2. The readings audited, and the ones not
The significant words of the homing arc that are a difference of home scores on one shared set of lives:
| reading | round | the difference, per life | lives | committed word |
|---|---|---|---|---|
| T0 | fly-home-true-tally | perfect tally less own, sigma 0 | audit 200 | BETTER (48 of 48) |
| T8 | fly-home-true-tally | (perfect 0.8 less 0) less (own 0.8 less 0) | audit 200 | BETTER (46 of 48) |
| H11 | fly-scene-types | 11-class scene less plain | audit 200 | BETTER (48 of 48) |
| H26 | fly-scene-types | 26-type less 11-class | audit 200 | BETTER (46 of 48) |
| T26 | fly-scene-tally | perfect less own, 26-type | audit 200 | BETTER (48 of 48) |
| Q | fly-scene-tally | (perfect less own, 26-type) less (the same, plain) | audit 200 | BETTER (40 of 48) |
| K3 | fly-compass-error | at x4 less as trained | audit 200 | WORSE (47 of 48) |
| R26 | fly-scene-lift | HOMET less HOMEP, 26-type, draws 13 to 24 | audit 200 | BETTER (11 of 12) |
| C26 | fly-tally-correct | corrected (g 2, tau 175) less own, 26-type | its HELD 200 | BETTER (47 of 48) |
| L | fly-course-lift | the 24 pairs' lift differences | the tally-share round's 200 | BELOW (2 of 24) |
| C2 | fly-tally-trained | HOMEC corrected less HOMET own | its HELD-A and HELD-B, 200 each | BETTER on both (12 of 12) |
**Not audited, and why:** the course readings (C, C11, W11, W, L-share, K1, K2) pool ticks over lives, so they do not
split by life; R8 and R4 mix home with course measured on other lives; EQ is an equivalence test; the wider-grid
round's W was re-read with the life as the unit by the lives-carry round (BETTER, p 0.005); every CANNOT is not a claim
to lose.

## 3. The flights (no training)
Every fly or draw of each reading, flown **a life at a time with a fresh fly each life**, on that reading's own lives,
in each way the reading needs; every life's home kept.

## 4. The reading (alpha 0.01; the checks first)
For each audited reading, **each life's mean difference over the round's flies (48 flies, 24 pairs, or 12 draws); an
exact two-sided sign test over the lives, ties against the claim**; the word in the round's own vocabulary (the
direction its word names, or CANNOT). **The reading SURVIVES if the life-unit word is the round's word, and does NOT
SURVIVE otherwise.** C2 is read on each of its two sets and survives only if both do.
* **The checks include**: every committed file the readings rest on as committed and passing its own checks; every fly
  or draw its committed weights; **every per-life mean equal to the round's committed number to the bit** (if one is not,
  the reading is reported as NOT REPRODUCED and not read); the round's own word recomputed from the re-flight's means
  equal to the committed word; HOMEP draw 1 flown a second time the same.
* Described: each reading's mean difference, and the lives-carry share S(200) where its decomposition applies.

## 5. Expectations, written before the code
Survive: T0 95, T26 95, H11 90, C26 85, C2 75, K3 80, T8 60, H26 50, Q 40, R26 20, L 10. **About 7 of the 11 survive.**

## 6. What it would and would not mean
A reading that does not survive was a statement about the lives that round drew, not about the comparison; the round's
note stays as written, and this note and the backlog say which. A reading that survives has passed a stricter test,
not a final one. Nothing here is of the animal.

## 7. The cost
About 145,000 single-life flights, four at a time: about 110 minutes, in the sandbox.

## 8. The run (the gate never runs it and never gives the command the word `run`)
`node tools/ship/takeFlyAuditLifeUnit.mjs run` -> `brain/flyAuditLifeUnitRound.jsonl`, committed byte for byte, whole,
before it is read; `node tools/ship/takeFlyAuditLifeUnit.mjs read` prints the checks and each reading's verdict. The
verdict will be section 9, "The result".
