# Sprite stacking, built natively in three.js (Round C) -- register first, code after

*Registered 2026-12-19, before any code of this round exists. The file is committed before `render/spriteStack.mjs` is.*

## 0. What this is, and what it is not

Keith asked (2026-12-19) whether the engine could do sprite stacking, after reading about `danielwh2/ply2d` (MIT, zero dependencies,
a CPU 2D rasteriser). ply2d offers two routes: vendor it as a 2D layer, or build the same technique natively in three.js as one
instanced alpha-tested quad per slice. Keith chose the second: "the native build of ply2d". **ply2d is not vendored, not copied and not
run here.** What is taken from it is the idea (a model as a stack of horizontal 2D slices, each drawn one voxel higher than the one
below, the whole stack turned as a group), which is old and common to sprite-stacking games. Nothing in this round depends on ply2d's code.

What the engine already has, read before registering (nothing in this list was run for this round):

* `ui/assetVoxelizer.js` `voxelizeObject(THREE, root, {resolution, fill, liquidTest})`, whose `toJSON()` is `{dims, voxelSize, origin,
  voxels: [x, y, z, r, g, b, liquid]}`. It uses `document.createElement` only inside a `try` for a textured map, so an untextured model
  voxelises in node. **That is the input; the round does not write a second voxeliser.**
* `tools/voxImporter.js` / `tools/voxExporter.js` (MagicaVoxel), `render/spriteSlice.mjs` (cuts a *drawn* sheet into frames -- a different
  thing, it does not stack), `render/spriteAtlas.js` (eight procedural particle cells -- not this), `fx/spritemesh/spriteMesh.js`
  (extrudes one sprite into a mesh -- not this). `voxel/` and `render/voxelRaymarchPass.js` draw voxels as geometry or by ray-marching.
  **None of them stacks slices.** A search for "sprite stack" in the tree found nothing.
* three r186 in `vendor/three`, headless Chromium with SwiftShader (WebGL2) through `tools/ship/playwrightResolve.mjs`
  (`webglLaunchArgs`). The gates' browser half follows `tools/ship/avatarFraming-selfcheck.mjs`'s route-fulfilment pattern.

**The technique, stated so the rows can be read.** A model is cut into horizontal slices, one RGBA image per voxel layer. Each slice is a
quad drawn in the plane of its layer, alpha-tested (a texel is solid or it is not: no blending), and the camera looks down and a little
forward, so each layer sits `lift` pixels higher on screen than the one below it. Turn the group about the vertical axis and the picture turns.
Between a true voxel model and its stack there is one geometric difference: a view ray crosses each slice plane at ONE point, so it tests
one texel per layer, where the true model would test every cell the ray passes through between the planes. How far that matters depends on
how slanted the ray is. The slant is called **lean** below: the number of cells a ray advances horizontally per layer it descends,
`lean = lift / tilt` for the view in section 2. **That the slices come apart at a slanted view is from how the technique works and from
ply2d's description of it; it is not measured here until the G rows read it.**

## 1. The build (named now, so what is built is not chosen after the reads)

* `render/spriteStack.mjs` -- pure, no GL, no three: `stackFromVoxels` (voxel list to slices and an atlas), `quarterTurn` (exact sine and
  cosine at multiples of 90 degrees), `cpuRaster` (the reference raster of the stack), `voxelRaster` (the ground truth: a ray walked through
  the voxel grid), `gapReport` (the two compared), and the shader text the page and the gates share.
* `render/spriteStackThree.js` -- the three.js side: one `InstancedBufferGeometry`, one `ShaderMaterial`, one draw call for N stacks.
* `tools/ship/spriteStack-selfcheck.mjs` (pure, node only) and `tools/ship/spriteStackRun-selfcheck.mjs` (headless WebGL2: GPU against
  `cpuRaster`, and the cost at 100 and 1000 stacks). A demo page `sprite-stack.html` if the census gates take it without a raise.
* Every row is sabotaged (break the guarded thing, watch the row go red by name, restore, md5-check) and the sabotage is logged in the
  gate's header only after it was run. No registered bound is moved after a read.

## 2. The view, frozen here

A pixel is `(sx, sy)`; a point of the stack in its yawed frame is `(x', y, z')` with `y` up. `sx = k * x' + ox`, `sy = k * (tilt * z' - lift * y) + oy`.
`k` is pixels per texel across, `tilt` how much of a texel's depth shows, `lift` how many texel-heights one layer is raised. Two views are
frozen for the exactness rows, both with `lean = 1` and both with every product `k*tilt`, `k*lift` a whole number of pixels so that at quarter
turns every texel edge lands on a pixel edge: **V1: k 3, tilt 1, lift 1** and **V2: k 4, tilt 0.5, lift 0.5**. A third, **V3: k 4, tilt 1, lift 0.5**
(lean 0.5), is used by the G rows. The view ray through a pixel moves along `(0, tilt, lift)` in `(x', y, z')`; a point is nearer the camera the
larger `tilt*y + lift*z'` is, which is what the depth buffer is fed. Slice `i` is the quad at height `y = i` covering the layer's footprint.
Colour is the voxel's own `r, g, b`, written without lighting or tone mapping (`outputColorSpace` linear, no sRGB decode of the atlas), so a
pixel's bytes are the voxel's bytes.

## 3. The rows, each with my probability (frozen here; a bound is not moved after a read)

**The model is the real voxeliser's output** for a three.js primitive group (a box body, two cylinder wheels, a sphere on top, vertex-less
material colours), at resolution 24. **Pure rows run in node on any machine. E rows read on any adapter (SwiftShader here, the rig's GPU there).
T rows are SCORED only on the rig's hardware adapter; SwiftShader's run of the same gate is a described reading, not a scored one.**

| id | forecast | % |
|---|---|---|
| P1 | `stackFromVoxels` on the real `toJSON()`: the number of solid texels in the slices equals the voxel count exactly, and every voxel is one texel at its `(x, z)` in slice `y` with its own colour (exact) | 97 |
| P2 | `cpuRaster` at lean 0 (top-down: tilt 1, lift 0) equals `voxelRaster` for every pixel, coverage and colour, at all four quarter-turn yaws | 95 |
| P3 | `cpuRaster` at yaw 90 equals `cpuRaster` of the voxel list turned 90 degrees and re-stacked at yaw 0, pixel for pixel after the origin shift (an independent construction of the same picture) | 90 |
| G1 | at lean 0 the stack misses none of the true model's covered pixels and the colours agree on all of them | 97 |
| G2 | at lean 1 (V1 and V2, yaw 0) the stack misses at most 3 percent of the true model's covered pixels | 55 |
| G3 | at lean 2 (tilt 0.5, lift 1, k 4, yaw 0) the stack misses at least 10 percent of them | 65 |
| G4 | the miss fraction is non-decreasing over lean 0, 0.5, 1, 2 (yaw 0) | 80 |
| G5 | the same lean-2 view with two slices per voxel layer (one at `y = i`, one at `y = i + 0.5`) misses at most half what the one-slice stack misses | 70 |
| E1 | the GPU render equals `cpuRaster` byte for byte (RGBA, every pixel) at yaws 0, 90, 180, 270 in V1 and in V2 | 80 |
| E2 | at yaws 17, 45 and 123 degrees in V1, at most 0.5 percent of the covered pixels differ from `cpuRaster` | 70 |
| E3 | with 100 stacks and with 1000 stacks of the model, `renderer.info` reads one draw call and exactly `2 * stacks * slices` triangles | 97 |
| E4 | permuting the instances' order does not change a pixel (the depth test, not the draw order, decides what is in front) | 85 |
| T1 | on the rig's hardware adapter the median frame at 1000 stacks (about 24,000 quads) at 1280 x 720 is at most 16.7 ms, the frame read back to include the GPU's work | 60 |
| T2 | on the rig the 1000-stack median is at least 5 times the 100-stack median (the cost scales with the count, not a fixed floor) | 35 |
| T3 | the Run gate takes 120 s or less on the rig | 70 |

T2 is the one I expect to miss: at 100 stacks (about 2,400 quads) a fast GPU finishes in well under a millisecond and the read-back that makes
the frame honest is a fixed cost, so the ratio is probably under 5. It is registered anyway, with its low probability, so the miss is a reading.
G4 is graded on the four numbers read as given; ties count as non-decreasing.

## 4. What each miss would say

* **P1 or P2 or P3 missed:** the stacking itself is wrong (a slice out of order, a colour lost, the quarter turn built on the wrong centre). Fix
  it before any GPU row is read, and say which.
* **G1 missed:** the ground truth and the stack disagree even looking straight down, so the ground truth (or the plane height convention) is wrong,
  not the technique. Fix the reference, say so, and do not read G2 to G5 until it holds.
* **G2 missed (above 3 percent):** a lean-1 stack is gappier than the folklore (one slice per voxel at 45 degrees) says. That is a finding about the
  technique, reported as the number it is. **G3 missed (below 10 percent):** the lean-2 gaps are smaller than I expected on a model this size; it
  is reported, and the mitigation row G5 is then read against the smaller base. **G5 missed:** halving the layer pitch does not buy back half the
  gaps; the real fix is something else (thicker slices, or a lean limit), and the demo page would say lean 1 is the limit.
* **E1 missed:** the GPU and the reference disagree where they should be identical. First suspects, in order: the alpha test or the atlas
  sampling (a texel border), the colour space, the depth ties at equal heights, the viewport origin. The row names the first differing pixel and its
  two values. It is fixed, not budgeted away; if the cause is the adapter (SwiftShader against the rig), both readings are reported and neither is dropped.
* **E2 missed:** arbitrary yaws differ from a point-sampled reference by more than rounding. Reported as a fraction with where the pixels are
  (edge or interior), as `tools/ship/pixelWorst.mjs` asks.
* **E3 or E4 missed:** the "one draw call for N stacks" claim is false, or the depth does not order the stacks.
* **T1 missed:** 1000 stacks are not free at that size on the rig's adapter; the demo page's default count is then set from what was read, not
  from this forecast. T2 and T3 missed: said, no consequence for the technique.

## 5. Not in this round

ply2d itself (its rasteriser, importers, IK and adapters); lighting or per-slice shading; animation of the slices (a walking character is a
different stack per frame and is a later round); sorting of stacks front to back to save overdraw; a perspective camera (the "free camera"
folklore is the same lean effect with the lean varying across the screen, and the G rows read the orthographic case only); MagicaVoxel import
(the voxel list is the same shape, so `tools/voxImporter.js` can feed it later); WebGPU / TSL (the stack is the WebGL2 route here).

## 6. The order

Register (this file, committed first) -> `render/spriteStack.mjs` and its pure gate -> sabotage sweep -> the three.js builder and the Run gate -> read SwiftShader
ONCE (described) -> sweep the Run gate -> census gates -> push -> ask the rig for the Run gate -> read the rig's result ONCE and score every row against the table
above, reporting the wrong forecasts. Nothing in sections 0 to 5 is edited after the code exists; readings are appended below as section 7 onward.

## 7. WHAT WAS BUILT AND READ (2026-12-19, in the session that built it; Linux, SwiftShader; sections 0 to 6 above are as registered and are not edited)

**What exists.** `render/spriteStack.mjs` (the data, the reference raster, the ground-truth raster, the shaders), `render/spriteStackThree.js` (one instanced draw call for N stacks), `render/spriteStackModel.mjs` (the demo group), `sprite-stack.html` (the page, linked on server.html beside the voxel viewer),
`tools/ship/spriteStack-selfcheck.mjs` (pure, about 0.5 s) and `tools/ship/spriteStackRun-selfcheck.mjs` (headless WebGL2, about 3 s here). 44 sabotages of the module and the three.js side (M1 to M31 and T1 to T12, T7 replaced by T7b), each run against both gates, 6 of the Run gate's own rows (R1 to R8; the numbering skips R5 and R7, which were never written) and 5 of the page (H1 to H5): all red by name except two equivalent
mutants, each explained in the gate's header (M18, the true raster's clip, which only shortens a walk the per-cell bounds test already bounds; T7, `alpha: false`, which three r186 ignores because it hard-codes `alpha: true` in the context attributes).

**The pure rows, read once here (they need no GPU, so this is their registered read).** P1 HELD (3690 solid texels for 3690 voxels, each at its own cell with its own colour). P2 HELD (lean 0, all four quarter turns: 0 of 6144 covered pixels differ). P3 HELD (V1 and V2 at 90, 180, 270: 0 differ). G1 HELD (0 missed, 0 extra, 0 colours).
**G2 MISSED**: at lean 1 the stack misses 3.97 percent of the true model's covered pixels in both V1 (216 of 5445) and V2 (192 of 4840), against the bound of 3. **G3 MISSED**: at lean 2 it misses 5.42 percent (384 of 7088), against the bound of at least 10. G4 HELD (0.00, 2.48, 3.97, 5.42 percent at lean 0, 0.5, 1, 2).
G5 HELD, **exactly at its bound**: two slices per layer misses 192 pixels where one slice misses 384 (at most half is 192), at 36 quads a stack against 18. Forecasts: P1 97, P2 95, P3 90, G1 97, G4 80, G5 70 held; G2 (55) and G3 (65) missed. Reported as read; no bound moved.
What the two misses say, in plain words: a stack of one slice per layer is gappier than I forecast at lean 1 (4 percent against my 3) and LESS gappy than I forecast at lean 2 (5.4 percent against my at-least-10). The gaps grow with the lean, as forecast (G4), but slowly on this model. This is ONE model, 24 voxels long; it is not a statement about other models.

**Two things I looked at after seeing G2 and G3, labelled UNREGISTERED in the gate's own output.** (1) Is the miss the plane convention (a stack drawn at each layer's bottom face loses the model's top face)? I added `phase` and read it at 0, 0.5 and 1: **the miss is identical, 3.97 percent at lean 1 and 5.42 percent at lean 2, at every phase, and the missed pixels are the same pixels.** So it is not the convention. (2) Where is it? At V2, all the missed pixels lie in rows 24 to 33 of a silhouette that covers rows 24 to 81, the top 17 percent of its height (the model covers rows 24 to 81): where the sphere's cap narrows to a few voxels per layer. That is where the slices separate. I did not test why beyond that; "a narrowing cap is where a ray can pass through a layer's voxel without crossing a plane inside it" is my reading, not a measurement.
One more consequence of the same geometry, from the hand-derived fixture and not a measurement of the model: a ONE-voxel model at lean 1 is drawn as 9 of its true 18 pixels (the top face is the part a single slice cannot show), so a stack of very few layers is worse than this model's number.

