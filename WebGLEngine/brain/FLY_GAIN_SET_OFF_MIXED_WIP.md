# The set-off verdict on mixed lives (registration)

**Registered 2026-12-05, before any code of this round exists.** Keith, 2026-12-05: "Finish round 25, then start the set-off mixed lives round" (the backlog's `fly-gain-set-off-mixed`, one of the other chat's three remaining rounds, now merged here).

## 1. Why
The set-off round (`brain/FLY_GAIN_SET_OFF_WIP.md`, section 7) read **S1 (AFTER less CORR) CANNOT BE TOLD** (J1 +0.0119, J2 -0.0022) and **S2 (AFTER less OWN) BETTER on both sets** (+0.0368, +0.0328). Its lives J1 and J2 were arithmetic runs (base + 7919 k), and the mixed-lives round (`brain/FLY_LIFE_SEEDS_MIXED_WIP.md`) found such runs lumpy in the compass scene: 253 of 400 blocks of 150 had the first landmark's azimuth lumpy at p < 0.001. The later gain rounds (way out, short tally) build on the set-off verdict. **Does it hold on lives drawn from a mixed stream?**

**Seen before this was written:** the set-off round's registration and result (section 7 of its note), the mixed-lives round's note, the way-out and short-tally rounds' notes. Nothing of these flies on any mixed life of this round.

## 2. The ways, the flies, the lives -- the set-off round's, word for word, but the lives
* **The tally, the four ways, tau, the flies, the distance at 1,100:** exactly the set-off round's section 2 (`brain/rl/splitTally.mjs`; OWN (0, 0), CORR (2, 2), BEFORE (2, 0), AFTER (0, 2); tau 175; C26's 48 committed flies in the 26-type scene; `tools/ship/flyGainSetOff.mjs`'s `flyOne` and `lifeOf`, unchanged).
* **The lives, the ONE change:** **K1 = mixedLives(720000000, 1200)** and **K2 = mixedLives(730000000, 1200)** (`brain/rl/mixedLives.mjs`). Neither base has been used by any round (grep of the fly notes and tools, 2026-12-05: 700000000 and 710000000 are the way-out and short-tally scratch's); the gate checks the 2,400 lives are distinct and none is a life of J1, J2, the set-off SCOPING lives, or those two scratch draws.
* **The tie:** on K1 also the first 3 of fly-tally-correct's HELD lives, OWN's and CORR's homes the audit's committed homes to the bit (as the set-off round). **The recheck:** HOMEP draw 1 on K1's first 50 lives flown a second time.

## 3. The reading -- the set-off round's section 3, word for word, on K1 and K2
Alpha 0.01; a life's difference its mean over the 48 flies; Student's t and a percentile 99% bootstrap (100,000 resamples, mulberry32 seed 20261210, one stream: S1 on K1, S1 on K2, S2 on K1, S2 on K2); a set's word BETTER if both say BETTER, WORSE if both say WORSE, else CANNOT.
* **S1: AFTER less CORR**, the set-off round's three words. **S2: AFTER less OWN**, the same.
* **The checks:** the set-off round's (every fly once on each set with its committed weights, every life whole all four ways, the tie the audit's, the audit's file as committed, the recheck the same).
* **Beside each verdict (fixed now):** **"HELD FROM THE ARITHMETIC SETS"** if the word is the set-off round's (S1 CANNOT BE TOLD, S2 BETTER THAN THE FLY'S OWN); **"DID NOT HOLD"** otherwise.
* **Described:** the set-off round's (each way's mean gain over OWN; the LOW and HIGH halves' gains and E100), beside the set-off round's numbers.

## 4. Expectations, written before the code
S2 HELD (BETTER on both sets): 85. S1 HELD (CANNOT BE TOLD): 70; S1 BETTER on both: 20; S1 WORSE on both: 10. Described: the HIGH half's cost laid before the turn (BEFORE's HIGH gain below -0.05 on both sets, AFTER's within 0.02 of 0), 75.

## 5. What it would and would not mean
HELD on both would say the set-off verdict does not hang on the lumpy arithmetic lives, and the rounds built on it stand on that count. DID NOT HOLD would say it did hang on them, and the way-out and short-tally rounds would need re-reading on mixed lives. It would not say anything new of why the correction laid on the way out costs the homed lives. Of these flies in this scene; nothing here is of the animal.

## 6. The cost and the run (the gate never runs it)
97 jobs as the set-off round (about 14 minutes each at four at a time: about five and a half hours on four cores). `node tools/ship/takeFlyGainSetOffMixed.mjs run [--jobs N]` -> `brain/flyGainSetOffMixedRound.jsonl`, committed byte for byte before `node tools/ship/takeFlyGainSetOffMixed.mjs read`. The verdict will be section 7, "The result".

