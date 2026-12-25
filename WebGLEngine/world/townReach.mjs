// WebGLEngine/world/townReach.mjs -- 2026-12-24 -- AN ARM THAT REACHES: brings the hand of any body in Avatar Town to a place, after its clip has moved it.
//
// Two bones and the law of cosines (anim/ik.mjs has the same with its proofs). The shoulder turns so that the elbow lies on the side it is told to, the elbow so that the hand arrives; no bone
// is stretched, so a place too far off is reached toward and not at. It works on the bones as the clip left them this frame, so the rest of the body goes on moving.
//
// WHOSE ARMS: armsOf looks for a forearm by its name in the usual ways of naming one (the engine's own rigs, Unreal's, Mixamo's, VRM's, Blender's), and takes the bone above it as the upper arm
// and the one below as the hand. A body with none is left alone: the thing it would hold hovers before it.
// Used by the camera an avatar holds (world/townCamera.mjs) and by hands from a headset (ui/townHeadset.mjs). Gate: tools/ship/townCamera-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js";

const FORE = /fore_?arm|lower_?arm|elbow/i, HAND = /hand|wrist|palm/i, FINGER = /thumb|index|middle|ring|pinky|little|finger/i;
/** "l", "r" or "" for a bone's name. */
export function sideOf(name) { const n = String(name || ""); if (/right/i.test(n)) return "r"; if (/left/i.test(n)) return "l"; const m = /(?:^|[_\-. ])([lr])(?:[_\-. ]|\d|$)/i.exec(n); return m ? m[1].toLowerCase() : /[a-z0-9]R\d*$/.test(n) ? "r" : /[a-z0-9]L\d*$/.test(n) ? "l" : ""; }
/** The arms of a body: { l, r }, each { upper, fore, hand } or null. */
export function armsOf(root) {
    const out = { l: null, r: null }; root.traverse((o) => { if (!FORE.test(o.name) || FINGER.test(o.name) || /twist|roll|target|pole|ik$/i.test(o.name)) return; const side = sideOf(o.name); if (!side || out[side] || !o.parent || !o.parent.isBone) return; const under = o.children.filter((c) => c.isBone && !/twist|roll/i.test(c.name)), hand = under.find((c) => HAND.test(c.name)) || under[0]; if (hand) out[side] = { upper: o.parent, fore: o, hand, side }; }); return out;
}
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), a = V(), b = V(), c = V(), dir = V(), bend = V(), elbow = V(), end = V(), from = V(), to = V(), q = Q(), up = Q(), was = [Q(), Q(), Q()];
const N = V(), D = Q(), C = Q();
/** Turns a bone by a turn given in the world. */
export const turn = (bone, by) => { bone.parent.getWorldQuaternion(up); bone.quaternion.premultiply(q.copy(up).invert().multiply(by).multiply(up)); bone.updateMatrixWorld(true); }, by = Q();
/**
 * 2026-12-24 -- turns a body that stands side-on in its file to the front, +z, and says by how much. Told from its shoulders, the left one on its left. The rigged person's file faces +x, and until
 * now Ada and Bo stood side-on to whoever they turned to. Half a turn is left alone: that is as often a rig whose left is called right.
 */
export function squareUp(root) {
    const arms = armsOf(root); if (!arms.l || !arms.r) return 0; root.updateWorldMatrix(true, true); arms.l.upper.getWorldPosition(a).sub(arms.r.upper.getWorldPosition(b)); const front = Math.atan2(-a.z, a.x); if (a.x * a.x + a.z * a.z < 1e-8 || Math.abs(Math.cos(front)) > 0.7) return 0;
    root.quaternion.premultiply(q.setFromAxisAngle(c.set(0, 1, 0), -front)); root.updateMatrixWorld(true); return -front;
}
/** How long an arm is, from shoulder to hand, in the world. */
export function reachOf(arm) { arm.upper.updateWorldMatrix(true, true); return arm.upper.getWorldPosition(a).distanceTo(arm.fore.getWorldPosition(b)) + b.distanceTo(arm.hand.getWorldPosition(c)); }
/**
 * Brings the hand to `target` (world), with the elbow toward `pole` (a direction in the world). much: 0 leaves the arm as the clip has it, 1 is all the way. turned: how the hand should be turned in the
 * world, or null to leave it as the arm carries it. share: how much of the turn about the forearm's own length the forearm takes, as a real one does, so that the skin at the wrist is not wrung.
 * Returns where the hand would be at much = 1.
 */
