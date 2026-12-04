# The fly escapes, round 15: real left and right eyes, sides only (registration)

**Registered 2026-12-04, before any code of this round exists.** Keith, of the rounds suggested after the gated-tally round:
"... and let's do item 5", with "Sides only (Recommended)" as his answer to how far to go: each cell's real side from the
data only, the task kept as it is (home or food), and no degrees invented. Then: "Let's do item 5".

## 1. What changes, and what does not
Round 5's circuit (`brain/gfVisualTopology.mjs`, the two Giant Fibers and each one's 10 strongest LC4 and LPLC2 cells, 369
real connections) saw the mover with both eyes at once. Every LC4 cell was given the looming rate, every LPLC2 cell the size,
wherever the mover was. In the animal a cell of the right optic lobe sees the right eye's field.
**The data gives each cell its side** (`NEURON_SIDES`, from the connectome's instance names: 10 LC4 and 10 LPLC2 on each
side, one Giant Fiber each). Nothing finer is used: no receptive field, no degrees, no position within a side. A cell of a
side sees the mover with its whole side, or not at all.
**The scene gains, as an option off by default, the fly's facing and a sided view.** The facing is the way the fly last
walked. At the start of a life, before it has walked, it is the way from the middle of its room to its food (it walked out
to feed). The mover is on the fly's LEFT when it lies to the left of the facing, with y up as the voxel world has it: left
is up x forward, so (dx, dz) . (fz, -fx) > 0. Otherwise it is on the RIGHT. Exactly ahead or behind (a product of 0) counts
as both.
Four numbers are added to the observation (13 -> 17):
* the size seen by the left eye and the looming rate seen by the left eye: obs[1] and obs[2] when the mover is on the left,
  0 otherwise;
* the same two for the right eye.
They are copies of the numbers already drawn, noise included, so the scene draws nothing new. **With the option off,
nothing changes, and with it on the first 13 numbers are the same to the bit.**

## 2. The arms, the draws, the training
Three arms, each round 5's `MaskedCircuitPolicy` on the 42 real cells and 369 real connections, read from the two Giant
Fibers, started at the reflex and trained by round 3's recipe (round 5's: maxSteps 160, iters 150, pop 96, sigma 0.14,
lr 0.05, trainEps 8, fresh, battery 200), in the scene with the sided view:
* **SIDES**: each LC4 cell is given its own side's looming rate, and each LPLC2 cell its own side's size.
* **BOTH**: round 5's inputs, obs[2] into every LC4 cell and obs[1] into every LPLC2 cell. This is round 5's GF arm, both
  eyes in every cell.
* **CROSS**: SIDES with the sides swapped. A cell of the right is given the left eye's numbers.
**Draws 501 to 532** (32), none trained by any escape round (rounds 1 to 13 used 1 to 208, 301 to 332 and 401 to 448). Each
arm on each draw is 96 trainings. **The recheck**: SIDES draw 501 trained a second time, the same. **The floors** in the
sided scene once: the four hand-written flies score as in the plain scene to the bit (they read only the first 13 numbers).

## 3. The questions (each read ONCE from the committed records; alpha 0.01, two-sided, exact, a tie counted against the claim)
* **E1, sides against both eyes**: SIDES against BOTH, the exact sign test over the 32 draws paired by draw. Words:
  `A FLY WITH SIDED EYES ESCAPES BETTER THAN ONE THAT SEES WITH BOTH EYES IN EVERY CELL` /
  `... ESCAPES WORSE THAN ...` / `A FLY WITH SIDED EYES CANNOT BE TOLD APART FROM ONE THAT SEES WITH BOTH EYES IN EVERY CELL`.
* **E2, the real sides against swapped ones**: SIDES against CROSS, the same way. Words:
  `THE REAL SIDES ESCAPE BETTER THAN SWAPPED SIDES` / `THE REAL SIDES ESCAPE WORSE THAN SWAPPED SIDES` /
  `THE REAL SIDES CANNOT BE TOLD APART FROM SWAPPED SIDES`.
* **The checks first**: each training once with the recipe, its arm's inputs, the 369 real connections and the weight count;
  a history; SIDES draw 501 the same twice; the floors those of the plain scene; BOTH's inputs round 5's GF arm's. A failure is
  the first line, and nothing is weighed.
* **Described, not tested**: each arm's mean, median, sd, least, most, trainings below 0.72 and below the reflex; the share
  of ticks with a mover on the left, on the right and on both (on the audit lives, the reflex flying).

## 4. Expectations, written before the code
E1 CANNOT: 70. E1 BETTER: 15. E1 WORSE: 15. E2 CANNOT: 85. The reason for both CANNOTs: what tells a strike from a pass
here is the bearing's steadiness, and one bit of side does not carry it. A pass may cross from one side to the other while
a strike mostly stays on one, but a trained fly that walks home also turns, and the sides turn with it. The two halves of
the real circuit are near mirror images, so swapping them should cost little.

## 5. What it would and would not mean
E1 BETTER would say that giving each cell only its own side's view, the one fact of the eye the data holds, makes a better
escape fly than giving every cell the whole view. CANNOT would say that at 32 draws the side does not matter for this task.
E2 would say whether the real assignment of cells to sides matters, beyond there being two sides. None of it says anything
of receptive fields within a side, which this round does not have. Of this circuit in this scene; nothing here is of the
animal.

## 6. The cost and the run (the gate never runs it)
96 trainings plus the recheck, at about the cost of round 5's (a 42-cell net), on four cores: about an hour and a half.
`node tools/ship/takeFlyEscapeSides.mjs run [--jobs N]` writes `brain/flyEscapeSidesRound.jsonl`, which is committed byte
for byte before `... read`. The verdict will be section 7, "The result".
