# What does the fly see in the engine's own scene? Six real cube faces from the engine's renderer, the same gated gather, and an analytic ray cast as the answer key (registration)

**Registered 2026-12-12, before any code of this round exists.** Keith: "the fly in the engine's own scene would also be something to
pursue" and then "register and start the engine-scene fly". This is the second half of `brain/FLY_EYE_VIEW_WIP.md`, whose section 7 ended
with a note that the gather needs the engine's world as a cube map from the fly's position. That note said nothing about how, and this
round fixes how.

**Seen before this was written:**
* `brain/flyEyeView.mjs` and its gate (73 rows, swept, in the tree). The gather reads an equirectangular luminance panorama and returns one
  number per cell. This round does not edit it.
* `render/liveCubeCapture.mjs` (v4581): `captureLiveCubemap(device, scene, eye, { size, near, far, background })` draws six faces of a
  `gpuDriven` scene through a real `gfx/device.js` camera and reads them back as Float32 RGB in `render/cubeBake.js`'s face convention.
  Its header says the readback is 8-bit on both backends (a render target takes the canvas format) and that nothing is HDR.
* **`tools/ship/liveCubeCapture-selfcheck.mjs` was run in this sandbox this round: "all checks pass", 11 s, zero reds, both the `webgpu` and
  the `webgl2` backend.** So a real render of the engine's own scene works here, headless, with no GPU. That is why this round can be built
  here at all, and it is the only thing about the render path that was measured before this was written.
* What that gate does NOT check, read from its code: it finds the brightest texel (luminance sum), so a swapped red and blue channel would
  pass; it places the marker on ONE face (face 4, `+Z`); it never compares a captured picture with a computed one.
* `main.js` and `brain/brain.js` have no fly body. `voxel-home.html` draws to a 2D canvas, not through the device. `TypedHomeEnv` and
  `HomeEnv` are numeric environments with no geometry. **So "the engine's own scene", in this round, means a `gpuDriven` scene drawn by
  `gfx/device.js`**, which is the engine's own render path and the only one with a cube capture. It does NOT mean `index.html`'s world
  (`main.js`, raw WebGL2): that page is not reached, and nothing here should be read as saying it is.
* Not seen: any captured cube of the scene below, any gather of one, any number from the comparison.

## 1. THE QUESTION (fixed now)

Can the fly eye view be computed from what the engine's renderer draws, and how far is that from the right answer? Two parts:

* **(1) THE CAPTURE IS FAITHFUL.** A fly (a pose: where it is, which way it faces, which way is up) in a scene whose every radiance is known
  by formula. Six cube faces through the engine's device, resampled into the panorama the gather reads, gathered at 757 cells: how close are
  those 757 numbers to the same gather of a panorama computed by ray casting the scene analytically, with no renderer in it?
* **(2) THE FRAMES ARE RIGHT.** The engine's world is right-handed, +y up. The fly's frame is +x front, +y LEFT, +z up. A direction in the
  fly's frame must land on the right cube face and texel for ANY pose, rolled and pitched too, on every one of the six faces.

A third part is registered here and NOT started: **STAGE 2, the gather on the GPU** (a WGSL compute pass over the cube faces, so the fly
could run per frame), gated against stage 1's CPU gather. No expectations are written for it until it is started.

## 2. THE DESIGN (fixed now)

**Pose.** `eye` (world), `forward`, `up`; the module orthonormalises (forward kept, up made perpendicular) and takes left = up x forward.
A fly-frame direction (x, y, z) is the world direction x forward + y left + z up. Check by hand: forward = world +x, up = world +y gives
left = world -z, so a ball at fly azimuth 60 (to the right) is at world +z. The gate tests this with balls, not with the formula.

**Capture.** `captureLiveCubemap(device, scene, eye, { size, near: 0.05, far: 400, background: sky })`, size 256 (and 128 for E5), on both
backends. The module owns `buildField(device, spec)`, so the browser script is a few lines.

**The scene ("the field"), units cm, a `gpuDriven` scene with two fleets.**
* Ground: the plane y = 0 from -120 to 120 in x and z, a checker of 2.0 cm squares ((floor(x/2) + floor(z/2)) even is light). It is 15 x 15
  instances of ONE tile mesh (16 cm, 8 x 8 squares, per-vertex colours, flat per square), because a single 240 cm instance would be frustum
  culled by its bounding sphere. Drawn emissive 1, so a pixel is the vertex colour exactly. The ground ends at 120 cm, where it is
  atan(2/120) = 0.95 degrees below the horizon for an eye 2 cm up; past that is sky.
* Balls: `sphereMesh(4)` (5120 faces, so the silhouette is within 0.06% of the sphere), emissive 0, lit by the pipeline's point light
  `[10, 30, 5, 0.25]` (position, ambient). A ball's radiance at a hit is its colour times `litSphere.shadeAt(normal, point, light, 0)`, the
  CPU twin that `tools/ship/litSphere-selfcheck.mjs` already holds the pixels to.
