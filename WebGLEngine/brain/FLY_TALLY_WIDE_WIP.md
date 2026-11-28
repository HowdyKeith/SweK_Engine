# The corrected tally past the grid's edge: does a larger g help more? (registration)

**Registered 2026-11-28, before any code of this round exists.** Keith: "So 4, 1 and 2, and 1 through 6"; this is 1. The
corrected-tally round (`brain/FLY_TALLY_CORRECT_WIP.md`, section 10) chose g 2, tau 175 on DEV -- **the largest g it
tried** -- and the corrected tally closed 0.083 of the gap to the perfect tally in the 26-type scene. **This round tries
larger g, and reads each answer on TWO disjoint sets of held lives** (the life-sets round,
`brain/FLY_LIFE_SETS_WIP.md`, registered the same day and not yet read, asks whether that should be the rule; this
round follows it either way).

## 1. What was measured before this note
The corrected-tally round's DEV file, committed: among its 20 settings g 2 was the best at tau 175 (0.6030) and the worst
at tau 500 (0.5603), so the best g interacts with tau. Nothing larger than g 2 has been flown.

## 2. The tally, the flies and the lives
`brain/rl/correctingTally.mjs`, as committed, on **the compass-noise round's 48 committed flies** in the 26-type scene.
**DEV: 50 lives, seeds 130000001 + 7919 k. HELD-A: 200 lives, seeds 140000001 + 7919 k. HELD-B: 200 lives, seeds
150000001 + 7919 k.** None is any earlier round's set.

## 3. The choice (on DEV only)
g in {2, 3, 4, 6, 8} and tau in {100, 175, 250}: 15 settings, each the 48 flies' mean home on DEV in the 26-type scene;
the highest is the setting (a tie to the lower g, then the lower tau), written before HELD is flown; HELD-A and HELD-B
are each flown ONCE at it, and at the corrected-tally round's g 2, tau 175, and with today's tally.

## 4. The readings (alpha 0.01, exact two-sided sign tests over the 48 flies, ties against the claim), on EACH held set
* **W: does the chosen setting find home better than today's tally?** Chosen less today's.
* **V: does it find home better than g 2, tau 175?** Chosen less g 2, tau 175 (if DEV chooses g 2, tau 175 itself, V is
  not read and the note says so).
* **A reading is a result only when HELD-A and HELD-B give the same word**; otherwise both words are reported and the
  reading is "NOT REPRODUCED".
* **The checks include**: the scene-tally round's file as committed and passing its own checks; every fly its arm's
  committed weights; DEV's choice the highest of its 15 means as written; each HELD set flown at that choice; HOMEP draw
  1 the same twice on HELD-A.
* Described: the share of the gap to the perfect tally closed on each held set, and the 15 DEV means.

## 5. Expectations, written before the code
DEV chooses g above 2: about 60. W: BETTER on both sets, about 85. V (if read): BETTER on both about 35, NOT REPRODUCED
or CANNOT about 60, WORSE 5.

## 6. What it would and would not mean
About **this tally and these flies in the 26-type scene**; the plain scene is not flown, since the corrected-tally round
found nothing there at this kind of setting. Nothing here is of the animal.

## 7. The cost
DEV: 15 settings x 48 flies x 50 lives, about 30 minutes; HELD: two sets x 48 flies x 3 flights x 200 lives, about 50
minutes; four at a time, in the sandbox.

## 8. The run (the gate never runs it and never gives the command the word `run`)
`node tools/ship/takeFlyTallyWide.mjs dev` -> `brain/flyTallyWideDev.jsonl`, committed; `node tools/ship/takeFlyTallyWide.mjs
run` -> `brain/flyTallyWideRound.jsonl`, committed whole before it is read; `node tools/ship/takeFlyTallyWide.mjs read`. The
verdict will be section 9, "The result".
