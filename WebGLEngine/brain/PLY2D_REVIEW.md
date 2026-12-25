# ply2d (danielwh2) and sprite stacking -- can the engine use or implement it

Asked 2026-12-18: "would we be able to use or implement sprite stacking in the SweK Engine?" with `github.com/danielwh2/ply2d`.

## The technique

A sprite stack is a model cut into horizontal slices. Each slice is a flat image. Drawing the slices one above the other,
each moved up a pixel or two, and rotating every slice by the same angle, gives a model that turns in a 2D view. It is a
voxel model drawn slice by slice.

## The repo

- Licence: MIT, "Copyright (c) 2026 Daniel White" (LICENSE read). Zero runtime dependencies, strict TypeScript, about 260 KB of
  source in `src/`, a single commit in the shallow clone.
- It draws on a plain 2D canvas with a CPU depth-buffered rasteriser: no WebGL, no shaders. It loads `.glb`, `.obj`, `.vox`,
  `.aseprite`, four-view carving and PNG slice strips, and has a CLI (`ply2d convert`), a scene and camera module, depth-sorted
  FX, 2-bone and 3-bone IK with a gait controller, a React component, and Godot, Phaser and Unity adapters.
- Its own README says to use a 3D engine instead for perspective cameras, fullscreen 1080p fill rate, or PBR and shadow maps.
  Its benchmark figures (Apple M4 Pro, Chromium) are its own. We have run none of it.

## Can we use it? Yes, two ways, and they are different jobs

1. **Lift or vendor ply2d (idea: pixel-art 2.5D inside the engine).** MIT allows `vendor/ply2d/` with the LICENSE. It is plain
   ESM and would sit beside our three.js scenes as a separate 2D layer: a pixel-art minimap, an inspector thumbnail, a retro
   view of a vessel or avatar, a top-down 2.5D demo page. Our `ui/assetVoxelizer.js` and `editor/` voxel picking already deal
   in voxels, so `.vox` import would meet existing tools. It does NOT draw into a three.js scene.
2. **Implement the stack natively in three.js (idea: stacked alpha-tested planes).** Each slice becomes one quad in an
   `InstancedMesh` (or one geometry with N layers), alpha-tested, each layer offset up by one voxel; yaw the whole group. It
   is a few dozen lines and runs on our r186 WebGL2 and WebGPU paths. Cost is N layers of overdraw per object, so it suits
   dozens of props, not thousands. Unmeasured by us.
3. **Cached turntable sprites as far-away impostors (idea lift, the more useful one).** ply2d's `createTurntableCache` renders
   a model once at 72 angles and then draws only the sprite. Applied to our fleets (fish schools, fly swarms, sub fleets,
   crowds), a 3D model beyond some distance could be swapped for its cached angle sprite. That is a known impostor method, not
   specific to this repo; the repo is a worked example with a code path we could read.

## What we should not claim

Sprite stacking is fake 3D: fixed pitch, no perspective camera, lighting baked into the cache. It does not replace our
physics scenes (rain, subs, fly) and nothing in the physics work needs it. It is a presentation and level-of-detail tool.

## What was and was not read

Read: README in full, the LICENSE, the file list and source sizes. NOT read: the rasteriser, cache or importer source, the
tests. Nothing was built, installed or run. The npm package, the gallery site (`sprite-stacking.dev`) and the `examples/`
pages were not opened.

## Backlog

`tools/ship/nextRounds.mjs`: `ply2d-vendor-and-view`, `sprite-stack-threejs-native`, `turntable-impostors-for-fleets`.
