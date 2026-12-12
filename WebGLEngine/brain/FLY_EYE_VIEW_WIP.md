# What does the fly see? A hexagonal eye of about 750 ommatidia, a Gaussian acceptance cone, and Mitsuba 3's own rays as the reference (registration)

**Registered 2026-12-12, before any code of this round exists.** Keith asked for it ("could the fly see and we use some kind of
Mitsuba rendering technique to see what the fly sees?", then "yes, register it and build the fly eye view ... mitsuba 3").
Nothing in this tree renders the fly's eye view yet. `brain/flyLatticeCalibration.mjs` (Part 46 of
`brain/FLY_RETINOTOPY_RF_WIP.md`) gives each LPLC2 and LC4 cell an azimuth and an elevation from Zhao et al. 2025's eye map,
and `brain/flyEmdLplc2Gf.mjs` runs a looming model on a plain 200 x 150 pixel frame. Neither one makes the image an ommatidium
actually gathers. This round makes it: a scene in, one number per ommatidium out, and a picture of those numbers.

**Seen before this was written:**
* `brain/flyLatticeCalibration.mjs`'s header and exports (its frame: +x front, +y LEFT, +z up; azimuth positive to the right;
  the left eye taken as the mirror image of the right).
* `tools/ship/takeFlyLatticeCalibration.mjs`'s rule that Zhao's values stay OUTSIDE the repository (GPL-3; Keith 2026-11-30).
* The published context, by name only: FlyGym / NeuroMechFly v2 reads a camera image per ommatidium; CompoundRay (eLife) casts a
  cone of rays per ommatidium on a GPU. Neither was read in full this round.
* **A web search this round confirmed one number:** about 750 ommatidia per fruit-fly eye (700 to 750 in one encyclopedia entry; "around
  750" in a 2025 Nature paper). **It did not confirm the others.** The 5 degree pitch, the 5 degree acceptance angle and the field of view
  below are FROM MEMORY and are parameters, not findings. The gate checks the arithmetic, not the biology.
* **Not seen:** any rendered image, any ommatidium response, any number from Mitsuba. Mitsuba 3.9.1 is installed in a scratch virtual
  environment (outside the repository); `scalar_rgb` loads. Nothing was rendered.

## 1. THE QUESTION (fixed now)

Given a scene, can this tree compute what each ommatidium of a fly's eye gathers, so that (a) the arithmetic is the cone average it claims
to be, and (b) it agrees with a physically based renderer's own rays? Two parts, and the second needs the first:

* **(1) THE GATHER.** A pure module with no renderer in it: ommatidium directions, a Gaussian acceptance cone, a gather over a
  panorama (equirectangular) image. Gated on analytic scenes, where the right answer is known by formula.
* **(2) THE REFERENCE.** Mitsuba 3 renders the same scene by its own rays. Its spherical sensor gives the panorama. Its
  `radiancemeter` gives the radiance along each ommatidium's axis. Its `perspective` sensor, pointed down an axis, gives a crop the cone
  can be averaged over by a route that never touches the panorama. The gather's output is compared with both.

## 2. THE DESIGN (fixed now)

**The eye (generic stand-in).**
* **Frame:** Zhao's stored frame (+x front, +y left, +z up). A direction at azimuth az (positive to the right) and elevation el is
  (cos el cos az, -cos el sin az, sin el).
* **The lattice:** a hexagonal lattice of integer (i, j), plane position (X, Y) = d (i + j/2, j sqrt(3)/2), d = 5 degrees, laid onto the
  sphere by **Lambert's azimuthal equal-area projection** about the eye's axis: a point at plane distance rho (in radians-at-the-axis,
  rho = hypot(X, Y) pi/180) sits at colatitude theta = 2 asin(rho/2), bearing atan2(Y, X). A cell is kept when theta <= R = 78 degrees.
  * **Why equal-area, said plainly:** the equidistant projection squeezes the rim's tangential spacing to 0.76 of the axis's (at 72
    degrees); equal-area keeps the density of ommatidia per solid angle the same everywhere (a cell is 0.866 d^2 = 21.65 square degrees
    on the sphere at the axis and at the rim), at the price of a rim cell being 0.81 d wide radially and 1.24 d tangentially. It is a
    generic stand-in either way; the real map replaces it.
* **The axis:** the right eye's at azimuth 60, elevation 0 (from memory). With R = 78 that is azimuths -18 to 138 at elevation 0 (an
  overlap of about 18 degrees past the midline, and a 42 degree blind sector behind).
