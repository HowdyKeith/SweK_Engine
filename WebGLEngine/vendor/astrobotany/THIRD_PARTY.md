# Third-party code and data

## ProcThreeTree

Parts of AstrobotanyJS are derived from ProcThreeTree (https://github.com/SamG-Coder/ProcThreeTree), under the MIT licence below:

- `src/kin/tree.js`: the limb centre line and radius taper, the crown loop (trunk, main limbs, forks, shoots) and its per-species habits (palms, fan palms, tree ferns, araucarias, rosettes, forked aloes, mangrove stilts, banyan props, coastal cypress).
- `src/kin/species.js`: the hundred hand-tuned species: their recipe numbers, the special cases of its growth code written down as data, and their names, regions and habitats from its catalogue.
- `src/kin/bark.js`: its bark types, trunk flare and buttresses.
- `src/kin/build.js`: its leaf shapes and how leaves sit round a shoot.
- `src/core/cards.js`: the ideas of picture cards for fronds, flowers and whole branches, of fitting a card to its outline in strips, and of inner shade; the rounded normals follow its `src/leaf-rounding.js`.
- `src/parts/kin-leaves.js`: the simple, toothed and lobed leaf outlines.
- `src/leaf/outline.js`, `src/leaf/blade.js`: the idea of its leaf designer, separate choices for outline, edge, tip and veins, and some of its names for them. The shapes and the mesh are written anew.
- `src/ground/roots.js`: how a root leaves the foot of a plant, knuckled and half sunk, one long and one short (after its surface roots).
- `src/parts/geology-kit.js`: the table noise, the beds and joints that run level through a stone, and crystal habits as sets of face normals and distances, cut into facets (`src/rocks/field.js`, `src/rocks/formations.js`, `src/rocks/minerals/crystal.js`).
- `src/parts/geology-crystal.js`, `src/parts/geology-geode.js` and `src/parts/geology-ore.js`: how crystals crowd on a host, the layers of a broken geode and the branching of native metal (`src/rocks/minerals/geometry.js`).
- `src/parts/geology-rock.js`: level beds, the arch and the drip columns (`src/rocks/formations.js`), rewritten as distance fields.
- `src/twins/table.js`: the names, botanical names, sizes, forms, colours and traits of 2,126 plants, boiled down from its catalogues by `tools/earth-table.mjs`.
- `src/saw.js`, `src/parts/cut-wood.js`: the saw's options (height, angle, regrowth), and growth rings that centre on an off-centre pith yet follow the outline, with uneven years.
- `src/pipeline/forest-colliders.js`: the query for nearby capsules over instanced trees.
- `plugins/spawn/mod/library.js`, `grower.js`, `worker.js`, `trunks.js`, `trunk.js`, `tree.js`: the menu, the worker, the posts in trunks and the frame of the material of our mod for Spawn, from its `plugins/spawn/mod`. `plugins/spawn/generator.js` and `tools/spawn.mjs` follow its `plugins/spawn/generator.js` and `scripts/spawn.js`.

```
MIT License

Copyright (c) 2026 SamG-Coder and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Onyro Tools

Five families are derived from Onyro Tools (https://github.com/Onyro/onyro-tools) by Anthony Kyriazis, who sent it to us, under the MIT licence below. The generators were rewritten for our mesh, genes and movement; none of its images, fonts, logo or other vendored files are included.

His pieces also inspired a few families in `src/families/groundcover.js`, which are our own code.

- `src/families/onyro.js`: Heartcages, Surgespires, Lacecrowns, Ruffmasts and Mazevaults.
- `src/parts/onyro-cage.js`: the caged trunk, from `hybrid/reef-lattice.js` (Tideglass).
- `src/parts/onyro-crowns.js`: the oral discs and sail crowns, from `hybrid/oral-disc.js` and `hybrid/tideglass.js`.
- `src/parts/onyro-wave.js`: the wave of pleated folds, from `alien-sheets/spire.js` and `alien-sheets/blocks.js` (Wave spire).
- `src/parts/onyro-lace.js`: the braided trunk and the net, from `components/lbundle.js` and `components/dendrite-cards.js` (Coral tree).
- `src/parts/onyro-studio.js`: fluted stems, ruffled fins, the folded crown and its polyps, from `coral-studio/geometry.js` (Coral Studio).

```
The MIT License

Copyright (c) 2026 Onyro (Anthony Kyriazis)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

## Ravine

Ideas and formulas from Ravine (https://github.com/diffusionstudio/procedural-webgpu-vegitation) by Diffusion Studio Inc., under the MIT licence below. Theirs is Rust and WGSL; ours is written anew in plain JS and three.js.

- `src/gorge/plan.js`: open joints through level beds (`src/joints.rs`) and the plan of a winding channel with a bank on one side (`src/geology.rs`).
- `src/gorge/rock.js`: moss cushions whose crowns merge at the foot (`src/cushion.rs`) and wet streaks down the walls (`src/seepage.rs`).
- `src/gorge/moss.js`, `src/three/moss.js`: shoots rooted on the surface, longer where the rock is steep (`shaders/moss.wgsl`).
- `src/gorge/gusts.js`, `src/three/gust-dials.js`: wave packets that travel down the valley with eddies shearing off them (`shaders/gusts.wgsl`).
- `src/gorge/light.js`: bounce light kept in a coarse grid (`shaders/irradiance.wgsl`), worked out another way.
- `src/gorge/fall.js`: a sheet in free fall that tears as it speeds up (`src/hydraulics.rs`, `shaders/sheet.wgsl`).
- `src/gorge/place.js`: planting by communities: ledges, pockets, runners, hanging roots, floor (`src/flora/*.rs`).
- `src/three/gorge.js`: leaves that ride the river (`src/drift.rs`).

```
MIT License

Copyright (c) 2026 DIffusion Studio Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## GroundsJS

`src/ground/press.js` is adapted from GroundsJS (https://github.com/maxliebscher/GroundsJS), Copyright 2026 Max Liebscher, under the Apache License, Version 2.0 ([its text](src/ground/LICENSE-APACHE-2.0.txt)). It follows `src/reactive/field.js`, `stamp.js`, `terrain.js` and `history.js`: the hash and noise, the sole and its tread, broken edges, the rim raised from the volume pressed down, the slide of steep sides, the grid that wraps as a ring, and pages that keep what left it. The file was changed: its head says what is new. None of its shaders, textures, films or pictures are used. Its NOTICE:

```
GroundsJS
Copyright 2026 Max Liebscher
https://github.com/maxliebscher/GroundsJS

This product includes GroundsJS by Max Liebscher.

The launch example includes Inter Tight.
Copyright 2022 The Inter Project Authors (https://github.com/rsms/inter-tight)
SIL Open Font License, Version 1.1 (examples/launch/type/OFL.txt).
The npm package does not include the font.
```
