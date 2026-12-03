// WebGLEngine/render/modelRig3d-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// SABOTAGED 2026-11-30 (the definitionGates naming rows), each alone on a backup copy of the module and restored (red rows by name): W1 reportLines reworded 1.
//
// Run: node render/modelRig3d-selfcheck.mjs      (~0.15 s, 143 ms alone in the shared record 2026-11-30, the real three.js in node, no browser)
//
// A PARTS MAP ON A DRESSED SHIP (render/modelRig3d.mjs; the gate plan is docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md section 4). The model here is SYNTHETIC: it carries the suggested rig's own node names
// (render/modelRigs.mjs RIGS[0]) at its parts' places, Y up with the bow at -X, every node at the origin with its geometry in place (as the real file's are: no pivots of their own). It is dressed by
// render/planeModels3d.mjs at the rig's facing (180) on a ship in the physics frame, and driven with the capital ship's own seats (physics/mechanics/capitalShip.mjs, gunSeats.dirAt).
//   1  APPLY    nothing moves on screen when the rig goes on; each turret's yaw pivot sits on its body's box (centre, floor) and its pitch pivot at its barrels' trunnion
//   2  YAW      a seat's yaw turns its turret about its own centre (the body's centre stays) and points the barrels along the seat's own direction (gunSeats.dirAt), fore (main-a) and aft (main-c)
//   2b MUZZLE   the muzzle is the barrels' far end and turns with the turret along gunSeats.dirAt (section 6.2)
//   3  PITCH    a seat's pitch raises the barrels about the trunnion by that angle (the trunnion stays)
//   4  DAMAGE   a dead gunner gives the turret CREW, a part shot out PART; a turret once dead stays dead
//   5  EXHAUST  the plume is the nozzle diameter x 2.5 at full thrust with every pod running, a third of that at half thrust with two of three, hidden at no thrust and when not flying, and starts at the nozzle's rear face
//   6  UNDO     revertPlaneModel undoes the rig first: every node back under its own parent where it was, the pivots and the plume gone; a seat the ship lacks leaves that turret rigid with a warning; a model one name
//               short is refused and nothing is built
// SABOTAGED 2026-11-30, each alone on a backup copy and restored (red rows by name): K1 the yaw pivot at the body's middle height 1 | K2 the trunnion at the barrels' centre 3 | K3 add for attach (the parts jump) 2 |
//   K4 the yaw backwards 3 | K5 the pitch axis flipped 2 | K6 a part shot out given the crew look 1 | K7 an unmanned turret never shown shot out 1 | K8 the plume blind to dead pods 1 | K9 the plume shown on a dead
//   ship 1 | K10 the plume from the nozzle's front 1 | K11 undo without unturning 1 | K12 undo not hooked to the revert 1 | K13 a short model not refused 1 | K14 raw names in the lookup 6.
//   FIRST PASS: K6 went 0 red (no row sent a turret straight to shot out: one does now) and K14 went 0 red because it threw OUTSIDE a row and the gate died with no verdict (every section now turns a throw into a
//   red row "the section ran to its end"). Both then red.
// FOUND BY THE PAGE GATE, NOT THIS ONE, AND FIXED IN THE MODULES: three.js's GLTFLoader sanitizes node names (dots removed), so the rig matched nothing on the page; render/modelRigs.mjs nodeKey is the comparison
//   now, and a row here applies the rig to a model with the loader's names.
// SECTION 6 OF THE NOTE (the muzzle), sabotaged the same way: K15 the muzzle at the trunnion 2 | K16 the muzzle not turned 1. None went 0 red.
"use strict";
import * as THREE from "../vendor/three/three.module.js";
import * as R from "./modelRigs.mjs";
import * as RG from "./modelRig3d.mjs";
import * as H from "./planeModels3d.mjs";
import * as CS from "../physics/mechanics/capitalShip.mjs";
import * as GS from "../physics/mechanics/gunSeats.mjs";

let fails = 0, n = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const J = JSON.stringify, near = (a, b, e = 1e-5) => Math.abs(a - b) < e, angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const RIG = R.RIGS[0], SHIP = CS.createCapitalShip(), seatOf = (id) => SHIP.seats.find((s) => s.id === id);
const BOX = { min: [-24, -4.4, -4.2], max: [24, 4.4, 8] };   // a drawn airframe's box, physics frame
const PART = new THREE.MeshStandardMaterial({ color: 0x1a1a1a }), CREW = new THREE.MeshStandardMaterial({ color: 0x5b6670 });

