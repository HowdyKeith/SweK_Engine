# Space battleship .glb model swap, with a parts map -- DESIGN NOTE (2026-11-29), written before code

BUILT 2026-11-30 (render/modelRigs.mjs, render/modelRig3d.mjs; render/planeModels*.mjs gained budget, onRevert, afterApply,
spanMin and the panel's suggestions; gates render/modelRigs-selfcheck.mjs, render/modelRig3d-selfcheck.mjs,
tools/ship/spaceBattleshipModels-selfcheck.mjs and rows in render/planeModels*-selfcheck.mjs). Found while building it:
three.js's GLTFLoader SANITIZES node names (removes ".", ":", "/", "[", "]"), so the rig compares names on that key
(modelRigs.nodeKey); and the aircraft span warning is false for a ship (it is off for ships). Keith's real copy was loaded
once on the page (not a gate): 913,297 triangles in about 2 s, the parts map on all three turrets, each turret's yaw equal to
its seat's, the plume on, no warning and no page error. Seen by eye: the fight's drawn turrets and point-defence domes sit
over the model and dominate it (section 3's first choice is Keith's to revisit).

Asked for by Keith on 2026-11-29 (backlog space-battleship-glb-model-swap): let the capital ships (and the fighters) of
space-battleship.html wear a downloaded .glb; the SUGGESTED model is "Space Battleship Yamato 2205" by DJ-CheeF on Sketchfab
(CC-BY-4.0), which people download themselves; its MAIN TURRETS, their BARRELS and its EXHAUST are to move with the fight.
Written from reading space-battleship.html, physics/mechanics/capitalShip.mjs, physics/mechanics/gunSeats.mjs, the aircraft
swap's modules (docs/PLANE-GLB-MODEL-SWAP.md, docs/BOMBER-GLB-MODEL-SWAP.md) and the node tree of Keith's copy of the model
(read once with a read-only inspector of its glTF JSON; the file is NOT in the repository and never will be).

## 1. What was found

- The page draws each capital ship (`makeShip`) from the fight's numbers in the PHYSICS frame (nose +X, up +Z, 48 units long):
  an airframe (body, bow cap, deck, keel, bridge tower and top, mast, the wave-motion ring: `userData.hull`), a drawn turret
  or mount at each of the 13 SEATS whose barrels turn each frame, an engine nacelle and a glow at each of 3 pods (the
  nacelle on `userData.hull`), the wave gun's charge and beam, and the hit spheres. Death turns `userData.hull` HULL_DEAD; a
  shot-out seat part turns its turret PART_DEAD, a dead gunner CREW_DEAD; a dead pod's nacelle PART_DEAD.
- A seat's `state.yaw` and `state.pitch` are measured from its REST direction (gunSeats.dirAt): positive yaw turns about the
  ship's +Z for a fore and an aft turret alike, positive pitch raises toward the seat's up.
- The model: glTF 2, 113 nodes, 65 meshes, 913,297 triangles, 15 materials, 4 textures (about 16 MB of PNG),
  KHR_materials_specular and KHR_materials_emissive_strength, no animations, no skins. Y up, the BOW AT -X, 32.85 long.
  EVERY NODE HAS AN IDENTITY TRANSFORM: no part has a pivot of its own. The parts are separate and named:
  main turrets `NO1-Shock.001_Cube.012_15` (+ `NO1-Shock.001_Cube.001_38`), `NO2-ShockCannon_Cube.012_16` (+ `.002_Cube.002_39`,
  `_Cube.001_40`), `NO3-ShockCannon_Cube.012_17` (+ `_Cube.001_41`), facing fore, fore (raised) and aft; their barrels, three
  each: `Cube.015_Cube.018_0`, `Cube.016_Cube.009_1`, `Cube.017_Cube.010_2` | `Cube.021_Cube.010_3`, `Cube.022_Cube.009_4`,
  `Cube.023_Cube.018_5` | `Cube.024_Cube.018_6`, `Cube.025_Cube.009_7`, `Cube.026_Cube.010_8`; two secondary turrets
  (`Sub-NO1-Shock_Cube.028_19` with its base, `Sub-NO2-Shock_Cube.028_20`) and their barrels (`Cylinder.004`-`.009`); the
  bridge (`BridgeBody.*`); the main engine nozzle `YAMATO-Base.041_Mesh.006_44` at the stern; the hull (`YAMATO-Base.*`).
- THE MODEL'S TURRETS ARE NOT WHERE THE FIGHT'S ARE: scaled to 48, its main turrets sit about 10 units nearer amidships than
  the fight's (+16, +9.5, -14), whose layout capitalShip.mjs says is invented.

## 2. The design

1. **The aircraft modules carry it.** The ship is in the physics frame, so render/planeModels3d.mjs dresses it as the bomber
   is dressed: `cls` "ship" (and "fighter" for the fighters), the kind its drawn AIRFRAME box measured once before any model,
   and `hide` the airframe only. The drawn turrets and mounts, the nacelles and glows, the wave gun's charge and beam and the
   hit spheres STAY, drawn over the model, and go on working: the drawn turrets mark where the fight's shells really leave.
