# Fly: are the visual inputs to the Giant Fiber in the male-cns data as wired cells? (2026-11-15; read-only; compact summary, no raw tables)

Source: Neuprint `https://neuprint.janelia.org`, dataset **`male-cns:v1.0`** (a fixed release; the server reports no timestamp for it), read with Cypher through `/api/custom/custom`. The token never appeared in chat, a command line or a file: it is a network secret of the environment and the session's proxy supplies it. License as the server declares it, CC-BY-4.0 (not independently re-confirmed); cite Janelia FlyEM, male-cns, via Neuprint. This is the sequel to `brain/FISH_VISUAL_INPUTS_WIP.md`, which found the zebrafish retinal and tectal inputs NOT to be wired cells.

## The answer

| question | answer |
|---|---|
| Are the Giant Fibers identified in the data? | **YES, by annotation:** type `DNp01`, instances `DNp01(GF)_R` (body 10001) and `DNp01(GF)_L` (body 10010). Their status is "Traced, Roughly traced". (The fish Mauthner cells were found by position only.) |
| Is there visual input to them as wired cells? | **YES.** Visual projection neurons give **11,252 of the 36,781 input synapses (31%)** of the two Giant Fibers, through 321 cells: **LC4 (126 cells, 6,362 synapses, 17.3%)** and **LPLC2 (185 cells, 4,862 synapses, 13.2%)**, plus five types of 1 to 20 synapses. |
| Sign? | **All 11,252 are from cells the server's predictions call cholinergic** (`celltypePredictedNt` acetylcholine, every one of the 321 cells; none gabaergic or glutamatergic). Acetylcholine as excitatory is the usual reading and is an **inference**, not a measurement of the synapse. |
| Does the chain run back to the photoreceptors as cells? | **YES in the data**, stage by stage (below). The optic lobes and the photoreceptors are inside the dataset as annotated cells. |
| What does the model take from this? | A real, signed, ipsilateral looming input: use the LC4 and LPLC2 population (or a subset, see below) as the visual layer, not a stimulus channel. What stays an assumption is the mapping from a stimulus to what an LC4 or LPLC2 cell sees (its receptive field), which this note does not derive. |

## What was queried (all at `male-cns:v1.0`)

