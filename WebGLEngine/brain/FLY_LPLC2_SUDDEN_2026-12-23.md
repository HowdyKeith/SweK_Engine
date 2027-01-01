# LPLC2 and a disc that pops on: a term for the sudden change that levels off with size (2026-12-23)

Keith, 2026-12-23: "lets start rounds 1 and 2, and also do 4 and then 5". This is round 4, the backlog item `fly-lplc2-pop-on-blind`, after `brain/FLY_LPLC2_ONSET_2026-12-22.md` (NOT SUPPORTED: a term that adds up darkness answers a slow darkening, grows with size and moves the looms).

## 1. REGISTERED (before any code, and before Klapoetke's size curve is looked at)

**Where such a signal could come from.** The strongest optic-lobe input to the LC4 and LPLC2 cells is T2 (46,366 synapses, `brain/FLY_VISUAL_INPUTS_WIP.md`), and the model has nothing for it. T2 answers a small dark or bright flash without motion, with a response that decays, and gives almost nothing to a
wide grating (Keles et al. 2020, Cell Reports 30:2115, their Figure 4). So the term here is one for sudden change, not for T5.

**A correction to the last round.** It ran the slow darkening at the looms' own r/v of 10 to 80 ms. The darkening the fly's LPLC2 ignored was a slow one: in Klapoetke et al. 2017's single cells "all dark and bright motion stimuli used constant edge velocity (10 deg/s)" (Extended Data Figure 4), so the disc darkens over
2.75 s. Their Figure 2e gives the population's silence without naming a speed. So the last round's reading 2 asked more than that source shows. Its verdict does not change: readings 1 and 3 failed by themselves.