**The GPU rows, read here on SwiftShader (described; the registered read is the rig's, once).** E1 held: the GPU render equals the reference byte for byte at all eight quarter-turn jobs (V1 and V2 at 0, 90, 180, 270; 4088 to 5229 covered pixels each, 0 differ). E2 held: yaws 17, 45, 123 differ in 6 of 5437, 2 of 5281 and 3 of 5104 covered pixels (worst 0.110 percent against the 0.5 bound), at edge pixels as forecast. E3 held: 100 and 1000 stacks are one draw call and 3600 and 36000 triangles. E4 held. SwiftShader's cost frames are printed as what they are (a CPU rasterising 31 Mpx): 100 stacks 19 ms, 1000 stacks 150 ms. T1 to T3 are NOT READ here (not a hardware adapter, not the rig).

**Constructions chosen while building, not in the registered text, and the slips.**
* THE REGISTRATION'S "ABOUT 24,000 QUADS" WAS A GUESS MADE BEFORE THE MODEL WAS VOXELISED, AND IT WAS WRONG: the model voxelises to 24 x 18 x 17 with 18 non-empty layers, so 1000 stacks are 18,000 quads. T1 is read at the real number.
* The cost rows' view (not stated in the registration) is **V5: k 2, tilt 1, lift 1**; 1000 stacks at 1280 x 720 then cover 31.1 Mpx, an overdraw of 33.8 times the window. A stack drawn larger would be costlier; this one is a stress, not a typical scene.
* The footprint is padded up to even, so the turntable's centre is a texel corner and the quarter turns land on pixel edges. G4's four leans each use one k-4 view (TOP, V3, V2, V4); G2 reads both V1 and V2.
* **G2 to G5 and T1 to T3 print HELD or MISSED against the registered bounds and do not fail the gate.** My first draft wrote G2 and G3 as pass-or-fail rows, so the first run printed two FAILs for what are forecasts, not defects. I changed them to readings with the bounds untouched and said so in the gate. G1, E1, E3, E4 stay pass-or-fail: a miss there is a defect, as section 4 says.
* **E4's first layout could not test the depth buffer.** I laid the six stacks 40 texels apart, where no two pictures overlap on screen, so the order test passed whatever the depth test did. I read E4 once on SwiftShader that way (it passed, 31,070 covered pixels), then replaced the layout with `sixOverlapping` (26-texel cells, quarter turns, 765 pixels covered by two or more stacks) and added a row that the overlap is real. E4 held again; the depth-test-off sabotage (T3) now turns it red.
* The demo page's first draft sized its canvas from the bar's height at load, and the bar grew a line afterwards: the canvas hung 25 pixels off the window. The gate's whole-page screenshot read 20 percent of the page's pixels wrong, which was the page, not the renderer; fixed with a flex stage and a ResizeObserver, and the "fits" row came from it. The page at 24 stacks differs from the reference in 182 of 123,574 covered pixels (0.147 percent: the stacks are at non-quarter yaws).

**What the tree said, and what I did about it (records made by me, not on Keith's direction).** `orreryFleet` named three new importers of the vendored three (the page and the two gates): recorded by name in `world/orreryEjecta.mjs` and `orrery-fleet.json` re-baked. `pageReach` and `pageIndex` named the new page: linked on server.html beside the voxel viewer, entered in `pageSections.mjs`'s Recent New Pages
for its week (`added` 2026-12-19), `page-index.json` and `launch-index.json` re-baked. The gate count is 3054 (`knowledge-index.json`, `case-study.html`). **`gateReach-selfcheck` is red, and was red at the published main before this round**: expected 588 of its recorded census, found 608. It is not this round's and I have not touched it.
**Not done:** the rig's read of the Run gate (T1 to T3 and the E rows on a hardware adapter), `orphanScan` and the full `afterVerdict --changed` run. ply2d was not vendored, copied or run.

## 8. THE RIG'S FIRST READ, MY LAUNCH DEFECT, AND THE SECOND READ (2026-12-19; sections 0 to 7 above are as written and are not edited)

**The first rig read (job `gate-spritestackrun-eade91ca-tqa88q`, peer Greener, win32, status ok, exit 0, a 61.9 s job; 39 of 39 checks, 0 FAIL), read once, at the commit `eade91ca2`.** E1 HELD (8 of 8 jobs byte for byte, 0 differ), E2 HELD (worst 0.110 percent), E3 HELD (1 draw call, 3,600 and 36,000 triangles), E4 HELD (0 differ among the three orderings; 765 pixels overlap), **T3 HELD** (the gate's own clock 19.7 s, bound 120 s), the demo page 182 of 123,574 covered pixels differ (0.147 percent). **T1 and T2 were NOT READ**, and that is mine: the gate's "hardware" launch was `--enable-webgl --ignore-gpu-blocklist` and nothing else, and the rig's headless shell answered with `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`, so the gate read it as software (as it was written to) and scored neither row. On that renderer the cost read 22.8 to 23.2 ms for 100 stacks and 217.7 to 219.0 ms for 1,000 (9.4 to 9.55 x; 18,000 quads, 31.1 Mpx a frame), which is a CPU rasterising and is not the GPU's number. **So the E rows of that read were taken on SwiftShader twice, and the E rows have NOT been read on a real GPU.**

**The defect.** `tools/ship/webgpuHarness.mjs` had already recorded (its v4778 rig run 4 note) that on win32 `--use-angle=d3d11` is what puts WebGL2 on the GTX 1080, and the Round B gates take it through `hardwareArgsFor`. I wrote the launch for this gate without reading that, and asked for "no software flag" as if the browser would find the GPU by itself. Fixed at the commit that carries this section: the gate climbs a ladder (the harness's own pair for the platform first, ANGLE on D3D11 alone second on win32, the first version's launch last), probes each rung's WebGL2 renderer in a blank page, and launches the run with the first rung whose renderer is not software; if none is, it uses the first rung and reads the run as software, as before, saying so. Ten sabotages of the new rows (L1 to L10, in the gate's header), all red by name. On this box (Linux, no GPU) with `SWEK_STACK_HW=1` the ladder reads SwiftShader on every rung, takes the first and scores nothing as hardware (44 of 44 checks), so **I have not seen the ladder reach a GPU; only the rig can show that.** The registered thresholds are not moved.

**The second read: what I forecast before it, and what I saw before it.** Seen: the first rig read above and nothing from a GPU. Registered at the original table: T1 60 percent, T2 35 percent (T2 I expected to miss). **Added now, not in the original table, after the first rig read and before any GPU read**, for the rows the GPU run will print for the first time: E1 (the GPU render equals the reference byte for byte at the eight quarter-turn jobs) **70 percent** (a real rasteriser may place a texel edge differently from the reference's pixel-centre rule, and SwiftShader did not); E2 (at most 0.5 percent at the odd yaws) **75 percent** (0.110 percent worst on SwiftShader); E3 (one draw call, exact triangles) **97 percent**; E4 (order does not change a pixel, and equals the reference) **85 percent**. E1, E3 and E4 are hard rows of the gate on every adapter: a miss there is a finding about the GPU path to be fixed or said, not budgeted away. T3 was scored HELD on the first read and is not re-scored. The second read is the rig's run of this gate at the commit that carries this section, read once with `peerJobsCmd result --id <id> --full`; T1 and T2 are scored from it only if its hardware rung's renderer is not software.

### 8.1 THE SECOND READ, SCORED (job `gate-spritestackrun-89c659d1-tqabcv`, peer Greener, win32, status ok, exit 0, a 53.0 s job; 44 of 44 checks, 0 FAIL; read once with `peerJobsCmd result --id <id>` and `--full` for the same job's whole log, at the commit `89c659d14`)

**The ladder reached the GPU on its first rung**: the harness's pair (`--enable-unsafe-webgpu --use-angle=d3d11 --enable-webgl --ignore-gpu-blocklist`) read `ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 (0x00001B80) Direct3D11 vs_5_0 ps_5_0, D3D11)` in the probe and in the run (the run was launched with that rung's arguments, by the gate's own row), so the second and third rungs were not tried. The first launch of this gate was wrong and this one was not; the thresholds were not moved.

| row | forecast | % | read on the GTX 1080 |
|---|---|---|---|
| E1 | the GPU render equals the reference byte for byte, 8 quarter-turn jobs | 70 | **HELD**: 8 of 8, 0 differ (4,088 to 5,229 covered pixels each), identical to SwiftShader's |
| E2 | at most 0.5 percent of covered pixels differ at yaws 17, 45, 123 | 75 | **HELD**: 2 of 5,437 (0.037), 10 of 5,281 (0.189), 0 of 5,104 (0.000); worst **0.189 percent** (SwiftShader's worst, in the same run: 0.110) |
| E3 | one draw call, exactly 2 x stacks x 18 triangles | 97 | **HELD**: 1 call, 3,600 and 36,000 triangles |
| E4 | order does not change a pixel, and equals the reference | 85 | **HELD**: permuted 0 differ, reversed 0 differ, against the reference 0 of 28,674 covered; the 765 overlapping pixels are really there |
| T1 | the 1000-stack median frame at 1280 x 720 is at most 16.7 ms | 60 | **HELD**: **0.80 ms** (min 0.70), 18,000 quads, 31.1 Mpx a frame, overdraw 33.8 x |
| T2 | the 1000-stack median is at least 5 x the 100-stack median | 35 | **MISSED**: 0.80 against 0.40 ms (min 0.30), **2.00 x** |
| T3 | the gate takes 120 s or less | 70 | HELD on the first read (19.7 s) and not re-scored; this run's own clock reads 13.0 s (described) |

**Scoring, plainly.** Five of the six rows I forecast for this read held, and the one I said I expected to miss (T2) missed, so on this read the forecasts were right in direction on all six; the margin on T1 (0.80 against 16.7 ms) is far wider than I priced, which says the 16.7 ms bound was set for a frame budget and not for what this GPU does with 18,000 quads. The demo page on the SwiftShader launch is as before (182 of 123,574 covered pixels, 0.147 percent). The rest of the section is not scored.
**What T2's miss says, and what it does not.** Section 4 said that a T2 miss has no consequence for the technique: the 100-stack frame is within a small multiple of a floor (a submit, the 1x1 read-back that waits for the GPU) and the 1000-stack frame is only twice it. It says nothing about stacks beyond 1,000. **Every median and minimum in this read is a multiple of 0.1 ms (0.30, 0.40, 0.70, 0.80)**, which looks like the page timer's coarse resolution (I did not check the cause), so "2.00 x" is a ratio of two numbers each good to about a tenth of a millisecond, i.e. 25 percent on the 0.40: a 5 x bound would still be missed at any value those timings could hide (it would need the 100-stack frame at 0.16 ms), but the ratio itself is not a precise number. I did not measure more than 1,000 stacks, other adapters, or a perspective camera on the GPU.
**Still true from section 7 and not changed:** the free perspective camera separating the slices is from how the technique works and is not measured here; the G rows measure only the orthographic oblique lean (2.5 to 5.4 percent of the silhouette missed on this model, concentrated in the top rows); ply2d was not vendored, copied or run.

## 9. ROUND F REGISTER (2026-12-19; written BEFORE any Round F code exists; sections 0 to 8.1 above are as written and are not edited)

Keith's ask: "lets do 1 through 4", of which this is the second: sprite stacking **at scale** (past the 1,000 stacks Round C read) and **with a perspective camera** (the one thing section 8.1 still lists as unmeasured). Two questions, two arms, one rig job.

**Seen before this register, said so it is not mistaken for a blind forecast.** Round C's numbers: on the rig's GTX 1080, 18,000 quads (1000 stacks, overdraw 33.8x, 31.1 Mpx a frame at 1280 x 720 in V5) read 0.80 ms median on the per-frame read-back clock, whose every reading is a multiple of 0.1 ms (section 8.1). On the orthographic gaps: 2.48, 3.97 and 5.42 percent of the silhouette missed at lean 0.5, 1 and 2 (elevations 63.4, 45 and 26.6 degrees), on ONE model, 24 x 18 x 17 voxels, 18 layers. I have NOT seen any frame time beyond 1000 stacks and have NOT run any perspective code; the forecasts below are priced from those numbers, and G2/G3's misses (I priced the gaps larger than they were) pull the gap forecasts down from my first draft (which had more than 10 percent at 30 degrees; section 7 says that was wrong before a line was written).

### 9.1 Arm A: scale on the GPU (the rig's job; SwiftShader reads a reduced set)

**New: `tools/ship/spriteStackScaleRun-selfcheck.mjs`**, a Run gate in the Round C shape (headless WebGL2, the hardware ladder of section 8, the same `render/spriteStackThree.js`, which is NOT edited). **Two layouts** of N stacks, both at 1280 x 720 in V5, N in {100, 1000, 3000, 10000, 30000}:

* **Arm V (the world is bigger than the window).** The window holds the same 1000 stacks (`layoutGrid(1000, ...)`) at every N; the other N - 1000 stacks sit outside the frame (to the right of it and below it), so they cost vertex and instance work and no fill. For N = 100 the window holds 100. This isolates the per-instance cost of a large world drawn with no culling.
* **Arm F (the window is fuller).** All N stacks inside the window (`layoutGrid(N, ...)`): the overdraw grows with N (about 0.034 x N at 1000 = 33.8x, so 338x at 10,000 and 1,014x at 30,000). This is a stress, not a typical scene, and is said to be.

**Two clocks, both printed.** *Latency*: one frame then a 1 x 1 read-back, as Round C (resolution 0.1 ms). *Throughput*: K = 20 frames submitted back to back, then ONE 1 x 1 read-back, the elapsed time divided by 20, repeated 5 times, the median of the 5 (resolution about 5 microseconds). The throughput clock is the one scored; the latency clock is read beside it. Software launch (SwiftShader): Arm V at the five N with one frame each and no throughput loop; Arm F at N in {100, 300} only (a CPU rasterising a full window at 3000 stacks would not finish in a gate); the rig's launch reads everything.

| id | row | kind | % |
|---|---|---|---|
| S1 | at every N in both arms `renderer.info` reads ONE draw call and exactly 2 * N * 18 triangles | hard, every adapter | 93 |
| S2 | in Arm V the pixels of the window are byte-identical at N = 1000, 3000, 10000 and 30000 (adding stacks outside the frame changes no pixel inside it: instance indexing and depth range hold at 540,000 instances) | hard, every adapter | 85 |
| S3 | on the rig, Arm V's throughput frame at N = 30000 is at most 4 times its N = 1000 figure (the per-instance cost of 540,000 quads, no culling) | reading, hardware only | 55 |
| S4 | on the rig, Arm F's throughput frame at 10,000 is at least 5 times its 1000-stack figure (the cost follows the overdraw) | reading | 65 |
| S5 | Arm F at 10,000 stacks, throughput frame at most 16.7 ms | reading | 55 |
| S6 | Arm F at 30,000 stacks, throughput frame at most 33.3 ms | reading | 40 |
| S7 | T2 re-read on the throughput clock: Arm F's 1000-stack figure is at least 5 times its 100-stack figure | reading | 65 |
| S8 | at Arm F 10,000 the latency-clock median is within 1.3 times the throughput figure (the two clocks agree where the work is above the timer's resolution) | reading | 75 |
| S9 | the gate takes 180 s or less on the rig | reading | 65 |

S1 and S2 are mechanics: a miss is a defect to fix (the first suspect for S2 is the depth range, which `depthRange` takes from the objects' z extent, and for S1 a limit on instances), reported, not budgeted away. The S3 to S9 rows are forecasts about the world and print HELD or MISSED against these bounds, which are not moved. On a software adapter they are described and not scored.

### 9.2 Arm B: a perspective camera, measured on the CPU (no GPU path is built)

**New: `render/spriteStackPersp.mjs`** (pure, imports `render/spriteStack.mjs`, which is NOT edited) and **`tools/ship/spriteStackPersp-selfcheck.mjs`** (pure). The camera orbits the stack's centre: target (0, DY/2, 0) in the stack's own texel units, `elev` degrees above the horizon, looking from the +z side down and toward -z, a vertical field of view of 35 degrees, a 256 x 256 frame, the distance chosen so the bounding sphere fits (R / sin(fov / 2) * 1.1). `perspStackRaster(stack, cam, yaw)` intersects each pixel's ray with every slice plane y = slice.y from the top down and takes the first opaque texel (the stack's own turntable lookup, as `cpuRaster`); `perspVoxelRaster(grid, cam, yaw)` is the truth: a 3D grid walk of the same ray through the voxel cells, nearest solid cell. Both read the same `gapReport`. Elevations 75, 60, 45, 30 and 15 degrees, each at yaws 0, 45, 90 and 135, **reported as the mean over the four yaws with the worst beside it**, on the same demo model Round C used (24 x 18 x 17). **ONE model, as in the G rows: a statement about this model and not about stacks in general; a one-voxel-wide pole is worse (section 7) and is not in this round.**

| id | row | kind | % |
|---|---|---|---|
| PM1 | `perspVoxelRaster` agrees with a brute-force ray march (step 1/64 texel, an independent construction) on at least 99.5 percent of the frame at 45 degrees, yaw 0 and 45 | hard, node | 85 |
| PM2 | a hand fixture: a camera straight above (elev 90) a one-voxel stack puts the centre pixel on that voxel's colour in both rasters, and a pixel's ray on a hand-computed plane crossing lands on the hand-computed texel | hard, node | 95 |
| PG1 | mean miss fraction (true covered, stack empty, as a share of the true covered pixels) at 75 degrees is at most 3 percent | reading | 75 |
| PG2 | at 60 degrees at most 3 percent | reading | 60 |
| PG3 | at 45 degrees at most 5 percent | reading | 60 |
| PG4 | at 30 degrees at most 8 percent | reading | 55 |
| PG5 | at 15 degrees at most 15 percent | reading | 50 |
| PG6 | the five means are non-decreasing as the elevation falls (ties count) | reading | 80 |
| PG7 | the extra fraction (stack covered, truth empty) is at most 1 percent of the true covered pixels at every elevation | reading | 60 |
| PG8 | two slices per layer (`sub` 2, the Round C mitigation) misses at most half what one slice misses at 30 degrees | reading | 60 |
| PG9 | a camera 10,000 texels away (so its rays are parallel) at 45 degrees, yaw 0, reads a miss fraction within 0.7 percentage points of the orthographic V1 reading of 3.97 percent (the perspective code reproduces the orthographic number it should reduce to) | reading | 55 |

PM1 and PM2 are mechanics (a miss is a defect in the new module). PG rows are readings, bounds not moved. PG9 is a cross-check on my own code: if it misses, the rows above it are suspect until the difference is explained, and I say that before scoring them.

### 9.3 Housekeeping row

| id | row | % |
|---|---|---|
| H1 | after the round's last commit, `afterVerdict --changed` is all green (the two new gates and the records they move: gate count, knowledge index, orrery fleet, assertionShape and runtimeGap pins, the sweep closing, the timings, the observed-gates ledger, `recordDrift`) | 55 |

I forecast 55 because the last two rounds each needed a second pass for records the new gates moved; the list in H1 is the list I did not run until the verdict told me, and this time it is written down first.

### 9.4 What each miss would say

* **S1 or S2 missed:** the one-draw-call claim or the instance indexing breaks at scale; fix it in `render/spriteStackThree.js` (a change to a module Round C swept: re-run both Round C gates and its sabotages) or report why not. **PM1 or PM2 missed:** the new module is wrong; fix it before any PG row is read.
* **S3 missed (more than 4x):** a large world needs culling or chunking, and "one draw call for any number of stacks" is true and not enough; said, with the number. **S4 missed:** the cost is not following the overdraw; a vertex or timer floor I did not price. **S5 or S6 missed:** the figure is the demo's frame-time limit at that fill, said as a count of stacks a 60 or 30 fps window can hold on this GPU (a statement about THIS GPU on THIS model, V5's small texels).
* **S7 missed on the throughput clock too:** the 100-stack frame is not fast enough to separate; the Round C T2 miss was not only the timer. **S8 missed:** the two clocks disagree above the resolution; the latency clock is not to be trusted at that size and I say which to believe.
* **PG1 to PG5 missed:** the perspective gap is wider than the orthographic numbers suggest at that elevation (the lean varies across the screen and the steep side of the frame sees a larger lean than its centre). **PG6 missed:** the gaps do not track elevation; look at the yaw before believing it. **PG7 missed:** the stack adds pixels the truth does not have (a plane crossing outside a surface), a new kind of defect and not a gap. **PG8 missed:** the mitigation does not carry over to a perspective camera. **PG9 missed:** see above.

### 9.5 Not in this round

A GPU perspective path (the shaders keep the frozen oblique views; no view is added to `VIEWS`; the perspective rasters are CPU functions that say what the technique can do, not a renderer); the demo page; lighting; sorting; ply2d; a second model (the gap rows stay a statement about one model); any edit to `render/spriteStack.mjs` or `render/spriteStackThree.js` unless S1 or S2 forces it.

### 9.6 The order

This register (committed first, on its own) -> `render/spriteStackPersp.mjs` and its pure gate (PM and PG rows read ONCE on the pure gate's own first run, the PG9 cross-check first) -> sabotage sweep -> the scale Run gate -> read SwiftShader ONCE (described) -> sweep -> the gate-count records, the closing, the timings and the ledger (H1's list) -> push -> ask the rig for the scale Run gate -> read the rig's result ONCE and score every row above, wrong forecasts reported -> the result appended as section 10. Nothing in sections 0 to 9 is edited after the code exists.

## 10. ROUND F RESULT (2026-12-19; sections 0 to 9 above are as written and are not edited)

Order of what follows: Arm B (the perspective camera, read once on the pure gate's first run, before any rig job), Arm A on SwiftShader (S1 and S2, the two rows that need no GPU), the defect S2 found, H1, then the rig's read of S1 to S9 (job `gate-spritestackscalerun-b738ea93-tqaol5`, read once), then what I did not do and the records I changed that you did not ask for.

### 10.1 Arm B: PM1 to PM3, PG1 to PG9 (read once, on `tools/ship/spriteStackPersp-selfcheck.mjs`'s first complete run, commit `c54d9a762`)

Mechanics. **PM1 HELD**: `perspVoxelRaster` and the 1/64-texel brute-force march agree on 99.99 percent (yaw 0) and 99.98 percent (yaw 45) of the frame at 45 degrees. **PM2 HELD, after a correction of mine**: the hand fixture's coverage row first claimed that a stack and its truth cover the same number of pixels (4624 against 6561); the fixture had forgotten that the top face is one unit nearer the camera than the slice plane below it, so the two rasters differ by a constant factor. I replaced the row with the hand numbers (68 x 68 and 81 x 81 pixels a texel, 128 / (t * tan 17.5 degrees)) and it holds. **PM3 is not registered**: after sabotage Q5 went 0 red I added a column-scan check from 100,000 texels at yaws 0, 45, 90 and 200 (four of four hold), and that is the row that catches a ray whose slice-plane crossing is wrong.

Gap readings (mean over yaws 0, 45, 90 and 135; fraction of the true covered pixels that the stack leaves empty; 13,552 to 17,511 covered pixels a frame):

| row | elevation | registered bound | read | |
|---|---|---|---|---|
| PG1 | 75 deg | at most 3 percent | 3.54 | **MISSED** (0.54 over) |
| PG2 | 60 deg | at most 3 percent | 4.57 | **MISSED** (1.57 over) |
| PG3 | 45 deg | at most 5 percent | 5.78 | **MISSED** (0.78 over) |
| PG4 | 30 deg | at most 8 percent | 7.07 | HELD |
| PG5 | 15 deg | at most 15 percent | 10.26 | HELD |
| PG6 | the five means non-decreasing as elevation falls | | 3.54, 4.57, 5.78, 7.07, 10.26 | HELD |
| PG7 | extra pixels at most 1 percent of the covered | | 0.00 at every elevation | HELD |
| PG8 | sub = 2 misses at most half of sub = 1 at 30 deg | | 3.61 against half of 7.07 = 3.53 | **MISSED** (by 0.08 points) |
| PG9 | a camera 10,000 texels away within 0.7 points of orthographic V1's 3.97 | | 3.79 (719 of 18,958); 0.17 apart | HELD |

The worst single yaws were 3.84, 4.69, 6.10, 7.78 and 11.67 percent at the five elevations. **Four of the nine PG rows missed (PG1, PG2, PG3, PG8), five held; PM1 and PM2 held.** The forecast was wrong at the steep end, in the direction I did not price: a perspective camera at 75 degrees is gappier (3.54 percent) than the orthographic lean-0.5 view at 63.4 degrees (2.48 percent). PG9 held, so the code reproduces the orthographic number it should reduce to, which is the reason I trust these rows as readings of the technique and not of a bug in the new module.

**Unregistered probes (section 7 of the gate prints them, labelled UNREGISTERED; each is one model and few yaws, and none is a forecast that was priced).** (1) The far camera's mean over yaws 0 and 45: 6.76 percent at 27.5 degrees, 4.67 at 45, 2.97 at 62.5. The mean of the 27.5 and 62.5 readings is 4.87, so the elevation spread across a 35-degree field of view explains only about 0.2 of the roughly 1.3-point gap between the near camera's 6.00 percent at 45 degrees and the far camera's 4.67 on the same yaws; the rest of the perspective gap is not the convexity of the miss against elevation, and I have not found what it is. (2) Where the slice planes sit under perspective: with the 35-degree camera at 45 degrees, yaws 0 and 45, plane phase 0 (the layer's bottom face, Round C's choice), 0.5 and 1 (the top face) read 6.00, 4.78 and 3.79 percent; the means over four yaws at 75, 60, 45, 30 and 15 degrees with phase 1 are 0.59, 2.05, 3.87, 6.03 and 10.65 against phase 0's 3.54, 4.57, 5.78, 7.07 and 10.26. Under a perspective camera the planes at the layers' top faces help a lot at steep elevations and are slightly worse at 15 degrees; under an orthographic camera the phase does not matter. This is the likeliest reason PG1 and PG2 missed (the stack is drawn slightly smaller than the truth, because its planes are a unit farther than the voxels' top faces), and it is a hypothesis with one supporting probe, not a finding.

### 10.2 Arm A on SwiftShader: S1 held, S2 went RED first, and the cause was in Round C

**S1 HELD** at every N in both arms on SwiftShader: one draw call and exactly 2 * N * 18 triangles (N = 100, 1000, 3000, 10000, 30000 in Arm V; Arm F at N = 100 and 300 only, as registered for a software launch).

**S2 MISSED on its first read, and held after a fix.** The window's frame at N = 1000, 3000, 10000 and 30000 hashed differently (adb88f22, a2070d0e, 0e141523, 214989c5). I registered 85 percent that it would hold and it did not. A scratch diagnostic found the cause: the depth buffer is 24 bits and `depthRange` covered EVERY object, so the depth range spans 394, 1369 and 5119 units at N = 1000, 3000 and 30000 and the depth step grows with the size of the world; 17 of the 896,012 covered pixels differ at N = 3000 and 62 at N = 30000, and forcing N = 1000's depth range on the larger draws gives 0 differing pixels. **This is a defect in the Round C modules, not in the new gate.** The fix is `outsideFrame(o, stack, view, frame)` (new export of `render/spriteStack.mjs`) and `depthRange(stack, view, objects, frame)` (the range now covers only the objects that can reach the frame, falling back to all if none can), with `stackMaterial` passing its frame to it (`render/spriteStackThree.js`). With it the hash is `adb88f2216f1`, the same as the original N = 1000 frame, at all four N (896,012 covered pixels at N = 1000; 229,126 at N = 100). The two Round C gates were not weakened: `tools/ship/spriteStack-selfcheck.mjs` gained rows for the new behaviour (edge exactness on all four sides, origin honoured, wholly-outside stacks ignored, the empty-visible fallback) and the Round C Run gate was re-run 27/27 unchanged. Eight sabotages of the new behaviour (D1 to D8) are logged in that gate's header; D7 and D8 first ran 0 red and the two exact-edge rows were added.

A caveat that belongs to this fix and not to the numbers: a scene whose objects spread across more than the frame's own depth range and which then moves the camera shifts the visible set between frames, so the depth range, and with it the exact z-quantisation, can change from one frame to the next when a stack enters or leaves the frame; this is a property of covering only what can be seen and I have not measured whether it is visible.

### 10.3 H1 (housekeeping): MISSED on the first read, met on the second

H1 was `afterVerdict --changed` all green after the round (registered 55 percent). **First read, after the records were committed: 80 of 84 green and four red.** (1) `graveyard`: three arrivals, `render/spriteStackPersp.mjs`, `render/spriteStackScale.mjs` and `tools/ship/hardwareLadder.mjs`, which only gates and the demo page reach; the ratchet is pinned by name in `orphanSets.RECORDED.orphanUtils`, and I added the three by name (they are not wired into anything; the demo page was registered out of round 9.5). (2) `orreryEjecta`: its DEPENDANTS list of files that import `three` did not name the two new gates (`spriteStackPersp-selfcheck.mjs`, `spriteStackScaleRun-selfcheck.mjs`); named now. (3) `orreryFleet`: it counted 123 importers against a baseline of 121 because of (2), and after (2) went red once more because `orphanSets.mjs` is itself an importer and its byte size had moved; re-baked. (4) `budgetExile`: its live read caught `orreryPost-selfcheck` exiting 1, the known flake from Round E (it ran green 3 of 3 alone, 10 to 11 s each); it passed on the second read and I have not fixed that flake, which is not mine. **Second read, after the repairs (`b738ea93e`): 84 of 84 green, tree clean.** So H1 as registered missed on its first read and was met after repairs I had to make; the three repairs are real findings of the gates, not noise.

### 10.4 What the rig read: S1 to S9 (gate-spritestackscalerun-b738ea93-tqaol5, read once)

The rig (peer "Greener", win32, GTX 1080) ran the gate at `b738ea93e`: **status ok, exit 0, 53.7 s, 39 of 39 checks pass.** The harness's first hardware rung (`--enable-unsafe-webgpu --use-angle=d3d11`) landed on `ANGLE (NVIDIA, NVIDIA GeForce GTX 1080 (0x00001B80) Direct3D11 vs_5_0 ps_5_0, D3D11)`, a hardware adapter; the same gate also ran its SwiftShader launch on the rig. Both launches drew every job with no page error.

| row | forecast | bound | read on the GTX 1080 | |
|---|---|---|---|---|
| S1 | 93 | one draw call, exactly 2 N 18 triangles | held at every N in both arms, in both launches (1,080,000 triangles at N = 30000, one call) | HELD |
| S2 | 85 | Arm V's window byte-identical at N = 1000, 3000, 10000, 30000 | held on SwiftShader (hash `adb88f2216f1`, the same hash as the sandbox's, 896,012 covered) and on the GPU (hash `dd030cb7bd1c` at all four N, 896,009 covered; the arms agree at N = 1000) | HELD after the Round C fix; it MISSED in the sandbox's first read (10.2) |
| S3 | 55 | Arm V 30000 at most 4 x its 1000 | 2.18 x (1.210 against 0.555 ms) | HELD |
| S4 | 65 | Arm F 10000 at least 5 x its 1000 | 5.36 x (2.545 against 0.475 ms) | HELD, with the smallest margin of any row (0.36 over the bound) |
| S5 | 55 | Arm F 10000 at most 16.7 ms | 2.545 ms | HELD |
| S6 | 40 | Arm F 30000 at most 33.3 ms | 5.955 ms | HELD (my lowest forecast, held by a factor of 5.6) |
| S7 | 65 | Arm F 1000 at least 5 x its 100 | 5.94 x (0.475 against 0.080 ms) | HELD |
| S8 | 75 | latency within 1.3 x of throughput at Arm F 10000 | 1.10 x (2.80 against 2.545 ms) | HELD |
| S9 | 65 | the gate at most 180 s on the rig | 14.5 s in its own clock (53.7 s for the whole job) | HELD |

**Score: S2 missed on its first read (in the sandbox, and was repaired); S1 and S3 to S9 held on the rig.** Wrong forecasts: S2 as above, and S6 (40) was the one I priced least likely and it held by far the widest margin of any row, so my sense of the GPU's headroom was too low by a lot. The measured throughput per frame, 1280 x 720, median of 5 repeats of 20 frames with one 1 x 1 read-back per block:

| N | Arm V (world larger than the window) | Arm F (a fuller window) |
|---|---|---|
| 100 | 0.145 ms | 0.080 ms |
| 1000 | 0.555 ms | 0.475 ms |
| 3000 | 0.550 ms | 1.130 ms |
| 10000 | 0.705 ms | 2.545 ms |
| 30000 | 1.210 ms | 5.955 ms |

What it says, one machine and one model and no more: with the world bigger than the window (Arm V) 30,000 stacks, 1,080,000 triangles, cost 1.2 ms a frame against 0.56 at 1,000, so the stacks outside the frame cost little; with the window itself fuller (Arm F) the cost grows about linearly in the stack count, from 0.475 ms at 1,000 to 5.96 at 30,000 (168 frames a second at 1,080,000 triangles). The latency clock (one frame, then a read-back) reads on the browser's 0.1 ms grid (0.40, 0.60, 0.90, ...), which is the T2 timer-resolution caveat in action; the throughput clock sums 20 frames per read-back, so its figures are not on that grid, and at Arm F 10000 the two clocks agree within 10 percent.

### 10.5 What I did not do, and what I changed that you did not ask for

Not done: no GPU perspective path (the shaders keep the frozen oblique views and `VIEWS` has no perspective entry; the perspective rasters are CPU functions that say what the technique could do); one model only (the gap rows are a statement about one 24 x 18 x 17 model); the registered ladder tops at 30,000 stacks and I ran nothing above it; one GPU (a GTX 1080 under ANGLE and D3D11) and one run of 5 repeats; the depth-range caveat in 10.2 (a stack entering the frame can change the z-quantisation between frames) is unmeasured; the `orreryPost-selfcheck` flake from Round E is still unfixed.

Edits and records not made at your direction: the three Round C changes (`outsideFrame` and the `depthRange` frame argument in `render/spriteStack.mjs`, the matching call in `render/spriteStackThree.js`, new rows in `tools/ship/spriteStack-selfcheck.mjs`); `tools/ship/orphanSets.mjs` (three modules recorded by name in the graveyard ratchet), `world/orreryEjecta.mjs` (DEPENDANTS), `orrery-fleet.json` (re-baked twice); the derived records (`knowledge-index.json` 3057 gates, `case-study.html`, the `assertionShape` and `runtimeGap` census pins, the `since661` closing in `gateSweep.mjs`, `sweep-rotation.json`, `sweep-timings.json`, `observed-gates.json`, the gate report for the scale Run gate).

## 11. ROUND J REGISTER (2026-12-19; written BEFORE any Round J code exists; sections 0 to 10 above are as written and are not edited)

### 11.0 What this is
Keith asked (2026-12-19) to keep going on sprite stacking after the VPX probe was registered. The backlog (`tools/ship/nextRounds.mjs`: `sprite-stack-depth-range`, `sprite-stack-more-models`) holds the two items 10.2 and 10.5 left open that the sandbox can start and one rig job can read: **ARM D, the depth range between frames** (10.2: "I have not measured whether it is visible"), and **ARM M, four other models** (10.5: "one model only, the gap rows are a statement about one 24 x 18 x 17 model"). Not in this round, and still on the backlog by id: the GPU perspective path (`sprite-stack-gpu-perspective`), the ladder above 30,000 stacks and other adapters (`sprite-stack-ladder-and-adapters`), a real engine scene (`sprite-stack-engine-scene`).

### 11.1 What I know (from 10.2, 10.4 and the code; nothing was run for this round)
* The depth buffer is 24 bits. `depthRange(stack, view, objects, frame)` in `render/spriteStack.mjs` returns `{ min, max }` covering only the objects that can reach the frame (Round F's fix), and `stackMaterial` in `render/spriteStackThree.js` puts it in the uniform `uDepth`. When a stack enters or leaves the frame the range changes, and so does the depth step.
* Round F's diagnostic (10.2) saw the effect once and only as a defect: with the range covering every object, 17 of 896,012 covered pixels differed at N = 3000 (range 1369 against 394 for N = 1000's window) and 62 at N = 30000 (5119 against 394). That is 0.002 and 0.007 percent. It was a comparison of two draws of the SAME pose with two ranges, and it is the measurement this round repeats on a ladder.
* The throughput clock (20 frames submitted back to back, one read-back, 5 repeats, the median) is the scored clock; the latency clock sits on the browser's 0.1 ms grid (10.4). The rig is a GTX 1080 under ANGLE and D3D11; SwiftShader gave frame hash `adb88f2216f1` for the Round C frame on both boxes.
* The Round C and F modules (`render/spriteStack.mjs`, `render/spriteStackThree.js`, `render/spriteStackScale.mjs`) can be left unedited: `uDepth` is a uniform, so a draw with another range sets it after `stackMaterial` has made the material.

### 11.2 Arm D: what changes when the depth range changes
**D-ladder.** The Arm V scene at N = 1000 (the window shows the same 1000 stacks, the rest sit outside the frame; `render/spriteStackScale.mjs`), drawn many times with the SAME objects, camera and frame and only `uDepth` different: R0 is the range of the visible set, and the comparison ranges widen the far end to k x R0 for k = 1, 1.5, 3.5, 13 and 50 (3.5 and 13 are Round F's two cases). For each k the frame is read back and compared pixel for pixel with the frame at R0: the number of pixels that differ in any channel, and whether the covered mask (alpha) is identical.
**D-walk (CPU only).** A registered 120-frame camera walk across a 3,000-stack world (a pan of half a stack spacing per frame, the frame fixed on the screen): per frame `depthRange` of the objects that can reach the frame. "The exact range changes" means `{ min, max }` differs from the previous frame's. The STABLE range is mine and is built in a new module: the exact range with `min` rounded down and `max` rounded up to multiples of Q, where Q is the smallest power of two not below one sixteenth of the first frame's span. D-walk counts the frames on which each changes, and at 12 sampled frames (every tenth) draws the pose with the exact range and with the stable range and counts the pixels that differ.

### 11.3 Arm M: four more models
Built as voxel JSON in the shape `stackFromVoxels` takes (the three.js voxeliser is the model maker and is not under test), in a new module `render/spriteStackModels.mjs`: **MS shell**: a hollow 24 x 24 x 24 cube with 1-voxel walls, one colour per face; **MB block**: a solid 24 x 24 x 24 cube, one colour; **ML large**: a solid sphere in a 64 x 64 x 64 grid (radius 30, centre 32), colour in eight bands by height; **MC colours**: a solid ball of radius 11.5 in a 24 x 24 x 24 grid whose every voxel takes one of 16 palette colours from a fixed integer hash of its position (the worst case for colour exactness). Each is run through the rows of Round C that depend on the model (P1 to P3, G1, G4, G5, E1, E3 of section 3, with their definitions unchanged) and, on the rig, through the Round F throughput clock.

### 11.4 The rows, each with my probability (frozen here; a bound is not moved after a read)
D rows are read on SwiftShader and on the rig (the rig's read is the scored one for the pixel counts too; a SwiftShader read of a bound is a described reading). M rows P, G are pure and run anywhere; E rows read on every adapter; T rows are scored on the rig's hardware adapter only.

| id | what it says | % |
|---|---|---|
| D1 | k = 1: the two draws are byte-identical (the control: the measurement can see zero). A hard row on every adapter | 97 |
| D2 | at every k the covered mask is identical (no pixel is covered in one draw and clear in the other: the range never clips). A hard row | 92 |
| D3 | at k = 3.5 at most 0.01 percent of the covered pixels differ | 70 |
| D4 | at k = 13 at most 0.02 percent of the covered pixels differ | 60 |
| D5 | at k = 50 at most 0.1 percent of the covered pixels differ | 55 |
| D6 | the differing-pixel count is non-decreasing over k = 1, 1.5, 3.5, 13, 50 | 65 |
| D7 | D-walk: the exact range changes on at least 50 percent of the 120 frames | 70 |
| D8 | D-walk: the stable range changes on at most 20 percent of the 120 frames | 65 |
| D9 | at each of the 12 sampled frames the stable range's draw differs from the exact range's by at most 0.05 percent of the covered pixels | 55 |
| M1 | P1 (the solid texels equal the voxel count, each voxel one texel with its own colour) holds for all four models | 95 |
| M2 | P2 and P3 (top-down equals the voxel raster at the four quarter turns; yaw 90 equals the turned model) hold for all four | 88 |
| M3 | G1 (at lean 0 the stack misses no covered pixel and the colours agree) holds for all four | 95 |
| M4 | G4 (the miss fraction is non-decreasing over lean 0, 0.5, 1, 2) holds for all four | 65 |
| M5 | at lean 2 the shell's miss fraction is higher than the block's (a one-texel wall that falls between slices is missed whole) | 65 |
| M6 | G5 (two slices per layer miss at most half of the one-slice stack at lean 2) holds for at least 3 of the 4 | 60 |
| M7 | E1 (GPU equals `cpuRaster` byte for byte at yaws 0, 90, 180, 270 in V1 and V2) holds for all four | 75 |
| M8 | E3 (one draw call and exactly `2 * stacks * slices` triangles at 100 and at 1000 stacks) holds for all four | 96 |
| M9 | rig, throughput clock: ML (64 slices) in Arm V at N = 10000 takes at most 4 x the Round F model's 0.705 ms there (2.82 ms) | 70 |
| M10 | rig, throughput clock: ML in Arm F at N = 1000 takes at most 33.3 ms | 55 |
| M11 | the Run gate takes 240 s or less on the rig | 60 |
| H1 | after the build, `afterVerdict --changed` reads every gate of the round green on the FIRST read | 45 |
| H2 | `render/spriteStack.mjs`, `render/spriteStackThree.js` and `render/spriteStackScale.mjs` are byte-identical at the end of the round (this round edits none of them) | 70 |

Expected: 15.7 of 22 hold. The D rows I priced lowest are the ones that depend on how the counts scale (D4, D5, D9), because Round F saw the effect at two sizes only; D6 is priced at 65 because a count of a few dozen pixels is noisy and need not be monotone. M5 and M9 are the two where I do not know which way the geometry goes.

### 11.5 What each miss would say
* **D3 to D5 missed:** a stack entering the frame can change the depth order of a few hundred pixels or more in the same pose, which is visible as flicker; the stable range of D8 and D9 would then be the thing to take forward, and its own miss (D9) would say what it costs. **D3 to D5 held:** the effect is at most a few dozen pixels in a frame of 900,000 at these ratios and the caveat of 10.2 is measured as small, on these adapters and this scene only.
* **D2 missed:** a range that is too small clips a stack that is in the frame; that is a defect of `depthRange` and I would stop and say so before anything else.
* **M1 to M3 missed on a model:** a bug in the Round C modules that the 24 x 18 x 17 model did not reach; I would say which model and which pixel and not widen a bound. **M7 missed:** the GPU path is not the CPU reference on that model at that yaw; same.
* **M5 missed:** a thin wall is not what loses coverage at lean 2, and the model of "gaps between slices" in sections 4 and 8 needs another sentence. **M9 or M10 missed:** the cost does not scale with slices as section 9 implies for a larger model; the rig's numbers say how it does.

### 11.6 Not in this round
No GPU perspective path; no ladder above 30,000 and one adapter only; no three.js voxeliser run on the new models; no real scene; no change to the three Round C and F modules (H2) unless a defect makes it necessary, in which case H2 is MISSED and said so.

### 11.7 The order
This register (committed first, on its own) -> `render/spriteStackModels.mjs` (the four models) and `render/spriteStackDepth.mjs` (the ladder's ranges, the walk, the stable range, the rows and the words) with a pure gate, then a Run gate (a SwiftShader launch and a rig launch, as the Round F Run gate does) -> each gate swept, the sweeps logged in its header after they were run -> ONE SwiftShader try-out of the Run gate, described and not scored -> the gate-count records and `afterVerdict --changed` (H1) -> push -> the Run gate on the rig, read ONCE, every row scored and each wrong forecast reported -> the result appended as section 12. The SwiftShader runs wait until Round G's training has ended, because that training uses all four cores; the pure modules and gate do not.

## 12. ROUND J RESULT (2026-12-20; sections 0 to 11 above are as written and are not edited)

Order of what follows: what was read and when (and what I had seen before the registered read), Arm D on the rig's hardware adapter (D1 to D9), Arm M (M1 to M11), H1 and H2, the tally against my forecasts, the flaws in my own register, what I built that the register did not say, and what I did not do and changed that you did not ask for.

### 12.1 What was read, and what I had seen before the registered read
* **The registered read** is the rig's: job `gate-spritestackjrun-b07aef7b-tqbfa1` (peer Greener, win32, GTX 1080 under ANGLE and Direct3D 11, status ok, exit 0, a 69.5 s job, 55 of 55 checks pass, the gate's own clock 30.5 s), `tools/ship/spriteStackJRun-selfcheck.mjs` at commit `b07aef7b1`. I read it once, from the saved full result. The hardware launch used the rung "the harness's hardware pair" and the adapter string names the GTX 1080.
* **What I had seen first, and it is the reason the SwiftShader numbers below are not a surprise.** (1) The pure gate's first complete run (M1 to M6, H2): read once, on that run. (2) ONE SwiftShader try-out of the Run gate in this sandbox, before the rig job: D1 to D6, D9, M7, M8 (software readings), and D7 and D8, which are CPU counts and the same on every box (60 of 120 and 46 of 120). (3) An unregistered reading decided before any run (the same 3,000 stacks panned along x change their range on 0 of 120 frames). The rig's software launch printed the same software numbers as the sandbox did (7, 16, 62 and 234 pixels at k = 1.5, 3.5, 13 and 50; 1 to 6 pixels at the 12 walk frames), so SwiftShader reads the same on both boxes. The hardware numbers (D1 to D6 and D9 on the GTX 1080, M9 and M10) I had not seen.
* The Run gate was first run on the rig as it was committed (`dc578589e` for the file, the same md5 at `b07aef7b1`); nothing was mended after the rig read.

### 12.2 Arm D, read on the hardware adapter (the scored read)
| id | forecast | read | verdict |
|---|---|---|---|
| D1 | 97 | k = 1: 0 pixels differ of 896,009 (the control: the measurement can see zero) | HELD |
| D2 | 92 | the covered mask is identical at every k (0, 0, 0, 0, 0 pixels): the range never clips | HELD |
| D3 | 70 | k = 3.5: 183 of 896,009 (0.0204 %) against at most 0.01 % | **MISSED** |
| D4 | 60 | k = 13: 678 of 896,009 (0.0757 %) against at most 0.02 % | **MISSED** |
| D5 | 55 | k = 50: 2,020 of 896,009 (0.2254 %) against at most 0.1 % | **MISSED** |
| D6 | 65 | 0 <= 72 <= 183 <= 678 <= 2,020 (k = 1, 1.5, 3.5, 13, 50) | HELD |
| D7 | 70 | the exact range changes on 60 of 120 frames (frame 0 has no predecessor; 60 of 119 comparisons is 50.4 %): held AT its bound | HELD |
| D8 | 65 | the stable range (Q = 32) changes on 46 of 120 frames (38.3 %) against at most 24 | **MISSED** |
| D9 | 55 | at the 12 sampled frames the stable range's draw differs from the exact range's by 31, 40, 37, 45, 45, 37, 51, 48, 42, 48, 44, 53 pixels of 654,584: at most 0.0081 % against 0.05 % | HELD |

The registered words printed for the hardware read: "A WIDER DEPTH RANGE CHANGED MORE PIXELS THAN A REGISTERED BOUND AT D3 AND D4 AND D5 (WORST k = 50: 2020 OF 896009); A STABLE RANGE STILL CHANGED ON MORE THAN A FIFTH OF THE FRAMES".

What this says, and what it does not. The caveat of 10.2 ("I have not measured whether it is visible") is now measured as a COUNT on hardware: widening the far end of the depth range to 3.5, 13 and 50 times the visible set's range changes 0.02, 0.08 and 0.23 percent of the covered pixels of a 1280 x 720 frame, the mask never changes (D2), so every changed pixel is covered in both draws and differs in colour. **Whether a changed pixel is visible, or flickers from one frame to the next, was NOT measured**: the counts compare two draws of the same pose with two ranges, not two consecutive frames, and I did not look at where the changed pixels are or how large the colour change is. D9 is the nearest row to a frame-to-frame reading (a stable range's draw against the exact range's, 31 to 53 pixels), and it is also a same-pose comparison. A range switch from one stable range to the next, as the camera crosses a multiple of Q, was not drawn.

**The hardware shows about ten times the software's count at every k** (72 against 7, 183 against 16, 678 against 62, 2,020 against 234: 10.3, 11.4, 10.9 and 8.6 times; the 12 walk frames 31 to 53 against 1 to 6). I priced D3 to D5 from Round F's reading (11.1 cites its 17 and 62 pixels), which was a software one, and scored them on the hardware adapter. That is what I did; the CAUSE of the factor ten is not measured (the gate does not read how many depth bits each adapter gives, and I did not try another adapter), so I do not say that it is depth precision.

D8, after the fact and as arithmetic, not a finding: the exact range's two ends move about 7.4 and 7.6 texels a frame over the walk (885 and 900 over 119 frames), and Q is 32, so each end crosses a multiple of Q about every 4.3 frames: at most about 56 crossings in 119 comparisons, 46 observed because some coincide. A Q of 32 against a pan of 7.5 a frame cannot keep the range still on more than four frames in five, and the registered 20 percent would need a Q of about 64 to 128 on this walk, two to four times larger (arithmetic on the numbers above). Whether a larger Q costs depth precision (D9) was not tried: the bounds are registered and Q is part of the registration.

### 12.3 Arm M
| id | forecast | read | verdict |
|---|---|---|---|
| M1 | 95 | P1 holds for all four: texel counts equal voxel counts (MS 3176, MB 13824, ML 113104, MC 6272), each voxel its own texel and colour (pure gate) | HELD |
| M2 | 88 | P2 and P3 hold for all four: 0 pixels differ at the four quarter turns and at the turned model (pure gate) | HELD |
| M3 | 95 | G1 holds for all four: at lean 0, 0 missed, 0 extra, 0 colours (pure gate) | HELD |
| M4 | 65 | G4 holds for all four: the miss fraction rises with the lean (MS and MB 0.00, 1.39, 2.08, 2.78 %; ML 0.00, 0.93, 1.48, 1.86 %; MC 0.00, 2.31, 3.64, 4.62 %) (pure gate) | HELD |
| M5 | 65 | at lean 2 the shell and the block lose the SAME 2.78 % (384 of 13,824 each); the row asks for the shell to be higher (pure gate) | **MISSED** |
| M6 | 60 | G5 holds for 4 of 4: two slices a layer miss exactly half of what one slice misses (192 of 384, 192 of 384, 480 of 960, 176 of 352) (pure gate) | HELD |
| M7 | 75 | E1 holds for all four models: 32 of 32 GPU draws equal `cpuRaster` byte for byte, on the hardware adapter (and on SwiftShader) | HELD |
| M8 | 96 | E3 holds for all four: one draw call and exactly 2 * stacks * slices triangles at 100 and 1000 stacks (24, 24, 60 and 22 slices) | HELD |
| M9 | 70 | rig: ML (60 slices) in Arm V at N = 10,000 takes 14.810 ms a frame (throughput clock, min 13.940) against at most 2.82 ms | **MISSED** |
| M10 | 55 | rig: ML in Arm F at N = 1,000 takes 13.205 ms (min 10.350) against at most 33.3 ms | HELD |
| M11 | 60 | the Run gate takes 30.5 s on the rig against 240 s | HELD |

Also on the rig, UNREGISTERED and read in the same launch: the Round F model in Arm V at N = 10,000 takes 1.330 ms (min 0.835), so ML is 11.1 times of it. Round F's rig figure for the same scene was 0.705 ms; this launch reads it 1.9 times higher. This round does not measure the spread between launches, so the 2.82 ms bound of M9 (four times 0.705) is compared with a number from a launch whose own figure for the reference scene is higher; the in-launch ratio of 11.1 against the registered 4 misses too.

* **M5, after the fact, and not tested here.** At lean 2 the shell and the block lose the same pixels because what is lost is the silhouette's top rim as seen from outside, which a hollow shell and a solid block share; the wall's thickness is hidden inside it. I wrote "a one-texel wall that falls between slices is missed whole", which is a statement about a wall seen end-on, and the poses the rows read do not show it. I have not drawn a pose that does.
* **M9, after the fact, and not tested here.** I scaled by the slice count (60 against 18, 3.3 times) and forgot the footprint: ML's slices are 64 x 64 against 24 x 18, 9.5 times the texels a slice, so the fill per stack would be about 31 times the reference model's if fill were all, and 11.1 times is between the slice ratio and that. This is arithmetic on the registered sizes; I did not read how the arm lays a 64-texel footprint out in the window. The two ML jobs read 13.2 ms (Arm F, 1,000 stacks) and 14.8 ms (Arm V, 10,000): if Arm V at 10,000 is the 1,000 stacks of the window plus nine thousand outside it, as Round F's layouts say, about 1.6 ms is those nine thousand; I did not check that for ML.
* **M9 and M10 are an incoherent pair in my register.** Arm V and Arm F draw the same layout up to N = 1,000, so ML in Arm V at 1,000 stacks is ML in Arm F at 1,000 stacks, and Arm V at 10,000 adds stacks to that scene. M9 holding (at most 2.82 ms at 10,000) would therefore have forced M10 (at most 33.3 ms at 1,000) to hold, given that adding stacks cannot make a frame cheaper, so M10 could not be less probable than M9, and I priced it 55 against 70. Reported as registered; no bound moved.

### 12.4 H1 and H2
* **H1 MISSED** (forecast 45). `afterVerdict --changed` ran on 89 gates (1,696 s) and the first read had **5 red**: budgetExile, gateReport, graveyard, observedGates and referenceKind. gateReport was my pure gate lacking its report write (a gate of this round); the others were derived records and registers the new files moved (orphanSets naming the new modules; observedGates' re-read count 145 to 159, which I raised and wrote down as a raise NOT on your direction, and a reviewer may overrule; boundaryLint's KILL_NOT_VERIFIED +1 for Round H's command, which made budgetExile red). I also found `deferralCensus-selfcheck` red at the same time (176 to 178), outside afterVerdict's 89, and it was two phrases of mine in the pure gate that read as deferrals and were not (a remark that the md5 pins can go stale), reworded. All were repaired in `b07aef7b1` and each re-run green. `afterVerdict --changed` was NOT re-run in full after the repairs: the five and the changed gates were re-run one by one.
* **H2 HELD** (forecast 70): `render/spriteStack.mjs` (a70991f3...), `render/spriteStackThree.js` (1ce25da0...) and `render/spriteStackScale.mjs` (d37f55b0...) are byte-identical to the registration.

### 12.5 The tally against my forecasts
15 of 22 rows held; the forecasts expected 15.7. The seven that missed: **D3, D4, D5, D8, M5, M9, H1**. D3 to D5 are one miss counted three times (one cause: the hardware count), so the independent misses are fewer than seven. D1, D2, D6, D7, D9, M1 to M4, M6 to M8, M10, M11 and H2 held. I flagged M5 and M9 in the register as the two where I did not know which way the geometry goes, and both missed; I priced D4, D5 and D9 as the ones that depended on scaling, and D4 and D5 missed but D9 held.

### 12.6 Built here and not said in the register, and the slips
* "The far end" of 11.2 is read as the max end of the range (the end the out-of-frame stacks widened in Round F's diagnostic); k = 1 is R0 with the same two numbers.
* The walk pans along z (the depth axis): a pan along x cannot change the range for this layout (an unregistered reading printed it: 0 of 120). D7 and D8 count frames 1 to 119 against the frame before and are read against 120.
* The 12 sampled frames of D9 are drawn on the GPU (an exact draw and a stable draw at each), with `uDepth` set after `stackMaterial` has made the material; no Round C or F module was edited.
* E3 is read with the stacks off the frame (a call and a triangle count does not depend on where the stacks are, and 1,000 stacks of a 64 x 64 footprint in a window is a billion pixels of fill for the same count); the clock jobs use the stacks in the frame.
* Arm F and Arm V draw the same layout up to N = 1,000 and differ only at 10,000; M10 reads Arm F at 1,000.
* **The Run gate's own findings** (sweep Q01 to Q29 and the rehearsal on a scratch copy H01 to H10, logged in its header): five first-sweep findings mended (Q10, Q20, Q23, Q24, Q26), H03 (0 red because Arm V and Arm F are the same up to 1,000) mended; Q15 (the software launch with no flags) is 0 RED AND STAYS SO on a box with no GPU.

### 12.7 What I did not do, and what I changed that you did not ask for
* Not done: whether the changed pixels are visible or flicker (12.2); a pose that shows a thin wall missed whole (M5); a different Q; another adapter (the factor ten is not explained); the three.js voxeliser on the four models; a real scene. ply2d was not vendored, copied or run.
* Records I made without your direction: the observedGates re-read 145 to 159 and its comment; the boundary baseline 100 to 101 sites with a dated note; the orphanSets names (the two render modules, `render/spriteStackPersp.mjs`, `render/spriteStackScale.mjs` and `tools/ship/flyBridgeCold.mjs`); the three derived records re-baked (`orrery-fleet.json`, `observed-gates.json`, `gate-reports/`). I did not edit any other chat's file and did not move a registered bound.

## 13. ROUND K REGISTER (2026-12-20; written BEFORE any Round K code exists; sections 0 to 12 above are as written and are not edited)

### 13.0 What this is
Keith asked (2026-12-20), after Round J: "register the visibility and factor of ten round. lets do 1 through 4. and a pose that shows a thin wall end-on, and the three.js voxeliser run on the four new models." The four are the rounds I listed for him: (1) whether the depth-range pixels are visible and why the hardware shows about ten times the software's count, (2) a real engine scene, (3) the GPU perspective path, (4) the ladder above 30,000 stacks and another adapter. The two extras are the leftovers of 12.7. That is seven arms, built in this order and read on two rig jobs plus one pure gate:

* **Arm A, visibility** (12.2 said "whether a changed pixel is visible, or flickers, was NOT measured"). **Arm B, the factor of ten** (12.2 said its cause was not measured). Both are read by the Run gate `tools/ship/spriteStackKVRun-selfcheck.mjs` (SwiftShader launch, then the rig's hardware launch, then the rig's other backends).
* **Arm C, the GPU perspective path**; **Arm D, the ladder above 30,000 and the other backends**; **Arm E, an engine scene** (a pinball playfield with stacked bumpers on its own page). Read by the Run gate `tools/ship/spriteStackKSRun-selfcheck.mjs`.
* **Arm F, a thin wall** (12.3's M5 note) and **Arm G, the three.js voxeliser on the four models** (12.7). Both are pure (node, no GPU); they and the CPU halves of the other arms are read by the pure gate `tools/ship/spriteStackK-selfcheck.mjs`.

Not in this round, said now: a second physical GPU (the rig has one, a GTX 1080; "another adapter" below means another BACKEND on that card, and the word "adapter" is not used for it again), a person looking at the pictures, and any change to the pinball simulation (the scene page reads no file under `brain/pinball/` and `tools/ship/pinball8.mjs` and `pinball10.mjs` stay untouched). ply2d is still not vendored, copied or run.

### 13.1 What I know (read in this session before registering; nothing was run for this round)
* **From 12.2.** On the GTX 1080 the depth-range ladder counted 72, 183, 678 and 2,020 changed pixels of 896,009 covered at k = 1.5, 3.5, 13 and 50 against SwiftShader's 7, 16, 62 and 234; the covered mask never changed; the walk's stable range (Q = 32) changed on 46 of 120 frames. The cause of the factor ten (8.6 to 11.4) is NOT known. One launch and one card.
* **From the code.** The vertex shader writes `gl_Position.z = 1 - 2t` with `t = (closeness - uDepth.x) / (uDepth.y - uDepth.x)` and w = 1, so the depth value the rasteriser interpolates is linear in screen position and its step is `(max - min) / 2^24` in closeness units when the depth buffer is 24 bits. `three` uses LessEqual depth by default. Nothing in the tree reads `gl.DEPTH_BITS`. The perspective rasters (`render/spriteStackPersp.mjs`) are CPU functions on a SQUARE frame; no GPU shader uses a camera matrix. `ui/assetVoxelizer.js` (read, not run, this session): `resolution` is the voxel count along the LONGEST axis; a voxel's colour is the texture sample, else the geometry's vertex-colour attribute, else the material colour; for a material ARRAY only the first material is read; `fill: false` keeps the surface voxels only; `toJSON()` is the shape `stackFromVoxels` takes.
* **From `tools/ship/hardwareLadder.mjs`.** Rungs are probed with a blank WebGL context and the unmasked renderer string; the first whose renderer does not match `SOFT` is used. I intend four rungs on the rig: the existing "ANGLE on D3D11", and `--use-angle=vulkan`, `--use-angle=gl` and `--use-angle=d3d11-warp`, each with the usual WebGL flags. **Those three switch spellings are from memory of Chromium's command line and are NOT checked on the rig.** A rung that does not launch, or lands on software, is a reading ("not reached"), not a failure and not a reason to change the rung's flags after the read.
* **The nine files this round leaves unedited, pinned by md5 (row KH2):** `render/spriteStack.mjs` a70991f36b7f8886913d63c787670ae2; `render/spriteStackThree.js` 1ce25da06c0b136886c48d7f9fe292ac; `render/spriteStackScale.mjs` d37f55b0ff9fe9bd176534051e6a8ea9; `render/spriteStackDepth.mjs` e8a96beb30c4dc26a92e2e63e46ef07b; `render/spriteStackModels.mjs` d5bdefee2e7ea0e261ab93682ef3a896; `render/spriteStackPersp.mjs` 78b14161330a1814e7aca4bf1bdf0f82; `render/spriteStackModel.mjs` ff532e643796c3a867c0f4774e61a1ff; `tools/ship/hardwareLadder.mjs` 616899f2495ab1fb53c398919c9530c6; `ui/assetVoxelizer.js` d2caea5e8afb4a4549d2295fea88dd9c. New behaviour goes in new files that import these.

### 13.2 Arm A: is the depth-range change visible
**Scene.** Round J's walk (`WALK` in `render/spriteStackDepth.mjs`: 3,000 stacks of the Round C model, 120 frames, a pan along z, 1280 x 720, view V5), at the 12 sampled frames 0, 10, ..., 110. **Walk-wide range**: `{ min: the smallest exact min of the 120 frames, max: the largest exact max }`. A CHANGED pixel is one where any of R, G, B, A differs; COVERED means alpha is not 0 in either frame; the SEVERITY of a changed pixel is its largest absolute channel difference (of 255); a changed pixel is ISOLATED when none of its four neighbours (left, right, up, down) is changed. **The comparisons.** (i) each sampled frame drawn twice with its exact range (KA1); (ii) the exact-range draw against the walk-wide-range draw (KA2 to KA4); (iii) at the first 12 frames f at which the stable range (`stableRange` with Round J's Q) of frame f differs from frame f - 1's, frame f drawn with its own stable range against frame f drawn with frame f - 1's (KA5: what a switch itself costs). Only `uDepth` differs between two draws of one frame, set after `stackMaterial` has made the material, as in Round J. **What is printed:** for every comparison up to 40 changed pixels with their position and both colours, so that I can draw them over a SwiftShader frame afterwards; the picture is a description, not a row.
**What this arm does NOT claim.** No row says a person can see a changed pixel. The rows measure a count, the size of the colour step and whether the changes are single pixels; "visible" is a human judgement that I make from the printed list afterwards and say is mine.

### 13.3 Arm B: the factor of ten
Three readings, none of which is a cause until it matches the numbers.
1. **Depth bits.** `gl.getParameter(gl.DEPTH_BITS)` and the unmasked renderer string on every launch (KB1).
2. **The runner-up gap.** For every changed pixel of Round J's ladder scene (the Arm V scene at N = 1000, the 1280 x 720 window, V5, R0 and k = 1.5, 3.5, 13, 50), a CPU fragment search lists every opaque texel on the pixel's centre ray (every stack, every slice, the same arithmetic as `cpuRaster`), sorted by closeness; the NEAREST is the largest closeness, the RUNNER-UP the next, and the GAP is their difference. A QUANTUM is `(max - min) / 2^24` of the WIDER of the two ranges compared. A changed pixel with fewer than two fragments contradicts the search (KB2). The 95th percentile is nearest-rank over the changed pixels pooled at k = 13 (KB3, KB4). The page returns every changed pixel's position (up to 5,000 a comparison); the gaps are computed in node.
3. **The depth planes.** Two full-frame quads in a plain shader, A drawn first and B second, B behind A by `d` quanta (`q = 2^-24` of window depth) with a tilted depth ramp (`t = 0.375 + 0.37 q (x - 640) + 0.23 q (y - 360)` for A, plus `d q` for B; the slopes are incommensurate so the sub-quantum phase varies over the frame), LessEqual depth, depth writes on. A MISORDERED pixel shows B. Offsets d = 0, 1, 2, 4, 8, 16, 32, 64 (0.5 is read as an UNREGISTERED probe, because float32 may not hold it at that depth). In exact 24-bit arithmetic B wins only at d = 0 (a tie goes to the later draw), so an adapter whose smallest zero-misordered offset is above 1 has a depth error of about that many quanta (KB5 to KB7).
**Backends.** On every extra non-software rung the rig reaches, the k = 13 count is read in the same launch (KB8) and the planes are run.

### 13.4 Arm C: the GPU perspective path
**New files** (the Round C and F modules stay as they are): `render/spriteStackPerspGpu.mjs` (the shader text, a view-projection matrix from the Round F pinhole camera and from a 16:9 framing camera, the CPU scene raster) and `render/spriteStackPerspThree.js` (a ShaderMaterial and a mesh that use the frozen `stackGeometry` and `stackTexture`). **The shader** places the same instanced quads as the oblique one (the same turntable arithmetic, the same atlas lookup, the same alpha test) and multiplies the world point `(xp, y, zp)` by `uViewProj`; depth is the projection's own, with near and far wrapped round the objects' bounding sphere. **The CPU reference** is `perspStackRaster` for one stack and a new scene raster (the nearest first-opaque-hit over all objects, ties to the earlier object) for many; the scene raster with one object must equal `perspStackRaster` byte for byte (KC1). **Poses**: one stack at the origin, 256 x 256, fov 35, elevations 75, 60, 45, 30, 15 and yaws 0 and 45 (the ten of KC1 and KC2); six stacks from `sixOverlapping(26)` at elevation 45 and yaw per the list, forward and reversed (KC3). **Cost** (KC5, KC6): the Round F throughput clock (2 warm-up frames, blocks of 20 frames, one read-back a block, median) on the rig, at N = 1000 and 10000 on the `layoutGrid` objects of Arm F, in a 1280 x 720 window; the oblique figure is the Round F V5 draw and the perspective figure is the same objects under a 16:9 perspective camera at elevation 45, fov 35 vertical, placed so every object centre is inside the frame. KC7 times one 256 x 256 frame on the GPU (latency clock, with its 0.1 ms grid said) against `perspStackRaster` of the same frame in the gate's own node.

### 13.5 Arm D: above 30,000 stacks, and the other backends
**New rungs** (module `render/spriteStackLadder.mjs`): N = 50000, 100000 and 200000 in Arm F and in Arm V (the layouts of `render/spriteStackScale.mjs`, unedited), the Round F clock with **9 repeats** instead of 5, reporting the median, the fastest and the slowest block. Arm V at 200,000 stacks is 3.6 million instances (about 86 MB of instance data); if the page cannot allocate or draw it, that is a reading for KD1, not a reason to lower the rung afterwards. The Round F rows (S1 to S9) are not re-scored. **Backends**: the four rungs of 13.1, probed on the rig; rows are scored on the D3D11 rung and read on the others (KD7, KD8, KB8). A software rung is never scored as hardware.

### 13.6 Arm E: an engine scene
**The page** `sprite-stack-table.html` (a new file; no other page is edited) with the module `render/spriteStackTable.mjs`. **The models** are two three.js groups voxelised by the engine's own `voxelizeObject` at resolution 24 (as the demo page does): a BUMPER (a flat base cylinder r 8, a stem cylinder r 3, a sphere cap r 8, the cap red) and a POST (a cylinder r 3, height 10, grey). **The table** is 12 bumpers and 48 posts (60 objects) laid out by a fixed function of the object index on a 360 x 560 playfield, yaws 0, in the 1280 x 720 window and view V5; the "crowd" for the scaling rows is that table tiled N / 60 times. **The two paths** draw the same objects, positions and view: the STACK path (one instanced call, the engine's stack material) and the MESH path (one `InstancedMesh` for each primitive of the group, `MeshLambertMaterial`, one directional and one ambient light, the oblique view built as a custom projection matrix so the silhouettes are comparable). The page takes `?n=60&path=stack` or `path=mesh` and sets `window.__tableReady`. **KE2** compares the covered masks (a stack pixel is covered when its alpha is not 0, a mesh pixel when it differs from the clear colour) at N = 60, yaws 0. **What the look is** is not a row: I will look at the SwiftShader frames of both paths and say what I see; Keith can open the page himself.

### 13.7 Arm F: the thin wall, and a correction of my own wording
**The model** (new, `render/spriteStackWall.mjs`): a free-standing wall 24 long in x, 24 high, ONE voxel thick in z, one colour, nothing behind it. **My M5 note (12.3) said "a one-texel wall seen end-on".** On the geometry of 4 and 8 that is the wrong pose: the stack loses a wall when the view ray CROSSES the wall's thickness between two slice planes, which happens at yaw 0 (the ray's horizontal motion is along z, the thickness), and the pose where the thin END faces the camera is yaw 90, where the ray runs along the wall's length. I register both and name them **across** (yaw 0) and **along** (yaw 90); I forecast the loss at the first. The theory I will test is that a ray descends `lean` cells in z per layer, the wall is one cell thick, so a fraction of about `1 - 1/lean` of the face's rays pass between two slice planes: 0 at lean 0.5 and 1, 0.5 at lean 2. **Views** TOP (lean 0), V3 (0.5), V1 (1), V4 (2); yaws 0 and 90 are rowed, yaw 45 is read and printed UNREGISTERED. Truth is `voxelRaster`, the stack is `cpuRaster`, the numbers are `gapReport`'s. KF7 asks the M5 question again with the measure that can see it: the fraction of pixels covered in both the stack and the truth whose colours differ (a ray that slips through a shell's wall falls onto the inside face and gives a covered pixel with the wrong colour, which the miss fraction does not count; that is why 12.3's two figures came out equal).

### 13.8 Arm G: the three.js voxeliser on the four models
**The stand-ins** (new, `render/spriteStackVox.mjs`; three is passed in): MS, a BoxGeometry 24 with a per-face vertex-colour attribute (the six `FACE_COLOURS`), `fill: false`, resolution 24; MB, a BoxGeometry 24 in `BLOCK_COLOUR`, `fill: true`, resolution 24; ML, a SphereGeometry radius 30 (64 x 48 segments) with a vertex-colour attribute that is the band colour of the vertex's height (eight bands), `fill: true`, resolution 60; MC, a non-indexed SphereGeometry radius 11.5 with one flat colour per triangle taken from `PALETTE16` by a fixed hash of the triangle index, `fill: true`, resolution 23. Resolution is one voxel per unit so a voxel is a unit cube as in the hand models. **The hand models are not the same objects**: `MC`'s hash colouring is a property of voxel positions, not of any mesh, so MC's stand-in is "a 16-colour ball", and ML's band edges blur across triangles; the colour rows say only what is asked. **IoU** is the voxel-set intersection over union with the hand model after aligning the minimum corners of both sets' bounding boxes.

### 13.9 The rows, each with my probability (frozen here; a bound is not moved after a read)
Scoring: the rig's hardware launch (the GTX 1080 under the D3D11 rung) is the scored read for every row that names the rig, the hardware or a count; a SwiftShader read of a bound is a described reading, as in Round J. Rows marked "a hard row" are mechanics on every adapter: a miss there is a defect to fix, not a bound to budget away. Rows read on the other backends are readings and say NOT READ if the backend is not reached. The pure rows (arms F and G and the CPU halves) run anywhere. KB4 compares the hardware launch's percentile with the same job's SwiftShader launch.

| id | what it says | % |
|---|---|---|
| KA1 | the same walk frame drawn twice with the exact range is byte-identical at all 12 sampled frames (the control: the measurement can see zero). A hard row on every adapter | 97 |
| KA2 | exact range's draw against the walk-wide range's draw (the union of the 120 frames' exact ranges): at most 0.05 percent of the covered pixels differ, at each of the 12 sampled frames | 70 |
| KA3 | pooled over the 12 samples, at least half of the changed pixels differ by 32 or more (of 255) in some channel | 60 |
| KA4 | pooled over the 12 samples, at least half of the changed pixels have no changed 4-neighbour (isolated single pixels) | 50 |
| KA5 | the switch: at the first 12 frames where the stable range (Q = 32, Round J's) changes, the frame drawn with its new stable range against the same frame drawn with the previous frame's stable range differ by at most 0.05 percent of the covered pixels, at every one of the 12 | 80 |
| KB1 | gl.DEPTH_BITS reads 24 on every launch that reaches WebGL2 | 80 |
| KB2 | hardware, k = 13 and 50: every changed pixel has at least two opaque fragments on its centre ray (a consistency row on the CPU fragment search: a miss means the search is wrong, not the GPU). A hard row | 90 |
| KB3 | hardware, k = 13: the 95th percentile of the changed pixels' runner-up gap is at most 8 quanta of the wider range | 50 |
| KB4 | the same percentile on SwiftShader is at most half of the hardware's | 45 |
| KB5 | depth planes: at offset 0 the later-drawn plane wins every pixel (the control: a tie goes to the later draw). A hard row on every adapter | 90 |
| KB6 | depth planes, SwiftShader: the smallest tested offset with no misordered pixel is at most 2 quanta | 60 |
| KB7 | depth planes, GTX 1080: that smallest offset is at least 4 quanta and at least twice SwiftShader's | 40 |
| KB8 | every extra non-software backend that reaches WebGL2 reads a k = 13 count within a factor of 2 of the D3D11 rung's, in the same launch (NOT READ if none is reached) | 45 |
| KB9 | hardware count at k = 13 is between 8 and 14 times the software count (the factor ten is repeatable on this scene, in a new launch) | 70 |
| KC1 | the new CPU scene raster with one object equals perspStackRaster byte for byte at the ten poses (five elevations, yaws 0 and 45) | 90 |
| KC2 | GPU, one stack, 256 x 256, the ten poses: at every pose at most 0.1 percent of the CPU raster's covered pixels differ (SwiftShader and hardware each; the hardware read is scored) | 60 |
| KC3a | six overlapping stacks in perspective: the draw is byte-identical when the object list is reversed. A hard row | 85 |
| KC3b | six overlapping stacks at elevation 45: the GPU frame is within 0.2 percent of the CPU scene raster's covered pixels | 55 |
| KC4 | mechanics: one draw call and exactly 2 * stacks * slices triangles at 100 and at 1000 stacks in perspective. A hard row | 96 |
| KC5 | rig, throughput clock: the perspective path at N = 1000 and at N = 10000 takes at most 1.5 times the oblique path's time at the same N and layout, measured in the same launch (both N must hold) | 50 |
| KC6 | rig: the perspective path at N = 10000 takes at most 16.7 ms a frame | 80 |
| KC7 | rig: one 256 x 256 perspective frame on the GPU (latency clock) is at least 20 times faster than perspStackRaster for the same frame in the job's own node | 85 |
| KD1 | hardware: at N = 50000, 100000 and 200000 in both layouts, one draw call and exactly 2 * N * 18 triangles. A hard row | 85 |
| KD2 | rig, throughput clock: Arm V at N = 200000 takes at most 16.7 ms | 70 |
| KD3 | rig: Arm F at N = 50000 takes at most 16.7 ms | 65 |
| KD4 | rig: Arm F at N = 100000 takes at most 33.3 ms | 62 |
| KD5 | rig: Arm F at N = 200000 takes at most 66.7 ms | 58 |
| KD6 | rig: over 9 repeats at Arm F N = 100000 the slowest block is at most 1.5 times the fastest | 65 |
| KD7 | at least two distinct non-software renderer strings reach WebGL2 on the rig (the same card through two backends counts, and is said to be the same card) | 50 |
| KD8 | every extra non-software backend reached takes Arm F N = 30000 within 2 times the D3D11 rung's time, in the same launch (NOT READ if none) | 50 |
| KE1 | sprite-stack-table.html loads in the gate's server with no page error, sets its ready flag, and draws all its stacks in one call. A hard row | 90 |
| KE2 | N = 60 at the registered pose: the covered mask of the stack scene and of the mesh scene (the same oblique view) have an intersection over union of at least 0.90 | 55 |
| KE3 | rig, throughput clock, N = 60: the stack path's frame takes at most the mesh path's | 45 |
| KE4 | rig, N = 6000: the stack path's frame takes at most half of the mesh path's | 35 |
| KE5 | N = 6000: the stack path draws at most a quarter of the mesh path's triangles | 85 |
| KE6 | rig, N = 6000: the stack path takes at most 16.7 ms | 90 |
| KF1 | lean 0 (top-down view): the wall at yaw 0 and at yaw 90 has 0 missed, 0 extra and 0 colour differences. A hard row | 90 |
| KF2 | across (yaw 0), lean 2: the stack misses at least 30 percent of the wall's covered pixels | 70 |
| KF3 | across, lean 1: at most 5 percent missed | 60 |
| KF4 | across: the miss fraction at lean 0.5, 1 and 2 is within 0.1 (absolute) of max(0, 1 - 1/lean) at each of the three | 45 |
| KF5 | along (yaw 90, the thin end toward the camera), lean 2: at most 10 percent missed | 65 |
| KF6 | across, lean 2, two slices a layer: at most 0.2 times the one-slice miss fraction | 55 |
| KF7 | lean 2, yaw 0: the hollow shell's colour-differing fraction (stack and truth both covered, colours differ) is higher than the block's | 70 |
| KG1 | the voxeliser runs on all four three.js stand-ins at one voxel per unit and returns at least 100 voxels each | 90 |
| KG2 | the voxeliser's dims equal the hand model's bounding box on all four (24 x 24 x 24, 24 x 24 x 24, 60 x 60 x 60, 23 x 23 x 23) | 55 |
| KG3a | voxel-set intersection over union with the hand model, aligned at the minimum corner: block and shell at least 0.9 | 65 |
| KG3b | the same: large sphere at least 0.9 and colour ball at least 0.85 | 65 |
| KG4 | the voxelised shell's voxel count is within 20 percent of the hand shell's 3176 | 70 |
| KG5 | the voxelised shell recovers at least five of the six face colours within 8 per channel (the voxeliser reads the vertex colour attribute; it reads only the FIRST material of a material array, which the page does not use) | 70 |
| KG6 | the voxelised colour ball holds at least 12 of the 16 palette colours within 8 per channel | 55 |
| KG7 | Round C's P1, P2, P3, G1 and G4 hold on all four voxeliser outputs (the rows are about any voxel grid, so a miss would name a quirk of the voxeliser's JSON) | 88 |
| KG8 | at lean 2 each voxelised model's miss fraction is within 1 point of the hand model's (shell 2.78, block 2.78, large 1.86, colours 4.62 percent) | 60 |
| KH1 | after the build, afterVerdict --changed reads every gate of the round green on the FIRST read | 40 |
| KH2 | the nine files pinned in 13.1 are byte-identical at the end, and every other change of the round is a new file or a record | 70 |
| KH3 | the visibility Run gate takes 300 s or less on the rig | 65 |
| KH4 | the scale Run gate takes 600 s or less on the rig | 55 |

Expected: 37.4 of 56 hold. By arm: A 3.6 of 5, B 5.7 of 9, C 6.0 of 8, D 5.0 of 8, E 4.0 of 6, F 4.5 of 7, G 6.2 of 9, H 2.3 of 4. The rows I priced lowest are the ones where I have no number behind the bound: KB7 (the hardware's depth error in quanta), KE3 and KE4 (a mesh path I have not timed), KB4, KF4, KA4 and KH1 (the last two rounds' first reads of this kind missed). **Known weak spots in my own register, written before the read:** KB3's 8 quanta, KA3's 32 and KA4's "half" are numbers I picked without data; KD3 to KD5 are one extrapolation from Round F's slope (0.179 ms per thousand stacks at Arm F, giving 9.5, 18.4 and 36.3 ms at 50,000, 100,000 and 200,000) and will tend to hold or miss together; KE3 compares two paths of which I have only timed one; the 8 to 14 times of KB9 is Round J's 8.6 to 11.4 widened a little, from one earlier launch.

### 13.10 What each miss would say
* **KA2 to KA4 missed:** the depth-range change is more than a rounding detail: either many pixels change (KA2), the changes are real colour steps (KA3) or they are single pixels that would flicker (KA4); I would say which and the stable range of Round J would be the thing to widen, not a bound to move. **Held:** the walk-wide range costs a few hundred pixels at most and they are mostly small steps, on this scene and this adapter. **KA5 missed:** a stable-range switch itself is visible; Q would need to be larger (and D9 says what that costs).
* **KB2 missed:** the CPU fragment search does not list a texel that the GPU drew, so the gaps of KB3 and KB4 cannot be trusted; I would fix the search before reading anything else in this arm. **KB3 and KB7 held, KB6 held, KB4 held:** the GTX 1080's effective depth error is a few quanta where the software's is about one, and that is the factor ten's size in the unit that explains it; it still would not say whether it is the card, the driver or the backend (KB8 reads that). **KB7 missed with KB9 held:** the factor ten is not an effect of the depth step the planes can see, and the cause is still open. **KB8 missed:** the backend, not only the silicon, changes the count.
* **KC1 missed:** the new scene raster is not the old one; nothing else of Arm C can be read. **KC2 missed:** the GPU perspective frame differs from the CPU raster by more than 0.1 percent at some pose; I would look at where (texel edges and the interpolation of the texture coordinate are the likeliest places) and say it; the bound stays. **KC3a missed:** the perspective path depends on draw order; a defect. **KC5 missed:** perspective costs more than half again of the oblique path, and I would say how much more.
* **KD1 missed:** a 200,000-stack draw does not allocate or draw in this page; the reading says at which N. **KD3 to KD5 missed:** the cost is not linear in the stack count above 30,000 and the figures say how it bends. **KD7 missed:** the rig reaches only the D3D11 rung (or only software on the others), so "another backend" stays unanswered and the switch spellings of 13.1 are a suspect.
* **KE2 missed:** the stack and the mesh do not draw the same silhouette at resolution 24 (the voxel model is a coarser object than I assumed); I would measure how far. **KE3 and KE4 missed:** the stack path is not cheaper than instanced meshes at these counts, which would say the technique's case in a scene is the look and not the cost.
* **KF2 missed:** a thin wall is not lost across the ray in the way I reasoned in 13.7 and the "gaps between slices" picture of 4 and 8 needs rewriting. **KF4 missed with KF2 held:** the loss is real but not `1 - 1/lean`; I would say what it is instead. **KF7 missed:** the shell and the block do not differ even in the colours, and 12.3's M5 stays unexplained.
* **KG1 to KG3 missed:** the three.js voxeliser does not give back the shapes the hand models were built to be; the rows say which model and by how much. **KG5 or KG6 missed:** the voxeliser's colour handling (the first material of an array, a vertex-colour blend) loses what a model wanted. **KG7 missed:** the voxeliser's JSON is not a grid the stack's rows hold on; a quirk to name and report.

### 13.11 Not in this round
A second physical GPU. A person looking. The pinball simulation. A change to any of the nine pinned files unless a defect makes it unavoidable, in which case KH2 is MISSED and said. A three.js voxeliser run on the Round C model (it already is one). The Round F rows S1 to S9 are not re-scored. If any arm is not finished when the rig jobs are filed, its rows say NOT READ and I say so; none is dropped silently and none is read after a look.

### 13.12 The order
This register (committed first, on its own) -> the pure modules and the pure gate: `render/spriteStackWall.mjs`, `render/spriteStackVox.mjs`, `render/spriteStackFlicker.mjs` (the fragment search, the percentiles, the changed-pixel measures, the words), `render/spriteStackPerspGpu.mjs` (the CPU parts), `render/spriteStackLadder.mjs`, `render/spriteStackTable.mjs`, and `tools/ship/spriteStackK-selfcheck.mjs` (arms F and G are READ here, once, when the gate first runs; that is the registered read and I will say what I saw before it) -> the GPU adapters and the page (`render/spriteStackPerspThree.js`, `sprite-stack-table.html`) -> the two Run gates -> each gate swept (a sabotage logged in its header only after it was run) -> ONE SwiftShader try-out of each Run gate, described and not scored -> the records and `afterVerdict --changed` (KH1) -> push -> each Run gate on the rig, read ONCE, every row scored and each wrong forecast reported -> the result appended as section 14. Nothing heavy runs beside a rig-bound sweep, and no GPU gate runs two at a time on this 4-core box.

## 14. ROUND K RESULT (2026-12-20; sections 0 to 13 above are as written and are not edited)

Sections 14.1 to 14.7 were written before the rig was read and hold what could be read in the sandbox: the pure rows (17), KH1 and KH2, and what I saw before the registered reads. The 37 rows that need the GTX 1080 (arms A to E and KH3, KH4) were read once each on the rig at commit 4eadcb357 and are in 14.8 onward. Nothing below moves a registered bound.

### 14.1 What was built

Seven new modules and nothing else of the nine pinned files: `render/spriteStackWall.mjs`, `spriteStackVox.mjs`, `spriteStackFlicker.mjs`, `spriteStackPerspGpu.mjs`, `spriteStackLadder.mjs`, `spriteStackTable.mjs` (all pure, no three, no fs), and two three.js adapters, `render/spriteStackPerspThree.js` and `render/spriteStackTableThree.js` (the second not named in the register; the table scene needed somewhere to build its meshes), the page `sprite-stack-table.html`, and three gates: `tools/ship/spriteStackK-selfcheck.mjs` (pure; 178 sabotages), `spriteStackKVRun-selfcheck.mjs` (arms A and B, 25 checks on SwiftShader) and `spriteStackKSRun-selfcheck.mjs` (arms C, D, E, 19 checks on SwiftShader). Each Run gate launches twice: the first is always SwiftShader (mechanics asserted, bounds described and not scored), the second is the scored read and runs only on a hardware adapter.

### 14.2 What I saw before the registered reads, said plainly

* Before the pure gate's registered read I had seen two things: a 6 x 6 wall at V4, yaw 0, misses 336 of 624 covered pixels (a hand try-out of the wall module), and the stand-in voxel counts at tiny sizes. Neither moved a bound.
* Before the rig reads I had read the SwiftShader try-out of both Run gates (all of it in the gates' headers): KA1 0 changed pixels at all 12 frames; exact against walk-wide 4 to 9 pixels a frame of about 654,580; the switches 0 to 3; the ladder at k = 1.5, 3.5, 13 and 50 gave 7, 16, 62 and 234; planes misordered at d = 0 for all and at none for d of 1 or more; DEPTH_BITS 24. KC2 per pose 18/15497, 33/15041, 8/16160, 7/15775, 4/16465, 13/15980, 18/16236, 29/15818, 4/14795, 59/14624 (five of ten over 0.1 percent: on SwiftShader, which is not the GPU the row is about); KC3a 0; KC3b 117/33112 (0.35 percent); KC4 one call, 3600 of 36000 triangles; Arm F N = 50000 on SwiftShader one call, 1,800,000 triangles; the table at N = 60: the stack path 1 call and 1536 triangles, the mesh path 4 calls and 11232; at N = 6000 stack 153600, mesh 1123200 triangles (KE5 holds by the counts, 13.7 percent); KE2 IoU 0.9246 on SwiftShader. These are software readings; the rig read is the one that is scored.
* I looked at the two SwiftShader table PNGs: the same table in two styles (stack flat and hard-edged, mesh lit and smooth), the same positions and sizes. That is one person-free look by me, not "a person looking" (13.11).

### 14.3 The pure rows, read once (17 rows; 16 held)

| id | read | forecast |
|---|---|---|
| **KC1** | HELD (the scene raster agrees with the old one) | 90 |
| **KF1** | HELD (hard) | 90 |
| **KF2** | HELD: across, lean 2, 4800 of 9408 covered pixels missed (51.02 percent) | 70 |
| **KF3** | HELD: across, lean 1, 216 of 5400 (4.00 percent) | 60 |
| **KF4** | HELD: lean 0.5, 1, 2 give 3.85, 4.00, 51.02 percent against 1 - 1/lean of 0, 0, 50 | 45 |
| **KF5** | HELD: along, lean 2, 16 of 576 (2.78 percent) | 65 |
| **KF6** | HELD: two slices a layer, 192 pixels against 4800 | 55 |
| **KF7** | HELD: shell colour-differing 3872 of 13440 (28.81 percent), block 0 | 70 |
| **KG1** | HELD: 3176, 13824, 119552, 7251 voxels | 90 |
| **KG2** | **MISSED**: the colour ball's voxeliser dims are 23 x 23 x 23 against the hand ball's 22 x 22 x 22 (the other three equal) | 55 |
| **KG3a** | HELD: shell 1.000, block 1.000 | 65 |
| **KG3b** | HELD: large 0.946, colours 0.853 | 65 |
| **KG4** | HELD: 3176 against 3176 | 70 |
| **KG5** | HELD: six of six face colours | 70 |
| **KG6** | HELD: sixteen of sixteen palette colours | 55 |
| **KG7** | HELD (hard): Round C's P1, P2, P3, G1 and G4 on all four outputs | 88 |
| **KG8** | HELD: 2.78, 2.78, 1.80, 4.35 percent against hand 2.78, 2.78, 1.86, 4.62 | 60 |

Forecasts summed 11.63 of 17; 16 held. **A wrong number in my own register:** 13.9 gives KG2's colour-ball box as "23 x 23 x 23". The hand ball is 22 x 22 x 22; the voxeliser's is 23. The row would have held had the register been right about the hand ball, and it missed on the true number; I did not move the bound, and I say that the parenthetical was my error. The words the gate printed: across the ray a one-voxel wall loses 51.02 percent of its pixels at lean 2 and 4.00 at lean 1; along it 2.78 at lean 2; the loss follows 1 - 1/lean to within a tenth; two slices a layer cut it to a fifth or less; a shell's wrong colours exceed a block's. **Registered correction of 13.7:** the 4 and 8 "gaps between slices" picture was right for lean 2 and not for lean 1 (4 percent are lost at lean 1, where 1 - 1/lean says 0); the loss at lean 0.5 and 1 is the edge effect of the hand wall and the rows' tolerance of 0.1 absolute covers it.

### 14.4 KH1 (the first afterVerdict read): MISSED on the registered wording

Registered: "afterVerdict --changed reads every gate of the round green on the FIRST read". The first read (95 gates, about 1549 s) was **6 red**. The round's own three gates were green (spriteStackK 12.9 s, KSRun 7.0 s, KVRun 12.0 s). The six: budgetExile (the unregistered red was canvasFill: my new page's canvas was a fixed 1280 x 720 box, which the tree's postage-stamp rule names), constantRows (the crowd-of-6000 triangle row compared literals: a twelfth constant-expression row), gateReport (the pure gate stored two columns of numbers as text), graveyard (five arrivals, ten paid down), orphanScan (five new unreachable modules) and referenceKind (hardwareLadder arrived, spriteStackScale paid down). KH1 forecast 40; it missed. I judged it by the registered words and not by "only the round's own gates".

Repaired in commit 4eadcb357, none by loosening a check (the graveyard and referenceKind re-takes are records of what those gates read, said so below; orphanScan is dealt with after the list): the page's canvas now grows with the viewport (width 100 percent up to 1280, 16:9, backing store unchanged; the KS gate re-read 19 of 19); the triangle row reads the layout, the module's triangle counts and the geometry (two new sabotages, red by name: the bumper ratio and the stack factor); the report columns are numbers (and the report file re-baked, because gateReport reads the committed file); graveyard and referenceKind re-taken from their own readings (graveyard 244 -> 239; seven of the ten "paid down" names had already left the census before Round K: a worktree at the commit before the register read 237 against 244 with the gate green, because a departure is not a red; their cause I did not establish); orrery-fleet.json re-baked for the changed sizes. budgetExile then read green (0 red, 158 s) and so did canvasFill, constantRows, gateReport, graveyard, referenceKind, orphanSets and orreryFleet.

**orphanScan, recorded on Keith's say-so.** It named `render/spriteStackFlicker.mjs`, `spriteStackVox.mjs`, `spriteStackWall.mjs`, `spriteStackLadder.mjs` and `spriteStackPerspThree.js` as modules nothing but a gate reaches. Its rule is "wire it up or register the mechanism"; there is no loading mechanism to register, and its baseline refuses growth. I offered Keith the choice (grow the baseline, or leave the gate red) and he chose to add them. `tools/ship/orphan-baseline.json` now lists 12 (7 -> 12), with a note saying it is growth, who chose it, why the five read as unreachable, and that the way out is a front door (the demo page showing the thin-wall pose, the flicker and the ladder, which the register put out of the round). orphanScan then read green (420 s). The other gates that read the baseline were run after the change: baselineHygiene, graveyard, orphanResidue, recordProvenance, claimTrace, escTolKnob and the roundhouse census, all green. This is a record of debt and not a wiring: the five modules are still used only by their gates.

### 14.5 KH2: HELD, with a reading I state

The nine files pinned in 13.1 are byte-identical to the registration commit (the pure gate's pin row, read at the last run). Every other change of the round is a new file or a record. The records are: case-study.html, gate-reports (index.json and three report files), knowledge-index.json, orrery-fleet.json, `tools/ship/assertionShape.mjs` (gate counts 3064/3030/2979/2864 -> 3067/3033/2982/2867), `tools/ship/gateSweep.mjs` (a new closing, since665, and the KV sabotage count), sweep-rotation.json, sweep-timings.json, `vba/runtimeGap.mjs` (census counts), `world/orreryEjecta.mjs` (four importer names), `tools/ship/orphanSets.mjs`, `tools/ship/orphan-baseline.json` (five entries, on Keith's say-so) and `tools/ship/nextRounds.mjs` (my own sprite-stack backlog entries, which Keith directed me to keep). I read those as records; gateSweep's closing and the importer names are hand-written text, recorded by me and not on Keith's direction. The only edit of an existing page-like file is to my own new page (the canvas CSS), so no existing page changed.

### 14.6 Built and not said in the register, and slips

* The table page needs one voxel per unit for the stack path: the bumper at resolution 24 and the post at resolution 10 instead of 24; both padded to 16 x 16 and merged into one atlas (`mergeStacks`), so the stack scene is ONE geometry and one call. The register said the same models at the same resolution; that was not possible for a post at 24 within 16 x 16 tiles, and it changes the post's silhouette against the mesh by a little (KE2 reads it).
* Two files not in the register's list: `render/spriteStackPerspThree.js` (the GPU adapter) and `render/spriteStackTableThree.js` (the table scene).
* Unregistered controls and probes added after the SwiftShader try-outs, each logged in the gates' headers: the orientation control (200 of 201), the planes' right-way-round control, the exact-against-wide disagreement control, a SHA-256 over KA1's two draws, a wiring control that sorts numeric keys, the LIST_CAP === 5000 row, the 2 percent GPU-against-CPU row on a software launch, the reversed-list control, the table-page controls, an IoU control, the perspective and oblique shader marker, a 15-frame KC7 check.
* **A caveat on KB3 that the rig read will carry:** the CPU exact-arithmetic gap search can miss a GPU fragment at a texel edge. I found one such pixel by hand on SwiftShader (747, 548: the texel coordinate was 17.0029, 0.003 inside a transparent row, so the CPU search did not list a fragment the GPU drew). Other changed pixels that are not exact ties were not examined. KB2's row compares the CPU's list to the GPU's draw and will say how often that happens on the GTX 1080.
* The register's KC1 is not marked "hard" but the pure gate asserts it; I say so here and not as a change of the register.
* Sabotage mends in the Run gates (logged there): K14, K16, K16b and K20 in the visibility gate were equivalent or assertion-removed (0 red) and said; K07 went red by a throw; S16, S17 and S19 (scale gate) 0 red, S18 not applied; plumbing copies of both gates, forcing the hardware path onto SwiftShader with N/100, ran to their ends (the visibility one 40 of 40; the scale one 27 of 29, the two reds being the scaled N it was built with).

### 14.7 What was not done when 14.1 to 14.6 were written (the rig reads are in 14.8 onward; the list that is still true is 14.13)

The 37 hardware rows (KA1 to KA5, KB1 to KB9, KC2 to KC7, KD1 to KD8, KE1 to KE6, KH3, KH4) are unread: they need the GTX 1080. A second physical GPU, a person looking, and the full afterVerdict after the repairs (I ran the six reds' own gates, not all 95 again, so that KH1 stays a first read) were not done. orphanScan is green only because five entries were added to its baseline (14.4). Any ship needs Keith's ask.

Requested on the rig (win32, approve with `node tools\ship\peerJobsCmd.mjs approve --id <id>`): `gate-spritestackkvrun-4eadcb35-tqbzhx` (visibility, 1500 s) and `gate-spritestackksrun-4eadcb35-tqbzi4` (scale, 1800 s).

### 14.8 The rig reads (win32, "Greener", GTX 1080, node v24; each Run gate requested once, approved and read once)

`gate-spritestackkvrun-4eadcb35-tqbzhx` exited 0 with 39 of 39 checks (101.4 s of wall time; the gate's own clock 52.6 s) and `gate-spritestackksrun-4eadcb35-tqbzi4` exited 0 with 37 of 37 (96.5 s; its own clock 48.7 s). In each, the first launch is SwiftShader (mechanics asserted), the second is the scored read on the rung "the harness's hardware pair": ANGLE on Direct3D11, NVIDIA GeForce GTX 1080. Two more backends reached the same card: ANGLE on Vulkan 1.4.312 and ANGLE on OpenGL 4.5. ANGLE on D3D11 WARP was NOT reached.

### 14.9 Arm A and arm B: the depth-range change on the GPU

| id | read | forecast |
|---|---|---|
| **KA1** | HELD (hard): the same walk frame drawn twice with the exact range is byte-identical at all 12 sampled frames (0 pixels differ at every frame; SHA-256 of the two draws agrees at all 12) | 97 |
| **KA2** | HELD: exact against walk-wide, 97 to 150 of 654,584 covered pixels differ per frame (0.0148 to 0.0229 percent; bound 0.05) | 70 |
| **KA3** | HELD: 1549 of 1549 changed pixels (pooled) differ by 32 or more in some channel | 60 |
| **KA4** | **MISSED**: 643 of 1549 (41.51 percent) changed pixels have no changed 4-neighbour, the bound was at least half; the largest colour step 130 | 50 |
| **KA5** | HELD: at the first 12 stable-range switches the new-against-previous frame differs by 29 to 45 pixels of 654,584 (bound 0.05 percent = 327) | 80 |
| **KB1** | HELD: DEPTH_BITS is 24 on all four launches that reach WebGL2 (software, D3D11, Vulkan, OpenGL) | 80 |
| **KB2** | HELD (hard): at k = 13 and 50 every changed pixel has at least two opaque fragments on its centre ray (678 of 678, 2020 of 2020; fewest 2) | 90 |
| **KB3** | HELD: at k = 13 the 95th percentile of the changed pixels' runner-up gap is 0.00 quanta over 678 pixels (median 0, largest 0): every changed pixel there is an exact depth tie | 50 |
| **KB4** | HELD: SwiftShader's p95 is 0.00 quanta over 62 pixels against the hardware's 0.00 | 45 |
| **KB5** | HELD (hard): at offset 0 the later-drawn plane wins every pixel, 921,600 of 921,600, on all four launches | 90 |
| **KB6** | HELD: on SwiftShader the smallest tested offset with no misordered pixel is 1 quantum (bound at most 2) | 60 |
| **KB7** | **MISSED**: on the GTX 1080 the smallest tested offset with no misordered pixel is 1 quantum, the same as SwiftShader's; the row said at least 4 and at least twice SwiftShader's | 40 |
| **KB8** | HELD: ANGLE on Vulkan and on OpenGL read 737 changed pixels at k = 13 against D3D11's 678 (1.09 times) | 45 |
| **KB9** | HELD: hardware 678 against software 62 at k = 13 = 10.9 times (bound 8 to 14) | 70 |

The words the gate printed: a walk-wide range changed at most 150 pixels of 654,584 (frame 70), inside the bound; most of the changes are a colour step of 32 or more and fewer than half are single pixels; a stable-range switch changed no more than the bound; whether a person sees it is not a row. The smallest offset with no misordered pixel is 1 quantum on both renderers; the hardware count is 8 to 14 times the software's again (the Round J factor of ten holds, 10.9); every other backend reads the same order of count.

What I did not register and the gate read (unregistered readings, stated as such): at k = 13 and below every changed pixel's runner-up gap is 0.00 quanta (exact ties between fragments at the same depth), but at k = 50 five of 2020 changed pixels on the GPU (two of 234 on SwiftShader) have a runner-up gap over 8 quanta, the largest 1703 quanta. I have not examined those pixels; on SwiftShader one such pixel was a CPU search missing a GPU fragment at a texel edge (14.6), and I do not know that these five are the same thing. The 0.5-quantum plane probe: the GPU misorders 460,800 of 921,600 pixels (half) and SwiftShader 0. That is consistent with a 24-bit fixed-point depth buffer that cannot hold half a quantum while SwiftShader can; I did not test that reading. KB7 missed because the registered expectation (hardware coarser than software at the whole-quantum offsets) was wrong: at one quantum and above the card orders the planes. KB3 and KB4 were forecast as coin flips and held because the tie reading is stronger than I expected: the changed pixels are exact ties, not near ties.

### 14.10 Arm C: the GPU perspective path

| id | read | forecast |
|---|---|---|
| **KC1** | HELD (pure, 14.3) | 90 |
| **KC2** | HELD: GPU against the CPU raster at the ten poses, differing pixels 0, 0, 0, 0, 0, 1, 1, 0, 0, 5 of 14,624 to 16,465 covered (worst 5 = 0.034 percent; bound 0.1 percent) | 60 |
| **KC3a** | HELD (hard): six overlapping stacks, the draw is byte-identical when the list is reversed (0 pixels) | 85 |
| **KC3b** | HELD: six stacks at elevation 45 against the CPU scene raster, 2 of 33,112 (0.006 percent; bound 0.2) | 55 |
| **KC4** | HELD (hard): one draw call and exactly 2 x stacks x slices triangles at 100 and 1000 stacks (3,600 and 36,000) | 96 |
| **KC5** | HELD: perspective against oblique at the same N, same launch: 0.360 against 0.545 ms at N = 1000 (0.66 times) and 1.650 against 2.590 ms at N = 10,000 (0.64 times); the bound was at most 1.5 times | 50 |
| **KC6** | HELD: N = 10,000 in perspective takes 1.650 ms a frame (bound 16.7) | 80 |
| **KC7** | HELD: one 256 x 256 perspective frame on the GPU is 27 times faster than perspStackRaster (GPU median 0.500 ms of 15 single frames, one of them 2.20 ms, on a page clock with a 0.1 ms grid; CPU 13.5 ms in the rig's node) | 85 |

The words: the GPU perspective frame matches the CPU raster at all ten poses within a tenth of a percent; the draw does not depend on object order; perspective costs at most half again of oblique (here it costs LESS, 0.64 to 0.66 times; I did not look for why, and the oblique path's shader may do something extra). KC7's 27 times is a ratio of a 0.1 ms-grid clock to a CPU clock; the grid is a fifth of the GPU figure and the ratio should be read as "about 22 to 34 times", not as 27.

### 14.11 Arm D and arm E

| id | read | forecast |
|---|---|---|
| **KD1** | HELD (hard): at N = 50,000, 100,000 and 200,000 in both layouts, one draw call and exactly 2 x N x 18 triangles (1.8, 3.6 and 7.2 million) | 85 |
| **KD2** | HELD: Arm V at N = 200,000 takes 4.640 ms (bound 16.7) | 70 |
| **KD3** | HELD: Arm F at N = 50,000 takes 8.930 ms (bound 16.7; Round F's slope said 9.5) | 65 |
| **KD4** | HELD: Arm F at N = 100,000 takes 16.130 ms (bound 33.3; slope 18.5) | 62 |
| **KD5** | HELD: Arm F at N = 200,000 takes 29.915 ms (bound 66.7; slope 36.3) | 58 |
| **KD6** | HELD: nine blocks at Arm F N = 100,000, slowest 16.180 against fastest 15.975 ms (1.01 times; bound 1.5) | 65 |
| **KD7** | HELD, with a reading: three distinct non-software renderer strings reached WebGL2 (D3D11, Vulkan, OpenGL) and they are all the SAME GTX 1080 | 50 |
| **KD8** | HELD: Arm F N = 30,000 on Vulkan 5.870 ms and OpenGL 5.675 ms against D3D11's 5.810 (bound 2 times) | 50 |
| **KE1** | HELD (hard): sprite-stack-table.html loads with no page error, sets its ready flag and draws 60 stacks in one call (1,536 triangles; the mesh path 4 calls, 11,232) | 90 |
| **KE2** | HELD: the covered masks at N = 60 overlap at IoU 0.9246 (39,196 of 42,392 pixels; bound 0.90) | 55 |
| **KE3** | HELD: throughput clock at N = 60: the stack path 0.090 ms, the mesh path 0.145 ms | 45 |
| **KE4** | **MISSED**: at N = 6,000 the stack path takes 1.000 ms and the mesh path 0.555 ms; the bound was at most half, and the stack path is 1.80 TIMES SLOWER | 35 |
| **KE5** | HELD: N = 6,000: 153,600 stack triangles against 1,123,200 mesh (13.7 percent; bound a quarter) | 85 |
| **KE6** | HELD: N = 6,000 on the stack path takes 1.000 ms (bound 16.7) | 90 |
| **KH3** | HELD: the visibility Run gate's own clock reads 52.6 s and the job took 101.4 s of wall time (bound 300 s) | 65 |
| **KH4** | HELD: the scale Run gate's own clock reads 48.7 s and the job took 96.5 s (bound 600 s) | 55 |

The ladder, in ms a frame (median of nine blocks of 20; fastest to slowest): Arm F 8.930 [8.900, 8.965] at 50,000, 16.130 [15.975, 16.180] at 100,000, 29.915 [29.845, 30.015] at 200,000; Arm V 1.395, 2.465 and 4.640 at the same counts; Arm F N = 30,000 5.810. Arm F is near-linear (1.81 times the time for double the stacks from 50,000 to 100,000, and 1.85 times from 100,000 to 200,000); Arm V is about 6.4 times cheaper than Arm F at 50,000. The gate's own clock stops before the last sections, so I give the job's wall time beside it.

**What KE4 says.** The register expected fewer triangles to be cheaper. At 6,000 objects the stack path draws 7.3 times fewer triangles in one call and takes 1.8 times the mesh path's time on this card; at 60 objects it is the faster of the two (0.090 against 0.145 ms). I did not measure why. Overdraw (each stack is 24 or 10 overlapping alpha-tested quads, each covering a tile's worth of pixels) is the obvious hypothesis and is a hypothesis; the question is in the backlog as sprite-stack-overdraw. The look: I looked at the two SwiftShader PNGs (14.2); nobody has looked at the rig's page, and a person looking is still not done.

### 14.12 The tally against my forecasts

Of 56 rows, **51 held and 5 missed**: KA4, KB7, KE4, KG2 and KH1. The register expected 37.4 of 56. By arm: A 4 of 5 (expected 3.6), B 8 of 9 (5.7), C 8 of 8 (6.0; KC1 pure), D 8 of 8 (5.0), E 5 of 6 (4.0), F 7 of 7 (4.5), G 8 of 9 (6.2), H 3 of 4 (2.3: KH1 missed). All nine rows marked hard (KA1, KB2, KB5, KC3a, KC4, KD1, KE1, KF1, KG7) held, and so did KC1.

**Where I was wrong.** I priced the round about 13.6 rows too low. The rows I priced lowest were the ones with no number behind the bound; they held more often than I forecast: KB3 (50), KB4 (45), KB8 (45), KE3 (45), KF4 (45), KD7 and KD8 (50), KC5 (50). The misses I did predict (KE4 at 35, KB7 at 40, KH1 at 40) came true; KA4 (50) and KG2 (55) were close to coin flips and went the wrong way. The wrong beliefs behind the misses: that hardware depth would be coarser than software at whole-quantum offsets (KB7), that fewer triangles means less time at 6,000 objects (KE4), that changed pixels mostly arrive as isolated single pixels (KA4: 41.5 percent do), and that I knew the hand colour ball's size (KG2 and the register's parenthetical).

### 14.13 What is still not done

A second physical GPU (all three non-software backends are the one GTX 1080). A person looking at the rig's table page, at a perspective scene, or at the depth-range change. Why the stack path is slower at 6,000 objects (KE4). The five unexamined k = 50 changed pixels with a runner-up gap over 8 quanta. The full afterVerdict after the repairs (not re-run so that KH1 stays a first read). Any ship needs Keith's ask. Backlog: sprite-stack-gpu-perspective is closed; sprite-stack-ladder-and-adapters, sprite-stack-depth-range and sprite-stack-engine-scene are partly done and say what is left; sprite-stack-front-door and sprite-stack-overdraw are new.

## 15. ROUND L REGISTER (2026-12-20; written BEFORE any Round L code exists; sections 0 to 14 above are as written and are not edited)

### 15.0 What this is
Keith asked (2026-12-20), after I listed the five sprite-stacking rounds that remained (the overdraw question, a front door, an engine scene, the depth range, the ladder and its adapters): "start with 2 and 1", meaning the front door and the overdraw question. Two arms, and a meta arm for the build:

* **Arm A, the front door.** Round K left five modules that nothing but a gate reads (the thin wall, the three.js voxeliser stand-ins, the flicker and depth-range measures, the ladder, the perspective three.js adapter); `tools/ship/orphan-baseline.json` grew from 7 to 12 on Keith's say-so for exactly that reason and said the way out was a front door. This arm is ONE new page that shows each of them working, and one Run gate that loads it. It is a page a person can open; whether a person understands it is not read here.
* **Arm B, the overdraw question.** Round K's KE4 missed: at 6,000 objects on the GTX 1080 the stack path took 1.000 ms against the instanced meshes' 0.555 ms (1.8 times slower) though it draws 7.3 times fewer triangles (section 14, arm E). Section 14 and the backlog both said the cause was NOT measured and that overdraw was a hypothesis. This arm measures it: the table scene's frame time with one thing changed at a time.
* **Arm H, the build** (rows LH1 to LH5): the same meta rows as Round K's arm H.

Not in this round, said now: a person looking at the page or at the pictures, a second physical GPU, the existing world-page scene, any change to the pinned files of 15.1 or to the simulation, and any claim that a measured cost is the cost "of the technique" (it is the cost of THIS shader and THIS geometry on ONE card).

### 15.1 What I know (read in this session before registering; nothing was run for this round)
* **From section 14.** On the GTX 1080 (D3D11 rung): the table page drew 60 objects as stacks in one call (1,536 triangles) against four calls and 11,232 triangles for the meshes; the stack path took 0.090 ms against the mesh's 0.145 at N = 60 and 1.000 ms against 0.555 at N = 6,000 (the throughput clock of Round F: K = 20 renders back to back, one read-back a block, the median of 5 blocks). The five modules named above are verified by gates and by nothing else.
* **From the code (read, not measured).** The stack path is ONE instanced draw: one instance for every (object, slice of that object's model), a unit quad of the model's footprint a slice, two triangles each, so the instance count at N objects is the sum of the slice counts of their models. The fragment shader (`render/spriteStack.mjs`, the frozen STACK_FRAG) fetches the atlas texel and ends in `if (c.a < 0.5) discard;`. `stackRenderer` sets pixel ratio 1 and a 1280 x 720 buffer. The mesh path is four instanced draws of Lambert-lit primitives with the same oblique projection. Which of vertex work, rasterised area, the texture fetch or the `discard` takes the time on this card is unknown to me.
* **Three candidate causes, none a finding.** (a) *Fragment-bound*: the quads overlap many times in screen space and every overlapped fragment is shaded; shrinking the buffer would cut the time. (b) *Primitive-bound*: hundreds of thousands of small instanced quads cost per instance (vertex shader, setup) whatever they cover; halving the slices would cut the time and shrinking the buffer would not. (c) *The `discard` defeats early depth rejection*: removing it would cut the time (and change the picture, which this arm does not read as a picture).
* **Pinned by md5, byte-identical at the end (row LH2)**: the nine files of 13.1 (`render/spriteStack.mjs`, `render/spriteStackThree.js`, `render/spriteStackScale.mjs`, `render/spriteStackDepth.mjs`, `render/spriteStackModels.mjs`, `render/spriteStackPersp.mjs`, `render/spriteStackModel.mjs`, `tools/ship/hardwareLadder.mjs`, `ui/assetVoxelizer.js`, md5s in 13.1); and `render/spriteStackWall.mjs` 732055ed7352751d8c93c2d1502ccc90; `render/spriteStackVox.mjs` dc35b83066e3c4d925435bcbe9ffd211; `render/spriteStackFlicker.mjs` c40413654f92bdf0b0b3d61ee32ea8ae; `render/spriteStackLadder.mjs` dd0705a62fcd746656238a8a832ec4dd; `render/spriteStackPerspThree.js` f2f4f4bd641a895180128a2b776fde99; `render/spriteStackPerspGpu.mjs` de5aaec2689eabed21d2f35738965900; `render/spriteStackTable.mjs` 065354840c7b50207f2243bb47502971; `sprite-stack.html` c2e62dfecc5cf5b2da6b7afe5967681b; `sprite-stack-table.html` 7ebdb427c94f9241764d60690c928b1f; `tools/ship/spriteStackK-selfcheck.mjs` 64f99d9cfc1ec97405e3ba75d5850bc6; `tools/ship/spriteStackKVRun-selfcheck.mjs` 20ee7f8925282fdaed7dd9d9bdade56b; `tools/ship/spriteStackKSRun-selfcheck.mjs` c9df64905b587cbde3792dbbb824db93. **The one file this round edits** is `render/spriteStackTableThree.js` (md5 6b318494774d0d03bfd62d94d02f5e60 before the round), by ADDITIVE options only: every new option defaults to the old behaviour (row LH3 holds me to it).

### 15.2 Arm A: the front door
**The page** `sprite-stack-lab.html` (new; no existing page is edited). Five panels, each driven by a panel-logic module (`render/spriteStackLab.mjs`, new, imported by the page; it is the file that imports the five Round K modules, so the five are reached by something that is not a gate). Canvases fill their panel's width (the canvasFill gate's rule) and the page has no horizontal scroll at 390 px.
1. **Wall.** The thin wall seen across (yaw 0) and end-on (yaw 90) at lean 2: the stack's raster, the true voxel raster and the missed pixels, with the counts of `measureWall` printed (4,800 of 9,408 and 16 of 576).
2. **Voxeliser.** The four stand-ins drawn by hand and by the engine's voxeliser, with the voxel counts, the box intersection over union and the palette result of the module's own reader.
3. **Flicker.** Frame 0 of Round J's walk drawn with its exact depth range and with the walk-wide range, the number of changed pixels and the largest colour step.
4. **Ladder.** A button that runs Arm F's timing at one chosen N from the module's rungs (50,000, 100,000, 200,000), with the Round K clock (9 repeats), and prints the median and the slowest block.
5. **Perspective.** The orbiting pinhole camera through the perspective mesh at N = 1000, with its frame time.
**The gate** `tools/ship/spriteStackLRun-selfcheck.mjs`: the rig-gate pattern of Round K (a SwiftShader launch first, mechanics asserted and the numbers described, then the rig's hardware launch through `hardwareLadder`, which is the scored read).

### 15.3 Arm B: the overdraw question
**Knobs** (additive options of `tableScene`, all off by default; the Round K path is byte for byte what `tableScene(THREE, voxelizeObject, canvas, { n, path })` does now): `pixelRatio` p (default 1; `setPixelRatio(p)` then `setSize` at the same frame size, so the drawing buffer is p times the frame in each dimension and the projection is unchanged; `frame()` refuses to read a buffer that is not the frame); `sliceStep` s (default 1; the stack path keeps every s-th slice of each object, so the instance count falls and the picture gets gaps; cost reading only); `discardOff` (default false; the stack fragment shader with the `discard` line removed); `flatFragment` (default false; a fragment shader that writes a constant colour with no texture fetch and no `discard`; cost reading only). **The pictures of the knobbed variants are NOT read as pictures**; the four unmodified frames are (LH3).
**Pure arithmetic** (no GPU): the stack path's unclipped quad fragments per frame pixel at N = 60, 600 and 6,000, computed two ways that must agree: instances times k squared times tilt times the footprint (V5's k and tilt, the merged stack's footprint), and the shoelace area of one instance's quad mapped through `obliqueMatrix` for each model. It says how much area the stack path asks the rasteriser to cover; it does not say how much the card shades.
**Cells** (the throughput clock, 9 blocks of K = 20 renders each, a cell measured in two passes, forward then in reverse order, so a slow minute at the start of the run does not land on one cell; a cell's time is the median of its 18 blocks): N = 60, 600 and 6,000 on the stack path and on the mesh path (6 cells), and at N = 6,000 the stack path with pixelRatio 0.5, with sliceStep 2, with discardOff and with flatFragment, and the mesh path with pixelRatio 0.5 (5 cells): 11 cells.
**Readings, not rows** (said before the read): if pixelRatio 0.5 cuts the stack time at N = 6,000 by 40 percent or more, I read the path as FRAGMENT-BOUND; if it cuts it by 15 percent or less and sliceStep 2 cuts it by 35 percent or more, PRIMITIVE-BOUND; anything between, MIXED and I say the numbers; a discardOff cut of 20 percent or more is read as the early-depth cause (c) whatever the other two say. The mesh path at pixelRatio 0.5 says whether the mesh is fragment-bound at the same count. **What this arm does not claim:** it measures one card on one backend (the GTX 1080 under D3D11) with one shader; a cause found here is a cause there, not of the technique.
**The gate** `tools/ship/spriteStackOvRun-selfcheck.mjs` (rig-gate pattern; module `render/spriteStackOverdraw.mjs`, new, holds the cells, the arithmetic, the readings and the words; the SwiftShader launch asserts mechanics and runs a shortened clock, described not scored).

### 15.4 The rows (each with my probability; frozen here; a bound is not moved after a read)
Scoring: the rig's hardware launch (the GTX 1080 under D3D11) is the scored read for every row that names the rig, the hardware or a time; a SwiftShader read of a bound is a described reading. Rows marked "a hard row" are mechanics on every adapter: a miss there is a defect and the arm's other rows say NOT READ.

| id | what it says | % |
|---|---|---|
| LA1 | sprite-stack-lab.html loads in the gate's server with no page error, sets its ready flag, and all five panels report ready. A hard row on every adapter | 92 |
| LA2 | the five Round K modules (wall, voxeliser stand-ins, flicker, ladder, perspective three.js adapter) are each imported by a non-gate file, the five entries are removed from tools/ship/orphan-baseline.json (12 back to 7), and orphanScan, baselineHygiene, referenceKind and graveyard stay green. A hard row | 80 |
| LA3 | the wall panel's printed counts equal measureWall's: 4,800 of 9,408 missed across at lean 2 and 16 of 576 end-on | 90 |
| LA4 | the voxeliser panel's hand counts are 3,176, 13,824, 119,552 and 7,251, and its voxeliser counts equal what a direct call of the module returns for the same four stand-ins | 85 |
| LA5 | the flicker panel's changed-pixel count at frame 0 equals the Round K visibility gate's recorded count on the same adapter (SwiftShader 6 of 654,580; the rig 97 of 654,584) | 50 |
| LA6 | the perspective panel at N = 1000 is not blank and its frame time on the rig is at most 16.7 ms | 92 |
| LA7 | the ladder panel's button at Arm F N = 100,000 on the rig reads a median within 25 percent of Round K's 16.13 ms (12.10 to 20.16) | 65 |
| LA8 | at a 390 px wide viewport the page has no horizontal scroll (scrollWidth at most 390) on both launches | 70 |
| LB1 | every knobbed variant is what it says: the stack path draws in ONE call with exactly 2 times the expected instance count in triangles (sliceStep 2 keeps ceil(count/2) slices of each object), pixelRatio 0.5 gives a 640 x 360 drawing buffer, discardOff's fragment shader has no `discard`, flatFragment's has no texture fetch, and the default options give the Round K shader text unchanged. A hard row on every adapter | 85 |
| LB2 | the two computations of the unclipped quad area of 15.3 agree to a relative 1e-6 for both models (pure; a consistency row) and the per-pixel figure at N = 6,000 is 100 times the figure at N = 60 within 1 percent. A hard row | 88 |
| LB3 | the stack path's unclipped quad fragments per frame pixel at N = 6,000 is at least 10 and at most 600 | 65 |
| LB4 | rig: the stack to mesh time ratio at N = 6,000 is between 1.35 and 2.25 (Round K read 1.80; this is whether KE4's miss repeats) | 70 |
| LB5 | rig: the stack to mesh ratio is below 1 at N = 60, above 1 at N = 6,000, and at N = 600 strictly between the two | 55 |
| LB6 | rig, N = 6,000: pixelRatio 0.5 cuts the stack path's time by at least 40 percent | 40 |
| LB7 | rig, N = 6,000: sliceStep 2 cuts the stack path's time by at least 35 percent | 55 |
| LB8 | rig, N = 6,000: discardOff changes the stack path's time by at least 20 percent (either way) | 30 |
| LB9 | rig: in every one of the 11 cells the slowest of its 18 blocks is at most 1.5 times the fastest | 65 |
| LH1 | after the build, afterVerdict --changed reads every gate of the round green on the FIRST read | 45 |
| LH2 | the files pinned in 15.1 are byte-identical at the end, `render/spriteStackTableThree.js` changed only by additions that default to the old behaviour, and every other change of the round is a new file or a record | 80 |
| LH3 | KV and KS (the Round K Run gates) still pass on SwiftShader, and the SHA-256 of the four table frames (stack and mesh at N = 60 and N = 6,000, SwiftShader, unknobbed) equal the values recorded from the UNMODIFIED code before the first edit | 85 |
| LH4 | the front-door Run gate takes 300 s or less on the rig | 75 |
| LH5 | the overdraw Run gate takes 600 s or less on the rig | 75 |

Expected: 15.4 of 22 hold. By arm: A 6.2 of 8, B 5.5 of 9, H 3.6 of 5. The rows I priced lowest are the ones with no number behind the bound: LB6 and LB8 (I have no idea which cause it is, and LB6 and LB7 are different causes), LA5 (the drawing code the Round K visibility gate holds lives in that gate and the panel must reproduce it exactly), and LH1 (the first reads of Round K and of J missed). **Known weak spots in my own register:** LB4's band is 25 percent either side of ONE earlier read; LB5 asks for an ordering with no figure behind it at N = 600; LA7's band is a copy of one rig read of a single block set, and LB9 asks eleven cells to be quiet at once.

### 15.5 What each miss would say
* **LA1 missed:** the page does not run; nothing else of Arm A can be read. **LA2 missed:** a page that mentions the modules but is not reached (or an orphanScan or graveyard rule I have not read yet); I would say which gate and why, and the baseline is not raised again without Keith. **LA3, LA4 missed:** the panel is not what the module returns; a defect in the panel logic. **LA5 missed:** the panel's drawing differs from the gate's; I would say how. **LA7 missed:** the page's timing differs from the Round K ladder's (the page is a different harness), and the number says by how much.
* **LB1 missed:** a knob does not do what it says; no timing of that variant is read. **LB2 or LB3 missed:** my reading of the quad geometry is wrong, which would change what "overdraw" means here before any timing is read. **LB4 missed:** KE4's miss does not repeat as a ratio in that band (it could be bigger, smaller or the stack path faster); I would say which and that one earlier read and one new read now disagree. **LB5 missed:** the cost is not monotone in the count, and the figures say how it bends.
* **LB6 held and LB7 held and LB8 missed:** FRAGMENT-BOUND by the readings of 15.3; the mitigation worth building next is fewer or smaller quads per pixel, not a cheaper shader. **LB6 missed, LB7 held:** PRIMITIVE-BOUND; the cost follows the instance count, and the answer is fewer instances. **LB8 held:** the `discard` costs on this card; whether that is the card's early-depth behaviour is a thing I would not claim from one adapter. **All three missed:** none of the three causes I named is the one; the cells would still be the first measured breakdown of the path and I would say what they show.
* **LH2 or LH3 missed:** I changed something I said I would not, or the additive options changed the default path; reported as that.

### 15.6 Not in this round
A person looking at the page or at any picture. A second physical GPU (the rig has one; the word "adapter" still means another BACKEND on that card). The engine's existing world-page scene. Any edit of a pinned file other than the additions to `render/spriteStackTableThree.js`. Changing the stack shader itself (a cheaper shader would be a result of Arm B, not part of it). If an arm is not finished when the rig jobs are filed, its rows say NOT READ and I say so; none is dropped silently and none is moved.

### 15.7 The order
This register (committed first, on its own) -> **before the first edit of any file, the SHA-256 of the four table frames on SwiftShader from the UNMODIFIED `render/spriteStackTableThree.js` (md5 above), recorded in a commit of its own** -> the overdraw module and the additive options -> `tools/ship/spriteStackOvRun-selfcheck.mjs` -> the panel-logic module, the page and `tools/ship/spriteStackLRun-selfcheck.mjs` -> a pure gate `tools/ship/spriteStackL-selfcheck.mjs` (the arithmetic, the doc's 22 row ids, the pins) -> every gate swept (break the thing, watch it go red BY NAME, restore md5-identical, log it in the header AFTER it ran) -> one SwiftShader try-out of each Run gate -> the records (knowledge index, case study, orphan sets and baseline as the gates demand, orrery-fleet re-bake, runtimeGap and assertionShape re-takes) -> `afterVerdict --changed --cap-s 600`, its first read scored for LH1 -> push -> the two rig requests (the final code pushed first; a later fix needs a new request) -> each result read ONCE and every row scored here as section 16, wrong forecasts reported, what was not done said.

## 16. ROUND L: WHAT WAS READ BEFORE THE RIG, AND (below, after the rig) THE SCORES

### 16.0 Where this stands (written 2026-12-20, BEFORE either rig job has run)
Round L is built and pushed. Arm B (the overdraw module, the table scene's cost knobs, the pure gate and the overdraw Run gate) is at 0538e18a2, arm A (the front door: `sprite-stack-lab.html`, `render/spriteStackLab.mjs`, the front door's Run gate, the baseline back to 7) at bcf6759d6, the records at 2aac54404, the observed-gates ledger at 6849d1667. The two rig jobs were requested at 6849d1667 and are not yet approved or run: `gate-spritestackovrun-6849d166-tqcost` (the overdraw Run gate) and `gate-spritestacklrun-6849d166-tqcot1` (the front door's Run gate). **No rig number of this round has been read.** Everything below is the pure arithmetic, the node-side reads and the SwiftShader launches, each of which says nothing about the GTX 1080 and is described, not scored, wherever the register's row names the rig.

### 16.1 What was read before the rig, row by row (said now so it can be checked against section 15 and against what the rig says)
| id | read before the rig | status |
|---|---|---|
| **LA1** | the page loads in the gate's server on SwiftShader with no page error, `__labReady` set, five of five panels ready, and the page asked the server for each of the five Round K modules (11.8 s to load) | HELD on SwiftShader; the rig launch asserts it again (a hard row) |
| **LA2** | the panel logic imports each of the five modules, the baseline is 7 with none of them, orphanScan read green (417.9 s), baselineHygiene, referenceKind and graveyard green | HELD (every part read on this box; none of it depends on the rig) |
| **LA3** | the wall panel's counts equal measureWall's: 4,800 of 9,408 across and 16 of 576 end-on, printed on the page and recounted from the panel's own rasters | HELD (CPU; read again on the rig launch) |
| **LA4** | the voxeliser panel's voxeliser counts equal a direct call of the module (3,176, 13,824, 119,552, 7,251). **The hand counts are 3,176, 13,824, 113,104 and 6,272.** | **MISSED as registered, on every adapter: I wrote the voxeliser's counts of the two big models into the hand-count clause.** Seen in the smoke run of the page, before the Run gate existed; the bound is not moved |
| **LA5** | on SwiftShader frame 0 changes 6 of 654,580 pixels (the Round K gate's record) | HELD on SwiftShader; the rig's 97 of 654,584 is NOT READ |
| **LA6** | the perspective panel at N = 1000 is not blank (482,415 pixels covered, one call); 96.7 ms a frame on SwiftShader | the blank half held; the time half NOT READ (the rig) |
| **LA7** | the button is wired: N = 100,000 draws one call, 3,600,000 triangles, the 1280 x 720 picture, on a one-frame clock on SwiftShader (one frame about 6.8 s there) | the wiring held; the time NOT READ (the rig) |
| **LA8** | scroll width 390 at a 390 px viewport on SwiftShader | HELD on SwiftShader; the rig launch reads it again |
| **LB1** | every knobbed variant is what it says on SwiftShader: one call and 153,600 triangles at N = 6,000; 76,800 with half the slices; a 640 x 360 buffer at pixelRatio 0.5 (and `frame()` refuses it); discardOff has no discard; flatFragment has no discard and no texture fetch; the default options give the Round K shader text | HELD on SwiftShader (a hard row; the rig launch asserts it again) |
| **LB2** | the two quad areas agree (worst relative difference 8.88e-16) and the per-pixel figure at N = 6,000 is 100.000 times N = 60's | HELD (pure) |
| **LB3** | 85.333 unclipped quad fragments per frame pixel at N = 6,000 (0.853 at 60, 8.533 at 600), 76,800 instances, one quad 1,024 px; the bound is 10 to 600 | HELD (pure) |
| **LB4 to LB9** | NOT READ (the rig) | |
| **LH1** | the FIRST read of `afterVerdict --changed --base 67aa06e68` (the commit before the register; 81 gates, 1,635 s) read 80 green and ONE RED, observedGates: 8 swept-only gates not yet in `tools/ship/observed-gates.json` against a limit of 5 (Round L's three, and vpxProbe, vpxProbeRun, spriteStackK, spriteStackKVRun and spriteStackKSRun, whose rounds did not run the ledger's `--write` step) | **MISSED** (a red on the first read; the lag was mine, from earlier rounds as well as this one; fixed by `node tools/ship/observedGates.mjs --write`, no gate skipped or budgeted) |
| **LH2** | the 21 pinned files are byte-identical (the pure gate's row), `render/spriteStackTableThree.js` has exactly 5 changed lines of the 5 registered, and every other changed file of the round is a new file or a record (the baseline, the orrery fleet and ejecta lists, the assertion and runtime censuses, the sweep closings and timings, the knowledge index, the case study, the gate reports, the observed-gates ledger) | HELD |
| **LH3** | KV 25/25 and KS 19/19 on SwiftShader after the edits; the four unknobbed table frames' SHA-256 equal the values recorded before the first edit (the overdraw Run gate's SwiftShader launch asserts it) | HELD |
| **LH4, LH5** | NOT READ (the rig clock) | |

### 16.2 Wrong forecasts so far
**LA4 (85) is a mis-registration of mine, not a surprise from the panel**: the register's own numbers disagree with each other (the hand counts it names for the large sphere and the colour ball are the voxeliser's). **LH1 (45) missed**, as the first read of Round K did, for a reason that was in the tree before this round. Everything else read so far held, which is not evidence about the rows still to be read: the rows I priced lowest (LB6, LB8, LA5 on the rig, LH1) are the ones that carry the information.

### 16.3 What is not done yet
The two rig reads; the scores of LA5 to LA8, LB4 to LB9, LH4 and LH5; the words for the overdraw question (FRAGMENT-BOUND, PRIMITIVE-BOUND or MIXED, which the Run gate prints from the registered thresholds of 15.3); the final tally against the expected 15.4 of 22; and the update of the two backlog entries. Nothing in 16.1 will be edited after the rig reads; what the rig says is appended below.

### 16.4 THE RIG'S READ (2026-12-20, the GTX 1080, ANGLE on D3D11, node v24.15.0, "Greener"; each job read ONCE, at 6849d1667)
The overdraw Run gate (`gate-spritestackovrun-6849d166-tqcost`: exit 0, 18 of 18 checks, 83.5 s as a peer job) and the front door's Run gate (`gate-spritestacklrun-6849d166-tqcot1`: exit 0, 27 of 27 checks, 102.6 s as a peer job). Both launched their hardware pass on the rung "the harness's hardware pair" and it landed on "NVIDIA GeForce GTX 1080 Direct3D11". Both hard rows (LA1 and LB1) held on the SwiftShader pass AND on the hardware pass; LB2 is pure and held.

| id | the read | forecast | status |
|---|---|---|---|
| **LA1** | the page loaded on the rig in 1.5 s with no page error, five of five panels ready, and asked for each of the five Round K modules | 92 | HELD |
| **LA2** | read in 16.1 | 80 | HELD |
| **LA3** | 4,800 of 9,408 across and 16 of 576 end-on, on both launches | 90 | HELD |
| **LA4** | hand counts 3,176, 13,824, **113,104 and 6,272** against the registered 119,552 and 7,251 (the voxeliser's counts, which equal a direct call) | 85 | **MISSED** (my mis-registration, said in 16.1; the bound is not moved) |
| **LA5** | frame 0 changes **97 of 654,584** on the rig (the Round K record), 6 of 654,580 on SwiftShader | 50 | HELD |
| **LA6** | the perspective panel at N = 1000 draws 482,413 pixels in one call and takes **0.375 ms** a frame | 92 | HELD |
| **LA7** | the button at N = 100,000: **16.135 ms** (fastest 16.025, slowest 16.585, 9 blocks) against Round K's 16.130; the band was 12.10 to 20.16 | 65 | HELD |
| **LA8** | scrollWidth 390 at a 390 px viewport on both launches | 70 | HELD |
| **LB1** | one call; 153,600 triangles at N = 6,000, 76,800 with half the slices, a 640 x 360 buffer at pixelRatio 0.5, no `discard` in discardOff's shader, no fetch in flatFragment's, the default shader text unchanged; the mesh path 4 calls, 1,123,200 triangles; on both launches | 85 | HELD |
| **LB2**, **LB3** | pure: ratio 100.000, 85.33 unclipped quad fragments per frame pixel at N = 6,000 | 88, 65 | HELD, HELD |
| **LB4** | stack 0.960 ms, mesh 0.420 ms, ratio **2.286**; the band was 1.35 to 2.25 | 70 | **MISSED** (above the band by 0.036) |
| **LB5** | stack over mesh: 0.786 at N = 60, 1.435 at 600, 2.286 at 6,000 | 55 | HELD |
| **LB6** | pixelRatio 0.5 cuts the stack path **66.1 percent** (0.960 to 0.325 ms) | 40 | HELD |
| **LB7** | sliceStep 2 cuts it **46.9 percent** (to 0.510 ms) | 55 | HELD |
| **LB8** | discardOff changes it **-40.6 percent** (to 0.570 ms: FASTER) | 30 | HELD |
| **LB9** | the slowest block over the fastest in each of the eleven cells: 7.29 stack60, 5.0 mesh60, 1.73 stack600, 2.17 mesh600, and 1.04 to 1.34 in the other seven | 65 | **MISSED** (four of eleven cells above 1.5, the four smallest) |
| **LH1** | read in 16.1 | 45 | **MISSED** |
| **LH2**, **LH3** | read in 16.1 | 80, 85 | HELD, HELD |
| **LH4** | the front door's Run gate: 59.9 s on the gate's own clock at the rows (102.6 s as a peer job, including its start and finish); the bound was 300 s | 75 | HELD |
| **LH5** | the overdraw Run gate: 39.8 s on the gate's own clock at the rows (83.5 s as a peer job); the bound was 600 s | 75 | HELD |

**The tally: 18 of 22 held against the expected 15.4.** By arm: A 7 of 8 (expected 6.2), B 7 of 9 (5.5), H 4 of 5 (3.6). The four misses are LA4 (a mis-registration of mine), LB4 (the ratio is 2.29, above the band), LB9 (the small cells are not quiet) and LH1 (the first read of afterVerdict had a red). The three rows I priced lowest among the rig rows, LB6 (40), LB8 (30) and LA5 (50), all held; the rows I priced highest and missed are LA4 (85) and LB9 (65).

### 16.5 The words for the overdraw question (the gate's own, from the thresholds stated in 15.3 before any read)
**THE STACK PATH AT N = 6000 READS FRAGMENT-BOUND: HALF THE PIXELS CUT 66.1%, HALF THE SLICES 46.9%, NO DISCARD 40.6%, NO TEXTURE FETCH 38.0%; REMOVING THE DISCARD CUT THE TIME BY 20 PERCENT OR MORE (THE EARLY-DEPTH CAUSE, ON THIS CARD); THE MESH PATH AT HALF THE PIXELS CUT 21.4%.**

In my words, and what it does not say:
* **The first reading Round K left open is answered for this card and this shader:** the stack path at 6,000 objects is limited by the quad fragments it asks the card to cover (85.33 per frame pixel, 81.9 billion a second at 0.960 ms), not by the instance count alone: a quarter of the pixels takes the time to 34 percent of itself. The mesh path is not limited the same way (half the pixels cut it 21.4 percent).
* **The `discard` is the whole of the shader's cost here.** Removing it cut 40.6 percent (0.570 ms); removing it AND the texture fetch cut 38.0 percent (0.595 ms), so the fetch itself costs nothing measurable on top. The register's reading attaches the early-depth cause to this, and I keep that wording; what the numbers show is the cost of the discard, not which mechanism inside the card makes it cost (that is not measured and I would not claim it from one card).
* **A flaw in 15.3's design, which I saw AFTER the read and which moves no bound:** `sliceStep` 2 halves the instances AND halves the quad area, so a 46.9 percent cut from it cannot tell a primitive-bound path from a fragment-bound one; only the pixel-ratio cut separates them, and the reading of 15.3 fired on that alone (66.1 against the 40 percent threshold). LB7 held for a reason that does not discriminate.
* **Not explained:** the time did not fall to a quarter at half the pixels (it fell to 34 percent, 0.325 ms), so something other than the pixel count is in that 0.325 ms, and the mesh path at half the pixels also reads 0.330 ms; I do not know why the two meet.
* **Round K's 1.000 ms against 0.555 ms and this round's 0.960 against 0.420 are one card on two days with different harnesses:** the stack path agrees within 4 percent, the mesh path is 24 percent faster now, and that alone moves the ratio from 1.80 to 2.29. The miss of KE4 repeats, bigger. I did not find out why the mesh path read faster (the clock here is 18 blocks to Round K's 5, and each cell here has its own canvas).
* **LB9's quiet cells:** the noisy cells are the smallest (0.035 to 0.255 ms in the N = 60 stack cell, whose first pass read 0.115 against 0.040 in its second); the N = 6,000 cells, which carry the reading, are within 1.04 to 1.34. The two N = 60 ratios in LB5 (0.786) rest on the noisy cells and are read as the row says, held, not as a finding.
* **One card, one backend (D3D11), one shader.** A cause found here is a cause there. The pictures of the knobbed variants are not read.

### 16.6 What the front door shows
The page is `sprite-stack-lab.html`; five panels, each a number a person can see printed under a picture. On the rig it loaded in 1.5 s; its ladder button reproduces Round K's 16.13 ms to 0.03 percent (16.135), which says the page's harness is Round K's. Whether a person understands the page, or reads the thin wall or the flicker marks as the panels intend, was not read and is not claimed. The five orphanScan baseline entries Keith allowed in Round K are out (12 back to 7) and the gate that holds the count says so.

### 16.7 Not done, and what is NOT claimed
A person looking at the page or any picture; a second physical GPU; the engine's existing world-page scene; the cause inside the card of the discard's cost; a cheaper shader (a result of arm B, not part of it); the Windows desktop browser's own load of the page (the gate loads it in headless Chromium). The three rows the register's 15.5 said would reveal the most (LB6, LB7, LB8) were read once. The counts of this section are derived from the two logs and not from a record file; they are in `gate-reports/spriteStackOvRun-selfcheck.json` and `gate-reports/spriteStackLRun-selfcheck.json` only as SwiftShader's tables (the rig's report was not written: the peer runs do not set SWEK_GATE_REPORT).

## 17. ROUND M REGISTER (2026-12-20; written BEFORE any Round M code exists; sections 0 to 16 above are as written and are not edited)

### 17.0 What this is
Round L's overdraw arm answered one question for one card: at 6,000 objects the stack path on the GTX 1080 (D3D11) is FRAGMENT-BOUND (85.33 unclipped quad fragments per frame pixel; a quarter of the pixels took the time to 34 percent of itself; the `discard` alone is 40.6 percent of the time), and it is 2.286 times slower than the instanced meshes there. At the end of my Round L report I asked whether Keith wanted a round for "fewer or smaller quads per pixel", and Keith answered "lets do both" (with the VPX gap round, which is registered separately in `brain/VPX_PROBE_WIP.md`, section 4). This is that round. Three arms and a meta arm:

* **Arm A, tight quads.** Today every slice is drawn as a quad of the WHOLE model footprint (16 x 16 texels in the table scene) however few of its texels are occupied: a post (a cylinder of radius 3) fills about 36 of those 256 texels. A tight quad is the bounding box of the slice's OCCUPIED texels. Same instances, same triangles, same fragment shader, a smaller quad: the one change that cuts fragments without touching the instance count (the thing Round L's `sliceStep` could not separate, see 16.5).
* **Arm B, the rig's read of arm A:** does the time follow the fragments?
* **Arm C, instance order.** The default instance order is back to front (objects in layout order, nearest last; slices bottom to top, nearest last; the code of `tableGeometry` and `stackFromVoxels`, read, not measured), which is the WORST order for early depth rejection. Reversing the instance list draws the nearest fragments first, so a later, hidden fragment can be rejected by the depth test before its shader runs, IF this card's early depth test survives the `discard` (which Round L's 40.6 percent says might cost something). This is "fewer fragments SHADED per pixel" with no change to the picture's intent.
* **Arm H, the build** (rows MH1 to MH5): the same meta rows as Rounds K and L, with the two lessons of Round L's misses written in (see 17.4).

### 17.1 What I know (read in this session before registering; no code of this round has been run)
* **From Round L (section 16.4 and 16.5), one card, one backend, one shader.** Cells in ms (the throughput clock: 9 blocks of K = 20 renders in two passes, the median of 18 blocks): stack at N = 60, 600, 6,000: 0.055, 0.165, 0.960; mesh: 0.070, 0.115, 0.420; stack at 6,000 with pixel ratio 0.5: 0.325; no discard: 0.570; flat fragment: 0.595. Instances at N = 6,000: 76,800 (28,800 bumper slices, 48,000 post slices); one full quad is 1,024 pixels at V5 (k 2, tilt 1, lift 1: 16 x 16 x 4); 85.33 fragments per frame pixel.
* **From the code.** `STACK_VERT` (render/spriteStack.mjs, frozen) places a quad from `position.xz * uFoot` and samples the atlas at `(tile origin + local) / atlas`; the fragment shader alpha-tests and writes the texel. A tight quad needs ONE new per-instance attribute (`aRect` = x0, z0, width, height in texels) and the one vertex-shader line `vec2 local = aRect.xy + position.xz * aRect.zw;` in place of `vec2 local = position.xz * uFoot;`; the oblique transform is affine, so a pixel inside the tight quad has exactly the texture coordinate it had inside the full quad. Occupied texels have alpha 255 and empty ones 0 (`stackFromVoxels`), and `STACK_FRAG` discards alpha below 0.5, so "occupied" is "alpha byte 128 or more" and the tight rect cannot change a pixel the full quad would have drawn, up to where a pixel centre lands exactly on the rect's edge (V5's k is 2 and the rect edges are whole texels, so I do not expect that; the SwiftShader read says).
* **A way in that touches no pinned file.** `tableScene` returns its `scene`, its `material` (whose uniforms hold the atlas texture, `uAtlas` and `uFoot`) and the geometry in the scene's mesh; a NEW adapter can build the default stack scene with the unmodified `tableScene`, read the atlas back from the material, compute the rects, add `aRect` to the geometry and swap the vertex shader text. Nothing of `render/spriteStackTableThree.js` changes, not even additively (Round L changed it by five lines; its md5 is now pinned).
* **The two models are round and sparse, and that is why I expect a big cut.** A bumper is a base cylinder of radius 8, a stem of radius 3 and a sphere cap of radius 8 (24 voxel layers); a post is a cylinder of radius 3 (10 layers). My estimate by hand of the occupied bounding boxes (stated before any code computes them): bumper slices average about 145 of 256 texels, post slices 36 to 49; weighted by the 28,800 and 48,000 instances that is 0.30 to 0.33 of the full area. **Point forecast: tight quads cover 0.31 of the area (26.4 fragments per frame pixel).** A model with dense, wide slices would gain nothing; this round says nothing about one.
* **The Round L linear reading, as a forecast and not a finding.** Through Round L's two cells at N = 6,000 (78.64 million fragments at 0.960 ms; 19.66 million at pixel ratio 0.5 and 0.325 ms) the time is about 0.113 ms + 0.0108 ms per million fragments. At 0.31 of the area (24.4 million) that reads **0.376 ms (a 61 percent cut), which against the mesh's 0.420 would put the tight stack path at about 0.9 times the mesh.** Row MB2 asks whether the SAME launch's own cells predict the tight cell within 25 percent; MB5 asks whether this launch's controls resemble Round L's.
* **Pinned by md5, byte-identical at the end (row MH2).** The 21 pins of Round L (sections 13.1 and 15.1: `render/spriteStack.mjs` a70991f36b7f8886913d63c787670ae2, `render/spriteStackThree.js` 1ce25da06c0b136886c48d7f9fe292ac, and the other nineteen as written there), and from Round L's own files: `render/spriteStackTableThree.js` 68dbf467c85ed1efb16ad33128647e54, `render/spriteStackOverdraw.mjs` 29e0eb2fa0aeb9695873cfa49cc52de0, `render/spriteStackLab.mjs` 9f992f105b53136058248938216e5d43, `sprite-stack-lab.html` 38687e53fee9299a64b434d7c5def315, `tools/ship/spriteStackL-selfcheck.mjs` d7c052b45c7c6dfe8d5f9173ff7c6f20, `tools/ship/spriteStackLRun-selfcheck.mjs` 726dd16d58ca37399c4405c9d69b9b00, `tools/ship/spriteStackOvRun-selfcheck.mjs` c812231a32afccbc9eda01b1d91298be, `tools/ship/spriteStackL-preround.json` 5b41b200ee8cc2d1fa8e68eb43d246c0. The four table frames' SHA-256 of `spriteStackL-preround.json` are the reference for "the default path did not change".

### 17.2 The arms
**Arm A (pure and SwiftShader).** A new pure module (`render/spriteStackTight.mjs`: the rects from an atlas, the per-instance rect list, the tight vertex shader text derived from the frozen `STACK_VERT` by the one line replaced and the one line added, the area arithmetic, the instance reversal, the cells, the readings and the words) and a new adapter (`render/spriteStackTightThree.js`: `tightScene(THREE, voxelizeObject, canvas, { n, tight, order })` over the unmodified `tableScene`). A new page `sprite-stack-tight.html` shows the default and the tight frame of the table (N = 60) side by side with the printed fragment arithmetic and the count of differing pixels, and carries the timing button the Run gate presses. The arithmetic is computed two ways that must agree (closed form: sum over instances of rect width x height x k squared x tilt; and the shoelace area of each rect's mapped quad), at N = 60, 600 and 6,000.
**Arm B (the rig).** One Run gate, `tools/ship/spriteStackMRun-selfcheck.mjs`, the rig-gate pattern of Round L (a SwiftShader launch first: mechanics and pictures asserted, a shortened clock whose numbers are described, never scored; then the rig's hardware launch through `hardwareLadder`, the scored read). Cells, all through Round L's clock and its two passes (forward, then reverse): at N = 600 and 6,000 the default stack, the tight stack and the mesh; at N = 6,000 the default stack at pixel ratio 0.5 (the second point of the fragment line), the default stack in reversed order, and the tight stack in reversed order; at N = 60 the default stack, the tight stack and the mesh. **Thirteen cells.** The three N = 60 cells are read and printed but NOT scored (Round L's LB9 showed the smallest cells are the noisy ones: ratios of slowest to fastest block of 7.29, 5.0, 1.73 and 2.17 in the four smallest).
**Arm C (order).** The reversal reverses the list of INSTANCES (all of one instance's attributes together, never element by element). The stack and its quads are the same set; only the order changes. It is applied to the default stack and to the tight stack.
**The words** (the gate's, fixed here before any read; one sentence in capitals): from the cut c of the tight stack against the default stack at N = 6,000 on the rig: c at least 40 percent `TIGHT QUADS CUT THE STACK PATH'S TIME AT N = 6000 BY <c> PERCENT (THE QUAD AREA WAS A MAIN COST)`; c under 15 percent `TIGHT QUADS DID NOT CUT THE STACK PATH'S TIME (THE FRAGMENT COUNT IS NOT WHAT THE TIME FOLLOWS ON THIS CARD)`; between, `TIGHT QUADS CUT THE STACK PATH'S TIME BY <c> PERCENT (PARTLY)`. Then a second sentence from r, the tight stack's time over the mesh's at N = 6,000: r at most 1 `THE TIGHT STACK PATH IS NOT SLOWER THAN INSTANCED MESHES AT N = 6000 (<r> TIMES)`; otherwise `THE TIGHT STACK PATH IS STILL <r> TIMES THE INSTANCED MESHES AT N = 6000`. Then, from the reversal's cut o of the default stack: o at least 15 percent `FRONT-TO-BACK ORDER CUT THE TIME BY <o> PERCENT (EARLY DEPTH REJECTION SURVIVES THE DISCARD ON THIS CARD)`, else `FRONT-TO-BACK ORDER DID NOT CUT THE TIME BY 15 PERCENT (<o> PERCENT)`.

### 17.3 The rows (each with my probability; frozen here; a bound is not moved after a read)
Scoring: the rig's hardware launch is the scored read for every row that names the rig or a time; SwiftShader is the scored read for the picture rows (they are exact comparisons, adapter by adapter), and the rig's own pictures are read as a described reading. "A hard row" is mechanics on every adapter: a miss is a defect and the rows that need it say NOT READ.

| id | what it says | % |
|---|---|---|
| MA1 | the tight rect of every atlas tile in use contains every texel whose alpha byte is 128 or more and is minimal (each of its four sides touches such a texel); a tile with no such texel gets a zero-area rect; the rects are computed from the merged atlas the scene really uploads. A hard row | 92 |
| MA2 | the tight vertex shader text differs from the frozen STACK_VERT by exactly one line added (`attribute vec4 aRect;`) and exactly one line changed (the `local` line) and nothing else, and the fragment shader IS the frozen STACK_FRAG string. A hard row | 90 |
| MA3 | the tight scene draws in ONE call; its instance count and triangle count equal the default scene's at N = 60, 600 and 6,000; `aRect` holds 4 numbers per instance; the default `tableScene` path is unchanged. A hard row on every adapter | 88 |
| MA4 | the tight quads' unclipped fragments per frame pixel at N = 6,000 is between 0.20 and 0.45 of the default's 85.33 (17.1 to 38.4) | 70 |
| MA5 | SwiftShader: the tight frame is byte-identical to the default frame (equal SHA-256) at N = 60 (the table) and at N = 6,000 (the crowd) | 70 |
| MA6 | SwiftShader: at most 92 pixels (0.01 percent of 921,600) differ between the tight and the default frame at both N | 92 |
| MA7 | the two computations of the tight area agree to a relative 1e-6 for both models, and the per-pixel figure at N = 6,000 is 100 times the figure at N = 60 within 1 percent (pure; a consistency row) | 85 |
| MB1 | rig, N = 6,000: the tight stack's time is at most 0.60 of the default stack's (a cut of 40 percent or more) | 60 |
| MB2 | rig, N = 6,000: the tight stack's time is within 25 percent of the SAME launch's fragment line: t = t05 + (t_default - t05) x (F_tight - F05) / (F_default - F05), with F the total fragments of the arithmetic (F05 a quarter of F_default) and t05 the pixel-ratio-0.5 cell | 50 |
| MB3 | rig, N = 6,000: the tight stack is no slower than the mesh path (ratio at most 1.00) | 50 |
| MB4 | rig, N = 600: the tight stack is at most 1.05 times the default stack (tight quads do not cost at a count where overdraw is small) | 70 |
| MB5 | rig controls: the default stack at N = 6,000 reads within 25 percent of Round L's 0.960 ms (0.720 to 1.200) AND the mesh at N = 6,000 within 25 percent of Round L's 0.420 ms (0.315 to 0.525) | 50 |
| MB6 | rig: in the four N = 6,000 cells that carry the reading (default stack, tight stack, mesh, default stack at pixel ratio 0.5) the slowest of the 18 blocks is at most 1.5 times the fastest | 65 |
| MB7 | rig, N = 6,000: the tight stack's slowest block is below the default stack's fastest block (the two sets of blocks do not overlap) | 60 |
| MC1 | reversing the instances keeps the set: the sorted instance rows (aSlice and aTurn together) equal the default's, the count and the call are unchanged, at N = 60 and 6,000, on every adapter. A hard row | 92 |
| MC2 | SwiftShader: at most 92 pixels differ between the reversed-order default frame and the default frame at both N (equal-depth ties may resolve the other way; this row says how many) | 80 |
| MC3 | rig, N = 6,000: the reversed order cuts the default stack's time by at least 15 percent | 40 |
| MC4 | rig, N = 6,000: the tight stack in reversed order is at most 0.90 of the tight stack in default order | 35 |
| MH1 | after the build, afterVerdict --changed reads every gate of the round green on the FIRST read | 60 |
| MH2 | the pinned files of 17.1 are byte-identical at the end, `render/spriteStackTableThree.js` is not edited at all, and every other change of the round is a new file, a record or this document | 85 |
| MH3 | KV, KS, LRun and OvRun (the Run gates of Rounds K and L) still pass on SwiftShader, and the four table frames' SHA-256 of `spriteStackL-preround.json` still equal the unknobbed default path's | 85 |
| MH4 | the Run gate takes 200 s or less on the rig (the job's own seconds) | 75 |
| MH5 | the new modules, the adapter and the page are reached by non-gate files, `tools/ship/orphan-baseline.json` does not grow (7 or fewer), and orphanScan, baselineHygiene, referenceKind and graveyard stay green | 80 |

Expected: 16.24 of 23 hold. By arm: A 5.87 of 7, B 4.05 of 7, C 2.47 of 4, H 3.85 of 5. The rows I priced lowest are the ones whose numbers rest on a model I have not yet checked against a card: MC4 and MC3 (no evidence either way that early depth rejection survives the discard; Round L's 40.6 percent says only that the discard costs), MB2 and MB3 (a linear line through two cells of one launch and a ratio that moved 24 percent between two reads of the mesh path), MB5 (the controls of two jobs on two days). **Known weak spots in my own register, said before the read:** my 0.31 of the area is a hand estimate of two models whose voxel layers I have not counted, and MA4's band is wide for that reason; MB1's 40 percent is Round L's pixel-ratio threshold reused, not derived; MB7 and MB6 depend on the clock's noise, which Round L found small only in the 6,000-object cells; MA5's exact equality is a claim about rasteriser edge rules that I have argued and not tested; MH1's 60 is higher than Rounds K and L earned (both first reads had reds) because I now know which lag caused the last one and will run that step before the read, not after it.

### 17.4 What each miss would say, and the lessons of Round L carried in
* **Lessons written into this register, not hidden:** (1) Round L's `sliceStep` changed two things at once and its cut could not discriminate (16.5); every knob here changes one thing (area, or order) and says which, and MA3 and MC1 are the rows that hold the other things still. (2) LB9 missed on the four smallest cells; the N = 60 cells here are not scored, and the noise rows (MB6, MB7) read only the cells that carry a conclusion. (3) LA4 registered hand counts that were the voxeliser's; here no hand count is a row: MA4's band is a forecast with its source stated, and every count the rows use is computed by the module and compared with a second computation. (4) LH1 missed on a ledger lag I had let build up; the `observedGates` and record steps are in the order below BEFORE the afterVerdict read.
* **MA1, MA2 or MA3 missed:** the tight quads are not what they claim; no timing of them is read. **MA4 missed:** my reading of the models' occupancy is wrong (the number says which way) and the forecast of 0.376 ms is not a forecast. **MA5 missed with MA6 held:** the tight frame differs in a few pixels; the gate prints how many and where the first is; I would say that exact equality is not the property, and which edge rule. **MA6 missed:** the tight quads clip real pixels; a defect.
* **MB1 held, MB2 held:** the time follows the fragments, as Round L read it, and a tight quad is a way to a cheaper stack path on this card. **MB1 missed (cut under 40 percent):** the time is not mostly the quad area at these sizes; if the cut is under 15 percent, the pixel-ratio cut of Round L and this one disagree about what the fragments are, and I would say that the `discard`'s cost is per quad fragment and not per occupied texel, which is the same thing the tight rect leaves in place (the pixels INSIDE the rect that the cylinder does not occupy still discard). **MB3 held:** a tight stack path is not slower than meshes at N = 6,000 on this card, which answers KE4 in the direction its author hoped; **MB3 missed:** the stack path is still slower than meshes there and the number says by how much; this does not say sprite stacking should not be used (the 6,000-object crowd is a stress, the 60-object table is the real scene).
* **MC3 held:** early depth rejection is available and the mitigation is free (no shader change). **MC3 missed with MC2 held:** the order costs nothing and gains nothing here; Round L's `discard` cost is not an early-depth cost in the sense of order, and I would say that one more reading of what the discard does is gone. **MC2 missed:** ties resolve differently; the picture is not the same and the order is not free.
* **MH2 or MH3 missed:** I changed something I said I would not; reported as that.

### 17.5 Not in this round
Culling slices that are hidden (a CPU or GPU visibility pass); merging slices of equal cross-section into one tall quad (a change of the atlas and of the art; the post's ten identical slices are the obvious candidate and are the next question if the tight quads leave the post dominant); a different voxel size or a lower-detail model; a cheaper fragment shader (Round L found the discard to be the whole shader cost; a variant without discard needs a different geometry, not a flag); a depth pre-pass; a second physical GPU (the rig has one); a person looking at any picture; the engine's existing world-page scene; any edit of a pinned file. **What this round does NOT claim:** it is one card, one backend (D3D11) and two round, sparse models; a cut found here is a cut there. If an arm is not finished when the rig job is filed its rows say NOT READ and I say so; none is dropped silently and none is moved.

### 17.6 The order
This register (committed first, on its own) -> the pure module, its pure gate (`tools/ship/spriteStackM-selfcheck.mjs`: the register's 23 row ids and percentages, the pins, the arithmetic, the shader-text diff, the reversal) and the adapter -> the page and the Run gate (`tools/ship/spriteStackMRun-selfcheck.mjs`) -> every gate swept (break the thing, watch it go red BY NAME, restore md5-identical, log it in the header AFTER it ran; a sabotage that goes 0 red is a finding) -> one SwiftShader try-out of the Run gate and of KV, KS, LRun and OvRun -> the records (knowledge index, case study, orrery fleet and its importers list, gate reports with `SWEK_GATE_REPORT=1`, assertionShape, runtimeGap, gateSweep closing, sweep timings, **`observedGates.mjs --write`**, orphan sets) -> `afterVerdict --changed` from the commit before this register, its FIRST read scored (MH1) -> push -> ONE rig request, with the final code already pushed -> the result read ONCE and every row scored here as section 18 (bold ids, so the register's own rows stay the only ones the gate reads), wrong forecasts reported -> the `nextRounds` entry updated. Nothing above is edited after the code exists.

## 18. ROUND M: WHAT WAS READ BEFORE THE RIG, THE RIG'S READ, AND THE SCORES (2026-12-20; sections 0 to 17 above are as written and are not edited)

### 18.0 Where this stands
Round M was registered at `5ac9b2f74` (section 17, 23 rows, expected 16.24), built at `5c90f397a`, its records at `8652954c3`, and the afterVerdict first read at `07daa2c66`. One rig job, `gate-spritestackmrun-07daa2c6-tqctb2` (the Run gate `tools/ship/spriteStackMRun-selfcheck.mjs` at `07daa2c665`, "Greener", the GTX 1080, ANGLE on D3D11, node v24.15.0), exit 0, 26 of 26 checks, 92.87 s as a peer job and 50.3 s on the gate's own clock. I fetched the result twice in one sitting (the first view prints only the last 30 lines of 80; the second was `--full` for the rows the first cut off) and scored from that one reading; nothing was decided between the two.

### 18.1 What was seen BEFORE the rig read (said so it can be checked against section 17)
* **The pure gate's first run (MA4, MA7, MA1 to MA3, MC1, MH3's picture half, MH1).** Tight quads cover 34.9 percent of the full quads' texel area (29.77 against 85.33 unclipped fragments per frame pixel at N = 6,000). My hand estimate in 17.1 was 0.31, so 26.4 fragments, **wrong by about 12 percent and inside the band of 0.20 to 0.45**: MA4 held. MA7 held (worst relative difference 1.49e-15, the ratio 100.000). The hard rows MA1, MA2, MA3 and MC1 held on SwiftShader. The default frames and the mesh frames equal the SHA-256 Round L recorded from the unmodified code (MH3's picture half).
* **SwiftShader's picture rows, seen on the gate's first try-out and NOT after the rig: MA5, MA6 and MC2 MISSED.** 655 pixels differ between the tight and the default frame at N = 6,000 (0 at N = 60), and 1,149 between the reversed-order and the default frame. No bound moved. A read-only diagnosis afterwards (a CPU model of the candidates under each pixel; a scratch script, not committed): all 655 have the CPU's top candidate inside its tight rect, so no pixel was clipped by a rect; 295 of them are EXACT analytic depth ties resolved the other way (the default frame shows the top candidate in 77 of them, the tight frame in 218), and of the other 360, with a depth gap of 1e-3 or more, 274 have the top candidate's sample point within 0.05 texel of its rect's edge (minimum 0.0047, median 0.014). That reads as sub-pixel rasterisation and texel-boundary differences of a smaller quad, not as clipping. For the reversed order 1,135 of 1,149 are exact ties, which 17.4 anticipated ("equal-depth ties may resolve the other way").
* **SwiftShader's short-clock cell times were printed before the rig read and are not scored** (stack60 5.3 to 5.6 ms, tight60 3.3 to 4.0, mesh60 3.8 to 4.3, stack600 about 49.8, tight600 about 26 to 29.5, mesh600 about 35 to 38, stack6000 365 to 393, tight6000 about 226, mesh6000 258 to 302, the half-pixel cell about 153, order6000 about 171, tightorder6000 about 108). They pointed the same way as the rig's numbers below; they were not a forecast and I did not use them as one.
* **A slip in the register I saw while building:** 17.2 says "Thirteen cells" and lists twelve. The gate and the page have twelve.

### 18.2 THE RIG'S READ (read ONCE, at 07daa2c665)
The cells, in ms a frame, the median of 18 blocks (fastest to slowest; the two passes' medians): stack60 0.057, tight60 0.050, mesh60 0.097, stack600 0.160, tight600 0.105, mesh600 0.115, **stack6000 1.005** (0.935 to 1.145; 1.095 and 0.960), **tight6000 0.447** (0.420 to 0.510), **mesh6000 0.412** (0.400 to 0.510), the half-pixel stack 0.315, **order6000 0.290**, **tightorder6000 0.180**. Fragments at N = 6,000: the default stack 78.6 million in 1.005 ms (78.3 billion a second), the tight stack 27.4 million in 0.447 ms (61.3 billion a second). The hardware launch landed on "the harness's hardware pair" and the card.

| id | the read | forecast | status |
|---|---|---|---|
| **MA1** | every tight rect contains every texel of alpha 128 or more and is minimal, for every tile of the merged atlas; on the GPU path the rects equal the node-side ones, on both launches | 92 | HELD |
| **MA2** | the tight vertex shader: 1 line added, 1 changed, 0 removed, the rest identical; the fragment shader is the frozen one | 90 | HELD |
| **MA3** | one call, equal instance and triangle counts at all three N, 4 rect numbers an instance; the default scenes have no `aRect`; both launches | 88 | HELD |
| **MA4** | 0.3489 of the area (29.77 against 85.33 fragments per frame pixel); the band was 0.20 to 0.45 | 70 | HELD (my point estimate 0.31 was off by 12 percent) |
| **MA5** | SwiftShader: 0 pixels differ at N = 60 and **655** at N = 6,000, so not byte-identical | 70 | **MISSED** |
| **MA6** | at most 92 pixels at both N: **655** at N = 6,000 | 92 | **MISSED** |
| **MA7** | worst relative difference 1.49e-15, ratio 100.000 | 85 | HELD |
| **MB1** | tight over default at N = 6,000: 0.447 / 1.005 = 0.445, a **55.5 percent cut** (the bound was 0.60) | 60 | HELD |
| **MB2** | 0.447 ms against the same launch's fragment line of 0.406 ms: 10.2 percent (the bound was 25) | 50 | HELD |
| **MB3** | tight over mesh at N = 6,000: **1.085** (0.447 against 0.412); the default stack is 2.436 times the mesh | 50 | **MISSED** (above 1.00 by 0.085) |
| **MB4** | N = 600: tight over default 0.656 (0.105 against 0.160); the bound was 1.05 | 70 | HELD |
| **MB5** | controls: the default stack 1.005 ms (the band 0.720 to 1.200), the mesh 0.412 ms (0.315 to 0.525) | 50 | HELD |
| **MB6** | slowest over fastest block in the four N = 6,000 cells: 1.22, 1.21, 1.28 and 1.13 | 65 | HELD |
| **MB7** | the tight stack's slowest block 0.510 ms, the default stack's fastest 0.935 ms: no overlap | 60 | HELD |
| **MC1** | reversing keeps the set at N = 60 and 6,000, on SwiftShader and on the card | 92 | HELD |
| **MC2** | SwiftShader: 0 pixels differ at N = 60 and **1,149** at N = 6,000 (the card's own renderer, described: 960) | 80 | **MISSED** |
| **MC3** | the reversed order cuts the default stack by **71.1 percent** (1.005 to 0.290 ms); the bound was 15 | 40 | HELD |
| **MC4** | tight in reversed order over tight in default order: 0.180 / 0.447 = **0.402**; the bound was 0.90 | 35 | HELD |
| **MH1** | afterVerdict --changed at `07daa2c66`: all 80 green on the FIRST read | 60 | HELD |
| **MH2** | the 21 pins of 17.1 and Round L's own files are byte-identical (the pure gate holds 29 of 29 on the pushed tree); `render/spriteStackTableThree.js` is not edited; the other changes from `b871ab289` to `07daa2c66` are 7 new files (two modules, a page, two gates and two gate reports) and 13 modified records or documents (one of them Round N's register) | 85 | HELD |
| **MH3** | after the round: KV 25 of 25, KS 19 of 19, LRun 17 of 17 and OvRun 11 of 11 on SwiftShader (read at `50d192205`, after Round N's commits, which touch none of their files); the four table frames' hashes equal Round L's | 85 | HELD |
| **MH4** | the Run gate: 50.3 s on its own clock (92.9 s as a peer job); the bound was 200 | 75 | HELD |
| **MH5** | orphanScan, baselineHygiene, referenceKind and graveyard green after the records; the baseline is unchanged (7); the module is imported by the adapter, the adapter by the page | 80 | HELD |

**The tally: 19 of 23 held against the expected 16.24.** By arm: A 5 of 7 (expected 5.87), B 6 of 7 (4.05), C 3 of 4 (2.47), H 5 of 5 (3.85). The four misses are MA5, MA6 and MC2, which are the SwiftShader picture rows (the card's own renderer, DESCRIBED not scored, read MA5 and MA6 as held with 0 pixels at both N and MC2 as missed with 960), and MB3 (the tight stack is 1.085 times the meshes). MA6 was the row I priced highest among the misses (92) and MC2 the second (80). The two rows I priced lowest, MC4 (35) and MC3 (40), both held.

### 18.3 The words for the question (the gate's own, from the thresholds stated in 17.3 before any read)
**TIGHT QUADS CUT THE STACK PATH'S TIME AT N = 6000 BY 55.5 PERCENT (THE QUAD AREA WAS A MAIN COST). THE TIGHT STACK PATH IS STILL 1.085 TIMES THE INSTANCED MESHES AT N = 6000. FRONT-TO-BACK ORDER CUT THE TIME BY 71.1 PERCENT (EARLY DEPTH REJECTION SURVIVES THE DISCARD ON THIS CARD).**

In my words, and what it does not say:
* **Fewer quad fragments is a way to a cheaper stack path on this card, and it followed the fragment line:** 78.6 million fragments to 27.4 million cut the time 55.5 percent, within 10.2 percent of the line drawn through Round L's two points. The tight stack's rate is lower (61.3 billion fragments a second against 78.3), which fits a part of the cost that does not shrink with the quad area (the 76,800 instances and their vertices are the same in both), but this round did not isolate that and I do not claim it.
* **The order is the bigger lever and it is free in code (reversing the instance blocks), but it is not free in the picture.** 71.1 percent off the default stack, and the two together read 0.180 ms: about 5.6 times faster than the default stack and **0.437 of the mesh path's 0.412 ms (a derived comparison, NOT a registered row)**. In the same breath: reversing changes 960 pixels of 921,600 on the card's renderer (not diagnosed) and 1,149 on SwiftShader at N = 6,000, and 1,135 of SwiftShader's 1,149 are exact depth ties that the other order resolves the other way, so the frame is not the same frame. Whether a person could see the difference was not read.
* **The `discard` and early depth, reconciled with Round L:** removing the discard cut 40.6 percent in Round L; here the front-to-back order cuts 71.1 percent with the discard in place. So early depth rejection is available to a shader that discards on this card, when the near fragments come first; what the discard costs is, at least in part, work that the order lets the card skip. One card, one backend (D3D11); that is not a claim about other cards.
* **What MB3's miss says:** at N = 6,000 the tight stack is 8.5 percent slower than 6,000 instanced meshes, where the default stack in the same launch is 2.44 times them (Round L read 2.29). That is a stress count; the 60-object table is the real scene, and there the stack path read 0.057 ms against the mesh path's 0.097 on noisy cells (not scored).

### 18.4 Wrong forecasts and slips, plainly
* **MA5, MA6 and MC2 (SwiftShader pictures).** I priced a byte-identical picture at 70 and "at most 0.01 percent of the pixels differ" at 92 as if the tight rect were the only change. A smaller quad changes the interpolation and the rasterised coverage of samples that sit within a few hundredths of a texel of an edge, and a depth tie breaks by draw order, so some pixels flip. The read is 655 pixels (0.07 percent) and the diagnosis in 18.1 says where they are; no bound moved. The hard rows (MA1, MA2, MA3, MC1) are about the sets, the shaders and the counts, and they held.
* **MA4's hand estimate** (0.31 against 0.349) and **17.2's "thirteen cells"** for twelve.
* **The gate's picture rows were seen on SwiftShader before the rig's read** (18.1, said there). The rig read did not change any of them: SwiftShader is the scored picture read by the register's own words.
* **MB3's 50:** "no slower than the mesh path" did not hold, by 8.5 percent.

### 18.5 Not done, and what is NOT claimed
A person looking at any picture (the reversed frames differ at tied pixels; whether anyone could tell was not read); a second card or backend; the real world-page scene; slices that are hidden (culling) or merged (a tall quad for the post's ten identical slices); the cost of the instances and vertices that the tight quads leave in place (not isolated); a combined default for the table. The cell numbers above are the rig's median of 18 blocks, one launch. The gate-reports for these two gates hold SwiftShader's tables (the peer runs do not set SWEK_GATE_REPORT), not the rig's.

## 19. ROUND P REGISTER (2026-12-20; written BEFORE any Round P code exists; sections 0 to 18 above are as written and are not edited)

### 19.0 What this is
Keith asked for the three open sprite-stacking backlog entries ("lets do the 3 sprite stacking entries. i do have the intel integrated laptop, if that would be a integrated gpu scale ladder"), and when I asked how the laptop could take part he chose **a browser page only**: no clone, no node, no peer watcher on it. So this round has a design constraint the earlier ones did not: one arm's reading comes from a person opening ONE saved file on a machine I cannot reach and pasting back a block of text. Three arms and a meta arm:

* **Arm A, the ladder on a second adapter** (entry `sprite-stack-ladder-and-adapters`). A new page runs Round K's scale ladder (the same function, the same clock) and prints a result block. It runs on the rig through the Run gate (a replicate of Round K, and the base for ratios) and, as a single saved HTML file with everything inlined, on Keith's Intel integrated GPU.
* **Arm B, the depth-range change as FLICKER** (entry `sprite-stack-depth-range`). Round J and K counted pixels that differ when the range changes. They did not ask whether a pixel changes BETWEEN CONSECUTIVE FRAMES in a way the motion does not explain, which is what a person would see as flicker. The walk of Round J moves the world by a whole number of pixels a frame, so frame t+1 should be frame t shifted by that many pixels; every pixel that is not is "unexplained". Four range policies are read: the exact range of each frame, Round J's stable range (Q), a larger Q (4 times), and one range for the whole walk. The page also plays the walk for Keith's eyes, with an overlay that paints the unexplained pixels.
* **Arm C, a scene in an existing world** (entry `sprite-stack-engine-scene`). A new page places stacks where the ENGINE'S OWN planner (`world/biomeSpawns.js`, imported, not copied) places trees and props in a region of the engine's own world, next to the same scene drawn as instanced meshes, with Round M's two cheap settings (tight quads, reversed instance order) as a third cell.
* **Arm H, the build:** the meta rows of Rounds K to M, with this session's lessons written in (19.4).

### 19.1 What I know (read in this session before registering; no code of this round has been run)
* **Round K, section 14.11 (one card, the GTX 1080, ANGLE on D3D11):** Arm F (the stack path, one instanced call) takes 8.930, 16.130 and 29.915 ms a frame at 50,000, 100,000 and 200,000 stacks; 5.810 ms at 30,000; Round F's two older points are 1.13 ms at 3,000 and 5.955 at 30,000. Near-linear: 1.81 and 1.85 times the time for double the stacks. The clock is `blocks` in `render/spriteStackLab.mjs`: 2 warm-up frames, then 9 blocks of 20 frames with ONE read-back a block. All three non-software renderer strings that reached WebGL2 were the same GTX 1080 (KD7), which is why a second physical GPU is still open.
* **Round K arm A and B (14.9):** against the exact range, a walk-wide range changed 97 to 150 of 654,584 covered pixels a frame (0.0148 to 0.0229 percent); every changed pixel had a colour step of 32 or more in 1549 of 1549 (KA3); 41.5 percent were isolated (KA4 MISSED at half); at the first 12 stable-range switches the new frame differed from the previous by 29 to 45 pixels (KA5); at k = 13 the changed pixels were exact depth TIES (KB3); DEPTH_BITS was 24 on all four launches that reached WebGL2 (KB1). **Nothing there compares frame t with frame t+1 under motion**, and no policy other than the exact, the walk-wide and Round J's Q was read.
* **Round M (18.2, the same card):** at N = 6,000 the default stack is 1.005 ms, the tight stack 0.447, the mesh path 0.412, the reversed default 0.290, and the tight stack reversed 0.180 (0.437 of the mesh path); at N = 600 the default is 0.160 and the mesh 0.115; at N = 60 the stack is faster than the mesh (0.057 against 0.097, noisy). Reversing the instance order changed 960 pixels on the card's renderer (not diagnosed) and 1,149 on SwiftShader, almost all exact depth ties.
* **The code (read, not run):** `ladderRun` (`render/spriteStackLab.mjs`) draws Arm F's layout and returns the medians of the blocks, the call count and the triangle count; `glContext` reads `UNMASKED_RENDERER_WEBGL`; `flickerRun` draws one frame with a given `{ min, max }` set through the material's `uDepth` and `uOrigin`; `walk` (`render/spriteStackDepth.mjs`) gives each of the 120 frames its frame offset and its exact range, `stableQ` and `stableRange` the stable range, and `walkWorld` the 3,000-stack world (30 columns by 100 rows). In V5 the pan is 15 pixels a frame along y (k 2, tilt 1, pitch 15, half a pitch a frame), a whole number, so frame t+1 is frame t shifted by 15 rows wherever both are in view. The Round M modules `render/spriteStackTight.mjs` (pure) and `render/spriteStackTightThree.js` (an adapter over the table scene only) exist; the pure functions can be imported by a new adapter, the adapter itself cannot be reused for a different scene.
* **The engine's own world planner, run read-only before registering (it is the engine's code, not Round P's):** `biomeSpawnPlan(wx, wz, seed)` in `world/biomeSpawns.js` returns `{ category, kind, biome }` for a world column and is pure and deterministic. At the decor pool's default seed 1337 it places **2,133 objects in the 200 x 200 region at (0, 0)** (tree_oak 486, rock 659, fauna_small 365, boulder 223, tree_palm 150, obelisk 107, tree_pine 94, tree_stump 49; biomes plains, desert, savanna and forest) and **5,580 objects in the 200 x 200 region at (-100, -100)** (tree_oak 2,407, tree_pine 1,522, tree_stump 677, fauna_small 536, boulder 240, rock 193, tree_palm 2, obelisk 3; a forest). Those two are **region A and region B**; eight kinds; B is the stress count of Rounds L and M.
* **three.js here is r186 and two files** (`vendor/three/three.module.js` 662,772 bytes, importing `three.core.js` 1,458,113 bytes): a page that must run from a single saved file cannot import them by path from `file://` (module imports are blocked there). The design I will test, not assume: a build tool embeds every module's source in the one HTML file as text, rewrites each module's relative import specifiers to the blob URL of the module it names (dependencies first), creates the blobs in an inline classic script and `import()`s the entry. Whether a browser lets a `file://` page import a blob module is a thing I expect (about 90 percent) and have not seen; row PA2 reads it on SwiftShader's Chromium, and if it is false the round says so and falls back to one flattened script, which is more work and is NOT this register's plan.
* **Keith's laptop:** an Intel integrated GPU, model unknown to me. My forecasts below assume the class between a UHD 620 and an Iris Xe (a fifth to a twentieth of the GTX 1080's raw compute, a fifteenth to a thirtieth of its fill rate); the page prints the renderer string, so the row bands are read against the string I get, and the model can make me wrong in either direction.
* **From today (Round O) and carried in:** a record gate (sweepCoverage) went red when the sweep rotation's 120 s cap killed a new Run gate that ran 168 s alone; a sabotage of a tie (`>=` against `>`) went 0 red because no fixture had one; a stand-in's strictness went 0 red because the only ini the probe wrote could not reach the branch. All three are built against in 19.4.

### 19.2 The arms
**Arm A (the ladder, one page, two readers).** A new module `render/spriteStackAdapters.mjs` (pure: the rung list, the stop rule, the block's fields, its writer, its reader and validator, the readings and the words) and a new page `sprite-stack-adapters.html` with two buttons, "Ladder" and "Flicker walk", and a result block in a text area ("Copy"). The rungs are **1,000, 3,000, 10,000, 30,000, 50,000, 100,000 and 200,000** stacks, Arm F, the Round K clock. **The stop rule (fixed here, for a machine that may be 20 times slower):** a rung is not started when the previous rung's median exceeded 100 ms; when the previous rung's median exceeded 40 ms the next rung's clock is 5 blocks of 10 frames and the block says `short: true` for it; no rung may run longer than 120 s (the block says `aborted`). The block carries: the renderer string, the software flag, the depth bits, the maximum texture size, the page's URL scheme and visibility state, the rungs (N, stacks, calls, triangles, the block times, median, min, max, short, aborted), the covered pixel count and an FNV-1a hash of the frame at N = 3,000 drawn with the exact range, the flicker walk's readings (arm B), a version and a hash of the block's own body. A reader validates a pasted block (the hash, the fields, the rung counts, the rule that no rung follows a rung over 100 ms). **The standalone file** `sprite-stack-adapters-standalone.html` is built by a new tool (`tools/ship/standalonePage.mjs`) from the page and its module graph by the blob scheme of 19.1; a new command `tools/ship/spriteStackBlock.mjs <file>` reads Keith's pasted block and prints the readings of rows PA7 to PA12. The rig reads the SERVED page through the Run gate (a hardware launch through `hardwareLadder`, as Rounds K to M), the same rungs.
**Arm B (flicker).** A new pure module `render/spriteStackBlink.mjs`: for a policy's frames, `unexplained(t)` = the pixels of frame t+1 that differ in any channel from frame t shifted by the pan's whole number of pixels (the rows that cannot be compared, the strip that enters and the strip that leaves, are excluded and counted); a pixel's step is its largest channel difference; `blink` = unexplained at t and frame t+2 equal to frame t shifted twice (it went away and came back, A-B-A); `isolated` as in Round K. The four policies: **exact** (the range of each frame), **Q** (Round J's stable range), **4Q** (the stable range rounded to 4 times Q) and **wide** (one range, the union of the 120 exact ranges). The walk is Round J's (3,000 stacks, V5, a pan along z, 120 frames, 1280 x 720); on the rig and the laptop all 120 frames are drawn and read for each policy; the SwiftShader launch draws 24 consecutive frames starting 4 before the first stable-range switch (mechanics, not scored for counts). The page can play the walk for a person, one policy at a time, with an optional overlay (the unexplained pixels in red, on a dimmed frame), at a speed the person sets.
**Arm C (the world scene).** New files: `render/spriteStackWorld.mjs` (pure: the region scan through the engine's planner, the eight kinds, the object lists in texel units, the layout, the counts, the rows and the words), `render/spriteStackWorldThree.js` (the adapter: eight mesh groups built from three primitives (a trunk and a crown, a cone, a rock, a post, a small animal, an obelisk), their voxelisation through the existing `voxelizeObject`, the merged atlas, the stack scene in one call, the instanced-mesh scene, the tight-and-reversed stack scene built from the PURE functions of Round M) and `sprite-stack-world.html` (the two regions, a path selector (stack, tight and reversed, meshes), the ground as a canvas UNDER a transparent WebGL canvas so it costs nothing in any cell and is in no gated frame, a pan the person controls, the frame time button the Run gate presses). The Run gate for arms B and C and the SwiftShader mechanics of A is `tools/ship/spriteStackPRun-selfcheck.mjs` (the rig-gate pattern of Rounds L and M: a SwiftShader launch first, asserted for mechanics and exact pictures and described for numbers; then the rig's hardware launch, scored). **Cells (arm C), Round L's clock, two passes (forward then reverse):** region A and region B, each as the default stack, the tight-and-reversed stack and the meshes: six cells, medians of 18 blocks.
**The words (the gate's own, fixed before any read).** From arm A: `THE STACK PATH LADDER ON <renderer>: <N> STACKS IN <ms> MS; <ratio> TIMES THE GTX 1080 AT 30000` (or `NO LAPTOP BLOCK WAS READ`). From arm B: the policy with the fewest unexplained pixels over the walk, and `STABLE Q HAS <a> UNEXPLAINED PIXELS OVER THE WALK AGAINST <b> FOR THE EXACT RANGE` and whether blinks are under a quarter of them. From arm C: `AT <N> OBJECTS THE DEFAULT STACK IS <r1> TIMES THE MESHES AND THE TIGHT REVERSED STACK <r2> TIMES`. Each sentence is built from the rows' numbers by the module; none is written after a read.

### 19.3 The rows (each with my probability; frozen here; a bound is not moved after a read)
Scoring: the rig's hardware launch is the scored read for every row that names the rig or a time; SwiftShader is the scored read for hard mechanics rows and for exact picture comparisons (adapter by adapter, as Round M) and its timings are described; **the laptop block is read ONCE, the first block Keith pastes**, and a row that needs it says NOT READ without one; Keith's words score the "look" rows by hand and never by the gate. "Hard" = mechanics on every adapter; a miss is a defect.

| id | what it says | % |
|---|---|---|
| PA1 | the standalone file's embedded modules are byte-identical to the repository files they name (SHA-256 each), they are in an order where every module's imports come before it, the file names no external URL, and the tool rebuilds the file byte-identically. Pure. A hard row | 90 |
| PA2 | SwiftShader, opened from a `file://` path: the standalone page sets its ready flag with no page error and its Ladder button prints a block with every registered field. A hard row | 80 |
| PA3 | the block reader accepts the block SwiftShader printed, and refuses a block with a missing field, a body edited under its hash, a rung count that does not match the rungs run, a rung started after one over 100 ms, and text that is not a block. Pure. A hard row | 92 |
| PA4 | SwiftShader and the rig: at every rung read, one draw call and exactly 2 x N x 18 triangles (the Round K row KD1 on the new page). A hard row | 90 |
| PA5 | rig: the served page's Arm F at N = 50,000, 100,000 and 200,000 reads within 25 percent of Round K's 8.930, 16.130 and 29.915 ms | 75 |
| PA6 | rig: at N = 100,000 the slowest of the 9 blocks is at most 1.5 times the fastest | 70 |
| PA7 | laptop: a block arrives, the reader accepts it, and its renderer string is not software and does not name a GTX 1080 | 80 |
| PA8 | laptop: the log-log slope of the rung medians against N over the rungs from 10,000 up (at least two read) is between 0.7 and 1.3 | 55 |
| PA9 | laptop: the median at N = 30,000 over the rig's median at the same N, same round, is between 3 and 40 (point forecast about 12) | 60 |
| PA10 | laptop: the median at N = 10,000 is at most 33.3 ms | 45 |
| PA11 | laptop: the stop rule does not trip before N = 30,000 has been run | 55 |
| PA12 | laptop: the covered pixel count of the N = 3,000 frame is within 0.1 percent of the rig's | 70 |
| PB1 | `unexplained`, `blink`, `isolated` and the excluded strips are exact on constructed frame sequences: a pure shift has none; a pixel that changes and stays has one unexplained and no blink; one that changes and returns is a blink; a pixel in the entering strip is excluded and counted. Pure. A hard row | 92 |
| PB2 | SwiftShader: the same policy drawn twice gives byte-identical frames at every frame drawn, and the shift the page uses equals the pan of `walkFrame` between those frames. A hard row | 90 |
| PB3 | rig: the exact policy drawn twice is byte-identical at all 120 frames. A hard row | 90 |
| PB4 | rig: the exact policy's walk has at least one frame pair with an unexplained pixel (re-quantising the depth every frame is not a pure shift) | 65 |
| PB5 | rig: the pooled unexplained pixel count over the walk for Q is at most the exact policy's | 70 |
| PB6 | rig: for Q, no frame pair has more than 0.05 percent of the frame's covered pixels unexplained (327 of 654,584) | 75 |
| PB7 | rig: the pooled unexplained count for 4Q is at most Q's | 55 |
| PB8 | rig: the pooled unexplained count for wide is at most Q's | 55 |
| PB9 | rig: blinks are at most a quarter of Q's unexplained pixel-frames | 50 |
| PB10 | rig: at least 80 percent of Q's unexplained pixel-frames have a colour step of 32 or more | 60 |
| PB11 | laptop: Q's pooled unexplained count is within a factor of 3 of the rig's (both ways), and the block's depth bits are 24 | 35 |
| PB12 | laptop: the block's flicker readings are whole (four policies, 120 frame pairs each, none aborted) | 75 |
| PB13 | Keith's words after he looks at the walk page at Q (and, if he wishes, with the overlay): no flicker seen at Q. NOT READ if he does not look | 45 |
| PC1 | the world plan comes from the engine's planner imported from `world/biomeSpawns.js`, is deterministic (twice equal), and at seed 1337 gives 2,133 objects in region A and 5,580 in region B with the kind counts of 19.1; the world files are byte-identical. Pure. A hard row | 95 |
| PC2 | the eight kinds each have a mesh group and voxelise to a non-empty stack that fits the merged atlas; the stack scene draws a region in ONE call with 2 x (placed slices) triangles, on SwiftShader and on the rig. A hard row | 88 |
| PC3 | SwiftShader: the covered masks of the stack frame and the mesh frame of region A overlap at an IoU of at least 0.85 (the table read 0.9246) | 60 |
| PC4 | rig, region B (5,580 objects): the default stack takes between 1.0 and 4.0 times the mesh path | 60 |
| PC5 | rig, region A (2,133 objects): the default stack takes at most 2.0 times the mesh path | 60 |
| PC6 | rig, region B: the tight and reversed stack takes at most 1.0 times the mesh path | 55 |
| PC7 | rig: every one of the six cells takes at most 16.7 ms | 92 |
| PC8 | Keith's words after he looks at the world page: the stack scene reads as the same scene as the mesh scene (trees, rocks, the same places). NOT READ if he does not look | 55 |
| PH1 | after the build, `afterVerdict --changed` reads every gate of the round green on the FIRST read | 60 |
| PH2 | every file pinned by Rounds K, L and M is byte-identical at the end (the Round M pure gate holds 29 of 29), `world/biomeSpawns.js`, `world/worleyBiomes.js`, `ui/assetVoxelizer.js` and `vendor/three/` are not edited, and no existing `.html` page is edited | 85 |
| PH3 | KV, KS, LRun, OvRun and MRun (the Run gates of Rounds K to M) still pass on SwiftShader | 85 |
| PH4 | the new Run gate takes 110 s or less ALONE on this sandbox (so the sweep rotation's 120 s cap can time it; Round O's did not fit) and 400 s or less on the rig (the job's own seconds) | 60 |
| PH5 | the new modules, adapters and pages are reached by non-gate files, `tools/ship/orphan-baseline.json` does not grow (7 or fewer), and orphanScan, baselineHygiene, referenceKind and graveyard stay green | 80 |
| PH6 | the standalone file at the end is the tool's output for the final sources (PA1's rebuild), 2.6 MB or less | 85 |

Expected: 27.39 of 39 hold. By arm: A 8.62 of 12, B 8.57 of 13, C 5.65 of 8, H 4.55 of 6. **Rows I priced lowest because the number rests on a guess:** PB11 (a different GPU's depth ties), PA10 (the laptop's model), PB13 and PB9. **Known weak spots in my own register, said before the read:** PA9's band is wide because I do not know the laptop; PB4, PB5, PB7 and PB8 compare policies in a sign I believe but have no number for; PC4 and PC5's bands come from interpolating Round M's table scene, whose models are two cylinders, to eight different ones; PH4 is a number I got wrong by 40 percent this afternoon.

### 19.4 What each miss would say, and the lessons carried in
* **Lessons written into this register, not hidden:** (1) a tie or a boundary no fixture has is a 0-red sabotage: every pure row here that has a bound has a fixture AT the bound and one a step either side (Round O's `>=` against `>`). (2) A stand-in or a harness branch the real input never reaches is 0 red until a direct input reaches it: the standalone tool and the block reader get hostile inputs of their own (an edited body, a missing module, a cycle). (3) The Run gate has a budget this time (PH4) because the rotation's cap turned a record gate red. (4) A tolerance fitted to one read is said so (Round O's OA2). (5) Round M's SwiftShader picture rows missed because I priced exact equality of pictures that tie-break by draw order; PB2 and PB3 compare a policy with ITSELF (determinism), PC3 is an overlap with a bound, and no row asks two different draw orders to agree byte for byte.
* **PA1, PA2 or PA3 missed:** the standalone route does not work as designed; PA2 missing with PA1 held means a browser refuses blob modules from `file://`, and the laptop arm has no reading in this round. I would say so and register the flattened script as a later round, not patch it here.
* **PA7 NOT READ:** Keith did not paste a block; the other laptop rows say NOT READ and are not scored; none is dropped. **PA9 outside 3 to 40:** the laptop is further from the GTX 1080 than I guessed (or closer), and the number is the finding. **PA11 missed:** the laptop trips the stop rule before 30,000 and the ladder's top rungs are the 1080's alone.
* **PB4 missed (the exact policy is a pure shift too):** re-quantising every frame costs no visible instability in this walk, and the stable range is not a fix for a problem that is not there; **PB5 missed (Q is worse than exact):** the stable range's switches cause MORE trouble than the exact range's constant re-quantising, and Round J's recommendation needs a second look. **PB7 or PB8 missed:** a larger Q or a single range is not the quieter policy and the order of the four is the finding. **PB6 missed:** switches are not as quiet as KA5's 29 to 45 pixels suggested once the motion is held fixed.
* **PB13 and PC8 are a person's words**, scored from them and from nothing else; "I could not tell" is a held row for PB13 and says exactly that.
* **PC4 under 1.0 (the stack path beats meshes at 5,580):** the table's 2.44 times was a property of its two models. **PC6 over 1.0:** Round M's cheap settings do not carry over to these eight models, and I would not claim they do.
* **PH2 or PH3 missed:** I changed something I said I would not; reported as that.

### 19.5 Not in this round
A fly-through of the world (a moving perspective camera); lighting, shadows or normal maps on stacks; a world page edited to use stacks (no existing page is edited: the scene is a new page); a second discrete GPU; a phone or a different browser's backend; the laptop run more than once (the first block is read); culling hidden slices or merging equal slices; a different Q than Round J's and 4 times it; the three.js voxeliser's quality on these eight kinds (the models are plain primitives); any ship. **What this round does NOT claim:** two cards and two backends are two data points; a laptop number is a number for that laptop on the day it ran, on its power state (the block records the page's visibility state and says nothing of the battery); unexplained pixels are a count of pixels that changed unexplained, and whether a person can see them is the person's word.

### 19.6 The order
This register (committed first, on its own) -> the pure modules (`render/spriteStackAdapters.mjs`, `render/spriteStackBlink.mjs`, `render/spriteStackWorld.mjs`) and their pure gate (`tools/ship/spriteStackP-selfcheck.mjs`: the 39 row ids and percentages, the pins, the fixtures at every bound, the tool's hostile inputs) -> the standalone tool and the block command, the adapters, the three pages -> the Run gate (`tools/ship/spriteStackPRun-selfcheck.mjs`) -> every gate swept (break the thing, watch it go red BY NAME, restore md5-identical, log it in the header AFTER it ran; a 0-red sabotage is a finding) -> one SwiftShader try-out of the Run gate and of the earlier Run gates -> the records (knowledge index, case study, orrery fleet, gate reports with `SWEK_GATE_REPORT=1`, assertionShape, runtimeGap, gateSweep closing, sweep timings (re-timed with a retry cap above the gate's length if needed), **`observedGates.mjs --write`**, orphan sets) -> `afterVerdict --changed` from the commit before this register, its FIRST read scored (PH1) -> push -> **the laptop first** (Keith saves the one standalone file from the pushed branch, opens it in his browser, presses the two buttons and pastes the block; the page needs no rig and may run while the rig is busy) and **ONE rig request** after the VPX job has finished (the rig has one GPU and the VPX launches use the screen) -> each read once, scored as section 20.
