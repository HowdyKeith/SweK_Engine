# Why does the correction help in the 26-type scene and not the plain one? (registration)

**Registered 2026-11-28, before any code of this round exists.** Keith: "So 4, 1 and 2, and 1 through 6"; this is 2. The
corrected-tally round (`brain/FLY_TALLY_CORRECT_WIP.md`, section 10) found the corrected tally finding home better in the
26-type scene (47 of 48) and not in the plain scene (31 above, 17 below, p 0.059), at one setting. **The guess this round
tests: in the 26-type scene the compass's corrections follow the belief's real error more closely, so re-laying steps by
them repairs more.**

## 1. What was measured before this note
Nothing new; the corrected-tally round's readings.

## 2. The flies, the lives, the measurement (no training, no correction applied)
**The compass-noise round's 48 committed flies** with today's tally, in the plain scene (the noisy env at sigma 0) and the
26-type scene, on **100 lives each, seeds 160000001 + 7919 k** (no earlier round's). Every tick of a life from HOME_AT is
measured; before HOME_AT the fly is out, and only the way home is the tally's to repair, so the ticks counted are
HOME_AT on (the corrected tally's correction acts on every tick, and this is a choice made here, not a fact).
* the belief's ERROR after a tick: e = wrap(belief less the true heading), after the fly's act and the life's step;
* the CORRECTION on a tick: d = wrap(belief after the act less belief before it less the fly's own turn), the corrected
  tally's d;
* a fly's TRACKING in a scene: q = minus the Pearson correlation of d on a tick with e on the tick before, over every
  counted tick of its 100 lives. q near 1: each correction pushes against the error it finds; near 0: corrections do not
  follow the error.

## 3. The readings (alpha 0.01, exact two-sided sign tests over the 48 flies; the checks first)
* **K: do the corrections track the error better in the 26-type scene?** q there less q in the plain scene.
* **The checks include**: the scene-tally round's file as committed; every fly its arm's committed weights; the measuring
  flight gives the same home as the rounds' own scorer on the same lives, in each scene (so measuring changes nothing);
  HOMEP draw 1 the same twice.
* Described: each arm's mean q in each scene; the error's spread (its SD) and the mean size of a correction in each
  scene; and, over the 48 flies, the rank correlation of q in the 26-type scene with the corrected-tally round's gain
  there (corrected less today's) -- read from that round's committed HELD file, not tested.

## 4. What a reading would say
* K BETTER: **the richer scene's corrections carry more of the error**, which is the mechanism guessed. CANNOT: the
  corrections track as well in both, and the reason lies elsewhere (the error itself, or how often the scene corrects).
  WORSE: the guess is wrong in sign.

## 5. Expectations, written before the code
K: **BETTER about 70**, CANNOT 25, WORSE 5.

## 6. What it would and would not mean
About **this fly's belief in these two scenes**. A correlation over ticks is a summary that can hide when the corrections
come; the counted ticks are a choice. Nothing here is of the animal.

## 7. The cost
48 flies x 2 scenes x 100 lives, four at a time: about 15 minutes, in the sandbox.

## 8. The run (the gate never runs it and never gives the command the word `run`)
`node tools/ship/takeFlyCorrectionTracks.mjs run` -> `brain/flyCorrectionTracksRound.jsonl`, committed whole before it is
read; `node tools/ship/takeFlyCorrectionTracks.mjs read`. The verdict will be section 9, "The result".

## 9. The result (the whole results file committed unread at 07fcb08a2, then read once)
One start, 13.9 minutes, beside the wider-grid round's DEV flight; 50 records (sha256 461ca8c0b602cddc...). **The checks
hold**: the scene-tally round's file as committed; 48 flies, each once, its arm's committed weights; the measuring
flight's home is the rounds' own scorer to the bit, in each scene; HOMEP draw 1 the same twice.

**K: THE CORRECTIONS TRACK THE ERROR BETTER IN THE 26-TYPE SCENE** (48 above, 0 below, p 7.105e-15). **The expectation
came** (BETTER, 70).
| arm | q, plain | q, 26-type |
|---|---|---|
| HOMEP | 0.4432 | 0.6159 |
| COURSE64 | 0.5259 | 0.6964 |
| HOME16 | 0.4566 | 0.6274 |
| H16BYC | 0.5131 | 0.6900 |
Described: the belief's error spread 0.8560 rad plain and 0.7588 in the 26-type scene; the mean correction 0.0022 rad in
both. **The rank correlation of q in the 26-type scene with each fly's corrected-tally gain there is -0.2717.**

**Under the two-sets rule** (`brain/FLY_LIFE_SETS_WIP.md` section 9, read after this round was registered on one set):
K is one set's word, so it is reported as a description, not a result. It is far from the edge that rule was written for
(48 of 48 against the life-sets round's 19 of 24).

**What it says and does not.** In the 26-type scene the compass's corrections follow the belief's error more closely,
with corrections of the same size -- each turn the tally is given carries more of the true error, which is the arithmetic
the corrected tally needs. It does not finish the question it was asked. **The plain scene's corrections are not noise**
(q 0.44 to 0.53), so the plain scene's failure to gain is not explained by corrections that carry nothing; and **across
flies, tracking better does not go with gaining more** (rho -0.27, the wrong sign). What separates the scenes is a
difference of degree in q, not one of kind, and what sets a fly's gain within the 26-type scene is something q does not
measure. Nothing here is of the animal.