export function reach(arm, target, pole, { much = 1, turned = null, share = 0 } = {}) {
    const { upper, fore, hand } = arm; upper.updateWorldMatrix(true, true); upper.getWorldPosition(a); fore.getWorldPosition(b); hand.getWorldPosition(c); const l1 = a.distanceTo(b), l2 = b.distanceTo(c); if (!(l1 > 1e-6 && l2 > 1e-6)) return target; [upper, fore, hand].forEach((o, i) => was[i].copy(o.quaternion));
    dir.subVectors(target, a); const d = Math.max(Math.abs(l1 - l2) + 1e-3 * (l1 + l2), Math.min(0.999 * (l1 + l2), dir.length())); if (dir.lengthSq() < 1e-10) dir.set(0, -1, 0); dir.normalize(); bend.copy(pole).addScaledVector(dir, -pole.dot(dir)); if (bend.lengthSq() < 1e-8) bend.set(0, -1, 0).addScaledVector(dir, dir.y); if (bend.lengthSq() < 1e-8) bend.set(1, 0, 0); bend.normalize();
    const cos = Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))), sin = Math.sqrt(1 - cos * cos); elbow.copy(a).addScaledVector(dir, l1 * cos).addScaledVector(bend, l1 * sin); end.copy(a).addScaledVector(dir, d);
    turn(upper, by.setFromUnitVectors(from.subVectors(b, a).normalize(), to.subVectors(elbow, a).normalize())); fore.getWorldPosition(b); hand.getWorldPosition(c); turn(fore, by.setFromUnitVectors(from.subVectors(c, b).normalize(), to.subVectors(end, b).normalize()));
    if (turned && share) { N.subVectors(end, b).normalize(); hand.getWorldQuaternion(C); D.copy(turned).multiply(C.invert()); let a9 = 2 * Math.atan2(D.x * N.x + D.y * N.y + D.z * N.z, D.w); a9 -= 2 * Math.PI * Math.round(a9 / (2 * Math.PI)); const near = a9 + 2 * Math.PI * Math.round(((arm.twist || 0) - a9) / (2 * Math.PI)); arm.twist = a9 = Math.abs(near) < 1.35 * Math.PI ? near : a9; turn(fore, by.setFromAxisAngle(N, share * a9)); }   // the way round it went last time, so that it does not flip over when the two ways are equally far
    if (turned) { fore.getWorldQuaternion(up); hand.quaternion.copy(up.invert().multiply(turned)); }
    if (much < 1) [upper, fore, hand].forEach((o, i) => o.quaternion.slerpQuaternions(was[i], q.copy(o.quaternion), much)); upper.updateMatrixWorld(true); return end;
}
/**
 * Holds an arm where it is told to, for as long as it is told to, and then gives it back to the clip. A clip that stands still does not write its bones anew at every frame, so what was reached last
 * time is taken back before the next reach; a third of a second to raise the arm, and as long to let it down.
 */
export function createGrip(arm) {
    const bones = [arm.upper, arm.fore, arm.hand], plain = bones.map((o) => o.quaternion.clone()), bent = bones.map((o) => o.quaternion.clone()); let much = 0;
    return {
        arm, get much() { return much; },
        /** want 1 holds, 0 lets go. `target` may be left out when letting go: the arm comes down from where it was. */
        step(dt, want, target = this.last, pole = this.pole, turned = null, share = 0) {
            bones.forEach((o, i) => { if (o.quaternion.equals(bent[i])) o.quaternion.copy(plain[i]); plain[i].copy(o.quaternion); }); much = want ? Math.min(1, much + 3.2 * dt) : Math.max(0, much - 3.2 * dt);
            if (target && pole) { (this.last ||= V()).copy(target); (this.pole ||= V()).copy(pole); if (much > 0) reach(arm, target, pole, { much: much * much * (3 - 2 * much), turned, share }); } bones.forEach((o, i) => bent[i].copy(o.quaternion)); return much;
        },
        last: null, pole: null,
    };
}
