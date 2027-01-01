# Fly: where LC4 and LPLC2 look (retinotopy from the data) and what they respond to (published behaviour) (2026-11-15; read-only)

Sequel to `brain/FLY_VISUAL_INPUTS_WIP.md`. Data: Neuprint `male-cns:v1.0` (fixed release), CC-BY-4.0 as the server declares it. The token stayed in the environment's proxy. Files: `vendor/male-cns/giant-fiber-visual-retinotopy.json` (made by `tools/maleCnsRetinotopy.py`, read-only, not gated), 68 kB, one record per cell.

## Part 1. Position, from the data

**What the data carries.** The lobula (LO), lobula plate (LOP) and medulla are annotated with a column lattice: ROIs named `LO_R_col_x_y`, `LOP_L_col_x_y`, and so on, and every neuron's `roiInfo` gives its synapse counts per column. For each of the 311 LC4 and LPLC2 cells that synapse onto a Giant Fiber the file holds the centroid, RMS radius and column count of its postsynaptic sites in the lobula (and, for the 185 LPLC2 cells, in the lobula plate), **in lattice units**.

**The lattice is a real retinotopic frame (checked):**
* For LPLC2, the lobula centroid and the lobula-plate centroid of the same cell agree almost exactly: correlation 1.00 on both axes over 185 cells, median offset 0.8 columns. Two different neuropils, one coordinate frame.
* The 311 cells' centroids cover the whole lattice (x 4 to 36, y 3.5 to 36), the same on both sides.
* **Each lattice column is sampled by about 4 cells of each type** (median 4, 10th percentile 2, maximum 8 to 9), on both the right and the left, in LC4 (55 right cells, 71 left) and LPLC2 (91 right, 94 left): a dense, even tiling with fourfold overlap.

**Field size, in lattice units (RMS radius of the postsynaptic footprint):** LC4 2.3 (major axis 2.3, minor 1.4; 52 to 63 columns); LPLC2 in the lobula 2.2 (33 to 36 columns), in the lobula plate 3.4 (59 to 65 columns). These are dendritic footprints, not measured receptive fields.

**LPLC2's four lobula-plate sub-fields, measured per synapse (61 cells: 31 right, 30 left).** Each synapse carries its LOP layer and its column, so the centroid of the postsynaptic sites in layers 1 to 4 can be taken as an offset from the cell's own centroid. Mean offsets in lattice units (x, y), right cells then left cells:

| layer | right (31 cells) | left (27 to 30 cells) |
|---|---|---|
| 1 | (-1.38, +1.37) | (-1.28, +1.30) |
| 2 | (+0.96, -1.26) | (+0.79, -1.33) |
| 3 | (+1.48, +1.43) | (+1.10, +1.19) |
| 4 | (-1.75, -1.61) | (-1.43, -1.37) |

* **Layers 1 and 2 are opposite (cosine -0.99 right, -0.97 left), layers 3 and 4 are opposite (-1.00, -1.00), and the two axes are perpendicular (cosines between -0.29 and +0.23, mostly under 0.1).** In the lattice's own (x, y) axes the two axes run along the diagonals. Per layer, 90 to 100% of cells point within 60 degrees of the mean (one layer at 75% in the first 24-cell sample).
* Sub-field RMS radii 2.2 to 3.1 lattice units; offsets from the centre 1.6 to 2.4.
* This is the geometry the published description of LPLC2 predicts (below), seen in the data without being put in: four sub-fields in four layers, displaced from the cell's centre in four directions that form two opposite pairs at a right angle.

**What is NOT derived here:** (a) lattice units to degrees of visual angle (no eye calibration of the lattice was found or derived; if one lattice step is about one ommatidium and an ommatidium is about 5 degrees, a figure from memory that was NOT verified here, the LPLC2 lobula footprint would have an RMS radius near 11 degrees, but nothing in this note rests on that); (b) which axis of the lattice is azimuth and which is elevation, and which end is front or up (the diagonals' physical meaning); (c) whether the lattice is mirrored in visual space between the two sides (the same lattice offsets appear on both sides, which says the lattice is indexed the same way, not what that means in space); (d) which layer prefers which direction of motion (the papers' figure legends carry it; see Part 2 and NOT CHECKED). What Part 2 does add: the paper puts the motion axes at 45 degrees to the horizontal, which matches the diagonal axes found in the data.

## Part 2. What they respond to: published behaviour, READ FROM THE PRIMARY PAPERS (2026-11-15)

Keith supplied the full texts, so the earlier search-summary version of this section is replaced. Read: **Klapoetke et al. 2017**, "Ultra-selective looming detection from radial motion opponency", Nature 551:237 to 241 (HHMI author manuscript, 32 pages: text, methods, Extended Data 1 to 6 legends; the main-figure pages and Extended Data 7 to 10 were not read); **Ache et al. 2019**, "Neural basis for looming size and velocity encoding in the Drosophila giant fiber escape pathway", Current Biology 29:1073 to 1081, doi 10.1016/j.cub.2019.01.079 (the full paper and the STAR Methods, pages 1 to 15 of the 19; the supplement's figures were not read); and, for context, **Morimoto et al. 2020** (eLife 9:e57685, about LC6, not LC4 or LPLC2: used only for the stimulus convention and the eye-map idea). Two PubMed records (31691093, a review of fly motion-direction computation; 28029094, Wu et al. 2016 on the LC types) were supplied as citations only.

**LPLC2 (Klapoetke 2017).**
* About **80 LPLC2 cells** in a population ("a population of ~80 visual projection neurons"), dendrites in the lobula plate, axons onto the lateral dendrite of the Giant Fiber; optogenetic LPLC2 activation depolarises the Giant Fiber rapidly (direct excitatory input), and blocking LPLC2 output reduces the looming jump escape.
* **Anatomy:** each LPLC2 cell's dendrite forms four fields, one in each of the four lobula plate layers, as a **cross of two orthogonal axes with opposite layers' branches opposite each other**; "the direction of maximum outward dendritic spread in each layer is aligned with the directional preference of the T4 and T5 cells terminating in that layer". Cells vary in detail (some bifurcate in the lobula; the layer-3 branches of some cells are much smaller than layer 4).
* **Receptive field:** mapped on a **5 degree grid** with local disk expansions (5 to 20 degrees at 10 degrees/s); neighbouring cells tile visual space with overlap; "**60 degrees as the upper bound for an individual LPLC2's receptive field size**" (it is the D = 60 used in the luminance-matched control equation; dashed circle in Extended Data 4). The responses of the axon-terminal population start within the **first 5 degrees of expansion** (Extended Data 3c to e), and the population peak for 2.5 to 10 degrees/s edge speeds is at disk diameters of roughly 35 to 50 degrees (Extended Data 3e, read off the plot).
* **Tuning:** strong response to **dark looming** (outward dark-edge motion), weak to bright looming, none to receding (contracting) looming, to luminance-matched darkening without motion, or to wide-field translation; population speed tuning is broad from 2.5 up to about 100 degrees/s edge speed and falls at 200 degrees/s (Extended Data 3d). A 10 degree bar expanding gives a uniform response to outward motion at every orientation; a 60 degree bar gives a four-leaf (clover) orientation tuning aligned to the cardinal directions.
* **Mechanism (radial motion opponency):** each arm is excited by outward motion in its layer's direction (the T4/T5 input; T4/T5 are tuned to a broad range of about 90 degrees) and is **inhibited by inward motion** (shown with combined outward and inward stimuli; lobula plate intrinsic cells, tested with LPi4-3, provide directionally selective inhibition); the integration across arms is **nonlinear**: expansion along two arms gives more than the sum of the two arms alone. Wide stimuli reduce the response through motion at the periphery of the field.
* **Directions:** the four cardinal directions measured from LPLC2 cells lie "consistently at **45 degrees offset from the horizontal**" on the stimulus screen; for the layer-4 interneuron LPi4-3 the measured preferred direction was 315 degrees and the null 135 degrees (in the paper's screen convention, which is not defined in the pages read). **This agrees with Part 1:** the two motion axes run along the diagonals of the lattice's own (x, y) axes, so the lattice's x and y are aligned with horizontal and vertical in visual space (up to sign and swap), an inference this note makes and the paper does not.
* **Stimulus geometry in those experiments:** right eye only, 90 degrees of azimuth and elevation coverage; axon-terminal population looming centred at 35 degrees azimuth and 0 elevation; the eye's equator 55 degrees below horizontal (head pitch); r/v looming as in Ache 2019 (below).

**LC4 and the Giant Fiber (Ache 2019).**
* **Synapses (EM, right hemisphere of the FAFB volume):** **55 LC4 and 108 LPLC2 cells** synapse directly onto the Giant Fiber, exclusively on its lateral dendrite, **2,442 LC4 and 1,366 LPLC2 synapses**; LPLC2 synapses lie more distal on that dendrite, LC4 more proximal; only six other visual projection neurons touch the Giant Fiber (1, 3, 4, 6 and 8 synapses); **LPLC2 and LC4 are 99.4% of its direct optic-lobe input**; more than 175 LPLC2-to-LC4 synapses were seen.
* **Cross-check with the male-CNS data of this repository (same questions, different volume):** the right Giant Fiber has **55 LC4 cells (the same 55)**, 2,580 synapses (paper 2,442), 91 LPLC2 cells (paper 108), 2,220 synapses (paper 1,366); the left Giant Fiber 71 LC4 cells (3,782 synapses) and 94 LPLC2 (2,642); the five other visual projection types total 28 synapses, so LC4 and LPLC2 are **99.75%** of the visual projection input (paper 99.4%); LPLC2 onto the LC4 cells that feed the same Giant Fiber is 1,535 synapses (right) and 1,367 (left), far above the paper's lower bound of 175 (which came from a partial reconstruction). Two independent connectomes agree on the structure; the male-CNS counts of LPLC2 synapses are higher than the FAFB ones.
* **Coding:** LC4 is a **velocity (rho-like) encoder** and LPLC2 a **size (eta-like) encoder**. Silencing LPLC2 leaves a Giant Fiber response proportional to angular velocity (a line through the origin, R^2 = 0.66 pooled) and silencing LC4 leaves a size-tuned, non-monotonic response; summed with the right weights they reproduce the control response (R^2 = 0.93 plus or minus 0.03 over r/v; weights 1.1 for LPLC2 and 1.5 for LC4 in the first fit).
* **THE MODEL, with its constants (STAR Methods, "GF Model"):** the Giant Fiber's membrane potential is a weighted sum of four components of the looming disk's angular size theta(t) in degrees (a disk of radius r approaching at speed v: theta = 2 atan(r/(v t)), t < 0 before contact; r/v is the half size to speed ratio, tested at 10, 20, 40 and 80 ms, disk expanding from 10 to 90 degrees, centred at 11 degrees elevation and 50 degrees azimuth):

| component | form | constants |
|---|---|---|
| LC4 (rho, velocity) | V_LC4 = C1 x dtheta/dt(t - d1) | C1 = 0.0002567 (mV per degree/s), d1 = 0.019 s |
| LPLC2 (eta, size) | V_LPLC2 = C2 exp( -(ln theta(t - d2) - ln C3)^2 / (2 C4^2) ) | C2 = 1.7, C3 = 42 (degrees: the size at which it peaks), C4 = 0.52, d2 = 0.019 s |
| inhibition 1 (tonic, size) | V_i1 = C5 + C6 / (1 + exp(-(theta(t - d3) - C7) / C8)) | C5 = -0.53, C6 = 0.59, C7 = 66, C8 = -11, d3 = 0.0375 s |
| inhibition 2 (LC4-dependent) | V_i2 = C9 exp( -(theta(t - d4) - C10)^2 / (2 C11^2) ) | C9 = -0.52, C10 = 26, C11 = 7.8, d4 = 0.011 s |
| sum | V_GF = W_LPLC2 V_LPLC2 + W_LC4 V_LC4 + W_i1 V_i1 + W_i2 V_i2, smoothed over 2.5 ms | W_LPLC2 = 1.45, W_LC4 = 1.62, W_i1 = 2.27, W_i2 = 1 |

  The model peaks at a consistent angular size (42 degrees for the size term), so the Giant Fiber's peak time relative to contact is linear in r/v with a steeper slope for the size term than for the velocity term; both terms together fit the control peak times (Figure 4B) and the Giant Fiber time course (Figure 4C, R^2 0.78 to 0.86 across r/v). The paper deposits the model code in ModelDB (Yale SenseLab model 230400). The two inhibitory components do not come from LC4 or LPLC2 (the first) or only partly (the second); their source cells are not identified.
* **No receptive-field size, position or shape for LC4 was found in the pages read** (LC4's description is in Wu et al. 2016, which was supplied only as a citation record).

## Part 3. The figure pages, read (2026-11-15): what they add

Read in full now: all of Klapoetke's main figures (1 to 5) and Extended Data 1 to 10, and Ache's supplementary figures S1 to S4.

* **The layer-to-direction assignment (Klapoetke Figure 1d,f legend and Figure 5j):** lobula plate **layer 1 prefers front-to-back (FTB), layer 2 back-to-front (BTF), layer 3 up, layer 4 down**; "lateral (L) in the LP corresponds to frontal in the visual field, dorsal (D) to upwards". Each LPLC2 arm extends along its layer's preferred direction. **Joined to the measured offsets of Part 1** (layer 1 toward (-,+), layer 2 toward (+,-), layer 3 toward (+,+), layer 4 toward (-,-) in the lattice's own x and y, the same on both sides): in the lattice, **toward the back is (-1,+1), toward the front (+1,-1), up (+1,+1), down (-1,-1)**, all up to the 45 degree rotation the paper reports (the cardinal axes it measured lie at 45 degrees to the screen horizontal, so these four names are nominal and the real axes are the diagonals of the screen as well as of the lattice). Whether the lattice x axis is closer to the horizontal or to the vertical of the screen, and the handedness on each side, are NOT resolved by this: the paper's layer 4 value (preferred 315 degrees, null 135, in a screen convention not defined in the pages) does not fix it.
* **Position selectivity (Extended Data 10b,c):** a disk expanding from 60 to 80 degrees centred more than 5 degrees from a cell's receptive-field centre gives a small response (raw peaks mostly under 20 against 40 to 120 for centred 5 to 20 degree expansions, paired test p under 0.0001, n = 40 neurons); the response falls to near zero beyond about 30 degrees of offset. An LPLC2 cell is a local looming detector with a sharp centre, much narrower than its 60 degree field bound.
* **Single-cell speed tuning (Extended Data 10d,e, read off the plot):** the peak response grows slowly with r/v: about 45% of the maximum at r/v = 10 ms, 70% at 40, 85% at 80, 95% at 160, 100% at 320 ms. The population (Figure 2e) rises from about 30% at r/v = 10 ms to about 80% from 40 ms on for dark looms, bright looms about 25 to 30% at the slow end.
* **Receptive-field mapping (Figure 3b to d):** neighbouring cells' fields at 50% contours span roughly 20 to 50 degrees azimuth and -10 to +10 elevation in the imaged patch, overlapping; dashed circle 60 degrees in every stimulus diagram.
* **Radial opponency in numbers (Figure 4):** outward cross-motion 100%, the same cross with inward motion about 0%, an outward and an inward arm together about 45%; for bars, 10 degrees about 30%, 20 degrees about 45%, 40 degrees about 25%, 60 degrees about 5% of the looming response (peak ΔF/F, read off the plots): the response falls for wide bars because motion at the field's periphery recruits inhibition (the inhibitory surround is broader than the excitatory field, Figure 5k).
* **Inhibition (Figure 5, Extended Data 6 to 9):** LPi4-3 (lobula plate layers 3 and 4, input from T5d and T4d, directionally selective with preferred 315 and null 135 degrees) depolarised optogenetically reduces LPLC2 responses to weak stimuli (a 10 degree bar) but not to full looming; the controls are clean (Extended Data 8).
* **Ache supplement:** Figure S3B: for disks that appear instantly, the Giant Fiber's peak depolarisation grows with size (about 1.3 mV at 5 degrees to 5 mV at 90 in control), LC4 silencing abolishes this "pop-on" almost completely and LPLC2 silencing reduces it above 20 degrees; Figure S3C: the tonic hyperpolarisation is about 0 to +0.1 mV up to 30 degrees and about -0.55 mV at 90 (exponential fit, R^2 = 0.99). Figure S4B: the best weights are W_LPLC2 = 1.45 and W_LC4 = 1.62 (the optimum on a 100 by 100 grid), and the R^2 curve over W_LPLC2 is broad (peak about 0.8 for r/v 10 to 80). Figure S1: silencing LPLC2 lowers takeoff for TNT at all r/v (p under 0.04) and for Kir only at r/v = 80 (the Kir control flies had unusually low takeoff).
* **A tension in the published model constants (found while implementing it):** V_i1 is about -0.47 mV at 90 degrees, consistent with the measured -0.55; the printed weight W_i1 = 2.27 would make the modelled tonic hyperpolarisation about -1.07 mV, twice that. Implemented as printed; the header of `brain/flyGfLoomModel.mjs` records it; the original ModelDB code would settle it.

### The model as code

`brain/flyGfLoomModel.mjs` (pure) with its gate `brain/flyGfLoomModel-selfcheck.mjs` (about 2 s): the four components, the sum, the smoothing, the looming and constant-velocity stimuli, peak times. The gate checks every constant against the paper, the stimulus geometry (theta = 90 degrees at t = -r/v, 42 at -r/v / tan 21; the angular velocity against a finite difference), LC4's linearity, LPLC2's peak (C2 at 42 degrees), symmetry and width in ln theta, the sigmoid's three anchor values, the delays, the weighted sum and silencing, and the Figure 4B logic: pure size input peaks at -r/v / tan(21) + d2 and pure velocity input at -r/v + d1 (less the half smoothing window), the size input's slope against r/v (-2.605) steeper than the velocity input's (-1), and **the full model's peak between the two predictions at r/v 10, 20, 40, 80 ms (-2, -30, -81, -184 ms of contact), close to the size prediction at the slow end, which is what the weights give**. 44 mutants: 41 red, 3 equivalent and argued, one real survivor closed (the Gaussian's width). NOT compared with the paper's plotted traces or the ModelDB code.

## What a model can take from this today

* **Position:** every LC4 and LPLC2 cell has a lattice position and footprint; the two populations tile the lattice about fourfold; a stimulus given in lattice coordinates maps onto the cells with no assumption about angles. The paper's 60 degree upper bound on an LPLC2 receptive field and the footprints here (about 7 to 14 columns across) are compatible with a scale of roughly 4 to 9 degrees per column, which brackets the ommatidial spacing of about 5 degrees (from memory, not verified) but is not a calibration.
* **LPLC2 as four displaced subunits** (centre plus four sub-fields at the measured offsets, 1.6 to 2.4 lattice units, in two opposite pairs at right angles) with the published rule: excited by outward motion along each arm's direction, inhibited by inward motion, nonlinearly summed. The layer-to-direction assignment is still open (see NOT CHECKED).
* **The Giant Fiber as the published sum** of an LPLC2 size term and an LC4 velocity term plus two inhibitory terms, with every constant above. This is a fitted description of the Giant Fiber's input in the paper's stimulus regime (one looming centre, 90 degree range), not a mechanism of the cells.

## NOT CHECKED

* LC4's receptive field and tuning (not in Klapoetke or Ache; Wu et al. 2016, eLife 5:e21022, PMC5293491, describes the 22 LC types and is the source; supplied only as a citation record).
* The lattice's calibration to visual angle (only a compatibility range) and which lattice axis is closer to azimuth (see Part 3); the left-right handedness.
* Klapoetke's Supplementary Videos and Supplementary Tables, and the main-text claims about Figure 5k's receptive-field images (the pixel data); the values quoted from plots in Part 3 are read off the figures, not tabulated, and are approximate.
* The original MATLAB model (ModelDB, Yale SenseLab 230400) and the W_i1 tension; whether the model carries to other loom positions (it has no spatial term: the Giant Fiber was recorded for a disk centred at 11 degrees elevation and 50 degrees azimuth).
* Layer sub-field offsets for all 185 LPLC2 cells (measured for 61); proofreading status; the sources of the two inhibitory components.

## Part 4. Klapoetke et al. 2017's stimulus definitions, read from the text (2026-11-26)

Read: the HHMI author manuscript, https://pmc.ncbi.nlm.nih.gov/articles/PMC7457385 (PubMed 29120418, doi 10.1038/nature24626): the Results, the Figure 3 and 4 legends, and the Methods ("Visual stimulation", "Directional tuning", "Calculation of fluorescence", "Statistics"). Quoted where the text gives the value; everything else is ONLY in the figure images and is marked as this round's assumption below.

**From the text (quoted):**
* Bars: "Bar stimuli have 10° fixed width and 20°/s edge speed unless otherwise specified" (Figure 4 legend). Figure 3e,f: "Directional tuning with 10° (e) or 60° (f) 1D bar expansion".
* The cross: "LPLC2 neurons responded to the outward motion of expanding bars in a cross formation and did not respond to inward bar motion (Fig. 4a,b)"; "Single-cell cross stimuli contained a static 10° square at the receptive field center throughout the entire stimulus duration" (Methods).
* Single arms and two arms: "Outward edge motion along single arms generated detectable, but small responses (Fig. 4c i,ii,d), whereas expansion along two arms (Fig. 4c iii) produced responses greater than the summed responses to motion along two individual arms (Fig. 4d and Extended Data Fig. 5a,b)".
* Inhibition: "We combined outward motion along one cardinal axis with inward motion along the orthogonal axis" (Figure 4c v).
* Orientation: "The measured cardinal axis directions (consistently at 45° offset from the horizontal) were used to orient single-cell visual stimuli"; directional tuning by "symmetric bar expansions (edge speed 20°/s) centered on each neuron's receptive field, rotating the axis in 15° increments". Figure 4e,f: "Effects of bar width on expansion between cardinal axes".
* Contrast and timing: background 50 %, foreground dark 0 % or bright 100 %; "All stimuli included a 2 second pre- and post-motion holding window"; the right eye only, 180 Hz, a coverage of 90°.
* The reference: single axons were normalized "by the peak response of the axon to a dark disc expansion" (5° to 60° at 10°/s); a peak is "a 300 ms window around the maximum fluorescence response". n = 10 neurons, N = 7 flies.

**Only in the figure images (not quotable, so NOT used as numbers):** the length the arms reach, the wide bar's width in Figure 4e,f, every response percentage (the values in Part 2 were read off the plots and are not a test), and the sizes of the nonlinear-summation effect.

**Correction to Part 2:** its "one outward and one inward arm together about 45 %" was read off Figure 4c-d without the panel's normalization, which the text does not give; it is not used as a number anywhere below.

## Part 5. THE LPLC2 SUBUNIT ROUND, REGISTERED (2026-11-26, before its code and before any stimulus is run)

Keith, 2026-11-26: "Let's do ... item 7" -- backlog `fly-lplc2-subunit-model`.

**THE MODEL (FIXED NOW).** One LPLC2 cell on a 90 x 90 frame at 1 degree a pixel (the paper's 90 degree coverage), its receptive field centred, the frame's axes taken as the cell's cardinal axes (the paper rotates its stimuli to the cell's axes; the model is drawn in them).
* **Layer 1:** `brain/flyEmdLplc2Gf.mjs`'s motion detectors, unchanged (its `createModel` with `keepMaps`: Zhao et al. 2023's high-pass, ON/OFF rectifiers and low-pass delays, 10 ms steps), giving each frame's horizontal and vertical local motion.
* **Four subunits:** disks of radius 15 degrees centred 10 degrees from the cell's centre along +x, -x, +y and -y (two lattice units at the 5 degrees a column the code already assumes, the middle of Part 1's measured 1.6 to 2.4; 10 + 15 = 25 degrees, inside the paper's 60 degree upper bound). Each subunit's drive is the motion OUTWARD along its own axis summed over its disk, LESS the motion inward along it (the published opponency: one weight for both signs).
* **The cell:** R(t) = [ sum of the four drives ]+ squared -- the drives summed BEFORE the rectification (so inward motion on one axis can cut what another axis gives), then squared (the published "nonlinear integration"; squaring is the simplest form that makes two arms more than the sum of each). No threshold, nothing fitted. A stimulus's response is the largest 300 ms mean of R (the paper's peak window).

**THE STIMULI (FIXED NOW; dark 0 on a 0.5 background, each with a 2 s hold before and after the motion, edges drawn with fractional coverage).** The text's values where it has them; ASSUMED where only the figure does: the arms and bars run from the centre square's edge (5 degrees) to 30 degrees from the centre (the 60 degree bound).
* S1 the outward cross (the static 10 degree centre square, four 10 degree wide arms growing at 20 degrees/s); S2 the inward cross (S1 in reverse);
* S3r, S3l one arm outward (+x alone, -x alone, the centre square kept); S4 one axis outward (+x and -x together);
* S5 S4 with the orthogonal axis's two arms moving INWARD at the same time;
* S6 wide-field translation: 10 degree dark bars every 20 degrees over the whole frame moving +x at 20 degrees/s;
* S7 the reference, a dark disc growing from 5 to 60 degrees across at 10 degrees/s edge speed; S8 the same receding;
* S9 a 10 degree wide bar expanding symmetrically along the DIAGONAL (between the cardinal axes) at 20 degrees/s; S10 the same 60 degrees wide.

**THE PREDICTIONS (registered; each passes or fails, the model is deterministic and run ONCE).**
* P1: S1 > 0 and S2 below 10 % of S1 (outward cross, not inward).
* P2: S3r > 0 and S3l > 0 (single arms "detectable"), each below S4.
* P3: S4 > S3r + S3l (two arms more than the sum of each alone).
* P4: S5 < S4 (inward motion on the orthogonal axis cuts the response).
* P5: S6 below 10 % of S1 (no response to wide-field translation).
* P6: S7 > 0 and S8 below 10 % of S7 (looming, not receding).
* P7: S10 < S9 (between the cardinal axes a 60 degree bar is below a 10 degree bar).

**THE VERDICT.** SUPPORTED iff all seven hold; otherwise NOT SUPPORTED, naming each failure. Reported beside it, not in the verdict: the same ten stimuli through `flyEmdLplc2Gf.mjs`'s own multiplicative cross unit (Zhao et al.), whose product of four arms gives zero for any single arm -- the case the text calls "detectable".

**EXPECTATION.** P1, P3, P5 and P6 hold by the model's construction about 85 percent each (the opponent sum cancels uniform motion; the square makes two arms more than one); P2 is the riskiest -- one arm's 15 degree disk sees the moving edge only near its centre, about 65 percent; P7 about 60 percent (a wide bar's long edges move across the subunits, inhibiting). SUPPORTED overall about 35 percent.

## Part 6. THE LPLC2 SUBUNIT ROUND, RESULT (2026-11-26; `brain/lplc2SubunitsRun.json`, run once, committed unread at `555ee3dd7`, then read ONCE)

**THE VERDICT (registered): NOT SUPPORTED (P7).** Six of the seven predictions hold; the wide-bar prediction fails, and not by a hair.

| | response, % of the outward cross S1 | holds? |
|---|---|---|
| P1 outward cross S1 / inward cross S2 | 100 / 0.0 | yes |
| P2 one arm S3r, S3l (each below S4) | 6.3, 6.2 | yes |
| P3 one axis S4 against S3r + S3l | 25.0 against 12.5 | yes |
| P4 S4 with the orthogonal axis inward (S5) | 15.1 (below 25.0) | yes |
| P5 wide-field translation S6 | 0.0 | yes |
| P6 looming disc S7 / receding S8 | 406 / 0.0 | yes |
| **P7 diagonal bar: 60 degrees wide (S10) against 10 (S9)** | **510 against 56** | **no** |

**Reported beside it (not in the verdict):** Zhao et al.'s multiplicative cross unit (`flyEmdLplc2Gf.mjs`, its own rule, a 60 degree field) on the same frames is active on 152 frames of the outward cross and 250 of the looming disc, and on NONE of the single-arm, one-axis or mixed stimuli (S3r, S3l, S4, S5: 0 frames) -- where the paper says single arms give "detectable, but small responses". The subunit model gets that part right and the product of four arms cannot.

**What it says.**
* Radial opponency summed before a squaring nonlinearity reproduces every qualitative claim the text makes about the cross: outward not inward, single arms small but there, two arms more than the sum, inward motion on the other axis subtracting, no response to translation, looming not receding.
* It does NOT reproduce the orientation tuning: a 60 degree bar expanding between the cardinal axes drives it nine times harder than a 10 degree one, where the paper shows the wide bar's response falling there (the clover of Figure 3f and Figure 4e,f). The reason is visible in the construction: a wide bar's expanding ends move diagonally outward, which has an outward component along BOTH axes in all four of these large, round, overlapping subunits, so everything it shows excites. Nothing in this model is narrow or oriented enough to tell a diagonal expansion from a radial one.
* The disc (S7) driving the cell four times the cross is not a prediction and not compared with the paper (the text normalizes single cells to the disc, so the paper's cross is below 100 % of it, which matches in direction only).

**What it does not say.** Nothing about the numbers in Figure 4 (only in the images); nothing about speed tuning or the population; a single cell drawn in its own cardinal axes, not the retinotopic population of Part 1.

**Status: round CLOSED.** The backlog entry `fly-lplc2-subunit-model` is closed; the next question (an oriented subunit) is entered as `fly-lplc2-oriented-arms`, to be registered before it is built.

## Part 7. THE ORIENTED-ARMS ROUND, REGISTERED (2026-11-26, before its code and before any stimulus is run)

Keith, 2026-11-26: "Yes, let's work through those items" -- backlog `fly-lplc2-oriented-arms`.

**WHY THIS CHANGE.** Part 6's failure is in the arms' DIRECTION tuning, not their shape: a 60 degree bar expanding along the diagonal has ends moving at 45 degrees to every arm, and each arm takes the plain x or y component of the local motion -- cos 45 = 0.71 of it -- on all four arms; the same bar along a cardinal axis drives two arms at full strength. Narrower arms would not change that (the bar's ends cross all four). Part 2 records T4/T5 as tuned over "a broad range of about 90 degrees"; read as a half maximum at 45 degrees off the preferred direction, that is a squared cosine, not a cosine.

**THE MODEL (FIXED NOW): Part 5's, with ONE change.** At each pixel the local motion m = (dh, dv) drives an arm along its outward axis u by |m| times s(cos theta), theta the angle between m and u, s(c) = c |c| (a SIGNED squared cosine: half the drive at 45 degrees, none at 90, the same inhibition mirrored for inward motion), in place of Part 5's plain component (|m| cos theta). Everything else is Part 5's: the four 15 degree disks at 10 degrees, the sum before the rectification, the square, the 300 ms peak, layer 1 unchanged.

**THE STIMULI.** Part 5's S1 to S10, unchanged, and ONE new one: **S11**, Part 5's S10 (the 60 degree wide bar, expanding symmetrically at 20 degrees/s from a half-length of 5 to 30) laid along the cell's +x axis (a cardinal axis) instead of the diagonal.

**THE PREDICTIONS (registered; the model is deterministic and run ONCE).** P1 to P7 as Part 5 wrote them, and:
* **P8 (the clover):** S11 > S10 -- the wide bar drives the cell more along a cardinal axis than between them.

**THE VERDICT.** SUPPORTED iff all eight hold; otherwise NOT SUPPORTED, naming each failure. Reported, not in the verdict: Part 5's model on S11 (whether it had the clover at all), and Zhao et al.'s unit on S11.

**EXPECTATION.** P7 and P8 are the question: four arms at half drive against two at full is a near tie by the arithmetic above, and layer 1's detectors are separable x and y, so a diagonal edge's local vector is not exactly diagonal -- P7 and P8 hold about 40 percent; P1 to P6 should still hold (the change only weakens off-axis drive) about 85 percent; SUPPORTED about 35.

## Part 8. THE ORIENTED-ARMS ROUND, RESULT (2026-11-26; `brain/lplc2OrientedRun.json`, run once, committed unread at `507de50a8`, then read ONCE)

**THE VERDICT (registered): NOT SUPPORTED (P7, P8).** P1 to P6 hold as in Part 6 (the cross results are unchanged to a tenth of a percent: they are motion along the axes, which both tunings read the same).

| | Part 5 (component) | Part 7 (signed cos^2) |
|---|---|---|
| S9, the 10 degree bar on the diagonal | 56 % of S1 | 29 % |
| S10, the 60 degree bar on the diagonal | 510 % | 255 % |
| S11, the 60 degree bar on a cardinal axis | 221.5 % (reported) | 221.5 % |
| P7 (S10 < S9) / P8 (S11 > S10) | fails / fails | fails / fails |

**Reported:** Zhao et al.'s unit is active on no frame of S11.

**What it says.**
* The squared cosine does what Part 7 said it would to the diagonal: it halves the wide bar's drive there (510 to 255 %), and leaves axis-aligned motion alone. It is not enough for the clover -- four arms at half drive still edge out two at full (255 against 221.5 %), the near tie Part 7's arithmetic named.
* The larger miss is the one both rounds share: **a 60 degree bar drives this cell 7 to 9 times harder than a 10 degree bar, in either orientation**, where the paper's wide bars give LESS (Figure 3f's clover is a fall between the axes; Part 2 records "wide stimuli reduce the response through motion at the periphery of the field"). The model has no periphery: its four subunits reach 25 degrees and nothing outside them inhibits. The direction tuning was not the missing piece; a suppressive surround is the next candidate.

**Status: round CLOSED.** Backlog `fly-lplc2-oriented-arms` is closed; the next question is entered as `fly-lplc2-wide-suppression`. The population round (`fly-lplc2-population`) waits on it: the single cell is not yet settled, which that entry required.

## Part 9. THE WIDE-SUPPRESSION ROUND, REGISTERED (2026-11-26, before its code and before any stimulus is run)

Keith, 2026-11-26: "Yes, let's work through those items" -- the LPLC2 population (`fly-lplc2-population`) was to wait until the single cell is settled, and Part 8 says it is not; this round is the step that entry's condition asks for (backlog `fly-lplc2-wide-suppression`).

**WHY THIS CHANGE.** Parts 6 and 8: a 60 degree bar drives the cell 7 to 9 times a 10 degree bar in either orientation, where the paper's wide bars give less; Part 2 records "wide stimuli reduce the response through motion at the periphery of the field". A wide bar's expanding ends reach far off the cell's axes, where none of the four subunit disks lies; a narrow bar's ends stay near the axes, inside them.

**THE MODEL (FIXED NOW): Part 7's (the signed squared cosine), with ONE change.** A **surround**: every pixel within 30 degrees of the cell's centre (the paper's 60 degree field) that lies in NONE of the four subunit disks. The cell is R = [ sum of the four drives - w x E ]+ squared, E the surround's motion energy (the sum of |m| = hypot(dh, dv) over its pixels, of any direction), **w = 1** (the surround's motion counts as much as an arm's; one weight, fixed here). Everything else is Part 7's.

**THE STIMULI AND PREDICTIONS.** Part 7's S1 to S11 and P1 to P8, unchanged, and run ONCE. Reported, not in the verdict: each stimulus's surround energy at the response's peak window, and the Part 7 model's numbers beside them.

**THE VERDICT.** SUPPORTED iff all eight hold; otherwise NOT SUPPORTED, naming each failure.

**EXPECTATION.** P7 and P8 are the question and the surround acts on both: a wide bar's off-axis ends land in it. The risk is the rest: the cross's arm tips (25 to 30 degrees) and the looming disc's edge past about 21 degrees on the diagonals also land in it, so P1 and P6 could fall, and with w = 1 the surround may silence the wide bars entirely (S10 and S11 both 0, which fails P8). P7 holds about 70 percent, P8 about 35, P1 to P6 about 70 together; SUPPORTED about 25 percent.

## Part 10. THE WIDE-SUPPRESSION ROUND, RESULT (2026-11-26; `brain/lplc2SurroundRun.json`, run once, committed unread at `202a99ab8`, then read ONCE)

**THE VERDICT (registered): NOT SUPPORTED (P7, P8).**

| | Part 7 (no surround) | Part 9 (the surround, w = 1) | surround energy at the peak window |
|---|---|---|---|
| S1 to S4, S6, S8, S9 | unchanged | unchanged, to the digit | 0 |
| S5 (one axis out, the other in) | 15.1 % of S1 | **0.0 %** | 0 at its (empty) peak |
| S7, the looming disc | 299.5 % | 299.5 % | 43 |
| S9, the 10 degree diagonal bar | 29.4 % | 29.4 % | 0 |
| S10, the 60 degree diagonal bar | 255 % | **78 %** | 217,626 |
| S11, the 60 degree cardinal bar | 221.5 % | **65.6 %** | 188,021 |

**What it says.**
* The surround does what the paper names, and only there: it cuts the two wide bars about threefold and leaves every narrow or axis-aligned stimulus as it was. It does not cut them ENOUGH: both are still above the 10 degree bar (P7), and the cardinal one is still below the diagonal one (P8, the clover). Both rounds now fail P7 and P8; the surround moved them the right way by a large factor.
* The surround's own timing is visible in the energy column: the cells peak while the bars' ends cross the disks, BEFORE the ends reach the periphery, so the suppression arrives after the response it was meant to cut. A surround that leads (or a field whose periphery a wide stimulus enters first) would be the next form -- not tried here.
* A cost: S5 fell to 0, because its inward-moving arms START in the surround (they are full at the start). P4 still holds, but by the surround, not by the orthogonal arms' inhibition Part 5 registered.

**Status: round CLOSED.** Backlog `fly-lplc2-wide-suppression` is closed. The population round still waits: the single cell misses the paper's wide-bar tuning in every form tried (component, squared cosine, a surround).

## Part 11. THE GEOMETRY CHECK, AND A CORRECTION TO PART 10 (2026-11-26; reported, not a verdict)

Backlog `fly-lplc2-geometry-sensitivity`. The three registered forms (Part 5's component, Part 7's signed cos^2, Part 9's surround) re-run on Part 7's stimuli with the arms' and bars' REACH -- assumed at 30 degrees -- at 20 and 40 degrees (`lplc2Subunits.stimulus`'s `reach`, default unchanged, two rows in its gate's section 8).

| form | reach 20 | reach 40 | S9 / S10 / S11, % of S1, both reaches |
|---|---|---|---|
| component | NOT SUPPORTED (P7, P8) | NOT SUPPORTED (P7, P8) | 56 / 510 / 222 |
| cos^2 | NOT SUPPORTED (P7, P8) | NOT SUPPORTED (P7, P8) | 29 / 255 / 222 |
| surround | NOT SUPPORTED (P7, P8) | NOT SUPPORTED (P7, P8) | 29 / 78 / 66 |

**The miss is the model, not the assumed reach:** the wide-bar responses do not move at all with the reach (the cells peak early, while the edges cross the subunits, so how far the arms run later does not reach the peak window). Only S5 moves (0 % at reach 20, 25 % at 40; 15 % at 30 in Part 6), because its inward arms START at the reach.

**CORRECTION TO PART 10.** Part 10 said the surround "acts after the peak" -- the bars' ends crossing the disks before reaching it. Its own table says otherwise: the surround energy AT the peak window is 217,626 for S10 and 188,021 for S11, not zero. The surround is active at the peak; at w = 1 the arms' drive outweighs it. **The miss is the balance between drive and surround, not timing**, so the "leading surround" the backlog entered on Part 10's word rests on a misreading and is not run. A next form needs a principled balance (for example divisive normalization by the surround rather than subtraction), chosen on a principle stated before any run -- now harder, since w = 1's outcome has been read.

## Part 12. THE SURROUND'S BALANCE, LOOKED FOR IN KLAPOETKE ET AL. 2017 (2026-11-26; backlog `fly-lplc2-surround-balance`; a reading, no round)
Read: PMC7457385, the Results on the LPi neurons and wide stimuli, the Figure 3 to 5 and Extended Data 4 to 10 legends, the Methods and the Discussion.
**The FORM is in the text, and it is Part 9's.**
* Where: wide-bar suppression "is caused by the presence of motion (in either direction) at the periphery" of the receptive field; "off-axis motion cues at each dendritic field's periphery, where excitatory directionally selective inputs are minimal, recruit inhibition". Part 9's surround is exactly that: motion energy of any direction, outside the subunit disks.
* How it combines: SUBTRACTIVE, by the paper's own optogenetics -- depolarizing the inhibitory LPi4-3 neurons left looming responses unchanged ("Neither red light alone nor LPi4-3 depolarization significantly altered LPLC2 looming responses") but "significantly reduced responses to weaker visual stimuli such as expansion of a 10° unidirectional bar". A fixed subtraction does that (it removes a weak response and barely dents a strong one); a divisive gain would cut both in proportion. The paper does not name the form; this is a reading of its result.
* Who: the LPi interneurons, directionally selective, with receptive fields "much larger" than T4/T5's, "well positioned to also supply an inhibitory surround to LPLC2 neurons in a radially opposing manner".
**The STRENGTH is not in the text.** No equation, no model, no number: "calcium imaging is not generally suited to direct measurements of inhibition". So the weight cannot be chosen on a principle from this paper, and a weight chosen now -- after Part 10's w = 1 has been read -- would be a fit.
**Status:** the entry waits on a source that states the strength (a published LPLC2 model with fitted inhibition, or a recording of the inhibition itself).

## Part 13. ZHOU ET AL. 2022 READ FOR THE INHIBITION'S STRENGTH (2026-11-27; backlog `fly-lplc2-zhou-source`; a reading, no round)
Read: Zhou, Li, Kim, Lafferty and Clark 2022, "Shallow neural networks trained to detect collisions recover features of visual loom-selective neurons", eLife 11:e72067, https://pmc.ncbi.nlm.nih.gov/articles/PMC8849349 (the full text, Methods "Models" and "Coordinate system and stimuli", Results and Discussion).
* **The form agrees with Part 9's:** their "rectified inhibition (RI)" unit is excitation minus rectified inhibition, then a ReLU ("the rectification of each inhibitory layer is motivated by the LPi neurons"); their linear-receptive-field unit sums signed weights over the four directions, then a ReLU. Subtractive, as Klapoetke's optogenetics suggest (Part 12).
* **What it adds, a structural principle:** in the trained LPLC2-like ("outward") solutions "the inhibitory component ... becomes broader as M increases and expands to extend across the entire receptive field", and the wide-bar suppression is reproduced "due to its broad inhibitory filters". **Part 9's surround covers only the field outside the four excitatory disks; theirs covers the whole 60 degree field, overlapping the excitation.** That is a difference of SHAPE that can be registered on principle, before any weight is chosen.
* **The strength is not in the text** ("no numeric ratio or magnitude"; the weight maps are figure images). The trained weights are in the authors' code, https://github.com/ClarkLabCode/LoomDetectionANN (archived swh:1:rev:864fd3d591bc9e3923189320d7197bdd0cd85448); the article names no weight file.
**Next, in order:** (1) read the repository's trained outward weights for the ratio of inhibitory to excitatory weight mass; (2) register a round with the inhibition spread over the whole field and that ratio, Part 7's stimuli and P1-P8 unchanged.

## Part 14. THE ZHOU REPOSITORY READ FOR THE STRENGTH, AND A CORRECTION TO PART 13 (2026-11-27; backlog `fly-lplc2-zhou-source`; a reading, no round)
Read: github.com/ClarkLabCode/LoomDetectionANN at commit e496e77a481cced4bc188449940ed4d94bd66a43, shallow-cloned read-only outside this tree. It is AGPL-3.0; nothing is copied here except three printed numbers and a description of the form.
* **CORRECTION TO PART 13.** Part 13 said "the trained weights are in the authors' code". **They are not.** The repository holds code, figures and movies, and no weight file: no .npy, .npz, .pt, .h5, .pkl or .mat. Its README says training writes about 300 GB, and the notebooks load the trained models from the authors' own disk (`/Volumes/Baohua/research_large_files/...`). The weight-mass ratio Part 13 planned to read cannot be read from the repository.
* **The form, from `models_core/lplc2_models.py` (`get_output_LPLC2`).** Each unit's response, per direction channel i of the four, is the intercept plus w_e·flow_i minus ReLU(w_i·flow_i + b_i). The w_i are rotated by 90 degrees per channel, like the w_e, and the result goes through a ReLU (optionally squared) and is summed over the M units. **The excitatory and inhibitory filters share the same K x K grid over the whole field**, so overlap is allowed by construction and training decides the shape. Subtractive, rectified per channel: this agrees with Parts 9, 12 and 13.
* **What the repository does give: a RANGE, not a value.** `analysis/replication.py` (Figure 10, the Klapoetke replication) prints the peak excitatory and peak inhibitory response to a looming disk. The notebook `analysis/plot_all_figures.ipynb` keeps that output for three trained M = 256 models:

  | seed | peak E | peak I | I / E |
  |---|---|---|---|
  | 156 | 0.664 | 0.438 | 0.66 |
  | 109 | 2.386 | 0.150 | 0.063 |
  | 120 | 1.214 | 0.000 | 0 |

  These are peak responses to one stimulus, each peak at its own time, not weight masses. **Across training seeds the inhibition's strength ranges from none to two thirds of the excitation.** Training to detect collisions does not fix it.
**What it means for `fly-lplc2-surround-balance`.** No published value can be carried over: Klapoetke gives the form only, and Zhou leaves the strength free. A round on the inhibition's strength would have to register a RANGE in advance (for example I/E of 0, 1/16 and 2/3 at the looming disk's peak, matching these three models) and ask which of P1-P8 hold across the range. It cannot pick one value. That is a registrable principle, and it is written into the backlog entry, not run here.

## Part 15. THE SURROUND-BALANCE RANGE ROUND, REGISTERED (2026-11-29, before its code and before any stimulus is run under its form)

Keith, 2026-11-29: "surround-balance range round next" -- backlog `fly-lplc2-surround-balance`, in the registrable form Part 14 wrote into it: the inhibition over the whole field, at a range of strengths registered in advance, asking which of P1-P8 hold across it. No weight is chosen here, and none is chosen from Parts 6-11's numbers.

**WHY THIS FORM.**
- **Shape: the WHOLE FIELD.** Zhou et al. 2022 (Part 13): in their trained LPLC2-like solutions the inhibition "expands to extend across the entire receptive field", overlapping the excitation. Their code (Part 14) puts the excitatory and inhibitory filters on one grid over the whole field.
- **Form: subtractive, motion of any direction.** Klapoetke 2017 (Part 12) and Zhou's code (Part 14) agree.
- **Strength: no source gives one value.** Zhou's three trained models span I / E = 0, 0.063 and 0.66 at the looming disk's peak (Part 14). So the strength is a RANGE, registered here, measured the way Zhou's `replication.py` measures it: the peak of the excitation and the peak of the inhibition on the looming disk, each at its own time.

**THE MODEL (FIXED NOW): Part 7's (the signed squared cosine), with the inhibition changed.**
- **Excitation.** D(t) is the four drives summed, as in Part 7.
- **Inhibition.** I(t) = w x E(t). E(t) is the motion energy (|m| = hypot(dh, dv), any direction) summed over EVERY pixel within 30 degrees of the centre (the paper's 60 degree field), the four disks INCLUDED. That is Part 9's energy on Zhou's shape. Part 9's surround left the disks out.
- **The cell:** R = [ D - I ]+ squared; the response is the largest 300 ms mean of R, as before. Layer 1, the disks, the tuning and the stimuli are all unchanged.
- **THE STRENGTH, r, set on the looming disc S7 only:**
  - w = r x max_t [D(t)]+ / max_t E(t), both maxima over S7's frames (10 ms), each at its own time.
  - So on S7 the inhibition's peak is r times the excitation's peak, which is Zhou's I / E.
  - **r is run at 0, 1/16 and 2/3**, the three values of Part 14 (0, 0.063 and 0.66, written as fractions as the backlog wrote them).
  - S7 is the calibration stimulus because it is both the paper's reference (single cells are normalized to it) and Zhou's measuring stimulus. No other stimulus is read to set w.
- **r = 0 is Part 7's model exactly.** Its result is already known (Part 8: NOT SUPPORTED, P7 and P8). It is run as a CHECK that the code reproduces `brain/lplc2OrientedRun.json`, not as a prediction. If it does not reproduce, the round is NOT WEIGHED.

**THE STIMULI AND PREDICTIONS.** Part 7's S1 to S11 and P1 to P8, unchanged, each r run ONCE.

**THE VERDICT.**
- **Per r:** SUPPORTED iff all eight hold, otherwise NOT SUPPORTED naming each failure (Part 7's `predictions7`).
- **Per prediction across the range:** HOLDS ACROSS THE RANGE, FAILS ACROSS THE RANGE, or DEPENDS ON THE STRENGTH (naming the r it holds at).
- **The bottom line:** "WHOLE-FIELD INHIBITION IN ZHOU'S RANGE: SUPPORTED AT r = <list>", or "SUPPORTED NOWHERE IN THE RANGE".

**Reported, not in the verdict:**
- each r's w;
- each stimulus's D and I over its peak window;
- Part 9's shape (the disks left out) calibrated the same way at r = 1/16 and 2/3, so that a difference between the two shapes is seen at one strength.

**EXPECTATION (written before any run; the arithmetic is from Parts 6-10's published numbers only).**
- **P8, the clover, FAILS ACROSS THE RANGE: about 85 percent.**
  - S11 is S10 turned by 45 degrees, and the whole-field energy is the same for a turned stimulus (the field is round; only layer 1's separable x and y detectors could tell them apart).
  - Part 8 put S10's drive above S11's (255 against 221.5 percent of S1).
  - So any inhibition that counts energy without direction subtracts the same from both and cannot reverse their order.
  - At a strength that silences both, S11 = S10 = 0, and P8 (strictly greater) fails too.
- **P7 (the wide bar below the narrow one):**
  - fails at 1/16, about 90 percent;
  - holds at 2/3, about 50 percent.
  - The reasoning: a 60 degree bar's ends carry about six times the 10 degree bar's energy for about three times its drive, so P7 turns once w passes about 0.4 of the drive per unit of radial energy. Where 2/3 of S7's peak lands against that is not known before the run.
- **P1 to P6 hold at 2/3: about 75 percent together.** P6 cannot fail at the peak of D: there I is at most 2/3 of D's peak, so R > 0. The risk is the cross's ratios moving.
- **The bottom line, SUPPORTED NOWHERE IN THE RANGE: about 85 percent.**

**WHAT A RESULT WOULD MEAN.**
- SUPPORTED NOWHERE with P8 failing at every r would say the clover needs direction in the inhibition, not more of it: Klapoetke's LPi neurons are directionally selective (Part 12). That would be a next form registered on that principle.
- P7 turning at 2/3 would say the wide-bar SIZE effect is a strength effect, inside the published range.

## Part 16. THE SURROUND-BALANCE RANGE ROUND, RESULT (2026-11-29; `brain/lplc2BalanceRun.json`, run once, committed unread at `bc33b651a`, then read ONCE)

**THE CHECK:** r = 0 reproduces Part 8 (`brain/lplc2OrientedRun.json`) exactly on all 12 stimuli. PASS.

**THE BOTTOM LINE (registered): WHOLE-FIELD INHIBITION IN ZHOU'S RANGE: SUPPORTED NOWHERE IN THE RANGE.**

| r (w) | verdict | S9 | S10 | S11 | S5 | S7 |
|---|---|---|---|---|---|---|
| 0 (0) | NOT SUPPORTED (P7, P8) | 29.4 % | 255.1 % | 221.5 % | 15.1 % | 299.5 % |
| 1/16 (0.0333) | NOT SUPPORTED (P7, P8) | 29.4 % | 238.3 % | 208.5 % | 13.9 % | 295.7 % |
| 2/3 (0.355) | NOT SUPPORTED (P7) | 29.3 % | 56.9 % | 62.4 % | 2.5 % | 256.1 % |

All as % of each r's own S1. S2, S6 and S8 are 0 at every r; S3r, S3l and S4 are unchanged.

**Across the range:**
- **P1 to P6 HOLD ACROSS THE RANGE.**
- **P7 FAILS ACROSS THE RANGE.**
- **P8, the clover, DEPENDS ON THE STRENGTH: it holds at r = 2/3** (S11 62.4 % against S10 56.9 %).

**Reported, not in the verdict:**
- **Part 9's shape (the disks left out), calibrated the same way,** is NOT SUPPORTED (P7, P8) at both r. S10 / S11 are 247.5 / 214.0 % at 1/16 and 180.4 / 151.4 % at 2/3. At one strength the whole field cuts the wide bars about three times harder than the ring does.
- **On the peak windows at r = 2/3,** the whole-field energy is:

  | stimulus | energy | drive | energy / drive |
  |---|---|---|---|
  | S9 | 1.66e5 | 1.66e5 | 1.0 |
  | S10 | 9.53e5 | 4.87e5 | 1.96 |
  | S11 | 8.30e5 | 4.50e5 | 1.84 |

**Against the expectations (written first):**
- **P8 fails across the range, about 85: NO.** The reasoning was wrong.
  - I said the whole-field energy is the same for S11 and for S10 turned by 45 degrees. It is not: S10 carries about 15 % more energy than S11 (9.5e5 against 8.3e5).
  - The likely cause is the one the registration named and then set aside: layer 1's x and y detectors are separable, and |m| = hypot(dh, dv) reads a diagonal edge as larger. This is not measured here.
  - At 2/3 that extra energy is enough to turn the order. **The clover at 2/3 is produced by layer 1's anisotropy, not by anything the inhibition does on principle.**
- **P7 fails at 1/16, about 90: YES.**
- **P7 holds at 2/3, about 50: NO, narrowly.**
  - The registration's arithmetic held: S10 carries about twice its drive in energy, against about once for S9. So P7 turns once w passes (4.87e5 - 1.66e5) / (9.53e5 - 1.66e5) = 0.41.
  - r = 2/3 gave w = 0.355. That r would need to be about 0.77 (w = r x 0.53), past the top of Zhou's range (0.66).
  - Reported arithmetic, not a fit and not a verdict.
- **P1 to P6 hold at 2/3, about 75: YES.**
  - S5 fell from 15.1 % to 2.5 %: its inward arms are energy the whole field now counts.
  - S7, the looming disc, kept 256 % of S1.
- **SUPPORTED NOWHERE, about 85: YES.** But for a different reason than the one I gave: P7 failed, not P8.

**What it says.**
- **The SIZE effect (P7) is a strength effect that just misses inside the published range.**
  - Whole-field inhibition, spread over the field the way Zhou's trained models spread it, cuts the 60 degree bar from 255 % to 57 % while leaving the cross, the looming disc and every qualitative claim of Part 5 in place.
  - It stops short of putting the wide bar below the narrow one at the strongest of Zhou's three models.
- **The ORIENTATION effect (P8) appears at 2/3, but through the detectors' anisotropy.** It should not be counted as the model producing the clover until that anisotropy is measured on its own.
- **The whole field beats Part 9's ring at one strength** on every wide-bar number. Zhou's shape is the better shape.

**What it does not say.** Nothing about r between the three registered values or above 2/3: a weight chosen there now would be a fit to this read. Nothing about the population.

**Status: round CLOSED.** Backlog `fly-lplc2-surround-balance` is closed. Two follow-ons are filed, each to be registered before it is run:
- `fly-layer1-isotropy`: measure layer 1's energy for the same edge moving along a cardinal axis and along a diagonal. It is a reported check, not a round.
- `fly-lplc2-directional-inhibition`: Klapoetke's LPi neurons are directionally selective (Part 12), so inhibition that reads direction is the principled next form for the clover.

## Part 17. THE LAYER 1 ISOTROPY CHECK, ITS METHOD WRITTEN BEFORE IT IS RUN (2026-11-29; backlog `fly-layer1-isotropy`; a reported check, not a round)

Keith, 2026-11-29: "lets do the layer1 isotropy check next, then item 2".

**THE QUESTION.** Does layer 1 (`brain/flyEmdLplc2Gf.mjs`, unchanged: nearest-neighbour correlators along x and along y) read the same edge, moving at the same speed, as more motion energy when it moves diagonally than when it moves along an axis? Part 16's clover (P8 at r = 2/3) may rest on it.

**THE MEASUREMENT (fixed now).** It uses Part 5's frame (90 x 90 at 1 degree a pixel, 10 ms steps, dark 0 on 0.5, 4 x 4 coverage, 2 s hold before the motion), and the energy is Part 15's: hypot(dh, dv) summed over the 30 degree field.
- **The EDGE.** A dark half-plane, its edge straight, moving at 20 degrees/s perpendicular to itself in direction theta, for theta = 0, 45, ..., 315 degrees (+y down).
  - The edge's signed distance from the centre runs from -25 to +25 degrees.
  - Each frame with the edge within 15 degrees of the centre is scored: the field energy divided by the edge's chord inside the field, 2 sqrt(900 - d^2). That is the energy per degree of edge.
  - A direction's score is the mean over those frames.
- **The SQUARE.** A dark 6 x 6 degree square (axis-aligned), moving at 20 degrees/s in direction theta along a line through the centre, from 20 degrees before it to 20 degrees after.
  - A direction's score is its mean field energy per frame over the motion.
- **GRID PHASE.** Each stimulus is run at x offsets of 0, 0.25, 0.5 and 0.75 pixels; a direction's score is the mean over the four.
- **THE READING.** k = the mean score of the four diagonal directions over the mean of the four cardinal ones, for the edge and for the square.
  - Reported beside it: the per-phase range of k; and the mean |dh| and |dv| over the scored frames for theta = 0 and 45.

**WHAT IT IS READ AGAINST (the threshold computed from Part 16's file, before this check is run).**
- Part 16 at r = 2/3 has, on the peak windows:
  - S10: D 4.868e5 and I = w E 3.382e5;
  - S11: R = D - I = 4.504e5 - 2.947e5 = 1.557e5.
- **If layer 1 read the diagonal bar's energy k times too high,** an isotropic layer 1 would give S10 the inhibition 3.382e5 / k. P8 (S11 > S10) would then hold only if 1.557e5 > 4.868e5 - 3.382e5 / k, that is **only if k < 3.382e5 / 3.311e5 = 1.021**.
- So, read with that threshold (the edge's k is the primary number; the square's is reported):
  - **k above 1.021:** Part 16's P8 rests on layer 1's anisotropy, and the clover is not credited to the cell.
  - **k at or below it:** P8 stands on the cell's geometry.
- The approximation is stated: the threshold uses Part 16's peak-window means, and a cardinal-to-diagonal factor measured on an edge, applied to a bar's ends.

**EXPECTATION.** Separable correlators see a diagonal edge cross each pixel pair along x AND along y at sqrt 2 times the speed (the aperture effect along each axis). So hypot(dh, dv) will be larger on the diagonal: k above 1.021, about 85 percent.

## Part 18. THE LAYER 1 ISOTROPY CHECK, RESULT (2026-11-29; `brain/lplc2IsotropyRun.json`, run once, committed unread at `b34b826a4`, then read ONCE; reported, not a verdict)

**READING (Part 17's threshold, 1.021): PART 16's P8 RESTS ON LAYER 1's ANISOTROPY.**

**k, the diagonal directions' mean energy over the cardinal ones (mean over four grid phases):**
- **Edge: k = 1.191**, ranging 1.176 to 1.200 by phase.
- **Square: k = 1.324**, ranging 1.293 to 1.336 by phase.

**Edge energy per degree of edge, by direction:**

| 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315 |
|---|---|---|---|---|---|---|---|
| 7.73e3 | 8.66e3 | 7.61e3 | 9.62e3 | 7.74e3 | 8.66e3 | 7.63e3 | 9.63e3 |

**Square energy per frame, by direction:**

| 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315 |
|---|---|---|---|---|---|---|---|
| 7.67e4 | 9.88e4 | 7.19e4 | 9.85e4 | 7.67e4 | 9.75e4 | 7.19e4 | 9.85e4 |

**The detectors' two components:**
- **At theta 0,** the edge's energy is all |dh| (7.73e3; |dv| exactly 0).
- **At 45,** |dh| and |dv| are 6.12e3 each. That is 0.79 of the cardinal reading per component, not 0.71, and their hypot is 8.66e3. Each axis's correlator sees the diagonal edge cross its pixel pairs, and the two readings add in quadrature to more than one axis-aligned reading.

**What it says.**
- **Layer 1 reads a diagonally moving edge as 12 % to 25 % more motion energy than the same edge moving along an axis.**
  - Ends moving along the main diagonal (45 and 225 degrees) read 12 % more.
  - Ends moving along the other diagonal (135 and 315) read 25 % more. This asymmetry between the two diagonals is not explained here.
- **Part 16's wide bar S10 lies on the main diagonal, so its ends move at 45 and 225 degrees.** Against motion along x (0 and 180, S11's ends), that pair alone gives k = 1.12.
  - This is still five times Part 17's margin: the threshold was 1.021.
- **So Part 16's clover at r = 2/3 is layer 1's,** as the registration's reading rule says. With an isotropic layer 1, S10's inhibition would fall by about 1/1.12 and S10 would stay above S11.
- **Against the expectation (k above 1.021, about 85 percent): YES.**

**What it does not say.**
- It says nothing about the subunits' DRIVE. That reads the same dh and dv through the signed cos^2, and is also anisotropic, but it is not measured here.
- It is not a fix. Layer 1 is the published Zhao et al. front end and is not changed by this check.
- **The next LPLC2 round should read its clover against this:**
  - a P8 that holds by less than layer 1's anisotropy is not credited to the cell;
  - or the energy is normalized by k in a registered way before the round.

**Status: check CLOSED.** Backlog `fly-layer1-isotropy` is closed.

## Part 19. THE RADIALLY OPPOSING INHIBITION ROUND, REGISTERED (2026-11-29, before its code and before any stimulus is run under its form)

Keith, 2026-11-29: "then item 2" -- backlog `fly-lplc2-directional-inhibition`.

**A DEDUCTION FIRST, from the model's equations (no run).** The backlog entry asked for inhibition that reads direction, at Part 15's strengths and calibration. Neither survives as written.
- **Spread evenly over the field, directional inhibition IS Part 15's.**
  - Give each arm an inhibition of w times the motion opposing it (inward along its axis, read through the arm's own signed cos^2) over the whole field.
  - Every motion direction opposes exactly one x arm and one y arm, and cos^2 + sin^2 = 1. So the four inhibitions sum to w x sum |m|, which is Part 15's energy.
  - The cell sums its arms before the rectification (Part 5), so the sum is all it sees. **Direction can change the cell only through WHERE each channel's inhibition is read.**
- **Calibrating on S7 is undefined for the form below.** A looming disc has no inward motion, so its inhibition is zero by construction and weightFor would divide by zero.

**THE PRINCIPLE (Klapoetke 2017, Part 12).**
- **Who:** the LPi interneurons are directionally selective, with receptive fields much larger than T4/T5's. They are "well positioned to also supply an inhibitory surround to LPLC2 neurons in a radially opposing manner".
- **What the paper's own result asks for:** depolarizing LPi4-3 cut weak responses but left looming untouched (Part 12).
- **Read as:** each arm is inhibited by INWARD motion along its own axis (the opposite of the motion that excites it), read over the arm's own HALF of the field, beyond the arm's disk. That is the arm's opponency carried from its disk out to its half-field by the wide-field LPi.
- A looming disc moves outward everywhere, so it meets none of this inhibition, which agrees with the optogenetics.

**THE MODEL (FIXED NOW): Part 7's (the signed squared cosine), with ONE change.**
- **Each arm a gets an inhibition I_a = w x sum, over its territory, of the inward part of the local motion along a.**
  - The inward part is the arm's own signed cos^2 reading, |m| s(cos theta), taken where it is negative and counted positive; outward motion there counts 0.
  - **The territory of +x:** every pixel within 30 degrees of the centre with x > 0 that is not in the +x disk. Likewise for -x, +y and -y with x < 0, y > 0 and y < 0. Inside its disk an arm keeps Part 5's opponency unchanged.
- **The cell:** R = [ sum over a of (D_a - I_a) ]+ squared; the response is the largest 300 ms mean, as before.
- **The weight: w = 1.** This is Part 5's "one weight for both signs": inward motion in the territory counts as much as inward motion in the disk. Only the territory is new, not the weight.
- **Reported, not in the verdict:** w = 1/16 and w = 2/3, the numbers of Part 15's range.

**THE CHECK.** w = 0 must reproduce Part 8 (`brain/lplc2OrientedRun.json`) exactly on all 12 stimuli, or the round is NOT WEIGHED.

**THE STIMULI AND PREDICTIONS.**
- Part 7's S1 to S11 and P1 to P8, unchanged, run ONCE.
- **P8 CREDITED TO THE CELL (layer 1's anisotropy, Part 18):**
  - P8 counts for the verdict only if S11 > 1.2544 x S10.
  - The factor is k^2 for S10's directions. Part 18 measured k = 1.12 for an edge moving at 45 and 225 degrees against 0 and 180. The response is the square of a sum that layer 1's anisotropy scales by at most k, and that scaling could fall either way between drive and inhibition.
  - A P8 inside that margin is reported as P8 HOLDS, NOT CREDITED.

**THE VERDICT (at w = 1).** SUPPORTED iff P1 to P7 hold and P8 holds and is credited. Otherwise NOT SUPPORTED, naming each failure, with "P8 (not credited)" when it holds inside the margin.

**EXPECTATION (written before any run; from the geometry, not from any number of this form).**
- **The cross, the single arms and the looming disc move outward only, so they meet no inhibition:**
  - S1, S3r, S3l, S4 and S7 unchanged from Part 8, about 90 percent;
  - P1, P2, P3 and P6 hold, about 90 percent;
  - P4 and P5 (S5 and S6 carry inward motion) hold, about 85 percent.
- **S11, the 60 degree bar on x:** its ends move along x, which no x arm's territory reads as inward (each end is on the side whose arm it excites) and no y arm reads at all. Nearly unchanged at 221.5 %, about 75 percent.
- **S10, the 60 degree bar on the diagonal:** each end runs 30 degrees across its diagonal, into the half-fields of the two arms it moves away from, where its motion is inward for them. So S10 is inhibited and S11 is not.
  - **P8 holds, about 70 percent; holds and is credited (S11 > 1.25 S10), about 55 percent.**
- **P7 (S10 < S9, the 10 degree bar barely reaching across):** about 40 percent. S10 starts at 255 % and must fall below 29 %.
- **SUPPORTED: about 25 percent.**

## Part 20. THE RADIALLY OPPOSING INHIBITION ROUND, RESULT (2026-11-29; `brain/lplc2OpposingRun.json`, run once, committed unread at `c25d52da4`, then read ONCE)

**THE CHECK:** w = 0 reproduces Part 8 (`brain/lplc2OrientedRun.json`) exactly on all 12 stimuli. PASS.

**THE VERDICT (registered, w = 1): NOT SUPPORTED (P7). P8 HOLDS, CREDITED**: S11 / S10 = 3.22, against the 1.2544 that layer 1's anisotropy could account for.

| w | verdict | S9 | S10 | S11 | S5 | S7 |
|---|---|---|---|---|---|---|
| 0 (the check) | as Part 8: P7, P8 fail | 29.4 % | 255.1 % | 221.5 % | 15.1 % | 299.5 % |
| 1/16 (reported) | NOT SUPPORTED (P7, P8) | 29.4 % | 236.5 % | 221.5 % | 13.3 % | 299.5 % |
| 2/3 (reported) | NOT SUPPORTED (P7); P8 credited (2.06) | 29.4 % | 107.5 % | 221.5 % | 1.7 % | 299.0 % |
| **1 (registered)** | **NOT SUPPORTED (P7); P8 credited (3.22)** | **29.4 %** | **68.8 %** | **221.5 %** | **0.0 %** | **298.7 %** |

All as % of S1, which the inhibition leaves unchanged at every w (9.401e10). S1 to S4, S6, S8, S9 and S11 are unchanged to the digit.

**Peak windows at w = 1:**
- S10: drive 3.99e5, inhibition 1.45e5.
- S11, S9 and S1: inhibition 0.
- S7: inhibition 751 against drive 5.31e5, 0.14 %.
- S5: no response left.

The territories are 778 pixels each.

**Against the expectations (written first):**
- S1, S3r, S3l, S4 and S7 unchanged, about 90: YES (S7 299.5 to 298.7 %).
- P1, P2, P3 and P6 hold, about 90: YES.
- P4 and P5 hold, about 85: YES.
- S11 nearly unchanged, about 75: YES (exactly unchanged).
- P8 holds and is credited, about 55: YES.
- P7 holds, about 40: NO (68.8 % against 29.4 %).
- SUPPORTED, about 25: NO.

**What it says.**
- **The clover is produced by the cell, on a principle stated before the run.** This is the first time in six rounds.
  - Each arm is inhibited by motion opposing it on its own side of the field, read by the wide-field LPi interneurons (Klapoetke's "radially opposing" surround).
  - A wide bar between the cardinal axes sweeps its ends into the half-fields of the arms it moves away from. A wide bar on an axis never does.
  - So the diagonal bar is cut from 255 % to 69 % and the cardinal one is not touched. That is a factor of 3.2, far beyond layer 1's anisotropy (Part 18).
- **The looming disc is untouched (0.14 % of its drive), as Klapoetke's LPi4-3 optogenetics require.** A form calibrated on the disc (Part 15) could not show that.
- **The SIZE effect (P7) is still missed.** The wide bar on the diagonal is cut to 69 % but stays above the narrow one (29 %). The wide bar on the AXIS, at 221.5 %, is untouched, and is far above the narrow one in any orientation.
  - The paper's wide bars give less than narrow ones (Part 2, Figure 4e,f). This form says nothing to a wide stimulus that moves outward on every side.
  - Part 15's non-directional whole-field inhibition was the one form that cut every wide bar, and it stopped just short at Zhou's top strength.
- **S5 is silenced at w >= 2/3.** Its inward arms start in the territories, so P4 holds by this inhibition, not by the orthogonal arms' opponency. Part 10 saw the same with the ring.

**What it does not say.**
- Nothing about weights other than the three run.
- Nothing about a combination of this form with Part 15's: choosing one after reading both would need its own registration.
- Nothing about the population.

**Status: round CLOSED.** Backlog `fly-lplc2-directional-inhibition` is closed. One follow-on is filed, `fly-lplc2-size-effect`: the size effect is the one wide-bar property left.

## Part 21. THE SIZE EFFECT, LOOKED FOR IN KLAPOETKE 2017 AND ZHOU 2022 (2026-11-29; backlog `fly-lplc2-size-effect`; a reading, no round)

Keith, 2026-11-29: "lets do item 2 next". The entry asks what the sources say makes a wide outward stimulus weaker than a narrow one, BEFORE any form is chosen.

Read:
- Klapoetke et al. 2017, PMC7457385: Results, Discussion, the Figure 1-5 and Extended Data 1-10 legends, the Methods.
- Zhou et al. 2022, PMC8849349: Introduction to Figure 5 and the reviewers' exchange read in the text; its Figure 10 section only through a summary, so those points are marked as such.

Both were read for this note by fetch, quoting the text.

**CORRECTION TO PART 20, said first.** Part 20 wrote that the wide bar on the AXIS, at 221.5 %, "is far above the narrow one in any orientation", as if the paper's size effect held along the axes too. **The text does not say that.** It says:
- Results, Figure 3: "Expansion of a 10°-wide bar produced nearly uniform responses to outward ...", and the 60° bar "a clover-shaped orientation tuning".
- The two "are similar along the cardinal axes, but are most different in between these axes".
- The Figure 4 e-f legend: "Effects of bar width on expansion between cardinal axes."

The one sentence without an axis, "LPLC2 responses to wide bars are reduced relative to narrow bar responses" (Results, Figure 4), stands on panels between the axes. The text gives no magnitude, and "similar" may describe the tuning's shape, not its size. **So the size effect the text establishes is BETWEEN the cardinal axes: P7 (S10 < S9, both on the diagonal) is exactly it, and nothing about a wide bar ON an axis is a claim the model can miss.** P7 is still missed (Part 20: 69 % against 29 %).

**THE MECHANISM, in Klapoetke's words.**
- Results, Figure 4: "off-axis motion cues at each dendritic field's periphery, where excitatory directionally selective inputs are minimal, recruit inhibition".
- Also Results, Figure 4: wide-bar suppression "caused by the presence of motion (in either direction) at the periphery of the LPLC2 receptive field".
- The paper frames this as "further support" of the LPi proposal. Elsewhere: the LPi "project inhibitory outputs into the adjacent layer" (Results, Figure 5), and LPi4-3 "provides directionally selective inhibition onto LPLC2" (Results, Figure 5), supplying "an inhibitory surround ... in a radially opposing manner" (Discussion).
- **What the text does NOT do:**
  - it never says the periphery inhibition and the directional LPi inhibition are one mechanism ("in either direction" sits beside "directionally selective");
  - it never tests LPi on wide bars (LPi4-3 was depolarized with looming and a 10° bar only);
  - it never says subtractive or divisive.

**What that gives a model, read on principle (not yet a form):**
- **Per dendrite:** "each dendritic field's periphery". Each arm has its own periphery: not the whole field (Part 15), not one shared ring (Part 9).
- **Off-axis:** the motion that inhibits an arm there is motion OFF that arm's axis.
- **Either direction:** its sign does not matter.

None of the four forms tried reads that.
- Part 9's ring and Part 15's whole field count motion of any direction but are shared by all arms.
- Part 19 (the radially opposing form, the one that gave the clover) reads only INWARD motion ALONG each arm's axis.

**ZHOU 2022, what it adds.**
- Verbatim: "strong inhibition for inward-directed motion suppresses responses to such stimuli" (Introduction); "each filter is symmetric about the axis of motion" (Results).
- From the summary of Figure 10, not verbatim: the trained outward unit follows LPLC2's expanding-bar responses, including 60° bars, "due to its broad inhibitory filters".
- Verbatim from the review: "certain outward solutions have no inhibitory component".
- No ratio of inhibition to excitation, and no test that separates the inhibition's DIRECTION from its BREADTH. Its Figure 10 wording was not verified verbatim.

**WHAT THE READING ESTABLISHES.**
- (1) The size effect to model is between the axes only: P7 as registered. Part 20's broader reading is withdrawn.
- (2) Klapoetke's text names a form not yet tried: each arm inhibited by OFF-AXIS motion of EITHER sign at ITS OWN dendritic field's periphery, beside the directional (radially opposing) LPi inhibition that Part 19 tested.
- (3) The same paper puts both in one cell and frames the first as support for the second. That meets the entry's condition, "a combination ... only if a source supports both acting together", for the pair (Part 19's inhibition plus the off-axis periphery). It does NOT meet it for Part 15's whole-field form, which no text ties to a dendrite.
- (4) No strength is given. Part 5's one weight for both signs (w = 1, as Part 19 used) is the only principled choice.

**Status: reading DONE.** The registrable next round:
- Part 19's form, with an off-axis periphery term added for each arm: the off-axis part of the motion, either sign, over the arm's own periphery, at w = 1.
- Part 7's stimuli, P1 to P8 and Part 19's credit rule for P8, unchanged.
- The periphery's exact extent (Part 19's territory, the arm's half-field beyond its disk, is the nearest principled choice) is to be fixed in the registration, not here.

## Part 22. THE OFF-AXIS PERIPHERY ROUND, REGISTERED (2026-11-29, before its code and before any stimulus is run under its form)

Keith, 2026-11-29: "lets do the lplc2 round next" -- backlog `fly-lplc2-size-effect`, the round Part 21 named.

**THE PRINCIPLE (Part 21, Klapoetke 2017):** "off-axis motion cues at each dendritic field's periphery, where excitatory directionally selective inputs are minimal, recruit inhibition", from "motion (in either direction)"; in the same cell as the directional, radially opposing LPi inhibition that Part 19 tested.

**THE MODEL (FIXED NOW): Part 19's (the signed squared cosine; each arm inhibited by inward motion along its axis over its territory at w = 1), with ONE term added.**
- **Each arm a also gets I'_a = w2 x the sum, over the SAME territory, of the OFF-AXIS part of the local motion,** read the way the arms read motion: |m| sin^2(theta) = c_perp^2 / |m|.
  - theta is the angle between the motion and the arm's axis; c_perp is the component across the axis (dv for an x arm, dh for a y arm).
  - Either sign counts the same.
- **The periphery is Part 19's territory:** the arm's half of the 30 degree field beyond its own disk. Part 21 named this the nearest principled extent: "each dendritic field's periphery".
- **The cell:** R = [ sum over a of (D_a - I_a - I'_a) ]+ squared; the largest 300 ms mean.
- **w2 = 1** (Part 5's one weight; Part 19's w = 1 kept). **Reported, not in the verdict:** w2 = 1/16 and 2/3.
- Read together, the two terms make each arm's territory inhibit by all of a motion's energy except its OUTWARD part along the arm's axis: cos^2 + sin^2 = 1, less the outward cos^2. Said so the form is not mistaken for something narrower.

**THE CHECK.** w2 = 0 must reproduce Part 19's registered run (`brain/lplc2OpposingRun.json`, w = 1) on all 12 stimuli, or the round is NOT WEIGHED.

**THE STIMULI, PREDICTIONS AND VERDICT: Part 19's, word for word.**
- Part 7's S1 to S11, run ONCE, and P1 to P8.
- P8 is credited only if S11 > 1.2544 S10 (layer 1's anisotropy, Part 18).
- SUPPORTED iff P1 to P7 hold and P8 holds and is credited; otherwise NOT SUPPORTED, naming each failure.

**EXPECTATION (written before any run; from the geometry, Part 20's numbers the only ones used):**
- **P7 holds** (S10 below S9's 29 %), about 50 %. Both diagonal bars' ends move off every arm's axis in the territories, but the wide one's ends are about six times as long.
- **P8 holds and is credited,** about 30 %. The cardinal wide bar S11, untouched by Part 19, now meets off-axis inhibition: its ends move along x through the y arms' territories, where that motion is wholly off-axis.
- **S7, the looming disc, is cut by more than a third,** about 70 %: its edge moves radially, off every arm's axis except on it. That would go against Klapoetke's LPi4-3 optogenetics, which left looming unchanged. **P6 needs only S7 > 0** and holds about 85 %.
- **P1 to P5 hold,** about 70 % together: the cross's arm tips beyond 25 degrees enter the other arms' territories, where they move off-axis.
- **SUPPORTED, about 15 %.**

## Part 23. THE OFF-AXIS PERIPHERY ROUND, RESULT (2026-11-29; `brain/lplc2OffAxisRun.json`, run once, committed unread at `be356de32`, then read ONCE)

**THE CHECK:** w2 = 0 reproduces Part 19's registered run (`brain/lplc2OpposingRun.json`, w = 1) exactly on all 12 stimuli. PASS.

**Before the read:** the term, its command mode and gate section 13 were sabotaged (9 mutants, every one red by name on the first pass).

**THE VERDICT (registered, w2 = 1): SUPPORTED.** All eight predictions hold; P8 holds and is credited. **The first SUPPORTED of the seven forms this cell has had** (Parts 5, 7, 9, 15, 19, and Part 15's three strengths).

| w2 | verdict | S1 (abs.) | S4 | S7 | S9 | S10 | S11 | S5 |
|---|---|---|---|---|---|---|---|---|
| 0 (the check: Part 19) | NOT SUPPORTED (P7) | 9.40e10 | 25.0 % | 298.7 % | 29.4 % | 68.8 % | 221.5 % | 0.0 % |
| 1/16 (reported) | NOT SUPPORTED (P7) | 9.13e10 | 25.0 % | 285.1 % | 30.3 % | 55.6 % | 212.6 % | 0.0 % |
| 2/3 (reported) | SUPPORTED | 8.52e10 | 25.0 % | 188.5 % | 32.4 % | **0.0 %** | 113.2 % | 0.0 % |
| **1 (registered)** | **SUPPORTED** | **8.37e10** | **25.0 %** | **174.5 %** | **33.0 %** | **0.0 %** | **72.7 %** | **0.0 %** |

Percentages are of each row's own S1. S2, S6 and S8 are 0 throughout; S3r and S3l are 6.1-6.5 %.

**In absolute terms at w2 = 1 against Part 19 (w2 = 0):**

| stimulus | keeps |
|---|---|
| S9, the narrow diagonal bar | 0.998 (untouched) |
| S10, the wide diagonal bar | **0** (silenced; inhibition exceeds the drive through its whole run) |
| S11, the wide cardinal bar | 0.29 |
| S1, the cross | 0.89 |
| S4 | 0.89 |
| **S7, the looming disc** | **0.52** |

**Against the expectations (written first):**
- P7 holds, about 50: YES.
- P8 holds and is credited, about 30: YES. But see (2) below on what the credit means here.
- S7 cut by more than a third, about 70: YES (by 48 %).
- P6 holds, about 85: YES.
- P1 to P5 hold, about 70: YES.
- SUPPORTED, about 15: YES.

**What it says.**
- **(1) Klapoetke's two inhibitions together give both wide-bar properties on principle, at Part 5's one weight.**
  - The radially opposing LPi term (Part 19) and the off-axis periphery term (Part 21's reading) produce the clover AND the size effect between the axes.
  - The narrow diagonal bar is untouched: its ends stay near the axes, inside the disks.
  - The wide one is silenced: its ends sweep off-axis through every arm's periphery.
  - The cardinal wide bar keeps 0.29 of its response, more than the wide diagonal bar. Klapoetke's text says nothing about bar width ON an axis (Part 21).
- **(2) The P8 credit here is not a margin test.** S10 = 0, so S11 > 1.2544 x S10 holds trivially. It is robust to layer 1's anisotropy for a reason the credit rule does not see, said post hoc:
  - the reported w2 = 2/3 also silences S10;
  - layer 1 over-reads diagonal motion by at most 1.25 (Part 18, either diagonal), which takes w2 = 1 no lower than an effective 0.8;
  - so S10 would stay silenced under an isotropic layer 1. This is an argument from two registered runs, not a run.
- **(3) THE LOOMING DISC LOSES 48 % OF ITS RESPONSE.**
  - Klapoetke's LPi4-3 optogenetics left looming responses unchanged, while cutting weak ones (Part 12). Part 19's term alone respected that (looming at 0.14 % of its drive).
  - The off-axis term does not: a disc's edge moves off every arm's axis except on it.
  - No registered prediction tests it: P6 asks only S7 > 0. **The cell is SUPPORTED on P1-P8 and still breaks a published constraint P1-P8 never encoded.**
- **(4) P4 holds by inhibition, not by the orthogonal arms' opponency Part 5 registered:** S5 is 0 at every w2, as in Part 19.

**What it does not say.**
- That Klapoetke's two inhibitions are separate mechanisms in the fly: the text does not say so (Part 21).
- That subtractive is right.
- That the periphery is exactly Part 19's territory.
- Anything about the population.

**Status: round CLOSED.** Backlog `fly-lplc2-size-effect` is closed: the size effect is produced, on principle, with the caveats above. **New:** `fly-lplc2-looming-spared`, a registered P9 (looming kept within a stated share of the cell without inhibition, Klapoetke's optogenetics), run on this form and on Part 19's before the population is built on either.

## Part 24. THE LOOMING CHECK (P9) AND THE TANGENTIAL PERIPHERY ROUND, REGISTERED (2026-11-29, before its code and before any stimulus is run under its new form)

Keith, 2026-11-29: "lets do the looming check next" -- backlog `fly-lplc2-looming-spared`.

**P9, FIXED NOW.**
- **The constraint (Part 12, Klapoetke 2017):** "Neither red light alone nor LPi4-3 depolarization significantly altered LPLC2 looming responses", while the same depolarization "significantly reduced responses to weaker visual stimuli".
- **The paper gives no share.** So the share is a CHOICE, said plainly: **P9 holds iff the looming disc's response S7 is at least 0.9 of the same cell's S7 with every inhibition removed** (Part 7's cell: `brain/lplc2OrientedRun.json`, S7 = 299.5 % of its S1, in absolute terms 2.816e11).
- A tenth is taken as the scale "not significantly altered" can hide in an imaging study of ten neurons. It is not read off any figure.

**P9 ON THE TWO FORMS ALREADY RUN IS NOT A TEST, said first.** Their S7 values are in files already read: Part 19's is 2.808e11 and Part 23's 1.460e11, against 2.816e11. So **P9 holds for Part 19 (0.997) and fails for Part 23 (0.52)**, known before this registration was written. That is recorded as arithmetic, not as a result.

**THE NEW FORM: Part 23's with the periphery term read RADIALLY, not per arm's axis.**
- **The principle.** LPLC2 is a detector of RADIAL motion ("radial motion opponency", the paper's title). Klapoetke's "off-axis motion cues at each dendritic field's periphery" are read here as motion OFF THE RADIAL LINE through the cell's centre: the TANGENTIAL part of the motion.
  - A looming edge moves radially everywhere, so it has no tangential part and is spared by construction.
  - A wide bar's ends, moving along the bar, cross the radial line everywhere off the bar's own axis.
  - **This is a second reading of the same sentence. Part 23 read "off-axis" as off the ARM's axis. The text does not choose between them.**
- **The model.** Each arm a gets, in place of Part 22's off-axis term, I''_a = w3 x the sum over its territory (Part 19's) of |m| sin^2(phi) = c_t^2 / |m|.
  - c_t is the motion's component perpendicular to the line from the cell's centre to the pixel; phi is the angle between the motion and that line. Either sign counts the same.
  - Part 19's inward-along-axis term at w = 1 is kept. **w3 = 1** (Part 5's one weight); **reported:** w3 = 1/16 and 2/3.
- **The cell:** R = [ sum over a of (D_a - I_a - I''_a) ]+ squared; the largest 300 ms mean.
- **The check:** w3 = 0 must reproduce Part 19's registered run (`brain/lplc2OpposingRun.json`, w = 1) on all 12 stimuli, or NOT WEIGHED.

**THE STIMULI, PREDICTIONS AND VERDICT.**
- Part 7's S1 to S11, run ONCE.
- P1 to P8 and the P8 credit (S11 > 1.2544 S10), word for word, and **P9** as fixed above.
- **SUPPORTED iff P1 to P9 hold and P8 is credited;** otherwise NOT SUPPORTED, naming each failure.

**EXPECTATION (written before any run):**
- P9 holds, about 80 %. Looming is radial but layer 1's detectors are separable and noisy, so a little tangential energy reaches the territories.
- P7 holds, about 45 %. The wide diagonal bar's ends are tangential away from the bar's axis, but less so near it.
- P8 holds and is credited, about 40 %. The radial reading treats the two wide bars alike, up to the territories' shape, so the clover rests on Part 19's term, which gave a factor of 3.2.
- P1 to P6, about 80 %.
- **SUPPORTED, about 25 %.**

## Part 25. THE TANGENTIAL PERIPHERY ROUND AND P9, RESULT (2026-11-29; `brain/lplc2TangentialRun.json`, run once, committed unread at `52fb27983`, then read ONCE)

**THE CHECK:** w3 = 0 reproduces Part 19's registered run exactly on all 12 stimuli. PASS.

**Before the read:** the term, P9, the command mode and gate section 14 were sabotaged (10 mutants, every one red by name on the first pass).

**THE VERDICT (registered, w3 = 1): NOT SUPPORTED (P9).** P1 to P8 hold, and P8 is credited. The looming disc keeps **0.844** of the uninhibited cell's response, against the 0.9 P9 asks.

| w3 | verdict | looming kept (P9 at 0.9) | S9 | S10 | S11 | S7 |
|---|---|---|---|---|---|---|
| 0 (the check: Part 19) | NOT SUPPORTED (P7) | 0.997 | 29.4 % | 68.8 % | 221.5 % | 298.7 % |
| 1/16 (reported) | NOT SUPPORTED (P7) | 0.985 | 29.5 % | 55.1 % | 192.6 % | 295.7 % |
| 2/3 (reported) | NOT SUPPORTED (P9) | 0.889 | 29.7 % | **0.0 %** | 17.3 % | 269.4 % |
| **1 (registered)** | **NOT SUPPORTED (P9)** | **0.844** | **29.8 %** | **0.0 %** | **1.1 %** | **256.7 %** |

Percentages are of each row's own S1. S1 to S4 and S6 are as before; S5 is 0 throughout.

**P9 on the forms already run, recorded as the arithmetic Part 24 said it would be, not as a test:** Part 19 keeps 0.997 (holds) and Part 23 keeps 0.518 (fails).

**Against the expectations (written first):**
- P9 holds, about 80: NO (0.844).
- P7 holds, about 45: YES.
- P8 holds and is credited, about 40: YES. But it is credited as 1.1 % against 0 (see below).
- P1 to P6, about 80: YES.
- SUPPORTED, about 25: NO.

**THE BAR, said plainly.** P9's 0.9 was a stated choice, not a number from the paper. The registered form keeps 0.844 and the reported 2/3 keeps 0.889: a bar of 0.8 would have passed both. **The bar was fixed before the run and is not moved after it.**

**What it says.**
- **Reading Klapoetke's "off-axis" as off the RADIAL line spares looming far better than reading it as off each arm's axis** (0.844 against Part 23's 0.518), and still silences the wide diagonal bar while leaving the narrow one alone (P7). But it does not spare looming to within a tenth.
- **Why a radial stimulus loses 16 % to a tangential term was NOT bisected.** The likely place is layer 1:
  - its detectors are separable along x and y (Part 18), so a curved edge's local vectors are not exactly radial;
  - it reports motion along the disc's edge as well as across it. That is the aperture problem: a correlator reads motion across its own axis wherever the edge is not perpendicular to it.
- **The wide CARDINAL bar is all but silenced as well** (S11 1.1 % of S1, against S4's 25 % for the one-axis 10 degree arms).
  - So the clover holds only as 1.1 % against 0, and the cell's response to a 60 degree bar is near zero in every orientation.
  - Klapoetke's text says nothing about bar width ON an axis (Part 21), so no prediction is broken. But it says the 10 and 60 degree tunings are "similar along the cardinal axes", and a cell that nearly ignores a 60 degree bar on an axis is a doubtful reading of "similar".

**What it leaves.**
- **Of the forms run, none passes all nine.** Part 19 passes P9 and fails P7; Part 23 passes P1-P8 and fails P9 badly; Part 24 fails P9 narrowly.
- **The looming constraint and the size effect pull against each other** in every form tried. Whatever inhibits a wide bar's ends at the periphery also reaches a looming disc's edge there.
- **Two plain next steps, both to be registered first:**
  - (1) measure how much of layer 1's reading of a looming disc's edge is tangential (a reported check, Part 17's kind), to say whether P9's miss is the detector's or the form's;
  - (2) only after that, a form that keeps the radial reading with an explicitly radial motion input.
- **The population waits.**

## Part 26. THE DETECTOR CHECK: HOW MUCH OF LAYER 1'S READING OF A LOOMING EDGE IS TANGENTIAL (2026-11-29; backlog `fly-lplc2-looming-spared`; a reported check, its method written before it is run)

Keith, 2026-11-29: "lets do the detector check next". Part 25's tangential form kept only 0.844 of the looming response, though a looming disc's edge moves along the radial line, so an ideal detector would read no tangential motion at all. This asks whether the miss is layer 1's.

**THE PREDICTION FROM LAYER 1'S DESIGN (no run).**
- Layer 1 (`brain/flyEmdLplc2Gf.mjs`, unchanged) reads motion with separate correlators along x and along y.
- An edge at angle theta to the x axis, moving along its normal at speed v, crosses the x pairs at v / cos theta and the y pairs at v / sin theta (the aperture effect along each axis, Part 17).
- Whatever the correlators make of those two speeds, the vector they report lies along the normal only where the two readings balance by symmetry: at 0, 45 and 90 degrees. In between it swings off the normal.
- **So a looming disc should be read with a tangential part that is smallest where the edge's normal is near 0, 45 or 90 degrees and largest between them.**

**THE MEASUREMENT (fixed now).**
- **The stimulus:** S7, the registered looming disc (Part 5), through layer 1; every frame of it.
- **Pixels:** every pixel of the four arms' territories (Part 19's), counted once per territory, as the tangential term counts it.
- **Two sums per pixel,** both read the way Part 24's term reads them:
  - T = c_t^2 / |m|, the tangential energy, with c_t the component of (dh, dv) across the line from the cell's centre;
  - E = |m|.
- **Binned by the pixel's angle from the centre,** folded into 0-90 degrees (the disc is symmetric under the quadrant's reflections), in 5 degree bins.
- **Reported:**
  - the overall share T / E;
  - the share in each bin;
  - the same overall share for S1, the cross (its moving edges lie on the axes, where the share should be near 0), as a control.

**THE READING, fixed now.**
- **"THE MISS IS THE DETECTOR'S"** iff both hold:
  - S7's mean share in the bins centred between the symmetric angles (15-30 and 60-75 degrees) is at least TWICE its mean share in the bins at them (0-5, 40-50 and 85-90 degrees);
  - and S1's overall share is at most half of S7's.
- **Otherwise "NOT SHOWN",** with the profile reported.

**EXPECTATION:** "THE MISS IS THE DETECTOR'S", about 70 %. S7's overall share, a few percent to a tenth: Part 25 lost 16 % of the looming response, a loss that depends on the share and on the drive it is subtracted from.

## Part 27. THE DETECTOR CHECK, RESULT (2026-11-29; `brain/lplc2TangentialProfile.json`, run once, committed unread at `2af290b47`, then read ONCE; reported, not a verdict)

**Before the read:** the check's code and gate section 15 were sabotaged (8 mutants; Q3 went 0 red on the first pass and red after a 45 degree row was added; logged in the gate's header).

**THE READING (fixed first): NOT SHOWN.**
- **The first clause fails:** S7's mean share between the symmetric angles (bins at 15-30 and 60-75 degrees) is 0.1496, at them (0-5, 40-50, 85-90) 0.0991. The ratio is **1.51**, against 2.
- **The second clause holds:** the control S1's share is 0.0172, against S7's 0.1296.

**THE PROFILE (S7, the share of the motion energy read as tangential, by the pixel's angle from the axis, folded):**

| angle | 0-5 | 5-10 | 10-15 | 15-20 | 20-25 | 25-30 | 30-35 | 35-40 | 40-45 |
|---|---|---|---|---|---|---|---|---|---|
| share | 0.038 | 0.067 | 0.105 | 0.134 | 0.153 | 0.162 | 0.163 | 0.157 | 0.162 |

The other half is the same, mirrored: 45-50 0.159 down to 85-90 0.038.

**Against the expectation (written first):**
- "THE MISS IS THE DETECTOR'S", about 70: NO, by the rule.
- An overall share of a few percent to a tenth: NO, it is 0.13.

**What it says.**
- **Layer 1 reads 13 % of a looming disc's motion as tangential,** where an ideal radial reading would give none, against 1.7 % for the cross. On the axes the reading is nearly radial (0.038). **Away from them it is about 16 % tangential at every angle from 25 to 65 degrees.**
- **The prediction from the separable correlators' aperture effect was WRONG IN SHAPE.**
  - It said the reading would be radial again at 45 degrees, by symmetry, and swing off only between.
  - The profile has no dip at 45 degrees: 0.162 and 0.159 either side of it, as high as anywhere.
  - So the tangential part is not the aperture effect of two separable correlators on a straight edge. Its cause is not known. Candidates, none tested:
    - the curvature of the disc's edge across the correlators' one-pixel baseline;
    - the coverage-blended edge of the drawing (4 x 4 supersampling, Part 5);
    - the high-pass and low-pass delays acting on a curved edge.
- **For the looming constraint (P9) this still says something, though not by the registered rule.** A detector that reads 13 % of looming as tangential will make ANY tangential inhibition cost looming. That fits Part 25's 0.844, but the arithmetic linking the two (the share against the drive the inhibition is subtracted from) is not done here.

**What it leaves.**
- The cause of the off-axis tangential reading is open.
- A cheap next measurement, to be registered first: the direction error of layer 1's reading of a STRAIGHT edge moving along its normal, at angles 0-90 degrees.
  - If a straight edge reads radially at 45 degrees and the disc does not, the curvature is the cause.
  - If the straight edge also reads 16 % off, the detector reads any oblique edge off its normal.
- The backlog entry `fly-lplc2-looming-spared` stays open. The population waits.

## Part 28. THE STRAIGHT-EDGE CHECK: LAYER 1'S DIRECTION ERROR ON AN EDGE MOVING ALONG ITS NORMAL (2026-11-29; backlog `fly-lplc2-looming-spared`; a reported check, its method written before it is run)

Keith, 2026-11-29: "lets do the straight edge check next". Part 27 found layer 1 reads 13 % of a looming disc's motion as tangential, nearly radial on the axes and about 16 % off at every angle from 25 to 65 degrees. This asks whether that comes from the disc's CURVATURE or from how layer 1 reads ANY oblique edge.

**THE MEASUREMENT (fixed now).**
- **The stimulus:** Part 17's straight edge (`isoStimulus("edge", theta, phase)`): a dark half-plane whose edge moves along its own normal, in direction theta, at 20 degrees/s.
  - It is run at theta = 0, 5, 10, ..., 90 degrees (19 directions), each at the four grid phases (0, 0.25, 0.5, 0.75 px).
  - Scored, as in Part 17, on the frames with the edge within 15 degrees of the centre.
- **Per pixel of the 30 degree field** (`fieldMask`), two sums, read as Parts 24 and 26 read motion:
  - E = |m|;
  - T = c_perp^2 / |m|, with c_perp the component of (dh, dv) ACROSS the edge's motion direction theta (for a straight edge the normal is the same everywhere: the counterpart of Part 26's tangential part).
- **A direction's share** is T / E summed over its frames and phases.
- **Compared with Part 27's disc profile** (`brain/lplc2TangentialProfile.json`): the disc's share in a bin is the share of the edge whose normal points that way, since a disc's normal is radial.

**THE READING, fixed now.** Using the means over 25-65 degrees (the straight edge at theta = 25, 30, ..., 65; the disc in its bins 25-30 to 60-65):
- **"THE CURVATURE"** iff the straight edge's mean share there is at most HALF the disc's, AND its share at theta = 45 is at most half the disc's in the 40-50 bins.
- **"EVERY OBLIQUE EDGE"** iff the straight edge's mean share there is at least 0.75 of the disc's.
- **Otherwise "IN BETWEEN".** The profile is reported in every case.

**EXPECTATION:** "EVERY OBLIQUE EDGE", about 50 %; "THE CURVATURE", about 25 %; "IN BETWEEN", about 25 %. Part 27's missing dip at 45 degrees is the reason for the lean: whatever reads a disc's diagonal edge as off its normal is not something a straight diagonal edge obviously escapes.

## Part 29. THE STRAIGHT-EDGE CHECK, RESULT (2026-11-29; `brain/lplc2StraightEdge.json`, run once, committed unread at `8cf9ae2df`, then read ONCE; reported, not a verdict)

**Before the read:** the check's code and gate section 16 were sabotaged (7 mutants, every one red by name on the first pass).

**THE READING (fixed first): THE CURVATURE.**
- The straight edge's mean share over 25-65 degrees is **0.0366**, against the disc's 0.1606: under half (0.23 of it).
- Its share at 45 degrees is **0.0000**, against the disc's 0.1605 in the 40-50 bins.

**THE STRAIGHT EDGE, by its direction (the share of the motion energy read across its normal, four phases):**

| theta | 0 | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 |
|---|---|---|---|---|---|---|---|---|---|---|
| share | 0.000 | 0.040 | 0.060 | 0.077 | 0.081 | 0.072 | 0.053 | 0.029 | 0.010 | 0.000 |

Mirrored to 90 degrees (0.000).

**Against the expectation (written first):** "EVERY OBLIQUE EDGE", about 50: NO. "THE CURVATURE", about 25: YES.

**What it says.**
- **(1) Part 26's prediction was right in SHAPE for a straight edge, and Part 27's disc was something else.**
  - A straight edge moving along its normal is read exactly along it at 0, 45 and 90 degrees, and up to 8 % off between (a peak near 20 and 70 degrees): the separable correlators' aperture effect, as predicted.
  - The disc's reading is about 16 % off at every angle from 25 to 65, with no zero at 45. Four times the straight edge's error, and a different shape.
- **(2) So most of layer 1's tangential reading of a looming disc comes from the edge's CURVATURE, not from how it reads an oblique edge.** The likely mechanism, not tested: the disc's edge curves across each correlator's one-pixel baseline and over the low-pass's time, so the local motion the detector sees is not along the radius.
- **(3) For the looming constraint (P9):** the tangential form's miss (Part 25, 0.844 of the looming response kept) rests in large part on a property of the model's front end. The 1-pixel correlators on a 1 degree grid read a curved, expanding edge as partly tangential. A finer grid, or a fly's own T4/T5 receptive fields, might not. Nothing here measures either.

**What it leaves.**
- **The cheapest discriminating measurement next,** to be registered first: the disc's tangential share by the disc's RADIUS (its curvature) over its expansion.
  - If it falls as the disc grows (curvature falls as 1 / radius), the error is the 1 degree grid's.
  - If it does not, something else in the curved edge's reading is responsible.
- **A principled form that tests P9 free of the front end's curvature error** would have to read the radial part with a detector built for it (a radial correlator). That is a change to layer 1, the published Zhao et al. front end, and is a decision to make, not to drift into.
- The backlog entry stays open. The population waits.

## Part 30. THE RADIUS CHECK: DOES THE DISC'S TANGENTIAL READING FALL AS ITS EDGE STRAIGHTENS? (2026-11-29; backlog `fly-lplc2-looming-spared`; a reported check, its method written before it is run)

Keith, 2026-11-29: "lets do the radius check next". Part 29 found a straight edge read at most 8 % off its normal, while the looming disc is read about 16 % off. The difference was put down to the disc's curvature on layer 1's one-pixel, one-degree grid. Curvature is 1 / radius, so if that is the cause, the disc's tangential share should fall as it grows.

**THE MEASUREMENT (fixed now).**
- **The stimulus:** S7, the registered looming disc (Part 5): its radius grows from 2.5 to 30 degrees at 10 degrees/s.
- **Each frame is tagged with the disc's radius at that frame:** 2.5 through the first hold, 2.5 + 10 t while it moves, 30 through the last hold.
- **Per frame, over EVERY pixel of the 30 degree field** (`fieldMask`, each pixel once: the detector, not the arms' territories, is the question): T = c_t^2 / |m| (the tangential part, across the line from the cell's centre) and E = |m|, as Part 26 read them.
- **Binned by the disc's radius:** 5-10, 10-15, 15-20, 20-25, 25-30 degrees. The first hold's 2.5 and anything under 5 are left out: a disc that small spans a handful of pixels.
- **Reported:** each bin's share T / E, and the overall share.

**THE READING, fixed now.**
- **"THE GRID'S CURVATURE"** iff both hold:
  - the share in the 25-30 bin is at most HALF the share in the 5-10 bin;
  - and the share never rises by more than 10 % from one bin to the next larger.
- **Otherwise "NOT THE GRID'S CURVATURE",** with the profile reported.

**EXPECTATION:** "THE GRID'S CURVATURE", about 60 %. The edge's curvature falls six-fold over the range. But the detector's low-pass delay sees an edge where it was a moment before, and at 10 degrees/s that lag does not shrink as the disc grows.

## Part 31. THE RADIUS CHECK, RESULT (2026-11-29; `brain/lplc2RadiusProfile.json`, run once, committed unread at `984d4822a`, then read ONCE; reported, not a verdict)

**Before the read:** the check's code and gate section 17 were sabotaged (8 mutants, every one red by name on the first pass). Two rows that tested less than they said were fixed before the pass.

**THE READING (fixed first): NOT THE GRID'S CURVATURE.** The share in the 25-30 bin is not half the 5-10 bin's: it is 0.95 of it. (The share does fall slightly and never rises, so the second clause holds.)

| disc radius (deg) | 5-10 | 10-15 | 15-20 | 20-25 | 25-30 |
|---|---|---|---|---|---|
| tangential share, whole field | 0.1351 | 0.1302 | 0.1298 | 0.1294 | 0.1279 |

Overall 0.1295: Part 27's 0.1296 over the territories, again.

**Against the expectation (written first):** "THE GRID'S CURVATURE", about 60: NO.

**What it says.**
- **CORRECTION TO PART 29.** Part 29 read "THE CURVATURE" by its rule (a straight edge read at most 8 % off, against the disc's 16 %) and put the difference down to the disc's curvature on the one-degree grid. **The disc's share does not depend on its curvature:** a six-fold fall in curvature moves it from 0.135 to 0.128. So Part 29's rule was met, but its reading of the CAUSE was wrong.
  - The disc and the straight edge are read differently, and curvature is not why.
  - "THE CURVATURE" now stands only for "not the oblique-edge aperture effect alone".
- **What differs between the two stimuli, listed from the code (not tested):**
  - **(a) Edge speed:** the disc's edge moves at 10 degrees/s (Part 4's disc), the straight edge at 20 (Part 17's). Layer 1's correlators are speed-tuned: a high-pass and a low-pass in time and a one-pixel baseline, and the direction their two readings give need not hold across speeds.
  - **(b) What the edge leaves behind:** the disc's dark area grows from a point, while the straight edge's half-plane does not.
  - **(c) Where in the field the edge is when scored:** the straight edge was scored within 15 degrees of the centre; the disc everywhere.
- **The cheapest discriminating measurement next,** to be registered first: Part 28's straight edge at the disc's 10 degrees/s, at 45 degrees and between. If it reads about 16 % off at 45 degrees, the cause is the speed.

**For the looming constraint:** unchanged. Layer 1 reads 13 % of a looming disc's motion as tangential, from a cause still open. Part 25's form fails P9 at 0.844, and how much of that is the front end's is not settled. The backlog entry stays open; the population waits.

## Part 32. THE SPEED CHECK: THE STRAIGHT EDGE AT THE DISC'S 10 DEGREES/S (2026-11-29; backlog `fly-lplc2-looming-spared`; a reported check, its method written before it is run)

Keith, 2026-11-29: "lets do the speed check next". Part 31 withdrew curvature as the cause of the disc's 13-16 % tangential reading, and listed what still differs between the disc and Part 28's straight edge. The cheapest to test is (a): the disc's edge moves at 10 degrees/s, the straight edge at 20.

**THE MEASUREMENT (fixed now).** Part 28's measurement word for word, with ONE change: the straight edge moves at **10 degrees/s**.
- `isoStimulus` gains a speed option, default 20, so Part 17's and Part 28's edges are unchanged; a gate row holds that.
- The edge runs from -25 to +25 degrees in 5 s and is scored within 15 degrees of the centre, at theta = 0, 5, ..., 90 and the four phases, over the 30 degree field.
- The share is T / E, T = c_perp^2 / |m| across the edge's direction of motion.
- Compared with Part 27's disc (`brain/lplc2TangentialProfile.json`) and Part 28's 20 degrees/s edge (`brain/lplc2StraightEdge.json`).

**THE READING, fixed now** (the means over 25-65 degrees as in Part 28; the disc's 25-65 mean is 0.1606, its 40-50 bins 0.1605; the 20 degrees/s edge's mean 0.0366):
- **"THE SPEED"** iff the 10 degrees/s edge's 25-65 mean is at least 0.75 of the disc's AND its share at 45 degrees is at least half the disc's 40-50 share. That is, it reads like the disc, with no zero at 45.
- **"NOT THE SPEED"** iff its 25-65 mean is at most 1.5 times the 20 degrees/s edge's.
- **Otherwise "IN PART".** The profile is reported in every case.

**EXPECTATION:** "THE SPEED", about 40 %; "NOT THE SPEED", about 40 %; "IN PART", about 20 %. Two of the three listed differences remain if the speed is not it.

## Part 33. THE SPEED CHECK, RESULT (2026-11-29; `brain/lplc2StraightEdgeSlow.json`, run once, committed unread at `56b11b9ef`, then read ONCE; reported, not a verdict)

**Before the read:** the speed option, the reading and gate section 18 were sabotaged.
- 7 mutants. V3 went 0 red on the first pass (no row ran `edgeDirectionShare`).
- V6 gave NO VERDICT: the guard's row asked for speed 0, which without the guard means endless frames, and the gate hung past the harness's limit.
- After a frame-counting row and a speed of -1 in the guard's row, both went red. Logged in the gate's header.

**THE READING (fixed first): IN PART.**
- The 10 degrees/s edge's 25-65 mean is **0.0644**: not 0.75 of the disc's 0.1606, and not within 1.5 times the 20 degrees/s edge's 0.0366 (1.76 times it).
- Its share at 45 degrees is **0.0000**, against the disc's 0.1605.

| theta | 0 | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 |
|---|---|---|---|---|---|---|---|---|---|---|
| 20 degrees/s (Part 29) | 0.000 | 0.040 | 0.060 | 0.077 | 0.081 | 0.072 | 0.053 | 0.029 | 0.010 | 0.000 |
| **10 degrees/s** | 0.000 | 0.078 | 0.105 | 0.133 | 0.139 | 0.125 | 0.092 | 0.053 | 0.021 | 0.000 |

Both mirror to 90 degrees.

**Against the expectations (written first):** "THE SPEED", about 40: NO. "NOT THE SPEED", about 40: NO. "IN PART", about 20: YES.

**What it says.**
- **Layer 1's error on an oblique straight edge grows as the edge slows.** At the disc's 10 degrees/s it nearly doubles (peak 0.139 against 0.081), with the same shape: zero on the axes, zero at 45 degrees, largest near 20 and 70.
- **So the speed accounts for part of the gap between the straight edge and the disc, but not its shape.** At any speed tried, a straight edge moving along its normal at 45 degrees is read exactly along it, and the disc's edge there is read 16 % off. That difference is still unexplained.
- **The two remaining differences from Part 31's list, untested:**
  - (b) the disc's dark area grows from a point (an expanding OFF region, not a half-plane);
  - (c) the straight edge is scored within 15 degrees of the centre, the disc everywhere.
- **A further candidate this result raises:** the disc's edge at a 45 degree position is a STAIRCASE on the pixel grid whose steps are not those of a straight 45 degree edge. A straight 45 degree edge's steps sit on the grid's diagonal; a circle's do not. Not tested.

**For the looming constraint:** a larger part of the disc's tangential reading now has a known source (the aperture error, which grows at the disc's slower speed), but the part at and near 45 degrees does not. The backlog entry stays open; the population waits.

## Part 34. THE ZONE CHECK: IS THE DISC'S TANGENTIAL READING AT ITS EDGE, BEHIND IT OR AHEAD OF IT? (2026-11-30; backlog `fly-lplc2-looming-spared`; a reported check, its method written before it is run)

Keith, 2026-11-30: "lets do the next round" (the detector's suspects). Part 33 left the disc's off-axis reading near 45 degrees unexplained and named the suspects still open: (b) the disc's dark area grows from a point (an EXPANDING OFF REGION); (c) WHERE it is scored; (d) the STAIRCASE of a circle's edge on the pixel grid.

**Two suspects narrowed from what is already read (no run).**
- **(c)** is mostly answered by Part 31. The disc scored over the whole 30 degree field reads 0.135 at radius 5-10 and 0.130 at 10-15, the same radii as the straight edge's 15 degree scoring window. So the window cannot be what makes the disc read 16 % off.
- **(d)** is weak. A staircase argument is about 45 degrees, but the disc's error is flat from 25 to 65 degrees (Part 27), not peaked at 45.

**What separates the rest is WHERE the tangential reading sits.**
- A cause local to the moving edge (the staircase, or any other property of how the edge itself is read) puts the tangential energy AT the edge.
- Responses still decaying in the area the edge has already crossed (suspect (b)) put it BEHIND the edge.

**THE MEASUREMENT (fixed now).**
- **The disc:** S7 through layer 1 (`brain/flyEmdLplc2Gf.mjs`, unchanged), on Part 31's frames exactly: those whose radius `S7_RADIUS(k)` is 5 to 30 degrees, the last hold included. Every pixel of the 30 degree field (`fieldMask`) is counted once, and T = c_t^2 / |m| and E = |m| are read as Parts 26 and 31 read them. Each pixel goes in a ZONE by its distance rr from the centre, against the disc's radius R at that frame:
  - **AT:** |rr - R| at most 1.5 degrees;
  - **BEHIND:** rr below R - 1.5 (inside the dark disc);
  - **AHEAD:** rr above R + 1.5.
  The three zones' sums add to Part 31's totals (a gate row holds that, and the overall share must equal Part 31's 0.1295).
- **The control:** Part 32's straight edge at 10 degrees/s, at theta = 25, 30, ..., 65 (the 25-65 range of every earlier reading) and the four phases, scored as in Part 28 (frames with the edge within 15 degrees of the centre, the 30 degree field, T across theta). Zones by the pixel's signed distance from the edge's line, (x - phase) cos theta + y sin theta - s:
  - **AT:** at most 1.5 in size;
  - **BEHIND:** below -1.5 (the dark side);
  - **AHEAD:** above +1.5.
- **Reported for each:** each zone's share T / E, its part of the tangential energy (T_zone / T_total) and of the motion energy (E_zone / E_total). Also, for the disc, the AT zone's share by Part 27's 5 degree angle bins, and its 25-65 mean against the straight edge's AT share.

**THE READING, fixed now (on the disc).**
- **"BEHIND THE EDGE"** iff the BEHIND zone carries at least HALF of the disc's tangential energy AND its share is at least TWICE the AT zone's. Then suspect (b), the expanding OFF region, is where the next round looks.
- **"AT THE EDGE"** iff the AT zone carries at least half of the tangential energy AND its share is at least 0.75 of the disc's overall share. Then the cause is in how the moving edge itself is read (the staircase stays a candidate, not shown).
- **Otherwise "SPREAD".** Every number is reported in each case. The straight edge is the control: its own zone split is reported, not read.

**EXPECTATION:** "AT THE EDGE", about 45 %; "BEHIND THE EDGE", about 30 %; "SPREAD", about 25 %. At 10 degrees/s and a 10 ms step the low-pass lag is a fraction of a degree, so most of the motion energy should sit at the edge. But a dark area that grows from a point leaves many recently crossed pixels behind a disc's edge.

**What it would not say.** A zone split locates the reading; it does not name the mechanism. The 1.5 degree band is a choice, stated here, not swept.

## Part 35. THE ZONE CHECK, RESULT (2026-11-30; `brain/lplc2ZoneCheck.json`, run once, committed unread at `ce0eeaef7`, then read ONCE; reported, not a verdict)

**Before the read:** the check's code and gate section 19 were sabotaged (16 mutants, every one red by name; Z15 and Z16 went 0 red on the first pass and red after their fixtures were changed; logged in the gate's header). The read first checked that the disc's three zones add to Part 31's committed totals: they do (T and E both).

**THE READING (fixed first): AT THE EDGE.**
- The AT zone (within 1.5 degrees of the disc's edge) carries **0.892** of the disc's tangential energy, at least half.
- Its share, **0.1377**, is above 0.75 of the overall share 0.1295.

| zone | disc: share T / E | disc: part of T | disc: part of E | straight edge, 10 deg/s, 25-65: share | its part of T | its part of E |
|---|---|---|---|---|---|---|
| AT (within 1.5) | **0.138** | **0.892** | 0.839 | 0.079 | 0.924 | 0.750 |
| BEHIND (dark side) | 0.087 | 0.108 | 0.161 | 0.020 | 0.076 | 0.250 |
| AHEAD | 0 | 0 | 0 | 0 | 0 | 0 |

**The disc's AT zone, by the pixel's angle (folded):**

| angle | 0-5 | 5-10 | 10-15 | 15-20 | 20-25 | 25-30 | 30-35 | 35-40 | 40-45 |
|---|---|---|---|---|---|---|---|---|---|
| share | 0.045 | 0.079 | 0.119 | 0.147 | 0.164 | 0.168 | 0.165 | 0.157 | 0.159 |

Mirrored to 90 degrees. Its 25-65 mean is **0.162**, against the straight edge's AT share of 0.079 over the same directions. That figure includes a share of exactly 0 at 45 degrees (Part 33).

**Against the expectation (written first):** "AT THE EDGE", about 45: YES. "BEHIND THE EDGE", about 30: NO. "SPREAD", about 25: NO.

**What it says.**
- **The expanding OFF region (suspect (b)) is not where the reading is.** The area the disc's edge has already crossed holds a sixth of the motion energy, read at under two thirds of the edge's share. It is 11 % of the tangential energy. Removing it entirely would leave the disc about 14 % off its normal, not the straight edge's 0 at 45.
- **The disc's edge ITSELF is read off its normal.** At the edge, at every angle from 20 to 70 degrees, about 16 %. At 45 degrees it is 0.159, where a straight edge at the same speed, moving along the same normal, reads exactly 0. So the cause is in the edge's local shape on the grid, or in its expansion from a point as a closed curve (its length grows as it moves; a straight edge's does not). It is not in what the edge leaves behind.
- **The staircase (d) stays a candidate,** and so does "a closed, growing edge". This check cannot tell them apart. The curvature as such was withdrawn by Part 31 (the share is flat with radius), and the staircase of a circle changes with the radius too. So the staircase is the weaker of the two.

**What it leaves.**
- **The cheapest discriminating measurement next,** to be registered first: an expanding SQUARE turned 45 degrees (a diamond). Its four edges are straight 45 degree lines, each moving along its normal at 10 degrees/s, each growing in length as the disc's edge does. Scored like the disc, by zone and angle.
  - If its edges read near 0 at 45 degrees, a straight edge's reading survives the expansion, and the circle's shape on the grid is the cause.
  - If they read about 16 % off, a closed growing edge is read off its normal, whatever its shape.
- **For the looming constraint:** the front end's tangential reading of looming is now located at the moving edge. Any tangential inhibition will therefore cost the looming response at the edge, where the excitation also is. The backlog entry `fly-lplc2-looming-spared` stays open; the population waits.

## Part 36. THE DIAMOND CHECK: IS A STRAIGHT EDGE THAT GROWS AS THE DISC'S DOES READ OFF ITS NORMAL? (2026-11-30; backlog `fly-lplc2-looming-spared`; a reported check, its method written before it is run)

Keith, 2026-11-30: "lets do the next round". Part 35 put the disc's tangential reading at its moving edge: about 16 % off the normal at every angle from 20 to 70 degrees, 0.159 at 45, where a straight edge at the same speed reads exactly 0 (Part 33). Two causes are left: the circle's SHAPE on the pixel grid, or a CLOSED, GROWING edge as such (its length grows as it moves; a straight edge's does not).

**THE STIMULUS (fixed now; a check stimulus, not a registered one).** An expanding dark square turned 45 degrees (a DIAMOND, |x| + |y| at most sqrt 2 h), centred on the frame's centre as the disc is.
- **h, the perpendicular distance from the centre to each edge,** follows the disc's radius exactly: 2.5 through a 2 s hold, then 2.5 + 10 t up to 30, then a 2 s hold. It is drawn with Part 5's 4 x 4 coverage, the same 674 frames, and tagged by `S7_RADIUS(k)`.
- **So each of its four edges** is a straight 45 degree line moving along its own normal at 10 degrees/s, the disc's edge speed, and growing in length as it moves.

**THE MEASUREMENT (fixed now).** Part 34's measurement of the disc, with the zone and the tangential part taken from the DIAMOND's geometry.
- **The frames:** those with h from 5 to 30 (Part 31's set).
- **The pixels:** every pixel of the 30 degree field, once.
- **The zone:** the signed distance (|x| + |y|) / sqrt 2 - h; AT within 1.5.
- **T = c^2 / |m|,** with c the component of (dh, dv) ACROSS the edge's normal n = (sign x, sign y) / sqrt 2 (the counterpart of the disc's radial line). E = |m|.
- **The AT zone binned by the pixel's angle** in Part 27's 5 degree bins.
- **Reported:**
  - each zone's share and parts, as Part 35;
  - the AT share by angle;
  - the AT zone also read radially (across the line from the centre, as the disc was).
  - **The corners lie on the axes, so bins 0-5 and 85-90 hold the corners and are reported, not read.**

**THE READING, fixed now.** On the diamond's AT zone, against the disc's AT zone (`brain/lplc2ZoneCheck.json`: its 25-65 mean 0.1619, its 40-50 bins' mean 0.1575):
- **"THE CIRCLE'S SHAPE"** iff the diamond's 25-65 mean is at most HALF the disc's AND its 40-50 mean is at most half the disc's. A straight edge's reading then survives the growth, and the cause is the circle's outline on the grid.
- **"ANY CLOSED GROWING EDGE"** iff the diamond's 25-65 mean is at least 0.75 of the disc's.
- **Otherwise "IN BETWEEN".** The profile is reported in every case.

**EXPECTATION:** "THE CIRCLE'S SHAPE", about 55 %; "ANY CLOSED GROWING EDGE", about 25 %; "IN BETWEEN", about 20 %. Each diamond edge is, pixel for pixel, the straight 45 degree edge that read exactly 0. But Part 31 already found the disc's reading flat with radius, which a staircase that changes with the radius does not obviously give.

**What it would not say.** The diamond's edges are all at 45 degrees, so this tests the circle's shape against one straight direction only, the one that reads 0 when straight. Its corners are left unread.

## Part 37. THE DIAMOND CHECK, RESULT (2026-11-30; `brain/lplc2DiamondCheck.json`, run once, committed unread at `96b8ddfc1`, then read ONCE; reported, not a verdict) -- WITH A CORRECTION TO PARTS 27-35

**Before the read:** the check's code and gate section 20 were sabotaged (14 mutants, every one red by name; D2, a square of the same area, went 0 red first and red after a corner row was added; logged in the gate's header).

**THE READING (fixed first): ANY CLOSED GROWING EDGE.** The diamond's AT zone, across its edges' own normals, has a 25-65 mean of **0.1506**, at least 0.75 of the disc's 0.1619. Its 40-50 mean is 0.1527, against the disc's 0.1578.

| angle (folded) | 0-5 | 5-10 | 10-15 | 15-20 | 20-25 | 25-30 | 30-35 | 35-40 | 40-45 |
|---|---|---|---|---|---|---|---|---|---|
| diamond, across its edge's normal | 0.235 (corners) | 0.153 | 0.151 | 0.149 | 0.150 | 0.150 | 0.150 | 0.150 | 0.154 |

Zones: AT carries 0.850 of the tangential energy (share 0.159), BEHIND 0.150 (share 0.170), AHEAD none.

**Against the expectation (written first):** "THE CIRCLE'S SHAPE", about 55: NO. "ANY CLOSED GROWING EDGE", about 25: YES by the rule. "IN BETWEEN", about 20: NO.

**WHAT THE READING MEANT WAS FOUND AFTER IT, AND IT IS NOT WHAT ITS NAME SAYS.** This is a diagnostic made after the read, not registered. It moves no reading of Parts 27-37; it changes what they are taken to mean.
- **The symmetry argument.** Along a diamond edge, layer 1 (`brain/flyEmdLplc2Gf.mjs`: local, the same at every pixel) sees the same history at every pixel the same distance from the edge. Mirroring across the diagonal maps the diamond onto itself. So the diamond's edges should be read exactly along their normal away from the corners, and the measured 0.15 meant either a hole in the argument or in the check.
- **Printed directly** at h = 20 on five quadrant-1 edge pixels: dh = dv = 240.3 exactly, the symmetry holding.
- **The hole: `dh[i]` and `dv[i]` are not measured at the same point.** `dh[i]` correlates pixel i with its right neighbour (i, i + 1), so it sits half a pixel to the right; `dv[i]` correlates i with the pixel below (i, i + w), so it sits half a pixel down. Every check since Part 26, and Part 24's tangential term (`cellFromMaps`), pairs them at one index as one motion vector.
  - Where an edge's normal is (1, 1) or (-1, -1), the two half-pixel offsets differ along the edge, where nothing changes, and the pairing is harmless.
  - Where the normal is (1, -1) or (-1, 1), they differ along the normal: dh and dv see the edge at different moments, and the vector made from them points off the normal.
- **The AT zone split by quadrant** (the same frames, zones and T as Parts 34 and 36; image +y down) shows exactly that:

| AT zone, share across the normal | (+x, +y) | (-x, +y) | (-x, -y) | (+x, -y) |
|---|---|---|---|---|
| diamond | **0.0000** | **0.2819** | 0.0254 | **0.2819** |
| disc | 0.1246 | 0.2064 | 0.0139 | 0.2064 |

**CORRECTION TO PARTS 27-35.** Part 28's straight edge ran only theta = 0 to 90 degrees (normals (1, 0) to (0, 1), all of the harmless sign), which is why its 45 degree edge read exactly 0. Part 27's folded bins mixed the four quadrants. So:
- the "13 % of a looming disc read as tangential" (Part 27) is mostly the PAIRING of two numbers half a pixel apart, not a property of how layer 1 reads a looming edge;
- Part 29's "THE CURVATURE" (already withdrawn as a cause by Part 31), Part 33's "IN PART" and Part 35's "AT THE EDGE" stand as readings by their rules, but what they located is largely this artifact;
- **Part 25's P9 failure (0.844 of the looming response kept) rests on the same pairing,** because the tangential term reads c_t from dh[i] and dv[i] at one index.
- **Not explained here,** said plainly: the disc's quadrant (+x, +y) reads 0.125 and its quadrant (-x, -y) 0.014, though the offsets are harmless for a straight edge in both. On a curved edge the two offset points lie at different radii except at 45 degrees, but why the two quadrants differ by nine times is not read.

**What it leaves.**
- **The next round, to be registered first:** pair dh and dv at ONE point before any per-pixel vector is read. For example, both interpolated to the pixel's centre: dh averaged over (i - 1, i), dv over (i - w, i). Re-read the disc and the diamond's tangential shares by quadrant. Then Part 24's tangential term under the same pairing against P1-P9.
- This changes how the cell reads layer 1's maps, not layer 1. It is a decision to register, not a drift. The arms' summed dh and dv (Parts 5-23) sum over territories, where a half-pixel offset hardly matters, and are not suspected.
- The backlog entry `fly-lplc2-looming-spared` stays open, with this as its lead. The population waits.

## Part 38. THE PAIRING CHECK: THE DISC AND THE DIAMOND RE-READ WITH dh AND dv AT ONE POINT (2026-11-30; backlog `fly-lplc2-looming-spared`; a reported check, its method written before it is run)

Keith, 2026-11-30: "lets do the next round". Part 37 found that layer 1's `dh[i]` sits half a pixel right of pixel i and `dv[i]` half a pixel below, and that the checks since Part 26 pair them at one index. A diagnostic after its read split the AT zone by quadrant: the diamond reads 0.000 / 0.282 / 0.025 / 0.282 and the disc 0.125 / 0.206 / 0.014 / 0.206 (quadrants (+x, +y), (-x, +y), (-x, -y), (+x, -y), image +y down). This round registers that split, and a pairing that puts both numbers at one point.

**THE CENTRE PAIRING (fixed now; a change to how the cell's checks READ layer 1's maps, not to layer 1).**
- **dh_c[i] = (dh[i - 1] + dh[i]) / 2:** the two horizontal correlators either side of pixel i, centred on it.
- **dv_c[i] = (dv[i - w] + dv[i]) / 2:** the two vertical ones.
- A neighbour outside the frame counts 0. The 30 degree field is 15 pixels from every side, so no field pixel is affected.
- **Under the grid's mirrors and quarter-turns about the frame's centre,** the centre-paired vector at a pixel maps to the centre-paired vector at its image. The index pairing does not (a gate row holds both).

**THE MEASUREMENT (fixed now).**
- **The stimuli:** S7 (the disc) and Part 36's diamond, each through layer 1 (`brain/flyEmdLplc2Gf.mjs`, unchanged) on Part 31's frames (radius or h from 5 to 30). Every pixel of the 30 degree field, once.
- **Per pixel,** T = c^2 / |m| and E = |m| from the vector (dh, dv), read two ways:
  - **INDEX** (dh[i], dv[i]: Parts 26-37's pairing);
  - **CENTRE** (dh_c[i], dv_c[i]).
- **c is the component across the stimulus's own normal:** radial for the disc (Part 34), (sign x, sign y) / sqrt 2 for the diamond (Part 36).
- **Summed by quadrant,** both in the AT zone (within 1.5 degrees of the edge, as Parts 34 and 36) and over the whole field.
- **Reported:** every share, both pairings. The INDEX AT shares must reproduce Part 37's diagnostic (a check, not a reading).

**THE READING, fixed now, on the CENTRE pairing.**
- **"THE PAIRING"** iff all three hold:
  - the diamond's AT share is at most 0.02 in every quadrant;
  - the disc's four AT quadrants are within a factor of 1.5 of each other, or all at most 0.02;
  - the disc's AT share over all quadrants is at most HALF of Part 35's 0.1377.
  Then the tangential reading of Parts 27-37 was mostly the pairing.
- **"NOT THE PAIRING"** iff the disc's AT share over all quadrants is at least 0.75 of 0.1377.
- **Otherwise "IN PART".** Every share is reported in each case.

**EXPECTATION:** "THE PAIRING", about 60 %; "IN PART", about 30 %; "NOT THE PAIRING", about 10 %.
- The diamond should read near 0 everywhere under the centre pairing: its quadrant (+x, +y) already reads 0.000 under the index pairing.
- The disc's quadrant (+x, +y) reads 0.125 under the index pairing, unexplained by Part 37. If that part does not go, the disc stays above the bar.

**What it would not say.** It does not run the subunit cell or P1-P9. If the reading is THE PAIRING, the next round (registered first) is Part 24's tangential term under the centre pairing, against P1-P9.

## Part 39. THE PAIRING CHECK, RESULT (2026-11-30; `brain/lplc2PairingCheck.json`, run once, committed unread at `2d3f375a0`, then read ONCE; reported, not a verdict)

**Before the read:**
- The check's code and gate section 21 were sabotaged: 15 mutants, every one red by name. X6 (the disc read across the diamond's normal) and X13 (the diamond test on three quadrants) went 0 red first and red after a row each; logged in the gate's header.
- The read first checked that the INDEX pairing reproduces Part 37's diagnostic. It does, to the note's four decimals.

**THE READING (fixed first): THE PAIRING.**
- The diamond's centre-paired AT share is 0.0099 in every quadrant (at most 0.02).
- The disc's four centre-paired AT quadrants are equal (0.0349 each, within 1.5).
- The disc's centre-paired AT share is **0.0349**, under half of Part 35's 0.1377 (0.25 of it).

| share across the normal | (+x, +y) | (-x, +y) | (-x, -y) | (+x, -y) | all |
|---|---|---|---|---|---|
| diamond, INDEX, AT | 0.0000 | 0.2819 | 0.0254 | 0.2819 | 0.1589 |
| **diamond, CENTRE, AT** | 0.0099 | 0.0099 | 0.0099 | 0.0099 | **0.0099** |
| disc, INDEX, AT | 0.1246 | 0.2064 | 0.0139 | 0.2064 | 0.1377 |
| **disc, CENTRE, AT** | 0.0349 | 0.0349 | 0.0349 | 0.0349 | **0.0349** |
| disc, INDEX, whole field | 0.0938 | 0.1979 | 0.0142 | 0.1979 | 0.1295 (Part 31's) |
| **disc, CENTRE, whole field** | 0.0302 | 0.0302 | 0.0302 | 0.0302 | **0.0302** |

**Against the expectation (written first):** "THE PAIRING", about 60: YES. "IN PART", about 30: NO. "NOT THE PAIRING", about 10: NO.

**What it says.**
- **Three quarters of the "tangential reading of a looming disc" that Parts 27-37 measured was the pairing of two numbers half a pixel apart.** Read at one point, the disc's edge is 3.5 % tangential, the same in every quadrant (the whole field 3.0 %, against Part 31's 12.95 %). That includes the quadrant (+x, +y) part (0.125) that Part 37 could not explain: under the index pairing a curved edge's two offset points sit at different radii except at 45 degrees.
- **The diamond's straight edges read 1 % tangential,** the same in all four quadrants. That is a straight-edge aperture effect, now symmetric.
- **What remains of the disc's 3.5 %** is a property of layer 1 reading a curved expanding edge at one point. It is small and has the grid's symmetry. Its cause is not split further here, and no next check of it is proposed: at that size it no longer explains Part 25's 16 % loss.

**For the looming constraint, the lead now stands on a measurement.** Part 25's tangential term read c_t from the index pairing, and failed P9 (0.844 of the looming response kept). Under the centre pairing the looming disc's tangential energy is about a quarter as large.
- **The next round, registered first:** Part 24's tangential term with c_t read from the centre pairing, everything else as Part 24 (the same stimuli, weights, P1-P8 and the P8 credit, P9 at 0.9). Run once against P1-P9.
- **It changes how the inhibition reads layer 1's maps, not layer 1,** and not the excitatory arms (which sum dh and dv over territories: summing over a whole row of pairs removes the half-pixel offset except at the territory's ends).

The backlog entry `fly-lplc2-looming-spared` stays open, with that round as its next step. The population waits.

## Part 40. THE TANGENTIAL TERM ON THE CENTRE PAIRING, REGISTERED (2026-11-30, before its code and before any stimulus is run under it)

Keith, 2026-11-30: "lets do the next round". Part 39 found that three quarters of a looming disc's "tangential" reading was the pairing of `dh[i]` and `dv[i]`, two numbers half a pixel apart. Part 24's tangential term read c_t with that pairing, and failed P9 (0.844 of the looming response kept, against 0.9).

**ONE CHANGE, to Part 24's form.** The tangential term I''_a = w3 x the sum over arm a's territory of c_t^2 / |m| reads c_t and |m| from the CENTRE-PAIRED maps (Part 38's `centreMaps`: dh_c[i] = (dh[i - 1] + dh[i]) / 2, dv_c[i] = (dv[i - w] + dv[i]) / 2). Everything else is Part 24's word for word:
- the cos^2 arms;
- Part 19's inward term at w = 1;
- the territories;
- R = [ sum over a of (D_a - I_a - I''_a) ]+ squared, the largest 300 ms mean;
- **w3 = 1 registered,** 1/16 and 2/3 reported;
- Part 7's S1 to S11, run ONCE.

**SAID PLAINLY, NOT CHANGED:** the arms' cos^2 drive and Part 19's inward term also form |m| from dh[i] and dv[i] at one index. They are left as they are (one change a round), and whether that pairing matters to them is not tested here.

**TWO CHECKS, before the verdict is weighed (either failing: NOT WEIGHED).**
- **w3 = 0** reproduces Part 19's registered run (`brain/lplc2OpposingRun.json`, w = 1) on all 12 stimuli, exactly.
- **w3 = 1 on the INDEX pairing** reproduces Part 25's registered run (`brain/lplc2TangentialRun.json`, w3 = 1) on all 12 stimuli, exactly: the pairing is the only change.

**THE PREDICTIONS AND VERDICT:** P1 to P8 and the P8 credit (S11 > 1.2544 S10), and P9 (S7 at least 0.9 of the uninhibited cell's, `brain/lplc2OrientedRun.json`), word for word as Part 24. **SUPPORTED iff P1 to P9 hold and P8 is credited;** otherwise NOT SUPPORTED, naming each failure.

**EXPECTATION (written before any run):**
- P9 holds, about 75 %. The disc's tangential energy at its edge is a quarter of what Part 24's term read (Part 39); if the loss scales with it, about 4 % is lost, not 16 %.
- P7 holds, about 50 %. Part 24's term silenced the wide diagonal bar; how much of THAT was the pairing is unmeasured, and if most of it was, the wide bar comes back.
- P8 holds and is credited, about 40 %.
- P1 to P6, about 80 %.
- **SUPPORTED, about 30 %.**

## Part 41. THE TANGENTIAL TERM ON THE CENTRE PAIRING, RESULT (2026-11-30; `brain/lplc2CentreTangentialRun.json`, run once, committed unread at `570970b90`, then read ONCE): **SUPPORTED**

**THE CHECKS:** w3 = 0 reproduces Part 19's registered run exactly on all 12 stimuli: PASS. w3 = 1 on the INDEX pairing reproduces Part 25's registered run exactly: PASS. So the pairing is the only change.

**Before the read:** the option, the command mode and gate section 22 were sabotaged (7 mutants, every one red by name on the first pass; logged in the gate's header).

**THE VERDICT (registered, w3 = 1, centre pairing): SUPPORTED.** P1 to P9 hold and P8 is credited. **The looming disc keeps 0.942 of the uninhibited cell's response** (P9 at 0.9). The first form of the cell to pass all nine.

| w3 | pairing | verdict | looming kept | S9 | S10 | S11 | S7 |
|---|---|---|---|---|---|---|---|
| 0 (the check: Part 19) | - | NOT SUPPORTED (P7) | 0.997 | 29.4 % | 68.8 % | 221.5 % | 298.7 % |
| 1 (the check: Part 25) | index | NOT SUPPORTED (P9) | 0.844 | 29.8 % | 0.0 % | 1.1 % | 256.7 % |
| 1/16 (reported) | centre | NOT SUPPORTED (P7) | 0.993 | 29.5 % | 55.1 % | 192.6 % | 298.3 % |
| 2/3 (reported) | centre | SUPPORTED | 0.959 | 29.7 % | 0.0 % | 17.3 % | 290.8 % |
| **1 (registered)** | **centre** | **SUPPORTED** | **0.942** | **29.8 %** | **0.0 %** | **1.1 %** | **286.4 %** |

Percentages are of each row's own S1. S1 to S6 and S8 are as Part 25's throughout.

**Against the expectations (written first):**
- P9 holds, about 75: YES (0.942).
- P7 holds, about 50: YES.
- P8 holds and is credited, about 40: YES, but as Part 25's (see below).
- P1 to P6, about 80: YES.
- SUPPORTED, about 30: YES.

**What it says.**
- **The centre pairing changed ONE stimulus: the looming disc,** from 256.7 % to 286.4 % of S1. Every other number is Part 25's to the digit shown.
  - The pairing artifact (Parts 37-39) was what cost looming, and nothing else.
  - The wide bars' ends are read as tangential either way: their tangential motion is real (a bar's end moves along the bar), not the pairing.
- **The radial reading of Klapoetke's "off-axis motion cues at each dendritic field's periphery"** (Part 24's principle), read from motion measured at one point, now meets all nine constraints. That includes "neither ... LPi4-3 depolarization significantly altered LPLC2 looming responses", at the stated 0.9.

**What it does not say, plainly.**
- **P8's credit is Part 25's caveat, unchanged.** It is credited as S11 1.1 % of S1 against S10 0. The cell all but ignores a 60 degree bar in EVERY orientation, which is a doubtful reading of Klapoetke's "similar along the cardinal axes" (Part 25). No prediction encodes that, so nothing fails.
  - The reported w3 = 2/3 keeps more of the cardinal bar (17.3 %) and is also SUPPORTED.
  - The weight is not moved after the run: w3 = 1 is the registered one.
- **P9's 0.9 is a stated choice** (Part 24), not a number from the paper.
- **The arms' cos^2 drive and Part 19's inward term still pair dh[i] and dv[i]** at one index (Part 40), untested. Every stimulus but S7 being unchanged says the tangential term was where it mattered here, not that it matters nowhere else.
- One cell, in its own axes, on 12 stimuli.

**What it leaves.** The backlog entry `fly-lplc2-looming-spared` is DONE. **The population (`fly-lplc2-population`) is unblocked:** the cell to place on the lattice is this one (Part 24's form, c_t on the centre pairing, w3 = 1), registered first.

## Part 42. THE POPULATION ROUND, REGISTERED (2026-11-30; backlog `fly-lplc2-population`; before its code and before any stimulus is run)

Keith, 2026-11-30: "fly-lplc2-population next". Part 41's cell passes P1-P9. The backlog asks for that cell placed on Part 1's lattice and tested against the published looming results. This round tests the POPULATION'S OWN looming tuning. Driving the Giant Fiber model with it is the next round: that coupling needs a scale (the population's units against Ache's millivolts) that should be registered on its own.

**THE POPULATION (fixed now).**
- **The cells:** the 91 right-side LPLC2 cells of `vendor/male-cns/giant-fiber-visual-retinotopy.json`, each at its LOBULA-PLATE centroid (where its four sub-fields are; Part 1: within 0.8 columns of its lobula centroid).
- **Lattice to degrees: 5 degrees a column.** A figure from memory that Part 1 says was NOT verified (backlog `fly-lattice-calibration`). Everything here is conditional on it.
- **The axes: the lattice turned 45 degrees,** (x, y) to ((x + y) / sqrt 2, (y - x) / sqrt 2). Part 1's mean sub-field offsets run along the lattice's diagonals (layers 3 and 4 along one, 1 and 2 along the other), so after the turn each cell's arms lie along the frame's axes, as the single cell's do.
  - **Every cell uses the population's MEAN axes;** the per-cell axes (measured for 31 of the 91) are not used.
  - Which layer is which arm does not matter: the cell treats its four arms alike.
- **The centre:** the population's mean position (lattice 18.84, 20.97) is the frame's centre and the loom's. Each cell's position is rounded to whole degrees (a pixel corner, where the single cell's centre sits).
- **The cell:** Part 41's SUPPORTED cell, unchanged: `cellFromMaps` with cos^2 arms, Part 19's inward term at w = 1, and Part 24's tangential term at w3 = 1 on the centre pairing. Each cell reads the 90 x 90 window of the frame's motion maps centred on it, exactly the single cell's frame.
- **The cells counted:** the 77 cells within 75 degrees of the centre. A cell farther out reads nothing (its arms and territories reach 30 degrees, the disc 45), and counts 0.
- **The population's response P(t)** is the sum of the cells' R(t).

**THE STIMULUS AND LAYER 1 (fixed now).**
- **Ache et al. 2019's looming disc:** angular diameter theta(t) = 2 atan(r/v / |t|), t before contact, from 10 to 90 degrees, then held. r/v = 10, 20, 40 and 80 ms.
- **Drawing:** a dark disc of radius theta / 2 on the grey, with Part 5's 4 x 4 coverage, on a flat frame of 1 degree a pixel (an angular map: the eye's curvature is not modelled). The frame is 240 x 240 degrees, so every counted cell's window fits.
- **Timing:** 20 ms held at 10 degrees before the motion, 150 ms held at 90 after.
- **Layer 1** (`brain/flyEmdLplc2Gf.mjs`) run at **1 ms a frame.** Its filters are defined in seconds (tauHP 0.25 s, tauLP 0.05 s), so only the sampling changes. The single cell's 10 ms frame would give 10 frames for the whole r/v = 10 ms loom.

**THE MEASUREMENT.**
- **Per r/v:** the time of P's largest value relative to the virtual contact (t_peak, a single frame, not a window), the disc's size at that moment, and the peak's height.
- **The fit:** least squares, t_peak = a (r/v) + b, over the four r/v.
- **What the fit gives:** a population that peaks a fixed delay after the disc reaches a fixed size theta* has t_peak = -(r/v) / tan(theta* / 2) - delay. So theta* = 2 atan(-1 / a), and the delay is -b.

**THE READING, fixed now.**
- **"A SIZE ENCODER"** iff all three hold:
  - the fit's R^2 is at least 0.95;
  - a is below 0;
  - theta* is between 30 and 60 degrees.
  The band holds Ache's 42 (the size at which their LPLC2 term peaks) and Klapoetke's population peaks at 35 to 50 degrees (Extended Data 3e, read off the plot, at constant edge speeds). It is a stated choice.
- **"NOT A SIZE ENCODER"** iff R^2 is below 0.8, or a is 0 or above.
- **Otherwise "IN PART".**
- **Reported:** each r/v's t_peak, size at the peak and height; the delay against Ache's d2 = 19 ms.

**EXPECTATION:** "A SIZE ENCODER", about 35 %; "IN PART", about 40 %; "NOT A SIZE ENCODER", about 25 %.
- Layer 1's correlators (a 1 degree baseline, a 50 ms low-pass) are tuned to slow edges.
- At theta = 42 degrees the disc's edge moves at about 740 degrees/s at r/v = 10 ms and 92 at 80 ms (0.258 / (r/v) radians/s on the diameter, halved for the edge). Klapoetke's population falls at 200 degrees/s.
- So the fast looms should be read weakly and late, which bends the line.

**What it would not say.** One side's cells; uncalibrated degrees; mean axes; a flat frame; a loom centred on the population, not at Ache's position (11 degrees elevation, 50 azimuth: the lattice has no calibration to place it); no Giant Fiber.

## Part 43. THE POPULATION ROUND, RESULT (2026-11-30; `brain/lplc2PopulationRun.json`, run once, committed unread at `10da87194`, then read ONCE): **A SIZE ENCODER**

**Before the read:** the population's code, its command and its gate (`brain/lplc2Population-selfcheck.mjs`) were sabotaged: 18 mutants, every one red by name. G9 (the disc's edge not partly covered) and G18 (layer 1 at its own 10 ms) went 0 red first and red after a row each; logged in the gate's header. A row holds one cell at the centre of the 240 frame to the single cell's `respond()` trace exactly.

**THE READING (fixed first): A SIZE ENCODER.** The fit's R^2 is **1.0000** (at least 0.95), a = -2.885 (below 0), and **theta\* = 38.2 degrees** (between 30 and 60).

| r/v | the population's peak, from contact | the disc then | peak height |
|---|---|---|---|
| 10 ms | -17.3 ms | 60.1 degrees | 6.08e11 |
| 20 ms | -46.6 ms | 46.5 degrees | 9.62e11 |
| 40 ms | -104.2 ms | 42.0 degrees | 1.18e12 |
| 80 ms | -219.4 ms | 40.1 degrees | 1.16e12 |

77 of the 91 right cells counted. The fit: t_peak = -2.885 (r/v) + 11.3 ms.

**A CORRECTION TO PART 42, found at the read: the delay's sign.**
- **What Part 42 wrote:** t_peak = -(r/v) / tan(theta\* / 2) - delay. A population that peaks a fixed delay AFTER the disc reaches theta\* has **+ delay**, so the intercept b IS the delay. The code (`fitPeaks`: delay = -b) and the gate's exact-points row (built as -(r/v) / tan 21 degrees - 0.019) carried the same wrong sign, which is why the row passed.
- **So the printed "delay -11.3 ms" means:** the population peaks **11.3 ms after** the disc reaches 38.2 degrees. That is a lag, as Ache's d2 = 19 ms is.
- **It changes no reading.** The reading uses R^2, a and theta\* only. The code and the row are corrected after this read (logged in the gate), and the reported delay is +11.3 ms.

**Against the expectation (written first):** "A SIZE ENCODER", about 35: YES. "IN PART", about 40: NO. "NOT A SIZE ENCODER", about 25: NO.

**What it says.**
- **The population of Part 41's cell, placed on the measured lattice, peaks at a fixed angular size of 38 degrees, 11 ms later, across an eightfold range of r/v.** This is the eta-like size coding Ache et al. 2019 assign to LPLC2 (their LPLC2 term peaks at 42 degrees, 19 ms later). It is inside Klapoetke's population peak of 35 to 50 degrees. The single cell was never fitted to looming timing: P1-P9 are about stimulus selectivity.
- **The fast looms are read weaker:** the peak at r/v = 10 ms is half the height of the one at 40. This is layer 1's speed tuning, as Part 42 expected. It did not bend the timing line, against the expectation that it would.
- **Ache's LPLC2 term has the SAME height at every r/v** (a Gaussian in log size, reached at every r/v). The population's height varies with r/v by a factor of 2. No prediction was registered on the height, so nothing fails; it is reported.

**What it would not say.** One side; degrees at an unverified 5 a column (theta\* scales with that figure: at 4 degrees a column the disc would cover more cells per degree, untested); the population's mean axes; a flat frame; the loom centred on the population; no Giant Fiber.

**What it leaves.** The backlog entry `fly-lplc2-population` is DONE for the population. **The next round, registered first: the population driving the Giant Fiber.** Ache's V_LPLC2 is replaced by the population's response, scaled once (the scale fixed before the run, for example the population's peak at r/v = 40 ms to Ache's C2 = 1.7 mV). Tested on the Giant Fiber's peak times against Ache's control (their Figure 4B).

## Part 44. THE POPULATION DRIVING THE GIANT FIBER, REGISTERED (2026-11-30; backlog `fly-lplc2-population-gf`; before its code)

Keith, 2026-11-30: "fly-lplc2-population-gf and bomber-faster-fighter-class". Part 43's population is a size encoder (theta\* 38.2 degrees, 11.3 ms later). Here it takes the place of Ache et al. 2019's fitted LPLC2 term in their Giant Fiber model (`brain/flyGfLoomModel.mjs`).

**THE ONE CHANGE (fixed now).**
- **What Ache's model is:** V_GF = W_LPLC2 V_LPLC2 + W_LC4 V_LC4 + W_i1 V_i1 + W_i2 V_i2. V_LPLC2 is a Gaussian in log size, peak C2 = 1.7 mV at 42 degrees, delayed 19 ms.
- **The change: V_LPLC2(t) = s x P(t),** P the population's response at that moment. The population traces are Part 43's committed ones (`brain/lplc2PopulationRun.json`), at 1 ms, timed from contact as Part 43's peaks are; the population is NOT re-run.
  - P carries the population's own lag, so no d2 is added.
  - **The scale s,** fixed now: the population's peak at r/v = 40 ms is made Ache's C2 = 1.7 mV. **One s for all four r/v.**
- **Everything else is Ache's, as published and as `flyGfLoomModel.mjs` implements it:**
  - V_LC4, V_i1 and V_i2 with their constants and delays;
  - the four weights;
  - the 2.5 ms smoothing (the module's rule: a centred moving average over round(2.5 ms / dt / 2) samples either side; at dt = 1 ms, three samples).
- **The grid:** the population's own 1 ms frames, from 20 ms before the disc is 10 degrees to 150 ms after it is 90.
- **The reference:** Ache's own model (`gfResponse`), on THE SAME grid, with the same smoothing rule. A gate row holds the coupling to `gfResponse` exactly when P is replaced by Ache's own V_LPLC2.

**THE MEASUREMENT:** per r/v (10, 20, 40, 80 ms), the time of V_GF's peak from contact and its height, with the population and with Ache's term. Reported beside them: the fit of the peak time against r/v for each.

**THE READING, fixed now.**
- **The margin** at each r/v is the larger of 5 ms and a fifth of |Ache's model's peak time| there. That is a stated choice: Ache's own model fits their controls only to R^2 0.78 to 0.86 (Figure 4C), and Figure 4B's data are not in this repository.
- **"AS ACHE'S MODEL"** iff the population-driven peak is within the margin of Ache's model's peak at EVERY r/v.
- **"NOT AS ACHE'S MODEL"** iff two or more r/v are outside TWICE the margin.
- **Otherwise "IN PART".** The heights are reported, not read.

**EXPECTATION:** "AS ACHE'S MODEL", about 45 %; "IN PART", about 35 %; "NOT AS ACHE'S MODEL", about 20 %.
- The population peaks earlier than Ache's term: at a smaller size (38 against 42 degrees) and with a shorter lag (11 against 19 ms). That should move the peak earlier at the slow looms.
- The population is half as strong at r/v = 10 ms as at 40. That leaves the fast loom more to LC4's velocity term, which peaks near contact.

## Part 45. THE POPULATION DRIVING THE GIANT FIBER, RESULT (2026-11-30; `brain/lplc2PopulationGf.json`, run once, committed unread at `a29541e42`, then read ONCE): **IN PART**

**Before the read:**
- The coupling and gate section 8 of `brain/lplc2Population-selfcheck.mjs` were sabotaged: 12 mutants, every one red by name on the first pass. A row holds the coupling to Ache's `gfResponse` exactly when Ache's own V_LPLC2 is put back.
- **Found while writing the code, before any run:** `frameTime` left a 2 ms gap at the loom's start. Corrected; Part 43's peaks (all in motion) are unchanged, re-read.

**THE READING (fixed first): IN PART.** Three of the four r/v are outside their margin, and none is beyond twice it.

| r/v | Giant Fiber peak, population | Ache's term | difference | margin | difference / margin |
|---|---|---|---|---|---|
| 10 ms | +7.7 ms (2.55 mV) | -2.3 ms (3.27 mV) | +10.0 ms | 5.0 ms | **2.00** |
| 20 ms | -35.6 ms (2.27 mV) | -29.6 ms (2.86 mV) | -6.0 ms | 5.9 ms | 1.01 |
| 40 ms | -99.2 ms (2.53 mV) | -81.2 ms (2.65 mV) | -18.0 ms | 16.2 ms | 1.11 |
| 80 ms | -208.4 ms (2.39 mV) | -183.4 ms (2.54 mV) | -25.0 ms | 36.7 ms | 0.68 |

- **The scale:** s = 1.437e-12 mV per unit (the population's r/v 40 ms peak made 1.7 mV).
- **The peak time against r/v:** with the population a = -3.024, b = 29.5 ms, R^2 0.9936. Ache's model a = -2.580, b = 22.6 ms, R^2 0.9999.

**r/v 10 ms sits EXACTLY at twice its margin** (10.0 ms on a 1 ms grid), and "outside twice" is strict. **The reading does not hang on it:** NOT AS ACHE'S MODEL needs TWO r/v beyond twice, and no other r/v is near it (1.01, 1.11, 0.68). Said plainly because a grid step decided the row.

**Against the expectation (written first):** "AS ACHE'S MODEL", about 45: NO. "IN PART", about 35: YES. "NOT AS ACHE'S MODEL", about 20: NO.

**What it says.**
- **Both directions the registration expected, and nothing else:**
  - **at the slow looms** the population-driven Giant Fiber peaks EARLIER than Ache's (by 6, 18 and 25 ms at r/v 20, 40 and 80): the population peaks at a smaller size (38 against 42 degrees) after a shorter lag (11 against 19 ms);
  - **at the fastest loom** it peaks LATER (by 10 ms, after contact): the population is half as strong at r/v 10 ms, so LC4's velocity term, which peaks near contact, carries more of it.
- **So the line through the peak times is steeper** (-3.02 against -2.58) and still nearly straight (R^2 0.99).
- **The heights are lower at every r/v** (2.27 to 2.55 mV against 2.54 to 3.27), most at the fast looms. That is the population's r/v-dependent height (Part 43). Reported, not read.
- **Read against the published DATA, not Ache's model, this says nothing:** Figure 4B's data are not in this repository, and Ache's model fits them only to R^2 0.78 to 0.86 (Figure 4C).

**What it would not say.** One scale (fixed at r/v 40 ms before the run, not fitted); the population's caveats (Part 43: one side, 5 degrees a column unverified, the mean axes, a flat frame, the loom centred on the population); Ache's other three components untouched, including their inhibition, whose source cells are not identified.

**What it leaves.** The backlog entry `fly-lplc2-population-gf` is DONE. **Two candidates, neither registered:**
- **Ache's Figure 4B data,** from the paper's figure or ModelDB 230400, so the population-driven model can be read against the fly rather than against Ache's fit.
- **The degree calibration** (`fly-lattice-calibration`): theta\* and the lag both rest on 5 degrees a column.

## Part 46. THE LATTICE CALIBRATION, REGISTERED (2026-11-30; backlog `fly-lattice-calibration`; before its code and before any angle is computed)

Keith, 2026-11-30, a new chat: "yes" to the handoff's round 1. Parts 42-45 rest on 5 degrees a column (from memory, unverified) and on the lattice turned 45 degrees. This round gives every LC4 and LPLC2 cell of `vendor/male-cns/giant-fiber-visual-retinotopy.json` an azimuth and an elevation from Zhao et al. 2025's eye map, and reports what that says about the 5 degrees. It is a calibration with a reading, not a model round: no model is re-run.

**SEEN BEFORE THIS WAS WRITTEN (said plainly: structure and counts, no angle).**
- **Zhao's repository** (github.com/reiserlab/eyemap_T4, commit 99d2a43, 2025-07-09, GPL-3), read as code and as file structure:
  - `data/eyemap.RData`: `eyemap`, 778 rows [Mi1 index, lens index]; `ucl_rot_sm`, 778 unit viewing directions in the same row order.
  - `data/med_ixy.RData`: `med_ixy`, 779 rows [Mi1 index, hex x, hex y].
  - `data/Mi1_ind.RData`: `Mi1_ind_DRA`, 42 Mi1 indices. How they were chosen is not in the repository's code (`Fig_0.R` loads them as "special Mi1").
  - No direction was turned into an angle.
- **Zhao's frame** (`proc_uCT.R`, `Fig_0.R`): +z is the normal to the eye's equator (the plane of the ommatidia labelled UP and DOWN), pointing up; +x is the front (a principal axis of both eyes' lenses, made perpendicular to z); +y is to the left. Their figures negate y, so azimuth is positive to the right; their right-eye axes run from -45 to 180 degrees.
- **Zhao's hex neighbours** are (+-1, 0), (0, +-1) and +-(1, 1) (`nbco`, `proc_eyemap.R`).
- **Male-cns, counts only:**
  - Mi1 with `assignedOlHex1/2`: 887 right, 875 left (of 886).
  - R7d with a medulla column ROI: 42 right, 40 left. R8d: 41 right, 34 left, and 1 with none. Each touches one side only.
- **THE MALE-CNS HEX CONVENTION, measured, not assumed.** The distance between neighbouring Mi1 cells' medulla synapse centroids, over an 11 x 11 block of columns (hex 14 to 24 on both indices) on each side:
  - offsets (1, 0) and (0, 1): 840 to 930 voxels;
  - (1, -1): 1150 to 1180;
  - (1, 1): 1300 to 1330.
  - In Zhao's FAFB Mi1 M10 positions (all 778, in nm): (1, 0) 5400, (0, 1) 5790, (1, 1) 7550, (1, -1) 8440.
  - In both, one diagonal is shorter, and it is the third neighbour (neither medulla lattice is regular: that diagonal is 1.3 to 1.4 times the side). **Male-cns's third neighbour is (1, -1), Zhao's (1, 1).** So male-cns (a, b) is read as (a, -b) before anything else.

**THE INPUTS (fixed now).**
- **FAFB, Zhao's:**
  - the 778 columns of `eyemap`, each at the hex index `med_ixy` gives its Mi1, with the viewing direction `ucl_rot_sm`;
  - these are Zhao's matched map: the directions are those of the micro-CT eye that Zhao matched to FAFB's medulla by hex index, not FAFB's own eye;
  - the FAFB DRA, F_D: the hex of each `Mi1_ind_DRA` Mi1 that is among the 778.
- **Male-cns, per side** (Neuprint `male-cns:v1.0`, by a new read-only tool, written to `vendor/male-cns/`):
  - the Mi1 columns M: each Mi1's (assignedOlHex1, assignedOlHex2);
  - the DRA columns M_D: for each R7d and R8d cell, the medulla column ROI `ME_<side>_col_x_y` with the most synapses (pre plus post), its side from the ROI's name; a cell with none is dropped and counted.
- **The cells:** the 311 LC4 and LPLC2 cells, each at the centroid the population rounds use: LC4 at its lobula centroid, LPLC2 at its lobula-plate centroid (LPLC2 also reported at its lobula centroid). A cell without that centroid is dropped and counted.
  - The lobula's column ids are the medulla's hex ids (the backlog's method check: Tm1, Tm2, Tm9 at 95-97 %).
  - The lobula plate's are TAKEN to be (Part 1: an LPLC2's two centroids agree to 0.8 columns, correlation 1.00); not checked against the medulla directly.
- **Zhao's files are read from a clone outside this repository.** None of them, and no FAFB column's direction, is committed (Keith's licence decision). Only the per-cell angles and the fit's own numbers are, credited to Zhao et al. 2025.

**THE ALIGNMENT (fixed now). Each side alone, onto Zhao's RIGHT eye.**
- Male-cns (a, b) -> (a, -b), the convention above.
- **The candidates,** T(c) = g(c) + t:
  - g: the 12 symmetries of Zhao's hex lattice, R^k and R^k S for k = 0 to 5, with R(a, b) = (a - b, a) (a turn by 60 degrees) and S(a, b) = (b, a) (a reflection);
  - t: every integer shift that puts at least one column on a column.
- **THE DRA'S CHOICE (the fit).**
  - For each g: the t with the most mapped DRA columns on FAFB DRA columns, |T(M_D) n F_D|.
  - Ties go to the most mapped Mi1 columns on FAFB columns, |T(M) n F|; then to the smallest |t1| + |t2|; then to t in lexical order.
  - g* is the g with the most DRA columns on, ties broken the same way. The fit is T* = (g*, t*).
- **THE OUTLINE'S CHOICE (the check), which never sees the DRA:** for each g, the t with the most |T(M) n F| (then the same tie-breaks); g_O is the g with the most.
- **The left side** is fitted the same way to the right eye's map, and its directions are then mirrored (azimuth negated). That assumes the two eyes are mirror images; nothing here tests it.

**THE ANGLES (fixed now).**
- **The plane:** hex (a, b) is placed at a (1, 0) + b (-1/2, sqrt(3)/2), so all six neighbours are 1 apart. Distances "in columns" below are distances in this plane.
- **The triangle:** with a0, b0 the floors and fa, fb the fractional parts, a point lies in the triangle (a0, b0), (a0 + 1, b0), (a0 + 1, b0 + 1) if fa >= fb, else in (a0, b0), (a0, b0 + 1), (a0 + 1, b0 + 1). Its weights are its barycentric coordinates there.
- **A cell's direction:** the weighted sum of its triangle's three corner directions, normalised.
  - **Inside** iff all three corners are FAFB columns.
  - **Outside:** no interpolated direction. The nearest FAFB column's direction (by plane distance) is given instead, flagged, with the distance.
- **The angles, by Zhao's own conversion:** y negated; elevation = 90 - acos(z); azimuth = atan2(y, x); in degrees, azimuth in (-180, 180]. Left cells' azimuth is then negated.
- **Local degrees a column:** at a cell, the mean of the three angles between its triangle's corner directions (inside cells only).

**THE FIT'S ERROR (measured; reported per side).**
- **The DRA:**
  - how many mapped male-cns DRA columns land on a FAFB DRA column, of |M_D| and of |F_D|;
  - THE DRA'S MEAN DISTANCE: the mean plane distance from each mapped male-cns DRA column to the nearest FAFB DRA column, in columns;
  - in degrees: for each mapped male-cns DRA column that lands on a FAFB column, the angle from its direction to the nearest FAFB DRA column's direction; the mean.
- **The outline:** the fraction of FAFB's 778 columns that receive a male-cns column; the number of male-cns columns that land on none.
- **The agreement:** g* against g_O, and the plane length of t* - t_O(g*) (the outline's best shift for g*).

**THE READING, fixed now.**
- **"CALIBRATED"** iff on BOTH sides:
  - (1) g* = g_O, and t* is within 2 columns of t_O(g*);
  - (2) the DRA's mean distance is at most 1.0 column;
  - (3) at least 90 % of FAFB's 778 columns receive a male-cns column;
  - (4) at least 80 % of that side's LC4 and LPLC2 cells are inside.
- **"NOT CALIBRATED"** iff on EITHER side g* differs from g_O, or the DRA's mean distance is above 2 columns.
- **Otherwise "IN PART".**
- The bands are stated choices. One column is about one ommatidium. 90 % because male-cns has about 110 more columns a side than FAFB's 778, so FAFB's map should sit inside it.

**REPORTED, NOT READ.**
- **Per cell:** azimuth, elevation, inside or not, local degrees a column (LPLC2 also at its lobula centroid).
- **Per side:** g*, t*, every number of the fit's error, and the 12 g's DRA and outline scores.
- **Part 42's population in degrees:**
  - the median local degrees a column over its 77 counted right LPLC2 cells, against the 5 it used;
  - the direction of its mean position (lattice 18.84, 20.97);
  - at that point, the angle from the horizontal of the lattice's two diagonals, (+1, +1) and (-1, +1) in male-cns's own indices. Part 42 turned the lattice 45 degrees so that its diagonals became the frame's axes; it did not claim which is azimuth.

**EXPECTATION:** "CALIBRATED", about 40 %; "IN PART", about 40 %; "NOT CALIBRATED", about 20 %.
- The DRA is a narrow strip along the dorsal rim in both, and male-cns has about as many DRA photoreceptors a side (74 to 83) as FAFB has DRA columns (42, two photoreceptors a column).
- But these are different flies, with about 110 more columns a side here. A rigid index map drifts where the two lattices differ, and the strip lies along one edge: the dorsal rim should fit best and the ventral eye least.
- An oval eye's outline is nearly symmetric. The outline's choice may differ from the DRA's between near-mirror orientations, which reads NOT CALIBRATED even if the DRA's fit is right.

**What it would not say.**
- The male fly's own eye: the directions are the micro-CT eye's (another fly), matched by Zhao to FAFB's female medulla. Male and female eyes are not the same; said, not tested.
- Whether the two eyes are mirror images.
- The head's posture in Ache's or Klapoetke's rigs: Zhao's elevation is from the eye's own equator, not from a rig's horizon.
- Anything about a cell's receptive field beyond its dendrite's centroid.
- No model is re-run. A population on calibrated positions is its own round, registered first.

**The code, after this commit:**
- `tools/maleCnsEyeLattice.py`: the male-cns inputs, read-only, to `vendor/male-cns/`.
- `tools/flyEyemapRead.py`: Zhao's three files to a JSON OUTSIDE this repository (it refuses a path inside it).
- `brain/flyLatticeCalibration.mjs`: the alignment, the angles and the reading, with its gate.
- `tools/ship/takeFlyLatticeCalibration.mjs`: --write once to `brain/flyLatticeCalibrationRun.json`, committed unread, then --read once.

## Part 47. THE LATTICE CALIBRATION, RESULT (2026-11-30; `brain/flyLatticeCalibrationRun.json`, run once, committed unread at `ef4ced3cc`, then read ONCE): **NOT CALIBRATED**

**Before the run:**
- The code and its gate (`brain/flyLatticeCalibration-selfcheck.mjs`, 49 rows on synthetic maps, no FAFB value) were sabotaged: 38 mutants, every one red by name. Eight went 0 red first and got a row each (logged in the gate's header).
- The gate's first run caught its own error: the outline's shift on a male-cns lattice fatter than Zhao's ties across shifts, and the registered tie-break takes the smaller one. The rows now ask for that.
- The male-cns landmarks were committed first (`03e32158`, `vendor/male-cns/eye-lattice-landmarks.json`), and the orrery recorded them in a commit touching no vendor file.

**THE READING (fixed first): NOT CALIBRATED.** On BOTH sides the DRA's choice of symmetry differs from the outline's, and on the right the DRA's mean distance is above 2 columns.

| | right | left |
|---|---|---|
| the fit (the DRA's choice) | R3 + (38, -22) | R4S + (-55, -22) |
| the outline's choice | R1 + (-37, -19) | R1 + (-37, -19) |
| the outline's shift for g\* | (20, -19), 19.7 columns from t\* | (-37, -19), 16.7 columns from t\* |
| DRA columns on Zhao's DRA | 15 of 42 | 14 of 41 |
| the DRA's mean distance | **2.99 columns** | 1.96 columns |
| the DRA's mean angle | 14.4 degrees (38 on the map) | 10.1 degrees (38 on the map) |
| Zhao's columns that receive one | 41.0 % | 47.8 % |
| male-cns columns on none | 567 of 886 | 503 of 875 |
| cells inside | 28.8 % of 146 | 40.0 % of 165 |

No cell was dropped.

**Against the expectation (written first):** "CALIBRATED", about 40: NO. "IN PART", about 40: NO. "NOT CALIBRATED", about 20: YES.

**Part 42's population, reported as registered, and meaningless under a rejected fit:** its mean position falls at azimuth 144.3, elevation 22.4 degrees, outside the map. 19 of its 77 counted cells are inside, with a median of 5.18 degrees a column (Zhao's spacing wherever this fit put them, not at the population). Neither diagonal's step is inside. **Nothing here replaces Parts 42-45's 5 degrees a column.**

**FOUND AFTER THE READ (diagnosis, not a verdict; computed from the committed run, the committed landmarks and Zhao's map outside the repository; nothing above changes):**
- **The DRA alone barely tells the orientations apart.** Across the 12 symmetries its best counts are 15, 14, 13, 13, 12, 12, 11, 10, 9, 9, 8, 7 of 42 on the right, and 14, 14, 13, 12, ... of 41 on the left.
- **Both DRA sets look like rim strips** (not a mis-indexing of either):
  - Zhao's: 42 columns, a main piece of 31 (6 pieces), 22 on the map's rim;
  - male-cns right: 42 columns, a main piece of 35, 22 on its lattice's rim;
  - male-cns left: 41 columns, a main piece of 35, 22 on its rim (40 of the 41 are Mi1 columns).
- **Under the registered convention the outline fits badly too.** Its best covers 562 (right) and 561 (left) of Zhao's 778 columns (72 %), tied exactly across four orientations. Under the outline's choice the DRA lands 8.5 and 9.1 columns from Zhao's.
- **THE CAUSE: THE REGISTERED CONVENTION STEP WAS WRONG.** With the male-cns indices taken as the server gives them (no (a, -b)):
  - the outline's best covers **all 778** of Zhao's columns on both sides, by R0S (the index swap) at shift (-18, -18) right and (-19, -19) left;
  - the DRA then lands **1.40 columns** (right) and **0.69** (left) from Zhao's DRA (1 and 15 exactly on);
  - the next orientations still cover 776 to 777 (R5, R2), so the outline alone barely separates them either. At its own best shift under R0S the DRA puts 28 (right) and 24 (left) columns on, against 20 and 19 for R5.
- **Why the measurement misled:** in the medulla neither diagonal is near the side's length. Both run 1.3 to 1.6 times it, in both volumes, and the shorter diagonal is not reliably the neighbour. (FAFB's was measured over all 778 columns; male-cns's over a central 11 x 11 block.) The registration rested on that measurement. **It is this round's fault, not the data's.**
- **Fixing the convention alone would not have passed Part 46's reading.** With indices unconverted, the DRA's own choice is R0 + (-18, -22) on the right, not the outline's R0S. On the left it is R0S + (-20, -19), one column from the outline's. The DRA is too weak a landmark to choose the orientation by itself.

**What it would not say.** Everything Part 46 listed. Also: the after-the-read numbers above were looked for once the reading was in. They are the reason for a next round, not a result.

**What it leaves.** The backlog entry `fly-lattice-calibration` stays OPEN. **The next round, registered first, saying plainly that the numbers above were seen:**
- male-cns indices as the server gives them: the third neighbour (1, 1), as the outline shows, the same as Zhao's;
- the fit chosen by the outline (the share of Zhao's columns covered), with the DRA's mean distance under that fit as the check;
- the bands fixed before the run, knowing that 1.40 and 0.69 were seen.

Until then Parts 42-45 stay on 5 degrees a column, unverified.

## Part 48. THE CORRECTED LATTICE CALIBRATION, REGISTERED (2026-11-30; backlog `fly-lattice-calibration`; before its code and before its run)

Keith, 2026-11-30: "lets do the corrected calibration round". Part 47 read NOT CALIBRATED, and after the read found the registered convention step (a, -b) wrong. This round takes the male-cns indices as the server gives them, and lets the outline narrow the fits and the DRA choose among them.

**SEEN BEFORE THIS WAS WRITTEN (said plainly; this round is NOT blind).** Everything in Part 47, and in particular, with the indices as given:
- the outline's best covers all 778 of Zhao's columns on both sides, by R0S (the index swap), at shifts (-18, -18) right and (-19, -19) left (the registered tie-breaks);
- other orientations cover 773 to 777 (R5, R2, R3S);
- under the outline's best, the DRA's mean distance is 1.40 columns (right) and 0.69 (left);
- at each orientation's own best DRA shift (with no outline constraint), R0S puts 28 (right) and 24 (left) DRA columns on, and R5 puts 20 and 19.
- **Also seen before Part 46 and set aside then:** counting neighbouring pairs of columns, (1, 1) pairs outnumber (1, -1) pairs in all three lattices: male-cns right 849 against 819, left 839 against 809; Zhao's 743 against 717. That agrees with the outline, not with the medulla-distance measurement Part 46 used. Why male-cns's medulla distances point the other way is NOT known.
- **Not seen:** where the DRA chooses within the outline's set; the margin to the next orientation; how many cells fall inside; every per-cell angle; and Part 42's scale.

**THE INPUTS: Part 46's, unchanged** (Zhao's map at 99d2a43 from outside the repository; `vendor/male-cns/eye-lattice-landmarks.json`; the 311 cells at the same centroids). **The one change: male-cns (a, b) is used as given.**

**THE ALIGNMENT (fixed now). Each side alone, onto Zhao's right eye.**
- **The candidates:** T(c) = g(c) + t, with Part 46's 12 symmetries and every integer shift.
- **THE OUTLINE'S SET:** every (g, t) under which at least 99 % of Zhao's 778 columns (771) receive a male-cns column.
- **THE FIT:** in the outline's set, the (g, t) with the smallest DRA mean distance (Part 46's measure: the mean plane distance from each mapped male-cns DRA column to the nearest Zhao DRA column). Ties go to more DRA columns on, then to more of Zhao's columns covered, then to the smaller |t1| + |t2|, then to t in lexical order, then to g in Part 46's order.
- **THE RUNNER-UP:** the best candidate of the set, by the same order, whose g differs from the fit's.
- **The left side** is mirrored as in Part 46. Part 1 found the two sides' lattices indexed alike in lattice units while LPLC2's arms point in mirrored directions; so the left lattice is expected to take the SAME g as the right.

**THE ANGLES:** Part 46's, unchanged (the plane, the triangle, the interpolation, inside and outside, Zhao's conversion, local degrees a column).

**THE READING OF THE CALIBRATION, fixed now.**
- **"CALIBRATED"** iff all of these hold:
  - (1) on each side the outline's set is not empty, and (2) the fit's DRA mean distance is at most 1.0 column;
  - (3) on each side the runner-up's DRA mean distance is at least 0.5 column more than the fit's (or there is no runner-up);
  - (4) on each side at least 80 % of the LC4 and LPLC2 cells are inside;
  - (5) the two sides' fits have the same g.
- **"NOT CALIBRATED"** iff on either side the outline's set is empty or the fit's DRA mean distance is above 2.0 columns, or the two sides' g differ.
- **Otherwise "IN PART".**

**THE READING OF PART 42'S SCALE, fixed now** (read only if the calibration is not NOT CALIBRATED; the right side's fit):
- **The steps:** at the right population's mean lobula-plate position (lattice 18.84, 20.97), the two diagonal steps Part 42 took as its axes, (+1, +1) and (-1, +1) in male-cns's own indices. Part 42 gave each 5 sqrt(2) = 7.07 degrees.
- **"PART 42'S SCALE HOLDS"** iff both steps are between 5.3 and 8.8 degrees (7.07 +- 25 %). **Otherwise "PART 42'S SCALE DOES NOT HOLD".**
- **Reported, not read:**
  - the angle between the two steps (Part 42: 90 degrees) and each one's angle from the horizontal;
  - the median local degrees a column over Part 42's 77 counted cells;
  - the counted cells' largest angle from the population's centre (Part 42 counted to 75 degrees at 5 a column).
- **A structural fact, not data:** with (1, 1) a neighbour, the (+1, +1) step is one column and (-1, +1) is sqrt(3) columns, at right angles in the plane. So on a locally even map the two steps differ by sqrt(3).

**ALSO REPORTED:** per side, the outline's set's size, the number of shifts for the fit's g in the set and their largest plane distance from the fit's shift (how far the outline lets the lattice slide), the DRA's on-count, mean distance and mean angle, Zhao's columns covered, the 12 orientations' best cover, and every cell's angles.

**EXPECTATIONS.**
- **The calibration:** "CALIBRATED", about 45 %; "IN PART", about 40 %; "NOT CALIBRATED", about 15 %.
  - (1) and (5) are close to known from Part 47, and (2) is near (1.40 and 0.69 were at one shift of the set).
  - (3) and (4) are not known. R5 also covers almost everything, and the male lattice's extra ring may leave edge cells outside.
- **Part 42's scale:** "DOES NOT HOLD", about 60 %. If a column is near 5 degrees, the (+1, +1) step falls below 5.3. 5.18 degrees a column was seen under Part 46's rejected fit, somewhere else on the map.

**What it would not say.** Part 46's list. Also: the fit and much of the reading were shaped by numbers already seen (above). This round's evidence is the part not seen: the DRA's choice within the outline's set, its margin, the cells, the angles and Part 42's scale.

**The code, after this commit.** `brain/flyLatticeCalibration.mjs` gains this round's functions beside Part 46's, which keep their registered behaviour. The command takes `--round 48` and writes `brain/flyLatticeCalibration48Run.json`, once, committed unread, then read once.

## Part 49. THE CORRECTED LATTICE CALIBRATION, RESULT (2026-11-30; `brain/flyLatticeCalibration48Run.json`, run once, committed unread at `29a95be56`, then read ONCE): **IN PART**, and **PART 42'S SCALE DOES NOT HOLD**

**Before the run:**
- The round's code (`alignSide48`, `readCalibration48`, `readScale42`, `calibrate48`) and the command's `--round 48` were sabotaged: 27 mutants, every one red by name.
- Three went 0 red first and one crashed the gate (a crash is not a red); each got a row.
- Part 46's 38 mutants were re-run against the shared code: all red.

**THE READING OF THE CALIBRATION (fixed first): IN PART.** Every criterion holds on both sides but ONE: (3) on the LEFT, the runner-up is 0.23 columns behind the fit, under the 0.5 margin.

| | right | left |
|---|---|---|
| the outline's set | 18 candidates (at least 771 of 778) | 10 candidates |
| **the fit** | **R0S + (-20, -20)** | **R0S + (-19, -19)** |
| the DRA's mean distance | **0.33 columns** | **0.69 columns** |
| DRA columns on Zhao's | 28 of 42 | 15 of 41 |
| the DRA's mean angle | 1.3 degrees (40 on the map) | 2.9 degrees (31 on the map) |
| Zhao's columns covered | 99.1 % | 100.0 % |
| male-cns columns on none | 115 of 886 | 97 of 875 |
| the runner-up | R5 + (-20, -1), 1.48: margin 1.15 | R5 + (-19, -1), 0.92: **margin 0.23** |
| the fit's symmetry slides (the outline alone) | 7 shifts, up to 2.65 columns | 4 shifts, up to 1.00 column |
| cells inside | 95.9 % of 146 | 98.8 % of 165 |

- **Each symmetry's best cover** (right; the left within 2 of it): R0S 778, R5 776, R2 776, R3S 774, then 753 to 758.
- No cell was dropped. Both sides take the same symmetry, R0S.

**Against the expectation (written first):** "CALIBRATED", about 45: NO. "IN PART", about 40: YES. "NOT CALIBRATED", about 15: NO.

**THE READING OF PART 42'S SCALE (fixed first): PART 42'S SCALE DOES NOT HOLD.** At the right population's mean position:
- **the (+1, +1) step is 3.00 degrees** (below 5.3), at 87.7 degrees from the horizontal: **almost straight along elevation**;
- **the (-1, +1) step is 8.10 degrees** (inside the band), at -3.5 degrees: **almost straight along azimuth**;
- the angle between them is 91.2 degrees (Part 42: 90).

**Against the expectation:** "DOES NOT HOLD", about 60: YES. It fails the way the expectation said (the (+1, +1) step low), but further: 3.0 degrees where an even map at the local 4.8 degrees a column would give about 4.8. The two steps differ by 2.7 times, not sqrt(3). The eye's lattice is stretched there.

**Reported, not read.**
- **Part 42's population:**
  - its mean position looks at **azimuth 62.0, elevation 4.6 degrees** (inside);
  - 75 of its 77 counted cells are inside, with a median of **4.80 degrees a column** (Part 42: 5);
  - the farthest counted cell inside is 77.2 degrees from the centre (Part 42 counted to 75 by its own frame).
- **What Part 42's frame got right and wrong.** Its turn by 45 degrees put its axes on elevation and azimuth to within 4 degrees. It scaled both at 7.07 degrees a step, where they are 3.0 vertically and 8.1 horizontally at the centre. So Parts 42-45's population is about 2.4 times too tall and about 1.15 times too narrow there, in degrees (a local figure: the map is not even).
- **Where the cells look (inside cells):**
  - right LC4: azimuth 4 to 135, elevation -67 to 65;
  - right LPLC2: azimuth 7 to 139, elevation -68 to 69;
  - left LC4: azimuth -142 to -5, elevation -63 to 71;
  - left LPLC2: azimuth -139 to -6, elevation -56 to 76.
- **Ache's loom position, said with its caveat:** Ache et al. 2019's disc was at azimuth 50, elevation 11 in their rig's frame. That is 13.5 degrees from the right population's centre IF the rig's frame were Zhao's and on the same side. Neither was checked.

**What it says.**
- **On the right, the calibration passes every registered criterion**: the DRA lands a third of a column from Zhao's, and 1.15 columns separate the next orientation.
- **On the left, the same symmetry wins**, the DRA lands 0.69 columns off, and nearly every cell is inside. But the DRA prefers R0S over R5 by only 0.23 columns. What holds the left on R0S is the right's choice and the outline (778 against 777), not the left's own DRA.
- **The registered convention error of Part 46 is confirmed in a registered run:** indices as given, both sides take R0S, and the fit is good.
- **Parts 42-45's geometry is off in degrees, not in orientation.** The population's size coding (theta\* 38.2 degrees, Part 43) was measured in degrees that are not the eye's. Re-placing the population at these angles is its own round.

**What it would not say.** Part 46's list (the male fly's own eye; whether the two eyes are mirror images; the rigs' head posture; receptive fields beyond dendrite centroids). Also:
- the left side's orientation rests on the right's and the outline's agreement more than on its own DRA;
- the fit's own numbers (1.40 and 0.69, R0S) were partly seen before this round was registered (Part 48 says which);
- the scale and the angles were not seen.

**What it leaves.**
- The backlog entry `fly-lattice-calibration` is DONE, IN PART. The per-cell angles are `brain/flyLatticeCalibration48Run.json` (credited to Zhao et al. 2025; none of their values).
- **The next round, registered first: Part 42's population re-placed at these angles** (`fly-lplc2-population-calibrated`). Each counted right LPLC2 at its calibrated azimuth and elevation, the frame a real angular map. Part 42's looms, readings and bands unchanged, so the size coding is re-measured in the eye's degrees.

## Part 50. THE POPULATION AT ITS CALIBRATED ANGLES, REGISTERED (2026-11-30; backlog `fly-lplc2-population-calibrated`; before its code and before any loom is run under it)

Keith, 2026-11-30: "register fly-lplc2-population-calibrated next, and fly". Part 49 gave every cell an azimuth and an elevation. It found Part 42's turn right and its scale wrong: at the population's centre a diagonal step is 3.0 degrees along elevation and 8.1 along azimuth, where Part 42 used 7.07 for both. This round re-runs Part 42's population with each cell at its calibrated angles. It re-measures the size coding (Part 43: theta\* 38.2 degrees, 11.3 ms later) in the eye's own degrees.

**SEEN BEFORE THIS WAS WRITTEN:**
- Everything in Part 49;
- that 88 of the 91 right LPLC2 cells are inside the map (Part 48's run);
- the centre's direction, azimuth 61.99, elevation 4.59 degrees.
- **Not seen:** how many cells fall within the reach, where they fall, and any loom under this placement.

**THE ONE CHANGE: WHERE THE CELLS ARE (fixed now).**
- **The cells:** the right LPLC2 cells of Part 48's run (`brain/flyLatticeCalibration48Run.json`), each at the azimuth and elevation of its lobula-plate centroid. **Only cells inside the map are placed**; an outside cell is dropped and counted.
- **The centre:** the direction of the population's mean lobula-plate position. That is Part 42's centre, now calibrated: Part 48's run, `population.centre`.
- **The frame:** the azimuthal equidistant projection about the centre.
  - A cell at angle rho from the centre, at bearing beta (from the local east, increasing azimuth, toward the local north, increasing elevation), is placed at x = rho cos(beta), y = rho sin(beta) degrees.
  - Rounded to whole degrees, as Part 42 rounded.
  - Distances from the centre are true angles, so the loom, centred on the centre, is a true disc in this frame.
  - Distortion away from the centre (the frame's tangential stretch) is not modelled, as Part 42's flat frame modelled none.
- **Counted:** a placed cell within 75 degrees of the centre (Part 42's reach: arms and territories reach 30 degrees, the disc 45), by its unrounded angle.
- **The cell's axes:** the frame's axes, as in Part 42. Part 49 found the lattice diagonals (the sub-fields' axes, Part 1) within 4 degrees of elevation and azimuth at the centre. So the arms lie along the local azimuth and elevation, the same arrangement Part 42 had after its turn. **The cell is Part 41's, unchanged and in its own degrees.** Its geometry comes from Klapoetke's physiology in degrees, not from the lattice, so the calibration does not touch it.

**EVERYTHING ELSE IS PART 42'S, UNCHANGED:**
- Ache's looms at r/v 10, 20, 40 and 80 ms, from 10 to 90 degrees, with 20 ms and 150 ms holds;
- the 240 x 240 degree frame at 1 degree a pixel, and layer 1 at 1 ms a frame;
- each cell's 90 x 90 window;
- P(t) the sum over counted cells;
- the peak, the fit t_peak = a (r/v) + b, and theta\* = 2 atan(-1 / a).

**THE READINGS, fixed now.**
- **Part 42's reading, unchanged:**
  - "A SIZE ENCODER" iff R^2 >= 0.95, a < 0, and theta\* is between 30 and 60 degrees;
  - "NOT A SIZE ENCODER" iff R^2 < 0.8 or a >= 0;
  - otherwise "IN PART".
- **THE SIZE AGAINST PART 43** (read only if a < 0):
  - "THE SIZE HELD" iff theta\* is within 5 degrees of Part 43's 38.2 (33.2 to 43.2 inclusive);
  - "THE SIZE MOVED" otherwise.
  - The 5 degrees is a stated choice: about one ommatidium, and smaller than Klapoetke's 35 to 50 band.
- **Reported, not read:** the cells placed and counted (Part 42: 77 counted); each r/v's peak time, size and height against Part 43's; the delay b against Part 43's 11.3 ms.

**EXPECTATIONS.**
- **Part 42's reading:** "A SIZE ENCODER", about 65 %; "IN PART", about 25 %; "NOT A SIZE ENCODER", about 10 %.
  - The straight line through the peak times came from the cell and the loom, not from the placement (R^2 1.0000 in Part 43).
- **The size:** "THE SIZE HELD", about 50 %; "THE SIZE MOVED", about 50 %.
  - The population is now about 2.4 times more crowded in elevation and slightly wider in azimuth. Crowding toward the centre should lower theta\*, and spreading should raise it; which wins is not known.

**What it would not say.** Part 42's and Part 49's caveats:
- one side;
- a projection that is true only in distance from the centre;
- a cell whose shape is not adapted to where it sits on the eye;
- the left side's calibration IN PART (not used here);
- the loom centred on the population, not at a rig's position;
- no Giant Fiber (Part 44's coupling on these traces would be its own round).

**The code, after this commit:** `brain/lplc2Population.mjs` gains `placeCellsCalibrated` beside Part 42's `placeCells`; `runLoom` is unchanged. `tools/ship/takeLplc2Population.mjs --calibrated [--write | --read]` writes `brain/lplc2PopulationCalibratedRun.json` once, committed unread, then read once.

## Part 51. THE POPULATION AT ITS CALIBRATED ANGLES, RESULT (2026-11-30; `brain/lplc2PopulationCalibratedRun.json`, run once, committed unread at `52057ccb0`, then read ONCE): **A SIZE ENCODER**, and **THE SIZE HELD**

**Before the run:** `placeCellsCalibrated` and `readSize50` and the command's `--calibrated` were sabotaged: 17 mutants, every one red by name on the first pass (logged in the gate's header). The gate printed only the counts seen before Part 50 (88 placed, 3 outside), not the counted number.

**THE READINGS (fixed first):**
- **Part 42's: A SIZE ENCODER.** R^2 **1.0000** (at least 0.95), a = -2.866 (below 0), **theta\* = 38.5 degrees** (between 30 and 60).
- **The size against Part 43: THE SIZE HELD.** 38.5 is within 5 degrees of 38.2.

| r/v | the population's peak, from contact (Part 43) | the disc then (Part 43) | peak height (Part 43) |
|---|---|---|---|
| 10 ms | -19.3 ms (-17.3) | 54.8 degrees (60.1) | 1.370e12 (6.08e11) |
| 20 ms | -46.6 ms (-46.6) | 46.5 degrees (46.5) | 2.207e12 (9.62e11) |
| 40 ms | -104.2 ms (-104.2) | 42.0 degrees (42.0) | 2.734e12 (1.18e12) |
| 80 ms | -219.4 ms (-219.4) | 40.1 degrees (40.1) | 2.656e12 (1.16e12) |

88 of the 91 right cells were placed (3 outside the map), and **87 were counted** (Part 42: 77). The fit is t_peak = -2.866 (r/v) + 10.1 ms: the population peaks **10.1 ms after** the disc reaches 38.5 degrees (Part 43: 11.3 ms; Ache's d2: 19 ms).

**Against the expectation (written first):**
- Part 42's reading: "A SIZE ENCODER", about 65: YES. "IN PART", about 25: NO. "NOT A SIZE ENCODER", about 10: NO.
- The size: "THE SIZE HELD", about 50: YES. "THE SIZE MOVED", about 50: NO.

**FOUND AFTER THE READ (comparison with Part 43's committed traces; not a verdict):**
- **The traces have almost the same shape.** Each normalised to its own peak, they correlate 0.9996, 0.9988, 0.9972 and 0.9931 at r/v 10, 20, 40 and 80 ms. They differ by at most 0.03 to 0.18 of the peak, most at the slow looms. They reach half their peak on the same frame (r/v 10 and 20 ms) or 2 and 10 ms apart (40 and 80 ms).
- **The calibrated population is about 2.3 times as large at every r/v** (2.25 to 2.31), with only 1.13 times as many cells counted. It is more crowded near the loom's centre (25 cells within 30 degrees against 19; median distance 41.1 against 43.4 degrees), and central cells answer a loom most.
- **The peak times are Part 43's to the millisecond at r/v 20, 40 and 80 ms.** Only the fastest loom moved, 2 ms earlier (the disc 54.8 against 60.1 degrees). The size coding comes from the cell and the loom; where the cells sit scales it and barely times it.

**What it says.**
- **Part 43's result survives the calibration.** In the eye's own degrees the right LPLC2 population is still a size encoder at about 38 degrees, peaking about 10 ms later. Part 49's 2.4 times taller error in the old frame did not matter to it.
- **The population is larger than Part 42 drew it** (about 2.3 times), because the calibrated cells crowd the centre. Part 45's Giant Fiber coupling fixed its scale at the population's own r/v 40 ms peak, so that scale would absorb the factor. Its timing comparison would be nearly unchanged, since the shapes nearly agree (not run: its own round if wanted).
- **The fastest loom is the one place the placement shows:** a peak 2 ms earlier, at a smaller size (54.8 against 60.1 degrees). That is the r/v where layer 1 reads the edge weakest (Part 43).

**What it would not say.** One side (the left's calibration is IN PART). A projection true only in distance from the centre. A cell not adapted to where it sits. The loom centred on the population, not at a rig's position. No Giant Fiber.

**What it leaves.** The backlog entry `fly-lplc2-population-calibrated` is DONE. **Candidates, neither registered:**
- **the loom off-centre:** the calibrated population lets a loom sit anywhere on the eye. Ache's disc at azimuth 50, elevation 11 is about 13.5 degrees from the centre, but only if the rig's frame were Zhao's, which nobody has checked;
- **the left side's population:** its calibration is IN PART (Part 49).

## Part 52. THE LEFT POPULATION AT ITS CALIBRATED ANGLES, REGISTERED (2026-11-30; before its code and before any loom is run under it)

Keith, 2026-11-30: "lets do the Two follow-ups" (Part 51's: the left side's population, and a loom off-centre). This is the first. Part 50's round, on the LEFT eye's LPLC2 cells.

**SEEN BEFORE THIS WAS WRITTEN:**
- Part 49's left calibration: R0S + (-19, -19), the DRA 0.69 columns off, **IN PART** (the runner-up R5 only 0.23 columns behind), 98.8 % of the left cells inside;
- that 93 of the 94 left LPLC2 cells are inside the map, at azimuth -139 to -6 and elevation -56 to 76;
- Part 51's right result (theta\* 38.5 degrees).
- **Not seen:** the left centre's direction, the cells counted, and any loom under this placement.

**THE PLACEMENT (fixed now): Part 50's, for the left side.**
- **The cells:** the left LPLC2 cells of Part 48's run inside the map, each at its lobula-plate centroid's azimuth and elevation (mirrored, so negative azimuth is the fly's left). Outside cells are dropped and counted.
- **The centre:** the direction of the left population's mean lobula-plate lattice position, through Part 48's LEFT fit, mirrored. This is the right side's definition (Part 50) applied to the left.
  - Part 48's run did not record it, so the command recomputes the left fit from Zhao's map (read from outside the repository, as before) and the committed landmarks.
  - **It refuses to run unless that fit is Part 48's recorded one** (R0S + (-19, -19)).
- **The frame, the counting and the cell:** Part 50's: the azimuthal equidistant projection about the centre, whole degrees, counted within 75 degrees; Part 41's cell with its arms along the local azimuth and elevation.
  - The disc and the cell are four-fold symmetric, so the left frame's mirror image changes nothing.
- **Everything else is Part 42's:** the looms, layer 1, the windows, the sum, the peak and the fit.

**THE READINGS (fixed now): Part 50's two, unchanged.**
- **Part 42's reading:** "A SIZE ENCODER" iff R^2 >= 0.95, a < 0 and theta\* is in 30-60; "NOT A SIZE ENCODER" iff R^2 < 0.8 or a >= 0; otherwise "IN PART".
- **The size against Part 43:** "THE SIZE HELD" iff theta\* is within 5 degrees of 38.2; otherwise "THE SIZE MOVED".
- **Reported, not read:** theta\* against the right's 38.5; the delay against 10.1 ms; the cells placed and counted; the heights.

**EXPECTATIONS.**
- "A SIZE ENCODER", about 75 %; "IN PART", about 20 %; "NOT", about 5 %.
- "THE SIZE HELD", about 70 %.
- Part 51 found the size coding set by the cell and the loom and barely by where the cells sit.

**What it would not say.**
- **Whether the left's orientation is right.** Its calibration is IN PART, and Part 51 says a placement change mostly scales the population. So a result like the right's does not confirm R0S over R5 on the left.
- Everything Part 50 would not say.

**The code, after this commit.** `placeCellsCalibrated` takes a side and an explicit centre. `tools/ship/takeLplc2Population.mjs --calibrated --side L --eyemap <json> [--write]`, and `--calibrated --side L --read`, write and read `brain/lplc2PopulationCalibratedLeftRun.json`, once, committed unread.

## Part 53. THE LEFT POPULATION AT ITS CALIBRATED ANGLES, RESULT (2026-11-30; `brain/lplc2PopulationCalibratedLeftRun.json`, run once, committed unread at `bd0e90ead`, then read ONCE): **A SIZE ENCODER**, and **THE SIZE HELD**

**Before the run:**
- The left placement and the command's `--side L` were sabotaged: 13 mutants, every one red by name. Part 50's 17 were re-run against the side-taking code: all red.
- **At the run:** the left fit, recomputed from Zhao's map, was Part 48's recorded R0S + (-19, -19), so the command ran. The left centre was inside the map and on the left.

**THE READINGS (fixed first):**
- **Part 42's: A SIZE ENCODER.** R^2 **0.9997**, a = -2.847, **theta\* = 38.7 degrees**.
- **The size against Part 43: THE SIZE HELD** (38.7 is within 5 of 38.2).

| r/v | left peak, from contact (right, Part 51) | the disc then (right) | left height (right) |
|---|---|---|---|
| 10 ms | -21.3 ms (-19.3) | 50.3 degrees (54.8) | 1.582e12 (1.370e12) |
| 20 ms | -46.6 ms (-46.6) | 46.5 degrees (46.5) | 2.604e12 (2.207e12) |
| 40 ms | -104.2 ms (-104.2) | 42.0 degrees (42.0) | 3.280e12 (2.734e12) |
| 80 ms | -219.4 ms (-219.4) | 40.1 degrees (40.1) | 3.253e12 (2.656e12) |

- **The left centre:** azimuth **-62.3**, elevation **8.2** degrees. That is the right's (62.0, 4.6) mirrored, to 0.3 degrees in azimuth and 3.6 in elevation.
- **The cells:** 93 placed (1 outside the map), **92 counted** (the right: 87).
- **The fit:** t_peak = -2.847 (r/v) + 8.9 ms, so the left population peaks 8.9 ms after the disc reaches 38.7 degrees (the right: 10.1 ms; Part 43: 11.3).

**Against the expectation (written first):** "A SIZE ENCODER", about 75: YES. "THE SIZE HELD", about 70: YES.

**What it says.**
- **The two eyes' populations encode the same size:** 38.7 and 38.5 degrees, each peaking about 10 ms later. The left is about 1.2 times larger, with 92 cells counted against 87.
- **Three placements now give the same peak times at r/v 20, 40 and 80 ms:** Part 43's frame, the right calibrated and the left calibrated, each to the millisecond. Only the fastest loom moves (-17.3, -19.3 and -21.3 ms).
- The size coding is the cell's and the loom's. Where the cells sit sets the height and, a little, the fastest loom's timing.
- **The left's two centres agree** (the mirrored right and the left's own) to a few degrees. That is consistent with the left fit's R0S, but per Part 52 it does not decide R0S over R5.

**What it would not say.** Part 52's list. In particular, nothing here tests the left's orientation.

**What it leaves.**
- The left-side candidate of Part 51 is DONE.
- **The loom off-centre (Part 51's other candidate) is BLOCKED.** It needs Ache et al. 2019's definition of their stimulus coordinates:
  - where 0 azimuth and 0 elevation are, and the signs;
  - the head's pitch;
  - which side the disc was on relative to the recorded Giant Fiber.
- **The paper could not be read from this session** (2026-11-30): cell.com, ScienceDirect and bioRxiv refused the fetch, and it is not in PubMed Central (PMID 30827912). Part 2's reading of it (from a copy Keith supplied) recorded the disc's position but not those definitions. Backlog `fly-lplc2-loom-off-centre`.

## Part 54. ACHE ET AL. 2019'S STIMULUS FRAME, READ (2026-11-30; backlog `fly-lplc2-loom-off-centre`; a reading, no round)

Read: the article and its Supplemental Information as Keith supplied them in this chat (two PDFs, the publisher's files: the 19-page article with STAR Methods and Figures S1 to S4, and the supplement alone). Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, published under CC BY 4.0. Quoted from the STAR Methods (pages e2-e3).

**What it says.**
- **The position.** "Visual stimulation for electrophysiology": "Dark on white looming disk stimuli were projected at 11 degrees elevation and 50 degrees azimuth relative to the fly's head position and expanded from 10 degrees to 90 degrees. For looming stimuli, the disk center remained constant while the disk radius increased."
- **The side.** "Electrophysiology": "The right GF, which was ipsilateral to the visual stimulus spherical projection screen, was visually targeted ..." **So the disc was on the fly's RIGHT**, the side of the recorded Giant Fiber and of this note's right population.
- **The display.** A DMD projector at 360 Hz, "back-projected at 768 x 768 resolution onto a 7-inch diameter hemisphere"; "All stimuli were corrected for distortion and irradiance differences due to projection."
- **The fly.** "cold-anesthetized at 4 degrees C and mounted on a pyramidal fly holder using UV-glue". The methods are "previously described" (refs 13, 19, 47: von Reyn et al. 2014 and 2017, Maimon et al. 2010), and the projector "see [13] for details".
- **Also:** the wild-type controls of Figure 2B and S1 were at "45 degrees azimuth and 45 degrees elevation". The FlyPEZ behaviour had the loom at "11 degrees elevation (fixed), and 51 +- 15 degrees azimuth" (LPLC2 x TNT, median and interquartile range), on domes covering 360 degrees of azimuth and 120 of elevation.

**What it does NOT say.**
- The head's pitch, and whether 0 elevation is the head's horizontal plane or the eye's equator.
- Where 0 azimuth is beyond "relative to the fly's head position".
- The refs it defers to were not read here (von Reyn 2014 and 2017 are not in PubMed Central).

**Against Zhao's frame** (0 azimuth the front of the head, by the eyes; elevation from the eye's own equator):
- the azimuth is the same kind of angle (from the head's front, to the side of the disc);
- **the elevation can differ by the unknown angle between Ache's head horizontal and the eye's equator.** Klapoetke et al. 2017's imaging rig put the equator 55 degrees below the horizontal (Part 2), but that was a different rig and preparation, and it says nothing about Ache's.

**Also in it, for later:** Figure 4B plots the Giant Fiber's peak times against r/v in the fly (LC11 x Kir controls, LPLC2 x Kir and LC4 x Kir), with the rho and eta model lines. These are the data Part 45 said this repository lacked. They can be read off the plot; nothing here does that.

## Part 55. THE LOOM AT ACHE'S POSITION, REGISTERED (2026-11-30; backlog `fly-lplc2-loom-off-centre`; before its code and before any loom is run under it)

Keith, 2026-11-30: "lets do the Two follow-ups" (the second), and he supplied Ache's paper (Part 54). Every population round so far centred the loom on the population. This one puts it where Ache et al. 2019 recorded the Giant Fiber: on the right, at azimuth 50 and elevation 11.

**SEEN BEFORE THIS WAS WRITTEN:**
- Part 54;
- the right population's centre (azimuth 61.99, elevation 4.59: Part 48's run);
- the three loom positions below lie 13.5, 18.1 and 28.7 degrees from it (computed from those two directions alone).
- **Not seen:** the cells counted about any of the three, and any loom.

**THE LOOM'S POSITION (fixed now).**
- **Azimuth +50** (the fly's right), in Zhao's frame.
- **Elevation 11 in Zhao's frame, AND at 11 - 20 = -9 and 11 + 20 = +31.** Part 54 found that Ache does not state the head's pitch or where 0 elevation is. So the elevation is run at Ache's number and 20 degrees either side.
  - The 20 degrees is a stated choice that brackets an unknown pitch. It is NOT a measured offset.

**THE PLACEMENT (fixed now): Part 50's, about the LOOM's centre instead of the population's.**
- The right LPLC2 cells inside Part 48's map, at their lobula-plate centroids' calibrated angles.
- The azimuthal equidistant frame about the loom's centre, so the disc is a true disc and a cell's distance from the frame's centre is its true angle from the loom's centre.
- Whole degrees; **counted within 75 degrees of the loom's centre**, so the counted set can differ from Part 50's.
- Part 41's cell, its arms along the local azimuth and elevation of the frame's centre, as before (not re-aligned per cell).
- **Everything else is Part 42's:** the looms (r/v 10, 20, 40, 80 ms; 10 to 90 degrees), layer 1 at 1 ms, the windows, the sum, the peak and the fit.

**THE READINGS (fixed now).**
- **At Ache's elevation (11):**
  - Part 42's reading, unchanged: "A SIZE ENCODER" iff R^2 >= 0.95, a < 0 and theta\* is in 30-60; "NOT A SIZE ENCODER" iff R^2 < 0.8 or a >= 0; otherwise "IN PART".
  - **The size against the centred loom:** "THE SIZE HELD OFF-CENTRE" iff theta\* is within 5 degrees of Part 51's 38.5 (33.5 to 43.5 inclusive); otherwise "THE SIZE MOVED OFF-CENTRE".
- **Across the three elevations:** "ROBUST TO THE PITCH" iff all three read A SIZE ENCODER AND their theta\* span at most 5 degrees (largest minus smallest); otherwise "PITCH-SENSITIVE".
- **Reported, not read:** each elevation's cells counted, peak times, sizes, heights, theta\* and delay, against Part 51's centred loom.

**EXPECTATIONS.**
- At 11: "A SIZE ENCODER", about 80 %; "THE SIZE HELD OFF-CENTRE", about 70 %.
- "ROBUST TO THE PITCH", about 60 %.
- Parts 51 and 53 found the size coding set by the cell and the loom, barely by where the cells sit. But a loom 29 degrees off the centre leaves fewer cells around it on one side, and the fastest loom moved with every placement.

**What it would not say.**
- **Ache's own frame:** if their elevation is not within 20 degrees of Zhao's, none of the three is their position.
- The rig's display geometry (a hemisphere, corrected; nothing here models a screen).
- Part 50's list (a projection true only in distance from the centre; a cell not adapted to where it sits).
- **No Giant Fiber.** Coupling these traces to Ache's model, at the position that model was fit at, is the next step and its own registration. So is reading Figure 4B's fly data off the plot.

**The code, after this commit.** `placeCellsCalibrated` already takes a centre. A reading function for the size and the pitch is added. `tools/ship/takeLplc2Population.mjs --calibrated --ache [--write | --read]` writes `brain/lplc2PopulationAcheRun.json` (the three elevations), once, committed unread, then read once.

## Part 56. THE LOOM AT ACHE'S POSITION, RESULT (2026-11-30; `brain/lplc2PopulationAcheRun.json`, run once, committed unread at `3d86e27e3`, then read ONCE): **A SIZE ENCODER**, **THE SIZE HELD OFF-CENTRE**, and **PITCH-SENSITIVE** (by 0.11 degrees)

**Before the run:** `ACHE55`, `readSize55`, `readPitch55` and the command's `--ache` were sabotaged: 12 mutants, every one red by name on the first pass (logged in the gate's header).

**THE READINGS (fixed first):**
- **Part 42's, at Ache's elevation 11: A SIZE ENCODER.** R^2 0.99985, a = -2.656, **theta\* = 41.3 degrees**.
- **The size against the centred loom: THE SIZE HELD OFF-CENTRE.** 41.3 is within 5 of Part 51's 38.5.
- **Across the elevations: PITCH-SENSITIVE.** All three are size encoders, but their theta\* span **5.111 degrees** against the registered 5.
  - **The reading turned on 0.11 degrees**, said plainly. The line was a stated choice (Part 55), and the result sits on it.

| the loom at azimuth 50, elevation | from the population's centre | counted (centred: 87) | theta\* | delay | R^2 | peak times at r/v 10 / 20 / 40 / 80 ms |
|---|---|---|---|---|---|---|
| -9 | 18.1 degrees | 79 | 38.7 | 8.7 ms | 0.99987 | -19.3 / -49.6 / -104.2 / -219.4 |
| **11 (Ache's)** | 13.5 degrees | 83 | **41.3** | 5.5 ms | 0.99985 | -22.3 / -46.6 / -100.2 / -207.4 |
| 31 | 28.7 degrees | 76 | 36.2 | 13.5 ms | 0.99921 | -20.3 / -44.6 / -108.2 / -232.4 |
| (centred, Part 51) | 0 | 87 | 38.5 | 10.1 ms | 1.0000 | -19.3 / -46.6 / -104.2 / -219.4 |

- **Heights at r/v 40 ms:** 2.56e12 (-9), **3.80e12 (11)**, 2.20e12 (31). The centred loom gave 2.73e12.

**Against the expectation (written first):**
- At 11: "A SIZE ENCODER", about 80: YES. "THE SIZE HELD OFF-CENTRE", about 70: YES.
- "ROBUST TO THE PITCH", about 60: NO (by 0.11 degrees).

**What it says.**
- **Wherever the loom sits in this range, the population is a size encoder.** R^2 is at least 0.999 at every position, and theta\* stays in 36 to 41 degrees.
- **But the preferred size moves with the loom's position.** At Ache's position it is 41.3 degrees, 2.8 more than centred. At 20 degrees higher it is 36.2, 2.3 less. The size coding is no longer independent of placement once the loom is off the population's centre: the slow looms' peak times move too (r/v 80 ms: -207.4 at 11, -232.4 at 31, against -219.4 centred). Parts 51 and 53 moved only the fastest.
- **At Ache's own position the response is the largest** (1.4 times the centred loom's at r/v 40 ms), with 83 cells counted.
- **Reported, not read: at Ache's position, theta\* is 41.3 degrees, against the 42 degrees Ache's fitted LPLC2 term peaks at** (their C3, Part 2). No reading was registered on this, and the delay (5.5 ms) is far from their 19 ms.

**What it would not say.**
- **Whether elevation 11 in Zhao's frame is Ache's 11.** Part 54: their pitch is not stated. The bracket shows the answer moves by about 2.5 degrees of theta\* for 20 degrees of elevation.
- The rig's screen geometry. Part 50's list. No Giant Fiber.

**What it leaves.**
- The backlog entry `fly-lplc2-loom-off-centre` is DONE.
- **The next round, registered first (`fly-lplc2-population-gf-ache`):** Part 44's coupling (the population in place of Ache's V_LPLC2), now on the traces at Ache's own position (elevation 11). Read against Ache's Figure 4B fly data, read off the plot, as well as against their model.

## Part 57. THE POPULATION'S GIANT FIBER AT ACHE'S POSITION, AGAINST THE FLY, REGISTERED (2026-11-30; backlog `fly-lplc2-population-gf-ache`; before its code, before the fly's values are taken off the figure, and before any coupling is computed)

Keith, 2026-11-30: "yes" to `fly-lplc2-population-gf-ache`. Part 45 coupled the population to Ache's Giant Fiber model and could read it only against that model: the fly's data were not in the repository. Ache's Figure 4B is now in hand (Part 54), and Part 56 gave the calibrated population's traces at Ache's own loom position.

**SEEN BEFORE THIS WAS WRITTEN:**
- Part 56's traces at elevation 11 (population peaks -22.3, -46.6, -100.2 and -207.4 ms; theta\* 41.3);
- Part 45's numbers (Ache's model peaks at -2.3, -29.6, -81.2 and -183.4 ms on Part 42's grid; Part 45's coupled peaks);
- **Figure 4B as a picture**, at the page's resolution when the PDF was read in this chat. The black controls' course was glimpsed; no value was read off it;
- that the PDF draws Figure 4 as vector paths (page 8: 410 curves, no raster image).
- **Not seen:** any value taken off Figure 4B, and the coupled Giant Fiber's peaks.

**THE FLY'S PEAK TIMES (the method, fixed now).**
- **The source:** the publisher's PDF Keith supplied, article page 1079 (PDF page 8). Figure 4B: "Time of peak GF looming response across looming r/v values for LC11 x Kir control (black) ... Time is relative to 'time to contact' when the virtual object would reach a 180 degree subtended retinal angle". That is this note's convention (peak times from contact, negative before it).
- **The panel's frame:** from the PDF's own drawing coordinates.
  - The y axis by its tick labels 50, 0, -50, -100, -150, -200; the x axis by 10, 20, 40, 80. Each is a least-squares line from a label's position (the tick mark's, if one is drawn there) to its value.
  - **The read error, e_read,** is the larger of 1 ms and the largest residual of the y fit, in ms.
- **The controls:** the black series of panel 4B (stroke and fill near black). At each of r/v 10, 20, 40 and 80, the series' marker centre, or its polyline vertex if it has no markers, nearest that r/v's x. Mapped to ms through the y fit.
- **The extraction is a tool** (`tools/ache2019Fig4b.py`, read-only, the PDF given by path from outside the repository). It writes `brain/ache2019Fig4b.json` with the four values, e_read, the fits and the citation (CC BY 4.0, credited). That file is committed BEFORE the coupling is computed. If a series cannot be told apart unambiguously, the tool stops and says so; nothing is guessed.

**THE COUPLING (fixed now): Part 44's, unchanged, on Part 56's elevation-11 traces.**
- V_GF = W_LPLC2 s P + W_LC4 V_LC4 + W_i1 V_i1 + W_i2 V_i2, with Ache's components and weights and the module's 2.5 ms smoothing, on the population's own 1 ms grid (`gfWithPopulation`).
- **s is fixed** so that the population's r/v 40 ms peak becomes Ache's C2 = 1.7 mV. One s for all four r/v.
- The peak time is the frame of the largest smoothed V_GF.

**THE READINGS, fixed now.**
1. **Against the fly.** The margin at each r/v is the larger of 5 ms and a fifth of |t_fly|, plus e_read.
   - "AS THE FLY" iff the coupled peak is within the margin of the fly's at every r/v.
   - "NOT AS THE FLY" iff two or more r/v are beyond twice the margin.
   - Otherwise "IN PART".
2. **Against Ache's model (Part 44's reading, unchanged):** the margin is max(5 ms, |t_Ache| / 5), giving "AS ACHE'S MODEL", "NOT AS ACHE'S MODEL" or "IN PART" by the same rules.
3. **Closer to the fly:** "CLOSER TO THE FLY THAN ACHE'S MODEL" iff the mean |t_GF - t_fly| over the four r/v is smaller than the mean |t_Ache - t_fly| (Ache's model on the same grid). Otherwise "NOT CLOSER".
- **Reported, not read:** the peak heights; Part 45's coupled peaks against the fly; the population's own theta\* against the fly's line.

**EXPECTATIONS.**
- Against the fly: "AS THE FLY", about 30 %; "IN PART", about 45 %; "NOT AS THE FLY", about 25 %.
  - Part 45's coupling peaked earlier than Ache's model at the slow looms, by 18 to 25 ms. At Ache's position the population's theta\* is nearer Ache's 42 degrees, but its lag is shorter (5.5 against 19 ms).
- Against Ache's model: "IN PART", about 50 %.
- Closer: "CLOSER", about 40 %.

**What it would not say.**
- The fly's spread: Figure 4B gives population means without error bars, so the margin is a stated choice, not a statistic.
- Whether elevation 11 is Ache's elevation (Part 54); Part 56's PITCH-SENSITIVE result says theta\* moves about 2.5 degrees for 20 degrees of elevation.
- The other three components are Ache's fits. The comparison is of peak times only, not of the potential's shape.

**The code, after this commit.** `tools/ache2019Fig4b.py` writes `brain/ache2019Fig4b.json`, committed and read before the coupling. Then `tools/ship/takeLplc2Population.mjs --gf --ache [--write | --read]` writes `brain/lplc2PopulationGfAche.json` once, committed unread, then read once.

## Part 58. THE POPULATION'S GIANT FIBER AT ACHE'S POSITION, AGAINST THE FLY, RESULT (2026-11-30; `brain/lplc2PopulationGfAche.json`, run once, committed unread at `34a07b487`, then read ONCE): **NOT AS THE FLY**, **IN PART** against Ache's model, **NOT CLOSER**

**Before the run:**
- **The fly's values were committed first** (`993887abf`, `brain/ache2019Fig4b.json`). `tools/ache2019Fig4b.py` took them off Figure 4B's vector drawing:
  - the axes from their tick bars, checked against the labels' glyphs and minus bars;
  - the four black circles over r/v 10, 20, 40 and 80 ms;
  - the y fit's residual is 0.001 ms, so e_read is the registered 1 ms floor;
  - the black polyline's nearest vertices agree with the circles to 1.2-2.0 ms, as expected of a filled line's outline.
- **The fly's peak times: -2.0, -17.8, -64.1 and -163.0 ms.**
- The readings and the command were sabotaged: 14 mutants, every one red by name. The gate's first run caught its own fixture error (logged).

**THE READINGS (fixed first):**
1. **Against the fly: NOT AS THE FLY.** Two r/v (20 and 40 ms) are beyond twice their margin.
2. **Against Ache's model (Part 44's): IN PART.** One r/v (20 ms) is beyond twice its margin, r/v 10 ms sits exactly at twice (10.0 ms against 5.0), and r/v 40 and 80 are within.
3. **Closer: NOT CLOSER.** The mean |error| against the fly is 28.8 ms for the population-driven Giant Fiber and 12.4 ms for Ache's model.

| r/v | coupled GF | Ache's model | THE FLY | coupled - fly | margin | (coupled - fly) / margin |
|---|---|---|---|---|---|---|
| 10 ms | +7.7 ms (2.49 mV) | -2.3 ms | -2.0 ms | +9.7 | 6.0 | 1.62 |
| 20 ms | -43.6 ms (2.16 mV) | -29.6 ms | -17.8 ms | -25.8 | 6.0 | **4.30** |
| 40 ms | -98.2 ms (2.55 mV) | -81.2 ms | -64.1 ms | -34.1 | 13.8 | **2.46** |
| 80 ms | -208.4 ms (2.41 mV) | -183.4 ms | -163.0 ms | -45.4 | 33.6 | 1.35 |

The scale: s = 4.471e-13 mV per unit (the elevation-11 population's r/v 40 ms peak made 1.7 mV).

**Against the expectation (written first):**
- Against the fly: "AS THE FLY", about 30: NO. "IN PART", about 45: NO. "NOT AS THE FLY", about 25: YES.
- Against Ache's model: "IN PART", about 50: YES.
- "CLOSER", about 40: NO.

**FOUND AFTER THE READ (Part 42's fit applied to each set of four peak times; not a verdict):**

| | a | b (the lag after theta\*) | R^2 | theta\* |
|---|---|---|---|---|
| **the fly** | -2.337 | 25.9 ms | 0.9971 | **46.3 degrees** |
| Ache's model | -2.580 | 22.6 ms | 0.9999 | 42.4 degrees |
| the coupled GF | -2.974 | 25.9 ms | 0.9894 | 37.2 degrees |

- **The fly's Giant Fiber behaves like a size encoder at about 46 degrees.** Ache's model is at 42, and the population-driven model at 37.
- **Both models peak too early at the slow looms**, the population-driven one about twice as early (by 26 to 45 ms, against 12 to 20 for Ache's model).
- At the fastest loom the population-driven model peaks 10 ms too late, where Ache's model is right. That is the population's weakness at r/v 10 ms (Part 43), which leaves the peak to LC4's velocity term.

**What it says.**
- **Against the fly itself, the connectome-placed LPLC2 population does worse than Ache's fitted Gaussian.** Its size threshold (41.3 degrees at Ache's position, Part 56) comes out about 37 degrees through the Giant Fiber model. The fly's is about 46.
- **The population's lag is part of the gap.** It peaks 5.5 ms after its theta\* (Part 56), where Ache's fit carries a 19 ms delay for its size term (d2), and the coupling adds no transmission delay (Part 44's rule: P carries its own lag).

**What it would not say.**
- The fly's spread (Figure 4B gives means; the margin is a stated choice).
- Whether elevation 11 is Ache's (Part 54). By Part 56 that moves theta\* about 2.5 degrees for 20 degrees of elevation, not 9.
- That the population model is wrong rather than its coupling. Ache's other three components and their weights were fitted with Ache's own V_LPLC2 in place.

**What it leaves.** The backlog entry `fly-lplc2-population-gf-ache` is DONE. **Candidates, none registered:**
- a transmission delay between LPLC2 and the Giant Fiber, which the coupling does not have (Ache's d2 is 19 ms; the population's own lag is 5.5);
- the population's size threshold under the fly's effective one: what in the cell (Part 41) sets 38 to 41 degrees;
- refitting Ache's other weights with the population in place of their Gaussian. That is a fit, and would need its own held-out test.

## Part 59. A TRANSMISSION DELAY BETWEEN THE POPULATION AND THE GIANT FIBER, REGISTERED (2026-11-30; before its code and before it is computed)

Keith, 2026-11-30: "Let's do the next 3 options" (Part 58's candidates). This is the first: Part 57's coupling with the population's term delayed.

**THIS ROUND WAS MOTIVATED BY PART 58'S MISS** (the population-driven Giant Fiber peaked 26 to 45 ms too early at the slow looms). Said plainly, so the delay must not be chosen to close that gap.
- **The delay is not fitted. It is Ache's measured latency:** d1 = 19 ms, "measured from the latency from the time of disk appearance to the transient GF response in LPLC2 x Kir GF recordings" (STAR Methods, GF Model). Ache's model gives its size term the same delay ("set to 19 ms to match d1").
- The population's layer 1 and cell model motion detection, but not phototransduction or the synapses on the way to the Giant Fiber. Part 44 added no delay, on the argument that P carries its own lag. That lag (5.5 ms after theta\*, Part 56) is the computation's, not the transport's.

**SEEN BEFORE THIS WAS WRITTEN:** everything of Parts 56-58. **Not seen:** the delayed coupling's peaks.

**THE ONE CHANGE (fixed now).**
- V_GF = W_LPLC2 s P(t - 19 ms) + W_LC4 V_LC4 + W_i1 V_i1 + W_i2 V_i2.
  - P is Part 56's elevation-11 population trace, delayed by 19 frames of 1 ms. The first 19 frames take the trace's first value: the first hold, before any motion.
  - s is as in Part 57: the population's r/v 40 ms peak made Ache's C2. Delaying does not change the peak's height, so s is Part 57's.
- **Everything else is Part 57's:** Ache's other components, weights and smoothing; the 1 ms grid; the peak.

**THE READINGS (fixed now): Part 57's three, unchanged.**
- Against the fly (max(5 ms, |t_fly| / 5) + e_read, with Part 58's committed fly values).
- Against Ache's model (Part 44's).
- Closer to the fly than Ache's model.
- **Reported, not read:** each peak's move from Part 58's; the fitted theta\* and lag of the four delayed peak times (Part 58's after-the-read method) against the fly's 46.3 degrees.

**EXPECTATIONS.**
- Against the fly: "AS THE FLY", about 25 %; "IN PART", about 50 %; "NOT AS THE FLY", about 25 %.
- Closer: "CLOSER", about 45 %.
- Where the population's term sets the peak (the slow looms), 19 ms moves it up to 19 ms later. Part 58's gaps were 26 to 45 ms, so r/v 40 should stay outside its margin. At r/v 10 ms LC4's term sets the peak, and the delay could move it either way.

**What it would not say.** Part 58's list. Also: whether 19 ms is the LPLC2 path's latency. It is the LC4 path's latency, measured with LPLC2 silenced, which Ache assumed for both.

**The code, after this commit.** `gfWithPopulation` takes an optional delay (default 0, Part 44 unchanged). `--gf --ache --delay` writes `brain/lplc2PopulationGfAcheDelay.json` once, committed unread, then read once.

## Part 60. THE TRANSMISSION DELAY, RESULT (2026-11-30; `brain/lplc2PopulationGfAcheDelay.json`, run once, committed unread at `2bd686999`, then read ONCE): **IN PART** against the fly, **IN PART** against Ache's model, **NOT CLOSER**

**Before the run:** the delay and the command's `--delay` were sabotaged: 9 mutants, every one red by name. D3 (floor for round) went 0 red first: 19 ms floors and rounds alike. A row with 7.6 ms was added.

**THE READINGS (fixed first):**
1. **Against the fly: IN PART.** Three r/v are outside their margin, none beyond twice it.
2. **Against Ache's model: IN PART.** r/v 20, 40 and 80 are within. r/v 10 sits at exactly twice its margin (10.0 ms against 5.0), so it is outside, but not beyond twice.
3. **Closer: NOT CLOSER.** The mean |error| against the fly is 15.3 ms for the delayed coupling and 12.4 ms for Ache's model.

| r/v | delayed coupling | moved from Part 58 | Ache's model | THE FLY | delayed - fly / margin |
|---|---|---|---|---|---|
| 10 ms | +7.7 ms (2.99 mV) | 0.0 | -2.3 | -2.0 | +9.7 / 6.0 = 1.62 |
| 20 ms | -26.6 ms (2.43 mV) | +17.0 | -29.6 | -17.8 | -8.8 / 6.0 = 1.47 |
| 40 ms | -80.2 ms (2.66 mV) | +18.0 | -81.2 | -64.1 | -16.1 / 13.8 = 1.17 |
| 80 ms | -189.4 ms (2.46 mV) | +19.0 | -183.4 | -163.0 | -26.4 / 33.6 = 0.79 |

- **Reported, as registered:** the four delayed peak times fit a = -2.781, b = 32.2 ms, R^2 0.9990, **theta\* 39.6 degrees** (the fly: 46.3; Part 58's undelayed coupling: 37.2).

**Against the expectation (written first):** "AS THE FLY", about 25: NO. "IN PART", about 50: YES. "NOT AS THE FLY", about 25: NO. "CLOSER", about 45: NO.

**What it says.**
- **With Ache's own measured 19 ms latency, the connectome-placed population reproduces Ache's fitted model at the slow looms:** within 1 to 6 ms at r/v 20, 40 and 80, where Part 58 was 14 to 25 ms early.
  - **The delay moved those peaks nearly its whole 19 ms** (17, 18, 19 ms): the population's term sets them.
- **The fastest loom did not move at all** (+7.7 ms either way): LC4's velocity term sets that peak, after contact. That one r/v keeps the coupled model from being closer to the fly than Ache's: it is 9.7 ms late where Ache's is 0.3 early.
- **Both models remain too early against the fly at the slow looms** (the fly's effective size threshold about 46 degrees; the delayed coupling 40, Ache's 42).

**What it would not say.** Part 58's list. Also: that 19 ms is the LPLC2 path's latency (it is the LC4 path's, measured, and assumed for both by Ache). The delay was chosen as a measured number, but the round was motivated by Part 58's miss.

**What it leaves.**
- Part 58's first candidate is DONE.
- The next registered rounds are Part 58's other two (Keith, 2026-11-30): the weights refitted with a held-out test, and what in the cell sets its size threshold.

## Part 61. THE WEIGHTS REFITTED, WITH A HELD-OUT TEST, REGISTERED (2026-11-30; before its code and before any fit)

Keith, 2026-11-30: "Let's do the next 3 options" (the second: Part 58's third candidate). Ache fitted the Giant Fiber model's two excitatory weights with their own Gaussian V_LPLC2 in place. With the population in place, those weights need not be right. This round refits them, and judges the result ONLY on peak times the fit did not see.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 56-60 (the population's traces at elevation 11, the fly's four peak times, the delayed and undelayed couplings' peaks, Ache's model's peaks).
- **Chosen after seeing Part 60, said plainly:** the refit is done on Part 59's DELAYED coupling. The delay is Ache's measured latency, and Ache's own model delays every term.
- **Not seen:** any refitted weight or held-out prediction.

**THE MODELS AND WHAT IS FITTED (fixed now).**
- **The population model:** V_GF = W_LPLC2 s P(t - 19 ms) + W_LC4 V_LC4 + W_i1 V_i1 + W_i2 V_i2, Part 59's coupling (s, the delay, Ache's components, smoothing and 1 ms grid).
- **Ache's model, refitted the same way:** V_GF = W_LPLC2 V_LPLC2(Ache's Gaussian) + W_LC4 V_LC4 + W_i1 V_i1 + W_i2 V_i2, on the same frames, with the same smoothing.
- **Fitted:** W_LPLC2 and W_LC4 only (the two Ache fitted). W_i1 = 2.27 and W_i2 = 1 stay Ache's.
- **The grid:** each weight from 0 to 4 in steps of 0.05 (81 x 81 pairs; Ache's 1.45 and 1.62 lie on it).
- **The fit's objective:** the sum of squared differences between the model's peak times (Part 44's peak) and the fly's (`brain/ache2019Fig4b.json`) over the r/v fitted.
- **Ties:** the pair nearest Ache's (1.45, 1.62) in the weight plane; then the smaller W_LPLC2; then the smaller W_LC4.

**THE HELD-OUT TEST (fixed now): leave one out.**
- For each r/v h of 10, 20, 40 and 80 ms, the weights are fitted on the other three. The held-out error is the model's peak time at h with those weights, minus the fly's.
- Both models go through the same four folds.

**THE READINGS (fixed now), on the HELD-OUT errors only.**
1. **The population model against the fly**, Part 57's margin (max(5 ms, |t_fly| / 5) + e_read):
   - "PREDICTS THE FLY" iff every held-out error is within its margin;
   - "DOES NOT PREDICT THE FLY" iff two or more are beyond twice it;
   - otherwise "IN PART".
2. **Against Ache's refitted model:** "CLOSER HELD OUT" iff the population model's mean held-out |error| is smaller than Ache's refitted model's; otherwise "NOT CLOSER HELD OUT".
- **Reported, not read:** each fold's weights for both models; the fit on all four r/v (weights and in-sample errors); Ache's refitted model against the fly by the same margin.

**EXPECTATIONS.**
- "PREDICTS THE FLY", about 25 %; "IN PART", about 50 %; "DOES NOT", about 25 %.
- "CLOSER HELD OUT", about 40 %.
- Two weights fitted to three points will fit them closely. Whether that carries to the fourth is the question. The fastest loom, set by LC4's term, is the hardest to predict from the other three.

**What it would not say.**
- With four r/v, a leave-one-out test is small. Three points fit by two weights leave one degree of freedom, so a good held-out error at one r/v is weak evidence.
- The fly's spread is not in Figure 4B.
- Weights are fitted to peak TIMES only, not to the potential's shape (Ache fitted traces).
- The grid's 0.05 step limits how finely a weight can move a peak.

**The code, after this commit.** `brain/lplc2Population.mjs` gains the parts of the coupling (each component smoothed alone, so a weighted sum is one pass) and the leave-one-out fit. `--gf --ache --refit` writes `brain/lplc2PopulationGfAcheRefit.json` once, committed unread, then read once.

## Part 62. THE WEIGHTS REFITTED, WITH A HELD-OUT TEST, RESULT (2026-11-30; `brain/lplc2PopulationGfAcheRefit.json`, run once, committed unread at `d454b6eaf`, then read ONCE): **DOES NOT PREDICT THE FLY**, **NOT CLOSER HELD OUT**

**Before the run:**
- The fit, its parts and the command were sabotaged: 15 mutants, every one red by name. R5 (the last largest frame for the first) went 0 red first; a flat-topped row was added.
- A decorative clause (`|| true`) was found in a gate row while writing it, and replaced.
- **A correction to Part 61, found while writing its gate, before any run:** Part 61 says Ache's 1.45 and 1.62 lie on the 0.05 grid. 1.62 does not (32.4 steps). The grid stands as registered, and ties still go toward (1.45, 1.62) by distance.

**THE READINGS (fixed first), on the held-out errors:**
1. **The population model against the fly: DOES NOT PREDICT THE FLY.** Three held-out errors are beyond twice their margin.
2. **Against Ache's refitted model: NOT CLOSER HELD OUT.** The mean held-out |error| is 194.8 ms for the population model and 20.8 ms for Ache's.

| held out | population model: fold weights (W_LPLC2, W_LC4) | its prediction / error | Ache's model: fold weights | its prediction / error | THE FLY | margin |
|---|---|---|---|---|---|---|
| r/v 10 ms | 0.00, 1.80 | +7.7 / +9.7 | 0.25, 2.95 | +7.7 / +9.7 | -2.0 | 6.0 |
| r/v 20 ms | 0.00, 1.80 | -2.6 / +15.2 | 0.25, 2.95 | -2.6 / +15.2 | -17.8 | 6.0 |
| r/v 40 ms | 0.00, 3.30 | -22.2 / +41.9 | 0.00, 3.30 | -22.2 / +41.9 | -64.1 | 13.8 |
| r/v 80 ms | 0.00, 0.50 | **-875.4 / -712.4** | 0.35, 1.35 | -179.4 / -16.4 | -163.0 | 33.6 |

- **Fitted on all four:**
  - the population model W_LPLC2 **0.00**, W_LC4 1.80 (peaks +7.7, -2.6, -60.2, -172.4 ms);
  - Ache's model W_LPLC2 **0.25**, W_LC4 2.95 (peaks +7.7, -2.6, -62.2, -172.4 ms).
- **Reported:** by the same margin, Ache's refitted model also DOES NOT PREDICT THE FLY (r/v 20 and 40 beyond twice).

**Against the expectation (written first):**
- "PREDICTS THE FLY", about 25: NO. "IN PART", about 50: NO. "DOES NOT PREDICT", about 25: YES.
- "CLOSER HELD OUT", about 40: NO.

**What it says.**
- **Fitted to peak times alone, both models give up their size term.** The population model's W_LPLC2 goes to 0 in every fold and in the fit on all four. Ache's own goes to 0 to 0.35, from their 1.45.
  - The fly's peak times, later than both models' (Part 58: the fly's effective threshold about 46 degrees), are met more cheaply by LC4's velocity term than by any size term.
  - **With W_LPLC2 at 0, the two models are the same model.** Their folds agree wherever both reached 0 (r/v 40), and where Ache's kept 0.25 (r/v 10 and 20) the peak did not move.
- **Leave one out shows the fit is ill-posed.** Holding out r/v 80 ms, the population model's fit on the other three takes W_LC4 = 0.5. Its potential then peaks at -875 ms, on the small positive plateau of the inhibitory sigmoid V_i1 before the loom speeds up: a 712 ms miss.
  - Ache's model keeps a little size term in that fold (0.35) and misses by 16 ms. That one fold decides the comparison.
- **The refit does not rescue the population.** Part 60's unfitted delayed coupling (mean |error| 15.3 ms, IN PART) is closer to the fly than any of its refits held out.

**What it would not say.**
- Part 61's list: four r/v, so leave-one-out is small; no spread; a 0.05 grid.
- **Above all, peak times only.** Ache fitted the membrane potential's time course. Peak times are too few, and too insensitive to the size term, to identify two weights. This round shows that. It does not show that the weights Ache fitted to traces are wrong.

**What it leaves.**
- Part 58's second candidate is DONE, and its answer is that the question was posed on too little data.
- **A candidate, not registered:** Figure 4C's traces (the fly's mean control potential and Ache's model, by r/v) are drawn as vector paths in the same PDF. A refit of the two weights to those traces, with a held-out r/v, is what Ache did, and could be done for the population.

## Part 63. WHAT IN THE CELL SETS ITS SIZE THRESHOLD: THE KNOBS CHECK, ITS METHOD WRITTEN BEFORE IT IS RUN (2026-11-30; a reported check with one reading, not a model round)

Keith, 2026-11-30: "Let's do the next 3 options" (the third: Part 58's second candidate). The calibrated population encodes size at theta\* 38.5 degrees centred (Part 51) and 41.3 at Ache's position (Part 56). The fly's Giant Fiber behaves as if at about 46 (Part 58, after the read). This check asks which of the model's parameters move theta\*, and how far.

**SEEN BEFORE THIS WAS WRITTEN:**
- every committed population run (Parts 43, 51, 53, 56);
- the timing of layer 1 (about 2 ms a frame on the 240 frame) and of one cell (0.3 ms a frame), both on blank frames: no loom.
- **Not seen:** theta\* under any knob.

**THE PROBE (fixed now): Part 50's population, unchanged but for one knob.** The right LPLC2 cells at their calibrated angles, the loom centred on the population, counted within 75 degrees; Part 42's four looms; Part 42's fit and theta\*.
- **The baseline is re-run first, and must reproduce Part 51's committed peaks** (the four peak frames and heights exactly). If it does not, the check stops and says so.

**THE KNOBS (fixed now): seven, each at 0.75 and 1.25 times its value, one at a time.**

| knob | where | value |
|---|---|---|
| subunit offset | the cell's four sub-fields' distance from its centre (`SUBUNITS.offset`) | 10 degrees |
| subunit radius | their radius (`SUBUNITS.radius`) | 15 degrees |
| inhibitory field | the radius of the LPi territories (`LPI.field`) | 30 degrees |
| inward weight | Part 19's inward (LPi) term | 1 |
| tangential weight | Part 24's tangential term on the centre pairing | 1 |
| low-pass time constant | layer 1's correlator delay (`tauLP`) | 0.05 s |
| high-pass time constant | layer 1's input high-pass (`tauHP`) | 0.25 s |

15 population runs in all: the baseline plus 14.

**REPORTED, per knob:**
- theta\* at 0.75 and 1.25 (with each fit's a, b and R^2, and Part 42's reading);
- **the elasticity** e = ln(theta\*(1.25) / theta\*(0.75)) / ln(1.25 / 0.75);
- whether either setting brings theta\* within 5 degrees of the fly's 46.3 (41.3 to 51.3).

**THE ONE READING (fixed now):**
- "THE SIZE IS SET BY <knob>" iff the knob with the largest |e| has |e| >= 0.5 AND at least twice the next largest |e|.
- Otherwise "NO SINGLE KNOB SETS IT".
- A setting whose fit has no theta\* (a >= 0) makes that knob's e undefined. It is reported, and the knob is left out of the ranking.

**EXPECTATION:** "THE SIZE IS SET BY" one knob, about 35 % (the subunit geometry the likeliest); "NO SINGLE KNOB", about 65 %. Part 51 found the size coding set by the cell and the loom together.

**What it would not say.**
- Interactions: one knob at a time.
- Larger changes than 25 %.
- Whether any setting is the fly's: a knob that reaches 46 degrees is a candidate for a model round, registered first, not a fit.
- The other knobs of layer 1 (the correlator's baseline, its spatial sampling) and of the cell (the cos^2 tuning's width) are not varied.

**The code, after this commit.** `brain/lplc2Population.mjs` gains `cellOptionsWith(knobs)`, the cell's options from knob values (at none, Part 41's exactly), and `runLoom` takes a cell and layer 1 parameters. `tools/ship/takeLplc2Population.mjs --calibrated --knobs [--write | --read]` writes `brain/lplc2PopulationKnobs.json` once, committed unread, then read once.

## Part 64. THE KNOBS CHECK, RESULT (2026-11-30; `brain/lplc2PopulationKnobs.json`, run once, committed unread at `4ed38ac2e`, then read ONCE; a reported check): **NO SINGLE KNOB SETS IT** -- the cell's GEOMETRY does

**Before the run:**
- The knobs' code and command were sabotaged: 15 mutants, 14 red by name. N10 was declared equivalent (a null elasticity ranks last either way).
- The gate's first run caught its own error (a moved sub-field's pixel count; logged).
- **At the run, the baseline reproduced Part 51's committed peaks exactly** (frames and heights), so the check went on.

**THE READING (fixed first): NO SINGLE KNOB SETS IT.** The largest |e| (radius, 0.743) is not twice the next (the inhibitory field, 0.697).

| knob (value) | theta\* at x0.75 | theta\* at x1.25 | elasticity | within 5 of the fly's 46.3 |
|---|---|---|---|---|
| **subunit radius (15 degrees)** | 31.4 (R^2 0.9997) | **45.9** (R^2 0.9975) | **+0.743** | at x1.25 |
| **inhibitory field (30 degrees)** | **55.6** (R^2 0.9722) | 38.9 (R^2 0.9999) | **-0.697** | |
| **subunit offset (10 degrees)** | 36.6 (R^2 0.9999) | 42.3 (R^2 0.9994) | **+0.286** | at x1.25 |
| inward weight (1) | 38.5 | 38.5 | 0.000 | |
| tangential weight (1) | 38.4 | 38.8 | +0.024 | |
| low-pass tauLP (0.05 s) | 38.9 | 38.4 | -0.028 | |
| high-pass tauHP (0.25 s) | 38.7 | 38.5 | -0.012 | |

- The baseline theta\* is 38.5 degrees with 87 cells counted. Every one of the 14 settings reads A SIZE ENCODER.

**Against the expectation (written first):** "THE SIZE IS SET BY" one knob, about 35: NO. "NO SINGLE KNOB", about 65: YES. The expectation named the subunit geometry as the likeliest, and it is the top knob, but not alone.

**What it says.**
- **The population's size threshold is set by the cell's SPATIAL GEOMETRY, and by nothing else varied here.** The subunits' radius and offset push theta\* up; the inhibitory territory's field pulls it down, strongly when it shrinks (to 55.6 degrees at 22.5) and hardly when it grows. The weights of the two inhibitory terms and layer 1's time constants move theta\* by under 0.5 degrees at +-25 %.
  - **A threshold set by angles, not by time constants, is what a size encoder should be.**
- **Reported, not read:** a subunit radius 1.25 times larger (18.75 degrees) gives theta\* 45.9 degrees, 0.4 from the fly's effective 46.3 (Part 58). No reading was registered on this, and one knob at a time says nothing of interactions.
- **WHY IT MATTERS NOW: that geometry rests on the 5 degrees a column this note has just replaced.** Part 5 set the subunits at offset 10 and radius 15 degrees as "two lattice units at the 5 degrees a column the code already assumes, the middle of Part 1's measured 1.6 to 2.4". Part 49 found the eye's spacing at the population 3.0 degrees a diagonal step along elevation and 8.1 along azimuth. So the cell's own geometry in degrees was never measured, and it is the knob that sets the size.

**What it would not say.** Interactions; changes beyond 25 %; the cos^2 tuning's width and layer 1's spatial sampling (not varied); whether any setting is the fly's.

**What it leaves.**
- Part 58's last candidate is DONE.
- **The next round, registered first (`fly-lplc2-geometry-calibrated`):** the LPLC2 cells' sub-field offsets and radii, measured per cell from the connectome (Part 1's lobula-plate layer sub-fields) and turned into degrees through Part 48's calibrated map. That gives the cell's geometry with nothing fitted. Then theta\* is re-measured, against the fly's effective 46 degrees.

## Part 65. THE CELL'S GEOMETRY FROM THE CONNECTOME, IN CALIBRATED DEGREES, REGISTERED (2026-11-30; backlog `fly-lplc2-geometry-calibrated`; before its data are fetched, before its code, and before any run)

Keith, 2026-11-30: "Yes" to `fly-lplc2-geometry-calibrated`. Part 64 found the population's size threshold set by the cell's spatial geometry. Part 5 set that geometry (four sub-fields, offset 10, radius 15 degrees) as "two lattice units at the 5 degrees a column the code already assumes", which Part 49 has since replaced. This round measures the geometry per cell from the connectome, in the eye's degrees, with nothing fitted, and re-measures theta\*.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 64; in particular Part 1's mean layer sub-field offsets and RMS radii for 31 right cells, IN LATTICE UNITS (offsets 1.6 to 2.4, RMS 2.2 to 3.1);
- Part 64's elasticities, and that a radius of 18.75 degrees gave theta\* 45.9;
- the fly's effective 46.3 degrees, which was itself found after a read (Part 58).
- **Not seen:** any sub-field in degrees, and any run with a measured geometry.

**THE DATA (fixed now).**
- **Every right LPLC2 cell of the retinotopy file (91):** each POSTsynaptic site in the right lobula plate that carries both a layer ROI (`LOP_R_layer_1` to `_4`) and a column ROI (`LOP_R_col_x_y`). This is Part 1's per-synapse method (`tools/maleCnsRetinotopy.py`'s layer_offsets), for all 91 cells instead of 31.
- **Counted per (layer, column)** by a new read-only tool, written to `vendor/male-cns/`. The orrery records it, as before.

**INTO DEGREES (fixed now).**
- Each column (x, y) is taken through Part 48's RIGHT fit (indices as given, R0S + (-20, -20)) and Zhao's map, read from outside the repository. Inside the map that is the interpolated direction; outside, the nearest column's (counted and reported).
- **Per cell:**
  - its centre is the normalised count-weighted mean direction of all its counted sites;
  - per layer with at least 30 sites (Part 1's threshold), the sub-field's centre is the same mean over that layer's sites;
  - **its offset** is the angle from the cell's centre to the sub-field's centre;
  - **its RMS radius** is the count-weighted root mean square of the sites' angles from the sub-field's centre.

**INTO THE MODEL (fixed now).** Part 41's cell has four identical round sub-fields, so the measurement is reduced to two numbers.
- **offset** = the median of every (cell, layer) offset;
- **radius** = sqrt(2) x the median of every (cell, layer) RMS radius. A uniform disc of radius R has an RMS radius of R / sqrt(2) about its centre, so this is the disc with the measured spread.
- If offset + radius exceeds the cell's 90 x 90 window (44.5 degrees), the sub-fields are cut by it, as `masks` always cuts; reported.
- **Everything else is Part 50's:** the right population at its calibrated angles, the loom centred, Part 41's cell otherwise unchanged (the inhibitory field stays 30 degrees: no measurement of the LPi territories is made here), Part 42's looms, fit and theta\*.
- **A second, reported variant:** radius = 1 x the median RMS. Part 5's 15 degrees was close to Part 1's RMS at 5 degrees a column, so this is that implicit rule. No reading is made on it.

**THE READINGS (fixed now), on the sqrt(2) variant.**
- **Part 42's:** "A SIZE ENCODER" iff R^2 >= 0.95, a < 0 and theta\* is in 30-60; "NOT" iff R^2 < 0.8 or a >= 0; otherwise "IN PART".
- **Against the fly:** "THE GEOMETRY GIVES THE FLY'S SIZE" iff theta\* is within 5 degrees of the fly's effective 46.3 (41.3 to 51.3 inclusive); otherwise "IT DOES NOT".
- **Reported, not read:**
  - the measured geometry (the medians; the per-layer medians; the anisotropy, as the sub-field offsets' components along the local azimuth and elevation);
  - the sites outside the map;
  - each variant's theta\*, delay and heights against Part 51's 38.5.

**EXPECTATIONS.**
- "A SIZE ENCODER", about 85 %.
- "THE GEOMETRY GIVES THE FLY'S SIZE", about 45 %.
- Part 1's RMS (2.2 to 3.1 columns) at the median 4.8 degrees a column (Part 49) is about 11 to 15 degrees, so sqrt(2) x RMS is about 15 to 21 degrees. By Part 64's elasticities that is theta\* about 38 to 47. But the map is anisotropic, and a sub-field's spread in degrees need not follow the median column.

**What it would not say.**
- **The cell's sub-fields are round and identical in the model:** the measured anisotropy is reported, not modelled.
- The inhibitory territory (a strong knob, Part 64) is not measured.
- Dendritic sites are inputs, not receptive fields.
- The sqrt(2) rule assumes a uniform disc.
- One side; the loom centred.
- The fly's 46.3 was found after a read; its margin (5 degrees) is a stated choice.

**The code, after this commit.**
- `tools/maleCnsLplc2Subfields.py`: the data, to `vendor/male-cns/lplc2-lop-subfields.json`; then the orrery.
- `brain/lplc2Population.mjs`: the measurement in degrees, from the map handed in.
- `tools/ship/takeLplc2Population.mjs --calibrated --geometry --eyemap <json> --write`: the measurement and both variants' runs, to `brain/lplc2PopulationGeometryRun.json`, once, committed unread; then `--read` once.

## Part 66. THE CELL'S GEOMETRY FROM THE CONNECTOME, RESULT (2026-11-30; `brain/lplc2PopulationGeometryRun.json`, run once, committed unread at `952e17554`, then read ONCE): **A SIZE ENCODER**, and **IT DOES NOT** give the fly's size

**Before the run:**
- The data were fetched and committed first (`493986f3`): 90,278 sites, every one with one layer and one column. The orrery recorded them.
- The code and command were sabotaged: 15 mutants, every one red by name. Four went 0 red first and got rows.
- **At the run:** the right fit, recomputed from Zhao's map, was Part 48's (R0S + (-20, -20)).

**THE MEASURED GEOMETRY (91 cells, 361 sub-fields with at least 30 sites):**

| | offset from the cell's centre | RMS radius | the offset along azimuth / elevation |
|---|---|---|---|
| **all (the medians)** | **8.3 degrees** | **10.7 degrees** | |
| layer 1 (89 cells) | 12.3 | 9.8 | +11.8 / -0.8 |
| layer 2 (91 cells) | 8.5 | 11.2 | -7.9 / -0.3 |
| layer 3 (91 cells) | 6.7 | 10.1 | +0.1 / +6.3 |
| layer 4 (90 cells) | 6.3 | 11.9 | -0.1 / -5.3 |

- **The model's numbers:** offset 8.3, radius sqrt(2) x 10.7 = **15.1 degrees**; the RMS-rule variant 10.7. Part 5 assumed 10 and 15. The window did not cut either variant.
- **Sites outside the map:** 6,327 of 90,278 (7.0 %), given their nearest column's direction.

**THE READINGS (fixed first), on the sqrt(2) variant:**
- **Part 42's: A SIZE ENCODER.** R^2 1.0000, a = -3.006, **theta\* = 36.8 degrees**, the lag 10.1 ms.
- **Against the fly: IT DOES NOT.** 36.8 is outside 41.3 to 51.3.
- **The peaks:** -20.3, -49.6, -110.2 and -230.4 ms at r/v 10, 20, 40 and 80 ms.
- **The RMS-rule variant, reported:** theta\* 27.5 degrees (R^2 0.9995, a = -4.092, b 12.6 ms).

**Against the expectation (written first):** "A SIZE ENCODER", about 85: YES. "THE GEOMETRY GIVES THE FLY'S SIZE", about 45: NO.

**What it says.**
- **The cell's geometry, measured from the connectome in the eye's degrees, is the geometry Part 5 assumed, within 2 degrees** (8.3 and 15.1 against 10 and 15).
  - Part 5's 5 degrees a column was close to the calibrated median (4.8, Part 49), and the sub-fields' spread happens to match its disc.
  - **So the population's size threshold (36.8 here, 38.5 with Part 5's numbers) stands, and the gap to the fly's 46 is NOT a mis-scaled cell.**
- **The sub-fields lie on the eye's axes**, layers 1 and 2 along azimuth and 3 and 4 along elevation, confirming Part 49's turn from the cells' own synapses.
  - **They are anisotropic:** the azimuth pair sits 10.4 degrees out on average, the elevation pair 6.5. The model's four identical round sub-fields cannot carry that.
- **Reported:** a uniform-disc reading of the spread (sqrt 2) is what keeps theta\* near Part 51's. Taking the RMS itself as the radius (Part 5's implicit rule) would give 27.5.

**What it would not say.**
- The anisotropy (not modelled).
- **The inhibitory territory:** Part 64's second-strongest knob, a 30 degree field never measured.
- That dendritic sites are the receptive field.
- One side; the loom centred.
- The fly's 46.3 was found after a read; the 5 degree band is a stated choice.

**What it leaves.**
- The backlog entry `fly-lplc2-geometry-calibrated` is DONE.
- **Candidates, not registered:**
  - the inhibitory territory measured: the LPi cells presynaptic to each LPLC2, their arbors in calibrated degrees. Part 64 found theta\* rising sharply as the field shrinks (55.6 at 22.5 degrees);
  - the measured anisotropy put into the cell: arms 10.4 degrees out along azimuth and 6.5 along elevation.

## Part 67. THE INHIBITORY TERRITORY FROM THE CONNECTOME, IN CALIBRATED DEGREES, REGISTERED (2026-11-30; before its data are fetched, before its code, and before any run)

Keith, 2026-11-30: "yes" to measuring the inhibitory territory (Part 66's first candidate). Part 19 gave each sub-field an inhibition by inward motion over its half of a 30 degree disc around the cell, "carried ... by the wide-field LPi" (Klapoetke's LPi4-3, "an inhibitory surround ... in a radially opposing manner"). The 30 was a choice. Part 64 found it the second-strongest knob (theta\* 55.6 at 22.5 degrees, 38.9 at 37.5). This round measures it.

**SEEN BEFORE THIS WAS WRITTEN (counts only, from one Neuprint query):** the LPi types presynaptic to the 91 right LPLC2 cells, with cells, LPLC2 reached and synapses:
- LPi43: 33 cells, 91 LPLC2, 3,462 synapses;
- LPi2d: 26, 88, 1,149;
- LPi2c: 27, 91, 1,030;
- **LPi21: 1 cell, 91, 891;**
- LPi34: 58, 90, 872;
- LPi2b: 1, 82, 375;
- **LPi12: 2 cells, 80, 370;**
- LPi3412: 49, 83, 354;
- LPi3b: 20, 46, 157;
- LPi4b: 1, 70, 151;
- LPi3a: 39, 64, 142;
- LPi2e: 30, 47, 90;
- LPi4a: 7, 8, 12;
- LPi3c: 4, 5, 5;
- LPi14: 1, 1, 1.
- **Not seen:** where any LPi's sites are; any field; any run.

**THE INHIBITORS (fixed now).**
- **The radially opposing LPi** are the types whose two layer digits are an opposite pair of LPLC2's sub-fields (1 and 2, or 3 and 4, Part 1): **LPi12, LPi21, LPi34 and LPi43.** Part 19's term stands for them. Layer-pure types (LPi2b to 2e, 3a to 3c, 4a, 4b) and cross-axis types (LPi3412, LPi14) are not.
- **A second, reported set:** every LPi type above.

**THE DATA (fixed now).**
- For each right LPLC2 cell, its presynaptic LPi cells and the synapse count of each (`ConnectsTo` weight).
- For each such LPi cell, every POSTsynaptic site in the right lobula plate, counted by column (and layer): Part 65's rule.
- One read-only tool writes both to `vendor/male-cns/`, and the orrery records it.

**INTO DEGREES AND INTO THE MODEL (fixed now).**
- Each column goes through Part 48's right fit and Zhao's map, as in Part 65 (outside the map: the nearest column, counted).
- **Per LPLC2 cell c:**
  - its centre is Part 65's: the mean direction of its own lobula-plate sites;
  - its inhibitors' sites form one weighted distribution: each LPi j contributes its sites, each weighted by w_cj / N_j (w_cj its synapses onto c, N_j its own site total). A strong partner weighs more; a large cell does not weigh more for being large.
  - **Its field** is sqrt(2) x the RMS angle of that distribution from c's centre. That is the uniform disc with the measured spread, Part 65's rule, since Part 19's territory is a disc about the cell's centre.
  - A cell with no radially opposing partner is left out and counted.
- **The model's field** = the median over cells.
  - If it exceeds 44.5 degrees, the 90 x 90 window cuts the territories (as `lpiTerritories` always cuts). Reported.
- **The run:** Part 50's population, the loom centred, Part 41's cell with **Part 66's measured geometry** (its committed offset and sqrt(2) radius) and **the measured field**. Part 42's looms, fit and theta\*.
- **A second, reported variant:** the field from every LPi type.

**THE READINGS (fixed now), on the radially opposing field.**
- **Part 42's:** "A SIZE ENCODER" iff R^2 >= 0.95, a < 0 and theta\* is in 30-60; "NOT" iff R^2 < 0.8 or a >= 0; otherwise "IN PART".
- **Against the fly:** "THE TERRITORY GIVES THE FLY'S SIZE" iff theta\* is within 5 degrees of the fly's effective 46.3; otherwise "IT DOES NOT".
- **Reported:**
  - the field's distribution over cells, and each type's share of the weight;
  - the sites outside the map;
  - the all-LPi variant's field and theta\*;
  - theta\* against Part 66's 36.8 (the same cell with the 30 degree field).

**EXPECTATIONS.**
- "A SIZE ENCODER", about 85 %.
- "THE TERRITORY GIVES THE FLY'S SIZE", about 25 %.
- Two of the four opposing types are one or two cells reaching nearly every LPLC2 (LPi21, LPi12). Wide cells spread their sites over much of the lobula plate, so the measured field is likely larger than 30. Part 64 found theta\* hardly moving as the field grows (38.9 at 37.5).
- A field under 30, which would raise theta\*, needs the local LPi43 and LPi34 to dominate.

**What it would not say.**
- That an LPi's input sites are its receptive field, or that a wide cell integrates its whole arbor (compactness is not known).
- That Part 19's half-disc is the territory's shape.
- That the field is one number: it is a median over cells.
- The fly's 46.3 was found after a read, and the 5 degree band is a stated choice.
- One side; the loom centred; the sub-fields' anisotropy (Part 66) not modelled.

**The code, after this commit.**
- `tools/maleCnsLplc2LpiInputs.py`: the data, then the orrery.
- `brain/lplc2Population.mjs`: the field measurement.
- `tools/ship/takeLplc2Population.mjs --calibrated --territory --eyemap <json> --write`: the measurement and both variants' runs, to `brain/lplc2PopulationTerritoryRun.json`, once, committed unread; then `--read` once.

## Part 68. THE INHIBITORY TERRITORY FROM THE CONNECTOME, RESULT (2026-11-30; `brain/lplc2PopulationTerritoryRun.json`, run once, committed unread at `d1ba1d617`, then read ONCE): **A SIZE ENCODER**, and **IT DOES NOT** give the fly's size

**Before the run:**
- The data were fetched and committed first (`c3822bc3`): 2,284 LPLC2-LPi pairs, 299 LPi cells, 689,944 sites, every one placed. The orrery recorded them.
- The code and command were sabotaged: 15 mutants, every one red by name. T7 went 0 red first and got a case.
- **At the run:** the right fit, recomputed from Zhao's map, was Part 48's.

**THE MEASURED TERRITORY:**

| set | field (median over 91 cells) | 10th to 90th percentile | the weight by type |
|---|---|---|---|
| **radially opposing** | **46.9 degrees** | 37.1 to 71.5 | LPi43 61.9 %, LPi21 15.9 %, LPi34 15.6 %, LPi12 6.6 % |
| every LPi (reported) | 51.8 degrees | 43.6 to 68.6 | LPi43 38.2 %, LPi2d 12.7 %, LPi2c 11.4 %, LPi21 9.8 %, LPi34 9.6 %, the rest under 5 % each |

- **Both are larger than the cell's window** (44.5 degrees), so its 90 x 90 frame cuts the territories (flagged).
- **No cell was left out:** every right LPLC2 has an opposing partner.
- **Outside the map:** 1,403,578 of 13,178,659 opposing site-uses (10.7 %; a site counted once per LPLC2 that uses its LPi) took their nearest column's direction.

**THE READINGS (fixed first), on the radially opposing field:**
- **Part 42's: A SIZE ENCODER.** R^2 0.9999, a = -2.996, **theta\* = 36.9 degrees**, the lag 9.5 ms.
- **Against the fly: IT DOES NOT.** 36.9 is outside 41.3 to 51.3.
- **The peaks:** -21.3, -49.6, -110.2 and -230.4 ms.
- **The every-LPi variant, reported:** the same peaks, frame for frame and height for height. Past the window, a field of 46.9 and one of 51.8 give the same cell.

**Against the expectation (written first):** "A SIZE ENCODER", about 85: YES. "THE TERRITORY GIVES THE FLY'S SIZE", about 25: NO. The expectation's reason held: the wide LPi made the field larger than 30, and a larger field barely moves theta\*.

**What it says.**
- **The LPLC2 cells' radially opposing inhibitors take their input over a field about 47 degrees in radius, half again Part 19's 30.** Most of it comes from the local LPi43 cells (62 % of the weight); the single wide LPi21 adds 16 %.
- **With it, theta\* is 36.9 against 36.8 at 30.** As Part 64 found, the field matters when it shrinks below the sub-fields' reach, not when it grows.
- **So neither the measured sub-fields (Part 66) nor the measured territory moves the population off about 37 degrees.**
  - **The cell, built from the connectome in the eye's degrees, is a size encoder at about 37 degrees.**
  - **The fly's Giant Fiber behaves as if at about 46** (Part 58). That figure is the Giant Fiber's, LC4 and the inhibitions included. **The population's own theta\* is not that number:** through Part 59's delayed coupling the same kind of population gave 39.6 (Part 60).

**What it would not say.**
- That LPi input sites are receptive fields, or that wide LPi integrate their whole arbor.
- The territory's half-disc shape (Part 19's).
- **The window:** the model cell cannot hold a field over 44.5, so the measured 46.9 is cut.
- The sub-fields' anisotropy, still not modelled.
- One side; the loom centred.
- The fly's 46.3 was found after a read.

**What it leaves.**
- Part 66's first candidate is DONE.
- **Candidates, not registered:**
  - **The connectome-built cell's population through the Giant Fiber** (Part 59's delayed coupling, at Ache's position), against the fly's peak times (Part 57's readings). That compares like with like: both are Giant Fiber numbers.
  - The measured anisotropy put into the cell (Part 66).

## Part 69. THE CONNECTOME-BUILT CELL THROUGH THE GIANT FIBER, AGAINST THE FLY, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "yes, and then the measured lopsidedness". Part 68 left the like-for-like test. The fly's 46.3 degrees is a Giant Fiber number (Part 58), so the population built from the connectome is compared with it through the Giant Fiber, at the position the fly saw, against the fly's own peak times.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 56-68, in particular:
  - Part 60's delayed coupling with Part 41's cell at Ache's position: IN PART against the fly, 15.3 ms mean |error|;
  - the built cell's centred theta\* (36.9, Part 68);
  - Part 56's theta\* at Ache's position with Part 41's cell (41.3).
- **Not seen:** the built cell at Ache's position, and its coupling.

**THE CELL (fixed now): the connectome-built cell.**
- Part 41's form, with Part 66's measured sub-fields (its committed offset 8.3 and sqrt(2) radius 15.1 degrees) and Part 68's measured radially opposing field (its committed 46.9 degrees, cut by the window as the run cut it).
- The values are read from the committed runs (`brain/lplc2PopulationGeometryRun.json`, `brain/lplc2PopulationTerritoryRun.json`), not typed.

**THE POPULATION (fixed now): Part 55's, at Ache's elevation.** The right cells at their calibrated angles, on the frame about a loom at azimuth 50 and elevation 11, counted within 75 degrees; Part 42's four looms.

**THE GIANT FIBER (fixed now): Part 59's coupling.**
- V_GF = W_LPLC2 s P(t - 19 ms) + Ache's other components, weights and smoothing;
- s makes this population's r/v 40 ms peak Ache's C2;
- the delay is Ache's measured d1.

**THE READINGS (fixed now): Part 57's three, unchanged.**
1. Against the fly (max(5 ms, |t_fly| / 5) + 1 ms, with the committed Figure 4B values): "AS THE FLY", "NOT AS THE FLY" (two or more beyond twice) or "IN PART".
2. Against Ache's model (Part 44's).
3. "CLOSER TO THE FLY THAN ACHE'S MODEL" or "NOT CLOSER", by the mean |error|.
- **Reported, not read:**
  - the population's own theta\* here (against Part 56's 41.3);
  - each coupled peak against Part 60's (Part 41's cell, the same coupling);
  - the four coupled peaks' fitted theta\* (Part 58's after-the-read method) against the fly's 46.3.

**EXPECTATIONS.**
- Against the fly: "AS THE FLY", about 15 %; "IN PART", about 55 %; "NOT AS THE FLY", about 30 %.
- "CLOSER", about 25 %.
- The built cell's theta\* is 1.6 degrees below Part 41's when centred (36.9 against 38.5). If that carries to Ache's position, the coupled peaks move a little earlier than Part 60's, away from the fly.

**What it would not say.**
- Part 68's list: the anisotropy, still not modelled; LPi sites as receptive fields; the window.
- Part 57's list: the fly's spread; elevation 11 as Ache's; Ache's fitted components.
- The coupling's delay is the LC4 path's latency.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --ache --built [--write | --read]`: the population run and the coupling, to `brain/lplc2PopulationGfAcheBuilt.json`, once, committed unread, then read once.

## Part 70. THE MEASURED LOPSIDEDNESS IN THE CELL, REGISTERED (2026-12-01; committed while Part 69's run was still flying, before its result existed; before its code and before any run)

Keith, 2026-12-01: "yes, and then the measured lopsidedness". Part 66 found the LPLC2 sub-fields lopsided. The azimuth pair (layers 1 and 2) sits 12.3 and 8.5 degrees from the cell's centre, the elevation pair (layers 3 and 4) 6.7 and 6.3. Their RMS spreads are 9.8, 11.2, 10.1 and 11.9 degrees. Part 41's cell has four identical round sub-fields. This round gives each sub-field its own measured offset and radius.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 68 (in particular Part 66's per-layer medians, above, and Part 68's theta\* 36.9 for the isotropic built cell);
- Part 69's registration and code.
- **Not seen:** Part 69's result, and any run of a lopsided cell.

**THE CELL (fixed now): the connectome-built cell (Part 69's), each arm its own.**
- **Which layer is which arm:** each layer goes to the arm along whose axis its median offset points. The axis is decided by the larger of its committed median components (east is the azimuth, x; north is the elevation, y), and the side by that component's sign.
  - By Part 66's numbers: layer 1 to +x, layer 2 to -x, layer 3 to +y and layer 4 to -y. The code computes this and stops if two layers claim one arm.
- **Each arm's sub-field:** a disc on its axis, at the layer's committed median offset (its magnitude), of radius sqrt(2) x the layer's committed median RMS (Part 65's rule). Built with `masks`' own rule, arm by arm.
- **The territory:** Part 68's committed radially opposing field (46.9 degrees). Each arm's territory excludes its own disc, as always.
- Everything else of Part 41's cell is unchanged.

**THE POPULATION (fixed now): Part 50's.** The right cells at their calibrated angles, the loom centred, counted within 75 degrees; Part 42's four looms, fit and theta\*. The isotropic built cell on the same population is Part 68's run (theta\* 36.9), so the comparison is like for like.

**A SECOND, REPORTED VARIANT:** the pairs averaged. Both azimuth arms at the mean of layers 1 and 2's offsets and radii, both elevation arms at the mean of layers 3 and 4's.

**THE READINGS (fixed now), on the per-arm cell.**
- **Part 42's:** "A SIZE ENCODER" iff R^2 >= 0.95, a < 0 and theta\* is in 30-60; "NOT" iff R^2 < 0.8 or a >= 0; otherwise "IN PART".
- **"THE LOPSIDEDNESS MOVES THE SIZE"** iff theta\* differs from Part 68's 36.9 by more than 2 degrees; otherwise "IT DOES NOT MOVE IT". 2 degrees is a stated choice, a little below the smallest geometric move Part 64 found at +-25 % (the offset's, about 3).
- **Against the fly:** "THE LOPSIDED CELL GIVES THE FLY'S SIZE" iff theta\* is within 5 of 46.3; otherwise "IT DOES NOT".
- **Reported:** the pair-averaged variant's theta\*; each arm's geometry as used.

**EXPECTATIONS.**
- "A SIZE ENCODER", about 90 %.
- "THE LOPSIDEDNESS MOVES THE SIZE", about 30 %. The azimuth arms move out (Part 64: a larger offset raises theta\*) while the elevation arms move in, so the two may largely cancel.
- "GIVES THE FLY'S SIZE", about 10 %.

**What it would not say.**
- The sub-fields' shapes (still discs);
- per-cell variation (medians);
- the territory's half-disc shape;
- the window;
- one side;
- the loom centred;
- the fly's 46.3 found after a read.

**The code, after this commit.** `cellOptionsWith` takes per-arm sub-fields. `tools/ship/takeLplc2Population.mjs --calibrated --lopsided [--write | --read]` writes `brain/lplc2PopulationLopsidedRun.json` once, committed unread, then read once.

## Part 71. THE CONNECTOME-BUILT CELL THROUGH THE GIANT FIBER, RESULT OF PART 69 (2026-12-01; `brain/lplc2PopulationGfAcheBuilt.json`, run once, committed unread at `a5cdd5b33`, then read ONCE): **IN PART** against the fly, **IN PART** against Ache's model, **NOT CLOSER**

**Before the run:**
- The code and command were sabotaged: 9 mutants, every one red by name. BC2 (Part 41's cell in place of the built one) went 0 red first and got a row.
- Part 70 was registered and committed while this run was still flying. Its result was not seen then; only the run's progress lines ("r/v ... done") were.

**THE BUILT CELL, AS USED:** offset 8.3, radius 15.1, field 46.9 degrees, read from the committed runs. 83 right cells counted about the loom at azimuth 50, elevation 11.

**THE READINGS (fixed first):**
1. **Against the fly: IN PART.** All four r/v are outside their margin, none beyond twice it. r/v 20 comes closest to twice: 1.97 margins.
2. **Against Ache's model: IN PART.** r/v 20, 40 and 80 are within. r/v 10 sits at exactly twice its margin (10.0 ms against 5.0), as in Part 60: outside, not beyond twice.
3. **Closer: NOT CLOSER.** The mean |error| against the fly is 20.0 ms for this coupling and 12.4 ms for Ache's model. Part 60's, with Part 41's cell, was 15.3.

| r/v | built cell, coupled | Part 60 (Part 41's cell) | moved | Ache's model | THE FLY | coupled - fly / margin |
|---|---|---|---|---|---|---|
| 10 ms | +7.7 ms (2.79 mV) | +7.7 | 0.0 | -2.3 | -2.0 | +9.7 / 6.0 = 1.62 |
| 20 ms | -29.6 ms (2.34 mV) | -26.6 | -3.0 | -29.6 | -17.8 | -11.8 / 6.0 = 1.97 |
| 40 ms | -85.2 ms (2.63 mV) | -80.2 | -5.0 | -81.2 | -64.1 | -21.1 / 13.8 = 1.52 |
| 80 ms | -200.4 ms (2.44 mV) | -189.4 | -11.0 | -183.4 | -163.0 | -37.4 / 33.6 = 1.11 |

- **Reported, as registered:**
  - The population's own theta\* here: **39.2 degrees** (a = -2.809, R^2 0.9997). Part 56's, with Part 41's cell at the same position, was 41.3.
  - The four coupled peaks fit a = -2.930, b = 33.0 ms, R^2 0.9986: **theta\* 37.7 degrees**. The fly's is 46.3; Part 60's 39.6.

**Against the expectation (written first):**
- "AS THE FLY", about 15: NO.
- "IN PART", about 55: YES.
- "NOT AS THE FLY", about 30: NO, but r/v 20 came within 0.03 margins of being the second beyond twice. The reading is not "NOT AS THE FLY" by that little.
- "CLOSER", about 25: NO.
- The expected direction held: the built cell's lower theta\* carried to Ache's position (2.1 below Part 41's there; 1.6 when centred). It moved the coupled peaks earlier than Part 60's at every r/v but the fastest, away from the fly.

**What it says.**
- **Like for like, through the Giant Fiber, the connectome-built population is further from the fly than Part 41's hand-set cell was.**
  - The built cell is a smaller-threshold size encoder (39.2 at Ache's position against 41.3). So the coupled Giant Fiber fires earlier, by 3, 5 and 11 ms at the slow looms.
  - The fly fires later still. Its effective threshold is 46.3; this coupling's is 37.7.
- **The fastest loom is unmoved again** (+7.7 ms, as in Parts 58 and 60): LC4's velocity term sets that peak.
- **So measuring the cell from the connectome (sub-field offset, radius, territory) does not close the gap to the fly. It widens it a little.** The gap is in what the model still leaves out, or in the coupling, not in the three measured numbers.

**What it would not say.**
- Part 69's list: the anisotropy, not modelled; LPi sites as receptive fields; the window; the fly's spread; elevation 11 as Ache's; Ache's fitted components; the delay as the LC4 path's latency.
- That the margin is a hard edge: r/v 20 at 1.97 margins is a near thing either way.
- The fly's 46.3 was found after a read (Part 58).

**What it leaves.**
- Part 68's first candidate is DONE.
- **Next, already registered: Part 70, the measured lopsidedness in the cell** (its result will be Part 72). It runs on Part 50's centred population, against Part 68's 36.9.
- **Candidates, not registered:**
  - The lopsided cell through the Giant Fiber at Ache's position, if Part 72 finds it moves the size.
  - Per-cell geometry (each cell its own measured sub-fields, not the medians).

## Part 72. THE MEASURED LOPSIDEDNESS IN THE CELL, RESULT OF PART 70 (2026-12-01; `brain/lplc2PopulationLopsidedRun.json`, run once, committed unread at `b9c420ebd`, then read ONCE): **A SIZE ENCODER**, **THE LOPSIDEDNESS MOVES THE SIZE** (theta\* 41.1, up 4.2), and **IT DOES NOT** give the fly's size (by 0.17 degrees)

**Before the run:**
- The code and command were sabotaged: 18 mutants, every one red by name.
  - L3 crashed the gate first (the gate's own error: a fixture call sat outside any row). The call is now caught and its row fails.
  - L17's row was seen, before L17 ran, to match the same placement call in Parts 65 and 67's blocks. It now matches this block's own line.
- Running the tree's gates for this round found assertionShape's census red since Part 46: Part 46's gate (`brain/flyLatticeCalibration-selfcheck.mjs`) was never recorded, because that round's pre-filter did not reach the census. It is recorded now, with its reason (`eb6509dc5`).

**THE CELL, AS USED:** each arm its layer's committed median, the field Part 68's 46.9 degrees. 87 right cells counted, the loom centred (Part 50's).

| arm | layer | offset | radius (sqrt 2 x RMS) |
|---|---|---|---|
| +x | 1 | 12.3 | 13.8 |
| -x | 2 | 8.5 | 15.9 |
| +y | 3 | 6.7 | 14.3 |
| -y | 4 | 6.3 | 16.8 |

**THE READINGS (fixed first), on the per-arm cell:**
- **Part 42's: A SIZE ENCODER.** R^2 0.9999, a = -2.666, **theta\* = 41.1 degrees**, the lag 6.1 ms.
- **Against the isotropic built cell: THE LOPSIDEDNESS MOVES THE SIZE.** 41.1 against Part 68's 36.9: up 4.2 degrees, twice the 2-degree line.
- **Against the fly: IT DOES NOT,** by a hair. 41.1 is 5.17 below 46.3, against a band of 5: 0.17 degrees short of its edge.

| r/v | per-arm | pair-averaged | isotropic (Part 68) |
|---|---|---|---|
| 10 ms | -21.3 ms (50.3 degrees) | -21.3 | -21.3 |
| 20 ms | -46.6 ms (46.5) | -46.6 | -49.6 |
| 40 ms | -100.2 ms (43.5) | -104.2 | -110.2 |
| 80 ms | -207.4 ms (42.2) | -219.4 | -230.4 |
| **theta\*** | **41.1** | **38.7** | **36.9** |

- **Reported, as registered: the pair-averaged variant,** azimuth arms 10.4 out (radius 14.8), elevation arms 6.5 out (15.5): a = -2.847, R^2 0.9997, **theta\* 38.7**. That is up 1.8 from the isotropic cell, under the 2-degree line.

**Against the expectation (written first):**
- "A SIZE ENCODER", about 90: YES.
- "THE LOPSIDEDNESS MOVES THE SIZE", about 30: YES.
- "GIVES THE FLY'S SIZE", about 10: NO, at 0.17 degrees from the edge.
- The expectation's reason (the azimuth arms out and the elevation arms in may largely cancel) held only for the pair-averaged cell, which moved 1.8. The per-arm cell moved more than twice as far.

**What it says.**
- **Putting the measured lopsidedness into the cell raises its size threshold from 36.9 to 41.1 degrees.** It is the first measured piece of the cell's geometry that moves the threshold beyond the 2-degree line. Part 66's medians (36.8) and Part 68's territory (36.9) did not.
- **Most of the move is within each pair, not between the pairs.** Averaging layers 1 and 2, and 3 and 4, gives back 1.8 of the 4.2.
  - The per-arm cell differs from the pair-averaged one only at the slow looms (4 and 12 ms at r/v 40 and 80).
  - The fastest loom peaks at the same frame in all three cells.
- **Found after the read, not tested:** the arm furthest out (layer 1's, 12.3 degrees) may hold the slow looms' peak until the disc is larger.
- **The centred population's own threshold now sits within about 5 degrees of the fly's effective 46.3.** That 46.3 is a Giant Fiber number (Part 58), and this is the population alone. The like-for-like test is through the Giant Fiber, as in Part 71, and it has not been run.

**What it would not say.**
- The sub-fields' shapes (still discs);
- per-cell variation (the medians);
- the territory's half-disc shape;
- the window;
- one side;
- the loom centred.
- The 2-degree line is a stated choice; the move is twice it.
- The fly's 46.3 was found after a read (Part 58), and 0.17 degrees from a band edge is a near thing either way.

**What it leaves.**
- Part 66's last measured piece is DONE: the cell now carries its measured offsets, radii, lopsidedness and territory.
- **Candidates, not registered:**
  - **The lopsided cell through the Giant Fiber at Ache's position,** against the fly's peak times (Part 69's population, coupling and readings, with this cell). Part 71 named it for the case where this round moved the size, and it did.
  - Which arm moves it: each arm's measured values put in one at a time (a reported check, as Part 63's).
  - Per-cell geometry (each cell its own measured sub-fields, not the medians).

## Part 73. THE LOPSIDED CELL THROUGH THE GIANT FIBER, AGAINST THE FLY, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "lets do the next round". Parts 71 and 72 both named it. Part 72 found the measured lopsidedness raises the centred population's theta\* from 36.9 to 41.1. The fly's 46.3 is a Giant Fiber number, so the lopsided cell is now compared with the fly as Part 69 compared the isotropic built cell: through the Giant Fiber, at the position the fly saw, against the fly's own peak times.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 72, in particular:
  - Part 71: the isotropic built cell at Ache's position (the population's theta\* 39.2; the coupled peaks +7.7, -29.6, -85.2, -200.4 ms; the mean |error| 20.0 ms; the coupled theta\* 37.7);
  - Part 72: the per-arm cell centred (theta\* 41.1, up 4.2 from 36.9; the pair-averaged 38.7);
  - Part 60: Part 41's cell through the same coupling (15.3 ms, coupled theta\* 39.6).
- **Not seen:** the lopsided cell at Ache's position, and its coupling.
- **This round follows a read:** it is run because Part 72 moved the size. Said here so it is weighed that way.

**THE CELL (fixed now): Part 70's per-arm cell, unchanged.**
- Each arm its layer's committed median offset and sqrt(2) x RMS radius (`brain/lplc2PopulationGeometryRun.json`: +x layer 1, -x layer 2, +y layer 3, -y layer 4), by Part 70's rule.
- Part 68's committed radially opposing field (46.9 degrees).
- The values are computed from the committed runs, not typed. The gate checks they are the cell Part 70's run used.
- Only the per-arm cell is run: not the pair-averaged variant.

**THE POPULATION (fixed now): Part 69's.** The right cells at their calibrated angles, on the frame about a loom at azimuth 50 and elevation 11, counted within 75 degrees; Part 42's four looms.

**THE GIANT FIBER (fixed now): Part 59's coupling, as in Part 69.**
- V_GF = W_LPLC2 s P(t - 19 ms) + Ache's other components, weights and smoothing;
- s makes this population's r/v 40 ms peak Ache's C2;
- the delay is Ache's measured d1.

**THE READINGS (fixed now): Part 57's three, unchanged.**
1. Against the fly (max(5 ms, |t_fly| / 5) + 1 ms, with the committed Figure 4B values): "AS THE FLY", "NOT AS THE FLY" (two or more beyond twice) or "IN PART".
2. Against Ache's model (Part 44's).
3. "CLOSER TO THE FLY THAN ACHE'S MODEL" or "NOT CLOSER", by the mean |error|.
- **Reported, not read:**
  - the population's own theta\* here (against Part 71's 39.2 for the isotropic built cell);
  - each coupled peak against Part 71's;
  - the mean |error| against Part 71's 20.0 and Part 60's 15.3;
  - the four coupled peaks' fitted theta\* (Part 58's after-the-read method) against the fly's 46.3.

**EXPECTATIONS.**
- Against the fly: "AS THE FLY", about 3 %. The fastest loom's coupled peak has sat at +7.7 ms in Parts 58, 60 and 71 (LC4's velocity term sets it), 9.7 ms from the fly's against a margin of 6.0. "IN PART", about 80 %. "NOT AS THE FLY", about 17 %.
- Against Ache's model: "IN PART", about 80 % (the same fastest loom, at twice its margin in Parts 60 and 71).
- "CLOSER", about 45 %. If the lopsidedness lifts the population's theta\* at Ache's position by about the 4.2 it did centred (to about 43), the coupled peaks at the slow looms move later, toward the fly.

**What it would not say.**
- Part 71's list: LPi sites as receptive fields; the window; the fly's spread; elevation 11 as Ache's; Ache's fitted components; the delay as the LC4 path's latency.
- Part 72's list: the sub-fields' shapes (still discs); per-cell variation (the medians); the territory's half-disc shape; one side.
- **The arms keep the frame's axes** (east and north about the loom's centre), not each cell's own local axes, as every placement since Part 50.
- The fly's 46.3 was found after a read (Part 58).

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --ache --lopsided [--write | --read]`: the population run and the coupling, to `brain/lplc2PopulationGfAcheLopsided.json`, once, committed unread, then read once.

## Part 74. THE LOPSIDED CELL THROUGH THE GIANT FIBER, RESULT OF PART 73 (2026-12-01; `brain/lplc2PopulationGfAcheLopsided.json`, run once, committed unread at `16ef06926`, then read ONCE): **IN PART** against the fly, **IN PART** against Ache's model, **NOT CLOSER**, and off-centre the lopsidedness does not move the size

**Before the run:** the code and command were sabotaged: 11 mutants, every one red by name on the first pass. The write's rows read the block's own source, since its lines are Part 69's but for the cell.

**THE CELL, AS USED:** Part 70's per-arm cell, computed from the committed runs and checked to be the one Part 70's run used. 83 right cells counted about the loom at azimuth 50, elevation 11.

**THE READINGS (fixed first):**
1. **Against the fly: IN PART.** All four r/v are outside their margin, none beyond twice it (the largest 1.62 margins, r/v 10).
2. **Against Ache's model: IN PART.** r/v 20, 40 and 80 are within. r/v 10 sits at exactly twice its margin (10.0 ms against 5.0), as in Parts 60 and 71.
3. **Closer: NOT CLOSER.** The mean |error| against the fly is 18.8 ms, against Ache's model's 12.4. Part 71's was 20.0, Part 60's 15.3.

| r/v | the population's peak, per-arm (Part 71's isotropic) | coupled, per-arm | Part 71 | moved | Ache's model | THE FLY | coupled - fly / margin |
|---|---|---|---|---|---|---|---|
| 10 ms | -22.3 ms (-23.3) | +7.7 ms (2.83 mV) | +7.7 | 0.0 | -2.3 | -2.0 | +9.7 / 6.0 = 1.62 |
| 20 ms | -49.6 (-49.6) | -26.6 ms (2.37 mV) | -29.6 | +3.0 | -29.6 | -17.8 | -8.8 / 6.0 = 1.47 |
| 40 ms | -104.2 (-104.2) | -84.2 ms (2.63 mV) | -85.2 | +1.0 | -81.2 | -64.1 | -20.1 / 13.8 = 1.45 |
| 80 ms | -219.4 (-219.4) | -199.4 ms (2.48 mV) | -200.4 | +1.0 | -183.4 | -163.0 | -36.4 / 33.6 = 1.08 |

- **Reported, as registered:**
  - The population's own theta\* here: **39.1 degrees** (a = -2.819, R^2 0.9998). Part 71's isotropic built cell gave 39.2.
  - The four coupled peaks fit a = -2.933, b = 34.3 ms, R^2 0.9994: **theta\* 37.7 degrees**, as Part 71's. The fly's is 46.3.

**Against the expectation (written first):**
- "AS THE FLY", about 3: NO. "IN PART", about 80: YES. "NOT AS THE FLY", about 17: NO.
- Against Ache's model "IN PART", about 80: YES.
- "CLOSER", about 45: NO.
- **The expectation's reason failed.** It assumed the lopsidedness would lift the population's theta\* at Ache's position by about the 4.2 it did centred. It moved it by -0.1.

**What it says.**
- **At Ache's position, the measured lopsidedness does not move the population's size threshold.**
  - The per-arm population peaks at the same frame as the isotropic built cell's at r/v 20, 40 and 80, and 1 ms later at r/v 10.
  - Centred (Part 72), the same cell moved theta\* from 36.9 to 41.1.
  - **So Part 72's move is a property of the centred loom, not of the cell wherever the loom is.** Part 72's result stands as read, and is now known to be narrower than its sentence "raises its size threshold" suggests.
- **The coupled Giant Fiber moved only through its scale.** The per-arm population's peaks are 4 to 6 % lower, so s is 5.7 % larger. That moved the coupled peaks 3, 1 and 1 ms later at the slow looms, and the mean |error| from 20.0 to 18.8 ms.
- **The fastest loom is unmoved for the fourth time** (+7.7 ms in Parts 58, 60, 71 and here). LC4's velocity term sets it, 9.7 ms after the fly's. It keeps "AS THE FLY" out of reach whatever the LPLC2 cell is.
- **With every measured piece of the cell in place** (the sub-fields' offset, radius and lopsidedness, the inhibitory territory), the connectome-built population through Part 59's coupling behaves like a Giant Fiber at about 38 degrees. Part 41's hand-set cell gave 39.6 (Part 60), and the fly behaves as if at 46. The gap is not in the LPLC2 cell's measured geometry.
- **Found after the read, not tested:** why the centred move does not carry. Off-centre, the cells nearest the loom and the frame about it differ from Part 50's centred population.

**What it would not say.**
- Part 73's list: LPi sites as receptive fields; the window; the fly's spread; elevation 11 as Ache's; Ache's fitted components; the delay as the LC4 path's latency; the sub-fields' shapes; per-cell variation; the territory's half-disc shape; one side; the arms on the frame's axes.
- The fly's 46.3 was found after a read (Part 58).
- That the lopsidedness does nothing anywhere: one off-centre position was run.

**What it leaves.**
- Part 72's first candidate is DONE.
- **Candidates, not registered:**
  - **Where the lopsidedness acts:** the per-arm and isotropic cells at loom positions between the population's centre and Ache's, on one frame (a reported check). It would say whether Part 72's 4.2 degrees is the centre's alone.
  - **The fastest loom: LC4's term.** Every coupling so far holds r/v 10 at +7.7 ms, against the fly's -2.0. That peak is set by Ache's fitted LC4 component, not by LPLC2. A connectome-placed LC4 population (Part 1's LC4 cells, at their calibrated angles) in place of Ache's LC4 term would test it.
  - Per-cell geometry (each cell its own measured sub-fields, not the medians).

## Part 75. WHERE THE LOPSIDEDNESS ACTS: A REPORTED CHECK, ITS METHOD WRITTEN BEFORE IT IS RUN (2026-12-01; a reported check with one reading, not a model round)

Keith, 2026-12-01: "lets do all 3" (Part 74's three candidates). Centred, the per-arm cell moved theta\* from 36.9 to 41.1 (Part 72). At Ache's position it did not move it at all (39.1 against 39.2, Part 74). Ache's position is only 13.5 degrees from the population's centre. This check runs both cells at positions between the two.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 74, in particular Parts 68, 71, 72 and 74's four theta\* (36.9, 39.2, 41.1, 39.1);
- the population's centre in Part 48's run (azimuth 62.0, elevation 4.6) and its 13.5 degrees from Ache's position;
- the counted numbers there (87 centred, 83 at Ache's), and the cells within 20 degrees of the loom (13 and 14).
- **Not seen:** any run at a position between them.

**THE POSITIONS (fixed now).**
- Five loom directions on the great circle from the population's centre (Part 48's run) to Ache's position (azimuth 50, elevation 11), at fractions 0, 0.25, 0.5, 0.75 and 1 of the way.
- The ends are given exactly: the calibration's own centre, and Part 55's position.
- At each: the right population placed on the frame about the loom (as Part 55 placed it), counted within 75 degrees; Part 42's four looms.

**THE CELLS (fixed now):** the isotropic built cell (Part 69's values) and Part 70's per-arm cell, both from the committed runs.

**THE CHECK BEFORE THE READING: the ends reproduce the committed runs, peak frame for peak frame.**
- At fraction 0: the isotropic cell is Part 68's radially opposing run, and the per-arm cell Part 70's per-arm run.
- At fraction 1: the isotropic cell is Part 69's population, and the per-arm cell Part 73's.
- If any end differs, the check reads "NOT LIKE FOR LIKE", and no reading is made.

**THE READING (fixed now).** Delta(f) = theta\*(per-arm) - theta\*(isotropic) at fraction f.
- **"THE MOVE IS THE CENTRE'S ALONE"** iff Delta <= 2 degrees at fractions 0.25, 0.5 and 0.75;
- otherwise **"IT FADES WITH DISTANCE"** iff Delta never rises from one fraction to the next, from 0 to 1;
- otherwise **"IT VARIES WITH POSITION, NOT SMOOTHLY"**.
- 2 degrees is Part 70's line.
- **Reported:** both cells' theta\*, a, R^2 and peaks at each position; the counted number.

**EXPECTATIONS.**
- "THE CENTRE'S ALONE", about 20 %. "FADES", about 35 %. "VARIES", about 45 %.
- The reason for the last: the positions are 3.4 degrees apart, cells are placed on whole degrees and peaks fall on 1 ms frames. Part 74 found the two cells' peaks on the very same frames at r/v 20 to 80, which looks like a frame-level coincidence as much as a property of the cell.

**What it would not say.**
- Other directions from the centre, or positions beyond Ache's;
- the cause of whatever it finds;
- the other side;
- the cells' shapes (discs), the medians.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --calibrated --where [--write | --read]` writes `brain/lplc2PopulationWhereCheck.json` once, committed unread, then read once.

## Part 76. EACH CELL ITS OWN MEASURED SUB-FIELDS, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "lets do all 3". Parts 70 to 74 gave every cell the population's median sub-fields. Part 66 measured each of the 91 right cells' own sub-fields. This round gives each cell its own.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 75 (Part 75's check registered, not run);
- that Part 66's run holds each cell's per-layer offset, RMS and east and north components;
- that three layer entries of 91 cells are left unused there (fewer than 30 sites): cell 19549's layer 4, 37925's layer 1 and 55627's layer 1.
- **Not seen:** any run of a per-cell population, or the distribution of the per-cell values beyond those three.

**THE CELL (fixed now): each counted cell its own sub-fields, from Part 66's committed per-cell values (`brain/lplc2PopulationGeometryRun.json`).**
- **The main variant, Part 70's rule cell by cell:** each layer feeds the arm Part 70 gave it from the medians (layer 1 +x, 2 -x, 3 +y, 4 -y). Its disc sits on that arm's axis at the cell's own offset for that layer (the magnitude), with radius sqrt(2) x the cell's own RMS for that layer.
- **The reported variant, where measured:** each layer's disc at the cell's own measured offset (east, north), not on the axis; the same radius, the same arm.
- **A layer Part 66 left unused** for a cell takes Part 70's median for that layer (the three above; counted in the run).
- A counted cell with no geometry is refused (none expected: all 91 have one).
- **The territory:** Part 68's median field (46.9) for every cell, built on that cell's own discs (each arm's territory excludes its own disc).

**THE POSITIONS (fixed now):** centred (Part 50's population) and at Ache's position (Part 69's); Part 42's four looms at each.

**THE READINGS (fixed now), on the main variant.**
- **Part 42's,** centred: "A SIZE ENCODER" iff R^2 >= 0.95, a < 0 and theta\* is in 30-60; "NOT" iff R^2 < 0.8 or a >= 0; otherwise "IN PART".
- **"PER-CELL VARIATION MOVES THE SIZE"** iff the centred theta\* differs from Part 72's per-arm 41.1 by more than 2 degrees; otherwise "IT DOES NOT".
- **"PER-CELL VARIATION MOVES IT AT ACHE'S POSITION"** iff theta\* there differs from Part 74's 39.1 by more than 2; otherwise "IT DOES NOT".
- **Against the fly:** "THE PER-CELL POPULATION GIVES THE FLY'S SIZE" iff the centred theta\* is within 5 of 46.3; otherwise "IT DOES NOT".
- The comparisons use the committed runs' exact values, not the rounded ones written here.
- **Reported:**
  - the where-measured variant at both positions;
  - the per-cell offsets and radii used, per arm (median, 10th and 90th percentiles);
  - the layers that took the median.

**EXPECTATIONS.**
- "A SIZE ENCODER", about 90 %.
- "MOVES THE SIZE" centred, about 40 %. Summing 87 different cells may smooth the population's peak, or shift it.
- "MOVES IT AT ACHE'S POSITION", about 30 %.
- "GIVES THE FLY'S SIZE", about 10 %.

**What it would not say.**
- The sub-fields' shapes (discs);
- each cell's own territory (the median field);
- the window;
- one side;
- the arms on the frame's axes.
- The fly's 46.3 was found after a read (Part 58).

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --calibrated --per-cell [--write | --read]` writes `brain/lplc2PopulationPerCellRun.json` once, committed unread, then read once.

## Part 77. A CONNECTOME-PLACED LC4 POPULATION IN PLACE OF ACHE'S LC4 TERM, REGISTERED (2026-12-01; before its code and before any run; written while Parts 75 and 76 were running, before either result existed)

Keith, 2026-12-01: "lets do all 3". In every coupling so far (Parts 58, 60, 71 and 74), the fastest loom's Giant Fiber peak sits at +7.7 ms, against the fly's -2.0. Ache's LC4 term is C1 x dtheta/dt(t - 19 ms), one number for the whole eye. This round puts in its place the right LC4 cells where the connectome puts them, each with its measured receptive field.

**READ FOR THIS ROUND (2026-12-01):**
- **Wu et al. 2016** (eLife 5:e21022, PMC5293491, CC BY), read in full from PubMed Central. LC4's anatomy: of the LC types, only LC4 has processes in lobula layer Lo1, and LC4 has none in Lo5. Its physiology was then unknown: "It is, however, currently not known whether LPLC1, LPLC2, LC4 and LC15 are indeed sensitive to looming stimuli". **No receptive-field size or tuning for LC4 is given there.**
- **Ache et al. 2019** (Keith's PDFs, CC BY), on LC4:
  - "LC4 input to the GF is directly proportional to the angular velocity of the looming stimulus": the LPLC2-silenced response is fitted through the origin (Figure 3B, R^2 = 0.66 pooled).
  - **Per r/v, that fit is poorest at the fastest loom** (Figure 3B: r/v 10 R^2 = 0.23; 20, 0.77; 40, 0.91; 80, 0.86).
  - It also says "Our previous analysis suggested that LC4 input to the GF encodes looming angular velocity as a high-pass filter".
- **von Reyn et al. 2017** (Neuron, PMID 28641115) is not in PubMed Central and was not read.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 76, in particular Part 74's coupled peaks (+7.7, -26.6, -84.2, -199.4 ms);
- the 55 right LC4 cells in Part 1's data (each with its lobula centroid and RMS footprint, in lattice units);
- their calibrated directions in Part 48's run (52 inside the map), with the local degrees per column;
- the receptive-field radii the rule below gives: median 20.2 degrees, 13.3 to 45.8 over the 52.
- **Not seen:** any LC4 population run or coupling; Parts 75 and 76's results.

**WHY THE FASTEST LOOM SITS AFTER CONTACT (a derivation from the models, written now).**
- At r/v 10 ms, the LPLC2 population is about half as strong as at 40 (Part 43). So the coupled peak falls where Ache's LC4 term peaks.
- That term is largest on the loom's last moving frame (dtheta/dt grows until the disc stops at 90 degrees, at -10 ms), 19 ms later: about +9 ms, +7.7 after the smoothing.
- Ache's own model peaks at -2.3 there because its LPLC2 Gaussian does not weaken at fast looms.

**THE LC4 POPULATION (fixed now).**
- **The cells:** the right LC4 cells inside the map, each at its calibrated lobula direction (Part 48's run). They are placed on the azimuthal equidistant frame about the loom at Ache's position (azimuth 50, elevation 11), unrounded, and counted within 75 degrees of the loom, as the LPLC2 cells are.
- **Each cell's receptive field:** a disc about its direction, radius sqrt(2) x its lobula RMS (Part 1's lattice units) x its local degrees per column (Part 48's run). That is Part 65's sqrt(2) rule, with the cell's local scale in place of the per-site mapping.
- **Each cell's response, the sourced form made local:** r_i(t) = dtheta/dt(t) x l_i(t) / (2 R_i).
  - l_i is the length of the disc's edge (the circle of radius theta/2 about the loom's centre, exact in this frame) inside the cell's receptive field, of radius R_i.
  - So a cell responds to the expansion velocity only while the edge crosses its field, in proportion to how much of the edge does.
  - The field is taken as a disc in the frame (the projection's distortion away from the centre is not corrected).
- **The population:** P4(t) = the sum of r_i over the counted cells, on the stimulus's own theta(t) and dtheta/dt(t) (Ache's loom, 10 to 90 degrees, then held).
- **What this implies (derived now, not seen):** P4(t) = dtheta/dt(t) x G(theta(t)), where G depends only on the geometry. Scaled to match Ache's term at the r/v 40 ms peak (theta 90), the LC4 term becomes Ache's C1 dtheta/dt x G(theta) / G(90). It equals Ache's at 90 degrees and differs before by G's profile, the same at every r/v.

**THE GIANT FIBER (fixed now).**
- V_GF = W_LPLC2 s P(t - 19 ms) + W_LC4 s4 P4(t - d1) + W_i1 V_i1 + W_i2 V_i2, smoothed over 2.5 ms, on the 1 ms grid.
- **P:** Part 73's committed per-arm LPLC2 population traces at Ache's position, with Part 73's s (its r/v 40 ms peak made C2). So only the LC4 term changes from Part 74.
- **s4:** makes the largest value of s4 P4 over the r/v 40 ms run equal the largest of Ache's C1 dtheta/dt over the same run.
- **d1:** Ache's 19 ms.
- Ache's own model is computed as before, for the readings against it.

**THE READINGS (fixed now).**
1. **Part 57's three, unchanged:** against the fly ("AS THE FLY", "NOT AS THE FLY", "IN PART"), against Ache's model (Part 44's), and "CLOSER" or "NOT CLOSER".
2. **"THE FASTEST LOOM COMES WITHIN ITS MARGIN"** iff the coupled peak at r/v 10 ms is within the fly's margin there (max(5 ms, |t_fly| / 5) + e_read, 6.0 ms) of the fly's -2.0; otherwise "IT DOES NOT".
- **Reported:**
  - the counted LC4 cells and their radii;
  - G(theta) / G(90) at 10, 20, 30, 42, 60 and 90 degrees;
  - each coupled peak against Part 74's;
  - the mean |error| against Part 74's 18.8;
  - the coupled peaks' fitted theta\* against the fly's 46.3.

**EXPECTATIONS.**
- "THE FASTEST LOOM COMES WITHIN ITS MARGIN", about 10 %. By the derivation, the LC4 term still peaks on the last moving frame at r/v 10. A G that grows with theta makes it smaller before then, not earlier.
- Against the fly: "AS THE FLY", about 5 %; "IN PART", about 70 %; "NOT AS THE FLY", about 25 %. If G grows with theta, LC4 contributes less early in the slow looms, which may move their peaks.
- "CLOSER", about 20 %.

**What it would not say.**
- **LC4's dynamics:** no high-pass filter or adaptation is modelled. The form is Ache's linear velocity term made local. A dynamic LC4 is the likeliest thing this round leaves out, and Ache's poorest fit at r/v 10 points at it.
- That LC4 is fed by motion detectors (no EMD is used for LC4: no source says what LC4's inputs compute);
- the receptive field's shape;
- the local scale as a stand-in for per-site mapping;
- the left side;
- the supralinear summation Ache found (the weights stay Ache's).

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --ache --lc4 [--write | --read]` writes `brain/lplc2PopulationGfAcheLc4.json` once, committed unread, then read once.

## Part 78. EACH CELL ITS OWN MEASURED SUB-FIELDS, RESULT OF PART 76 (2026-12-01; `brain/lplc2PopulationPerCellRun.json`, run once, committed unread at `9e8bf837d`, then read ONCE): **A SIZE ENCODER**, **PER-CELL VARIATION MOVES THE SIZE** (theta\* 53.3, up 12.2), **MOVES IT AT ACHE'S POSITION** (47.1, up 8.0), and **IT DOES NOT** give the fly's size (centred, 7.0 over)

**Before the run:**
- The code and command were sabotaged with Part 75's: 28 mutants, every one red by name (W4, W8 and P1 needed a gate repair first; logged in the gate).
- Re-running the earlier sets on this code found six rows hidden behind copied blocks. They were repaired and every mutant is red again (the gate's header lists them).
- Part 77's code was committed (`dcda618cf`) after this run finished and before this read.

**THE CELLS, AS USED:** 87 cells, counted at either position. Per arm over the 87 (median, 10th to 90th percentile):

| arm | layer | offset | radius |
|---|---|---|---|
| +x | 1 | 12.3 (7.0 to 15.4) | 13.8 (10.4 to 17.5) |
| -x | 2 | 8.7 (5.2 to 12.4) | 15.8 (11.9 to 20.7) |
| +y | 3 | 6.8 (3.3 to 10.1) | 14.2 (10.5 to 18.8) |
| -y | 4 | 6.2 (2.2 to 14.8) | 16.8 (10.8 to 20.1) |

- **Two layers took the median:** 19549's layer 4 and 55627's layer 1. The registration named three. The third (37925's layer 1) belongs to a cell counted at neither position, so it was never used.

**THE READINGS (fixed first), on Part 70's rule cell by cell:**
- **Part 42's, centred: A SIZE ENCODER.** R^2 1.0000, a = -1.991, **theta\* = 53.3 degrees**; the peaks -18.3, -37.6, -78.2 and -157.4 ms, all in motion.
- **Centred, against Part 72: PER-CELL VARIATION MOVES THE SIZE.** 53.3 against the medians' 41.1: up 12.2, six times the line.
- **At Ache's position, against Part 74: PER-CELL VARIATION MOVES IT AT ACHE'S POSITION.** **47.1** against 39.1: up 8.0. The peaks there are -20.3, -42.6, -90.2 and -180.4 ms.
- **Against the fly: IT DOES NOT.** The centred 53.3 is 7.0 over 46.3: it overshoots.
- **The where-measured variant, reported:** centred 51.0, at Ache's position 45.1. Its peaks match the rule's at r/v 10 to 40 and are later only at 80.

**Against the expectation (written first):**
- "A SIZE ENCODER", about 90: YES.
- "MOVES THE SIZE" centred, about 40: YES.
- "MOVES IT AT ACHE'S POSITION", about 30: YES.
- "GIVES THE FLY'S SIZE", about 10: NO, but from above. Every earlier cell fell below the fly.

**What it says.**
- **Each cell's own sub-fields raise the population's size threshold far more than any median did.**
  - Centred: 41.1 with the medians, 53.3 cell by cell.
  - At Ache's position: 39.1 with the medians, 47.1 cell by cell.
  - The peaks move later at every r/v (by 3 ms at r/v 10, by 50 ms at 80, centred).
- **The medians do not stand for the cells.** The population of varied cells peaks later than a population of median cells.
- **At Ache's position, where the fly saw the loom, the per-cell population's own theta\* is 47.1. The fly's Giant Fiber behaves as if at 46.3** (Part 58).
  - That comparison is **not a registered reading.** The fly reading was registered on the centred theta\*, and 46.3 is a Giant Fiber number, not a population one.
  - Through Part 59's coupling, a population's theta\* has come out 1.5 to 2 degrees lower at the Giant Fiber (Parts 60, 71, 74).
  - **Said here because it was seen: it is the nearest any model in this note has come to the fly, and it was found after a read.**
- **Found after the read, not tested:** why varied cells peak later. Cells with sub-fields further out or wider may hold their peak longer, and summing them shifts the population's peak toward theirs.

**What it would not say.**
- **Measurement noise:** each cell's per-layer values come from at least 30 sites, and their scatter is inside this result. How much of the 12 degrees is the cells' real variation and how much is sampling is not separated.
- The sub-fields' shapes (discs); each cell's own territory (the median field); the window; one side; the arms on the frame's axes.
- The fly's 46.3 was found after a read (Part 58).

**What it leaves.**
- Part 74's third candidate is DONE.
- **Candidates, not registered:**
  - **The per-cell population through the Giant Fiber** at Ache's position, against the fly's peak times (Part 69's coupling and readings). It is the like-for-like test of the 47.1.
  - **How much is noise:** each cell's per-layer values resampled from its own sites (a bootstrap), the population run on resampled cells. It would bound the sampling part of the 12 degrees.

## Part 79. A CONNECTOME-PLACED LC4 POPULATION IN PLACE OF ACHE'S LC4 TERM, RESULT OF PART 77 (2026-12-01; `brain/lplc2PopulationGfAcheLc4.json`, run once, committed unread at `7ef07b08f`, then read ONCE): **IN PART** against the fly, **IN PART** against Ache's model, **NOT CLOSER**, and the fastest loom **DOES NOT** come within its margin: not one peak moved

**Before the run:**
- The code and command were sabotaged: 18 mutants, every one red by name. C4 crashed the gate twice first (gate repairs). C12 at r/v 80 is equivalent (the same last-frame size as r/v 40); at r/v 10 it is red.
- Two gate rows first asked what the registration had written, and both were corrected:
  - the median radius is 20.1, not 20.2 (that was the upper middle of 52);
  - s4 equals C1 / G(90) only to 0.08 %, since the r/v 40 ms run's last moving frame is 89.7 degrees, not 90.
- Part 76's result (Part 78) was read after this run was written and committed, before this read.

**THE LC4 POPULATION, AS USED:** 47 of the 52 right LC4 cells inside the map are counted within 75 degrees of Ache's loom (3 are outside the map). Their radii run 13.3 to 30.0, median 19.5 degrees.

| theta | 10 | 20 | 30 | 42 | 60 | 90 |
|---|---|---|---|---|---|---|
| G(theta) / G(90) | 0.195 | 0.323 | 0.503 | 0.685 | 0.861 | 1.000 |

**THE READINGS (fixed first):**
1. **Against the fly: IN PART.** The same four peaks as Part 74: none within its margin, none beyond twice.
2. **Against Ache's model: IN PART** (r/v 10 at exactly twice its margin, as before).
3. **Closer: NOT CLOSER.** The mean |error| is 18.8 ms, as Part 74's; Ache's model 12.4.
4. **The fastest loom: IT DOES NOT** come within its margin. It stays at +7.7 ms against the fly's -2.0.

| r/v | coupled, LC4 placed | Part 74 (Ache's LC4 term) | its height against Part 74's | the LC4 term's own peak | THE FLY |
|---|---|---|---|---|---|
| 10 ms | +7.7 ms (2.75 mV) | +7.7 (2.83) | -3.0 % | +8.7 | -2.0 |
| 20 ms | -26.6 ms (2.25 mV) | -26.6 (2.37) | -4.7 % | -1.6 | -17.8 |
| 40 ms | -84.2 ms (2.59 mV) | -84.2 (2.63) | -1.8 % | -21.2 | -64.1 |
| 80 ms | -199.4 ms (2.45 mV) | -199.4 (2.48) | -0.9 % | -61.4 | -163.0 |

- **Reported:** the coupled peaks' fitted theta\* is 37.7, as Part 74's (the fly's 46.3).

**Against the expectation (written first):**
- "THE FASTEST LOOM COMES WITHIN ITS MARGIN", about 10: NO.
- "AS THE FLY", about 5: NO. "IN PART", about 70: YES. "NOT AS THE FLY", about 25: NO.
- "CLOSER", about 20: NO.
- **The derivation held:** G grows with theta (0.20 at 10 degrees to 1 at 90), so the LC4 term still peaks on the last moving frame, and is only smaller before it.

**What it says.**
- **Putting LC4 where the connectome puts it, each cell with its measured field, does not move a single Giant Fiber peak.** It lowers the peaks' heights by 1 to 5 %.
  - The LC4 term is now Ache's times G(theta) / G(90): weaker while the disc is small, the same at 90 degrees.
  - At the slow looms the coupled peak is the LPLC2 term's, long before LC4's.
  - At the fastest loom it is LC4's, on the last moving frame. Both stay where they were.
- **So the fastest loom's lateness is not a matter of where LC4 looks.** With a velocity term of any spatial weighting that grows with the disc, the peak stays on the last moving frame. To come earlier, it needs something in time:
  - an LC4 that adapts or high-pass filters (Ache's own phrase, from von Reyn 2017);
  - or an LPLC2 term that stays strong at r/v 10 ms (Ache's Gaussian does; the connectome population is half as strong there, Part 43).
  - **Ache's own fit of LC4's input is poorest at exactly this loom** (Figure 3B: R^2 0.23 at r/v 10 against 0.77 to 0.91 at the others).

**What it would not say.**
- LC4's dynamics (none modelled; the form is Ache's linear velocity made local);
- LC4's inputs (no motion detector used);
- the fields' shape; the local scale for per-site mapping; the left side; the supralinear summation.

**What it leaves.**
- Part 74's second candidate is DONE.
- **Candidates, not registered:**
  - **A dynamic LC4:** a high-pass filtered velocity term (von Reyn 2017 would be its source, and has not been read here). It needs that paper's LC4 measurements first.
  - **Why the LPLC2 population is weak at r/v 10 ms:** its motion detectors' speed tuning, the layer-1 parameters (Part 63's knobs check varied them by +-25 %) against the measured T4/T5 tuning.

## Part 80. WHERE THE LOPSIDEDNESS ACTS, RESULT OF PART 75 (2026-12-01; `brain/lplc2PopulationWhereCheck.json`, run once, committed unread at `33d8e7bb1`, then read ONCE; a reported check): the ends reproduce, **IT VARIES WITH POSITION, NOT SMOOTHLY**, and the population's theta\* itself moves by 4.6 degrees over 13.5 degrees of loom position

**Before the run:** the code was sabotaged with Part 76's (28 mutants, every one red by name; logged in the gate). Parts 76 and 77's results (Parts 78 and 79) were read while this check was still running. Their reads did not touch it.

**THE ENDS:** all four reproduce the committed runs frame for frame (Part 68's and Part 70's at fraction 0, Part 69's and Part 73's at fraction 1). So the check is like for like.

| fraction | the loom (azimuth, elevation) | counted | isotropic theta\* | per-arm theta\* | Delta |
|---|---|---|---|---|---|
| 0 | 62.0, 4.6 | 87 | 36.9 | 41.1 | **4.21** |
| 0.25 | 59.0, 6.2 | 86 | 39.1 | 41.3 | **2.20** |
| 0.5 | 56.0, 7.8 | 85 | 41.4 | 41.4 | **0.00** |
| 0.75 | 53.0, 9.4 | 84 | 36.8 | 39.2 | **2.37** |
| 1 | 50.0, 11.0 | 83 | 39.2 | 39.1 | **-0.12** |

- **THE READING: IT VARIES WITH POSITION, NOT SMOOTHLY.** Delta exceeds 2 at fractions 0.25 and 0.75 and is 0 between them.

**Against the expectation (written first):** "THE CENTRE'S ALONE", about 20: NO. "FADES", about 35: NO. "VARIES", about 45: YES. The expectation's reason (frame-level coincidences) is borne out by what follows.

**What it says.**
- **Part 72's 4.2 degrees is not a property of the per-arm cell.** Three degrees of loom away it is 2.2, at seven degrees 0.
- **The bigger finding: the isotropic cell's own theta\* moves by 4.6 degrees** (36.8 to 41.4) as the loom moves 13.5 degrees, and not monotonically. The per-arm cell's moves by 2.3 (39.1 to 41.4).
- **So on this frame, a population's theta\* carries a position jitter of a few degrees.** Every 2-degree line in Parts 66 to 76 sits inside it:
  - Part 66's medians (36.8), Part 68's territory (36.9);
  - Part 72's "MOVES THE SIZE" (4.2);
  - Part 74's "does not move it" (-0.1).
  - Those readings stand as read. What they measured was at most the size of the jitter.
- **Part 78's per-cell moves (12.2 centred, 8.0 at Ache's position) are larger than this jitter.** They are not explained by it, though the per-cell population's own jitter was not measured.
- **Found after the read, not tested: the slow looms' peaks fall on pixel steps of the drawn disc.**
  - Across all ten runs, the r/v 40 ms peaks take only four values (-100.2, -104.2, -108.2 and -110.2 ms), at disc sizes 43.5, 42.0, 40.6 and 39.9 degrees.
  - The r/v 80 peaks take five (-207.4, -208.4, -219.4, -230.4 and -232.4 ms), at 42.2, 42.0, 40.1, 38.3 and 38.0.
  - The sizes cluster near even degrees: whole pixels of radius on the 1-degree-a-pixel frame.
  - The disc's radius grows by 1 degree every 5.4 ms at r/v 40 there and every 11.9 ms at r/v 80, close to the steps seen (4 and about 11 ms).
  - Moving the loom moves which pixel step the population's peak lands on, and the fit's theta\* follows.

**What it would not say.**
- The cause, beyond the pixel-step observation (found after the read);
- other directions from the centre;
- the per-cell population's jitter;
- the left side.

**What it leaves.**
- Part 74's first candidate is DONE.
- **Candidates, not registered:**
  - **The frame's resolution (a reported check, first in line):** the same populations on a finer frame (half a degree a pixel), at Part 75's five positions. If the jitter shrinks, the frame sets it, and the 2-degree lines need the finer frame. It bears on every population reading since Part 42.
  - The per-cell population through the Giant Fiber at Ache's position (Part 78's candidate), best after the resolution check, and at several positions.
  - A bootstrap of each cell's sites (Part 78's candidate).

## Part 81. THE DETECTOR LATTICE: A REPORTED CHECK, ITS METHOD WRITTEN BEFORE IT IS RUN (2026-12-01; a reported check with one reading)

Keith, 2026-12-01: "1, 2, and 3" (Part 80's three candidates; this is the first). Part 80 found the isotropic cell's theta\* moving by 4.58 degrees over Part 75's five loom positions, with the slow looms' peaks falling on few disc sizes, near whole pixels of radius.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 80;
- the code: the disc is already antialiased (16 subsamples a pixel, Part 42), so the drawing has no hard pixel steps; the motion detectors correlate neighbouring pixels, so they sit on a 1-degree lattice;
- a timing of the model's parts on blank frames (one detector lattice of 240 x 240 takes 2.8 ms a frame; 87 cells take 79 ms). No loom was run.
- **Not seen:** any run on a finer lattice.

**THE FINE LATTICE (fixed now).**
- The disc is drawn at half a degree a pixel on a 480 x 480 frame, by Part 42's rule (the same 16 subsamples a pixel).
- It is split into four 240 x 240 lattices, each sampling every second pixel (one degree apart), offset from each other by half a degree: fine pixels (2a + i, 2b + j) for i, j in {0, 1}.
- **Each runs the same motion-detector model,** with the same parameters and so the same one-degree baseline.
- Their dh and dv maps are averaged into one 240 x 240 map, centred on the coarse pixels.
- The cells, their windows, masks and territories are unchanged.
- So the detectors keep their angle and timing, but sample the image four times as densely.

**THE POSITIONS AND CELLS (fixed now):** Part 75's five loom positions, and its two cells (the isotropic built cell and Part 70's per-arm cell); Part 42's four looms.

**THE READING (fixed now).** S = the largest minus the smallest of the isotropic cell's theta\* over the five positions.
- With the coarse lattice it was 4.58 (Part 80's committed check).
- **"THE DETECTOR LATTICE SETS THE JITTER"** iff S on the fine lattice is at most half of 4.58 (2.29);
- **"IT DOES NOT"** iff it is at least 0.8 of it (3.67);
- otherwise **"IN PART"**.
- **Reported:**
  - the per-arm cell's spread (coarse 2.33);
  - Delta at each position;
  - each position's fine theta\* against its coarse one;
  - the number of distinct peak sizes at r/v 80 ms over the ten runs (coarse: five).

**EXPECTATIONS.** "SETS THE JITTER", about 40 %; "IN PART", about 35 %; "DOES NOT", about 25 %. The antialiased disc makes a pure drawing effect unlikely. A lattice effect (edges crossing detectors one degree at a time) is what this tests.

**What it would not say.**
- A finer detector baseline (the detectors keep one degree);
- the cells' own pixel grid (still one degree);
- positions other than Part 75's.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --calibrated --fine [--write | --read]` writes `brain/lplc2PopulationFineCheck.json` once, committed unread, then read once.

## Part 82. HOW MUCH OF THE PER-CELL VARIATION IS SAMPLING: A SPLIT-HALF CHECK, ITS METHOD WRITTEN BEFORE IT IS RUN (2026-12-01; a reported check with two readings)

Keith, 2026-12-01: "1, 2, and 3" (the third). Part 78 found each cell's own sub-fields lift theta\* from 41.1 to 53.3 (centred). Each cell's per-layer values come from at least 30 sites, so part of their spread is sampling.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 81, in particular Part 78's per-cell results and Part 65's measurement code (`subfieldGeometry`). **Not seen:** any half of any cell's sites.

**THE SPLIT (fixed now).**
- Each right LPLC2 cell's lobula-plate sites (Part 65's committed per-site counts, `vendor/male-cns/lplc2-lop-subfields.json`) are split in two.
- Each [layer, column] count n goes k to half A and n - k to half B. k is a binomial draw (n, 1/2) from a seeded generator (mulberry32, seed 82), fixed now.
- Each half is measured by Part 65's own rule (the same map, fit and 30-site minimum). A layer under 30 sites in a half is unused there.

**THE RELIABILITY (fixed now).**
- For each layer, over the cells with that layer used in both halves: the Pearson correlation r between the halves' offsets, and between their RMS values.
- Each is stepped up to the whole cell by Spearman-Brown, R = 2r / (1 + r).

**READING 1:**
- **"THE PER-CELL VARIATION IS MOSTLY REAL"** iff all eight R (four layers, offset and RMS) are at least 0.7;
- **"MOSTLY SAMPLING"** iff all eight are at most 0.3;
- otherwise **"MIXED"**.

**THE POPULATIONS (fixed now):** Part 76's centred per-cell population (Part 70's rule cell by cell, Part 68's median field, the same frame), once with every cell's half-A values and once with its half-B values. A layer unused in a half takes Part 70's median, as in Part 76.

**READING 2:**
- **"SAMPLING NOISE LIFTS THE SIZE"** iff both halves' theta\* exceed Part 78's 53.3 by more than 4.58 degrees (Part 80's position jitter, the smallest difference these runs can be said to resolve);
- otherwise **"IT DOES NOT"**.
- The reasoning: a half has twice the sampling variance of the whole. If noise is what lifts the size, the halves should lift it further.
- **Reported:** both halves' theta\*; the eight r and R; the layers each half left unused.

**EXPECTATIONS.**
- Reading 1: "MOSTLY REAL", about 35 %; "MIXED", about 55 %; "MOSTLY SAMPLING", about 10 %.
- Reading 2: "SAMPLING NOISE LIFTS THE SIZE", about 25 %.

**What it would not say.**
- Variation within a cell's arbor beyond its sites;
- a split's own luck (one seed);
- the position jitter of the per-cell population (Part 80 measured the isotropic cell's).

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --calibrated --split-half --eyemap <json> [--write | --read]` writes `brain/lplc2PopulationSplitHalf.json` once, committed unread, then read once.

**The second candidate (the per-cell population through the Giant Fiber) is registered after Part 81's result,** so that it can use the lattice Part 81 shows is needed. Its registration will say so.

## Part 83. HOW MUCH OF THE PER-CELL VARIATION IS SAMPLING, RESULT OF PART 82 (2026-12-01; `brain/lplc2PopulationSplitHalf.json`, run once, committed unread at `f425633fc`, then read ONCE; a reported check): **THE PER-CELL VARIATION IS MOSTLY REAL**, and sampling noise **DOES NOT** lift the size

**Before the run:** the code was sabotaged with Part 81's (29 mutants, every one red by name). At the run, the right fit recomputed from Zhao's map was Part 48's.

**THE RELIABILITY:** each cell's sites split by the seeded draw, each half measured by Part 65's rule.

| layer | offset: cells, r, R | RMS: cells, r, R |
|---|---|---|
| 1 | 87, 0.958, **0.979** | 87, 0.892, **0.943** |
| 2 | 90, 0.933, **0.965** | 90, 0.932, **0.965** |
| 3 | 90, 0.923, **0.960** | 90, 0.955, **0.977** |
| 4 | 85, 0.967, **0.983** | 85, 0.922, **0.959** |

- **READING 1: THE PER-CELL VARIATION IS MOSTLY REAL.** All eight R are 0.94 or more, against the 0.7 line.

**THE POPULATIONS (centred, Part 70's rule cell by cell, each cell from one half):**
- half A: peaks -17.3, -36.6, -75.2, -156.4 ms, **theta\* 53.4**;
- half B: peaks -18.3, -37.6, -78.2, -157.4 ms (the whole's, frame for frame), **theta\* 53.3**;
- the whole (Part 78): 53.3.
- Layers a half left under 30 sites, and so took the median: six in each half (half A: 19549, 22677 and 25316's layer 4, 31988's layer 3, 37613 and 55627's layer 1; half B: 19549, 22677 and 25316's layer 4, 21808's layer 2, 35680 and 55627's layer 1).
- **READING 2: IT DOES NOT** lift the size. Neither half exceeds the whole by more than Part 80's 4.58; both are within 0.1 of it.

**Against the expectation (written first):**
- Reading 1: "MOSTLY REAL", about 35: YES. "MIXED", about 55: NO. "MOSTLY SAMPLING", about 10: NO.
- Reading 2: "SAMPLING NOISE LIFTS THE SIZE", about 25: NO.

**What it says.**
- **The cells really differ in their sub-fields.** Two halves of each cell's sites give the same offsets and spreads to a correlation of 0.89 to 0.97, so the cell-to-cell spread Part 78 used is the cells', not the sampling's.
- **Half the sites give the same theta\*:** 53.4 and 53.3, against 53.3 for all of them. Twice the sampling variance moves nothing, so sampling is not what lifts the per-cell population from the medians' 41.1.
- **So Part 78's lift stands as a property of the measured cells,** at the centred position, on this frame.
- Its position jitter is the remaining open question: Part 81 is running, and the per-cell population through the Giant Fiber is registered after it.

**What it would not say.**
- One seed (one split);
- variation within a cell beyond its sites;
- the per-cell population's position jitter;
- what about the varied cells lifts the size (found after Part 78's read, not tested).

**What it leaves.** Part 80's third candidate is DONE.

## Part 84. THE DETECTOR LATTICE, RESULT OF PART 81 (2026-12-01; `brain/lplc2PopulationFineCheck.json`, run once, committed unread at `0be7ca3ad`, then read ONCE; a reported check): **IT DOES NOT** set the jitter

**Before the run:** the code was sabotaged with Part 82's (29 mutants, every one red by name). Part 82's result (Part 83) was read while this check was running.

| fraction | isotropic theta\*, fine (coarse) | per-arm theta\*, fine (coarse) | Delta, fine (coarse) |
|---|---|---|---|
| 0 | 37.1 (36.9) | 41.1 (41.1) | 3.99 (4.21) |
| 0.25 | 39.1 (39.1) | 40.0 (41.3) | 0.81 (2.20) |
| 0.5 | 40.7 (41.4) | 40.1 (41.4) | -0.61 (0.00) |
| 0.75 | 36.9 (36.8) | 39.1 (39.2) | 2.17 (2.37) |
| 1 | 37.4 (39.2) | 39.0 (39.1) | 1.58 (-0.12) |

- **THE READING: IT DOES NOT.** The isotropic spread is 3.79 on the fine lattice against 4.58 on the coarse: 0.83 of it, over the 0.8 line.
- **Reported:**
  - the per-arm spread, 2.09 (coarse 2.33);
  - the distinct r/v 80 ms peak sizes over the ten runs, 6 (coarse 5);
  - every theta\* within 2.2 of its coarse value, most within 0.7.

**Against the expectation (written first):** "SETS THE JITTER", about 40: NO. "IN PART", about 35: NO. "DOES NOT", about 25: YES.

**What it says.**
- **Sampling the image four times as densely leaves the jitter almost where it was** (3.79 against 4.58), with the same rise and fall over the five positions.
- **So the detectors' one-degree lattice is not what makes a population's theta\* move with the loom.**
- **Not tested; what is left:**
  - the cells' own one-degree grid (whole-degree placement, one-degree masks);
  - the population itself: about 85 cells at fixed places, so the loom meets a different arrangement of cells as it moves. If that is the cause, the jitter is a property of the real population, not of the method.
- **For every reading since Part 42, a single position's theta\* carries a few degrees of position dependence.** Readings that differ by less than about 4 degrees at one position are within it.

**What it would not say.**
- A finer detector baseline (the detectors kept one degree);
- which of the remaining two sources it is;
- the left side.

**What it leaves.**
- Part 80's first candidate is DONE.
- **The per-cell population through the Giant Fiber (registered next, Part 85)** stays on the coarse lattice: the fine one does not remove the jitter, and the coarse keeps Part 78's numbers comparable. It runs at all five of Part 75's positions, so the jitter is measured, not assumed.
- **A candidate, not registered:** the cells placed off the whole-degree grid (sub-pixel windows), to tell the cells' grid from the population's own arrangement.

## Part 85. THE PER-CELL POPULATION THROUGH THE GIANT FIBER, AGAINST THE FLY, REGISTERED (2026-12-01; after Part 84's result, which chose its lattice, and before its code and any run)

Keith, 2026-12-01: "1, 2, and 3" (the second). Part 78 found the per-cell population's own theta\* at Ache's position is 47.1, near the fly's Giant Fiber 46.3. Part 83 found the per-cell variation real. This is the like-for-like test, through the Giant Fiber, against the fly's peak times.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 84, in particular:
  - Part 78 (per-cell theta\* 53.3 centred, 47.1 at Ache's position);
  - Part 83 (the halves give 53.4 and 53.3);
  - Part 84 (the lattice does not set the jitter; the isotropic cell's theta\* spreads 3.8 to 4.6 over Part 75's positions);
  - Parts 71 and 74's couplings (coupled theta\* 1.5 to 2 below the population's).
- **Not seen:** the per-cell population at Part 75's three middle positions, and any coupling of it.
- **This round follows reads** (Parts 78 and 84), and is weighed that way.

**THE POPULATION (fixed now):** Part 76's per-cell population (Part 70's rule cell by cell, Part 68's median field, the coarse lattice) at Part 75's five loom positions, from the population's centre to Ache's position. Part 42's four looms.

**THE GIANT FIBER (fixed now): Part 59's coupling, as in Parts 69 and 73.** V_GF = W_LPLC2 s P(t - 19 ms) + Ache's LC4 term and inhibitions, smoothed over 2.5 ms. s comes from each position's own r/v 40 ms peak. Ache's LC4 term is kept: Part 79 found its placement moves nothing.

**THE READINGS (fixed now).**
1. **Part 57's three, at Ache's position** (fraction 1): against the fly, against Ache's model, and "CLOSER" or "NOT CLOSER".
2. **"THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE"** iff the four coupled peaks' fitted theta\* at Ache's position is within 5 of 46.3; otherwise "IT DOES NOT". Part 58's method, now a reading.
3. **"IT HOLDS ACROSS POSITIONS"** iff the coupled theta\* is within 5 of 46.3 at all five positions; otherwise "IT DOES NOT".
- **Reported:**
  - the population's own theta\* at each position, and its spread (the per-cell population's jitter, which Part 78 left open);
  - the coupled peaks at each position;
  - the mean |error| at Ache's position against Part 74's 18.8 and Ache's 12.4.

**EXPECTATIONS.**
- At Ache's position, against the fly: "AS THE FLY", about 10 %; "IN PART", about 70 %; "NOT AS THE FLY", about 20 %.
- The fastest loom should stay late (LC4's term sets it; Part 79).
- "CLOSER", about 35 %.
- Reading 2, about 55 %. The population's 47.1 less the 1.5 to 2 the coupling has taken gives about 45.
- Reading 3, about 35 %. The centred per-cell population was 53.3, so the coupled theta\* near the centre may be over 51.3.

**What it would not say.**
- The fastest loom's cause (Part 79);
- the sub-fields' shapes, each cell's own territory, the window, one side;
- which of the jitter's remaining sources it is (Part 84);
- the fly's 46.3 found after a read (Part 58).

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell [--write | --read]` writes `brain/lplc2PopulationGfPerCell.json` once, committed unread, then read once.

## Part 86. THE PER-CELL POPULATION THROUGH THE GIANT FIBER, RESULT OF PART 85 (2026-12-01; `brain/lplc2PopulationGfPerCell.json`, run once, committed unread at `dca7bf889`, then read ONCE): **IN PART** against the fly, **IN PART** against Ache's model, **CLOSER TO THE FLY THAN ACHE'S MODEL** (6.5 ms against 12.4), **BEHAVES AT THE FLY'S SIZE** (43.7), and **IT HOLDS ACROSS POSITIONS**

**Before the run:**
- The code and command were sabotaged: 10 mutants, every one red by name on the first pass.
- The new block repeated lines of Parts 76 and 82, so three of their anchors were re-anchored (each red) and Part 76's rows were held to its own block.
- Parts 69, 73, 75, 77 and 81's sets were re-run on this code: every one red.

**THE ENDS:** the centred and Ache's-position populations reproduce Part 76's runs frame for frame.

| fraction | the loom | counted | the population's theta\* | the coupled peaks (ms) | coupled theta\* | against the fly's 46.3 |
|---|---|---|---|---|---|---|
| 0 | 62.0, 4.6 | 87 | 53.3 | +7.7, -16.6, -58.2, -144.4 | **49.7** | +3.4 |
| 0.25 | 59.0, 6.2 | 86 | 48.4 | +7.7, -14.6, -62.2, -152.4 | **47.1** | +0.9 |
| 0.5 | 56.0, 7.8 | 85 | 44.6 | +7.7, -15.6, -71.2, -168.4 | **43.1** | -3.2 |
| 0.75 | 53.0, 9.4 | 84 | 44.7 | +7.7, -16.6, -74.2, -168.4 | **43.2** | -3.1 |
| 1 (Ache's) | 50.0, 11.0 | 83 | 47.1 | +7.7, -21.6, -71.2, -168.4 | **43.7** | -2.6 |

**THE READINGS (fixed first), at Ache's position:**
1. **Against the fly: IN PART.** r/v 20, 40 and 80 are within their margins (0.64, 0.51 and 0.16 of them). r/v 10 is outside (1.62), not beyond twice.

| r/v | coupled | THE FLY | margin | coupled - fly / margin | Ache's model | Part 74 |
|---|---|---|---|---|---|---|
| 10 ms | +7.7 ms (3.10 mV) | -2.0 | 6.0 | +1.62 | -2.3 | +7.7 |
| 20 ms | -21.6 ms (2.60 mV) | -17.8 | 6.0 | -0.64 | -29.6 | -26.6 |
| 40 ms | -71.2 ms (2.67 mV) | -64.1 | 13.8 | -0.51 | -81.2 | -84.2 |
| 80 ms | -168.4 ms (2.39 mV) | -163.0 | 33.6 | -0.16 | -183.4 | -199.4 |

2. **Against Ache's model: IN PART.** r/v 40 and 80 are within. r/v 10 is at exactly twice its margin and r/v 20 at 1.35: outside, not beyond twice.
3. **Closer: CLOSER TO THE FLY THAN ACHE'S MODEL.** The mean |error| is **6.5 ms**, against Ache's model's 12.4 (Part 74: 18.8; Part 60: 15.3). **It is the first model in this note closer to the fly than Ache's fitted one.**
4. **The fly's size: THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE.** The coupled peaks' theta\* is 43.7 (R^2 0.9993), 2.6 under 46.3.
5. **Across positions: IT HOLDS ACROSS POSITIONS.** The coupled theta\* is between 43.1 and 49.7 at all five, every one within 5 of 46.3.
- **Reported:**
  - the per-cell population's own theta\* spreads 8.76 over the five positions (53.3 to 44.6), twice the isotropic cell's 4.58 (Part 80);
  - the coupled spread is 6.60.

**Against the expectation (written first):**
- At Ache's position, against the fly: "AS THE FLY", about 10: NO. "IN PART", about 70: YES. "NOT AS THE FLY", about 20: NO.
- The fastest loom stayed late, as expected (+7.7 ms, the fifth time).
- "CLOSER", about 35: YES.
- Reading 2, about 55: YES.
- Reading 3, about 35: YES. Its doubt (the centred coupled theta\* over 51.3) did not come true: the coupling took 3.6 off the centred 53.3, more than the 1.5 to 2 it took in Parts 60, 71 and 74.

**What it says.**
- **With each LPLC2 cell's own measured sub-fields** (Parts 65-66 and 76, shown real in Part 83), the connectome-placed population, through Ache's measured 19 ms latency and his other components, **puts the Giant Fiber's peaks within the fly's margins at the three slower looms.** At r/v 80 ms it is 5.4 ms from the fly's -163.0; at r/v 40, 7.1 ms; at r/v 20, 3.8 ms.
- **The medians did not** (Part 74: 18.8 ms, the slow looms 9 to 36 ms early). The difference is the cells' variation, which the medians averaged away.
- **The size threshold now matches the fly's at every position tried** (43.1 to 49.7 against 46.3), though it moves 6.6 degrees between them.
- **What still misses is the fastest loom,** for the reason Part 79 found: at r/v 10 ms the LPLC2 population is weak, so Ache's LC4 velocity term sets a peak after contact. Its fix is in time, not in where cells look.
- **Weighed honestly:**
  - this round follows a chain of reads (Parts 78, 83 and 84);
  - the fly's 46.3 was found after a read (Part 58);
  - nothing was fitted. The cells are measured, the coupling is Ache's, the scale is set at r/v 40 as since Part 44, and the delay is Ache's measurement.

**What it would not say.**
- That the per-cell population is right at the fastest loom (it is not);
- the jitter's source (Part 84 left two candidates);
- the sub-fields' shapes, each cell's own territory, the window, the left side;
- that 19 ms is the LPLC2 path's latency (it is the LC4 path's, measured);
- the fly's spread across flies.

**What it leaves.**
- Part 80's second candidate is DONE. Every candidate Keith asked for in this run of rounds is DONE.
- **Candidates, not registered:**
  - **The fastest loom:** an LPLC2 population that stays strong at r/v 10 ms (the motion detectors' speed tuning against T4/T5's measured tuning), or a dynamic LC4 (von Reyn 2017, not yet read).
  - **The jitter's source:** the cells placed off the whole-degree grid (Part 84's candidate). It now matters more: the per-cell population's own spread is 8.8.
  - **The left side:** the per-cell population of the left cells, against Ache's right-eye loom mirrored, as a replication.

## Part 87. THE FASTEST LOOM: IS THE MODEL'S LPLC2 WEAKER THERE THAN THE FLY'S? A REPORTED CHECK, ITS METHOD WRITTEN BEFORE IT IS RUN (2026-12-01; a reported check with two readings)

Keith, 2026-12-01: "lets do all 3" (Part 86's three candidates; this is the first). At r/v 10 ms every coupling's Giant Fiber peak sits at +7.7 ms, after contact, against the fly's -2.0. Part 79 found LC4's placement does not move it. The other suspect is LPLC2 being too weak at fast looms.

**THE SOURCE FOR THE FLY:** Klapoetke et al. 2017, read in Part 3 from Keith's copy (values read off the plots then).
- **Single cells** (Extended Data 10d,e): the peak response is about 45 % of its maximum at r/v 10 ms, 70 % at 40, 85 % at 80, 95 % at 160 and 100 % at 320.
- **The population** (Figure 2e): about 30 % at r/v 10 and about 80 % from 40 on. So its ratio of r/v 10 to 40 is 0.375.
- No T4/T5 temporal tuning could be read here: the papers found are not in PubMed Central. The detectors' constants are Zhao et al. 2023's (an engineering model), not measured T4/T5 ones. LPLC2's own measured tuning is the more direct test.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 86. **Not seen:** any model cell's or population's peak height by r/v at the fastest loom. Part 85's run holds the population's heights, but they were never printed or read.

**THE MODEL (fixed now).**
- **A single cell:** Part 70's per-arm cell (the medians), one cell with the loom centred on it. Part 42's frame and detectors; looms of r/v 10, 20, 40, 80, 160 and 320 ms (10 to 90 degrees). Its peak response at each, as a fraction f of the largest of the six.
- **The population:** Part 85's committed per-cell populations at Part 75's five positions. q = the r/v 10 ms peak height over the r/v 40 one, at each position; **the median over the five is read.** Klapoetke's population sat at a screen position (35, 0) under a 55-degree head pitch, which does not place it in this frame, so the five positions stand in for it.

**THE READINGS (fixed now).**
- **A, the single cell:** "AS WEAK AS THE FLY'S CELL" iff f(10) is within 0.15 of 0.45; "WEAKER THAN THE FLY'S" iff f(10) < 0.30; "STRONGER THAN THE FLY'S" iff f(10) > 0.60.
- **B, the population:** "AS WEAK AS THE FLY'S POPULATION" iff q is within 0.15 of 0.375; "WEAKER" iff q < 0.225; "STRONGER" iff q > 0.525.
- 0.15 is a stated allowance for values read off plots.
- **What follows:** if neither reads WEAKER, the model's LPLC2 is not weaker at the fastest loom than the fly's, and the late peak is not LPLC2's doing. That leaves LC4's dynamics (von Reyn 2017, not yet read).
- **Reported:** f at every r/v against Klapoetke's curve; q at each position.

**EXPECTATIONS.**
- A: "AS WEAK", about 50 %; "WEAKER", about 25 %; "STRONGER", about 25 %.
- B: "AS WEAK", about 45 %; "WEAKER", about 30 %; "STRONGER", about 25 %.
- Part 43 found the population about half as strong at r/v 10 as at 40, between the fly's single-cell (0.64) and population (0.375) ratios.

**What it would not say.**
- T4/T5's own tuning;
- Klapoetke's exact stimulus (its final size and start are not in the pages read; this uses 10 to 90 degrees);
- the calcium indicator's nonlinearity in the fly's numbers;
- LC4.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --calibrated --speed [--write | --read]` writes `brain/lplc2PopulationSpeedCheck.json` once (the single cell's six peaks, and q from Part 85's run), committed unread, then read once.

## Part 88. THE JITTER'S SOURCE: THE CELLS OFF THE WHOLE-DEGREE GRID, A REPORTED CHECK, ITS METHOD WRITTEN BEFORE IT IS RUN (2026-12-01; a reported check with two readings)

Keith, 2026-12-01: "lets do all 3" (the second). Part 84 found the detector lattice does not set the jitter. That leaves the cells' own whole-degree placement, or the population's real arrangement. The per-cell population's theta\* spreads 8.76 over Part 75's five positions (Part 86); the isotropic cell's 4.58 (Part 80).

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 87; that `placeCellsCalibrated` rounds each cell to whole degrees and `windowOf` reads whole-pixel windows. **Not seen:** any run with unrounded cells.

**THE PLACEMENT (fixed now).**
- Each cell at its exact (unrounded) position on the frame.
- **Its window is read by bilinear interpolation:** the four whole-pixel windows around the exact position, weighted by the fractional parts. At a whole-degree position it is the whole-pixel window itself.
- The interpolation also blurs the input by up to half a pixel. That is stated, not corrected.

**THE RUNS (fixed now):** Part 75's five positions, with two populations: the isotropic built cell (against Part 80's 4.58) and Part 76's per-cell population (against Part 86's 8.76). Part 42's four looms, the coarse detector lattice.

**THE READINGS (fixed now), one for each population.** S = the largest minus the smallest theta\* over the five positions.
- **"THE CELLS' GRID SETS THE JITTER"** iff S unrounded is at most half its rounded value;
- **"IT DOES NOT"** iff it is at least 0.8 of it;
- otherwise **"IN PART"**.
- **Reported:** each position's theta\* against its rounded value; the distinct r/v 80 ms peak sizes.
- If neither reads that the grid sets it, the jitter is the population's own: about 85 cells at fixed places, which the loom meets differently as it moves.

**EXPECTATIONS.**
- The isotropic: "SETS THE JITTER", about 30 %; "IN PART", about 30 %; "DOES NOT", about 40 %.
- The per-cell: about the same.

**What it would not say.**
- The cells' one-degree masks (still one degree);
- other positions;
- the left side.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --calibrated --unrounded [--write | --read]` writes `brain/lplc2PopulationUnroundedCheck.json` once, committed unread, then read once.

## Part 89. THE LEFT SIDE AS A REPLICATION OF PART 86, REGISTERED (2026-12-01; before its data are fetched, before its code, and before any run)

Keith, 2026-12-01: "lets do all 3" (the third). Part 86 found the right per-cell population, through the Giant Fiber, closer to the fly than Ache's model. The left cells are an independent set of cells, measured the same way.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 88, in particular:
  - Part 52's left placement;
  - Part 53's left population (theta\* 38.7, its centre at azimuth -62.3, elevation 8.2 in Part 52's run);
  - Part 48's left fit (IN PART: its DRA runner-up 0.23 columns behind).
- **Not seen:** any left cell's lobula-plate sites.

**THE DATA (fetched first, committed before any measurement):** every left LPLC2 cell's lobula-plate sites, by Part 65's tool and rule with the side switched: s.`LOP(L)`, one LOP_L_layer_* and one LOP_L_col_* flag. Written to `vendor/male-cns/lplc2-lop-subfields-left.json`, with its PROVENANCE entry and the orrery's record.

**THE GEOMETRY (fixed now).**
- Each left cell's sub-fields by Part 65's rule (30-site minimum, sqrt(2) x RMS), through Part 48's left fit and Zhao's map, mirrored as Part 52 mirrors (azimuth negated).
- **The arms:** by Part 70's rule on the left's own per-layer medians. The rule finds each layer's arm from its median's direction, and stops if two layers claim one arm.
- **Each cell its own** by Part 76's rule.
- **The field:** Part 68's right median (46.9). No left LPi data is fetched.

**THE POPULATION AND THE GIANT FIBER (fixed now).**
- The left cells placed as Part 52 places them, about five loom positions on the great circle from the left population's centre (Part 52's run) to Ache's position mirrored (azimuth -50, elevation 11).
- Part 42's four looms; Part 85's coupling (Part 59's, s from each position's own r/v 40 peak).

**THE READINGS (fixed now), at the mirrored Ache's position.**
1. Part 57's three, against the same fly values.
2. **"THE PER-CELL GIANT FIBER BEHAVES AT THE FLY'S SIZE"** (Part 85's reading 2).
3. **"IT HOLDS ACROSS POSITIONS"** (Part 85's reading 3).
4. **"THE LEFT REPLICATES THE RIGHT"** iff the left reads both "CLOSER TO THE FLY THAN ACHE'S MODEL" and "BEHAVES AT THE FLY'S SIZE"; otherwise "IT DOES NOT".
- **Reported:** the left's per-layer medians against the right's; the arm assignment; the left population's own theta\* at each position.

**EXPECTATIONS.** "CLOSER", about 45 %; "BEHAVES AT THE FLY'S SIZE", about 55 %; "HOLDS ACROSS POSITIONS", about 35 %; "REPLICATES", about 35 %.

**What it would not say.**
- **Ache recorded the right Giant Fiber with the loom on the right.** The left comparison assumes the fly is left-right symmetric.
- The left fit is IN PART (Part 49);
- the left's own inhibitory field (the right's median is used);
- the fastest loom (Part 79).

**The code, after its data.** `tools/maleCnsLplc2Subfields.py --side L`; `tools/ship/takeLplc2Population.mjs --gf --per-cell --side L --eyemap <json> [--write | --read]` writes `brain/lplc2PopulationGfPerCellLeft.json` once, committed unread, then read once.

## Part 90. THE FASTEST LOOM, RESULT OF PART 87 (2026-12-01; `brain/lplc2PopulationSpeedCheck.json`, run once, committed unread at `141297180`, then read ONCE; a reported check): the model's LPLC2 is **AS WEAK AS THE FLY'S** at the fastest loom, cell and population

**Before the run:** the code was sabotaged with Part 88's (20 mutants, every one red by name). An anchor scan over every earlier set re-anchored 13 that the new functions had made ambiguous (each red).

| r/v | 10 ms | 20 | 40 | 80 | 160 | 320 |
|---|---|---|---|---|---|---|
| the model cell (fraction of its largest) | **0.37** | 0.69 | 0.96 | 1.00 | 0.79 | 0.46 |
| the fly's cell (Klapoetke, Part 3) | **0.45** | -- | 0.70 | 0.85 | 0.95 | 1.00 |

- **READING A, the single cell: AS WEAK AS THE FLY'S CELL.** 0.37 against 0.45, within the 0.15 allowance.
- **The population:** the r/v 10 over 40 ms peak height of Part 85's per-cell runs is 0.424, 0.392, 0.427, 0.466 and 0.537 at the five positions; the median **0.427**.
- **READING B, the population: AS WEAK AS THE FLY'S POPULATION.** 0.427 against 30 / 80 = 0.375.

**Against the expectation (written first):** A "AS WEAK", about 50: YES. B "AS WEAK", about 45: YES.

**What it says.**
- **At the fastest loom the model's LPLC2 is no weaker than the fly's,** by its single cells and by its population, as Klapoetke measured them.
- **So the Giant Fiber's late peak at r/v 10 ms (+7.7 against the fly's -2.0) is not LPLC2's doing.**
  - With Part 79 (LC4's placement moves nothing), what remains is LC4 in time: an adapting or high-pass LC4, as Ache describes it from von Reyn 2017.
  - Ache's own linear fit of LC4's input is poorest there (R^2 0.23).
- **Reported, found after the read, not tested:** the model cell's tuning is not the fly's at the slow end.
  - It is strongest at r/v 80 ms and falls at 160 and 320 (0.79 and 0.46).
  - The fly's keeps rising to 320 (0.95, 1.00).
  - The detectors' 250 ms high-pass (Zhao et al. 2023's constant, not a measured one) is the likely cause.
  - Ache's looms stop at r/v 80, so no reading so far has depended on it.

**What it would not say.**
- T4/T5's own tuning;
- Klapoetke's exact stimulus (start and end sizes; 10 to 90 degrees used here);
- the calcium indicator's nonlinearity;
- the fly's values were read off plots (Part 3).

**What it leaves.**
- Part 86's first candidate is DONE, as far as it can go without von Reyn 2017.
- **Candidates, not registered:**
  - **A dynamic LC4,** once von Reyn et al. 2017 (Neuron 94:1190, PMID 28641115; not in PubMed Central) can be read. Keith's copy is the way.
  - **The detectors' slow end:** the high-pass constant against the fly's rising tuning at r/v 160 and 320 ms, before any round uses slower looms.

## Part 91. THE LEFT SIDE AS A REPLICATION, RESULT OF PART 89 (2026-12-01; `brain/lplc2PopulationGfPerCellLeft.json`, run once, committed unread at `781943b76`, then read ONCE): **IN PART** against the fly, **NOT CLOSER** (13.0 ms against Ache's 12.4), **IT DOES NOT** behave at the fly's size (39.3), and **THE LEFT DOES NOT REPLICATE THE RIGHT**

**Before the run:**
- The left cells' sites were fetched first and committed before any measurement (`755be5933`: 94 cells, 69,721 sites, every one placed), with their PROVENANCE entry. The orrery recorded them in a 2026-12-01 belt record (`eda445cc1`; sabotage B7 2 red by name).
- The code was sabotaged: 11 mutants, every one red by name; Part 52's refit row was held to its own wording.
- At the run, the left fit recomputed from Zhao's map was Part 48's (R0S + (-19, -19)).
- Part 87's result (Part 90) was read before this run; Part 88's check was running.

**THE LEFT GEOMETRY:** 94 cells, 368 layers with at least 30 sites.

| layer | left offset (right) | left RMS (right) | left median east, north | left arm (right's) |
|---|---|---|---|---|
| 1 | 10.4 (12.3) | 10.0 (9.8) | -10.3, -0.4 | -x (+x) |
| 2 | 9.5 (8.5) | 10.3 (11.2) | +9.0, -0.8 | +x (-x) |
| 3 | 7.0 (6.7) | 9.0 (10.1) | -0.4, +6.2 | +y (+y) |
| 4 | 8.9 (6.3) | 9.6 (11.9) | -0.6, -8.4 | -y (-y) |

- **The arms come out mirrored, as they should:** layer 1 (front-to-back) points to -x on the left eye.
- The lopsidedness differs:
  - the azimuth pair is less uneven than the right's (10.4 and 9.5, against 12.3 and 8.5);
  - the elevation pair is reversed (layer 4 out further than layer 3);
  - the left radii are smaller (12.7 to 14.6, against 13.8 to 16.8).

**THE POSITIONS:**

| fraction | the loom | counted | the population's theta\* | coupled theta\* (the right's, Part 86) |
|---|---|---|---|---|
| 0 | -62.3, 8.2 | 92 | 43.0 | 41.5 (49.7) |
| 0.25 | -59.3, 8.9 | 89 | 36.6 | 37.5 (47.1) |
| 0.5 | -56.2, 9.6 | 88 | 39.2 | 37.9 (43.1) |
| 0.75 | -53.1, 10.3 | 87 | 41.1 | 41.8 (43.2) |
| 1 (Ache's mirrored) | -50.0, 11.0 | 86 | 38.5 | **39.3** (43.7) |

**THE READINGS (fixed first), at Ache's position mirrored:**
1. **Against the fly: IN PART.** r/v 20, 40 and 80 are within their margins (0.80, 0.80 and 0.79 of them); r/v 10 is outside (1.62), as on the right.
2. **Against Ache's model: IN PART** (r/v 10 at exactly twice its margin, r/v 20 at 1.18).
3. **Closer: NOT CLOSER.** The mean |error| is **13.0 ms** against Ache's model's 12.4 (the right's 6.5).
4. **The fly's size: IT DOES NOT.** The coupled theta\* is 39.3, 7.0 under 46.3.
5. **Across positions: IT DOES NOT.** Only fractions 0 and 0.75 (41.5, 41.8) are within 5 of 46.3.
6. **THE REPLICATION: IT DOES NOT.**

| r/v | left coupled | THE FLY | margin | left - fly / margin | right (Part 86) |
|---|---|---|---|---|---|
| 10 ms | +7.7 ms (2.98 mV) | -2.0 | 6.0 | +1.62 | +7.7 |
| 20 ms | -22.6 ms (2.52 mV) | -17.8 | 6.0 | -0.80 | -21.6 |
| 40 ms | -75.2 ms (2.67 mV) | -64.1 | 13.8 | -0.80 | -71.2 |
| 80 ms | -189.4 ms (2.39 mV) | -163.0 | 33.6 | -0.79 | -168.4 |

**Against the expectation (written first):**
- "CLOSER", about 45: NO, by 0.6 ms.
- "BEHAVES AT THE FLY'S SIZE", about 55: NO.
- "HOLDS ACROSS POSITIONS", about 35: NO.
- "REPLICATES", about 35: NO.

**What it says.**
- **Part 86's result does not replicate on the left.**
  - The left per-cell population, measured and coupled the same way, puts the three slower looms within the fly's margins, as the right does.
  - But it peaks earlier at r/v 40 and 80 (4 and 21 ms earlier than the right), and its size threshold sits about 39 against the right's 44 and the fly's 46.
  - Its mean |error| (13.0) is Ache's (12.4), not better.
- **So "closer to the fly than Ache's model" is the right side's, not yet the fly's.** Part 86 stands as read. Its weight is now one side of two.
- **Why the sides differ is not tested.** Seen after the read:
  - the left cells' sub-fields are less lopsided in azimuth, reversed in elevation, and smaller;
  - Part 75 found lopsidedness and size move theta\*;
  - the left fit is the weaker calibration (Part 49: its DRA runner-up 0.23 columns behind);
  - the left's inhibitory field is the right's median, not its own;
  - the fly's values are the right Giant Fiber's, with the loom on the right.
  - Any of these, or the populations' own position jitter (6.4 degrees over the left's five positions), could carry the difference.

**What it would not say.**
- That the fly is asymmetric, or that the right result was luck;
- the left's own LPi field;
- the fastest loom (Parts 79 and 90).

**What it leaves.**
- Part 86's third candidate is DONE, and it qualifies Part 86.
- **Candidates, not registered:**
  - The left's own inhibitory field (its LPi partners, Part 67's rule).
  - The left calibration's ambiguity: the left population with the DRA runner-up fit, as a sensitivity check.
  - Both sides together, as one bilateral population (the fly's Giant Fiber pair sees both eyes).

## Part 92. THE JITTER'S SOURCE, RESULT OF PART 88 (2026-12-01; `brain/lplc2PopulationUnroundedCheck.json`, run once, committed unread at `a0170e5c9`, then read ONCE; a reported check): the cells' grid **DOES NOT** set the isotropic cell's jitter, and sets the per-cell population's only **IN PART**

**Before the run:** the code was sabotaged with Part 87's (20 mutants, every one red by name). Parts 87 and 89's results (Parts 90 and 91) were read while this check was running.

| fraction | isotropic theta\*, unrounded (rounded) | per-cell theta\*, unrounded (rounded) |
|---|---|---|
| 0 | 36.6 (36.9) | 51.0 (53.3) |
| 0.25 | 38.9 (39.1) | 48.7 (48.4) |
| 0.5 | 41.4 (41.4) | 44.1 (44.6) |
| 0.75 | 36.7 (36.8) | 44.7 (44.7) |
| 1 | 39.2 (39.2) | 45.0 (47.1) |

- **THE READING, the isotropic cell: IT DOES NOT.** Its spread is 4.81 unrounded against 4.58 rounded (1.05 of it).
- **THE READING, the per-cell population: IN PART.** Its spread is 6.95 against 8.76 (0.79 of it, just under the 0.8 line).
- **Reported:** six distinct r/v 80 ms peak sizes over the ten runs (Part 80's rounded runs: five).

**Against the expectation (written first):**
- The isotropic: "SETS THE JITTER", about 30: NO. "IN PART", about 30: NO. "DOES NOT", about 40: YES.
- The per-cell, about the same: "IN PART".

**What it says.**
- **Placing every cell at its exact position leaves the isotropic population's jitter as it was** (36.6 to 41.4, rising and falling over the five positions as before).
- **The per-cell population's spread shrinks by a fifth** (8.8 to 7.0). Its centred and Ache's-position values move by 2.3 and 2.1, toward each other.
- **With Part 84** (the detector lattice does not set it either), **the jitter is mostly the population's own:**
  - about 85 cells at fixed places, which the loom meets differently as it moves 13.5 degrees;
  - the slow looms' peaks still fall on a few disc sizes.
  - It is a property of a finite population of cells, as far as this model goes, not of the method's grids.
- **For the readings:** a population's theta\* at one loom position carries about 5 (isotropic) to 7 (per-cell) degrees of position dependence. Comparisons at one position that differ by less than that are within it. Part 85's across-positions reading was the right way to read the per-cell population.
- **Part 86 with unrounded cells, not re-run:** the per-cell population at Ache's position is 45.0 unrounded against 47.1 rounded. The coupled theta\* would likely move by about the same, and stay within 5 of 46.3. Not tested.

**What it would not say.**
- The cells' one-degree masks (still one degree);
- the bilinear windows' half-pixel blur;
- other positions;
- the left side.

**What it leaves.**
- Part 86's second candidate is DONE. Every candidate Keith asked for in this run of rounds is DONE.
- **A candidate, not registered:** the populations' theta\* over many loom positions (a grid, not one path), so that a population's size threshold is read as a distribution, not a value.

## Part 93. WHY THE LEFT DIFFERS: ITS OWN INHIBITORY FIELD, AND THE RUNNER-UP CALIBRATION, REGISTERED (2026-12-01; before the left LPi data are fetched, before code, and before any run)

Keith, 2026-12-01, supplying von Reyn et al. 2017: "lets do 1 through 4" (Part 92's four candidates). Part 91 found the left per-cell population does not replicate the right. Two of the differences listed there can be removed.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 92;
- Part 48's left runner-up (R5 + (-19, -1), 0.23 columns behind the fit), which `alignSide48` returns.
- **Not seen:** any left LPi data, or any left run under the runner-up.

**(a) THE LEFT'S OWN INHIBITORY FIELD.**
- **The data, fetched first:** every LPi cell presynaptic to the 94 left LPLC2 cells, with its left lobula-plate input sites, by Part 67's tool and rule with the side switched (`vendor/male-cns/lplc2-lpi-inputs-left.json`, its PROVENANCE entry, the orrery's record).
- **The field:** Part 67's rule (the radially opposing types LPi12, LPi21, LPi34 and LPi43, weighted, sqrt(2) x RMS), through Part 48's left fit and Zhao's map, mirrored. The left median replaces the right's 46.9.
- **The run:** Part 89's left per-cell population, unchanged but for the field, at its five positions; Part 85's coupling.
- The territory is cut by the cell's window, so a field over 44.5 changes only the window's corners. It is run anyway.

**(b) THE RUNNER-UP CALIBRATION.**
- The left cells' directions, the left centre (Part 52's rule) and every left site are recomputed under R5 + (-19, -1) instead of R0S + (-19, -19).
- Then Part 89's left per-cell population (its own geometry under the runner-up, the right's median field), at five positions from its own centre to Ache's position mirrored; Part 85's coupling.

**THE READINGS (fixed now), each at Ache's position mirrored.**
- **Part 85's five:** against the fly, against Ache's model, CLOSER, AT THE FLY'S SIZE, ACROSS POSITIONS.
- **(a): "THE LEFT'S OWN FIELD MOVES IT"** iff the coupled theta\* differs from Part 91's 39.3 by more than 5; otherwise "IT DOES NOT".
- **(b): "THE CALIBRATION MOVES THE LEFT"** iff it differs from 39.3 by more than 5; otherwise "IT DOES NOT".
- 5 degrees is about the position jitter Part 92 measured (5 to 7).
- **Both: Part 89's replication reading,** CLOSER and AT THE FLY'S SIZE together.

**EXPECTATIONS.**
- (a): "MOVES IT", about 10 % (Part 68: the field barely matters past the window); the replication, about 15 %.
- (b): "MOVES THE LEFT", about 35 %; the replication, about 25 %.

**What it would not say.** The fly's asymmetry; the left's LPi types beyond Part 67's set; a left fit better than both.

**The code, after its data.** `tools/maleCnsLplc2LpiInputs.py --side L`; `tools/ship/takeLplc2Population.mjs --gf --per-cell --side L --left-field --eyemap <json>` and `--left-runner-up --eyemap <json>`, each `[--write | --read]`.

## Part 94. BOTH SIDES' CELLS AS ONE POPULATION, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "lets do 1 through 4" (the second).

**A CORRECTION FIRST.** In the summary after Part 92 I wrote that "the fly's Giant Fibers receive from both sides". Part 1's own data says otherwise: the right Giant Fiber's LPLC2 partners are the right cells, and the left cells feed the left Giant Fiber. So this round does not model one Giant Fiber seeing both eyes. It pools the two sides' measured cells, by mirror symmetry, as two samples of one population of LPLC2 cells, and asks what that pooled population does at the fly's loom.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 93, in particular Parts 86 and 91 (right 43.7, left 39.3). **Not seen:** any pooled run.

**THE POOL (fixed now).**
- The right cells as in Part 85.
- With them, the left cells mirrored into the right eye: azimuth negated, elevation kept; each its own sub-fields from Part 89's committed left geometry, its arms mirrored (+x and -x exchanged).
- Part 68's median field for all.
- Part 75's five positions (right centre to Ache's), Part 42's looms, Part 85's coupling (s from each position's own r/v 40 peak).

**THE READINGS (fixed now):** Part 85's five at Ache's position. **Reported:** the pooled coupled theta\* at each position against the right's (Part 86) and the left's (Part 91).

**EXPECTATIONS.** "CLOSER", about 40 %; "AT THE FLY'S SIZE", about 50 %; "ACROSS POSITIONS", about 30 %. A pooled theta\* between the two sides' is likely.

**What it would not say.** That one Giant Fiber sees both eyes (it does not); the fly's asymmetry; the left calibration's ambiguity.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --pooled [--write | --read]` writes `brain/lplc2PopulationGfPooled.json` once.

## Part 95. THE SIZE THRESHOLD AS A DISTRIBUTION OVER LOOM POSITIONS, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "lets do 1 through 4" (the third). Part 92: a population's theta\* at one loom position carries 5 to 7 degrees of position dependence. This reads it over a grid.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 94. **Not seen:** any run off Part 75's path.

**THE GRID (fixed now).**
- 25 loom positions, every 5 degrees in azimuth and elevation about Ache's position: azimuth 40 to 60, elevation 1 to 21 on the right, and azimuth -60 to -40 on the left (mirrored).
- At each, the side's per-cell population: Part 85's on the right, Part 89's on the left.
- Part 42's four looms and Part 85's coupling.

**THE READINGS (fixed now), per side.**
- **"AT THE FLY'S SIZE AS A DISTRIBUTION"** iff the median over the 25 of the coupled theta\* is within 5 of 46.3; otherwise "IT DOES NOT".
- **"CLOSER AS A DISTRIBUTION"** iff the median over the 25 of the mean |error| against the fly is under Ache's model's 12.4; otherwise "NOT CLOSER".
- **Across sides: "THE SIDES AGREE AS DISTRIBUTIONS"** iff the two medians of the coupled theta\* differ by at most 5; otherwise "THEY DO NOT".
- **Reported:** each distribution's 10th, 50th and 90th percentiles; the population's own theta\*; the position of the largest and smallest.

**EXPECTATIONS.**
- Right: "AT THE FLY'S SIZE", about 60 %; "CLOSER", about 45 %.
- Left: about 30 % and 20 %.
- "THE SIDES AGREE", about 40 %.

**What it would not say.** Positions beyond the grid; the fastest loom; one Giant Fiber seeing both eyes.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --grid [--side L --eyemap <json>] [--write | --read]` writes `brain/lplc2PopulationGfGridRight.json` and `...Left.json`, each once.

## Part 96. VON REYN'S SATURATING LC4 IN PLACE OF ACHE'S LINEAR TERM, REGISTERED (2026-12-01; before the figure is read, before its code, and before any run)

Keith, 2026-12-01, supplying von Reyn, Nern, Williamson, Breads, Wu, Namiki and Card 2017, "Feature integration drives probabilistic behavior in the Drosophila escape response", Neuron 94:1190-1204, doi 10.1016/j.neuron.2017.05.036 (copyright 2017 Elsevier Inc.; not open access; read from Keith's copy, outside this repository): "lets do 1 through 4" (the fourth).

**READ FOR THIS ROUND:**
- **LC4's component is a SIGMOID of angular velocity:** equation 7 of the STAR Methods, Vm = C11 + C12 / (1 + e^(C14 (dtheta/dt(t - d2) - C13))). It is fitted "across r/v" to the LC4 component of the Giant Fiber's looming response (the control minus the LC4-silenced), Figure 7F, R^2 = 0.65 +- 0.12.
- "Together, these data argue that LC4, as a population, act as a high-pass angular velocity filter"; "which start firing when looming passes a critical angular velocity threshold".
- **"High-pass" here is a threshold in angular velocity, not a filter in time:** the sigmoid saturates.
- **The constants C11 to C14 and the delay d2 are in their Table S1,** which is in the supplement, not in Keith's PDF. Figure 7F draws the fitted sigmoid as vector shapes (page 10; the flat top a rectangle at about 1.9 mV).
- Ache 2019 later fitted LC4's input as LINEAR in angular velocity, in LPLC2-silenced flies (R^2 0.23 at r/v 10). The two papers estimate the same input differently.

**SEEN BEFORE THIS WAS WRITTEN:** the text above; Figure 7 as rendered (the sigmoid rises between about 100 and 1,000 degrees/s on a log axis, flat from about 1,500); the drawing's structure (axes, ticks, the black shapes). No point of the curve has been measured.

**THE SIGMOID (read first, committed before the coupling).**
- `tools/vonReyn2017Fig7F.py` (read-only; the PDF given by path from outside this repository) finds panel F's axes and ticks from the drawing:
  - x is logarithmic, the decades 10 to 10,000 degrees/s;
  - y is -1 to 3 mV.
- It takes the centre line of the black fitted curve (the black filled shapes and the plateau's rectangle inside the axes) and fits equation 7 to it by least squares, in LINEAR angular velocity as the equation is written.
- It writes `brain/vonReyn2017Fig7F.json`: the four constants, the fit's largest residual, the PDF's sha256, and about 20 check points.
- Anything ambiguous stops it.

**THE LC4 TERM (fixed now).**
- V_LC4(t) = s_v [sigmoid(dtheta/dt(t - d)) - sigmoid(0)], 0 until the stimulus has been on for d. The sigmoid's resting value is taken off, so the term is 0 with no motion, as Ache's.
- **d is Ache's measured 19 ms** (von Reyn's d2 is in Table S1, not read).
- **s_v makes the term at the r/v 40 ms run's largest dtheta/dt equal Ache's C1 dtheta/dt there** (Part 77's normalisation). So the shape is von Reyn's and the scale Ache's.

**THE GIANT FIBER (fixed now):** Part 85's coupling at Ache's position, with the right per-cell population (recomputed; it must reproduce Part 85's peaks frame for frame) and this LC4 term in place of Ache's.

**THE READINGS (fixed now).**
1. **Part 77's: "THE FASTEST LOOM COMES WITHIN ITS MARGIN"** iff the r/v 10 ms coupled peak is within the fly's margin (6.0 ms) of -2.0; otherwise "IT DOES NOT".
2. **Part 57's three:** against the fly, against Ache's model, CLOSER.
- **Reported:**
  - Ache's own model with this LC4 term in place of his (his other components unchanged), against the fly;
  - each coupled peak against Part 86's.

**EXPECTATIONS.**
- Reading 1, about 40 %. At r/v 10 ms the disc passes 1,500 degrees/s about 26 ms before contact, so the term is flat for its last 16 ms. The coupled peak may come earlier, but the weak LPLC2 term may not hold it there.
- Against the fly: "AS THE FLY", about 25 %; "IN PART", about 60 %.
- "CLOSER", about 55 % (Part 86 was already closer).

**What it would not say.**
- von Reyn's own constants (Table S1) or delay: these are read off a figure;
- that the sigmoid is LC4's own response (it is LC4's contribution to the Giant Fiber, estimated by subtraction);
- the left side.

**The code, after the figure is read.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --lc4-sigmoid [--write | --read]` writes `brain/lplc2PopulationGfSigmoidLc4.json` once, committed unread, then read once.

## Part 97. VON REYN'S SATURATING LC4, RESULT OF PART 96 (2026-12-01; `brain/lplc2PopulationGfSigmoidLc4.json`, run once, committed unread at `5a5fd1664`, then read ONCE): **THE FASTEST LOOM COMES WITHIN ITS MARGIN**, **AS THE FLY**, IN PART against Ache's model, **CLOSER TO THE FLY THAN ACHE'S MODEL** (4.3 ms against 12.4)

**Before the run:**
- The sigmoid was read off Figure 7F's drawing first and committed before any coupling (`c3571cf08`): 104 centre points from 296 to 8,982 degrees/s, the largest residual 0.024 mV.

| C11 | C12 | C13 | C14 |
|---|---|---|---|
| -0.644 mV | 2.539 mV | 490 degrees/s | -0.00285 s/degree |

- The flat top is 1.90 mV. The drawing's black curve begins at about 296 degrees/s; below that only the coloured traces are drawn.
- The code was sabotaged with Parts 93 to 95's: 31 mutants, every one red by name; two rows were tightened first.
- **A gate went red and was pushed:** the commit carrying this code (`e01ba09c0`) left assertionShape red. A row's name slot held `hasF && hasR ? ...`. The push was not gated on that run's exit. It was fixed and re-gated before this run (`e72e42d58`).

**THE TERM, AS USED:** s_v = 0.196, so the term equals Ache's C1 dtheta/dt at the r/v 40 ms run's largest angular velocity; the delay is Ache's 19 ms. **The population IS Part 85's at Ache's position, frame for frame.**

**THE READINGS (fixed first):**
1. **THE FASTEST LOOM COMES WITHIN ITS MARGIN.** The r/v 10 ms coupled peak is at **-1.3 ms**, against the fly's -2.0 (0.12 of its margin). It was +7.7 in every coupling before.
2. **Against the fly: AS THE FLY.** Every r/v is within its margin. **It is the first "AS THE FLY" in this note.**
3. **Against Ache's model: IN PART** (r/v 20 at 1.18 of its margin; the others within).
4. **CLOSER TO THE FLY THAN ACHE'S MODEL:** the mean |error| is **4.3 ms**, against Ache's model's 12.4 (Part 86's 6.5).

| r/v | coupled, von Reyn's LC4 | Part 86 (Ache's linear LC4) | THE FLY | margin | coupled - fly / margin | Ache's model |
|---|---|---|---|---|---|---|
| 10 ms | **-1.3 ms** (2.05 mV) | +7.7 | -2.0 | 6.0 | +0.12 | -2.3 |
| 20 ms | -22.6 ms (2.67 mV) | -21.6 | -17.8 | 6.0 | -0.80 | -29.6 |
| 40 ms | -70.2 ms (2.71 mV) | -71.2 | -64.1 | 13.8 | -0.44 | -81.2 |
| 80 ms | -168.4 ms (2.39 mV) | -168.4 | -163.0 | 33.6 | -0.16 | -183.4 |

- **Reported:**
  - the coupled peaks fit a = -2.400, R^2 0.9996: **theta\* 45.2** (the fly's 46.3);
  - **Ache's own model with this LC4 term** in place of his: peaks -6.3, -29.6, -80.2 and -183.4 ms, mean |error| 13.1, against the fly IN PART (r/v 20 at 1.97 margins). The sigmoid helps the connectome population, not Ache's fitted size term.

**Against the expectation (written first):**
- Reading 1, about 40: YES.
- "AS THE FLY", about 25: YES. "IN PART", about 60: NO.
- "CLOSER", about 55: YES.
- The expectation's doubt (the weak LPLC2 term might not hold the peak early) did not come true.
  - With LC4's term flat from about 26 ms before contact, the population's own term (strongest then) sets the peak at -1.3.
  - With Ache's linear term, the LC4 term kept rising to the disc's stop and set it at +7.7.

**What it says.**
- **With each LPLC2 cell's measured sub-fields, the connectome-placed population, Ache's measured latency and von Reyn's saturating LC4, the modelled Giant Fiber's peak times are the fly's at every r/v tested, within the fly's own margins.** Nothing in the coupling was fitted to the fly.
  - The cells are measured.
  - The LC4 sigmoid's shape is von Reyn's, read off his figure.
  - Its scale is set at r/v 40 ms to Ache's linear term there, as Part 77 set it.
- **The fastest loom's lateness was LC4's linear form.** Parts 79 and 90 had cleared LC4's placement and LPLC2's speed tuning. Von Reyn's own description, a velocity threshold that saturates, is what moves it.
- **Weighed honestly:**
  - **one side.** The left per-cell population did not replicate the right with Ache's linear LC4 (Part 91), and the left with the sigmoid is not tested.
  - **One loom position.** Part 92: a population's theta\* at one position carries 5 to 7 degrees of position dependence. Part 95's grid is running.
  - **The sigmoid is read off a figure,** not von Reyn's Table S1. Its delay is Ache's 19 ms, not von Reyn's d2.
  - **This round follows a chain of reads** (Parts 79, 86, 90). The fly's 46.3 was found after a read; the fly's peak times were not.

**What it would not say.**
- That von Reyn's sigmoid is LC4's own response (it is LC4's contribution to the Giant Fiber, by subtraction);
- the left side;
- other positions;
- the Giant Fiber's spike (the model is its sub-threshold potential).

**What it leaves.**
- Part 92's fourth candidate is DONE.
- **Candidates, not registered:**
  - **The sigmoid with the left per-cell population** (Part 89's), and over Part 95's grid on both sides: is AS THE FLY the model's, or the right side's at one position?
  - **Von Reyn's Table S1,** if Keith can supply the supplement: the constants and d2 as published, in place of the figure's reading.

## Part 98. WHY THE LEFT DIFFERS (a), ITS OWN INHIBITORY FIELD, RESULT OF PART 93 (a) (2026-12-01; `brain/lplc2PopulationGfLeftField.json`, run once, committed unread at `7f6edfffa`, then read ONCE): **IT DOES NOT** move the left; **IT DOES NOT** replicate

**Before the run:**
- The left LPi data were fetched first and committed before any measurement (`85112bc2`: 2,062 pairs, 290 LPi cells, 567,358 sites, every one placed), with their PROVENANCE entry; the orrery recorded them (`9c01901e0`; sabotage B8 2 red by name).
- The code was sabotaged with Parts 94 to 96's (31 mutants, every one red by name).
- At the run, the left fit recomputed from Zhao's map was Part 48's, and the left cells recomputed under it were its run's, angle for angle.
- Part 96's result (Part 97) was read while this was running.

**THE LEFT'S OWN FIELD:** every one of the 94 left cells has a radially opposing LPi field. The median is **45.1 degrees** (10th to 90th percentile 34.9 to 73.0), against the right's 46.9; it is cut by the window too.

**THE READINGS (fixed first), at Ache's position mirrored:**
- Against the fly: IN PART. Against Ache's model: IN PART. CLOSER: NOT CLOSER (13.0 ms).
- AT THE FLY'S SIZE: IT DOES NOT (39.3). ACROSS POSITIONS: IT DOES NOT.
- **"THE LEFT'S OWN FIELD MOVES IT": IT DOES NOT.** The coupled theta\* is 39.3 at Ache's position mirrored, Part 91's to the tenth.
- **The replication: IT DOES NOT.**
- **Every population peak at every position is Part 91's, frame for frame and height for height** (20 of 20). The traces differ only off their peaks: the coupled r/v 10 ms peak is 2.980 mV against 2.976.

**Against the expectation (written first):** "MOVES IT", about 10: NO. The replication, about 15: NO.

**What it says.**
- **The left's own inhibitory field is nearly the right's (45.1 against 46.9).** Past the cell's 44.5-degree window, the difference reaches only the window's corners, where it does not move a peak.
- **So the right's field was not why the left differs.** Part 68 found the same for the right: past the window, the field barely matters.

**What it would not say.** The territory's half-disc shape; LPi types outside Part 67's set; the left with von Reyn's LC4 (not run).

**What it leaves.** Part 93's (b), the runner-up calibration, is running.

## Part 99. BOTH SIDES' CELLS AS ONE POPULATION, RESULT OF PART 94 (2026-12-01; `brain/lplc2PopulationGfPooled.json`, run once, committed unread at `9951dda67`, then read ONCE): IN PART against the fly, **CLOSER TO THE FLY THAN ACHE'S MODEL** (10.0 ms), **AT THE FLY'S SIZE** (41.5), and **IT DOES NOT** hold across positions (41.2 at one position)

**Before the run:** the code was sabotaged with Parts 93, 95 and 96's (31 mutants, every one red by name). Parts 96 and 93 (a)'s results (Parts 97 and 98) were read while this ran. It uses Ache's linear LC4 term, as registered.

| fraction | the loom | counted (left among them) | the population's theta\* | coupled theta\* | the right's (Part 86) | the left's (Part 91) |
|---|---|---|---|---|---|---|
| 0 | 62.0, 4.6 | 175 (88) | 49.4 | **45.4** | 49.7 | 41.5 |
| 0.25 | 59.0, 6.2 | 174 (88) | 44.9 | **43.3** | 47.1 | 37.5 |
| 0.5 | 56.0, 7.8 | 172 (87) | 42.7 | **41.2** | 43.1 | 37.9 |
| 0.75 | 53.0, 9.4 | 171 (87) | 45.4 | **42.2** | 43.2 | 41.8 |
| 1 (Ache's) | 50.0, 11.0 | 169 (86) | 42.7 | **41.5** | 43.7 | 39.3 |

**THE READINGS (fixed first), at Ache's position:**
1. **Against the fly: IN PART.** r/v 20, 40 and 80 are within their margins (0.80, 0.73, 0.46); r/v 10 is outside (1.62), the linear LC4 term's +7.7 again.
2. **Against Ache's model: IN PART.**
3. **CLOSER TO THE FLY THAN ACHE'S MODEL:** the mean |error| is 10.0 ms against 12.4 (the right alone 6.5, the left alone 13.0).
4. **AT THE FLY'S SIZE:** the coupled theta\* is 41.5, 4.8 under 46.3, within the band by 0.2.
5. **ACROSS POSITIONS: IT DOES NOT.** At fraction 0.5 it is 41.2, 5.1 under.

**Against the expectation (written first):** "CLOSER", about 40: YES. "AT THE FLY'S SIZE", about 50: YES, at the edge. "ACROSS POSITIONS", about 30: NO, at the edge.

**What it says.**
- **Pooled, the two sides' measured cells sit between the two sides**, nearer the right: coupled theta\* 41 to 45 against the right's 43 to 50 and the left's 37 to 42.
- **The pooled population is closer to the fly than Ache's model,** without the right side alone, but it is held at two band edges either way (0.2 inside at Ache's position, 0.1 outside at another). So the readings say less than their words: the pool is about 4 to 5 degrees under the fly's 46.3 on this path.
- **With Ache's linear LC4 term the fastest loom stays late (+7.7),** as in every linear coupling.
- **Part 97's von Reyn sigmoid was not part of this round.** The pool with it is not tested.

**What it would not say.** That one Giant Fiber sees both eyes (it does not; Part 94's correction); the fly's asymmetry; the pool with von Reyn's LC4.

**What it leaves.** Part 93 (b) and Part 95's grids are running.

## Part 100. WHY THE LEFT DIFFERS (b), THE RUNNER-UP CALIBRATION, RESULT OF PART 93 (b) (2026-12-01; `brain/lplc2PopulationGfLeftRunnerUp.json`, run once, committed unread at `f163e0d70`, then read ONCE): **IT DOES NOT** move the left by more than 5 (35.8 against 39.3); it fits the fly WORSE; and under it the layers point the wrong way

**Before the run:** as Part 98's. At the run, the left cells recomputed under Part 48's fit were its run's, angle for angle, before the runner-up (R5 + (-19, -1)) was applied.

**UNDER THE RUNNER-UP:** the left centre moves from azimuth -62.3, elevation 8.2 to -57.8, 10.9.

| layer | offset | RMS | median east, north | arm |
|---|---|---|---|---|
| 1 | 10.4 | 10.1 | +4.3, **+8.6** | **+y** |
| 2 | 9.2 | 10.5 | -2.2, **-8.4** | **-y** |
| 3 | 7.4 | 9.5 | **-6.2**, +2.9 | **-x** |
| 4 | 9.3 | 9.9 | **+8.5**, -1.4 | **+x** |

| fraction | the loom | counted | coupled theta\* |
|---|---|---|---|
| 0 | -57.8, 10.9 | 92 | 39.7 |
| 0.25 | -55.8, 10.9 | 91 | 35.6 |
| 0.5 | -53.9, 11.0 | 91 | 35.7 |
| 0.75 | -52.0, 11.0 | 89 | 37.9 |
| 1 | -50.0, 11.0 | 89 | **35.8** |

**THE READINGS (fixed first), at Ache's position mirrored:**
- Against the fly: IN PART. r/v 20 is beyond twice its margin (2.30); r/v 40 (1.88), 80 (1.47) and 10 (1.62) are outside it.
- Against Ache's model: IN PART. CLOSER: NOT CLOSER (24.8 ms against 12.4; Part 91's 13.0).
- AT THE FLY'S SIZE: IT DOES NOT (35.8). ACROSS POSITIONS: IT DOES NOT.
- **"THE CALIBRATION MOVES THE LEFT": IT DOES NOT.** 35.8 against 39.3 is 3.5, under the 5-degree line.
- **The replication: IT DOES NOT.**

**Against the expectation (written first):** "MOVES THE LEFT", about 35: NO, though it moves it 3.5, the wrong way. The replication, about 25: NO.

**What it says.**
- **The runner-up fit does not rescue the left; it makes it worse** (24.8 ms against 13.0), its theta\* 3.5 lower.
- **Found after the read, and the stronger point:** under the runner-up, layers 1 and 2 point up and down, and layers 3 and 4 left and right. That is the lattice turned a quarter turn.
  - Klapoetke (Part 3) has layer 1 front-to-back and layer 2 back-to-front: along azimuth, as Part 48's fit puts them on both sides (Parts 66 and 91).
  - **So the runner-up contradicts the layers' known directions.** Part 49's left calibration, IN PART for a runner-up only 0.23 columns behind on the DRA, is now separated from it by anatomy: R0S puts the layers where the fly's layers point, and R5 does not.
- **So the left calibration is not why the left differs either.** With Part 98, the two removable differences Part 91 listed are removed, and the left still does not replicate. What is left: the cells themselves (the left's sub-fields are less lopsided and smaller), position jitter, and the fly's data being the right Giant Fiber's.

**What it would not say.** A fit other than these two; the left with von Reyn's LC4 (not run).

**What it leaves.** Part 93 is DONE. Part 95's grids are running.

## Part 101. THE SIZE THRESHOLD AS A DISTRIBUTION OVER LOOM POSITIONS, RESULT OF PART 95 (2026-12-01; `brain/lplc2PopulationGfGridRight.json` and `...Left.json`, each run once, committed unread at `c1749125c`, then read ONCE together): the right **AT THE FLY'S SIZE** and **CLOSER** as distributions; the left **IT DOES NOT** and **NOT CLOSER**; **THE SIDES DO NOT AGREE**

**Before the runs:** the code was sabotaged with Parts 93, 94 and 96's (31 mutants, every one red by name). Both grids ran detached (about four hours on shared cores). Parts 97 to 100 were read while they ran. They use Ache's linear LC4 term, as registered.

**THE DISTRIBUTIONS (25 loom positions each, every 5 degrees about Ache's position):**

| side | coupled theta\*: 10th, median, 90th | positions within 5 of 46.3 | mean \|error\|: 10th, median, 90th | positions closer than 12.4 | at Ache's position |
|---|---|---|---|---|---|
| right | 37.6, **43.7**, 49.6 | 18 of 25 | 5.6, **8.0**, 21.1 ms | 20 of 25 | 43.7, 6.5 ms |
| left | 35.4, **37.9**, 42.8 | 8 of 25 | 7.9, **17.3**, 23.3 ms | 6 of 25 | 39.3, 13.0 ms |

- The extremes: right 34.0 (azimuth 40, elevation 11) to 49.7 (60, 16); left 33.9 (-60, 1) to 47.4 (-55, 21).
- The population's own theta\*, median: right 45.4, left 39.0.
- At every position on both sides, the fastest loom's coupled peak is after contact (the linear LC4 term).

**THE READINGS (fixed first):**
- **The right: AT THE FLY'S SIZE AS A DISTRIBUTION** (median 43.7) and **CLOSER AS A DISTRIBUTION** (median mean |error| 8.0 ms).
- **The left: IT DOES NOT** (median 37.9) and **NOT CLOSER** (17.3 ms).
- **THE SIDES: THEY DO NOT AGREE.** The medians are 5.8 apart.

**Against the expectation (written first):**
- Right "AT THE FLY'S SIZE", about 60: YES. Right "CLOSER", about 45: YES.
- Left, about 30 and 20: NO and NO.
- "THE SIDES AGREE", about 40: NO.

**What it says.**
- **On the right, Part 86 holds as a distribution, not only at one position.** Over a 20 x 20 degree patch of loom positions, the right per-cell population's Giant Fiber is closer to the fly than Ache's model at 20 of 25 positions, and within 5 degrees of the fly's size at 18.
- **On the left it does not:** 6 of 25 and 8 of 25.
- **The sides differ by about 6 degrees of size threshold over the whole patch.** It is not position jitter (the grid averages over it), not the left's inhibitory field (Part 98), and not its calibration (Part 100).
  - It is in the left cells as measured: less lopsided, smaller sub-fields (Part 91), or in the left's reconstruction or mapping.
  - Or the fly is not left-right symmetric where it matters: the fly's values are the right Giant Fiber's.
- **The position dependence within a side spans about 12 to 16 degrees of theta\*** (right 34.0 to 49.7). It is larger than Part 75's path showed (6.6), and not smooth.

**What it would not say.** Positions beyond the patch; the grids with von Reyn's LC4 (Part 97's right-side result at one position is not yet tested over the patch); one Giant Fiber seeing both eyes.

**What it leaves.**
- Parts 93 to 96 (Keith's 1 to 4) are DONE.
- **Candidates, not registered:**
  - **The grids with von Reyn's LC4,** both sides: is Part 97's AS THE FLY the right's over the patch, and does the sigmoid narrow the sides' gap?
  - **What in the left cells lowers their threshold:** each side with the other side's per-layer medians, or the left's lopsidedness mirrored onto the right's cells, as a check.
  - Von Reyn's Table S1, if the supplement can be supplied.

## Part 102. THE GRIDS WITH VON REYN'S SATURATING LC4, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "lets do 1 and 2, and i will get table S1" (Part 101's first two candidates). Part 97 found the right per-cell population, with von Reyn's LC4 sigmoid, AS THE FLY at Ache's position. Part 101 found the sides differ over a 25-position grid with Ache's linear term. This puts the sigmoid over both grids.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 101. **Not seen:** any grid position coupled with the sigmoid.

**THE RUNS (fixed now).**
- Part 95's grids, both sides, unchanged: the same 25 positions, cells and coupling.
- Part 96's LC4 term (von Reyn's sigmoid as read off Figure 7F, s_v at r/v 40, Ache's 19 ms) in place of Ache's linear term.
- The populations are run again, since Part 95 did not keep their traces. **They must reproduce Part 95's peaks, frame for frame** (checked at the read). This time the traces are kept.

**THE READINGS (fixed now), per side.**
- **Part 95's two:** "AT THE FLY'S SIZE AS A DISTRIBUTION" (the median coupled theta\* within 5 of 46.3) and "CLOSER AS A DISTRIBUTION" (the median mean |error| under 12.4).
- **"AS THE FLY AT MOST POSITIONS"** iff at least 13 of the 25 positions read "AS THE FLY" by Part 57's reading; otherwise "NOT AT MOST POSITIONS".
- **Across sides:** Part 95's "THE SIDES AGREE AS DISTRIBUTIONS" (medians within 5).
- **Reported:** the positions where the fastest loom comes within its margin; the percentiles; each position against Part 101's.

**EXPECTATIONS.**
- The right: "AT THE FLY'S SIZE", about 70 %; "CLOSER", about 75 %; "AS THE FLY AT MOST POSITIONS", about 40 %.
- The left: about 35 %, 35 % and 10 %.
- "THE SIDES AGREE", about 35 %. The sigmoid moves the fastest loom, not the LPLC2 size threshold that separates the sides.

**What it would not say.** von Reyn's own constants (Table S1; Keith is getting it); positions beyond the patch; one Giant Fiber seeing both eyes.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --grid --lc4-sigmoid [--side L] [--write | --read]` writes `brain/lplc2PopulationGfGridSigmoidRight.json` and `...Left.json`, each once; one read of both.

## Part 103. WHAT IN THE LEFT CELLS LOWERS THEIR THRESHOLD: THE SIDES' MEDIAN SHAPES EXCHANGED, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "lets do 1 and 2" (the second). Parts 98, 100 and 101: the left's lower threshold is not its inhibitory field, its calibration or position jitter. Two things remain in the cells: their median sub-field shape (the left's is less lopsided and smaller, Part 91), and their cell-to-cell variation and placement.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 102;
- the two sides' per-layer medians (Part 91's table);
- the five-position populations' own theta\* (Parts 86 and 91): right median 47.15, left 39.18, a gap of 7.97.
- **Not seen:** any exchanged run.

**THE EXCHANGE (fixed now), arm by arm in each side's own frame.**
- The right's arms are its Part 70 assignment. The left's are its own (layer 1 at -x), mirrored to the right's frame by exchanging +x and -x, so that the arm carrying layer 1 matches.
- **Right cells, left medians:** each right cell keeps its own deviation from the right's median, per arm, in offset and in RMS. The right's median is replaced by the left's (mirrored).
  - offset_new = offset_cell - median_right(arm) + median_left(arm);
  - RMS likewise; the radius sqrt(2) x RMS;
  - a value under 0 is taken as 0, and counted.
- **Left cells, right medians:** the same, the other way.
- Everything else as Parts 85 and 89: each side's placement, its five positions to Ache's position (mirrored on the left), Part 68's field. **The populations' own theta\*** are read, so the LC4 term does not enter.

**THE READING (fixed now).** M_RL = the median over the five positions of the right-with-left-medians population's theta\*; M_LR likewise for the left with the right's.
- **"THE MEDIAN SHAPES CARRY THE DIFFERENCE"** iff the right moves down by at least half the gap (M_RL <= 47.15 - 3.99) AND the left moves up by at least half (M_LR >= 39.18 + 3.99);
- **"THEY DO NOT"** iff each moves by less than a quarter of the gap toward the other (under 1.99), or away;
- otherwise **"IN PART"**.
- **Reported:** each exchanged population at each position; the coupled theta\* (Ache's linear term) beside it; the values taken to 0.

**EXPECTATIONS.** "CARRY THE DIFFERENCE", about 35 %; "IN PART", about 40 %; "THEY DO NOT", about 25 %.

**What it would not say.**
- Which arm's change matters (all four are exchanged together);
- the cells' variation by itself;
- the fly's asymmetry.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --swap-medians [--side L] [--write | --read]` writes `brain/lplc2PopulationSwapRight.json` and `...Left.json`, each once; one read of both.

## Part 104. VON REYN'S TABLE S1: THE UNIT OF ITS LC4 CONSTANTS, AND ITS LC4 DELAY THROUGH THE GIANT FIBER, REGISTERED (2026-12-01; before its code and before any run; Parts 102 and 103 are running, unread)

Keith, 2026-12-01: "lets do 1 and 2, and i will get table S1"; then the supplement. It is von Reyn et al. 2017's Supplemental Information (Figures S1 to S8 and Table S1; copyright 2017 Elsevier Inc.; read from Keith's copy outside this repository). Only the table's numbers are kept here, credited.

**READ FOR THIS ROUND (seen before this was written):**
- **Table S1, "Parameters for linear models. Related to Figures 7 and 8."**
  - **LC4 angular velocity excitation:** C11 -0.68, C12 2.6, C13 2.8, C14 0.48.
  - **LC4 excitation neural delay:** delta2 = 10.8 ms.
  - **The rest:**
    - non-LC4 size excitation C1 1.7, C2 42, C3 0.52;
    - non-LC4 velocity excitation C4 1.4, C5 -0.59, C6 1.7;
    - LC4 size excitation C7 1.3, C8 -1.5, C9 -0.18, C10 44;
    - non-LC4 size inhibition C15 -0.53, C16 0.59, C17 66, C18 -11;
    - LC4 size inhibition C19 -0.52, C20 26, C21 7.8;
    - delays delta1 11.9, delta3 37.5, delta4 24.6 ms.
- **Equation 7 as rendered (page e4):** Vm = C11 + C12 / (1 + e^(-C14 (dtheta/dt(t - delta2) - C13))).
  - **A correction to Part 96:** it quoted the equation without the minus sign, taken from the text layer, which drops minus signs.
  - The figure read is unaffected: its C14 of -0.0028497 in Part 96's form is +0.0028497 in the paper's.
- **The table does not state dtheta/dt's unit.** The methods give theta in radians and r/v in ms (equation 1). Figure 7F's axis is in degrees/s.
- **Ache 2019's constants are von Reyn's,** number for number:
  - Ache's size term (C2 to C4: 1.7, 42, 0.52) is von Reyn's non-LC4 size excitation (C1 to C3);
  - Ache's i1 (C5 to C8, delay 37.5 ms) is C15 to C18 with delta3;
  - Ache's i2 (C9 to C11) is C19 to C21.
  - **Three delays differ:**

    | term | Ache | von Reyn |
    |---|---|---|
    | size | 19 ms | delta1 11.9 ms |
    | LC4 | 19 ms | delta2 10.8 ms |
    | i2 | 11 ms | delta4 24.6 ms |

**SAID PLAINLY, SEEN EARLY.** Before writing this I did rough arithmetic by hand on two of the figure read's committed check points (296 and 720 degrees/s).
- **In degrees/s as written,** C13 2.8 and C14 0.48 put the sigmoid's midpoint at 2.8 degrees/s, so the curve is flat over all of Figure 7F.
- **In degrees/ms or radians/s,** the midpoint and the slope miss the drawn curve's by factors of 3 to 6.
- **A unit of about 170 to 180 degrees/s** would bring them together. I know of no such unit.
- **The product C13 C14 (1.34)** is close to the figure read's (1.40), and does not depend on the unit.
- No computation was run.

**WHAT MATTERS TO THE COUPLED MODEL.** Part 96's term is s_v [f(dtheta/dt) - f(0)], with s_v fixed by Ache's C1 at r/v 40.
- C11 cancels, and C12 is absorbed by s_v. Only C13, C14 and the delay change the Giant Fiber.
- **So of the table's LC4 numbers, only delta2 stands free of the unit question.**

**(a) THE UNIT (fixed now).**
- **The check:** Table S1's C11 to C14 in equation 7 are evaluated at the figure read's 21 committed check points (the drawn curve, 296 to 8,982 degrees/s).
- **The candidate units for dtheta/dt are eight,** and each RMS residual in mV against the drawn points is reported:
  - the full velocity, or the edge velocity (dtheta/dt / 2, the paper's psi in equation 3);
  - each in degrees/s, degrees/ms, radians/s and radians/ms.
- **The reading:**
  - **"A STATED UNIT RECONCILES THE TABLE WITH THE FIGURE"** iff the best of the eight has an RMS residual of at most 0.10 mV. The ceiling is twice the plateau's rounding: C12 2.6 spans 2.55 to 2.65.
  - Otherwise, **"NO STATED UNIT DOES"**.
- **Reported, NOT used:** the free scale (degrees/s per unit) that fits best, and its RMS.

**(b) THE PUBLISHED DELAY (fixed now).**
- **Part 96's run, repeated exactly with one change:** the LC4 term's delay is von Reyn's delta2 (10.8 ms, read from the committed table) instead of Ache's 19 ms.
- **What stays:**
  - the figure's constants;
  - s_v, unchanged;
  - the right per-cell population at Ache's position, which must be Part 97's frame for frame;
  - Ache's other three terms and their delays.
- **Readings:** Part 77's (the fastest loom); Part 57's three (against the fly, against Ache's model, CLOSER).
- **Reported:** each peak against Part 97's; Ache's own model with this term.

**(c) AS PUBLISHED (fixed now; run only if (a) reads "A STATED UNIT RECONCILES").**
- (b) with Table S1's C13 and C14, in the reconciling unit, in place of the figure's. Same readings.
- If (a) reads "NO STATED UNIT DOES", (c) is not run, and the file says so.

**EXPECTATIONS.**
- **(a):** "NO STATED UNIT DOES", about 85 % (from the arithmetic above).
- **(b):** the term comes 8.2 ms earlier. Part 97's peaks at r/v 20, 40 and 80 were already early (-22.6, -70.2, -168.4 ms against the fly's -17.8, -64.1, -163.0), and the term coming earlier should make them earlier still.
  - "AS THE FLY", about 35 %; "IN PART", about 55 %;
  - the fastest loom within its margin, about 60 %;
  - CLOSER (than Ache's 12.4 ms), about 75 %.

**What it would not say.**
- Whether von Reyn's delta2 and Ache's 19 ms measure the same thing. Von Reyn's is the latency of the LC4 component's peak after the stimulus stops; Ache's d1 was measured in LPLC2-silenced flies.
- The left side.
- Ache's i2 delay against von Reyn's delta4.
- C13 and C14 in any unit beyond the eight.

**The code, after this commit.**
- **`tools/vonReyn2017TableS1.py`** (read-only; the supplement given by path from outside this repository) reads the table from the supplement's text layer. It writes `brain/vonReyn2017TableS1.json`: the 25 numbers, the supplement's sha256 and the citation. A number missing or found twice stops it.
- **`tools/ship/takeLplc2Population.mjs --gf --per-cell --table-s1 [--write | --read]`** writes `brain/lplc2PopulationGfTableS1.json` once. It is committed unread, then read once.

## Part 105. WHAT IN THE LEFT CELLS LOWERS THEIR THRESHOLD, RESULT OF PART 103 (2026-12-01; `brain/lplc2PopulationSwapRight.json` and `...Left.json`, each run once, committed unread at `69ff8107a`, then read ONCE together): **THEY DO NOT** -- the sides' median shapes do not carry the difference

**Before the runs:** the code was sabotaged (N1 to N15, every one red by name). Both sides ran detached beside Part 102's grids, and were committed unread together. Part 104 was registered, built and sabotaged while they ran. The read came after the harness had finished, so the command read was the committed code.

**THE EXCHANGED POPULATIONS (the populations' own theta\*, at the five positions from Part 85 and 89's placement to Ache's position; the column labels corrected in Part 108 from "f 1" to "f 5"):**

| population | fraction 0 | 0.25 | 0.5 | 0.75 | 1 (Ache's) | median |
|---|---|---|---|---|---|---|
| right cells, their own medians (Part 86) | 53.34 | 48.44 | 44.58 | 44.69 | 47.15 | **47.15** |
| right cells, **the left's medians** | 48.98 | 46.16 | 42.43 | 42.05 | 47.53 | **46.16** |
| left cells, their own medians (Part 91) | 42.96 | 36.58 | 39.18 | 41.06 | 38.49 | **39.18** |
| left cells, **the right's medians** | 34.52 | 38.71 | 41.47 | 38.61 | 42.59 | **38.71** |

- **Coupled theta\*** (Ache's linear LC4), reported:
  - the right with the left's medians: 47.60, 45.22, 41.55, 41.13, 45.57;
  - the left with the right's: 41.51, 37.57, 39.59, 39.45, 41.42.
- **Values taken to 0:** 1 on the right and 6 on the left. These are cells whose own deviation plus the other side's median fell under 0.
- **The gap is 7.97.**
  - The right moved 0.98 down; it needed 3.99 to carry, and anything from 1.99 was IN PART.
  - The left moved 0.47 DOWN, away from the right.

**THE READING (fixed first): THEY DO NOT.** Each side moved less than a quarter of the gap toward the other: the right by 0.98, the left by -0.47.

**Against the expectation (written first):** "CARRY THE DIFFERENCE", about 35 %: NO. "IN PART", about 40 %: NO. "THEY DO NOT", about 25 %: YES.

**Read off the printed numbers, NOT the reading:**
- **The right with the left's medians moved down at four of its five positions,** by 4.36, 2.28, 2.15 and 2.64, and up 0.38 at the fifth: 2.21 down on average.
- **The left with the right's medians moved both ways:** down 8.44 and 2.45, up 2.13, 2.29 and 4.10; 0.47 down on average.
- So the left's medians lower the right's population a little, by about a quarter of the gap. The right's medians do not raise the left's at all.

**What it says.**
- **The sides' difference in the population's size threshold (8 degrees) is not in the per-layer median shapes** (each arm's offset and radius).
- With Part 98 (the inhibitory field), Part 100 (the calibration) and Part 101 (position jitter) also ruled out, what is left is:
  - the left cells' **variation about their medians**;
  - their **placement** on the eye (where the cells sit and how densely, from the left's calibration and the eye map);
  - the left's reconstruction itself.
- The exchange changes single positions by up to 8 degrees (left, fraction 0), yet the medians barely move. Which cells sit near the loom matters more at one position than the side's typical shape does.

**What it would not say.**
- Which arm matters: all four were exchanged together.
- That the medians do not matter at all: the right moved 2.2 on average.
- Whether the left's 6 values taken to 0 damped its move: the exchange is not exact where a left cell's arm is much smaller than the right's median.
- The fly's own asymmetry.

**What it leaves (candidates, not registered):**
- **The placement exchanged:** each side's cells placed at the other side's mirrored positions, shapes kept. This separates the placement from the cells' variation.
- **The variation removed:** every cell given its own side's medians, each side's placement kept. If the gap survives, the placement carries it.

## Part 106. VON REYN'S TABLE S1, RESULT OF PART 104 (2026-12-01; `brain/lplc2PopulationGfTableS1.json`, run once, committed unread at `1d30afecd`, then read ONCE): (a) **NO STATED UNIT DOES**; (b) with von Reyn's own LC4 delay, still **THE FASTEST LOOM COMES WITHIN ITS MARGIN**, **AS THE FLY**, IN PART against Ache's model, **CLOSER** (4.5 ms); (c) not run

**Before the run:**
- The table was committed first, read by its tool (79a7c7f63; the tool's ASCII escapes at 040b45a0e, its output byte for byte the same).
- The code was sabotaged: T1 to T21, every one red by name.
- The run took a few minutes beside Part 102's grids.
- Part 105 was read and written while it ran.

**(a) THE UNIT.** Table S1's C11 to C14 in equation 7 against the figure's 21 drawn points, the RMS residual in mV:

| dtheta/dt as | degrees/s | degrees/ms | radians/s | radians/ms |
|---|---|---|---|---|
| the full velocity | 0.800 | 1.039 | 0.649 | 1.610 |
| the edge velocity (half) | 0.800 | 1.286 | **0.281** | 1.616 |

- **The best is the edge velocity in radians/s, at 0.281 mV,** almost three times the 0.10 ceiling.
- **The free scale (reported, NOT used): 174.0 degrees/s per unit, RMS 0.016 mV.**
  - **In that one unit, the table's four constants draw the figure's curve almost exactly.** The figure read's own fit was 0.004 mV RMS.
  - In degrees/s they put the midpoint at 2.8 x 174 = 487 degrees/s and C14 at 0.48 / 174 = 0.00276 per degree/s. The figure read gave 490 and 0.00285.
  - **So the table and the figure are the same sigmoid**, with dtheta/dt in a unit of about 174 degrees/s, which no stated unit is.
  - That unit is not 1 radian/s (57.3), 2 for the edge (114.6), or 180 degrees/s.

**THE READING (a, fixed first): NO STATED UNIT DOES.** So (c), the table's own C13 and C14, was not run, as registered.

**(b) THE PUBLISHED DELAY** (Part 96's term, delayed by von Reyn's delta2 10.8 ms instead of Ache's 19; s_v 0.19564 unchanged; the population IS Part 97's, frame for frame):

| r/v | coupled, delta2 10.8 ms | Part 97 (19 ms) | THE FLY | margin | coupled - fly / margin | Ache's model |
|---|---|---|---|---|---|---|
| 10 ms | **-1.3** | -1.3 | -2.0 | 6.0 | +0.12 | -2.3 |
| 20 ms | **-23.6** | -22.6 | -17.8 | 6.0 | **-0.97** | -29.6 |
| 40 ms | **-70.2** | -70.2 | -64.1 | 13.8 | -0.44 | -81.2 |
| 80 ms | **-168.4** | -168.4 | -163.0 | 33.6 | -0.16 | -183.4 |

- **Mean |error|:** 4.5 ms (Part 97: 4.3); Ache's model 12.4.
- **Ache's own model with this term:** peaks -7.3, -29.6, -79.2 and -183.4 ms (Part 97: -6.3, -29.6, -80.2, -183.4), mean |error| 13.1, against the fly IN PART.

**THE READINGS (b, fixed first):**
1. **THE FASTEST LOOM COMES WITHIN ITS MARGIN** (-1.3 ms against -2.0).
2. **Against the fly: AS THE FLY.** But r/v 20 is now at 0.97 of its margin (Part 97: 0.80); it holds by 0.2 ms.
3. **Against Ache's model: IN PART.**
4. **CLOSER TO THE FLY THAN ACHE'S MODEL** (4.5 ms against 12.4).

**Against the expectation (written first):**
- (a) "NO STATED UNIT DOES", about 85 %: YES.
- (b) "AS THE FLY", about 35 %: YES. The fastest loom within its margin, about 60 %: YES. CLOSER, about 75 %: YES.
- **The reason given was wrong.** I expected the term coming 8.2 ms earlier to pull the peaks earlier. Three of the four peaks did not move, and r/v 20 moved 1.0 ms.

**What it says.**
- **The LC4 delay hardly matters to where the coupled Giant Fiber peaks.**
  - By the time the coupled peak forms, the saturating term is near its flat top. Moving it 8.2 ms earlier changes its value there little.
  - The peak is set by the LPLC2 population and the inhibition.
  - So Part 97's AS THE FLY does not rest on the borrowed 19 ms: it holds with von Reyn's own delay, though only just at r/v 20.
- **Table S1 confirms Part 96's figure read, up to its unstated unit.** The table and the drawing agree to 0.016 mV in one unit of about 174 degrees/s.
  - The figure read is the usable form; the table cannot be used as printed.
  - What the Giant Fiber sees from the sigmoid (C13 and C14 after the scaling) differs between the two by under 1 % at the midpoint and about 3 % in slope.
- **Ache's constants are von Reyn's,** except three delays (Part 104's table). Ache re-measured the delays and kept the shapes.

**What it would not say.**
- Why the table's unit is about 174 degrees/s. Possibly a display or analysis unit not stated in the paper; I have not found one, and I make no claim.
- The table's own C13 and C14 through the Giant Fiber: (c) was not run, as registered.
- The left side; Ache's i2 delay against von Reyn's delta4.

**What it leaves (candidates, not registered):**
- **The other two delays as von Reyn published them:** delta1 11.9 ms for the size term in place of Part 59's 19 ms, which is the LPLC2 coupling's transmission delay; delta4 24.6 ms for i2.
  - The size delay is the one the peak should feel: Part 59 chose 19 ms from Ache.
- **Asking the authors for the unit** of Table S1's C13 and C14. It is outside this repository's reach, and Keith's call.

## Part 107. THE GRIDS WITH VON REYN'S SATURATING LC4, RESULT OF PART 102 (2026-12-01; `brain/lplc2PopulationGfGridSigmoidRight.json` and `...Left.json`, each run once, committed unread at `6100dac9d`, then read ONCE together): the right **AT THE FLY'S SIZE**, **CLOSER** and **AS THE FLY AT MOST POSITIONS** (17 of 25); the left none of the three (6 of 25); **THE SIDES DO NOT AGREE**

**Before the runs:**
- The code was sabotaged: N1 to N15, every one red by name.
- Both grids ran detached, about three hours on shared cores.
- Parts 104 to 106 were registered, run, read and written while they ran.
- The populations ARE Part 95's on both sides, frame for frame (checked at the read).

**THE DISTRIBUTIONS (25 positions each; Part 101's, with Ache's linear LC4, in brackets):**

| side | coupled theta\*: 10th, median, 90th | mean \|error\|: 10th, median, 90th | AS THE FLY | the fastest loom within its margin |
|---|---|---|---|---|
| right | 38.9, **45.2**, 51.1 (37.6, 43.7, 49.6) | 3.1, **6.4**, 19.1 ms (5.6, 8.0, 21.1) | **17 of 25** | 25 of 25 (0) |
| left | 36.5, **39.5**, 44.2 (35.4, 37.9, 42.8) | 6.1, **15.1**, 21.1 ms (7.9, 17.3, 23.3) | **6 of 25** | 25 of 25 (0) |

**THE READINGS (fixed first):**
- **The right:**
  - **AT THE FLY'S SIZE AS A DISTRIBUTION** (median 45.2 against 46.3);
  - **CLOSER AS A DISTRIBUTION** (6.4 ms against 12.4);
  - **AS THE FLY AT MOST POSITIONS** (17 of 25; 13 needed).
- **The left:** IT DOES NOT (39.5); NOT CLOSER (15.1 ms); NOT AT MOST POSITIONS (6 of 25).
- **THE SIDES: THEY DO NOT AGREE.** The medians are 5.7 apart (Part 101: 5.8).

**Against the expectation (written first):**
- **The right:** AT THE FLY'S SIZE, about 70 %: YES. CLOSER, about 75 %: YES. AS THE FLY AT MOST POSITIONS, about 40 %: YES.
- **The left:** about 35, 35 and 10 %: NO, NO, NO.
- **THE SIDES AGREE,** about 35 %: NO. The reason given ("the sigmoid moves the fastest loom, not the LPLC2 size threshold that separates the sides") held.

**EACH POSITION AGAINST PART 101'S (registered as reported).** The read printed only the summaries above, so this comparison was computed after it, by a separate script, from the four committed grid files. It changes no reading.
- **The coupled theta\* rose at every position:**
  - right by 1.15 to 3.74 (median 1.51);
  - left by 1.04 to 1.71 (median 1.34).
- **The mean |error| fell at 24 of 25 positions on the right** (median 2.0 ms; one unchanged, at 55, 16) **and at 25 of 25 on the left** (median 2.1 ms).
- **At Ache's position (50, 11) on the right:** 43.7 to 45.2, 6.5 to 4.3 ms. That is Part 97's run, reproduced.
- **The right's eight positions that are NOT AS THE FLY:**
  - its five lowest theta\* (35.3 to 39.1, at (40 to 50, 6) and (40 and 45, 11));
  - three more at 43.2 to 45.6: (50, 1), (40, 1) and (40, 16).
- **The left's six AS THE FLY positions:**
  - its three highest theta\* (49.0, 45.0, 44.7);
  - four of the six at elevation 21;
  - one at 40.7, at (-50, 11).

**What it says.**
- **Part 97's AS THE FLY is not one position's.** With von Reyn's saturating LC4, the right per-cell population is AS THE FLY at 17 of 25 positions over a 20 x 20 degree patch.
  - The fastest loom comes within its margin at every position on both sides; with Ache's linear term it came at none.
  - The fastest loom was the one thing every linear coupling missed, and the saturation fixes it everywhere.
- **The sigmoid shifts both sides alike,** about 1.4 degrees of theta\* and 2 ms of error. So the 5.7 degree gap between the sides is untouched.
  - It is the LPLC2 populations' (Part 105: not their median shapes).
- **Failures gather where the coupled threshold is low:** the right's five lowest positions all fail, and the left's three highest all pass.
  - Threshold alone does not decide it: the right fails three times at 43.2 to 45.6, and the left passes once at 40.7.

**What it would not say.**
- Positions beyond the patch.
- Which side the fly's own (right Giant Fiber) data should be compared with, if the fly is not left-right symmetric.
- Von Reyn's other delays (Part 106's candidates).

**What it leaves (candidates, not registered):**
- **What in the left lowers its threshold** (Part 105's two):
  - the placement exchanged between the sides;
  - the cells' variation removed.
- **Von Reyn's other two delays** (Part 106): delta1 for the size term's transmission, and delta4 for i2.

## Part 108. WHAT IN THE LEFT CELLS LOWERS THEIR THRESHOLD (2): THE CELLS' VARIATION REMOVED, REGISTERED (2026-12-01; before its code and before any run)

Keith, 2026-12-01: "lets do item 1" (`docs/HANDOFF-2026-12-01.md`, suggested round 1, `fly-lplc2-variation-removed`).

**THE QUESTION.**
- With each cell's own shape, the five-position populations' own theta\* medians are right 47.15 and left 39.18, a gap of 7.97 (Parts 86 and 91).
- Part 105 found the sides' median shapes do not carry the gap.
- Two explanations remain: the cells' **variation** about their medians, or their **placement** (where and how densely they sit, with the reconstruction behind it).
- **This round removes the variation:** every cell on a side gets that side's median shape, and the placement stays.

**A CORRECTION TO PART 105.** Its table labelled the five positions "f 1" to "f 5". They are the fractions 0, 0.25, 0.5, 0.75 and 1 of the way from the population's calibrated centre to Ache's position, Ache's position last. Its "f 1" in the text is fraction 0. The numbers stand.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 107.
- In particular: Part 70's per-arm cell IS the right's median cell, the same per-layer medians (`armsFromLayers` on the geometry run) and the same Part 68 field. Part 75 ran it along this same five-position path.
- **So the right's answer is already known: Part 80's per-arm theta\* 41.1, 41.3, 41.4, 39.2, 39.1, median 41.1.** The right's own per-cell median is 47.15, so removing the variation lowers the right by about 6.
- **Not seen:** any population of left median cells.

**THE RUNS (fixed now).**
- **Each side: every counted cell is its side's median cell.**
  - Arm by arm: Part 70's rule, offset and radius from the side's own per-layer medians.
  - The right's from the geometry run; the left's from Part 91's table, in the left's own frame.
  - Part 68's field for both, as in Parts 89 and 103.
- **Everything else as Parts 85, 89 and 103:** each side's own calibrated placement; its five positions to Ache's position (mirrored on the left); counted within 75 degrees; Part 42's four looms; the coupling of Part 59.
- **THE LIKE-FOR-LIKE CHECK, before the reading:**
  - the right's five populations must be Part 80's per-arm populations, peak frame for peak frame;
  - the left's counted cells at each position must be Part 91's.
  - If either fails, the result reads **"NOT LIKE FOR LIKE"** and no reading is made.

**THE READING (fixed now).**
- M_R' and M_L' are the medians over the five positions of each median-cell population's own theta\*. The gap' is M_R' - M_L'.
- The gap it is set against is Parts 86 and 91's, computed at the read from their committed files (7.97).
- **"THE PLACEMENT CARRIES THE GAP"** iff gap' is at least 3/4 of the gap (5.98).
- **"THE VARIATION CARRIES THE GAP"** iff gap' is at most 1/4 of it (1.99), a reversed gap included.
- Otherwise **"BOTH CARRY IT"**.
- The thresholds were written in `docs/HANDOFF-2026-12-01.md` before Part 80's numbers were looked at in this chat.
- **Reported:**
  - each side's median-cell theta\* at each position, beside its own per-cell value;
  - the coupled theta\* (Ache's linear LC4);
  - the counted number.

**EXPECTATIONS.**
- M_R' is known (41.1), so the reading turns on the left alone: PLACEMENT needs M_L' at or under 35.1, VARIATION at or over 39.1.
- On the right, the cells' variation raised theta\* by about 6. Part 91 found the left cells less lopsided, with smaller sub-fields, so their variation may raise it less.
- **"THE VARIATION CARRIES THE GAP"**, about 45 %; **"BOTH"**, about 35 %; **"THE PLACEMENT"**, about 20 %.

**What it would not say.**
- Which cells' variation matters, or which arm.
- The reconstruction's part, if the placement carries it.
- The fly's own asymmetry.
- Any coupled reading against the fly: the reading is the populations' own theta\*.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --median-cells [--side L] [--write | --read]` writes `brain/lplc2PopulationMedianCellsRight.json` and `...Left.json`, each once; one read of both.

## Part 109. WHAT IN THE LEFT CELLS LOWERS THEIR THRESHOLD (2), RESULT OF PART 108 (2026-12-01; `brain/lplc2PopulationMedianCellsRight.json` and `...Left.json`, each run once, committed unread at `6b013a14b`, then read ONCE together): **BOTH CARRY IT** -- the placement carries about three quarters of the gap (5.93 of 7.97), 0.05 short of the PLACEMENT line

**NOTE ADDED 2026-12-06 (Part 115):** the reading and every number below stand. Its interpretation, that the placement carries about three quarters of the gap, does not: Part 114 tested it. The cells carry the difference; the median-cell gap is about two thirds median shape (3.86) and one third placement (2.07). See Parts 111 and 115.

**Before the runs:**
- The code was sabotaged: M1 to M17, every one red by name. Part 103's N14 was re-anchored and is red.
- Both sides ran detached, about ten minutes, and were committed unread together.

**THE LIKE-FOR-LIKE CHECK: PASSED.**
- The right's five median-cell populations ARE Part 80's per-arm populations, frame for frame.
- The left's counted cells at each position ARE Part 91's.

**THE POPULATIONS' OWN THETA\* (fractions 0, 0.25, 0.5, 0.75, 1 of the way to Ache's position):**

| population | 0 | 0.25 | 0.5 | 0.75 | 1 | median |
|---|---|---|---|---|---|---|
| right, each cell its own shape (Part 86) | 53.34 | 48.44 | 44.58 | 44.69 | 47.15 | **47.15** |
| right, **every cell the right's median cell** | 41.13 | 41.26 | 41.40 | 39.19 | 39.07 | **41.13** |
| left, each cell its own shape (Part 91) | 42.96 | 36.58 | 39.18 | 41.06 | 38.49 | **39.18** |
| left, **every cell the left's median cell** | 36.87 | 35.20 | 32.73 | 32.77 | 37.19 | **35.20** |

- **Counted:** right 87, 86, 85, 84, 83; left 92, 89, 88, 87, 86. The left counts 3 to 5 more cells at every position.
- **Coupled theta\*** (Ache's linear LC4), reported: right 39.55, 39.62, 39.70, 37.80, 37.66; left 35.63, 35.76, 37.50, 33.62, 35.89.

**THE GAP:** 7.97 with each cell's own shape; **5.93 with the median cells.**
- Removing the variation lowers the right by 6.02 and the left by 3.98.
- The PLACEMENT line was 3/4 of 7.97 = 5.98: the gap with median cells misses it by 0.05. The VARIATION line was 1.99.

**THE READING (fixed first): BOTH CARRY IT.** It is 0.05 degrees from "THE PLACEMENT CARRIES THE GAP", and stands as read.

**Against the expectation (written first):**
- "THE VARIATION CARRIES THE GAP", about 45 %: NO.
- "BOTH", about 35 %: YES.
- "THE PLACEMENT", about 20 %: NO, by 0.05.
- The reason given was half right. The left's variation does lift it less than the right's (4.0 against 6.0), but far from enough to make the variation the main carrier.

**What it says.**
- **The placement carries about three quarters of the gap between the sides; the cells' variation the other quarter.**
  - With every cell its side's median cell, the sides still differ by 5.93 degrees of theta\*.
  - The variation adds 6.0 on the right and 4.0 on the left; that 2.0 difference is its share.
- **With Part 105, "placement" here is where the cells sit and how many are counted, not the median shape.**
  - It comes from each side's calibration and the eye map, or from the left eye's real layout.
  - The left counts 3 to 5 more cells about the same loom.
- **It is not the runner-up calibration** (Part 100), which moved the left less than 5 and rotated its layers. It is the left's placement under its best fit.

**What it would not say.**
- Which aspect of the placement: density, spacing, or where the cells sit relative to the loom.
- Whether the left's placement is the eye's or the calibration's.
- The reconstruction's part.
- Anything against the fly: the reading is the populations' own theta\*.

**What it leaves (candidates, not registered):**
- **The placement exchanged** (the handoff's round 2, needed now that this reads BOTH): each side's cells, own shapes kept, at the other side's mirrored positions, paired by a rule fixed at registration.
  - It should move each side by about 6 toward the other if the placement carries three quarters.
- **A reported check of the two placements about Ache's position** (cheap, no loom): the counted cells' angular spacing (nearest-neighbour), density by distance from the loom, and the calibrated column spacing on each side.
  - It says what in the placement differs, before any exchange is built.

## Part 110. WHAT IN THE PLACEMENT DIFFERS: THE TWO SIDES' PLACEMENTS ABOUT THE LOOM, A REPORTED CHECK, REGISTERED (2026-12-06; before its code and before any run; no loom is run)

Keith, 2026-12-06: "lets do 1b and then round 2" (`docs/HANDOFF-2026-12-01.md`, suggested rounds 1b and 2).

**THE QUESTION.** Part 109 found that the placement carries about three quarters of the sides' gap (5.93 of 7.97 degrees of theta\*). "Placement" there is where each side's counted cells sit about the loom and how many are counted. This check says which aspect of the placement differs, before round 2 exchanges the placements. It runs no loom.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 109.
- Part 48's run, while reading its structure for this registration:
  - its counts: 88 right lobula-plate LPLC2 cells inside the map and 3 outside; 93 left inside and 1 outside. Parts 50 and 52 already gate these counts.
  - the right's population summary: its centre at 3.78 degrees a column, and a median of 4.80 over Part 42's counted cells;
  - one left cell's record (4.54 degrees a column);
  - the left centre (Part 52's run): azimuth -62.3, elevation 8.2. The right centre is at 62.0, 4.6.
- The counted cells per position, already in Part 109: right 87, 86, 85, 84, 83; left 92, 89, 88, 87, 86.
- **Not seen:** any spacing, band count, distance distribution, per-position column spacing or pairing below.

**THE PLACEMENTS (fixed now), exactly as the runs place them.**
- Each side's own five positions: the fractions 0, 0.25, 0.5, 0.75 and 1 of the way from its calibrated centre to Ache's position (mirrored on the left), as Parts 85, 89 and 108.
- At each position, `placeCellsCalibrated` on Part 48's run, counted within 75 degrees.
- **The like-for-like check, before any reading:** the counted number at each position must be Parts 86 and 91's. If not, the result reads **"NOT LIKE FOR LIKE"** and no reading is made.

**THE MEASURES, at each position, over the counted cells:**
- **(a) Density:** each counted cell's distance to its nearest counted neighbour, in the loom's plane as placed (whole degrees, as the runs see them). The median of these.
- **(b) About the loom:** each counted cell's angular distance from the loom's centre (the placement's own `d`).
  - The median distance.
  - The two-sample Kolmogorov-Smirnov statistic D between the sides' distances at the same fraction.
- **(c) Column spacing:** each counted cell's calibrated degrees a column (Part 48's record). The median.

**THE READINGS (fixed now), each over the five positions, the left against the right at the same fraction:**
- **Density:**
  - at a position, LOWER iff the left's median spacing is at most 0.90 of the right's; HIGHER iff at least 1.10; else ALIKE.
  - **"THE LEFT IS DENSER"** iff at least 3 of the 5 positions read LOWER; **"THE LEFT IS SPARSER"** iff at least 3 read HIGHER; else **"ALIKE IN DENSITY"**.
- **About the loom:**
  - at a position, NEARER iff D >= 0.20 and the left's median distance is the smaller; FARTHER iff D >= 0.20 and it is the larger; else ALIKE.
  - 0.20 is about the two-sample test's 5 % critical value for about 85 cells a side (1.36 sqrt(2/85) = 0.21). The cells are not independent samples, so it is used as a fixed line, not as a test.
  - **"THE LEFT SITS NEARER THE LOOM"** iff at least 3 positions read NEARER; **"THE LEFT SITS FARTHER FROM THE LOOM"** iff at least 3 read FARTHER; else **"ALIKE ABOUT THE LOOM"**.
- **Column spacing:**
  - as density: LOWER iff at most 0.90 of the right's median, HIGHER iff at least 1.10.
  - **"THE LEFT'S COLUMNS ARE FINER"** iff at least 3 read LOWER; **"COARSER"** iff at least 3 read HIGHER; else **"ALIKE IN COLUMN SPACING"**.
- The 10 % line is a stated choice: a tenth in spacing is about a fifth in density.

**REPORTED (no reading):**
- At each position, the counted cells in the bands 0 to 15, 15 to 30, 30 to 45, 45 to 60 and 60 to 75 degrees from the loom, each with its density per 1000 square degrees of the loom's plane.
- The count within 45 degrees: the loom's largest radius (90 degrees across).
- The spacing and column-spacing medians of the cells within 45 degrees.
- **The mirrored pairing, for round 2:**
  - the left's cells mirrored into the right eye (azimuth negated, as Part 94);
  - the right's 88 paired one to one with the 93 mirrored left cells, by least total great-circle distance (the Hungarian method);
  - the median and the largest pair distance;
  - the 5 left cells left unpaired, each with its angular distance from Ache's position (mirrored).

**EXPECTATIONS.**
- The left has 93 cells in the map against the right's 88. Over the same field of view that is about 3 % closer spacing, under the 10 % line.
- **Density:** "ALIKE", about 55 %; "DENSER", about 35 %; "SPARSER", about 10 %.
- **About the loom:** "ALIKE", about 50 %; "NEARER", about 40 %; "FARTHER", about 10 %.
- **Column spacing:** both sides are placed through the same map, at mirrored positions. "ALIKE", about 70 %; "FINER", about 15 %; "COARSER", about 15 %.
- If all three read ALIKE, the placement's share in Part 109 sits in the cells' exact arrangement and count, not in a gross difference. Round 2 is then the only test.

**What it would not say.**
- Whether any difference found changes theta\*: round 2 tests that.
- Whether the left's placement is the eye's or the calibration's, or the reconstruction's part.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --calibrated --placements [--write | --read]` writes `brain/lplc2PopulationPlacementCheck.json` once (both sides, the pairing included); one read.

## Part 111. WHAT IN THE PLACEMENT DIFFERS, RESULT OF PART 110 (2026-12-06; `brain/lplc2PopulationPlacementCheck.json`, run once, committed unread at `8e390c8a8`, then read ONCE; a reported check): **ALIKE IN DENSITY**, **ALIKE ABOUT THE LOOM**, **ALIKE IN COLUMN SPACING** -- no gross difference between the two placements

**Before the run:**
- The code was sabotaged: P1 to P34, every one red by name.
- On the first pass P9 crashed the gate instead of failing a row: its fixture threw outside any row. The section's fixtures are now built through a wrapper, so a throw fails its row; the eleven mutants on those rows were run again and are red by name.
- Every earlier mutant's anchor is still unique.

**THE LIKE-FOR-LIKE CHECK: PASSED.** The counted cells at every position are Parts 86 and 91's.

**THE PLACEMENTS AT THE FIVE POSITIONS (each side's own path; fractions of the way to Ache's position):**

| f | counted R / L | spacing median R / L (L/R) | distance from the loom, median R / L (D) | degrees a column, median R / L (L/R) | within 45 R / L |
|---|---|---|---|---|---|
| 0 | 87 / 92 | 9.43 / 9.92 (1.05) | 41.13 / 42.80 (0.06) | 4.88 / 4.81 (0.99) | 49 / 51 |
| 0.25 | 86 / 89 | 9.35 / 9.90 (1.06) | 40.79 / 41.84 (0.07) | 4.88 / 4.78 (0.98) | 48 / 51 |
| 0.5 | 85 / 88 | 9.22 / 9.87 (1.07) | 40.51 / 40.26 (0.04) | 4.88 / 4.77 (0.98) | 49 / 49 |
| 0.75 | 84 / 87 | 9.22 / 9.85 (1.07) | 40.95 / 40.98 (0.07) | 4.86 / 4.75 (0.98) | 53 / 51 |
| 1 | 83 / 86 | 9.22 / 9.49 (1.03) | 41.30 / 40.14 (0.06) | 4.85 / 4.73 (0.98) | 51 / 52 |

- **Every position reads ALIKE on all three measures.** The largest spacing ratio is 1.07 against the 1.10 line. The largest D is 0.07 against 0.20. Column spacing is within 2 %.
- **The bands** (counted cells at 0-15, 15-30, 30-45, 45-60 and 60-75 degrees from the loom):
  - at Ache's position (f 1): right 7, 19, 25, 19, 13; left 9, 16, 27, 21, 13;
  - at f 0: right 7, 18, 24, 25, 13; left 6, 19, 26, 24, 17.
  - The left's extra counted cells are in the outer band at f 0 and 0.25 (17 against 13 and 15). At f 0.75 and 1 it has two more cells within 15 degrees of the loom (9 against 7) and three fewer at 15 to 30.
- **Within 45 degrees** (the loom's largest radius): right 49, 48, 49, 53, 51; left 51, 51, 49, 51, 52. The spacing medians there: right 8.25, 8.77, 8.25, 8.25, 8.49; left 8.06, 8.06, 8.06, 8.60, 8.25.
- **The left is not denser; it is slightly sparser.** Its spacing median is 3 to 7 % larger, although it counts 3 to 5 more cells. Its extra cells spread over a slightly wider field rather than packing closer.

**THE MIRRORED PAIRING (reported, for round 2):**
- The right's 88 cells paired with the 93 mirrored left cells: **median pair distance 5.58 degrees, largest 14.87**.
  - Half the pairs sit within 5.6 degrees, against a spacing of about 9.2 to 9.9.
  - The two arrangements are similar, but not the same, at the scale of one cell's spacing.
- **The 5 left cells left over**, by angular distance from Ache's position (mirrored): 520764 at 36.55, 22557 at 37.03, 33303 at 58.30, 29702 at 72.22 and 25136 at 84.07. Four are within the 75-degree reach at Ache's position, two within the loom's 45.

**THE READINGS (fixed first): ALIKE IN DENSITY; ALIKE ABOUT THE LOOM; ALIKE IN COLUMN SPACING.**

**Against the expectations (written first):**
- **Density:** "ALIKE", about 55 %: YES. "DENSER", about 35 %: NO; the left is, if anything, a little sparser.
- **About the loom:** "ALIKE", about 50 %: YES.
- **Column spacing:** "ALIKE", about 70 %: YES.
- The registration said what this would mean: Part 109's placement share would sit in the cells' exact arrangement and count, not in a gross difference, and round 2 would then be the only test.

**What it says.**
- **No gross difference between the placements.** About the same loom, the two sides' counted cells are as dense, sit at the same distances, and have the same column spacing.
- **If the placement carries Part 109's share, it is in the fine arrangement:**
  - which cell sits where, at the scale of one spacing (the pairs are 5.6 degrees apart at the median);
  - and the few extra counted cells (3 to 5, two of them near the loom at f 0.75 and 1).
- **It also exposes an assumption in Part 109's attribution.**
  - Part 109 compared each side's median cell at each side's own placement. Its "placement" share assumed the median shapes do not matter, from Part 105.
  - But Part 105 exchanged the median shapes with each cell's variation kept. With the variation removed, the median shapes were never exchanged.
  - So Part 109's 5.93 could be the median shapes acting where there is no variation, not the placement. Nothing yet tells the two apart.

**What it would not say.**
- Whether the fine arrangement changes theta\* (round 2 runs that).
- Whether the left's placement is the eye's or the calibration's.

**What it leaves (round 2, registered next as Part 114):**
- **The placement exchanged:** each side's cells, own shapes kept, at the other side's placement, paired as here.
- **The median cells crossed** (cheap, and it settles the assumption above): each side's placement with the other side's median cell. With Part 108's two runs this completes a two-by-two of placement against median shape, with the variation removed.

## Part 112. A SECOND LATTICE CALIBRATION, DRA FIRST, REGISTERED (2026-12-06, before any direction or angle of the eye map is read)

**RENUMBERED AT THE MERGE, said plainly.** This Part and Part 113 were registered, run and read in a session whose clone did NOT have Parts 46 to 111 (the other chat's line, pushed to the same branch while this one worked from the 2026-11-30 handoff). They were written as "Part 46" and "Part 47", and `brain/flyLatticeCalibration.json`'s `registered` field still says Part 46 (the file is kept as it was committed unread). Their text below is as registered; only the headings and the cross-references are renumbered. Parts 46 to 49 had already calibrated the lattice another way; Part 113 sets the two side by side.

### Why
Every LC4 and LPLC2 cell here has a lattice position (`vendor/male-cns/giant-fiber-visual-retinotopy.json`, the lobula centroid `lo.x`, `lo.y`), but the lattice was never tied to visual angle: Part 42's population ran at **5 degrees a lattice column, a figure from memory, flagged UNVERIFIED**. Zhao et al. 2025 (Nature, doi 10.1038/s41586-025-09276-5) mapped each medulla column of the FAFB volume to the viewing direction of its ommatidium (micro-CT of the eye). This round carries that map onto the male-cns lattice and gives every LC4 and LPLC2 cell an azimuth and an elevation.

### The data
**The eye map:** `github.com/reiserlab/eyemap_T4`, commit 99d2a43 (2025-07-09), cloned read-only through the session's git proxy; its code is read, never run. Licence **GPL-3**: by Keith's decision (2026-11-30) the derived per-cell angles may be committed, credited to Zhao et al.; none of the repository's files are.

| file | bytes | sha256 | what is used |
|---|---|---|---|
| `data/eyemap.RData` | 182,218 | `c3f63c69afdc3f381cdafabb1d376b8e25ec5a71bce67550ae42fcdd79cf618e` | `eyemap` (778 rows: [Mi1 index, lens index]), `ucl_rot_sm` (778 unit vectors, the smoothed ommatidial directions) |
| `data/med_ixy.RData` | 2,337 | `4c2430e8e2b8e488d2d26643e141b1622d46b464ea3f43b016d0cb0b27bd5ff7` | `med_ixy` ([Mi1 index, hex x, hex y]) |
| `data/hexnb_ind_dist.RData` | 44,853 | `6827b5c2005320152f029eff8f603249f4bd129f1b004976562fc40a69900d5c` | `nb_dist_ucl` (each column's angle to its six neighbours, radians), `nbco` (the neighbour offsets) |
| `data/Mi1_ind.RData` | 561 | `6993aca23a14ecc66179f2d7ddbdf0035fd2ba5ede46cad344c1130ed1a0d6d8` | `Mi1_ind_DRA` (42 dorsal-rim columns, as Mi1 indices) |

**Read before this registration, said plainly:** the objects' names and shapes; the authors' code for the frame and the hex axes; and two method checks on male-cns, not on the map: (1) male-cns lobula column ROIs `LO_<side>_col_x_y` ARE the medulla hex ids (Tm1, Tm2, Tm9: 95 to 97 % of cells have their top lobula column at their `assignedOlHex`, the misses one column off; 2026-11-30); (2) male-cns's hex neighbours are (+-1,0), (0,+-1), (1,1), (-1,-1) on both sides (Mi1 cells' spill into adjacent columns) -- exactly Zhao's `nbco`. No direction, angle or DRA position of the map was read.

**The frame (the authors' own, `eyemap_func.R`):** z is the normal to the eye's equatorial plane (fitted to the ommatidial chirality rows), x the front, y the fly's LEFT. Elevation = 90 - theta (theta from +z); azimuth = atan2(y, x), **positive to the left**, in (-180, 180]. The map is the **right** eye. **male-cns:** the columns are the Mi1 cells with an `assignedOlHex1/2`, per `somaSide`; the dorsal-rim columns are the top medulla column ROI (`ME_<side>_col_x_y`, by synapses) of every R7d and R8d cell, per side. Both read through Neuprint with the environment's token.

### The method
Zhao's columns: each `eyemap` row with its hex (x, y) from `med_ixy` (by Mi1 index), its direction from `ucl_rot_sm`, and its local angle = the mean of its finite neighbour angles in `nb_dist_ucl`, in degrees. The DRA columns: `Mi1_ind_DRA` resolved through `med_ixy`; **if any of the 42 does not resolve to a mapped column, the tool stops** (the index's meaning is then not what this registration assumes). Hex coordinates embed in the plane as x a + y b with a = (1, 0), b = (-1/2, sqrt 3 / 2) (so (1,0), (1,1), (0,1) are unit neighbours).

**Method A (the lattice, primary), per side:** over the 12 symmetries of the hex lattice (the integer maps that carry the six neighbour offsets onto themselves) and every integer offset t with |t_x|, |t_y| <= 60, map male-cns's columns onto Zhao's grid and score, in order: (1) the number of male-cns DRA columns landing ON a Zhao DRA column, (2) the number of male-cns columns landing on any Zhao column, (3) the smaller |t_x| + |t_y|, (4) the symmetry's index. The best is the alignment. **The left eye** is taken as the right eye's mirror: its directions are Zhao's with y negated (an assumption; Zhao mapped one eye). Each side gets its own symmetry and offset, so the lattice's handedness is the data's, not assumed.

**Method B (stretch, reported against A):** the same symmetry as A, then the affine map that carries male-cns's column cloud's mean and covariance (embedded) onto Zhao's (A = C_z^(1/2) C_m^(-1/2), symmetric square roots). Male-cns has about 880 columns a side against FAFB's 778; A keeps columns one to one and lets the extra ones fall off the edge, B spreads them over the whole eye. Their difference is this round's measure of how much the answer depends on the choice.

**A cell's direction:** its `lo` centroid through the method's map, then the inverse-distance mean of the unit vectors of the 3 nearest Zhao columns (embedded), normalised. **EDGE** (method A): the mapped centroid's nearest Zhao column is more than 1.0 lattice unit away. **The cell's local angle:** the local angle of that nearest column.

### The questions and their readings
**Q1, THE FIT (reported per side):** h = the share of male-cns DRA columns landing on a Zhao DRA column (method A); o = the male-cns columns landing on a Zhao column, as a share of Zhao's columns; the symmetry and offset chosen.

**Q2, THE CALIBRATION.** `THE LATTICE IS CALIBRATED` when on both sides h >= 0.5, at least 90 % of the LC4 and LPLC2 cells are not EDGE, and the median angle between a cell's method A and method B directions is at most 10 degrees; `THE LATTICE IS CALIBRATED ROUGHLY` when h >= 0.3 on both sides and that median is at most 20 degrees; else `THE LATTICE IS NOT CALIBRATED`.

**Q3, DEGREES A COLUMN.** The median, over the LC4 and LPLC2 cells (method A), of their local angle. Reading: `5 DEGREES A COLUMN HOLDS` when it is within 4 to 6 degrees, else `<x> DEGREES A COLUMN, NOT 5`. Part 42's `POP.degPerCol` is not changed here.

**Q4, WHERE THE GIANT FIBER'S LOOMING CELLS LOOK (reported).** Per type and side: the azimuth and elevation ranges (5th to 95th percentile) and medians; the number of cells whose direction is within 20 degrees of Ache et al.'s loom (elevation 11 degrees, azimuth 50 degrees **to the cell's own side**, i.e. -50 in this frame for right-side cells and +50 for left).

### What will be built
`tools/flyLatticeCalibration.py` (reads the four map files by path with `rdata`, the male-cns columns and DRA through Neuprint, the retinotopy file; writes one JSON; prints only what it wrote) and `brain/flyLatticeCalibration.json`: the alignment per side, the readings, and every LC4 and LPLC2 cell's azimuth, elevation (both methods), EDGE flag and local angle. Committed before it is read, then read once here. Not gated (as the male-cns bakes).

### Expectations, recorded BEFORE anything is read
Q2: CALIBRATED 25, ROUGHLY 45, NOT 30. Q1: h >= 0.5 on both sides 50. Q3: 5 DEGREES HOLDS 55 (below 4: 25, above 6: 20). At least 90 % of the LC cells not EDGE 70. Q4: the LPLC2 medians lie in the front half (|azimuth| < 90) 70; at least 10 cells of each type within 20 degrees of Ache's loom 60.

### What this does NOT say
Zhao's eye is one female fly (FAFB) and male-cns one male fly: a lattice carried from one to the other assumes the column grid and the eye correspond, which this round tests only through the DRA and the two methods' agreement. The left eye is a mirror by assumption. A cell's direction is its dendritic centroid's column, not its receptive field.

## Part 113. THE SECOND LATTICE CALIBRATION, RESULT (2026-12-06): CALIBRATED BY ITS OWN RULES -- BUT ON THE RIGHT EYE IT AND PART 48 DISAGREE BY A MIRROR, AND ITS RULES DID NOT TEST THAT (see the last section)

**NOTE ADDED 2026-12-06 (Part 117):** the layers' directions choose between the two right-eye orientations. Under R0 the right's layers 1 and 2 point the wrong way (MIRRORED: 0 of 89 cells' layer 1 on the back side); under Part 48's R0S all four point as the fly's. The right stays on R0S. The numbers below stand; the last section's question is answered in Part 117, and its note on the symmetries (a mirror on the left, none on the right) is read again there.
Read from `brain/flyLatticeCalibration.json` (built by `tools/flyLatticeCalibration.py` from Zhao et al.'s four map files, sha256 as registered, and male-cns through Neuprint; run twice, the same bytes), committed before it was read and read once. Nothing was seen before the commit except that the tool's stop rule did not fire (all 42 DRA indices resolved to mapped columns).

**The readings, as the tool printed them:** Q2 `THE LATTICE IS CALIBRATED`. Q3 `5 DEGREES A COLUMN HOLDS`.

**Q1, the fit.** Right: the identity symmetry, offset (-18, -22); **29 of male-cns's 42 DRA columns land on Zhao's DRA (h = 0.69)**; 740 of Zhao's 778 columns are covered (o = 0.95; male-cns has 886 columns on this side). Left: **the swap symmetry (x, y) -> (y, x), a reflection**, offset (-20, -19); 24 of 41 DRA columns (h = 0.585); 769 of 778 covered (0.99; 875 columns). **The method chose freely among the 12 symmetries per side and picked a mirror for the left eye and none for the right**, which is what two mirror-image eyes on the same coordinates should give: a check the data passed, not an assumption it was given. (The left eye's DIRECTIONS are still the right eye's mirrored, by assumption.)

**Q2, the calibration.** 97.1 % of the 311 LC4 and LPLC2 cells are interior (9 EDGE: LC4 right 3, LPLC2 right 5, LPLC2 left 1). The two methods -- one column to one column (A) and the stretched whole-eye map (B) -- agree to a **median 6.0 degrees** (90th percentile 15.2); by side, right 9.1, left 4.6. So the cells' directions are good to about 5 to 10 degrees, with the right side's nearer the registered 10-degree line: the right lattice has 108 more columns than Zhao's, and B spreads them where A drops them.

**Q3, degrees a column.** The cells' local inter-ommatidial angle: **median 4.83 degrees** (10th to 90th percentile 4.03 to 5.84), the same on both sides. **Part 42's 5 degrees a column holds AS A MEDIAN SPACING** within the registered 4 to 6 degrees (Part 49: 4.80). It does not hold as a step: Part 49 found the lattice's two diagonal steps at the right population's centre to be 3.0 and 8.1 degrees, so the scale is anisotropic, which this round's median does not see. `POP.degPerCol` is not changed.

**Q4, where the looming cells look** (azimuth positive to the fly's left; 5th percentile / median / 95th):

| cells | azimuth | elevation | within 20 deg of Ache's loom |
|---|---|---|---|
| LC4 right (55) | -124 / **-57** / -11 | -51 / 3 / 53 | 8 |
| LC4 left (71) | 5 / **62** / 125 | -45 / 5 / 55 | 10 |
| LPLC2 right (91) | -129 / **-60** / -11 | -46 / 3 / 50 | 15 |
| LPLC2 left (94) | 2 / **61** / 126 | -39 / 5 / 53 | 13 |

**The Giant Fiber's looming cells cover each eye from near the front (about 10 degrees off the midline) to well behind (about 125 degrees), and from 45 degrees below the equator to 50 above, centred about 60 degrees to the side and just above the equator.** Ache et al.'s loom (50 degrees to the side, 11 up) sits close to the populations' centre; 46 cells (18 LC4, 28 LPLC2) look within 20 degrees of it. The right side's azimuths come out negative and the left's positive, as they must.

**What this changes.** The lattice now has degrees: a loom anywhere on the eye can be placed on the LC4 and LPLC2 cells by its azimuth and elevation, which is what the Giant Fiber model (`brain/flyGfLoomModel.mjs`, no spatial term) and Part 42's population lacked. The population's 5 degrees a column was a good guess (4.8), and its loom centred on the population's mean position is close to Ache's (60 against 50 degrees azimuth).

**Expectations, hit and missed (registered in Part 112).** Held: h >= 0.5 on both sides (50); 5 DEGREES HOLDS (55); at least 90 % of the cells interior (70: 97 %); the LPLC2 medians in the front half (70: about 60 degrees); at least 10 cells of each type within 20 degrees of Ache's loom (60: LC4 18, LPLC2 28). Missed: **Q2, I gave CALIBRATED 25 (ROUGHLY 45) and it read CALIBRATED** -- by the median 6.0 degrees against the 10-degree line; the right side alone (9.1) is close to it.

**What this does NOT say.** One female eye (Zhao's, FAFB) carried onto one male lattice; the DRA anchors only 58 to 69 % of its columns exactly; the left eye's directions are a mirror by assumption; a cell's direction is its dendritic centroid's column, not its receptive field (Part 3's footprints are 2 to 3 columns, about 10 to 15 degrees, in radius). The EDGE cells' directions are extrapolated.

### AGAINST PARTS 46 TO 49 (written AFTER this result was read, at the merge that brought Parts 46 to 111 into this clone)
- **The left eye: the two calibrations agree.** Part 48 took R0S + (-19, -19); this round took the swap (R0S) + (-20, -19). Cell by cell (`brain/flyLatticeCalibration.json` against `brain/flyLatticeCalibration48Run.json`, its frame mirrored into this one): **median 5.2 degrees apart, 90th percentile 8.8** -- inside this round's own method spread.
- **The right eye: they do not.** Part 48 took R0S + (-20, -20) (the outline chose first, the DRA within the outline's set); this round took R0 + (-18, -22) (the DRA chose first) -- **exactly the "DRA's own choice" Part 47 already reported** (line "Fixing the convention alone ..."). On the right the DRA barely separates them: 29 DRA columns on Zhao's under R0 against 28 under R0S. The cells' directions differ by **a median 52.5 degrees (90th percentile 107)**: both put the population's centre about 60 degrees to the side and 3 to 5 up, but lay its cells out as mirror images about it.
- **So this round's CALIBRATED is not a better reading than Part 49's IN PART.** Its criteria (DRA hits, cells inside, the stretch method's agreement) never asked whether a runner-up orientation was nearly as good, and on the right one is; the stretch method B shares A's orientation, so its 6-degree agreement could not catch it. What the round adds is a measurement: **the right eye's cell layout depends, by about 50 degrees a cell, on whether the outline or the DRA decides the orientation**, while the centre, the scale (4.8 degrees a column) and the left eye do not.
- **For the line:** Parts 50 to 111 rest on Part 48's R0S. A round that re-ran a right-eye result under R0 would say how much of it is the orientation; the left (which the two calibrations share) is unaffected. Not done here.
## Part 114. WHAT IN THE LEFT CELLS LOWERS THEIR THRESHOLD (3): THE PLACEMENTS EXCHANGED, AND THE MEDIAN CELLS CROSSED, REGISTERED (2026-12-06; before its code and before any run)

**RENUMBERED AT THE MERGE, said plainly.** This Part and Part 115 were registered, coded, run and read as "Part 112" and "Part 113" (commits `903c29d02`, `8c0a032e5`, `7b0616a7b`, `b3094e152`), before the other chat's Parts 112 and 113 (the second lattice calibration) reached this clone; theirs reached the branch first, so these take the next numbers. Only the headings and the cross-references in this note, the backlog and the handoff are renumbered. **The code keeps the number it was registered under:** `EXCH112`, `exchangePlan112`, `readExchange112`, `crossedEffects112`, `readCrossed112`, the selfcheck's section 39 and its mutants Q1 to Q36, and the take tool's `--exchange` and `--crossed-medians` strings. **So do the four run files,** committed unread: their `registered` fields say "Part 112 (I)" and "Part 112 (II)". Their text below is as registered and read, with the numbers changed.

Keith, 2026-12-06: "lets do 1b and then round 2" (`docs/HANDOFF-2026-12-01.md`, suggested round 2, `fly-lplc2-placement-exchanged`).

**THE QUESTION.**
- Part 109: with every cell its side's median cell, the sides' gap is 5.93 of 7.97. It read that as the placement carrying about three quarters.
- Part 111: the placements show no gross difference. It also found Part 109's attribution untested: with the variation removed, the median shapes were never exchanged.
- **This round tests both:**
  - **(I) The placements exchanged:** each side's cells, own shapes kept, at the other side's placement.
  - **(II) The median cells crossed:** each side's placement with the other side's median cell. With Part 108's two runs it makes a two-by-two of placement against median shape.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 111, including Part 111's pairing.
- Checked for this design (counts only): every inside cell has its own measured geometry, the right's 88 in Part 66's run (91 cells) and the left's 93 in Part 91's (94).
- **Not seen:** any exchanged or crossed run.

**THE PAIRING (fixed now): Part 110's.**
- The left's cells mirrored into the right eye (azimuth negated), and the right's 88 paired one to one with the 93 mirrored left cells by least total great-circle distance (the Hungarian method on Part 48's run).
- The 5 left cells left over: 520764, 22557, 33303, 29702 and 25136.

**(I) THE PLACEMENTS EXCHANGED (fixed now).**
- **(A) The left's cells at the right's placement:**
  - the right's placement, path and five positions, exactly as Part 85 (Part 86's counted);
  - each right slot holds its paired left cell, its own arms by Part 70's rule (Part 91's per-cell geometry), mirrored into the right's frame by exchanging +x and -x (as Parts 94 and 103);
  - the 5 left-over left cells are not used.
- **(B) The right's cells at the left's placement:**
  - the left's placement, path and five positions, exactly as Part 89 (Part 91's counted);
  - each left slot holds its paired right cell, its own arms by Part 70's rule (Part 85's), mirrored into the left's frame;
  - **each of the 5 unpaired left slots** holds a second copy of the right cell nearest it (great-circle, mirrored). The left's count is kept, and no cell shape is invented.
  - **A reported variant (B'):** the same with the 5 unpaired slots left empty (no cell placed). No reading is made on it.
- Part 68's field for every cell, as Parts 89, 103 and 108. The coupling of Part 59 and Part 42's four looms, as there.
- **The like-for-like check, before the reading:** (A)'s counted at each position must be Part 86's and (B)'s Part 91's. If not, the result reads **"NOT LIKE FOR LIKE"** and no reading is made.

**(I)'S READING (fixed now).** M_A and M_B are the medians over the five positions of (A)'s and (B)'s own theta\*. M_R 47.15 and M_L 39.18 are the sides' own (Parts 86 and 91), computed at the read from their files; the gap is 7.97.
- **"THE PLACEMENT CARRIES THE DIFFERENCE"** iff the right's cells at the left's placement fall by at least half the gap (M_B <= M_R - 3.99) AND the left's cells at the right's placement rise by at least half (M_A >= M_L + 3.99).
- **"IT DOES NOT"** iff each moves by less than a quarter of the gap toward the other (under 1.99), or away.
- Otherwise **"IN PART"**.
- These are Part 103's lines, so the two exchanges read alike.

**(II) THE MEDIAN CELLS CROSSED (fixed now).**
- **(C)** the right's placement, path and five positions, every counted cell the LEFT's median cell (Part 108's left arms, mirrored into the right's frame);
- **(D)** the left's placement, path and five positions, every counted cell the RIGHT's median cell (Part 108's right arms, mirrored into the left's frame).
- Otherwise exactly as Part 108's two runs.
- **The like-for-like check:** (C)'s counted must be Part 108's right and (D)'s Part 108's left.

**(II)'S READING (fixed now).** theta(placement, median cell) over the five positions' medians:
- From Part 108: theta(R, R) 41.13 and theta(L, L) 35.20, computed at the read from Part 108's files. The gap' is 5.93.
- The new: theta(R, L) from (C) and theta(L, R) from (D).
- **The placement's effect** = [(theta(R, R) - theta(L, R)) + (theta(R, L) - theta(L, L))] / 2. **The shape's effect** = [(theta(R, R) - theta(R, L)) + (theta(L, R) - theta(L, L))] / 2. The two sum to the gap'.
- **"IN THE MEDIAN CELLS, THE PLACEMENT CARRIES THE GAP"** iff the placement's effect is at least 3/4 of the gap'.
- **"IN THE MEDIAN CELLS, THE SHAPE CARRIES THE GAP"** iff it is at most 1/4, a negative effect included.
- Otherwise **"BOTH CARRY IT"**. These are Part 108's lines.
- **Reported:** the interaction, theta(R, R) - theta(R, L) - theta(L, R) + theta(L, L).

**ALSO REPORTED, for every run:** each population's theta\* at each position beside its own side's; the coupled theta\* (Ache's linear LC4); the counted number; and, for (B), how many filled slots are counted at each position.

**THE MIRROR.** Every exchange and crossing mirrors a cell's arms by exchanging +x and -x, as Parts 94 and 103. The gate checks that the mirrored cell's sub-fields and inhibitory territories are the exact mirror image of the original's, pixel for pixel.

**EXPECTATIONS.**
- **(I):** Part 111 found no gross placement difference, and the shapes' variation carries a quarter or more.
  - "THE PLACEMENT CARRIES THE DIFFERENCE", about 20 %;
  - "IN PART", about 40 %;
  - "IT DOES NOT", about 40 %.
- **(II):** the left's median cell has smaller, less lopsided sub-fields (Part 91), and smaller sub-fields lower theta\* (Part 64). Part 105 found the shapes matter little when the variation is kept, but larger cells may dominate there.
  - "THE SHAPE CARRIES THE GAP", about 35 %;
  - "BOTH", about 40 %;
  - "THE PLACEMENT CARRIES THE GAP", about 25 %.

**What it would not say.**
- Which aspect of the fine arrangement matters, if (I) reads that the placement carries the difference.
- Whether the left's placement is the eye's or the calibration's, or the reconstruction's part.
- Anything against the fly: the readings are the populations' own theta\*.

**The code, after this commit.** In `tools/ship/takeLplc2Population.mjs`, each run is written once and both sides are read once, together:
- `--gf --per-cell --exchange [--side L] [--write | --read]` writes `brain/lplc2PopulationExchangeAtRight.json` (A) and `...ExchangeAtLeft.json` ((B), with (B') in it).
- `--gf --per-cell --crossed-medians [--side L] [--write | --read]` writes `brain/lplc2PopulationCrossedMediansRight.json` (C) and `...Left.json` (D).

## Part 115. WHAT IN THE LEFT CELLS LOWERS THEIR THRESHOLD (3), RESULT OF PART 114 (2026-12-06; `brain/lplc2PopulationExchangeAtRight.json`, `...ExchangeAtLeft.json`, `...CrossedMediansRight.json` and `...CrossedMediansLeft.json`, each run once, committed unread together at `7b0616a7b`, then read ONCE): (I) **IT DOES NOT** -- the placement does not carry the difference; the cells do. (II) **BOTH CARRY IT**, the median shape the larger share (3.86 of 5.93)

**Before the runs:**
- The code was sabotaged: Q1 to Q36, every one red by name.
  - On the first pass Q25 and Q30 read 0 red: the read rows did not pin where the sides' own medians come from. Both rows now pin them, and the mutants on those rows were run again: red.
  - The new blocks made eight earlier anchors ambiguous (Part 103's N6, N7, N14; Part 108's M8, M9, M15; Part 110's P27, P30). They were re-anchored and are red again.
- The gate checks the mirror pixel for pixel: a cell's mirrored sub-fields and inhibitory territories ARE the mirror image of the original's.
- The four runs went detached in parallel, about 35 minutes, and were committed unread together.

**THE LIKE-FOR-LIKE CHECKS: PASSED.** (A)'s and (B)'s counted are Parts 86 and 91's at every position; (C)'s and (D)'s are Part 108's.

**THE POPULATIONS' OWN THETA\* (fractions 0, 0.25, 0.5, 0.75, 1 of the way to Ache's position):**

| placement | cells | 0 | 0.25 | 0.5 | 0.75 | 1 | median |
|---|---|---|---|---|---|---|---|
| right | the right's own (Part 86) | 53.34 | 48.44 | 44.58 | 44.69 | 47.15 | **47.15** |
| right | **the left's (A)** | 43.11 | 36.87 | 36.87 | 43.47 | 36.53 | **36.87** |
| left | the left's own (Part 91) | 42.96 | 36.58 | 39.18 | 41.06 | 38.49 | **39.18** |
| left | **the right's (B)** | 51.05 | 51.05 | 48.67 | 50.84 | 40.46 | **50.84** |
| right | the right's median cell (Part 108) | 41.13 | 41.26 | 41.40 | 39.19 | 39.07 | **41.13** |
| right | **the left's median cell (C)** | 36.87 | 37.04 | 37.04 | 37.13 | 37.07 | **37.04** |
| left | the left's median cell (Part 108) | 36.87 | 35.20 | 32.73 | 32.77 | 37.19 | **35.20** |
| left | **the right's median cell (D)** | 38.94 | 38.83 | 36.34 | 36.43 | 38.94 | **38.83** |

- **Counted:** (A) and (C) 87, 86, 85, 84, 83; (B) and (D) 92, 89, 88, 87, 86.
- **(B)'s filled slots counted:** 5, 5, 4, 4, 4.
- **(B'), reported, the 5 unpaired slots empty:** counted 87, 84, 84, 83, 82. Its theta\* are (B)'s at every position (51.05, 51.05, 48.67, 50.84, 40.46): the five slots changed no peak frame.
- **Coupled theta\*** (Ache's linear LC4), reported:
  - (A) 41.71, 35.70, 37.64, 41.89, 39.19;
  - (B) 47.52, 47.52, 47.37, 41.11, 38.82;
  - (C) 35.76, 37.78, 37.78, 35.76, 35.76;
  - (D) 37.47, 37.51, 39.37, 37.45, 39.67.

**(I)'S READING (fixed first): IT DOES NOT.**
- The right's cells at the left's placement: 50.84, **up 3.70** from their own 47.15, away from the left.
- The left's cells at the right's placement: 36.87, **down 2.30** from their own 39.18, away from the right.
- Both moved away from the other side, so neither reached the quarter line (1.99 toward).

**(II)'S READING (fixed first): BOTH CARRY IT.**
- theta(R, R) 41.13, theta(L, L) 35.20, theta(R, L) 37.04, theta(L, R) 38.83; the gap' 5.93.
- **The placement's effect 2.07; the shape's 3.86; the interaction 0.45.**
- 2.07 is above the shape line (1.48) and under the placement line (4.45).

**Computed after the read, from the printed values (not registered as reported):**
- **The cells, at the same placement:** the right's cells sit above the left's at every position.
  - At the right's placement: by 10.23, 11.57, 7.71, 1.22, 10.62 (medians 47.15 against 36.87, 10.28).
  - At the left's placement: by 8.09, 14.47, 9.49, 9.78, 1.97 (medians 50.84 against 39.18, 11.66).
- **The median cells, at the same placement:** the right's above the left's at every position: by 4.26, 4.22, 4.36, 2.06, 2.00 at the right's placement; by 2.07, 3.63, 3.61, 3.66, 1.75 at the left's.
- **The placement, with the same cells, has no consistent sign:**
  - the right's own cells, right placement minus left: 2.29, -2.61, -4.09, -6.15, 6.69;
  - the left's own cells: 0.15, 0.29, -2.31, 2.41, -1.96;
  - the right's median cell: 2.19, 2.43, 5.06, 2.76, 0.13;
  - the left's median cell: 0.00, 1.84, 4.31, 4.36, -0.12.
- **The same two-by-two with each cell's own shape:**
  - the cells' effect 10.97 and the placement's -3.00 (they sum to 7.97);
  - the interaction -1.38.
- **The variation's lift depends on where the cells sit:**
  - the right's cells over the right's median cell: 6.02 at the right's placement, 12.01 at the left's;
  - the left's cells over the left's median cell: 3.98 at the left's placement, -0.17 at the right's.

**Against the expectations (written first):**
- **(I):** "IT DOES NOT", about 40 %: YES. "THE PLACEMENT CARRIES", about 20 %: NO, and the placement moved both sides the wrong way.
- **(II):** "BOTH", about 40 %: YES, with the shape the larger share. The reason given (the left's median cell is smaller and less lopsided) fits the shape's 3.86.

**What it says.**
- **The difference between the sides is in the cells, not in where they sit.**
  - Wherever they are placed, the right's cells give a theta\* 10 to 12 degrees above the left's: at every position, at both placements.
  - Exchanging the placements moves each side about 2 to 4 degrees, and away from the other.
  - That is the scale of Part 101's position-to-position spread, and its sign changes from position to position.
- **Part 109's interpretation does not hold.**
  - Its numbers and reading stand: BOTH, the median-cell gap 5.93.
  - But "the placement carries about three quarters of the gap" was an attribution, never tested. Part 111 found the assumption behind it, and this round tests it.
  - In the median cells, the placement carries about a third of the gap (2.07 of 5.93) and the median shape two thirds (3.86).
  - With each cell's own shape, the placement's effect reverses sign (-3.00), and the cells carry more than the whole gap (10.97).
- **Which part of the cells.**
  - Part 105 exchanged the median shapes with each cell's deviation kept, and the sides hardly moved: right 46.16, left 38.71.
  - Here the whole cells, exchanged, carry everything.
  - So with the variation present, the sides' difference rides on the cells' individual shapes about their medians, not the medians. The median shape matters only where the variation is removed (here, 3.86).
- **The variation's effect is not a constant lift.** The same right cells lift theta\* 6.0 at their own placement and 12.0 at the left's. Which cells sit nearest the loom matters, not only how varied they are.

**What it would not say.**
- Which arm or which measure of the cells (offset, radius, lopsidedness) carries it.
- Whether the left cells' shapes are the fly's or the reconstruction's. The left's measured sub-fields come from its synapses; fewer or less complete synapses would give different shapes.
- Anything against the fly: the readings are the populations' own theta\*.

**What it leaves (candidates, not registered):**
- **A reported check of the two sides' per-cell geometry** (no loom, minutes):
  - per arm, the spread of the cells' offsets and radii;
  - their lopsidedness;
  - how many cells take a layer from the median for want of synapses (Part 70's rule), on each side.
- **`fly-left-reconstruction-check`** (the handoff's round 5) is now the pointed question: is the left cells' different shape the reconstruction?
- **The deviations exchanged arm by arm**, or offsets apart from radii, if the check above points at one.

### AGAINST PART 113 (written AFTER this result was read, at the merge that brought Parts 112 and 113 into this clone)
- **ANSWERED BY PART 117 (2026-12-06):** under R0 the right's layers are MIRRORED (layers 1 and 2 point the wrong way); under R0S they point as the fly's. The right stays on R0S, and this Part's reading stands under it.
- **Part 113 found the right eye's orientation in doubt.** Under the DRA's own choice (R0) instead of Part 48's (R0S), the right cells' directions move a median 52.5 degrees, a mirror image about the population's centre. The left eye, the centre and the scale do not depend on it.
- **Parts 110 to 115 rest on Part 48's R0S, as every Part since 50.** That covers more than the placement: Part 65's geometry is in calibrated degrees, so the right's cells (each layer's offset and spread, and which layer takes which arm) were built through R0S too.
- **So this Part's (I) is a statement about the sides as Part 48 calibrated them.** "The cells carry the difference" says the right's cells, as built under R0S, give the higher theta\*. Whether that difference survives a right eye under R0 is not tested. The left, which both calibrations share, is not in question.
- **A cheap test exists.** Part 100 rebuilt the left under its runner-up calibration and found its layers pointing the wrong way. The same check on the right under R0 would say whether R0 is even a candidate before any loom is run.
- Nothing above was computed: it is what Part 113's numbers imply for this line, written after both results were read.

## Part 116. THE RIGHT EYE UNDER R0: DO ITS LAYERS POINT AS THE FLY'S? A REPORTED CHECK, REGISTERED (2026-12-06; before its code and before any run; no loom is run)

Keith, 2026-12-06: "lets do 2a and then 2b" (`docs/HANDOFF-2026-12-01.md`, suggested round 2a).

**THE QUESTION.**
- Part 113 put the right eye's orientation in doubt. Part 48 took R0S + (-20, -20), where the outline chose first. The DRA's own choice is R0 + (-18, -22) (Part 47, in Part 48's convention, the indices as the server gives them), and Part 113's method took it. The DRA barely separates the two (Part 113: 29 columns on against 28).
- Part 65's geometry is in calibrated degrees, so the right's cells were built through R0S as well as its placement (Part 115's last section).
- **A landmark neither the DRA nor the outline uses: the layers' directions.** Each LPLC2 arm extends along its layer's preferred direction; layer 1 prefers front-to-back, layer 2 back-to-front, layer 3 up, layer 4 down (Klapoetke et al. 2017, read in Parts 2 and 3). Part 100 used this to set aside the left's runner-up, R5 (the layers a quarter turn off). This round asks the same of R0 on the right.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 115. In particular:
  - Part 66's right table under R0S: layer 1 east +11.8, layer 2 -7.9, layer 3 north +6.3, layer 4 -5.3 (east is increasing azimuth, which on the right eye is toward the back; north is up). So under R0S the right's layers point as the fly's, all four, signs included.
  - Part 91's left under R0S points as the fly's, mirrored. Part 100's left R5: layers 1 and 2 up and down, 3 and 4 along azimuth.
  - Part 47's R0 + (-18, -22); Part 113's numbers for it.
- **Not seen:** any geometry, centre, cell direction or DRA count computed under R0 in this code.

**THE DATA AND THE COMPUTATION (fixed now).**
- **R0S, the control:** Part 48's right fit recomputed by `alignSide48` from the committed landmarks and Zhao's map (outside the repository). The tool stops unless it is the recorded R0S + (-20, -20). Then each of the 91 right LPLC2 cells' sub-fields (`vendor/male-cns/lplc2-lop-subfields.json`) by Part 65's `subfieldGeometry`, through Part 65's direction rule (no mirror). **The tool stops unless every cell's layers reproduce Part 66's committed `brain/lplc2PopulationGeometryRun.json` to 1e-9** (offset, RMS, east, north, sites, used). So the code path is Part 65's.
- **R0:** the same, through R0 + (-18, -22) (the identity on the indices as given, then the shift). Each cell's sub-fields, then Part 65's `modelGeometry` (per layer, the medians over the cells with at least 30 sites in that layer).
- **Which arm a layer takes:** Part 70's rule (the larger of the median east and north components picks the axis, its sign the side), without `armsFromLayers`' refusal when two layers share an arm.
- **The fly's arms on the right eye:** layer 1 +x (toward the back), layer 2 -x (the front), layer 3 +y (up), layer 4 -y (down).

**THE READING (fixed now), under R0, on the four median layers:**
- "THE LAYERS POINT AS THE FLY'S" iff all four layers take the fly's arms;
- "THE LAYERS ARE TURNED" iff layers 1 and 2 both take y arms and layers 3 and 4 both take x arms (Part 100's R5 was this);
- "THE LAYERS ARE MIRRORED" iff every layer takes its own axis (1 and 2 on x, 3 and 4 on y) and at least one takes the opposite side;
- else "THE LAYERS ARE SCATTERED".
- The same reading of the R0S control is printed beside it (it is known from Part 66: AS THE FLY'S).

**REPORTED (no line), both orientations side by side:**
- per layer: its median offset, RMS, east and north, and the angle between its median direction (east, north) and the fly's arm;
- per layer: the share of the cells using that layer whose own offset takes the fly's arm (by the same rule);
- by Part 48's count, the DRA columns landing on Zhao's DRA, their mean distance, and the share of Zhao's columns covered;
- the right centre (Part 50's rule: the mean `lop` centroid of the right LPLC2 cells, through the orientation);
- each right LPLC2 cell's direction (its `lop` centroid) under R0 against R0S: the median and 90th percentile angle, and the share inside the map;
- the sites outside the map, of all sites.

**WHAT FOLLOWS (fixed now).**
- **AS THE FLY'S:** the anatomy does not choose between R0 and R0S. R0 stays a candidate. The right's population then runs under R0 (its own round, registered next), and 2b compares the sides under both orientations.
- **Any other reading:** the anatomy sets R0 aside, as it set aside the left's R5 (Part 100). The right stays on R0S, the only one of the two that puts the layers where the fly's point. Part 115's last section is then answered, and 2b runs on R0S.

**EXPECTATIONS (written first).**
- **The argument, before any number:** R0 is R0S with the index swap undone, and the swap is a reflection. A reflection reverses the cyclic order of the four arms (back, up, front, down). So if R0S puts them as the fly's, R0 can do so only if an arm sits near a diagonal, where Part 70's rule can tip either way. Part 66's arms are far from the diagonals (11.8 against 0.8, and so on).
- If Part 3's lattice directions hold for these indices (up (+1, +1), down (-1, -1), back (-1, +1), front (+1, -1)), the swap's mirror line runs up and down. It would keep layers 3 and 4 and exchange 1 and 2: MIRRORED. Part 3's lattice is Part 1's, which may not be these indices, so TURNED keeps a share.
- **MIRRORED about 60 %, TURNED 20 %, SCATTERED 15 %, AS THE FLY'S 5 %.**
- The share of cells whose own layer 1 takes the fly's arm: above 80 % under R0S, below 20 % under R0, about 60 %.

**WHAT IT WOULD NOT SAY.**
- Whether R0S is right: only which of these two puts the layers as the fly's. Orientations other than these two are not tried.
- The anatomy is a statement about LPLC2 cells in general (Klapoetke's light microscopy), not about male-cns's cells; this round assumes they share it.
- Anything about the left eye, which both calibrations share.

**The code.** `tools/ship/takeLplc2Population.mjs --calibrated --orientation [--write --eyemap <json> | --read]`, writing `brain/lplc2PopulationRightOrientation.json`. Committed unread, then read once.

## Part 117. THE RIGHT EYE UNDER R0, RESULT OF PART 116 (2026-12-06; `brain/lplc2PopulationRightOrientation.json`, run once, committed unread at `b196e99ae`, then read ONCE; a reported check, no loom): **THE LAYERS ARE MIRRORED** under R0 -- layers 1 and 2 point the wrong way -- so the anatomy sets R0 aside, and the right stays on Part 48's R0S

**Before the read:**
- The code was sabotaged: R1 to R52, every one red by name. On the first pass R8 (AS THE FLY'S judged on three layers) read 0 red: no fixture had layer 4 alone off its arm. One was added, and R8 to R12 were run again: red.
- **Seen before the commit, said plainly:** only that the write did not refuse. So the four controls under Part 48's fit held: the right's geometry recomputed IS Part 66's committed geometry (to 1e-9), and the DRA count, the centre and every right cell ARE Part 48's run's.

**THE READINGS, as printed:** R0S, the control: **THE LAYERS POINT AS THE FLY'S**. R0: **THE LAYERS ARE MIRRORED**.

| layer (the fly's arm) | R0S: east, north | arm | off the fly's arm | cells as the fly's | R0: east, north | arm | off the fly's arm | cells as the fly's |
|---|---|---|---|---|---|---|---|---|
| 1 (+x, the back) | +11.8, -0.8 | +x | 3.9 | 81 of 89 | **-10.8**, +0.3 | **-x** | **178.3** | **0 of 89** |
| 2 (-x, the front) | -7.9, -0.3 | -x | 2.2 | 78 of 91 | **+8.0**, -1.1 | **+x** | **172.3** | **1 of 91** |
| 3 (+y, up) | +0.1, +6.3 | +y | 0.7 | 82 of 91 | +0.5, +6.1 | +y | 5.1 | 81 of 91 |
| 4 (-y, down) | -0.1, -5.3 | -y | 0.6 | 64 of 90 | -0.5, -5.1 | -y | 5.3 | 60 of 90 |

The layers' sizes barely change: offsets 12.3, 8.5, 6.7, 6.3 under R0S against 11.2, 8.8, 6.8, 6.8 under R0; RMS 9.8 to 11.9 against 9.9 to 11.4.

**Reported beside it:**

| | R0S + (-20, -20) | R0 + (-18, -22) |
|---|---|---|
| DRA columns on Zhao's DRA (of 42) | 28 | 29 |
| their mean distance (columns) | 0.33 | 0.31 |
| Zhao's columns covered (of 778) | 771 | 740 |
| the right centre (azimuth, elevation) | 61.99, 4.59 | 60.93, 4.64 |
| right LPLC2 cells inside the map (of 91) | 88 | 85 |
| sub-field sites outside the map (of 90,278) | 6,327 | 10,961 |

Each right LPLC2 cell's direction under R0 against R0S: **a median 51.7 degrees apart (90th percentile 106.6)**. Part 113 measured 52.5 and 107 from the `lo` centroids; these are the `lop` ones.

**Against the expectations (written first):**
- MIRRORED, about 60 %: YES. The handedness argument held: a reflection reverses the arms' cyclic order, so R0 and R0S cannot both put them as the fly's.
- Part 3's lattice reading predicted which pair: the swap's mirror line runs up and down, keeping layers 3 and 4 and exchanging 1 and 2. That is what happened. So Part 3's lattice directions hold for these indices.
- The share of cells whose own layer 1 takes the fly's arm: above 80 % under R0S (91 %) and below 20 % under R0 (0 %): YES.

**What it says.**
- **The layers' directions choose between the two right-eye orientations that the DRA cannot.** Under R0 no right cell's layer-1 sub-field takes the back side (0 of 89): the median layer 1 sits on the front side of the cell and the median layer 2 on the back, the reverse of LPLC2's known anatomy (each arm extends along its layer's preferred direction, layer 1 front-to-back). Under Part 48's R0S, 81 of 89 cells put layer 1 on the back side.
- **So the right stays on R0S.** Part 115's last section is answered: its reading (the cells carry the sides' difference) holds under the only one of the two orientations that puts the layers where the fly's point. The same anatomy set aside the left's runner-up R5 (Part 100). Parts 50 to 115 stand on R0S on both sides.
- **The DRA is no help here.** R0 puts one more DRA column on Zhao's (29 against 28) at about the same mean distance. The outline prefers R0S (771 of Zhao's columns covered against 740), as Part 48's rule did.
- **On Part 113's reading of the symmetries.** Part 113 took a reflection on the left and none on the right as "a check the data passed". With the layers, the SAME symmetry on both sides (R0S) is what puts every side's layers as the fly's. Given the left's directions are Zhao's mirrored, that suggests male-cns lays out its two sides' column indices as mirror images of each other. Part 113's left alignment has Part 48's symmetry (R0S, a column apart); its right is the one the anatomy rejects.
- **The centre and the scale do not depend on it:** the centres differ by about 1 degree, the sub-fields' sizes by about 1 degree. The orientation moves where each cell looks (a median 52 degrees), mirrored about the centre.

**What it would not say.**
- That R0S is the right orientation among all twelve. Only these two were tried here. Others nearly cover Zhao's eye too (Part 47: R5 and R2 cover 776 to 777 columns at their best shifts); the same anatomy set aside the left's R5 (Part 100), and the right's others are not checked.
- Male-cns's cells are assumed to share Klapoetke's anatomy (light microscopy, other flies). On R0S, 64 to 82 of about 90 cells take each layer's arm with their own offsets; the rest point another way.
- Anything new about the left eye.

**What it leaves.** Round 2b (the two sides' per-cell geometry, a reported check) runs on R0S, as Part 116 fixed. Round 5 (the left reconstruction) is no longer competing with the right's orientation as an explanation.

## Part 118. WHAT IN THE CELLS DIFFERS: THE TWO SIDES' PER-CELL GEOMETRY, A REPORTED CHECK, REGISTERED (2026-12-06; before its code and before any run; no loom is run)

Keith, 2026-12-06: "lets do 2a and then 2b" (`docs/HANDOFF-2026-12-01.md`, suggested round 2b). Part 117 kept the right on R0S, so this check runs on R0S, as Part 116 fixed.

**THE QUESTION.** Part 115 put the sides' difference in the cells: wherever they sit, the right's cells give a theta\* 10 to 12 degrees above the left's. Part 105 found the median shapes do not carry it while the cells vary; Part 78 found that the variation itself lifts theta\* (12.2 degrees, centred). So: how do the two sides' cells differ, as the model builds them? In size, in how much they vary, in their lopsidedness, or in how many layers they borrow from the median?

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 117. In particular:
  - Part 91's table of the per-layer MEDIANS on both sides (offsets 10.4, 9.5, 7.0, 8.9 on the left against 12.3, 8.5, 6.7, 6.3 on the right; RMS 10.0, 10.3, 9.0, 9.6 against 9.8, 11.2, 10.1, 11.9) and its remarks (the left's azimuth pair less uneven, its elevation pair reversed, its radii smaller).
  - **Computed from those medians before this registration, said plainly:** offset plus sqrt(2) times RMS gives the right 26.2, 24.3, 21.0, 23.1 against the left's 24.5, 24.1, 19.7, 22.5. The sides' medians differ by 1 to 7 % in that sum, inside a 10 % line.
  - The layers each side takes from the median: the right 3 of 364 (Part 66: 89, 91, 91, 90 cells with a layer of their own), the left 8 of 376 (Part 91: 368 layers).
  - Part 78's right per-arm 10th to 90th percentiles over its 87 counted cells.
- **Not seen:** any left percentile or spread; any per-cell reach, lopsidedness or comparison of distributions between the sides.

**THE CELLS AND THE MEASURES (fixed now).**
- **The cells:** every cell with geometry, each side: the right's 91 (Part 66's committed geometry, R0S) and the left's 94 (Part 91's committed geometry). Each cell as the model builds it: Part 70's rule, cell by cell (`perCellArms`, "rule"), a layer without 30 sites taking its side's median. Compared LAYER BY LAYER, so the left's mirrored frame does not matter.
- **Per layer, per cell:** the offset, the radius (sqrt(2) times RMS), and **the reach** (offset plus radius: how far out the arm's disc extends).
- **Per cell:** **the mean reach** over its four layers (the cell's size); the azimuth lopsidedness (layer 1's offset minus layer 2's) and the elevation lopsidedness (layer 3's minus layer 4's).
- **For each measure and side:** the median, the 10th and 90th percentiles, and the width between them (the variation). Between the sides: the ratio of medians, the ratio of widths, and the two-sample KS distance D.
- Reported too: the same over the cells counted at Ache's position, and the layers each side takes from the median.

**THE READINGS (fixed now), on the cells' mean reach, by Part 110's 10 % line:**
- **(a) Size:** "THE LEFT CELLS ARE SMALLER" iff the left's median mean reach is at most 0.9 of the right's; "THE LEFT CELLS ARE LARGER" iff at least 1.1; else "ALIKE IN SIZE".
- **(b) Variation:** "THE LEFT CELLS VARY LESS" iff the left's 10th-to-90th width of the mean reach is at most 0.9 of the right's; "THE LEFT CELLS VARY MORE" iff at least 1.1; else "ALIKE IN VARIATION".
- **(c) Per layer:** each layer's reach, its median and its width, each LOWER, HIGHER or ALIKE by the 10 % line (left against right).
  - (c1), the medians: "IN MOST LAYERS THE LEFT REACHES LESS" iff at least 3 of the 4 read LOWER; "IN MOST LAYERS THE LEFT REACHES FARTHER" iff at least 3 read HIGHER; else "NOT IN MOST LAYERS".
  - (c2), the widths: "IN MOST LAYERS THE LEFT VARIES LESS", "IN MOST LAYERS THE LEFT VARIES MORE", else "NOT IN MOST LAYERS", the same way.
- **The cells counted at Ache's position** are placed by Part 50's rule about each run's own fraction-1 loom (Parts 86 and 91); the tool stops unless the counted numbers are those runs'.
- KS D at least 0.20 (Part 110's line) is reported as "the distributions differ"; it is not a reading.

**WHAT FOLLOWS (fixed now).**
- **VARY LESS (b):** the next round gives each left cell the right's spread about its own medians (each deviation scaled by the width ratio) and runs the left population, asking whether its theta\* rises toward the right's.
- **SMALLER (a):** round 5 (the left reconstruction) asks whether the left's smaller sub-fields are the reconstruction.
- **ALIKE in both:** no per-cell summary carries the difference. It then lies in which cells sit where (Part 115: the variation's lift depends on which cells sit nearest the loom). A round that keeps each side's cells and shuffles them among their own slots would test that.

**EXPECTATIONS (written first).**
- (a): ALIKE IN SIZE about 60 % (from the medians above), SMALLER 35 %, LARGER 5 %.
- (b): VARY LESS 45 %, ALIKE 45 %, VARY MORE 10 %. The reason for LESS: the left borrows more layers from its median (8 against 3), and Part 91 found its radii smaller, but neither is large.
- (c1): NOT IN MOST LAYERS about 70 %, REACHES LESS 25 %, FARTHER 5 %. (c2): NOT IN MOST LAYERS 55 %, VARIES LESS 35 %, MORE 10 %. The left's layer 4 offset (8.9 against 6.3) is the largest median difference seen.

**WHAT IT WOULD NOT SAY.**
- Anything about theta\*: no loom is run, so a difference here is a candidate cause, not a shown one.
- Whether a difference is the fly's or the reconstruction's (round 5).
- The cells' inhibitory fields (both sides use the right's median field, as Parts 89 to 115).

**The code.** `tools/ship/takeLplc2Population.mjs --calibrated --cell-geometry [--write | --read]`, writing `brain/lplc2PopulationCellGeometry.json`. Committed unread, then read once.

## Part 119. WHAT IN THE CELLS DIFFERS, RESULT OF PART 118 (2026-12-06; `brain/lplc2PopulationCellGeometry.json`, run once, committed unread at `29700d2ff`, then read ONCE; a reported check, no loom): **ALIKE IN SIZE**, **THE LEFT CELLS VARY MORE** (by 11 %, against a 10 % line, and not on the counted cells), **NOT IN MOST LAYERS** twice -- no per-cell summary of size or spread carries the sides' difference

**Before the read:**
- The code was sabotaged: S1 to S53 with S25b, 54 mutants, every one red by name. On the first pass S33, S36 and S37 read 0 red. The fixtures' sides were the same size, their offsets and reaches scaled together, and no fixture had layer 4 decide (c1). A row was added, and the three were run again: red.
- **Seen before the commit, said plainly:** only that the write did not refuse. So the cells counted at Ache's position ARE Parts 86 and 91's (right 83, left 86, each at its run's fraction-1 loom), and every counted cell has geometry.

**THE READINGS, as printed (every cell with geometry: left 94, right 91):** (a) **ALIKE IN SIZE**; (b) **THE LEFT CELLS VARY MORE**; (c1) **NOT IN MOST LAYERS**; (c2) **NOT IN MOST LAYERS**.

| every cell (left 94, right 91) | left median (10th-90th; width) | right median (10th-90th; width) | medians L/R | widths L/R | KS D |
|---|---|---|---|---|---|
| **the mean reach (the cell's size)** | 23.08 (19.73-26.76; 7.04) | 23.40 (20.82-27.14; 6.32) | 0.99 ALIKE | **1.11 HIGHER** | 0.16 |
| layer 1 reach | 24.78 (18.92-31.92; 13.00) | 26.00 (19.29-31.01; 11.72) | 0.95 ALIKE | 1.11 HIGHER | 0.14 |
| layer 2 reach | 24.39 (18.80-28.39; 9.59) | 25.58 (20.00-29.34; 9.34) | 0.95 ALIKE | 1.03 ALIKE | 0.16 |
| layer 3 reach | 20.29 (16.58-23.96; 7.38) | 21.00 (17.04-25.89; 8.85) | 0.97 ALIKE | 0.83 LOWER | 0.17 |
| layer 4 reach | 22.26 (17.22-28.99; 11.77) | 23.11 (19.57-29.94; 10.37) | 0.96 ALIKE | 1.14 HIGHER | 0.15 |

So (c1): every layer's reach median ALIKE (0.95 to 0.97). (c2): two widths HIGHER, one LOWER, one ALIKE.

**Reported: the reach's two parts (every cell).**

| layer | offset, medians L/R | offset D | radius, medians L/R | radius D |
|---|---|---|---|---|
| 1 | 10.41 / 12.28 = 0.85 LOWER | **0.21** | 14.17 / 13.79 = 1.03 ALIKE | 0.13 |
| 2 | 9.47 / 8.52 = 1.11 HIGHER | 0.18 | 14.56 / 15.87 = 0.92 ALIKE | **0.25** |
| 3 | 7.04 / 6.74 = 1.04 ALIKE | 0.07 | 12.69 / 14.26 = 0.89 LOWER | **0.23** |
| 4 | 8.93 / 6.32 = 1.41 HIGHER | **0.24** | 13.59 / 16.80 = 0.81 LOWER | **0.36** |

- The offset medians are Part 91's (10.4, 9.5, 7.0, 8.9 against 12.3, 8.5, 6.7, 6.3), as they must be.
- Five of the eight parts have KS D at least 0.20 ("the distributions differ"). No reach and not the mean reach do: their D are 0.14 to 0.17.
- **The lopsidedness:**
  - Azimuth (layer 1's offset minus 2's): left median 1.84 (10th -3.81, 90th 5.68) against the right's 3.30 (-1.13, 7.77); D 0.18.
  - Elevation (3's minus 4's): left -1.78 (-7.41, 3.55) against 0.12 (-7.68, 4.46); D 0.18.
  - Part 91 saw this in the medians: the left's azimuth pair is less uneven and its elevation pair reversed. Per cell the distributions stay under the 0.20 line.
- **Layers taken from the median:** left 8 of 376, right 3 of 364 (as Parts 66 and 91 counted).

**Reported: the cells counted at Ache's position (left 86, right 83).**
- The words: ALIKE IN SIZE (0.99), **ALIKE IN VARIATION (1.09)**, NOT IN MOST LAYERS, NOT IN MOST LAYERS. Only (b) differs from every cell's.
- The same five parts have D at least 0.20: layer 1's offset 0.21, layer 2's radius 0.24, layer 3's radius 0.24, layer 4's offset 0.28 and layer 4's radius 0.37.
- Layers taken from the median: left 3 of 344, right 1 of 332.

**Against the expectations (written first):**
- (a) ALIKE IN SIZE, about 60 %: YES. The medians' sums had said so before registration (1 to 7 %); per cell it is 1 %.
- (b) VARY MORE, given 10 %: the least expected outcome. My reason for VARY LESS was wrong. The left borrows few layers (8 of 376), and smaller median radii (Part 91) do not narrow the cells' spread.
  - **Said plainly:** the reading sits 0.014 over its line (7.04 against 6.32, 1.114), and on the counted cells it is under it (1.09).
- (c1) NOT IN MOST LAYERS, about 70 %: YES. (c2) NOT IN MOST LAYERS, 55 %: YES. Layer 4's offset (1.41) is still the largest median difference, as foreseen.

**What it says.**
- **The two sides' cells, as the model builds them, are the same size.** The mean reach differs by 1 %, each layer's reach by 3 to 5 %, and no reach's distribution differs by the 0.20 line.
- **They split the reach differently.** The left's discs are smaller in layers 2 to 4 (radius 0.92, 0.89 and 0.81 of the right's) and sit farther out in layers 2 and 4:
  - layer 4: offset 1.41 times the right's, radius 0.81;
  - layer 2: offset 1.11, radius 0.92;
  - layer 1 runs the other way (offset 0.85, radius 1.03).
  - The five parts whose distributions differ are among these: layer 1's offset, layer 2's radius, layer 3's radius, and layer 4's offset and radius. The reach, their sum, barely moves.
- **The left varies as much as the right, or slightly more, yet its variation lifts theta\* less.**
  - Part 109 measured the lift that removing the variation takes away: 6.0 on the right, 4.0 on the left.
  - Here the left's spread in size is 11 % wider (9 % on the counted cells).
  - So the amount of variation in the cells' size does not set the lift. This agrees with Part 115: the same right cells lift theta\* 6.0 at their own placement and 12.0 at the left's, so which cells sit nearest the loom matters.
- **So no per-cell summary measured here carries the sides' difference.** Size does not; spread does not, or runs the other way; the borrowed layers are too few (8 and 3). The lopsidedness differs at the medians, but its distributions do not cross the line.

**What follows, as registered, and where this falls.**
- Part 118 fixed a consequence for VARY LESS, for SMALLER, and for ALIKE in both. **It fixed none for VARY MORE**, and this result is ALIKE in size with VARY MORE (marginally, and ALIKE on the counted cells).
- Of the three, the nearest is "ALIKE in both": the shuffle round, which keeps each side's cells and shuffles them among their own slots.
- **Written after the read, a suggestion only:** that round, or 2c in the form "the left cells with the right's split of reach into offset and radius". 2c's own condition, "only if 2b points at one arm or one measure", is not met by the readings. The reported parts point at a measure, the split between offset and radius, not at one arm. Part 105 already found the median split does not carry it, so a 2c would have to exchange the deviations about the medians.

**What it would not say.**
- Anything about theta\*: no loom was run. That the variation's amount does not set the lift rests on Part 109's two runs set beside this check, not on a run of its own.
- Whether the split's difference is the fly's or the reconstruction's (round 5). Nor whether the calibration's degrees a column carries any of it: Part 111 read the column spacing ALIKE, which bounds it, but this check did not test it.
- The cells' inhibitory fields (both sides use the right's median field, as in Parts 89 to 115).

## Part 120. PVLP011 IN PLACE OF ACHE'S SIZE INHIBITION `V_i1`, REGISTERED (2026-12-05; before its code and before any run)

**RENUMBERED AT THE MERGE, said plainly.** Parts 120, 121 and 122 were registered, coded, run and read as "Part 110", "Part 111" and "Part 112" (commits `bdcf61ab3`, `69b5377b1`, `934be1523`, `85d58e4ff`) on a line that did not yet have the other chat's Parts 110 to 119 (the placements, the second lattice calibration, the placements exchanged, the right eye under R0 and the two sides' per-cell geometry); at the publish merge of 2026-12-06 those keep their numbers and these take the next ones. (They were first renumbered 117 to 119 at that merge, then 120 to 122 when the other line's Parts 116 to 119 arrived before the ship; the same day, said plainly.) Only the headings and the cross-references in this note and the backlog are renumbered. **The code keeps the number it was registered under:** `PVLP110`, `popTerm110`, `pvlpGain110`, `gfWithPvlp011`, the take tool's `--pvlp011` and its `PART 110` lines, and the selfcheck's section (renumbered 42 there, since sections 38 to 41 were taken). **So does the run file** `brain/lplc2PopulationGfPvlp011.json`, committed unread: its `registered` field says "Part 110". The text below is as registered and read, with the numbers changed.

Keith, 2026-12-05: "Bomber parts-based trigger first, then the PVLP011 model round" (the round named at the end of `brain/FLY_VISUAL_INPUTS_WIP.md` FOLLOW-UP 3).

**WHY.** FOLLOW-UP 3 found PVLP011: two GABAergic cells, each contacting every LPLC2 cell on its side, ALL at LPLC2's axon terminals (in the central brain, beside the Giant Fiber), driven in part by LPLC2 itself. Ache's `V_i1` is a fitted sigmoid of the disc's angle, tonic, with no source cell. Does an inhibition with PVLP011's shape -- driven by the LPLC2 population and acting on LPLC2's output -- do `V_i1`'s job in the coupled Giant Fiber, as well or better?

**SEEN BEFORE THIS WAS WRITTEN:** Part 97's result (its four coupled peaks, mean |error| 4.3 ms against the fly), and, for this round, that Part 102's committed right grid (`brain/lplc2PopulationGfGridSigmoidRight.json`) keeps the population's traces at Ache's position (azimuth 50, elevation 11), with Part 97's scale and four peak times, equal to the bit. Nothing else of this round's arithmetic has been computed.

**THE BASE (fixed now): Part 97's coupling** -- the right per-cell population at Ache's position, von Reyn's saturating LC4 (Part 96's sigmoid and s_v), the population's term delayed by d1 (19 ms), Ache's other components and weights -- **from Part 102's committed traces at (50, 11)**. A check before anything is read: the base's four peak times must equal Part 97's committed `rows` exactly; if not, the round STOPS and says so.

**THE ONE CHANGE (fixed now), "DIV": `W_i1 V_i1` is removed, and the population's term is divided by PVLP011's inhibition at LPLC2's terminals:**
- L_eff(t) = L(t) / (1 + b L(t)), with L(t) the population's term (s P, delayed by d1) as it stands; V_GF = W_LPLC2 L_eff + W_LC4 V_LC4 + W_i2 V_i2, smoothed by Ache's rule.
- **Divisive, because PVLP011 acts presynaptically on LPLC2's terminals** (shunting at the output, not a separate input to the Giant Fiber), and its drive is the LPLC2 population's own activity (the term it divides; the LC17 drive that makes up 45 % of PVLP011's input is not modelled -- said here, not hidden).
- **b by one principle, not fitted to any peak: THE SAME INHIBITION BUDGET AS `V_i1`.** On the r/v 40 ms run, at the population term's largest value L_pk, the divisive term removes exactly the largest inhibition `W_i1 V_i1` gives over that run, in the term's units: L_pk - L_pk / (1 + b L_pk) = max(-W_i1 V_i1) / W_LPLC2, so b = D / (L_pk (L_pk - D)) with D that quotient.

**REPORTED BESIDE IT (no reading):** "NONE", `W_i1 V_i1` removed with nothing in its place (what `V_i1` does here at all); "SUB", the linear subtractive form at the same budget (-a L with a = D / L_pk) -- which is exactly a smaller LPLC2 weight, W_LPLC2 (1 - a), and is reported as that; Part 77's fastest-loom reading for each.

**THE READINGS (fixed now), on DIV's four peaks against the fly (`brain/ache2019Fig4b.json`, as Part 97):**
1. Part 57's: AS THE FLY / IN PART / NOT AS THE FLY.
2. Part 57's CLOSER: DIV's mean |error| against Ache's model's.
3. **NEW: "PVLP011 DOES V_i1'S JOB AS WELL OR BETTER"** if DIV's mean |error| against the fly is at most the base's (Part 97's, recomputed in the same run); **"IT DOES NOT"** otherwise. The numbers beside it, both in ms.

**EXPECTATIONS.**
- Reading 3: IT DOES NOT about 60 % (the base already fits within about 4 ms; any change to a late, size-driven term moves the slow looms most, and the divisive form flattens the term's peak).
- Reading 1: AS THE FLY about 50 %, IN PART about 45 %.
- Reading 2: CLOSER about 70 % (Part 97's base was).
- NONE: `V_i1` moves the peaks by less than 3 ms at every r/v, about 60 %.

**What it would not say.** That PVLP011 is `V_i1` (a fit of peak times cannot); PVLP011's strength (its budget is borrowed from `V_i1`); anything about LC17's drive or the left side. Nothing in the default model changes.

**The code, after this is committed.** `lplc2Population.gfWithPvlp011` and `pvlpGain110` (gated in `brain/lplc2Population-selfcheck.mjs`); `tools/ship/takeLplc2Population.mjs --gf --per-cell --pvlp011 [--write | --read]` writes `brain/lplc2PopulationGfPvlp011.json` once, committed unread, then read once.

## Part 121. PVLP011 IN PLACE OF `V_i1`, RESULT OF PART 120 (2026-12-05; `brain/lplc2PopulationGfPvlp011.json`, run once, committed unread at `ad4e768bd`, then read ONCE): **AS THE FLY**, **CLOSER**, and by the rule **PVLP011 DOES V_i1'S JOB AS WELL OR BETTER** (3.8 ms against 4.3) -- but **WITH NO INHIBITION AT ALL THE FIT IS BETTER STILL (2.8 ms)**, so the job it does is not one the peak times need

**The check before writing held:** Part 102's grid at (50, 11) is Part 97's (sigmoid, s_v, scale, delay), and the base's four peaks equal Part 97's committed ones exactly.

**The gain, by the budget principle:** the largest -W_i1 V_i1 of the r/v 40 ms run is 1.067 mV; D = 0.736 in the term's units at L_pk 1.700; **DIV's b = 0.449**; SUB's a = 0.433 (W_LPLC2 x 0.567).

| r/v | DIV | BASE (Part 97) | SUB | NONE | V_i1's shift (BASE - NONE) | Ache's model | THE FLY | margin |
|---|---|---|---|---|---|---|---|---|
| 10 ms | -0.3 | -1.3 | -0.3 | -1.3 | 0.0 | -2.3 | -2.0 | 6.0 |
| 20 ms | -19.6 | -22.6 | -20.6 | -22.6 | 0.0 | -29.6 | -17.8 | 6.0 |
| 40 ms | -63.2 | -70.2 | -66.2 | -67.2 | -3.0 | -81.2 | -64.1 | 13.8 |
| 80 ms | -152.4 | -168.4 | -160.4 | -160.4 | -8.0 | -183.4 | -163.0 | 33.6 |

(ms before contact.) **Mean |error| against the fly: DIV 3.8, BASE 4.3, SUB 2.3, NONE 2.8, Ache's model 12.4.** All four forms are AS THE FLY, and all four bring the fastest loom within its margin.

**THE READINGS, BY THE RULES FIXED FIRST:**
1. **AS THE FLY** (every r/v within its margin).
2. **CLOSER TO THE FLY THAN ACHE'S MODEL** (3.8 against 12.4).
3. **PVLP011 DOES V_i1'S JOB AS WELL OR BETTER** (3.8 against the base's 4.3).

**Expectations against the printed numbers:** reading 3 "IT DOES NOT" (60) -- **missed**. Reading 1 AS THE FLY (50) -- hit. Reading 2 CLOSER (70) -- hit. "V_i1 moves the peaks by less than 3 ms at every r/v" (60) -- **missed**: it moves r/v 40 by 3.0 ms and r/v 80 by 8.0 ms, both EARLIER.

**What it says, plainly:**
- **Reading 3 passes on a weak bar.** On this coupling `V_i1` makes the fit WORSE: taking it out with nothing in its place (NONE) brings the mean error from 4.3 to 2.8 ms, because `V_i1` pulls the slow looms' peaks early (by 8 ms at r/v 80), away from the fly. So "as well as `V_i1`" is not hard to meet, and DIV (3.8) is worse than doing nothing.
- **The best of the four is the plainest:** SUB, which is exactly a smaller LPLC2 weight (x 0.567), at 2.3 ms. A divisive PVLP011 is not needed to fit the peak times; a smaller excitatory weight does it better, with no new mechanism.
- **What DIV does that SUB does not:** dividing flattens the population's term at its top, so DIV moves the slow looms' peaks later than SUB does by less (r/v 80: -152.4 against -160.4), past the fly. A saturating inhibition is the wrong shape for these four peak times.
- **So the peak times cannot tell PVLP011 apart from a weight.** They do not ask for a size-tuned inhibition at all once the population carries the size term: the population's own recruitment already gives the slow looms' timing. Whether PVLP011 matters must be asked of something else -- the GF's response AMPLITUDE across sizes (`V_i1` was fitted to the tonic hyperpolarisation of a large disc, not to peak times), or LC17's share of its drive.

**What it does not say.** That PVLP011 is or is not `V_i1`; PVLP011's real strength (its budget was borrowed). The default model is unchanged.

## Part 122. DIVISIVE PVLP011 OR A SMALLER WEIGHT: DISCS THAT POP ON, REGISTERED (2026-12-06; backlog `fly-pvlp011-or-weight`; before its code, before the figure is read and before any run)

Keith, 2026-12-05: "yes, register 1 and 2, and 3, 4, and 5, after the three rounds"; this is the second.

**WHY.** Part 121 found that the four looming peak times cannot tell PVLP011's divisive form (DIV, b 0.449) from a smaller LPLC2 weight (SUB, W_LPLC2 x 0.567): SUB fits them better (2.3 ms against 3.8) and NONE (no inhibition) fits them better than the base. A stimulus where the two forms part is needed. They part where the population's term L takes very different heights: DIV divides L by (1 + b L), so it takes a large share off a large L and almost nothing off a small one; SUB takes the same share (0.433) off every L. **Discs that appear at once at a fixed size** (Ache 2019's "pop-on", Figure S3B) drive the population by size alone: small discs give a small L, large discs a large one. And Ache measured the fly's Giant Fiber on them, with LPLC2 silenced as well as in control: "LPLC2 silencing reduces it above 20 degrees" (this note's line 71).

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 111, and line 71's summary of Figure S3B (about 1.3 mV at 5 degrees to 5 mV at 90 in control; LC4 silencing abolishes the pop-on almost completely). **Not seen:** the figure's points, read off it; any model run on a pop-on disc.

**THE FLY'S NUMBERS (fixed now, read before the model is run):** Ache 2019 Figure S3B, the control series and the LPLC2-silenced series, the Giant Fiber's peak depolarisation at each disc size, **read off the figure by Part 57's method** (the axes' tick marks fitted, each marker's centre read, the reading's residual reported) into `brain/ache2019FigS3B.json`, with the supplement's sha256, committed before any model run. **LPLC2's share** at each size is control less LPLC2-silenced. If the supplement cannot be obtained here, the figure is read on the rig and this round waits; no number is typed from memory or from line 71's rounding.

**THE MODEL (fixed now): Part 121's three forms, unchanged** -- DIV (b 0.449), SUB (W_LPLC2 x 0.567) and BASE (Part 97, with `V_i1`) -- at Ache's position (azimuth 50, elevation 11), on the right per-cell population, with von Reyn's saturating LC4 and Ache's other components and weights. The stimulus: a dark disc centred on the position, appearing at t = 0 at each size of Figure S3B and held for 200 ms; each form's Giant Fiber peak over the run, and its LPLC2 share (the peak less the same form's peak with W_LPLC2 = 0, "LPLC2 silenced" in the model as in the fly). Nothing is refitted: b, a, the weights and the delays are Part 121's.

**THE READINGS (fixed now):**
1. **DO THE FORMS PART?** On the LPLC2 share at the sizes of S3B, DIV and SUB **PART** if their shares differ by at least 0.3 mV at one size or more, or the size at which the share first passes half its largest value differs by at least one of S3B's size steps; else **THEY DO NOT PART ON POP-ON DISCS**. This reading needs no fly number and is read first.
2. **WHICH IS NEARER THE FLY?** Only if reading 1 is PART: the mean |error| of each form's LPLC2 share against the fly's, over S3B's sizes. **DIV NEARER** or **SUB NEARER** if one is lower by at least 0.2 mV; else **NEITHER IS NEARER**.
3. **Reported beside them (no reading):** each form's control peak against the fly's control series; BASE's share; NONE's (no inhibition).

**EXPECTATIONS.**
- Reading 1: PART about 65 % (L's range over pop-on sizes is wide, and DIV takes most off the top).
- Reading 2, given PART: SUB NEARER about 40 %, DIV NEARER about 35 %, NEITHER about 25 %.
- The model's control peaks within 1 mV of the fly's at every size: about 25 % (Ache's pop-on fit was to its own model, not this population).

**What it would not say.** That PVLP011 is the inhibition (a fit of one figure cannot); anything of LC17's drive; anything of the left side. DIV NEARER would say a divisive form at LPLC2's output fits the pop-on series better than a smaller weight does; SUB NEARER that the pop-on series, too, asks for no divisive inhibition. Nothing in the default model changes.

**The code, after this is committed and the figure is read:** a pop-on stimulus for the per-cell population (`lplc2Population.popOnRun`) and the three forms' peaks and shares (gated in `brain/lplc2Population-selfcheck.mjs`); `tools/ship/takeLplc2Population.mjs --gf --per-cell --pop-on [--write | --read]` writes `brain/lplc2PopulationGfPopOn.json` once, committed unread, then read once.

## Part 123. WHICH CELLS SIT WHERE: EACH SIDE'S CELLS SHUFFLED AMONG ITS OWN SLOTS, REGISTERED (2026-12-07; before its code and before any run)

Keith, 2026-12-07: "go ahead with 2d" (`docs/HANDOFF-2026-12-01.md`, suggested round 2d). The handoff asked that this registration fix the number of seeds, the line, and what follows if the shuffled sides close the gap.

**THE QUESTION.**
- Part 115 put the sides' difference in the cells: wherever they sit, the right's cells give a theta\* 10 to 12 degrees above the left's.
- Part 119 found that no per-cell summary carries it: the two sides' cells are alike in size, and the left's vary as much or more.
- Part 115 also found that the variation's lift depends on where the cells sit: the same right cells lift theta\* 6.0 at their own placement and 12.0 at the left's.
- **So: does a side's theta\* depend on which of its cells sits in which slot?** And is the sides' gap a property of each side's SET of cells, or of how its cells happen to be arranged about the loom?

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 122. In particular, Part 115's table at fraction 1 (Ache's position):
  - the sides' own: right 47.15 (Part 86), left 38.49 (Part 91), so **the gap at Ache's position is 8.66** (the five-position medians' 7.97 is not this round's line);
  - the right's cells at the left's placement 40.46; the left's cells at the right's placement 36.53;
  - the median cells: right 39.07, left 37.19.
- **Checked for this design, said plainly:**
  - Counts only: at Ache's position the right counts 83 cells (7 within 15 degrees of the loom, 26 within 30, 51 within 45), the left 86 (9, 25, 52). Every counted cell has its own geometry; body ids are whole numbers.
  - The time: one position of one side, four looms, about 3 minutes (the r/v 10 ms loom 21 s).
  - In timing it, this round's route ran the RIGHT's OWN arrangement at Ache's position for r/v 10 ms only. Its peak time (-20.30 ms) IS Part 86's committed value, bit for bit. Nothing else of any shuffled or own run was computed.
- **Not seen:** any shuffled run.

**THE SHUFFLE (fixed now).**
- **The slots:** each side's counted cells at Ache's position, placed exactly as Parts 85 and 89 at fraction 1:
  - the right about the slerp from Part 50's centre to azimuth 50, elevation 11;
  - the left about the slerp from Part 52's centre to azimuth -50, elevation 11.
  - Each slot keeps its own place (its x, y and distance from the loom), so the placement, the counted set and Part 68's field are unchanged.
- **The cells:** the same side's counted cells, each with its own arms by Part 70's rule (Part 66's geometry on the right, Part 91's on the left). No mirroring: no cell changes side.
- **A shuffle:** the slots sorted by body id, ascending; the same list shuffled by Fisher-Yates with Part 82's generator, mulberry32. Slot i then holds the shuffled list's cell i.
  - The Fisher-Yates step: for i from n - 1 down to 1, j = floor(u (i + 1)) with u the generator's next number, and the two entries exchanged.
  - Every counted cell is used exactly once: the multiset of cells in the run is the side's own, and only which cell sits where changes.
- **THE SEEDS: 1 to 10, on each side** (twenty shuffled runs). The handoff asked for a few seeds; ten fit the time (about 35 minutes, both sides in parallel).
- **THE IDENTITY CHECK, before any seed is run:**
  - The identity arrangement (each slot its own cell), run through this round's route, must give Part 86's (right) and Part 91's (left) fraction-1 peak times exactly: the population's four, and the four coupled ones.
  - If it does not, the tool writes nothing and says so; the round STOPS.
- **THE LIKE-FOR-LIKE CHECK, at the read:** each run's counted must be Part 86's (83) or Part 91's (86), and every seed's arrangement must be a permutation of its side's counted cells.
- The coupling is Part 59's (the delayed term, Ache's linear LC4), and the looms are Part 42's four, as Parts 86 and 91.

**THE READINGS (fixed now), on the populations' own theta\* at Ache's position (as Parts 108 and 115).**
- own_R and own_L are the sides' own, computed at the read from Parts 86 and 91's files (47.15 and 38.49 as seen). **G = own_R - own_L** (8.66 as seen).
  - **Said plainly, written before any run:** 8.66 is the difference of the two rounded values. Unrounded it is 8.65; a smoke test of the read on fabricated files printed it. The lines are computed from the files, so G / 2 is 4.33 and G / 4 2.16.
- For each side, the ten seeds' theta\*: their median m and their range r (largest less smallest).
- **(I) DOES IT MATTER WHICH CELLS SIT WHERE?**
  - **"WHICH CELLS SIT WHERE MATTERS"** iff on at least one side the seeds' range is at least half of G (r >= G / 2).
  - **"IT HARDLY MATTERS"** iff on both sides the range is under a quarter of G (r < G / 4).
  - Otherwise **"IT MATTERS A LITTLE"**.
- **(II) DOES THE SHUFFLE CLOSE THE GAP?** G' = m_R - m_L, the seeds' medians.
  - **"THE SHUFFLE CLOSES THE GAP"** iff G' <= G / 4, a reversed gap included.
  - **"THE GAP STAYS"** iff G' >= 3 G / 4, a wider gap included.
  - Otherwise **"THE SHUFFLE NARROWS THE GAP"**.
  - These are Part 108's quarter and three-quarter lines.

**ALSO REPORTED (no reading):**
- each seed's theta\* and coupled theta\* (Ache's linear LC4), and how many cells it left in their own slot;
- each side's own theta\* placed among its seeds (how many seeds lie above it and how many below);
- m_R - own_R and m_L - own_L, each side's move under the shuffle;
- the overlap: of the 100 pairs of a right seed and a left seed, how many have the right's theta\* at or below the left's;
- **which cells sit nearest:** for each arrangement (the own and the ten seeds), the median of Part 118's mean reach over the counted cells within 30 degrees of the loom (26 cells on the right, 25 on the left), and Spearman's rho between it and theta\* over a side's eleven arrangements.

**WHAT FOLLOWS (fixed now).**
- **CLOSES:**
  - At Ache's position, the sides' difference is in which of their cells sit where, not in the sides' sets of cells.
  - Part 115's "the cells carry it" becomes "the cells' arrangement carries it".
  - Round 5's question (is the left's set of cells the reconstruction?) loses its point at this position.
  - The next round asks which slots matter, starting from the near cells' reach reported here.
- **NARROWS:**
  - Both the set and the arrangement carry part. The arrangement's share is 1 - G'/G.
  - The next round takes the set's share as Part 119 suggested: 2c in the form "the left cells with the right's split of reach into offset and radius", the deviations exchanged about the medians.
- **STAYS:**
  - Each side's set of cells carries the gap however it is arranged: the difference is in what the cells are, which Part 119's summaries did not catch.
  - The next rounds are that 2c and round 5.
- **(I) MATTERS:** a comparison of two populations at one loom position carries an arrangement spread of that size. Later rounds that compare at one position give it as their noise floor, and the five-position median stays the measure, as since Part 85.

**EXPECTATIONS (written first).**
- **(I):** at a single position, theta\* already moves 9 degrees between Part 86's positions (53.34 to 44.58), and the right's cells at the left's placement gave 40.46 at fraction 1 against 50.84 at fraction 0.75. Moving the loom changes which cells sit near it, as a shuffle does.
  - MATTERS about 65 %;
  - A LITTLE 25 %;
  - HARDLY 10 %.
- **(II):** Part 115 found the right's cells above the left's at all 10 position-and-placement pairs. But at fraction 1 the right's cells at the left's placement came within 1.97 of the left's own.
  - STAYS about 45 %;
  - NARROWS 40 %;
  - CLOSES 15 %.

**What it would not say.**
- Anything about the five-position medians: only Ache's position is run.
- Which slot or which cell matters: the near cells' reach is reported, not read.
- Whether the arrangement is the fly's or the reconstruction's. The slots are the cells' own measured positions; only the pairing of shape to slot is shuffled.
- Anything against the fly: the readings are the populations' own theta\*.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --shuffled [--side L] [--write | --read]` writes `brain/lplc2PopulationShuffledRight.json` and `...ShuffledLeft.json`, each once; they are committed unread together and read once, both sides at once. Gated in `brain/lplc2Population-selfcheck.mjs`, section 43.

## Part 124. WHICH CELLS SIT WHERE, RESULT OF PART 123 (2026-12-07; `brain/lplc2PopulationShuffledRight.json` and `...ShuffledLeft.json`, run once each, committed unread together at `c46c04e8e`, then read ONCE, both sides at once): **WHICH CELLS SIT WHERE MATTERS** and **THE SHUFFLE NARROWS THE GAP** -- each side's seeds spread 11 to 12 degrees, more than the gap itself, and shuffled the gap is 3.87, 0.45 of what it is

**Before the read:**
- The code was sabotaged: U1 to U72, 72 mutants, 71 red by name and 1 declared equivalent (U17: with the lengths equal and every cell one of the ids, a repeated cell leaves an id out, and the closing size check refuses it). On the first pass U70, a read before the left's run, read 0 red: the only fixture has neither file, so the right's refusal came first. The read's two-file check is now held by its block's source, and U70 run again: red.
- **Seen before the commit, said plainly:** that both runs exited 0, that each file says `identity.reproduces: true`, and that each holds ten seeds. Nothing else.
- The right ran 32 minutes and the left 33, in parallel.

**THE IDENTITY CHECK:** the identity arrangement reproduced Part 86's (right) and Part 91's (left) fraction-1 peak times exactly, the population's four and the coupled four. **THE LIKE-FOR-LIKE CHECK:** the counted are Parts 86 and 91's in every run (83 and 86), and every seed is an arrangement of its side's counted cells.

**THE READINGS, as printed:** G = 8.65 (right 47.15, left 38.49); half 4.33, a quarter 2.16, three quarters 6.49. (I) **WHICH CELLS SIT WHERE MATTERS**; (II) **THE SHUFFLE NARROWS THE GAP**.

| seed | right theta\* | right coupled | right fixed | right near reach | left theta\* | left coupled | left fixed | left near reach |
|---|---|---|---|---|---|---|---|---|
| own | **47.15** | | 83 | 24.53 | **38.49** | | 86 | 23.70 |
| 1 | 40.87 | 39.39 | 1 | 24.49 | 38.59 | 39.47 | 2 | 23.63 |
| 2 | 42.84 | 41.51 | 1 | 23.25 | 39.03 | 37.61 | 3 | 23.17 |
| 3 | 36.43 | 37.47 | 0 | 23.14 | 45.06 | 41.56 | 1 | 23.17 |
| 4 | 45.01 | 43.76 | 2 | 23.09 | 42.65 | 41.65 | 2 | 23.17 |
| 5 | 45.06 | 41.56 | 0 | 23.65 | 33.21 | 33.85 | 3 | 22.08 |
| 6 | 47.36 | 45.51 | 2 | 23.48 | 42.31 | 41.08 | 2 | 21.84 |
| 7 | 41.56 | 39.94 | 0 | 23.16 | 36.87 | 35.69 | 0 | 22.36 |
| 8 | 47.37 | 45.63 | 3 | 22.71 | 40.64 | 39.08 | 1 | 23.93 |
| 9 | 40.76 | 39.21 | 1 | 23.48 | 39.07 | 37.70 | 1 | 23.29 |
| 10 | 44.61 | 43.38 | 1 | 22.48 | 41.66 | 39.71 | 1 | 23.25 |
| **the seeds** | median **43.72**, range **10.94** | | | | median **39.85**, range **11.85** | | | |

("fixed" is the cells a seed left in their own slot; "near reach" is the median of Part 118's mean reach over the counted cells within 30 degrees of the loom, 26 on the right and 25 on the left. The own arrangement's coupled theta\* is Parts 86 and 91's.)

- **(I):** both ranges are well over half of G (10.94 and 11.85 against 4.33). Both are over G itself.
- **(II):** G' = 43.72 - 39.85 = **3.87**, 0.45 of G: 1.71 above the CLOSES line and 2.62 below the STAYS line.

**Reported (no reading):**
- **Each side's own among its seeds:** the right's own (47.15) has 2 seeds above it and 8 below; the left's own (38.49) has 8 above and 2 below. The two own arrangements sit at OPPOSITE ends of their sides' seeds: the right's near the top, the left's near the bottom.
- **Each side's move under the shuffle:** the right -3.42 (median less own), the left +1.36.
- **The overlap:** 25 of the 100 pairs of a right seed and a left seed have the right's theta\* at or below the left's.
- **Which cells sit nearest:** Spearman's rho between the near cells' reach and theta\*, over a side's eleven arrangements, is -0.02 on the right and -0.02 on the left. The right's own arrangement has the largest near reach of its eleven (24.53), and the left's own the second largest of its (23.70, below seed 8's 23.93); neither says where its theta\* falls.
- The coupled theta\* (Ache's linear LC4) follows the population's seed by seed: on the right from 37.47 to 45.63, on the left from 33.85 to 41.65.

**Against the expectations (written first):**
- (I) MATTERS, about 65 %: YES. Its size was not expected: each side's range is larger than the gap between the sides.
- (II) NARROWS, about 40 %: YES. STAYS (45 %) was the expected one. Part 115's "the right's cells above the left's at all 10 pairs" did not carry over to arrangements: a quarter of the pairs here reverse.

**What it says.**
- **At Ache's position, theta\* depends on which of a side's cells sits in which slot, by as much as 11 to 12 degrees**, with the cells, the slots, the field and the count unchanged.
- **About half of the gap at Ache's position is the two own arrangements, and about half the sets of cells.** The arrangement's share is 1 - G'/G = 0.55. The right's own arrangement is one of its favourable ones and the left's one of its unfavourable ones; shuffled, each moves toward its seeds' middle (-3.42 and +1.36), and the gap falls from 8.65 to 3.87. The right's seeds still sit above the left's in 75 of 100 pairs, which is the set's share.
- **The size of the cells nearest the loom does not say which arrangements are favourable** (rho -0.02 on both sides). Whatever an arrangement does to theta\*, the near cells' median reach does not measure it.

**Said plainly.**
- Ten seeds a side. The medians carry an uncertainty Part 123 did not fix a measure for, and with ranges of 11 to 12 degrees it is not small. G' sits 1.71 from one line and 2.62 from the other.
- The share 0.55 is a ratio of two numbers each with that uncertainty; it is reported as Part 123 defined it, not as a measurement to two places.

**What follows, as registered (Part 123).**
- **NARROWS:** both the set and the arrangement carry part; the arrangement's share is 0.55. **The next round takes the set's share as Part 119 suggested: 2c in the form "the left cells with the right's split of reach into offset and radius", the deviations exchanged about the medians.**
- **(I) MATTERS:** a comparison of two populations at one loom position carries an arrangement spread of this size, 11 to 12 degrees. Later rounds that compare at one position give it as their noise floor, and the five-position median stays the measure, as since Part 85.
- **Written after the read, a note for 2c's registration only:** a 2c run at Ache's position alone would compare inside a spread wider than the gap. Its registration should say how it meets that: the five positions, or the shuffle's seeds.

**What it would not say.**
- Anything about the five-position medians: only Ache's position was run.
- Which slot or which cell matters: the near cells' reach was reported, and it does not track theta\*.
- Whether the arrangement is the fly's or the reconstruction's. The slots are the cells' own measured positions; only the pairing of shape to slot was shuffled.
- Anything against the fly: the readings are the populations' own theta\*.

## Part 125. WHICH PART OF THE CELLS' VARIATION: THE DEVIATIONS EXCHANGED, OFFSETS APART FROM RADII, REGISTERED (2026-12-07; before its code and before any run)

Keith, 2026-12-07: "ok, then go ahead with 2c after 2d." Part 124 read NARROWS, and its registered consequence is this round, in Part 119's form: "the left cells with the right's split of reach into offset and radius", the deviations exchanged about the medians.

**THE QUESTION.**
- Part 115: the cells carry the sides' difference, not the placement. The left's cells at the right's placement give 36.87 (five-position median); the right's at the left's give 50.84.
- Part 105: the sides' per-arm MEDIAN shapes do not carry it (the right with the left's medians moved 0.98 down; the left with the right's moved 0.47 away).
- Part 119: the two sides' cells are the same size, but split each layer's reach differently between the disc's offset and its radius.
- Part 124: at one position, about half the gap is how a side's cells are arranged, and half is the set of cells.
- **So: is the difference in each cell's DEVIATION from its side's median, and if so in the offsets' deviations, the radii's, or both together?**

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 124, in particular Part 105's and Part 115's tables, and the five-position populations' own theta\* (Parts 86 and 91): right 47.15, left 39.18, **a gap of 7.97**.
- Part 114's pairing: 88 pairs, and the 5 left cells left over (520764, 22557, 33303, 29702 and 25136), each nearest one right cell.
- **Not seen:** any exchanged deviation, any value it would take to 0, any run.

**THE PAIRING (fixed now): Part 114's, from Part 110's.** The left's cells mirrored into the right eye and paired one to one with the right's by least total great-circle distance (the Hungarian method on Part 48's run). Each right cell's partner is its paired left cell. Each left cell's partner is its paired right cell; each of the 5 left over takes the right cell nearest it (great-circle, mirrored), as Part 114's (B) filled its slots.

**THE EXCHANGE (fixed now), arm by arm in each side's own frame, as Part 103's.**
- A cell keeps its place, its counted status, Part 68's field and its own layer on each arm (Part 70's rule). Its side's per-arm medians are Part 103's (Part 66's on the right, Part 91's on the left). Its partner's arms and its partner's side's medians are mirrored into its frame by exchanging +x and -x.
- **The partner's deviation** on arm a is its own value less its side's median on that arm.
- **Three variants, on each side:**
  - **(O) the offsets:** offset = the cell's side's median offset + the partner's offset deviation; the radius is the cell's own.
  - **(R) the radii:** radius = the cell's side's median radius + the partner's radius deviation (radii as sqrt(2) x RMS, as Part 103); the offset is the cell's own.
  - **(B) both:** both. This is the cell's own median shape with its partner's deviations.
- A value under 0 is taken as 0, and counted per variant.
- With a cell as its own partner, every variant gives the cell's own arms. The gate checks this.
- Everything else as Parts 85 and 89: each side's own placement, its five positions from the calibrated centre to Ache's position (mirrored on the left), Part 59's coupling and Part 42's four looms. **The populations' own theta\*** are read.
- **THE LIKE-FOR-LIKE CHECK, before the readings:** every run's counted must be Part 86's (right) or Part 91's (left) at every position, and the pairing must be Part 114's. If not: **"NOT LIKE FOR LIKE"** and no reading.

**THE MEASURE: the five positions.** Part 124 found that at one position a side's theta\* moves 11 to 12 degrees with only which cell sits where, more than the gap. So this round reads the median over the five positions, as Parts 85 to 115 did, and makes no reading at one position.

**THE READINGS (fixed now).** M_R 47.15 and M_L 39.18 are the sides' own, computed at the read from Parts 86 and 91's files; the gap G = M_R - M_L (7.97 as seen). For a variant V, M_R^V is the median over the five positions of the right's theta\* under V, and M_L^V the left's. down_V = M_R - M_R^V; up_V = M_L^V - M_L.
- **Part 103's lines, for each variant:** it carries the difference iff down_V >= G / 2 AND up_V >= G / 2 (3.99 as seen); it does not iff down_V < G / 4 AND up_V < G / 4 (1.99 as seen), a move away included; otherwise in part.
  - **(I), on (B):** **"THE DEVIATIONS CARRY THE DIFFERENCE"**, **"THEY DO NOT"**, or **"IN PART"**.
  - **(II), on (O):** **"THE OFFSETS' DEVIATIONS CARRY THE DIFFERENCE"**, **"THEY DO NOT"**, or **"IN PART"**.
  - **(III), on (R):** **"THE RADII'S DEVIATIONS CARRY THE DIFFERENCE"**, **"THEY DO NOT"**, or **"IN PART"**.
- **Said plainly, written before any run:** 3.99 and 1.99 are Part 105's halves of the rounded 7.97. Unrounded, G is 7.969, so G / 2 is 3.985 (it prints 3.98) and G / 4 1.992; a smoke test of the read on fabricated files printed them. The lines are computed from the files.
- **(IV) WHICH PART**, with s_V = (down_V + up_V) / 2, a variant's mean move toward the other side:
  - if (I) reads THEY DO NOT: **"NO PART: THE DEVIATIONS DO NOT CARRY IT"**;
  - else **"THE OFFSETS"** iff s_O >= 3/4 s_B AND s_R <= 1/4 s_B;
  - else **"THE RADII"** iff s_R >= 3/4 s_B AND s_O <= 1/4 s_B;
  - else **"BOTH PARTS"**.

**ALSO REPORTED (no reading):**
- each variant's theta\* at each position beside its side's own; the coupled theta\* (Ache's linear LC4);
- the values taken to 0, per variant and side;
- the interaction s_B - s_O - s_R (0 if the two parts add);
- on the left, how many of the 5 filled partners' cells are counted at each position.

**WHAT FOLLOWS (fixed now).**
- **(IV) THE OFFSETS or THE RADII:** the difference is in that part's per-cell deviations. The next round takes that part arm by arm (2c's other form: which layer), on the five positions.
- **(IV) BOTH PARTS:** the deviations carry it, and not one part of them alone. No further split of the per-cell shape is left to exchange in the model. Round 5 (`fly-left-reconstruction-check`) asks whether the left's deviations are the reconstruction's.
- **(I) IN PART or THEY DO NOT:** the cells carry the difference as wholes (Part 115), but neither their medians (Part 105) nor their deviations do alone. It lies in how a cell's median shape and its own deviation combine. Round 5 is next, for the same reason.

**EXPECTATIONS (written first).**
- **(I):** if a cell's shape were its median plus its deviation, with no interaction, Part 115 less Part 105 would put (B)'s moves near 9 (the right) and 12 (the left): it would carry. Part 124's arrangement spread, and Part 105's moves of up to 8 at single positions, say the parts do interact.
  - CARRY about 55 %;
  - IN PART 35 %;
  - THEY DO NOT 10 %.
- **(II) and (III):** Part 119's differing distributions (KS D at least 0.20) are two offsets (layers 1 and 4) and three radii (layers 2, 3 and 4). Part 64: smaller sub-fields lower theta\*.
  - (O): CARRY 20 %, IN PART 45 %, THEY DO NOT 35 %;
  - (R): CARRY 25 %, IN PART 45 %, THEY DO NOT 30 %.
- **(IV):** BOTH PARTS 50 %, THE RADII 30 %, THE OFFSETS 20 %.

**What it would not say.**
- Which arm or layer matters: all four arms are exchanged together in every variant.
- Whether the left's deviations are the fly's or the reconstruction's (round 5).
- Anything at a single position: the readings are the five-position medians.
- Anything against the fly: the readings are the populations' own theta\*.

**The code, after this commit.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --deviations [--side L] [--write | --read]` writes `brain/lplc2PopulationDeviationsRight.json` and `...DeviationsLeft.json` (the three variants at the five positions in each), each once; they are committed unread together and read once, both sides at once. About 15 position runs a side, under an hour with both sides in parallel.

## Part 126. WHICH PART OF THE CELLS' VARIATION, RESULT OF PART 125 (2026-12-07; `brain/lplc2PopulationDeviationsRight.json` and `...DeviationsLeft.json`, run once each, committed unread together at `8f328e5da`, then read ONCE, both sides at once): **THE DEVIATIONS CARRY THE DIFFERENCE**; the offsets' alone **DO NOT**; **THE RADII'S DEVIATIONS CARRY THE DIFFERENCE**; which part: **BOTH PARTS** -- the radii alone go 0.73 of the way, 0.15 below the three-quarter line

**Before the read:**
- The code was sabotaged: D1 to D57, 57 mutants, 56 red by name and 1 declared equivalent (D52, the block's own `--side` check removed: the command's general check refuses any `--side` but L without `--calibrated` first, and the block refuses `--calibrated`). The pass was run twice; the second also required each gate run to print its pass/fail line, and gave the same counts.
- **Seen before the commit, said plainly:** that both runs exited 0, and that the gate's read row, run on the two files before the commit, passed (the read exits 0 and prints the like-for-like check and the four readings, which the gate does not show). Nothing else.
- The right ran about 48 minutes and the left about 51, in parallel.

**THE LIKE-FOR-LIKE CHECK:** the counted are Parts 86 and 91's at every position in every variant, and the pairing is Part 114's.

**THE READINGS, as printed:** G = 7.97 (right 47.15, left 39.18); half 3.98, a quarter 1.99.

| variant | right down | left up | mean move s | reading |
|---|---|---|---|---|
| (B) both | **10.72** | **8.08** | 9.40 | (I) **THE DEVIATIONS CARRY THE DIFFERENCE** |
| (O) the offsets | 0.77 | -0.11 | 0.33 | (II) **THEY DO NOT** |
| (R) the radii | **8.25** | **5.54** | 6.90 | (III) **THE RADII'S DEVIATIONS CARRY THE DIFFERENCE** |

- **(IV) BOTH PARTS.** Three quarters of s_B is 7.05 and a quarter 2.35. s_O = 0.33 is under the quarter; s_R = 6.90 is under the three quarters by 0.15. So neither THE OFFSETS nor THE RADII; BOTH PARTS.
- **The interaction** s_B - s_O - s_R = **2.17**.

**Each position (theta\*; fractions 0, 0.25, 0.5, 0.75, 1 from the calibrated centre to Ache's position; the median in bold):**

| | 0 | 0.25 | 0.5 | 0.75 | 1 | median |
|---|---|---|---|---|---|---|
| right, own | 53.34 | 48.44 | 44.58 | 44.69 | 47.15 | **47.15** |
| right (O) | 46.69 | 42.55 | 45.01 | 46.38 | 49.41 | **46.38** |
| right (R) | 45.23 | 36.82 | 39.31 | 36.93 | 38.90 | **38.90** |
| right (B) | 36.29 | 39.07 | 36.69 | 36.43 | 36.38 | **36.43** |
| left, own | 42.96 | 36.58 | 39.18 | 41.06 | 38.49 | **39.18** |
| left (O) | 43.25 | 36.76 | 39.07 | 43.25 | 38.94 | **39.07** |
| left (R) | 44.62 | 44.56 | 46.83 | 44.72 | 45.57 | **44.72** |
| left (B) | 49.10 | 49.29 | 47.26 | 37.91 | 38.58 | **47.26** |

**Reported (no reading):**
- **The coupled theta\* (Ache's linear LC4):** right (O) 45.11, 41.22, 43.29, 45.16, 47.68; (R) 43.76, 37.62, 37.76, 37.65, 37.43; (B) 41.60, 37.72, 37.47, 39.39, 37.22. Left (O) 41.80, 35.50, 37.73, 41.80, 39.38; (R) 43.47, 43.34, 45.53, 43.43, 43.79; (B) 47.58, 45.56, 45.42, 45.26, 38.80. They follow the population's.
- **Values taken to 0:** the right 6 in (O) and 6 in (B), the left 1 in (O) and 1 in (B); none in (R). Only offsets went below 0.
- **The left's 5 filled partners' cells counted:** 5, 5, 4, 4, 4 at the five positions.
- **The interaction, 2.17:** the offsets' deviations move the medians almost nothing alone (0.33), but with the radii's they add 2.50 to the radii's 6.90.
- **(B) swaps the sides.** The right under (B), 36.43, is below the left's own 39.18; the left under (B), 47.26, is at the right's own 47.15. Part 115's whole cells, for comparison: the left's cells at the right's placement 36.87, the right's at the left's 50.84.
- **The left under (B) is not even across positions:** 49.10, 49.29 and 47.26 at the first three, 37.91 and 38.58 (near its own) at 0.75 and 1. The right under (B) is within 2.8 at all five.
- **The offsets alone move single positions** (the right's at fraction 0 by -6.65, at 1 by +2.26; the left's at 0.75 by +2.19), in both directions; the medians hardly move.

**Against the expectations (written first):**
- (I) CARRY, about 55 %: YES. The no-interaction guess put (B)'s moves near 9 (the right) and 12 (the left); they are 10.72 and 8.08.
- (II) for the offsets: THEY DO NOT, 35 %. IN PART (45 %) was the expected one.
- (III) for the radii: CARRY, 25 %, the least expected of the three.
- (IV) BOTH PARTS, 50 %: YES, by 0.15.

**What it says.**
- **Each cell's deviation from its side's median shape carries the sides' difference.** With every cell given its partner's deviations about its own side's medians, the sides change places: the right falls 10.72, past the left, and the left rises 8.08, to the right. Part 105 found the medians do not carry it; this finds the deviations do.
- **The offsets' deviations do not carry it alone; the radii's do.** Alone, the offsets' move the five-position medians 0.33 on average; the radii's 6.90, both sides past half the gap.
- **By the registered rule the part is BOTH**, and narrowly: the radii alone take 0.73 of (B)'s mean move (6.90 of 9.40), the offsets alone 0.04, and the remaining 0.23 is the two together.

**Said plainly.**
- THE RADII missed its line by 0.15 degree. That is small beside Part 124's 11 to 12 degree spread from which cell sits where at one position, though the five-position medians' own spread was never measured. It is reported as the registration defined it, and BOTH PARTS stands.
- The interaction is a difference of three five-position medians; it is reported, not read.
- (O) takes some offsets below 0 (6 values on the right), and (R) none.

**What follows, as registered (Part 125).**
- **(IV) BOTH PARTS:** the deviations carry it, and not one part of them alone. No further split of the per-cell shape is left to exchange in the model. **Round 5 (`fly-left-reconstruction-check`) asks whether the left's deviations are the reconstruction's.**
- **Not what follows by the registration, said so it is not lost:** had (IV) read THE RADII, the next round would have taken the radii's deviations arm by arm. With s_R at 0.73 of s_B, such a round would still say something, but it would need its own registration and Keith's go.

**What it would not say.**
- Which arm or layer matters: all four arms were exchanged together in every variant.
- Whether the left's deviations are the fly's or the reconstruction's (round 5).
- Anything at a single position: the readings are the five-position medians.
- Anything against the fly: the readings are the populations' own theta\*.

## Part 127. IS THE LEFT'S DIFFERENCE THE RECONSTRUCTION? THE TWO SIDES' LPLC2 INPUTS, PROOFREADING AND A WHOLE-SIDE CONTROL, A REPORTED CHECK, REGISTERED (2026-12-07; before its fetch, its code and any read; no loom is run)

Keith, 2026-12-07: "go ahead with round 5" (`docs/HANDOFF-2026-12-01.md` round 5, `fly-left-reconstruction-check`). Part 126's registered consequence: the deviations carry the sides' difference, both parts, so round 5 asks whether the left's deviations are the reconstruction's.

**THE QUESTION.** Parts 115 and 126 put the sides' difference in the cells' shapes, in their deviations from their sides' medians, the radii's most. The sub-fields are drawn from each cell's lobula-plate input synapses. **Are the left cells' inputs fewer, is that shared by the left lobula plate as a whole (its reconstruction, or this fly's left side) or LPLC2's own, and does a cell's radius follow its input count?**

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 126. In particular Part 119's per-layer radii (the left's 0.92, 0.89 and 0.81 of the right's in layers 2 to 4, 1.03 in layer 1) and Part 126's readings.
- **The site tallies reported at the fetches:** the right's 91 cells 90,278 placed lobula-plate sites (Part 66), the left's 94 cells 69,721 (Part 91); the LPi files 689,944 sites over 299 LPi cells (right) and 567,358 over 290 (left).
- **Computed from those tallies before this registration, said plainly:** the mean placed sites a cell, right 992 and left 742 (0.75); the LPi files' sites per LPi cell, 2,307 and 1,956 (0.85). These are means of placed sites, not medians of the cells' input counts, and the LPi files count LPLC2-LPi sites, not the LPi cells' inputs.
- **The dataset's structure, fetched before this registration with no LPLC2 value:** a neuron's properties include `post`, `pre`, `upstream`, `size`, `status`, `statusLabel` and `roiInfo` (per ROI: `post`, `pre`, `upstream`, `downstream`, `synweight`); the roiInfo keys `LO(R)` and `LOP(R)` exist; the dataset's status vocabulary is Traced (labels Roughly traced, Reviewed, Prelim Roughly traced, Leaves, RT Hard to trace, RT Orphan, PRT Orphan), Anchor (Anchor, Partially traced, Sensory Anchor, Soma Anchor), Orphan (Orphan, Hard to trace, Orphan hotknife, Orphan-artifact), Assign (0.5assign), and none (Out of scope).
- **Not seen:** any LPLC2 cell's `post`, `pre`, `upstream`, `size`, status or roiInfo; any T4 or T5 count; any ROI total.

**THE FETCH (fixed now): `tools/maleCnsLplc2Reconstruction.py`, read-only, male-cns v1.0, once, committed unread as `vendor/male-cns/lplc2-reconstruction.json`.**
- **The LPLC2 cells:** the right's 91 and the left's 94, the bodyIds of the committed sub-field files (`lplc2-lop-subfields.json`, `...-left.json`). For each: `post`, `pre`, `upstream`, `size`, `status`, `statusLabel`, `somaSide`, and from roiInfo its own side's `LOP(S)` and `LO(S)` post (S = R or L). A cell missing from the server, or without its side's LOP entry, stops the fetch.
- **The control: every T4a, T4b, T4c, T4d, T5a, T5b, T5c and T5d cell** (the lobula plate's local motion cells, LPLC2's main lobula-plate inputs), with its `LOP(R)` and `LOP(L)` post. A cell's side is the lobula plate where it has more post synapses (somaSide is not used); a cell with neither is left out and counted. A type with no cell stops the fetch.
- **The ROI totals:** the dataset's own `post` and `pre` for `LOP(R)`, `LOP(L)`, `LO(R)` and `LO(L)`.
- The fetch prints only what it wrote and how many rows.

**THE MEASURES (fixed now).**
- **A cell's lobula-plate input** is its own side's `LOP(S)` post.
- **A cell's radius** is the mean over its four layers of Part 118's per-layer radius (`brain/lplc2PopulationCellGeometry.json`, Part 70's rule: a layer under 30 sites takes its side's median).
- Ratios are the left's median over the right's.

**THE READINGS (fixed now), with Part 118's form and the handoff's 15 % line:**
- **(I) LPLC2's lobula-plate inputs:** r_I = the left cells' median LOP input / the right's. **"THE LEFT CELLS HAVE FEWER LOBULA-PLATE INPUTS"** iff r_I <= 0.85; **"MORE"** iff r_I >= 1.15; else **"ALIKE IN LOBULA-PLATE INPUTS"**.
- **(II) The control:** r_C = the left T4 and T5 cells' median LOP post / the right's (the eight types pooled). **"THE CONTROL HAS FEWER TOO"** iff r_C <= 0.85; **"THE CONTROL HAS MORE"** iff r_C >= 1.15; else **"THE CONTROL IS ALIKE"**.
- **(III) Proofreading:** each side's share of its LPLC2 cells under each `statusLabel`. **"PROOFREAD ALIKE"** iff every label's shares differ by less than 10 percentage points; else **"PROOFREAD DIFFERENTLY"**, naming the label with the largest difference.
- **(IV) Does the radius follow the input, on each side:** Spearman's rho between the cells' LOP input and their radius (average ranks for ties). **"THE RADII TRACK THE INPUTS"** iff rho >= 0.4; **"THE RADII TRACK THEM INVERSELY"** iff rho <= -0.4; **"THEY DO NOT"** iff |rho| < 0.2; else **"WEAKLY"**.
- **(V) THE ANSWER:**
  - (I) MORE: **"THE LEFT HAS MORE INPUTS"**;
  - (I) ALIKE: **"NOT THE INPUT COUNTS"**;
  - (I) FEWER and (II) FEWER TOO, with (IV) on the left TRACK: **"A WHOLE-SIDE DEFICIT THAT REACHES THE RADII"**;
  - (I) FEWER and (II) FEWER TOO, otherwise: **"A WHOLE-SIDE DEFICIT; THE RADII DO NOT TRACK IT"**;
  - (I) FEWER and (II) not FEWER: **"LPLC2'S OWN DEFICIT"**.

**ALSO REPORTED (no reading):**
- per side, the medians and 10th to 90th percentiles of `post`, `pre`, `upstream`, `size`, the LOP input and the LO input, with their left/right ratios;
- each side's placed share: the committed placed sites over the fetched LOP input, per cell (median);
- the ROI totals' left/right ratios (LOP and LO, post and pre);
- per T4/T5 type, each side's median LOP post and its ratio, and how many cells were left out;
- on each side, rho between the LOP input and the mean reach, and between the LOP input and the mean absolute radius deviation from the side's per-layer medians;
- the statuses (`status` and `statusLabel`) per side in full.

**WHAT FOLLOWS (fixed now).**
- **A WHOLE-SIDE DEFICIT THAT REACHES THE RADII:** the left's cells carry a deficit of the left lobula plate as a whole, and their radii follow it. The left is then read as a replication with that caveat (the handoff's open decision, "does the left side's miss matter?", is Keith's), and no model round is run on the sides' gap until Keith decides.
- **A WHOLE-SIDE DEFICIT; THE RADII DO NOT TRACK IT:** the deficit is there, but the shapes the model uses do not follow it. The gap is not put down to the input counts; the next fly round is the handoff's item 6 (the older thread), unless Keith chooses otherwise.
- **LPLC2'S OWN DEFICIT:** only LPLC2's left cells have fewer lobula-plate inputs. With (III) PROOFREAD DIFFERENTLY, the left LPLC2's reconstruction is the suspect; with PROOFREAD ALIKE, it may be the fly's. Either way the next step is Keith's decision; no round follows by itself.
- **NOT THE INPUT COUNTS** or **THE LEFT HAS MORE INPUTS:** the left cells are not short of inputs by this measure. The gap stays with the cells' shapes as the fly's (as far as this check reaches); the next fly round is item 6.

**EXPECTATIONS (written first).**
- (I): FEWER about 80 %, from the placed-site means (0.75); ALIKE 18 %; MORE 2 %.
- (II): FEWER TOO 45 % (the LPi files' 0.85 hints at a whole-side effect, but they count LPLC2-LPi sites); ALIKE 50 %; MORE 5 %.
- (III): PROOFREAD ALIKE 55 %, DIFFERENTLY 45 %.
- (IV), on the left: TRACK 30 %, WEAKLY 30 %, DO NOT 35 %, INVERSELY 5 %; the right about the same.
- (V): A WHOLE-SIDE DEFICIT THAT REACHES THE RADII 15 %; ...THE RADII DO NOT TRACK IT 30 %; LPLC2'S OWN DEFICIT 35 %; NOT THE INPUT COUNTS 18 %; MORE 2 %.

**What it would not say.**
- Anything about theta\*: no loom is run.
- Whether a whole-side deficit is the reconstruction or this fly's left side: one fly, one connectome. A whole-side deficit points at the reconstruction's left side more than at LPLC2, but this check cannot tell the two apart.
- Which synapses are missing, or where in the arbor.
- Anything about the LPi or LC4 inputs beyond the counts reported.

**The code, after this commit.** `tools/maleCnsLplc2Reconstruction.py --out vendor/male-cns/lplc2-reconstruction.json` (the fetch, once) and `tools/ship/takeLplc2Population.mjs --reconstruction [--read]` (the read, once), gated in `brain/lplc2Population-selfcheck.mjs` section 45 on fixtures. The fetched file is committed unread with its PROVENANCE entry, then read once.

## Part 128. IS THE LEFT'S DIFFERENCE THE RECONSTRUCTION? RESULT OF PART 127 (2026-12-08; `vendor/male-cns/lplc2-reconstruction.json`, fetched once, committed unread at `5261ec856`, then read ONCE): **LPLC2'S OWN DEFICIT. THE LEFT CELLS HAVE FEWER LOBULA-PLATE INPUTS (0.78); THE CONTROL IS ALIKE (0.96); PROOFREAD DIFFERENTLY (every right cell "Roughly traced", every left cell "Prelim Roughly traced"); THE RADII DO NOT TRACK THE INPUTS ON EITHER SIDE**

**Before the read:**
- The code was committed before the fetch (`cfd9979c9`), with gate section 45 on fixtures. It was sabotaged first: E1 to E66, 66 mutants, all 66 red by name, each on a gate that printed its pass/fail line. On the first pass 5 of them (E8, E32, E33, E42, E43) printed FAIL rows, but the gate then threw before its pass/fail line: two fixture reads stood outside a row. Those reads were moved inside a row, and the five were run again: all red.
- Before the fetch, the read's printing was run end to end once, in a scratch copy of the tree, on a synthetic file with the real cell ids and made-up values. No fetched value was in it.
- **Seen before the commit, said plainly:** only what the fetch printed (the right's 91 cells and the left's 94, 13,580 control cells, 4 ROI totals) and the file's sha256. The gate was not run on the file before the commit.

**THE LIKE-FOR-LIKE CHECK:** each side's cells are the same set in the fetched file, Part 118's geometry and the committed sub-field file.

**THE READINGS, as printed:**

| reading | value | words |
|---|---|---|
| (I) LPLC2's lobula-plate inputs | r_I = 738 / 944 = **0.78** | **THE LEFT CELLS HAVE FEWER LOBULA-PLATE INPUTS** |
| (II) the T4/T5 control, pooled | r_C = 48 / 50 = **0.96** | **THE CONTROL IS ALIKE** |
| (III) proofreading | Prelim Roughly traced 0 % right, 100 % left; Roughly traced 100 % right, 0 % left | **PROOFREAD DIFFERENTLY** (Prelim Roughly traced, 100 points) |
| (IV) the radius against the LOP input | right rho -0.10; left rho -0.16 | **THEY DO NOT** on both sides |
| (V) the answer | (I) FEWER, (II) not FEWER | **LPLC2'S OWN DEFICIT** |

**Per side (medians, with the 10th and 90th percentiles):**

| measure | right (91) | left (94) | left/right |
|---|---|---|---|
| the LOP input (own side's `LOP` post) | 944 (669 to 1,321) | 738 (538 to 972) | **0.78** |
| the LO input (own side's `LO` post) | 828 (594 to 1,180) | 623 (479 to 810) | **0.75** |
| `post` | 2,158 (1,536 to 2,836) | 1,730 (1,332 to 2,120) | 0.80 |
| `upstream` | 2,158 (1,536 to 2,836) | 1,730 (1,332 to 2,120) | 0.80 |
| `pre` | 312 (238 to 409) | 323 (247 to 390) | 1.04 |
| `size` | 499,192,857 (353,393,349 to 701,102,559) | 484,788,653 (379,072,150 to 648,746,092) | 0.97 |

**Reported (no reading):**
- **The placed share is 1.00 on both sides** (median): the committed sub-field files place every lobula-plate post synapse the server counts for each cell. The placed-site means seen before Part 127 (742 against 992, 0.75) are therefore the cells' own input counts. They are not a loss in placement.
- **The ROI totals, left/right:** LOP post 0.98, LOP pre 0.98, LO post 1.04, LO pre 1.03.
- **The control by type** (median LOP post, a cell's side where it has more; right/left, cells):

  | | T4a | T4b | T4c | T4d | T5a | T5b | T5c | T5d |
  |---|---|---|---|---|---|---|---|---|
  | right | 50 (849) | 50 (846) | 49 (883) | 50 (859) | 52 (838) | 53 (852) | 49 (858) | 45 (808) |
  | left | 46 (834) | 49 (844) | 47 (895) | 47 (850) | 48 (826) | 51 (863) | 47 (862) | 44 (811) |
  | left/right | 0.92 | 0.98 | 0.96 | 0.94 | 0.92 | 0.96 | 0.96 | 0.98 |

  Pooled: right 50 (34 to 65; 6,793 cells), left 48 (33 to 62; 6,785 cells). 2 cells were left out on a tie (T4a 1, T5d 1).
- **Rho of the LOP input against the mean reach:** right 0.27, left 0.41. **Against the mean absolute radius deviation** from the side's per-layer medians: right -0.05, left -0.07.
- **The statuses in full:** right `status` Traced 91 and `statusLabel` Roughly traced 91; left `status` Traced 94 and `statusLabel` Prelim Roughly traced 94.

**Against the expectations (written first):**
- (I) FEWER, about 80 %: YES. The ratio is 0.78, near the placed-site means' 0.75.
- (II) ALIKE, 50 %: YES. The 0.85 of the LPi files did not carry over to the whole side.
- (III) PROOFREAD DIFFERENTLY, 45 %: YES, and as far apart as it can be: no label is shared.
- (IV) THEY DO NOT, 35 % on the left: YES, on both sides.
- (V) LPLC2'S OWN DEFICIT, 35 % (the most expected of the five): YES.

**What it says.**
- **The left LPLC2 cells have about four fifths of the right's inputs, in the lobula plate (0.78) and in the lobula (0.75) alike.** Their outputs (`pre`, 1.04) and their size (0.97) are alike.
- **The left lobula plate as a whole is not short.** Its synapse totals are 0.98 of the right's. Its T4 and T5 cells, type by type, have 0.92 to 0.98 of the right's lobula-plate inputs.
- **The two sides' LPLC2 cells stand at different proofreading stages.** Every right cell is "Roughly traced"; every left cell is "Prelim Roughly traced". Both sides' `status` is Traced.
- **Within each side, a cell's radius does not follow its input count** (rho -0.10 and -0.16). Its deviation from its side's medians does not follow it either (-0.05 and -0.07).

**Said plainly.**
- **The control's statuses were not fetched** (Part 127 fixed the fetch so). Whether the left's T4 and T5 cells are also "Prelim Roughly traced" is not known. If they are, the left's LPLC2 inputs and its control would share a stage but not a deficit.
- **The label's name is the only evidence of what "Prelim" means here.** Read from the name alone, "Prelim Roughly traced" comes before "Roughly traced". This check does not show what that stage leaves out.
  - Inputs fewer with outputs and size alike would fit an arbor whose fine input branches are less finished. That is an interpretation, not a reading. Part 127 said this check would not say which synapses are missing, or where in the arbor.
- **(IV) does not say the left's smaller radii are the fly's.** Within a side, a cell with fewer inputs does not have a smaller radius. But a side short of synapses all over could shrink every cell's radius together, and no within-side rho would show it. Part 119's left radii are 0.92, 0.89 and 0.81 of the right's in layers 2 to 4. This check leaves open whether those come from the same missing synapses.
- The left's rho against the mean reach (0.41) crosses Part 127's 0.4 line, but that measure was registered as reported only. It is not read.
- One fly, one connectome.

**What follows, as registered (Part 127).**
- **LPLC2'S OWN DEFICIT, with (III) PROOFREAD DIFFERENTLY:** only LPLC2's left cells have fewer lobula-plate inputs, and **the left LPLC2's reconstruction is the suspect.** The next step is Keith's decision; no round follows by itself.
- The handoff's open decision, "does the left side's miss matter?", is Keith's. It now has this behind it. The left's cells are at an earlier proofreading stage than the right's, with fewer inputs and the same outputs, while the rest of the left lobula plate is not short.

## Part 129. IS "PRELIM" LPLC2'S ALONE? THE T4 AND T5 CELLS' PROOFREADING STATUS, A REPORTED CHECK, REGISTERED (2026-12-08; before its fetch, its code and any read; no loom is run)

Keith, 2026-12-08: "go ahead with the T4/T5 status check" (the second of Part 128's ways on, in `docs/HANDOFF-2026-12-01.md` round 5).

**THE QUESTION.** Part 128 found the left LPLC2 cells short of inputs (0.78) while the left lobula plate's T4 and T5 cells are not (0.96), and every left LPLC2 cell "Prelim Roughly traced" against every right one "Roughly traced". The control's statuses were not fetched. **Are the left's T4 and T5 cells at the preliminary stage too, are the two sides' T4 and T5 proofread alike, and, where a type has cells at both stages on one side, do the preliminary cells have fewer inputs?**

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 128, in particular Part 128's readings and the control's LOP post (`vendor/male-cns/lplc2-reconstruction.json`, read once).
- The dataset's status vocabulary (Part 127's list).
- **Not seen:** any T4 or T5 cell's `status` or `statusLabel`.

**THE FETCH (fixed now): `tools/maleCnsT4T5Status.py`, read-only, male-cns v1.0, once, committed unread as `vendor/male-cns/t4t5-status.json`.**
- For every control cell of `lplc2-reconstruction.json` (13,580; its bodyIds read from that file), its `status` and `statusLabel`.
- A cell missing from the server stops the fetch; nothing is written.
- The fetch prints only what it wrote and how many rows.

**THE CELLS AND THEIR SIDES:** Part 127's control, as Part 128 read it. A cell's side is the lobula plate where it has more post synapses; a tie is left out (2 cells). A cell's input is its own side's `LOP` post.

**THE READINGS (fixed now):**
- **(I) The left's preliminary share:** s_L = the share of the left's T4 and T5 cells (the eight types pooled) whose `statusLabel` is "Prelim Roughly traced".
  - **"THE LEFT'S T4 AND T5 ARE MOSTLY PRELIM TOO"** iff s_L >= 0.5;
  - **"THE LEFT'S T4 AND T5 ARE NOT PRELIM"** iff s_L <= 0.1;
  - else **"SOME OF THE LEFT'S T4 AND T5 ARE PRELIM"**.
- **(II) The two sides' T4 and T5 proofread alike?** Part 127's (III) rule on the pooled cells: **"PROOFREAD ALIKE"** iff every `statusLabel`'s shares differ by less than 10 percentage points; else **"PROOFREAD DIFFERENTLY"**, naming the label with the largest difference.
- **(III) Does the preliminary stage cost inputs?**
  - For each type on each side with at least 20 "Prelim Roughly traced" cells and at least 20 others: the ratio of the two groups' median input (Prelim over others).
  - r_P is the median of those ratios.
  - **"PRELIM CELLS HAVE FEWER INPUTS"** iff r_P <= 0.85; **"PRELIM CELLS HAVE MORE INPUTS"** iff r_P >= 1.15; else **"PRELIM CELLS ARE ALIKE IN INPUTS"**.
  - **"NOT MEASURABLE"** if no type on either side qualifies.
- **(IV) THE ANSWER:**
  - (I) NOT PRELIM: **"THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT"**;
  - (I) MOSTLY PRELIM TOO: **"THE STAGE IS SHARED, THE DEFICIT IS NOT"**;
  - (I) SOME, with (III) FEWER: **"PARTLY SHARED, AND THE STAGE COSTS INPUTS"**;
  - (I) SOME, otherwise: **"PARTLY SHARED, NO COST SEEN"**.

**ALSO REPORTED (no reading):**
- each side's `status` and `statusLabel` counts in full, pooled and per type;
- each type's "Prelim Roughly traced" share on each side;
- each qualifying type and side's two medians, their ratio and the group sizes;
- the right's preliminary share s_R, beside s_L.

**WHAT FOLLOWS (fixed now).**
- **THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT:** the left lobula plate's T4 and T5 are not at the stage the left LPLC2 cells are, and are not short. Part 128's suspicion of the left LPLC2's reconstruction stands, unweakened. The next step is Keith's: the way on Part 128 named first is to read the left as provisional until its LPLC2 cells are proofread like the right's.
- **THE STAGE IS SHARED, THE DEFICIT IS NOT:** T4 and T5 cells at the left LPLC2's stage have the right's inputs. The stage alone does not make a cell short, at least for these small cells, and does not by itself explain the left LPLC2's deficit. The deficit stays LPLC2's, its cause open (the reconstruction or the fly). Keith's decision; no round follows by itself.
- **PARTLY SHARED, AND THE STAGE COSTS INPUTS:** where the stage varies within a type, preliminary cells have fewer inputs, which supports the proofreading explanation of the left LPLC2's deficit. Keith's decision; no round follows by itself.
- **PARTLY SHARED, NO COST SEEN:** the stage varies but costs no inputs in T4 and T5. The same as THE STAGE IS SHARED, THE DEFICIT IS NOT.

**EXPECTATIONS (written first).**
- (I): NOT PRELIM 40 %, MOSTLY PRELIM TOO 40 %, SOME 20 %.
- (II): PROOFREAD DIFFERENTLY 60 %.
- (III): NOT MEASURABLE 45 % (if each side's types are each at one stage), ALIKE 30 %, FEWER 20 %, MORE 5 %.
- (IV) follows (I): THE PRELIMINARY STAGE IS LPLC2'S 40 %, THE STAGE IS SHARED 40 %, PARTLY SHARED 20 % (with a cost 5 %).

**What it would not say.**
- What "Prelim Roughly traced" leaves out of a cell. The label's name is still the only evidence of the stage.
- Whether T4 and T5 cells, small and many, show a stage's cost as a large cell would. A stage shared without a deficit does not clear LPLC2's reconstruction; it only takes away one explanation.
- Anything about theta\*: no loom is run.

**The code, after this commit.** `tools/maleCnsT4T5Status.py --out vendor/male-cns/t4t5-status.json` (the fetch, once) and `tools/ship/takeLplc2Population.mjs --t4t5-status [--read]` (the read, once), gated in `brain/lplc2Population-selfcheck.mjs` section 46 on fixtures. The fetched file is committed unread with its PROVENANCE entry, then read once.

## Part 130. IS "PRELIM" LPLC2'S ALONE? RESULT OF PART 129 (2026-12-08; `vendor/male-cns/t4t5-status.json`, fetched once, committed unread at `ced295e02`, then read ONCE): **THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT. THE LEFT'S T4 AND T5 ARE NOT PRELIM (6 of 6,785); PROOFREAD DIFFERENTLY (the left's T4 and T5 "Reviewed", the right's "Roughly traced"); THE COST IS NOT MEASURABLE**

**Before the read:**
- The code was committed before the fetch (`b91fd2be2`), with gate section 46 on fixtures. It was sabotaged first: Q1 to Q42, 42 mutants, all 42 red by name, each on a gate that printed its pass/fail line.
  - On the first pass Q18 (the ids compared unsorted) read 0 red: the fixture's status file kept the control's order, but the fetch sorts by bodyId. A row with the file reversed was added, and Q18 was run again: 1 red.
- Before the fetch, the read's printing was run end to end once, in a scratch copy of the tree, on made-up statuses for the real control's bodyIds.
- **Seen before the commit, said plainly:** only what the fetch printed (13,580 cells; 1 status value and 3 labels in its lists) and the file's sha256.

**THE LIKE-FOR-LIKE CHECK:** the status file holds exactly the control's cells. The right has 6,793 sided cells and the left 6,785; 2 were left out on a tie.

**THE READINGS, as printed:**

| reading | value | words |
|---|---|---|
| (I) the left's preliminary share | s_L = 6 / 6,785 = **0.1 %** (s_R 0 of 6,793) | **THE LEFT'S T4 AND T5 ARE NOT PRELIM** |
| (II) the two sides' T4/T5 labels | left: Reviewed 6,779, Prelim Roughly traced 6; right: Roughly traced 6,793 | **PROOFREAD DIFFERENTLY** (Roughly traced, 100 points) |
| (III) does the stage cost inputs? | no type on either side has 20 cells at each stage | **NOT MEASURABLE** |
| (IV) the answer | (I) NOT PRELIM | **THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT** |

**Reported (no reading):**
- **By type, the left's preliminary cells:** T4a 0 of 834, T4b 1 of 844, T4c 1 of 895, T4d 0 of 850, T5a 1 of 826, T5b 0 of 863, T5c 1 of 862, T5d 2 of 811. Every other left T4/T5 cell is "Reviewed".
- **The right:** every T4/T5 cell of every type is "Roughly traced".
- **`status`** is Traced for every cell on both sides.

**Against the expectations (written first):**
- (I) NOT PRELIM, 40 %: YES, and by far: 0.1 % against the 10 % line.
- (II) PROOFREAD DIFFERENTLY, 60 %: YES, but the other way round from LPLC2. The left's T4 and T5 carry the label that by name comes later ("Reviewed").
- (III) NOT MEASURABLE, 45 %: YES.
- (IV) THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT, 40 %: YES.

**What it says.**
- **On the left, LPLC2 alone is at the preliminary stage.** The left lobula plate's T4 and T5 cells are "Reviewed" (all but 6 of 6,785), while every left LPLC2 cell is "Prelim Roughly traced" (Part 128).
- **On the right, LPLC2 and the T4/T5 cells share one label**, "Roughly traced".
- With Part 128: the left cells that are short of inputs (LPLC2, 0.78) are the left cells at the preliminary stage. The left cells that are not short (T4 and T5, 0.96) are not at that stage.

**Said plainly.**
- **The order of the labels is read from their names alone** (Prelim Roughly traced, then Roughly traced, then Reviewed). Neither check shows what each stage adds to a cell.
- **The left's "Reviewed" T4 and T5 have 0.96 of the right's "Roughly traced" inputs** (Part 128). These small cells show no more inputs at the later stage. That is reported beside this check, not read: (III) was registered for stages within one side, and found none to compare.
- **This makes the reconstruction the likelier account of the left LPLC2's deficit; it does not prove it.** The deficit and the preliminary stage fall on the same cells, and on no others checked. That they are the same thing is not shown. The fly's own left side would still be the other account; one fly, one connectome.
- Anything about theta\*: no loom was run.

**What follows, as registered (Part 129).**
- **THE PRELIMINARY STAGE IS LPLC2'S ON THE LEFT:** Part 128's suspicion of the left LPLC2's reconstruction stands, unweakened. The next step is Keith's. The way on Part 128 named first is to read the left as provisional until its LPLC2 cells are proofread like the right's, and keep the right as the model's fly.

## Keith's decision on the left side, 2026-12-09 (not a Part: nothing is run)

Keith, 2026-12-09: "Treat the left as provisional until its LPLC2 cells are proofread like the right's, and keep the right as the model's fly." This is the first way on named after Part 128, chosen once Part 130 found the preliminary stage is the left LPLC2 cells' alone.

What it means for this line from now on:
- **The right side is the model's fly.** Ache 2019's data are the right Giant Fiber's, and the right per-cell population is what the model is held to (Parts 85-92 and 96-97, AS THE FLY with von Reyn's LC4).
- **The left is PROVISIONAL.**
  - Its LPLC2 cells are "Prelim Roughly traced", with 0.75-0.78 of the right's inputs (Part 128). Every other cell type checked on the left is reviewed (Part 130).
  - Its results stay in this file as measured, but are no longer read as a failed replication of the fly. No further round chases the left-right gap on the present reconstruction.
- **What would reopen it:** a male-cns release in which the left LPLC2 cells are proofread like the right's ("Roughly traced" or better). Then re-fetch them (Part 127's tools) and re-run the left per-cell population once. Until then the left is not a question this line asks.

## Part 131. VON REYN'S OTHER TWO DELAYS, THE SIZE TERM'S AND i2's, REGISTERED (2026-12-09; backlog `fly-gf-vonreyn-delays`; before its code and before any run)

Keith, 2026-12-09: "lets start 1, and 5". Round 1 of the suggestions made after v4942 is this one, the handoff's item 3: von Reyn et al. 2017's two delays that Part 106 left, delta1 11.9 ms for the size term and delta4 24.6 ms for i2. It runs on the right side only, the model's fly since Keith's decision above.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 57, 59, 104 and 106 in full, including Part 106 (b)'s four coupled peaks: -1.3, -23.6, -70.2 and -168.4 ms. Of these, r/v 20 sits at -0.97 of its margin, on the early side.
- Part 77's reading of the fastest loom.
- The headers of Parts 56, 58, 60, 107 and 120 to 122.
- The model's constants (`brain/flyGfLoomModel.mjs`): Ache's d2 19 ms for the size term, d4 11 ms for i2, and C10 26 degrees and C11 7.8 for i2's shape.
- The delays in the committed `brain/vonReyn2017TableS1.json`: delta1 11.9, delta2 10.8, delta3 37.5 and delta4 24.6 ms.
- **Not seen:** any peak with either delay changed. Nothing has been computed.

**THE BASE (fixed now): Part 106 (b)'s run.**
- **The population:** the right per-cell population at Ache's position. It must be Part 106 (b)'s frame for frame; the run stops otherwise.
- **The LC4 term:** Part 96's sigmoid from the figure, with Part 106 (b)'s s_v, delayed by von Reyn's delta2 (10.8 ms).
- **The population's term:** s P(t - d_size), with Part 44's s and Part 59's 19 ms as d_size.
- **The inhibition:**
  - Ache's i1 at 37.5 ms (the same as von Reyn's delta3);
  - Ache's i2 at 11 ms.
- **The rest:** Ache's weights, the 2.5 ms smoothing and the 1 ms grid.

**THE ARMS (fixed now).** Each delay is read from the committed table, not typed:
- **(a) THE SIZE DELAY:** d_size is delta1 (11.9 ms) instead of 19 ms. i2 stays at 11 ms.
- **(b) THE i2 DELAY:** i2's delay is delta4 (24.6 ms) instead of 11 ms. d_size stays at 19 ms.
- **(c) BOTH.**

**WHAT delta1 REPLACES (fixed now, said plainly).**
- **What the numbers measure:**
  - Von Reyn's delta1 is the size component's whole delay after the stimulus. Its model takes the stimulus's angle as input.
  - Ache's 19 ms is the same kind of number: a latency from the disk's appearance to the Giant Fiber's response, which Ache's model gives its size term ("set to 19 ms to match d1").
- **Part 59's convention:**
  - Part 59 used Ache's number as the population term's transmission delay, on top of the population's own lag (about 5.5 ms after theta\*, Part 56).
  - Its argument: that lag is the computation's, not the transport's.
- **The registered arms keep Part 59's convention.** delta1 replaces the 19 ms, number for number.
- **The other reading of delta1** takes it as a whole-path delay. The population already supplies about 5.5 ms of it, which leaves 11.9 - 5.5 = 6.4 ms of transmission.
  - It is **reported, not read**, as two arms: (a') 6.4 ms, and (c') 6.4 ms with delta4.

**THE READINGS (fixed now, for each of (a), (b) and (c)).** Part 77's reading and Part 57's three, with `brain/ache2019Fig4b.json`'s values and e_read:
1. **The fastest loom:** "THE FASTEST LOOM COMES WITHIN ITS MARGIN", or "IT DOES NOT" (Part 77's rule).
2. **Against the fly:** "AS THE FLY", "IN PART" or "NOT AS THE FLY" (Part 57's margins and rules).
3. **Against Ache's model:** Ache's PUBLISHED model, unchanged: its own delays and its linear LC4 term. Part 44's rule.
4. **Closer:** "CLOSER TO THE FLY THAN ACHE'S MODEL" or "NOT CLOSER" (Part 57's rule).
   - The comparison is the mean |error| of Ache's published model on the same grid, 12.4 ms in Part 106.

**WHAT FOLLOWS (fixed now).**
- **The grids again with the published delays** (the handoff's item 4): Part 102's `--grid --lc4-sigmoid` with (c)'s delays.
- They follow if and only if (c) reads "AS THE FLY".
- Otherwise they are not run, and the result says which r/v left the margin.

**Reported, not read:**
- each peak against Part 106 (b)'s;
- the peak heights;
- (a') and (c');
- Ache's own model with each arm's delays: its size term at delta1 where the arm changes that delay, its i2 at delta4 where the arm changes that one, with Part 106's sigmoid LC4 term at delta2.

**EXPECTATIONS (hand reasoning; nothing computed).**
- **(a):** Part 106 found the coupled peak set by the population and the inhibition. With the population's term 7.1 ms earlier, the peaks it sets should move up to 7.1 ms earlier. r/v 20 is 0.2 ms inside its margin on the early side, so it should leave it.
  - Against the fly: "IN PART", about 75 %; "AS THE FLY", about 15 %; "NOT AS THE FLY", about 10 %.
  - The fastest loom within its margin: about 70 %. LC4 sets that peak, and the population's term matters less there.
  - "CLOSER": about 70 %. Part 106 was at 4.5 ms against Ache's 12.4, so there is room to lose.
- **(b):** i2 is a dip of inhibition while the disk passes about 26 degrees (C10, width C11 7.8 degrees).
  - At r/v 20, 40 and 80 the dip has passed well before the peak, so 13.6 ms later should move those peaks little.
  - At r/v 10, the delayed dip ends near the peak and may move it either way.
  - "AS THE FLY", about 55 % (r/v 20 is on the edge either way); the fastest loom within its margin, about 60 %; "CLOSER", about 85 %.
- **(c):** as (a), within a millisecond or two. "IN PART", about 70 %.

**What it would not say.**
- Whether von Reyn's delays and Ache's measure the same thing (Part 104's caveat), or which reading of delta1 is right. That second question is why (a') is reported.
- The left side, which is provisional (the decision above). It is not run.
- The unit of Table S1's LC4 constants (Part 106 (a)).
- PVLP011 in place of V_i1 (Parts 120 to 122). This round keeps Ache's V_i1, as Part 106 (b) did.

**The code, after this commit.**
- **`brain/lplc2Population.mjs`:** the arms from the table, the reported variant's 5.5 ms, and i2's delay through the model's constants.
- **`tools/ship/takeLplc2Population.mjs --gf --per-cell --vonreyn-delays [--write | --read]`:** writes `brain/lplc2PopulationGfVonReynDelays.json` once. The file is committed unread, then read once.
- **The gate:** `brain/lplc2Population-selfcheck.mjs` section 47.

**SEEN WHILE CODING (2026-12-09, before any run; nothing about the result).**
- **The population's delay moves in whole frames.** The coupled model (Part 44's `gfWithPopulation`) delays the population's term by whole 1 ms frames, rounding.
  - So delta1's 11.9 ms acts as 12 frames in (a) and (c), and the 6.4 ms of (a') and (c') as 6. Part 59's 19 ms is 19 frames, as before.
  - Ache's own model takes delays in continuous time. So in "Ache's own model with each arm's delays" (reported), the size term is at 11.9 ms exactly. The gate shows the two differ at r/v 40 ms on a fixture.
  - The arms are run as registered. The file records each arm's frames.
- **Two checks are added to the run's stop.** The registration stops the run if the population is not Part 106 (b)'s frame for frame. The code also stops it, writing nothing, in two more cases:
  - the s_v differs from Part 106 (b)'s;
  - the base (19 ms, 11 ms) does not reproduce Part 106 (b)'s four coupled peaks and Ache's.
  - These check the code, not the result. The read repeats both checks before any reading.
- **Ache's published model is computed apart from the arms.** It uses its own constants, so i2 at delta4 does not move it. On a fixture, i2 at delta4 moves the published peak at r/v 40 ms by 4 ms. The gate holds `achePeak` to the published model for every arm.

## Part 132. VON REYN'S OTHER TWO DELAYS, RESULT OF PART 131 (2026-12-09; `brain/lplc2PopulationGfVonReynDelays.json`, run once, committed unread at `369d2d33f`, then read ONCE): **(a) THE SIZE DELAY: IN PART, THE FASTEST LOOM DOES NOT COME WITHIN ITS MARGIN, CLOSER; (b) THE i2 DELAY: AS THE FLY, THE FASTEST LOOM WITHIN ITS MARGIN, CLOSER; (c) BOTH: IN PART, THE FASTEST LOOM WITHIN ITS MARGIN, AS ACHE'S MODEL, CLOSER. THE GRIDS ARE NOT RUN: r/v 20 ms LEFT ITS MARGIN IN (c)**

**The checks before any reading.**
- The population IS Part 106 (b)'s, frame for frame.
- The base (19 ms, 11 ms) reproduces Part 106 (b)'s four coupled peaks and Ache's.
- The LC4 term is at delta2 10.8 ms, with s_v 0.19564.
- The write would have stopped on any of these; it wrote.

**THE PEAKS (ms; the fly's margin is 6.0 ms at r/v 10 and 20, 13.8 at 40, 33.6 at 80):**

| r/v | the fly | Part 106 (b) | (a) size 11.9 (12 frames) | (b) i2 24.6 | (c) both | Ache's published |
|---|---|---|---|---|---|---|
| 10 | -2.0 | -1.3 | **-8.3** (off -6.3, OUTSIDE) | -0.3 (off 1.7) | -4.3 (off -2.3) | -2.3 |
| 20 | -17.8 | -23.6 | **-29.6** (off -11.8, OUTSIDE) | -22.6 (off -4.8) | **-27.6** (off -9.8, OUTSIDE) | -29.6 |
| 40 | -64.1 | -70.2 | -74.2 (off -10.1) | -67.2 (off -3.1) | -74.2 (off -10.1) | -81.2 |
| 80 | -163.0 | -168.4 | -167.4 (off -4.4) | -160.4 (off 2.6) | -167.4 (off -4.4) | -183.4 |
| **mean \|error\|** | | **4.5** | **8.1** | **3.0** | **6.6** | **12.4** |

**THE READINGS (registered):**
- **(a) THE SIZE DELAY.**
  - The fastest loom: **IT DOES NOT** come within its margin (off by 6.3 ms against 6.0).
  - Against the fly: **IN PART**. r/v 10 and 20 are outside; neither is beyond twice its margin (r/v 20 at 11.8 against 12.0).
  - Against Ache's model: **IN PART**.
  - **CLOSER TO THE FLY THAN ACHE'S MODEL** (8.1 ms against 12.4).
- **(b) THE i2 DELAY.**
  - **THE FASTEST LOOM COMES WITHIN ITS MARGIN.**
  - Against the fly: **AS THE FLY**. Every r/v is within its margin; r/v 20, the edge case in Part 106 (b), is now at 0.80 of its margin instead of 0.97.
  - Against Ache's model: **IN PART**.
  - **CLOSER** (3.0 ms against 12.4). This is the lowest mean error of any arm, and below Part 106 (b)'s 4.5.
- **(c) BOTH.**
  - **THE FASTEST LOOM COMES WITHIN ITS MARGIN.**
  - Against the fly: **IN PART**. r/v 20 is outside, at 9.8 ms against 6.0.
  - **AS ACHE'S MODEL** (Part 44's margins).
  - **CLOSER** (6.6 ms against 12.4).
- **WHAT FOLLOWS: THE GRIDS ARE NOT RUN.** (c) reads IN PART, not AS THE FLY. The r/v that left its margin is **r/v 20 ms**, off by -9.8 ms against 6.0 (1.63 of its margin, on the early side).

**What moved, said plainly.**
- **The size delay moves the peaks earlier, but not evenly.** With the population's term 7 frames earlier (19 to 12):
  - r/v 10 moved 7.0 ms earlier, r/v 20 6.0, r/v 40 4.0;
  - r/v 80 moved 1.0 ms LATER (-168.4 to -167.4). Nothing here explains that ms; it is reported, not read.
- **The i2 delay moves every peak later.** With i2 13.6 ms later (11 to 24.6): r/v 10 and 20 by 1.0 ms, r/v 40 by 3.0, r/v 80 by 8.0.
- **Together they do not simply add.** (c)'s peaks at r/v 40 and 80 are (a)'s exactly. At r/v 20, (c) is 2 ms later than (a), at r/v 10 4 ms later.

**Against the expectations (hand reasoning, written before the run):**
- **(a):** IN PART came out (75 % given). CLOSER came out (70 % given).
  - The fastest loom within its margin (70 % given) **did not**. The reasoning was that LC4 sets that peak and the population's term matters less there. It was **wrong**: r/v 10's peak moved by the full 7 ms.
  - "Up to 7.1 ms earlier" held for r/v 10 to 40. It did not foresee r/v 80 moving later.
- **(b):** AS THE FLY (55 %), the fastest loom within its margin (60 %) and CLOSER (85 %) all came out.
  - The reasoning was that at r/v 20, 40 and 80 "the dip has passed well before the peak", so i2's delay would move those peaks little. It was **wrong for r/v 40 and 80**, which moved 3 and 8 ms. Only r/v 10 and 20 moved little (1 ms each).
- **(c):** IN PART came out (70 % given).
  - The reasoning "as (a), within a millisecond or two" held at r/v 20, 40 and 80. It **missed at r/v 10**, where (c) is 4 ms later than (a).

**Reported, not read:**
- **(a') and (c'), delta1 as a whole-path delay (6.4 ms, 6 frames).** Both are farther from the fly:
  - (a') has mean |error| 13.4 ms, NOT CLOSER.
  - (c') has 12.1 ms, CLOSER by 0.3 ms.
  - Each has r/v 10, 20 and 40 outside their margins; r/v 10's peak is 8 to 10 ms early.
  - Under Part 59's convention, the whole-path reading of delta1 moves the model farther from the fly than the transmission reading does.
- **Ache's own model with each arm's delays** (its size term at 11.9 ms, its i2 at 24.6, the LC4 term at delta2):
  - (a): peaks -12.3, -34.6, -85.2, -187.4 ms; mean |error| 18.1; against the fly IN PART.
  - (b): -4.3, -26.6, -75.2, -179.4; mean 9.6; IN PART.
  - (c): -11.3, -31.6, -81.2, -183.4; mean 15.1; IN PART.
  - So von Reyn's i2 delay brings Ache's own model closer to the fly too (9.6 against its published 12.4). Its size delay takes it farther.
- **The heights.** In (a), (b), (c) and (a') they change by under 0.13 mV, with one exception: (c) at r/v 10 is 1.831 mV against Part 106 (b)'s 2.058 (11 % lower).
  - (c') changes more: 1.601 mV at r/v 10 (22 % lower) and 2.479 mV at r/v 20 (0.27 mV lower).

**What it does not say.**
- Whether von Reyn's delays and Ache's measure the same thing (Part 104's caveat).
- Which reading of delta1 is right. (a') is farther from the fly than (a), but (a') is reported, not read. Distance from the fly is not a test of what delta1 measures.
- Why r/v 80 moves later with the size term earlier, or why the i2 delay reaches the slow looms' peaks. Neither was read; the traces are not kept.
- The left, which is provisional (Keith's decision). Table S1's LC4 unit (Part 106 (a)). PVLP011 (Parts 120 to 122).

**What could follow (nothing registered).**
- **The grids with (b)'s delays alone.** i2 at delta4 with the size term at Part 59's 19 ms is the arm that reads AS THE FLY. Choosing it now would be choosing after the result, so a round on it would have to say so in its registration. Part 131 tied the grids to (c), and (c) did not qualify.
- **The size term's delay as a free question.** Both of Part 131's readings of delta1 (12 and 6 frames) put r/v 20 early and outside its margin, with either i2. r/v 10 is outside too in three of those four arms; (c) is the exception. Of the three size delays, only Part 59's 19 ms keeps r/v 20 inside its margin: with Ache's i2 in Part 106 (b), and with delta4 in (b).

## Part 133. THE GRIDS WITH VON REYN'S i2 DELAY, REGISTERED (2026-12-13; backlog `fly-gf-vonreyn-grid`; before its code and before any run)

Keith, 2026-12-13: "fly inhibitor round, and Item 4 and item 6" (docs/HANDOFF-2026-12-01.md item 4). This is item 4; Part 134 is item 6.

**CHOSEN AFTER A RESULT, SAID FIRST.** Part 131 tied the grids to its arm (c), both of von Reyn's delays. (c) read IN PART (Part 132), so by that rule the grids were not run. This round runs them with **arm (b) alone**: i2 at von Reyn's delta4 (24.6 ms), the size term at Part 59's 19 ms. (b) is the arm that read AS THE FLY at Ache's position, with the lowest mean error of any arm (3.0 ms). Choosing it because it read best at one position is choosing after the result. What is still open is only whether it holds over the patch, and the readings below are fixed before any grid position is coupled with (b)'s delays.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 132: Part 107's grid distributions (LC4 at Ache's 19 ms, i2 at Ache's 11 ms) and Part 132's arms at Ache's position.
- For this round: that Part 102's committed grid files keep each position's four population traces (the field names, and one position's array sizes; no value).
- **Not seen:** any grid position coupled with the LC4 term at delta2 or with i2 at delta4.

**THE RUNS (fixed now). No population is run.**
- **The populations:** Part 102's committed grids (`brain/lplc2PopulationGfGridSigmoidRight.json` and `...Left.json`), unchanged: the 25 positions per side, their traces and scales, von Reyn's sigmoid and its s_v.
- **The coupling:** each position re-coupled through Part 131's `gfVonReyn131`, with Part 96's LC4 term at von Reyn's delta2 (10.8 ms), as in Part 106 (b):
  - **(B) THE i2 DELAY, READ:** the size term at 19 ms, i2 at delta4 (24.6 ms). This is Part 131's arm (b).
  - **(B0) THE BASE, REPORTED:** the size term at 19 ms, i2 at Ache's 11 ms. This is Part 106 (b)'s coupling, at every position.
- **Checks before anything is written. Any failure stops the run and writes nothing:**
  - At every position of both sides, re-coupling with the LC4 term at Ache's 19 ms and i2 at 11 ms reproduces Part 102's committed rows exactly (the traces are read right).
  - At Ache's position on the right, (B0) and (B) reproduce Part 132's base and (b) rows exactly.

**THE READINGS (fixed now), on (B), per side. They are Part 102's three:**
- "AT THE FLY'S SIZE AS A DISTRIBUTION" (the median coupled theta\* within 5 of 46.3), else IT DOES NOT.
- "CLOSER AS A DISTRIBUTION" (the median mean |error| under 12.4 ms), else NOT CLOSER.
- "AS THE FLY AT MOST POSITIONS" (13 or more of 25 by Part 57's reading), else NOT AT MOST POSITIONS.
- **The right is read. The left is reported** with the same three lines, marked provisional (Keith, 2026-12-09: the left LPLC2 cells are at an earlier proofreading stage, and the right is the model's fly). The sides' agreement line is reported, not read.
- **Reported:**
  - (B0)'s three lines, per side;
  - the fastest loom within its margin, a count of 25 under (B) and (B0);
  - each position's mean |error| under (B) against Part 107's, as counts of better and worse and the median change;
  - the positions whose Part 57 reading under (B) differs from Part 107's.

**EXPECTATIONS (hand reasoning, written before any coupling).** At Ache's position, (b) moved the four peaks 1, 1, 3 and 8 ms later than the base. Part 107's right median theta\* (45.2) is just under the fly's 46.3, so later peaks should raise it toward the fly.
- The right: AT THE FLY'S SIZE about 80 %; CLOSER about 90 %; AS THE FLY AT MOST POSITIONS about 65 % (Part 107 had 17 of 25; later peaks help the early positions but may push late ones out).
- The right's mean |error| lower than Part 107's at 13 or more positions: about 65 %.
- The left (reported): AS THE FLY at more than Part 107's 6 positions, about 60 %.

**What it would not say.**
- Anything about positions beyond the patch.
- Anything about von Reyn's size delay (Part 132 (a): it moved r/v 20 out).
- That delta4 is the right delay for Ache's i2 term: a fit of peak times cannot say what a delay measures.
- Anything about the left beyond a report.

**The code, after this is committed.** `tools/ship/takeLplc2Population.mjs --gf --per-cell --grid --vonreyn-i2 [--write | --read]` writes `brain/lplc2PopulationGfGridVonReynI2.json` (both sides in one file, from the committed grids) once. It is committed unread, then read once. Gated in `brain/lplc2Population-selfcheck.mjs`, with a sabotage pass.

## Part 134. AN LC4-DRIVEN INHIBITOR (SAD023, PVLP010) IN PLACE OF ACHE'S `V_i2`, REGISTERED (2026-12-13; backlog `fly-lc4-driven-inhibitor`; before its code and before any run)

Keith, 2026-12-13 (as Part 133). This is docs/HANDOFF-2026-12-01.md item 6: "a model round adding SAD023 / PVLP010 as an LC4-driven inhibitor". The item's other half, where a size-tuned `V_i1` could live, was done on 2026-12-05: FOLLOW-UP 3 of `brain/FLY_VISUAL_INPUTS_WIP.md` found PVLP011, and Parts 120 and 121 put it in `V_i1`'s place.

**WHY.**
- Ache's `V_i2` is called LC4-dependent, but its formula is a Gaussian of the disc's SIZE (peak -0.52 mV at 26 degrees, delay 11 ms). There is no LC4 in it, and no cell behind it.
- FOLLOW-UP 2 found two inputs of the Giant Fiber with the shape such a term needs:
  - **SAD023** (GABA): LC4 is its largest input (11.0 %); 227 synapses onto the Giant Fibers.
  - **PVLP010** (glutamate, read as inhibitory by inference): LC4 is its largest input (5.8 %); 711 synapses onto the Giant Fibers.
- Both synapse on the Giant Fiber itself. So the inhibition they would carry is a separate, subtractive input to the Giant Fiber, driven by LC4.
- **The question:** does an inhibition with that shape -- the model's own LC4 term, read one synapse later and subtracted -- do `V_i2`'s job in the coupled Giant Fiber?

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 132, among them Part 132's arm (b) (`V_i2` at delta4, 24.6 ms, the lowest mean error); FOLLOW-UP 2's result. **Not seen:** any run with an LC4-driven inhibitor.

**THE BASE (fixed now): Part 106 (b).** The right per-cell population at Ache's position, von Reyn's saturating LC4 term at delta2 (10.8 ms), the size term at 19 ms, Ache's `V_i1` and `V_i2`, Ache's weights.
- It is taken from Part 102's committed traces at Ache's position (50, 11), which Part 120 found equal to Part 97's to the bit. No population is run.
- **Checks before anything is written. Any failure stops the run and writes nothing:**
  - the population there is Part 106 (b)'s, frame for frame, with its s_v;
  - the base's four peaks equal Part 106 (b)'s committed rows exactly;
  - the reported arm "(b)" below equals Part 132's (b) rows exactly.

**THE ONE CHANGE (fixed now), "LCI":** `W_i2 V_i2` is removed, and in its place the Giant Fiber receives -g L4(t; delta4).
- L4(t; d) is the base's LC4 term itself, read with delay d: s_v [f(dtheta/dt(t - d)) - f(0)], von Reyn's sigmoid f as in the base.
- V_GF = W_LPLC2 s P(t - 19 ms) + W_LC4 L4(t; delta2) + W_i1 V_i1 - g L4(t; delta4), smoothed by Ache's rule.
- **Subtractive,** because SAD023 and PVLP010 synapse on the Giant Fiber, not on LC4's terminals.
- **The delay, said plainly as a choice.**
  - delta4 is von Reyn's measured delay of the LC4-dependent inhibition through the Giant Fiber (Table S1). It puts the inhibition 13.8 ms after the LC4 excitation it copies, as a two-synapse path must be.
  - Ache's own d4 (11 ms) is earlier than its LC4 term (19 ms), which an LC4-driven cell cannot be.
  - delta4 is also the delay that read best in Part 132 (b). It is chosen knowing that.
- **g by one principle, not fitted to any peak: THE SAME INHIBITION BUDGET AS `V_i2`.** On the r/v 40 ms run, the largest inhibition g L4 equals the largest -W_i2 V_i2 of that run. So g = max(-W_i2 V_i2) / max L4(t; delta4), both over the run's frames.

**REPORTED BESIDE IT (no reading):**
- **"W":** the same g with no extra delay, -g L4(t; delta2). This is exactly a smaller LC4 weight, W_LC4 - g, and is reported as that.
- **"NONE":** `W_i2 V_i2` removed, with nothing in its place.
- **"(b)":** Part 132's arm (b), `V_i2` at delta4.
- Every form's four peak heights, and Part 77's fastest-loom reading.

**THE READINGS (fixed now), on LCI's four peaks against the fly** (`brain/ache2019Fig4b.json`, as Part 57):
1. Part 57's: AS THE FLY / IN PART / NOT AS THE FLY.
2. Part 57's CLOSER: LCI's mean |error| against Ache's model's.
3. **"AN LC4-DRIVEN INHIBITOR DOES V_i2'S JOB AS WELL OR BETTER"** if LCI's mean |error| is at most the base's (recomputed in the same run); **"IT DOES NOT"** otherwise.
4. **NEW, from Part 121's lesson: "THE PEAK TIMES TELL IT FROM A WEIGHT"** if LCI's and W's mean |error| differ by at least 1.0 ms; **"THEY DO NOT"** otherwise.

**EXPECTATIONS (hand reasoning, written before any run).**
- **g will be large.** The LC4 term's largest value on the r/v 40 run is C1 times the largest angular velocity there, about 0.37 mV before its weight. `V_i2`'s budget is 0.52 mV. So g is near 1.4, close to W_LC4 (1.62).
- **So LCI makes LC4's drive transient:** an excitation, followed 13.8 ms later by nearly as large an inhibition. That cuts the late part of each rise, so the peaks should move EARLIER, most at the slow looms. That is away from the fly, where the base is already early at r/v 40 and 80.
- Reading 3, IT DOES NOT: about 65 %.
- Reading 1: AS THE FLY about 35 %, IN PART about 50 %, NOT AS THE FLY about 15 %.
- Reading 2, CLOSER: about 70 % (Ache's model is 12.4 ms off).
- Reading 4, THE PEAK TIMES TELL IT FROM A WEIGHT: about 80 %. W leaves LC4 a weight near 0.2, so the fastest loom, which LC4 sets, should fall apart.
- W's fastest loom outside its margin: about 70 %.

**What it would not say.**
- That SAD023 or PVLP010 is `V_i2`: a fit of peak times cannot.
- Their strength: the budget is borrowed from `V_i2`.
- That glutamate inhibits at PVLP010's synapses: an inference.
- Anything about the left or the grid.
- Nothing in the default model changes.

**The code, after this is committed.** `lplc2Population.lciGain134` and `gfWithLc4Inhibitor134`, gated in `brain/lplc2Population-selfcheck.mjs` with a sabotage pass. `tools/ship/takeLplc2Population.mjs --gf --per-cell --lc4-inhibitor [--write | --read]` writes `brain/lplc2PopulationGfLc4Inhibitor.json` once. It is committed unread, then read once.

## Part 135. THE GRIDS WITH VON REYN'S i2 DELAY, RESULT OF PART 133 (2026-12-13; `brain/lplc2PopulationGfGridVonReynI2.json`, run once, committed unread at `36ac96536`, then read ONCE): **THE RIGHT, UNDER (B): AT THE FLY'S SIZE, CLOSER, AS THE FLY AT MOST POSITIONS (17 of 25, the same 17 positions as Part 107). THE LEFT (provisional): none of the three, AS THE FLY at 7 of 25. NO RIGHT POSITION READS DIFFERENTLY FROM PART 107; THE i2 DELAY LOWERS THE WORST ERRORS**

**The checks before any reading.**
- At every position of both sides (50), the traces re-coupled as Part 102 coupled them (LC4 at Ache's 19 ms, i2 at 11 ms) reproduced Part 102's committed rows exactly: the coupled peak and Ache's, time and height.
- At Ache's position on the right, (B0) and (B) reproduced Part 132's base and (b) rows exactly.
- The read found each side's 25 positions in Part 102's order.
- The write would have stopped on any of these; it wrote.

**THE LINES (theta\* in degrees, errors in ms; "fastest" is the fastest loom within its margin):**

| side, coupling | theta\* 10th / median / 90th | mean \|error\| 10th / median / 90th | AS THE FLY | fastest |
|---|---|---|---|---|
| right, **(B) i2 at delta4** (read) | 39.5 / **45.4** / 51.5 | 2.5 / **6.0** / 15.3 | **17** of 25 | 25 of 25 |
| right, (B0) the base (reported) | 39.0 / 45.4 / 51.6 | 3.1 / 5.9 / 18.9 | 16 | 25 |
| right, Part 107 (LC4 at 19 ms, i2 at 11) | 38.9 / 45.2 / 51.1 | 3.1 / 6.4 / 19.1 | 17 | 25 |
| left, (B) (provisional) | 37.2 / 40.5 / 44.2 | 5.4 / 13.0 / 18.8 | 7 | 25 |
| left, (B0) | 36.7 / 39.6 / 44.3 | 6.3 / 15.1 / 21.5 | 3 | 25 |
| left, Part 107 | 36.5 / 39.5 / 44.2 | 6.1 / 15.1 / 21.1 | 6 | 25 |

**THE READINGS (registered), the right under (B):**
- **AT THE FLY'S SIZE AS A DISTRIBUTION.** The median coupled theta\* is 45.4, 0.9 below the fly's 46.3.
- **CLOSER AS A DISTRIBUTION.** The median mean |error| is 6.0 ms, against Ache's model's 12.4.
- **AS THE FLY AT MOST POSITIONS.** 17 of 25 by Part 57's reading.

**The left, reported and provisional** (Keith, 2026-12-09): IT DOES NOT (median 40.5, 5.8 below the fly); NOT CLOSER (13.0 ms); NOT AT MOST POSITIONS (7 of 25).

**Reported, not read:**
- **(B0)'s lines:** the right AT THE FLY'S SIZE, CLOSER and AS THE FLY AT MOST POSITIONS (16 of 25); the left none of the three (3 of 25).
- **The fastest loom** came within its margin at all 25 positions of both sides, under (B) and under (B0).
- **Each position's mean |error| under (B) against Part 107's:**
  - the right: lower at 16, higher at 6, the same at 3; the median change -0.3 ms;
  - the left: lower at 21, higher at 2, the same at 2; the median change -1.6 ms.
- **The positions whose Part 57 reading under (B) differs from Part 107's:** the right, **none**; the left, one: (-50, 6), IN PART to AS THE FLY.
- **The sides:** under (B), THE SIDES AGREE AS DISTRIBUTIONS (medians 45.4 and 40.5, 4.9 apart as printed, against the line of 5). Under (B0), THEY DO NOT (45.4 and 39.6). Part 107's were 45.2 and 39.5. The agreement under (B) is inside the line by about a tenth of a degree, on a side that is provisional. It is not to be leaned on.

**What moved, said plainly.** From Part 107 to (B) two things changed: the LC4 term's delay (19 to 10.8 ms) and then i2's (11 to 24.6 ms). (B0) has the first alone, so the two can be told apart.
- **LC4 at delta2 alone (Part 107 to (B0)):**
  - the right: median theta\* 45.2 to 45.4, median error 6.4 to 5.9; AS THE FLY 17 to 16, losing (45, 16);
  - the left: AS THE FLY 6 to 3, losing (-50, 11), (-60, 16) and (-45, 21); the median error unmoved at 15.1.
- **Then i2 at delta4 ((B0) to (B)):**
  - the right: the median theta\* unmoved (45.4), the median error 5.9 to 6.0; AS THE FLY 16 to 17, (45, 16) back;
  - the left: median theta\* 39.6 to 40.5, median error 15.1 to 13.0; AS THE FLY 3 to 7: the three back, and (-50, 6).
- **On the right the i2 delay moves the tail, not the middle.** The 90th percentile of the error fell from 18.9 to 15.3 ms. The largest falls are at the worst positions: (45, 11) 21.4 to 14.5 ms, (40, 6) 19.6 to 15.9, (45, 6) 17.9 to 15.8, (50, 6) 13.9 to 11.3. None of those four changed its reading (IN PART throughout).
- At Ache's position (50, 11), (B) is theta\* 47.2 with mean |error| 3.0 ms: Part 132's (b).

**Against the expectations (hand reasoning, written before any coupling):**
- The right AT THE FLY'S SIZE (80 % given), CLOSER (90 %) and AS THE FLY AT MOST POSITIONS (65 %) all came out.
- The right's error lower than Part 107's at 13 or more positions (65 %) came out: 16.
- The left AS THE FLY at more than 6 positions (60 %) came out: 7, by one position.
- **The reasoning was wrong in its mechanism.** It said the later peaks would raise the right's median theta\* toward the fly. The i2 delay left that median where (B0) has it (45.4). The 0.2 rise over Part 107 came from the LC4 term's delay. What the i2 delay did was lower the worst positions' errors.
- "Later peaks help the early positions but may push late ones out": no right position changed its reading either way.

**What it does not say.**
- Anything about positions beyond the patch.
- Anything about von Reyn's size delay (Part 132 (a)).
- That delta4 is the right delay for Ache's i2 term: a fit of peak times cannot say what a delay measures.
- Why the i2 delay helps the worst positions most. The coupled traces are not kept, and that was not read.
- Anything about the left beyond a report.

**What could follow (nothing registered).** Nothing is pressing from this round. Over the patch, (B) and Part 107 read the same on the right, position for position. (B) is the coupling with the lowest error at Ache's position and in the grid's tail. A later round that needs one coupling for the grids could take (B) and say so.

## Part 136. AN LC4-DRIVEN INHIBITOR IN PLACE OF `V_i2`, RESULT OF PART 134 (2026-12-13; `brain/lplc2PopulationGfLc4Inhibitor.json`, run once, committed unread at `36ac96536`, then read ONCE): **IN PART (r/v 20 ms outside its margin), CLOSER; IT DOES NOT do V_i2's job as well (5.6 ms against the base's 4.5); THE PEAK TIMES DO NOT TELL IT FROM A SMALLER LC4 WEIGHT (0.1 ms apart). AND IN THE BASE, V_i2 MOVES NO PEAK AT ALL**

**The checks before any reading.**
- Part 102's traces at Ache's position are Part 106 (b)'s population, frame for frame, with its s_v, sigmoid, scale and delay.
- The base reproduced Part 106 (b)'s four coupled peaks and Ache's exactly (time and height); the read checked this again.
- "(b)" reproduced Part 132's (b) rows exactly.
- The write would have stopped on any of these; it wrote.

**g by the budget:** the largest -W_i2 V_i2 on the r/v 40 ms run is 0.5200 mV; the largest L4(t; delta4) there is 0.3640 mV; so **g = 1.4287**. W's LC4 weight is then 1.62 - g = **0.1913**.

**THE PEAKS (ms; the fly's margin is 6.0 ms at r/v 10 and 20, 13.8 at 40, 33.6 at 80):**

| r/v | the fly | BASE (Part 106 (b)) | **LCI** | W | NONE | (b) (Part 132) | Ache's published |
|---|---|---|---|---|---|---|---|
| 10 | -2.0 | -1.3 | -2.3 (off -0.3) | -1.3 | -1.3 | -0.3 | -2.3 |
| 20 | -17.8 | -23.6 | **-24.6** (off -6.8, OUTSIDE) | **-24.6** (OUTSIDE) | -23.6 | -22.6 | -29.6 |
| 40 | -64.1 | -70.2 | -74.2 (off -10.1) | -74.2 | -70.2 | -67.2 | -81.2 |
| 80 | -163.0 | -168.4 | -168.4 (off -5.4) | -168.4 | -168.4 | -160.4 | -183.4 |
| **mean \|error\|** | | **4.5** | **5.6** | **5.8** | **4.5** | **3.0** | **12.4** |

**THE HEIGHTS (mV):**

| r/v | BASE | LCI | W | NONE | (b) |
|---|---|---|---|---|---|
| 10 | 2.058 | 1.534 | 1.489 | 2.058 | 2.010 |
| 20 | 2.751 | 2.379 | 2.229 | 2.751 | 2.730 |
| 40 | 2.756 | 2.577 | 2.519 | 2.758 | 2.743 |
| 80 | 2.401 | 2.331 | 2.319 | 2.411 | 2.388 |

**THE READINGS (registered), on LCI:**
1. **IN PART.** r/v 20 is outside its margin (off by -6.8 ms against 6.0, 1.13 of it); no r/v is beyond twice its margin.
2. **CLOSER TO THE FLY THAN ACHE'S MODEL** (5.6 ms against 12.4).
3. **IT DOES NOT.** LCI's mean |error| is 5.6 ms, the base's 4.5.
4. **THEY DO NOT.** LCI's and W's mean errors are 5.6 and 5.8 ms as printed, 0.1 apart against the line of 1.0.

**Reported, not read:**
- **Part 77's fastest loom:** LCI within its margin (off by -0.3 ms). So are the base, W, NONE and (b).
- **Against the fly:** the base AS THE FLY; W IN PART (r/v 20 outside, as LCI); NONE AS THE FLY; (b) AS THE FLY. All four CLOSER.

**What it shows, said plainly.**
- **In the base, `V_i2` has no job in the peak times.** NONE, with `W_i2 V_i2` removed and nothing in its place, has the base's four peak times exactly. The heights move by at most 0.010 mV (r/v 80). So reading 3 asked whether LCI does a job that, at this coupling, is nothing. Any inhibition that moves a peak can only do worse than the base. This is Part 121's lesson again: there, the coupled GF with no `V_i1` at all fit better than with it.
- **LCI moves the peaks earlier at r/v 10, 20 and 40,** by 1.0, 1.0 and 4.0 ms; r/v 80 does not move. It lowers the heights by 0.52, 0.37, 0.18 and 0.07 mV (25, 14, 6.5 and 3 %).
- **LCI and W have the same peak times at r/v 20, 40 and 80.** They differ only at r/v 10 (LCI -2.3 ms, W -1.3). With LC4's weight cut from 1.62 to 0.19, r/v 10's peak stays where the base has it. So at this coupling the fastest loom's peak time is not set by LC4's weight.
- **The same delay, the opposite direction.** Part 132's (b) puts `V_i2` itself at delta4 and moves the peaks later (1, 1, 3 and 8 ms): the best fit of any form (3.0 ms). LCI puts an LC4-shaped inhibition at the same delta4 and moves them earlier (1, 1, 4 and 0 ms). Both carry about the same largest inhibition on the r/v 40 run (0.52 mV: LCI by its budget, (b) because the Gaussian still reaches its peak), so what differs between them is mainly the inhibition's shape.

**Against the expectations (hand reasoning, written before the run):**
- g near 1.4, close to W_LC4: came out (1.43).
- **The peaks earlier:** came out at r/v 10, 20 and 40. **"Most at the slow looms" was wrong:** r/v 80 did not move, and the largest move was at r/v 40.
- Reading 3, IT DOES NOT (65 % given): came out.
- Reading 1, IN PART (50 %): came out.
- Reading 2, CLOSER (70 %): came out.
- **Reading 4, THE PEAK TIMES TELL IT FROM A WEIGHT (80 %): did not.** The reasoning was that W, with LC4 at a weight near 0.2, would lose the fastest loom. It was **wrong**: W's r/v 10 peak is the base's.
- W's fastest loom outside its margin (70 %): **did not**; it is within (off by 0.7 ms).

**What it does not say.**
- Whether SAD023 or PVLP010 is `V_i2`, or is not: a fit of peak times cannot say.
- Their strength: the budget was borrowed from `V_i2`.
- That glutamate inhibits at PVLP010's synapses: still an inference.
- Why `V_i2` at Ache's 11 ms moves no peak. The coupled traces are not kept, and that was not read.
- Anything about the left or the grid.
- Nothing in the default model changes.

**What could follow (nothing registered).** The control peak times cannot separate an LC4-driven inhibitor from a smaller LC4 weight (reading 4). A round that asks whether SAD023 and PVLP010 act on the Giant Fiber would need a measure other than these four peak times, and none is registered.

## Part 137. DIVISIVE PVLP011 OR A SMALLER WEIGHT ON DISCS THAT POP ON, RESULT OF PART 122 (2026-12-14; `brain/lplc2PopulationGfPopOn.json`, run once, committed unread at `248ca2093`, then read ONCE): **THEY DO NOT PART ON POP-ON DISCS. Every form's LPLC2 share is 0.00 mV at every size, so reading 2 is NOT READ. SEEN AFTER THE READ: the per-cell population does not respond to a disc that pops on at all, so this test could not tell the forms apart**

Keith, 2026-12-14: "Read S3B, run Part 122".

**What was seen before the run.**
- Before the registration (Part 122): line 71's summary of Figure S3B.
- Before the code: Figure S3B itself, while writing the reader. Its rough values were seen then; the read numbers were committed (`9ed458aaf`) before any model code. No model run on a pop-on disc was seen before the write.
- The gate's section 50 runs the pop-on code on fixtures only (a fake model, made-up traces). It never ran the population on a real pop-on disc.

**The fly's numbers** (`tools/ache2019FigS3B.py`, into `brain/ache2019FigS3B.json` at `9ed458aaf`; supplement sha256 in the file; e_read 0.0062 mV). The Giant Fiber's peak (mV) at 5, 10, 20, 30, 60 and 90 degrees:
- control: 1.29, 2.10, 3.13, 3.22, 2.61, 5.10;
- LPLC2 silenced: 1.30, 2.19, 2.04, 1.74, 1.28, 3.36;
- LPLC2's share (control less silenced): -0.01, -0.09, 1.09, 1.48, 1.32, 1.74.

**Settled at code time, before the run.** The registration left these open; they are said plainly here.
- **The figure has no markers.** Figure S3 is one raster image in the supplement (PDF page 4, 2640 x 1535), not vector shapes. S3B draws each series as a thick line over a translucent band, so Part 57's "each marker's centre" became each line's vertex:
  - each segment between two sizes is fitted on its edges, over the middle 60 % of its columns;
  - the vertex is where the fitted centrelines reach the size's tick;
  - where one line is drawn over the other (control under LPLC2-silenced, from 5 to 10 degrees), the hidden line's centre is its free edge less half its measured thickness.
  The two segments meeting at each inner size agree to 0.003 mV. e_read is 0.006 mV, about half a pixel.
- **The disc's onset as Ache's model sees it.** A disc that pops on has an expansion speed only at the instant it appears. The model's components take dtheta/dt as the 1 ms grid's own change: theta / 1 ms over the one frame the disc appears in, and 0 after. The step's edge sits a quarter frame before t = 0, so no time on the grid lands on it.
  - Von Reyn's sigmoid saturates on that speed, so the LC4 term is one frame at its ceiling (about 0.40 mV before W_LC4) at d1 = 19 ms.
  - Each other component comes on at the frame its delay names: V_i2 at 11 ms, V_i1 at 38 ms.
- **Before the disc:** 20 ms of blank frames (the loom's own pre-hold length). The disc is then held for the 200 ms the registration names, and the run ends with it still on.
- **The checks before the write.** Nothing would have been written unless both held:
  - the route's r/v 10 ms loom is Part 102's at Ache's position, frame for frame (274 frames, 83 counted cells);
  - Part 121's gain is the budget's on Part 102's r/v 40 ms trace.
  Both held. The read recomputed every share from the committed traces and checked them.

**The code** (`8a240c7a9`): `brain/lplc2Population.mjs` (`popOnTimeline`, `popOnStimulus`, `popOnRun`, `gfPopOn`, `popOnShares122` and the readings); `tools/ship/takeLplc2Population.mjs --gf --per-cell --pop-on [--write | --read]`. It is gated in `brain/lplc2Population-selfcheck.mjs` section 50: 20 rows, 451 in all. 80 mutants, 80 red. On the first pass 77 were red; the gate gained rows for the other three before the run (logged in the gate's header).

**THE PEAKS (mV, the time after onset in ms; "silenced" is the same form with W_LPLC2 = 0):**

| size | the fly: control | the fly: silenced | the fly: share | DIV | SUB | BASE | NONE | each form's share |
|---|---|---|---|---|---|---|---|---|
| 5 | 1.29 | 1.30 | -0.01 | 0.20 at 19 | 0.20 at 19 | 0.20 at 19 | 0.20 at 19 | 0.00 |
| 10 | 2.10 | 2.19 | -0.09 | 0.15 at 18 | 0.15 at 18 | 0.15 at 18 | 0.15 at 18 | 0.00 |
| 20 | 3.13 | 2.04 | 1.09 | 0.00 at -20 | 0.00 at -20 | 0.00 at -20 | 0.00 at -20 | 0.00 |
| 30 | 3.22 | 1.74 | 1.48 | 0.00 at -20 | 0.00 at -20 | 0.00 at -20 | 0.00 at -20 | 0.00 |
| 60 | 2.61 | 1.28 | 1.32 | 0.21 at 18 | 0.21 at 18 | 0.21 at 18 | 0.21 at 18 | 0.00 |
| 90 | 5.10 | 3.36 | 1.74 | 0.22 at 19 | 0.22 at 19 | 0.22 at 19 | 0.22 at 19 | 0.00 |

At every size, each form's silenced peak is its control peak as printed.

**THE READINGS (registered):**
1. **THEY DO NOT PART ON POP-ON DISCS.** DIV's and SUB's shares differ by at most 0.000 mV (the line is 0.3). Neither share has a half size: each share's largest value is 0, so it never passes half of it.
2. **NOT READ** (reading 1 is not PART). As printed beside it: mean |error| of the share against the fly's, DIV 0.956 mV, SUB 0.956 mV.

**Reported, not read:**
- **BASE's and NONE's shares:** 0.00 at every size; mean |error| 0.956 mV each.
- **Each form's control peak less the fly's** (DIV, SUB, BASE and NONE alike): -1.09, -1.95, -3.13, -3.22, -2.39 and -4.89 mV. Mean |error| 2.777 mV. Within 1 mV at every size: **NO**; it is within 1 mV at none.

**SEEN AFTER THE READ, NOT REGISTERED.** These come from one look at the committed traces after the read, plus Ache's constants.
- **The population's trace is exactly 0 at every frame for 10, 20, 30, 60 and 90 degrees.** At 5 degrees it is positive on 199 of 220 frames. Its largest value is 4.3e-4 of the population's unit, at 143 ms; at Part 102's scale that is 4e-16 mV. On the looms, L's peak is 1.7 mV.
- **So L is 0 and the forms have nothing to act on.** DIV divides L by (1 + b L) and SUB multiplies it by 0.567. Both leave 0 as 0, and so does W_LPLC2 = 0. That is why every form's share is 0 and every form's peak is NONE's.
- **Every model peak is von Reyn's one-frame LC4 term, minus V_i2.**
  - The LC4 term is W_LC4 x about 0.40 mV, about 0.64 mV for one frame at 19 ms. The 3-frame smoothing spreads it over three frames, about 0.215 mV each, so the peak is a three-frame plateau printed at 18 or 19 ms.
  - V_i2 (on from 11 ms, a Gaussian of size with its peak -0.52 mV at 26 degrees) is -0.014, -0.063, -0.387, -0.456, -0.000 and -0.000 mV at the six sizes. That gives 0.20, 0.15, 0.21 and 0.22 at 5, 10, 60 and 90 degrees.
  - At 20 and 30 degrees, V_i2 is larger than the smoothed LC4 term, so the trace never rises above 0. The printed peak is then the first blank frame (0.00 at -20 ms).
  - V_i1 (on from 38 ms, BASE only) is not an inhibition at the small sizes: W_i1 V_i1 is +0.131 and +0.128 mV at 5 and 10 degrees. With V_i2, BASE's trace then holds at 0.117 and 0.065 mV, below the LC4 plateau. At 20 to 90 degrees the sum is negative (-0.271 to -1.067 mV). So BASE's peaks are NONE's.
- **Why the population gives nothing was not read.** A disc that appears in one frame moves nowhere, and the population's cells read motion maps (`brain/lplc2Population.mjs`).

**What it shows, said plainly.**
- **The registration's premise was wrong for this model.** Part 122's WHY said that pop-on discs "drive the population by size alone: small discs give a small L, large discs a large one". That is true of Ache's own LPLC2 component, a Gaussian of size (C3). It is not true of the per-cell population that takes that component's place in the coupled Giant Fiber: the population gives no L on a pop-on disc. So this test **could not** tell DIV from SUB. The registered reading, THEY DO NOT PART, stands as read, but it does not say the forms would agree on a stimulus that drives L.
- **The model's pop-on response is a small fraction of the fly's.** The model's control peaks are 0 to 0.22 mV; the fly's are 1.29 to 5.10. The fly's LPLC2-silenced series alone (1.28 to 3.36 mV) is 5.8 to 15 times the model's largest peak (0.22 mV), and in the fly that series is mostly LC4's: line 71 says LC4 silencing abolishes the pop-on almost completely. The model's LC4 term is driven by expansion speed and sees the onset for one frame only.
- **From 20 degrees up the fly's LPLC2 share is 1.09 to 1.74 mV; the model's is 0.** The fly's LPLC2 cells respond to a disc that appears; the model's motion-built cells do not.

**Against the expectations (hand reasoning, written before the run):**
- **Reading 1, PART (65 %): did not come out.** The reasoning ("L's range over pop-on sizes is wide, and DIV takes most off the top") assumed the population responds to size. It does not respond at all.
- Reading 2: not reached; its expectations were conditional on PART.
- **The model's control peaks within 1 mV of the fly's at every size (25 %): did not come out**, which is the side given 75 %. The miss is far larger than the reasoning allowed: 1.09 to 4.89 mV.

**What it does not say.**
- Which of DIV and SUB is right, or whether PVLP011 acts divisively. The test did not reach them: L was 0.
- That the forms would not part on a stimulus that drives the population (Part 122's own alternatives, two looms at once or a loom after a long dim, were not run).
- Whether the fly's LPLC2 cells respond to the appearance itself, to the edge's sudden motion, or to something else. The model's LPLC2 shares nothing with the fly here, so it cannot say.
- Anything about the left or the grid. Nothing in the default model changes.

**What could follow (nothing registered).**
- A pop-on stimulus cannot tell DIV from SUB in this model; a stimulus that drives L could. Part 122's backlog entry named two: two looms at once, or a loom after a long dim. Either would need its own registration and the fly's numbers to compare with.
- That the model has no pop-on response at all is a finding about the model, not about PVLP011. Matching the fly's pop-on series would need an LPLC2 and an LC4 term that respond to an appearance. None is registered.

## Part 138. DIVISIVE PVLP011 OR A SMALLER WEIGHT: LPLC2'S SHARE OF THE LOOMING RESPONSE, REGISTERED (2026-12-14; backlog `fly-pvlp011-loom-share`; before its code, before the figure is read and before any run)

Keith, 2026-12-14: "Register loom round" (the way on that Part 137 named first).

**WHY.** Part 137 could not tell PVLP011's divisive form (DIV, b 0.449) from a smaller LPLC2 weight (SUB, W_LPLC2 x 0.567): the population gives no response to a disc that pops on, so the forms had nothing to act on. On a loom the population does respond (L's peak 1.700 at r/v 40 ms). Ache 2019 recorded the Giant Fiber on looms with LPLC2 silenced as well as in control (Figure 2E). So LPLC2's share of the looming peak (control less LPLC2-silenced) can be compared, form by form, with the fly's. Part 121 said that whether PVLP011 matters "must be asked of something else -- the GF's response AMPLITUDE"; this asks it of the amplitude.

**SEEN BEFORE THIS WAS WRITTEN:**
- Parts 1 to 137.
- **Model heights on this exact coupling: Part 97 printed BASE's control peaks, 2.05, 2.67, 2.71 and 2.39 mV at r/v 10, 20, 40 and 80 ms.** Part 136 printed BASE's and NONE's on Part 106 (b)'s coupling (a different LC4 delay), 2.06 to 2.76 mV.
- **Not seen:** DIV's, SUB's or NONE's heights on this coupling (Part 121 printed peak times only); any model peak with W_LPLC2 = 0 on a loom.
- **Ache 2019's article** (`mmc4.pdf`, the 19 pages Keith supplied, sha256 79952c90..., the file Part 57 read Figure 4B from). For this registration, only the legends of Figures 2, 3 and 4 were printed, and with them one Results paragraph. What they say:
  - Figure 2D/E: "Population-averaged GF looming responses in control LC11-silenced (LC11 x Kir) and LPLC2-silenced (LPLC2 x Kir) flies"; "(E) Peak (non-transient) depolarization during looming with different r/v values (p < 0.005 for each comparison)"; mean +- SEM. **So the fly's control and LPLC2-silenced peaks differ at every r/v Figure 2E plots.** Its points were not looked at.
  - Figure 2F/G: the tonic and transient hyperpolarization after the loom stops, "All p > 0.5 (F) and > 0.3 (G)" (control against LPLC2 x Kir).
  - Figure 3: the response after LPLC2 silencing is proportional to angular velocity; Figure 3F compares constant-velocity peaks for control, LC4 x Kir and LPLC2 x Kir.
  - Figure 4A: Ache's tonic inhibition is "LC4- and LPLC2-independent".
  - The Results paragraph: the residual of control less the sum of the LPLC2-silenced and LC4-silenced responses "was negative or close to zero throughout the response".

**THE FLY'S NUMBERS (fixed now, read before the model code):** Ache 2019 Figure 2E, the control (LC11 x Kir) and LPLC2-silenced (LPLC2 x Kir) series, the Giant Fiber's peak (non-transient) depolarization at each r/v, **read off the figure by Part 57's method** into `brain/ache2019Fig2E.json`, with the article's sha256, committed before any model code. The means are read; the SEM bars are not part of any reading. **LPLC2's share** at each r/v is control less LPLC2-silenced. The readings use the r/v that Figure 2E plots and Part 102's traces have (10, 20, 40, 80 ms). If fewer than three are common, nothing is run and the round is registered again.

**THE MODEL (fixed now): Part 121's coupling and forms, unchanged.** `gfWithPvlp011` on Part 102's committed traces at Ache's position (azimuth 50, elevation 11; `brain/lplc2PopulationGfGridSigmoidRight.json`), with Part 97's sigmoid, s_v, scale and delay, and Part 121's b and a (`pvlpGain110` on the r/v 40 ms trace). Four forms:
- DIV (b 0.449) and SUB (W_LPLC2 x 0.567), each with `V_i1` removed;
- BASE (Part 97, with `V_i1`);
- NONE (no inhibition).
Each form's peak is its largest smoothed potential over the run, as Part 121 timed it. **"LPLC2 silenced" in the model is the same form with W_LPLC2 = 0.** In DIV and SUB that removes PVLP011's action too (it acts on L), so DIV's, SUB's and NONE's silenced peaks are the same (LC4 and `V_i2` alone). BASE keeps `V_i1`, which Ache made LPLC2-independent. Nothing is refitted.
- **The checks before the write:** the base's four peak times are Part 97's (as Part 121 checked), and the gain is Part 121's committed b and a. Else nothing is written.
- **The model's peak on a loom has no onset transient:** the loom's LC4 term is its analytic speed from 10 degrees, not a step. So it is compared with the fly's non-transient peak as it is.

**THE READINGS (fixed now; the lines are Part 122's, unchanged):**
1. **DO THE FORMS PART ON LOOMS?** DIV and SUB **PART** if their LPLC2 shares differ by at least 0.3 mV at one r/v or more; else **THEY DO NOT PART ON LOOMS**. This needs no fly number and is read first.
2. **WHICH IS NEARER THE FLY?** Only if reading 1 is PART: the mean |error| of each form's share against the fly's, over the common r/v. **DIV NEARER** or **SUB NEARER** if one is lower by at least 0.2 mV; else **NEITHER IS NEARER**.
3. **DOES THE MODEL'S LPLC2 CARRY THE FLY'S SHARE?** Read whatever reading 1 says, on BASE (the model as it stands). At each common r/v, BASE's share less the fly's:
   - **AS THE FLY'S** if within 0.5 mV at every r/v;
   - **BELOW THE FLY'S** or **ABOVE THE FLY'S** if below (or above) it by more than 0.5 mV at every r/v;
   - else **IN PART**.
   The 0.5 mV is a stated choice: about a fifth of the model's control peaks (2.05 to 2.71 mV).
4. **Reported beside them (no reading):**
   - each form's control peak, and the silenced peak, against the fly's control and LPLC2-silenced series;
   - DIV's, SUB's and NONE's shares against the fly's under reading 3's words;
   - Ache's published model (its linear LC4, its Gaussian LPLC2 term) the same way, control and W_LPLC2 = 0.

**EXPECTATIONS (hand reasoning, before the run).**
- **Reading 1: PART about 30 %.** The budget makes DIV and SUB equal exactly at L = 1.700, r/v 40's peak. Below it DIV is higher by at most 0.197 mV (at L 0.73, after W_LPLC2). Above it SUB is higher, by 0.3 mV once L passes 2.40. So the forms part by the line only if L passes about 2.4 at some r/v, or if they move the peak's time enough to change its height. L's peaks at r/v 10, 20 and 80 have not been seen.
- Reading 2, given PART: SUB NEARER 40 %, DIV NEARER 30 %, NEITHER 30 %.
- **Reading 3: IN PART 45 %, AS THE FLY'S 20 %, ABOVE 20 %, BELOW 15 %.** The model's LC4 term saturates (von Reyn's sigmoid), so its silenced peak stays well under 1 mV. Figure 3 says the fly's silenced response grows with angular velocity, so it should be largest at r/v 10. The model's share should then be above the fly's at the fast looms and nearer at the slow ones.
- The model's silenced peaks below the fly's LPLC2-silenced peaks at every common r/v: about 70 %.

**What it would not say.**
- That PVLP011 is the inhibition: a fit of one figure cannot.
- Anything of the tonic hyperpolarization after the loom (Figure 2F). DIV and SUB carry none, and it is not measured here.
- Anything of LC17's drive or of the left side.
- DIV NEARER would say a divisive form at LPLC2's output fits LPLC2's looming share better than a smaller weight; SUB NEARER, that the share too asks for no divisive inhibition.
- Nothing in the default model changes.

**The code, after this is committed and the figure is read:**
- `brain/lplc2Population.mjs`: the four forms' control and silenced peaks and shares on the committed traces, and the readings. Gated in `brain/lplc2Population-selfcheck.mjs` section 51, sabotage-proved.
- `tools/ship/takeLplc2Population.mjs --gf --per-cell --loom-share [--write | --read]` writes `brain/lplc2PopulationGfLoomShare.json` once. It is committed unread, then read once.

## Part 139. DIVISIVE PVLP011 OR A SMALLER WEIGHT ON LOOMS, RESULT OF PART 138 (2026-12-15; `brain/lplc2PopulationGfLoomShare.json`, run once, committed unread at `6681647b0`, then read ONCE): **THEY DO NOT PART ON LOOMS (0.189 mV apart at most; the line is 0.3), so reading 2 is NOT READ. BASE's LPLC2 share: IN PART (below the fly's by 1.8 mV at r/v 10 and 20, by 0.71 at 40, within 0.5 only at 80). Every form carries less of the looming peak through LPLC2 than the fly does, and PVLP011's two forms carry the least**

Keith, 2026-12-14, to "Shall I read Figure 2E, then code, gate and run Part 138 once?": "Yes".

**What was seen before the run.**
- Before the registration (Part 138): the legends of Figures 2, 3 and 4 and one Results paragraph, as Part 138 lists. Figure 2E's points were not looked at.
- Before the code: Figure 2E itself, while writing the reader. Its values were seen then (the control series above the LPLC2-silenced one, about 3 to 5 mV against about 0.5 to 1 mV). The read numbers were committed (`9dd26ccc8`) before any model code.
- The gate's section 51 runs the round's code on fixtures only (made-up traces and an LC4 term of my own). While adding its whole-grid row I ran Ache's published model under two fixture weightings (LPLC2 alone, delayed 200 ms; LPLC2 alone, reversed), on zero traces. Neither is the round's model; no model peak of the round was seen before the write.
- The `--write` printed only the file name. The gate's last row then ran `--read` to check it prints the readings; the gate prints only the row's label, and that output was not looked at. The read below is the one look.

**The fly's numbers** (`tools/ache2019Fig2E.py`, into `brain/ache2019Fig2E.json` at `9dd26ccc8`; the article's sha256 is Part 57's; e_read 0.000031 mV). The Giant Fiber's peak (non-transient) depolarization (mV) at r/v 10, 20, 40 and 80 ms:
- control (LC11 x Kir, N = 6): 4.04, 4.85, 3.92, 3.25;
- LPLC2 silenced (LPLC2 x Kir, N = 5): 0.90, 0.96, 0.77, 0.51;
- LPLC2's share (control less silenced): 3.14, 3.89, 3.15, 2.74. That is 78 to 84 % of the control peak.

**Settled at code time, before the run.** The registration left these open; they are said plainly here.
- **The figure is vector-drawn and has no markers.** Figure 2 is on PDF page 5, drawn as strokes. The reader finds panel E by its letter, checks the key in panel D (LC11 x Kir black, LPLC2 x Kir blue), fits the y axis on its 7 ticks (labels 0 to 6 mV; residual 0.000029 mV) and the x axis on its 8 log-spaced ticks (labels 10, 20, 40, 80; residual 0.0006 pt). Each series is one stroked line with 4 vertices on the labelled ticks, so Part 57's "each marker's centre" became each vertex.
  - The SEM bars are used only as a cross-check: each bar's centre sits within 0.000031 mV of its vertex. They are in the file and in no reading.
  - The reader itself is not gated. Section 51 pins the numbers it wrote, the article's sha256 and the page.
- **Ache's published model** runs on the same 1 ms grid, from the loom's first frame to its last, with its own linear LC4 term; its silenced run is the same with W_LPLC2 0.
- **The common r/v are all four** (10, 20, 40 and 80 ms).
- **The checks before the write** all held: Part 102's grid at Ache's position is Part 97's and Part 121's (sigmoid, s_v, scale, delay, every r/v); the figure is Part 138's read of Part 57's article; Part 121's gain is the budget's on the r/v 40 ms trace; every form's control peak time is Part 121's, the base's Part 97's, and Ache's Part 121's. The read recomputed every peak from the committed traces and checked them.

**The code** (`409690bd7`): `brain/lplc2Population.mjs` (`LOOM138`, `loomShares138`, `commonRvs138` and the readings `readPart138`, `shareError138`, `readNearer138`, `readCarry138`); `tools/ship/takeLplc2Population.mjs --gf --per-cell --loom-share [--write | --read]`. It is gated in `brain/lplc2Population-selfcheck.mjs` section 51: 18 rows, 469 in all. 107 mutants, 107 red. On the first pass 104 were red; the gate gained a row and a guard for the other three before the run (logged in the gate's header).

**THE PEAKS (mV; "silenced" is the same form with W_LPLC2 = 0; share = control less silenced):**

| r/v (ms) | the fly: control / silenced / share | DIV | SUB | BASE | NONE | Ache's model |
|---|---|---|---|---|---|---|
| 10 | 4.04 / 0.90 / 3.14 | 1.58 / 0.65 / 0.93 | 1.39 / 0.65 / 0.74 | 2.05 / 0.73 / 1.32 | 1.96 / 0.65 / 1.32 | 3.27 / 2.15 / 1.13 |
| 20 | 4.85 / 0.96 / 3.89 | 1.81 / 0.64 / 1.16 | 1.72 / 0.64 / 1.07 | 2.66 / 0.60 / 2.06 | 2.62 / 0.64 / 1.97 | 2.86 / 0.92 / 1.94 |
| 40 | 3.92 / 0.77 / 3.15 | 1.65 / 0.59 / 1.06 | 1.64 / 0.59 / 1.06 | 2.71 / 0.27 / 2.44 | 2.70 / 0.59 / 2.12 | 2.65 / 0.21 / 2.44 |
| 80 | 3.25 / 0.51 / 2.74 | 1.45 / 0.36 / 1.09 | 1.41 / 0.36 / 1.05 | 2.39 / 0.08 / 2.31 | 2.41 / 0.36 / 2.05 | 2.54 / 0.08 / 2.46 |

Each model cell is control / silenced / share. The control peak times are Part 121's (BASE's Part 97's) and are not repeated here.

**THE READINGS (registered):**
1. **THEY DO NOT PART ON LOOMS.** DIV's and SUB's shares differ by 0.189 mV at most, at r/v 10 ms (the line is 0.3).
2. **NOT READ** (reading 1 is not PART). As printed beside it: mean |error| of the share against the fly's, DIV 2.166 mV, SUB 2.248 mV (0.082 apart; the line would have been 0.2).
3. **IN PART.** BASE's share less the fly's: -1.82, -1.83, -0.71 and -0.43 mV. It is below by more than 0.5 mV at r/v 10, 20 and 40, and within 0.5 mV only at 80, so neither BELOW nor AS THE FLY'S.

**Reported, not read:**
- **Under reading 3's words:** DIV, SUB and NONE are BELOW THE FLY'S (by 1.65 to 2.73, 1.69 to 2.82 and 0.69 to 1.92 mV). Ache's published model is IN PART (-2.01, -1.95, -0.71, -0.28).
- **Mean |error| of the share:** BASE 1.195, NONE 1.365, Ache's model 1.238, DIV 2.166, SUB 2.248 mV.
- **Control peaks less the fly's:** BASE -1.99, -2.19, -1.21, -0.86; DIV -2.46, -3.04, -2.27, -1.80; SUB -2.65, -3.13, -2.27, -1.84; NONE -2.08, -2.23, -1.21, -0.84; Ache's model -0.77, -1.99, -1.26, -0.72 mV. Every model is below the fly's control at every r/v.
- **Silenced peaks less the fly's:** BASE -0.17, -0.36, -0.50, -0.43; DIV, SUB and NONE (one run) -0.26, -0.32, -0.18, -0.15; Ache's model +1.24, -0.04, -0.56, -0.43 mV.

**What it shows, said plainly.**
- **The forms could part only where L passes about 2.4; they did not get there.** The budget makes DIV and SUB equal at L 1.700 (r/v 40's peak), and below it DIV is higher by at most 0.197 mV. The registration said both. DIV's share is at or above SUB's at every r/v: 0.19, 0.09, 0.00 and 0.04 mV higher. That is the pattern the budget gives when L stays at or under 1.7 (inferred from the heights; L's peaks at r/v 10, 20 and 80 were not printed). So on these four looms the two forms give peaks within 0.2 mV of each other.
- **The fly's LPLC2 share is larger than any model's whole looming peak except Ache's at r/v 10.** The fly's share is 2.74 to 3.89 mV; BASE's control peak is 2.05 to 2.71. The model's silenced peaks are near the fly's (BASE 0.17 to 0.50 mV below, DIV, SUB and NONE 0.15 to 0.32 mV below, at every r/v). So nearly all of the model's shortfall against the fly's looming peak sits in LPLC2's part.
- **PVLP011's forms move the share away from the fly's.** From the printed shares, NONE's less DIV's is about 0.39, 0.81, 1.06 and 0.96 mV; less SUB's, about 0.58, 0.90, 1.06 and 1.00. Each takes that much more off a share that is already short. On Figure 2E, adding Part 121's inhibition in either form makes the fit worse (mean |error| 2.17 and 2.25 against NONE's 1.37). This is reported, not read.
- **Ache's own published model is also short of the fly's control peak** (by 0.72 to 1.99 mV) and of its share at the fast looms. So at least part of the shortfall is shared with Ache's own model, not this population's alone. No model height in this project has been fitted to Figure 2E, and nothing was refitted for this round.
- **Ache's model's silenced peak at r/v 10 is 2.15 mV, 1.24 above the fly's.** Its LC4 term is linear in the expansion speed, which is largest on the fastest loom. With von Reyn's saturating LC4 (Part 97's sigmoid, in all four forms) the silenced peaks there are 0.65 mV (DIV, SUB, NONE) and 0.73 (BASE, with V_i1).

**Against the expectations (hand reasoning, written before the run):**
- **Reading 1, PART (30 %): did not come out.** THEY DO NOT PART was the side given 70 %, and the registration's own bound held: 0.189 against the at-most-0.197 it named.
- Reading 2: not reached; its expectations were conditional on PART.
- **Reading 3, IN PART (45 %): came out, but the reasoning behind it was wrong in direction.** The registration expected the fly's silenced response to be largest at r/v 10 (from Figure 3) and the model's share to be ABOVE the fly's at the fast looms. The fly's silenced peak is 0.90 at r/v 10 and 0.96 at 20, about the same. The model's share is BELOW the fly's by 1.8 mV at the fast looms and nearest at the slowest. IN PART came out because r/v 80 lands within 0.5 mV, not because the share crosses the fly's.
- The reasoning's premise that the model's silenced peak "stays well under 1 mV" held for all four forms (0.08 to 0.73 mV), not for Ache's published model at r/v 10 (2.15).
- **The model's silenced peaks below the fly's at every common r/v (70 %): came out** for all four of Part 121's forms (BASE by 0.17 to 0.50 mV, the others by 0.15 to 0.32). It did not for Ache's published model (above by 1.24 at r/v 10), which the expectation did not name.

**What it does not say.**
- Which of DIV and SUB is right, or whether PVLP011 acts divisively. On these looms the two differ by less than 0.2 mV and reading 2 was not read.
- That PVLP011 is not there. The share fits worse with either form than with NONE, but Ache's own model is short of the fly's heights too, so a fit to Figure 2E's amplitudes would have to come first.
- Anything about the tonic hyperpolarization after the loom (Figure 2F), LC17, the left side or the grid. Nothing in the default model changes.

**What could follow (nothing registered).**
- **Why the model's LPLC2 share is short of the fly's.** The population's L, scale and W_LPLC2 were set on peak TIMES (Parts 97 and 121), never on Figure 2E's heights. Whether a scale fitted to one r/v's share holds at the other three would be a registered fit with a held-out r/v.
- **A stimulus where L passes 2.4** would let DIV and SUB part (Part 122's backlog named two looms at once, or a loom after a long dim). Each would need the fly's numbers to compare with.

## Part 151. A RESPONSE TO THINGS THAT APPEAR, FITTED TO LPLC2'S OWN CALCIUM (KLAPOETKE 2017) AND TESTED ON FIGURE S3B, REGISTERED (2026-12-23; backlog `fly-lplc2-pop-on-blind`; before its code and before any run)

Keith, to a list of five suggested rounds whose fifth was "Give the fly model a sense of things appearing suddenly": "Let's do all 5 items". (140 to 150 are line B's numbers, so this file skips them: one number, one round.)

**WHY.** The model's LPLC2 cells read motion only, and a disc that pops on and holds has none, so they give exactly nothing (Part 137). In the fly, silencing LPLC2 takes 1.1 to 1.7 mV off the Giant Fiber's answer to popped discs of 20 degrees and up (Ache 2019 Figure S3B). The backlog asked for a front end that answers an appearance, fitted to a fly figure other than S3B, with S3B kept as the test.

**THE FLY'S NUMBERS (fixed now, `brain/klapoetke2017FigED4.json`, read by `tools/klapoetke2017FigED4.py`, committed with this registration).** Klapoetke et al. 2017 (Nature 551:237), Extended Data Figure 4: calcium in single LPLC2 axons, ten cells of seven flies, each disc centred on the cell's own receptive field, dark on a 50 % background and held 2 s before it moves; every number is a per cent of the same cell's peak to a dark disc growing from 5 to 60 degrees (edge 10 degrees/s).
- **THE FIT (panel h's circles, the disc that has just appeared): 3.60, 6.47, 3.02 and 1.13 % at 5, 20, 40 and 60 degrees** (reading error about 0.2). The circle at 20 is near the largest value (7.8) of panel g's mean trace while that disc is held, not its middle (3.5), so a circle is taken as the peak during the hold. A circle hides its own error bar, so the 95 % interval is known only to be shorter than the circle's radius, 7.5.
- **HELD OUT, THE SAME TEN CELLS (panel b):** five stimuli that none of them answered. The highest single cell gave 5.05 % (a dark disc contracting), 4.56 (a bright disc contracting), 4.87 (a 60 degree disc that darkens in place as much as the growing one does), 5.79 (a dark ring contracting) and 6.62 (a bright ring contracting).
- **HELD OUT, ANOTHER LAB'S MEASUREMENT:** Figure S3B's LPLC2 share, -0.01, -0.09, 1.09, 1.48, 1.32, 1.74 mV at 5, 10, 20, 30, 60 and 90 degrees (Part 137's numbers, unchanged).
- The calcium's decay, off panel g's three mean traces: 1.870, 2.234 and 1.323 s.

**SEEN BEFORE THIS WAS WRITTEN:** all the numbers above (the figure was looked at, then read); Parts 1 to 139 and line B's Part 131; and a sum on paper, of how much of a circle of each size lies inside the cell's four sub-fields, which favoured the form EDGE below over AREA. **Not seen:** any run of either form.

**THE TWO FORMS (fixed now), one free constant each.** Layer 1 gets one new map, q: at each pixel, the product a half-detector would give if both its inputs saw that same pixel (the delayed arm times the undelayed one, the ON path's plus the OFF path's, the low-pass of the step before, as in the detector itself). It is the detector's own answer to a change at one place: after a disc appears it peaks at about 70 ms and is under 5 % of that peak after half a second.
- **EDGE.** The motion maps get g (q here - q at the next pixel), along x and along y, before the cell reads them. This is what Gruntman et al. measured in T4 (2018) and T5 (2019) with bars flashed in place: excitation on the side motion comes from, inhibition on the side it goes to. Inside a large disc the two cancel; at its edge they do not, and the edge looks for a moment as if it moved outwards. Nothing else in the cell changes: its sub-fields, its opposing and tangential inhibitions and its squaring read the new maps as they read the old.
- **AREA.** Each of the cell's four sub-fields gets g times the sum of q over it, with no inhibition: a plain response to darkening (or brightening) anywhere in the sub-field. This is the backlog's "luminance-change" response taken literally.

**THE CELLS.** The right population's 83 counted cells at Ache's position, each with its own sub-fields (Parts 76, 85, 102). For Klapoetke's stimuli each cell sees the disc centred on itself, as in the experiment; the four sizes' percentages are each cell's own, then averaged over the cells. For S3B and the looms the cells sit where Part 122 put them.

**THE CALCIUM.** The cell's output through one exponential decay, 1.870 s (the middle of the three), no rise time (none can be read off the figure). A percentage is a peak over the same cell's peak to the growing disc, which is run with the same g. 1 ms steps; one uniform frame, then the disc for 2 s, then the motion, then 1 s more.

**THE FIT.** g is the least-squares value over the four circles: with the growing disc's peaks held, the static peaks go as g squared, so it is a closed form, repeated with the growing disc rerun at the new g until g moves by less than 1 part in 10,000.

**THE BAND.** Four more fits, one constant changed at a time: the decay 1.323 s; the decay 2.234 s; a rise of 0.2 s (assumed, not read) before the decay; and 1.13 % taken off every circle (the 60 degree circle's own value, the most noise a peak could have added to all four). Readings 3 and 4 are given only if all five fits agree; if not, the word is NOT SETTLED and the odd ones are named.

**THE READINGS (fixed now).**
1. **DOES IT FIT THE CELLS?** For each form, the root-mean-square miss over the four circles: **FITS** at 1.0 or less (the circles' own spread about their mean is 1.91, so a fit explains at least about three quarters of it), else **DOES NOT FIT**. The form with the smaller miss is **the better form**, and readings 2 to 5 are its; the other's are printed beside them, not read.
2. **ARE THE SILENT STIMULI STILL SILENT?** The model's mean peak from the motion's start to 1 s after its end, for the five stimuli of panel b: **SILENCE KEPT** if none is above the fly's highest cell. A stimulus that is above it with g = 0 as well is set aside and named. Else **SILENCE LOST**, naming them.
3. **DOES IT MAKE THE GIANT FIBER'S SHARE?** Part 122's popped discs through the default coupling (BASE, Part 97's, with the population's scale set again by Part 44's rule on its own r/v 40 ms loom): the mean of the model's LPLC2 share over 20, 30, 60 and 90 degrees against the fly's (1.41 mV). **TOO SMALL** below half of it, **THE FLY'S SIZE** from half to one and a half, **TOO LARGE** above.
4. **WHAT WOULD S3B ASK OF THE CELLS?** g fitted instead to S3B's six shares by least squares. If the miss that is left is above 0.5 mV (root-mean-square; with no response at all it is 1.17): **NO SIZE OF IT MAKES S3B'S SHARES**. Otherwise the circles that g implies are compared with the fly's: **THE TWO MEASUREMENTS CANNOT BOTH HOLD** if any is more than 7.5 above (the circle's radius, the widest error bar it could hide), else **THEY CAN BOTH HOLD**.
5. **IS THE LOOM'S TIMING KEPT?** The Giant Fiber's four peak times against the fly's (Figure 4b): **KEPT** if the mean miss is at most 1.0 ms worse than with g = 0, else **LOST**.

**WHAT EACH OUTCOME WOULD MEAN.**
- FITS, SILENCE KEPT, THE FLY'S SIZE, KEPT: the model has an appearance response measured in the cells themselves that also makes the Giant Fiber's. It becomes an option of the population. The default stays as it is until Keith says otherwise.
- TOO SMALL, with NO SIZE or CANNOT BOTH HOLD: what LPLC2's cells were seen to do when a disc appears is not enough, in this model, for what silencing LPLC2 does to the Giant Fiber. The gap is then between two fly measurements as this model joins them, not a missing front end, and it is recorded as a stated limit.
- Anything else is reported as read, and the backlog entry keeps what is left.

**THE CHECKS (nothing is written unless all hold).** With g = 0: the r/v 10 ms loom is Part 102's at Ache's position and the six popped discs are Part 122's committed traces, frame for frame; and the four Giant Fiber peak times are Part 97's.

**EXPECTATIONS.**
- EDGE is the better form: 85 %. It FITS: 35 % (on paper the 5 degree circle is too high for it).
- SILENCE KEPT: 75 %. AREA loses it on the disc that darkens in place: 80 %.
- Reading 3: TOO SMALL 55 %, THE FLY'S SIZE 15 %, TOO LARGE 10 %, NOT SETTLED 20 %.
- Reading 4: NO SIZE 60 %, CANNOT BOTH HOLD 20 %, THEY CAN 10 %, NOT SETTLED 10 %. The reason: at 60 and 90 degrees a disc's edge lies 30 and 45 degrees from its centre. A cell in the middle does not reach it, and a cell sitting on it is pulled one way by one sub-field and the other way by the opposite one.
- KEPT: 80 %.

**What it would not say.** That T4 and T5 are where the fly's appearance response comes from (LPLC2 has other inputs, and the calcium cannot tell); anything about LC4, whose term is untouched and is most of the fly's answer to popped discs; anything about the left side. The figure's cells and S3B's flies were measured in different experiments, one by calcium and one by voltage, and this model is the only bridge between them here.

**The code, after this is committed:** `brain/lplc2Onset.mjs` (the two forms, the calcium, the fit, the readings), an option of layer 1 that hands out q (`brain/flyEmdLplc2Gf.mjs`, off by default), `brain/lplc2Onset-selfcheck.mjs`, and `tools/ship/takeLplc2Onset.mjs [--write | --read]`, which writes `brain/lplc2OnsetRun.json` once, committed unread, then read once.

## Part 152. A RESPONSE TO THINGS THAT APPEAR, RESULT OF PART 151 (2026-12-23; `brain/lplc2OnsetRun.json`, run once, committed unread at `078f0dc22`, then read ONCE): **NEITHER FORM FITS THE FLY'S CELLS, SO THE MODEL'S LPLC2 STAYS BLIND TO A DISC THAT POPS ON.** THE BETTER FORM IS EDGE (IT DOES NOT FIT, 3.14; AREA 3.72); SILENCE KEPT; TOO SMALL; NO SIZE OF IT MAKES S3B'S SHARES; THE LOOM'S TIMING LOST

**The checks held** before anything was written: at g = 0 the r/v 10 ms loom and the six popped discs are the committed traces frame for frame, and the four peak times are Part 97's. 83 cells, 31 minutes on four threads.

**1. Neither form has the cells' shape.** A disc held after it appears, per cent of the same cell's growing disc:

| Disc, degrees | 5 | 20 | 40 | 60 | miss |
|---|---|---|---|---|---|
| The fly's cells | 3.60 | 6.47 | 3.02 | 1.13 | |
| No response (the model as it is) | 0 | 0 | 0 | 0 | 4.04 |
| EDGE, g 0.358 | 0.01 | 1.74 | 4.77 | 0.07 | 3.14 |
| AREA, g 0.00662 | 0.00 | 0.24 | 1.83 | 2.56 | 3.72 |

The bar was 1.0. The fly's cells answer a 5 degree disc as strongly as a 40 degree one and prefer 20. EDGE peaks at 40, where a centred disc's edge lies inside the sub-fields, and gives a hundredth of a per cent at 5; AREA only grows with the disc.

**2. The five silent stimuli stay silent.** EDGE's largest is 0.05 % (the contracting discs), AREA's 1.07 %; the fly's highest single cells are 4.6 to 6.6 %. The disc that darkens in place moves AREA by 0.02 %, where I had expected it to break it: q multiplies a pixel's change a moment ago by its change now, and a darkening spread over 2.75 s makes almost none of it.

**3. The Giant Fiber's share is 0.00 mV at all six sizes** (the fly's mean over 20 to 90 degrees is 1.41), in all five fits of the band. AREA: 0.03 mV at 90 degrees, 0 elsewhere.

**4. No size of either form makes S3B's shares.** EDGE at its best (g 2.33) gives 0, 0, 0.77, 1.64, 0, 0 mV, 0.90 off; AREA (g 0.0149) gives 0, 0, 0, 0, 0.76, 1.97, 0.79 off; the bar was 0.5. EDGE reaches the middle sizes and AREA the large ones, and each would need cells that answer far more than the fly's do: 97.7 % at 40 degrees for EDGE (the fly 3.02), 11.5 % at 60 for AREA (1.13).

**5. EDGE moves the looms' peaks away from the fly's:** -1.3, -23.6, -74.2, -178.4 ms at r/v 10, 20, 40, 80 ms, against -1.3, -22.6, -70.2, -168.4 without it and the fly's -2.0, -17.8, -64.1, -163.0. The mean miss goes from 4.26 to 8.01 ms (1.0 worse was allowed). AREA would have brought them closer (2.30), but it is not the better form.

**WHAT IT MEANS, AND A CORRECTION TO THE REGISTRATION.** By its letter (TOO SMALL with NO SIZE) this is recorded as a stated limit: the population's cells give nothing to a disc that pops on and holds, and neither registered response mends that. The default is unchanged. But the registration also gave the reason it would mean, that "what LPLC2's cells were seen to do when a disc appears is not enough" for the Giant Fiber's share, a gap "between two fly measurements". **That does not follow, and I no longer hold it.** It took for granted that a fitted form carries the cells' response, and neither does. So, after the read and not graded, the cells' own circles were handed to the coupling with no form at all: every model cell given the fly's per cent of its own growing-disc calcium as one brief response.

| Response peaks at (spread) | 20 ms (10) | 50 ms (20) | 70 ms (30) | 100 ms (50) | 150 ms (100) |
|---|---|---|---|---|---|
| Share of the 83 cells that must answer as if centred, to make the fly's share at 20 degrees | 4 % | 8 % | 12 % | 19 % | 37 % |
| at 30 degrees | 7 % | 15 % | 22 % | 36 % | 68 % |
| at 60 degrees | 26 % | 62 % | 93 % | more than all | more than all |
| at 90 degrees | 33 % | 99 % | more than all | more than all | more than all |

So a brief response of the size the cells showed could make the fly's share at 20 and 30 degrees with a modest part of the population, and at 60 and 90 only with most of it. (Between the figure's sizes the circles are read off straight lines, and 90 degrees takes the 60 degree circle.) Whether it does turns on two things neither figure gives: **how long a cell's response lasts** (calcium adds it up and cannot tell) and **how many cells answer a disc that is not centred on them** (Klapoetke's were all centred). Two more cautions. In this model's own geometry only about one cell in thirty has S3B's disc near enough to its centre (EDGE's popped discs at 20 and 30 degrees drive the population to 0.06 and 0.11 % of its growing-disc calcium, against 1.6 and 5.2 % for centred discs of 20 and 40), and that few cells, peaking at 70 ms, would make about 0.15 mV at 20 degrees and nothing at 30. And whatever part of the population makes the share at 20 degrees also makes one at 5 and 10, where the fly has none: with a fifth of the cells and a peak at 70 ms, 1.2 and 1.6 mV.

**Also seen after the read, and worth more than another form: the cells miss the fly's before anything appears.** With no appearance response at all, the model's four partial growths (5 to 20, 20 to 40, 40 to 60, 60 to 80 degrees) end at 6.5, 75.2, 16.9 and 0.1 % of the whole one; the fly's at 40.4, 82.7, 42.5 and 2.0. The model's cells answer the middle of a growth and too little of its beginning and end. The squaring of the output is part of it (without it: 14.4, 70.3, 23.8, 0.3) and not all of it. Every circle above is a per cent of that same growing disc, so this comes first.

**EXPECTATIONS, GRADED.** On the likelier side five times of seven. EDGE the better form (85 %): yes. It fits (35 %): no. SILENCE KEPT (75 %): yes. AREA loses it on the disc that darkens in place (80 %): **no**, it gives 0.02 %. TOO SMALL (55 %): yes. NO SIZE (60 %): yes. The timing KEPT (80 %): **no**.

**Said plainly.**
- The contracting rings are 5 degrees wide. The paper's text gives no width; its drawing measures 4.9 degrees against the 60 degree circle beside it. Set before any run.
- Before the run the command was rehearsed on five central cells with every duration ten times shorter, and part of its printout was seen: EDGE better but not fitting (2.12), TOO SMALL, NO SIZE, the timing LOST. The registration was already committed and nothing in it changed.
- A held disc's rim leaves a motion of at most 0.62 beside a flicker of 7,740, so the peaks do not go exactly as g squared. Every number above is from discs run at the fitted g; only reading 4's search uses the square.
- The two tables' extra rows (no response; no form) and the partial growths without the square were computed after the read by scratch scripts and are not in the run's file.

**Backlog:** `fly-lplc2-pop-on-blind` is closed as this stated limit. What is left is split in two: `fly-lplc2-partial-growths` (the cells' answer to a growth's beginning and end, which the figure in hand can test here) and `fly-lplc2-onset-reach` (how long and how far off-centre a cell answers a popped disc, which needs a measurement this repository does not have).

## LINE B: a parallel series of Parts 131 to 150, kept in its own file (v4948)

From Part 130 this series was continued on two branches at once (2026-12-10 to 12-13). This file holds main's continuation. The other, from branch `claude/epic-cori-2hm1my`, is in **`brain/FLY_PVLP011_LINE_B_WIP.md`**, with its code in `brain/lplc2PopulationB.mjs`, `tools/ship/takeLplc2PopulationB.mjs` and `brain/lplc2PopulationB-selfcheck.mjs`. **Its Part numbers are its own**: its Parts 131 to 150 are not this file's Parts 131 to 139. It went from Part 122 to Ache 2019 Figures S3C and S4A, found that the fly has an inhibition LPLC2 does not drive (its Part 139), and left a registration open against a figure not yet in hand (its Part 150). Its open thread is the backlog item `fly-pvlp011-line-b`.

**Part 122 was built and run twice, independently, and the two agree.** The registration above is shared; each line wrote its own code, read Figure S3B itself and ran the test once.
- The figure: the two readings (`brain/ache2019FigS3B.json`, this line's; `brain/ache2019FigS3BLineB.json`, line B's; the same PDF) differ by at most 0.0067 mV on the control series, 0.0033 mV on LPLC2 silenced and 0.0047 mV on LPLC2's share, within the 0.005 to 0.009 mV per point each line gives as its reading error.
- The model: the two builds differ in the disc's dtheta/dt as it pops on (here theta / step over one frame; line B 0), which moves only the LC4 term, and the LPLC2 share subtracts it out.
- The verdict: this file's Part 137 and line B's Part 131 both read THEY DO NOT PART ON POP-ON DISCS, for the same reason -- the per-cell LPLC2 population gives nothing to a disc that pops on. That blind spot is the backlog item `fly-lplc2-pop-on-blind`, found by both lines.

## Part 153. WHY THE CELLS ANSWER THE MIDDLE OF A DISC'S GROWTH AND LITTLE OF ITS BEGINNING OR END, REGISTERED (2026-12-24; backlog `fly-lplc2-partial-growths`; before its code and before any run)

Keith, to a list of five suggested rounds whose first was this one: "Yes. Let's do all 5 items".

**WHY.** Every percentage Klapoetke et al. give is of one growing disc, 5 to 60 degrees. Their Extended Data Figure 4 also gives four PARTIAL growths -- 5 to 20, 20 to 40, 40 to 60 and 60 to 80 degrees -- and the fly's cells end them at **40.44, 82.66, 42.46 and 1.98 %** of that whole growth's peak. The model's cells end them at **6.52, 75.20, 16.85 and 0.06 %**: the middle of the growth is nearly right and its beginning and end are not. Part 151 fitted an appearance response to panel h's circles while this was true underneath it, so nothing fitted to that figure can be trusted until the cells answer its growths as the fly's do. The question is whether ONE change to the cell mends it.

**SEEN BEFORE THIS WAS WRITTEN:** the eight numbers above (the model's measured 2026-12-24 in an exploration, no response to things that appear, Part 151's committed band member, Part 151's 83 counted right cells centred on the stimulus); that the four sub-fields' offsets run 0.82 to 21.78 degrees and their radii 7.99 to 25.92, the largest offset plus radius being 38.35 against the cell window's 44.5; that the five stimuli take about 48 s on one core; and the arithmetic of a pure exponent, which wants about 0.66, 1.33, 0.96 and 1.14 for the four growths and so cannot fit them all. **Not seen:** any knob setting's answer, and no held-out reading.

**THE FIT (fixed now).** The four ends above, each the mean over the cells of that cell's calcium at the motion's last frame as a per cent of its own peak to the growing disc, exactly as Part 151 measures `ends`. The score is the root-mean-square miss over the four: **FITS at 5.0 or less**, else **DOES NOT FIT**. (The four span 2 to 83 %, their spread about their mean is 28.54, and the figure's own scale is 0.71 % a pixel; 5.0 is about seven pixels and leaves at most a sixth of the spread unexplained. A correction, made while the gate was written and before any run: this sentence first said 29.9, which is neither the spread about the mean nor the sample's; the bar itself did not move, and the model as it stands misses by 21.60.)

**THE KNOBS, ONE AT A TIME (fixed now).** Each is a factor on what the cell already is, 1 being the model as it stands; the model's own output is the rectified sum squared.
- **THE OUTPUT'S EXPONENT** p, the sum rectified then raised to p: 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, **2**, 2.5, 3.
- **THE SUB-FIELDS' REACH**: every sub-field's offset from the cell's centre AND its radius times f: 0.5, 0.6, 0.7, 0.8, 0.9, **1**, 1.1. (1.16 is the largest the window allows and the run refuses any setting whose window does not fit.)
- **THE SUB-FIELDS' OVERLAP**: the LPi territories' field times f: 0.5, 0.75, **1**, 1.25, 1.5.
- **THE OPPOSING INHIBITION'S WEIGHT** (LPi): 0, 0.25, 0.5, 0.75, **1**, 1.5, 2.
- **THE TANGENTIAL WEIGHT**: 0, 0.25, 0.5, 0.75, **1**, 1.5, 2.

Each knob's own arm is its grid with everything else as it stands. **A FIFTH ARM, LABELLED AS TWO CHANGES AT ONCE AND NOT ONE:** the best (exponent, geometry knob) pair over the whole grid, which costs nothing because the cells' sums are kept per frame and every exponent and calcium is applied to them afterwards. Two free constants against four numbers is reported as such, and its held-out readings are what decide whether it means anything.

**THE BAND.** Part 151's five calcium members, for the decay and rise alone (its fifth member's subtraction is of panel h's circles and has no meaning for a growth's end, so that member differs only by its decay of 1.870 s, making it the first member again; it is kept in the list so the band is Part 151's). The fit is read on the first member, and a reading the five do not agree on is **NOT SETTLED**, naming who differs.

**HELD OUT (fixed now), for the settings that fit, at most the three whose miss is smallest.**
1. **ARE THE SILENT STIMULI STILL SILENT?** Part 151's reading 2, unchanged: the five stimuli of panel b, none above the fly's highest cell (5.05, 4.56, 4.87, 5.79, 6.62 %).
2. **IS THE LOOM'S TIMING KEPT?** Part 151's reading 5, unchanged: the Giant Fiber's four peak times against Figure 4b's, **KEPT** if the mean miss is at most 1.0 ms worse than the model as it stands.
3. **ARE PANEL H'S CIRCLES STILL THERE TO BE FITTED?** The four circles at the setting, with no response to things that appear: the model gives 0 for all four, and a setting that gives anything above the fly's smallest circle (1.13 %) would answer a held disc by itself, which the cells do not.

**THE CHECKS (nothing is written unless all hold).** At the knobs as they stand and p = 2: the four ends are the eight numbers' model half to all the digits Part 151's own code gives (the command recomputes them with `centred151`, not with this round's faster path, and compares bit for bit); and the five silent stimuli are `brain/lplc2OnsetRun.json`'s `without.silent` bit for bit. Every setting's cells must compile inside the window, and every run must be finite.

**THE VERDICT.** `ENDS: <knob> AT <value> <FITS|DOES NOT FIT> (miss x) | NO SINGLE KNOB FITS; TWO AT ONCE: <FITS|DOES NOT FIT> (miss y); SILENCE <KEPT|LOST>; TIMING <KEPT|LOST>; CIRCLES <STILL EMPTY|ANSWERED>`.

**WHAT EACH OUTCOME WOULD MEAN.**
- A single knob FITS with all three held-out readings kept: the cells' answer to partial growths was one measured constant away, and that constant becomes the population's, with Part 151 re-asked on top of it.
- NO SINGLE KNOB FITS but two at once do: the shape of the miss needs both a compressive output and a geometry change; it is reported as two constants fitted to four numbers and nothing is made the default on it.
- NO SINGLE KNOB FITS and two at once do not: the model's cells are the wrong shape for partial growths in a way these five constants cannot mend, and Part 151's fit to panel h stands as a fit to one panel of a figure whose other panel the model misses. That is a stated limit, and the backlog keeps what is left.

**EXPECTATIONS.**
- The exponent alone FITS: 10 % (the arithmetic above).
- The reach alone FITS: 35 %. Any single knob FITS: 45 %.
- Two at once FIT: 60 %.
- For the best setting: SILENCE KEPT 70 %, TIMING KEPT 60 %, CIRCLES STILL EMPTY 85 %.
- The 60 to 80 growth is still under 1 % at the best setting: 65 %.

**What it would not say.** Anything about the left population, about LC4, or about which of the cell's inputs a fitted constant stands for; and nothing about the fly's own spread, which the figure gives for ten cells on panel b alone.

**The code, after this is committed:** `brain/lplc2Growth.mjs` (the knobs, the cells' sums kept per frame, the exponent and the calcium applied afterwards, the readings), `brain/lplc2Growth-selfcheck.mjs`, and `tools/ship/takeLplc2Growth.mjs [--write | --read]`, which writes `brain/lplc2GrowthRun.json` once.

## Part 154. WHY THE CELLS ANSWER THE MIDDLE OF A DISC'S GROWTH AND LITTLE OF ITS BEGINNING OR END, RESULT OF PART 153 (2026-12-24; `brain/lplc2GrowthRun.json`, run once in 646 s, committed unread at `c9fc12f32`, read once)

**VERDICT: `ENDS: NO SINGLE KNOB FITS (best THE OUTPUT'S EXPONENT AT 0.25, miss 12.33); TWO AT ONCE: DOES NOT FIT (miss 12.10); SILENCE NOT RUN; TIMING NOT RUN; CIRCLES NOT RUN`.** Nothing came within twice the bar, so the held-out readings were not run, as Part 153 registered.

**THE CHECKS HELD.** At the knobs as they stand and exponent 2 the four ends are **6.52, 75.20, 16.85, 0.06 %**, computed again through Part 151's own `centred151` and equal to this round's faster path bit for bit; the five silent stimuli are `brain/lplc2OnsetRun.json`'s committed ones bit for bit; all 23 settings compile inside the cell's window; and every one of the 1,150 readings is finite.

**EVERY ARM (83 cells, the first calcium; the fly's 40.44, 82.66, 42.46, 1.98).**

| Arm | Best | The four ends | Miss |
|---|---|---|---|
| The model as it stands | p 2 | 6.52, 75.20, 16.85, 0.06 | 21.60 |
| **The output's exponent** | **p 0.25** | **30.31, 62.11, 33.34, 1.43** | **12.33** |
| The sub-fields' reach | f 1.1 | 4.50, 63.02, 32.13, 0.48 | 21.13 |
| The sub-fields' overlap | f 0.5 | 6.48, 74.66, 19.69, 0.27 | 20.85 |
| The opposing inhibition | f 0 | 6.51, 75.19, 16.91, 0.06 | 21.59 |
| The tangential weight | f 0 | 6.06, 73.63, 20.76, 0.25 | 20.84 |
| Two at once | p 0.25, overlap 0.5 | 29.88, 61.22, 39.14, 3.95 | 12.10 |

- **The exponent is the only knob that moves anything, and it is monotone over the whole grid:** miss 23.84 at p 3, 21.60 at 2, 17.17 at 1, 12.33 at 0.25. **The best value is the edge of the registered grid**, so a smaller exponent would very likely do better still -- that is a limit of the grid Part 153 fixed, not a measurement, and the round does not say where the exponent's own best lies.
- **The four geometry knobs buy almost nothing on their own:** the most any of them takes off the miss is 0.75 (the tangential weight at 0, or the overlap at 0.5), and the opposing inhibition moves it by 0.01 anywhere from off to doubled, so on these stimuli it is nearly idle. The reach can do harm: at half its size the miss doubles, to 45.16.
- **Two constants bought 0.23 of miss** over the better one alone. The geometry adds essentially nothing even beside a compressive output.
- **WHAT IS LEFT OF THE MISS AT THE BEST EXPONENT IS ONE COMMON FACTOR.** As the model stands its four ends are 16, 91, 40 and 3 % of the fly's: the wrong shape. At p 0.25 they are **75, 75, 79 and 72 %** of the fly's: very nearly the right shape, three quarters of the size. Multiplied by one number, 1.32, they would miss by **0.87**, well inside the bar of 5. (Read after the data, so it is a pointer and not a verdict.) The ends are per cents of the WHOLE growth's peak, so one common factor means the model answers the whole 5-to-80 growth too strongly beside its four parts -- which is what a calcium that decays too slowly does, since a longer growth has longer to build up. The next point about the band agrees with that.
- **The last growth is hard for everything:** 10 of 230 settings reach the fly's 1.98 % on 60 to 80 degrees. The exponent alone stops short of it (1.43) and the best pair passes it (3.95), and both still miss the first growth by ten points.
- **The band agrees** -- all five calciums read DOES NOT FIT -- but their values differ widely at the best setting: 12.10 as registered, **8.36 with the faster decay (1.323 s)**, 13.76 with the slower, 19.20 with a 0.2 s rise. The decay matters about as much as any knob tested, and Part 153 did not fit it.

**A CORRECTION MADE AFTER THE DATA, which changes no word of the verdict.** `verdict153` named the best single arm by its row's knob, and the exponent's arm is the geometry as it stands, so the line first read `best AS IT STANDS at 1` -- which would say the best single change is no change, when the model as it stands misses by 21.60 and the exponent at 0.25 misses by 12.33. The line now names the exponent and its value. No number, word or bar moved; the gate has a row for it.

**PREDICTIONS, GRADED (the three held-out ones were NOT RUN and are not graded).** The exponent alone FITS 10 %: no. The reach alone FITS 35 %: no. Any single knob FITS 45 %: no. **Two at once FIT 60 %: no** -- the miss stayed at 12.10, two and a half times the bar. **The 60 to 80 growth is still under 1 % at the best setting 65 %: no** -- it is 1.43 at the best single and 3.95 at the best pair. So 3 of 5 fell on the likelier side; the two misses were hoping two constants would be enough, and not seeing that a compressive output lifts the last growth too.

**WHAT THIS MEANS FOR PART 151.** Its fit to panel h's circles stands as it was read, and this round did not touch it: the circles stay empty at every setting tested (0.000 % at the best, so no setting answers a held disc by itself). But the figure those circles come from also shows the four growths, and the model misses them by 12 at best and by 21.60 as it stands, most of it the output's exponent. Anything fitted to that figure with the exponent at 2 carries that.

**WHAT IT DOES NOT SAY.** Where the exponent's own best lies (the grid's edge won); whether a smaller cell answers a small growth better once the exponent is free of the grid; anything about the calcium's decay, which moved the miss as much as the knobs did and was not fitted; anything about the left population, LC4, or the fly's own spread.

**WHAT IS LEFT, in the backlog.** `fly-lplc2-partial-growths` closes on this reading and one takes its place, `fly-lplc2-growth-exponent-and-decay`: the exponent past the grid's edge together with the calcium's decay, two constants the figure itself gives, fitted to the growths' whole time courses rather than their ends.

**CORRECTED 2026-12-24, the day it was written.** This part first said that the shape of the miss was one "which no knob here addresses": that the fly answers a 5-to-20 growth 95 % as strongly as a 40-to-60 one and the model 39 %, and that no output could bring the two together. That compared the fly with the model AS IT STANDS and not with the exponent this very table calls best: at p 0.25 the model's ratio is 91 %. A second backlog entry rested on it (`fly-lplc2-first-growth-weakness`, "what in the cell makes a 5-to-20 growth a third of a 40-to-60 one") and is closed as mistaken. Also put right: the exponent alone does not pass the fly's last growth (1.43 against 1.98), and the geometry knobs' 0.76 was the most they IMPROVE the miss by, not the most they move it. The verdict, the table and the predictions' grades are as they were.

## Part 155. THE OUTPUT'S EXPONENT PAST ITS GRID'S EDGE AND THE CALCIUM'S DECAY, FITTED TOGETHER TO THE GROWTHS' WHOLE TIME COURSES, REGISTERED (2026-12-31; backlog `fly-lplc2-growth-exponent-and-decay`; before its code and before any run)

Keith, to a list that held this round: "lets do all these items", and then "start new work from the new main."

**WHY.** Part 154 found one live knob, the output's exponent, and its best value (0.25, miss 12.33) was the edge of the grid. The calcium's decay moved the miss as much and was never fitted. What was left of the miss was close to one common factor, which is what a decay that is too slow would leave. Both constants can be searched for nothing once the cells' sums are kept. The four ends are four numbers, too few to hold two constants to; the figure's panel g gives the whole answers.

**THE FLY'S TRACES** (`brain/klapoetke2017FigED4g.json`, read off the publisher's full-size image, the same copy as Part 140's by its sha256, with `tools/klapoetke2017FigED4g.py`, committed with this part): the mean trace of ten cells for each of the four growths, every 0.25 s from the growth's start to 6 s, 25 readings each, 100 in all, in per cent of the same cells' peak to the 5 to 60 growth. A pixel is 1.35 % and 0.13 s. The peaks read 50.7, 79.7, 43.3 and 1.5 %, against 51.3, 81.1 and 44.0 from Part 140's own reader; the grey bars that mark the motion read 0.96, 1.08, 1.10 and 1.08 s for motions of 0.75, 1, 1 and 1 s.

**SEEN BEFORE THIS WAS WRITTEN:** those traces, and that they peak 1.26, 1.11, 0.73 and 1.52 s after the growth starts -- so half a second after the first growth has ENDED, which no calcium without a rise can do unless the cells go on answering; everything in Part 154. **Not seen:** any model trace, and any exponent below 0.25.

**THE MODEL'S TRACES.** Part 151's 83 counted right cells centred on the stimulus, every geometry constant as it stands; each growth run as Part 151 runs it but with the disc kept until 6 s after the growth starts; each cell's calcium at the 25 times as a per cent of its own peak to the growing disc, and the mean over cells.

**THE ARMS (fixed now).**
- **TWO CONSTANTS**, the round's question: the exponent p in 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2 and the decay in 0.5, 0.6, ... 3.0 s and 1.87, with no rise.
- **THREE CONSTANTS**, labelled as such: the same with a rise of 0.1, 0.2, ... 0.8 s as well.
- For comparison, each constant alone with the other as it stands (p 2, 1.87 s).
The best is the smallest miss, the first of a tie in the order above. A best value at the end of its own grid is named **AT THE EDGE**, except a rise of 0.

**THE SCORE.** The root-mean-square miss over the 100 readings: **FITS at 5.0 or less**, else **DOES NOT FIT** (Part 153's bar). It is read three times, with the fly's traces as they are and moved one pixel (0.13 s) earlier and later, each at the constants fitted to the traces as they are; if the word changes the arm is **NOT SETTLED**. The four growths' own misses are reported beside it.

**HELD OUT (fixed now), for the best of each arm whether or not it fits**, as Part 153 held them: the five silent stimuli (**SILENCE**); the looms' four peak times, **KEPT** if the mean miss is at most 1.0 ms worse than the model as it stands (**TIMING**; it reads the cells' output and not their calcium, and Part 44's rule scales the coupling to each setting's own r/v 40 ms answer, so an exponent is not graded on its units); and panel h's four circles, **STILL EMPTY** at 1.13 % or less.

**THE CHECKS (nothing is written unless all hold).** The four ends at p 2 and p 0.25 with the first three members of Part 151's band, computed from this round's longer runs, are `brain/lplc2GrowthRun.json`'s bit for bit; every reading is finite; every cell answers the growing disc at every setting.

**THE VERDICT.** `TRACES: TWO CONSTANTS p a, decay b s <FITS|DOES NOT FIT|NOT SETTLED> (miss x), <what is at the edge>; THREE p a, decay b, rise c <...> (miss y); SILENCE <..|..>; TIMING <..|..>; CIRCLES <..|..>`, the held-out words for the two arms in that order.

**WHAT EACH OUTCOME WOULD MEAN.** Two constants FIT with the held-out readings kept: they become the population's proposed output and calcium, and Part 151's circles are asked again on top of them. Only three fit: the calcium needs its rise, which the figure shows, and the same follows with that said. Neither fits: a pointwise output and one linear calcium cannot give these traces from these cells, and what is wrong lies before the output. A held-out reading LOST at a setting that fits: the growths were bought with the cells' selectivity, and nothing is adopted.

**EXPECTATIONS.** Two constants FIT 20 %; three FIT 45 %. The best two-constant exponent is under 0.25: 55 %. The best two-constant decay is faster than 1.87 s: 75 %. Three beat two by more than 1.0 of miss: 65 %. At the two-constant best: SILENCE KEPT 55 %, TIMING KEPT 45 %, CIRCLES STILL EMPTY 85 %.

**What it would not say.** Anything about the left population or LC4, or about the spread between the fly's cells. A power below one of a sum is a description of the output, not a mechanism.

**The code, after this is committed:** `brain/lplc2Decay.mjs`, `brain/lplc2Decay-selfcheck.mjs`, and `tools/ship/takeLplc2Decay.mjs [--write | --read]`, which writes `brain/lplc2DecayRun.json` once.

## Part 156. THE EXPONENT AND THE DECAY AGAINST THE GROWTHS' WHOLE TIME COURSES, RESULT OF PART 155 (2026-12-31; `brain/lplc2DecayRun.json`, run once in 63 s, committed unread at `fd8577405`, read once)

**VERDICT: `TRACES: TWO CONSTANTS p 0.1, decay 1.6 s NOT SETTLED (miss 4.78); THREE p 0.1, decay 1.6 s NOT SETTLED (miss 4.78); SILENCE KEPT | KEPT; TIMING LOST | LOST; CIRCLES STILL EMPTY | STILL EMPTY`.** The three-constant arm's best has a rise of 0, so it is the same setting. **Nothing is adopted.**

**THE CHECKS HELD:** the four ends are Part 154's bit for bit at two exponents and three decays, and all 2,916 settings gave finite readings with every one of the 83 cells answering.

| Arm | Best | Miss over 100 readings |
|---|---|---|
| The model as it stands | p 2, 1.87 s | 14.97 |
| The decay alone | p 2, 3.0 s (the edge) | 14.19 |
| The exponent alone | p 0.1, 1.87 s | 5.03 |
| **Two constants** | **p 0.1, 1.6 s** | **4.78** |
| Three | the same, rise 0 | 4.78 |

- **The exponent has a best value inside its grid now.** With the decay free: 6.09 at 0.05, **4.78 at 0.1**, 6.14 at 0.15, 8.18 at 0.25. At 0.1 a hundredfold stronger drive answers 1.6 times as strongly, so the calcium tells little more than how long each cell is being driven.
- **It is almost all the exponent.** It takes the miss from 14.97 to 5.03 alone; the decay adds 0.25. The decay is loosely held (4.78 to 5.09 between 1.4 and 1.9 s), and the figure's own three decays (1.32, 1.87, 2.23 s) lie about it.
- **WHY NOT SETTLED:** the miss is under the bar by 0.22. With the fly's traces a pixel (0.13 s) earlier it is 4.65, and a pixel later 6.19. Only 4 settings of 2,916 reach the bar.
- **Where the miss is:** by growth 2.17, **8.38**, 3.96 and 0.76. The 20 to 40 growth peaks at 68 % where the fly's peaks at 80. The 60 to 80 growth, which no setting of Part 153 matched beside the others, now ends at 1.98 % against the fly's 1.98.
- **No rise is wanted**, and Part 155's reason for expecting one was wrong: it said a peak half a second after the growth ends needs a rise unless the cells go on answering. They do go on: with no rise the model's 5 to 20 growth peaks at 1.25 s, where the fly's does. A rise of 0.1 s already costs 0.9 of miss.
- **SILENCE is kept with room:** the largest of the five is 1.07 % against the fly's 4.87.
- **TIMING is lost at one loom.** The Giant Fiber's peaks at r/v 10, 20, 40 and 80 ms come at -1.3, -15.6, -65.2 and **-108.4 ms**; the fly's are -2.0, -17.8, -64.1 and **-163.0**; the model as it stands gives -1.3, -22.6, -70.2 and -168.4. The three faster looms are nearer the fly's than before by 5.9 ms on average; the slowest is 54.6 ms late and is the whole loss.

**WHAT IT SAYS.** One compressive constant and one decay carry LPLC2's calcium for four growths and five silences to about the bar. The same compression handed to the Giant Fiber breaks the slowest loom. So the compression reads like something between the cell's output and its calcium signal, and not like the output itself. That is a reading made after the data: this round applied one exponent to both and did not test the two apart.

**PREDICTIONS, GRADED.** Two constants FIT 20 %: no. Three FIT 45 %: no. Exponent under 0.25, 55 %: yes. Decay faster than 1.87 s, 75 %: yes. Three beat two by over 1.0, 65 %: **no**, by 0. SILENCE KEPT 55 %: yes. TIMING KEPT 45 %: no. CIRCLES STILL EMPTY 85 %: yes. Seven of eight on the likelier side.

**WHAT IT DOES NOT SAY.** Whether another compressive shape (a saturation, say) does better than a power; anything about the left population, LC4 or the spread between the fly's cells; and it is one mean trace of ten cells read at 0.13 s a pixel, which is what decides the word.

**WHAT IS LEFT, in the backlog:** `fly-lplc2-calcium-apart-from-output`.

## Part 157. THE CALCIUM APART FROM THE OUTPUT: DOES A RESPONSE TO THINGS THAT APPEAR FIT THE CELLS ONCE THE COMPRESSION SITS IN THE CALCIUM ALONE, REGISTERED (2026-12-31; backlog `fly-lplc2-calcium-apart-from-output`; before its code and before any run)

Keith: "Let's do the next fly round".

**WHY.** Part 156 brought the calcium of four growths to a miss of 4.78 with a nearly on/off exponent, and lost the slowest loom when the Giant Fiber heard the same exponent. The simplest reading is that the compression lies between the cell's output and its calcium. Part 151 fitted two forms of a response to things that appear, EDGE and AREA, to the held discs' circles through an UNCOMPRESSED calcium, and neither fitted: at 5 degrees both gave next to nothing where the fly gives 3.60 %. A compressed calcium lifts small answers beside large ones, which is the direction that miss needs. So Part 151's first question is asked again with the compression in the calcium and the output left as it is.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 151 to 156, and how long a walk takes (no value was printed). **One thing known in advance limits this round and is said now:** the Giant Fiber's shares on S3B's popped discs come from the output and not from the calcium, and Part 152 already searched every strength of both forms: the nearest either comes to the six shares is 0.90 and 0.79 mV off, against a bar of 0.5. So no result here can make S3B's shares. What the round can say is whether the cells' own circles can be fitted, and what share that fit then implies. **Not seen:** any compressed answer to a held disc, and any saturating calcium.

**THE CELL.** Part 151's 83 counted right cells, geometry as it stands. The OUTPUT, which the Giant Fiber hears, stays the rectified sum squared. The CALCIUM is one of two compressions of it through one decay, no rise (Part 156 wanted none):
- **POWER:** the rectified sum to the power 0.1, decay 1.6 s. Part 156's own constants, not fitted again.
- **SATURATION:** out / (out + half), where the half is (f times that cell's largest sum to the growing disc with no appearance response) squared. Two constants, f in 10^(-j/4), j = 0 to 16 (1 down to 0.0001), and the decay on Part 155's 27 values, fitted to the same 100 readings of the four growths with the same score, bar (5.0) and pixel test. A best f or decay at the end of its grid is named AT THE EDGE.

**THE RESPONSE TO THINGS THAT APPEAR:** Part 151's EDGE and AREA unchanged, each with one strength g, fitted to the four circles (3.60, 6.47, 3.02, 1.13 %) by least squares, the growing disc run with the same g. The calcium is no longer a power of g, so g is searched: 10^(k/2), k = -20 to 2, then three values between the best and each of its neighbours, evenly in the logarithm, and for the registered calcium once more. A best g at the end of the first grid is AT THE EDGE.

**THE READINGS (fixed now), for each compression.**
1. **DO THE CIRCLES FIT?** The root-mean-square miss over the four: **FITS** at 1.0 or less, else **DOES NOT FIT** (Part 151's bar; no response at all is 4.04). The better form is the smaller miss, EDGE on a tie; the readings below are its, the other's are printed. **THE BAND:** g fitted again with the decay at 1.323 and at 2.234 s, and with 1.13 % taken off every circle; if the better form's word is not the same on all four it is **NOT SETTLED**.
2. **SILENCE**, Part 151's reading 2, through the compressed calcium with the fitted g.
3. **ARE THE GROWTHS KEPT?** The 100 readings' miss with the fitted g: **KEPT** if at most 1.0 above the same calcium's miss without it, else **LOST**.
4. **TIMING**, Part 151's reading 5, from the output with the fitted g: **KEPT** if at most 1.0 ms worse than without.
5. **THE SHARE**, Part 151's reading 3: **TOO SMALL**, **THE FLY'S SIZE** or **TOO LARGE** over 20 to 90 degrees.

**THE CHECKS (nothing is written unless all hold).** Part 156's best miss (4.78) comes back bit for bit through this round's code; with the square in place of the compression, Part 151's EDGE at its committed g gives its committed four circles bit for bit; the four looms with no response give Part 97's peak times; every cell answers the growing disc at every setting and every reading is finite.

**THE VERDICT.** `CALCIUM: SATURATION f a, decay b s <FITS|DOES NOT FIT|NOT SETTLED> (miss x) AGAINST THE POWER'S 4.78; CIRCLES: SATURATION <form> g c <word> (miss y), POWER <form> g d <word> (miss z); SILENCE; GROWTHS; TIMING; SHARE`, each of the last four for saturation then power.

**WHAT EACH OUTCOME WOULD MEAN.** Circles FIT with silence, growths and timing kept: Part 151's stated limit was the calcium's shape and not the response's, and the model has an appearance response measured in the cells. It becomes an option of the population; the default stays until Keith says otherwise, and the share it implies is recorded beside S3B's. Circles DO NOT FIT under either compression: the two forms are wrong and not only how they were read, and the limit stands on firmer ground. FIT with something else lost: it is named, and nothing is adopted.

**EXPECTATIONS.** Saturation's miss on the growths is under the power's: 45 %. It FITS, settled: 25 %. The circles FIT under saturation: 25 %; under the power: 15 %. EDGE is the better form under saturation: 65 %. Under saturation SILENCE KEPT 55 %, GROWTHS KEPT 75 %, TIMING KEPT 35 %. The share TOO SMALL under both: 80 %.

**What it would not say.** Where in the fly the compression is (the release, the indicator or the axon); whether the cells' answer to a disc off their centre is right (`fly-lplc2-onset-reach`); anything about LC4 or the left side.

**The code, after this is committed:** `brain/lplc2Calcium.mjs`, `brain/lplc2Calcium-selfcheck.mjs`, and `tools/ship/takeLplc2Calcium.mjs [--write | --read]`, which writes `brain/lplc2CalciumRun.json` once.

## Part 158. THE CALCIUM APART FROM THE OUTPUT, RESULT OF PART 157 (2026-12-31; `brain/lplc2CalciumRun.json`, run once in 829 s, committed unread at `03efd44f0`, read once)

**VERDICT: `CALCIUM: SATURATION f 0.0001, decay 2.1 s DOES NOT FIT (miss 6.34), AT THE EDGE: f AGAINST THE POWER'S 4.78; CIRCLES: SATURATION EDGE g 0.000124 DOES NOT FIT (miss 2.67), POWER AREA g 0.00000274 NOT SETTLED (miss 0.83); SILENCE KEPT | LOST; GROWTHS KEPT | KEPT; TIMING KEPT | KEPT; SHARE TOO SMALL | TOO SMALL`.** **Nothing is adopted.**

**THE CHECKS HELD:** Part 156's miss, Part 97's four peak times and Part 151's four circles came back bit for bit through this round's code.

| Calcium | Form | 5 | 20 | 40 | 60 deg | Miss | Silent stimuli |
|---|---|---|---|---|---|---|---|
| The fly | | 3.60 | 6.47 | 3.02 | 1.13 | | |
| Uncompressed (Part 152) | EDGE | 0.01 | 1.74 | 4.77 | 0.07 | 3.14 | KEPT |
| Saturation | EDGE | 0.02 | 3.31 | 5.21 | 0.16 | 2.67 | KEPT |
| Saturation | AREA | 0.01 | 1.83 | 4.05 | 3.16 | 3.15 | LOST (d) |
| Power | EDGE | 2.07 | 6.26 | 4.07 | 0.42 | 1.00 | LOST (b) |
| **Power** | **AREA** | **4.26** | **5.38** | **3.21** | **2.19** | **0.83** | **LOST (b, d, e, i)** |

- **Under the power the circles come out in the fly's shape for the first time:** 20 degrees the largest, 5 degrees no longer near nothing. The better form is under the bar on three members of the band and over it on the fourth (1.26, with 1.13 % taken off), hence NOT SETTLED. EDGE is a hair over it (1.0007).
- **It is bought with the cells' selectivity.** AREA at that strength answers a bright disc that contracts with 19.2 % and a disc that darkens in place with 24.9 %, where the fly's highest cells give 4.6 and 4.9. EDGE loses only the contracting dark disc, 5.90 against 5.05.
- **A saturation does not do what the power does.** Its miss on the growths falls at every step down the grid, from 13.55 at f 1 to 6.34 at f 0.0001, the end of it. At that end a cell's calcium is at half its height when its sum is a ten-thousandth of its largest. Both compressions ask for the same thing: a calcium that tells THAT the cell is driven and hardly how much.
- **The strengths that fit are thousands of times below Part 151's** (0.00007 for EDGE against 0.358), so the output changes by nothing: the looms keep their times to the tenth of a millisecond and the Giant Fiber's share is 0.00 mV at all six sizes. If the compression is in the calcium, what Klapoetke's cells showed for a disc that appears carries no evidence of an output the Giant Fiber could hear, in this model.

**WHAT IT MEANS.** Moving the compression out of the output and into the calcium mends the looms' timing, by construction, and mends the circles' shape. It does not leave the cells silent where the fly's are. By the registration's letter a fit with something else lost is named and not adopted. **A caution on Parts 156 and 158 together, made after the data:** an exponent of 0.1 and an f of 0.0001 make the reading turn on whether a sum is above exactly zero, and these cells have no noise and no threshold to say what "above zero" is worth. That both compressions run to that extreme says more about the sums than about any calcium: the model's drive rises and falls far more steeply over a growth than the fly's does.

**WHERE THAT POINTS.** The steepness starts before the cell: every local motion signal is a product of two contrasts, and the cell squares their sum. A limit on each LOCAL signal, before the cell adds them up, would flatten the drive without making the calcium a switch, and the Giant Fiber would hear it too, so the looms and S3B could fail it. That is the next question in the backlog: `fly-lplc2-local-motion-limit`.

**PREDICTIONS, GRADED.** Saturation under the power's miss 45 %: no. It FITS, settled, 25 %: no. Circles FIT under saturation 25 %: no; under the power 15 %: no (NOT SETTLED). EDGE better under saturation 65 %: yes. Under saturation SILENCE KEPT 55 %: yes; GROWTHS KEPT 75 %: yes; TIMING KEPT 35 %: yes, against my guess, because the strength came out thousands of times smaller than I had in mind. TOO SMALL under both 80 %: yes. Eight of nine on the likelier side.

**WHAT IT DOES NOT SAY.** Where in the fly any compression is; anything about a disc off a cell's centre, LC4 or the left side.

## Part 159. A LIMIT ON EACH LOCAL MOTION SIGNAL, BEFORE THE CELL ADDS THEM UP, REGISTERED (2026-12-31; backlog `fly-lplc2-local-motion-limit`; before its code and before any run)

Keith: "Yes, start the local motion limit round".

**WHY.** Parts 156 and 158 fitted the calcium of four growths only by making it nearly a switch, and both compressions ran to the extreme they were allowed. That says the model's drive rises and falls too steeply over a growth, and the steepness starts before the cell: a local motion signal is a product of two contrasts with no upper limit, and the cell squares the sum of thousands of them. One limit on each local signal is asked here. The Giant Fiber hears it too, so its looms can refute it.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 151 to 158; and, of layer 1 alone during the growing disc, that its local signals run from about 1e-8 to 6,201 in layer 1's units, most of them between 1e-4 and 10, and that the largest q of a disc that appears is 7,740. **Not seen:** any cell's answer with a limit. **No measured value of the limit was found.** Two papers were tried for T4's and T5's half-saturating contrast: Ramos-Traslosheros and Silies 2021 uses one contrast and gives none, and Drews et al. 2020, which finds that contrast sensitivity in the medulla is set by the surround, could not be opened from here. So k is a fitted constant with nothing to be held against, and a passing fit would still owe a measurement.

**THE LIMIT.** Every local signal m of layer 1's two motion maps becomes m / (1 + |m| / k), before anything in the cell reads it (its sub-fields, its opposing and its tangential inhibitions alike). A signal of k is halved, none passes k, and k without end is the model as it stands. A response to things that appear, where there is one, is a local signal too: EDGE's part is added to the motion before the limit, and AREA's g q is limited by itself.

**THE ARMS (fixed now).**
- **ONE LIMIT**, the round's question: k and the calcium's decay, the output its square, the calcium uncompressed.
- **WITH AN EXPONENT**, labelled as one constant more: the output's exponent in 0.5, 0.75, 1, 1.5, 2 as well, heard by the calcium and by the Giant Fiber alike (Part 155's arrangement). It stops at 0.5 so that it cannot become Part 156's switch.
k is 10^(4 - j/2), j = 0 to 16 (10,000 down to 0.0001), then three values evenly in the logarithm between each arm's best and each of its neighbours, once. The decay is on Part 155's 27 values, no rise. The best is the smallest miss, the first of a tie from the largest k down. A best k, decay or exponent at the end of its grid is named AT THE EDGE (an exponent of 2 is not: it is the model's own).

**THE SCORE:** Part 155's, unchanged: the root-mean-square miss over the hundred readings of the four growths, **FITS** at 5.0 or less, **NOT SETTLED** if moving the fly's traces a pixel either way changes the word. The numbers beside it are 14.97 as it stands and 4.78 with Part 156's exponent.

**IS IT A SWITCH AGAIN?** Fixed before any run, because of Part 158: if more than half of the local signals above zero during the growing disc's motion are above k, the arm's limit is named **NEARLY A SWITCH**, and nothing is adopted on it whatever else it does.

**HELD OUT (fixed now), for the best of each arm whether or not it fits.**
1. **SILENCE** and **TIMING** with no response to things that appear, as in Part 155.
2. **CIRCLES:** Part 151's two forms, g fitted to the four circles as in Part 157 but on 10^(k/2), k = -10 to 2, with its two finer passes, its bar (1.0), its band and its better form.
3. With that form and strength in: **SILENCE**, **GROWTHS** (at most 1.0 worse than without), **TIMING** and the Giant Fiber's **SHARE**, as in Part 157. A new output can make other shares than Part 152's, so its limit on that reading does not carry over.

**THE CHECKS (nothing is written unless all hold).** With k without end, all 135 misses (five exponents, 27 decays) are `brain/lplc2DecayRun.json`'s bit for bit, and the four looms give Part 97's peak times; every cell answers the growing disc at every setting; every reading is finite.

**THE VERDICT.** `LIMIT: ONE LIMIT k a, decay b <word> (miss x)<, edges><, NEARLY A SWITCH>; WITH AN EXPONENT k a, p c, decay b <word> (miss y)<...>; SILENCE; TIMING; CIRCLES <form> g d <word> (miss z) | ...; WITH THE RESPONSE: SILENCE; GROWTHS; TIMING; SHARE`, two words each, the arms in that order.

**WHAT EACH OUTCOME WOULD MEAN.** ONE LIMIT FITS, not a switch, with silence and timing kept: the growths were the model's unlimited local signals, and k becomes the population's proposed constant, waiting on a measured one. It FITS and the looms are LOST: the drive cannot be flattened for the calcium without spoiling what the Giant Fiber hears, and the two figures ask different things of one output. It DOES NOT FIT: the steepness is not in the size of the local signals, which leaves how the cell weighs WHERE they are, its sub-fields' profile, as the next place to look.

**EXPECTATIONS.** ONE LIMIT FITS, settled: 15 %. Its miss is under 10: 55 %. The exponent takes off more than 1.0 beyond it: 60 %. ONE LIMIT is NEARLY A SWITCH: 35 %. For ONE LIMIT: SILENCE KEPT 75 %, TIMING KEPT 40 %, the CIRCLES FIT 15 %, the SHARE TOO SMALL 75 %.

**What it would not say.** Whether the limit is a saturation of T4 and T5 or a gain set by the surround (Drews et al. 2020 say the second for the medulla); anything about LC4 or the left side.

**The code, after this is committed:** `brain/lplc2Limit.mjs`, `brain/lplc2Limit-selfcheck.mjs`, and `tools/ship/takeLplc2Limit.mjs [--write | --read]`, which writes `brain/lplc2LimitRun.json` once.

## Part 159, AMENDED AFTER A RUN THAT STOPPED ITSELF (2026-12-31; nothing was written, no miss, word or setting was printed or looked at)

The first run stopped at its own check, "every cell answers the growing disc at every setting": the opening checks held, the 26 limits were walked with every cell answering, and then, in ONE LIMIT's search for a response to things that appear, one cell of 83 gave nothing to the growing disc at some strength. A percentage of nothing is not a number, so the reading was rightly refused; stopping the whole round for it was the mistake. The registration wrote the check for the fits and did not think of a response strong enough to silence a cell.

**THE AMENDMENT, one rule:** a STRENGTH of a response at which any counted cell does not answer the growing disc is not admissible. Its miss on the circles is without end, so it cannot be a best, and the run carries how many there were for each form. Without a response the check stays as registered and stops the round. If no strength of a form is admissible, the round stops. Everything else stands: the arms, the grids, the bars, the switch rule, the held-out readings and the expectations. **What had been seen when this was written:** only the lines above and the times each stage took. The whole round is run again from the start.

## Part 160. A LIMIT ON EACH LOCAL MOTION SIGNAL, RESULT OF PART 159 (2026-12-31; `brain/lplc2LimitRun.json`, run once to its end in 1,678 s after the stopped run the amendment describes, committed unread at `3e4870e2f`, read once)

**VERDICT: `LIMIT: ONE LIMIT k 10000, decay 3 s DOES NOT FIT (miss 14.18), AT THE EDGE: k and decay; WITH AN EXPONENT k 133, p 0.5, decay 2.7 s DOES NOT FIT (miss 9.18), AT THE EDGE: exponent; SILENCE KEPT | KEPT; TIMING KEPT | LOST; CIRCLES EDGE g 0.294 DOES NOT FIT (miss 3.13) | EDGE g 0.00221 DOES NOT FIT (miss 2.21); WITH THE RESPONSE: SILENCE KEPT | KEPT; GROWTHS KEPT | KEPT; TIMING KEPT | LOST; SHARE TOO SMALL | TOO SMALL`.** **Nothing is adopted, and the idea is refuted.**

**THE CHECKS HELD:** with no limit, 135 misses are Part 155's and the four peak times Part 97's, bit for bit. Three strengths of EDGE under the exponent and one under ONE LIMIT left a cell with no answer and were set aside by the amendment's rule; none of AREA's did.

| Best miss on the four growths | No limit (Part 155's rows) | With a limit | k |
|---|---|---|---|
| The output its square | 14.19 | 14.18 | 10,000 |
| Exponent 1.5 | 13.40 | 13.33 | 1,000 |
| Exponent 1 | 12.22 | 11.86 | 316 |
| Exponent 0.75 | 11.39 | 10.73 | 237 |
| Exponent 0.5 | 10.27 | 9.18 | 133 |

- **With the output its square the limit buys 0.01.** The best is the weakest limit on the grid, above every local signal there is, and tightening it makes the fit worse at nearly every step, to 19.15 at 0.0001. The 14.97 this round was set against had the decay fixed at 1.87 s; freeing the decay alone gives 14.19, so all of the apparent gain is the decay's.
- **With an exponent it buys at most 1.09**, and the exponent goes to the end of its grid, as every fit to these growths has asked for. That arm also makes the slowest loom peak 180 ms before contact and is LOST on the looms (9.01 ms against 4.26).
- **The first growth is where it fails.** ONE LIMIT leaves the 5-to-20 growth at 6.0 % where the fly's is at 40.4, and the miss on that trace alone is 23.9. A limit cannot help there: a small disc has as strong local signals as a large one, only fewer of them.
- **The held discs that appear** are no better matched than before the round (3.13 against Part 152's 3.14), and the Giant Fiber's share is at most 0.03 mV.

**WHAT IT MEANS.** By the registration, the steepness is not in the size of the local signals. What grows with the disc is HOW MANY signals the cell adds up, and it gives each the same weight wherever it lies: its sub-fields are all or nothing. A cell that weighed the middle of its field more would answer a small growth more strongly, without a switch and without touching the local signals. Part 153 moved the sub-fields' reach and overlap and never their weight inside. That is the next question in the backlog: `fly-lplc2-weight-by-distance`.

**READ AFTER THE DATA, NOT GRADED.** At k 10,000 the looms' miss is 2.80 ms against 4.26 with no limit. No arm was chosen for that and it was not asked, so it is noted and not used.

**PREDICTIONS, GRADED.** ONE LIMIT FITS 15 %: no. Its miss under 10 55 %: no. The exponent takes off more than 1.0 beyond it 60 %: yes (5.0). NEARLY A SWITCH 35 %: no (0.0 and 21.4 % of the signals are above k). SILENCE KEPT 75 %: yes. TIMING KEPT 40 %: yes. The CIRCLES FIT 15 %: no. The SHARE TOO SMALL 75 %: yes. Six of eight on the likelier side.

**WHAT IT DOES NOT SAY.** That T4 and T5 have no saturation: no measurement of it was found, and one may exist that these growths cannot see. Anything about a gain set by the surround (Drews et al. 2020, not read), LC4 or the left side.

## Part 161. DOES THE CELL WEIGH THE MIDDLE OF ITS FIELD MORE? THE SYNAPSES' OWN WEIGHT, AND ONE FITTED WEIGHT, REGISTERED (2026-12-31; backlog `fly-lplc2-weight-by-distance`; before its code, before any weight was computed and before any run)

Keith: "Yes, start the centre-weighting round".

**WHY.** Part 160 refuted a limit on the local signals and left this: a small growth answers too weakly because it has fewer local signals, and the model's cell gives each the same weight wherever it lies. Its four sub-fields are discs, all or nothing (Part 66: an offset and sqrt(2) x the RMS spread of that cell's synapses, layer by layer). The spread of the synapses inside them was measured and thrown away.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 65 to 76 and 151 to 160, so every cell's offset and RMS spread by layer, but no density by distance. **Not seen:** the synapses' density over the field, any weighted cell's answer. If a layer's sites were Gaussian with its RMS spread, their density at the cell's centre would be about that of the disc it replaced; so the measured weight may well change little, and that is in the expectations.

**THE DATA.** `vendor/male-cns/lplc2-lop-subfields.json` (Janelia male-cns v1.0, CC-BY-4.0): the input sites of each right cell by lobula-plate layer and column, 90,278 of them, in degrees through Part 48's right fit and Zhao et al. 2025's eye map as in Part 65. The map (GPL-3) stays outside the repository and no per-column angle is written; what is committed is what the weights did, and their totals by distance over the whole population.

**THE WEIGHTS.** Only the DRIVE changes (the four sub-fields' motion sums, and with them the part of any response to things that appear that is read through them). The opposing and tangential inhibitions keep their territories and weights as they stand. Every sub-field's weights add up to the number of pixels of the disc it replaces, so a weight moves the drive about and does not make it larger.
- **MEASURED (nothing fitted but the calcium's decay):** a layer's sites, each column's count placed at its own direction from the cell's centre and spread as a Gaussian of 2.4 degrees (half the median spacing of columns, Part 49), over the cell's 90 x 90 window. A layer with fewer than 30 sites keeps its disc, as it keeps the median's in Part 76.
- **ONE WEIGHT:** the discs as they are, each pixel weighted exp(-r / d), r its distance from the CELL's centre: one constant d, with the calcium's decay.
- **WITH AN EXPONENT,** labelled as one constant more: the same with the output's exponent in 0.5, 0.75, 1, 1.5, 2, heard by the Giant Fiber too.
d is 80 x 2^(-j/2) degrees, j = 0 to 10 (80 down to 2.5), then three values evenly in the logarithm between each arm's best and each neighbour, once. The decay is on Part 155's 27 values, no rise. Ties go to the larger d. Ends of grids are named AT THE EDGE (an exponent of 2 is not one).

**THE SCORE:** Part 155's unchanged: FITS at 5.0 or less over the four growths' hundred readings, NOT SETTLED if a pixel's shift either way changes the word. With no weight and the decay free the miss is 14.19.

**IS THE FITTED WEIGHT ONE THE SYNAPSES COULD GIVE?** Fixed now, because a fit can ask for what the cell does not have. Over the population, the share of the drive's weight within 10 degrees of the cell's centre is taken for each arm. A fitted arm whose share is more than 1.5 times MEASURED's is named **MORE CENTRAL THAN THE SYNAPSES** and is not adopted whatever else it does.

**HELD OUT, for all three arms whether or not they fit,** as in Part 159: SILENCE and TIMING with no response to things that appear; Part 151's two forms fitted to the held discs' circles (Part 159's grid of strengths, bar, band and better form); then, with that response in, SILENCE, GROWTHS (at most 1.0 worse), TIMING and the SHARE.

**THE CHECKS (nothing is written unless all hold).** The map gives back every cell's committed offset and RMS spread by layer (`brain/lplc2PopulationGeometryRun.json`) to 1e-9; with every weight 1, the weighted path gives all 135 of Part 155's misses and Part 97's four peak times bit for bit; every reading is finite. **A setting or a strength that leaves a counted cell with no answer to the growing disc is not admissible** (Part 159's amendment, extended to d and written before the run this time); how many there were is carried. If MEASURED itself leaves one, the round stops and is written up as that.

**THE VERDICT.** `WEIGHT: MEASURED decay a <word> (miss x); ONE WEIGHT d b, decay c <word> (miss y)<, edges><, MORE CENTRAL THAN THE SYNAPSES>; WITH AN EXPONENT d e, p f, decay g <word> (miss z)<...>; SILENCE; TIMING; CIRCLES; WITH THE RESPONSE: SILENCE; GROWTHS; TIMING; SHARE`, three words each in that order.

**WHAT EACH OUTCOME WOULD MEAN.** MEASURED FITS: the weight was in the connectome all along, and the discs were the mistake. ONE WEIGHT FITS and is not more central than the synapses: d becomes a proposed constant. It FITS and is more central: the growths ask for a cell this one is not, so the middle's extra say is not in the number of synapses (their strength, or the dendrite's own summing, stays open). Neither FITS: the answer to a small growth is not a matter of where in the field it falls, which leaves the size of the inputs' own fields or the recording's own reference.

**EXPECTATIONS.** MEASURED FITS 5 %; its miss is under 14.19: 60 %. ONE WEIGHT FITS 25 %; is under 10: 60 %; is MORE CENTRAL THAN THE SYNAPSES 60 %. The exponent takes off more than 1.0 beyond it: 65 %. For ONE WEIGHT: SILENCE KEPT 70 %, TIMING KEPT 40 %, the CIRCLES FIT 15 %, the SHARE TOO SMALL 75 %.

**What it would not say.** How strong a synapse is; whether a site near the centre is nearer the cell's output; the lobula's own inputs to LPLC2 (these are the lobula plate's only); LC4 or the left side. The kernel of 2.4 degrees is a choice and is not varied.

**The code, after this is committed:** `brain/lplc2Weight.mjs`, `brain/lplc2Weight-selfcheck.mjs`, and `tools/ship/takeLplc2Weight.mjs [--write --eyemap <json outside this repository> | --read]`, which writes `brain/lplc2WeightRun.json` once.

## Part 162. HOW THE CELL WEIGHS ITS FIELD, RESULT OF PART 161 (2026-12-31; `brain/lplc2WeightRun.json`, run once in 2,003 s, committed unread at `c1e662e30`, read once)

**VERDICT: `WEIGHT: MEASURED decay 3 s DOES NOT FIT (miss 12.75), AT THE EDGE: decay; ONE WEIGHT d 7.71, decay 3 s DOES NOT FIT (miss 12.35), AT THE EDGE: decay, MORE CENTRAL THAN THE SYNAPSES; WITH AN EXPONENT d 11.9, p 0.5, decay 3 s DOES NOT FIT (miss 9.19), AT THE EDGE: exponent and decay, MORE CENTRAL THAN THE SYNAPSES; SILENCE KEPT | KEPT | KEPT; TIMING LOST | LOST | LOST; CIRCLES EDGE g 0.453 DOES NOT FIT (miss 2.04) | EDGE g 0.453 DOES NOT FIT (miss 1.77) | EDGE g 0.0422 DOES NOT FIT (miss 1.53); WITH THE RESPONSE: SILENCE KEPT | KEPT | KEPT; GROWTHS KEPT | KEPT | KEPT; TIMING LOST | LOST | LOST; SHARE TOO SMALL | TOO SMALL | TOO SMALL`.** **Nothing is adopted.**

**THE CHECKS HELD:** the eye map gave back every cell's committed offset and spread by layer; with every weight 1, 135 misses are Part 155's and the four peak times Part 97's, bit for bit. One sub-field of 332 kept its disc.

| | Weight within 10 degrees of the centre | Miss (bar 5) | Ends of the four growths, % | Slowest loom's peak, ms |
|---|---|---|---|---|
| The fly | | | 40.4, 82.7, 42.5, 2.0 | |
| The discs (decay free) | 31.5 % | 14.19 | | |
| **MEASURED** | **32.6 %** | **12.75** | **15.8, 69.6, 10.1, 0.1** | **-200** |
| ONE WEIGHT | 59.5 % | 12.35 | 29.9, 64.0, 1.8, 0.0 | -277 |
| WITH AN EXPONENT | 49.6 % | 9.19 | 30.3, 62.1, 16.4, 0.0 | -238 |

- **The synapses do not favour the middle.** By distance from the cell's centre they lie almost exactly as the discs do: 32.6 % within 10 degrees against 31.5, and within 2.3 points in every 5-degree ring. The premise of the round, that the discs threw away a weight on the middle, is wrong for the lobula plate's inputs.
- **A weight on the middle trades one end of the growth for the other.** ONE WEIGHT brings the 5-to-20 growth from the measured cell's 15.8 to 29.9 % and drops the 40-to-60 one to 1.8, where the fly's stand at 40.4 and 42.5, level with each other. No single distance can hold both up, and the misses show it: 14.00 at 80 degrees, a shallow best of 12.35 at 7.7, 23.83 at 2.5.
- **The measured fields still take 1.43 off the discs,** with nothing fitted but the decay, and bring the held discs' circles from 3.14 to 2.04 with a 20-degree peak (5.36, the fly 6.47) as the largest. Since the weight by distance is the discs', that comes from where each sub-field truly lies or how patchy it is. The round does not separate the two.
- **Every arm is LOST on the looms.** All peak earlier, the measured one's slowest by 40 ms more than ONE LIMIT's in Part 160. **A caution on that reading:** the Giant Fiber's constants here were fitted to the discs' output (Part 97's), and only the overall scale is set again for a new cell. A measured cell with its own fit was not tried, so LOST says the measured cell cannot be dropped in as it is, not that it is wrong.
- **CORRECTED 2026-12-31 (found while registering Part 163): the caution just above is WRONG.** The coupling was never fitted to the discs' output. Its LC4 curve was read off von Reyn's Figure 7F (Part 97), s_v matches Ache's term, the delays are Ache's, and the one thing taken from the cells is the overall scale, which every arm sets for itself. There is no fit of its own to give a measured cell, and LOST counts against it in full.
- **All three decays went to 3.0 s, the end of the grid,** where the fly's own traces fall with 1.3 to 2.2 s (Klapoetke's panel g). The fits use the decay to hold up answers the cell does not give.

**WHAT IT MEANS.** By the registration: the answer to a small growth is not a matter of where in the field it falls. Parts 154 to 162 have now varied the reach, the overlap, the inhibitions, the output's exponent, the calcium's decay and compression, a limit on the local signals and the weight over the field. Only a near-switch brought the miss under 5.

**WHAT IS LEFT THAT WAS NEVER VARIED** is what the registration named as the inputs' own fields. The model's motion detectors compare points ONE degree apart in a sharp image, while the fly's eye samples about every five degrees through lenses that blur by about as much (Part 49's median column spacing is 4.8). Parts 81 and 84 offset the one-degree lattice; its spacing was listed as a next step more than once and never run. Which way it moves a small growth's answer is not known. That is `fly-lplc2-eye-resolution` in the backlog.

**PREDICTIONS, GRADED.** MEASURED FITS 5 %: no. Its miss under 14.19 60 %: yes. ONE WEIGHT FITS 25 %: no. Under 10 60 %: no. MORE CENTRAL THAN THE SYNAPSES 60 %: yes. The exponent takes off more than 1.0 beyond it 65 %: yes (3.16). SILENCE KEPT 70 %: yes. TIMING KEPT 40 %: no. The CIRCLES FIT 15 %: no. The SHARE TOO SMALL 75 %: yes. Nine of ten on the likelier side.

**WHAT IT DOES NOT SAY.** How strong a synapse is; anything about LPLC2's inputs in the lobula; anything about LC4 or the left side. The 2.4-degree kernel was not varied.

## Part 163. THE EYE'S OWN RESOLUTION: A BLURRED IMAGE AND DETECTOR ARMS A COLUMN APART, REGISTERED (2026-12-31; backlog `fly-lplc2-eye-resolution`; before its code and before any run)

Keith: "Yes, merge main and start the eye-resolution round".

**WHY.** Every part of the model's LPLC2 cell has been varied since Part 154, and nothing but a near-switch fits Klapoetke's four growths. Its motion detectors have not been: they compare points one degree apart in a sharp image, where the fly's compare neighbouring columns, about five degrees apart, seen through lenses that blur by about as much.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 1 to 162. **Not seen:** any answer of this model to a blurred image or with its detectors' arms further apart. Nothing was tried.

**THE TWO NUMBERS, looked up and fixed before any code:**
- **THE BLUR: a Gaussian of 5.7 degrees at half height** (a standard deviation of 2.42). It is the acceptance angle Clark et al. 2011 (Neuron 70:1165) give for the Drosophila ommatidium, and models of T4 and T5 use it citing Stavenga 2003. It was read from search extracts, not from the papers' own pages. **The measured alternative is wider:** Gonzalez-Bellido et al. 2011 (PMC3054003) recorded 8.23 +- 0.54 degrees in R1 to R6, "nearly dark-adapted". Klapoetke's flies watched a lit display, so 5.7 is used and 8.23 is read beside it.
- **THE ARMS: 5 degrees apart.** Part 49's median spacing of columns is 4.8; Gonzalez-Bellido's median between ommatidia is 4.63; Mano et al. 2021 (PMC8741219) use 5. The model's pixel is one degree, so 5.

**HOW THEY GO IN.** The image is blurred before the detectors' first filter (the kernel cut at 4 standard deviations and made to add up to 1; beyond the frame its edge pixel repeated). A detector's two inputs lie 5 pixels apart about the point it had before (its middle stays half a pixel right of, or below, its pixel), and there is still one at every pixel: this changes what a detector sees, not how densely they lie. The filters, cutoffs, cells and inhibitions are as they stand. The part of the "edge" response to things that appear is taken between a detector's own two inputs, wherever they are.

**THE ARMS OF THE ROUND.**
- **THE EYE:** both numbers, the cells as they stand, the output squared; only the calcium's decay fitted, on Part 155's 27 values, no rise.
- **WITH MEASURED FIELDS:** the same with Part 161's measured weights, nothing more fitted.
- **WITH AN EXPONENT,** labelled as one constant more: THE EYE with the output's exponent in 0.5, 0.75, 1, 1.5, 2, heard by the Giant Fiber too.

**READ BESIDE THEM, never to be adopted from this round:** the miss with the blur alone; with the arms alone; and THE EYE with 8.23 degrees, with arms 3 and with arms 7 apart. If one of those fits and THE EYE does not, that is a reason for a round, not a result.

**THE SCORE:** Part 155's unchanged: FITS at 5.0 or less, NOT SETTLED if a pixel's shift either way changes the word. To beat: 14.19 (12.75 with the measured fields, 10.27 with the exponent).

**HELD OUT, for all three arms whether or not they fit,** as in Part 161: SILENCE and TIMING with no response to things that appear; Part 151's two forms fitted to the held discs' circles; then, with that response in, SILENCE, GROWTHS, TIMING and the SHARE. **The Giant Fiber is not fitted again, and there is nothing in it to fit:** its overall scale is set by each arm's own r/v 40 ms loom, as always (see the correction in Part 162).

**THE CHECKS (nothing is written unless all hold).** With no blur and arms one pixel apart the new detectors give all 135 of Part 155's misses and Part 97's four peak times bit for bit; the map gives back the cells' committed geometry; every reading is finite. A strength of the response that leaves a counted cell with no answer to the growing disc is not admissible, and how many is carried. If one of the three arms leaves a cell with none, the round stops and is written up as that; one of the five read beside them is written as "a cell with no answer".

**THE VERDICT.** `EYE: THE EYE decay a <word> (miss x)<, AT THE EDGE>; WITH MEASURED FIELDS decay b <word> (miss y)<...>; WITH AN EXPONENT p c, decay d <word> (miss z)<...>; SILENCE; TIMING; CIRCLES; WITH THE RESPONSE: SILENCE; GROWTHS; TIMING; SHARE`, three words each in that order.

**WHAT EACH OUTCOME WOULD MEAN.** THE EYE FITS: the growths' shape was the eye's, and the one-degree detector was the mistake; if SILENCE and TIMING are KEPT as well it is proposed for the model. The miss falls without fitting: part of the shape is the eye's. It rises or stays: the front end is not where the small growth's answer is lost, and what is left is the recording's own reference (what 100 % means in Klapoetke's traces) or LPLC2's inputs outside the lobula plate.

**EXPECTATIONS.** THE EYE FITS 7 %; its miss is under 14.19: 50 % (I cannot argue either way). WITH MEASURED FIELDS is under 12.75: 50 %. WITH AN EXPONENT FITS 12 %; under 9.19: 45 %. The arms alone move the miss further than the blur alone: 60 %. For THE EYE: SILENCE KEPT 65 %, TIMING KEPT 40 %, the CIRCLES FIT 12 %, the SHARE TOO SMALL 70 %.

**What it would not say.** Anything about light adaptation, which narrows the lenses' angle by an amount not looked up; the hexagonal lattice and its three axes (the arms stay along x and y); how acceptance and spacing vary over the eye; the eye's sampling (Parts 81 and 84); LC4 or the left side.

**The code, after this is committed:** `brain/lplc2Eye.mjs`, `brain/lplc2Eye-selfcheck.mjs`, and `tools/ship/takeLplc2Eye.mjs [--write --eyemap <json outside this repository> | --read]`, which writes `brain/lplc2EyeRun.json` once.

## Part 164. THE EYE'S OWN RESOLUTION, RESULT OF PART 163 (2026-12-31; `brain/lplc2EyeRun.json`, run once in 2,482 s, committed unread at `1f19b6d4b`, read once)

**VERDICT: `EYE: THE EYE decay 3 s DOES NOT FIT (miss 18.23), AT THE EDGE: decay; WITH MEASURED FIELDS decay 3 s DOES NOT FIT (miss 17.79), AT THE EDGE: decay; WITH AN EXPONENT p 0.5, decay 3 s DOES NOT FIT (miss 13.37), AT THE EDGE: exponent and decay; SILENCE KEPT | KEPT | KEPT; TIMING LOST | LOST | LOST; CIRCLES EDGE g 0.0178 DOES NOT FIT (miss 3.45) | EDGE g 0.0221 DOES NOT FIT (miss 2.75) | EDGE g 0.00205 DOES NOT FIT (miss 2.56); WITH THE RESPONSE: SILENCE KEPT | KEPT | KEPT; GROWTHS KEPT | KEPT | KEPT; TIMING LOST | LOST | LOST; SHARE TOO SMALL | TOO SMALL | TOO SMALL`.** **Nothing is adopted: the eye's own numbers make every reading worse.**

**THE CHECKS HELD:** with no blur and arms a pixel apart, 135 misses are Part 155's and the four peak times Part 97's, bit for bit.

| | Miss, output squared (bar 5) | Miss, any exponent | Ends of the four growths, % |
|---|---|---|---|
| The fly | | | 40.4, 82.7, 42.5, 2.0 |
| The sharp one-degree image | 14.19 | 10.27 | |
| **THE EYE (5.7 degrees, arms 5 apart)** | **18.23** | **13.37** | 3.1, 48.8, 8.7, 0.0 |
| WITH MEASURED FIELDS | 17.79 | 12.59 | 8.8, 46.0, 5.6, 0.0 |
| The blur alone | 17.47 | 13.26 | |
| The arms alone | 18.44 | 15.49 | |
| 8.23 degrees | 18.88 | 14.04 | |
| Arms 3 apart | 17.71 | 13.33 | |
| Arms 7 apart | 18.99 | 14.18 | |

- **Coarser is worse, both ways and at every value read.** The blur alone and the arms alone each cost 3 to 4, and wider blur or wider arms cost more. The small growth suffers most: the 5-to-20 one ends at 3.1 % where the sharp image gave Part 160's 6 and the fly 40.4. A likely reason, not tested: a disc not much larger than the blur is seen as a fainter one, and the detectors take the square of the contrast.
- **The Giant Fiber's peaks come late with THE EYE** (2.7, -14.6, -51.2, -127.4 ms; miss 14.11 against 4.26), where Part 161's measured fields made them early. The two errors partly cancel: with both, the miss is 7.02. That is two wrongs meeting, still LOST, and not a finding.
- **So the model's sharp one-degree image is not an innocent simplification.** It flatters the fit by 4 and the Giant Fiber's timing depends on it. That belongs beside any claim made with it.

**WHAT IT MEANS.** By the registration: the front end is not where the small growth's answer is lost.

**A READING OF THE FLY'S OWN NUMBERS, made after the run and not registered.** The first three growths are the one long growth cut in three, and their ends add up to 165.6 % of its peak. That could have meant a cell that tires over a long growth. It need not: if the calcium only decays, the whole should end at 40.4 e^(-2/tau) + 82.7 e^(-1/tau) + 42.5, which is 95.6 at 1.5 s, **100.8 at 1.7 s** and 104.8 at 1.87 s, and the fly's own traces decay with 1.32 to 2.23. **The recordings are consistent with an output that depends on the disc's size and motion at each moment, added up by a plain leak:** no tiring, and no compression of the calcium (Part 157's idea), is called for. Three numbers and one free constant cannot prove it; they can say where to look.

**CORRECTED 2026-12-31, while registering Part 165: that reading does not hold as it was put.** It took each growth's value at the moment the motion ends and let it only decay, but the fly's traces go on rising for up to half a second after that. Added up as they were recorded, each moved to its place in the long growth, the three traces peak at 149 % of the whole, with no decay assumed at all. So something between the disc and the trace does NOT simply add up. What it is, is Part 165's question.

**WHAT FOLLOWS.** If that holds, the cell's output at every size can be taken straight from the published traces, with no model of the cell at all. Ten parts have guessed at stages and compared the ends; the shape a stage must have can be read first. That is `fly-lplc2-output-by-size` in the backlog.

**PREDICTIONS, GRADED.** THE EYE FITS 7 %: no. Under 14.19 50 %: no. WITH MEASURED FIELDS under 12.75 50 %: no. WITH AN EXPONENT FITS 12 %: no; under 9.19 45 %: no. The arms alone move the miss further than the blur alone 60 %: yes (4.25 against 3.28). SILENCE KEPT 65 %: yes. TIMING KEPT 40 %: no. The CIRCLES FIT 12 %: no. The SHARE TOO SMALL 70 %: yes.

**WHAT IT DOES NOT SAY.** Anything about a hexagonal lattice, light adaptation, contrast gain in the fly's own lamina and medulla (which could undo what the blur does to a small disc, and is not in the model), LC4 or the left side.

## Part 165. WHAT THE RECORDINGS SAY THE CELL PUTS OUT AT EACH SIZE, WITH NO MODEL OF THE CELL, REGISTERED (2026-12-31; backlog `fly-lplc2-output-by-size`; before its code and before any fit)

Keith: "Yes, start the output-by-size round and fix the tinydroid line".

**WHY.** Ten parts changed one stage of the model and compared the outcome. Klapoetke's growths of 5 to 20, 20 to 40 and 40 to 60 degrees are the long growth of 5 to 60 cut in three, so the recordings can be asked directly: what must come out of the cell at each size, and does the whole follow from its parts?

**SEEN BEFORE THIS WAS WRITTEN:** the traces, many times; the ends' sum (Part 164); **the traces added up at their places in the long growth, which peak at 149 % 2.25 s after it starts**; and that with a plain leak the cell would have to go on putting out at full strength for about half a second after the disc of the first growth stops. **Not seen:** any fit below, any arm's prediction, the model's output by size.

**THE CELL'S OUTPUT** is one unknown number for each 5 degrees of growth, 11 in all, none below 0 (a disc's edge moves at 10 degrees/s, so each is a quarter of a second: 3 in the first growth, 4 in each other). A disc that stands still adds nothing (the fly's stand at 6.5 % or less).

**FOUR ARMS, from output to trace.** All have the calcium's decay (Part 155's 26 tenths and 1.87) and one lag (0 to 0.8 s by 0.05). They differ in what the lag is and in whether anything stops the parts adding up:
- **LINEAR:** the lag is the sensor's rise. Everything adds.
- **AFTERGLOW:** no rise. When the disc stops, the last output dies away with the lag; while it moves there is none. The long growth never stops until 60, so its parts do not carry each other's afterglow.
- **COMPRESSED:** LINEAR, and the trace is F(c) = c (100 + K) / (c + K) of the calcium c. K is not fitted to the traces: it is the one for which the whole growth peaks at 100 %.
- **TIRING:** LINEAR, and each output uses up a store that does not refill within a growth, the output being the drive times what is left. Its one constant is set the same way.
For each arm the 11 outputs, the decay and the lag are fitted to the three growths' 75 readings (every pair of the grid; the outputs exactly, by non-negative least squares; ties to the smaller lag, then the smaller decay). The 60 to 80 growth is not used. **The whole growth is not in the fit:** LINEAR and AFTERGLOW predict its peak; COMPRESSED and TIRING are tied to it and can claim nothing from it.

**THE READINGS.**
1. **SUPERPOSITION**, from the raw traces alone: the peak of their sum. **ADDS UP** within 10 of 100 %, else **DOES NOT ADD UP**.
2. **Each arm's miss** over the 75 readings: FITS at 5.0 or less, else DOES NOT FIT (Part 155's bar, a low one for 11 free outputs; the misses' order is the reading). And for LINEAR and AFTERGLOW the predicted whole, ADDS UP or not.
3. **An arm is ADMISSIBLE** if it FITS and its whole is within 10 of 100. Read again with the traces a pixel (0.13 s) earlier and later, all fitted afresh; if that changes whether it is, the arm is **NOT SETTLED**.
4. **THE SHAPE:** the mean output over 5 to 20, 20 to 40 and 40 to 60 degrees, each as a share of the largest of the three. Over the admissible arms, at all three times (a NOT SETTLED arm's own admissible readings count), **SETTLED** if no share spreads by more than 0.20, else **OPEN**, with the range. Single 5-degree outputs are printed and nothing is claimed from them: a lag makes neighbours hard to tell apart.
5. **THE MODEL BESIDE IT:** the same three shares from the population as it stands (Part 155's 83 cells on the growing disc, each cell's output over its own total), at exponents 2, 0.5 and 0.1. For the 5-to-20 share: **TOO WEAK ON SMALL DISCS** if under half the lowest admissible value, **IN RANGE** if within the admissible range widened by 0.10 each way, else **OFF**.

**THE CHECKS (nothing is written unless all hold).** The population's walk gives Part 155's miss at the model as it stands bit for bit; every arm run forward from its fitted outputs gives back its own miss; the whole growths of COMPRESSED and TIRING peak at 100 to 1e-6; every reading is finite. If no K or no store brings a whole to 100, that arm is written NOT POSSIBLE and is not admissible.

**THE VERDICT.** `OUTPUT: SUPERPOSITION a % <word>; LINEAR miss b, whole c % <words>; AFTERGLOW ...; COMPRESSED miss d <word>, K e; TIRING miss f <word>; ADMISSIBLE <list>; SHAPE <word> x : y : z; MODEL p 2 <word>, p 0.5 <word>, p 0.1 <word>`.

**WHAT EACH OUTCOME WOULD MEAN.** AFTERGLOW alone admissible: the cell's output outlives the motion and is replaced by new motion, a stage the model lacks. COMPRESSED admissible and fitting better than the others: the recording saturates, and the growths' percentages understate the large answers, so the model was scored on a bent scale (Part 157 bent the model's calcium; this asks what the data want without the model). TIRING: a stage with memory. Several at once: the recordings cannot say which, and only what they agree on (the SHAPE) may be used. None: 11 outputs and one curve are not enough, and the readings themselves come into question.

**EXPECTATIONS.** LINEAR DOES NOT ADD UP 97 %. AFTERGLOW is admissible 45 %. COMPRESSED FITS 90 %, and better than LINEAR 70 % (the larger answers fall more slowly in the fly: 2.23 s from 81 %, 1.87 from 51, 1.32 from 44, as a bent scale would make them). TIRING FITS 85 %. The SHAPE is SETTLED 35 %. The model at p 2 is TOO WEAK ON SMALL DISCS 85 %.

**What it would not say.** Which cell or synapse does it; anything about single cells (these are means of ten); other speeds than 10 degrees/s; the discs that appear and stand.

**The code, after this is committed:** `brain/lplc2Output.mjs`, `brain/lplc2Output-selfcheck.mjs`, and `tools/ship/takeLplc2Output.mjs [--write | --read]`, which writes `brain/lplc2OutputRun.json` once.

## Part 166. WHAT THE CELL PUTS OUT AT EACH SIZE, RESULT OF PART 165 (2026-12-31; `brain/lplc2OutputRun.json`, run once in 33 s, committed unread at `75c79d16d`, read once)

**VERDICT: `OUTPUT: SUPERPOSITION 149 % DOES NOT ADD UP; LINEAR miss 3.28 FITS, whole 147 % DOES NOT ADD UP; AFTERGLOW miss 2.31 FITS, whole 104 % ADDS UP; COMPRESSED miss 2.76 FITS, K 87; TIRING miss 3.28 FITS; ADMISSIBLE COMPRESSED, TIRING; NOT SETTLED AFTERGLOW; SHAPE OPEN 0.43-0.80 : 1.00-1.00 : 0.33-0.63; MODEL p 2 TOO WEAK ON SMALL DISCS, p 0.5 IN RANGE, p 0.1 IN RANGE`.** Nothing is adopted; the round proposed nothing to adopt.

**THE CHECKS HELD:** the population's walk gave Part 155's miss bit for bit, every arm run forward gave its own miss back, and the two tied wholes peak at 100.

| Output to trace | Decay, lag | Miss | Whole growth | Shape, 5-20 : 20-40 : 40-60 |
|---|---|---|---|---|
| LINEAR | 2.1, 0.25 s | 3.28 | 147 % | 0.80 : 1 : 0.42 |
| **AFTERGLOW** | 1.6, 0.75 s | **2.31** | **104 %** (103 and 125 a pixel earlier and later) | 0.52 : 1 : 0.58 |
| COMPRESSED | 1.6, 0.3 s, K 87 | 2.76 | 100, tied | 0.68 : 1 : 0.33 |
| TIRING | 2.1, 0.25 s, up to 55 % of the store used | 3.28 | 100, tied | 0.80 : 1 : 0.42 (the drives 0.67 : 1 : 0.33) |
| The model, exponent 2 | | | | **0.09** : 1 : 0.41 |
| The model, exponent 0.5 | | | | 0.40 : 1 : 0.57 |
| The model, exponent 0.1 | | | | 0.70 : 1 : 0.68 |

- **The three partial growths do not add up to the whole**, by half as much again, before any assumption about decay. A plain calcium leak behind the cell is ruled out for these recordings, whatever the cell does.
- **The squared output is wrong on small discs, on every reading.** It puts 0.09 of its peak rate into 5 to 20 degrees where every arm that can stand wants 0.43 to 0.80. This needs no choice between the arms.
- **AFTERGLOW is the only arm that foretells the whole rather than being tied to it**, with the smallest miss of the four at every timing. But it is NOT SETTLED: with the traces a pixel (0.13 s) later its whole is 125 %.
- **What cannot be told:** which of the three stands between the disc and the trace. AFTERGLOW, COMPRESSED and TIRING all fit, and the shape stays open by 0.37 because of it. The bar of 5.0 was low, as registered: all four arms pass it.
- **The single 5-degree outputs mean nothing,** as registered: neighbours trade against each other (85, 0, 204 in LINEAR).
- **Seen after the run, not registered:** at exponent 0.5 the model's shape (0.40 : 1 : 0.57) lies close to AFTERGLOW's (0.52, 0.43, 0.58 : 1 : 0.58, 0.63, 0.53 over the timings). Part 160 fitted exponent 0.5 with a leak alone and missed by 10.27; an afterglow was never tried on the model.

**THE EXPECTATIONS, GRADED: 6 of 7.** LINEAR does not add up (97 %): yes. AFTERGLOW admissible (45 %): no, not settled. COMPRESSED fits (90 %): yes, and better than LINEAR (70 %): yes. TIRING fits (85 %): yes. The shape settled (35 %): no, as leaned. The model at p 2 too weak on small discs (85 %): yes.

**WHAT FOLLOWS** (backlog `fly-lplc2-afterglow`): the afterglow on the model's own cells, with the exponent and the decay free. It is the one arm with a claim that can fail twice more: on the four growths, and on the Giant Fiber's peak times, which a lingering output would move. COMPRESSED on the model is Part 157's saturating curve, which already failed **(CORRECTED in Part 168: it is not. Part 157 bent the cell's drive before the calcium's leak; COMPRESSED bends the calcium after it, and nobody has tried that on the model)**; TIRING needs a store in the cell and has no reading of its own yet.

## Part 167. THE WHOLE GROWTH'S OWN TRACE AS THE JUDGE, AND AN OUTPUT THAT LINGERS ON THE MODEL'S CELLS, REGISTERED (2026-12-31; backlog `fly-lplc2-afterglow`; before its code and before any prediction or fit)

Keith: "Yes, start the lingering-output round".

**WHY.** Part 166 left three ways from output to recording that fit the three partial growths: an output that lingers when the motion stops, a recording that bends at high signal, a cell that tires. Its backlog entry said to look first for the long growth's own trace, which nobody had read.

**THE TRACE.** It is in the same figure (Klapoetke et al. 2017, Extended Data Figure 4, panel A, stimulus a: the mean of the same ten cells, 5 to 60 degrees). `tools/klapoetke2017FigED4a.py` reads it with panel g's rules into `brain/klapoetke2017FigED4a.json`, both committed with this part; panel g's own tool still gives panel g's file byte for byte. 25 readings, 0 to 6 s. A pixel is 1.19 % and 0.135 s; the grey bar reads 2.79 s for 2.75.

**SEEN BEFORE THIS WAS WRITTEN:** that trace. It peaks at 94.0 % (not 100: each cell is in per cent of its own peak, and they do not all peak together) 2.04 s after the start, when the disc is 46 degrees across and still growing. Beside the partial traces added up (Part 165): 94 against 144 at 2 s, 50 against 73 at 4 s, 34 against 39 at 5 s, 21 against 19 at 6 s, so the two agree in the tail and not at the top. **The first 0.75 s are the same stimulus as the 5 to 20 growth and read 40.1 % against 31.5 at their end:** the figure does not repeat itself better than that. **Not seen:** what any arm predicts for this trace, and any lingering output on the model.

**QUESTION 1: WHICH OF PART 165's ARMS FORETELLS THE TRACE?** The four arms exactly as `brain/lplc2OutputRun.json` holds them (their outputs, decay, lag and constant; nothing is fitted again), run on the whole growth. Each arm's three timings (the traces as they are, a pixel earlier, a pixel later) are compared with the trace read at the same shift. The miss is the root-mean-square over the 25 readings: **FORETOLD at 7.5 or less**, else **NOT FORETOLD**, **NOT SETTLED** if the three timings differ. 7.5 is Part 155's 5.0 and a half more, because these readings do not repeat themselves to 5. COMPRESSED and TIRING were tied to a peak of 100, which is one number of this trace and slightly wrong; LINEAR and AFTERGLOW were tied to nothing. The arms are ranked by the miss as the traces are; a lead of less than 1.0 is called **NO CLEAR LEAD**.

**QUESTION 2: DOES A LINGERING OUTPUT MAKE THE MODEL FIT?** Part 151's 83 centred cells and Part 155's walks. A cell's output y (its sum rectified and raised to the exponent) becomes v, which follows y at once when it rises and falls no faster than its lag: v = max(y, v e^(-dt / lag)). That is the afterglow read frame by frame: new motion takes over from it and does not add to it. A lag of 0 is the model as it is. The leak follows as before.
- **ONE:** the exponent 2 as it stands; the lag in 0, 0.1, ... 2.0 s and the decay on Part 155's grid.
- **TWO:** the exponent free as well, on Part 155's 12 values.
Fitted to the 100 readings of the four partial growths, scored as in Part 155: **FITS at 5.0 or less, NOT SETTLED** if a pixel either way changes it, **AT THE EDGE** named (a lag of 0 is no edge). For each, the best row with no lag beside it, and **LINGERING HELPS** if the lag takes off more than 1.0.

**HELD OUT, for both best rows whether or not they fit:**
1. **THE WHOLE TRACE**, the model's mean in per cent of each cell's own peak, by question 1's bar and shifts.
2. The five silent stimuli (**SILENCE**), as Part 155.
3. The looms' four peak times (**TIMING**), as Part 155, twice: with the Giant Fiber fed the lingering output, and with it fed y, the lingering then belonging to the calcium alone.
4. Panel h's four circles, **STILL EMPTY** at 1.13 % or less.

**THE CHECKS (nothing is written unless all hold).** With a lag of 0 all 324 misses are Part 155's rows bit for bit; the four peak times at the exponent 2 with no lag are Part 97's; every arm of question 1 gives back its committed miss on the partial growths and its committed whole peak; every reading is finite and every cell answers the growing disc.

**THE VERDICT.** `LINGER: ARMS LINEAR <word> (a), AFTERGLOW .. (b), COMPRESSED .. (c), TIRING .. (d), <the first | NO CLEAR LEAD>; MODEL ONE lag l, decay t <word> (miss e, f without); TWO p, lag, decay <word> (miss g, h without); LINGERING <HELPS | DOES NOT HELP> | <..>; WHOLE <..> (i) | <..> (j); SILENCE <..|..>; TIMING FED <..|..>, NOT FED <..|..>; CIRCLES <..|..>`.

**WHAT EACH OUTCOME WOULD MEAN.** A model arm FITS, foretells the whole and keeps silence and one TIMING: it becomes the population's proposed output (fed or not as the timing says). AFTERGLOW is foretold and the model does not fit: the lingering is right and the model's output by size is still wrong before it. COMPRESSED is foretold and AFTERGLOW not: the recording bends, the growths' percentages must be unbent before any model is scored on them, and Parts 153 to 164 were scored on the bent scale. None: the outputs read in Part 166 are not to be used.

**EXPECTATIONS.** LINEAR NOT FORETOLD 97 %. AFTERGLOW FORETOLD 35 % (it cannot fall before the disc stops unless its outputs do). COMPRESSED FORETOLD 65 %, and the first of the four 60 %. TIRING FORETOLD 40 %. ONE FITS 5 %, TWO FITS 30 %. LINGERING HELPS at ONE 45 %, at TWO 40 % (Part 155 found no rise wanted, and the exponent 0.1 already keeps the cells going). At TWO: the whole FORETOLD 35 %, SILENCE KEPT 75 %, TIMING FED KEPT 20 %, NOT FED KEPT 35 %.

**What it would not say.** Where a lingering would sit (the cell, its terminal, the sensor); anything about single cells; the discs that appear at once, which need a response this model has not got.

**The code, after this is committed:** `brain/lplc2Linger.mjs`, `brain/lplc2Linger-selfcheck.mjs`, and `tools/ship/takeLplc2Linger.mjs [--write | --read]`, which writes `brain/lplc2LingerRun.json` once.

## Part 168. THE WHOLE GROWTH'S TRACE AND A LINGERING OUTPUT, RESULT OF PART 167 (2026-12-31; `brain/lplc2LingerRun.json`, run once in 88 s, committed unread at `d7831c748`, read once)

**VERDICT: `LINGER: ARMS LINEAR NOT FORETOLD (26.78), AFTERGLOW NOT FORETOLD (8.28), COMPRESSED FORETOLD (6.05), TIRING FORETOLD (5.43), FIRST NO CLEAR LEAD; MODEL ONE lag 1.5, decay 0.5 s DOES NOT FIT (miss 10.24, 14.19 without), AT THE EDGE: decay; TWO p 0.1, lag 0.1, decay 1.6 s NOT SETTLED (miss 4.70, 4.78 without); LINGERING HELPS | DOES NOT HELP; WHOLE NOT FORETOLD (14.61) | NOT SETTLED (7.00); SILENCE KEPT | KEPT; TIMING FED LOST | LOST, NOT FED KEPT | LOST; CIRCLES STILL EMPTY | STILL EMPTY`.** **Nothing is adopted.**

**THE CHECKS HELD:** with no lag 324 misses are Part 155's and the looms Part 97's, bit for bit; the four arms gave Part 165's misses and wholes back.

**1. THE ARMS AGAINST THE WHOLE GROWTH'S OWN TRACE** (nothing fitted to it; 7.5 or less is foretold):

| Arm | Miss, and a pixel earlier and later | Peak (the fly's 94.0 at 2.0 s) |
|---|---|---|
| LINEAR | 26.8, 27.5, 25.9 | 147 % at 2.25 s |
| AFTERGLOW | 8.3, 9.2, 10.1 | 104 % at 2.25 s |
| COMPRESSED | **6.1**, 6.2, 5.6 | 100 % at 2.25 s |
| TIRING | **5.4**, 5.9, 5.5 | 100 % at 2.0 s |

- **AFTERGLOW, the leader of Part 166, is out by the bar.** It gets the climb and falls too fast after it: 14 % at 5.5 s where the fly's trace is at 24. By little, though, and it was the only one of the three not told where the whole's peak should be; COMPRESSED and TIRING were tied to 100 beforehand.
- **Two stand: a recording that bends at high signal, and a cell that tires.** This trace does not tell them apart (0.6 between them, and they miss it in different places: COMPRESSED is high at the end of the growth, TIRING low in the tail).

**2. A LINGERING OUTPUT ON THE MODEL'S CELLS.**

| Exponent | Best without a lag | Best with one | Its lag, decay |
|---|---|---|---|
| 2 (ONE) | 14.19 | 10.24 | 1.5, 0.5 s |
| 1 | 12.22 | 6.86 | 1.4, 0.5 s |
| 0.5 | 10.27 | 5.80 | 0.7, 1.2 s |
| 0.4 | 9.65 | 5.60 | 0.7, 1.2 s |
| 0.1 (TWO) | 4.78 | 4.70 | 0.1, 1.6 s |

- **It does not make the model fit.** The best is Part 156's near-switch again, with next to no lag, and its slowest loom is lost as before.
- **It is the largest help any one constant has given at an ordinary exponent**, 4 to 5 off the miss from 0.4 to 1. But none reaches 5.0, and with a lag alone the 5 to 20 growth still ends far too low (its peak 19 % against the fly's 50).
- **The Giant Fiber should not hear it:** fed the lingering output its peaks come late (10.4 ms against 4.3 for ONE). With the exponent 2 and the lingering in the calcium alone the timing is untouched, as it must be.
- SILENCE is kept by both with room, and the circles stay empty.

**THE EXPECTATIONS, GRADED: 10 of 13 on the likelier side.** LINEAR not foretold 97 %: yes. AFTERGLOW foretold 35 %: no. COMPRESSED foretold 65 %: yes; first of the four 60 %: no, there is no clear lead. TIRING foretold 40 %: yes, against my lean. ONE FITS 5 %, TWO FITS 30 %: neither. HELPS at ONE 45 %: yes, against my lean; at TWO 40 %: no. At TWO the whole foretold 35 %: no (not settled); SILENCE KEPT 75 %: yes; TIMING FED 20 % and NOT FED 35 %: neither.

**WHAT IT MEANS.** By the registration, COMPRESSED foretold and AFTERGLOW not says the recording may bend, and then the growths' percentages understate the large answers and Parts 153 to 164 were scored on a bent scale. TIRING foretold as well keeps the other reading open: the cell's answer uses itself up. Either way what is missing lies AFTER the output's size and before the recording, and a plain leak is not it.

**WHAT FOLLOWS** (backlog `fly-lplc2-bend-or-tire`): both on the model's cells, one at a time, with the exponent free, fitted to the four partial growths and judged on the whole trace and the looms. They part at the Giant Fiber: a bend in the recording cannot touch it, a tiring cell must. Part 157's saturation sat before the leak and is neither.

## Part 169. A RECORDING THAT BENDS OR A CELL THAT TIRES, EACH ON THE MODEL'S OWN CELLS, REGISTERED (2026-12-31; backlog `fly-lplc2-bend-or-tire`; before its code and before any fit)

Keith: "Yes, start the flattening-or-tiring round".

**WHY.** Part 168: of four ways from an output to the fly's recordings, a recording that bends at high signal and a cell that tires foretell the whole growth's trace; they lie 0.6 apart and the trace cannot choose. Neither has been on the model's cells. There they part: a bend in the recording cannot reach the Giant Fiber, a tiring cell must.

**SEEN BEFORE THIS WAS WRITTEN:** all of Parts 155 to 168: the partial traces and the whole one; the model's misses with neither (8.18 at the exponent 0.25, 8.79, 9.65, 10.27 at 0.5, 11.39, 12.22 at 1, 13.40, 14.19 at 2); the model's shape by size at the exponents 2, 0.5 and 0.1; that the Giant Fiber's timing is lost at 0.1. **Not seen:** any bend after the leak, or any store, on the model.

**THE MODEL.** Part 151's 83 centred cells, Part 155's walks, each cell's sum rectified and raised to an exponent p, then a plain leak. To that ONE stage is added:
- **BEND** (one constant, K): each cell's calcium c, in per cent of that cell's own peak to the whole growth, is read as F(c) = c (100 + K) / (c + K). It keeps 0 and 100. K in no bend, then 10^(3.5 - j/4), j = 0 to 14 (3162 down to 1).
- **TIRE** (one constant, u): each cell has a store, full at the start; its output is y times what is left, and what is left falls by the output's own rate, dR/dt = -u y R / Y, where Y is that cell's y added up over the whole growth. So u is how hard the whole growth tires a cell: with u = 1 it ends with 37 %. u in 0, then 10^(-1.5 + j/4), j = 0 to 12 (0.032 to 32). It does not refill, as in Part 165.
- **TIRE AND REFILL** (two constants, labelled as such): the store refills as well, with a time of 1.25, 2.5, 5 or 10 s.
Every arm has p and the decay free. **p is held to 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2**: below that the cell is Part 156's switch, which fits by itself and loses the looms. The decay is Part 155's grid. Fitted to the 100 readings of the four partial growths; the best is the least miss, the first of a tie. A constant at the last value of its grid is **AT THE EDGE** (no bend, u = 0, no refill and p = 2 are none).

**THE SCORE:** as Part 155: **FITS at 5.0 or less, NOT SETTLED** if a pixel (0.13 s) either way changes it.

**HELD OUT, for each arm's best whether or not it fits:**
1. **THE WHOLE TRACE** (Part 167's file, bar of 7.5 and shifts): FORETOLD, NOT FORETOLD, NOT SETTLED. Here nobody is told its peak: the model's mean peaks wherever its cells do.
2. The five silent stimuli (**SILENCE**), bent or tired like the rest. A bend lifts small answers, so it can lose this.
3. The looms' four peak times (**TIMING**, Part 155's bar). The Giant Fiber hears y under BEND and the tired output under the other two, each cell's store the same size as in Klapoetke's experiment (the same Y).
4. Panel h's circles, **STILL EMPTY** at 1.13 % or less.

**AN ARM STANDS** if it FITS, the whole is FORETOLD, and SILENCE and TIMING are KEPT. **THE CHOICE:** the one that stands; if BEND and TIRE both do, the smaller sum of its fit's miss and its whole's, if by more than 1.0, else UNDECIDED; if none, NONE STANDS and the arm failing the fewest of the four is named beside it, or the tie.

**THE CHECKS (nothing is written unless all hold).** With no bend and with u = 0 the 216 misses are Part 155's rows bit for bit; with p 2 and u = 0 the looms peak where Part 97's do; the centred cells and the placed ones are the same cells in the same order; every reading is finite and every cell answers.

**THE VERDICT.** `BEND OR TIRE: BEND K a, p b, decay c <word> (miss d, e without); TIRE u f, p, decay <word> (..); TIRE AND REFILL u, refill, p, decay <word> (..); WHOLE <..|..|..>; SILENCE <..|..|..>; TIMING <..|..|..>; CIRCLES <..|..|..>; <the choice>`.

**WHAT EACH OUTCOME WOULD MEAN.** BEND stands: it becomes the reading of every Klapoetke percentage, and the rounds that scored the model on the straight scale are read again before anything else is changed. TIRE stands: a store becomes the population's proposed stage, and Ache's looms were already fitted with it. Only the refilling one stands: a store, with a second constant to be found elsewhere before it is used. Fits but the timing is lost at BEND: the exponent it needs is wrong for the Giant Fiber, so the two disagree about the cell's own output and the bend alone does not mend it. None fits: the output by size (Part 166) is wrong before either stage.

**EXPECTATIONS.** BEND FITS 35 %, its miss under 7.0 70 %. TIRE FITS 30 %, under 7.0 60 %. REFILL FITS 35 %. The best p is 0.5 or less at BEND 85 %, at TIRE 80 %. The whole FORETOLD: BEND 50 %, TIRE 45 %. SILENCE KEPT: BEND 60 %, TIRE 90 %. TIMING KEPT: BEND 25 %, TIRE 25 %. Something STANDS 8 %.

**What it would not say.** Where a bend sits (the sensor, the calcium, the microscope) or what a store is made of; anything about other speeds: Extended Data Figure 3 C to E has the population's answers at 2.5, 5 and 10 degrees/s, unread, and is the next judge if this round leaves two.

**The code, after this is committed:** `brain/lplc2Bend.mjs`, `brain/lplc2Bend-selfcheck.mjs`, and `tools/ship/takeLplc2Bend.mjs [--write | --read]`, which writes `brain/lplc2BendRun.json` once.

## Part 170. A RECORDING THAT BENDS OR A CELL THAT TIRES, RESULT OF PART 169 (2026-12-31; `brain/lplc2BendRun.json`, run once in 101 s, committed unread at `524b00f1d`, read once)

**VERDICT: `BEND OR TIRE: BEND K 178, p 0.25, decay 1.9 s NOT SETTLED (miss 4.78, 8.18 without), AT THE EDGE: exponent; TIRE u 1, p 0.25, decay 2.1 s NOT SETTLED (miss 4.80, 8.18 without), AT THE EDGE: exponent; TIRE AND REFILL u 1, refill 10 s, p 0.25, decay 2.1 s NOT SETTLED (miss 4.77, 8.18 without), AT THE EDGE: refill and exponent; WHOLE NOT SETTLED (5.79) | FORETOLD (3.22) | FORETOLD (3.03); SILENCE KEPT | KEPT | KEPT; TIMING LOST | LOST | LOST; CIRCLES STILL EMPTY | STILL EMPTY | STILL EMPTY; NONE STANDS (fewest of the four failed: TIRE and TIRE AND REFILL, 2)`.** **Nothing is adopted.**

**THE CHECKS HELD:** with neither stage 216 misses are Part 155's, twice over, and the looms peak where Part 97's do, bit for bit.

| | BEND | TIRE | The fly, or the bar |
|---|---|---|---|
| Miss on the partial growths, and a pixel earlier and later | 4.78, 5.14, 5.97 | 4.80, 5.43, 5.89 | 5.0 at all three |
| Miss on the whole growth, held out | 5.79, 4.79, 8.97 | **3.22**, 6.28, 4.64 | 7.5 at all three |
| Peaks of the partial growths | 45, 74, 43, 2 % | 50, 81, 47, 3 % | 51, 80, 43, 2 % |
| Peak of the whole | 97 % at 2.25 s | 98 % at 2.0 s | 94 % at 2.0 s |
| The looms, r/v 10, 20, 40, 80 ms | -1.3, -19.6, -66.2, **-131.4** | -1.3, -19.6, -66.2, **-108.4** | -2.0, -17.8, -64.1, -163.0 ms |

- **Either stage takes the miss from 8.2 to 4.8 with one constant**, at an exponent that is no longer a switch, and by the bar neither is settled: each is over 5.0 when the traces are moved a pixel. At every exponent either one takes a quarter or more off it.
- **TIRE foretells the whole growth's trace** without being told its peak, to 3.2 % (5.4 for Part 167's TIRING, which had no model behind it). Its store is of an ordinary size: the whole growth leaves a cell 37 % of its output. A refill adds nothing (0.03), so the TIRE without one is the one to carry on with. BEND has the whole at two timings of three.
- **They still cannot be told apart on the growths:** 0.02 between them. On the whole growth TIRE leads with the trace as read and with one of its two shifts, BEND with the other.
- **What fails is the slowest loom, in all three.** The three faster looms peak within 2.1 ms of the fly's; the slowest comes 32 ms late with BEND and 55 with TIRE. With BEND the Giant Fiber hears the exponent 0.25 and nothing else, so that is the exponent's doing before it is the store's.
- SILENCE is kept with room, and the circles stay empty.

**THE EXPECTATIONS, GRADED: 12 of 13 on the likelier side, and one at even odds.** None FITS (35, 30, 35 %): no, no, no. Under 7.0 (70, 60 %): yes, yes. The best exponent 0.5 or less (85, 80 %): yes, yes. The whole foretold: BEND 50 % no; TIRE 45 % yes, against my lean. SILENCE KEPT (60, 90 %): yes, yes. TIMING KEPT (25, 25 %): no, no. Something stands (8 %): no.

**WHAT IT MEANS.** By the registration, a fit whose timing is lost at BEND says the calcium and the Giant Fiber disagree about the cell's own output: the calcium wants an output that hardly tells a strong drive from a middling one, the Giant Fiber wants the steep one it was fitted with. Parts 156, 160 and 168 ran into the same wall. The two are not heard at the same place: the figure is calcium in the LPLC2 axon, and what the Giant Fiber gets is what the axon RELEASES. Release goes as a steep power of calcium at the synapses where it has been measured. A shallow calcium and a steep release are then one cell.

**WHAT FOLLOWS** (backlog `fly-lplc2-release`): the Giant Fiber fed the calcium signal's drive raised to a release power that is taken from published measurements and not fitted. It costs no walk, and it can fail: the slowest loom must come back without losing the three that are right. (That thought came after the data.) The other judge is still unread: Extended Data Figure 3 C to E, three speeds, where a store and a bend must part.

## Part 171. WHAT THE AXON RELEASES, AND THREE SPEEDS OF GROWTH, REGISTERED (2026-12-31; backlog `fly-lplc2-release`; before its code and before any run)

Keith: "Yes, start the transmitter-release round".

**WHY.** Part 170: with a bend in the recording (BEND) or a cell that tires (TIRE) the model comes within 4.8 of the fly's partial growths, both at the exponent 0.25, and both lose the slowest loom at the Giant Fiber. The recording is calcium in the axon; the Giant Fiber gets what the axon releases, and release goes as a steep power of calcium. And the growths could not choose between the two stages; speed can, because a store empties by what has been given and a leak forgets.

**THE POWER, TAKEN FROM MEASUREMENTS AND NOT FITTED: n = 3.4.** Stewart, Mohtashami, Trimble and Boulianne 2000 (PNAS 97:13955, PMC17682): 3.4 +- 0.2 in wild-type Drosophila larvae, the log-log slope of the evoked current on outside calcium. Paddock et al. 2008 (J Neurosci 28:7458, PMC2949296): 3.2 in their wild-type control, and 3.0 to 3.6 as the span of earlier ones; so **3.0 and 3.6 are the edges read beside it**. Müller and Davis 2012 (Curr Biol 22:1102, PMC4367479) found 2.2 against the calcium signal of a dye in the terminal: read as well, NAMED, NOT COUNTED. **What this borrows:** a motor neuron's synapse in the larva, for a visual cell's in the adult; no number for LPLC2 was found.

**THE RELEASE.** A cell's output y (after its store under TIRE) stands for the calcium at its release sites, which comes and goes in milliseconds; what it releases is y^n, frame by frame, cell by cell, and the Giant Fiber sums that. The recording is the slow leak of y, as before. **Nothing is refitted:** Part 169's best BEND (K 177.8, p 0.25, decay 1.9 s) and TIRE (u 1, p 0.25, decay 2.1 s), Part 44's one scale at r/v 40 ms. **TIMING** by Part 155's bar on the looms' four peak times: KEPT if at 3.4, 3.0 and 3.6; LOST if at none; else NOT SETTLED.

**THE SPEEDS** (`brain/klapoetke2017FigED3.json`, read by `tools/klapoetke2017FigED3.py` off Extended Data Figure 3 before this was written). Panel E: the mean answer against the disc's diameter, 5 to 90 degrees, at edge speeds of 2.5, 5 and 10 degrees/s; every 5 degrees from 10 to 90. 10 degrees/s is the speed of every growth fitted so far. Panel D: mean peaks at 2.5, 5, 10, 50, 100 and 200 degrees/s. Everything, the fly's and the model's, is in per cent of its own mean peak at 10 degrees/s.
- **SPEEDS:** the root-mean-square miss over the two SLOWER curves, 34 readings. **FORETOLD** at 7.5 or less (Part 167's bar), else NOT FORETOLD. The 10 degrees/s curve's own miss is given beside it, not counted.
- **PEAKS:** the miss over the five other speeds' peaks, each cell's own peak through the bend and then the mean. FORETOLD at 10 or less. The model has no rise time and its detectors' speed tuning is as it stands, so this is a word, not a judge.
- **WHICH STAGE:** the smaller SPEEDS miss if by more than 1.5, else NOT TOLD APART.

**SEEN BEFORE THIS WAS WRITTEN:** all of Parts 155 to 170; both panels (the slower growths peak lower, 86 to 88 % of the fast one, and sooner, at 35 to 38 degrees against 49; peaks fall to 47 % at 200). At n = 1 the looms peak at -1.3, -19.6, -66.2 and -131.4 ms (BEND) and -108.4 (TIRE) against the fly's -2.0, -17.8, -64.1, -163.0, and with the exponent 2 as it stands -168.4. **Not seen:** any loom with a power on either stage, any growth at another speed on the model.

**THE CHECKS (nothing is written unless all hold).** At n = 1 both arms' looms are Part 169's bit for bit; the 10 degrees/s course is Part 155's growing disc's, bit for bit, until that one stops; each arm's trace of that disc is Part 169's file's; every cell answers; every number is finite.

**THE VERDICT.** `RELEASE: BEND TIMING <word> (miss a at 3.4), SPEEDS <word> (b), PEAKS <word> (c); TIRE TIMING .., SPEEDS .., PEAKS ..; WHICH STAGE <BEND | TIRE | NOT TOLD APART>; <the choice>`. **THE CHOICE:** an arm with TIMING KEPT and SPEEDS FORETOLD **STANDS, FIT NOT SETTLED** (the fit is Part 169's, over the bar when moved a pixel, and stays so); if both do, WHICH STAGE decides; if none, NONE STANDS. **Nothing is adopted by this round whatever it says:** a standing arm is what the next one builds the population with.

**WHAT EACH OUTCOME WOULD MEAN.** TIMING KEPT and SPEEDS not: the release mends the Giant Fiber, and the stage between is wrong or the detectors' speed tuning is. SPEEDS and not TIMING: the stage is right and the power does not carry over. Neither: Part 170's reading was a guess that failed, and the exponent 0.25 is a fit to one speed.

**EXPECTATIONS.** TIMING KEPT: BEND 70 %, TIRE 45 %. SPEEDS FORETOLD: BEND 10 %, TIRE 30 %. TIRE's SPEEDS miss is the smaller of the two 80 %, and the stage told apart 65 %. PEAKS FORETOLD: BEND 15 %, TIRE 20 %. Something STANDS 15 %.

**The code, after this is committed:** `brain/lplc2Release.mjs`, `brain/lplc2Release-selfcheck.mjs`, and `tools/ship/takeLplc2Release.mjs [--write | --read]`, which writes `brain/lplc2ReleaseRun.json` once.

## Part 172. WHAT THE AXON RELEASES, AND THREE SPEEDS OF GROWTH, RESULT OF PART 171 (2026-12-31; `brain/lplc2ReleaseRun.json`, run once in 49 s, committed unread at `23c8ba853`, read once)

**VERDICT: `RELEASE: BEND TIMING LOST (miss 10.64 ms at 3.4), SPEEDS NOT FORETOLD (15.08), PEAKS NOT FORETOLD (25.27); TIRE TIMING LOST (miss 20.39 ms at 3.4), SPEEDS NOT FORETOLD (18.59), PEAKS NOT FORETOLD (22.00); WHICH STAGE BEND; NONE STANDS`.** **Nothing is adopted.**

**THE CHECKS HELD:** at a power of 1 the looms are Part 169's, the 10 degrees/s course is Part 155's growing disc's and its trace Part 169's, bit for bit.

**1. THE RELEASE DOES NOT MEND THE GIANT FIBER; IT THROWS THE SLOWEST LOOM PAST THE FLY'S.**

| Looms' peaks, ms (the fly's -2.0, -17.8, -64.1, -163.0) | BEND | TIRE |
|---|---|---|
| no power (Part 170) | -1.3, -19.6, -66.2, -131.4 | -1.3, -19.6, -66.2, -108.4 |
| 2.2 (named) | -2.3, -21.6, -67.2, -137.4 | -2.3, -22.6, -91.2, -132.4 |
| 3.0 | -2.3, -22.6, -79.2, -189.4 | -2.3, -23.6, -90.2, -225.4 |
| **3.4** | -2.3, -22.6, -75.2, -189.4 | -2.3, -23.6, -90.2, -212.4 |
| 3.6 | -2.3, -22.6, -75.2, -189.4 | -2.3, -23.6, -90.2, -212.4 |

The slowest peak goes from 32 ms late to 26 early with BEND, by a jump of 50 between the powers 2.2 and 3.0, and the second slowest goes early too. It is lost at every power read. (A jump is what two humps of nearly one height give; the round did not look.)

**2. NEITHER STAGE FORETELLS THE SLOWER GROWTHS**, by twice the bar of 7.5 or more:

| Edge speed | The fly's peak | BEND's, and miss | TIRE's, and miss |
|---|---|---|---|
| 2.5 deg/s | 86 % at 35 deg | 95 % at 40, 12.8 | 71 % at 25, 24.5 |
| 5 deg/s | 82 % at 35 deg | 105 % at 45, 17.1 | 91 % at 35, 9.5 |
| 10 deg/s | 100 % at 50 deg | 100 % at 50, 8.1 | 100 % at 45, **2.9** |

- **TIRE has the fitted speed to 2.9 %, out to 90 degrees**, 30 past what it was fitted on, and loses the others: its store empties by time spent, so four times the time is far too much. BEND errs the other way: a slower growth piles up more calcium.
- "WHICH STAGE BEND" is the registered word for 15.1 against 18.6. It is not support: BEND is the worse at 5 and at 10 degrees/s.
- **Both miss the fast growths worse:** peaks of 54, 37 and 29 % (BEND) and 60, 41 and 31 % (TIRE) at 50, 100 and 200 degrees/s, against the fly's 86, 75 and 47.

**THE EXPECTATIONS, GRADED: 7 of 9 on the likelier side.** TIMING KEPT: BEND 70 % no; TIRE 45 % no, as leaned. SPEEDS FORETOLD 10 and 30 %: no, no. TIRE's miss the smaller 80 %: no. Told apart 65 %: yes. PEAKS 15 and 20 %: no, no. Something stands 15 %: no.

**WHAT IT MEANS.** By the registration, neither: Part 170's thought about release failed its test, and the exponent 0.25 is a fit to one speed. That covers more than this round: **every growth Parts 153 to 170 were fitted to moved at 10 degrees/s**, so none of them could see that.

**WHAT THE FLY'S SPEEDS SAY** (seen after the run, not tested). Up to about 25 degrees the fly's three curves are nearly one curve of the disc's SIZE: 6, 30, 49, 68 % at 10, 15, 20 and 25 degrees at the slowest speed, 5, 20, 44, 64 at four times that; and a growth 40 times shorter than the slowest still gives three quarters of the peak. A cell that adds up its output over time would do that if its output rose about in step with the speed. An exponent of 0.25 presses out nearly all of whatever the detectors know of speed. So speed is a second and independent hold on the exponent, and it pulls the other way from the partial growths.

**WHAT FOLLOWS** (backlog `fly-lplc2-speeds`): first read what the model's detectors themselves do with speed, before any exponent; then fit the exponent, the decay and one stage to the partial growths AND the six speeds together, with the looms held out.

## Part 173. SIX SPEEDS OF GROWTH AND THE DETECTORS BEHIND THEM, REGISTERED (2026-12-31; backlog `fly-lplc2-speeds`; before its code and before any run)

Keith: "Yes, start the growth-speeds round".

**WHY.** Part 172: every growth fitted since Part 153 moved at 10 degrees/s, and the settings those fits chose miss the fly's answers at other speeds by two and a half times the bar. Speed is an independent hold on the exponent and on the motion detectors themselves. The detectors compare points one degree apart; Part 163 gave them the eye's own optics (a blur of 5.7 degrees, arms 5 apart) and judged that at ONE speed, where it lost. How far apart a detector's arms are sets which speeds it likes, so that judgement was the least fair to it.

**SEEN BEFORE THIS WAS WRITTEN:** all of Parts 151 to 172, Extended Data Figure 3 D and E; the eye's misses on the partial growths (18.23 at the exponent 2, 13.37 at 0.5, no stage after); BEND and TIRE at six speeds at the exponent 0.25. **Not seen:** what the detectors do with speed at any exponent; the eye with a stage after it or at another speed; a grating on either.

**1. THE DETECTORS ALONE, no fit.**
- **GRATINGS:** a sine grating of 30 degrees at full contrast, drifting at 0.25 to 16 Hz; the frequency at which layer 1's mean answer is largest. **AS MEASURED** if from 1.5 to 4 Hz. Measured: T4 and T5's calcium peaks at about 2 to 3 Hz at a wavelength of about 30 degrees, and at 6 to 7 with a drug that stands in for the moving fly's state (Creamer, Mano and Clark 2018, Neuron, PMC6405217); Fisher, Silies and Clandinin 2015 (PMC4664581) found about 20 degrees/s with a grating read as 20 degrees, about 1 Hz. **Both were read through an extract, not in the papers' own words**, so the band is wide.
- **THE DRIVE WITH SPEED:** each cell's rectified sum, before any exponent, averaged while the disc is 15 to 45 degrees across, at the six speeds; its slope in a log-log plot from 2.5 to 10 and from 10 to 100 degrees/s. With an exponent p the output goes as p times that. A number, not a word.

**2. THE FIT, on both sets at once.** Two layers 1, **SHARP** (as it stands) and **EYE** (Part 163's); after the cell's sum an exponent p in 0.25, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2, 3; a leak on Part 155's 27 decays; and one of three stages: **PLAIN** (none), **BEND** (Part 169's fifteen K) or **TIRE** (its thirteen uses, no refill). So six arms.
- **GROWTHS:** the 100 readings of the four partial growths, as Part 155. FITS at 5.0 or less, NOT SETTLED if a pixel either way changes it.
- **SPEEDS:** panel E's three curves, 51 readings, in per cent of the fast one's mean peak, as Part 171. FIT at 7.5 or less, else DO NOT.
- **The joint miss** is the root of the mean of the two squared, so each set weighs the same; an arm's setting is its least. **THE BEST ARM** has the least of the six.
- Beside it, each set's own best exponent in the best arm: if one setting cannot serve both, how far apart they pull.

**HELD OUT, for every arm at its joint best:** **FAST PEAKS** at 50, 100 and 200 degrees/s (panel D, in per cent of the peak at 10; FORETOLD at 10 or less); the **WHOLE** growth's trace (7.5, and shifts); **SILENCE**; **TIMING**, the Giant Fiber hearing the output after the store, if there is one, and no release power.

**THE BEST ARM STANDS** if GROWTHS FIT, SPEEDS FIT and all four held out are passed; else DOES NOT STAND.

**THE CHECKS (nothing is written unless all hold).** SHARP PLAIN's misses on the growths are Part 155's rows and EYE PLAIN's Part 163's wherever the settings are shared, bit for bit; SHARP BEND's and TIRE's are Part 169's; at p 2 the SHARP looms peak where Part 97's do; every cell answers and every reading is finite.

**THE VERDICT.** `SPEEDS: GRATINGS SHARP a Hz <word>, EYE b Hz <word>; DRIVE SHARP slopes c, d, EYE e, f; <each arm: its setting, GROWTHS miss, SPEEDS miss>; BEST <arm> (GROWTHS <word>, SPEEDS <word>, FAST PEAKS <word>, WHOLE <word>, SILENCE <word>, TIMING <word>) <STANDS | DOES NOT STAND>; EXPONENTS growths alone g, speeds alone h`.

**WHAT EACH OUTCOME WOULD MEAN.** The best arm stands: it is proposed for the population. SPEEDS FIT and GROWTHS not (or the other way): the exponents beside it say which set wants what, and if they lie apart in all six arms no stage after the sum serves both. The best arm is an EYE's: Part 163's judgement is reopened, whatever else fails. GRATINGS not as measured: the detectors' own time constants are wrong and come before any stage.

**EXPECTATIONS.** GRATINGS AS MEASURED: SHARP 75 %, EYE 70 %. EYE's slope from 10 to 100 is the steeper 85 %. The best arm has the EYE 65 %, and a stage 90 %. In it: GROWTHS FIT 8 %, SPEEDS FIT 40 %, FAST PEAKS FORETOLD 35 %, WHOLE FORETOLD 35 %, SILENCE KEPT 70 %, TIMING KEPT 25 %. The growths alone want the smaller exponent 85 %. STANDS 3 %.

**The code, after this is committed:** `brain/lplc2Speeds.mjs`, `brain/lplc2Speeds-selfcheck.mjs`, and `tools/ship/takeLplc2Speeds.mjs [--write | --read]`, which writes `brain/lplc2SpeedsRun.json` once.

## Part 174. NO SETTING SERVES THE GROWTHS AND THE SPEEDS, AND THE SPEEDS ALONE WANT THE SAME LOW EXPONENT: PART 173's RESULT (2026-12-31; one run of 289 s, committed unread at d7d52766c)

The checks held: 216 misses are Part 155's bit for bit, 135 Part 163's, 6,048 Part 169's, and the looms peak where Part 97's do.

**THE VERDICT, IN BRIEF:** GRATINGS SHARP 3 Hz AS MEASURED, EYE 3 Hz AS MEASURED; BEST SHARP BEND (GROWTHS DOES NOT FIT, SPEEDS DO NOT FIT, FAST PEAKS NOT FORETOLD, WHOLE NOT SETTLED, SILENCE KEPT, TIMING LOST) **DOES NOT STAND**; EXPONENTS growths alone 0.25, speeds alone 0.4. The whole line is what `--read` prints. **Nothing is adopted.**

| arm at its joint best | exponent, decay, stage | growths (5.0) | speeds (7.5) | fast peaks (10) | whole (7.5) | silence | timing |
|---|---|---|---|---|---|---|---|
| SHARP PLAIN | 0.25 (edge), 1.8 s | 8.72 | 12.26 | 39.7 | 7.35, not settled | kept | lost |
| **SHARP BEND** | 0.4, 1.7 s, K 100 | 5.35 | 11.07 | 22.8 | 5.74, not settled | kept | lost |
| SHARP TIRE | 0.3, 2.5 s, u 0.56 | 6.11 | 11.27 | 34.9 | 5.67, not settled | kept | lost |
| EYE PLAIN | 0.25 (edge), 2.2 s | 11.18 | 15.29 | 21.7 | 10.63, not settled | kept | lost |
| EYE BEND | 0.25 (edge), 1.6 s, K 100 | 6.95 | 12.38 | **7.8** | 8.34, not foretold | lost | lost |
| EYE TIRE | 0.25 (edge), 2.8 s, u 1 | 7.73 | 13.25 | **8.8** | 9.50, not settled | lost | lost |

**1. ON A GRATING THE DETECTORS ARE ACQUITTED.** Both layers answer a 30-degree grating most at 3 Hz, inside the published band. The eye's blur and wide arms barely move that peak.

**2. ON A GROWING DISC THEIR DRIVE DOES NOT RISE EVENLY WITH SPEED.** Its log-log slope between neighbouring speeds (2.5, 5, 10, 50, 100, 200): SHARP 1.85, 1.19, 0.44, -0.10, -0.38; EYE 2.98, 2.45, 1.47, 0.44, -0.10. Steep when slow and flat or falling when fast. No single exponent makes that even.

**3. PART 172's LEAD WAS WRONG IN ONE HALF.** It said the exponent 0.25 removes the rise with speed the fly shows, so that speeds should ask for a larger one. They do not: fitted alone they choose 0.25 to 0.4 in every arm, and every exponent from 0.75 up is worse on both sets. The drive is already steeper than the fly's output at slow speeds, so a low exponent is what the slow curves want as well. The two sets do not pull apart; both simply miss.

**4. WHERE THE SPEEDS' MISS IS** (after the run). In SHARP BEND 41 % of the squared miss is seven readings: at 2.5 degrees/s, from 60 to 90 degrees, the fly stays at about 20 % and the model goes to 1 %. The model's cell sees 60 degrees and is silent once the edge has left. The same tail is missing in all six arms (18 to 20 points there). Without those seven the miss would still be about 9.2, so it is not the whole of it. The rest is mostly at 5 degrees/s, where the model peaks near 97 and the fly at 82.

**5. THE EYE LOSES ON SLOW DISCS AND WINS ON FAST ONES.** Only the two EYE arms with a stage foretell the fast peaks (BEND 84, 68, 59 against the fly's 86, 75, 47; SHARP BEND 64, 46, 33). Part 163's judgement stands on the growths and is not the whole story.

**EXPECTATIONS GRADED: 12 of 13 on the likely side.** Right: both gratings as measured (75, 70), the EYE's slope from 10 to 100 the steeper (85; 1.16 against 0.28), a stage in the best arm (90), SILENCE KEPT (70), the growths alone wanting the smaller exponent (85). Right by saying unlikely: GROWTHS FIT (8), SPEEDS FIT (40), FAST PEAKS (35), WHOLE (35), TIMING (25), STANDS (3), none of which happened. **Wrong:** the best arm has the EYE (65).

**WHAT FOLLOWS (a lead, after the data).** What is wanted is a drive with a gentler rise at slow speeds that keeps rising at fast ones. The model gives both inputs of every detector the same high-pass of 250 ms and delays one by 50 ms. At 2.5 degrees/s an edge takes 400 ms from one pixel to the next, so most of the first signal has gone when the second comes. Real T5 cells are fed by several cell types with different time courses, one of them (Tm9) described as sustained; a sustained arm would still be there. Those filters have been measured, so they can be put in without fitting. That is `fly-lplc2-input-filters`. The tail at large sizes is a second question, of how far the cell sees, and is named there.

## Part 175. T5'S MEASURED INPUTS IN PLACE OF THE MODEL'S ONE FILTER, REGISTERED (2026-12-31; backlog `fly-lplc2-input-filters`; before its code and before any run)

Keith: "Yes, start the input-filters round".

**WHY.** Part 174: no exponent, decay or stage gives LPLC2's calcium on the partial growths and on several speeds together, because the detectors' drive rises too steeply for slow discs and goes flat for fast ones. The model gives both arms of every detector one high-pass (250 ms) and delays one (50 ms). T5's real inputs have each been measured.

**THE SOURCE, READ IN FULL THIS TIME:** Arenz, Drews, Richter, Ammer and Borst 2017 (Current Biology 27:929), reprinted with its supplement in G. Ammer's thesis (LMU Munich, edoc 22356). Table S2: Tm1, Tm2 and Tm4 are band-pass, Tm9 a pure low-pass; each with a field of a centre (7 to 11 degrees across at half height) less a surround about half as strong in sum. The numbers are in `brain/arenz2017T5.json`. **Weak spots:** the table's times have the calcium indicator divided out as a low-pass of 350 ms, and for Tm9 that leaves 17 ms with a fit of R2 0.27, so Tm9's sustained answer is certain and its delay is not. Its flies were not treated with CDM unless said; nor were LPLC2's, as far as we know, so CONTROL is the state fitted.

**A TEST OF THE DETECTORS NOBODY HERE HAD:** the same paper's Figure 3G gives T5's own answer to a dark edge at 3, 6, 12, 30, 60, 120 and 300 degrees/s: 0.96, 0.89, 0.74, 0.44, 0.15, 0.08, 0.04 of its largest (read off the page). It is largest for the SLOWEST edge. The best grating (24 degrees) is 1 Hz, and 2.5 Hz with CDM.

**A CORRECTION TO PART 174.** It acquitted the detectors on a grating at 3 Hz, from an extract giving 2 to 3 Hz. This paper, read in full, gives 1 Hz for flies in the control state. By that the present detectors are about three times too fast, and the acquittal is withdrawn. A different wavelength (30 against 24 degrees) does not account for it if the tuning is to temporal frequency.

**SEEN BEFORE THIS WAS WRITTEN:** all of Parts 151 to 174, Table S2, Figure 3. **Not seen:** what any detector below does with anything, and what the present ones do with an edge at Figure 3G's speeds.

**1. THE DETECTORS.** Each input cell sees the frame through its own centre-surround field and its own filter, then OFF and ON are split. Arms are 5 degrees apart, as in the paper's own simulations. Opponent, as now: rightward less leftward.
- **TM1**: Tm1 on the far arm times Tm2. **TM9**: Tm9 on the far arm times Tm2.
- **THREE**: the paper's own favourite: Tm1 far, times Tm2 in the middle, divided by (Tm9 on the near arm + c). The paper does not print c. It is chosen from 0.01, 0.03, 0.1, 0.3 and 1 of the background's brightness by the EDGES miss below, on T5's data and before any LPLC2 fit.
- The ON path uses the same filters (as the model's does; the real one has its own cells). Only edges that brighten are touched by that.

**2. ALONE, NO FIT,** for SHARP, EYE and these three, in the control state (and beside it, for the three, with CDM's filters and the raw ones):
- **EDGES:** one detector's answer to a passing dark edge, positive part, through the indicator's 350 ms, its peak, in per cent of the largest over the seven speeds; the miss is the rms against Figure 3G, each in per cent of its own largest. **AS MEASURED** at 10 or less.
- **GRATINGS:** the best frequency of a square wave of 24 degrees. **AS MEASURED** from 0.5 to 1.5 Hz.
- **THE DRIVE'S SLOPES** on the growing disc between neighbouring speeds, as Part 174.

**3. THE FIT** is Part 173's to the letter: the same exponents, decays, three stages, joint miss, bars and hold-outs, for TM1, TM9 and THREE. Nine arms. **THE BEST ARM** is the least joint miss of the nine; the number to beat is Part 174's 8.69 (growths 5.35, speeds 11.07). **IT STANDS** on Part 173's six demands. **IT IS BETTER** if its joint miss is under 8.69.

**THE CHECKS (nothing is written unless all hold).** SHARP PLAIN, walked again, gives Part 174's 243 rows bit for bit; every cell answers the growing disc; every reading is finite.

**THE VERDICT.** `INPUTS: EDGES SHARP a, EYE b, TM1 c, TM9 d, THREE e (c at f) <words>; GRATINGS <five> Hz <words>; <each arm: setting, growths, speeds>; BEST <arm> <six words> <STANDS | DOES NOT STAND>, <BETTER | NOT BETTER> than Part 174's 8.69`.

**WHAT EACH OUTCOME WOULD MEAN.** The best arm stands: proposed for the population, with the Giant Fiber's constants looked at again. A detector is AS MEASURED on edges and its fit is better: the inputs were part of the fault. AS MEASURED and no better: T5 is right and the fault is after it, in how LPLC2 sums. None AS MEASURED: filters and a product alone do not make a T5, and the drive should be built from Figure 3G itself.

**EXPECTATIONS.** EDGES AS MEASURED: SHARP 5 %, EYE 5 %, TM1 10 %, TM9 25 %, THREE 20 %. Of the five the least miss is TM9's 50 %. GRATINGS AS MEASURED: TM1 40 %, TM9 50 %, THREE 40 %. The best arm is a TM9 45 %, has a stage 85 %, is BETTER 40 %. In it: GROWTHS FIT 10 %, SPEEDS FIT 15 %, FAST PEAKS FORETOLD 35 %, WHOLE FORETOLD 30 %, SILENCE KEPT 55 %, TIMING KEPT 10 %. STANDS 2 %.

**The code, after this is committed:** `brain/lplc2Inputs.mjs`, `brain/lplc2Inputs-selfcheck.mjs`, and `tools/ship/takeLplc2Inputs.mjs [--write | --read]`, which writes `brain/lplc2InputsRun.json` once.

## Part 176. THE PAPER'S THREE-ARMED DETECTOR FITS THE PARTIAL GROWTHS, AND NOTHING ELSE THAT WAS ASKED: PART 175's RESULT (2026-12-31; one run of 1,077 s, committed unread at 6c8a79307)

The check held: SHARP PLAIN's 243 settings are Part 174's bit for bit.

**THE VERDICT, IN BRIEF:** EDGES: none of the five AS MEASURED. GRATINGS: SHARP 1.5 Hz AS, TM9 1 Hz AS, EYE 3, TM1 2 and THREE 2 Hz NOT AS. BEST THREE BEND (GROWTHS FITS, SPEEDS DO NOT FIT, FAST PEAKS NOT FORETOLD, WHOLE NOT SETTLED, SILENCE LOST, TIMING LOST) **DOES NOT STAND, BETTER** than Part 174's 8.69 (7.67). **Nothing is adopted.**

| detector | edges' miss (10) | best grating (0.5 to 1.5 Hz) | best arm | growths (5.0) | speeds (7.5) | fast peaks (10) | silence | timing |
|---|---|---|---|---|---|---|---|---|
| SHARP (Part 174) | 27.2 | 1.5 | BEND | 5.35 | 11.07 | 22.8 | kept | lost |
| EYE (Part 174) | 71.8 | 3 | BEND | 6.95 | 12.38 | 7.8 | lost | lost |
| TM1 | 67.0 | 2 | BEND | 9.31 | 11.07 | 8.4 | kept | lost |
| TM9 | 38.6 | 1 | TIRE | 11.53 | 10.63 | 18.2 | kept | lost |
| **THREE** | 55.8 | 2 | BEND | **3.92** | 10.12 | 37.6 | lost | lost |

**1. THE GROWTHS FIT, AND STAY FITTED WHEN THE FIGURE IS SHIFTED A PIXEL** (3.92; 4.42 and 4.79). No fit on record had done both. It needs almost no stage: with none at all THREE misses by 4.08 (5.01 at one shift). So Part 170's bend and store were standing in for something in the detector.

**2. IT PAYS FOR THAT.** THREE answers patterns the fly's cells ignore (b and d 17 %, g and i 12 %, e 8 %), its fast peaks are half the fly's, and the looms' peaks miss the fly's by -10, -21, +4, +16 ms from the fastest loom to the slowest (minus is early). Its constant is 0.01, **the end of its grid**, where the division is at its most violent; a smaller one was not tried. It was chosen on the edges, where every value misses by 55 or more.

**3. NO DETECTOR ANSWERS EDGES AS T5 DOES.** T5 answers the slowest edge most; every one of the five answers it less than some faster one (46, 1, 2, 41 and 6 % at 3 degrees/s, against 100). The old SHARP is the nearest of them.

**4. ONE READING BESIDE THE ROUND DOES** (after the data, and outside the verdict). TM9 with the paper's RAW filters, the indicator left in: 90, 100, 79, 35, 15, 6, 2 against T5's 100, 92, 77, 46, 16, 8, 4, a miss of **6.4**. Tm9's delay is then 462 ms in place of 17, and 17 was the number the table itself fits worst (R2 0.27). Against it: its best grating is 0.25 Hz, where T5's is 1. No raw detector was walked under LPLC2.

**5. A CORRECTION TO PART 175's OWN TEXT.** It withdrew Part 174's acquittal and said the present detectors are about three times too fast on gratings, whatever the wavelength. On the paper's own grating SHARP is best at 1.5 Hz and nearly flat from 1 to 3 (98, 100, 100, 96 %). That claim was wrong: the grating's shape and the way it was read did account for it. SHARP passes on gratings and fails on edges.

**6. THE SLOW TAIL IS STILL MISSING.** From 60 to 90 degrees at 2.5 degrees/s the fly holds about 20 %, and all nine arms fall to 1 or 2 %.

**EXPECTATIONS GRADED: 14 of 17 on the likely side** (two more were set at 50 %: TM9 the least miss on edges, no; TM9's grating as measured, yes). **Wrong:** BETTER (40), GROWTHS FIT (10), SILENCE KEPT (55).

**WHAT FOLLOWS.** `fly-lplc2-slow-inputs`: the raw filters under LPLC2, where the one detector that answers edges as T5 does has never been tried, with THREE's constant given a longer grid. The tail is a question of how far the cell sees and stays named there.

## Part 177. TM9'S SLOW FILTER UNDER LPLC2, REGISTERED (2026-12-31; backlog `fly-lplc2-slow-inputs`; before its code and before any run)

Keith: "Yes, start the slow-filters round".

**WHY.** Part 176: detectors made of T5's measured inputs fit the partial growths and fail everything else, and none answers a moving edge as T5 does. Read beside the round, TM9 with the paper's RAW filters does (a miss of 6.4). It was never walked under LPLC2.

**HOW THE INDICATOR IS COUNTED, SAID FIRST.** The paper imaged each input with GCaMP6f. Its raw times still hold that indicator's own slowness (about 350 ms); its corrected times have it divided out. A real detector does not see the indicator, so the corrected times are the right ones in principle. But the correction leaves Tm9 with 17 ms and a fit of R2 0.27, against 0.89 for Tm1 and Tm2: for Tm9 alone the corrected number is close to no number. So there are two states here:
- **RAW**: every input's raw times, as read beside Part 176. Its physics is doubtful, and it is the one that matched.
- **MIXED**: Tm1 and Tm2 corrected, and only Tm9 raw (462 ms). It replaces the one number that is badly known by an upper bound for it.

**THE DETECTORS**, all as Part 175's code: **TM9 RAW, TM9 MIXED, THREE RAW, THREE MIXED**. (TM1 is left out: its raw edges miss by 54.) THREE's constant is chosen for each state on T5's edges, as before, now from 0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3 and 1, since Part 176 ended at the low end of its grid.

**SEEN BEFORE THIS WAS WRITTEN:** all of Parts 151 to 176, with the edges and gratings of TM9 RAW and of THREE RAW at the constant 0.01. **Not seen:** MIXED at anything, THREE RAW at another constant, and any of the four under LPLC2.

**THE READINGS** are Part 175's to the letter: EDGES (AS MEASURED at 10 or less), GRATINGS (0.5 to 1.5 Hz), the drive's slopes; then Part 173's fit with PLAIN, BEND and TIRE to the partial growths and the three slow speeds together, and its hold-outs. Twelve arms. **THE BEST ARM** is the least joint miss; it **STANDS** on the six demands; it is **BETTER** under Part 176's **7.67**.

**THE CHECKS (nothing is written unless all hold).** TM9 RAW's edges and gratings, and THREE RAW's edges at 0.01, are Part 176's bit for bit; SHARP PLAIN, walked again, gives Part 174's 243 rows bit for bit; every cell answers the growing disc; every reading is finite.

**THE VERDICT.** `SLOW: EDGES <four, with THREE's constants> <words>; GRATINGS <four> Hz <words>; <each arm: setting, growths, speeds>; BEST <arm> <six words> <STANDS | DOES NOT STAND>, <BETTER | NOT BETTER> than Part 176's 7.67`.

**WHAT EACH OUTCOME WOULD MEAN.** A detector AS MEASURED on edges is BETTER: T5's own edge curve is the thing to build on. It is AS MEASURED and no better: answering edges like T5 does not give LPLC2's calcium, and the fault is in how the cell sums or in the leak after it; the detectors are then left alone. MIXED does as well as RAW: the doubtful physics is not needed. SILENCE LOST again in THREE: its division is what answers the ignored patterns.

**EXPECTATIONS.** EDGES AS MEASURED: TM9 RAW 100 % (seen), TM9 MIXED 30 %, THREE RAW 10 %, THREE MIXED 10 %. THREE's constant at the low end of the longer grid in either state 45 %. GRATINGS AS MEASURED: TM9 MIXED 35 %. The best arm is a THREE 60 %, MIXED 55 %, BETTER 35 %. In it: GROWTHS FIT 40 %, SPEEDS FIT 20 %, FAST PEAKS FORETOLD 20 %, WHOLE FORETOLD 30 %, SILENCE KEPT 45 %, TIMING KEPT 8 %. STANDS 2 %. TM9 RAW's best joint miss is under TM9's 11.09 of Part 176: 55 %.

**The code, after this is committed:** `brain/lplc2Slow.mjs`, `brain/lplc2Slow-selfcheck.mjs`, and `tools/ship/takeLplc2Slow.mjs [--write | --read]`, which writes `brain/lplc2SlowRun.json` once.

## Part 178. THE DETECTOR THAT ANSWERS EDGES AS T5 DOES GIVES LPLC2'S CALCIUM WORST OF ALL: PART 177's RESULT (2026-12-31; one run of 949 s, committed unread at b8c514827)

The checks held: TM9 RAW and THREE RAW alone are Part 176's, and SHARP PLAIN's 243 settings Part 174's, bit for bit.

**THE VERDICT, IN BRIEF:** EDGES: TM9 RAW 6.44 AS MEASURED, the other three not. GRATINGS: TM9 MIXED and THREE RAW (0.5 Hz each) AS, TM9 RAW (0.25) and THREE MIXED (2) NOT AS. BEST THREE MIXED BEND (GROWTHS NOT SETTLED, SPEEDS DO NOT FIT, FAST PEAKS NOT FORETOLD, WHOLE NOT SETTLED, SILENCE LOST, TIMING LOST) **DOES NOT STAND, BETTER** than Part 176's 7.67 (7.56). **Nothing is adopted.**

| detector | edges' miss (10) | best arm | growths (5.0) | speeds (7.5) | joint | fast peaks (fly 86, 75, 47 %) | silence |
|---|---|---|---|---|---|---|---|
| **TM9 RAW** | **6.4** | TIRE | 18.81 | 16.30 | **17.60** | 59, 41, 25 | kept |
| TM9 MIXED | 25.0 | TIRE | 12.75 | 10.87 | 11.85 | 65, 51, 43 | lost |
| THREE RAW | 31.7 | BEND | 9.20 | 12.52 | 10.99 | 40, 20, 11 | lost |
| THREE MIXED | 63.4 | BEND | 4.73 | 9.59 | **7.56** | 56, 34, 19 | lost |

**1. THE REGISTRATION'S SECOND OUTCOME HOLDS.** A detector is AS MEASURED on edges and no better: answering edges as T5 does does not give LPLC2's calcium. The order is close to reversed: of the four, the nearest to T5 fits worst and the farthest fits best. **As registered, the detectors are now left alone**: the fault is in how the cell sums, or in what follows.

**2. WHY, IN ONE COMPARISON** (after the data). From 10 to 100 degrees/s of edge speed T5's own calcium falls about eightfold (Figure 3G, 78 % to 10 %). LPLC2's falls by a quarter (100 % to 75 %). No detector that follows T5 can give that by itself; whatever turns T5's answer into LPLC2's has to hold up fast edges a great deal. The powers chosen here (0.25 to 0.5) do some of it and are not enough.

**3. "BETTER" IS A HOLLOW WORD THIS TIME.** The gain is 0.11. THREE MIXED's constant went to the very end of the longer grid (0.0001), and between 0.0001 and 1 its edge miss moves only from 63.4 to 65.0, so that test does not choose it at all. It answers patterns the fly's cells ignore at 37 % (b, d) and 18 % (g, i), twice Part 176's. The partial growths no longer survive a pixel's shift (4.73, then 4.92 and 5.60).

**4. THE SLOW TAIL IS STILL MISSING**, in all 21 arms of Parts 176 and 178: 0 to 4 % at 90 degrees where the fly holds about 20 %.

**EXPECTATIONS GRADED: 12 of 16 on the likely side** (TM9 RAW's edges were already seen and are not counted). **Wrong:** a constant at the low end (45, it was), TM9 MIXED's grating (35, it passed), BETTER (35), TM9 RAW under 11.09 (55, it was 17.60).

**THE CODE:** cells that share a window now share its readings (`sums177`): V.sum161's bits in 1.6 ms where 83 cells took 6.

**WHAT FOLLOWS.** `fly-lplc2-output-by-speed`: Part 165's question at three speeds in place of one. With only the leak assumed, the fly's curves at 2.5, 5 and 10 degrees/s say what the cell's output must be at each size AND speed. If that table is one curve of size times one of speed, the second can be laid beside T5's; if it is not, no stage of the kind tried so far can work. No walk is needed.

## Part 179. THE OUTPUT AT EACH SIZE AND EACH SPEED, FROM THE RECORDINGS ALONE, REGISTERED (2026-12-31; backlog `fly-lplc2-output-by-speed`; before its code and before any fit)

Keith: "Yes, start the output-by-size-and-speed round".

**WHY.** Part 178 left the detectors alone: the one that answers edges as T5 does fits LPLC2 worst. Part 165 asked the recordings directly what the cell puts out at each size, at one speed. Here the same question at three speeds: **is the output one curve of size times one number for each speed, R(d, v) = f(d) g(v)?** If so, g can be laid beside T5's own.

**A CORRECTION FIRST, to Part 178's point 2.** It set T5's eightfold fall from 10 to 100 degrees/s against LPLC2's fall by a quarter as if they were one quantity. They are not. T5's number is the peak of one small field that an edge crosses in less time the faster it goes, read through a 0.35 s leak; LPLC2's is the peak over a whole growth, read through a leak of a second or two. Both have to be turned into a RATE first, and this part does it. The round's result does not rest on that sentence: the detectors were run on the real stimuli.

**THE DATA IN THE FIT:** the three curves of Extended Data Figure 3 E at 2.5, 5 and 10 degrees/s of edge speed, 17 diameters each (10 to 90 degrees), 51 readings, in per cent of the 10 degrees/s curve's largest.

**THE OUTPUT:** f is one number for each 5 degrees of growth from 5 to 90 (17, none below 0), constant within the 5 degrees (1, 0.5 and 0.25 s at the three speeds). g is 1 at 10 degrees/s and free at the other two. A disc standing still adds nothing.

**THREE ARMS from output to reading,** each with Part 165's leak (its 27 decays) and the sensor's rise (0 to 0.6 s by 0.1): **LEAK**, nothing more; **BEND**, the reading is F(c) = c (100 + K) / (c + K), K in 31.6, 56.2, 100, 178, 316, 1000; **TIRE**, a store emptied by the drive and not refilled, with e^-u of it left after the whole growth at 10 degrees/s, u in 0.25, 0.5, 1, 2, 4. At every setting f and g are fitted by least squares (f as squares, Levenberg and Marquardt's steps, two starts, the better kept). The best setting is the least miss; ties to the first.

**BESIDE THEM, THE TABLE:** through the plain leak with no rise, each speed's curve given its own 17 outputs, none below 0 (exact, by pooling neighbours). It is the least miss any output at all can have there. If it is over 5.0, the leak itself is wrong.

**THE READINGS.**
1. **PRODUCT HOLDS** at a miss of 5.0 or less over the 51 readings, else **FAILS**.
2. **g, SETTLED or OPEN.** Over every setting of the arm within 0.5 of its best miss, g(2.5) and g(5) each keep within a factor of 1.5 (largest over smallest): SETTLED. The slope of g is the straight line through the three speeds on two logarithms: **RISES** above 0.2, **FALLS** below -0.2, else **FLAT**.
3. **HELD OUT, THE FAST PEAKS** at 50, 100 and 200 degrees/s (86, 75, 47 % of the peak at 10): g carried on along that line, the growth from 5 to 90 run at each speed. **FORETOLD** at a miss of 10 or less.
4. **HELD OUT, THE FOUR PARTIAL GROWTHS** of Extended Data Figure 4 g (100 readings, another experiment on the same kind of cell at 10 degrees/s): the same f over 5 to 20, 20 to 40, 40 to 60 and 60 to 80, in per cent of the peak to a growth from 5 to 60. **FORETOLD** at 7.5 or less.
5. **AGAINST T5.** The g each fast peak needs by itself is found (or IMPOSSIBLE, where no output gives it), so g is known at six speeds. T5's rate at speed v is taken from Figure 3G as A(v) / (1 - e^(-w / (0.35 v))), an answer that lasts while the edge crosses w degrees, for w of 5, 10 and 20; below 3 degrees/s its value at 3. A growing disc's edge keeps a band of w degrees answering at that rate at any speed, so the rate is what g would be if LPLC2 only added T5 up. **FOLLOWS T5** if at some w the ratio of the two keeps within a factor of 2 over the speeds, else **DOES NOT**, with the factor.
An arm **STANDS** on 1, 3 and 4. The best arm is the least miss of 1.

**SEEN BEFORE THIS WAS WRITTEN:** the curves, peaks and traces, many times; Part 166 (a plain leak makes the partial growths add up to 147 %, so LEAK is likely to fail reading 4). Worked out in the head: with a plain leak of 1.5 s, g must rise about threefold from 10 to 100 degrees/s to hold the peak at 75 %, where T5's rate falls by about half. **Not seen:** any fit below.

**THE CHECKS (nothing is written unless all hold).** Each arm, its best setting run forward afresh, gives its miss back; the arm is given its own best curves as data and finds g again within 2 % and a miss under 0.1; the TABLE is no worse than LEAK at the same decay and no rise; every reading is finite.

**THE VERDICT.** `BY SPEED: TABLE a; <each arm: miss, HOLDS | FAILS; g at 2.5, 5, SETTLED | OPEN; slope s <word>; FAST b <word>; PARTIALS c <word>; T5 <word> (factor f at w)>; BEST <arm> <STANDS | DOES NOT STAND>`.

**WHAT EACH OUTCOME WOULD MEAN.** The product HOLDS and g RISES: a faster edge makes LPLC2 put out more where T5 puts out less, so there is a stage after T5 that favours speed (or an input other than T5), and g is its curve. It HOLDS and FOLLOWS T5: T5 added up is enough, and the model's fault is in f. It FAILS in every arm: size and speed do not come apart, and every stage tried since Part 153 (a fixed output of the drive, then leak, bend or store) is ruled out for these recordings. It HOLDS and the partial growths are NOT FORETOLD: the two experiments want something with a memory of when the motion began.

**EXPECTATIONS.** The TABLE is under 2.0: 75 %. The product HOLDS in LEAK 60 %, in BEND 75 %, in TIRE 75 %. The best arm is LEAK 5 %, BEND 45 %, TIRE 50 %. In the best arm: g SETTLED 45 %; its slope RISES 80 %; the FAST PEAKS FORETOLD 35 %; the PARTIALS FORETOLD 40 %; FOLLOWS T5 15 %. LEAK foretells the partials 10 %. Some arm STANDS 15 %.

**The code, after this is committed:** `brain/lplc2BySpeed.mjs`, `brain/lplc2BySpeed-selfcheck.mjs`, and `tools/ship/takeLplc2BySpeed.mjs [--write | --read]`, which writes `brain/lplc2BySpeedRun.json` once.

## Part 180. THE OUTPUT IS ONE CURVE OF SIZE TIMES ONE OF SPEED, AND SPEED RAISES IT WHERE T5 FALLS: PART 179's RESULT (2026-12-31; one run of 68 s, committed unread at a6ef64d5d)

The checks held. **One number was seen before the run:** the gate, trying its report on the real curves, printed the TABLE's miss (0.00). Nothing was changed after it.

**THE VERDICT, IN BRIEF:** the product **HOLDS** in all three arms. BEST BEND (1.65 over 51 readings; g SETTLED, RISES; FAST PEAKS FORETOLD; PARTIALS NOT FORETOLD; DOES NOT FOLLOW T5) **DOES NOT STAND**. Nothing is adopted; the round proposed nothing to adopt.

| arm | miss (5.0) | g at 2.5, 5 (10 is 1) | slope | fast peaks (10) | partial growths (7.5) | apart from T5 by |
|---|---|---|---|---|---|---|
| LEAK, decay 0.9 s | 2.09 | 0.63, 0.68 | 0.33 | 16.6 | 15.5 | 6.1 |
| **BEND**, decay 0.7 s, K 100 | **1.65** | 0.56, 0.60 | 0.42 | **7.3** | 15.2 | 5.9 |
| TIRE, decay 0.5 s, u 0.25 | 2.90 | 0.87, 0.76 | 0.10 | 20.0 | 21.7 | 3.2 |

**1. SIZE AND SPEED COME APART.** One curve of size and two numbers give all three speeds, where the best of the walked model's settings in Parts 174, 176 and 178 misses the same 51 readings by 9.5. f rises to its largest at 30 to 35 degrees and falls to about a seventh of it by 75, **where it stays**: that is the slow tail every arm so far has lacked. It is not a decay: the calcium's fall from 60 to 80 degrees looks like one of 5.1, 2.9 and 1.9 s at 2.5, 5 and 10 degrees/s, so it goes by size, not by time.

**2. SPEED RAISES THE OUTPUT, AND T5'S RATE FALLS.** What the peaks need, in BEND: 0.56, 0.60, 1, 1.78, 2.44, 2.38 at 2.5 to 200 degrees/s. T5's rate, worked out from its edges: 0.95, 0.94, 1, 0.80, 0.71, 0.80 at the kindest width. They part by a factor of 5.9. Between T5 and LPLC2's calcium something favours fast edges, or something besides T5 drives the cell. The fast peaks were foretold by carrying g's line on from the three slow speeds, which nothing before had done with a passing score but two arms on the EYE and two on TM1.

**3. THE PARTIAL GROWTHS FAIL, AND ONE REASON IS IN PLAIN SIGHT** (after the data). The fits choose decays of 0.5 to 0.9 s; after a disc stops, the partial growths and the whole one die away over about 2 s. At 2 s the product still HOLDS (LEAK 4.16, g 0.50 and 0.58) and the partial growths miss by 8.95, or 8.11 with a slight bend, close to the bar. So the speed curves were fitted with a decay the other panel contradicts, and nobody had asked both at once. What a longer decay would not mend: a growth from 60 to 80 degrees by itself gives 1 %, and f there is not 0 (7 % foretold even at 2 s). The tail past 60 degrees may need a growth that began small.

**4. THE TABLE SAID NOTHING.** At decays up to 1.5 s any of these curves can be had exactly; it only begins to miss at 2 s (0.18) and is at 2.03 at 3 s. The bar on it was no test.

**EXPECTATIONS GRADED: 9 of 12 on the likely side. Wrong:** the best arm (TIRE leaned at 50, BEND it was), g SETTLED (45), the FAST PEAKS (35, foretold).

**WHAT IS OUT:** a store that empties (TIRE has the worst miss and the worst of both held-out readings, and takes the least emptying it was offered). **WHAT IS NOT SAID:** what makes g rise; anything about the Giant Fiber or the ignored patterns, which this round had no way to ask.

**WHAT FOLLOWS.** `fly-lplc2-both-experiments`: the same f and g fitted to the speed curves and the partial growths together, one decay for both, and the whole growth's trace and the fast peaks kept back. If that stands, f and g are LPLC2's output for a growing disc as measured, and the model's own output by size and speed can be laid beside it to see which of the two is wrong.

## Part 181. BOTH EXPERIMENTS AT ONCE, AND THE MODEL'S OWN SIZE AND SPEED CURVES LAID BESIDE THE FLY'S, REGISTERED (2026-12-31; backlog `fly-lplc2-both-experiments`; before its code and before any fit or walk)

Keith: "yes, start in 35 minutes" (to the round that fits both experiments together).

**WHY.** Part 180: the fly's curves at 2.5, 5 and 10 degrees/s are one curve of size times one number a speed, R = f(d) g(v). The four partial growths were not foretold, and the fits had taken a shorter decay than those show. Nobody has asked for both at once.

**QUESTION 1: IS THERE ONE f, ONE g AND ONE DECAY FOR BOTH?** The data in the fit: the 51 readings of the speed curves and the 100 of the partial growths (every 0.25 s for 6 s; per cent of the peak to a growth from 5 to 60 at 10 degrees/s). Part 179's f (17 numbers, none below 0), g (free at 2.5 and 5) and its grids of decay, rise and K. The two sets count alike whatever their size: the joint miss is the root of the mean of the two misses squared.
**FOUR ARMS**, in this order: **LEAK**; **BEND**; **LEAK HELD**; **BEND HELD**. HELD: a growth that begins at 20, 40 or 60 degrees (its disc has stood there 2 s) puts out f times a number of its own, a(20), a(40), a(60), 0 or more; a growth that begins at 5 has 1. It is the plainest way to say that the past matters, and it is there because the fly's growth from 60 to 80 gives 1 % where its long growths are still putting out.
**THE CHOSEN ARM** is the first in that order whose joint miss is within 0.5 of the least of the four: an extra has to earn its place.

**THE READINGS.**
1. **SPEEDS** and **PARTIALS**, each HOLDS at 5.0 or less. Read again with the partial growths' figure a pixel earlier and later (f, g and a fitted afresh at the same setting): **NOT SETTLED** if that changes a word.
2. **HELD OUT:** the **WHOLE** growth's trace (Extended Data Figure 4 a, 25 readings; FORETOLD at 7.5) and the **FAST PEAKS** at 50, 100 and 200 degrees/s with g carried on along its line (FORETOLD at 10).
3. The arm **STANDS** if both hold and are settled and both held-out readings are foretold.

**QUESTION 2: WHICH OF THE TWO DOES THE MODEL GET WRONG?** The 83 centred cells walked at six speeds (2.5 to 200 degrees/s, Part 171's growth from 5 to 90) under five detectors: SHARP (the model as it stands) and Part 177's TM9 RAW, TM9 MIXED, THREE RAW and THREE MIXED at that run's constants. A cell's output is its rectified sum to a power p, on Part 155's 12 exponents, in units of its own total at 10 degrees/s; then the mean over cells.
- **ITS OWN f:** the mean output in each 5 degrees, the average over the three slow speeds after each is divided by its mean over size; in per cent of its largest. **SIZE** is the rms between it and the target f in per cent of its largest, over the 17: **RIGHT** at 10 or less, else **WRONG**.
- **ITS OWN g:** everything it puts out from the start of the growth to half a second after its end, over the growth's length, against that at 10. **SPEED** is the largest over the smallest ratio of it to the target g over the six speeds: **RIGHT** at 1.5 or less, else **WRONG**.
- **Do its own come apart?** The rms between its outputs at the three slow speeds and f times g, in per cent of the largest: printed.
**THE TARGET** is the chosen arm's f and g (at 50 to 200, the g each fast peak needs). Each detector is read at the power where SIZE is least and at the power where SPEED is least. **ONE POWER DOES BOTH** if some power has both RIGHT.

**THE CHECKS (nothing is written unless all hold).** The chosen setting run forward afresh gives its misses back; fitted to its own output it gives g back within 2 %; LEAK fitted here to the speed curves alone gives Part 179's miss; SHARP's drives at the six speeds are Part 174's bit for bit; every cell answers; every number is finite. A peak a g cannot reach leaves that speed out of SPEED, and is named.

**THE VERDICT.** `BOTH: <each arm: joint, speeds, partials>; CHOSEN <arm> (decay; g at 2.5, 5; a if held) SPEEDS a <word>, PARTIALS b <word>, WHOLE c <word>, FAST d <word> <STANDS | DOES NOT STAND>; MODEL <each detector: SIZE e <word> at p, SPEED f <word> there; SPEED g <word> at p, SIZE h <word> there>; ONE POWER DOES BOTH <list | none>`.

**SEEN BEFORE THIS WAS WRITTEN:** all of Part 180, and after its run: at a decay of 2 s the product fitted to the speeds alone misses them by 4.16 and the partial growths by 8.95 (8.11 with a slight bend); the whole growth's trace, many times; the model's drives and their slopes by speed (Part 174). **Not seen:** any joint fit; the model's output by size at any speed but 10.

**WHAT EACH OUTCOME WOULD MEAN.** STANDS without HELD: f and g are LPLC2's output to a growing disc, and the model has a target with no free stage. STANDS only with HELD: the standing disc before the growth changes the cell, and every fit to the partial growths so far (Parts 153 to 178) left that out. Neither: the two experiments do not agree under anything this simple, and the partial growths should not be fitted together with the speeds again. SIZE RIGHT and SPEED WRONG: the way the cell sums is sound and the fault is in time; the other way about: it is in the sub-fields.

**EXPECTATIONS.** Joint miss under 5: LEAK 45 %, BEND 60 %, LEAK HELD 80 %, BEND HELD 88 %. The chosen arm is a HELD 60 %; its decay is 1.5 s or more 70 %. In it SPEEDS HOLD 88 %, PARTIALS HOLD 75 %, WHOLE FORETOLD 55 %, FAST FORETOLD 40 %, STANDS 20 %. In a HELD arm a(60) under 0.3: 75 %. The model: SHARP's SIZE RIGHT at some power 25 %, its SPEED RIGHT at some power 25 %; some detector's SIZE RIGHT 40 %, some SPEED RIGHT 35 %; ONE POWER DOES BOTH for any 4 %.

**The code, after this is committed:** `brain/lplc2Both.mjs`, `brain/lplc2Both-selfcheck.mjs`, and `tools/ship/takeLplc2Both.mjs [--write | --read]`, which writes `brain/lplc2BothRun.json` once.

## Part 182. ONE OUTPUT NEARLY SERVES BOTH EXPERIMENTS, AND THE MODEL FALLS SHORT OF IT AT BOTH ENDS OF SPEED: PART 181's RESULT (2026-12-31; one run of 589 s, committed unread at be8f37530)

The checks held. The gate's row on the committed run was red when it first saw it: it asked for a largest of exactly 100 where rounding gives 100.00000000000001. The row was corrected, the run was not touched.

**THE VERDICT, IN BRIEF:** CHOSEN **BEND** (decay 1.8 s, rise 0.1 s, K 100): SPEEDS 5.29 **FAIL**, PARTIALS 3.88 HOLD, WHOLE 6.43 FORETOLD, FAST 8.72 FORETOLD: **DOES NOT STAND**, by 0.29. MODEL: THREE MIXED's SIZE RIGHT (9.9 at p 0.5); no detector's SPEED RIGHT; ONE POWER DOES BOTH none. Nothing is adopted.

| arm | joint | speeds (5.0) | partials (5.0) | whole (7.5) | fast (10) |
|---|---|---|---|---|---|
| LEAK | 6.23 | 5.08 | 7.20 | 8.0 | 15.2 |
| **BEND** | 4.64 | 5.29 | **3.88** | **6.4** | **8.7** |
| LEAK HELD | 5.04 | 5.04 | 5.04 (not settled) | 4.5 | 17.5 |
| BEND HELD | 4.45 | 5.10 | 3.69 | 8.1 | 7.5 |

**1. IT IS A NEAR MISS, AND IT IS A MISS.** Everything else the arm was asked it did, the two readings held out among them. After the data: of BEND's 1,134 settings one has both under 5 (4.93 and 4.84), and 20 of BEND HELD's. The registration picks by the joint miss, so none of them counts. What is left over in the speed curves is not noise: at 2.5 degrees/s the arm is about 10 too low from 60 to 75 degrees, and at 10 as much too high from 80 on. The long tail at slow speeds is still not had.

**2. THE STANDING DISC IS NOT NEEDED.** HELD's own numbers bring the joint miss down by 0.19 with the bend, less than the half it had to earn. The growth from 60 to 80, which Part 180 thought would need it, comes out at 5 % at most in BEND (the fly 1 %).

**3. THE BEND IS.** Without it neither held-out reading nor either set is had (LEAK). Part 180's two halves of an answer agree now: the decay both experiments want is 1.6 to 2.2 s (BEND's settings within 0.25 of its best), and g is 0.45 to 0.49 at 2.5 and 0.52 to 0.55 at 5 over them.

**4. THE MODEL, SIZE AGAINST SPEED.** Its own f and g at p 0.5, beside the target:

| | size, rms (10) | g over the fly's at 2.5, 5, 10, 50, 100, 200 |
|---|---|---|
| SHARP (as it stands) | 13.0 | 0.63, 1.16, 1, 0.63, 0.50, 0.63 |
| THREE MIXED | **9.9** | 0.51, 0.94, 1, 1.00, 0.70, 0.58 |

Both give too little at the slowest edge and at the fastest two, and nothing at all past 65 to 70 degrees, where the fly's f is 0 to 13 % of its largest. The fly's g is nearly level from 2.5 to 5, climbs seven or eight times over from 5 to 100, and is level again. TM9 RAW, the only one that answers edges as T5 does, is the furthest from the fly's f (46): it is largest from 40 to 55 degrees, the fly from 15 to 35. TM9 MIXED is like it. So the filters that suit T5's figure put LPLC2's answer at the wrong SIZE too, which Part 178 could not see.

**HOW FAR THE TARGET CAN BE TRUSTED.** f and the slow g hardly move between arms; g at 50, 100 and 200 does (2.4 to 3.0, 3.5 to 5.0, 3.3 to 6.0). Against BEND HELD's target (after the data) no word changes for THREE MIXED (size 7.6 at p 1, speed 1.77 at p 0.4), nor for the others: still no power does both.

**EXPECTATIONS GRADED: 12 of 17 on the likely side. Wrong:** LEAK HELD under 5 (80; 5.04), a HELD arm chosen (60), SPEEDS HOLD (88), the FAST PEAKS (40; foretold), some detector's SIZE RIGHT (40; one is).

**WHAT FOLLOWS.** `fly-lplc2-detectors-beside-target`: the same comparison, which needs six growths and no fit, for the detectors this round left out and for THREE's constant.

## Part 183. TWENTY-SIX DETECTORS BESIDE THE FLY'S OWN SIZE AND SPEED CURVES, REGISTERED (2026-12-31; backlog `fly-lplc2-detectors-beside-target`; before its code and before any walk)

Keith: "yes" (to the round that compares the remaining detectors).

**WHY.** Part 182 left a target, LPLC2's f(size) and g(speed), and five detectors beside it: THREE MIXED has the size RIGHT and no detector the speed. The target reads a detector without fitting a cell, so the ones left out can be read cheaply.

**THE DETECTORS (26), each under the 83 centred cells at the six speeds:**
- **EYE** (Part 163).
- **TM1** with its inputs' filters in three states from the paper's table: CONTROL (the indicator taken out), CDM (the same in flies given the octopamine agonist: the active state, which is faster), RAW (as imaged). **TM9** in CONTROL and CDM (RAW and MIXED are Part 182's).
- **THREE** in CONTROL, CDM, MIXED and RAW, at five constants each: 0.0001, 0.001, 0.01, 0.1, 1.

**HOW THE CELLS ARE WALKED.** The filters run on every frame of 1 ms. A detector has no memory of its own past them, so its maps and the cells' sums are read only every 20, 10 and 5 ms at 2.5, 5 and 10 degrees/s (50 readings in each 5 degrees) and every 1 ms above, and each reading stands for the frames since the last. EYE keeps its own state and is walked whole.

**THE READING.** Part 181's own f and g on its 12 powers, beside the target (BEND's in `brain/lplc2BothRun.json`): SIZE (rms, RIGHT at 10) and SPEED (largest over smallest ratio, RIGHT at 1.5). One number for both: the **SCORE** is the larger of SIZE / 10 and ln SPEED / ln 1.5; it is 1 or less exactly when both are RIGHT. A detector is read at its power of least score.
- **BEST** is the least score of the 26. **BOTH RIGHT** at 1 or less, else **SIZE ONLY**, **SPEED ONLY** or **NEITHER**. **SETTLED** if the word is the same beside BEND HELD's target (the same detector, its own least score there), else **NOT SETTLED**.
- **BETTER** if its score is at least 0.1 under THREE MIXED's of Part 182 (1.65), else **NOT BETTER**.
- **THE ENDS:** the best's g over the fly's at 2.5, 100 and 200, taken at the speed 10 as 1: which of the three are within a factor of 1.5.
- **AT THE EDGE** if the best is a THREE at 0.0001 or 1.

**THE CHECKS (nothing is written unless all hold).** EYE's drives are Part 174's bit for bit. THREE MIXED at 0.0001 and THREE RAW at 0.001, read thinly, give Part 182's own f within 1 point and g within 2 % at every power (this is what says the thin reading is good enough). Every cell answers at 10 degrees/s; every number is finite.

**THE VERDICT.** `BESIDE: <EYE, each TM1 and TM9, each state of THREE at its best constant: score (size, speed) at p>; BEST <detector> at p <n> <BOTH RIGHT | SIZE ONLY | SPEED ONLY | NEITHER> <SETTLED | NOT SETTLED>, ENDS <those had, or none>, <BETTER | NOT BETTER> than 1.65`.

**SEEN BEFORE THIS WAS WRITTEN:** all of Part 182; the drives of EYE, TM1, TM9 and THREE in CONTROL by speed (Parts 174 and 176), and what those detectors made of LPLC2's traces through fitted stages. **Not seen:** any detector in CDM under LPLC2; the size curve of any of the new ones; THREE at another constant than its chosen one.

**WHAT EACH OUTCOME WOULD MEAN.** BOTH RIGHT: a detector with nothing after it but a power gives LPLC2's output; the next round walks it through every test. BETTER, not RIGHT: that one replaces THREE MIXED as the one to build on, and the ends say what is missing. NOT BETTER: no state of these inputs gives g its shape, and what is missing is another input or a stage that acts on speed.

**EXPECTATIONS.** The best is a THREE 85 %, in CDM 40 %, CONTROL 30 %, MIXED 27 %. BOTH RIGHT 8 %; BETTER 50 %. It has the end at 2.5: 25 %, at 100: 55 %, at 200: 45 %. EYE's score over 2: 80 %. Every TM9 over 3: 70 %. The best is at the edge of the constants 35 %. The checks hold at the first run 85 %.

**The code, after this is committed:** `brain/lplc2Beside.mjs`, `brain/lplc2Beside-selfcheck.mjs`, `tools/ship/takeLplc2Beside.mjs [--write | --read]`, which writes `brain/lplc2BesideRun.json` once; `own181` is split in two so that a worker can hand back one speed (its numbers must not move).

## Part 184. ONE DETECTOR NEARLY HAS BOTH, ANOTHER HAS EVERY SPEED: PART 183's RESULT (2026-12-31; one run of 306 s, committed unread at 87252569d)

The checks held at the first run: read thinly, the two known detectors are within 0.73 points of f and 0.26 % of g of Part 182's whole walks.

**THE VERDICT, IN BRIEF:** BEST **THREE MIXED at 0.01** (p 0.4): score **1.17**, SIZE 10.9 against 10 and SPEED 1.61 against 1.5: **NEITHER**, SETTLED, ENDS 100 and 200 had, **BETTER** than 1.65. Nothing is adopted.

| detector, at its best power | score (1 is both RIGHT) | size (10) | speed (1.5) | g over the fly's at 2.5, 5, 10, 50, 100, 200 |
|---|---|---|---|---|
| **THREE MIXED 0.01** | **1.17** | 10.9 | 1.61 | 0.66, 1.06, 1, 0.92, 0.70, 0.73 |
| THREE CONTROL 1 | 1.33 | 13.4 | 1.66 | 0.62, 1.03, 1, 0.93, 0.73, 0.79 |
| THREE MIXED 0.0001 (Part 182's) | 1.65 | 9.9 | 1.95 | 0.51, 0.94, 1, 1.00, 0.70, 0.58 |
| EYE | 1.80 | 18.0 | 1.87 | 0.67, 1.15, 1, 0.83, 0.77, 1.26 |
| **THREE CDM 0.0001** | 1.83 | 18.4 | **1.36** | 0.88, 1.20, 1, 1.13, 1.04, 1.15 |
| TM1, TM9 (any state) | 2.42 to 6.05 | 15.9 and more | 1.93 and more | |

**1. IT IS A NEAR MISS ON BOTH COUNTS**, with nothing after the detector but a power. What THREE's constant does is the news: Part 177 took 0.0001 because T5's own edge curve asked for it, and LPLC2's asks for one a hundred times larger, which lifts the fast end. From 0.001 to 0.1 the score is 1.62, 1.17, 1.20.

**2. IN THE ACTIVE STATE THE SPEEDS ARE RIGHT, ALL SIX.** THREE with the filters measured under CDM (the octopamine agonist) is within 1.36 of the fly's g from 2.5 to 200 degrees/s, the first detector whose SPEED is RIGHT, at three constants. It is not a small thing to have both ends of a curve that climbs ninefold. Its size curve is wrong: it gives 60 % of its largest at 5 to 10 degrees, the fly 17. **It hangs on the one number fitted, the power:** 1.36 at 0.3, but 1.97 at 0.2 and 2.68 at 0.4 (THREE MIXED 0.01 likewise: 2.09, 1.61 and 2.20 at 0.3, 0.4 and 0.5). Whether the flies behind LPLC2's figure were in that state has not been looked up.

**3. WHAT EVERY DETECTOR LACKS.** At their best powers they give 0 to 3 % past 75 degrees, the fly 0 to 13; and the THREEs give 26 to 78 % at 5 to 10 degrees where the fly gives 17 (RAW at a constant of 1 alone is under it, at 15). Size is what the cell's own layout does with the detectors' edges, so with the speeds had, the sub-fields and what they subtract are the next suspects.

**4. THE SECOND TARGET.** Beside BEND HELD's the best keeps its word (1.32) and its place is taken by THREE MIXED 0.001 (1.28): the constant is known to a factor of ten, not better.

**EXPECTATIONS GRADED: 6 of 10 on the likely side (BETTER stood at 50).** Wrong: the state (CDM leaned at 40; MIXED it was), the end at 200 (45; had), EYE over 2 (80; 1.80), every TM9 over 3 (70; CDM 2.78).

**WHAT FOLLOWS.** `fly-lplc2-two-candidates`: THREE MIXED 0.01 and THREE CDM 0.001 walked through every test Part 177 set (the partial growths, the speeds, the ignored patterns, the Giant Fiber's timing), which the target cannot ask.

## Part 185. THE TWO CANDIDATES THROUGH EVERY TEST, REGISTERED (2026-12-31; backlog `fly-lplc2-two-candidates`; before its code and before any walk)

Keith: "yes" (to the round that puts the two detectors through the full tests).

**WHY.** Part 184 read detectors beside LPLC2's own size and speed curves: THREE MIXED at 0.01 misses both by a little, THREE CDM has every speed and not the size. The target cannot ask about the partial growths as recorded, the patterns the cells ignore, or the Giant Fiber.

**LOOKED UP SINCE PART 184:** Klapoetke et al. 2017, Methods (PMC7457385, the author manuscript), read by a helper that quoted it: the imaging saline and preparation name no octopamine, no chlordimeform and no other drug; the flies were head-fixed, their front legs cut. So the filters measured without the agonist are the ones that apply to LPLC2's figure, and CDM is a candidate only for what it shows about speed. A fly may be aroused without a drug; the paper does not say.

**THE CANDIDATES:** **THREE MIXED 0.01** and **THREE CDM 0.001**, each with nothing after it but a power and the calcium (**PLAIN**) and with the recording's bend (**BEND**). TIRE is left out (Part 180). The walks, the grids and the fit are Part 173's: 12 powers, 27 decays, K; the joint miss over the partial growths and the three slower speeds.

**THE READINGS** (Part 173's, at each arm's best): GROWTHS (5.0, and a pixel either way), SPEEDS (7.5), FAST PEAKS (10), WHOLE (7.5, and a pixel either way), SILENCE (the five patterns), TIMING (the Giant Fiber at four looms). An arm STANDS if all six pass. **BEST** is the least joint miss of the four; **BETTER** if at least 0.25 under Part 178's best, 7.56.
- **THE POWER:** AGREES if the fitted power is within one step of the grid of the one Part 184 read against the target (0.4 for THREE MIXED 0.01, 0.3 for THREE CDM 0.001), else DISAGREES. It says whether the target and the fit are telling one story.

**THE CHECKS (nothing is written unless all hold).** THREE MIXED at 0.0001 walks along: its PLAIN and BEND fits, all of them, are Part 178's bit for bit. The candidates' own f and g from these walks are Part 184's within 1 point and 2 %. Every cell answers the growing disc; every fit is finite; the scan and the traces agree at each best setting.

**THE VERDICT.** `CANDIDATES: <each arm: setting: growths, speeds>; BEST <arm> (GROWTHS .., SPEEDS .., FAST PEAKS .., WHOLE .., SILENCE .., TIMING ..) <STANDS | DOES NOT STAND>, <BETTER | NOT BETTER> than 7.56 (joint); POWER <each candidate, at its better stage: p AGREES | DISAGREES>`.

**SEEN BEFORE THIS WAS WRITTEN:** all of Parts 178, 182 and 184. THREE MIXED at 0.0001 loses the silence (35 % to the expanding and the drifting pattern b and d) and the timing (peaks up to 180 ms early at the slowest loom). **Not seen:** either candidate under the partial growths, the patterns or the looms.

**WHAT EACH OUTCOME WOULD MEAN.** GROWTHS and SPEEDS both pass with SILENCE lost: the drive is right for a growing disc and the cell's opponency is not, so the sub-fields are next. SILENCE kept: the old constant was the fault there too. TIMING lost alone: what reaches the Giant Fiber is not the recorded output (the release step, Part 171, may be asked again on a cell that fits). Neither better: the target misleads, and the reason is to be found before it is used again.

**EXPECTATIONS.** The best is a THREE MIXED 0.01 85 %. BETTER 60 %. In the best: GROWTHS FITS 40 %, SPEEDS FIT 50 %, FAST FORETOLD 30 %, WHOLE FORETOLD 50 %, SILENCE KEPT 7 %, TIMING KEPT 7 %, STANDS 1 %. THREE CDM's GROWTHS FIT 12 %. The power AGREES for THREE MIXED 70 %, for THREE CDM 55 %.

**AMENDED BEFORE ANY WALK (2026-12-31; found by the gate's first draft, nothing seen):** the fit's grid is Part 173's, as said, but that is **9** powers, 0.25 to 3, not the 12 written above (those are Part 183's). It stays 9, so that the check against Part 178 holds bit for bit; a best at 0.25 is said to be AT THE EDGE.

**AMENDED AFTER A STOPPED RUN (2026-12-31).** The first whole run walked every stimulus and stopped at a registered check: THREE CDM 0.001's own f is 1.04 points off Part 184's, where 1 was allowed. Nothing was written, and no growth, fit, pattern or loom has been seen. (An attempt before it crashed at the first loom, which has no wait; fixed.)
- **Why:** Part 184 read slow growths every 20, 10 and 5 ms, and what that costs had been measured for two THREEs in other states, not for CDM. Walked again on its own and read on Part 184's frames, the detector gives Part 184's numbers bit for bit; read on every frame it is off by 1.04 points at p 0.05 (which this round does not fit), 0.78 at 0.3, and its score moves from 1.838 to 1.821. No word of Part 184 changes.
- **The check becomes the stricter one it should have been:** each candidate's walks, read on Part 184's frames, give Part 184's f and g **bit for bit**. How far the whole reading is from the thin one is reported and stops nothing.

**The code, after this is committed:** `brain/lplc2Candidates.mjs`, `brain/lplc2Candidates-selfcheck.mjs`, `tools/ship/takeLplc2Candidates.mjs [--write | --read]`, which writes `brain/lplc2CandidatesRun.json` once; `course183` learns to take a timed frame, as `course177` does.

## Part 186. NEITHER CANDIDATE IS BETTER, AND WHY THE TARGET SAID SO: PART 185's RESULT (2026-12-31; one run of 606 s, committed unread at 706361488)

**THE VERDICT, IN BRIEF:** BEST **THREE MIXED 0.01 BEND** (p 0.3, decay 2.5 s): GROWTHS 4.77 NOT SETTLED (5.64 a pixel late), SPEEDS 9.69 DO NOT FIT, FAST PEAKS NOT FORETOLD, WHOLE NOT SETTLED, SILENCE LOST, TIMING LOST: **DOES NOT STAND, NOT BETTER** (7.64 against 7.56). POWER: both AGREE. Nothing is adopted.

| | Part 178's best (THREE MIXED 0.0001 BEND) | THREE MIXED 0.01 BEND | THREE CDM 0.001 BEND | bar |
|---|---|---|---|---|
| partial growths | 4.73 | 4.77 | 6.10 | 5.0 |
| three slower speeds | 9.59 | 9.69 | 10.03 | 7.5 |
| fast peaks | 33.9 | 29.2 | **12.4** | 10 |
| strongest wrong answer, % (pattern) | 36.7 (b, d) | 37.7 (b, d) | **8.7** (e) | the fly's highest cell, 4.6 to 6.6 |
| the Giant Fiber's peaks, off by | 13.8 ms | 20.3 ms | **5.4 ms** | 1 ms over 4.26 |

**1. THE TARGET DID NOT LIE; IT WAS ASKED SOMETHING ELSE.** Its score rose for the fast end of g, and the joint miss has no fast speed in it: there the candidates did gain (33.9 to 29.2 and 12.4). Its other half, SIZE, went from 9.9 to 10.9 and 18.4. A lower score is not a lower joint miss, and Part 184 should have said so.

**2. EVERY THREE STOPS AT THE SAME WALL.** The slower speeds miss by 9.59, 9.69 and 10.03, and alone never under 9.58, whatever the constant or the state. Over half of the squared miss is in the last 8 of the 17 readings, where the disc is past some 50 degrees and the fly still answers (about 20 % at the slowest speed) and the cell has gone silent; 14 to 23 % is in the first 4, where the cell answers small discs too soon. No detector moves either; how the cell lays out and subtracts its inputs is what is left untried.

**3. THE ACTIVE STATE COMES NEAREST ELSEWHERE, WITHOUT BEING FITTED TO IT.** THREE CDM has the least wrong answers of the three-cell detectors (5 % to the patterns b and d, where the control state gives 36 and more) and the Giant Fiber's peaks at -9, -21, -61 and -154 ms beside the fly's -2, -18, -64 and -163. The flies behind LPLC2's figure had no agonist (Part 185), so this is not a reason to take it; it says that shorter filters do these things. It passes neither: the timing is 5.40 ms off where 5.26 passes, and the darkening disc (e) gets 9 to 10 % where the fly's highest cell gives 4.9.

**A CORRECTION TO PART 185:** b and d are the CONTRACTING discs, dark and bright, not an expanding and a drifting pattern.

**EXPECTATIONS GRADED: 9 of 10 on the likely side (two stood at 50).** Wrong: BETTER (60).

**WHAT FOLLOWS.** `fly-lplc2-cell-layout`: the sub-fields' radius and offset and what they subtract, varied under one detector against the size curve alone, which needs no fit.

## Part 187. THE CELL'S OWN LAYOUT UNDER THE THREE-CELL DETECTOR, REGISTERED (2026-12-31; backlog `fly-lplc2-cell-layout`; before its code and before any walk)

Keith: "yes" (to the cell-layout round).

**WHY.** Part 186: twenty-six detectors and three later stages leave the slower speeds missed by about 9.6, over half of it past 50 degrees, where the fly still answers and the cell is silent. A centred disc's edge leaves the sub-fields at a diameter of about twice their reach, so the layout is the first suspect. Part 154 varied reach, overlap and both subtractions under the SHARP layer against the four ends alone and found them nearly idle; none has been varied under THREE, nor against the speeds; and the synapses' own weights (Part 161, MEASURED) have met only SHARP and EYE.

**SEEN BEFORE THIS WAS WRITTEN:** Parts 154, 162, 164, 178 and 186. **Not seen:** any layout but the one that stands, under any THREE.

**THE DETECTOR** is THREE MIXED at 0.0001, Part 178's best, held fixed.

**THE LAYOUTS (18), each a change to all 83 cells at once:**
- **DISCS:** the offset of every sub-field times 0.5, 1 or 1.5 and its radius times 0.75, 1, 1.25 or 1.5 (12; AS IT STANDS is 1 and 1).
- **SUBTRACTION:** as it stands with both inhibitions' weights times 0, 2 or 4 (3).
- **MEASURED:** Part 161's weights from the synapses' own places, with the subtraction times 0, 1 or 2 (3). The eye map (Zhao et al. 2025) stays outside the repository; no per-column angle is written.

**WHAT THE SYNAPSES ALLOW,** fixed now: the drive's shares by 5-degree ring from the cell's centre (Part 161's `shares161`), averaged over the cells. A layout is **ALLOWED** if half the summed difference of its shares from MEASURED's is at most **0.10** (as it stands it is 0.035, from Part 162's committed rings). The subtractions' weights are not limited by this: nothing here measures them.

**STAGE 1, THE SCREEN.** The lesson of Part 186 is to score by the thing itself. Every layout is walked at once on the growing disc, the four partial growths and the three slower speeds, the filters on every frame and the cells every 5 ms (10 at 5 degrees/s, 20 at 2.5), each reading standing for the frames since the last; then Part 173's PLAIN fit, 9 powers by 27 decays, and its **joint miss**. Beside it the misses over the first 4, the middle 5 and the last 8 of the speeds' readings.

**STAGE 2, EVERY TEST,** every frame read, PLAIN and BEND, exactly as Part 185: for the **BEST ALLOWED** layout, for MEASURED with the subtraction as it stands, and for the **BEST OF ALL** if that is another. At most three.

**THE CHECKS (nothing is written unless all hold).** The eye map gives back Part 66's sub-fields (1e-9). AS IT STANDS in the screen is within 0.25 of Part 178's own PLAIN joint miss at every setting where that is under 15. In stage 2 each layout's best PLAIN joint miss is within 0.25 of its screen's. Every number finite. A layout that leaves a cell with no answer to the growing disc is not admissible and is named.

**THE VERDICT.** `LAYOUT: AS IT STANDS <joint>; BEST ALLOWED <layout> <joint>; BEST OF ALL <layout> <joint> <ALLOWED | RULED OUT>; MEASURED <joint>; ` then for each layout of stage 2, at its better stage, `<layout> (GROWTHS .., SPEEDS .., FAST PEAKS .., WHOLE .., SILENCE .., TIMING ..) <STANDS | DOES NOT STAND>, <BETTER | NOT BETTER> than 7.56`. BETTER is at least 0.25 under, as in Part 185.

**WHAT EACH OUTCOME WOULD MEAN.** An ALLOWED layout is BETTER and its SPEEDS FIT: the layout was the wall, and it becomes the cell to build on. The best of all is much better and RULED OUT: the figure asks for input from farther out than the lobula plate's synapses, which leaves LPLC2's lobula inputs, never modelled, or an answer that is not motion's. Nothing helps: the tail is not the layout's.

**EXPECTATIONS.** The best of all has a radius over 1: 75 %; is BETTER 65 %; is RULED OUT 65 %; its SPEEDS FIT (7.5) 30 %. The best ALLOWED is not as it stands 80 %; is BETTER 35 %. MEASURED is under AS IT STANDS 60 %. A subtraction moves the joint by more than 0.25 either way 35 %. Any layout STANDS 2 %; keeps SILENCE 10 %; keeps TIMING 10 %.

**AMENDED AFTER A STOPPED RUN (2026-12-31).** The screen was walked and stopped at its check: AS IT STANDS was up to 1.67 off Part 178's joint miss, where 0.25 was allowed. Nothing was written; no other layout's number has been seen. AS IT STANDS was then walked whole in scratch and read each way:
- **The thinning is not to blame** (0.04). The screen had set the 2 s before each growth, when the disc has appeared and stands still, to nought. The whole walks keep it, and there the disc's APPEARANCE leaves calcium that is still falling when the growth begins.
- **Part 178's best fit leans on that.** THREE MIXED 0.0001 PLAIN: growths **4.89 with the wait, 8.91 without**; the speeds hardly change (9.56, 9.62).
- **And it is false.** At that fit the appearance of a disc of 5, 20, 40 or 60 degrees gives 8.0, 27.5, 31.2 and 2.5 % of the growing disc's peak; the fly's figure gives 3.6, 6.5, 3.0 and 1.1. Parts 151 to 164 asked this (the CIRCLES); Part 173's list of tests dropped it, and Parts 174 to 186 did not look. **So the GROWTHS words of those Parts, first of all Parts 176, 178 and 186, stand on an answer the fly does not give, by an amount measured here for THREE MIXED 0.0001 only.**

**WHAT CHANGES.**
- The screen reads the wait too, as thinly as the rest, and its check against Part 178 stands as registered.
- **The choice is made WITHOUT the appearance:** the joint miss with the wait set to nought (AS IT STANDS: about 9.27), so that no layout is picked for a false answer. The joint miss with it is given beside.
- **A seventh test, APPEARANCE:** the peaks in the wait, in per cent of the growing disc's, against the fly's four; FITS at an rms of 1.0 or less, Part 151's bar (first written here as 1.13, which is Part 153's limit on a largest circle and not on a miss; corrected before any run). It is needed to STAND.
- **BETTER** is now, without the appearance, at least 0.25 under AS IT STANDS in the same screen.
- The verdict carries both joint misses, and APPEARANCE among the words. The expectations stand as written; APPEARANCE FITS for any layout: 3 %.

**The code, after this is committed:** `brain/lplc2Layout.mjs`, `brain/lplc2Layout-selfcheck.mjs`, `tools/ship/takeLplc2Layout.mjs [--write --eyemap <json outside this repository> | --read]`, which writes `brain/lplc2LayoutRun.json` once.


## Part 188. THE LAYOUT IS NOT THE WALL, AND THE GROWTHS' FITS LEANED ON A FALSE ANSWER: PART 187's RESULT (2026-12-31; one run of 1,935 s, committed unread at 5e96be4ba, after one that stopped at its check and wrote nothing)

**THE VERDICT, IN BRIEF** (joint misses without the disc's appearance; with it in brackets): AS IT STANDS 9.27 (7.60), which is also the BEST ALLOWED. BEST OF ALL: OFFSET 1.5 RADIUS 1, 8.87 (8.35), RULED OUT by the measured synapses (rings off by 0.159). MEASURED 10.21 (8.67). None of the three taken through every test STANDS. **Nothing is adopted.**

**THE CHECKS HELD:** the screen of AS IT STANDS within 0.042 of Part 178 over 66 settings; read whole, the three layouts within 0.024 of their screens. All 18 layouts were admissible.

**1. NO LAYOUT ANSWERS A LARGE, SLOW DISC.** At 2.5 deg/s the fly is at 19 to 22 % over the last four readings. The model's last is between 0.4 and 3.4 % in all eighteen. The best of the last-third misses is 10.1, which is AS IT STANDS's own (10.1; two others equal it to a decimal).
- Moving the sub-fields out, widening them, or taking away all they subtract does not make a tail. Radius 1.5 is worse at every offset (13.9 to 14.8).
- So the first suspicion of Part 186, that a large disc's edge has left the sub-fields, is not enough to explain it: fields half as far out again, or half as wide again, go as silent. **Not tried:** both farther than that, or an input that is not motion's.

**2. THE MEASURED SYNAPSES ARE WORSE THAN THE DISCS HERE** (10.21 against 9.27), though they were better under the earlier detector (Part 162: 12.75 against 14.19). Whether they help depends on the detector, so neither is evidence about the cell.

**3. THE BEST OF ALL IS BETTER BY 0.40 AND IS NO LEAD.** It gains on the growths (7.10 against 8.90) and loses on the speeds (10.35 against 9.61), its silence and looms are lost, and the synapses rule it out.

**4. THE APPEARANCE FAILS EVERYWHERE.** At the best fits the discs that appear at 20 and 40 degrees give 13 to 42 and 4 to 39 % of the growing disc's peak; the fly gives 6.5 and 3.0. The rms miss is 16.3 to 29.3 where 1.0 fits and no answer at all is 4.0. With exponents of 0.25 to 0.4 the cell is nearly a switch, and a brief burst counts almost as much as a long one.

**CORRECTIONS.**
- **The GROWTHS words of Parts 174 to 186 were given without looking at the appearance.** Measured here for THREE MIXED 0.0001: 4.89 with it, 8.90 without. For the other detectors, first of all Part 176's THREE BEND (3.92, "the first fit that also stays fitted when the figure is shifted"), it is NOT measured, and those words are not to be relied on until it is.
- Part 182's target is not the model's walk but was read from the figure's growths; whether it is touched has not been looked at.

**EXPECTATIONS GRADED: 8 of 12 on the likely side.** Right: the best of all BETTER (65), RULED OUT (65), its SPEEDS do not FIT (30); the best allowed not BETTER (35); none STANDS (2), keeps SILENCE (10), keeps TIMING (10), and no APPEARANCE FITS (3). **Wrong:** its radius over 1 (75: it is 1, with the offset 1.5); the best allowed not AS IT STANDS (80; SUBTRACTION 0 lost by 0.01); MEASURED under AS IT STANDS (60); a subtraction moves the joint by more than 0.25 (35: 0.80 at 2, 2.01 at 4).

**WHAT FOLLOWS.** The appearance was a constraint and it had fallen out of the fit. Before another stage is tried, the detectors are to be fitted again with the appearance counted, from walks that need no new part (backlog `fly-lplc2-appearance`). It pulls the exponent up, where the growths and the speeds pull it down; if no exponent serves all three, a power on the cell's sum is the wrong form, whatever feeds it.

## Part 189. THE FITS OF PARTS 174 TO 186 WITH THE DISC'S APPEARANCE COUNTED, REGISTERED (2026-12-31; backlog `fly-lplc2-appearance`; before its code and before any walk)

**WHY.** Part 188: THREE MIXED 0.0001's fit of the partial growths is 4.89 with the calcium the disc's appearance leaves behind and 8.90 without, and that appearance is four to ten times the fly's. The other detectors have not been looked at.

**SEEN BEFORE:** every published fit of Parts 174, 176, 178 and 186; THREE MIXED 0.0001's appearance (8.0, 27.5, 31.2, 2.5 % against 3.60, 6.47, 3.02, 1.13) and that of 18 layouts under it. Read since: Part 182's target does not lean on this, its chosen arm having no answer to a standing disc at all. Nothing else.

**THE DETECTORS, eleven, each as published:** SHARP and EYE (Part 174); TM1, TM9 and THREE 0.01 on the control filters (Part 176); TM9 RAW, TM9 MIXED, THREE RAW 0.001, THREE MIXED 0.0001 (Part 178); THREE MIXED 0.01, THREE CDM 0.001 (Part 186). The cells as they stand. The growing disc, the four partial growths and the three slower speeds, the wait included, read every 5 ms (10 at 5 deg/s, 20 at 2.5) as Part 187 read them.

**THE THREE MISSES, all in per cent of the growing disc's peak:** GROWTHS (Part 155's) and SPEEDS (Part 173's) as published; APPEARING, the root-mean-square miss of the four peaks in the waits from the fly's four circles, through the arm's own stage (the bend on the readings, the store on the outputs).

**1. THE PUBLISHED FITS LOOKED AT AGAIN**, 31 of them (each detector's best PLAIN, BEND and TIRE; Part 186 ran no TIRE), at their own settings: APPEARING, and the growths' miss with the wait set to nought. A fit whose growths were 5.0 or less is **LEANED** if without the appearance they are over 5.0, else **HOLDS**.

**2. FITTED AGAIN** over Part 173's whole grid (9 exponents, 27 decays, the bend's and the store's constants), every detector and stage, by the root mean square of the three misses, each counted once. They are in the same unit, so no weights are chosen.

**3. DOES ANY SETTING SERVE ALL THREE?** GROWTHS 5.0, SPEEDS 7.5, APPEARING 1.0, the bars as they have always been. **THE PRICE:** the least joint miss (growths and speeds) over all settings, over those with APPEARING at 1.0 or less, and over those at 4.04 or less (no worse than a cell that does not answer an appearance at all). The exponent each of the three would choose alone is given for every detector.

**THE CHECKS (nothing is written unless all hold):** at every setting a published run holds with a joint miss under 15, the growths-and-speeds joint miss is within 0.25 of it. A detector that is off by more is walked again with every frame read and must then agree within 0.01; it is named. Every number finite.

**THE VERDICT:** `APPEARANCE: PUBLISHED FITS <n> LEANED, <m> HOLD; REFIT BEST <arm> <setting>: GROWTHS <..>, SPEEDS <..>, APPEARING <..>; ALL THREE <SERVED by n settings | NOT SERVED>; PRICE <any> ANY, <..> NO WORSE THAN NONE, <..> APPEARING HAD`.

**WHAT EACH OUTCOME WOULD MEAN.** SERVED: a cell to take through the other tests. NOT SERVED, and the price of having the appearance is high: a power on the cell's sum, with or without a bend or a store after it, is the wrong form for these detectors; the next stage tried must tell a brief burst from a lasting drive (a slow rise, or a detector that answers a flash less). NOT SERVED but the price is small: the false answer was a convenience, not a need, and the trouble lies in the growths and speeds as before. **No looms and no silent patterns are walked:** nothing can STAND on this round alone.

**EXPECTATIONS.** ALL THREE SERVED 2 %. Every published fit at 5.0 or less LEANED 80 %; Part 176's THREE BEND (3.92) goes over 7 without 70 %. The best refit is one of the THREEs 65 %; its exponent is over 0.3 70 %; its joint is under 10 50 %; its stage is not PLAIN 60 %. Some setting has APPEARING at 1.0 or less 60 %; the least joint among them is over 12, or there is none, 75 %. The least joint at 4.04 or less is under 10 35 %. Without its appearance SHARP's growths lose less than THREE's (BEND) 60 %. No detector has to be walked again whole 75 %.

**The code, after this is committed:** `brain/lplc2Appearance.mjs`, `brain/lplc2Appearance-selfcheck.mjs`, `tools/ship/takeLplc2Appearance.mjs [--write | --read]`, which writes `brain/lplc2AppearanceRun.json` once.

## Part 190. EVERY FIT OF THE GROWTHS LEANED ON THE APPEARANCE, AND WITH IT COUNTED THE PLAIN DETECTOR IS THE BEST AGAIN: PART 189's RESULT (2026-12-31; one run of 1,128 s, committed unread at ad8f32213)

**THE VERDICT, IN BRIEF:** PUBLISHED FITS **8 LEANED, 0 HOLD**; REFIT BEST **SHARP BEND** (p 0.4, decay 1.7 s, K 100): GROWTHS 5.34, SPEEDS 11.12, APPEARING 4.04; ALL THREE **NOT SERVED** by any of 77,517 settings; PRICE 7.57 ANY, 8.72 NO WORSE THAN NONE, and NO SETTING has the appearance. **Nothing is adopted.**

**THE CHECKS HELD:** no published joint miss is off by more than 0.107, and none had to be walked again whole. TM9 RAW has no published setting under 15, so for it that check was empty; its three published fits came back within the same 0.25, and the gate has its walk bit for bit.

| fit called FITS or near it | growths, published | without the appearance | the appearance (fly 3.6, 6.5, 3.0, 1.1) |
|---|---|---|---|
| THREE 0.01 BEND (Part 176's best) | 3.92 | **7.02** | 9.1, 30.9, 36.6, 4.3 |
| THREE MIXED 0.0001 BEND (Part 178's) | 4.73 | **8.54** | 8.5, 28.8, 32.6, 2.6 |
| THREE MIXED 0.01 BEND (Part 186's) | 4.77 | **8.56** | 8.7, 30.6, 37.2, 5.6 |
| SHARP BEND (Part 174's) | 5.35 | 5.34 | 0, 0, 0, 0 |

The other five that leaned are the same three detectors without a stage or with the store: 7.34 to 8.93 without the appearance.

**1. THE THREE-ARMED DETECTORS' LEAD IS GONE.** Every one of them answers a disc that only appears, by 20 to 60 % of the growing disc at 20 and 40 degrees, and no exponent, decay, bend or store on the grid brings any of them down to a cell that does not answer at all (4.04): the least is 4.55, for THREE RAW at the exponent 3. The two-armed ones without Tm9 (SHARP, EYE, TM1) answer nothing or next to it; Tm9's two-armed ones answer at 5 and 20 degrees only.
- By the three misses together: SHARP 7.49, EYE 8.54, TM1 8.65, TM9 9.60, TM9 MIXED 9.97; the best three-armed one 10.37 (THREE CDM 0.001), the rest 11.89 to 17.45.
- **So "BETTER than Part 174's 8.69" in Parts 176 and 178, and what Part 186 was measured against, were bought with the appearance.** Without that help the detector the engine has always had is not beaten.

**2. NO DETECTOR HAS THE FLY'S SMALL ANSWER.** The least miss on the four circles anywhere is 1.86 (TM9 MIXED), where 1.0 fits. The fly's cells answer weakly at every size; the models answer strongly or not at all.

**3. WHAT IS LEFT IS THE SPEEDS.** SHARP BEND's growths are 0.34 over the bar and owe nothing to the appearance. Its speeds miss by 11.12 where 7.5 fits.

**NOT TOUCHED BY THIS:** Parts 182 and 184 compare each detector's own size and speed curves from the growth's start on, so the appearance is not in them.

**EXPECTATIONS GRADED: 8 of 11 on the likely side** (one more was set at 50 %: the best refit's joint under 10, yes, 8.72). Right: not SERVED (2); all LEANED (80); THREE BEND over 7 (70; 7.02, barely); the best exponent over 0.3 (70); its stage not PLAIN (60); no setting with the appearance under a joint of 12 (75; there is none at all); SHARP's growths lose less (60; 0.01); none walked whole (75). **Wrong:** the best refit a THREE (65); some setting has the appearance (60); the price of being no worse than none is 10 or more (65; 8.72).

**WHAT FOLLOWS.** Three arms is the arrangement Arenz's authors favoured for T5, so its answer to a disc that only appears is either real in T5 and taken away before LPLC2, or false. T5's answers to flashes are published. The next round looks one detector at a time (backlog `fly-lplc2-flash`), before any further fit.

## Part 191. IS THE THREE-ARMED DETECTOR'S FLASH T5's OWN? REGISTERED (2026-12-31, before any code; backlog `fly-lplc2-flash`)

**THE QUESTION.** Part 190: every three-armed detector answers a disc that only appears by 20 to 60 % of the growing disc, the fly's LPLC2 by 1 to 6 %. Is that answer already too large in one detector beside one T5 cell, or does T5 give it too and something later take it away?

**THE FLY'S SIDE.** Gruntman, Romani and Reiser 2019 (eLife 8:e50706), the recordings behind their Figure 4 (FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0; kept outside the tree, the 17 files the same bytes as December's): membrane voltage of 17 T5 cells to a dark bar flashed at one place and stepping across. Wienecke, Leong and Clandinin 2018 (Neuron, PMC6107374) saw the same shape by voltage imaging. In both, a dark bar depolarizes on the side motion in the preferred direction comes from and hyperpolarizes on the other. **Neither gives calcium to a flash, so this round compares voltage.**

**SEEN BEFORE THIS WAS WRITTEN:** December's ratios of peaks for every cell and condition (`brain/gruntman2019T5.json`: 0.934 at 9 degrees and 160 ms, cells 0.84 to 1.29; 0.80 at 40 ms, cells 0.31 to 0.96); the stimulus lists and sampling times of the files; both papers' words. **Not seen:** any area, any trace, any detector on a flashed bar but December's SHARP, which gives 0 because its two halves cancel. So the PEAK reading's fly side is known and the other two are not.

**THE STIMULI, both sides:** a dark bar 9 by 20.25 degrees on mid-grey, shown 160 ms (the reading) and 40 ms (reported) at one place, or in steps of 2.25 degrees at the same time a step in the preferred direction (the model's: 13 steps). The model's T5 is one pixel of the map at the middle row, preferring +x, the dark path only, its positive part; one flash's row of pixels is every position of the bar. 1 ms steps, half a second of grey first.

**THREE NUMBERS, the same rule on both sides.** Of an answer only what lies above a tenth of the moving bar's own peak counts, from the bar's appearance to 300 ms after it is gone.
1. **PEAK:** the flash's largest peak over positions, over the moving bar's peak.
2. **AREA:** the area under the flash's answer at that same position, over the moving bar's.
3. **POOL:** the areas of the flash's answers added over all positions, times the 2.25 degrees between them, over the moving bar's area: how many degrees' worth of T5 cells answer the flash as they answer a bar passing. This is what a cell that adds up many T5s has to deal with. Only cells with ten or more positions a pixel apart; fewer than 8 of them: the reading is not given.

**THE DETECTORS:** ten of Part 189's eleven, with its constants. EYE is left out: it does not keep its dark path apart from its bright one, and it gave no appearance in Part 190.

**THE VERDICT, for each detector, at 160 ms:** a number is AS T5 inside the smallest and largest of the cells', else TOO LARGE or TOO SMALL. **T5'S OWN** if all three are AS T5; **TOO LARGE** if any is; else **TOO SMALL**. SIDE is said beside it: whether the flash's positive answers lie, by their centre, on the side motion comes from. For the round, over the five THREEs: **THE FLASH IS T5'S** if one or more is T5'S OWN; **THE DETECTOR'S FAULT** if all five are TOO LARGE; else **MIXED**.

**REPORTED:** each at 40 ms; POOL with every answer squared and cubed first, on both sides (T5's calcium is more selective than its voltage, so its output rises faster than its voltage; a power is the simplest guess at that); the three-armed ones with the Tm9 division taken off, and with the Tm2 gate taken off.

**WHAT EACH WOULD MEAN.** T5'S: keep the three arms, and look for what LPLC2 does with T5's flash. THE DETECTOR'S FAULT: the arrangement or its constant is wrong for a flash, the THREEs are put down, and the work goes back to SHARP and its speeds. MIXED: the ones that are not too large go on.

**CHECKS:** December's ten ratios of peaks at 9 degrees come back to 0.0001 from the new reader; a mirrored bar gives the mirrored map; SHARP's flash is 0.

**EXPECTATIONS:** at least one THREE is T5'S OWN 25 %; all five TOO LARGE 45 %; every THREE's SIDE is where motion comes from 85 %; PEAK over 1.29 for THREE MIXED 0.0001 65 %; the fly's POOL median is between 5 and 20 degrees 65 %; the TM9s are TOO SMALL or T5'S OWN, not TOO LARGE 55 %; TM1 TOO SMALL 80 %; taking the division off brings POOL down for every THREE 60 %; squaring lowers the fly's POOL by less than half 70 %.

## Part 192. T5 DOES ANSWER A FLASH; THE THREE-ARMED DETECTORS OVERDO IT AND THE OTHERS HARDLY DO IT: PART 191's RESULT (2026-12-31; one run of 40 walks, committed unread at 627ef2284)

**THE VERDICT: MIXED.** Four of the five THREEs are TOO LARGE, THREE RAW is TOO SMALL, and none of the ten detectors is T5'S OWN. **Nothing is adopted.** The first try stopped at the mirror check, which allowed SHARP its half pixel and not the other two-armed detectors; the check was mended, and nothing had been written or read.

**A dark bar of 9 degrees for 160 ms, over the same bar stepping past** (the fly: smallest, middle and largest cell; 14 cells, 10 for the pool):

| | peak | area | pool, degrees | pool after squaring |
|---|---|---|---|---|
| **T5** | 0.84, **0.93**, 1.29 | 0.17, **0.24**, 0.38 | 2.7, **3.6**, 5.6 | 1.9, **3.0**, 7.0 |
| THREE 0.01 | 2.48 | 1.38 | 4.5 | 9.9 |
| THREE MIXED 0.0001 | 2.48 | 1.19 | 3.3 | 8.3 |
| THREE MIXED 0.01 | 2.48 | 1.19 | 5.1 | 12.4 |
| THREE CDM 0.001 | 11.97 | 6.99 | 24.0 | 267 |
| THREE RAW 0.001 | 0.67 | 0.27 | 0.7 | 0.3 |
| TM9 | 0.18 | 0.07 | 0.2 | 0.1 |
| TM1, TM9 RAW, TM9 MIXED, SHARP | 0.05 or less | 0 | 0 | 0 |

**1. T5'S FLASH IS REAL, AND THE THREES HAVE ITS SHAPE BUT NOT ITS SIZE.** All of them answer on the side motion comes from, as both papers' cells do. At the best place they are 2.7 times too strong and last too long (5 times the area). At 40 ms three of them have the peak and the area right and the pool too small, so the fault is in the time as much as in the size.

**2. THE TWO-ARMED DETECTORS ARE WRONG THE OTHER WAY.** SHARP, the best under LPLC2 in Part 190, does not answer a flash at all where T5 answers it as strongly as a passing bar. Its silence to a disc that only appears is not T5's behaviour.

**3. ADDED UP OVER A FIELD THE THREES ARE ABOUT RIGHT.** Three of them have the pool inside the cells' own range. So a cell that simply added up T5's voltage would get about the flash from the fly's T5 that it gets from the model's, and LPLC2's small answer to a disc appearing is then not explained by the detector alone: something after T5's voltage takes most of it away. The model's cell does the opposite: its power on the sum (0.3 to 0.4 in the fits) lifts a small answer towards a large one. **Limits:** voltage and not calcium; a bar for 160 ms and not a disc for 2 s; the pool leaves out what falls below a tenth of the peak.

**4. THE GATE IS WHAT OVERDOES IT, NOT THE DIVISION (reported, read after the fact).** Without the division the pool goes up in every THREE. Without the Tm2 gate the peak falls to 1.58, the area to about 0.47, the pool stays at 3.0 to 3.5 and its square comes to 4.6 to 5.1, inside the cells' range. Still too large by the peak and the area, and the nearest there is.

**EXPECTATIONS GRADED: 7 of 9 on the likely side.** Right: none T5'S OWN (25); not all five TOO LARGE (45); every THREE on the leading side (85); THREE MIXED 0.0001's peak over 1.29 (65); the TM9s not TOO LARGE (55); TM1 TOO SMALL (80); squaring takes less than half off the fly's pool (70; 3.6 to 3.0). **Wrong:** the fly's pool between 5 and 20 degrees (65; 3.6); the division's removal bringing the pool down (60; it goes up).

**WHAT FOLLOWS.** By the registration the THREEs that are not too large go on, and that is THREE RAW alone, which fitted worst in Part 190. The better road is the one these recordings open: they hold bars of three widths at up to four step times, both ways. The detector can be settled on T5's own recordings, with no LPLC2 in it (backlog `fly-t5-own-detector`).

## Part 193. A DETECTOR SETTLED ON T5's OWN RECORDINGS, REGISTERED (2026-12-31, before any code; backlog `fly-t5-own-detector`)

**THE QUESTION.** Part 192: no detector the project has answers a flash as T5 does. Does any arrangement of the measured input cells give T5's own answers to bars that flash and pass, with no LPLC2 in the fit?

**THE FLY'S NUMBERS.** The recordings of Part 191 (Gruntman et al. 2019; the 14 cells that have the 9 degree bar passing at 160 ms a step). Each number is a cell's largest voltage in one condition over its largest to that 9 degree bar in the preferred direction (the REFERENCE); then the middle cell, and the spread (standard deviation over the cells). AREA and POOL are Part 191's.
- **THE FIT, fifteen numbers:** passing in the preferred direction, 2.25 degrees at 40 and 160 ms, 9 degrees at 40; in the null direction, both widths at both times; flashed, both widths at both times (the best place); AREA and POOL of the 9 degree flash at both times.
- **HELD OUT, twelve numbers:** everything 4.5 degrees wide (both directions at 40, 80 and 160 ms; flashed at 40 and 160), and 2.25 and 9 degrees at 80 ms in both directions.

**SEEN BEFORE THIS WAS WRITTEN:** the flash over the passing bar at the same width and time for every cell (December), so two parts of several numbers but not their size beside the REFERENCE; AREA and POOL; which cells have which stimuli. **Not seen:** any answer in the null direction, anything at 80 ms, how the answers change with width or speed.

**THE DETECTOR, one form.** T5's voltage is close to a sum and saturates (both papers), where every detector so far multiplies. So: an excitation from the side motion comes from and one from the middle, an inhibition from the far side, on one membrane:
`V = (a X(-5) + m Y(0) - r i Z(+5)) / (1 + a X(-5) + m Y(0) + i Z(+5))`,
the distances in degrees as in Part 175's detectors, X, Y and Z the dark path of measured input cells (Arenz et al. 2017), every weight 0 or more. X is Tm1 or Tm9; Y is Tm1, Tm2 or Tm4; Z is Tm1 or Tm9; the filters are control, raw, or raw for Tm9 alone (mixed): **36 arrangements**, four free numbers each. No other time constant, and no opposite detector taken off: that comes after T5.

**THE SEARCH.** a, m and i each over 0, 0.1, 0.3, 1, 3, 10, 30, r over 0, 0.1, 0.25, 0.5, 1; then from each arrangement's best, one number at a time by a factor of 1.25 (r by 0.05) until nothing gets better. The score is the root mean square of (model less middle cell) over the spread.

**THE WORDS.**
- **FITS:** the score on the fifteen is 1.0 or less. **PREDICTS:** ten or more of the twelve held-out numbers lie between the smallest and the largest cell.
- **EDGES:** Arenz's own moving edges, 3 to 300 degrees/s, on the winner's positive part through the indicator's 0.35 s: AS MEASURED at a miss of 10 or less (Part 175's bar); with the output squared, reported.
- **T5'S OWN DETECTOR** if all three hold; **T5'S VOLTAGE ONLY** if the first two do; else **NOT T5'S**, naming what failed. Arrangements within a tenth of the winner's score are named beside it: if they differ in X, Y or Z the cells are **NOT SETTLED**, whatever the word.

**REPORTED:** the ten detectors of Part 191 and the THREEs without their gate, scored on the same numbers as they stand; the winner with each of its three parts taken off; how far the winner's score rises with each number moved by its step.

**WHAT EACH WOULD MEAN.** T5'S OWN: it goes under LPLC2 next. VOLTAGE ONLY: the step from T5's voltage to its output is what is missing, and Arenz's edges are there to settle it. NOT T5'S: the measured filters or the three places are not enough, and the held-out conditions say where.

**CHECKS:** the flash's numbers over the same passing bar's come back to December's; a detector scored through this round's reader gives Part 191's AREA and POOL to 1 % (the sampling is 5 ms here, as in the recordings, where it was 1); no weight ends on the edge of what the search can reach without being named.

**EXPECTATIONS:** FITS 65 %; PREDICTS, given that it fits, 60 %; EDGES as measured 25 %; T5'S OWN 12 %; the inhibition is needed (the score without it at least a quarter higher) 75 %; the winner's X is Tm9 60 %; its filters are not the control ones 55 %; the cells NOT SETTLED 70 %; the best of the old detectors scores over 3 70 %.

**AMENDMENT TO PART 193 (2026-12-31, before the round has run; no number of the fly's file and no score of a detector has been read).** Tried on made-up targets, the registered search stopped 0.05 to 0.18 above a score of nought on six arrangements of six, because i and r make up for one another. So: it starts from each arrangement's three best grid settings, moves one or two numbers at a time, and when nothing gets better it halves the step (the factor's square root, half of 0.05) and goes on, five times over. The step of the reported "one step of one number" stays 1.25 and 0.05. Nothing else changes.

**SECOND AMENDMENT TO PART 193 (2026-12-31).** The run stopped at its second check with nothing searched, written or read: sampled every 5 ms, the older detectors' AREA and POOL are up to 3.7 % from Part 191's, where the check asked for 1 %. Sampled every 1 ms they are Part 191's to the last digit shown, so the reader is right and the 1 % was a wrong guess at what the sampling costs. The check is now two: at 1 ms within a millionth, at 5 ms within 5 %. Only those differences were seen, for detectors whose numbers Part 192 had already given.

**A LIMIT ADDED (2026-12-31).** The run was stopped by its time limit after nine minutes, with nothing written or read: the search crept along flat valleys for gains of a billionth. "Until nothing gets better" now means better by 0.0001 of score or more.

**THAT LIMIT TAKEN OUT AGAIN (2026-12-31).** The reason given for it was wrong. A search takes under a second with it or without it. What hung, twice, was the command: it cleared every listener of a worker between two batches, Node's own among them, and the worker never answered again. Mended there; the search is the first amendment's. Still nothing written or read.

## Part 194. A DETECTOR THAT ANSWERS AS T5's VOLTAGE DOES: PART 193's RESULT (2026-12-31; one run of 46 s, committed unread at d74ac1b83)

**THE VERDICT: T5'S VOLTAGE ONLY.** FITS 0.49 (1.0 or less); PREDICTS 10 of 12 (10 needed, so just); EDGES NOT AS MEASURED, 14.6 (10 or less). The cells are NOT SETTLED. **Not adopted anywhere yet:** no LPLC2 has been put on it.

**THE WINNER:** Tm9 on the side motion comes from, Tm2 in the middle, an inhibition with Tm9's signal on the far side; Tm9 with its slow, uncorrected filter. a 1.93, m 1.93, i 4.89, r 0.30.

| over the reference | model | T5: middle (smallest to largest cell) |
|---|---|---|
| passing, preferred, 2.25 degrees, 40 / 160 ms | 0.50 / 0.54 | 0.50 (0.28 to 0.97) / 0.56 (0.22 to 0.80) |
| passing, null, 9 degrees, 40 / 160 ms | 0.38 / 0.58 | 0.37 (0.17 to 0.81) / 0.55 (0.24 to 0.77) |
| flashed, 9 degrees, 40 / 160 ms | 0.87 / 0.87 | 0.81 (0.49 to 1.17) / 0.93 (0.84 to 1.29) |
| AREA of that flash | 0.23 / 0.25 | 0.29 / 0.24 |
| POOL of that flash, degrees | 3.8 / 3.6 | 4.0 / 3.6 |

**HELD OUT, the two that are out:** 4.5 degrees passing at 80 ms, 0.749 where the smallest cell is 0.750; the same bar flashed for 160 ms, 0.69 where the smallest is 0.74.

**1. THE FORM WAS THE FAULT.** The older detectors, which multiply, score 2.6 (THREE RAW) to 38 and have none to four of the twelve held-out numbers; taking the THREEs' gate off brings the best to 1.9. A membrane that adds two excitations and lets an inhibition shunt them has them all to half a cell's spread, with filters that were measured elsewhere and four free numbers.

**2. EVERY PART IS NEEDED.** Refitted without the leading arm the score is 1.64, without the middle 1.09, without the inhibition 1.04.

**3. WHICH CELLS IS HALF SETTLED.** The far side is Tm9's signal in the best nine arrangements. The middle is not told apart: Tm2 0.49, Tm4 0.52, Tm1 0.54 (just outside the tenth). The best nine all use the slow filter for Tm9, and none of the best thirteen is all control. i and r trade with one another (0.49 to 0.58 for a step of either), so neither means much alone.

**4. THE EDGES WANT A STEEPER OUTPUT (reported, not a pass).** The voltage alone answers fast edges too well: 40, 30 and 24 % at 60, 120 and 300 degrees/s where T5's calcium has 16, 8 and 4. Squared it misses by **8.57, inside the bar of 10**. The bar is about calcium and the fit about voltage, and Wienecke et al. (2018) found T5's calcium more than twice as selective as its voltage, so a step of that kind is expected; the exponent 2 was only the one tried.

**5. WHERE IT IS STILL WRONG.** Its flash is as large at 40 ms as at 160 at every width, where T5's grows by 0.1 to 0.3: something slow is missing on the voltage's way up. In the null direction at 80 ms it is low at every width (0.24, 0.15 and 0.32 for 0.43, 0.27 and 0.42).

**LIMITS.** The cells differ a great deal, so "inside the cells' range" is a kind test, and ten of twelve is exactly the bar. One laboratory's cells at the resting state, one bar height, dark bars only; the light path is not touched.

**ON THE WAY** the round was amended three times before it was read (a better search; a check that asked 1 % of a coarser sampling; a limit put in for a wrong reason and taken out), each written above. The hang behind the third was the command's workers.

**EXPECTATIONS GRADED: 8 of 9 on the likely side.** Right: FITS (65); PREDICTS (60); EDGES not as measured (25); not T5'S OWN (12); the inhibition needed (75; twice the score without it); X is Tm9 (60); not the control filters (55); cells not settled (70). **Wrong:** the best older detector over 3 (70; 2.6).

**WHAT FOLLOWS.** It goes under LPLC2, with its output squared as Arenz's edges ask, and nothing of T5 refitted (backlog `fly-lplc2-on-t5`).

## Part 195. LPLC2 ON A DETECTOR THAT ANSWERS AS T5 DOES, REGISTERED (2026-12-31; backlog `fly-lplc2-on-t5`; before its code and before any walk)

**WHY.** Every LPLC2 fit so far stood on a detector that is not T5's. Part 194's membrane answers bars as T5's voltage does, and squared it has Arenz's edges. This asks what the same LPLC2 cells do on it.

**SEEN BEFORE:** Parts 190 to 194 as written. No disc of any kind has been shown to this detector.

**THE DETECTOR.** Part 194's membrane, its numbers taken from brain/t5VoltageRun.json and not refitted, once for each of the four directions: an excitation 5 degrees on the side the motion comes from, one in the middle, a shunting inhibition 5 degrees on the far side; negative voltages nought; then the power. The map LPLC2's cells read is rightward less leftward, and downward less upward, as every earlier detector gave it. **The bright path** has the same membrane on the bright signals, as every earlier detector had: T4's own is not measured here, so the answers to bright edges are a borrowed guess.

**SIX, the first three CANDIDATES, the others only reported:** T5 TM2 (Tm9, Tm2, Tm9), T5 TM4, T5 TM1 (Tm4 and Tm1 in the middle), all three with Tm9's slow filter and the output squared; then T5 TM2 with the voltage itself (POWER 1), with its cube (POWER 3), and squared with the dark path alone (DARK).

**THE CELLS** as they stand (83), and Parts 173 and 189's grid: 9 exponents, 27 decays, PLAIN and BEND. (The store is left out: it fitted worst in Part 180 and won nothing in Part 190.) Each arm at its least root mean square of the three misses, GROWTHS, SPEEDS and APPEARING, the appearance counted from the start.

**THE TESTS of each arm at that setting, bars as they have always been:** GROWTHS 5.0 at the three timings; SPEEDS 7.5; **APPEARING 1.0**; FAST PEAKS 10; WHOLE 7.5; SILENCE; TIMING. It STANDS if it passes all seven. BETTER if its three misses together are under SHARP's 7.49 (Part 190) by 0.25 or more.

**ALSO REPORTED:** the growths' miss without the appearance; what the cells' summed drive does while a disc stands: its largest value in the first half second and its value at the end of the two seconds, over its largest during the growing disc; and each detector's own size and speed curves beside Part 182's target (SIZE 10, SPEED 1.5).

**HOW IT IS READ.** Centred discs every 5 ms (10 at 5 degrees/s, 20 at 2.5; every ms at 50 and more), the looms every ms.

**THE CHECKS (nothing is written unless all hold):** THREE MIXED 0.01 walks along through the same code: its joint misses within 0.25 of Part 186's at every setting under 15, its loom peaks within a ms of Part 186's at Part 186's own setting; the dark rightward map equals `layer193`'s on an edge, bit for bit; every setting there, every number finite; every cell answers the growing disc.

**THE VERDICT:** `ON T5: BEST <arm> <setting>: GROWTHS <..> <word>, SPEEDS <..> <word>, APPEARING <..> <FITS | DOES NOT FIT>, FAST PEAKS <word>, WHOLE <word>, SILENCE <word>, TIMING <word>: <STANDS | DOES NOT STAND>, <BETTER | NOT BETTER> than 7.49 (<..>)`, the best being the candidates' least. If the other two candidates' words on STANDS and BETTER differ, `MIDDLE CELL MATTERS`, else `WHICHEVER THE MIDDLE CELL`.

**WHAT EACH OUTCOME WOULD MEAN.** STANDS: a cell to propose for the engine. BETTER only: keep this detector and work on the cell. NOT BETTER, with the drive still high at the end of a standing disc: Tm9's slow signal never lets go, T5's own recordings (flashes of 160 ms at most) cannot say whether T5's does, and something must; the next round looks for a long flash. NOT BETTER with a drive that dies: the fault is the cell's own.

**WORKED OUT, NOT SEEN:** Tm9 has no high-pass filter, so inside the edge of a disc that stands the leading arm stays on where the opposite direction is shunted. The drive should therefore last, and point outward.

**EXPECTATIONS.** STANDS 2 %. BETTER 25 %. APPEARING at 1.0 or less for any of the six 5 %; the best candidate's over 4.04 (worse than no answer at all) 80 %. The drive at the end of a standing 20 degree disc is over a tenth of the growing disc's largest 75 %. SPEEDS 7.5 or less 15 %; under SHARP's 11.12 60 %. GROWTHS without the appearance over 5 80 %. TIMING LOST 75 %. SILENCE LOST 70 %. SIZE or SPEED right against the target for one of the three 35 %. WHICHEVER THE MIDDLE CELL 85 %. The best arm is BEND 65 %.

**The code, after this is committed:** `brain/lplc2OnT5.mjs`, `brain/lplc2OnT5-selfcheck.mjs`, `tools/ship/takeLplc2OnT5.mjs [--write | --read]`, which writes `brain/lplc2OnT5Run.json` once.

## Part 196. IT DOES WORSE THAN EVERY DETECTOR BEFORE IT, BECAUSE IT DOES NOT LET GO OF A DISC THAT STANDS: PART 195's RESULT (2026-12-31; one run of 433 s, committed unread at 7f87a37e2)

**THE VERDICT, IN BRIEF:** BEST **T5 TM1 PLAIN** (p 3, the end of the grid; decay 1 s): GROWTHS 15.56, SPEEDS 25.93, APPEARING 16.27, none fits; FAST PEAKS and WHOLE NOT FORETOLD, SILENCE and TIMING LOST: **DOES NOT STAND, NOT BETTER** (19.83 against 7.49); WHICHEVER THE MIDDLE CELL. Nothing is adopted. The eleven older detectors' bests ran from 7.49 to 17.45, so this is the worst yet.

**THE CHECKS HELD:** THREE MIXED 0.01 is within 0.055 of Part 186's joint misses over 672 settings and on its loom peaks; the maps are `layer193`'s.

| at each detector's best | growths | speeds | appearing | together |
|---|---|---|---|---|
| T5, Tm1 in the middle, squared | 15.6 | 25.9 | 16.3 | **19.8** |
| T5, Tm4 | 16.7 | 27.5 | 19.2 | 21.7 |
| T5, Tm2 (Part 194's winner) | 24.0 | 31.8 | 31.2 | 29.2 |
| that, the voltage itself / its cube / dark path only | 20.1 / 31.7 / 28.8 | 27.7 / 30.8 / 32.5 | 23.9 / 38.9 / 36.2 | 24.1 / 34.0 / 32.7 |
| SHARP (Part 190) | 5.3 | 11.1 | 4.0 | 7.5 |

**1. THE DRIVE OF A DISC THAT STANDS DOES NOT DIE; IT GROWS.** Over the growing disc's largest, Tm2's form: at 20 degrees 40 % in the first half second and **59 % two seconds on**; at 40 degrees 55 and **76 %**; at 5 and 60 degrees 2 to 4 %. The other two middle cells end at 45 to 48 and 59 to 64 %. This was worked out before the run: Tm9's measured filter has no high-pass, so inside a standing edge the leading arm stays on, pointing outward, and the opposite direction is shunted. The fits run to the grid's highest power to push it down.

**2. IT SPOILS THE SPEEDS THE SAME WAY.** A drive that lasts gives a slow edge more: the detector's speed curve is off by a factor of 5.0 to 5.4 where 1.5 is right, and its size curve by 36 where 10 is. At 2.5 degrees/s the cell peaks at 98 to 124 % of its 10 degrees/s answer, where the fly has 86.

**3. WHAT IT DOES GET.** The Giant Fiber's peaks: Tm2's form is 3.0 ms off the fly's four looms, where 4.26 is what the engine has without the change, and 2.0 ms with the dark path alone. A loom never stands still.

**WHAT PART 194 COULD NOT SEE.** T5 was fitted and tested on bars of at most 160 ms. A detector that holds on for seconds and one that lets go in a second look alike there. **So Part 194's detector is T5's for brief things only**, and nothing here says whether T5 itself lets go.

**LIMITS.** The bright path borrows the dark one's form; leaving it out changes nothing that matters. The squared output is Arenz's edges' asking, tried at 1 and 3 too. Tm9's filter is as imaged through a calcium indicator (0.46 s), one paper's.

**EXPECTATIONS GRADED: 11 of 13 on the likely side.** Right: not STANDS (2); not BETTER (25); APPEARING fits for none (5); the best candidate's over 4.04 (80); the drive at 20 degrees over a tenth (75); SPEEDS over 7.5 (15); GROWTHS over 5 without the appearance (80); TIMING LOST for the best (75); SILENCE LOST (70); neither SIZE nor SPEED right (35); WHICHEVER (85). **Wrong:** SPEEDS under SHARP's 11.12 (60); the best arm BEND (65).

**WHAT FOLLOWS.** Whether T5 lets go. The recordings Part 194 used hold what it left out, for lasting stimuli: moving and standing gratings in eleven of the cells each, two-bar stimuli up to 480 ms in one cell and 320 in two more, one cell's flash of 320 ms, and what every voltage does after its bar has gone. None of it has been read (backlog `fly-t5-lets-go`).

## Part 197. DOES T5 LET GO, AND WOULD THAT BE ENOUGH? REGISTERED (2026-12-31; backlog `fly-t5-lets-go`; before its code)

**WHY.** Part 196: under LPLC2 Part 194's detector fails because Tm9, which has no high-pass in Arenz's table, holds on to a disc that stands.

**WHAT WAS LOOKED AT BEFORE REGISTERING.** (a) Gruntman's gratings are as brief as the bars (40 and 160 ms), so they cannot say. Timings only, no voltage read. The longest single bar is 320 ms, in cell 17 alone. (b) Kohn et al. (Curr Biol 2021, 31:5249) patched the four input cells and showed them 10 s flashes: "their responses return to baseline during the course of the stimulation", Tm9 too, against its being low-pass under a calcium indicator. No time constant is given. The traces are Figure 2.4B of Kohn's thesis (Columbia 2021, 10.7916/d8-ajp7-w789), and **that figure has been seen**: Tm9 peaks at some 9 mV within half a second, is at about half after 1.5 to 2 s and at nought after about 5. The figure stays out of the repository; only fitted numbers go in.

**1. THE DECAY.** The dark OFF traces (saline) of Tm1, Tm2, Tm4 and Tm9 are read off the figure, one reading a pixel column, and each fitted with A(exp(-t/T) - exp(-t/L)) from 0.1 to 6 s, all three numbers free. **T of Tm9 is MEASURED**: it becomes the high-pass of Tm9's raw filter, whose spread and low-pass (0.462 s) stay Arenz's. The others' T are only reported.

**2. WHAT T5'S OWN RECORDINGS ALLOW.** HOLD: at the place of the largest peak, a flashed bar's voltage meaned over the last 20 ms it is on, over that peak: 9 degrees for 160 ms in the fourteen cells, and the 320 ms flash of cell 17 at its widest bar. The detector's own HOLD beside it for no high-pass, MEASURED, 1, 0.5 and 0.25 s; and its score on Part 193's fifteen numbers (FITS 1.0) and twelve held out (10), nothing refitted. A T is ALLOWED if it FITS, has ten of the twelve, and its two HOLDs are inside the cells' range (for the single cell, within 0.2).

**3. LPLC2 ON IT**, by Part 195's command, cells, grid, tests, bars and checks. CANDIDATES: Tm2, Tm4 and Tm1 in the middle, squared, Tm9 with MEASURED. Only reported, to ask how fast it would have to be: Tm2 with Tm9's high-pass at 1, 0.5 and 0.25 s.

**THE VERDICT:** `LETS GO: Tm9 T <..> s; ALLOWED <which>; ` then Part 195's words for the best candidate, against 7.49; then `; FASTER: 1 s <..>, 0.5 s <..>, 0.25 s <..>` (each one's three misses together), and `ENOUGH AT <the slowest of the four at which it is BETTER> | NOT ENOUGH AT ANY`.

**WHAT EACH OUTCOME WOULD MEAN.** MEASURED is BETTER: Part 195's fault was Tm9's filter; go on with this detector. NOT, but a faster one that T5 ALLOWS is: look for what makes T5 or LPLC2 let go sooner. NOT ENOUGH AT ANY: letting go is not what is missing (or not alone); LPLC2 itself must treat what appears and what moves unlike, and the detector is not the place to look.

**EXPECTATIONS.** T of Tm9 between 1.5 and 3 s 85 % (the figure was seen). MEASURED is ALLOWED 70 %; 0.25 s ALLOWED 25 %. T5's middle HOLD at 160 ms over 0.7 70 %. The best candidate with MEASURED: under Part 196's 19.83 by 0.25 80 %; BETTER than 7.49 4 %; STANDS 1 %; its drive at the end of a standing 20 degree disc under a third of the growing disc's largest 60 %; APPEARING at 4.04 or less 8 %. The three misses fall at every step from MEASURED to 0.25 s 65 %. Something is BETTER at some T 20 %.

**The code, after this is committed:** `tools/kohn2021Tm10s.py` (writes `brain/kohn2021Tm10s.json`), `tools/gruntman2019T5Hold.py` (writes `brain/gruntman2019T5Hold.json`), `brain/t5LetsGo.mjs` with its gate, and `tools/ship/takeLplc2OnT5.mjs --round 197` (its `--write` once, to `brain/t5LetsGoRun.json`).

## Part 198. RESULT: IT LETS GO, IN ABOUT TWO SECONDS, AND THAT IS NOT ENOUGH (2026-12-31; Part 197 run once, 458 s)

`LETS GO: Tm9 T 1.73 s; ALLOWED NONE; BEST T5 TM1 MEASURED BEND p 2, decay 2.9 s, K 1780: GROWTHS 11.16 DOES NOT FIT, SPEEDS 27.08 DO NOT FIT, APPEARING 18.45 DOES NOT FIT, FAST PEAKS NOT FORETOLD, WHOLE NOT FORETOLD, SILENCE KEPT, TIMING LOST: DOES NOT STAND, NOT BETTER than 7.49 (19.98); WHICHEVER THE MIDDLE CELL; FASTER: 1 s 21.85, 0.5 s 21.11, 0.25 s 19.59; NOT ENOUGH AT ANY`

**THE INPUT CELLS LET GO SLOWLY, ALL OF THEM.** Time constants off Kohn's figure: Tm9 1.73 s, Tm2 1.86, Tm1 1.38; half the peak is left after 2 s. Tm4 is faster and undershoots, which the fitted shape cannot do, so its 0.46 says nothing (21 % left at 2 s).

**THE STANDING DISC WAS A FAULT, NOT THE FAULT.** With Tm2 in the middle its drive after two seconds falls from 59 and 76 % (20 and 40 degrees) to 28 and 38 % at the measured speed and to nought at 0.25 s; the three misses together stay between 19.6 and 21.9 (Part 196: 19.83 for the best). Three things remain whatever Tm9 does: (a) the disc's appearing itself, 42 to 62 % and 59 to 106 % of the growing disc's largest in its first half second; (b) the growths fail even without the appearance (13.3 at best); (c) the speeds (19.3 at best): at 2.5 deg/s the model peaks at 25 to 46 %, the fly at 86.

**T5 ITSELF SAYS SOMETHING ELSE IS WRONG, AND THE OTHER WAY ROUND.** HOLD, the share of its peak left when a flashed bar goes: T5 0.93 (0.72 to 0.98) after 160 ms and 0.88 after 320 (one cell); Part 194's detector 0.67 and 0.44, whatever Tm9's high-pass, so NOT ALLOWED even as it was. **The detector lets go too SOON of a brief bar and, through Tm9, too late of a lasting one.** Part 193's fifteen numbers are peaks and areas and did not see it. The cause is at hand (looked at after the run): under a 320 ms bar the middle cell's signal, with Arenz's control filters (high-pass 0.15 to 0.3 s, off calcium with the indicator taken out), falls from 0.58 to 0.05 for Tm2, while in Kohn's voltage it fades over more than a second. Full field against a bar, so the surrounds differ; not proof.

**CORRECTIONS.** Part 196 and the backlog said the recordings hold lasting gratings; they were shown 40 and 160 ms. Part 196 laid the detector's failure on Tm9 holding on; that is a small part of it. Part 197's own reading of NOT ENOUGH AT ANY, "the detector is not the place to look", does not follow either: the detector fails T5's own HOLD.

**AGAINST WHAT WAS EXPECTED.** Right: T of Tm9 in 1.5 to 3 s (85 %); T5's middle HOLD over 0.7 (70 %); the best candidate's drive at the end of a standing 20 degree disc under a third (60 %; 19 %); nothing BETTER, nothing STANDS, no APPEARING at 4.04. Wrong: MEASURED is ALLOWED (70 %); the best candidate under 19.83 by 0.25 (80 %; 19.98); the misses fall at every step (65 %; 21.4, 21.9, 21.1, 19.6). 0.25 s ALLOWED (25 %) did not happen.

**WHAT FOLLOWS** (backlog `fly-t5-voltage-inputs`). Give the detector input cells as patched, not as imaged: Kohn's decays for all of them, his 20 to 160 ms flashes for the rise if they can be read, and the two HOLDs among the numbers fitted; ask whether it still foretells Part 193's twelve; only then LPLC2, where slower inputs should raise the slow growths and cannot by themselves remove the appearance.

## Part 199. T5 FROM INPUT CELLS AS PATCHED, REGISTERED (2026-12-31; backlog `fly-t5-voltage-inputs`; before its code)

**THE QUESTION.** Part 198: Part 194's detector lets go of a brief bar too soon (HOLD 0.67 and 0.44 where T5 has 0.93 and 0.88), and its input cells' filters are calcium's. Does T5's voltage come out better from input cells whose own voltage was recorded?

**SEEN BEFORE THIS WAS WRITTEN.** Figure 2.4B of Kohn's thesis (Part 197) and now Figure 3.2A: the four cells' voltage under full-field dark flashes of 20, 40, 80 and 160 ms, saline. By eye only: all rise in tens of ms; 20 ms gets most of what 160 does; Tm1, Tm2 and Tm4 swing to minus a third or a half of the peak for a second afterwards; Tm9 does not and falls slowly. Read in the text: the authors fit these same T5 recordings by a positive sum of Tm1 and Tm9, well with flash answers taken in octopamine, less well in saline. Nothing has been measured off Figure 3.2A.

**1. THE CELLS.** Each is Arenz's own chain (field, one high-pass T, one low-pass L; the fields stay his) with **one thing added, a saturation**: V = g u / (1 + u/K) for u above 0, g u below. One filter with a ceiling can stay up for seconds, peak early and swing under; a linear one cannot. T, L, K and g are fitted for each cell to five traces at once, the four flashes and the 10 s one (0 to 6 s), every trace counting the same. A reading is a pixel column's stretch of the line less half a stroke at each end; the miss is the gap between it and the model's stretch over that column. **A cell FITS** at a miss of 10 % of its 160 ms peak or less. The same without the ceiling is reported. The figures stay out of the repository; the fitted numbers go in.

**2. T5.** Part 193's membrane, search, fifteen fitted and twelve held-out numbers, **with the two HOLDs fitted too: seventeen**. The spread of the 320 ms one, a single cell's, is taken as the 160 ms one's. The input signal is u (1 + K) / (K + u), so that 1 stays 1. Two sets: PATCHED, the four fitted cells in Part 193's twelve arrangements; IMAGED, its thirty-six with Arenz's filters, fitted again to the seventeen.
A set's best is **MET** if its score is 1.0 or less, ten of the twelve are inside, HOLD after 160 ms is inside the cells' range and after 320 within 0.2. **PATCHED IS BETTER** if its score is 0.9 of IMAGED's or less; WORSE the other way round; else NO DIFFERENCE. Arenz's edges with the output to the power 1, 2 and 3 are reported.

**3. LPLC2**, only if something is MET: the MET set with the least score goes through Part 195's command, cells, tests and bars (`--round 199`): its best arrangement with each middle cell, squared, are the three candidates; nothing else is walked.

**THE VERDICT:** `INPUTS: <cells that FIT>; PATCHED <score> <MET | what fails>, IMAGED <score> <...>: PATCHED <BETTER | WORSE | NO DIFFERENCE>; ` then Part 195's words against 7.49, or `LPLC2 NOT ASKED`.

**WHAT EACH WOULD MEAN.** PATCHED MET and BETTER: the voltage inputs stay, whatever LPLC2 says. MET but LPLC2 no better: with a detector that is T5's on 29 numbers and in time, what fails is between T5's voltage and LPLC2. NEITHER MET: the membrane's form (no slowness of its own, three places) is what T5 breaks.

**EXPECTATIONS.** All four cells FIT 50 %; without the ceiling at least one and a half times the miss for Tm1 80 %, for Tm9 60 %. PATCHED: HOLD at 160 inside 70 %, MET 35 %, BETTER 45 %. IMAGED MET 25 %. Something MET 45 %. LPLC2 if asked: the three misses under 19.6 by 1 60 %, under 12 15 %, BETTER 4 %; SPEEDS under 19.3 60 %; the 40 degree disc's early drive under half of the growing disc's 25 %.

**The code, after this is committed:** `tools/kohn2021TmFlash.py` (writes `brain/kohn2021TmFlash.json`), a `K` for `lplc2Inputs.inputs175` and a HOLD for `t5Voltage.numbers193` (nothing changes without them), `brain/t5Patched.mjs` with its gate, `tools/ship/takeT5Patched.mjs` (`--write` once, to `brain/t5PatchedRun.json`).

## Part 200. RESULT: THE HOLD CAN BE MET, BY THE IMAGED CELLS, AND LPLC2 IS NO BETTER FOR IT (2026-12-31; Part 199's fits run once, 68 s; under LPLC2 once, 300 s)

`INPUTS: Tm2, Tm4 FIT; PATCHED 0.62 HOLD 160 OUT, IMAGED 0.52 MET: PATCHED WORSE; BEST T5 TM2 REFITTED PLAIN p 1.5, decay 2.2 s: GROWTHS 10.35 DOES NOT FIT, SPEEDS 21.36 DO NOT FIT, APPEARING 24.97 DOES NOT FIT, FAST PEAKS NOT FORETOLD, WHOLE NOT FORETOLD, SILENCE LOST, TIMING KEPT: DOES NOT STAND, NOT BETTER than 7.49 (19.89); WHICHEVER THE MIDDLE CELL`

**1. THE CELLS AS PATCHED ARE NOT ARENZ'S CHAIN WITH A CEILING.** Misses of the 160 ms peak: Tm2 7 %, Tm4 9 % (FIT); Tm1 14 %, Tm9 15 %. Tm9's fit is a poor description: a high-pass of 100 s (the search's edge, so it never lets go, where the 10 s trace does in 1.7 s) and a ceiling so low that the 160 ms peak comes out at 4.6 mV for 10.5. A second, global search found the same misses for all four, so it is the form and not the search. In two cells (Tm2; Tm1 in the second search, with the same miss) the two time constants change places: they are not settled apart.
**So PATCHED WORSE says that THIS description of the patched cells is worse, not that voltage is.** Its low ceilings hold everything up: HOLD 1.00 and 1.00 in nearly every arrangement, above T5's range (0.98).

**2. A DETECTOR THAT IS T5's IN TIME TOO.** Arenz's filters, fitted to all seventeen: Tm9/Tm4/Tm9 mixed, score 0.52, 10 of 12 held out in, HOLD 0.96 and 0.90 (T5 0.93 and 0.88). Part 194's had 0.67 and 0.44. The edges stay outside their bar of 10: 15.5 squared, 12.8 cubed.

**3. UNDER LPLC2.** Best with each middle cell: Tm2 19.89, Tm1 20.80, Tm4 22.77 (Part 196: 19.83; SHARP 7.49). **Of the three candidates only Tm4's is itself MET**; the other two hold 0.996 and 0.993 at 160 ms, over the range. The rule sent a set's best with each middle cell without asking that, which I should have registered; the MET one is the worst of the three.
- The best one lets go of a standing disc (4 and 7 % after two seconds) and keeps the looms' TIMING (a miss of 4.86 ms, KEPT).
- **The appearance stays**: 51 and 76 % of the growing disc's largest drive for 20 and 40 degrees, 27 and 49 % of LPLC2's peak against the fly's 6.5 and 3.0.
- **The fast growths fall away**: 30, 13 and 5 % at the three fast speeds where the fly has 86, 75 and 47. At 2.5 deg/s it peaks at 55 (fly 86): better than Part 198's 25 to 46, and still low.

**WHAT IT MEANS, AS REGISTERED.** With a detector that is T5's on 29 numbers and in time, what fails is between T5's voltage and LPLC2. T5's own flash answer is 0.93 of its moving one (9 degree bar), so nothing that reads one T5 cell's height alone, a power or a threshold, can take the appearance out and leave the motion.

**CORRECTION.** Part 198 gave a cause for the short HOLD "at hand": the middle cell's filter, off calcium. **It is not the filter.** The same filters hold 0.96 and 0.90 once the fit is asked; Part 193's fifteen numbers never asked.

**HOW IT WAS RUN.** The first start under LPLC2 stopped within two seconds, nothing walked and nothing written: the detector that walks along as a check had not been given its inputs. Mended, and the gate asks. Tm1's 160 ms trace has a short stretch of its peak behind a dashed line in the figure; it was read across it.

**AGAINST WHAT WAS EXPECTED.** Right: without the ceiling at least 1.5 times the miss for Tm1 (80 %; 1.51); nothing BETTER (4 %), nothing under 12 (15 %), no early 40 degree drive under half (25 %; 55 at the least). Wrong: PATCHED HOLD at 160 inside (70 %; 1.00); the ceiling for Tm9 (60 %; 1.23); LPLC2 under 18.6 (60 %; 19.89); SPEEDS under 19.3 (60 %; 21.36). Even or against the odds: all four FIT (50 %, no); PATCHED MET (35 %, no), BETTER (45 %, no); IMAGED MET (25 %, yes); something MET (45 %, yes).

**WHAT FOLLOWS** (backlog `fly-t5-to-lplc2`). Keep the MET detector as it is and look only at the step after it, with no cell fitted: which way of reading many T5 cells together tells an appearing disc from a growing one? A flash drives all four directions at one moment; a growing edge drives one, place after place.

## Part 201. FROM MANY T5 VOLTAGES TO LPLC2: EIGHT WAYS, REGISTERED (2026-12-31; backlog `fly-t5-to-lplc2`; before its code)

**THE QUESTION.** Part 200: a detector that meets T5's voltage gives LPLC2 40 and 56 % of a growing disc's largest drive when a disc of 20 or 40 degrees only appears (calcium 22 and 42 %, the fly 6.5 and 3.0), and 41, 16 and 5 % at the fast growths where the fly has 86, 75 and 47. Which way of handing T5's voltage on mends either?

**WHAT IS PUBLISHED.** Read as web pages, not the figures.
- Mishra et al. 2023 (J Neurosci 43:2497, PMC10082464), voltage and calcium of T4c for the same gratings and edges: calcium is voltage through a high-pass of 0.45 s, a threshold, a low-pass of 2.41 s and a power of 2.53 (error 22 %; without the power 39 %). For Mi1, same indicator, the low-pass is 0.41 s. No flash was shown. T4, not T5; bright, not dark.
- Fisher et al. 2015 (PMC4664581), T5's calcium: static dark bars drive it more the wider they are, up to 15 degrees; a surround "completely abrogates" the answer to a full-screen change.
- Klapoetke et al. 2017 (PMC7457385): LPLC2 does not answer a motion-free darkening matched in luminance; each arm is inhibited by inward motion, not by darkening.
Neither gives T5's flash over its motion in calcium.

**THE DETECTOR**, the same for all: Part 200's MET one (Tm9/Tm4/Tm9 mixed, brain/t5PatchedRun.json), nothing refitted. V is its voltage, never under 0, for each of four directions, dark and bright paths apart. What goes to the cells is, for each axis, one direction less its opposite, as ever.

**THE EIGHT WAYS**
1. `AS IT STANDS`: V squared, then the difference. Must repeat Part 200's arms to 1e-9, or the round stops.
2. `SUBTRACTED FIRST`: the difference, then squared with its sign.
3. `STEP 2.41`: V through T4's measured step (high-pass 0.45 s, cut at 0, low-pass 2.41 s, to the power 2.53), then the difference. The threshold (0.34 % of the dye's light) has no counterpart here and is taken as 0.
4. `STEP 0.41`: the same with Mi1's low-pass, as if the rest were the indicator's.
5. `STEP 0`: the same with none.
6. `SURROUND 15`: from V its own mean over the square of 15 degrees to each side (same direction and path), cut at 0, squared, then the difference. A full-field flash gives exactly 0 inside, as Fisher saw. The 15 is Fisher's width; that the surround is square, of the same cells and at full strength is assumed.
7. `SURROUND 7`: 7 degrees to each side.
8. `SURROUND 15 STEP 0.41`: 6's subtraction, then 4's step.

**THE RUN.** Part 195's command as it is (`--round 201`): the cells, the stimuli, the two arms (PLAIN, BEND), the fits, tests and bars. Once, to brain/lplc2WaysRun.json.

**THE BARS.** Part 195's for STANDS and BETTER (7.49 less 0.25). And for each way, its better arm: **THE APPEARANCE GOES** if APPEARING is 4.29 or less (no answer at all is 4.04); **THE FAST STAY** if the fast peaks' miss is 22.8 or less (the best of the original detector, Part 174).

**THE VERDICT:** `APPEARANCE GOES: <ways | NONE>; FAST STAY: <ways | NONE>; BEST <way, arm, setting>: ` and Part 195's words against 7.49.

**WHAT EACH WOULD MEAN.** A way with both: the step is found, and its numbers are next. Appearance only: the fast growths are a separate fault, before or after. SURROUND but not STEP: it is space and not time that tells the two apart. NONE of either: not a step of T5's, look at LPLC2's own arms.

**EXPECTATIONS.** AS IT STANDS repeats Part 200 97 %. The appearance goes for some way 55 %; for SURROUND 15 45 %; for a STEP alone 10 %. SURROUND 7 leaves less appearance than SURROUND 15 60 %. The fast stay for some way 12 %; STEP 2.41 has the worst fast peaks of the eight 55 %. SUBTRACTED FIRST changes the three misses together by under 2 65 %. The best way is one with a SURROUND 65 %. BETTER than 7.49 12 %; under 15 50 %; STANDS 1 %. TIMING KEPT for the best 30 %.

**The code, after this is committed:** `brain/lplc2Ways.mjs` with its gate, a maker of maps for `lplc2OnT5.walk195` (nothing changes without one), `--round 201` in `tools/ship/takeLplc2OnT5.mjs`.

## Part 202. RESULT: NONE OF THE EIGHT, AND IT IS THE RIM (2026-12-31; Part 201 run once, 621 s)

`APPEARANCE GOES: NONE; FAST STAY: NONE; BEST STEP 0 PLAIN p 0.4, decay 3 s (AT THE EDGE: decay): GROWTHS 10.01 DOES NOT FIT, SPEEDS 13.37 DO NOT FIT, APPEARING 29.87 DOES NOT FIT, FAST PEAKS NOT FORETOLD, WHOLE NOT SETTLED, SILENCE LOST, TIMING LOST: DOES NOT STAND, NOT BETTER than 7.49 (19.76)`

AS IT STANDS repeats Part 200's arms exactly (0). Nothing is adopted. Each way's better arm:

| way | three | APPEARING (bar 4.29) | fast peaks (bar 22.8) |
|---|---|---|---|
| AS IT STANDS | 22.77 | 21.17 | 49.43 |
| SUBTRACTED FIRST | 37.40 | 45.26 | 68.50 |
| STEP 2.41 | 22.99 | 20.67 | 64.33 |
| STEP 0.41 | 22.64 | 28.18 | 46.85 |
| STEP 0 | 19.76 | 29.87 | 24.22 |
| SURROUND 15 | 39.91 | 49.49 | 57.59 |
| SURROUND 7 | 46.60 | 60.72 | 40.73 |
| SURROUND 15 STEP 0.41 | 22.34 | 30.73 | 56.14 |

**1. THE SURROUND MAKES IT WORSE.** Alone, at either reach, it more than doubles the appearance and lets a standing disc drive the cell as much as a growing one (up to 115 %). It takes the inside of a disc away, and the inside was not the trouble.

**2. IT IS THE RIM** (looked at after the run, dark path, outward cells and inward ones over the whole disc). A 40 degree disc that appears gives outward 110, inward 7.6; a 20 degree one 58 and 0.4; one growing at 10 deg/s, as it passes 42, 150 and 4.8. So the appearing disc's drive is outward already, 0.72 of the growing one's, and still so after 580 ms. At a dark disc's rim the outward detector has its two excitatory places on the dark and its inhibitory one on the light: **a standing edge looks to it like a moving one.** It also rules out what I would have tried next, inhibition by inward T5 cells read before the subtraction: there is next to nothing inward to inhibit with.

**3. T4'S STEP IS NO CURE.** The slow build-up costs the fast growths (12, 3 and 1 % for the fly's 86, 75 and 47). What helps them is the 0.45 s fade alone (STEP 0): 64, 44 and 30 %, a miss of 24.2, or 23.5 with the bend, just over the bar; the three slower speeds come to 13.4 from 28.6. It pays with the appearance (44 and 49 % at 20 and 40 degrees). The fade is worth remembering once the appearance is dealt with.

**AS REGISTERED:** NONE of either: not a step of T5's, look at LPLC2's own arms. Point 2 puts one question before that: whether T5 does answer a lasting wide edge as this detector does. The bars it was fitted to are 9 degrees at most and stood 160 ms (one cell 320); a disc's rim is outside all of that.

**AGAINST WHAT WAS EXPECTED.** Right: AS IT STANDS repeats (97 %); no STEP alone removes the appearance (10 %); the fast stay for none (12 %); nothing BETTER (12 %), nothing STANDS (1 %), TIMING LOST for the best (30 % KEPT). Wrong: SURROUND 7 less appearance than 15 (60 %); STEP 2.41 the worst fast peaks (55 %; SUBTRACTED FIRST is); SUBTRACTED FIRST within 2 (65 %; 14.6 worse); the best has a SURROUND (65 %; STEP 0). At even odds or under, and no: the appearance goes for some way (55 %), for SURROUND 15 (45 %); under 15 (50 %).

**WHAT FOLLOWS** (backlog `fly-t5-standing-edge`). Gruntman's recordings hold standing and moving gratings in 11 cells, which no fit here has used: wide dark and light bands with an edge between. Foretell them with the MET detector as it is. If T5 answers standing edges less than the detector, the detector is at fault and those numbers go into the fit; if as much, T5 really does this, and LPLC2 must tell the two apart.

## Part 203. DOES THE REAL T5 ANSWER A STANDING EDGE AS THE DETECTOR DOES?, REGISTERED (2026-12-31; written after the recordings' stimulus parameters were listed, before any of these responses was read)

Part 202: at the rim of a disc that only stands, the detector that meets T5's bars drives as at a moving edge. This asks T5's own recordings (Gruntman, Romani and Reiser 2019, FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0; they stay outside this repository, only ratios go in).

**A CORRECTION TO PART 202'S LAST PARAGRAPH.** It calls the gratings' bands wide. They are 4 pixels dark and 4 of background: 9 degrees, no wider than the widest bar fitted. What is wider is in the two-bar stimuli: two 9 degree bars side by side, on together, are one standing bar of 18 degrees. By the parameters, cells 7, 8, 9 and 14 saw it for 160 ms, cells 5 and 6 for 40.

**THE NUMBERS**, one a cell, REF being its largest voltage to the 9 degree bar passing in the preferred direction at 160 ms a step (Part 193's):
- STAND 160, STAND 40: the largest voltage to a standing grating at its best of eight phases, over REF. STAND HOLD 160: at that phase the mean over the last 20 ms it is on, over its peak.
- RUN PD 160, RUN PD 40, RUN ND 160, RUN ND 40: the largest voltage to the moving grating within its second cycle (steps 9 to 16), the mean of its two starting phases, over REF.
- RIM = STAND 160 over RUN PD 160. RIM HELD = RIM times STAND HOLD 160.
- WIDE 160, WIDE 40: the largest voltage to the 18 degree bar over the larger of its two halves' own (the same protocol's single bar where it was shown, else the single-bar protocol's), at the pair whose better half answers most. WIDE HOLD 160: the mean of the last 20 ms over its peak.

**THE DETECTOR.** Part 200's MET one, unchanged (T5 TM4 REFITTED); its Tm1 and Tm2 companions beside it, reported only. It sees each cell's own patterns at the cell's own places. Its place 0 is where a 4.5 degree bar flashed for 160 ms answers most, as the paper sets its own; positive is the preferred direction's way (the paper's script). A bar's place is taken as its centre, and all is done again with the patterns one pixel (2.25 degrees) either way.

**THE READING.** For each number the detector's middle value over the cells that have it: OVER above the highest cell, UNDER below the lowest, INSIDE otherwise. It is FIRM when it reads the same at all three places. Then:
- **DETECTOR AT FAULT** when RIM, RIM HELD or WIDE 160 is firmly OVER.
- **T5 DOES THIS** when all three are firmly INSIDE.
- **NOT SETTLED** otherwise.

**WHAT IT CANNOT SAY.** Nothing here stands longer than 160 ms; the disc of the calcium recordings stood two seconds. WIDE 160 rests on four cells, WIDE 40 on two. A range over cells is lenient, so the detector's distance from the middle cell is reported beside it.

**WHAT FOLLOWS.** At fault: the numbers go into a refit, then Part 195's command. T5 does this: LPLC2 has to tell a standing rim from a moving one, and that is the next round. Not settled: said so, and which place it hangs on.

**EXPECTED:** T5 DOES THIS 55 %, AT FAULT 25 %. RIM's middle cell over 0.7: 65 %. WIDE 160's middle cell under 1: 60 %; the detector's WIDE 160 at 1 or more: 70 %. RUN PD over RUN ND in every cell at 160 ms: 70 %.

## Part 204. RESULT: THE REAL T5 DOES IT TOO (2026-12-31; Part 203 run once, 17 s)

`VERDICT: T5 DOES THIS` (Part 200's MET detector, T5 TM4 REFITTED, nothing refitted)

| number | the fly's middle cell (range, cells) | the detector at -1, 0, 1 pixel | |
|---|---|---|---|
| **RIM** (standing over running) | 1.60 (0.99 to 2.73, 11) | 1.89, 1.83, 1.84 | INSIDE |
| **RIM HELD** | 1.45 (0.92 to 2.25, 11) | 1.82, 1.78, 1.78 | INSIDE |
| **WIDE 160** (18 degrees over 9) | 0.99 (0.80 to 1.15, 4) | 1.07, 0.98, 0.93 | INSIDE |
| STAND 160 | 0.91 (0.78 to 1.35, 11) | 0.91, 0.91, 0.91 | INSIDE |
| STAND 40 | 0.78 (0.64 to 1.09, 11) | 0.85, 0.85, 0.85 | INSIDE |
| STAND HOLD 160 | 0.93 (0.76 to 0.98, 11) | 0.96, 0.96, 0.97 | INSIDE |
| RUN PD 160 | 0.61 (0.43 to 0.78, 11) | 0.48, 0.50, 0.50 | INSIDE |
| RUN PD 40 | 0.53 (0.46 to 0.72, 11) | 0.47, 0.47, 0.45 | INSIDE, NOT FIRM |
| RUN ND 160 | 0.43 (0.31 to 0.63, 11) | 0.38, 0.39, 0.39 | INSIDE |
| RUN ND 40 | 0.43 (0.25 to 0.54, 11) | 0.35, 0.37, 0.36 | INSIDE |
| WIDE 40 | 1.15 (1.05 to 1.24, 2) | 0.97, 0.97, 0.98 | UNDER |
| WIDE HOLD 160 | 0.86 (0.42 to 0.97, 4) | 0.94, 0.68, 0.64 | INSIDE |

**1. A T5 CELL ANSWERS A STANDING PATTERN MORE THAN A MOVING ONE.** The standing grating at its best phase gives 1.6 times the running one's second cycle in the middle cell, and in ten of eleven cells more than 1 (the eleventh 0.99). After 160 ms, 93 % of it is still there. A bar of 18 degrees gives what one of 9 does. So the detector is not at fault for Part 202's rim, as far as these recordings reach.

**2. THE DETECTOR FORETOLD IT.** None of these numbers was in its fit, and eleven of twelve are inside the cells' range. WIDE 40 is under both cells that have it. The range is lenient: the detector's RIM is 1.83 where the middle cell's is 1.60, and its running gratings are weaker than the middle cell's in all four. Its companions fare worse: Tm1's and Tm2's are NOT SETTLED (WIDE 160 hangs on the place for both, and Tm2's RIM HELD is OVER at one pixel).

**3. WHAT IT DOES NOT SAY.** Nothing stood longer than 160 ms, WIDE 160 is four cells, and the bands of the gratings are 9 degrees. It is voltage; LPLC2 is driven by what T5 releases.

**AGAINST WHAT WAS EXPECTED.** Right: T5 DOES THIS (55 %); RIM's middle cell over 0.7 (65 %); WIDE 160's under 1 (60 %, by a hundredth); PD over ND in all eleven cells (70 %). Wrong: the detector's WIDE 160 at 1 or more (70 %; 0.98).

**WHAT FOLLOWS** (backlog `fly-lplc2-appearing-disc`). LPLC2, or what T5 releases onto it, has to tell a disc that appears from one that grows. Part 202 has shown what the difference is not: not the inside, not inward motion, not a fade alone (the appearance is over after two seconds but larger at first). Before another stage is built, the recording is to be read again: whether the disc of Klapoetke's partial growths truly comes on at once, and what the calcium does in the first half second. Then the two stimuli are to be put side by side at LPLC2's own inputs, arm by arm and moment by moment, to see what differs at all.

## Part 205. AN APPEARING DISC BESIDE A GROWING ONE AT LPLC2's INPUTS, REGISTERED (2026-12-31; backlog `fly-lplc2-appearing-disc`; before its code and before any walk)

**THE RECORDING, READ AGAIN FIRST.** Klapoetke et al. 2017 (PMC7457385, Methods): "All stimuli included a 2 second pre- and post-motion holding window", put there "to decouple the visual response from the appearance of a new visual stimulus versus the motion of that stimulus", at least 8 s of 50 % grey between stimuli. The page does not say whether a disc fades in. Extended Data Figure 4g draws its size from 2 s before the growth, starting at once, and the mean trace of the 20 degree disc makes a small step there and stays level until the growth. So the disc comes on at once as the model shows it, and the fly's 3.6, 6.5, 3.0 and 1.1 % are what the cells do. The recording is not the fault.

**THE QUESTION.** Under the detector that meets T5 (Parts 200, 204), does anything that can be read off its voltages differ between a disc that appears and one that grows, by as much as the cells do? This is a comparison, not a fit: no exponent, no gain, nothing chosen.

**THE CANDIDATES,** eleven, each put through the 83 cells as they stand (arms, inhibition):
- **SUM:** outward less inward, each voltage squared: the engine's way.
- **FADE:** the same after Part 202's STEP 0 (0.45 s high-pass, power 2.53).
- **PLACES d t** (d 5, 10, 15 degrees; t 0.1, 0.3, 1 s): a T5 cell counts only after the one d degrees behind it on its own way has answered. Its voltage times a MARK left there, the mark being the larger of that cell's voltage now and its last mark, fading with t. An appearing rim lights one ring of cells together; a growing one lights them in turn. **PLACES 10 0.3 is named as the guess.**

**THE NUMBERS.** The cell's summed drive, rectified, power 1, through a calcium that decays in 1.8 s (Part 182's), and the peak a per cent of the same cell's to the disc growing at 10 degrees/s; the mean of the cells. APPEAR 5, 20, 40, 60: the two seconds a disc stands before it grows. GROW 5 to 20, 20 to 40, 40 to 60, 60 to 80: from the growth's start on, the calcium at nought there. SPEED 2.5, 5, 50, 100, 200, over 10's, likewise.
- **SEPARATION:** the least of GROW 5 to 20, 20 to 40, 40 to 60 and SPEED 50, 100, 200, over the greatest of APPEAR. The fly's: 43.3 over 6.5, 6.7.
- **MISS:** the rms over the thirteen numbers, reported.

**THE READING.** SEPARATES at 3 or more, PARTLY from 1.5, else NO; FIRM when a decay of 1 s and one of 3 s say the same. SUM's courses are printed beside each other at 50, 100, 200, 500, 1000 and 2000 ms, appearing and growing.
- **A STAGE IS WORTH BUILDING** when a candidate SEPARATES firmly: the one of least MISS among them goes into the next round, fitted and through every test, silence and timing with it.
- **NOTHING LOCAL WILL DO** when none reaches 1.5: LPLC2 must then be told by something these T5 cells do not carry.
- **HALF AN ANSWER** otherwise.

**CHECKS (nothing is written unless all hold).** SUM and FADE come out of the walk as Part 201's own AS IT STANDS and STEP 0 at the growing disc, bit for bit. Every number finite; no cell without an answer to the growing disc under SUM.

**WHAT IT CANNOT SAY.** PLACES is a guess at a mechanism; that it separates would not show that the fly has it.

**EXPECTED:** SUM NO 97 %, FADE NO 97 %. Some PLACES SEPARATES firmly 55 %; PLACES 10 0.3 does 40 %; every PLACES 5 does worse than its PLACES 15 80 %. SPEED 200 is what limits the best candidate 60 %. NOTHING LOCAL 15 %.

## Part 206. RESULT: NOTHING LOCAL WILL DO (2027-01-01; Part 205 run once, 345 s)

`VERDICT: NOTHING LOCAL WILL DO`

The checks held: SUM and FADE are Part 201's own, bit for bit. Per cents of the disc growing at 10 degrees/s:

| | separation (bar 3) | appear 5, 20, 40, 60 | grow 5-20, 20-40, 40-60, 60-80 | speed 2.5, 5, 50, 100, 200 | miss |
|---|---|---|---|---|---|
| **THE FLY** | **6.69** | 3.6, 6.5, 3.0, 1.1 | 51, 80, 43, 1.5 | 88, 86, 86, 75, 47 | |
| SUM | 0.11 | 4, 62, 81, 3 | 100, 131, 47, 1 | 156, 132, 34, 18, 9 | 46.7 |
| FADE | 0.01 | 2, 48, 75, 3 | 25, 49, 1, 0 | 14, 44, 154, 105, 56 | 42.2 |
| PLACES 5, t 0.1, 0.3, 1 | 0.17, 0.18, 0.21 | | | | 41.4, 40.7, 33.5 |
| PLACES 10, t 0.1, 0.3, 1 | 0.29, **0.32**, 0.28 | 1, 58, 70, 5 (0.3) | 80, 97, 31, 0 | 126, 116, 54, 38, 23 | 34.1, 32.7, 28.8 |
| PLACES 15, t 0.1, 0.3, 1 | 0.28, 0.30, 0.21 | | | | 47.6, 45.7, 50.2 |

Every one is NO, firmly, and the best is a tenth of the bar. The appearing disc of 40 degrees gives more than the growth at 200 degrees/s in all eleven, where the fly's cells give a sixteenth of it.

**SUM side by side** (per cent of the growing disc's greatest drive, at 50, 100, 200, 500, 1000, 2000 ms): growing 4, 6, 9, 25, 64, 89; 20 degrees appearing 20, 29, 35, 41, 49, 54; 40 degrees appearing 34, 49, 56, 59, 65, 70. The appearing disc is ahead for the first second and has not let go after two.

**WHY PLACES FAILS** (looked at after the run; the rightward voltage along the middle row of a 40 degree disc). When the disc appears, the detectors over its whole inside answer, 0.50 from 15 degrees left of the middle to 15 right of it, and still 0.2 after 300 ms. So the place behind the rim has always answered already. And at 1.9 s the standing rim is at 0.55; the rim of one growing at 10 degrees/s, as it passes, 0.53. **A word of Part 202 is put right:** it said the inside of the disc was not the trouble. That holds for outward less inward, where the inside cancels; for anything that remembers a place it is the trouble.

**WHAT IT SAYS.** Not one of these readings of the T5 detector's voltage tells the two apart, and two facts stand in the way of any other of their kind: at first everything under the disc answers at once, and later the standing rim does not let go. The first is in T5's own recordings (Part 192). The second is the detector's word alone: nobody has recorded T5 for two seconds of a standing edge that we hold (Part 198 put 1.4 to 1.9 s on its inputs' fading), so part of the fault may still be there. But the fly's cells ignore the disc in its first half second too, when the recordings do speak.

**WHAT IT DOES NOT SAY.** Eleven readings are not all readings. T5's release was taken as its voltage or T4's published step. T4 and the lobula's inputs are not in this at all.

**AGAINST WHAT WAS EXPECTED.** Right: SUM NO (97 %), FADE NO (97 %), SPEED 200 limits the best (60 %), every PLACES 5 worse than its PLACES 15 (80 %; at t 1 only by 0.2053 against 0.2054). Wrong: some PLACES SEPARATES (55 %). Not so, as more likely than not: PLACES 10 0.3 SEPARATES (40 %). NOTHING LOCAL had 15 %, and is what came.

**WHAT FOLLOWS** (backlog `fly-lplc2-other-inputs`). What LPLC2 has and the model does not: its inputs in the lobula. Before one is put in, they are to be listed from the male connectome, each with its count on LPLC2 and its transmitter, and what is published of its answer to a dark disc appearing. T2, the strongest, is excited by a flash and would make this worse. What is wanted is an inhibitory cell with many synapses on LPLC2 that answers a disc's appearance and its standing, and answers growth less. If there is none, the two facts above put the fault back on T5's release.

## Part 207. IS THERE AN INHIBITORY INPUT THAT COULD TELL LPLC2 A DISC HAS APPEARED, REGISTERED (2027-01-01; backlog `fly-lplc2-other-inputs`; before its code and before any value of the new table is read)

**WHAT WAS ALREADY KNOWN, missed when the backlog item was written.** FOLLOW-UP 3 of `brain/FLY_VISUAL_INPUTS_WIP.md` (2026-12-05) listed LPLC2's inhibitory inputs: 23.2 % of 354,150 synapses; PVLP011 2.73 % (on the terminals), TmY5a 2.62, Tm37 2.53, LPi43 1.69, Tm5c 1.28, Li17 0.92, Tlp11 0.70, LPi2d 0.60, Y11 0.54. Those are seen. So is T2's place as the strongest lobula input (46,366 on LC4 and LPLC2). Not seen: what drives any of them but PVLP011.

**THE DATA.** `male-cns:v1.0`'s public tables (the three of FOLLOW-UP 1, the same sha256; neuPrint itself now answers 401), outside the repository. `tools/maleCnsLplc2Drives.py` writes `vendor/male-cns/lplc2-drives.json` once: for the 185 LPLC2 cells their input synapses by type, transmitter (`consensus_nt`) and superclass; and for every optic-lobe type (superclass `ol_intrinsic`) with at least 0.25 % of them, all its cells' input synapses by type. Committed unread. `brain/lplc2Drives.mjs` reads it.

**THE CLASSES,** set from what is published of the early cells, before the table is read:
- **DARK,** the cells that answer a dark spot coming on: L2, L3, L4, Tm1, Tm2, Tm4, Tm9, T2, T2a, T3.
- **MOTION:** T4a to d, T5a to d.
- A type is **DARK-FED** when it is one of DARK, or when DARK gives at least 30 % of its typed input and at least three times what MOTION gives; **MOTION-FED** when MOTION gives at least 30 %; else **MIXED**.

**THE QUESTIONS.**
1. **WHO:** the inhibitory (GABA, glutamate) optic-lobe types with at least 0.5 % of LPLC2's input that are DARK-FED.
2. **THE BALANCE:** LPLC2's synapses from DARK-FED inhibitory types over those from DARK-FED excitatory (acetylcholine) ones. A disc's appearance excites both. Under 0.5 the appearance is, by count, pushed up and not down: **OUTWEIGHED**; over 2, **HELD DOWN**; else **LEVEL**.
3. **WHAT IS PUBLISHED** of each of WHO's answer to a dark spot or flash, and to motion, each with its source and how far it was read. Looked up after the table is read, for WHO's types alone, and for PVLP011's LC17.

**THE READING.** **A CANDIDATE** when a WHO type has a published answer to a dark spot coming on; **BY WIRING ONLY** when WHO is not empty and nothing published says so; **NONE** when WHO is empty. The balance is said beside it, and a candidate that is OUTWEIGHED is not built before the excitation it comes with is.

**CHECKS.** The three files' sha256. The table's synapses on LPLC2 from PVLP011, TmY5a, Tm37, LPi43, Tm5c within 2 % of FOLLOW-UP 3's. 185 cells.

**WHAT IT CANNOT SAY.** Counts are not strengths; transmitters are predicted; glutamate is read as inhibitory by inference. Which of LPLC2's branches an input lands on is not in these tables. The flies of the wiring are male, one animal.

**EXPECTED:** WHO is not empty 75 %; Tm37 in it 45 %, TmY5a 35 %, Li17 65 %, LPi43 5 %. The balance OUTWEIGHED 80 %, LEVEL 18 %. A CANDIDATE 40 %, BY WIRING ONLY 40 %, NONE 20 %.

## Part 208. RESULT: ONE CELL TYPE, BY WIRING ONLY -- Li17 (2027-01-01; Part 207's table, committed unread at `7f5d37918`, then read once)

`WHO: Li17; THE BALANCE: OUTWEIGHED, 0.23; VERDICT: BY WIRING ONLY`

The checks held: the three files' sha256, 185 cells, the five known counts within 2 % (351,434 synapses here, 354,150 in neuPrint's answer).

**LI17.** GABA; 22 cells; 3,243 synapses on LPLC2, 0.92 % of its input, 17 or 18 a cell, all in the lobula, and it reaches all 185 LPLC2 cells, about 16 of them from each Li17 (FOLLOW-UP 3's file). Its input: **Tm3 37.6 %, Tm4 29.1 %**, then MeLo2 4.0; T4 and T5 nothing. Tm3 answers light coming on and Tm4 dark, so by its wiring it is a cell for any sudden change, pooled over a field, which is the kind that was wanted. It gives LC4 as much (3,348). It passed close to its line: dark 31.0 % where 30 was asked.

**THE OTHERS ARE NOT IT.**
- The LPi cells, Tlp11 to 13, Y11 and Y12 are fed by T4 and T5 (35 to 86 %): they are the inward motion Part 202 found nearly silent when a disc appears.
- **TmY5a** (2.64 %) is a mixture, dark 18.8 %; **Tm37** (2.55 %) is fed by Tm5c, a colour cell, dark 1.3 %; **Tm5c** (1.29 %) by L3, dark 27.5 %, short of the line.
- **PVLP011** (2.7 %) sits on LPLC2's terminals in the brain. Klapoetke et al. imaged single axons between the lobula plate and the lobula, before the terminals, so it is not what kept their traces flat.

**THE BALANCE.** Dark-fed inhibition is 3,243 synapses; dark-fed excitation 14,209 (Tm4 7,758, MeLo2, T2a): 4.4 to 1. So the lobula inputs the model leaves out would, by count, add to its answer to an appearing disc.

**WHAT IS PUBLISHED OF LI17.** No recording was found. Searched: the open web, three times. Opened: Staedele et al. 2020 and Morimoto et al. 2020 (in part): Li17 is not named in what was read. **Could not be opened:** Nern et al. 2025 and Klapoetke et al. 2022, the two likeliest. So this is "not found", not "never recorded". LC17's answers were not found either.

**PUT RIGHT: T2 IS NOT LPLC2's.** Part 206 called T2 its strongest input in the lobula, and the round of 2026-12-23 built a term on it. The 46,366 synapses were LC4's and LPLC2's together: **46,156 are LC4's, 210 LPLC2's.** The largest lobula input of LPLC2 is Tm5Y (7.7 %), which is not dark-fed.

**AGAINST WHAT WAS EXPECTED.** Right: WHO not empty (75 %), Li17 in it (65), OUTWEIGHED (80); not in it, as more likely than not: Tm37 (45), TmY5a (35), LPi43 (5). BY WIRING ONLY had 40 %, level with A CANDIDATE.

**WHAT IT DOES NOT SAY.** Counts are not strengths: 18 synapses of GABA near the cell's trunk can weigh more than 77 of acetylcholine out on its twigs. A third of an input is a line drawn by hand, and Li17 is on it.

**WHAT FOLLOWS** (backlog `fly-lplc2-li17-ceiling`). The strength is not known, so ask whether any strength would do: Li17's two inputs as recorded, pooled over its own field, taken off the drive or dividing it, and Part 205's thirteen numbers. A growth at 200 degrees/s darkens as much in a fifth of a second as a disc that appears, so an inhibition by sudden change may stop both. If no strength does it, this cell is closed without a recording.

## Part 209. COULD AN INHIBITION LIKE Li17's DO IT AT ANY STRENGTH, REGISTERED (2027-01-01; backlog `fly-lplc2-li17-ceiling`; before its code and before any number of it)

**THE QUESTION.** Part 208 left one inhibitory cell, Li17, with no recording of it. Take it at its best: is there any strength at which it keeps LPLC2 quiet for a disc that appears and lets it answer growth?

**ITS DRIVE.** Tm3 and Tm4 give two thirds of its input. Tm3 answers light coming on; every stimulus here is a dark disc on grey that only comes on or grows, so Tm3 is taken as silent (its fall below rest, which would only weaken the inhibition, is left out: in Li17's favour for the appearing disc and for growth alike). So its drive is Tm4's answer to dark, pooled:
- **Tm4** in two forms: VOLTAGE, the filter that the detector which meets T5 uses (Kohn's recording, Part 199), and IMAGED, Arenz's with the indicator taken out (Part 175's), which is faster.
- **The pool**, read from the wiring and not chosen: each right Li17 reaches some LPLC2 cells (`lc-inhibition.json`), whose places are known (Part 48's calibration); s is the spread, an axis, of those places about their middle, weighted by synapses, over the Li17 that reach at least three, corrected for small numbers. Li17 is taken to gather over what it gives to. A Li17 that reaches an LPLC2 cell is s from it, and its input s from there, so that cell's inhibition is a bell of s times the root of 2 about its own middle. Also half and double that width.

**WHAT IT ACTS ON.** SUM and FADE of Part 205, each cell's drive S. Two ways: **SUB**, S less k I, and **DIV**, S over 1 + k I. I is in parts of its greatest for the disc growing at 10 degrees/s, and for SUB k is in parts of that cell's own greatest S for it. k runs from 1/32 to 128 in steps of the root of 2, 25 values. At DIV's end only the quotient is left. A k is ALIVE when every cell still answers the growing disc and their mean answer is at least a tenth of what it is at k 0; only such k are looked at.

**THE NUMBERS.** Part 205's thirteen, its calcium (1.8 s), its separation and its miss. Bases 2, forms 2, ways 2, widths 3, strengths 25.

**THE READING,** at the measured width, over everything else:
- **A STRENGTH DOES IT** when the best separation is at least 3, and is so with decays of 1 and 3 s at the same k, and at half and double width at their own best k.
- **NO STRENGTH DOES IT** when the best of all, all three widths, is under 1.5. Li17 as modelled here is then closed without its recording.
- **HALF** otherwise.

**CHECKS.** At k 0 SUM and FADE give Part 206's numbers again within 1e-9. Every number finite.

**WHAT IT CANNOT SAY.** Nothing about a Li17 whose own answer is not its input's sum: a threshold, a long tail, a delay. Nothing about other inhibition.

**EXPECTED:** NO STRENGTH 75 %, HALF 20 %, A STRENGTH 5 %. DIV's best over SUB's 55 %. FADE's best over SUM's 50 %. The limit at the best is 200 degrees/s, 60 %. s between 8 and 20 degrees, 75 %.

**AMENDED (2027-01-01), after the run of `14d23a3b3` was read: NO STRENGTH DOES IT, the best 0.10.** That run asked one form of Tm4 twice. The registration says the detector that meets T5 uses Kohn's voltage; it does not (Part 200: the set that goes is IMAGED, its Tm4 Arenz's), and the command took the detector's. The gate did not ask whether the two forms differ. So:
- VOLTAGE is Kohn's Tm4 as fitted in Part 199 (0.606 s, 0.153 s, its ceiling), taken by name. Nothing else changes: no bar, no width, no strength.
- The round is run again into the same file; the first is in the history at `14d23a3b3`. Its twelve IMAGED arms must come out bit for bit.
- The command stops when the two forms' pools are the same, and the gate asks that the run's are not.

EXPECTED of it: NO STRENGTH still, 93 %; VOLTAGE, slower and held longer, worse for the fast growths and so no better than IMAGED, 70 %.

## Part 210. RESULT: NO STRENGTH DOES IT; Li17 AS ITS INPUT'S SUM IS CLOSED (2027-01-01; Part 209 as amended, run again at `12c6d4096`, 202 s)

`VERDICT: NO STRENGTH DOES IT`

The checks held: with no inhibition SUM and FADE are Part 206's; the twelve IMAGED arms are the first run's bit for bit.

**THE FIELD, from the wiring:** ten right Li17 reach at least three placed LPLC2 cells, 22 each; spread 16.5 degrees an axis, so a bell of 23.4.

| best separation at the measured width (bar 3, fly 6.7) | VOLTAGE | IMAGED | with no inhibition |
|---|---|---|---|
| SUM, taken off | 0.10 | 0.08 | 0.11 |
| SUM, divided | 0.11 | 0.10 | 0.11 |
| FADE, taken off | 0.01 | 0.01 | 0.01 |
| FADE, divided | 0.02 | 0.02 | 0.01 |

Half and double width: nothing over 0.11. **On SUM every best is at the weakest strength tried,** 1/32: any inhibition of this kind makes the separation worse. On FADE dividing helps a little and ends at 0.04.

**WHY** (looked at after the run). Li17's drive, in parts of its greatest for the disc growing at 10 degrees/s: a 40 degree disc appearing gives 1.0 by voltage and 3.6 imaged; a growth at 200 degrees/s gives **2.3 and 7.1**. The fast growth ends at 90 degrees and darkens twice the field in the same moment, so an inhibition by darkening comes down twice as hard on the growth LPLC2 answers as on the appearance it ignores. No strength mends that, and neither would a cell of any other width that sums darkening.

**WHAT IT DOES NOT SAY.** Nothing of a Li17 that is not its input's sum (a threshold would favour the larger signal, and that is the growth's; a ceiling could at best make them even). Tm3's third is taken as silent. What is ruled out is that the cell tells LPLC2 a disc has appeared, not that it inhibits it.

**AGAINST WHAT WAS EXPECTED.** Right: NO STRENGTH (75 %), DIV over SUB (55), the limit at 200 degrees/s (60), s between 8 and 20 (75). Level-odds and no: FADE over SUM (50). After the amendment: NO STRENGTH still (93), right; VOLTAGE no better than IMAGED (70), wrong by a hair (0.11 and 0.10).

**WHERE THIS LEAVES THE APPEARANCE.** T5's voltage carries it (Parts 192, 204); no reading of that voltage removes it (202, 206); the one inhibitory cell whose wiring fits cannot (here). What is left is between T5's voltage and what it releases, which was taken as the voltage itself or as T4's step. Backlog `fly-lplc2-t5-calcium`: what is published of T5's own CALCIUM for a flash beside a moving edge. If calcium answers a flash as voltage does, this line should stop and say so.

## Part 211. DOES T5's OWN CALCIUM ANSWER A FLASH AS ITS VOLTAGE DOES, REGISTERED (2027-01-01; backlog `fly-lplc2-t5-calcium`; before any look-up of it)

**THE QUESTION.** T5's voltage to a dark bar flashed at its best place is 0.93 of its voltage to the bar passing (Part 192). What is that ratio, r, in T5's calcium, which stands nearer to its release? If small, the appearance could be lost between T5 and LPLC2; if not, this line has nowhere left to look in T5.

**HOW SMALL WOULD HAVE TO BE,** from Part 206's numbers for SUM, scaling everything that appears by r / 0.93 and leaving the growths:
- the 40 degree disc gives 81 and the growth at 200 degrees/s 8.8: a separation of 3 needs **r of 0.034 or under**;
- with the three fast speeds left out the weakest growth is 46.6: that needs **r of 0.18 or under**.

**WHAT COUNTS AS A READING.** One study, one indicator, T5's own axons or dendrites: the answer to a dark bar, spot or region a T5 cell sees, appearing and staying or flashed for 100 ms or more, over the answer to a dark edge or bar moving in the preferred direction, both the largest change, both local (a full screen is not: its surround silences T5, Fisher et al. 2015, already on file). Flashed at the best place. Read from the text or a table, or off a figure to within a tenth of its axis. Gratings standing and moving are noted and do not count. Another indicator's or T4's is noted and does not count.

**WHERE I LOOK,** at least: Fisher, Silies and Clandinin 2015; Haag, Mishra and Borst 2017 (eLife), which as I remember it flashes bars at single places on T4 and T5; Leong et al. 2016; Wienecke, Leong and Clandinin 2018; Salazar-Gatzimas et al. 2016 and 2018; Maisak et al. 2013; and what a search for T5, calcium and flash gives beyond them.

**THE VERDICT,** on the middle r of the studies that count:
- **LOST IN CALCIUM**, r of 0.034 or under: one step from voltage to calcium is fitted on T5's own numbers and put through Part 205's.
- **PARTLY LOST**, over that and 0.18 or under: the same step is fitted; the fast growths are said to be out of its reach beforehand.
- **NOT LOST**, over 0.18: no step is fitted. The line `fly-lplc2-*` on the appearance is closed: what T5 sends does carry it, and what silences it in LPLC2 is not known.
- **NOT KNOWN**, no study counts: the line is closed too, and the one recording that would open it again is named.

No command, no library and no gate: this is a look-up. Nothing of the engine changes by it, whatever the verdict.

**EXPECTED:** NOT LOST 65 %, NOT KNOWN 20 %, PARTLY LOST 13 %, LOST 2 %. Haag et al. count 65 %.

## Part 212. RESULT: NOT LOST; T5's CALCIUM ANSWERS A DARK FLASH AT ABOUT HALF, AND THE LINE ON THE APPEARANCE IS CLOSED (2027-01-01; Part 211's look-up)

`VERDICT: NOT LOST` (r about 0.5, where 0.18 would have helped the slow growths and 0.034 all of them)

| study, cells, indicator | one dark flash, best place | motion | r |
|---|---|---|---|
| Fisher, Silies and Clandinin 2015, Figure 3A: axons in layer C, GCaMP6f, dark bars for 0.5 s | 0.53 dF/F (the other place 0.34); base 0.09 | 1.06, two bars in the preferred order, 8 ms between | **0.50; 0.45 over the base** |
| Haag, Mishra and Borst 2017, Figure 2a: one T5 cell, GCaMP6m, dark spots of 5 degrees for 0.47 s | 1.4 | 2.6, two spots in the preferred order | **0.54** |
| the same, Figure 2e and f, the cells' mean: the two parts' sum is the answer less its nonlinear part, so each is at least half of that | 0.59 or more at 5 degrees; 0.49 or more at 8 | 1.08; 1.52 | 0.55 or more; 0.32 or more |

Read off the figures by eye, each to within a tenth of its axis.

**WHAT IS SOFT IN IT.**
- **The motion is one step.** Neither study shows, in the same units, a bar or edge that goes on moving; the registration did not foresee that. A longer motion may give more and r would be less: 2.6 times more for 0.18, 14 times for 0.034. Read strictly, no study counts and the word would be NOT KNOWN; that closes the line too.
- Fisher's axons are T4's and T5's together; the bars are dark, and T4 could answer their going.

**NOTED, NOT COUNTED.** Fisher's Figure 7: a grating that stands 1.5 s and then moves at 20 degrees/s, axons of layer A: 0.20 standing and 0.85 moving, base 0.03, **0.21 of it**. **And the standing answer hardly falls in 1.5 s, 0.20 to 0.16.** That is the nearest thing held to T5's answer to a lasting edge, and it says T4 and T5 do not let go quickly either: Part 206's second fact is no longer the detector's word alone. Their Figure 4: a standing dark bar 7 to 13 degrees wide gives 0.55 to 0.65, a full screen nothing above the floor. Maisak et al. 2013: nothing to a full field, layer by layer answers to a grating that reverses.

**LOOKED AT AND SILENT ON IT:** Wienecke et al. 2018 (flashes in voltage, calcium for moving gratings alone; calcium there more than twice as selective for direction as voltage), Leong et al. 2016 (noise), Salazar-Gatzimas et al. 2016 (noise and edges). **NOT READ:** Salazar-Gatzimas et al. 2018 (no open copy found) and Agrochao et al. 2020 (PNAS 117:23044; every copy tried refused the reader), whose abstract says T4 and T5's calcium encodes the place and polarity of stationary edges: the same way, in words.

**WHAT IT SAYS.** Calcium does take something off the flash: 0.93 of motion in voltage, about 0.5 here. That would divide the appearing disc by two where the slow growths need five and the fast ones twenty-seven. No step is fitted.

**THE LINE IS CLOSED** (Parts 189 to 212). What T5 sends carries a disc that appears, in voltage and in calcium; no reading of the T5 detector tried separates it from growth; Li17 cannot. LPLC2's near silence to it is real (Klapoetke et al. 2017) and **its cause is not known from anything I could find published.** What would open it again: T5's axons and LPLC2 imaged for the same dark disc that appears, stands two seconds and grows; or a recording of Li17. The engine is as it was before the line.

**AGAINST WHAT WAS EXPECTED.** Right: NOT LOST (65 %), and Haag et al. count (65 %).