* Sky: the clear colour, flat. Colours, all whole 8-bit values so quantisation costs nothing (as RGB / 255): sky (140, 178, 242), light ground
  (200, 200, 190), dark ground (40, 50, 35), ball red (255, 40, 40). **Luminance is Y = 0.2126 R + 0.7152 G + 0.0722 B of the STORED values**,
  the way the screen shows them: display-referred, with no transfer function, which the gate checks by reading a flat colour back. Y is 0.685,
  0.78, 0.18 and 0.336 (the ball unshaded). This is not scene-referred radiance and the module never says it is.
* Pose P0: eye (0.7, 2.0, 0.3), forward +x, up +y. The red ball of radius 1.5 at 6 cm along fly azimuth 60, elevation 10 (half-angle
  14.48 degrees, as in the Mitsuba reference). Pose P1: the same eye, forward (0.5, 0.2, -0.84), up rolled 25 degrees about it (a pitched and
  banked fly), the same ball placed by the same fly-frame direction.

**The answer key.** `radianceAlong(scene, eye, worldDir)`: ray against the finite ground (checker), each ball, else sky. A panorama of it
at 1024 x 512, 4 x 4 sub-pixels, in the fly's frame; gathered by `flyEyeView.gather`. **No renderer touches the key.**

**The engine's panorama.** For each panorama sub-pixel (2 x 2), the fly-frame direction becomes a world direction, `cubeBake.dirToFace` picks
the face, (u, v) pick the nearest texel, Y of that texel is the value. Then the same `gather`, the same 757-cell generic eye, the same FWHM.

**Error unit.** Percent of full scale: 100 |engine - key|, luminance being 0 to 1. Not relative: a relative error divides by a small number
for the dark cells and is dominated by them.

## 3. EXPECTATIONS (written now; each with a number, a percentage, and what it would mean if wrong)

* **E1 (the frames, six faces).** Twenty-six marker balls (emissive, bright) at the six face-centre directions, the twelve edge midpoints and
  the eight corners of the fly's frame, in poses P0 and P1: the marker's centroid in the engine's panorama is within **0.5 degrees** of its
  fly-frame direction for all 52, and within **0.2 degrees** at the median. (75% / 60%.) A miss on a particular face would mean that face's
  camera is mirrored or rolled in `liveCubeCapture`, which its own gate cannot see.
* **E2 (colour, channels).** A flat emissive colour reads back within **1/255** of what was drawn, on both backends, in all three channels,
  with R and B in the right order (the red ball is red). (85%.) A miss of exactly an R/B swap would be the swizzle the existing gate cannot
  see; a miss of more than 1/255 on a flat colour would mean a transfer function the header does not mention.
* **E3 (the comparison, pose P0, size 256, both backends).** Over the 757 cells: median error **<= 0.25** percent of full scale, 95th
  percentile **<= 1.2**, maximum **<= 5**. (70% / 60% / 55%; separately each, not jointly.) The main source is point sampling at a
  hard edge, and the far checker (at 60 to 170 cm a 2 cm square is 0.7 to 1.9 degrees against a texel of 0.2 to 0.35), whose beating with the
  texel grid is coherent and may not average down. A max above 5 would mean a seam or a face problem and be chased before anything else.
* **E4 (pose P1).** The same bounds hold for the banked, pitched pose, within a factor of **1.5** of P0's median. (65%.)
* **E5 (resolution).** Face size 128 gives a larger median than 256, by a ratio between **1.3 and 3**. (65%.) Point sampling error is
  proportional to the texel, so about 2; a ratio near 1 would mean the error is not sampling at all.
* **E6 (the two backends).** Cell-by-cell, `webgpu` and `webgl2` differ by a median under **0.1** percent of full scale and a maximum under
  **1.5**. (60% / 70%.) The older gate found 6 of 19200 pixels more than 8/255 apart on one scene; those are edge pixels.
* **E7 (what the fly sees: the count).** Cells whose engine value changes by more than 5 percent of full scale when the ball is removed
  (P0, right eye, generic): between **35 and 60**; hand estimate 40 (a disc of half-angle 14.5 plus about 2 degrees, over 21.65 square
  degrees a cell). (65%.) The count is of the engine's render, and the same count from the key is reported beside it.
* **E8 (cost).** A capture of six faces at 256 takes under **3 s** a backend once the device exists, and the whole gate under **45 s**.
  (80% / 70%.) The gate will not be in the 3,000 ms quick sweep and is for the rotation, as `liveCubeCapture-selfcheck` is.
* **E9 (the key itself).** The panorama key against a finer one (2048 x 1024, 6 x 6) differs at the cells by a median under **0.05** percent of
  full scale, so the key is not the noise in E3. (85%.)

**What each outcome means.** All of E3 to E6 held: the engine's cube capture is a usable radiance source for the fly eye at about a tenth of a
percent to a few percent of full scale, per the numbers, and stage 2 has something to be gated against. E3 missed on the median but E5 held:
sampling, so a bigger face or an antialiased target. E3 missed and E5 missed: something other than sampling, a face or a transfer function,
and E1 and E2 say which. E1 missed: the capture's frame is wrong and every number after it is a number about a mirrored fly.

