# Dogfight .glb model swap -- DESIGN NOTE (2026-11-29), written before code; BUILT the same day (render/planeModelsCore.mjs, render/planeModels3d.mjs, render/planeModelsPanel.mjs; gates render/planeModelsCore-selfcheck.mjs, render/planeModels3d-selfcheck.mjs, tools/ship/dogfightModels-selfcheck.mjs); a real downloaded aircraft is the one thing not checked. Found while wiring it: a top-level await in dogfight.html delays the page's load-time hook (window.__dogfight) behind its load event, so the model modules load without blocking.

Asked for by Keith on 2026-11-29 (backlog dogfight-glb-model-swap): let the aircraft of dogfight.html wear a downloaded .glb,
after the battleship3d swap (docs/SHIP-GLB-MODEL-SWAP.md). Written from reading dogfight.html, render/subModelsCore.mjs and
render/shipModels3d.mjs. "Found" means read in the code; "unchecked" means not run.

## 1. What the page does today (found)

- Two aircraft, A (teal 0x2fd6b0) and B (orange 0xf6a623), of one of two kinds chosen by the aircraft box: the TRAINER
  (`makeAircraft`) or the JET (`makeJet`, drawn at JET_VISUAL_SCALE = 3 on the group). Both are built in the PHYSICS frame:
  nose +X, up +Z, left +Y. The hit spheres and the physics never see the mesh.
- The drawn hulls' boxes (measured with three.js on the page's own geometry, the group unscaled):
  trainer x -4.85..4.2, y -5.3..5.3, z -0.8..1.65 (9.05 long, the prop disc not counted);
  jet x -5.4952..6.2, y -3.9012..3.9012, z -0.75..2.3839 (11.6952 long).
- Damage is drawn ONCE, at death: `syncScene` sets every mesh in `group.userData.hull` to HULL_DEAD. There is no per-part
  damage, so the ship swap's cut is not needed.
- The windows: the pilot's and the gunner's views hide the craft's own group, so a model hides with it.
- `clearFight` removes the groups and disposes their children's geometry.

## 2. The design

1. **The procedural aircraft stays, hidden** (as the sub and ship swaps): every procedural child of the group, the prop
   disc too, is hidden and kept; a `planeModel` group is added. A revert shows them again.
2. **Frame.** The picker's facing and up axis mean what they mean for the sub and the ship (yaw 0: the nose along the model's
   own +X once its up axis is +Y). The plane module then turns the Y-up frame into the physics' Z-up frame with a proper
   rotation (+90 degrees about X: y -> z, z -> -y), so the nose stays +X and the left wing is +Y.
3. **Fit.** By LENGTH ALONG THE NOSE (x), not the longer horizontal side: an aircraft's span is often longer than its
   length, which the sub's fitScale would read as a wrong facing. The model's x extent becomes the drawn hull's length for
   its kind (9.05 or 11.6952), and its box centre goes to the drawn hull's box centre. The jet's group scale of 3 applies to
   the model too, as a child. Warnings: the model is taller than it is long (up axis?), or its span is under a fifth of its
   length (facing?).
4. **The sides.** Both sides wear the same model per kind. Its colours move 30 percent toward the side's colour (teal A,
   orange B) so the two can be told apart; a box keeps the model's own colours. Materials are cloned per aircraft.
5. **Death.** The model's meshes are appended to `group.userData.hull`, so the page's own death code turns them HULL_DEAD
   with no change to it; a model dressed after the death (a late load) starts dark (the page marks `userData.dead`).
6. **Store.** Classes `trainer`, `jet` and `default`, key `swek.planeModels.v1`, the ship store's rules (url, facing, up,
   name, author, REQUIRED licence, source). The store takes its class list as an option so the bomber round can reuse it.
7. **Loading** through the sub swap's defaultLoad (Draco works). A loaded model dresses a new fight's aircraft at once; a
   failed load leaves them drawn; `clearFight` releases a model (its cloned materials disposed) before it disposes the rest.
8. **The page**: a "model (.glb)" panel in the top bar, collapsed; Assign and Clear re-dress the aircraft in the air now.

## 3. Choices that are Keith's (defaults taken)

- One model per kind for both sides, tinted toward the side's colour (30 percent); "own colours" is a box.
- No moving parts: a model's propeller, flaps and rudder do not move (the procedural ones never did; the prop disc is hidden).

## 4. Gate plan (registered here, before code)

- `render/planeModelsCore-selfcheck.mjs` (pure): the classes and store refusals (and a store over another class list); the
  plane orientation is the sub's then +90 about X (nose +X, up +Z, left +Y, a proper rotation, for every up and facing); the
  fit by x length to each kind's drawn length with the centre on the drawn hull's centre; the two warnings; the tint toward
  a side colour (0 keeps, 1 is the colour).
- `render/planeModels3d-selfcheck.mjs` (three.js in node): on a stand-in group (hull meshes and a prop): every procedural
  child hidden and kept; the model's box is the drawn length and centred where the hull was; materials cloned per aircraft,
  tinted toward the side and not with own colours; the meshes appended to userData.hull and taken back out on revert; a
  dead group dresses dark; revert restores everything and disposes; a refused model leaves the group untouched; the host
  (one load per url, at once when loaded, a failed load retries, a stale load or a group out of the scene dropped).
- `tools/ship/dogfightModels-selfcheck.mjs` (a real browser): the page's drawn hulls measure what the core says; nothing
  assigned = both drawn; a trainer model through the form dresses both, tinted apart; the jet keeps its scale of 3 and wears
  its own model; a kill turns the model HULL_DEAD; a new fight is dressed at once; a pilot window hides the model with its
  craft; a bad url leaves them drawn and says so; Clear restores the drawn aircraft. tools/ship/dogfightPage-selfcheck.mjs
  stays green (nothing assigned is the page as it was).
- Every new row sabotaged and logged in its gate's header.

## 5. Not graded, said plainly

How a real downloaded aircraft looks; that needs a file from Keith. The synthetic model proves the plumbing.
