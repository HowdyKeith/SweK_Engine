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
