# Do the two parts of the correction add to more than the whole? (registration)

**Registered 2026-12-17, before any code of this round exists and before any life of K7 or K8 has been flown by anything.** This
is the row `fly-gain-len-dir-overlap`. Keith asked for it among the six rounds suggested on 2026-12-17.

**Seen before this was written:** the short-tally mixed round (`brain/FLY_GAIN_SHORT_TALLY_MIXED_WIP.md` section 7): on K1 and
K2, LEN + DIR (each part's gain over OWN, added) less BEFORE (the whole correction's gain over OWN) was +0.0041 and +0.0043 on
the LOW halves and -0.0069 and -0.0063 on the HIGH halves. On all four halves the two parts added to a little more than the whole
in the direction of that half's gain: more help where the whole helps, more harm where it harms. No test was made of it; it was
described. Those lives are not used again here.

## 1. The flies, the lives, the ways
* **The flies**: the set-off round's 48 (C26's committed flies in the 26-type scene).
* **The lives**: **all 1,200 of K7 = mixedLives(830000000, 1200) and K8 = mixedLives(840000000, 1200)**, bases used by no
  earlier round (the gate checks every library in tools/ship).
* **The ways flown, each a whole life with `brain/rl/turnTally.mjs`** exactly as the short-tally round: **OWN**, **BEFORE**,
  **LEN** and **DIR** (the corrected tally at g 2, tau 175, the plain sum beside it; at the turn's tick the tally is remade).
* **The tie**: K1's first 3 lives flown all four ways by every fly, matching the set-off mixed round's committed OWN and BEFORE
  homes and the short-tally mixed round's committed LEN and DIR homes to the bit. **The recheck**: HOMEP draw 1 on K7's first
  50 lives a second time, the same.
* **The halves**: on each set, cut at the median of the 1,200 lives' OWN homes (each a mean over the 48 flies), a tie HIGH; LOW
  is below the cut.

## 2. The measure
A life's **overlap** X is (LEN less OWN) + (DIR less OWN) less (BEFORE less OWN), its mean over the 48 flies. Its **signed
overlap** S is X on a LOW life and minus X on a HIGH life. S above 0 says the two parts, added, are larger than the whole in the
direction the whole moves that half: more help on the lives it helps, more harm on the lives it harms.

## 3. The question (alpha 0.01; the checks first)
On each set, over all 1,200 lives: Student's t and a percentile 99% bootstrap (100,000 resamples, **mulberry32 seed
20261217**, one stream: K7 then K8) on S. A set's word is MORE if both say above, LESS if both say below, and else CANNOT. A
word needs both sets.
* **Q**: `THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE` / `THE TWO PARTS OF THE CORRECTION ADD TO LESS THAN THE
  WHOLE` / `THE TWO PARTS OF THE CORRECTION CANNOT BE TOLD APART FROM THE WHOLE`.
* **The checks**: every fly once on each set with its committed weights; a home in [0, 1] for every one of the 1,200 lives all
  four ways; the tie and the recheck.
* **Described, not tested:** on each half of each set, the mean gain over OWN of BEFORE, LEN and DIR, and X; the cut; the sd of
  S.

## 4. Expectations, written before the code
* Q: CANNOT 55, MORE 43, LESS 2. On K1 and K2 X was about 0.005 in size; the sd of S a life is not known, and at about 0.1 a
  life 1,200 lives would put t near 2, short of the line.

## 5. What it would and would not mean
* **MORE** would say the two parts of the correction get in each other's way: laid together, each takes some of what the other
  would have done, whether that is help or harm. **CANNOT** says these 2,400 lives do not show it; it would not say they add
  exactly.
* Of these flies on these lives in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
96 jobs (48 flies on two sets), 1,200 lives four ways, at about 0.18 s a life: about 23 core-hours. `node
tools/ship/takeFlyGainLenDirOverlap.mjs run [--jobs N]` writes `brain/flyGainLenDirOverlapRound.jsonl`, committed byte for byte
before `... read`. A resumed run is said in the result. The verdict will be section 7, "The result".
