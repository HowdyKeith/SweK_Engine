# How often does an arm comparison turn round between two sets of lives? (registration)

**Registered 2026-11-28, before any code of this round exists.** Keith, of the rounds suggested after the corrected-tally
round: "So 4, 1 and 2, and 1 through 6"; this is 4, and it is first. The course-lift round
(`brain/FLY_COURSE_LIFT_WIP.md`, section 7) read the same 48 flies' comparison -- the home-chosen arms' lift from the
richer scene against their course-chosen pairs' -- on two sets of 200 lives and got it strongly one way on round E's
(COURSE64 and H16BYC lifted least) and strongly the other way on the tally-share round's (22 of 24 pairs the other way,
p 3.6e-5). **This round measures how often that happens, and from the answer writes, or does not write, a rule for every
later fly round that compares arms.**

## 1. What was measured before this note
Nothing new: the two readings above, both committed. No life of this round has been flown.

## 2. The flies, the lives and the flights (no training)
**The compass-noise round's 48 committed flies**, as trained, with today's tally (`brain/rl/homingFly.mjs`). **400 fresh
lives, seeds 120000001 + 7919 k**, which no round has flown. Each fly is flown in the plain scene (the noisy env at sigma
0, as `flyHomeCompassNoise.homeScore`) and in the 26-type scene (as `flySceneTypes.homeIn`), and **every life's own home
score is kept** (800 numbers a fly).

## 3. The splits and the readings (alpha 0.01; the checks first)
**1000 splits** of the 400 lives into two halves of 200 each, drawn by a fixed xorshift32 stream from seed 20261128. On
each half the course-lift round's reading is taken as it was registered there: a fly's lift is its mean home on that
half's lives in the 26-type scene less in the plain; the 24 pair differences by draw (HOMEP_s less COURSE64_s, HOME16_s
less H16BYC_s) against 0, exact two-sided sign test.
* **F1: how often do the two halves disagree in sign?** The share of the 1000 splits in which the mean pair difference
  is above 0 on one half and below on the other.
* **F2: how often does a significant verdict turn round?** The share in which one half reads ABOVE and the other BELOW,
  each at alpha 0.01.
* **F3: how often does a significant verdict fail to come again?** Over every (split, half) whose reading is ABOVE or
  BELOW at alpha 0.01, the share whose other half does not read the same word.
* **The checks include**: the scene-tally round's file as committed and passing its own checks (it carries the flies);
  every fly its arm's committed weights; for one fly the mean of its kept lives is the round's scorer over all 400 to the
  bit, in each scene; the splits are 1000, each two disjoint halves of 200 covering the 400; HOMEP draw 1 flown a second
  time gives the same 800 numbers.
* Described: the whole 400's reading, and the share of splits whose two halves both read ABOVE, both BELOW, both CANNOT.

## 4. The rule, decided here before the data
**If F3 is above 0.10 or F2 above 0.01, the two-sets rule is written**: from the next fly round on, a comparison of arms
is read on two disjoint sets of lives, each registered, and reported as a result only when both give the same word; one
set's word alone is a description. **Otherwise the rule is not written**, and the course-lift reversal is said to be a
rarity this measurement puts a number on. Either way the decision and the numbers go into
`brain/BACKLOG_2026-11-12_BRAIN_PROJECTS.md` and the note.

## 5. Expectations, written before the code
F1: about 0.30. F2: about 0.02. F3: about 0.30. **The rule written: about 75.**

## 6. What it would and would not mean
About **this comparison and these flies**: random halves of one set of lives measure how much a reading moves with WHICH
lives are drawn, which is the variation the course-lift round met; they do not measure a set of lives that differs in
kind. Other comparisons may move more or less. Nothing here is of the animal.

## 7. The cost
48 flies, two scenes, 400 lives each, and a second HOMEP draw 1, four at a time: about 35 minutes, in the sandbox. The
splits are arithmetic over the kept numbers.

## 8. The run (the gate never runs it and never gives the command the word `run`)
`node tools/ship/takeFlyLifeSets.mjs run` -> `brain/flyLifeSetsRound.jsonl`, committed byte for byte, whole, before it is
read; `node tools/ship/takeFlyLifeSets.mjs read` prints the checks, F1 to F3 and the rule's decision. The verdict will be
section 9, "The result".

## 9. The result (the whole results file committed unread at afa8daee1, then read once)
One start, 47.5 minutes, beside the libm gate and two sabotage runs on four cores; 50 records (sha256
7a12c3276658f59b...). **The checks hold**: the scene-tally round's file as committed and passing its own checks; 48
flies, each once, its arm's committed weights, a home for each of the 400 lives in each scene; the kept lives' mean is
the scorer's over all 400 to the bit, in each scene; HOMEP draw 1 the same 800 numbers twice.

**The whole 400 lives: ABOVE** (19 above, 5 below of 24, p 6.611e-3; mean pair difference 0.0052) -- the home-chosen
flies gain more from the richer scene than their course-chosen pairs. **The course-lift round read BELOW** (2 above, 22
below, p 3.6e-5) on the tally-share round's 200 fresh lives. The same comparison, by the same reading, on the same 48
flies, gave opposite significant words on two sets of lives.

Over the 1000 splits into two halves of 200:
| | expected | measured |
|---|---|---|
| F1 the halves disagree in sign | about 0.30 | **0.3070** |
| F2 one half ABOVE, the other BELOW | about 0.02 | **0.0730** |
| F3 a significant half the other does not repeat | about 0.30 | **0.7932** (of 1180 significant halves) |
Described: both halves ABOVE 0.1220, both BELOW 0.0000, both CANNOT 0.0150.

**THE TWO-SETS RULE IS WRITTEN** (F3 0.7932 above 0.10, and F2 0.0730 above 0.01; either alone would have written it).
**The expectation came** (written, 75); F1's came, **F2 and F3 came far higher** than written: four in five significant
half-readings are not repeated by the other half, and one split in fourteen turns a significant word round.

**The rule, from the next fly round on:** a comparison of arms is read on two disjoint, registered sets of lives and
reported as a result only when both give the same word; one set's word alone is a description. The wider-grid round
(`brain/FLY_TALLY_WIDE_WIP.md`) was registered that way already. The correction-tracks round
(`brain/FLY_CORRECTION_TRACKS_WIP.md`) was registered before this reading on one set of 100 lives; it is read as
registered, and its word is reported as one set's word -- a description -- not as a result. The trained-with-the-
corrected-tally round is registered after this reading and on two sets.

**What it says and does not.** About this comparison of these flies: a lift difference of about 0.005 between pairs,
read by a sign test over 24 pairs, is smaller than what moves when a different 200 lives are drawn. It does not say
every comparison is this fragile -- the corrected-tally round's C26 (47 of 48) is far from that edge -- only that a
single set's significant word is not, by itself, evidence that would come again. Nothing here is of the animal.
