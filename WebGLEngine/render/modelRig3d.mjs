// WebGLEngine/render/modelRig3d.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE THREE.JS HALF OF A PARTS MAP (docs/SPACE-BATTLESHIP-GLB-MODEL-SWAP.md sections 2.4-2.6; the rigs are render/modelRigs.mjs). `applyRig` works on a group already dressed by render/planeModels3d.mjs (its record
// `userData.planeModel`), in the GROUP'S OWN FRAME (the physics frame: nose +X, up +Z):
//   - each turret gets a YAW pivot at the centre of its body's box (x, y) on the box's floor (z), and a PITCH pivot under it at its barrels' TRUNNION (the barrels' box end nearest the turret along the seat's rest
//     direction, at the barrels' centre height). The model's nodes are moved under the pivots with `attach`, so NOTHING MOVES ON SCREEN when the rig is applied (a model whose nodes carry no pivot of their own -- the
//     suggested Yamato's are all identity -- gets one this way).
//   - `update` turns the yaw pivot about +Z by the seat's yaw and the pitch pivot about (rest x up) by the seat's pitch (gunSeats: both measured from the seat's rest), and on a seat's part shot out or gunner dead
//     gives that turret's meshes the dead or crew material, once, as the page does its drawn turrets (they are never turned back: the page's own death code may have darkened them since).
//   - the EXHAUST: an additive plume at the nozzle's rear face pointing -X, its length the nozzle's diameter x PLUME_LENGTH x thrust x the share of pods running; hidden when not flying or not thrusting.
//   - `undo` (also run by revertPlaneModel through the record's onRevert) puts every node back under its own parent where it was, and removes the pivots and the plume.
"use strict";
import { nodeKey } from "./modelRigs.mjs";

export const PLUME_LENGTH = 2.5;

const boxIn = (THREE, group, nodes) => {   // the box of every mesh under `nodes`, point by point, in the group's frame
    group.updateMatrixWorld(true);
    const b = new THREE.Box3(), inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), T = new THREE.Matrix4(), v = new THREE.Vector3();
    for (const node of nodes) node.traverse((m) => { const p = m.isMesh && m.geometry && m.geometry.attributes.position; if (!p) return; T.multiplyMatrices(inv, m.matrixWorld); for (let k = 0; k < p.count; k++) b.expandByPoint(v.fromBufferAttribute(p, k).applyMatrix4(T)); });
    return b;
};
const meshesUnder = (nodes) => { const out = []; for (const n of nodes) n.traverse((m) => { if (m.isMesh) out.push(m); }); return out; };

/**
 * Apply `rig` to a dressed group. `seats` are the ship's seats ({ id, rest, upv }; physics/mechanics/gunSeats.mjs), deadMaterial / crewMaterial the page's. Throws (and builds nothing) when the group has no model or the
 * model lacks a node the rig requires. Answers the rig instance { rig, turrets [{ seat, yaw (pivot), pitch (pivot), meshes, rest, axis, state }], plume, update(fight), undo(), warnings }.
 */
