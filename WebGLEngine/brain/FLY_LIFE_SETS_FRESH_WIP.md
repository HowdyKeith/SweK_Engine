# Do fresh life sets' own homes vary more than sampling allows? (registration)

**Registered 2026-12-02, before any code of this round exists.** Keith: "Let's do the next round"; the next round named in
the backlog is `fly-life-sets-fresh`. Asked the scope, Keith chose **4 flies, 8 sets** (about 40 minutes), over 12 flies
on 8 sets or all 48 on 4.

The which-lives round found the many-lives round's SET_2 harder than its SET_1 for the same flies (own home lower by
0.038, p 7e-4); the life-sets round found the lives' first draws uniform and alike, and accounting for none of it. **This
round asks whether sets built the way the rounds build them differ in difficulty more than sampling 1,200 lives allows.**

## 1. What was measured before this note
Nothing. No fresh life has been flown; the scorer's cost (about 0.2 s a life) is the earlier rounds'.

## 2. The flies and the lives
* **The flies**: draw 1 of each arm -- HOMEP, COURSE64, HOME16, H16BYC -- with its committed weights (the many-lives
  round's `N.committedOf`). A fly's **own home** on a life is `S.homeIn(fly, [life], "type")`, the many-lives round's
  own way in the 26-type scene.
* **The fresh sets**: **F1 to F8**, 1,200 lives each, F_j = 220000001 + 10000000 (j - 1) + 7919 k, k < 1,200 -- built as the
  rounds build theirs, none of any earlier fly round's lives.
* **The tie**: each fly on SET_1's first 3 lives, equal to the many-lives round's committed own homes to the bit. **The
  recheck**: HOMEP draw 1 on F1's first 50 lives flown a second time, the same.
* A life's **own home** is the mean of the 4 flies' own homes on it.

## 3. The question (alpha 0.01; the checks first)
**Do the 8 fresh sets' means of a life's own home vary more than sampling allows?** One-way analysis of variance over
the 8 sets, the life as the unit: F = (between-set mean square) / (within-set mean square), df 7 and 9,592, p from the
incomplete beta; and a permutation test (the 9,600 lives' own homes shuffled across the sets, 10,000 shuffles, mulberry32
seed 20261204, p = (1 + shuffles with F at or above the observed) / 10,001). **THE SETS VARY** if both p are at or under
0.01; **CANNOT BE TOLD** if not both.
* **The checks**: each fly on each fresh set once, its committed weights, a home in [0, 1] for every life; the tie lives
  the many-lives round's committed own homes to the bit; the recheck the same; the many-lives file as committed and
  passing its own round's checks.
* **Described**: each fresh set's mean and sd; the between-set sd (the square root of (MSB - MSW) / 1,200, or 0); each
  fly's F alone; **where SET_1 and SET_2 fall** -- the same 4 flies' own homes on them from the many-lives round's
  committed records, each set's mean ranked among the 8 fresh means and as a z against the fresh sets' mean and the
  sampling se (their gap was already seen, so they are not in the test).

## 4. Expectations, written before the code
THE SETS VARY: 25 (sets built alike from one generator should not, and the life-sets round found their first draws
alike; but the many-lives gap at p 7e-4 is either chance at about 1 in 1,400 or a spread). Every fresh set's per-life sd
within 0.20 to 0.35: 80. SET_2's mean the lowest of the ten: 30.

## 5. What it would and would not mean
THE SETS VARY would say life sets of 1,200 built this way differ in difficulty by more than their lives' sampling: a mean
compared across sets carries a set's own difficulty, and the two-sets rule's sets are not two samples of one population.
CANNOT BE TOLD, with a between-set sd near 0, would leave the many-lives gap a draw of about 1 in 1,400. Nothing here is of
the animal.

## 6. The run
`node tools/ship/takeFlyLifeSetsFresh.mjs run [--jobs N]` -> `brain/flyLifeSetsFreshRound.jsonl` (32 jobs of about 4
minutes, plus the tie and the recheck; prints no score), committed byte for byte before
`node tools/ship/takeFlyLifeSetsFresh.mjs read`. The verdict will be section 7, "The result".

## 7. The result
Run at commit ba6e96549: 37 jobs, 31.5 minutes on four cores. `brain/flyLifeSetsFreshRound.jsonl` (37 records, sha256
a90b385860953b1ff3193b590da6bdd32d00690eaeff27411c34e50c52c27ec7) was committed unread at de0a39a35 and read once.
**The checks hold**: the many-lives file as committed and passing its round's checks; 4 flies on 8 fresh sets once
each, their committed weights, an own home in [0, 1] for every life; the tie lives the many-lives round's committed own
homes to the bit; HOMEP the same flown twice.

| | F1 | F2 | F3 | F4 | F5 | F6 | F7 | F8 |
|---|---|---|---|---|---|---|---|---|
| mean own home | 0.6156 | 0.6223 | 0.6111 | 0.6053 | 0.5948 | 0.6093 | 0.6066 | 0.6191 |
| sd over lives | 0.2760 | 0.2820 | 0.2965 | 0.2882 | 0.2964 | 0.2887 | 0.2876 | 0.2881 |

F 1.094 (df 7, 9,592), p 0.364; permutation p 0.360. **CANNOT BE TOLD**: the eight fresh sets' means vary no more than
1,200 lives' sampling allows. The between-set sd is 0.0026 (against a sampling se of a set's mean of about 0.0083); each
fly alone gives F 1.06 to 1.10.

**Described (their gap was seen, so they are not in the test)**: the same 4 flies' own homes on the many-lives sets --
**SET_1 0.6285, above all 8 fresh sets (z +2.16); SET_2 0.5855, below all 8 (z -3.01)**. Were the ten sets exchangeable,
the chance that these two would be the highest and the lowest of the ten is 2 in 90, about 1 in 45; that SET_2 alone sits
this far from the fresh sets is about 1 in 400 (z -3.01, two-sided).

**Against the expectations**: THE SETS VARY (25) -- they did not. Every fresh set's sd within 0.20 to 0.35 (80) -- all
eight are (0.276 to 0.297). SET_2's mean the lowest of the ten (30) -- it is.

**What it means.** Life sets of 1,200 built the way the rounds build them do not differ in difficulty for these flies by
more than their sampling: between-set sd 0.0026, F 1.09. The many-lives round's two sets are its extremes -- SET_1 the
easiest of ten, SET_2 the hardest -- and that pair is what the which-lives round's gap and the many-lives round's
disagreement between sets came from. They were looked at because they disagreed, so their being extreme is no surprise
once chosen; nothing found in the life sets' making explains it, and nothing found here says it is more than chance.
**The two-sets rule stands**: sets drawn alike are samples of one population here, and a gain told on two of them is
told on two samples. The corrected tally's gain on many lives stays CANNOT BE TOLD, on a pair of sets that happened to
straddle it. Nothing here is of the animal.

**Next** (backlog `fly-gain-fresh-pair`): the corrected tally's gain (C26) on two more fresh sets of 1,200, registered,
with the which-lives round's finding (the gain falls with own home) written into the reading as a described adjustment.
