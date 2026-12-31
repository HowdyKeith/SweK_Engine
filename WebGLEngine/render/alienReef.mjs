// WebGLEngine/render/alienReef.mjs -- 2026-12-31 -- THE ALIEN REEF ON THE FLOOR OF THE SUBMARINES' TANK: the plants of world/plantsAbout.mjs's reefOf, drawn in the tank's 3D view and dimmed by the water like the subs.
//
// Only a picture: no sub sees, touches or steers round it, and none reaches down to it. Each kind is grown once (ui/plantWorker.mjs) and stands in many sizes. Gate: tools/ship/plantsElsewhere-selfcheck.mjs.
"use strict";
import { REEF, reefOf } from "../world/plantsAbout.mjs";
import { plantMesher } from "../world/plantMesh.mjs";
import { topOf } from "../world/plantModel.mjs";
import { BEAT } from "../world/plantForge.mjs";
import { applyDepthTint } from "../ui/seaDepthTint.mjs";

/** grower: ui/plantGrower.mjs's. floorAt(x, y): how deep the floor is there; depthMax: where it is flat. */
export function createReef(THREE, { length, width, depthMax, grower, density, color, still = false }) {
    const { skins, meshOf } = plantMesher(THREE), U = { gBeat: { value: 0 }, gWind: { value: still ? 0 : 0.8 }, gShine: { value: 2.4 } }, mats = skins(U).map((m) => { applyDepthTint(THREE, m, { level: 0, density: 0.28 * density, color }); m.customProgramCacheKey = () => "swek-reef"; return m; }), root = new THREE.Group(), made = [], failed = []; let gone = false, floorAt = null;
    const seat = (m) => { const p = m.userData.reef, d = floorAt ? floorAt(p.x, p.y) : depthMax; m.visible = d > depthMax - 1.5; m.position.set(p.x, -Math.min(d, depthMax) - 0.1, p.y); };
    const ready = Promise.all(REEF.kinds.map(async (recipe, kind) => { try { const plant = await grower.grow(recipe); if (gone) return; const body = meshOf(plant, mats), k = 1 / topOf(plant); made.push(body); for (const p of reefOf(length, width)) if (p.kind === kind) { const m = new THREE.Mesh(body.mesh.geometry, mats); m.userData.reef = p; m.userData.noShadow = true; m.scale.setScalar(p.tall * k); m.rotation.y = p.turn; seat(m); root.add(m); } } catch (e) { failed.push(recipe + ": " + e.message); } }));
    return { root, ready, failed, /** The floor has another shape, or null for a flat one: nothing stands where it rises, for the subs come nearer to it there. */ floor(f) { floorAt = f; for (const m of root.children) seat(m); }, step(t) { if (!still) U.gBeat.value = (t * BEAT * 0.6) % (2 * Math.PI); }, dispose() { gone = true; for (const b of made) b.dispose(); for (const m of mats) m.dispose(); root.clear(); } };
}
