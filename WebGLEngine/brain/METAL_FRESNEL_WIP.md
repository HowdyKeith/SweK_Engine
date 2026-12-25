# Metals in the path tracer: the exact reflectance (conductor-fresnel-wiring)

## PART 1, REGISTRATION (2026-12-23, BEFORE THE CODE)

Known before this was written, from reading the code (no picture was rendered and no number computed for it):

- physics/render/conductorFresnel.mjs has held the exact reflectance of a conductor, and the F82-tint curve, since v4575. No renderer calls it.
- Its header says the path tracer's metals are Schlick. They are not. trace() multiplies a rough surface's throughput by `F0`, the same number at every angle. A metal in the tracer has no Fresnel at all; it never whitens at its rim.
- Two places in trace() leave `F0` out altogether, so a coloured metal is treated as white there:
  (a) light that is sampled directly (`direct` "nee" or "mis"): the lamp's highlight on gold is as bright as on a white mirror;
  (b) the compensation lobe (`msTable`): the light that scatters more than once comes back uncoloured.
  No scene in the tree uses F0 with either (searched: `F0:` with `direct:` or `msTable:`), so no recorded picture has the fault.
- physics/render/microsurfaceWalk.mjs takes any reflectance curve as an argument. Only its report is fixed to Schlick.
- No branch on the remote touches these files (searched 2026-12-23).

### What is built

