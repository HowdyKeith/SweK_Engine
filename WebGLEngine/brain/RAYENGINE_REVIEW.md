# RayEngine (juggrnaute) -- what we could use

Asked 2026-12-19: "what about github juggrnaute / rayengine". Repo: `github.com/juggrnaute/rayengine` (cloned shallow, 936 tracked files).

## What it is

A free path-traced game engine, Windows 10/11 x64 only, C++ on NVIDIA's Donut framework and D3D12. It needs a GPU with hardware
ray tracing AND a driver with Shader Model 6.10 (LinAlg for its own denoiser, shader execution reordering, opacity micromaps).
Its README says NVIDIA's regular drivers lack that so far. Editor, player, DLSS plugin, Jolt physics, Recast navigation, flecs.
Its sky, clouds, water, particles, weather and terrain are all lit by the same traced light.

## Can we run or integrate it? No.

Our engine is three.js in a browser. RayEngine is a native D3D12 ray tracer. Our rig's GTX 1080 has neither hardware ray tracing
nor SM 6.10. Nothing here is a drop-in, and nothing was built or run by us.

## Licence -- read before lifting anything

- `LICENSE` is Apache-2.0 and `NOTICE` says "Copyright 2026 Tyler Ray". Apache-2.0 lets us port with the licence text and notices kept.
- BUT `THIRD_PARTY.md` says "RayEngine's own code has no license yet (the choice is pending)". The two files disagree inside the
  repo. Until the author settles it, treat the code as link and idea only, and ask. (Same standing item as outside-authors-licence-ask.)
- Its denoiser network `raydenoiser.rdnn` was trained from Intel Open Image Denoise weights (Apache-2.0, noted in NOTICE).
- Bundled third-party code (Donut, Jolt, flecs, ufbx, imgui, ...) keeps its own licences; we would not take those from here anyway.

## What is worth reading (idea lift, no code taken)

The repo is a well-documented source of published-method write-ups, many under `docs/decisions/` and `docs/research/`:
- `shaders/Atmosphere.h`: sky after Hillaire 2020 (Rayleigh, Mie, ozone; 6360 km planet, 100 km shell). It says it is its own implementation of the published method. We can implement from the paper ourselves.
- `docs/decisions/0015-wet-ground.md`: darken the diffuse colour up to 0.45 when soaked (Lekner and Dorf 1988), and a water film no rougher than 0.08. Directly useful for a rain scene: wet ground that darkens and goes glossy, then dries over about 20 s. Rederivable in our own materials.
- `0016-volumetric-clouds-shader.md`: clouds as a density slab (default 2,500 m thick, extinction 0.05), reference traced first, then a cloud panorama.
- `shaders/water/`: ocean spectrum, foam, caustics, ripples, glitter; swash run-up solver. Names only; not read.
- `docs/path-tracing.md`: an explainer on jitter, denoising and why paths beat stored light. Teaching text, not code.

This lines up with the open rain-scene backlog (`rain-scene-*`). Wet ground is the one new idea we did not already have.

## What was and was not read

Read: README top, LICENSE head, NOTICE, THIRD_PARTY head, folder lists, the first lines of Atmosphere.h and decisions 0015 and 0016.
NOT read: the shaders themselves, the research notes, the tests, the denoiser. Nothing built or run.

## Backlog

`tools/ship/nextRounds.mjs`: `rayengine-licence-ask`, `rain-scene-wet-ground-from-rayengine`.
