# smartcore-monsoon (samg-coder): read 2026-12-16

Repo `samg-coder/smartcore-monsoon`, last commit 2026-12-11, **MIT** (LICENSE: "Copyright (c) 2026 SamG-Coder"; three.js and its addons under their own MIT licence in `vendor/three/LICENSE`). Live demo `https://samg-coder.github.io/smartcore-monsoon/` returns 200 and needs WebGPU on a desktop GPU. A shallow clone, read, not run. **What I read:** the README, the file list and sizes, the head of `smartcore/world/MeadowMap.js`, `smartcore/sky/clouds/CloudSettings.js` and `smartcore/sky/shaders/weather.comp.wgsl`. **What I did not read:** `Drainage.js` (678 lines, the stream), the water and cloud shaders in depth, the grass renderer.

## What it is

A wet meadow in the monsoon: a stream in spate, silt-brown and rippled, under a low grey overcast sky. It is the second scene of his `smartcore-webgpu` (the land made from a seed), built on the same code and on three.js's WebGPU renderer. Land, water, grass and sky are generated, not stored meshes or textures.

## What is in it that a rain scene would want

* **Overcast sky** (`overcast`): no clear gap, with thin places that glow; the underside is lit by what comes down through the cloud above, hangs in pouches, and the air under it is lit by grey light so that far hills and cloud go grey with distance. The cloud state is driven by a top-down weather map redrawn every frame by a compute shader (`weather.comp.wgsl`), with coverage (0 clear, 1 solid) and a type (0 thin sheet, 1 tall cumulus), so the sky evolves.
* **A stream that runs:** the water surface falls along its course and the shader derives flow direction and speed from the fall; some ripples go with the water and some stand; roughly every 47 m (`ShallowsEvery`, in `MeadowMap.js`) it runs quick over shallows, rougher and streaked with white; clarity and colour are settings (silt hides a hand's depth); it mirrors the cloud.
* **A camera step:** more light let through to the ground and more vivid colour, "as a phone's camera makes a dull day" (`vivid=0` turns it off).

## What it does not have

* **No falling rain.** Searching its `smartcore/` code and `index.html` for rain drops, splashes, rainfall or precipitation found nothing but a yearly-rainfall number in `Biome.js`. The rain is the sky and the swollen stream. It is a wet-meadow backdrop, not a rain effect.
* **No trees in the repo.** They are Quixel Megascans plants from Fab under the Fab Standard License, loaded from the first site's folder, and are not covered by the MIT licence. Do not take them.

## Integration options, cheapest first

1. **Link the live demo** (done, `server.html`, 2026-12-16).
2. **Run it as its own page.** Its `vendor/three` is a self-contained three.js **r188dev** WebGPU build (`three.webgpu.js`, 1.38 MB, `three.core.js`, 1.49 MB), so it needs no match with our vendored r186 / r185 builds. Serve the folder from a static server (the README says any static server). Needs a WebGPU browser; it will not run in SwiftShader on this box without checking.
3. **Port pieces.** The overcast cloud and the flow-driven water would have to be re-expressed against our three r186 TSL/WGSL path. That is not known to work and is the reason the backlog entry `rain-scene-monsoon-sky-and-stream` is marked UPSTREAM.

## Backlog

`tools/ship/nextRounds.mjs` entry `rain-scene-monsoon-sky-and-stream` (and the seven other pick-up items from this review: cloud-lab sky, rainbow geometry, lightning from published physics, TreeGen GLB trees, an outcome contract, the licence ask, the unread tail of the two profiles).