* **The tangent basis at the axis:** t_u = d(dir)/d(az) / cos(el) (toward increasing azimuth), t_v = d(dir)/d(el) (up). A cell's
  direction is cos(theta) a + sin(theta) (cos(bearing) t_u + sin(bearing) t_v).
* **The left eye:** each right-eye direction with y negated (x, -y, z), SAME index order. So left cell (i, j) is the mirror image of
  right cell (i, j).
* **A map handed in:** a list of unit vectors in the same frame replaces the generic lattice
  (`latticeFromDirections`). The module commits none of Zhao's values; a real map is read from outside the repository at run time,
  as `takeFlyLatticeCalibration.mjs` does.

**The response.**
* **Acceptance:** w(theta) = exp(-4 ln2 (theta / FWHM)^2) of the angle theta between a ray and the ommatidium's axis; FWHM = 5 degrees
  (from memory). The cone is cut at theta = 2 FWHM = 10 degrees (w = 1.5e-5 there).
* **The gather:** over the panorama's PIXELS, not over sampled rays. The response is the sum of w(theta_p) L_p dOmega_p over every pixel
  whose centre is inside the cone, divided by the sum of w(theta_p) dOmega_p over the same pixels, with each pixel's solid angle
  exact (dlambda (sin phi_2 - sin phi_1)). So the panorama is read as the piecewise-constant function it is: nothing is missed between
  samples, and a uniform field returns L exactly, at the seam, at the poles and at the truncation. The columns wrap at the seam; a cone
  that reaches a pole takes every column of the rows it touches.
* **The scene is luminance.** Rec. 709 weights on Mitsuba's linear RGB: a stand-in. The fly's photoreceptors are not that curve.

**The reference (Mitsuba 3, `scalar_rgb`, scratch environment, run by `tools/flyEyeMitsuba.py`; the gate never imports it).**
* **The scene (units: cm):** a viewpoint at height 0.6 above a ground plane, a checkerboard ground (2 cm squares, reflectance 0.15 and
  0.65), a constant sky of radiance 1, a directional sun of irradiance 3 at elevation 45 and azimuth -30, and one diffuse ball of radius 1.5
  at azimuth 60 and elevation 10, at one of three distances: **12, 6 and 3 cm** (half-angles 7.18, 14.48 and 30.0 degrees: the
  looming sequence). The reference uses the 6 cm one.
* **The panorama:** the `spherical` sensor, 1024 x 512, `path` integrator, 128 samples per pixel.
* **(R1) the radiancemeter:** one ray set per ommatidium axis (all of them), 512 samples each.
* **(R2) the crops:** a `perspective` sensor pointed down the axis of every 12th ommatidium (index 0, 12, 24, ...), 24 degrees field of
  view, 160 x 160 pixels, 32 samples; the cone average taken in numpy from the crop's pixel angles.
* **If time forces fewer samples, the reference file says how many were used.**
* **What Mitsuba writes is committed first, unread** (the panorama, the radiancemeter values, the crop averages); the gate that compares
  them with the gather reads them afterward, once.

## 3. EXPECTATIONS (hand reasoning; nothing computed)

**(E1) THE COUNT.** The cap's solid angle 2 pi (1 - cos 78) = 4.977 sr = 16,338 square degrees, over 21.65 per cell: **755 cells.**
Lattice points in a circle scatter about their area; **N within 740 to 770**, about 85 %.

**(E2) A SOURCE'S REACH.** A Gaussian bump of FWHM_s = 1 degree on one cell's axis. The response of a cell alpha degrees from the bump's
centre, relative to a cell on it, is exp(-alpha^2 / (2 (sa^2 + ss^2))), with sa = 5/2.3548 = 2.1233 and ss = 1/2.3548 = 0.4247, so
sa^2 + ss^2 = 4.688. For a neighbour at 5 degrees: **0.0695** (a point source would give 0.0625). **Each of the six neighbours of a cell
within 10 degrees of the axis, at its own measured separation, within 3 % of the formula's value**, about 85 %. (The formula is flat; the
sphere's correction at 5 degrees is about 0.13 %.)

