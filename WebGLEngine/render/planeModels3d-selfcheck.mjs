// WebGLEngine/render/planeModels3d-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node render/planeModels3d-selfcheck.mjs      (~0.2 s, the real three.js in node, no browser)
//
// THE THREE.JS HALF OF A DOWNLOADED AIRCRAFT (render/planeModels3d.mjs; the gate plan is docs/PLANE-GLB-MODEL-SWAP.md section 4). The aircraft here is a STAND-IN in dogfight.html's shape (hull meshes listed on
// userData.hull, a prop disc that is not, the group in a scene); the page itself is held by tools/ship/dogfightModels-selfcheck.mjs in a browser.
//   1  APPLY   every procedural child hidden and kept (the prop disc too); the model's box is the drawn length and centred where the hull was, nose +X and up +Z; materials cloned per aircraft (none the template's,
//              none shared between two aircraft); tinted 30 percent toward the side's colour, and not with keepColours; the model's meshes appended to userData.hull after the page's own
//   2  DEATH   the page's death code (every userData.hull mesh to HULL_DEAD) reaches the model; a group already dead is dressed dark
//   3  REVERT  the children as visible as they were, userData.hull as it was, the wrap gone, its cloned materials disposed; a refused model leaves the group untouched
//   4  THE HOST dress/settled/release with an injected loader: nothing assigned = procedural, no load; one load per url for both aircraft, at once on a loaded url; a failed load keeps the aircraft drawn and retries;
//              a stale load and a load for a group out of the scene are dropped; keepColours changed in opts re-dresses on the next dress; clearing reverts
//   5  THE SOURCE no DOM, no clock, no randomness; three is an argument; the loader is the sub swap's
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): R1 the drawn children not hidden 1 | R2 the materials shared 4 | R3 keepColours ignored 2 | R4 the tint toward white, not the
//   side 2 | R5 the model not on userData.hull 2 | R6 a dead aircraft dressed bright 1 | R7 revert leaves userData.hull grown 1 | R8 revert shows every child 1 | R9 revert does not dispose 1 | R10 the x offset dropped 1 |
//   R11 the triangle budget not enforced 1 | R12 no dress at once on a loaded url 1 | R13 a failed load sticks 1 | R14 a stale load not dropped 1 | R15 a load for a group out of the scene not dropped 1 | R16 the key
//   without keepColours 1 | R17 the key without the side colour 1 | R18 the host's keepColours not passed 1.
//   FIRST PASS: R7 and R17 went 0 red. R7: the revert row read userData.hull eagerly, so the deleted list threw before ok() and the gate died with no verdict (the row is a function now). R17: no row changed only the
//   side's colour (a row now dresses the same aircraft for the other side and asks for the other tint). Both then 1 red.
// FIRST RUN (the gate's own error, fixed): the fin row asked for the fin's LOWEST point above the model's centre; the fin's root is below it, since the fin itself raises the box (it asks for the fin's centre now).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "../vendor/three/three.module.js";
import * as P from "./planeModelsCore.mjs";
import * as H from "./planeModels3d.mjs";
import * as SUB3 from "./subModels3d.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const J = JSON.stringify, near = (a, b, e = 1e-4) => Math.abs(a - b) < e;
const mockStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); } }; };
const DEAD = new THREE.MeshStandardMaterial({ color: 0x4a2020 }), TEAL = 0x2fd6b0, ORANGE = 0xf6a623;

function standIn(kind = "trainer") {   // the page's shape: hull meshes on userData.hull, a prop disc that is not, in a scene
    const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: TEAL });
    const fus = new THREE.Mesh(new THREE.BoxGeometry(8, 1, 1), mat), wing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 10, 0.2), mat), prop = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.04, 8), new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.25 }));
    g.add(fus, wing, prop); g.userData.hull = [fus, wing]; g.userData.kind = kind; new THREE.Scene().add(g); return g;
}
function template() {   // a Y-up aircraft, nose +X: a fuselage 6 long, a wing of 9 span (z), a fin up (+Y) at the tail (-X), and a grey colour to tint; its origin far off
    const root = new THREE.Group(), grey = new THREE.MeshStandardMaterial({ color: 0x808080 });
    const fus = new THREE.Mesh(new THREE.BoxGeometry(6, 0.8, 0.8), grey), wing = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 9), grey), fin = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1), new THREE.MeshStandardMaterial({ color: 0x404040 }));
    fin.position.set(-2.6, 1.1, 0); root.add(fus, wing, fin); root.position.set(40, -7, 3); return root;
}
const boxOf = (group) => { group.updateMatrixWorld(true); const b = new THREE.Box3(), inv = new THREE.Matrix4().copy(group.matrixWorld).invert(); for (const m of group.userData.planeModel.meshes) b.expandByObject(m, true); return b.applyMatrix4(inv); };
const srgb = (m) => { const c = m.color.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace); return [c.r, c.g, c.b]; };
const entry = { url: "x.glb", yaw: 0, up: "y", name: "t", author: "gate", licence: "CC0-1.0" };

