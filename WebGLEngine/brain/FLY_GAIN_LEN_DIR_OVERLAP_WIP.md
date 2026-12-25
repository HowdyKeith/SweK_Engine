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

## 7. The result (read once, 2026-12-17, from results 8a5b61093)
**The run, said plainly: it was stopped once and resumed.** It started at two jobs at a time while two other rounds held the other
cores; after 15 of its 97 jobs I stopped it so it could use all four cores, and resumed it with the same command at four jobs. The
command skips jobs already saved, and the resumed run did the other 82 in 231.7 minutes. Two job processes of the stopped run
outlived it; I stopped them too. Only the parent process writes the results file, so they wrote nothing, and the file holds each of
the 97 jobs once (the checks below say so). The results file (97 records, sha256
`8634c931049f8d22da12ae1eb3754c5f6b6af43d0bfb4a035d73b752a4431fb0`) was committed whole before it was read.

**The reading, verbatim:**

    the checks hold: both committed files as committed; 48 flies on both sets once each, their committed weights, a home for every one of the 1,200 lives all four ways; the tie lives the committed OWN, BEFORE, LEN and DIR homes on K1 to the bit; HOMEP draw 1 the same twice
      Q signed overlap on K7 (1,200 lives): mean +0.0069, sd 0.0675, t 3.56, p 3.895e-4 ABOVE | 99% [+0.0019, +0.0120] ABOVE: ABOVE
      Q signed overlap on K8 (1,200 lives): mean +0.0053, sd 0.0685, t 2.67, p 7.637e-3 ABOVE | 99% [+0.0003, +0.0104] ABOVE: ABOVE
          described K7 LOW (600): gain over OWN BEFORE +0.0488, LEN +0.0174, DIR +0.0347; LEN + DIR +0.0521; X +0.0033
          described K7 HIGH (600): gain over OWN BEFORE -0.0868, LEN -0.0167, DIR -0.0806; LEN + DIR -0.0973; X -0.0105
          described K8 LOW (600): gain over OWN BEFORE +0.0588, LEN +0.0133, DIR +0.0484; LEN + DIR +0.0617; X +0.0028
          described K8 HIGH (600): gain over OWN BEFORE -0.0841, LEN -0.0194, DIR -0.0725; LEN + DIR -0.0919; X -0.0077
          described: the cuts (median OWN life mean) K7 0.6626, K8 0.6616
    -> Q: THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE

**Against the expectations.** Q came `THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE`, in the 43 I gave MORE; I had
given CANNOT 55. On both sets the t test and the bootstrap say above (K7 t 3.56, p 3.9e-4; K8 t 2.67, p 7.6e-3, its 99% interval
just clear of zero at +0.0003). What I had wrong was the spread: I guessed the sd of S near 0.1 a life, and it came 0.068, which
put t past the line. The size came as K1 and K2 described it: X about +0.003 on the LOW halves and about -0.009 on the HIGH ones.

**Not tested, after seeing the reading.** The effect is lopsided: on both sets X is about three times larger on the HIGH halves
(where the correction harms) than on the LOW halves (where it helps). And K8's line is near the edge: its interval clears zero by
0.0003, so a different seed for the bootstrap could move it. Neither is weighed here.

**What it means.** On these 2,400 fresh lives the two parts of the correction, laid together, do less than their separate effects
added, in the direction of each half: on lives where the whole correction helps, each part takes a little of what the other would
have added, and on lives where it harms, a little of the other's harm. It is small (well under a tenth of the whole correction's
gain or cost on each half) and it is not the reason the correction costs on HIGH lives: there DIR alone costs about as much as
BEFORE. Of these flies on these lives in this scene; nothing here is of the animal.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** **This round's word is WITHDRAWN.** Its
halves are cut on OWN, which is also in X. Flown again on 2,400 fresh lives, this round's own cut finds the overlap again (K9
+0.0094, t 4.71; K10 +0.0053, t 2.81) and a cut on the mean of all four ways finds none (-0.0009, t -0.42; -0.0007, t -0.38). So
THE TWO PARTS OF THE CORRECTION ADD TO MORE THAN THE WHOLE was made by the cut, and the lopsidedness described above is what a
small mean of X over all lives does to two halves that chance has pushed equally. The reading itself was done as registered; what
was wrong was the question.
