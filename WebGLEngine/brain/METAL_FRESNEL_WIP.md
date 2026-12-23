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