**(E3) A UNIFORM FIELD.** Every cell returns L to within 1e-6 of L, at axes (az, el) = (60, 0), (180, 0), (0, 0), (0, 90) and (60, 89.7):
the seam and a pole included. About 95 % (it follows from the normalisation; a 5 % margin for something I did not think of).

**(E4) AN EDGE.** A great-circle edge, L = 1 on one side and 0 on the other, at distance x from a cell's axis, gives that cell
Phi(x / sa) (the normal CDF). **Maximum absolute error under 0.01 for every cell within 12 degrees of the edge** (the edge rasterised
with 4 x 4 subsamples per pixel at 2048 x 1024), about 80 %. **The 10 to 90 percent width as the edge slides past one cell: 5.44 degrees
(2 x 1.2816 sa), within 0.15**, about 80 %.

**(E5) THE SEAM AND THE POLES.** A Gaussian bump of FWHM 4 degrees on the axis, with the axis at each of the five placements of (E3):
**the peak cell's response within 0.5 % of the analytic value** (the bump's own convolution with the cone: sb^2 / (sa^2 + sb^2) = 0.390 of its
height) at all five, about 85 %. This is the row that finds a wrap or a pole error.

**(E6) THE MIRROR.** The left eye reading the panorama flipped left-right (lambda to -lambda) gives, cell for cell, the right eye's
values on the original: **equal to within 1e-9**, about 95 %.

**(E7) DETERMINISM.** Two runs of the same scene give byte-identical output. About 98 %.

**(E8) THE DISC.** The ball's disc placed on the axis, an analytic scene: the number of cells whose axes lie inside it is its solid angle
over 21.65: for half-angles 7.18, 14.48 and 30.0 degrees, **7.5, 30.3 and 127.6**. **Within max(2, 15 %) of each**, about 80 %. (The
smallest is the one that could miss: a 1.5-cell-radius disc has a lattice scatter of about 2.)

**(E9) MITSUBA, THE AXIS.** The gather's panorama value at each ommatidium axis (the cone narrowed to nothing: one pixel lookup)
against the radiancemeter's value along the same axis, as a fraction of the panorama's largest luminance:
**median under 1 %, 90th percentile under 3 %, and the worst few sit at a silhouette or a checker edge** (within one panorama pixel
of a luminance step). About 70 % for all three. This is the row that finds a convention error (a flipped axis, an azimuth offset): a
convention error would make the median large, not just the tail.

**(E10) MITSUBA, THE CONE.** The gather's response (the full cone, from the panorama) against the crop route's cone average at the 63
or so chosen cells, as a fraction of full scale: **median under 1 %, 95th percentile under 3 %, the maximum under 8 %.** About 65 %.
The two routes share nothing but the scene and the Gaussian: the panorama is equirectangular at 0.35 degrees a pixel, the crop is
perspective at 0.15. The cone is 2.1 degrees wide in sigma, so I expect them close; what could pull them apart is Mitsuba's pixel
filter, the equirectangular seam, or my reading of the spherical sensor's convention (seen while coding, below).

## 4. WHAT EACH OUTCOME MEANS

* **E1 to E8 all within:** the gather is the cone average it says, on analytic scenes, at the seam and the poles, and the lattice is
  uniform in solid angle. Nothing about Mitsuba yet.
* **E9 within, E10 within:** the panorama's frame matches Mitsuba's own rays, and the cone average from the panorama matches an
  independent average from a differently projected render. "The gather agrees with Mitsuba."
