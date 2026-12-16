# Rainbow3D and triggered-discharge: what we may use, and what a rain scene could re-derive

Reviewed 2026-12-16 from shallow clones of `diluuuu10/Rainbow3D` (last commit 2026-08-22) and `diluuuu10/triggered-discharge` (last commit 2026-08-03). I read `src/core/*.js` and `src/render/phaseTable.js` in full and skimmed the header and function list of `raymarch.wgsl`. I did not run either project.

## 1. The licence decides what we do

Neither repo has a licence file, and GitHub shows none. With no licence all rights are reserved: we may link to the work and learn from it, but we may not copy, vendor or modify the code. `physics/discharge/heidler.mjs` already records the same decision for triggered-discharge. So:

* **Link** to both from `server.html` (done, see section 5).
* **Re-derive** from the published physics below. Nothing in this note is his code, and any module we write is written from the formulas, not from his files.
* **Ask** him for a licence (MIT or Apache would do). If he adds one, section 3's "build from the papers" step shrinks to "vendor with credit".

His repos are `Rainbow3D` (no hosted demo: the Pages URL is 404 and its README gives no demo link; it is run with `npm install && npm run dev` on a WebGPU browser) and `triggered-discharge` (live demo returns 200).

## 2. What Rainbow3D's physics is, module by module

Every piece rests on a published source, which is what makes it re-derivable.

| His module | What it does | Published basis |
|---|---|---|
| `descartes.js` | Ray deviation through a sphere, `D = 2(i-r) + k(pi-2r)`; the rainbow ray is where `dD/db = 0`, i.e. `cos^2 i = (n^2-1)/(k(k+2))` | Descartes 1637; any optics text |
| `fresnel.js` | Air/water reflectance, s and p kept separate; ray weight `(1-R)^2 R^k` | Fresnel equations |
| `airy.js` | `Ai(x)` by Maclaurin series for `|x|<=6`, asymptotic expansions beyond | Abramowitz and Stegun / DLMF 9; Airy 1838 for the rainbow integral |
| `dropsize.js` | Gamma size distribution `r^mu exp(-Lambda r)`; Marshall-Palmer `N(D) = N0 exp(-Lambda D)`, `Lambda = 4.1 R^-0.21` per mm | Marshall and Palmer 1948; gamma form after Ulbrich 1983 |
| `water.js` | Real index from a 4-term Sellmeier fit; absorption from a coarse table | Daimon and Masumura 2007; Pope and Fry 1997; Smith and Baker |
| `sundisc.js` | Convolves the phase function with the sun's 0.53 degree disc (a chord-length kernel) | Geometry; the sun's angular diameter |
| `spectral.js` | Spectrum to XYZ with analytic colour-matching fits, then sRGB and ACES tone map | Wyman, Sloan and Shirley, JCGT 2013; Narkowicz's ACES fit |
| `phaseTable.js` | Builds a `theta x wavelength` table: exact Descartes deposit per ray, Airy near each caustic (`|X|<=5`, faded out by 8), integrated over 31 radii, then convolved with the sun disc | The above, combined |
| `raymarch.wgsl` | Single-scattering march through a rain slab; the scattering angle is constant along a view ray (directional sun), so the table is read once per pixel | Standard single-scattering volume rendering |

His design choices worth noting: extinction is treated as grey (`Q_ext -> 2` for drops much larger than the wavelength); the sky is an analytic Rayleigh-plus-Henyey-Greenstein approximation; only single scattering is modelled; the 31-radius quadrature is deliberate because fewer samples alias into fake supernumerary bows (his comment); absolute luminance is declared arbitrary and only the angular and spectral structure is claimed physical. Those declared limits are fair for a rain scene too.

## 3. What a rain scene could re-derive, in build order

1. **Bow geometry only (an afternoon, no GPU).** From Descartes alone, with a wavelength-dependent index. I checked this by hand with indices 1.3312, 1.3330 and 1.3428 for red, green and violet:

   | | primary (k=1), degrees from antisolar | secondary (k=2) |
   |---|---|---|
   | red | 42.34 | 50.42 |
   | green | 42.08 | 50.89 |
   | violet | 40.67 | 53.43 |

   The primary bow lies at about 40.7 to 42.3 degrees with red outside, and the secondary at about 50.4 to 53.4 with the colours reversed. These are the textbook values, so a gate can pin them. Alexander's dark band is the gap between the two. This alone puts a correctly sized, correctly ordered bow in any scene that has a sun direction and rain in front of it.
2. **A phase table (CPU, once per drop-size change).** Geometric deposit plus Airy near the caustics plus the sun-disc convolution, as in section 2. The Airy function needs the series and the asymptotic forms from DLMF, and the DLMF reference values (Ai(0) = 0.35503, Ai(1) = 0.13529, Ai(-1) = 0.53556) are public and make a good gate. This step is the costly one and the one most worth designing ourselves.
3. **A fullscreen pass in a rain scene.** Read the table at `theta = acos(dot(view, sun))` per pixel, multiplied by rain density along the ray. Our `weather.html` is a 2D canvas widget driven by weather codes, so it would only get an overlay: the 3D rain scenes are where this belongs. I did not open those.
4. **Drop size from the weather feed.** The Marshall-Palmer rate-to-size relation turns a rain rate (mm/h) into the size distribution. Light drizzle gives a narrow distribution with visible supernumerary bows; heavy rain gives a broad one that washes them out. That is a physical link from the data the engine already reads to what the sky does.
5. **Spectral to colour.** Accumulate in wavelength bins and convert at the end, using the published colour-matching fits. Do not use an RGB approximation upstream: his note says the first version doubled the solar spectrum and gave wrong hues, which is the kind of error a gate can catch.

## 4. What this would not give us

* Not exact scattering. Geometric optics plus Airy is an approximation; the exact method is Mie theory, and drops under about 100 micrometres (mist, fog) need it. Fog-bows are outside this model.
* Not multiple scattering, so no bright sky inside the rain.
* Not a source of lightning. The lightning physics is in triggered-discharge, and the bolt itself is a separate and larger piece of work (section 6).

## 5. The links added to `server.html`

Two plain external links, opening in a new tab: the triggered-discharge live demo, and the Rainbow3D repository (it has no hosted demo, so the link is to its source and says so). External links are not registered pages, so they are not filed in `pageSections`.

## 6. Open items

* Ask the author for a licence (this changes section 1).
* If a rain-scene rainbow is wanted: step 1 above is the cheapest and could be a round of its own; a lightning bolt built from the published Laplace, dielectric-breakdown and Heidler/MTLE physics is several rounds, and `physics/discharge/heidler.mjs` is where it starts.
* His other repos are forks of unrelated tools (avenx-js, typeorm, vitest, biome, node, undici, kana-dojo, TypeGPU) and a portfolio page. `TypeGPU` is MIT and a general WebGPU toolkit, but we have our own layer. `fire3d-3` is a volumetric fire (no licence; we already have several fire pages).