**What it would not say.** That the engine's page (`index.html`) shows what the fly sees. That 8-bit display values are the radiance a fly
receives (no spectrum, no UV, no polarisation, no adaptation, no motion blur, no head or eye radius, no parallax between ommatidia). That
the 5 degree acceptance FWHM is right: it is still from memory and is the biggest unchecked number in the whole arc. That the generic lattice
is the real eye; the real map stays outside the repository, as before, and any picture made with it stays out too.

## 4. THE CODE (in this order; each a gated, sabotage-swept step)

1. `brain/flyEngineView.mjs` (pure, loads in a page): pose frame; the field spec; `radianceAlong`; the tile and ball meshes and records;
   `buildField(device, spec)`; `cubeLuminance` and `panoramaFromCube`; `engineEyeView`. Imports `flyEyeView.mjs`, `cubeBake.js`,
   `litSphere.mjs`, `gpuDriven.mjs`; edits none of them.
2. `brain/flyEngineView-selfcheck.mjs`: section A, no browser (frames by formula, cube lookup by round trip, the key's own facts); section B,
   real render on both backends through `webgpuHarness.runInEngineOrigin`; the E rows; a printed line for every forecast that missed.
3. `tools/ship/flyEngineRender.mjs`: render a pose or a short path, write generic-eye SVGs and JSON; a real map only from outside the repository,
   with the same refusals as `flyEyeViewRender.mjs`.
4. Then, if it is wanted: STAGE 2.

## 5. SEEN WHILE CODING

(Dated notes go here, as in `FLY_EYE_VIEW_WIP.md`: anything a probe shows about the capture's conventions before the comparison is run.)

**2026-12-12, before the comparison was run (probes of the capture, written into the register before the gate's section 6 ever ran):**
* **The capture works and is fast.** `captureField` at size 64 took 251 ms on `webgpu` and 108 ms on `webgl2` after the device existed; both reported no device errors. The
  six-face picture of the field (saved in scratch, not in the repository) is the right way up: sky above, checker below, the marker at the horizon on +X, the red ball above
  the horizon on +Z.
* **A flat colour reads back exactly** on both backends: sky (140, 178, 242), light ground (200, 200, 190), the white marker 255, at the centres of the faces they fill. So no
  transfer function is hiding in the render target (E2's first half, seen before the gate was written).
* **The lit ball matches the engine's own CPU twin.** At size 128 on both backends, 1,432 ball texels were compared with `radianceAlong` in each texel's own direction: worst
  channel difference 2/255, red in the right channel. (The probe picked its texels by the key's colour or the engine's, so a silhouette mismatch would have been counted.)
  This row is ADDED to the gate (it is not one of E1 to E9) and its bound is 3/255.
* **The two backends disagree on one texel at the ground's far edge.** At size 64 the centre texel of the -X face is 0.056 degrees above the ground's edge (the edge is at
  atan(2 / 120.7) = 0.949 degrees below the horizon, the texel is at 0.894): `webgpu` draws sky, which is right, and `webgl2` draws ground, which is not. That is 4 percent of a
  texel (1.4 degrees at that size). **I have not looked into why**; a coarser sub-pixel snap of vertices in one backend is a guess, not a finding. **It bears on my own forecasts:**
  the edge is a ring all the way round the horizon with a contrast of 0.3 to 0.5 of full scale, and an edge that is wrong by a fraction of a texel moves a cell by about
  (shift / 5.3 degrees) of that contrast, so at size 256 (a texel of 0.35 degrees) a cell straddling the horizon may carry 0.5 to 1.5 percent of full scale. **E3's 95th
  percentile (1.2) and E6's maximum (1.5) may therefore be too tight**, and E3's median may hold while they do not. They are left as registered.
* **Four expectations in the gate were mine and wrong,** found by running sections 1 to 5 (no browser) before section 6 was run, each re-derived independently in Python: the
  hand elevation of the world marker was 17.6426 (it is 17.6406); the ball's silhouette was probed along an azimuth offset (shortened by cos 40 at that elevation; now along
  the meridian); a luminance of 0.2, 0.4, 0.6 is not exact in a Float32Array (the bound moved from 1e-9 to 1e-6 and says why); and the marker disc's pixel count ignored 1 / cos
  of the elevation (232, 264 and 457 pixels at elevations 10, -30 and 60, not 231 at each). One row also ended in `|| true` and could not fail; it was rewritten before any run.
* **The cost of the key.** The 1024 x 512, 4 x 4 key takes 1.9 s; the registered finer one (2048 x 1024, 6 x 6) is 75 million rays and should take about 17 s, which is why E8's
  45 s is a real forecast and not a formality. It is kept as registered.
* **The per-texel luminance is a Float32Array,** so a uniform cube is exact to about 3e-8, not to double precision. Nothing in E1 to E9 is that fine.