// the synthetic model, in ITS frame (Y up, bow -X): every node at the origin, the geometry translated into place
function model({ drop = null, loaderNames = false } = {}) {   // loaderNames: the names as three.js's GLTFLoader leaves them (what a page sees)
    const root = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: 0x808890 });
    const part = (name, size, at) => { if (name === drop) return; const g = new THREE.Group(); g.name = loaderNames ? R.nodeKey(name) : name; const geo = new THREE.BoxGeometry(...size); geo.translate(...at); g.add(new THREE.Mesh(geo, mat)); root.add(g); };
    part("hull", [32, 2, 4], [-2.8, 0, 0]);
    const tx = [-6.6, -3.6, 6.1], ty = [1.2, 1.7, 1.2], fore = [-1, -1, 1];   // the turrets' places as the real file has them; fore turrets' barrels toward the bow (-X), the aft one's toward +X
    RIG.turrets.forEach((t, i) => {
        part(t.body[0], [2.3, 0.75, 2.6], [tx[i], ty[i], 0]);
        for (const b of t.body.slice(1)) part(b, [0.05, 0.09, 2.4], [tx[i] + fore[i] * 0.4, ty[i] + 0.2, 0]);
        t.barrels.forEach((b, k) => part(b, [2.8, 0.2, 0.24], [tx[i] + fore[i] * 2.4, ty[i] + 0.15, (k - 1) * 0.33]));
    });
    part(RIG.exhaust[0], [3.2, 2.4, 2.2], [11.25, -1.6, 0]);
    return root;
}
function dressed({ drop = null, turn = false, loaderNames = false } = {}) {
    const g = new THREE.Group(); new THREE.Scene().add(g);
    if (turn) { g.position.set(300, -120, 40); g.quaternion.setFromEuler(new THREE.Euler(0.3, -0.5, 0.9)); }
    g.add(new THREE.Mesh(new THREE.BoxGeometry(48, 8.8, 12.2), new THREE.MeshStandardMaterial()));   // the drawn airframe stand-in
    H.applyPlaneModel(THREE, g, model({ drop, loaderNames }), { url: "x.glb", yaw: RIG.yaw, up: RIG.up, name: "synthetic", licence: "CC0-1.0" }, { kind: BOX, keepColours: true });
    return g;
}
const inGroup = (g, obj) => { g.updateMatrixWorld(true); const b = new THREE.Box3(), inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), T = new THREE.Matrix4(), v = new THREE.Vector3(); obj.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; T.multiplyMatrices(inv, m.matrixWorld); for (let k = 0; k < p.count; k++) b.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(T)); }); return b; };
const named = (g, name) => { let f = null; g.traverse((o) => { if (!f && o.name === name) f = o; }); return f; };
const nodesOf = (t) => [...t.body, ...t.barrels];
const centreOf = (g, names) => { const b = new THREE.Box3(); for (const nm of names) b.union(inGroup(g, named(g, nm))); return b.getCenter(new THREE.Vector3()); };
const seats = (o) => SHIP.seats.map((s) => ({ id: s.id, yaw: 0, pitch: 0, state: "ok", ...(o[s.id] || {}) }));