2. **A capital-ship triangle budget, with its reason.** The sub budget (ok 150,000; refuse over 500,000) was set for a tank of
   ten boats and would refuse this model. A page that draws one or two capital ships gets its own: ok up to 1,000,000, a
   warning to 2,000,000, refused over that. The second ship's clone SHARES the first's geometry and textures (three.js clone),
   so the memory is paid once. render/planeModels3d.mjs takes the budget as an option; nothing else's budget changes.
3. **A parts map (a "rig") per model, matched by node names.** `render/modelRigs.mjs` holds the rigs as data: the model they
   are for (title, source page, author, licence, the credit line to show), the node names that must ALL be present for the rig
   to apply, and the parts: each main turret's seat id (main-a, main-b, main-c in the order of the fight's turrets, fore to
   aft), its body nodes and its barrel nodes; the exhaust nodes. A model that matches no rig is drawn RIGID and the picker
   says so. The rig carries no model content.
4. **Pivots made at load** (`render/modelRig3d.mjs`): for each turret, a YAW pivot in the ship's frame at the centre of its
   body's box (x, y) on the box's floor (z), and a PITCH pivot under it at its barrels' TRUNNION (the barrels' box end nearest
   the turret, at their centre height); the nodes are moved under the pivots with `attach` (nothing moves on screen). Each
   frame: yaw pivot about +Z by the seat's yaw; pitch pivot about rest x up by the seat's pitch (the seat's rest and up come
   from the fight). A seat part shot out turns that turret's model PART_DEAD, a dead gunner CREW_DEAD, as the drawn ones.
5. **The exhaust**: an additive plume at the nozzle's rear face pointing -X, its length by the thrust asked (c.last.thrust
   over thrustMax) times the share of pods running, hidden when the ship is not flying or not thrusting.
6. **Revert** undoes the rig first (the nodes back under the model, the pivots and the plume removed): planeModels3d gains an
   `onRevert` list on its record and the host an `afterApply` hook (the page applies the rig there).
7. **The suggested model**: the picker shows the suggestion (title, author, licence, a link to its Sketchfab page, the credit
   line) and a button that fills the form's name, author, licence and source; the user downloads the file and picks it.
   The model's own colours are the default on this page (it is textured).
8. **The modules load without blocking** (the dogfight lesson).

## 3. Choices that are Keith's (defaults taken)

- The fight's numbers do not move to the model's turrets (a later round could); the drawn turrets stay as the true muzzles.
- The secondary turrets are RIGID this round (no seat drives them in the fight).
- The suggestion is a link and a credit, never a bundled file: the franchise's design is not the model author's to licence.

## 4. Gate plan (registered here, before code)

- `render/modelRigs-selfcheck.mjs` (pure): every rig is well formed (its seats are capitalShip seats, every part node is in
  its required list, the credit line names the author, the licence and the source); matching needs ALL the required names
  (one missing: no rig); the capital budget's levels and that the sub budget is unchanged.
