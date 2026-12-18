# Fly: the PVLP011 question, LINE B -- a parallel series of Parts 131 to 150 (2026-12-10 to 12-13)

**What this file is.** Between 2026-12-10 and 12-13 the LPLC2 / PVLP011 series of `brain/FLY_RETINOTOPY_RF_WIP.md` was continued on two branches at once, from the same Part 130. Main's continuation is in that file (Parts 131 to 139, and its Part 137 reads Part 122). This file is the other one, from branch `claude/epic-cori-2hm1my` (tip `3b2f8fa20`), brought in at v4948 as a separate line rather than renumbered.

**ITS PART NUMBERS ARE ITS OWN.** "Part 131" here is not main's Part 131: main's 131 to 139 are other experiments (von Reyn's delays, the grids with von Reyn's i2 delay, an LC4-driven inhibitor, LPLC2's share of the looming peak). Parts 1 to 130 are shared history: a reference here to a Part at or below 130 means the Part in `brain/FLY_RETINOTOPY_RF_WIP.md`. A reference to a Part from 131 up means this file's. Line B's data files and code still say `registered: "brain/FLY_RETINOTOPY_RF_WIP.md Part N"` -- that is line B's Part N; the strings were kept because the files were committed unread with them.

**What changed at the lift, and only this.** The code moved to `brain/lplc2PopulationB.mjs` (main's module re-exported, line B's definitions verbatim after it), `tools/ship/takeLplc2PopulationB.mjs` (line B's ten runs) and `brain/lplc2PopulationB-selfcheck.mjs` (sections 47 to 56). Three files that collided with main's were renamed: `brain/ache2019FigS3B.json` -> `brain/ache2019FigS3BLineB.json`, `brain/lplc2PopulationGfPopOn.json` -> `brain/lplc2PopulationGfPopOnLineB.json`, and `tools/ache2019FigS3b.py` -> `tools/ache2019FigS3bLineB.py` (it differed from main's `tools/ache2019FigS3B.py` only in the case of one letter, the same file on a case-insensitive checkout). The paths in the text below are updated to those names so its commands run; no other word of it changed. Line B's gate passes 91 of 91 on the lifted files, and two sabotages at the lift (the PART line moved, the command pointed back at main's pop-on file) each went red by name.

**PART 122 WAS BUILT TWICE, AND THE TWO AGREE.** Part 122's registration is shared history, but each line wrote its own code for it, read Figure S3B itself and ran it once:
- **The figure, read twice independently** (same PDF, sha256 `4cad34a4...`, page 4): the largest disagreement is 0.0067 mV on the control series, 0.0033 mV on LPLC2 silenced and 0.0047 mV on LPLC2's share, against reading errors each line put at 0.005 to 0.009 mV per point. The two readings agree to within their own stated error.
- **The model, built twice**: the two builds differ in one choice, the disc's dtheta/dt as it pops on (main: theta / step over the one frame; line B: 0). That changes only the LC4 term, which the LPLC2 share subtracts out.
- **The verdict, reached twice**: main's Part 137 and line B's Part 131 both read **THEY DO NOT PART ON POP-ON DISCS**, and both for the same reason -- the model's per-cell LPLC2 population does not respond to a disc that pops on, so every form's share is 0.00 mV at every size.

## Part 122, line B's additions to its registration (2026-12-10: the figure in hand, and line B's reading of it)

**THE FIGURE IN HAND, AND HOW IT IS READ (2026-12-10, written before the tool was run and before any value was taken off it).** Keith supplied the supplement (mmc1.pdf, sha256 4cad34a4700b37dd666f8bf14bd8bb4404c5842c2f75ecca13c02ab0fa4179ee). Seen so far: page 4 rendered as a picture, and the panel's pixels examined only for their geometry (where the axes, ticks and colours are). **One departure from Part 57's method, forced and said now:** Figure 4B was a vector drawing; S3 is one raster image with a soft mask, and the figure has **no markers** -- each series is a polyline with its vertices at S3A's sizes (5, 10, 20, 30, 60, 90). So `tools/ache2019FigS3bLineB.py` composites the image through its mask, fits the axes from their ticks (y linear, x log10) after checking which ticks carry labels, fits each straight piece of a series between two adjacent sizes from the series' own pixels (dropping columns where another series covers it), and reads each vertex where the adjoining pieces meet the size's tick column. e_read per point is the largest of the y fit's residual, the pieces' fit residuals and half the pieces' disagreement at the vertex; no floor is added. The control is the black LC11 x Kir series, which the caption calls the flies "with intact GF input circuitry"; LPLC2 silenced is the blue series; LPLC2's share is their difference, as registered; the orange LC4 x Kir series is read and reported only.

**THE READING, TAKEN AND COMMITTED BEFORE ANY MODEL RUN (2026-12-10).** `brain/ache2019FigS3BLineB.json`, written by `tools/ache2019FigS3bLineB.py`. **Said plainly, the tool changed between its first run and the one that wrote the file, and each change is listed; every earlier run STOPPED before printing a value:** (1) the x axis search took another panel's bar on the same row, so it now takes the bar starting just right of panel B's y axis; (2) the decade ticks rise 9 px above the bar, not 10 to 14 as first written; (3) a two-digit label overhangs the neighbouring log ticks, so labels are grouped into glyph groups and each group's centre matched to its nearest tick (the check stays: labels under 5, 10, 20, 30, 60 and 90 only); (4) **added after the first stop on a series, and an extension of the method:** on the 5-10 piece the blue line lies over the black (and at its far end the black over the blue), so a covered piece is read from its visible far edge, offset by half the line's width measured perpendicular on the same series' clean pieces, the width's spread entering the residual; such points carry `edgeRead: true`; (5) the legend's text is drawn in the series' colours, so its box (rows where a colour breaks into 8 or more runs) is masked. An overlay of the read points on the figure was looked at after the file was written: each sits on its vertex.

| size (deg) | 5 | 10 | 20 | 30 | 60 | 90 |
|---|---|---|---|---|---|---|
| control, LC11 x Kir (mV) | 1.293 | 2.108 | 3.126 | 3.220 | 2.608 | 5.098 |
| LPLC2 silenced, LPLC2 x Kir (mV) | 1.303 | 2.194 | 2.041 | 1.740 | 1.285 | 3.365 |
| **LPLC2's share** (control less silenced) | -0.010 | -0.086 | 1.085 | 1.480 | 1.323 | 1.733 |
| LC4 silenced, LC4 x Kir (reported) | 0.755 | 0.895 | 1.050 | 1.127 | 0.824 | 1.085 |

e_read is 0.005 to 0.009 mV per point (the y fit's residual 0.0049 mV; the x fit's 0.0008 in log10, 0.2 percent of a size); the 5 and 10 degree control points and the LPLC2 points at 5 and 10 are edge reads. The share is zero within the read at 5 and 10 degrees and 1.1 to 1.7 mV from 20 up, which is the caption's "LPLC2 silencing reduced pop on responses for disks larger than 20 deg" in numbers. Line 71's "about 1.3 mV at 5 degrees to 5 mV at 90" is borne out (1.29, 5.10). These are the fly's numbers for reading 2; nothing of the model has been run.

## Part 131. DIVISIVE PVLP011 OR A SMALLER WEIGHT: DISCS THAT POP ON, RESULT OF PART 122 (2026-12-11; `brain/lplc2PopulationGfPopOnLineB.json`, run once, committed unread at `86cab1269`, then read ONCE): **THEY DO NOT PART ON POP-ON DISCS** -- and the reason is that the model's LPLC2 population does not see a disc that pops on at all

**HOW IT WAS RUN.** `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --pop-on --write` ran once. It used the right per-cell population at Ache's position (azimuth 50, elevation 11; 83 cells counted) and Part 121's gain, unchanged (DIV b 0.4492, SUB W_LPLC2 x 0.5670, scale and delay Part 121's). The six disc sizes of Figure S3B each appeared at t = 0 after 20 blank frames and were held 200 ms. Each of DIV, SUB, BASE and NONE got its Giant Fiber peak and its LPLC2 share, the peak less the same form's peak with W_LPLC2 = 0.

Before any disc was run, the route made two checks, and both held:
- It reproduced Part 102's r/v 10 ms trace at this position frame for frame (274 frames).
- The new coupling (`gfOnTimeline`) equalled Part 121's `gfWithPvlp011` to the last digit on all four looms and all four forms.

**Said plainly, three departures from the registration's code paragraph:**
1. The registration named one function, `lplc2Population.popOnRun`. The code is instead:
   - `popOnTimeline` and `popOnStimulus`, run through the existing `runLoom`;
   - `gfOnTimeline` (Part 121's coupling on any timeline);
   - `shareOf122`, `halfIndex122`, `readPart122`, `meanAbs122` and `readNearer122`.
2. The first two write attempts threw before anything was written. The disc's centre was given without the "inside" flag that `placeCellsCalibrated` requires. The route now takes the position from `gridPositions95("R")`, as Part 102 did.
3. The model's LC4 is silent on a pop-on disc by construction: von Reyn's saturating LC4 is a function of dtheta/dt, which is 0 throughout. That was written in the code before the run, and it is not the fly: Ache's LC4 x Kir leaves 0.76 to 1.13 mV. The share subtracts each form's own silenced peak, so this reaches the readings only through the peaks.

Gated in `brain/lplc2PopulationB-selfcheck.mjs` section 47.

**THE READ (once):**

| size (deg) | 5 | 10 | 20 | 30 | 60 | 90 |
|---|---|---|---|---|---|---|
| DIV share (mV) | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| SUB share (mV) | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| BASE share / peak (mV) | 0.00 / 0.12 | 0.00 / 0.06 | 0.00 / 0.00 | 0.00 / 0.00 | 0.00 / 0.00 | 0.00 / 0.00 |
| NONE share (mV) | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| the fly's share (S3B, mV) | -0.01 | -0.09 | 1.09 | 1.48 | 1.32 | 1.73 |
| the fly's control peak (mV) | 1.29 | 2.11 | 3.13 | 3.22 | 2.61 | 5.10 |

- **READING 1: THEY DO NOT PART ON POP-ON DISCS.** The largest |DIV - SUB| is 0.00 mV. Neither series has a half size, since neither has a positive maximum.
- **READING 2: NOT READ.** Reading 1 is not PART. For the record, the mean |error| against the fly's share is 0.95 mV for every form, which is the fly's own mean |share|.
- **Reported:**
  - DIV, SUB and BASE peaks are all far below the fly's control, by more than 1 mV at every size from 5 degrees up.
  - BASE's 0.12 and 0.06 mV at 5 and 10 degrees are not LPLC2's. They are identical with W_LPLC2 = 0, so they come from the `V_i1` and `V_i2` terms that only BASE keeps.

**WHY, FROM THE COMMITTED FILE (an inspection after the read, not a reading).** The population's own trace explains it:
- For discs of 10 degrees and more, the trace is exactly 0 at every frame.
- At 5 degrees its largest value is 4.3e-4. On the four looms at this position it is 9.9e11 to 1.8e12, about 15 orders of magnitude more.

The per-cell population is driven by layer 1's motion maps. A disc that appears in one frame and then holds still gives those maps nothing the cells sum. So DIV and SUB cannot part here: both act on L, and L is 0.

**THE EXPECTATIONS, GRADED.**

| Expectation | Outcome |
|---|---|
| Reading 1 PART, about 65 % | **Missed.** The 35 % branch came up, for a reason the expectation did not consider: it assumed L would range widely with size, and L is nothing at every size. |
| Reading 2 | Not reached. |
| The control peaks within 1 mV of the fly's at every size, about 25 % | They are not, which is the 75 % branch. But that expectation, too, pictured a mis-scaled response, not an absent one. |

**WHAT IT SAYS.** Pop-on discs cannot tell a divisive PVLP011 from a smaller LPLC2 weight in this model, because the model's LPLC2 does not respond to them. The fly's LPLC2 does: its share is 1.1 to 1.7 mV from 20 degrees up (Figure S3B as read in Part 122's addendum). **That is a gap between the model's LPLC2 and the fly's, found by this round.** It is not an answer about PVLP011. Part 121's question (DIV or SUB) stays open.

**What it does not say.** That LPLC2 in the fly responds to pop-on discs through motion. The cell's response to a stationary onset could come from luminance-change channels that this model's layer 1 does not have; that is not tested here. It also says nothing of LC4 on pop-on discs, since the model's is silent by construction.

**The ways on (not registered; Keith's choice).**
- **(a)** For Part 121's question, a stimulus that moves and drives L over a wide range. Two examples: looms of one r/v at different contrasts, or a loom that stops at different final sizes. DIV and SUB would then part, or not, where the population actually responds.
- **(b)** For the gap: give the model's LPLC2 front end an onset response, and register it against a fly figure. It cannot be S3B, which this round has already used as the test.

## Part 132. DIVISIVE PVLP011 OR A SMALLER WEIGHT: DISCS EXPANDING AT CONSTANT EDGE VELOCITY, REGISTERED (2026-12-11; backlog `fly-pvlp011-or-weight`; before its code, before either figure is read and before any run)

Keith, 2026-12-11: "register the moving-stimulus test for fly-pvlp011-or-weight". This is Part 131's way (a).

**WHY.** Part 131 found that discs which pop on cannot tell DIV from SUB in this model, because the model's LPLC2 population is silent on them (L = 0). The two forms part only where L takes very different heights. Recall the definitions:
- **DIV** divides L by (1 + b L), with b L_pk = a / (1 - a) = 0.764 at the r/v 40 ms peak.
- **SUB** multiplies L by 0.567.
- They agree at L_pk, where the gain was set. With x = L / L_pk, DIV is x / (1 + 0.764 x) and SUB is 0.567 x, both in units of L_pk.
- So they move apart as x leaves 1 in either direction. At x = 2, DIV is 0.791 and SUB 1.134. At x = 0.5, DIV is 0.362 and SUB 0.283.

That is arithmetic on Part 121's gain, not a run. **A disc expanding at a constant edge velocity moves**, so the population answers it. Across a range of velocities, L's peak should range more widely than over the four r/v looms. And Ache 2019 shows the Giant Fiber's response to such discs in both lines:
- **Figure S3D**, LPLC2 x Kir: "Overlaid average LPLC2x Kir GF responses (top traces) to disks expanding with different constant edge velocities (bottom traces)".
- **Figure S4A**, LC11 x Kir controls (black) beside Ache's model (magenta): "GF model responses (magenta) to constant edge velocity looming stimuli compared to LC11 x Kir controls (black)".

Control less LPLC2-silenced is LPLC2's share, as in Part 122. The control is LC11 x Kir there too.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 131.
- The supplement's captions for Figures S1 to S4, as text extracted from the PDF.
- Page 4 (Figure S3) as a picture during Part 122's read. Panel D was therefore in view. No value, scale or velocity was read from it, and its pixels were not examined.

**Not seen:** Figure S4's page; any number in S3D or S4A; any model run on a constant-velocity disc.

**THE FLY'S NUMBERS (fixed now, read before the model is run).** Read off the supplement (sha256 4cad34a4...) into `brain/ache2019FigS3dS4a.json`, committed before any model run. The method is Part 122's (`tools/ache2019FigS3bLineB.py`), extended to traces:
- **The velocities** are the ones both panels label. Only velocities present in both panels are used.
- **The mV scale** is each panel's scale bar, or its axis if it has one, fitted from its pixel length.
- **Each trace's peak depolarisation** is the most depolarised point of the trace's own colour less the trace's level before the stimulus starts. The pre-stimulus level is the median over the stretch before the bottom trace shows the disc growing.
- e_read is reported per point.

Two conditions on the fly's side:
- **If a panel has no readable mV scale, or the two panels share fewer than three velocities,** no fly number is kept, reading 2 is not made, and that is said. Reading 0 and reading 1 need no fly number and are made regardless.
- **If a panel's traces cannot be told apart** (overlaid in one colour), the round waits on Keith to say which trace is which, and nothing is guessed. No number is typed from memory.

**THE MODEL (fixed now): Part 121's forms, unchanged.** DIV (b 0.4492), SUB (W_LPLC2 x 0.5670), BASE (Part 97, with `V_i1`), and NONE (no inhibition, reported only). They run at Ache's position (azimuth 50, elevation 11) on the right per-cell population, with von Reyn's saturating LC4 and Ache's other components and weights. The gain, scale, weights and delays are Part 121's, and nothing is refitted.

**The stimulus:**
- A dark disc centred on the position, after Part 122's 20 blank frames.
- It grows at the constant edge velocity of each fly velocity, with theta(t) = theta_start + 2 v t. A disc's edge moving at v widens the disc by 2v. If Ache's "edge velocity" turns out, from the figure's own bottom traces, to be the rate of the full angle, the factor is 1, and which one was used is said.
- It runs from the start size to the end size that the figure's bottom traces show, then holds 150 ms (POP.postS). **If those sizes cannot be read**, it runs from 10 to 90 degrees (POP.theta0 to POP.theta1), as the model's looms do, and that is said.
- The GF stimulus has dtheta/dt equal to that rate throughout the growth and 0 before and after it. von Reyn's LC4 therefore sees it, unlike Part 122's.

**Each form's output:** its Giant Fiber peak over the run, and its LPLC2 share, which is the peak less the same form's peak with W_LPLC2 = 0, as in Part 122.

**Two identity checks come before any velocity is run, as in Part 122:**
- The route reproduces Part 102's r/v 10 ms trace at this position frame for frame.
- The coupling equals `gfWithPvlp011` on all four looms and all four forms.

If either fails, nothing is written.

**THE READINGS (fixed now):**

0. **DOES L RANGE?** This is the instrument check, Part 131's lesson.
   - L's peak at each velocity is the scaled population term, read at its own frame.
   - **L RANGES** if every velocity's peak L is at least 0.1 of L_pk and the largest is at least twice the smallest. Here L_pk is the r/v 40 ms run's peak, the point where the gain was set.
   - Otherwise the reading is **L DOES NOT RANGE: THIS TEST CANNOT PART THE FORMS**. Readings 1 and 2 are then not made, and their numbers are reported only.
1. **DO THE FORMS PART?** This is Part 122's rule, on velocities in place of sizes.
   - **PART** if DIV's and SUB's shares differ by at least 0.3 mV at one velocity or more, or if the first velocity (in increasing order) at which the share reaches half its largest value differs.
   - Otherwise **THEY DO NOT PART ON CONSTANT-VELOCITY DISCS**.
2. **WHICH IS NEARER THE FLY?** This is made only if reading 1 is PART and the fly's numbers were kept.
   - Compare each form's mean |error| in LPLC2's share against the fly's, over the shared velocities.
   - **DIV NEARER** or **SUB NEARER** if one is lower by at least 0.2 mV. Otherwise **NEITHER IS NEARER**.
3. **Reported beside them (no reading):**
   - each form's control peak against the fly's control (S4A black), with its mean |error|;
   - BASE's share and NONE's share;
   - L's peak at each velocity, as x = L / L_pk.

**EXPECTATIONS.**

| Outcome | Expected |
|---|---|
| Both panels readable, with at least three shared velocities | about 60 % (traces with scale bars are a harder read than S3B's axes) |
| Reading 0: L RANGES | about 70 % (slow expansions should drive the population well below the r/v 40 ms peak, or fast ones above it) |
| Reading 1, given L RANGES: PART | about 70 % |
| Reading 2, given PART and fly numbers: SUB NEARER | about 40 % |
| Reading 2, given PART and fly numbers: DIV NEARER | about 35 % |
| Reading 2, given PART and fly numbers: NEITHER | about 25 % |
| The model's control peaks within 1 mV of the fly's at every shared velocity | about 30 % |

**What it would not say:**
- That PVLP011 is the inhibition.
- That the fly's share is LPLC2's alone. Two different fly lines, from two figures, are subtracted.
- Anything of the left side.

DIV NEARER would say that a divisive form at LPLC2's output fits the constant-velocity series better than a smaller weight does. SUB NEARER would say that this series, like the looms' peak times, asks for no divisive inhibition. Nothing in the default model changes.

**The code, after this is committed and the figures are read:**
- A constant-velocity timeline and GF stimulus in `brain/lplc2PopulationB.mjs`, gated in `brain/lplc2PopulationB-selfcheck.mjs`. They reuse Part 122's `gfOnTimeline`, `shareOf122`, `readPart122`, `meanAbs122` and `readNearer122` with the velocities in place of the sizes, plus reading 0's own check.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --edge-velocity [--write | --read]` writes `brain/lplc2PopulationGfEdgeVelocity.json` once. It is committed unread, then read once.

**THE FIGURES IN HAND, AND WHAT PART 132's RULE KEEPS (2026-12-11, committed before any code or model run).** The supplement is the one Part 122 read (sha256 4cad34a4...). Pages 4 and 5 were rendered and looked at, and both panels were then cropped at native resolution and looked at.

What the panels show:
- **S4A** labels its four columns **100, 500, 1000 and 2000 deg/s**, read by eye: the figure is a raster with no text layer. It has a 4 mV scale bar shared by the row, and each column's stimulus runs from the theta-0 row to the theta-90 row. Column 1 alone carries a labelled time bar (200 ms). Columns 2 to 4 carry unlabelled bars of other lengths.
- **S3D labels no velocity.** Its stimulus ramps are unlabelled shades of blue, and its responses are overlaid in matching shades. Several of them overlap almost completely.

**So the two panels share no labelled velocity, and by Part 132's own rule no fly number is kept and reading 2 is not made.** The rules quoted are "only velocities present in both panels are used" and "fewer than three velocities: no fly number is kept, reading 2 is not made". No trace's peak was read, and the control comparison of reading 3 is not made either.

Matching S3D's ramps to S4A's labels by slope or by shade would be a rule written after the traces were seen, so it was not done. If Keith wants it, it is a new registration.

**What was measured, which is the stimulus and not a fly number,** by `tools/ache2019FigS4aStim.py` into `brain/ache2019FigS3dS4a.json`:
- Column 1's ramp, fitted column by column (270 columns, max residual 0.34 px), runs 90 degrees in **857.6 ms** against its 200 ms bar (132 px). That is **104.9 deg/s against the label 100**.
- **So the label is the full angle's rate: factor 1, not the factor 2 that Part 132's stimulus line wrote as its first reading of "edge velocity".** Part 132 provided for exactly this ("if ... the rate of the full angle, the factor is 1, and which one was used is said").
- It is Ache's own constant-velocity stimulus, theta = v t (their equation 2), which `flyGfLoomModel.constantVelocityStimulus` already implements.
- Every column runs from 0 to 90 degrees, so the model's disc runs 0 to 90 at 100, 500, 1000 and 2000 deg/s.

Two changes were made to the tool before it wrote, and neither printed a value:
1. Its caption check looked for a phrase that wraps across a line in the PDF's text; it now matches "edge velocities".
2. Columns 3 and 4 hold theta 0 for under 60 px, so the per-column start and end check uses runs of 20 px or more.

**What the round can still say:** reading 0 (does L range?) and reading 1 (do the forms part?), which need no fly number, plus the reported BASE and NONE shares and L's range. It cannot say which form is nearer the fly.

## Part 133. DIVISIVE PVLP011 OR A SMALLER WEIGHT: DISCS GROWING AT A CONSTANT VELOCITY, RESULT OF PART 132 (2026-12-11; `brain/lplc2PopulationGfEdgeVelocity.json`, run once, committed unread at `dd8a742f5`, then read ONCE): **L RANGES; THEY DO NOT PART ON CONSTANT-VELOCITY DISCS** (no fly number kept)

**HOW IT WAS RUN.** The figures were read first (Part 132's addendum, committed at `a8ce3c5dd`). S4A labels 100, 500, 1000 and 2000 deg/s, and S3D labels none. So by Part 132's own rule no fly number is kept and reading 2 is not made. The label was measured to be the full angle's rate (factor 1).

`tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --edge-velocity --write` ran once:
- **The stimulus:** a dark disc growing from 0 to 90 degrees at each velocity (theta = v t, `flyGfLoomModel.constantVelocityStimulus`), after 20 blank frames and held 150 ms.
- **The model:** the right per-cell population at Ache's position (83 cells) and Part 121's gain, unchanged.
- **The outputs:** each of DIV, SUB, BASE and NONE got its Giant Fiber peak and its LPLC2 share, and L's peak was recorded at each velocity.
- **The identity checks** came first, as Part 122's did, and both held. The route reproduced Part 102's r/v 10 ms trace frame for frame, and `gfOnTimeline` equalled `gfWithPvlp011` on 4 looms x 4 forms.

Gated in `brain/lplc2PopulationB-selfcheck.mjs` section 48.

**THE READ (once):**

| velocity (deg/s) | 100 | 500 | 1000 | 2000 |
|---|---|---|---|---|
| L's peak, x = L / L_pk | 0.747 | 0.649 | 0.352 | 0.142 |
| DIV share / peak (mV) | 1.13 / 1.17 | 1.07 / 1.32 | 0.68 / 1.17 | 0.32 / 0.95 |
| SUB share / peak (mV) | 1.00 / 1.04 | 0.90 / 1.15 | 0.49 / 0.98 | 0.20 / 0.83 |
| BASE share / peak (mV) | 1.66 / 1.83 | 1.54 / 1.84 | 0.81 / 1.40 | 0.33 / 1.09 |
| NONE share / peak (mV) | 1.78 / 1.82 | 1.59 / 1.84 | 0.86 / 1.36 | 0.35 / 0.98 |

- **READING 0: L RANGES.** The smallest x is 0.14, at least the 0.1 floor. The largest is 5.25 times the smallest, at least 2. Unlike Part 131, the population answers every velocity.
- **READING 1: THEY DO NOT PART ON CONSTANT-VELOCITY DISCS.** The largest |DIV - SUB| is 0.19 mV, at 1000 deg/s, under the 0.3 mV threshold. Both series first reach half their largest share at 100 deg/s.
- **READING 2: NOT MADE.** No fly number was kept, because S3D labels no velocity.
- **Reported:**
  - NONE's share is the largest at every velocity and BASE's next. DIV's and SUB's are smaller, since both take LPLC2's term down.
  - The share falls with velocity in every form: the faster the disc grows, the lower L's peak.

**WHY THEY DO NOT PART (an inspection after the read, using Part 132's own arithmetic, not a reading).** **Every velocity drives L below L_pk** (x from 0.14 to 0.75), and never above it. The registration expected "below ... or above", but the run went the one way only.

Below L_pk the two forms cannot part by 0.3 mV with Part 121's gain:
- DIV - SUB = x / (1 + 0.764 x) - 0.567 x, in units of L_pk.
- That is largest at x = 0.43, at 0.080 L_pk (computed after the read from Part 121's gain).
- With W_LPLC2 1.45 and L_pk 1.70, W_LPLC2 L_pk is 2.47 mV, so the gap is at most 0.197 mV before the smoothing, against the run's 0.19.

**Part 132's own WHY paragraph held the numbers** (x = 0.5: 0.362 against 0.283) **but never turned them into millivolts against the 0.3 mV threshold. Had it done so, it would have said that only discs driving L above L_pk could part the forms.** That is said plainly here as the round's lesson. It was found after the read.

**THE EXPECTATIONS, GRADED.**

| Expectation | Outcome |
|---|---|
| Both panels readable, at least three shared velocities, about 60 % | **Missed.** S3D labels no velocity. |
| Reading 0: L RANGES, about 70 % | **Hit.** |
| Reading 1, given L RANGES: PART, about 70 % | **Missed.** |
| Reading 2 | Not reached. |
| The control peaks within 1 mV of the fly's | Not made (no fly number). |

**WHAT IT SAYS.** Discs growing at 100 to 2000 deg/s cannot tell a divisive PVLP011 from a smaller LPLC2 weight in this model. That is not because the model is blind, as on pop-on discs. It is because every such disc drives the population below the height where Part 121 matched the two forms, and below that height they differ by at most about 0.2 mV. Part 121's question stays open.

**What it does not say:** anything of the fly (no fly number was kept), and anything about stimuli that drive L above L_pk.

**The way on (not registered; Keith's choice):** a stimulus that drives L above the r/v 40 ms peak. On the r/v looms, L's peak is 9.9e11 to 1.8e12 against L_pk's 1.84e12, so even r/v 40 ms sits at L_pk. Something larger is needed: a disc covering more of the population (a larger final size, or two looms at once). The first step would be a no-fly-number instrument check, done before any fly figure is sought: whether any stimulus the model can draw puts x above 1.42, where the forms first differ by 0.3 mV (the same arithmetic).

## Part 134. CAN ANY STIMULUS PART DIV FROM SUB? AN INSTRUMENT CHECK FOR x ABOVE 1.42, REGISTERED (2026-12-11; backlog `fly-pvlp011-or-weight`; before its code and before any run; no fly number is used)

Keith, 2026-12-11: "register the instrument check for x above 1.42". This is Part 133's way on.

**WHY.** DIV and SUB were matched at L_pk, the population term's peak on the r/v 40 ms loom to 90 degrees. With x = L / L_pk:
- Below L_pk they differ by at most 0.197 mV (Part 133, arithmetic on Part 121's gain).
- Above L_pk they first differ by 0.3 mV at **x = 1.42**.

Part 122's pop-on discs gave x = 0, and Part 132's constant-velocity discs gave x from 0.14 to 0.75. On the four r/v looms to 90 degrees, x is 0.54 to 1.00: the trace peaks 9.9e11 to 1.84e12 against L_pk's 1.84e12 (Part 131's inspection of the grid file).

So no stimulus run so far can part the forms. **Before any fly figure is sought, this check asks whether any stimulus the model can draw puts x at 1.42 or more.** It is a property of the model alone. If none does, no fly test of DIV against SUB is possible with this model and Part 121's gain, and that is the finding.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 133, and the frame's geometry: 240 px at one degree a pixel, cells at whole degrees within 75 degrees of the centre, each with a 90 px window.
- `loomTimeline` takes any final size below 180.
- `runLoom` takes a frame function.

**Not seen:** any run of the stimuli below.

**THE STIMULI (fixed now).** All are at Ache's position (azimuth 50, elevation 11), on the right per-cell population, through Part 102's route.

- **A, LARGER FINAL SIZES.** Looms at r/v 10, 20, 40 and 80 ms from 10 degrees, as now, to **120, 150 and 170 degrees** in place of 90. Each is held 150 ms at its final size. That is 12 runs.
- **B, DOUBLED CONTRAST.** The four r/v looms from 10 to 90 degrees, with the background at 1.0 in place of 0.5 and the disc still 0. That is 4 runs. The frame function equals `discFrame` exactly when the background is 0.5, and the gate checks that pixel for pixel.
- **C, TWO LOOMS AT ONCE.** Two r/v 40 ms discs from 10 to 90 degrees, centred 30 degrees left and right of the position on the frame's horizontal axis, drawn as their union. That is 1 run. The frame function with both offsets at 0 equals `discFrame` exactly, and the gate checks that too.

**What each run reports:**
- **x** = scale x the population trace's peak / L_pk, with L_pk = scale x the r/v 40 ms trace's peak from Part 102's grid file (1.70). This is the same arithmetic as Part 132.
- For A and B, each also gives **the LPLC2 share of DIV and SUB** through Part 121's coupling (`gfOnTimeline`, `shareOf122`, Part 121's gain, von Reyn's LC4). The GF stimulus is `GF.loomStimulus(rv, { theta0: 10, theta1 })`. Ache's GF model has no contrast term, so B's GF stimulus is A's at 90.
- C has no single disc angle for the GF components, so it reports x only.

**The identity check comes first.** The route's r/v 10 ms run to 90 degrees must reproduce Part 102's trace frame for frame. If it does not, nothing is written.

**THE READINGS (fixed now):**
- **I. DOES ANY STIMULUS REACH x 1.42?**
  - **IT REACHES** (naming every run that does) if any of the 17 runs has x of 1.42 or more.
  - Otherwise the reading is **NONE REACHES: NO STIMULUS TRIED CAN PART THE FORMS**.
- **II. WHERE IT REACHES, DO THE FORMS PART THERE?** This is made only if reading I is IT REACHES, and only on the A and B runs that reach.
  - **PART AT** (naming them) where DIV's and SUB's LPLC2 shares differ by 0.3 mV or more.
  - Otherwise the reading is **THE SMOOTHING CLOSES THE GAP**: the arithmetic's 0.3 mV is before the GF's smoothing.
- **III. Reported:** every run's x and, for A and B, both shares and their difference. These are model numbers only.

**EXPECTATIONS.**

| Outcome | Expected |
|---|---|
| A: some run reaches x 1.42 | about 45 % (a larger disc moves edges over more of the 75-degree population, but each cell's response saturates and falls off once its window is covered) |
| B: some run reaches | about 50 % (whether layer 1 scales with contrast is not known here) |
| C: reaches | about 35 % |
| Reading I: IT REACHES | about 70 % |
| Reading II, given it reaches: PART AT | about 75 % |

**What it would not say:**
- Anything of the fly. No fly number enters.
- Which stimulus a fly figure exists for. Finding one is the step after this, and is registered then. A loom to a larger final size is the likeliest to have a published counterpart.
- That the forms part for the fly.

NONE REACHES would say that, with Part 121's gain matched at L_pk, this model cannot test DIV against SUB with any stimulus tried. The question would then need the gain matched elsewhere, which would be a new registration, or would stay open.

**The code, after this is committed:**
- A frame function for B and C, and the larger-final-size timelines (`loomTimeline`'s own `theta1`), in `brain/lplc2PopulationB.mjs`, gated in `brain/lplc2PopulationB-selfcheck.mjs`.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --reach [--write | --read]` writes `brain/lplc2PopulationReach.json` once. It is committed unread, then read once.

## Part 135. CAN ANY STIMULUS PART DIV FROM SUB? RESULT OF PART 134 (2026-12-11; `brain/lplc2PopulationReach.json`, run once, committed unread at `f99dd798f`, then read ONCE): **IT REACHES** and the forms **PART AT** all four bright-background runs, **but the only stimulus that reaches is one a fly would not see as stronger**

**HOW IT WAS RUN.** `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --reach --write` ran once: 17 stimuli at Ache's position on the right per-cell population (83 cells).

The identity checks:
- The route reproduced Part 102's r/v 10 ms trace frame for frame before any stimulus.
- `reachFrame` equals `discFrame` pixel for pixel at background 0.5 and one centred disc, and with two discs at offset 0. The gate checks both.

Gated in `brain/lplc2PopulationB-selfcheck.mjs` section 49.

**THE READ (once).** x = L / L_pk; L_pk = 1.70.

| run | r/v 10 | r/v 20 | r/v 40 | r/v 80 |
|---|---|---|---|---|
| A, to 120, 150 and 170 deg (identical in all three) | x 0.537 | x 0.856 | x 1.000 | x 0.940 |
| A, \|DIV - SUB\| share (mV) | 0.19 | 0.09 | 0.01 | 0.04 |
| B, background 1.0 | x 8.600 | x 13.701 | x 16.013 | x 15.051 |
| B, DIV / SUB share (mV) | 2.80 / 11.99 | 2.87 / 18.96 | 2.71 / 22.00 | 2.72 / 20.74 |
| C, two r/v 40 ms looms at -30 and +30 deg | | | x 0.870 | |

A's shares at r/v 80 move slightly with the final size: DIV 0.94 / 0.88 / 0.86 and SUB 0.90 / 0.84 / 0.82, through the GF's own angle terms. The gap stays at 0.04.

- **READING I: IT REACHES.** The four B runs reach, and none of A or C does. The largest x is 16.013.
- **READING II: PART AT** all four B runs. |DIV - SUB| is 9.19 to 19.28 mV. DIV's share saturates near 2.8 mV (its ceiling, 1 / b in L), while SUB's grows with L.

**TWO THINGS FOUND IN THE COMMITTED FILE AFTER THE READ (inspections, not readings):**

1. **A larger final size changes nothing up to the peak.** Every A run peaks at the same frame and the same height as Part 102's run to 90 degrees: frames 113, 205, 386 and 753 for r/v 10 to 80. The population peaks before the disc reaches 90 degrees, so growing on to 120, 150 or 170 comes after the peak. The registration's 45 % for A did not consider that. Part 102's own runs to 90 degrees already showed peak frames before the disc stopped, and this round should have read them off before expecting A to help.

2. **B is a pure gain of 16 on the population.** Each B run's peak is 16.013 times its r/v run's to 90 degrees at all four r/v, and frame by frame the ratio stays between 15.97 and 16.08. Doubling the luminance step from 0.5 to 1.0 multiplies the population's output by 2^4. The front end's output is about fourth-degree in the step, with nothing else about it changed.

**AND THE LABEL WAS WRONG, SAID PLAINLY.** Part 134 called B "DOUBLED CONTRAST", but a disc at 0 on a background of 1.0 has the same contrast as a disc at 0 on 0.5: Weber contrast -1, Michelson contrast 1, in both. What B doubled is the absolute luminance step. A fly's photoreceptors adapt to the mean light level, roughly as Weber's law has it, so a light-adapted fly would see the two discs as the same stimulus at different light levels. The model has no such adaptation, so it sees the brighter one as 16 times stronger.

**So B's reach is a property of the model's front end, not a stimulus that could part DIV from SUB in a fly.** This was found after the read, and it is the reason this result does not open a fly test.

**THE EXPECTATIONS, GRADED.**

| Expectation | Outcome |
|---|---|
| A: some run reaches, about 45 % | **Missed.** The peak comes before 90 degrees. |
| B: some run reaches, about 50 % | **Hit**, for the reason above, which the registration mislabelled. |
| C: reaches, about 35 % | **Missed** (x 0.870). |
| Reading I: IT REACHES, about 70 % | **Hit.** |
| Reading II, given it reaches: PART AT, about 75 % | **Hit.** |

**WHAT IT SAYS.** In this model, of the stimuli tried, only a larger absolute luminance step puts the population above 1.42 L_pk. A larger final size cannot, because the peak comes first, and two looms at once do not. The one that reaches works through the model's lack of light adaptation. A fly test of DIV against SUB therefore still has no stimulus.

The arithmetic also shows the size of the difference where L is large. SUB's share grows without limit while DIV's stops near 2.8 mV. In the model as built, that is what "divisive" means.

**What it does not say:** that the fly's LPLC2 grows 16-fold with the light level (the fly was not consulted), or anything of DIV against SUB in a fly.

**The ways on (not registered; Keith's choice):**
- **(a)** Give the front end light adaptation (Weber normalisation), so that B equals the run on 0.5. That is a model change, and needs its own registration and a fly figure to hold it to.
- **(b)** Match Part 121's gain at another L, which is a new registration.
- **(c)** Record that DIV against SUB cannot be tested with this model's looming stimuli, and close `fly-pvlp011-or-weight` as untestable here.

## Part 136. LIGHT ADAPTATION AT THE FRONT END, AND PART 121's GAIN MATCHED ON EACH OTHER LOOM, REGISTERED (2026-12-11; backlog `fly-pvlp011-or-weight`; before its code and before any run)

Keith, 2026-12-11: "a and b", Part 135's ways on (a) and (b).

### (a) LIGHT ADAPTATION: A CHECK, NOT A TEST

**WHY.** Part 135 found that the only stimulus putting x above 1.42 is a disc on a background of 1.0. That run is a pure gain of 16.01 on the population, from a doubled luminance step at the same Weber contrast, and a light-adapted fly would not see it as stronger.

**THE CHANGE (fixed now), an OPTION, not the default.** The frames are multiplied by 0.5 / A before layer 1. A is the adapting level: frame 0's corner pixel (0, 0), the background far from any disc, held for the run. This is perfect, instantaneous Weber adaptation to the background.
- It is the simplest form, and **it is held to no fly figure.** None is in hand. That is the reason it stays an option and does not change the default model.
- It also ignores the fly's adaptation dynamics: a loom is shorter than the slow adaptation, so A is fixed for the run.

**THE OUTCOME IS FIXED BY ARITHMETIC, AND SAID NOW:**
- On a background of 0.5 the factor is exactly 1, so every run of this line is unchanged to the bit.
- On a background of 1.0, `reachFrame` is exactly twice `discFrame` (Part 134's gate), and multiplying by 0.5 is exact in floating point. So Part 134's B runs become Part 102's runs to 90 degrees, frame for frame. Their x becomes 0.537 / 0.856 / 1.000 / 0.940, and under adaptation Part 134's reading I would read **NONE REACHES**.

**The run checks that identity and nothing more:**
- Part 134's four B stimuli run through the right per-cell population with the adaptation.
- Part 102's r/v 10 ms run on 0.5 also runs with it.
- **THE CHECK: ADAPTED AS PREDICTED** if all five traces equal Part 102's to the bit. Otherwise **THE ADAPTATION IS NOT AS DEFINED**, and the code is wrong.
- Expectation: ADAPTED AS PREDICTED, about 97 %. The 3 % is a floating-point path not foreseen.

### (b) PART 121's GAIN MATCHED ON EACH OTHER LOOM: A TEST, AGAINST THE FLY

**WHY.** Part 121 set PVLP011's gain by one principle, Part 120's budget: on the r/v 40 ms run, at L's peak, DIV and SUB remove exactly the largest inhibition `W_i1 V_i1` gives over that run. On that match SUB is nearer the fly's four peak times (2.3 ms against DIV's 3.8). But r/v 40 ms was one choice of loom, and the forms coincide at that loom's L_pk. The question here is whether **"SUB nearer" is a property of the forms or of where they were matched.**

**THE CHANGE (fixed now).** Part 120's budget principle, unchanged, applied on each of the other three looms R = 10, 20 and 80 ms in turn:
- D_R is the largest -W_i1 V_i1 over the R run, over W_LPLC2.
- L_pk,R is L's largest value on the R run, from Part 102's committed trace at (50, 11).
- b_R = D_R / (L_pk,R (L_pk,R - D_R)) and a_R = D_R / L_pk,R.
- With each match, DIV's and SUB's four peak times come from `gfWithPvlp011`, exactly as Part 121 computed them. Only b and a change.
- **If L_pk,R is not above D_R, no gain spends the budget on that loom.** That match is reported as such and takes no part in the readings.

**The identity check comes first.** The generalised gain at R = 40 ms must equal `pvlpGain110` exactly, and its DIV and SUB peaks must equal Part 121's committed rows exactly. If not, nothing is written. No population run is needed, since all four traces are Part 102's committed ones.

**THE READINGS (fixed now), against the fly's four peak times** (`brain/ache2019Fig4b.json`, as Parts 97 and 121):
1. **For each match R in 10, 20, 40 (Part 121's, recomputed) and 80:** **SUB NEARER** or **DIV NEARER** if that form's mean |error| is lower by at least 1 ms. Otherwise **NEITHER IS NEARER**.
2. **Over the matches that spend the budget (at least two):**
   - **SUB NEARER AT EVERY MATCH**, or **DIV NEARER AT EVERY MATCH**.
   - Otherwise **IT DEPENDS ON WHERE THE GAIN IS MATCHED**.
   - If fewer than two matches spend the budget: **TOO FEW MATCHES**.
3. **Reported (no reading):**
   - each match's b and a;
   - DIV's and SUB's four peaks and mean |errors|;
   - Part 57's reading against the fly for each;
   - BASE and NONE, which do not depend on the gain (Part 121's 4.3 and 2.8 ms).

**EXPECTATIONS.**

| Outcome | Expected |
|---|---|
| Reading 2: SUB NEARER AT EVERY MATCH | about 45 % (SUB is a weight, and a smaller weight fitted the slow looms in Part 121; matching on a faster loom makes SUB's weight smaller still and DIV stronger) |
| Reading 2: IT DEPENDS ON WHERE THE GAIN IS MATCHED | about 45 % |
| Reading 2: DIV NEARER AT EVERY MATCH | about 10 % |
| Every one of the three new matches spends the budget | about 85 % |

**What it would not say:** that PVLP011 is the inhibition, or anything of amplitudes. Ache's Figure 4B is peak times only. It says nothing of the left side. Nothing in the default model changes.

**The code, after this is committed:**
- `lplc2Population.adaptedFrameOf` for (a) and `pvlpGainAt136` for (b), gated in `brain/lplc2PopulationB-selfcheck.mjs`.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --adapted [--write | --read]` writes `brain/lplc2PopulationAdapted.json`.
- `--gf --per-cell --gain-at [--write | --read]` writes `brain/lplc2PopulationGfGainAt.json`.
- Each is written once, committed unread, then read once.

## Part 137. PART 136's RESULT: ADAPTATION IS AS DEFINED; MATCHED ON OTHER LOOMS, DIV IS NEVER NEARER, BUT ONE MATCH IS A TIE AT THE 1 ms LINE (2026-12-11; backlog `fly-pvlp011-or-weight`)

Both runs were written once and committed unread (5b466ab28), then read once each. Gate section 50 holds the code (15 mutants, 15 red by name; one of them only after a hole was fixed, logged in the gate's header).

### (a) THE CHECK: ADAPTED AS PREDICTED

| Run, with adaptation | Against Part 102's committed trace at (50, 11) | x |
|---|---|---|
| r/v 10 ms on 0.5 | equal to the bit | 0.537 |
| B r/v 10 ms on 1.0 | equal to the bit | 0.537 |
| B r/v 20 ms on 1.0 | equal to the bit | 0.856 |
| B r/v 40 ms on 1.0 | equal to the bit | 1.000 |
| B r/v 80 ms on 1.0 | equal to the bit | 0.940 |

- **Expectation graded:** ADAPTED AS PREDICTED, about 97 %. Held.
- **What it means.** With this adaptation Part 134's reading I reads **NONE REACHES** on the B runs. Part 134's A and C runs were on 0.5, where the factor is exactly 1, so they are unchanged (A at most 1.000, C 0.87, Part 135). With adaptation, none of Part 134's 17 stimuli puts x at 1.42 or more. Part 135's one way above the line (a brighter background) was a gain the fly's adaptation would remove, not a stronger loom.
- **What it does not mean.** The adaptation is the simplest form (perfect, instantaneous, held for the run) and is held to no fly figure. It stays an option. The default model is unchanged.

### (b) THE GAIN MATCHED ON EACH LOOM

All four matches spend the budget. The r/v 40 ms match reproduced Part 121's gain (b 0.4492, a 0.4330) and its four DIV, SUB, BASE and NONE peaks exactly before anything was written.

| Matched on | b | a (SUB = W_LPLC2 x (1 - a)) | DIV peaks (ms) | SUB peaks (ms) | mean \|error\| DIV | SUB | Reading 1 | Part 57's: DIV / SUB |
|---|---|---|---|---|---|---|---|---|
| r/v 10 ms | 4.5584 | 0.8063 (x 0.1937) | 0.7 / -6.6 / -22.2 / -62.4 | -0.3 / -16.6 / -56.2 / -152.4 | 39.1 ms | 5.4 ms | **SUB NEARER** | NOT AS THE FLY / AS THE FLY |
| r/v 20 ms | 0.7044 | 0.5061 (x 0.4939) | -0.3 / -17.6 / -58.2 / -152.4 | -0.3 / -19.6 / -66.2 / -152.4 | 4.6 ms | 4.0 ms | **NEITHER IS NEARER** | AS THE FLY / AS THE FLY |
| r/v 40 ms (Part 121) | 0.4492 | 0.4330 (x 0.5670) | -0.3 / -19.6 / -63.2 / -152.4 | -0.3 / -20.6 / -66.2 / -160.4 | 3.8 ms | 2.3 ms | **SUB NEARER** | AS THE FLY / AS THE FLY |
| r/v 80 ms | 0.5345 | 0.4606 (x 0.5394) | -0.3 / -18.6 / -59.2 / -152.4 | -0.3 / -19.6 / -66.2 / -160.4 | 4.5 ms | 2.0 ms | **SUB NEARER** | AS THE FLY / AS THE FLY |

The fly: -2.0 / -17.8 / -64.1 / -163.0 ms. Gain-free, reported: BASE 4.3 ms, NONE 2.8 ms.

**READING 2: IT DEPENDS ON WHERE THE GAIN IS MATCHED.**

**What that word rests on, said plainly.**
- DIV is never nearer. SUB is nearer at three matches, by 33.7, 1.5 and 2.5 ms.
- At the r/v 20 ms match SUB is lower by 0.6 ms (4.6 against 4.0). That is under the 1 ms line, so by the registered rule the match reads NEITHER, and reading 2 reads IT DEPENDS.
- The verdict is the rule's, and it stands. But it is a tie at the line, not a reversal: no match puts DIV ahead by any amount.

**Expectations graded:**

| Outcome | Expected | Result |
|---|---|---|
| SUB NEARER AT EVERY MATCH | about 45 % | not this |
| IT DEPENDS ON WHERE THE GAIN IS MATCHED | about 45 % | **this**, through a NEITHER, not a DIV NEARER |
| DIV NEARER AT EVERY MATCH | about 10 % | not this |
| Every one of the three new matches spends the budget | about 85 % | held |

**The registered reasoning, checked against the numbers.** Part 136 said matching on a faster loom makes SUB's weight smaller and DIV stronger. Both held:
- SUB's weight factor: 0.1937 on r/v 10, 0.4939 on r/v 20, 0.5670 on r/v 40.
- DIV's b: 4.5584 on r/v 10, 0.7044 on r/v 20, 0.4492 on r/v 40.

The fastest-loom match makes DIV far too strong: its r/v 10 ms peak is at +0.7 ms, and its r/v 80 ms peak at -62.4 against the fly's -163.0. That one row carries SUB's 33.7 ms lead.

**Reported, no reading (not registered, so not a finding):**
- SUB's mean |error| at the r/v 80 ms match (2.0 ms) is the lowest of any form at any match.
- NONE (2.8 ms) is lower than SUB at the r/v 10 and 20 matches and higher at the r/v 40 and 80 matches.
- Nothing here was registered to compare SUB with NONE. The differences are 2.6 and 1.2 ms (NONE lower) at the r/v 10 and 20 matches, and 0.5 and 0.8 ms (SUB lower) at the r/v 40 and 80 matches.

**What it would not say:** that PVLP011 is the inhibition, or anything of amplitudes. Ache's Figure 4B is peak times only. It says nothing of the left side. Nothing in the default model changes.

## Part 138. THE FLY'S INHIBITION MEASURED DIRECTLY (ACHE 2019 FIGURE S3C), REGISTERED; THE FITTED ADAPTATION BLOCKED ON A FIGURE (2026-12-11; backlog `fly-pvlp011-or-weight`; before any figure tool, any reading of S3C's numbers, and any run)

Keith, 2026-12-11, after Part 137: "a fly figure that measures the form of the inhibition directly, or an adaptation fitted to a fly figure."

### (1) THE FIGURE IN HAND THAT MEASURES THE INHIBITION: S3C

**What it is.** Ache 2019 Supplemental Figure S3C (mmc1.pdf page 4, the panel right of S3B). The caption reads: "Mean ± SEM tonic hyperpolarization during the static disk presentation in (A). Blue curve, exponential fit." Its legend reads LPLC2 x Kir, N = 5. It gives the Giant Fibre's mean potential while a dark disc is held on the screen, at the six sizes of S3A (5 to 90 degrees), in flies whose LPLC2 is silenced.

**What is already known of it, said now, so the registration is not blind.**
- I have looked at the page image. By eye the points sit a little above 0 at the small sizes and fall to roughly -0.5 mV at 90 degrees, with a bar there of roughly 0.1 mV.
- `brain/flyGfLoomModel.mjs` already says, from an earlier by-eye look: "about -0.55 mV" at 90 degrees, against the printed model's W_i1 V_i1 of "about -1.07 mV".
- No number from S3C has been read by a tool or committed. Every number below is the tool's.

**Why it bears on the form.**
- With LPLC2 silenced, L = 0 in the fly.
- Part 121's DIV and SUB put PVLP011 IN V_i1's PLACE and drive it from L alone, so on S3C's stimulus they predict exactly 0 mV. NONE predicts 0 mV too.
- BASE (Ache's V_i1, weighted by W_i1) predicts W_i1 V_i1(theta), a sigmoid of size.
- So S3C asks something the peak times could not: does the Giant Fibre get an inhibition that LPLC2 does not drive?
- The model's own LPLC2 blindness to held discs (Part 131) does not enter, because the fly's LPLC2 is silenced here too.
- S3C is also the fly's measurement of the quantity Part 120's budget is made of: the largest inhibition over a loom to 90 degrees.

**THE FIGURE READ (fixed now), by Part 57's method as S3B was read** (`tools/ache2019FigS3c.py`, committed with its output before any model run):
- The axes' ticks are fitted and the labels checked against the ticks, as in S3B's tool.
- At each size's column, the black error bar's two ends are read. **mean = their midpoint; SEM = half their distance.** The black polyline's vertex is reported against the midpoint as a check.
- The reading's residual is reported. Anything ambiguous stops the tool.
- The blue exponential fit is not read.

**THE READINGS (fixed now):**
1. **Reading 1 (the form): an inhibition LPLC2 does not drive?**
   - If mean_90 + 2 SEM_90 < 0: **THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE**. Then DIV, SUB and NONE, which give 0 mV on S3C's stimulus, miss it by |mean_90|; BASE does not.
   - Otherwise: **NO INHIBITION MEASURED WITHOUT LPLC2**.
2. **Reading 2 (the printed weight): does Ache's W_i1 V_i1 fit the fly's inhibition?**
   - If W_i1 V_i1(90) (printed constants, `GF.components` on a held 90 degree disc after its delay) lies within mean_90 ± 2 SEM_90: **THE PRINTED WEIGHT FITS**.
   - Otherwise: **THE PRINTED WEIGHT DOES NOT FIT**.
   - Reported, no reading: W* = Σ V_i1(θ_j) m_j / Σ V_i1(θ_j)² over the six sizes (the one weight that fits V_i1's shape to the fly in least squares), and the model against the fly at every size.
3. **Reading 3 (the forms on the fly's own budget): made only if reading 1 finds the inhibition.**
   - The budget principle of Parts 120 and 136 is unchanged, except that the inhibition it spends is the fly's. The model's -W_i1 V_i1 is scaled by s = mean_90 / (W_i1 V_i1(90)), so its value at 90 degrees is the fly's.
   - For each loom R in 10, 20, 40, 80 ms: b and a from D_R = s × (Part 136's budget on R) / W_LPLC2 and Part 136's L_pk,R.
   - DIV's and SUB's four peaks come from `gfWithPvlp011` as in Part 136, with only b and a changed. Mean |error| is against `brain/ache2019Fig4b.json`.
   - Per match: `readMatch136` (**SUB NEARER / DIV NEARER / NEITHER IS NEARER**, 1 ms). Over the matches: `readMatches136`.
   - **Identity check first:** with s = 1 the new gain must equal `pvlpGainAt136` at all four looms, field for field. Otherwise nothing is written.

**EXPECTATIONS.**

| Outcome | Expected |
|---|---|
| Reading 1: THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE | about 95 % (seen by eye; the 5 % is a bar that proves wider than it looks) |
| Reading 2: THE PRINTED WEIGHT DOES NOT FIT | about 85 % (the model file's comment) |
| Reading 3, over the matches: SUB NEARER AT EVERY MATCH | about 30 % |
| Reading 3, over the matches: IT DEPENDS ON WHERE THE GAIN IS MATCHED | about 55 % (a smaller budget moves both forms toward NONE, so their errors close) |
| Reading 3, over the matches: DIV NEARER AT EVERY MATCH | about 15 % |

**What it would not say:**
- Which cells carry the inhibition, or that PVLP011 is or is not one of them. S3C silences LPLC2, not PVLP011.
- Whether the fly's PVLP011 has inputs besides LPLC2; the model's has none.
- Reading 1 says only that an L-only inhibition in V_i1's place cannot be all of it.
- Kir silencing may be incomplete; the figure cannot say.

**The code, after this is committed:**
- `tools/ache2019FigS3c.py` writes `brain/ache2019FigS3C.json`, committed before any model run.
- `lplc2Population` adds a scaled-budget gain and the readings, gated in `brain/lplc2PopulationB-selfcheck.mjs` section 51.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --s3c [--write | --read]` writes `brain/lplc2PopulationGfS3c.json`, once, committed unread, read once.

### (2) AN ADAPTATION FITTED TO A FLY FIGURE: BLOCKED, NO FIGURE IN HAND

**What it would need.** LPLC2's or the Giant Fibre's response to the SAME loom on two or more background (adapting) luminances, at a fixed Weber contrast or with the contrast stated. Only that measures how the response scales with the adapting level, which is what Part 136's option sets by hand (perfect Weber adaptation).

**What is in hand, and why it does not serve.**
- Ache 2019's supplement varies size, speed and genotype, never the background.
- A search on 2026-12-11 found two nearer items, but neither varies the adapting level. One is LPLC2's dark-versus-bright looming responses (Klapoetke et al. 2017, PMC7457385, Figure 2): contrast polarity. The other is a lobula-columnar study of luminance- and motion-defined objects (PMC7343589): contrast, not adaptation.
- Fitting either to Part 136's option would fit the wrong quantity.

**What unblocks it:** Keith names or supplies such a figure. Then an adaptation (its form and its one or two constants) is fitted to it, and a different figure is named as its test, both before any run. Nothing is registered until then.

**Part 138 addendum, the figure read (2026-12-11, before any model run).** `tools/ache2019FigS3c.py` read S3C into `brain/ache2019FigS3C.json`, from the same PDF as S3B (sha256 4cad34a4...).
- **The frame.** The y fit is exact (eight ticks, residual 0.00000 mV, 0.00152 mV a pixel). The x fit residual is 0.00104 log10 over fifteen ticks.
- **Two changes on the way, both to the tool's checks, not to how a value is read:**
  - The first run stopped on the x labels. This panel's labels are drawn 3 to 15 px left of their ticks, while the ticks' log spacing is exact, so S3B's 6 px tolerance does not hold. The check is now that each label is within 20 px of its nearest tick and unambiguously nearer it than any other; the largest offset is written to the file.
  - The first full run gave a bar width of 0 px at 60 and 90 degrees, because rows where the blue fit covers the column were counted. The width is now taken over the bar's black rows. Means and SEMs were unchanged to the digit (checked against the first run's file).
- **The vertex check.** It agrees with the bar's midpoint to 0.007 mV or better at 5 to 60 degrees. At 90 degrees the marker is wholly under the blue fit, so the vertex is not visible there and is reported so.
- **The numbers** are the file's; they are not restated here before the run reads them.

## Part 139. PART 138's RESULT: THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE; THE PRINTED W_i1 IS ABOUT TWICE THE FLY'S; ON THE FLY'S BUDGET THE FORMS TIE (2026-12-11; backlog `fly-pvlp011-or-weight`)

- Order of work: Figure S3C was read by `tools/ache2019FigS3c.py` and committed before any model run (463770768). The run was written once and committed unread (fb9c73ada), then read once.
- Before writing, at s = 1 the gain reproduced Part 136's committed gains at all four looms.
- Gate section 51 holds it.

### The figure against the model (mV; S3C's LPLC2 x Kir flies, N = 5)

| Size | Fly, mean ± SEM | Printed W_i1 V_i1 (BASE) | V_i1 alone | DIV, SUB, NONE |
|---|---|---|---|---|
| 5 | +0.054 ± 0.056 | +0.131 | +0.058 | 0 |
| 10 | +0.117 ± 0.030 | +0.128 | +0.056 | 0 |
| 20 | +0.079 ± 0.042 | +0.116 | +0.051 | 0 |
| 30 | +0.036 ± 0.026 | +0.087 | +0.038 | 0 |
| 60 | -0.099 ± 0.050 | -0.355 | -0.156 | 0 |
| 90 | -0.543 ± 0.114 | -1.067 | -0.470 | 0 |

**READING 1: THE FLY HAS AN INHIBITION LPLC2 DOES NOT DRIVE.** At 90 degrees, -0.543 + 2 × 0.114 = -0.314 mV, below 0.
- Expectation about 95 %: held.
- **What it means for the forms.** Part 121's DIV and SUB put an L-driven PVLP011 in V_i1's place, and on S3C's stimulus they give 0 mV, as NONE does. They miss the fly's 90 degree hyperpolarisation by its whole size. An inhibition that acts only through LPLC2's drive cannot be all of the Giant Fibre's inhibition: the fly keeps one with LPLC2 silenced. NONE's better peak times (Part 121, 2.8 ms) do not make it a description of the Giant Fibre's inputs. The fly has the inhibition; the peak times did not need it.
- **What it does not mean.** It does not say which cells carry the inhibition, or that PVLP011 is not one of them. The fly's PVLP011 may have inputs besides LPLC2; the model's has none. Kir silencing may be incomplete.

**READING 2: THE PRINTED WEIGHT DOES NOT FIT.** W_i1 V_i1(90) = -1.067 mV, against the fly's -0.543 ± 0.229 (2 SEM).
- Expectation about 85 %: held.
- Reported: the least-squares weight on V_i1's shape is **W* = 1.116**, against the printed 2.27. The scale that makes the model's 90 degree value the fly's is s = 0.5089.
- So the tension `brain/flyGfLoomModel.mjs` has carried since it was written ("about -1.07 mV, twice the measurement") is now measured off the figure by a tool, not by eye: the printed W_i1 V_i1 is about twice the fly's tonic inhibition. Which of W_i1 or V_i1's scale is off in the paper is still not settled; the original MATLAB was not compared.
- Reported, no reading: at 5 to 30 degrees the fly sits between V_i1 alone and W_i1 V_i1. At 60 degrees it is above both (-0.099, against -0.156 and -0.355).

### READING 3: THE FORMS ON THE FLY'S BUDGET (budget 0.5432 mV at every match)

| Matched on | b | a | DIV peaks (ms) | SUB peaks (ms) | DIV | SUB | Reading |
|---|---|---|---|---|---|---|---|
| r/v 10 ms | 0.7623 | 0.4103 | -0.3 / -17.6 / -57.2 / -152.4 | -0.3 / -20.6 / -66.2 / -160.4 | 4.9 ms | 2.3 ms | **SUB NEARER** |
| r/v 20 ms | 0.2385 | 0.2576 | -1.3 / -20.6 / -66.2 / -160.4 | -1.3 / -20.6 / -67.2 / -160.4 | 2.0 ms | 2.3 ms | **NEITHER IS NEARER** |
| r/v 40 ms | 0.1663 | 0.2204 | -1.3 / -20.6 / -66.2 / -160.4 | -1.3 / -21.6 / -67.2 / -160.4 | 2.0 ms | 2.5 ms | **NEITHER IS NEARER** |
| r/v 80 ms | 0.1917 | 0.2344 | -1.3 / -20.6 / -66.2 / -160.4 | -1.3 / -21.6 / -67.2 / -160.4 | 2.0 ms | 2.5 ms | **NEITHER IS NEARER** |

The fly: -2.0 / -17.8 / -64.1 / -163.0 ms. Part 57's reading is AS THE FLY for both forms at every match.

**Over the matches: IT DEPENDS ON WHERE THE GAIN IS MATCHED.**
- Expectation about 55 %: this outcome.
- The other rows were SUB NEARER AT EVERY MATCH (about 30 %) and DIV NEARER AT EVERY MATCH (about 15 %): not these.

**What it rests on, said plainly.**
- SUB is nearer only at the r/v 10 ms match, by 2.6 ms.
- At the other three matches DIV's mean error is the LOWER of the two, by 0.3, 0.5 and 0.5 ms. All three are under the 1 ms line, so all three read NEITHER.
- **Part 121's "SUB nearer" (r/v 40 ms: SUB 2.3, DIV 3.8 ms) does not survive the fly's own budget.** At the same match DIV is 2.0 and SUB 2.5 ms. The SUB advantage came from a budget about twice the fly's.
- With the budget the fly measures, the two forms are within 0.5 ms of each other wherever the gain is not matched on the fastest loom. On Figure 4B's four peak times they cannot be told apart.

**Reported, no reading.** On the fly's budget DIV's mean error (2.0 ms at three matches) is below NONE's 2.8 ms (Part 121, gain-free). Nothing registered compares them, and the difference is under 1 ms.

### Where `fly-pvlp011-or-weight` stands

**Every test this line can make in this model has now been run against the fly:**
- peak times (Part 121);
- pop-on discs (Part 131);
- constant velocity (Part 133);
- larger stimuli (Part 135);
- other matches (Part 137);
- the fly's own inhibition and budget (here).

The one direct measurement of the inhibition says two things:
- The Giant Fibre's inhibition does not all come through LPLC2's drive, so DIV and SUB as built (in V_i1's place) are incomplete.
- With the fly's budget, DIV and SUB are not distinguishable on the peak times.

**Not run (no registration):**
- A form that KEEPS an LPLC2-independent inhibition (V_i1 scaled to the fly, W* or s) and adds PVLP011 on top. Reading 1 points to it.
- It would need a fly measurement that PVLP011 alone changes (a PVLP011-silenced recording); none is in hand.

**The fitted adaptation** stays blocked on a figure (Part 138 (2)).

## Part 140. V_i1 AT THE FLY'S SCALE, NO PVLP011, AGAINST FIGURE 4B, REGISTERED (2026-12-11; backlog `fly-pvlp011-or-weight`; before its code and before any run)

Keith, 2026-12-11: "register and run the fly-scaled V_i1 test", the first half of the form that keeps a fly-scaled V_i1 and adds PVLP011 (said in chat after Part 139).

**WHY.** Part 139 found two things. The fly has a tonic inhibition that LPLC2 does not drive (S3C). Ache's printed W_i1 V_i1 is about twice it: the least-squares weight on V_i1's shape is W* = 1.116, against 2.27. Before any PVLP011 is added on top of a kept V_i1, the first question is whether anything is left on Figure 4B's peak times for PVLP011 to explain once the inhibition is the fly's size.

**THE FORM (fixed now).**
- Part 121's BASE exactly (`gfWithPvlp011`, form "base", Part 102's committed traces at (50, 11), DELAY59, Part 96's sigmoid LC4), with ONE change: W_i1 = W*.
- W* is taken from `brain/lplc2PopulationGfS3c.json` (`wStar`, committed in Part 138's run), not re-derived and not typed.
- **No free parameter.** W* comes from S3C, and Figure 4B never entered it.
- **Identity check first:** with the printed constants, BASE's four peaks must equal Part 121's committed base rows (`brain/lplc2PopulationGfPvlp011.json`) exactly. Otherwise nothing is written.

**THE READINGS (fixed now), against Figure 4B's four peak times (`brain/ache2019Fig4b.json`):**
1. **Reading 1: Part 57's rule** (`readFly57`, as every round of this line): **AS THE FLY**, **IN PART** or **NOT AS THE FLY**.
2. **Reading 2: is anything left for PVLP011?** BASE-W*'s mean |error| against the nearer of DIV and SUB on the fly's budget at Part 121's loom (Part 139's r/v 40 ms match, its committed rows):
   - **PVLP011 IN V_i1's PLACE IS NEARER** if that form's mean |error| is lower by at least 1 ms;
   - **THE FLY-SCALED V_i1 IS NEARER** if BASE-W*'s is lower by at least 1 ms;
   - otherwise **NEITHER IS NEARER**.
3. **What reading 2 decides (fixed now).**
   - Only **PVLP011 IN V_i1's PLACE IS NEARER** leaves a gap on Figure 4B that a PVLP011 on top of the fly-scaled V_i1 could close. Then that second half is worth registering, as a fit with one held-out figure (Figure S4A's black traces, read by tool first).
   - Either other word: there is no measurable gap on Figure 4B, and the second half is not registered on this figure.
4. **Reported, no reading:**
   - BASE-W*'s four peaks and mean |error|;
   - printed BASE (4.3 ms) and NONE (2.8 ms) from Part 121;
   - the same form with W_i1 = s × 2.27, s from Part 138's run (the 90 degree ratio rather than the least-squares weight), as a sensitivity.

**EXPECTATIONS.**

| Outcome | Expected |
|---|---|
| Reading 1: AS THE FLY | about 85 % (printed BASE and both PVLP011 forms were AS THE FLY in Parts 121 and 139) |
| Reading 2: NEITHER IS NEARER | about 50 % (halving the inhibition moves BASE toward NONE's 2.8 ms; the PVLP011 forms on the fly's budget were 2.0 and 2.5 ms) |
| Reading 2: PVLP011 IN V_i1's PLACE IS NEARER | about 40 % |
| Reading 2: THE FLY-SCALED V_i1 IS NEARER | about 10 % |

**What it would not say:**
- That V_i1's cells are known. They are not; the model file says so.
- Anything of amplitudes. Figure 4B is peak times only.
- Anything of the left side.
- Nothing in the default model changes.

**The code, after this is committed:**
- A frozen record and the reading for (2), gated in `brain/lplc2PopulationB-selfcheck.mjs` section 52.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --fly-i1 [--write | --read]` writes `brain/lplc2PopulationGfFlyI1.json`, once, committed unread, read once.

## Part 141. PART 140's RESULT: THE FLY-SCALED V_i1 IS AS THE FLY, NOTHING MEASURABLE IS LEFT FOR PVLP011 ON FIGURE 4B, AND THE INHIBITION AT ITS TRUE SIZE MOVES NO PEAK (2026-12-11; backlog `fly-pvlp011-or-weight`)

- The run was written once and committed unread (15d4f907b), then read once.
- Before writing, Part 121's BASE with the printed constants reproduced its four committed peaks.
- W* = 1.1164 was taken from Part 138's run file, not typed.
- Gate section 52 holds it (9 mutants, 9 red by name; one only after a hole was fixed, logged in the gate's header).

| | r/v 10 | r/v 20 | r/v 40 | r/v 80 | mean \|error\| |
|---|---|---|---|---|---|
| The fly (Figure 4B) | -2.0 | -17.8 | -64.1 | -163.0 | |
| BASE, W_i1 = W* 1.1164 | -1.3 | -22.6 | -67.2 | -160.4 | 2.8 ms |
| DIV on the fly's budget, r/v 40 ms match (Part 139) | -1.3 | -20.6 | -66.2 | -160.4 | 2.0 ms |
| SUB on the fly's budget, r/v 40 ms match (Part 139) | -1.3 | -21.6 | -67.2 | -160.4 | 2.5 ms |

Peaks are in ms. Reported for comparison: printed BASE 4.3 ms and NONE 2.8 ms (Part 121). The sensitivity, W_i1 = s × 2.27 = 1.1553, gives the same four peaks as W*: 2.8 ms.

**READING 1: AS THE FLY.** Expectation about 85 %: held.

**READING 2: NEITHER IS NEARER.** DIV on the fly's budget is lower by 0.8 ms, under the 1 ms line.
- Expectation about 50 %: this outcome. PVLP011 IN V_i1's PLACE IS NEARER (about 40 %) and THE FLY-SCALED V_i1 IS NEARER (about 10 %): not these.
- **What reading 2 decides, as registered:** there is no measurable gap on Figure 4B. The second half (a PVLP011 on top of the kept V_i1, fitted, with S4A held out) **is not registered on this figure.**

**Reported, not registered, and the most useful fact here: the fly-scaled V_i1 moves no peak.**
- BASE-W*'s four peaks are NONE's four peaks to the bit (checked against Part 121's committed NONE rows).
- At the size the fly shows, the tonic inhibition does not shift the Giant Fibre's peak by a single frame on any of the four looms. Only at the printed size, twice the fly's, did it move the r/v 40 and 80 ms peaks: -70.2 and -168.4 ms against NONE's -67.2 and -160.4.
- So Figure 4B's peak times **cannot see the inhibition at its true size.** That explains NONE's 2.8 ms in Part 121: NONE was not better than an inhibition, it was the same as the fly's.
- It also explains why, once the budget is the fly's, DIV and SUB land within 0.5 ms of each other at the r/v 20, 40 and 80 ms matches (Part 139). A PVLP011 that spends the fly's budget has little to spend. The exception is the r/v 10 ms match, where DIV's gain is largest and it misses by 4.9 ms.

**Where `fly-pvlp011-or-weight` stands.** Peak times cannot decide the inhibition's form, and the fly-scaled inhibition is invisible on them. A test that can decide it needs either:
- a figure where the fly-scaled inhibition shows: Giant Fibre amplitudes or whole traces (S3C itself is one, and it is now spent as the inhibition's source); or
- a PVLP011-silenced recording.

Neither is in hand. Nothing is registered.

## Part 142. THE HELD LEVEL ON ACHE 2019 FIGURE S4A: PRINTED AGAINST FLY-SCALED V_i1, REGISTERED (2026-12-11; backlog `fly-pvlp011-or-weight`; before the trace tool, any reading of S4A's traces, and any run)

Keith, 2026-12-11: "register and run the S4A held-level test" (designed in chat after Part 141).

**WHY.** Part 141 found that at the fly's size V_i1 moves no peak, so Figure 4B cannot see it. S3C gave W* = 1.1164 against the printed 2.27. S4A shows the Giant Fibre's whole traces in intact flies (LC11 x Kir controls, N = 6) to discs growing at 100, 500, 1000 and 2000 deg/s from 0 to 90 degrees and then held. While the disc is held at 90 degrees, the printed and fly-scaled models differ by (2.27 - W*) V_i1(90), about 0.54 mV, and by nothing else. Nothing in this line has been fitted to S4A: Ache's weight fit (S4B) used the r/v looms, and Part 132's tool read only S4A's stimulus. So S4A is a held-out test of W*.

**What is known of S4A already, said now.**
- I have looked at the page image, and the traces look noisy, of the order of a few tenths of a mV.
- A structure probe found the one 4 mV scale bar (193 px), and the black traces drawn alone in their own row under the model rows.
- No trace value has been read.

**THE FIGURE READ (fixed now): `tools/ache2019FigS4aTraces.py` writes `brain/ache2019FigS4aTraces.json`, committed before any model run.**
- **The picture** is page 5's one raster composited through its soft mask, as Part 132's tool does.
- **The trace** is the uncovered black row, read in each of the four columns.
  - It is tracked pixel column by pixel column from its left end. It starts at the stimulus row's left end, on the lowest near-black run there.
  - At each column, the near-black runs touching the previous column's run (6 px either side) are kept, and their rows' mean is the trace's row. The label's glyphs are never touched, because they are not joined to the trace.
  - The tool stops if the trace breaks for more than 3 pixel columns before the stimulus row's right end.
- **Time** comes from each column's own stimulus ramp. The ramp is fitted between its 0 and 90 flats, as in Part 132's tool, over its middle 70 percent. t = 0 is where the ramp leaves 0, and the ramp's end is t = 90 / v, with v the column's label. Column 1's factor 1 against its 200 ms bar was checked in Part 132.
- **Voltage** comes from the 4 mV bar: mV per pixel = 4 / its length. Levels are relative to each trace's own mean over t < 0 (its baseline).
- **Per column, the tool writes:**
  - the trace;
  - the baseline;
  - **sigma**, the SD of the trace's samples over t < 0 about the baseline;
  - the held window's mean F, over [ramp end + 100 ms, ramp end + 150 ms);
  - whether the trace reaches the window's end. A column whose trace does not is **not usable**.
- Anything ambiguous stops the tool.

**THE MODEL (fixed now).**
- Part 132's committed population traces at Ache's position (`brain/lplc2PopulationGfEdgeVelocity.json`) supply L. Its timelines run 150 ms past the ramp, so the window fits.
- `gfOnTimeline`, form base, Part 96's sigmoid LC4, DELAY59.
- **P** uses the printed constants. **W** uses W_i1 = W* (from `brain/lplc2PopulationGfS3c.json`, not typed).
- Each level is the mean over the same window, less the model's own mean over t < 0.
- **Identity check first:** form base with the printed constants must give Part 132's committed base peaks at all four velocities exactly. Otherwise nothing is written.
- Reported, no reading: NONE's level, and P - W.

**THE READINGS (fixed now), over the usable columns:**
0. Fewer than two usable columns: **TOO FEW COLUMNS**, and nothing else is read.
1. **Reading 1 (is the reading precise enough?):** σ̄ = the mean of the usable columns' sigma.
   - If σ̄ ≥ |P - W| / 2 (the mean of |P_c - W_c| over usable columns): **THE TRACES ARE TOO NOISY TO TELL**, and reading 2 is not made.
   - Otherwise: **PRECISE ENOUGH**.
   - sigma is a single sample's spread, not the window mean's standard error. The traces' noise is correlated over time and the tool cannot measure how much, so the larger figure is used on purpose.
2. **Reading 2 (which V_i1 does the held level take?):** D = mean over usable columns of (|P_c - F_c| - |W_c - F_c|).
   - D ≥ σ̄: **THE FLY-SCALED V_i1 IS NEARER**.
   - D ≤ -σ̄: **THE PRINTED V_i1 IS NEARER**.
   - Otherwise: **THE HELD LEVEL CANNOT TELL THEM APART**.

**EXPECTATIONS.**

| Outcome | Expected |
|---|---|
| At least two usable columns | about 90 % (column 1's trace may end too soon after its ramp) |
| Reading 1: PRECISE ENOUGH | about 55 % |
| Reading 1: THE TRACES ARE TOO NOISY TO TELL | about 45 % |
| Reading 2, if made: THE FLY-SCALED V_i1 IS NEARER | about 50 % |
| Reading 2, if made: THE HELD LEVEL CANNOT TELL THEM APART | about 35 % |
| Reading 2, if made: THE PRINTED V_i1 IS NEARER | about 15 % |

**What it would not say, and the limits fixed now:**
- The held level is NOT pure inhibition.
  - The model's LPLC2 gives nothing to a held disc (Part 131), but these flies' LPLC2 is intact. Any steady LPLC2 response during the hold is in F and not in P or W.
  - LC4's sigmoid term, V_i2 and the decaying response to the ramp are in all three. Those terms are identical in P and W, but they are not checked against the fly.
  - So a NEARER word says which level the whole model lands nearer, not that the inhibition alone is measured.
- Nothing of DIV or SUB: on the fly's budget they differ by less than this reading can resolve (Part 133).
- Nothing in the default model changes.

**The code, after this is committed:**
- The trace tool and its file, committed before the run.
- `lplc2Population` adds the readings, gated in section 53.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --held [--write | --read]` writes `brain/lplc2PopulationGfHeld.json`, once, committed unread, read once.

**Part 142 addendum, the figure read (2026-12-11, before any model run).** `tools/ache2019FigS4aTraces.py` read S4A's four black traces into `brain/ache2019FigS4aTraces.json`, from the same PDF (sha256 4cad34a4...).
- 4 mV = 193 px. Every ramp fit's largest residual is under 0.5 px.
- **One change on the way, to how the stimulus row's flats are found, not to how a value is read.** The first run stopped: column 1's stimulus row showed 17 bands of long ink runs, not 3. Column 1's shallow ramp breaks into horizontal pieces of about 20 px, and column 4's "2000 deg/s" label makes a 25 px band, while every flat is 53 px or longer. The minimum run is now 40 px, not Part 132's 20.

## Part 143. PART 142's RESULT: TOO FEW COLUMNS. S4A's TRACES END BEFORE THE REGISTERED WINDOW; NO READING, NO MODEL RUN (2026-12-11; backlog `fly-pvlp011-or-weight`)

| Column | Ramp | Trace ends | After the ramp | Window needed to | Usable |
|---|---|---|---|---|---|
| 100 deg/s | 900 ms | 1003.15 ms | 103.15 ms | 1050 ms | no |
| 500 deg/s | 180 ms | 306.65 ms | 126.65 ms | 330 ms | no |
| 1000 deg/s | 90 ms | 199.22 ms | 109.22 ms | 240 ms | no |
| 2000 deg/s | 45 ms | 152.18 ms | 107.18 ms | 195 ms | no |

**READING 0: TOO FEW COLUMNS.** No column's trace reaches the registered window [ramp end + 100, ramp end + 150 ms). Readings 1 and 2 are not made.

**Checked before this was written: the traces really end there.**
- In columns 2 to 4 the last near-black pixel in the trace row is the column where tracking stopped.
- In column 1 the ink past the tracked end (to x 949) is the "LC11 x Kir, N=6" label (rows 962 to 1006); the trace, near row 1084, ends at x 891.
- No trace stopped on a gap.

**No model run was made.** Reading 0 stops the readings, and a run would be numbers no reading uses. Gate section 53 pins the figure file, recomputes each column's verdict from its own trace, and checks that no run exists.

**The expectation that failed, and why.** I gave at least two usable columns about 90 %. That rested on a by-eye impression that columns 2 to 4 hold for about 300 ms after their ramps, which I also said in chat after Part 141. It was wrong: every trace ends 103 to 127 ms after its ramp. The window should have been checked against the figure's extent by the structure probe, which measured the bar and the band but not the traces' ends.

**Seen, not read as results.**
- The tool prints each column's held mean over whatever part of the window its trace covers (2 to 38 samples), and the file holds them.
- They are not readings: none covers the registered window.
- Each trace's pre-stimulus sigma is 0.060 to 0.090 mV, well under half the 0.54 mV the two scales differ by. **Had the traces reached the window, reading 1 would very likely have read PRECISE ENOUGH.**

**What could still be done, and why it is not registered here.**
- A window that fits all four traces, such as [ramp end + 50, ramp end + 100 ms), would make the test.
- It would be registered after the traces, their shapes and those partial means had been seen, so it would not be blind, and it would have to say so.
- At 50 ms after the ramp, the response to the ramp is still decaying in the fly and in the model, so the level is less "held" and more of the model's other terms enter it.
- That is Keith's call.

## Part 144. THE LEVEL 50 TO 100 ms AFTER THE RAMP ON FIGURE S4A, PRINTED AGAINST FLY-SCALED V_i1, REGISTERED, NOT BLIND (2026-12-11; backlog `fly-pvlp011-or-weight`; before its code and before any model run)

Keith, 2026-12-11: "register the [50, 100) window test, saying both up front".

### SAID UP FRONT, BEFORE ANYTHING ELSE

**1. THIS REGISTRATION IS NOT BLIND.** Its window was chosen after the fly's traces were read and seen:
- I have seen all four traces on the page, and their shapes after each ramp.
- The trace tool (Part 142) printed, and its committed file holds, each column's mean over the part of Part 142's window its trace covers: [ramp end + 100 ms, the trace's end), 2 to 38 samples. The printed values were -0.291, -0.228, -0.223 and -0.391 mV at 100, 500, 1000 and 2000 deg/s.
- I have also seen each trace's pre-stimulus sigma: 0.060 to 0.090 mV.
- **Two things are NOT known:**
  - the model's level in any window. No model run of Part 142 or this Part has been made;
  - the fly's mean over this window. It has not been computed.
- The window was chosen because it is the latest 50 ms window that every trace covers (the shortest ends 103.15 ms after its ramp). It was not chosen for any value in it.

**2. THIS WINDOW IS LESS "HELD" THAN PART 142's.**
- 50 to 100 ms after the ramp, the Giant Fibre's response to the expanding disc is still dying away, in the fly and in the model.
- So more of the model's other terms enter the level: LPLC2's decaying term, the sigmoid LC4 term and V_i2. They are identical in the printed and fly-scaled models but are not checked against the fly.
- The fly's intact LPLC2 may also still be responding, while the model's gives nothing to a held disc (Part 131).
- **A NEARER word here therefore speaks for the whole model's level in the window, still less for the inhibition alone than Part 142's would have.**

### THE TEST (fixed now; Part 142's in every respect but the window)

- **The fly.** The committed trace arrays of `brain/ache2019FigS4aTraces.json` (committed at bcc3f8a46). No new figure read is made.
  - Per column, F is the mean of the trace's samples with t in [ramp end + 50 ms, ramp end + 100 ms). The trace is already relative to its baseline.
  - sigma is the file's pre-stimulus sigma.
  - A column is usable if its trace reaches ramp end + 100 ms: all four do (checked from the file before this was written: 32, 69, 116 and 99 samples).
- **The model.** Part 142's exactly.
  - Part 132's committed traces; `gfOnTimeline`, form base, the sigmoid LC4, DELAY59.
  - P uses the printed constants; W uses W_i1 = W* from `brain/lplc2PopulationGfS3c.json`.
  - Each level is the mean over the frames with t in the same window, less the model's own mean over t < 0.
  - With V_i1's delay of 37.5 ms, θ(t - d3) is 90 throughout the window, so P - W is (2.27 - W*) V_i1(90) at every frame, apart from the 2.5 ms smoothing at the window's edges.
  - **Identity check first:** form base with the printed constants must give Part 132's committed base peaks at all four velocities exactly. Otherwise nothing is written.
  - Reported, no reading: NONE's level, and P - W.
- **The readings are Part 142's, unchanged:**
  - **Reading 0:** fewer than two usable columns: **TOO FEW COLUMNS**.
  - **Reading 1:** σ̄ ≥ mean |P_c - W_c| / 2: **THE TRACES ARE TOO NOISY TO TELL**. Otherwise **PRECISE ENOUGH**.
  - **Reading 2:** D = mean of (|P_c - F_c| - |W_c - F_c|).
    - D ≥ σ̄: **THE FLY-SCALED V_i1 IS NEARER**.
    - D ≤ -σ̄: **THE PRINTED V_i1 IS NEARER**.
    - Otherwise: **THE HELD LEVEL CANNOT TELL THEM APART**.

**ONE MORE LINE, FIXED NOW: NO FURTHER WINDOW ON S4A.** Whatever this reads, no other window, smoothing or column choice on S4A will be registered for this question. Trying windows until one reads would make the result worthless.

**EXPECTATIONS (given what has been seen):**

| Outcome | Expected |
|---|---|
| Reading 0: four usable columns | known: all four reach the window |
| Reading 1: PRECISE ENOUGH | about 95 %. Known in part: the sigmas (0.060 to 0.090) are under a quarter of 0.54 mV. The 5 % is P - W in the window proving smaller than (2.27 - W*) V_i1(90) suggests |
| Reading 2: THE FLY-SCALED V_i1 IS NEARER | about 40 % |
| Reading 2: THE HELD LEVEL CANNOT TELL THEM APART | about 35 % |
| Reading 2: THE PRINTED V_i1 IS NEARER | about 25 % (higher than Part 142's 15 %: in this earlier window the decaying excitation may hold the fly's level up, and the model's unchecked terms can put either scale nearer) |

**What it would not say:** as Part 142.
- Nothing of DIV or SUB.
- Not the inhibition alone, as said in point 2 above.
- Nothing in the default model changes.

**The code, after this is committed:**
- `lplc2Population` gets the readings, used by both Part 142's and this window, gated in section 54.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --held50 [--write | --read]` writes `brain/lplc2PopulationGfHeld50.json`, once, committed unread, read once.

## Part 145. PART 144 RUN AND READ: PRECISE ENOUGH, THE FLY-SCALED V_i1 IS NEARER -- AND THE FLY SITS ABOVE BOTH, NEAR NO INHIBITION AT ALL (2026-12-11; backlog `fly-pvlp011-or-weight`; NOT BLIND, as Part 144 said up front)

Keith, 2026-12-11: "build and run Part 144".

**How it was run.** As Part 144 registered:
- The library (`HELD144`, `flyLevel144`, `modelLevel144`, `readHeld144`) and the `--held50` route were built after Part 144 was committed (449d377bc).
- The identity check passed: form base with the printed constants gave Part 132's committed base peaks at all four velocities, to the bit.
- `brain/lplc2PopulationGfHeld50.json` was written once and committed unread (d9597d881), then `--read` was run once.
- One change to an earlier gate, forced by this Part's own flag: section 53's "no Part 142 run" row tested the command's source for `/--held/`, which `"--held50"` contains. It now tests for the exact flag `"--held"`. Part 142's sabotage D7 was re-run against the narrowed row and is still red.

**What `--read` printed** (fly F from the committed traces; P the printed W_i1 2.27; W the fly-scaled W* 1.1164; all mV, re baseline):

| deg/s | fly F (samples) | sigma | P | W | P - W | NONE (reported) |
|---|---|---|---|---|---|---|
| 100 | -0.116 (32) | 0.060 | -1.066 | -0.524 | -0.542 | +0.001 |
| 500 | +0.049 (69) | 0.066 | -1.056 | -0.513 | -0.542 | +0.011 |
| 1000 | +0.024 (116) | 0.061 | -1.044 | -0.502 | -0.542 | +0.023 |
| 2000 | -0.103 (99) | 0.090 | -1.049 | -0.506 | -0.542 | +0.018 |

- **READING 0:** 4 usable columns.
- **READING 1: PRECISE ENOUGH.** Mean sigma 0.069 mV, against half the mean |P - W|, 0.271 mV.
- **READING 2: THE FLY-SCALED V_i1 IS NEARER.** D = +0.542 mV, against ±0.069.

**WHAT THE WORD DOES AND DOES NOT SAY -- READ THIS BEFORE THE WORD.**
- **The fly is above both forms in every column.** Its mean over the four columns is -0.037 mV. W's is -0.511, P's -1.054.
- When F is above both, |P - F| - |W - F| is exactly W - P. So D = +0.542 is P - W itself: **any fly level above W gives this word.** The reading registered (Part 142's, unchanged) cannot tell "the fly sits at W" from "the fly sits well above W", and here it is the second.
- The fly is 0.475 mV from W on average, about 7 of its sigmas. **The fly-scaled form does not fit this window; it is only less wrong than the printed one.**
- **The fly sits within about one sigma of NONE,** the model with no inhibition at all: mean |NONE - F| 0.069 mV against mean sigma 0.069. That is reported, not a reading: Part 144 registered no NONE word.
- **Part 144 said this window is less held** (its point 2): 50 to 100 ms after the ramp the fly's response may still hold the level up, and the fly's intact LPLC2 may still respond to the held disc where the model's gives exactly nothing (Part 131). Seen against Part 143's partial means in the later window ([ramp end + 100 ms, trace end): -0.291, -0.228, -0.223, -0.391), the fly's level is falling through this window, not held. **So a level near zero here may be excitation not yet gone, not an absent inhibition.** This run cannot tell which.

**Graded against Part 144's expectations:**
- Reading 0, four usable columns: known beforehand; so it read.
- Reading 1, PRECISE ENOUGH, about 95 %: so it read. P - W was 0.542 in every column, as (2.27 - W*) V_i1(90) said.
- Reading 2: FLY-SCALED NEARER, about 40 %, was the word. CANNOT TELL (35 %) and PRINTED NEARER (25 %) were not.
- **What I did not expect, and should have:** the fly above both forms. Part 143's partial means (about -0.2 to -0.4 mV, all later) led me to picture the fly between P and W, or near W. I did not ask what reading 2 says when the fly is outside the pair. Its answer is fixed by P - W alone.

**What it does not say** (as registered):
- Nothing of DIV or SUB.
- Not the inhibition alone.
- Nothing in the default model changes.
- **And, as fixed in Part 144: no further window on S4A.** The question "does S4A's held level take the fly-scaled V_i1" is closed on this figure, with the word above and the caveat beside it.

**Gate.** `brain/lplc2PopulationB-selfcheck.mjs` section 54, 8 rows:
- the lines; the three functions at their edges (exact binary fractions, so D = ±sigma is tested at the edge);
- the command's refusals and dry run;
- the route's own source: the identity check before the write, W* from Part 138's run, P/W/NONE each through `modelLevel144`, the fly through `flyLevel144`, and the three reading lines pinned;
- the committed run, every level recomputed;
- the read's words, recomputed from the run and the traces.

The gate went from 464 to 472 checks, all passing. 14 sabotages were logged in its header, 13 red on the first pass. E11 (reading 2 printed as a fixed word) was 0 red, because the committed word equals that fixed word. It is the same hole as Parts 136 (A15) and 140 (C8). It was fixed by pinning the reading lines and re-run red.

**What is left:** as the backlog says.
- A PVLP011-silenced recording, or a Giant Fibre amplitude figure where the fly-scaled inhibition shows.
- For the adaptation, a figure that varies the adapting luminance.
- And now a third: whether the model's held level near the ramp should carry an LPLC2 or excitatory tail the fly's has (Part 131's blind spot again). Nothing registered.

## Part 146. AN EXCITATORY TAIL NEAR THE RAMP ON FIGURE S4A: DOES THE FLY'S LEVEL FALL AGAINST THE MODEL'S, 50 TO 100 ms AFTER THE RAMP? REGISTERED, NOT BLIND (2026-12-11; backlog `fly-pvlp011-or-weight`; before its code and before any model run)

Keith, 2026-12-11: "register a test for the excitatory tail near the ramp".

### SAID UP FRONT

**1. NOT BLIND.** These have been seen:
- S4A's four traces, by eye.
- The fly's mean over [ramp end + 50, + 100 ms) (Part 145): -0.116, +0.049, +0.024, -0.103 mV.
- The partial means over [ramp end + 100 ms, trace end) (Part 143): -0.291, -0.228, -0.223, -0.391 mV.
- The model's window means (Part 145): W about -0.51, P about -1.05, NONE +0.001 to +0.023 mV.

So the fly's level is already known to be lower after the window than across it.

**These have NOT been computed or seen:**
- the fly's means over the two halves of the window;
- the model's.

This test reads only the halves.

**2. THIS USES S4A AGAIN, AFTER PART 144 SAID "NO FURTHER WINDOW ON S4A".** That line was fixed for Part 144's question, which V_i1 scale S4A's level takes. It stands. This is a different question, and it is built so that it cannot answer that one:
- The statistic is a CHANGE over time within one window.
- After V_i1's 37.5 ms delay, the model's inhibition is constant through the window: θ is 90 throughout, and the 2.5 ms smoothing is done before ramp end + 50 ms.
- So the V_i1 term cancels out of every number this test reads.
- Part 145's word stands whatever this reads.

**3. THE WINDOW IS PART 144's**, cut in half at its middle. No other S4A window could be used: [ramp end + 100 ms) is the shortest trace's last full step (its trace ends 103.15 ms after the ramp).

### THE QUESTION

Part 145 found the fly sitting about 0.47 mV above the fly-scaled model across [ramp end + 50, + 100 ms). There are two ways to read that:

- **(a) A tail.** The fly carries an excitation that outlasts the ramp and is still fading. The model has none: its LPLC2 gives exactly nothing to a held disc (Part 131), and its own level is flat by this window. Then the fly's distance above the model should SHRINK across the window, so the fly's level falls against the model's.
- **(b) No tail.** The fly's held inhibition is simply smaller than either model's. Then the distance is constant, and the fly's level is as flat as the model's.

### THE TEST (fixed now)

- **Halves.**
  - Early: E = [ramp end + 50, + 75 ms).
  - Late: L = [ramp end + 75, + 100 ms).
  - For a timeline (the model's, in seconds), each edge is taken 1e-9 s early, as Part 144's `modelLevel144`.
- **The fly.** The committed trace arrays of `brain/ache2019FigS4aTraces.json`, as committed (bcc3f8a46); no new figure read.
  - Per column: Δ_fly = mean of the samples in L, less the mean of the samples in E.
  - A column is usable if its trace reaches ramp end + 100 ms and both halves hold samples. All four reach it (Part 144); the half counts have not been computed.
- **The model.** Part 144's exactly:
  - Part 132's committed traces, `gfOnTimeline`, form base, the sigmoid LC4 and DELAY59;
  - the same identity check first: the printed base must reproduce Part 132's committed peaks at all four velocities, or nothing is written.
  - Per column: Δ_W = mean of v over L, less the mean over E. Here W uses W_i1 = W* from `brain/lplc2PopulationGfS3c.json`.
  - Also computed and REPORTED, with no reading: Δ_P (the printed W_i1) and Δ_NONE. By point 2 above, Δ_P and Δ_W should agree to within the smoothing. If they differ by more than 0.001 mV in any column, that is reported as a finding against point 2. It is not a reading.
- **The noise line.** σ̄ is the mean of the four columns' pre-stimulus sigmas, from the committed file (0.060 to 0.090 mV).
  - Why that size: whatever its correlation, a stationary noise of rms σ cannot put more than 2σ rms into a difference of two means (Cauchy-Schwarz). Averaging four columns, taken as independent, divides that by √4. That gives σ̄.
  - It is a bound, not an estimate. Three of the four pre-stimulus stretches are under 50 ms, too short to measure a null of this statistic directly. So the line is conservative, and a real fall smaller than it reads as nothing.
- **Readings.**
  - **Reading 0:** fewer than two usable columns: **TOO FEW COLUMNS**, no further reading.
  - **Reading 1 (does the fly's level move across the window?):** the mean of Δ_fly over the usable columns.
    - At or below -σ̄: **THE FLY'S LEVEL FALLS**.
    - At or above +σ̄: **THE FLY'S LEVEL RISES**.
    - Otherwise: **THE FLY'S LEVEL IS FLAT WITHIN THE NOISE LINE**.
  - **Reading 2 (a tail the model lacks?):** T = the mean of (Δ_fly - Δ_W). Made whatever reading 1 says.
    - T at or below -σ̄: **THE FLY FALLS AGAINST THE MODEL: A FADING COMPONENT THE MODEL LACKS**.
    - T at or above +σ̄: **THE FLY RISES AGAINST THE MODEL**.
    - Otherwise: **NO TAIL THE MODEL LACKS IS SEEN IN THIS WINDOW**.

**EXPECTATIONS (given what has been seen):**

| Outcome | Expected |
|---|---|
| Reading 0: four usable columns | about 99 %. All four reach the window; the halves' counts are not yet computed |
| Reading 1: FALLS | about 50 % |
| Reading 1: FLAT WITHIN THE NOISE LINE | about 45 % |
| Reading 1: RISES | about 5 % |
| Reading 2: A FADING COMPONENT THE MODEL LACKS | about 45 % |
| Reading 2: NO TAIL ... IS SEEN | about 50 % |
| Reading 2: RISES AGAINST THE MODEL | about 5 % |

Why: the fly's mean drops by about 0.25 mV from this window to the stretch after it. If that drop runs through the window at an even rate, the halves differ by roughly a third to a half of it: 0.08 to 0.12 mV, near the line of about 0.07. NONE's window means are near zero, so I expect the model's Δ to be small, and reading 2 to follow reading 1. I have not computed it.

**What it would not say:**
- **Not that the tail is EXCITATORY.** A fly level falling against the model fits a fading excitation, but it fits equally a fly inhibition that rises more slowly than the model's: a longer V_i1 delay or a slower onset. This test cannot tell those apart. Its word names a fading component, not its sign of origin.
- Not that the component is LPLC2's. Its size is not measured either: the test reads a change, not a level.
- Nothing about which V_i1 scale is right. The V_i1 term cancels (point 2), and Part 145 stands.
- Nothing of DIV or SUB.
- Nothing in the default model changes.
- A FLAT reading does not rule out a tail. The line is a conservative bound, and a tail that has mostly faded by ramp end + 50 ms would be flat here.

**ONE MORE LINE, FIXED NOW:** no other halving, window or smoothing of S4A will be registered for this question.

**The code, after this is committed:**
- `lplc2Population` gets:
  - `TAIL146`, the halves and two columns;
  - the fly's and the model's half-differences;
  - the readings.
  - All are gated in section 55, with sabotages logged.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --tail [--write | --read]` writes `brain/lplc2PopulationGfTail.json` once. The file is committed unread, then read once.

## Part 147. PART 146 RUN AND READ: THE FLY'S LEVEL FALLS, AND IT FALLS AGAINST THE MODEL -- A FADING COMPONENT THE MODEL LACKS (2026-12-12; backlog `fly-pvlp011-or-weight`; NOT BLIND, as Part 146 said up front)

Keith, 2026-12-12: "build and run Part 146". Part 146's registration was pushed after Keith's publish was finished, as asked ("do not interfere with the publish that we are doing now").

**How it was run.** As Part 146 registered:
- The library (`TAIL146`, `flyHalfFall146`, `modelHalfFall146`, `readTail146`) and the `--tail` route were built after Part 146 was committed (d86964418).
- The identity check passed: the printed base form gave Part 132's committed base peaks at all four velocities, to the bit.
- `brain/lplc2PopulationGfTail.json` was written once and committed unread (3b23ab035), then `--read` was run once.

**What `--read` printed** (late half [ramp end + 75, + 100 ms) less early half [+ 50, + 75 ms), in mV; fly from the committed traces; model W with W* 1.1164):

| deg/s | fly (samples E + L) | sigma | model W | P (reported) | NONE (reported) | fly - W |
|---|---|---|---|---|---|---|
| 100 | -0.146 (16 + 16) | 0.060 | -0.001 | -0.001 | -0.001 | -0.145 |
| 500 | -0.204 (35 + 34) | 0.066 | -0.012 | -0.012 | -0.012 | -0.192 |
| 1000 | -0.233 (58 + 58) | 0.061 | -0.025 | -0.025 | -0.025 | -0.208 |
| 2000 | -0.309 (49 + 50) | 0.090 | -0.020 | -0.020 | -0.020 | -0.289 |

- **Point 2 (reported):** the printed and fly-scaled half-differences agree within 0.001 mV in every column. NONE's agree with them too, to the printed digits. The V_i1 term cancels as registered, and Part 145's word stands.
- **READING 0:** 4 usable columns.
- **READING 1: THE FLY'S LEVEL FALLS.** The mean fly change is -0.223 mV, against ±0.069.
- **READING 2: THE FLY FALLS AGAINST THE MODEL: A FADING COMPONENT THE MODEL LACKS.** T = -0.208 mV, against ±0.069.

**What the words say, and what they do not:**
- The model's own level hardly moves across the window: -0.001 to -0.025 mV. The fly's falls by 0.15 to 0.31 mV in 25 ms. That fall is about three times the line, and the line is a conservative bound.
- **Not that the component is excitatory.** As registered, a fly inhibition rising more slowly than the model's would also make the fly's level fall. The words name a fading component; they do not say where it comes from.
- **Reported, not a reading -- and the strongest hint at its sign:** the fly's early-half mean is ABOVE its baseline in three of the four columns: -0.044, +0.150, +0.140, +0.052 mV (mean +0.075).
  - In the model at this time, the excitation has gone (NONE's window means are +0.001 to +0.023), and an inhibition can only pull the level down.
  - So a level above baseline needs a depolarising drive the model does not have.
  - That points to an excitatory tail rather than a slow inhibition alone. But Part 146 registered no such reading. The margins are about one to two sigmas per column, so it stays an observation.
- **Reported, not a reading:** the fall grows with velocity: 0.146, 0.204, 0.233, 0.309 mV from 100 to 2000 deg/s. Part 146 registered nothing about velocity. The four columns also differ in time resolution (1.58 to 0.43 ms per pixel) and in sample count.
- Not the tail's size, nor its time constant, nor that it is LPLC2's.
- Nothing in the default model changes.

**Graded against Part 146's expectations:**
- Reading 0, four usable columns, about 99 %: so it read.
- Reading 1, FALLS, about 50 %: so it read.
- Reading 2, A FADING COMPONENT THE MODEL LACKS, about 45 %: so it read.
- **The size was wrong:** I expected a fall of 0.08 to 0.12 mV across the halves, by spreading the drop from this window to the stretch after it at an even rate. The fall is 0.22 mV, about twice that. This 25 ms halving alone gives nearly the whole drop seen between the window and the later stretch (0.25 mV). So the fall is steep inside the window and then slows. That is consistent with a tail fading on a time constant of tens of ms, but this test does not measure one.
- I also expected the model's change to be small, and it was (mean -0.015 mV), so reading 2 followed reading 1, as I expected.

**What this does to Part 145:** nothing in its words changes. It sharpens its caveat:
- The fly sitting near NONE across [ramp end + 50, + 100 ms) is better explained as a fading component the model lacks, holding the level up early in the window, than as an inhibition that is simply small.
- The later stretch (Part 143's partial means, about -0.2 to -0.4 mV) sits nearer W (-0.51) than the window's mean does, and the fly is still falling as its traces end.

**Gate.** `brain/lplc2PopulationB-selfcheck.mjs` section 55, 8 rows:
- the lines; the three functions at their edges (exact binary fractions);
- the command's refusals and dry run;
- the route's own source: the identity check before the write, W* from Part 138's run, W/P/NONE each through `modelHalfFall146`, the fly through `flyHalfFall146`, the three reading lines pinned from the start (after Part 144's E11), and the point-2 report's 0.001 line;
- the committed run, every half-difference recomputed;
- the read's words, recomputed.

The gate went from 472 to 480 checks, all passing. 15 sabotages were logged in its header, all 15 red by name on the first pass.

**What is left:**
- Whether the fading component is excitatory, and whose it is. A registered test of the early half's level against baseline would speak to the first. It would be NOT BLIND now, since the values are printed above.
- A figure where LPLC2 is silenced and the trace runs past the ramp would speak to the second.
- Also the backlog's earlier items: a PVLP011-silenced recording, a GF amplitude figure for the fly-scaled inhibition, and an adaptation figure.
- No other halving, window or smoothing of S4A will be registered for Part 146's question, as fixed there. Nothing registered.

## Part 148. IS THE FADING COMPONENT EXCITATORY? THE EARLY HALF'S LEVEL AGAINST BASELINE AND AGAINST THE MODEL'S UNINHIBITED LEVEL, ON FIGURE S4A, REGISTERED, NOT BLIND (2026-12-12; backlog `fly-pvlp011-or-weight`; before its code and before any model run)

Keith, 2026-12-12: "register the early-half level against baseline test".

### SAID UP FRONT

**1. NOT BLIND, AND HALF OF IT IS NOT A TEST AT ALL.**
- Part 147 printed the fly's mean over the early half [ramp end + 50, + 75 ms) in every column: -0.044, +0.150, +0.140, +0.052 mV, mean +0.075. The mean pre-stimulus sigma, 0.069, is printed too.
- So reading 1 below (the fly against its baseline) can be worked out now from printed numbers: +0.0747 against the line 0.0691 gives ABOVE BASELINE, by 0.006 mV.
- **Reading 1 is registered as a RECORD of a number already seen, not as a test.** It is kept so that the code computes the word from the trace instead of my arithmetic, and so that the thin margin is on the record.

**2. WHAT HAS NOT BEEN SEEN** is the model's level over the same early half, with no inhibition (NONE), less its own pre-stimulus mean. Only NONE's mean over the whole window is known: +0.001 to +0.023 mV (Part 145). Reading 2 turns on this number. It has not been computed.

**3. THE SAME WINDOW AGAIN.** This uses Part 146's early half, unchanged. Parts 144 and 146 each fixed that no other window on S4A would be registered for their questions. This is a third question: the sign of the component Part 147 found. Part 146 named that question as left open. No other window, smoothing or column choice on S4A will be registered for it.

### THE QUESTION

Part 147 found a component that fades across the window and that the model lacks. Two accounts fit:
- a fading **excitation**;
- an **inhibition** that rises more slowly than the model's.

An inhibition, however slow, can only pull the level DOWN from where the excitation alone would put it. So if the fly's early-half level is above the model's uninhibited level (NONE) by more than the noise, the fly has a depolarising drive the model lacks. That is an excitation, and a slow inhibition alone cannot give it.

### THE TEST (fixed now)

- **The early half:** [ramp end + 50, + 75 ms), as `TAIL146.earlyS`. For a model timeline, each edge is taken 1e-9 s early, as before.
- **The fly.** The committed trace arrays of `brain/ache2019FigS4aTraces.json` (bcc3f8a46); no new figure read.
  - Per column: F = the mean of the samples in the early half. The trace is already relative to its pre-stimulus baseline: its pre-stimulus mean is 0 to within 1e-3 mV, gated in section 53.
  - Usable if the half holds samples: all four do (16, 35, 58 and 49; Part 147).
- **The model.** Part 146's exactly:
  - Part 132's committed traces, `gfOnTimeline`, the sigmoid LC4 and DELAY59;
  - the same identity check first, or nothing is written.
  - Per column: N = form NONE's mean v over the early half, less its own mean over t < 0.
  - Also REPORTED, with no reading: the same level for form base with W* (W) and with the printed W_i1 (P).
- **The line.** σ̄, the mean of the four pre-stimulus sigmas.
  - Why that size: the rms of a mean of samples cannot exceed the samples' rms σ, whatever their correlation. A level less a baseline therefore carries at most 2σ. Over four columns taken as independent, that is σ̄.
  - The model's N carries no noise.
  - As in Part 146, it is a conservative bound, not an estimate.
- **Readings.**
  - **Reading 0:** fewer than two usable columns: **TOO FEW COLUMNS**.
  - **Reading 1 (A RECORD, see point 1): the fly against its baseline.** The mean F at or above +σ̄: **THE FLY'S EARLY HALF IS ABOVE BASELINE**. At or below -σ̄: **BELOW BASELINE**. Otherwise: **AT BASELINE WITHIN THE NOISE LINE**.
  - **Reading 2 (the test): the fly against the model's uninhibited level.** X = the mean of (F - N).
    - X at or above +σ̄: **A DEPOLARISING DRIVE THE MODEL LACKS: THE FADING COMPONENT HAS AN EXCITATORY PART**.
    - X at or below -σ̄: **THE FLY IS BELOW THE MODEL'S UNINHIBITED LEVEL** (inhibition is acting; nothing said of the component's sign).
    - Otherwise: **THE EARLY HALF CANNOT TELL AN EXCITATION FROM A SLOW INHIBITION**.

**EXPECTATIONS:**

| Outcome | Expected |
|---|---|
| Reading 0: four usable columns | known |
| Reading 1: ABOVE BASELINE | known from printed numbers (margin 0.006 mV); a different word would mean the code and my arithmetic disagree |
| Reading 2: CANNOT TELL | about 75 % |
| Reading 2: A DEPOLARISING DRIVE THE MODEL LACKS | about 23 % |
| Reading 2: BELOW THE MODEL'S UNINHIBITED LEVEL | about 2 % |

Why I expect CANNOT TELL: the fly's mean early level clears the line by only 0.006 mV. NONE's window means are +0.001 to +0.023. NONE's early-half level is likely a little higher, because the model's excitation is still decaying. If its mean over the four columns is above about 0.006 mV, X falls under the line. **So this test is weak.** The conservative line was chosen for Parts 146 and 148 alike, before this, and I will not narrow it now that the fly's numbers are in view.

**What it would not say:**
- **A DRIVE THE MODEL LACKS** says a depolarising drive exists beyond the MODEL's excitation. If the model's excitation is too small at this time (its LPLC2 gives nothing to a held disc, Part 131; its LC4 term is sigmoid-fitted, not checked here), the "missing" drive may be a known input the model under-sizes. It does not say whose the drive is.
- It does not rule out a slow inhibition as well. It can show an excitatory part, not that the component is all excitation.
- **CANNOT TELL** does not say the component is inhibitory.
- Nothing about which V_i1 scale is right. N has no inhibition, and W and P are only reported.
- Nothing of DIV or SUB.
- Nothing in the default model changes.

**The code, after this is committed:**
- `lplc2Population` gets `EARLY148`, the early half and two columns; the fly's and the model's early levels; and the readings. All are gated in section 56, with sabotages logged.
- `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --early [--write | --read]` writes `brain/lplc2PopulationGfEarly.json` once. The file is committed unread, then read once.

## Part 149. PART 148 RUN AND READ: THE EARLY HALF IS ABOVE BASELINE (A RECORD), AND IT CANNOT TELL AN EXCITATION FROM A SLOW INHIBITION (2026-12-13; backlog `fly-pvlp011-or-weight`; NOT BLIND, as Part 148 said up front)

Keith, 2026-12-13: "build and run Part 148".

**How it was run.** As Part 148 registered:
- The library (`EARLY148`, `flyEarly148`, `modelEarly148`, `readEarly148`) and the `--early` route were built after Part 148 was committed and pushed (a2bc0835d). This was in a fresh container; its checkout was first checked against the pushed head.
- The identity check passed: the printed base form gave Part 132's committed base peaks at all four velocities, to the bit.
- `brain/lplc2PopulationGfEarly.json` was written once and committed unread (752af11a), then `--read` was run once.

**What `--read` printed** (the early half [ramp end + 50, + 75 ms), in mV re baseline; N the model with no inhibition, less its own pre-stimulus mean):

| deg/s | fly F (samples) | sigma | N | F - N | W (reported) | P (reported) |
|---|---|---|---|---|---|---|
| 100 | -0.044 (16) | 0.060 | +0.002 | -0.045 | -0.523 | -1.066 |
| 500 | +0.150 (35) | 0.066 | +0.018 | +0.132 | -0.507 | -1.050 |
| 1000 | +0.140 (58) | 0.061 | +0.036 | +0.105 | -0.489 | -1.031 |
| 2000 | +0.052 (49) | 0.090 | +0.028 | +0.024 | -0.497 | -1.039 |

- **READING 0:** 4 usable columns.
- **READING 1 (A RECORD): THE FLY'S EARLY HALF IS ABOVE BASELINE.** Mean +0.075 mV, against ±0.069. It is the word Part 148 worked out beforehand from Part 147's printed numbers, by the same 0.006 mV. So the code and the arithmetic agree.
- **READING 2 (the test): THE EARLY HALF CANNOT TELL AN EXCITATION FROM A SLOW INHIBITION.** X = +0.054 mV, against ±0.069.

**What it says:**
- **The model's uninhibited level in the early half averages +0.021 mV,** and that takes 0.021 of the fly's 0.075 away. The fly sits above NONE by +0.054 on average, under the conservative line.
- **By column, reported and not read:** F - N is -0.76, +2.01, +1.72 and +0.27 of each column's own sigma. Only 500 and 1000 deg/s clear their own sigma; 100 deg/s sits below NONE. The registered reading is the four-column mean against the four-column line. No per-column word was registered and none is made here.
- **So the sign of Part 147's fading component stays open.** CANNOT TELL does not say it is inhibitory.

**One thing worth putting beside it. It is reported, not a reading, and it rests on a figure this test did not use:**
- Part 139 found the fly's held inhibition at 90 degrees to be about -0.54 mV (Ache 2019 Figure S3C).
- If an inhibition of that size is already acting by ramp end + 50 ms, the fly's level of +0.075 needs about 0.6 mV more excitation than the model's NONE gives: the fly sits 0.579 mV above W on average.
- The test as registered assumed no size for the fly's inhibition, and that is why it is weak. With S3C's size assumed, the same numbers would point to an excitation.
- But S3C measured discs that pop on and hold, not an edge sweep. When the inhibition switches on after a sweep is not known from any figure in hand. **I do not make that reading, and no new test of it is registered here.**

**Graded against Part 148's expectations:**
- Reading 0, four usable columns: known; so it read.
- Reading 1, ABOVE BASELINE: known from printed numbers; so it read.
- Reading 2, CANNOT TELL, about 75 %: so it read. I expected it because NONE's early level was likely to eat the fly's 0.006 mV margin, and it did: NONE's mean is +0.021.
- A DRIVE THE MODEL LACKS (23 %) and BELOW NONE (2 %): not read.

**What it does not say** (as registered):
- not that the component is inhibitory;
- not whose any drive is;
- nothing about which V_i1 scale is right;
- nothing of DIV or SUB;
- nothing in the default model changes.

No other window, smoothing or column choice on S4A will be registered for this question, as fixed in Part 148.

**Gate.** `brain/lplc2PopulationB-selfcheck.mjs` section 56, 8 rows:
- the lines, tied to Part 146's early half;
- the three functions at their edges (exact binary fractions);
- the command's refusals and dry run;
- the route's own source: the identity check before the write, W* from Part 138's run, N from form NONE and W and P from base, the fly through `flyEarly148`, the three reading lines pinned;
- the committed run, every level recomputed;
- the read's words, recomputed.

The gate went from 480 to 488 checks, all passing. 15 sabotages were logged in its header, all 15 red by name on the first pass.

**What is left on S4A for this line:** nothing. Three questions have been asked of the same 50 ms, and each fixed its own "no further window".

**Beyond S4A:**
- the sign and owner of the fading component, which needs a figure where LPLC2 (or LC4) is silenced and the trace runs past an edge sweep's ramp;
- when the inhibition switches on after a sweep;
- the backlog's earlier items: a PVLP011-silenced recording, a GF amplitude figure, an adaptation figure.

Nothing registered.

## Part 150. WHEN DOES THE INHIBITION SWITCH ON AFTER A SWEEP? REGISTERED AGAINST A FIGURE NOT YET IN HAND (2026-12-13; backlog `fly-pvlp011-or-weight`; before any such figure is found, read or seen, and before any code or run)

Keith, 2026-12-13: "register the sweep inhibition onset test", then, offered three routes, "register it against a figure not yet in hand".

### SAID UP FRONT

**1. NO FIGURE IN HAND CAN ANSWER THIS, AND I DO NOT KNOW THAT ONE EXISTS.**
- The committed figure files (Fig 4B, S3B, S3C, S3D/S4A, S4A's traces) hold peak times, peak values, held levels, and S4A's traces. None gives the inhibition's time course after a sweep.
- S4A cannot answer it: in the stretch where an onset would show, the fly's response is still dying away. A falling level there fits an inhibition switching on as well as an excitation fading, which is why Parts 146 and 148 could not name the sign. Part 149 also says S4A is used up for this line.
- The supplement PDF did not survive the move to this container.
- I have not searched for a qualifying figure in writing this, and I name none here.
- **This registration fixes the test before any figure is seen. Until a figure is supplied and accepted under the rules below, it stays registered and unrun.**

**2. BLIND TO THE FIGURE.** Nothing of any candidate figure has been seen. The rules below stop a figure being chosen for what its traces show:
- the figure is accepted on its legend and methods alone;
- the acceptance is committed before its traces are read.

### WHAT THE FIGURE MUST BE (fixed now)

**TIER 1 (the test proper).**
- **What it is:** Giant Fiber membrane potential over time from a published figure, with a time axis or time scale bar and a voltage scale bar, in flies with **both LPLC2 and LC4 silenced**. Any published silencing method counts.
- **Stimulus:** a dark edge sweep (as S4A's) or a loom, with parameters stated well enough to build in the model:
  - for a sweep, the angular velocity and the start and end angles;
  - for a loom, r/v and the start and end angles;
  - and the stimulus's timing on the trace, given or derivable.
- **Why:** with both visual inputs the model gives excitation silenced, most of the excitation is gone. A hyperpolarisation that remains, and the time it starts, is then mostly the inhibition's. "Mostly": other inputs to the Giant Fiber are not ruled out, and the test cannot rule them out.

**TIER 2 (weaker; used only if no tier 1 figure is supplied).**
- **What it is:** Giant Fiber membrane potential over time in CONTROL flies to a dark disc that pops on and holds: S3C's stimulus, as a trace rather than a held level. Same axis and scale-bar requirements; disc size stated; disc appearance time given or derivable.
- **Why it is weaker:** the pop-on depolarisation (S3B: up to about 5 mV) masks the inhibition while it lasts. The time the trace crosses below baseline is therefore only an **UPPER BOUND** on the inhibition's onset, and it is not a sweep. Each is said again in its readings.

**A figure that is neither** (one genotype silenced, no time axis, stimulus not buildable) is **NOT A FIGURE FOR THIS TEST**. It is recorded as such with the reason, and nothing is read from it.

**Choosing among several.** Tier 1 over tier 2. Within a tier, the one Keith names; if he names none, the first in order of publication date. The choice and its tier are committed as an addendum to this Part BEFORE any trace is read, on legend and methods alone.

### THE MEASURE (fixed now)

- **Reading the figure.** Each trace is read by a tool written for it, Part 142's way:
  - traced to [t ms, mV] samples;
  - put relative to its own pre-stimulus mean;
  - its pre-stimulus sigma σ_c, and its ms per pixel, recorded.
  
  The tool and its output are committed before any model run.
- **Time zero:**
  - **tier 1 sweep:** the ramp's END (as Parts 142 to 148);
  - **tier 1 loom:** the time θ reaches 90 degrees (as the model's own clock, t = -r/v);
  - **tier 2:** the disc's appearance.
- **Onset, the same rule for fly and model:** t_on is the start of the first stretch, at or after time zero, in which every sample for at least 10 ms is at or below -2σ_c. For the fly, the stretch must hold at least 3 samples.
  - The model uses the fly column's σ_c, so the two cross the same line.
  - A column whose trace never crosses within its length reads **NO ONSET IN THE TRACE** for that column, and is not usable.
- **The model, tier 1:** silenced as the fly is.
  - LPLC2 and LC4 are silenced: W_LPLC2 = W_LC4 = 0.
  - V_i2 is also set to zero: `brain/flyGfLoomModel.mjs` labels it LC4-dependent, so W_i2 = 0.
  - What remains is W_i1 V_i1(θ(t - d3)), smoothed as the model smooths, at 1 ms steps, for the figure's stimulus built in the model.
  - W_i1 = W* from `brain/lplc2PopulationGfS3c.json` (the fly's measured held size, Part 138); the printed 2.27 is reported.
  - REPORTED, no reading: the onset with V_i2 kept (W_i2 = 1).
- **The model, tier 2:** Part 131's pop-on model (Part 122's committed route: `gfWithPvlp011` on `popOnStimulus`, form base) with W_i1 = W*, the printed W_i1 reported. Its onset uses the same rule.
- **If the stimulus cannot be built** in the model's stimulus functions (`edgeVelocityTimeline`, `loomStimulus`, `popOnStimulus`), that column is not usable and the reason is printed.
- **The line.** L = max(5 ms, 2 × the figure's ms per pixel, from its own tool):
  - 5 ms is two smoothing windows (2.5 ms each);
  - two pixels is the least time the figure itself can resolve.

### READINGS (fixed now)

D = the mean, over the usable columns, of (t_on fly - t_on model).

- **Reading 0:**
  - no figure accepted: **NOT RUN: NO FIGURE**;
  - no usable column: **NO ONSET IN ANY TRACE**.
- **Reading 1, tier 1:**
  - D ≤ -L: **THE FLY'S INHIBITION SWITCHES ON EARLIER THAN THE MODEL'S**;
  - D ≥ +L: **LATER THAN THE MODEL'S**;
  - otherwise: **AS THE MODEL'S, WITHIN THE LINE**.
- **Reading 1, tier 2:**
  - D ≤ -L: **THE FLY CROSSES BELOW BASELINE EARLIER THAN THE MODEL: ITS INHIBITION SWITCHES ON EARLIER** (an upper bound earlier than the model's crossing is decisive);
  - otherwise: **NOT EARLIER: AN UPPER BOUND CANNOT SAY LATER OR THE SAME**.
- **Reading 2 (tier 1 only):** the onset against the model's V_i1 delay itself. Let A = the mean of the fly's t_on minus the model's time-zero-to-θ(t - d3)-at-90 interval.
  - **For a sweep that interval is d3 = 37.5 ms** after the ramp's end, because θ(t - d3) reaches 90 at ramp end + d3. A ≤ -L or A ≥ +L reads **THE FLY'S DELAY IS SHORTER / LONGER THAN d3**. Otherwise: **AS d3**.
  - **For a loom, reading 2 is not made.** θ(t - d3) is never "at 90" in a loom's sense of onset, and V_i1 is graded in size.

**EXPECTATIONS (no figure seen; these are about the fly, not about finding a figure):**

| Outcome | Expected |
|---|---|
| A tier 1 figure is found at all | I do not know; I make no estimate |
| Reading 1 (tier 1): EARLIER | about 35 % |
| Reading 1 (tier 1): AS THE MODEL'S | about 35 % |
| Reading 1 (tier 1): LATER | about 30 % |
| Reading 1 (tier 2): EARLIER | about 30 % |

Why about even: Parts 146 to 149 found a component the model lacks, but could not say whether it is a fading excitation or a slower inhibition. A slower inhibition would read LATER; a fading excitation masking an inhibition of the model's timing would read AS or EARLIER, once the excitation is silenced. Nothing in hand favours either.

**What it would not say:**
- **Tier 1 says when the hyperpolarisation left after silencing LPLC2 and LC4 begins.** It does not say the source is PVLP011 or any named cell, nor that no other input contributes.
- **Tier 2 says only whether the inhibition starts EARLIER** than the model's, and for a disc that pops on, not for a sweep.
- **Either way, about the size of the inhibition:** the -2σ line makes onset depend on size a little, so a fly-sized inhibition crosses later than a larger one would. W* is used so the model's size is the fly's measured one; the printed weight is reported.
- **Nothing of DIV or SUB.**
- **Nothing in the default model changes.**
- **It does not, by itself, settle Part 147's sign.** A LATER reading supports a slow inhibition, but does not exclude a fading excitation as well.

**ONE MORE LINE, FIXED NOW:** once a figure is accepted, no other onset rule, threshold, stretch length, or time zero will be registered for this question on that figure.

**The code, after a figure is accepted (not before):**
1. An addendum here names the figure and its tier, on legend and methods alone; it is committed.
2. A trace tool `tools/<figure>Traces.py` is written, and its output is committed before any model run.
3. `lplc2Population` gets `ONSET150`, the onset rule and the readings, gated in a new section with sabotages logged.
4. `tools/ship/takeLplc2PopulationB.mjs --gf --per-cell --onset [--write | --read]` writes `brain/lplc2PopulationGfOnset.json` once. The file is committed unread, then read once.

### Part 150 addendum: a search for a tier 1 figure, 2026-12-13 (Keith: "search for a tier 1 figure"). NO FIGURE ACCEPTED; nothing read from any trace.

- **How:**
  - four web searches for Giant Fibre recordings with LPLC2 and LC4 silenced together;
  - then a legends-and-Methods-only screen of the two candidates, by a fetch agent told to report genotypes, stimuli and axes and nothing of any data.
- **Found:** no figure, in any paper turned up, of Giant Fibre traces with BOTH LPLC2 and LC4 silenced. The work found silences one at a time:
  - Ache et al. 2019 (Curr Biol): LPLC2 x Kir and LC4 x Kir, separately, as S3B's committed file already records;
  - von Reyn et al. 2017 (Neuron): LC4 silencing, from search summaries; not opened, since cell.com is outside this environment's network.
- **Screened:**
  - Jang, Goodman, Ausborn and von Reyn 2023 (J Exp Biol 226: jeb244790; PMC10263144): no LPLC2 or LC4 silencing in any genotype in its Methods or the legends read (Figs 1 to 3; the rest of the page came back only in summary, and Table S1 was not read). Not a figure for this test.
  - McFarland et al. 2024 (eLife 96223; LC4 ablation and rewiring, from a search summary): NOT SCREENED. eLife returned a bot-check page instead of the article. Unknown.
- **Search summaries are not sources.** One named Ache 2019 "Wu et al.". Nothing in them is used as a fact beyond pointing at papers.
- **Tier 2, noted for later, not accepted:** S3C's caption reads "the static disk presentation in (A)". So Ache 2019 Figure S3A may hold Giant Fibre traces to held discs: tier 2's stimulus. Its genotype is not known from anything committed, and tier 2 needs CONTROL flies. The supplement was looked at whole earlier in this record ("Read in full", near the top), so S3A would not be unseen in that sense, though no number was ever taken from it. If it is considered, its legend is checked first, and this is said in its acceptance addendum.
- **Status:** Part 150 stays registered and unrun.

### Part 150 addendum 2: McFarland et al. 2024 screened from Keith's upload, 2026-12-13. NOT A FIGURE FOR THIS TEST.

- **What was received.** Keith uploaded:
  - the PubMed record of Ache et al. 2019 (PMID 30827912; abstract and metadata only, not the supplement, so it adds nothing for S3A);
  - McFarland, Jang, Smolin, Hina, Parisi, Davis, Mosca, Godenschwege, Nern, Kurmangaliyev and von Reyn, "Axon arrival times and physical occupancy establish visual projection neuron integration on developing dendrites in the Drosophila optic glomeruli", eLife reviewed preprint 96223 v1 (2024).
- **How it was screened.** The PDF was turned to text with `pdftotext`; no page was rendered as an image. Only lines naming LPLC2 or LC4 with a silencing or ablation word, the recording-method lines and one figure legend were read.
- **Finding:**
  - The paper's adult Giant Fibre recordings to looms (Figure 4I to K) are in flies with **LC4 alone** ablated. Kir2.1 is driven by LC4_4-split-GAL4 through development, and LPLC2 is kept (labelled by LPLC2-LexA for imaging).
  - Both cells are not silenced together, so it is **NOT A FIGURE FOR THIS TEST**. Its other traces are pupal ex-plant recordings (Figure 3G, H), not to a visual stimulus.
- **What was seen that the screen did not need:** the Figure 4 legend lines printed for the genotype included panel K's statistics (p-values for loom peak amplitudes, control against LC4-ablated, N = 6 to 8).
  - That is a peak-amplitude comparison, not an onset, and it is in a genotype this test cannot use.
  - It is recorded here so that nothing about this paper is later called unseen.
- **Status:** no tier 1 figure is known. Part 150 stays registered and unrun. Ache 2019 Figure S3A remains a possible tier 2, legend first; the supplement itself would be needed.

### Part 150 addendum 3: Ache 2019 Figure S3A screened from the re-uploaded supplement, 2026-12-13. NOT A FIGURE FOR THIS TEST.

- **The file.** Keith re-downloaded the supplement as a ScienceDirect zip holding mmc1.pdf, mmc2.mp4, mmc3.mp4 and mmc4.pdf. Only mmc1.pdf was extracted, into an isolated scratch directory.
  - Its sha256 is 4cad34a4700b37dd666f8bf14bd8bb4404c5842c2f75ecca13c02ab0fa4179ee, the same file every committed Ache figure was read from.
  - Nothing else in the zip was opened.
- **How screened.** Page 4's text was extracted with `pdftotext`; no page was rendered as an image. Only the legend's first lines were read.
- **The legend:**
  - "Figure S3: GF Responses to appearing static disks and constant expansion velocity stimuli in LPLC2 x Kir flies. Related to Figures 2 and 3."
  - "A) Overlaid average LPLC2x Kir GF responses (top traces) to disks of different angular sizes appearing instantaneously on the screen (bottom traces)."
- **Finding:**
  - S3A's traces are from LPLC2 x Kir flies, not controls, so they fail tier 2.
  - S3A's and S3D's single silencing also fails tier 1, which needs LPLC2 and LC4 silenced together.
  - So no panel of Figure S3 is a figure for this test.
- **Status:** the search so far (addenda 1 to 3) has found no tier 1 or tier 2 figure. Part 150 stays registered and unrun until one is supplied.
