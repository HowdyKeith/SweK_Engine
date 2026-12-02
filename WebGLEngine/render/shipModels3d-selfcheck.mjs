// WebGLEngine/render/shipModels3d-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node render/shipModels3d-selfcheck.mjs      (~0.2 s, 195 ms alone in the shared record 2026-11-30, the real three.js in node, no browser)
//
// THE THREE.JS HALF OF A DOWNLOADED SHIP ON battleship3d.html (render/shipModels3d.mjs; the gate plan is docs/SHIP-GLB-MODEL-SWAP.md section 4). The ship here is a STAND-IN built in the page's layout (one group per
// cell at x = (i - (len-1)/2) x 3, userData.localOff, a procedural box and a decoration group per segment, MeshStandardMaterial): the page's own buildShipBody lives inside the page and is held by
// tools/ship/battleship3dModels-selfcheck.mjs in a browser.
//   1  APPLY    every procedural child hidden and kept; every segment gets its piece; the pieces' triangles add up to the model's; every piece's material is its own (no two pieces share one, none is the template's);
//               the pieces take the segment's opacity, transparency and shadow (a hidden enemy segment stays hidden); the model spans the hull's length, bow at -X, bottom at the keel; a two-material mesh keeps both
//   2  THE CUT  a triangle lands in the segment over its centroid (a marker triangle placed in the stern cell is in the stern piece only); a model shorter than the cells warns
//   3  REVERT   everything put back: visibility as it was (a child the page had hidden stays hidden), the pieces gone, their geometry and materials disposed; a refused model leaves the ship untouched
//   4  THE HOST dress/settled/release with an injected loader and a store: nothing assigned = procedural and no load; one load per url for many ships; a loaded template dresses a new ship AT ONCE (no flash);
//               a failed load keeps the procedural ship and retries; a load whose assignment changed, or for a ship no longer in a scene, is dropped; clearing the assignment reverts
//   5  THE SOURCE no DOM, no clock, no randomness; three is an argument; the loader is the sub swap's (Draco through gpu/gltfDraco.js)
// SABOTAGED 2026-11-29, each alone on a backup copy and restored (red rows by name): T1 the procedural children not hidden 1 | T2 the materials shared 3 | T3 the opacity not taken 2 | T4 the transparency not
//   taken 1 | T5 the shadow not taken 1 | T6 the piece not moved into its segment's frame 2 | T7 the mesh's own placement ignored 6 | T8 the material groups ignored 1 | T9 revert keeps the pieces 1 | T10 revert
//   does not dispose the materials 1 | T11 revert shows every child 1 | T12 the triangle budget not enforced 1 | T13 no dress at once on a loaded url 2 | T14 a failed load sticks 1 | T15 a stale load not dropped 1
//   | T16 a load for a ship out of the scene not dropped 1 | T17 a failed ship never retried 1 | T18 the cut by the centroid's y 4. None went 0 red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "../vendor/three/three.module.js";
import * as S from "./shipModelsCore.mjs";
import * as H from "./shipModels3d.mjs";
import * as SUB3 from "./subModels3d.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const J = JSON.stringify, near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const mockStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); } }; };