- `render/modelRig3d-selfcheck.mjs` (three.js in node, a synthetic model carrying the Yamato rig's node names at its parts'
  places): the rig applies; nothing moves on screen when it does; a yaw turns a turret about its own centre (the centre
  stays, the barrels' tip moves the right way, fore and aft), a pitch raises the barrels about the trunnion; the dead and
  crew materials reach the model's turret; the plume grows with thrust and running pods and hides when not thrusting; undo
  puts every node back and removes the pivots and the plume; a model missing one name gets no rig.
- render/planeModels3d-selfcheck.mjs rows: the `budget` option; `onRevert` runs before the wrap goes; `afterApply` runs once
  per apply.
- `tools/ship/spaceBattleshipModels-selfcheck.mjs` (a real browser): nothing assigned = all drawn; the picker shows the
  suggestion and its button fills the form; a synthetic rigged .glb on "ship" dresses both capital ships with the airframe
  hidden and the drawn turrets, nacelles, charge and spheres still there; the model's turrets turn with their seats over a
  fight and the plume shows while thrusting; a shot-out turret goes PART_DEAD on the model; an unrigged model is rigid and
  said so; Clear restores the drawn ships; the page's existing gate stays green.
- Every new row sabotaged and logged in its gate's header.

## 5. Not graded, said plainly

How the real model looks and whether its turrets turn about the right points: that is checked by eye once, on Keith's copy,
and reported (a screenshot), not gated, because the file is not in the repository.

## 6. ADDENDUM (2026-11-30, registered before code): the model's turrets ARE the turrets

Keith, on seeing the drawn turrets over the model: the model's turrets turn in place (as built), the drawn main turrets go
when a parts map drives them, and SHOTS FIRED APPEAR ON THE MODEL'S GUNS -- while the fight's rounds still go where the fight
sends them (its turret layout and every number unchanged). If the result still looks off, moving the fight's layout is its
own round.

1. **The drawn main turrets are hidden** for every seat the parts map drives (main-a, main-b, main-c on the suggested model),
   and shown again when the model comes off; the point-defence mounts stay (the model has no parts for them).
2. **The model's muzzles.** render/modelRig3d.mjs records each turret's barrels' FAR end (along the seat's rest direction, at
   the barrels' centre height) under its pitch pivot, and answers `muzzle(seat)` in the ship's frame as the turret turns.
3. **Shot origins** (`render/shotOrigins.mjs`, pure). A round carries no seat id and is copied every tick, so it is known
   by what does not change in space: its owner, its birth time (t - age) and its velocity (no gravity: constant). Its birth
   point is pos - vel x age. A main round of a rigged ship (damage over 30, as the page already tells main from point
   defence) is given, the first time it is seen, the seat whose fight mount is nearest its birth point (within 12 units), and
   an offset = that seat's model muzzle minus the birth point. It is DRAWN at pos + offset x max(0, 1 - age / 0.6 s): it
   leaves the model's barrel and merges into its true path within 0.6 s; the hit, the flash and every number are the fight's.
   Keys of rounds no longer in flight are dropped.
4. Gate rows: shotOrigins (the key is stable across a tick's copy; the birth point; the nearest seat and the 12-unit limit;
   the fade from the muzzle to the true path; pruning); modelRig3d (the muzzle is the barrels' far end and turns with the
   turret); the page (the drawn main turrets hidden while rigged and back after Clear; a main round's tracer starts at the
   model's muzzle and is on its true path after 0.6 s; point-defence rounds untouched; THE FIGHT IS THE SAME FIGHT with the
   model on as off, to the bit in its tally).

BUILT 2026-11-30 (section 6): render/shotOrigins.mjs, modelRig3d muzzle(), the page's hidden drawn main turrets and moved
tracer starts; gates render/shotOrigins-selfcheck.mjs and rows in render/modelRig3d-selfcheck.mjs and
tools/ship/spaceBattleshipModels-selfcheck.mjs (the fight the same to the bit with the model on as off). On Keith's real copy
the fight's mounts sit 6.4 to 8.9 units from the model's muzzles (main-c, main-b, main-a) in the ship's frame; a main tracer starts at the model's barrel
and is on its true path 0.6 s later. Whether that still looks off in play is Keith's to judge; moving the fight's layout to the
model's would be its own round.

## 7. ADDENDUM (2026-11-30, registered before code): a KNOWN download, recognised and used

Keith: the model's page has offered the same file, `space_battleship_yamato_2205.glb`, for more than five years, so SweK can
recognise it when the user downloads it and put it in the model library -- when the user's peer is set to watch Downloads
(ai-bridge/assetIngest.js, `watchDownloads`, opt-in and off by default).

1. **The watcher knows the file.** assetIngest gains KNOWN FILES, checked BEFORE the name templates (a user's saved templates
   replace the defaults wholesale, so a known file must not depend on them): an exact, case-insensitive file name and its
   folder. `space_battleship_yamato_2205.glb` goes to `Spaceships/`. Nothing else about the watcher changes: it still runs only
   when the user turned it on, still moves or copies as the user set it, and never fetches anything.
2. **The rig knows its file.** render/modelRigs.mjs's rig carries `file` and `folder`; `findKnown(assets)` answers the rig and
   the library url of the first asset whose name is the rig's file.
3. **The page uses it.** When the space page's model modules are up and the capital-ship class AND default are unassigned,
   it asks the bridge for the library (`/assets/list?loose=1`); if the known file is there it assigns it to the capital ships
   with the rig's facing and the model's facts (name, author, licence, source), and the picker says it was found in the
   library. If the user Clears that assignment, the page remembers (`swek.spaceModels.autoDeclined`) and does not assign it
   again. No library (a static server, or no bridge), or no file: nothing happens and the drawn ship is drawn.
4. **What this is not**: not a shipped default. The file is never in the repository or a release (tools/ship/
   deliveredAssets-selfcheck.mjs's lesson: a model that arrives by the Downloads route "quietly succeeds on the developer's
   machine and quietly fails everywhere else"); the page degrades to the drawn ship, said in its note.
5. Gate rows: `tools/ship/knownModels-selfcheck.mjs` (assetIngest required in node: the known file sorts to Spaceships/ even
   with a user's own templates and in any letter case; a real import from a temporary Downloads folder into a temporary
   library lands it there; the rig's file and folder are assetIngest's; findKnown); the page (a library list holding the file
   assigns it, rigged, and says so; an assigned class is not overridden; after Clear it is not assigned again; an empty or
   absent library does nothing).

BUILT 2026-11-30 (section 7), WITH ONE CHANGE TO 7.3: asking the library at every boot put a failed request (404) into every
page load on a server without the bridge, and tools/ship/battleshipPage-selfcheck.mjs went red on it (it allows exactly one
404, its own on purpose; it was not widened; render/subModelsPanel.mjs had made the same choice earlier). So the page asks the
library when the user OPENS the model picker (once a page), and at boot only where this machine's library has answered before
(`swek.library.seen`, set on a good answer). On a peer that watches Downloads: the first opening of the picker finds the file
and assigns it; every boot after that checks by itself. Gates: tools/ship/knownModels-selfcheck.mjs and section 1b and 8 of
tools/ship/spaceBattleshipModels-selfcheck.mjs.