* **E9 with a large median:** a convention error in the lookup (the spherical sensor's mapping of (u, v) to a direction). Fixed in the lookup
  from a probe (below), not by loosening the threshold.
* **E9 within but E10 outside:** the cone, not the lookup: a weighting or solid-angle error. The crop route is then checked against a
  plain analytic scene before it is trusted.
* **Any row outside its range is reported as a wrong forecast, with the number.** No range is moved to get green.

## 5. WHAT IT WOULD NOT SAY

* **That this is what the fly sees.** It is the light each ommatidium gathers before any neuron: the input to the first stage. The
  fly's own picture is made after the lamina, the medulla and the rest.
* **That the real eye looks like this one.** The lattice is generic: a uniform-density hex lattice, a circular outline, a 5 degree
  pitch and acceptance from memory, an axis from memory. The real eye's rows are not circular, its pitch is not uniform, and its
  acceptance angle varies across it. The real map, handed in from outside, replaces the lattice and nothing else.
* **Colour.** The scene is luminance. Photoreceptors R1 to R6 and the colour receptors R7 and R8 have their own spectral curves, which are
  not used.
* **Time.** No temporal filtering and no motion blur. A photoreceptor is a low-pass filter of a few tens of milliseconds, and this
  gather has none.
* **Optics beyond one Gaussian.** No defocus, no pupil, no screening pigment, no fall-off off-axis, no polarisation.
* **Neural superposition.** The lamina cartridge's pooling of photoreceptors from neighbouring ommatidia is not modelled: one number per
  ommatidium.
* **The two eyes' separation.** Both eyes are rendered from one viewpoint by default. For an object a few centimetres away that is a
  parallax of a degree or more, which this ignores; the reference script takes a viewpoint option and the committed reference does not use it.
* **Real-time.** The gather is a CPU loop over about 2,600 pixels a cell, 755 cells an eye: seconds per frame, not milliseconds. A
  GPU version is a later round.

## 6. THE CODE, AFTER THIS COMMIT

* **`brain/flyEyeView.mjs`:** the lattice (generic and handed in), the Gaussian cone, the panorama gather, a panorama builder for
  analytic scenes, a mirror, and an SVG writer for the eye's picture. No Mitsuba. No file is read except by the caller.
* **`brain/flyEyeView-selfcheck.mjs`:** the gate, with every sabotage logged in its header. E1 to E8 are rows that need no file; E9 and E10
  read the committed Mitsuba reference.
* **`tools/flyEyeMitsuba.py`:** the Mitsuba script. It lives in the repository and runs in a scratch environment. Nothing imports it, and
  the gate does not need Mitsuba installed.
* **`brain/flyEyeViewPanorama.f32.gz` and `brain/flyEyeViewMitsubaRef.json`:** what the script writes, committed unread; sizes stated
  when they exist.
* **A demo picture** of the three looming frames, for Keith to look at: both eyes as hexagonal cells next to the panorama.
* **An in-engine viewer** is not in this round.

*SEEN WHILE CODING goes below this line, dated, and says nothing about a result.*

**2026-12-12, before any code and before any render of the reference scene:**

* **This Mitsuba build has no `spherical` sensor.** `mi.load_dict({"type": "spherical"})` raises "Plugin spherical not found", and the
  installed plugin list (Mitsuba 3.9.1, the pip wheel) has `perspective`, `thinlens`, `orthographic`, `radiancemeter`,
  `irradiancemeter`, `batch` and `projector` as sensors, and nothing else that looks all-round. **So section 2's "the `spherical` sensor,
  1024 x 512" cannot be done as written.** The panorama is instead built from SIX `perspective` renders (a cube: faces front, back,
  right, left, up, down, 90 degrees each, one sample count for all), resampled to the same 1024 x 512 equirectangular layout the gather
  reads, by area averaging (3 x 3 subsamples per equirect pixel, bilinear within a face). Every ray in the panorama is still Mitsuba's. The
  resampling is mine, and it is a new place for an error to hide; E9 (the radiancemeter) and E10 (the crops) are what would find it. Face
  renders get a 2 pixel margin so bilinear lookups never leave a face.
* **The convention probe, before using it:** a bright ball at known azimuth and elevation, found in a 256 x 256 `perspective` render
  (fov 90, `look_at` along +x, up +z): the ball's column was 174 and 79 for azimuths +20 and -20, against 174.6 and 81.4 predicted for
  a pinhole whose image x points to the viewer's RIGHT (azimuth positive), and the row decreased with elevation (y down). So **a
  perspective render's x is the viewer's right and y is down**, as the resampling assumes. A `radiancemeter` (1 x 1 film, `look_at`) along the
  ball's axis read 100, the emitter's radiance, and 0 along an axis 80 degrees away. That probe was one ball, not the scene; no
  number from the scene exists.
* **The viewpoint is raised from 0.6 to 2.0 cm** above the ground. At 0.6, the 3 cm ball (centre at elevation 10 degrees: 0.52 up from
  the viewpoint, so 1.12 above the ground, radius 1.5) would have its lowest point 0.38 below the ground plane. At 2.0 its lowest point is
  1.02 above. The half-angles (7.18, 14.48, 30.0) and the E8 numbers do not depend on the height.

**2026-12-12, after the code and the Mitsuba run were written, before the reference files were read by any comparison (sections 1 to 6 of the gate had been run on analytic scenes; this note says nothing about a result):**