export function applyRig(THREE, group, rig, { seats = [], deadMaterial = null, crewMaterial = null, plumeColor = 0x9fd8ff } = {}) {
    const pm = group.userData.planeModel;
    if (!pm) throw new Error("modelRig3d.applyRig: the group wears no model");
    const byKey = new Map(); pm.wrap.traverse((n) => { if (n.name && !byKey.has(nodeKey(n.name))) byKey.set(nodeKey(n.name), n); });   // the loader sanitizes names: compare on render/modelRigs.mjs nodeKey
    const byName = { get: (nm) => byKey.get(nodeKey(nm)) }, lacking = rig.requires.filter((n) => !byKey.has(nodeKey(n)));
    if (lacking.length) throw new Error(`modelRig3d.applyRig: the model lacks ${lacking.length} of the rig's nodes (${lacking.slice(0, 3).join(", ")})`);
    const moved = [], built = [], warnings = [], turrets = [];
    for (const t of rig.turrets) {
        const seat = seats.find((s) => s.id === t.seat);
        if (!seat) { warnings.push(`the ship has no seat ${t.seat}: that turret is rigid`); continue; }
        const body = t.body.map((n) => byName.get(n)), barrels = t.barrels.map((n) => byName.get(n));
        const bb = boxIn(THREE, group, body), rb = boxIn(THREE, group, barrels), rest = new THREE.Vector3(...seat.rest).normalize(), up = new THREE.Vector3(...seat.upv).normalize();
        const yaw = new THREE.Group(); yaw.name = `rigYaw:${t.seat}`; yaw.position.set((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, bb.min.z); group.add(yaw); built.push(yaw);
        const c = rb.getCenter(new THREE.Vector3()); let lo = Infinity, hi = -Infinity;   // the trunnion: the barrels' box end nearest the turret along the rest direction, at the barrels' centre height; the muzzle: the far end
        for (const x of [rb.min.x, rb.max.x]) for (const y of [rb.min.y, rb.max.y]) for (const z of [rb.min.z, rb.max.z]) { const p = new THREE.Vector3(x, y, z).dot(rest); lo = Math.min(lo, p); hi = Math.max(hi, p); }
        const trunnion = c.clone().addScaledVector(rest, lo - c.dot(rest));
        const pitch = new THREE.Group(); pitch.name = `rigPitch:${t.seat}`; pitch.position.copy(trunnion).sub(yaw.position); yaw.add(pitch);
        group.updateMatrixWorld(true);
        for (const n of body) { moved.push([n, n.parent]); yaw.attach(n); }
        for (const n of barrels) { moved.push([n, n.parent]); pitch.attach(n); }
        turrets.push({ seat: t.seat, yaw, pitch, rest: rest.toArray(), far: c.clone().addScaledVector(rest, hi - c.dot(rest)).sub(trunnion), axis: new THREE.Vector3().crossVectors(rest, up).normalize(), meshes: meshesUnder([...body, ...barrels]), state: "ok" });
    }
    let plume = null;
    if (rig.exhaust && rig.exhaust.length) {
        const nb = boxIn(THREE, group, rig.exhaust.map((n) => byName.get(n))), dia = Math.min(nb.max.y - nb.min.y, nb.max.z - nb.min.z);
        const g = new THREE.Group(); g.name = "rigPlume"; g.position.set(nb.min.x, (nb.min.y + nb.max.y) / 2, (nb.min.z + nb.max.z) / 2);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(dia * 0.4, 1, 18, 1, true), new THREE.MeshBasicMaterial({ color: plumeColor, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
        cone.rotation.z = Math.PI / 2; cone.position.x = -0.5; g.add(cone); g.visible = false; group.add(g); built.push(g);
        plume = { group: g, cone, max: dia * PLUME_LENGTH, length: 0 };
    }
    const inst = {
        rig, turrets, plume, warnings,
        /** fight: { seats: [{ id, yaw, pitch, state: "ok" | "dead" | "crew" }], thrust (0..1, of the ship's most), running (0..1, the share of pods), live } */
        update({ seats: now = [], thrust = 0, running = 1, live = true } = {}) {
            const q = new THREE.Quaternion();
            for (const t of turrets) {
                const s = now.find((x) => x.id === t.seat); if (!s) continue;
                t.yaw.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), s.yaw || 0);
                t.pitch.quaternion.copy(q.setFromAxisAngle(t.axis, s.pitch || 0));
                if (s.state !== t.state && t.state === "ok" && (s.state === "dead" || s.state === "crew")) { const m = s.state === "dead" ? deadMaterial : crewMaterial; if (m) for (const x of t.meshes) x.material = m; t.state = s.state; }
                else if (s.state === "dead" && t.state === "crew") { if (deadMaterial) for (const x of t.meshes) x.material = deadMaterial; t.state = "dead"; }
            }
            if (plume) { const f = Math.max(0, Math.min(1, thrust)) * Math.max(0, Math.min(1, running)); plume.length = live && f > 0 ? plume.max * f : 0; plume.group.visible = plume.length > 0; if (plume.length > 0) plume.group.scale.set(plume.length, 1, 1); }
        },
        /** The turret's MODEL muzzle now, in the ship's frame: the barrels' far end, turned with the turret (section 6.2), or null for a seat the rig does not drive. */
        muzzle(seat) {
            const t = turrets.find((x) => x.seat === seat); if (!t) return null;
            return t.far.clone().applyQuaternion(t.pitch.quaternion).add(t.pitch.position).applyQuaternion(t.yaw.quaternion).add(t.yaw.position).toArray();
        },
        undo() {
            for (const t of turrets) { t.yaw.quaternion.identity(); t.pitch.quaternion.identity(); }
            group.updateMatrixWorld(true);
            for (const [n, parent] of moved.splice(0).reverse()) parent.attach(n);
            for (const b of built.splice(0)) { group.remove(b); b.traverse((x) => { if (x.isMesh) { x.geometry.dispose(); x.material.dispose(); } }); }
            if (group.userData.rig === inst) delete group.userData.rig;
        },
    };
    pm.onRevert.push(() => inst.undo());
    group.userData.rig = inst;
    return inst;
}

export function reportLines() {
    return [`[modelRig3d] a parts map applied to a dressed model: a yaw pivot per turret on its body's floor, a pitch pivot at its barrels' trunnion (nothing moves when applied), the seat's yaw and pitch each frame, the dead and crew materials once; an exhaust plume ${PLUME_LENGTH} nozzle diameters at full thrust; undone before the model is reverted`];
}