1. A sphere (or mesh) with `roughness` may carry `metal: { eta, kappa }` (a number or a triple each; conductorFresnel's METALS fit), read as the exact curve at the micro-normal, per channel; or `F0` with `tint82`, the F82-tint curve (tint82 = 1 is Schlick). `F0` alone stays what it is: flat.
2. The colour reaches all three places: the bounce, the directly sampled light, the compensation lobe. The compensation lobe is scaled per channel by F_ms = Fa^2 Ea / (1 - Fa (1 - Ea)), with Fa the curve's cosine average, as principled.mjs does it. (a) and (b) are corrected for plain `F0` too.
3. No random number is added, moved or removed: every choice stays independent of the channel.
4. The walk's report gets the four metals: exact against Schlick and against F82-tint.
5. path-tracer.html's colour section gets gold, copper, silver and aluminium, each with the choice "exact", "Schlick", "flat (before)", and a lamp.
6. NOT built: the GPU pipelines (rtPipeline.mjs, pathTracerWgsl.mjs). A microfacet record there has no room for a coloured metal; one that carries F0, tint82 or metal is refused by name and not drawn as a white mirror.

### What must hold (gate rows; none may be moved afterwards)

- H1 A scene without `metal` or `tint82`, and without F0 beside nee, mis or msTable, gives the same picture to the last bit as before this round.
- H2 The colour identity: channel k of a metal is a monochrome run of channel k, to the last bit, in all three light strategies and with the compensation.
- H3 Against the walk, which shares no code with the tracer: with one scattering, four metals, three channels, alpha 0.3 and 1, cosine 0.3 and 0.7 (48 numbers): each within 4 standard errors plus 0.0015 (the 0.0015 is the walk gate's own bar against the table).
- H4 "bsdf", "nee" and "mis" give the same mean for gold under a lamp, per channel, within 4 standard errors; and the same check on plain F0, which fails before the correction.
- H5 No metal gives back more than it receives, at any roughness, with or without compensation.

### Forecasts

- M1 (90 percent) H3 holds at all 48 at the first correct build.
- M2 (75 percent) Exact against Schlick is subtle: over the walk's directional albedo at cosine 0.7, alpha 1, all bounces, the largest difference of the 12 (four metals, three channels) is under 0.03.
- M3 (70 percent) Exact against the flat F0 is not subtle: in the white furnace, gold's blue channel, averaged over the sphere, gains more than 0.03 at alpha 0.3, and over the outer tenth of the radius more than 0.15.
- M4 (65 percent) With compensation the tracer is within 5 percent of the full walk for all 12 at alpha 1, cosine 0.7. (Recorded for Schlick: 7.3 percent under at F0 = 0.5, so this can miss on the dark channels.)
- M5 (60 percent) In the before and after pictures at 8 bits, gold under a lamp and sky, more than half of the metal's pixels change by at least 3 of 255 in some channel (flat against exact).

## PART 2, RESULT (2026-12-23)

Built as registered; gate physics/render/metalFresnel-selfcheck.mjs, 22 sabotages all red (two went unnoticed at first and got a row each). The GPU pipeline refuses a coloured metal where the record is made and where it is packed.

All five that must hold, hold:

- H1: 27 pictures (nine materials, three strategies) old tracer against new: 0 floats differ, but for F0 with nee or mis, which is the correction. The gate keeps thirteen of them as a checksum at 12 digits.
- H2: 54 runs, no float differs.
- H3: all 48 at the first correct build; the worst at 43 percent of its bar (60000 paths).
- H4: bounce, direct and weighted agree for exact gold, flat gold and compensated gold. Before the correction the lamp in gold's blue was about 1/F0, or 3 times, too bright.
- H5: nothing over 1.

Forecasts: 2 right, 3 wrong.

- M1 right. M2 right: Schlick is off by at most 0.0267 (aluminium red); F82-tint by at most 0.006.
- M3 WRONG: against the flat colour, gold's blue gains 0.016 over the ball and 0.048 at the rim, not 0.03 and 0.15. The curve only rises within a few degrees of grazing, and at alpha 0.3 few micro-normals are met there, while the masking takes that light away again.
- M4 WRONG: with compensation the tracer is 7.4 percent under the walk on copper's green and blue, not within 5. It is the error already recorded for Schlick (7.3 percent at F0 = 0.5): it belongs to the one-lobe compensation, not to the reflectance.
- M5 WRONG: flat against exact changes 10 percent of the metals' pixels by 3 of 255 or more, not half; the most is 14 of 255. Against the picture as it was drawn before this round 39 percent change, by up to 71: nearly all of that is the lamp, which gold and copper now colour.

In short: the exact formula is subtle, as said beforehand. What can be seen is the second correction, the highlight.

Seen beside this and left: `ior` with `msTable` still compensates as a white mirror would. A dielectric has no such colour, but its lost light is not all returned either.

## PART 3, REGISTERED 2026-12-23 BEFORE ANY CODE: the coloured metals on the graphics card (Keith: "lets do 1 through 4")

Part 2 left the GPU pipeline (physics/render/rtPipeline.mjs) refusing a coloured metal: its rough-metal mode carries one brightness, not three, and a record has four numbers. Part 2 also showed (H2) that channel k of a metal is a monochrome run of channel k, to the last bit. So:

1. **One pass a channel.** The same scene and seed, three times, each with `channel: k`: a metal gives eta and kappa (or F0 and its tint) of that channel, a coloured albedo, lamp or sky gives its own k-th number.
2. **The record** stays four numbers. A metal is a microfacet record whose first number has a fraction that names its form (exact, F82-tint, flat); its roughness; and its two curve numbers, the second stored negative in the slot that marks a lamp when positive, so a metal can never be taken for one. A metal that is also a lamp is refused.
3. **The curves** are conductorFresnel.mjs's, transcribed, read at the micro-normal in the same two places the tracer reads them. With the compensation the lobe keeps scatterColour's share; the average reflectance is integrated in the shader with 8 Gauss points.
4. **Off by default** (`metals: true` in the shader's and the uniforms' options). A metal without it is still refused by name, as is a metal with three colours and no `channel`.
5. A picture of it in the RTX viewer page, if the page's own loop takes a scene of this kind; if not, that is said and left.

### What must hold (gate rows; none may be moved afterwards)
- D1 Without `metals` every generated shader and uniform block is what it was, to the byte.
- D2 The reflectance alone, on the device: 12 metal channels, three forms, 65 angles, within 2e-5 of the module.
- D3 Gold and copper (exact), aluminium (tint) and gold (flat) beside a plain ball under a lamp and a sky, three light strategies, with and without the compensation: per channel the picture's mean is within 4 standard errors of the CPU tracer's, pixel by pixel paired.
- D4 A grey metal gives three pictures that do not differ in a byte; a gold one gives three that do.
- D5 The refusals, by name.

### Forecasts
- N1 (80 percent) D2's worst is under 5e-6.
- N2 (60 percent) In D3 at least 99 percent of the pixels are within 1 of 255 of the CPU's.
- N3 (60 percent) In software drawing a pass with a metal takes under 15 percent longer than the same pass with a white mirror of the same roughness.
- N4 (70 percent) D3 holds at the first correct build.

What it will not say: how fast this is on Greener's GTX 1080 (that needs the card); and the tracer's own limits stay: one compensation lobe, three wavelengths.

### Part 3, results (2026-12-23)

* **D1 HELD.** 4096 sets of options, compared with the old module: no shader differs. The record of a plain rough surface is the bytes it was.
* **D2 HELD.** Worst 7.2e-7 (silver, green, exact, at a cosine of 0.375).
* **D3 HELD.** 72 pictures (four metals, three light strategies, with and without the compensation, three channels) against the CPU tracer with the same random numbers: worst 0.81 standard errors.
* **D4 HELD. D5 HELD.**
* **N1 right** (under 5e-6). **N2 right, by a hair**: 30794 of 31104 pixels, 99.003 percent, within 1 of 255. **N3 right**: 13.3 percent longer (394 and 447 ms, medians of 15, software drawing, set-up included). **N4 WRONG**: the first run failed D3 at 11.8 standard errors.

**Why the first run failed, and it is older than this round.** A path starts again a small step off the surface it left. The pipeline's default step is the CPU tracer's 1e-6, and in 32-bit numbers a plain grey ball of radius 1 then partly shadows itself: 0.91415 where the CPU has 0.91920, on the old shader too. At 1e-4 the two agree to every digit printed. The metals' code was not changed for the second run; the gate passes 1e-4, as the older rows of rtPipeline-selfcheck that compare pixel by pixel do. The default itself was left alone, since other gates name it: a caller that draws SPHERES must pass `eps: 1e-4`. Meshes are not touched by it; they scale the step (v4925).

**Found on the page.** rtx-viewer.html under `material=microfacet` drew three small copies of the picture across the top and black below, and had since that material was added: the rough-metal pipeline writes one number a pixel and the viewer read three. No gate had looked at where a pixel lands. Fixed (`accumulateWgsl`'s `scalar`), with a gate of its own (tools/ship/rtViewerMetal-selfcheck.mjs).

**The page shows metals now**: `metal=gold`, `silver`, `copper` or `aluminium` and a link that goes round them. The frames take turns, red, green, blue; the first after a move is grey.

What is still not known: the speed on a real card. What stays: one compensation lobe, three wavelengths, no metal that is also a lamp.

### Part 3b, 2026-12-24: D3 on a card more exact than the one it was read on (Keith agreed to the change; written before the code)

**What was read.** The v4952 verify on Keith's laptop (Intel, Windows, node 24) failed D3, and only D3: worst 7.69 standard errors (aluminium, tint, mis, compensated, red: -2.9e-5 +- 3.8e-6). The same run had 31104 of 31104 pixels within 1 of 255 of the CPU's, where the software device D3 was registered and read on has 30794, and D2's worst was 8.5e-7.

**Why it is the row and not the metals.** The random numbers are the same on both sides, so what D3 divides by is not sampling noise: it is how far 32-bit rounding scatters the pixels. The software device's worst case is an error of 7.3e-5 with a scatter of 9.1e-5 (0.81). The laptop's error is less than half of that and its scatter 24 times less, so the more exact card scores 7.69.

**The change.** The limit stays 4 standard errors. The standard error it is measured with is never taken as less than 9.1e-5, the one of the registered read. No mean further than 3.64e-4 from the CPU's can pass by it. D3 as registered is NOT claimed on the laptop: it failed there, and the gate prints the score as registered beside the new one.

**Registered:** (a) the software device's worst score stays 0.81 to two digits (its worst case is at the floor); (b) from the numbers printed, the laptop's worst case scores 0.32; its other 71 pictures are not known; (c) every breakage of the pictures that D3 caught is still red by D3 or by the row it was red by; (d) a mean 5e-4 off is red however small the scatter.

**Read (software device; the laptop's read of the changed gate is still to come).** (a) WRONG by one in the last digit: 0.80, since 9.1e-5 is the registered error rounded up; as registered it still prints 0.81. (b) and (d) are held by a row on the score alone. (c) RIGHT for the eight breakages of the pictures run again: white under the lamp 4.95, white on the bounce 9.62, white compensation under the lamp 5.54 and on the bounce 9.18, the default start offset 11.82, the metal 1 percent too dark 6.84, all red by D3, and each score is the same with the floor and without. Two small ones are green with the floor AND without, so the row never saw them: the metal 0.2 percent too dark (1.82) and the kept share 2 percent low (2.21). D2 sees the reflectance to 2e-5 and is the row for such; it reads the probe and not the pictures.