// the page's layout: one group per cell, a box and a decoration group in each
function standIn(name, len, { hidden = false } = {}) {
    const grp = new THREE.Group(), segMeshes = [];
    for (let i = 0; i < len; i++) {
        const seg = new THREE.Group(), box = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.5, 1.74), new THREE.MeshStandardMaterial({ color: 0x3a464d })), deco = new THREE.Group();
        deco.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), new THREE.MeshStandardMaterial({ color: 0x777777 }))); box.castShadow = true;
        seg.add(box, deco); seg.position.x = (i - (len - 1) / 2) * 3; seg.userData.localOff = seg.position.x; grp.add(seg); segMeshes.push(seg);
    }
    if (hidden) grp.traverse((o) => { if (o.material) { o.material.transparent = true; o.material.opacity = 0; } if (o.isMesh) o.castShadow = false; });
    const parent = new THREE.Group(); parent.add(grp);   // in a scene, as the page's ships are
    return { grp, segMeshes, len, name };
}
// a template: a long hull (10 x 2 x 1.6, nose at +X) of 12 triangles x subdivisions, a tower toward the stern (-X in its own frame), and a two-material mesh
function template({ long = 10, seg = 8 } = {}) {
    const root = new THREE.Group(), hull = new THREE.Mesh(new THREE.BoxGeometry(long, 2, 1.6, seg, 1, 1), new THREE.MeshStandardMaterial({ color: 0x884422 }));
    hull.position.set(30, 5, -2);   // an origin far from the hull: centring must undo it
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1, 1.5, 1), new THREE.MeshStandardMaterial({ color: 0x225588 })); tower.position.set(30 - long * 0.4, 6.5, -2);
    const g2 = new THREE.BoxGeometry(1, 0.4, 1); g2.clearGroups(); g2.addGroup(0, 18, 0); g2.addGroup(18, 18, 1);
    const two = new THREE.Mesh(g2, [new THREE.MeshStandardMaterial({ color: 0xff0000 }), new THREE.MeshStandardMaterial({ color: 0x00ff00 })]); two.position.set(30 + long * 0.4, 6, -2);
    root.add(hull, tower, two); return root;
}
const tris = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
const triCount = (root) => { let t = 0; root.traverse((o) => { if (o.isMesh) t += tris(o.geometry); }); return t; };
const pieceBox = (ship) => { const b = new THREE.Box3(); ship.grp.updateMatrixWorld(true); for (const p of ship.grp.userData.shipModel.pieces) b.expandByObject(p.mesh); const inv = new THREE.Matrix4().copy(ship.grp.matrixWorld).invert(); return b.applyMatrix4(inv); };

