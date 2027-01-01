// WebGLEngine/world/townGardenScene.mjs -- 2026-12-31 -- THE ALIEN GARDEN AS IT IS SEEN: nine round beds, a sign, and whatever grows in them (world/townGarden.mjs says where, world/plantForge.mjs made the plants).
//
// A plant is one mesh with up to three kinds of skin: solid, thin (both sides) and glass (see-through). Its light is its own and shows best after dark. A grown plant costs the page nothing but the drawing; one that
// is still growing has its points moved here, a few times a second, between the ages the forge kept. Gate: tools/ship/townGarden-selfcheck.mjs.
"use strict";
import * as THREE from "three";
import { GARDEN, BEDS, ageAt } from "./townGarden.mjs";
import { BEAT, fitBed } from "./plantForge.mjs"; import { plantMesher } from "./plantMesh.mjs";

const EVERY = 0.12;   // seconds between two looks of a plant that grows
const { skins, meshOf } = plantMesher(THREE); export { meshOf };
/** The same skins by themselves, standing still by day, for whoever draws plants elsewhere (ui/myTownPlants.mjs). */
export const gardenSkins = () => skins({ gBeat: { value: 0 }, gWind: { value: 0 }, gShine: { value: 0.35 } });
function signOf(text) { const c = document.createElement("canvas"); c.width = 512; c.height = 128; const x = c.getContext("2d"); x.fillStyle = "#2f1f4a"; x.fillRect(0, 0, 512, 128); x.strokeStyle = "#8df0c4"; x.lineWidth = 6; x.strokeRect(8, 8, 496, 112); x.fillStyle = "#d9ffef"; x.font = "bold 58px system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 256, 68, 470); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

export function createGardenScene(scene, { ground = 0.4, still = false } = {}) {
    const root = new THREE.Group(), U = { gBeat: { value: 0 }, gWind: { value: still ? 0 : 1 }, gShine: { value: 0.35 } }, mats = skins(U), soil = new THREE.MeshLambertMaterial({ color: 0x3a2b3f }), rim = new THREE.MeshLambertMaterial({ color: 0x8b93a8 }), top = ground + 0.13; scene.add(root);
    const bed = new THREE.InstancedMesh(new THREE.CylinderGeometry(GARDEN.bed, GARDEN.bed, 0.12, 28), soil, 9), edge = new THREE.InstancedMesh(new THREE.TorusGeometry(GARDEN.bed, 0.07, 8, 32).rotateX(Math.PI / 2), rim, 9), M = new THREE.Matrix4(); BEDS.forEach((b, i) => { bed.setMatrixAt(i, M.makeTranslation(b.x, ground + 0.06, b.z)); edge.setMatrixAt(i, M.makeTranslation(b.x, ground + 0.1, b.z)); }); for (const m of [bed, edge]) { m.receiveShadow = true; m.frustumCulled = false; root.add(m); }
    const mark = new THREE.Mesh(new THREE.TorusGeometry(GARDEN.bed + 0.13, 0.035, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd479 })); mark.visible = false; root.add(mark);
    { const wood = new THREE.MeshLambertMaterial({ color: 0x6b4a33 }), z = GARDEN.z - 3.72, high = ground + 3.05, face = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: signOf("ALIEN GARDEN"), side: THREE.DoubleSide })), back = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.84, 0.06), wood); face.position.set(GARDEN.x, high, z + 0.035); back.position.set(GARDEN.x, high, z);   /* behind the beds and over them: in front it hid the plants */ root.add(face, back); for (const s of [-1.3, 1.3]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 0.12), wood); p.position.set(GARDEN.x + s, ground + 1.35, z); p.castShadow = true; root.add(p); } }
    const at = new Map(); let due = 0, awake = true;   // bed -> { recipe, body }
    const spot = new THREE.Vector3(), ball = new THREE.Sphere();
    return {
        root, plants: at, uniforms: U,
        put(i, recipe, plant) { this.take(i); const body = meshOf(plant, mats), fit = fitBed(plant, { wide: GARDEN.wide, tall: GARDEN.tall }), b = BEDS[i]; body.mesh.scale.setScalar(fit.k); body.mesh.position.set(b.x, top + fit.up, b.z); body.mesh.rotation.y = i * 2.4; root.add(body.mesh); at.set(i, { recipe, body, name: plant.name, triangles: plant.triangles }); due = 0; },
        take(i) { const p = at.get(i); if (!p) return; root.remove(p.body.mesh); p.body.dispose(); at.delete(i); },
        /** Which bed is under the pointer, or -1. */
        bedUnder(caster) { let best = -1, far = Infinity; BEDS.forEach((b, i) => { ball.set(spot.set(b.x, top + (at.has(i) ? 0.6 : 0.05), b.z), at.has(i) ? 0.85 : GARDEN.bed); const d = caster.ray.distanceSqToPoint(ball.center); if (d < ball.radius ** 2) { const l = ball.center.distanceTo(caster.ray.origin); if (l < far) { far = l; best = i; } } }); return best; },
        /** seconds(i): how long ago bed i was planted. dark 0..1; wind about 1 on a fine day; off: metres from the garden to whoever looks. */
        step(dt, { seconds, dark = 0, wind = 1, off = 0, chosen = -1 }) {
            const wake = off < GARDEN.wake; if (wake !== awake) { awake = root.visible = wake; }   /* all of it: a plant that came up while nobody was near used to be drawn from anywhere */ mark.visible = awake && chosen >= 0; if (mark.visible) mark.position.set(BEDS[chosen].x, ground + 0.12, BEDS[chosen].z);
            if (!awake) return; if (!still) { U.gBeat.value = (U.gBeat.value + dt * BEAT) % (2 * Math.PI); U.gWind.value = Math.min(2.2, 0.5 + 0.5 * wind); } U.gShine.value = 0.3 + 2.1 * dark; due -= dt; if (due > 0) return; due = EVERY; for (const [i, p] of at) if (p.body.age < 1 || ageAt(seconds(i)) < 1) p.body.grow(still ? 1 : ageAt(seconds(i)));
        },
    };
}