console.log("modelRig3d-selfcheck -- a parts map on a dressed ship\n");
console.log("1. APPLY");
try {
    {
    const g = dressed(), all = [...RIG.requires, "hull"], before = all.map((nm) => inGroup(g, named(g, nm)));
    const rig = RG.applyRig(THREE, g, RIG, { seats: SHIP.seats, deadMaterial: PART, crewMaterial: CREW });
    const after = all.map((nm) => inGroup(g, named(g, nm))), same = before.every((b, i) => b.min.distanceTo(after[i].min) < 1e-5 && b.max.distanceTo(after[i].max) < 1e-5);
    ok("!! NOTHING MOVES on screen when the rig goes on (every part's box in the ship's frame is where it was)", same && rig.turrets.length === 3 && g.userData.rig === rig);
    const t = rig.turrets[0], bb = (() => { const b = new THREE.Box3(); for (const nm of RIG.turrets[0].body) b.union(before[all.indexOf(nm)]); return b; })();
    ok("!! main-a's yaw pivot is on its body's box: its centre in x and y, its floor in z", near(t.yaw.position.x, (bb.min.x + bb.max.x) / 2) && near(t.yaw.position.y, (bb.min.y + bb.max.y) / 2) && near(t.yaw.position.z, bb.min.z), J([t.yaw.position.toArray(), bb.min.toArray(), bb.max.toArray()]));
    const rb = (() => { const b = new THREE.Box3(); for (const nm of RIG.turrets[0].barrels) b.union(before[all.indexOf(nm)]); return b; })(), tr = new THREE.Vector3().addVectors(t.yaw.position, t.pitch.position);
    ok("!! its pitch pivot is the barrels' TRUNNION: their box end nearest the turret along the seat's rest (+X for main-a, so the box's least x), at their centre height", near(tr.x, rb.min.x) && near(tr.z, (rb.min.z + rb.max.z) / 2) && near(tr.y, (rb.min.y + rb.max.y) / 2), J([tr.toArray(), rb.min.toArray(), rb.max.toArray()]));
    ok("the turrets are fore to aft in the ship's frame once dressed (the model's bow turned to +X): main-a forward of main-b forward of main-c", rig.turrets[0].yaw.position.x > rig.turrets[1].yaw.position.x && rig.turrets[1].yaw.position.x > rig.turrets[2].yaw.position.x);
    }
} catch (e) { ok("the section ran to its end (a throw is a red row, not a dead gate)", false, "threw: " + e.message); }
console.log("\n2. YAW");
try {
for (const [id, k] of [["main-a", 0], ["main-c", 2]]) {
    const g = dressed({ turn: k === 2 }), rig = RG.applyRig(THREE, g, RIG, { seats: SHIP.seats }), t = RIG.turrets[k];
    const body0 = centreOf(g, t.body); rig.update({ seats: seats({ [id]: { yaw: 0.5 } }) });
    const body1 = centreOf(g, t.body), piv = rig.turrets[k].yaw.position, bar = centreOf(g, t.barrels), d = GS.dirAt(seatOf(id), 0.5, 0);
    ok(`!! ${id}${k === 2 ? " (the AFT turret, on a turned, moved ship)" : ""}: a yaw of 0.5 turns it about its own centre (the body's centre stays in x and y) and points its barrels along the seat's own direction (gunSeats.dirAt)`,
        near(Math.hypot(body1.x - piv.x, body1.y - piv.y), Math.hypot(body0.x - piv.x, body0.y - piv.y), 1e-4) && near(angle(Math.atan2(bar.y - piv.y, bar.x - piv.x) - Math.atan2(d[1], d[0])), 0, 1e-4), J({ dir: d, bar: bar.toArray() }));
    }
} catch (e) { ok("the section ran to its end (a throw is a red row, not a dead gate)", false, "threw: " + e.message); }
console.log("\n2b. THE MUZZLE (section 6.2)");
try {
    const g = dressed(), rig = RG.applyRig(THREE, g, RIG, { seats: SHIP.seats }), rb = (() => { const b = new THREE.Box3(); for (const nm of RIG.turrets[0].barrels) b.union(inGroup(g, named(g, nm))); return b; })();
    const m0 = rig.muzzle("main-a");
    ok("!! at rest main-a's muzzle is its barrels' FAR end along the seat's rest (+X: the box's greatest x), at their centre height", near(m0[0], rb.max.x) && near(m0[1], (rb.min.y + rb.max.y) / 2) && near(m0[2], (rb.min.z + rb.max.z) / 2), J([m0, rb.min.toArray(), rb.max.toArray()]));
    rig.update({ seats: seats({ "main-a": { yaw: 0.6, pitch: 0.25 } }) });
    const m1 = rig.muzzle("main-a"), t = rig.turrets[0], tr = new THREE.Vector3().addVectors(t.yaw.position, t.pitch.position.clone().applyQuaternion(t.yaw.quaternion)), v = new THREE.Vector3(...m1).sub(tr).normalize(), d = GS.dirAt(seatOf("main-a"), 0.6, 0.25);
    ok("!! as the turret turns the muzzle turns with it: from the trunnion it lies along gunSeats.dirAt(seat, yaw, pitch); a seat the rig does not drive has none", v.distanceTo(new THREE.Vector3(...d)) < 1e-3 && rig.muzzle("pd-p1") === null, J({ d, v: v.toArray() }));
} catch (e) { ok("the section ran to its end (a throw is a red row, not a dead gate)", false, "threw: " + e.message); }
console.log("\n3. PITCH");
try {
    {
    const g = dressed(), rig = RG.applyRig(THREE, g, RIG, { seats: SHIP.seats }), t = rig.turrets[0], trunnion = () => { g.updateMatrixWorld(true); return t.pitch.getWorldPosition(new THREE.Vector3()); };
    const tr0 = trunnion(), bar0 = centreOf(g, RIG.turrets[0].barrels);
    rig.update({ seats: seats({ "main-a": { pitch: 0.3 } }) });
    const tr1 = trunnion(), bar1 = centreOf(g, RIG.turrets[0].barrels), el0 = Math.atan2(bar0.z - tr0.z, Math.hypot(bar0.x - tr0.x, bar0.y - tr0.y)), el1 = Math.atan2(bar1.z - tr1.z, Math.hypot(bar1.x - tr1.x, bar1.y - tr1.y));
    ok("!! a pitch of 0.3 raises main-a's barrels about the trunnion by 0.3 (the trunnion stays; the elevation of the barrels' centre goes from 0 to 0.3)", tr0.distanceTo(tr1) < 1e-5 && near(el0, 0, 1e-4) && near(el1, 0.3, 1e-4), J([el0, el1]));
    rig.update({ seats: seats({ "main-a": { yaw: -0.4, pitch: 0.2 } }) }); const bar2 = centreOf(g, RIG.turrets[0].barrels), tp = t.yaw.position, d = GS.dirAt(seatOf("main-a"), -0.4, 0.2), v = new THREE.Vector3().subVectors(bar2, new THREE.Vector3().addVectors(tp, t.pitch.position.clone().applyQuaternion(t.yaw.quaternion)));
    ok("!! yaw and pitch together point the barrels along gunSeats.dirAt(seat, yaw, pitch)", v.normalize().distanceTo(new THREE.Vector3(...d)) < 1e-3, J({ d, v: v.toArray() }));
    }
} catch (e) { ok("the section ran to its end (a throw is a red row, not a dead gate)", false, "threw: " + e.message); }
console.log("\n4. DAMAGE");
try {
    {
    const g = dressed(), rig = RG.applyRig(THREE, g, RIG, { seats: SHIP.seats, deadMaterial: PART, crewMaterial: CREW }), mats = () => rig.turrets[0].meshes.map((m) => m.material);
    const own = mats()[0]; rig.update({ seats: seats({ "main-a": { state: "crew" } }) }); const c = mats();
    rig.update({ seats: seats({ "main-a": { state: "dead" } }) }); const d = mats();
    rig.update({ seats: seats({ "main-a": { state: "ok" } }) }); const e = mats();
    const g2 = dressed(), rig2 = RG.applyRig(THREE, g2, RIG, { seats: SHIP.seats, deadMaterial: PART, crewMaterial: CREW }); rig2.update({ seats: seats({ "main-c": { state: "dead" } }) });
    ok("!! a turret shot out STRAIGHT away (no dead gunner first) gives the model PART", rig2.turrets[2].meshes.every((m) => m.material === PART));
    ok("!! a dead gunner gives main-a's model CREW, the part shot out PART, and a dead turret stays dead; main-b untouched", own !== CREW && c.every((m) => m === CREW) && d.every((m) => m === PART) && e.every((m) => m === PART) && rig.turrets[1].meshes.every((m) => m.material !== PART && m.material !== CREW));
    }
} catch (e) { ok("the section ran to its end (a throw is a red row, not a dead gate)", false, "threw: " + e.message); }
console.log("\n5. EXHAUST");
try {
    {
    const g = dressed(), rig = RG.applyRig(THREE, g, RIG, { seats: SHIP.seats }), p = rig.plume, nb = inGroup(g, named(g, RIG.exhaust[0])), dia = Math.min(nb.max.y - nb.min.y, nb.max.z - nb.min.z);
    rig.update({ thrust: 1, running: 1, live: true }); const full = [p.group.visible, p.group.scale.x];
    rig.update({ thrust: 0.5, running: 2 / 3, live: true }); const part = [p.group.visible, p.group.scale.x];
    rig.update({ thrust: 0, running: 1, live: true }); const none = p.group.visible; rig.update({ thrust: 1, running: 1, live: false }); const dead = p.group.visible;
    ok("!! the plume: the nozzle's diameter x 2.5 at full thrust with every pod running, a third of that at half thrust on two of three pods, hidden at no thrust and when not flying", full[0] && near(full[1], dia * RG.PLUME_LENGTH) && part[0] && near(part[1], dia * RG.PLUME_LENGTH / 3) && !none && !dead, J({ full, part, dia }));
    rig.update({ thrust: 1, running: 1, live: true }); const pb = inGroup(g, p.group);
    ok("!! it starts at the nozzle's REAR face (the stern is -X once dressed) and points aft", near(pb.max.x, nb.min.x, 1e-4) && pb.min.x < nb.min.x - dia, J([pb.min.x, pb.max.x, nb.min.x]));
    }
} catch (e) { ok("the section ran to its end (a throw is a red row, not a dead gate)", false, "threw: " + e.message); }
console.log("\n6. UNDO");
try {
    {
    const g = dressed(), parents = new Map(RIG.requires.map((nm) => [nm, named(g, nm).parent])), before = RIG.requires.map((nm) => inGroup(g, named(g, nm)));
    const rig = RG.applyRig(THREE, g, RIG, { seats: SHIP.seats }); rig.update({ seats: seats({ "main-a": { yaw: 1, pitch: 0.4 }, "main-c": { yaw: -0.7 } }), thrust: 1 });
    rig.undo();
    const after = RIG.requires.map((nm) => inGroup(g, named(g, nm)));
    ok("!! undo puts every node back under its own parent WHERE IT WAS (after the turrets were turned), and removes the pivots and the plume", RIG.requires.every((nm) => named(g, nm).parent === parents.get(nm)) && before.every((b, i) => b.min.distanceTo(after[i].min) < 1e-4 && b.max.distanceTo(after[i].max) < 1e-4)
        && !named(g, "rigPlume") && !named(g, "rigYaw:main-a") && g.userData.rig === undefined);
    const g2 = dressed(); RG.applyRig(THREE, g2, RIG, { seats: SHIP.seats }).update({ seats: seats({ "main-b": { yaw: 0.8 } }) });
    let order = []; const pm = g2.userData.planeModel; pm.onRevert.push(() => order.push(g2.children.includes(pm.wrap) ? "wrap still on" : "wrap gone"));
    H.revertPlaneModel(g2);
    ok("!! revertPlaneModel undoes the rig FIRST (the hooks run while the wrap is still on), then takes the model off: no pivots, no rig, no model", J(order) === J(["wrap still on"]) && !named(g2, "rigYaw:main-b") && g2.userData.rig === undefined && g2.userData.planeModel === undefined);
    const g3 = dressed(), less = RG.applyRig(THREE, g3, RIG, { seats: SHIP.seats.filter((s) => s.id !== "main-b") });
    ok("!! a seat the ship lacks leaves that turret rigid, with a warning naming it", less.turrets.length === 2 && less.warnings.some((w) => /main-b/.test(w)));
    const g4 = dressed({ drop: RIG.turrets[2].barrels[1] }); let msg = "";
    try { RG.applyRig(THREE, g4, RIG, { seats: SHIP.seats }); } catch (e) { msg = e.message; }
    ok("!! a model ONE name short is refused, naming what it lacks, and nothing is built", /lacks 1 of the rig's nodes/.test(msg) && !named(g4, "rigYaw:main-a") && g4.userData.rig === undefined, msg);
    const g5 = dressed({ loaderNames: true }); let r5 = null, m5 = ""; try { r5 = RG.applyRig(THREE, g5, RIG, { seats: SHIP.seats }); } catch (e) { m5 = e.message; }
    ok("!! the rig applies to a model whose names are AS THE LOADER LEAVES THEM (a page's every model): three turrets and the plume", r5 && r5.turrets.length === 3 && !!r5.plume, m5);
    let t2 = ""; try { RG.applyRig(THREE, new THREE.Group(), RIG, {}); } catch (e) { t2 = e.message; }
    ok("a group that wears no model is refused", /wears no model/.test(t2));
    }
} catch (e) { ok("the section ran to its end (a throw is a red row, not a dead gate)", false, "threw: " + e.message); }
{   // 2026-11-30 (definitionGates): reportLines by name
    let lines = null; try { lines = RG.reportLines(); } catch (e) { lines = null; }
    ok("reportLines: one or more lines, each a string, the first saying what the module applies", Array.isArray(lines) && lines.length > 0 && lines.every((l) => typeof l === "string") && /^\[modelRig3d\] a parts map applied/.test(lines[0]), lines && lines[0]);
}
console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
