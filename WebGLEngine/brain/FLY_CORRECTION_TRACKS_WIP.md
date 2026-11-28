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