console.log("shipModels3d-selfcheck -- a downloaded ship cut into battleship3d.html's segments\n");
console.log("1. APPLY");
const entry = { url: "x.glb", yaw: 0, up: "y", draft: 0, name: "t", author: "gate", licence: "CC0-1.0" };
{
    const tpl = template(), before = triCount(tpl), ship = standIn("BATTLESHIP", 3), r = H.applyShipModel(THREE, ship, tpl, entry), m = ship.grp.userData.shipModel;
    const procedural = ship.segMeshes.flatMap((s) => s.children.filter((c) => !c.userData.shipModelPiece));
    ok("!! every procedural child of every segment is HIDDEN and still there (two per segment)", procedural.length === 6 && procedural.every((c) => c.visible === false));
    ok("!! every segment gets a piece of the model (the cut has no empty segment here)", ship.segMeshes.every((s) => s.children.some((c) => c.userData.shipModelPiece && c.visible)) && r.counts.every((c) => c > 0), J(r.counts));
    const pieceTris = m.pieces.reduce((t, p) => t + tris(p.mesh.geometry), 0);
    ok("!! the pieces' triangles add up to the model's, and the counts say the same", pieceTris === before && r.counts.reduce((a, b) => a + b, 0) === before && r.triangles === before, `${pieceTris} / ${before}`);
    const mats = m.pieces.map((p) => p.mesh.material), tplMats = []; tpl.traverse((o) => { if (o.isMesh) tplMats.push(...[].concat(o.material)); });
    ok("!! every piece has its OWN material: no two pieces share one, none is the template's", new Set(mats).size === mats.length && mats.every((x) => !tplMats.includes(x)) && m.mats.length === mats.length);
    ok("!! a two-material mesh keeps both materials (a red and a green piece in the bow segment, where the mesh sits)", (() => { const cols = ship.segMeshes[0].children.filter((c) => c.userData.shipModelPiece).map((c) => c.material.color.getHex()); return cols.includes(0xff0000) && cols.includes(0x00ff00); })());
    const b = pieceBox(ship);
    ok("!! the model spans the hull's length (8.82 for three cells) and is centred in x and z", near(b.max.x - b.min.x, 8.82, 1e-4) && near((b.max.x + b.min.x) / 2, 0, 1e-4) && near((b.max.z + b.min.z) / 2, 0, 1e-4), J([b.min.x, b.max.x, b.min.z, b.max.z]));
    ok("!! its bottom is at the keel (y -0.25) with draft 0", near(b.min.y, -0.25, 1e-4), J(b.min.y));
    ok("!! the BOW IS AT -X: the template's +X end (the two-material mesh) is in segment 0 and its tower (toward its -X) is in the stern segment", ship.segMeshes[0].children.some((c) => c.userData.shipModelPiece && c.material.color.getHex() === 0xff0000) && ship.segMeshes[2].children.some((c) => c.userData.shipModelPiece && c.material.color.getHex() === 0x225588) && !ship.segMeshes[0].children.some((c) => c.userData.shipModelPiece && c.material.color.getHex() === 0x225588));
    ok("the template is not changed (its triangles, its root's children)", triCount(tpl) === before && tpl.children.length === 3);
    const hid = standIn("CRUISER", 3, { hidden: true }); H.applyShipModel(THREE, hid, template(), entry);
    const hp = hid.grp.userData.shipModel.pieces.map((p) => p.mesh);
    ok("!! the pieces take the segment's present state: on a HIDDEN enemy ship every piece is transparent at opacity 0 and casts no shadow; on a shown one opacity 1 and a shadow", hp.every((x) => x.material.transparent && x.material.opacity === 0 && x.castShadow === false) && m.pieces.every((p) => p.mesh.material.opacity === 1 && p.mesh.castShadow === true));
    // the page's reveal (revealEnemySeg) walks one segment's materials: it reaches that segment's pieces and no other
    hid.segMeshes[1].traverse((o) => { if (o.material) o.material.opacity = 1; });
    ok("!! the page's per-segment reveal reaches that segment's pieces only (segment 1 shown, 0 and 2 still at 0)", hid.segMeshes[1].children.filter((c) => c.userData.shipModelPiece).every((c) => c.material.opacity === 1) && [0, 2].every((i) => hid.segMeshes[i].children.filter((c) => c.userData.shipModelPiece).every((c) => c.material.opacity === 0)));
    const dr = standIn("CRUISER", 3); H.applyShipModel(THREE, dr, template(), { ...entry, draft: 0.4 }); const bd = pieceBox(dr);
    ok("!! a draft of 0.4 lowers the bottom by 0.4 of the scaled height", near(bd.min.y, -0.25 - 0.4 * (bd.max.y - bd.min.y), 1e-4), J([bd.min.y, bd.max.y]));
}
console.log("\n2. THE CUT");
{
    const root = new THREE.Group(), hull = new THREE.Mesh(new THREE.BoxGeometry(10, 1, 1), new THREE.MeshStandardMaterial());
    const mk = new THREE.BufferGeometry(); mk.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-4.6, 0, 0, -4.4, 0, 0, -4.5, 0.3, 0]), 3));   // a marker near the model's -X end: the STERN
    const marker = new THREE.Mesh(mk, new THREE.MeshStandardMaterial({ color: 0xabcdef })); root.add(hull, marker);
    const ship = standIn("CRUISER", 3); H.applyShipModel(THREE, ship, root, entry);
    const where = ship.segMeshes.map((s) => s.children.filter((c) => c.userData.shipModelPiece && c.material.color.getHex() === 0xabcdef).reduce((t, c) => t + tris(c.geometry), 0));
    ok("!! a triangle lands in the segment over its centroid: the marker near the model's stern end is in the stern piece (segment 2) only", J(where) === J([0, 0, 1]), J(where));
    const piece = ship.segMeshes[2].children.find((c) => c.userData.shipModelPiece && c.material.color.getHex() === 0xabcdef), p = piece.geometry.attributes.position.array, cx = (p[0] + p[3] + p[6]) / 3;
    ok("!! a piece's geometry is in its segment's own frame: the marker's centroid plus the segment's offset (3) is where it lies on the hull (+4.5 x 8.82/10 at the stern)", near(cx + 3, 4.5 * 0.882, 1e-4), J(cx + 3));
    const sm = new THREE.Group(); sm.add(new THREE.Mesh(new THREE.BoxGeometry(10, 1, 1), new THREE.MeshStandardMaterial())); const s4 = standIn("CARRIER", 4);
    const r4 = H.applyShipModel(THREE, s4, sm, entry);
    ok("!! a model with no triangle over a cell warns, naming the segment (a plain box has its 12 triangles' centroids near the ends and the middle)", r4.counts.some((c) => c === 0) === (r4.warnings.some((w) => /hold/.test(w))) && r4.counts.reduce((a, b) => a + b, 0) === 12, J([r4.counts, r4.warnings]));
}
console.log("\n3. REVERT");
{
    const ship = standIn("DESTROYER", 2); ship.segMeshes[1].children[1].visible = false;   // a child the page had hidden itself
    H.applyShipModel(THREE, ship, template(), entry); const m = ship.grp.userData.shipModel; let gd = 0, md = 0;
    m.geos.forEach((g) => { const d = g.dispose.bind(g); g.dispose = () => { gd++; d(); }; }); m.mats.forEach((x) => { const d = x.dispose.bind(x); x.dispose = () => { md++; d(); }; });
    const was = H.revertShipModel(ship);
    ok("!! revert puts the procedural children back as visible as they were (one the page had hidden stays hidden), removes every piece and disposes their geometry and materials", was === true && ship.segMeshes[0].children.every((c) => c.visible) && ship.segMeshes[1].children[0].visible === true && ship.segMeshes[1].children[1].visible === false
        && ship.segMeshes.every((s) => !s.children.some((c) => c.userData.shipModelPiece)) && gd === m.geos.length && md === m.mats.length && ship.grp.userData.shipModel === undefined, J({ gd, md }));
    ok("a second revert answers false", H.revertShipModel(ship) === false);
    const big = new THREE.Group(); big.add(new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(9 * 500001), 3)), new THREE.MeshStandardMaterial()));
    const flat = new THREE.Group(); flat.add(new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0, 1, 0, 0, 0.5, 0]), 3)), new THREE.MeshStandardMaterial()));
    const s2 = standIn("DESTROYER", 2); let t1 = "", t2 = "", t3 = "";
    try { H.applyShipModel(THREE, s2, big, entry); } catch (e) { t1 = e.message; } try { H.applyShipModel(THREE, s2, flat, entry); } catch (e) { t2 = e.message; } try { H.applyShipModel(THREE, s2, template(), { ...entry, draft: 2 }); } catch (e) { t3 = e.message; }
    ok("!! a refused model (over 500,000 triangles; no horizontal extent; a draft of 2) throws and leaves the ship untouched (no piece, every child visible)", /over the 500000/.test(t1) && /horizontal extent/.test(t2) && /draft/.test(t3) && s2.grp.userData.shipModel === undefined && s2.segMeshes.every((s) => s.children.every((c) => c.visible && !c.userData.shipModelPiece)), J([t1, t2, t3]));
    let threw = false; try { H.applyShipModel(THREE, { grp: new THREE.Group(), segMeshes: [new THREE.Group()], len: 2 }, template(), entry); } catch (e) { threw = true; }
    ok("a ship whose segments do not match its length is refused", threw);
}
console.log("\n4. THE HOST");
await (async () => {
    const store = S.makeShipModelStore(mockStorage()); let loads = 0, failNext = false;
    const load = async (url) => { loads++; await new Promise((r) => setTimeout(r, 5)); if (failNext) { failNext = false; throw new Error("boom"); } if (url === "empty.glb") return null; return template(); };
    const host = H.createShipModelHost(THREE, { store, load });
    const a = standIn("BATTLESHIP", 3), b = standIn("CRUISER", 3), c = standIn("CARRIER", 4);
    const s0 = host.dress(a); await host.settled();
    ok("!! nothing assigned: the ship is procedural and nothing is loaded", s0.status === "procedural" && loads === 0 && a.grp.userData.shipModel === undefined);
    store.set("default", { url: "one.glb", licence: "CC0-1.0", name: "one" });
    host.dress(a); host.dress(b); host.dress(c); const mid = a.grp.userData.modelState.status; await host.settled();
    ok("!! one load for three ships of three classes on one default url; while loading they are 'loading' and procedural; then all three are 'model' with the attribution", mid === "loading" && loads === 1 && [a, b, c].every((s) => s.grp.userData.modelState.status === "model" && s.grp.userData.shipModel) && /one by unknown -- licence: CC0-1.0/.test(a.grp.userData.modelState.attribution), `loads ${loads}`);
    const d = standIn("DESTROYER", 2), sd = host.dress(d);
    ok("!! a NEW ship on a loaded url is dressed AT ONCE, with no load and no 'loading' frame (a new game's ships never flash procedural)", sd.status === "model" && d.grp.userData.shipModel && loads === 1);
    ok("dressing again with nothing changed does nothing (the same model object)", (() => { const m = a.grp.userData.shipModel; host.dress(a); return a.grp.userData.shipModel === m; })());
    store.set("CRUISER", { url: "two.glb", licence: "CC0-1.0" }); failNext = true; host.dress(b); await host.settled();
    ok("!! a failed load keeps the ship procedural (no model, its children visible) and says why", b.grp.userData.modelState.status === "failed" && /boom/.test(b.grp.userData.modelState.reason) && b.grp.userData.shipModel === undefined && b.segMeshes.every((s) => s.children.every((c) => c.visible)));
    host.dress(b); await host.settled();
    ok("!! the failed load does not stick: the next dress of the same assignment loads again and dresses the ship", b.grp.userData.modelState.status === "model" && loads === 3, `loads ${loads}`);
    store.set("CARRIER", { url: "three.glb", licence: "CC0-1.0" }); host.dress(c); store.set("CARRIER", { url: "one.glb", licence: "CC0-1.0", name: "one" }); host.dress(c); await host.settled();
    ok("!! a load whose assignment changed while it loaded is dropped: the carrier wears the later assignment", c.grp.userData.shipModel && c.grp.userData.shipModel.entry.url === "one.glb" && c.grp.userData.modelState.status === "model");
    const gone = standIn("CRUISER", 3); store.set("CRUISER", { url: "four.glb", licence: "CC0-1.0" }); host.dress(gone); gone.grp.parent.remove(gone.grp); await host.settled();
    ok("!! a load that finishes for a ship no longer in a scene (a sunk ship, an old game's) is dropped: nothing is built for it", gone.grp.userData.shipModel === undefined);
    store.set("DESTROYER", { url: "empty.glb", licence: "CC0-1.0" }); host.dress(d); await host.settled();
    ok("a file with no scene fails with that reason and the ship is procedural", d.grp.userData.modelState.status === "failed" && /no scene/.test(d.grp.userData.modelState.reason) && d.grp.userData.shipModel === undefined);
    store.clear("default"); host.dress(a);
    ok("!! clearing the assignment reverts the ship at the next dress (procedural, no model)", a.grp.userData.modelState.status === "procedural" && a.grp.userData.shipModel === undefined && a.segMeshes.every((s) => s.children.every((c) => c.visible)));
    host.dress(b); const rel = host.release(b);
    ok("release takes the model off and the state says procedural", rel === true && b.grp.userData.shipModel === undefined && b.grp.userData.modelState.status === "procedural");
    let t = false; try { H.createShipModelHost(THREE, {}); } catch (e) { t = true; }
    ok("a host without a store is refused", t);
})();
console.log("\n5. THE SOURCE");
{
    const src = fs.readFileSync(path.join(ENG, "render", "shipModels3d.mjs"), "utf8"), code = src.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");
    ok("!! shipModels3d.mjs has no DOM, no clock and no randomness in its code, and takes THREE as an argument (no import of three)", !/\b(document|window|navigator)\b/.test(code) && !/Math\.random|Date\.now|performance\.now|new Date\(/.test(code) && !/from ["'][^"']*three[^"']*["']/.test(code));
    ok("!! the default loader is the sub swap's (bytes through gpu/gltfDraco.js, so a Draco .glb loads)", H.defaultLoad === SUB3.defaultLoad && /gltfDraco/.test(fs.readFileSync(path.join(ENG, "render", "subModels3d.mjs"), "utf8")));
    ok("reportLines names the cut and the fallback", /cut by triangle centroid/.test(H.reportLines()[0]) && /fallback/.test(H.reportLines()[0]));
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
