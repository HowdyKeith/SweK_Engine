# Length or direction, on all 1,200 lives (registration)

**Registered 2026-12-08, before any code of this round exists.** Keith, of the rounds suggested after rounds 20 and 21:
"1 through 5", then "Let's do 3, 4, and 5"; this is 5.
The short-tally round (`brain/FLY_GAIN_SHORT_TALLY_WIP.md` section 7) flew LEN (the own direction at the corrected length)
and DIR (the corrected direction at the own length) on the first 600 lives of each of the set-off round's sets. On the
poorly homed (LOW) half, each was told on one set only: LEN on J1, DIR on J2. **This round flies the other 600 lives of each
set, the same way, and reads both questions again on all 1,200.**

## 1. The flies, the lives, the flight
* **The flies**: the set-off round's 48.
* **The lives**: the second 600 of each of J1 and J2 (lives 600 to 1,199). With the short-tally round's committed records
  (sha256 683e6e23...), every life of both sets. This keeps the short-tally round's exception to the mixed-lives rule, said
  there: it asks about the set-off round's result on its own lives.
* **The flight**: `brain/rl/turnTally.mjs`, LEN and DIR, exactly as the short-tally round flew them. **The tie**: on J1, also
  the short-tally round's first 3 lives flown LEN and DIR again, matching its committed homes to the bit. **The recheck**:
  HOMEP draw 1 on J1's lives 600 to 649 a second time, the same.

## 2. The questions (alpha 0.01; the checks first)
On each set, all 1,200 lives: the set-off round's halves (cut at the median of the 1,200 committed 48-fly OWN homes, a tie
HIGH). A life's difference is its mean over the 48 flies, against the set-off round's committed OWN homes. Student's t and a
percentile 99% bootstrap (100,000 resamples, mulberry32 seed 20261209, one stream: Q1 J1, Q1 J2, Q2 J1, Q2 J2). A set's word
is BETTER if both say above, WORSE if both say below, and else CANNOT. The pair's word is a set's word on both.
* **Q1A, the LOW half, LEN less OWN**: `ON ALL THE POORLY HOMED LIVES THE SHORTER TALLY ALONE FINDS HOME BETTER THAN THE
  FLY'S OWN` / `... WORSE ...` / `CANNOT BE TOLD`.
* **Q2A, the LOW half, DIR less OWN**: `ON ALL THE POORLY HOMED LIVES THE CORRECTED DIRECTION ALONE FINDS HOME BETTER THAN
  THE FLY'S OWN` / `... WORSE ...` / `CANNOT BE TOLD`.
* **The checks**: the set-off round's and the short-tally round's files as committed; every fly once on each set with its
  committed weights and a home in [0, 1] for every one of the 600 lives both ways; the tie; the recheck.
* **Described**: each half's gain over OWN of BEFORE, LEN and DIR on all 1,200 lives of each set; LEN + DIR against BEFORE;
  the split of the LOW half's gain on each set.

## 3. Expectations, written before the code
* Q2A BETTER on both sets: 60. Q2A CANNOT: 38.
* Q1A BETTER on both sets: 30. Q1A CANNOT: 65.
On 600 lives DIR was +0.027 (J1) and +0.062 (J2), LEN +0.018 and +0.007. Twice the lives shrink the bootstrap's interval by
about 0.7; J1's DIR (t 2.40) would need to hold near +0.03 to be told.

## 4. What it would and would not mean
Q2A BETTER with Q1A CANNOT would say the corrected direction, not the shorter tally, is what helps the poorly homed lives.
CANNOT on both would say that on these two sets of 1,200 the gain cannot be put on either part alone. Neither says why the
corrected direction turns some lives toward home. Of these flies in this scene; nothing here is of the animal.

## 5. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 600 lives two ways, at about 0.18 s a life: about an hour and a half on four cores, after the
set-off-mixed round's run. `node tools/ship/takeFlyGainShortTallyAll.mjs run [--jobs N]` writes
`brain/flyGainShortTallyAllRound.jsonl`, which is committed byte for byte before `... read`. The verdict will be section 6,
"The result".

## 6. Withdrawn before any code (2026-12-08)
**This round was registered without checking main, and its question had already been answered there.** Another chat's
short-tally mixed round (`brain/FLY_GAIN_SHORT_TALLY_MIXED_WIP.md` section 7, read 2026-12-06; its row
`fly-gain-short-tally-all-lives` in `tools/ship/nextRounds.mjs`) flew LEN and DIR on two fresh mixed sets of 1,200. That
answers the same question on better lives than the second halves of J1 and J2 would: on the poorly homed half both LEN and
DIR are BETTER than the fly's own on both sets, and the direction carries about two-thirds of the gain (0.65 and 0.72).
Nothing of this round was built or flown, and it is withdrawn. My registration of the set-off round's S2 on mixed lives
(commit 4cc71e554) duplicated another finished round the same way. It overwrote that round's files under the same names,
and they were restored exactly as main has them (commit e665eed13).