console.log("planeModels3d-selfcheck -- a downloaded aircraft on a drawn one\n");
console.log("1. APPLY");
{
    const tpl = template(), a = standIn("trainer"), b = standIn("trainer"), hullWas = a.userData.hull.slice();
    const r = H.applyPlaneModel(THREE, a, tpl, entry, { kind: "trainer", color: TEAL }); H.applyPlaneModel(THREE, b, tpl, entry, { kind: "trainer", color: ORANGE });
    const procedural = a.children.filter((c) => c.name !== "planeModel");
    ok("!! every procedural child is HIDDEN and still there, the prop disc too", procedural.length === 3 && procedural.every((c) => c.visible === false));
    const bx = boxOf(a), h = P.HULLS.trainer;
    ok("!! the model's box is the drawn trainer's length (9.05) and its centre is the drawn hull's centre, its origin far off undone", near(bx.max.x - bx.min.x, 9.05) && near((bx.min.x + bx.max.x) / 2, (h.min[0] + h.max[0]) / 2) && near((bx.min.y + bx.max.y) / 2, 0) && near((bx.min.z + bx.max.z) / 2, (h.min[2] + h.max[2]) / 2), J([bx.min.toArray(), bx.max.toArray()]));
    const fin = a.userData.planeModel.meshes.find((m) => m.geometry.parameters && m.geometry.parameters.height === 1.4), fb = new THREE.Box3().setFromObject(fin, true).applyMatrix4(new THREE.Matrix4().copy(a.matrixWorld).invert());
    ok("!! in the physics frame: the wing's span is along y (9 x 9.05/6) and the fin stands UP (+z) at the TAIL (-x)", near(bx.max.y - bx.min.y, 9 * 9.05 / 6) && (fb.min.z + fb.max.z) / 2 > (bx.min.z + bx.max.z) / 2 && fb.max.x < (bx.min.x + bx.max.x) / 2, J([fb.min.toArray(), fb.max.toArray()]));
    const ma = a.userData.planeModel.mats, mb = b.userData.planeModel.mats, tm = []; tpl.traverse((o) => { if (o.isMesh) tm.push(o.material); });
    ok("!! materials are cloned per aircraft: none is the template's, none is shared between the two", ma.length === 3 && ma.every((m) => !tm.includes(m) && !mb.includes(m)));
    const ga = srgb(a.userData.planeModel.meshes[0].material), gb = srgb(b.userData.planeModel.meshes[0].material), base = srgb(tm[0]);
    ok("!! tinted 30 percent toward the side's colour: A toward teal, B toward orange (the two told apart), the template's grey unchanged", ga.every((v, i) => near(v, P.tintToward(base, TEAL, 0.3)[i], 2e-3)) && gb.every((v, i) => near(v, P.tintToward(base, ORANGE, 0.3)[i], 2e-3)) && near(base[0], 0x80 / 255, 2e-3), J({ ga, gb, base }));
    const k = standIn(); H.applyPlaneModel(THREE, k, tpl, entry, { kind: "trainer", color: TEAL, keepColours: true });
    ok("!! with keepColours the model's own colours are kept", srgb(k.userData.planeModel.meshes[0].material).every((v, i) => near(v, base[i], 2e-3)));
    ok("!! the model's meshes are APPENDED to userData.hull after the page's own", a.userData.hull.length === hullWas.length + 3 && hullWas.every((m, i) => a.userData.hull[i] === m) && a.userData.planeModel.meshes.every((m) => a.userData.hull.includes(m)));
    ok("the answer carries the fit, the triangles and the attribution", near(r.fit.length, 9.05) && r.triangles === 36 && /t by gate -- licence: CC0-1.0/.test(r.attribution));
    const j = standIn("jet"); j.scale.setScalar(3); H.applyPlaneModel(THREE, j, tpl, entry, { kind: "jet", color: TEAL }); const jb = boxOf(j);
    ok("!! the jet's model is fitted to the jet's drawn length (11.6952) in the group's own frame, so the group's scale of 3 draws it at 3x as the drawn jet", near(jb.max.x - jb.min.x, 11.6952), J(jb.max.x - jb.min.x));
}
console.log("\n2. DEATH");
{
    const a = standIn(); H.applyPlaneModel(THREE, a, template(), entry, { kind: "trainer", color: TEAL });
    for (const h of a.userData.hull) h.material = DEAD;   // dogfight.html syncScene, at a kill
    ok("!! the page's own death code reaches the model: every model mesh is HULL_DEAD", a.userData.planeModel.meshes.every((m) => m.material === DEAD));
    const d = standIn(); d.userData.dead = true; H.applyPlaneModel(THREE, d, template(), entry, { kind: "trainer", color: TEAL, deadMaterial: DEAD });
    ok("!! an aircraft already dead is dressed DARK (a model that loads after the kill)", d.userData.planeModel.meshes.every((m) => m.material === DEAD));
}
console.log("\n3. REVERT");
{
    const a = standIn(); a.children[1].visible = false; const hullWas = a.userData.hull.slice();   // a child the page had hidden itself
    H.applyPlaneModel(THREE, a, template(), entry, { kind: "trainer", color: TEAL }); const m = a.userData.planeModel; let md = 0;
    m.mats.forEach((x) => { const d = x.dispose.bind(x); x.dispose = () => { md++; d(); }; });
    const was = H.revertPlaneModel(a);
    ok("!! revert: the children as visible as they were (one the page had hidden stays hidden), userData.hull as it was, the wrap gone, its cloned materials disposed", () => was === true && a.children.length === 3 && a.children[0].visible && !a.children[1].visible && a.children[2].visible
        && a.userData.hull.length === hullWas.length && hullWas.every((x, i) => a.userData.hull[i] === x) && md === m.mats.length && a.userData.planeModel === undefined, J({ md }));
    ok("a second revert answers false", H.revertPlaneModel(a) === false);
    const big = new THREE.Group(); big.add(new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(9 * 500001), 3)), new THREE.MeshStandardMaterial()));
    const flat = new THREE.Group(); flat.add(new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 1, 0, 0, 0, 1]), 3)), new THREE.MeshStandardMaterial()));
    const s = standIn(), hull = s.userData.hull.slice(); let t1 = "", t2 = "";
    try { H.applyPlaneModel(THREE, s, big, entry, { kind: "trainer" }); } catch (e) { t1 = e.message; } try { H.applyPlaneModel(THREE, s, flat, entry, { kind: "trainer" }); } catch (e) { t2 = e.message; }
    ok("!! a refused model (over 500,000 triangles; no length along the nose) throws and leaves the group untouched", /over the 500000/.test(t1) && /no length along the nose/.test(t2) && s.userData.planeModel === undefined && s.children.length === 3 && s.children.every((c) => c.visible) && s.userData.hull.length === hull.length, J([t1, t2]));
}
console.log("\n4. THE HOST");
await (async () => {
    const store = P.makePlaneModelStore(mockStorage()); let loads = 0, failNext = false;
    const load = async (url) => { loads++; await new Promise((r) => setTimeout(r, 5)); if (failNext) { failNext = false; throw new Error("boom"); } return template(); };
    const host = H.createPlaneModelHost(THREE, { store, load, deadMaterial: DEAD });
    const a = standIn("trainer"), b = standIn("trainer");
    const s0 = host.dress(a, { kind: "trainer", color: TEAL }); await host.settled();
    ok("!! nothing assigned: the aircraft is drawn and nothing is loaded", s0.status === "procedural" && loads === 0 && a.userData.planeModel === undefined);
    store.set("trainer", { url: "one.glb", licence: "CC0-1.0", name: "one" });
    host.dress(a, { kind: "trainer", color: TEAL }); host.dress(b, { kind: "trainer", color: ORANGE }); const mid = a.userData.modelState.status; await host.settled();
    ok("!! one load for both aircraft; 'loading' while it loads; then both 'model', each in its own side's tint", mid === "loading" && loads === 1 && [a, b].every((g) => g.userData.modelState.status === "model") && srgb(a.userData.planeModel.meshes[0].material)[1] > srgb(a.userData.planeModel.meshes[0].material)[0] && srgb(b.userData.planeModel.meshes[0].material)[0] > srgb(b.userData.planeModel.meshes[0].material)[2], `loads ${loads}`);
    const c = standIn("trainer"), sc = host.dress(c, { kind: "trainer", color: TEAL });
    ok("!! a new aircraft on a loaded url is dressed AT ONCE (a new fight never flashes the drawn aircraft)", sc.status === "model" && c.userData.planeModel && loads === 1);
    ok("dressing again with nothing changed does nothing", (() => { const m = a.userData.planeModel; host.dress(a, { kind: "trainer", color: TEAL }); return a.userData.planeModel === m; })());
    host.dress(c, { kind: "trainer", color: ORANGE }); const cc = srgb(c.userData.planeModel.meshes[0].material);
    ok("!! the same aircraft dressed for the OTHER side is re-tinted (the side's colour is part of what the host compares)", cc[0] > cc[2] && cc[0] > cc[1], J(cc));
    host.opts.keepColours = true; host.dress(a, { kind: "trainer", color: TEAL });
    ok("!! keepColours changed in the host's opts re-dresses on the next dress (the model's own grey)", near(srgb(a.userData.planeModel.meshes[0].material)[0], 0x80 / 255, 2e-3)); host.opts.keepColours = false;
    const j = standIn("jet"); store.set("jet", { url: "two.glb", licence: "CC0-1.0" }); failNext = true; host.dress(j, { kind: "jet", color: TEAL }); await host.settled();
    ok("!! a failed load keeps the aircraft drawn (its children visible) and says why", j.userData.modelState.status === "failed" && /boom/.test(j.userData.modelState.reason) && j.userData.planeModel === undefined && j.children.every((x) => x.visible));
    host.dress(j, { kind: "jet", color: TEAL }); await host.settled();
    ok("!! the failed load does not stick: the next dress loads again and dresses it", j.userData.modelState.status === "model" && loads === 3, `loads ${loads}`);
    const s = standIn("jet"); store.set("jet", { url: "three.glb", licence: "CC0-1.0" }); host.dress(s, { kind: "jet", color: TEAL }); store.set("jet", { url: "one.glb", licence: "CC0-1.0", name: "one" }); host.dress(s, { kind: "jet", color: TEAL }); await host.settled();
    ok("!! a load whose assignment changed while it loaded is dropped: the aircraft wears the later one", s.userData.planeModel && s.userData.planeModel.entry.url === "one.glb");
    const gone = standIn("jet"); store.set("jet", { url: "four.glb", licence: "CC0-1.0" }); host.dress(gone, { kind: "jet", color: TEAL }); gone.parent.remove(gone); await host.settled();
    ok("!! a load that finishes for an aircraft no longer in a scene (an old fight's) is dropped", gone.userData.planeModel === undefined);
    store.clear("trainer"); host.dress(a, { kind: "trainer", color: TEAL });
    ok("!! clearing the assignment reverts at the next dress", a.userData.modelState.status === "procedural" && a.userData.planeModel === undefined && a.children.every((x) => x.visible));
    const rel = host.release(b);
    ok("release takes the model off and says procedural", rel === true && b.userData.planeModel === undefined && b.userData.modelState.status === "procedural");
    let t = false; try { H.createPlaneModelHost(THREE, {}); } catch (e) { t = true; }
    ok("a host without a store is refused", t);
})();
console.log("\n5. THE SOURCE");
{
    const src = fs.readFileSync(path.join(ENG, "render", "planeModels3d.mjs"), "utf8"), code = src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    ok("!! planeModels3d.mjs has no DOM, no clock and no randomness in its code, and takes THREE as an argument", !/\b(document|window|navigator)\b/.test(code) && !/Math\.random|Date\.now|performance\.now|new Date\(/.test(code) && !/from ["'][^"']*three[^"']*["']/.test(code));
    ok("!! the default loader is the sub swap's (Draco through gpu/gltfDraco.js)", H.defaultLoad === SUB3.defaultLoad);
    ok("reportLines names the death path and the fallback", /userData\.hull/.test(H.reportLines()[0]) && /fallback/.test(H.reportLines()[0]));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