## 7. The result (read once, 2026-12-06, from `brain/flyGainSetOffMixedRound.jsonl` as committed unread at 7df6836b5)
97 records, sha256 09d322a6ee47f4054192ac3c10d7ca416d23aafcc617af94963339d0e6d3cd07. **Several starts**: the container was
reclaimed more than once while it ran, and `run` went on from the file each time (the last start flew 40 jobs in 133.2
minutes). Every record is one job's whole output, written only when the job ends, and a job's homes depend on nothing but its
fly and its lives, so a restart changes no record. The checks hold: the audit's file as committed, 48 flies on both sets once
each with their committed weights, a home and a distance for every life all four ways, the tie lives the audit's homes to the
bit, HOMEP draw 1 the same twice.

**S1: CANNOT BE TOLD -- HELD FROM THE ARITHMETIC SETS. S2: CORRECTING ONLY AFTER THE TURN FINDS HOME BETTER THAN THE FLY'S
OWN -- HELD FROM THE ARITHMETIC SETS.**
* **S1, AFTER less CORR**: K1 +0.0064 (t 1.05, 99% [-0.0093, +0.0223]) CANNOT; K2 +0.0078 (t 1.27, 99% [-0.0081, +0.0237])
  CANNOT.
* **S2, AFTER less OWN**: K1 +0.0404 (t 10.43, 99% [+0.0306, +0.0506]) BETTER; K2 +0.0364 (t 10.29, 99% [+0.0274,
  +0.0455]) BETTER.

Described (K1 / K2):
* Gain over OWN, all lives: CORR +0.0340 / +0.0285; BEFORE -0.0148 / -0.0180 (t -2.39 / -2.96); AFTER +0.0404 / +0.0364.
* LOW half: gain CORR +0.1366 / +0.1347, BEFORE +0.0529 / +0.0485, AFTER +0.0819 / +0.0758; E100 CORR +0.0906 / +0.1343,
  BEFORE +0.0616 / +0.1012, AFTER +0.0329 / +0.0369.
* HIGH half: gain CORR -0.0686 / -0.0776, BEFORE -0.0824 / -0.0845, AFTER -0.0011 / -0.0030; E100 CORR -0.0570 / -0.0602,
  BEFORE -0.0633 / -0.0670, AFTER +0.0041 / +0.0006.

**The expectations, against what came.** S2 HELD (BETTER on both sets), 85: **came**. S1 HELD (CANNOT BE TOLD), 70:
**came**. S1 BETTER on both, 20, and S1 WORSE on both, 10: did not come. The HIGH half's cost laid before the turn (BEFORE's
HIGH gain below -0.05 on both sets, AFTER's within 0.02 of 0), 75: **came** (BEFORE -0.082 / -0.085; AFTER -0.001 / -0.003).

**What the described numbers add.** The arithmetic sets' split holds on 2,400 mixed lives: the cost on the homed lives is laid
before the turn (BEFORE costs the HIGH half more than the full correction, -0.082 / -0.085 against -0.069 / -0.078; AFTER
almost nothing), and on the poorly homed half the two parts add to about the whole (BEFORE + AFTER +0.135 / +0.124 against
CORR's +0.137 / +0.135; on K2 a little short). As on the arithmetic sets, the set-off lead (E100) on the LOW half is mostly
BEFORE's and AFTER makes its gain later in the return. Over all lives AFTER's gain over OWN (+0.040 / +0.036) is a little
above the full correction's (+0.034 / +0.029), but S1 cannot tell the two apart on either set.

**What it means.** The set-off round's two words were not a property of its arithmetic lives: on mixed draws of 1,200 lives
a set, the tally corrected only on the way home again finds home better than the fly's own on both sets, and again cannot be
told from the full correction. **What it does not mean**: that AFTER is better than the full correction; why the correction
on the way out costs the homed lives; that a fly corrects its tally only on the way home; anything outside these 48 flies and
this scene. Nothing here is of the animal.

**Follow-ups (rows in `tools/ship/nextRounds.mjs`):** the short-tally round on these lives (`fly-gain-short-tally-all-lives`,
registered, its code waiting only for this file's pin) is next; and `fly-gain-after-vs-corr-power`: S1 has now been CANNOT on
four sets with AFTER's mean above CORR's on three, so a round sized to tell a difference of about 0.006 (the four sets' mean)
would be the one to say whether AFTER is the better of the two or the same.

**Added 2026-12-23, after `brain/FLY_GAIN_EVEN_CUT_WIP.md` was read (its section 8).** S1 and S2 are over all lives and stand. The
described halves are cut on OWN. Cut on the mean of the two homes, BEFORE costs both halves (K1 LOW -0.019 HIGH -0.010, K2 -0.020
and -0.016), and the full correction and AFTER harm neither. So the cost laid before the turn is not a cost on the homed lives,
and the gain on the others is not made in both parts: it is made after the turn. The words above stay as they were read.

**Added 2026-12-24, after `brain/FLY_GAIN_WHERE_TO_CORRECT_WIP.md` was read.** S1's question was asked once more, with gusts of its own for each fly
and 1,500 fresh lives a set: AFTER less CORR is +0.0049 on K13 and +0.0114 on K14, and by the two-set rule it still **cannot be told** (K14
alone tells it). It is closed with that. The lead sits on the lives that go well: about +0.020 there on both sets.
