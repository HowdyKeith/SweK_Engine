# LPLC2 and a disc that pops on: is T5's own flash response enough? (2026-12-22)

Keith, 2026-12-22: "we do want to do all 4 suggested rounds". This is the third: the backlog item `fly-lplc2-pop-on-blind`. It has its own file because the series in `brain/FLY_RETINOTOPY_RF_WIP.md` has two sets of Part numbers in use.

## 1. REGISTERED (before any code, and before any value of the recordings is read)

**Why the model is blind.** The model's motion detector (`brain/flyEmdLplc2Gf.mjs`, layer 1) subtracts two half-detectors at every pixel pair: `dh = hr - hl`. A disc that pops on darkens both pixels of a pair at once, so `hr = hl` and the difference is 0 at
every pair inside the disc and, because both pixels then follow the same time course, at its edge. The LPLC2 cells read only `dh` and `dv`. So the population gives exactly 0 (Part 137), where the fly's LPLC2 carries 1.1 to 1.7 mV of the Giant Fiber's peak
from 20 degrees up (Ache et al. 2019, Figure S3B).

**What the fly's T5 cells do.** They depolarize to a dark bar that flashes at one place and does not move (Gruntman, Romani and Reiser 2019, eLife 8:e50706). The subtraction in the model throws that away.

**The question.** If the model's T5 kept its flash response at the size the recordings give it, would LPLC2 answer a disc that pops on as the fly's does, stay silent where the fly's is silent, and keep its loom responses?

**Seen before this was written:**
- Figure S3B's numbers and Part 137, which said the model gives 0. S3B is the test; nothing is fitted to it.
- Klapoetke et al. 2017's text: LPLC2 "did not respond to dark receding looming or to luminance-matched motion-free darkening stimulus", and its formula for the darkening.
- Gruntman 2019's text, figure legends and the names of the files in its public data (FigShare 10.25378/janelia.11328086, CC BY-NC 4.0), its plotting scripts, and through them the axis limits of two plots (-7.5 to 25 mV, and -10 to 30 mV). **No value of a response, no trace and no figure image.**

**The onset term.** At each pixel pair the part that the subtraction discards is `c = min(hr, hl)`, along x and along y. The model's T5 response becomes `(hr - hl) + g c`. In the cell, each arm's excitation gains `g` times the sum of `c` (the x pairs for the
left and right arms, the y pairs for the up and down arms) over that arm's own disc. The LPi and tangential terms do not get it: Klapoetke et al. found that darkening on the orthogonal axis does not reduce LPLC2's response, where inward motion does (their Figure 4c, d).
(If the inhibition got it too, at the model's own equal weights, it would cancel in the arms again and the cell would stay blind.) With `g = 0` the model is Part 102's, number for number.

**The fit: one number, from T5 alone.**
1. From the recordings behind Gruntman 2019's Figure 4: for each cell, the peak response to a dark bar 9 degrees wide flashed for 160 ms, at the position where that peak is largest, divided by the peak response to the same bar stepping in the preferred direction,
   160 ms a step. `rho` is the median over the cells that have both. The peak is the authors' own measured peak if their tables hold it, else the largest value of the mean trace less its mean before the stimulus. Fewer than 8 such cells: the round stops.
2. The same two stimuli on the model's own 1 degree grid, as displayed: a bar 9 by 20.25 degrees, from the background (0.5) to dark (0); the flash 160 ms; the moving bar in 9 steps of 2.25 degrees, 160 ms each, centred on the unit. The unit is the sum over a square of
   15 degrees (three columns), on the darkening path only, and its response is the peak of that sum.
3. `g` is the number in [0, 1] at which the model's flash is `rho` times its moving bar. If no `g` in [0, 1] does it, the answer is NOT FITTED and nothing further is read.

Reported beside it, and not used: `g` with a square of 10 and of 20 degrees, with a 4.5 degree bar, and with 40 ms steps.

**The run.** The right per-cell population at Ache's position (azimuth 50, elevation 11), as Parts 102, 122 and 138. L's scale is set again by Part 44's rule (the r/v 40 ms loom's peak is Ache's C2); every other constant is unchanged. The stimuli: Part 122's six discs that
pop on; Part 102's four looms; for each loom the luminance-matched darkening of Klapoetke et al. (a still disc of D = 60 degrees at the loom's place, whose intensity is `((D^2 - d^2) Ibg + d^2 Ifg) / D^2` with `d` the loom's diameter, at most D); and the r/v 40 ms loom backwards.

**The readings.**
1. **S3B.** BASE's LPLC2 share (Part 122's measure) at 5, 10, 20, 30, 60 and 90 degrees against the fly's.
   **AS THE FLY'S**: within 0.5 mV (Part 138's line) at five sizes or more. Else **IT ANSWERS, BUT NOT AS THE FLY'S**: the largest share is at least 0.3 mV (Part 122's line). Else **STILL BLIND**.
2. **The slow darkening.** **SILENT**: L's peak on the darkening is at most a tenth of its peak on the same loom, at every r/v. Else **IT ANSWERS A DARKENING THE FLY'S LPLC2 DOES NOT**.
3. **The looms.** **THEY HOLD**: BASE's Giant Fiber peak time moves by at most 5 ms at every r/v (the floor of Part 44's margin). Else **THEY MOVE**.

**SUPPORTED** only if the three are AS THE FLY'S, SILENT and THEY HOLD. Any other set is said as it comes out. In every case the term stays in its own module and is off unless asked for: the shared model, the fly pages and the default population do not change.

**Reported, not read:** DIV, SUB and NONE's shares; each control peak; L's peak on the loom run backwards over its peak on the loom.

**Predictions.**

| | Prediction | Confidence |
|---|---|---|
| O1 | `rho` is between 0.4 and 1.0 | 75 |
| O2 | a `g` in [0, 1] exists | 90 |
| O3 | `g` is 0.2 or less | 75 |
| O4 | reading 1 is IT ANSWERS, BUT NOT AS THE FLY'S | 85 |
| O5 | at 20 degrees the model's share is more than 0.5 mV below the fly's | 85 |
| O6 | at 90 degrees it is more than 0.5 mV above | 60 |
| O7 | reading 2 is IT ANSWERS A DARKENING | 75 |
| O8 | reading 3 is THEY HOLD | 65 |
| O9 | SUPPORTED | 3 |

The reasoning, by hand: the cell squares its summed drive, so a small disc gives far less than a large one, where the fly's share is nearly level from 20 to 90 degrees; and the detector's filters (0.25 s and 0.05 s) are slow enough that a darkening over about 150 ms is not
much weaker than a sudden one. So I expect the calibrated flash response to end the blindness and not to give the fly's answer. A NO here is worth having: it would say that the missing part is not T5's flash response alone, and would name which of the three it fails.

**What it could not say.** That the fly's LPLC2 works this way; that `g` is right for T4, or for bright discs; anything about LC4's own response to a disc that pops on, which the model also lacks (Part 137).

**Data.** The recordings stay outside the repository (CC BY-NC); `rho`, the count of cells, the per-cell ratios and the files' checksums go in, with the citation.