* **The panorama file is `brain/flyEyeViewPanorama.fep1.gz`, not `.f32.gz`.** It is a gzip of "FEP1", width u32, height u32, scale f32, then
  width x height u16 (value = u16 / 65535 x scale): half the size of float32 and the quantisation is 1.5e-5 of the largest luminance. 473 KB.
  The reference is `brain/flyEyeViewMitsubaRef.json`, 39 KB, with the 757 axes it was made for, to be checked against the module's own lattice.
* **The self-test found a bug of mine before any scene was rendered.** `tools/flyEyeMitsuba.py --selftest` renders a bright ball at nine known
  directions (all six faces, the seam at azimuth 180, elevations 70 and -75) and finds each in the assembled panorama. The first run found only
  the front face's ball: the resampler compared the dominant AXIS (0 to 2) with the FACE index (0 to 5), so five faces never contributed. Fixed
  (the face is chosen by the axis and its sign); the second run found every ball within 0.107 degrees of its true direction (the worst: a ball
  at elevation 70). The bug was in the code that builds the panorama, found by a check made for that purpose.
* **The checker's squares are 2.0 cm.** I did not trust my reading of the texture's units: a top-down render at 20 cm showed edges at -4.01, -2.0,
  2.0 and 3.99 cm. The scene's constants are as section 2 says (with the viewpoint at 2.0 cm).
* **The 63 or so crop cells are 64:** every 12th of the 757 cells, index 0, 12, ..., 756.
* **The gate's section 7 thresholds are the register's.** The one number the register did not fix is what counts as "a luminance step" for E9's
  five worst cells: a neighbour pixel 5 percent of full scale apart. It is fixed in the gate before any comparison was run.
* **Two of the gate's own rows were wrong at first** (not the module): the expected pixel of an equatorial direction (the equator is a row
  boundary) and the column of azimuth 10 at 64 columns (33, not 35). Both were my arithmetic; the module was right. Corrected, with the row now
  asking for off-boundary directions.

## 7. RESULT (2026-12-12; sections 1 to 6 of `brain/flyEyeView-selfcheck.mjs` on analytic scenes, section 7 read at its first real run, after `tools/flyEyeMitsuba.py`'s files were committed unread at `8bce9c0cd`)

