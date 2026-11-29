# Bomber .glb model swap -- DESIGN NOTE (2026-11-29), written before code; BUILT the same day (bomber.html over render/planeModels*.mjs; gate tools/ship/bomberModels-selfcheck.mjs). One change to the plan: the host takes `cls` (the store class) beside `kind`, because on this page the kind is a measured box. A real bomber model is the one thing not checked.

Asked for by Keith on 2026-11-29 (backlog bomber-glb-model-swap): let the bomber and the fighters of bomber.html wear a
downloaded .glb, after the dogfight swap (docs/PLANE-GLB-MODEL-SWAP.md), whose modules this round reuses. Written from reading
bomber.html, render/planeModelsCore.mjs and render/planeModels3d.mjs. "Found" means read in the code.

## 1. What the page does today (found)

- The FIGHTERS (`makeFighter`) are the dogfight trainer's geometry exactly, each in its own colour (FIGHTER_COLORS), in the
  physics frame (nose +X, up +Z), with `userData.hull` and a prop disc that is not on it.
- The BOMBER (`makeBomber`) is drawn from the fight's own numbers (its hit spheres, scaled by k): fuselage segments, a nose
  cap, the wing, the tailplane and the fin (all on `userData.hull`); a NACELLE and a DISC at each engine (the nacelle is on
  `userData.hull` too); a dome and a pair of barrels at each SEAT (`userData.turrets`); the hit spheres (`userData.spheres`,
  shown on request).
- THE PAGE ANIMATES AND SHOWS DAMAGE ON PARTS: each frame the barrels turn to where their seat points, a nacelle turns
  ENGINE_DEAD when its engine is out and its disc stops, and at death every `userData.hull` mesh turns HULL_DEAD.

## 2. The design

1. **The fighters** wear a model exactly as the dogfight's aircraft do (render/planeModels3d.mjs: every child hidden, the
   model's meshes appended to `userData.hull`, tinted toward the fighter's own colour).
2. **The bomber keeps its working parts.** Only the AIRFRAME is hidden: the fuselage segments, the nose cap, the wing, the
   tailplane and the fin. The turrets (they show where each gunner aims), the engine nacelles and discs (they show which
   engines are out) and the hit spheres stay, drawn over the model, and the page goes on animating them unchanged. This is
   said on the page: a model's own turrets and engines are rigid and may sit beside the drawn ones.
3. **That needs one option in render/planeModels3d.mjs**: `hide` (the children to hide; default all of them, as now).
4. **Fit to the drawn box.** The bomber's size depends on the fight's scale k, so neither kind's box is a constant here: the
   page measures each aircraft's drawn box ONCE, before any model is on it (`userData.hull`, point by point in the group's
   frame: a new `hullBoxOf` in render/planeModels3d.mjs), and passes it as the kind (render/planeModelsCore.mjs fitPlane
   already takes a box).
5. **Store.** render/planeModelsCore.mjs's store over the classes `bomber` and `fighter` (and default) under its own key
   `swek.bomberModels.v1`: the bomber page's models are not the dogfight's.
6. **Loading** without a top-level await (the dogfight lesson); a loaded model dresses a new fight at once; `clearFight`
   releases each model before it disposes the rest.

## 3. Choices that are Keith's (defaults taken)

- The drawn turrets, nacelles and discs stay on over a bomber model (they carry the game's information).
- Every fighter wears the same model, tinted toward its own colour; "own colours" is a box.

## 4. Gate plan (registered here, before code)

- render/planeModels3d-selfcheck.mjs gains rows: `hide` hides exactly the listed children and revert shows exactly those;
  `hullBoxOf` is the group-frame box point by point (a turned group measures the same as an unturned one).
- `tools/ship/bomberModels-selfcheck.mjs` (a real browser): nothing assigned = all drawn; a fighter model through the form
  dresses every fighter, each tinted toward its own colour, fitted to the drawn fighter (9.05); a DRACO bomber model dresses
  the bomber with the airframe hidden and the turrets, nacelles and discs still shown, fitted to the bomber's drawn length;
  the turrets still turn; an engine shot out still goes ENGINE_DEAD over the model; the hit spheres still show on request;
  a destroyed fighter's model is HULL_DEAD; a new fight is dressed at once and the old models released; a bad url leaves the
  aircraft drawn; Clear restores them. tools/ship/bomberPage-selfcheck.mjs stays green.
- Every new row sabotaged and logged in its gate's header.

## 5. Not graded, said plainly

How a real downloaded bomber looks, and whether its turrets line up with the drawn ones; that needs a file from Keith.