**The term.** At each pixel `p` is the darkening the model's own high-pass filter (0.25 s) holds, as a share of a full step from background to black: 1 just after a black disc appears, then falling. `q = max(0, p - 0.25) / 0.75`. The threshold 0.25 is set here from the slow darkening by hand: at 10 deg/s the disc's light
falls fastest at the end, by 0.67 of the full step a second, which the filter turns into at most 0.17. **So silence on that stimulus is built in, not a finding.** Two ways of levelling off, both run:
- **CELL**: each LPLC2 cell takes the area of `q` inside 30 degrees of its centre (Klapoetke's 60 degree field), as the diameter `d` of a disc of that area, and answers `H(d) = d^n / (d^n + K^n)`. The term is the mean of `H` over the counted cells.
- **POOL**: one `H` of the area of `q` over the whole field of the counted cells (within 30 degrees of any of them).

L becomes `s M + A N`: `M` the population as it is, `N` the term, `s` set again by Part 44's rule on the sum (the r/v 40 ms loom's peak is Ache's C2). LC4 and every other constant are unchanged.

**What is fitted, and to what.**
1. `K` and `n` (n from 1 to 6) from Klapoetke's Extended Data Figure 4h, the open circles: single LPLC2 cells' calcium response while a disc that has just appeared is held, against its diameter. I have read the legend, not looked at the figure. The points are read from the image, scaled by a free height, and fitted by least squares.
   Usable: at least 4 sizes, and the largest at least a tenth of the largest response to expansion in the same panel.
2. `A` from ONE of S3B's six sizes, 30 degrees, for each form. The other five are the test. (The last round fitted nothing to S3B; no other source gives this height in mV.)

**If the figure cannot be read or is not usable**, then `K`, `n` and `A` are all fitted to S3B, reading 1 tests nothing, and the round can only say whether a term with the fly's size curve leaves the looms put: POSSIBLE or NOT POSSIBLE, never SUPPORTED.

**The run.** The right per-cell population at Ache's position, as before: six discs that pop on; four looms and their darkenings; a loom at 10 deg/s of edge speed from 5 to 60 degrees and its darkening; the r/v 40 ms loom backwards.

**The readings, for each form.**
1. **S3B**: BASE's share within 0.5 mV of the fly's at five sizes of six or more (30 degrees is one of them, by the fit): AS THE FLY'S. Else NOT AS THE FLY'S.
2. **The slow darkening** at 10 deg/s: L's peak at most a tenth of its peak on the same loom: SILENT. Else IT ANSWERS.
3. **The looms**: BASE's Giant Fiber peak time moves by at most 5 ms at every r/v: THEY HOLD. Else THEY MOVE.

**SUPPORTED** for a form if all three hold. Two forms are two chances, and the result says so. In every case the term stays in its own module, off unless asked for.

**Reported, not read:** the last round's reading 2 (the darkenings at r/v 10 to 80 ms, line 0.10); the backwards loom; the other forms' shares; the Giant Fiber's peak heights.

**Seen before this was written:** S3B's numbers, and the last round's results. By hand, for a disc in the middle of the field: a term that levels off with an area near 300 square degrees would give S3B's shape. I did not choose any number from that.

**Predictions.**

| | Prediction | Confidence |
|---|---|---|
| D1 | the figure gives a usable curve | 45 |
| D2 | if so, K is between 8 and 25 degrees | 65 |
| D3 | reading 2 is SILENT for both (built in) | 97 |
| D4 | reading 3: THEY HOLD for CELL | 50 |
| D5 | reading 3: THEY HOLD for POOL | 55 |
| D6 | reading 1: AS THE FLY'S for CELL | 25 |
| D7 | reading 1: AS THE FLY'S for POOL | 45 |
| D8 | the darkening at r/v 10 ms is answered (over a tenth) by both | 90 |
| D9 | SUPPORTED for one form or both | 20 |

CELL should rise too steeply from 20 to 90 degrees: a larger disc reaches more cells. The looms are in doubt because the term is on during a loom too; it is nearly level once the disc passes 20 degrees, and a level addition does not move a peak.

**What it could not say:** that T2 is the cell; that 0.25 is the fly's threshold; how LPLC2 answers a darkening of a tenth of a second, which I found no measurement of.

**Data.** The figure stays outside the repository; the values read from it go in, with the citation (doi 10.1038/nature24626).

## 2. ADDENDUM (2026-12-23, after the figure was read and before any code): NOT USABLE, AND WHAT THAT SAYS

`brain/klapoetke2017ED4h.json`. A disc that has just appeared gives a single LPLC2 cell 2.1, 5.0, 2.1 and 0.7 percent of its response to a growing disc, at 5, 20, 40 and 60 degrees; the largest response in the panel is 83 percent. The largest ratio is 0.06, under the registered tenth. **So the size curve is not
usable, D1 is wrong (45, and I would have needed it), and the round takes its second branch:** `K`, `n` and `A` are fitted to S3B by least squares, reading 1 tests nothing, and the most it can say is POSSIBLE.

A form is **POSSIBLE** if its fit is within 0.5 mV at five sizes or more, the slow darkening is SILENT and the looms HOLD. Else **NOT POSSIBLE**, naming what failed.

**What the figure itself says, and I had not expected.** By LPLC2's own calcium a disc that pops on is nearly as good as nothing, like the slow darkening beside it (about 3 percent, Extended Data Figure 4b). The model's LPLC2 gives nothing to it too. The case for a missing pop-on response in LPLC2 rests on S3B alone, which is
a voltage in the Giant Fiber with LPLC2 silenced, not a recording of LPLC2. The two can both be right (calcium in the axon can miss a small depolarization; the Giant Fiber sums many cells), but the gap is weaker than the backlog item says.

## 3. RESULT (run once, committed unread at `c831979e8`, read once, 2026-12-23): NOT POSSIBLE, FOR BOTH FORMS

| | CELL | POOL |
|---|---|---|
| fit to S3B (no test) | K 10 degrees, n 6, A 1.50 mV; 5 of 6 sizes within 0.5 mV | K 16.25 degrees, n 6, A 1.11 mV; 6 of 6 |
| the 10 degrees/s darkening over its loom (line 0.1) | 0.000: SILENT, by construction | 0.000: SILENT, by construction |
| the Giant Fiber's peak moves, r/v 10 / 20 / 40 / 80 ms (line 5 ms) | 9 / 12 / 12 / 16 ms later: THEY MOVE | 0 / 2 / 3 / **8** ms later: THEY MOVE |
| the form | NOT POSSIBLE | NOT POSSIBLE |

**In plain words.** A signal for sudden darkening that levels off with size can be given the fly's sizes and does ignore a slow darkening. But it is still on, and still growing, late in a loom, so it delays the Giant Fiber's peak. POOL misses the line at one speed of four only, by 3 ms; the line stays where it was registered.

**Reported, not read.** The darkenings at r/v 10 to 80 ms give 0.63 to 0.68 (CELL) and 0.65 to 0.78 (POOL) of the loom's L: a darkening within about a second and a half still counts as sudden for this term. I found no measurement of what the fly does there. The backwards loom gives 0.000. The peak's height rises at the fastest loom from
2.05 to 3.02 mV (CELL) and 2.80 mV (POOL). `n` ended at its upper limit of 6 in both fits.

**Predictions:** D1 wrong (45). D2 not asked. D3 right. D4 wrong (50). D5 wrong (55). D6 and D7 no test. D8 right (90). D9 (20 that it would be SUPPORTED): it was not.

**Where this leaves the gap.** Two terms tried, neither works. And section 2 weakens the reason for a third: LPLC2's own calcium hardly answers a disc that pops on, so the cells may be nearly as blind to it as the model is, and the millivolt of S3B may enter the Giant Fiber by a way that is not a response of these cells to the disc.
**I do not suggest another term** until there is a recording of LPLC2's voltage, or of the Giant Fiber's input from it, on such a disc. The model stays as it was; the term stays in its own module, off.

**Correction (2027-01-01, `brain/FLY_RETINOTOPY_RF_WIP.md` Part 208).** The reason given above for a T2 term does not hold. Of T2's 46,366 synapses on the LC4 and LPLC2 cells together, 46,156 are on LC4 and 210 on LPLC2. The round's results stand as they were measured.