**THE FORECASTS, ONE BY ONE (what section 3 said, and what the gate read):**
* **E1, the count: 740 to 770 (hand reckoning 755): 757. Right.**
* **E2, a source's reach: right.** The centre cell read 0.03848 against 0.0385 (the formula's), and each of the six neighbours' ratio was 0.0694 against 0.0694.
* **E3, a uniform field: right, by far.** The worst cell, over all five axes (the seam and both poles' neighbourhoods): 4.8e-14 of L, against the forecast 1e-6.
* **E4, an edge: right.** 170 cells within 12 degrees of the edge, the worst 0.0015 off Phi (forecast under 0.01). The 10 to 90 percent width: 5.4464 degrees against 5.442 (forecast within 0.15).
* **E5, the seam and the poles: right.** The centre cell read 1.00029 of the analytic 0.390 at the three equatorial placements and 1.0021 and 1.0020 at the two polar ones (forecast within 0.5 percent). The polar two are the larger, by a factor of seven: unexplained, and not looked into.
* **E6, the mirror: right.** 4.7e-15 (forecast 1e-9). **E7, determinism: right.**
* **E8, a disc's cells: right.** 7, 31 and 121 cells for 7.18, 14.48 and 30.0 degrees, against the hand 7.5, 30.3 and 127.6 (forecast within max(2, 15 percent); the 30 degree one is 5 percent off). The cells that answer at half or more are the same 7, 31 and 121.
* **E9, Mitsuba's radiancemeter: HALF RIGHT, ONE FORECAST WRONG.** The median is 0.087 percent of full scale (forecast under 1). The five worst cells all sit at a luminance step (70.6, 51.6, 51.3, 51.2 and 51.1 percent off, each within a pixel of one) as forecast. **The 90th percentile is 3.567 percent; I forecast under 3. That is a wrong forecast.**
  * **Why, checked against the data (the numbers are in the gate, as rows added after the read):** 18.9 percent of the 757 axes lie within a pixel of a luminance step of 5 percent of full scale. My hand estimate counted the ball's silhouette and forgot the checker: its edges, and its far field where a square is much smaller than a panorama pixel. The axes NOT within a pixel of a step read median 0.000 percent, 90th percentile 1.659, maximum 5.90, and the biggest of those are sunlit ground cells 4 to 6 percent from a radiancemeter that took 512 samples a ray, which is that meter's own noise.
  * **What the miss does not mean:** a convention error. The median is 11 times inside its bound, and E10 (below) agrees to 0.2 percent. A mirrored panorama, put in place of the real one as a test, fails E9's median, so the median is the discriminating row.
  * **How it is kept:** the registered p90 test is not asserted by the gate (it would fail): its miss is PRINTED on every run in section 7, and the three rows that explain it say "added after the read". No threshold was moved to get green.
* **E10, the cone: right, by a wide margin.** Median 0.012 percent of full scale, 95th percentile 0.154, maximum 0.207 (forecast 1, 3 and 8). Two routes that share only the scene and the Gaussian (an equirectangular panorama assembled from six perspective faces, and perspective crops down each axis) agree to a fifth of a percent: the panorama's frame, the resampling and the gather are what they say.
* **The tally:** of ten forecasts, nine held in full; E9 held in two of its three parts and missed the third. The percentages I gave (about 85 to 95 for most, 70 for E9 and 65 for E10) did not say the fit would be this good for E10, or how many axes the checker would put near an edge for E9.

**WHAT THE REAL EYE ADDS (Zhao et al. 2025's map, read from a clone at the commit Part 46 names, kept OUTSIDE this repository; only aggregate numbers are written here).**
* **778 cells** (the generic eye has 757). **The axis** (the mean of the 778 viewing directions): azimuth 59.9, elevation 9.2. I had put 60 and 0 from memory: the azimuth was right and the elevation 9 degrees low.
* **The median nearest-neighbour distance is 4.15 degrees.** I had put 5 from memory: **17 percent too coarse.** The acceptance function is still 5 degrees FWHM from memory, so against this eye its overlap is a little more than the generic eye's.
* **What the pictures show.** A ball of angular size 14, 29 and 60 degrees at azimuth 60 and elevation 10 (about the centre of the right eye's field) is a grey patch in the RIGHT eye that grows from the first frame to the third (by area over the real cell's 14.9 square degrees it would cover about 11, 44 and 185 cells: that is a formula, not a count from the pictures). It does not appear in the LEFT eye: the generic left eye looks at azimuth -60 with a 78 degree radius, so its field ends near azimuth 18, and the real left eye's extent was not measured, but its picture shows nothing of the ball. The checker ground shows as broad grey bands in the lower half of both eyes.
* **Where they are:** the pictures hold the map's cell positions, which are Zhao's values, so they are NOT in this repository. `tools/ship/flyEyeViewRender.mjs --eyemap <json outside the repository> --out <a folder outside it>` makes them, and refuses a map or an output inside the repository.

**MY OWN ERRORS, found by running (the module was right in each, except the first):**
* The resampler's face choice compared the dominant axis (0 to 2) with the face index (0 to 5): found by the self-test before any scene was rendered, fixed.
* The gate's section 7 ran hollow at first: `if (!ok(...))` took the "files missing" branch because `ok()` returns nothing, so the section printed 46/46 and read no number. Found by the next run's own output; no comparison had been seen, so the first real read was still the first.
* `Math.max(...pano.data)` overflowed the stack on half a million arguments.
* Two hand expectations of the pixel row were wrong (the equator is a row boundary; azimuth 10 is column 33 of 64).
* The sabotage sweep found the picture's "up is up" untested (F1 went 0 red) and two mutants that are equivalent (E5, E9 of its log).

**WHAT THIS DOES NOT SAY (as section 5, plus what the real map taught):** the 4.15 degree pitch is the map's; the 5 degree acceptance is not (from memory), so the real eye's own acceptance angle is the largest unchecked number here. Nothing here is the fly's perception. Colour, time, the two eyes' separation and the lamina's pooling are not modelled.

**NEXT (not built; each to be registered first, Keith 2026-12-12):** the fly in the ENGINE's own scene. The engine renders its world with WebGL and WebGPU; the same gather needs that world as a cube map from the fly's position (six faces, read back or gathered on the GPU), and this module's gather is the reference the GPU version would be gated against. Its question and expectations are written when it is started.
