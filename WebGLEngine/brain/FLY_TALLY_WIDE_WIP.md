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

## 9. The result (the DEV file committed at 7dce2accd, then the whole HELD file committed unread at 117824435, then read once)
DEV: one start, beside the correction-tracks run; 49 records (sha256 f93f6e0d9e8ba756...). HELD: one start, 111.3
minutes, beside the trained-with-the-corrected-tally round's trainings; 98 records (sha256 505494b05e367987...). **The
checks hold**: the scene-tally round's file as committed; DEV's 48 flies once each with a home per setting, its choice
the highest of the 15; each held set's 48 flies once, at that choice; HOMEP draw 1 the same twice on HELD-A.

**DEV chose g 2, tau 100.** Every larger g found home worse, at every tau, and steadily: g 2 0.6708 / 0.6660 / 0.6462
(tau 100 / 175 / 250), g 3 0.6505 / 0.6377 / 0.6164, g 4 0.6281 / 0.6014 / 0.5796, g 6 0.5724 / 0.5341 / 0.5016, g 8
0.5230 / 0.4885 / 0.4542. **The expectation that DEV would choose g above 2 (about 60) did not come**: past the old
grid's edge in g there was nothing; the choice is now at the grid's other edge, the smallest tau tried.

| set | today's tally | chosen (g 2, tau 100) | g 2, tau 175 | perfect tally | gap closed |
|---|---|---|---|---|---|
| HELD-A | 0.6067 | 0.6415 | 0.6336 | 0.9464 | 0.1025 |
| HELD-B | 0.5960 | 0.6262 | 0.6389 | 0.9510 | 0.0851 |

* **W: THE CHOSEN SETTING FINDS HOME BETTER THAN TODAY'S TALLY**, on both sets (HELD-A 47 above, 1 below, p 3.482e-13;
  HELD-B 46 above, 2 below, p 8.363e-12) -- **a result. Its expectation came** (BETTER on both, 85).
* **V: NOT REPRODUCED.** HELD-A: **BETTER** than g 2, tau 175 (45 above, 3 below, p 1.313e-10). HELD-B: **WORSE** (1
  above, 47 below, p 3.482e-13). **Its expectation came** in the class it named (NOT REPRODUCED or CANNOT, 60).

**What V says, and it is the round's finding.** Each set alone gave a verdict at p near 1e-10 or below, and they are
opposite. That cannot be the sign test's own chance, which those p-values bound: it is the LIVES. A setting's advantage
over a near neighbour is carried by which 200 lives are flown, and every one of the 48 flies is flown on the same 200,
so the 48 are not 48 independent looks at it -- they share the lives' draw. A sign test over flies on one set of lives
answers "on these lives", and these two sets of lives disagree. This is the two-sets rule doing what the life-sets round
(`brain/FLY_LIFE_SETS_WIP.md` section 9) wrote it for, on its first use, and it says more than that round did: the
variation between sets of lives is not only a weak reading turning round but a strong one.

**What it says and does not.** The corrected tally at g 2, tau 100 finds home better than today's tally on both sets,
closing 0.09 to 0.10 of the gap to the perfect tally (the corrected-tally round's g 2, tau 175 closed 0.083 on its own
held set). Whether tau 100 is better than tau 175 is not told by 200 lives a set. Larger g is worse, everywhere tried.
Nothing here is of the animal.