1. **The Giant Fiber input, hop 1** (1,465 edges, 1,271 presynaptic cells, 36,781 synapses; right Giant Fiber 16,054 from 697 cells, left 20,727 from 768): by superclass `cb_intrinsic` 18,914 (the largest, mixed neurotransmitters: acetylcholine 7,850, gaba 9,232, glutamate 1,706), `visual_projection` 11,252, `descending_neuron` 2,829, `ascending_neuron` 1,578, `vnc_intrinsic` 1,274, `cb_sensory` 709, the rest under 100. 26 edges (164 synapses) come from cells with no type. Every cell has a `predictedNt` and a `consensusNt`, so no input is unsigned.
2. **Laterality.** Every LC4 and LPLC2 synapse onto a Giant Fiber is ipsilateral: the right Giant Fiber receives only from right-side cells (LC4 2,580, LPLC2 2,220 synapses), the left only from left-side cells (LC4 3,782, LPLC2 2,642).
3. **The population, not a few cells.** LC4 cells give a median 51 synapses each onto their Giant Fiber (maximum 86), LPLC2 a median 27 (maximum 64): the Giant Fiber pools nearly all of its 311 looming cells. **The 20 strongest of each type (40 cells) carry only 21% of the LC4/LPLC2 input (6.5% of all the Giant Fiber's input); the strongest 50 of each (100 cells) carry 47%.** A few-dozen cell model is a thin sample of the pooling and needs its weights scaled for that.
4. **Hop 2: what feeds the 311 LC4 and LPLC2 cells** (166,663 edges, 659,966 synapses, 41,636 presynaptic cells): optic-lobe intrinsic cells 522,714 (79%), visual projection neurons 87,488 (13%; LPLC2 onto LPLC2 is the largest single type, 49,080), central-brain intrinsic 23,184, visual centrifugal 23,108. The strongest optic-lobe types: T2 (46,366), TmY3 (45,917), Tm4 (38,892), Tm5Y (29,372), the motion cells T5a to d and T4a to d (about 120,000 together), Tm2, Tm3, Tm20, Tm37.
5. **Hop 3, aggregated by type on the server** (28,198,329 synapses into the 41,636 hop-2 cells): the lamina cells **L1 to L5, C2, C3 and Lawf1/2 are present** (L2 420,473, L5 277,320, L4 174,926, L1 146,801, L3 134,533 synapses); the photoreceptors **R7 and R8 (all subtypes) appear at this hop** (43,824 synapses, 0.16%: they reach the medulla's Tm and Dm cells directly). R1 to R6 are the next stage out: on a sample of 200 R1-R6 cells their strongest targets are lamina L1 (5,306 synapses from 190 of the 200), L2 (5,255 from 184) and L3 (943 from 168), as expected.
6. So **the chain photoreceptor (R1-R8) to lamina (L1-L5) to medulla (Mi, Tm, TmY) and motion cells (T4/T5) to lobula columnar cells (LC4, LPLC2) to the Giant Fiber exists in the data as annotated, signed-by-prediction cells.** Counts at each stage above; the cell counts at hop 3 are not stated because the batch aggregation counts a presynaptic cell once per batch.

## The circuit file

`vendor/male-cns/giant-fiber-visual-circuit.json`, built by `tools/maleCnsVisualCircuit.py` (read-only, no token handling, not gated): **42 neurons** (the two Giant Fibers and, per Giant Fiber, its 10 strongest LC4 and 10 strongest LPLC2 cells), **369 edges, 3,894 synapses** (2,357 onto the Giant Fibers, 1,537 among the LC cells, 12 from a Giant Fiber), every cell cholinergic by prediction, every LC to Giant Fiber edge ipsilateral. The shape follows `giant-fiber-circuit.json` (`neurons`, `edges` as `[from, to, weight]`) with side, superclass and the predicted neurotransmitters on each neuron; **no skeletons** (`--skeletons` fetches them; not run: it makes the file megabytes). The LC to LC edges are real and matter: LC4 to LC4 (119 edges) and LPLC2 to LPLC2 (176 edges) are lateral connections inside each population. The rule is the 10 strongest by synapses with the lower body id first on a tie; to use the whole population run it with `--per-side-type 100` (311 LC cells).

## What this gives the Escape model, and what it does not

* **Gives:** a wired, ipsilateral, cholinergic looming input of two cell types with real synapse counts onto a Giant Fiber that the data itself labels; the lateral wiring inside each type; and the stages behind them if the model ever wants the optic lobe.
* **Does not give:** (a) what stimulus makes an LC4 or LPLC2 cell fire (looming selectivity is from the literature, not checked here) and where each cell looks (its position in the visual field: retinotopy was not derived, only the cells and counts); (b) the sign of the synapse, only the predicted neurotransmitter of the cell; (c) the Giant Fiber's output side, which the existing `giant-fiber-circuit.json` (GFC1 to 4) covers; (d) an escape behaviour.

## NOT CHECKED

* Looming selectivity and receptive fields of LC4 and LPLC2 (what the model's input should be); retinotopic position of each cell (the skeletons were not fetched).
* Whether the Giant Fiber's input synapses are excitatory (neurotransmitter prediction only); how confident the predictions are (`predictedNtConfidence` was not read).
* Proofreading status beyond the server's own `status` (the Giant Fibers are "Roughly traced"; the LC cells' status was not tabulated).
* Hop 3 per-cell counts; R1 to R6 beyond the 200-cell sample; the 1,271 hop-1 partners other than the visual projection neurons (cb_intrinsic is 51% of the input and was not typed in detail).
* The token's scope beyond this dataset; the `neuprint.janelia.org` host stays on the environment's allow-list until removed.

## FOLLOW-UP 1, REGISTERED (2026-11-30, before any value is read): THE SIGNS, THE TRACING AND THE OTHER INPUTS OF THE GIANT FIBER, FROM THE PUBLIC RELEASE TABLES (backlog `fly-gf-input-signs`)

### Why
This note's NOT CHECKED list leaves three things open: how confident the cholinergic predictions of the LC4 and LPLC2 inputs are (`predictedNtConfidence` was not read), the proofreading status of the input cells (only the Giant Fibers' was seen: "Roughly traced"), and what the 1,271 other hop-1 partners are (cb_intrinsic is half the input and was not typed). Neuprint now refuses every query without a token (`/api/custom/custom` answers 401, "authentication required ... including public datasets", read 2026-11-30), and this sandbox holds none. The questions are answered instead from the release's public flat tables, which `vendor/male-cns/PROVENANCE.md` already uses for three circuits and whose route `tools/maleCnsFlatExtract.py --check` showed reproduces Neuprint's edges for two.

### The data (downloaded 2026-11-30 from `https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/`, no credential; held outside the repo)
| table | bytes | sha256 |
|---|---|---|
| `body-annotations-male-cns-v1.0-minconf-0.5.feather` | 14,483,314 | `2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2` (the same as PROVENANCE.md's) |
| `body-neurotransmitters-male-cns-v1.0.feather` | 43,282,834 | `95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621` |
| `connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather` | 502,169,298 | `5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e` (the same as PROVENANCE.md's) |

Only the schemas were read before this registration (column names and types, no rows). The neurotransmitter table has, per body: `predicted_nt` and `predicted_nt_confidence` (the cell's own), `celltype_predicted_nt` and `celltype_predicted_nt_confidence` (pooled over its type), `consensus_nt`, and `ground_truth`. The annotations have `statusLabel` and `status`. **There is no per-EDGE confidence in these tables**: the backlog asked for "predictedNtConfidence for the LC4 and LPLC2 to Giant Fiber edges"; a synapse's transmitter is its presynaptic cell's, so the cell's own confidence is read in its place, and the difference is said here once.

### The populations
The Giant Fibers are the bodies typed `DNp01` (10001 and 10010 in this note). **The inputs** are every row of the significant-only weights whose `body_post` is a Giant Fiber. **The LC inputs** are the input cells typed `LC4` or `LPLC2`.

### The questions and their readings
**Q1, THE SIGN OF THE LOOMING INPUT.** For every LC4 and LPLC2 input cell: its `consensus_nt`, its own `predicted_nt` and `predicted_nt_confidence`, its type's `celltype_predicted_nt` and confidence, and `ground_truth` for the two types and for DNp01. Reading, one of three:
- `THE CHOLINERGIC SIGN HOLDS` when (a) every LC input cell's `consensus_nt` is acetylcholine, (b) each of the two types' `celltype_predicted_nt` is acetylcholine with confidence at least 0.8, (c) at least 90 % of the LC-to-Giant-Fiber synapses come from cells whose own `predicted_nt` is acetylcholine at confidence at least 0.5, and (d) no `ground_truth` given for LC4 or LPLC2 says otherwise;
- `THE SIGN IS IN DOUBT` when a `ground_truth` for LC4 or LPLC2 is not acetylcholine, or a type's confidence is below 0.5, or cells whose `consensus_nt` is not acetylcholine carry at least 5 % of either type's synapses onto the Giant Fibers;
- otherwise `THE CHOLINERGIC SIGN HOLDS WEAKLY`, naming which of (a) to (c) failed.
Acetylcholine as EXCITATORY stays an inference about the receptor (nicotinic), stated as such whatever this reads.

**Q2, THE TRACING.** The `statusLabel` of the two Giant Fibers and, for the LC inputs and for all inputs, the synapse share by `statusLabel`. Reading: `THE LOOMING INPUT IS FROM TRACED CELLS` when at least 95 % of the LC-to-Giant-Fiber synapses come from cells whose `statusLabel` contains "Traced" (Traced or Roughly traced), else `x % OF THE LOOMING INPUT IS FROM CELLS NOT TRACED`, x the share. The share labelled exactly "Traced" is reported beside it.

**Q3, THE OTHER INPUTS.** Every input type with its synapses onto each Giant Fiber, its cells, its superclass, the synapse-weighted majority `consensus_nt` of its cells and its `celltype_predicted_nt_confidence`; the 15 largest types by synapses listed (the visual ones included, marked); and the whole input's synapses by `consensus_nt` (acetylcholine, GABA, glutamate, and the rest by name, with unknown counted as such). Reported, no verdict: the cholinergic share, the GABA share and the glutamate share. Glutamate is reported on its own: in the fly central brain it is often inhibitory (through GluCl), which is an inference and is not folded into either share.

**Q4, THE CROSS-CHECK AGAINST NEUPRINT.** This note's Neuprint reading (2026-11-15): 36,781 input synapses from 1,271 cells; LC4 6,362 synapses from 126 cells, LPLC2 4,862 from 185. The flat significant-only table is a filtered edge set, so it may differ. Reading per number: `AGREES` within 2 %, else `DIFFERS (flat n against Neuprint m)`. A difference is reported, not repaired.

### What will be built
`tools/maleCnsGfInputs.py` (reads the three tables by path, needs pyarrow, writes one JSON; downloads nothing) and its output `vendor/male-cns/giant-fiber-input-signs.json`: the per-type tables of Q1 to Q3 and the per-cell rows of the LC inputs (body, type, side, synapses onto each Giant Fiber, the transmitter fields, statusLabel), the four readings computed by the tool from the rules above, the tables' sha256 and the date. The tables themselves stay out of the repo. Not gated, as `giant-fiber-visual-circuit.json` is not; the tool's readings are re-derived by running it again on the same tables (same bytes out). The data file is committed before it is read, then read once here.

### Expectations, recorded BEFORE anything is read
Q1: HOLDS 75, HOLDS WEAKLY 20, IN DOUBT 5. Both types' confidence at least 0.8: 75. A `ground_truth` given for LC4 or LPLC2: 30 (acetylcholine if given: 95). Q2: TRACED (at least 95 %) 70; the share labelled exactly "Traced" above 80 %: 55; the Giant Fibers labelled anything other than a "Traced" label: 10. Q3: cholinergic share of all input between 45 and 65 %: 55; GABA share above 20 %: 65; glutamate share above 5 %: 55; the largest single input type is LC4: 60. Q4: the total synapses AGREE within 2 %: 60; LC4 and LPLC2 each AGREE: 70.

### What this does NOT say
A predicted transmitter is a prediction from the EM images, not a measurement of the synapse; a cell's confidence is the classifier's, not a probability that the synapse excites. Proofreading labels are the release's. Nothing here gives a receptor, a synaptic strength in physiological units, or a behaviour.

## FOLLOW-UP 1, RESULT (2026-11-30): THE LOOMING INPUT'S SIGN HOLDS -- LC4 AND LPLC2 ARE CHOLINERGIC BY GROUND TRUTH, NOT ONLY BY PREDICTION; A THIRD OF THE GIANT FIBER'S INPUT IS PREDICTED GABAERGIC; THE INPUT CELLS ARE "ROUGHLY TRACED" AT BEST
Read from `vendor/male-cns/giant-fiber-input-signs.json` (built by `tools/maleCnsGfInputs.py` from the three tables registered above, same sha256; run twice, the same bytes), committed before it was read and read once. **Seen before the commit, said plainly:** the tool's one-line summary printed three counts (1,455 edge rows, 1,261 input cells, 311 LC cells), which bear on Q4; nothing else.

**The readings, as the tool printed them:** Q1 `THE CHOLINERGIC SIGN HOLDS`. Q2 `57.2 % OF THE LOOMING INPUT IS FROM CELLS NOT TRACED` (read the caveat below before quoting it). Q4 `AGREES` on all six numbers.

**Q1, the sign.** Every one of the 311 LC input cells (LC4 126, LPLC2 185) has `consensus_nt` acetylcholine and its own `predicted_nt` acetylcholine; the cells' own confidences run from 0.90 to 0.97 for LC4 and 0.83 to 0.96 for LPLC2 (every one at least 0.5, so condition (c) is 100 %); the type-level confidences are 0.960 (LC4) and 0.952 (LPLC2). **And the release gives a `ground_truth` of acetylcholine for both types** -- an experimentally established transmitter, not the image classifier's guess; it gives none for DNp01. So the looming input's transmitter is no longer only a prediction. That it EXCITES is still an inference about the receptor (nicotinic), as registered.

**Q2, the tracing -- and a label the registration did not foresee.** The release labels the cells finer than this note's Neuprint reading saw: of the 11,224 LC-to-Giant-Fiber synapses, 4,800 (42.8 %) come from cells labelled `Roughly traced` and 6,424 (57.2 %) from cells labelled `Prelim Roughly traced`; **none is labelled `Traced`** (0 %, the reported share). The registration defined traced as "a statusLabel containing Traced (Traced or Roughly traced)"; the tool took the parenthetical's two labels exactly, so `Prelim Roughly traced` counts as NOT traced and the printed reading is 57.2 %. Read by the word "containing" instead it would be 100 % and the other reading. **I report the printed one and both numbers, and do not choose between them after seeing the data:** the honest summary is that the whole looming input comes from cells that are roughly traced at best, more than half of it at a preliminary stage. The two Giant Fibers are `Roughly traced`. Over all inputs: Roughly traced 19,147 synapses, Prelim Roughly traced 15,493, Reviewed 1,363, RT Hard to trace 732.

**Q3, the other inputs.** 36,735 synapses from 1,261 cells, by the input cell's `consensus_nt`: **acetylcholine 23,468 (63.9 %), GABA 11,191 (30.5 %), glutamate 1,928 (5.2 %)**, unclear 142, dopamine 3, histamine 2, octopamine 1. The largest types: LC4 6,362 and LPLC2 4,862 (visual, cholinergic), then DNp70 1,416 (2 descending cells, cholinergic), PVLP122 1,216 and SAD064 1,215 (cholinergic), **SAD073 1,177 (4 cells, GABA, the largest inhibitory input)**, PVLP010 711 (glutamate), PVLP123 620, PVLP151 603, CL038 549 (glutamate), **JO-B1_a 545 (14 Johnston's-organ sensory cells, cholinergic, and lopsided: 518 onto the left Giant Fiber, 27 onto the right)**, CL367 537 (GABA), AN12B001 525 (GABA, ascending), DNpe042 494, PVLP062 486; then GNG300 474 and SAD109 360 (GABA). 454 types in all.

**Q4, the cross-check.** Total 36,735 synapses against Neuprint's 36,781 (-0.13 %), 1,261 cells against 1,271; LC4 6,362 from 126 cells and LPLC2 4,862 from 185 -- **exactly** Neuprint's. The public significant-only table and the Neuprint query give the same looming input.

**What this changes for the model.** The LC4/LPLC2 to Giant Fiber input can be taken as excitatory with the receptor as the only inference left. But **the Giant Fiber is not a pure looming integrator in the data: about 31 % of its input synapses are from cells predicted GABAergic** (SAD073, CL367, AN12B001, GNG300, SAD109 the largest), and the escape model's Giant Fiber (Ache's, and Part 44's population coupling in `brain/FLY_RETINOTOPY_RF_WIP.md`) has no inhibitory input. What drives those cells is not read here. The Giant Fibers' OWN transmitter prediction is weak (cell confidences 0.50 and 0.56, type 0.53, no ground truth): that concerns their output, not this question, and is noted for whoever wires the Giant Fiber onward.

**Expectations, hit and missed (registered above).** Held: Q1 HOLDS (75); both types' confidence at least 0.8 (75); a ground truth, if given, acetylcholine (95); the Giant Fibers carry a traced label (90); the cholinergic share between 45 and 65 % (55: 63.9); GABA above 20 % (65: 30.5); glutamate above 5 % (55: 5.2, by 0.2); the largest type LC4 (60); the total and both LC types AGREE (60, 70). Missed: **a ground truth given for LC4 or LPLC2 (I gave it 30; both have one); Q2 TRACED at 95 % (70; the printed reading is 57.2 % not traced, on the label I did not foresee); the share labelled exactly Traced above 80 % (55; it is 0).**

**What this does NOT say.** The transmitters of the 1,261 cells other than LC4 and LPLC2 are predictions (only the two LC types' ground truth was read); a cell's confidence is the classifier's. GABA and glutamate are read as inhibitory only by inference. The tracing labels are the release's, and `Prelim Roughly traced` means more of these edges may still change. No receptor, no synaptic strength in physiological units, no behaviour.

**CORRECTION to FOLLOW-UP 1's result (2026-11-30, the same day):** it said "the escape model's Giant Fiber (Ache's ...) has no inhibitory input". **That is wrong.** `brain/flyGfLoomModel.mjs` (Ache et al. 2019) has two inhibitory terms: `V_i1`, a tonic inhibition sigmoid in the disc's size (about -0.47 mV at 90 degrees; "source cells not identified"), and `V_i2`, a small LC4-dependent Gaussian of size (peak -0.52 mV at 26 degrees). What the model lacks is not inhibition but its SOURCE: neither term is tied to cells. FOLLOW-UP 2 asks the data for candidates.

## FOLLOW-UP 2, REGISTERED (2026-11-30, before any value of the inhibitory cells' inputs is read): WHERE COULD THE MODEL'S TWO INHIBITORY TERMS COME FROM?

### Why
FOLLOW-UP 1 found 30.5 % of the Giant Fibers' input synapses from cells predicted GABAergic (SAD073, CL367, AN12B001, GNG300, SAD109 the largest types) and 5.2 % glutamatergic. Ache's model carries two inhibitory terms with no cells behind them: `V_i1` (tonic, size-dependent) and `V_i2` (LC4-dependent). If a GABAergic input of the Giant Fiber is itself driven by LC4, it is a candidate for `V_i2` (feedforward inhibition from the same looming cells); if one is driven by other visual projection neurons, it is a candidate for `V_i1`. If neither, the inhibition the data shows is not visual, and the model's inhibitory terms have no candidate in the Giant Fiber's direct inputs. What has been SEEN before this registration: FOLLOW-UP 1's tables (the Giant Fiber input types, their synapses and their predicted transmitters); NOT seen: what any of them receives.

### The data
The three tables of FOLLOW-UP 1, the same files (same sha256), no new download.

### The populations
**The inhibitors:** every input cell of either Giant Fiber whose `consensus_nt` is GABA (FOLLOW-UP 1's definition of an input: a significant-only row onto a DNp01 body). **The glutamatergic inputs** are treated the same way and reported, with no verdict (their sign in the fly central brain is an inference). **An inhibitor's input:** every significant-only row whose `body_post` is that cell, by presynaptic type (`type` from the annotations, the weights' `type_pre` where the body has none, else "(untyped)") and superclass.

### The questions and their readings
**Q1, AN LC4-DRIVEN INHIBITOR (the candidate for `V_i2`).** For each GABAergic input TYPE with at least 200 synapses onto the two Giant Fibers together: the share of its cells' input synapses that come from LC4. Reading: `AN LC4-DRIVEN INHIBITOR IS IN THE DATA: <types>` naming every such type at which the share is at least 10 %, else `NO LC4-DRIVEN INHIBITOR AMONG THE GIANT FIBER'S INPUTS`.

**Q2, A VISUALLY DRIVEN INHIBITOR (the candidate for `V_i1`).** For the same types: the share from visual projection neurons (superclass `visual_projection`) OTHER than LC4, and the three largest such source types. Reading: `A VISUALLY DRIVEN INHIBITOR IS IN THE DATA: <types (their main visual sources)>` for every type at which that share is at least 10 %, else `NO VISUALLY DRIVEN INHIBITOR AMONG THE GIANT FIBER'S INPUTS`. LPLC2's share is reported in its own column (it is the size-tuned cell, and `V_i1` is a function of size).

**Q3, WHAT DRIVES THE INHIBITION AS A WHOLE (reported, no verdict).** Over all GABAergic inputs, each cell's input composition weighted by its synapses onto the Giant Fibers: the shares by presynaptic superclass, the shares from LC4, LPLC2 and all visual projection neurons, from sensory cells (superclass `cb_sensory`, the Johnston's organ cells among them), and from the Giant Fibers themselves (recurrent); the ten largest presynaptic types. The same for the glutamatergic inputs.

**Q4, THE TWO-STEP PATHS AGAINST THE DIRECT ONE (reported).** For each of LC4 and LPLC2: its direct synapses onto the Giant Fibers, and the sum over GABAergic inputs of (synapses from that LC type into the inhibitor) x (the inhibitor's synapses onto the Giant Fibers) / (the inhibitor's total input synapses) -- an index of how much of each LC type's drive reaches the Giant Fiber through inhibitors, in synapse units, not a physiological weight.

### What will be built
`tools/maleCnsGfInhibition.py` (the three tables by path, pyarrow, one JSON; downloads nothing; prints only what it wrote) and `vendor/male-cns/giant-fiber-inhibition.json`. Committed before it is read, then read once here. Not gated (as FOLLOW-UP 1's).

### Expectations, recorded BEFORE anything is read
Q1: an LC4-driven inhibitor exists 35. Q2: a visually driven (non-LC4) inhibitor exists 50; if one exists, LPLC2 is its largest visual source 30. Q3: the visual share of the inhibition (weighted) above 25 % 30; the sensory share above 10 % 45 (the SAD types sit in the auditory/antennal mechanosensory region); recurrent input from the Giant Fibers above 1 % 20. Q4: the LC4 two-step index is under 10 % of LC4's direct synapses 75.

### What this does NOT say
A predicted-GABAergic input is not shown to inhibit the Giant Fiber (receptor and sign are inferences); synapse counts are not strengths; a candidate source for a model term is not that term's mechanism. Nothing here changes `brain/flyGfLoomModel.mjs`.
