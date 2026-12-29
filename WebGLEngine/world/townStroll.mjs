// WebGLEngine/world/townStroll.mjs -- 2026-12-25 -- A WALK FOR A FIGURE THAT CAME WITHOUT ONE. Ada and Bo wear the rigged person (vendor/emotes), which has 36 emotes and not one step; until now they
// stood where they were put, and whoever wore the figure slid along.
//
// HOW IT WALKS, in the order in which it is worked out:
//   the feet    a foot that is on the ground stays where it is while the body goes on over it: heel first, flat, and off over the ball of the foot. Then it swings forward. Nothing slides.
//   the hips    are as low as the legs' reach has them, a little lower when both feet are down, over the leg that carries, and turn with the leg in front.
//   the rest    the chest turns against the hips and the arms swing against the legs, more the faster it goes.
//   standing    it breathes, and its head does not hold quite still.
// How long a stride is follows from the speed and the length of the leg as it does for walking animals of any size (R. McN. Alexander's dynamic similarity: 2.3 legs times the Froude number to the 0.3);
// past about two metres a second it runs. The figures for the angles are mine, by eye. The knees are worked out with world/townReach.mjs. Gate: tools/ship/townTv-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js"; import { armsOf, reach, reachOf, sideOf, turn } from "./townReach.mjs";

export const CALF = /calf|shin|lower_?leg|(?<!up_?|upper_?)leg(?![a-z])/i, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), soft = (k) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); }, mix = (a, b, k) => a + (b - a) * k, TAU = 2 * Math.PI;
/** The legs of a figure: { l, r }, each { upper, fore, hand } (thigh, calf and foot, by the names townReach's solver uses) and toes, or null. */
export function legsOf(root) { const out = { l: null, r: null }; root.traverse((o) => { if (!o.isBone || !CALF.test(o.name) || /twist|roll|target|pole|ik$/i.test(o.name)) return; const side = sideOf(o.name); if (!side || out[side] || !o.parent || !o.parent.isBone) return; const foot = o.children.find((c) => c.isBone && !/twist|roll/i.test(c.name)); if (foot) out[side] = { upper: o.parent, fore: o, hand: foot, side, toes: foot.children.find((c) => c.isBone) || null }; }); return out; }
/** How legs of `leg` metres go at v metres a second: the stride (two steps) in metres, the part of it each foot is on the ground, how much of it is running (0 to 1), and strides a second. */
export function gaitAt(v, leg) { const froude = v * v / (9.81 * leg), stride = Math.max(0.25 * leg, 2.3 * leg * froude ** 0.3), run = soft((froude - 0.4) / 0.8); return { stride, duty: mix(0.62, 0.36, run), run, beat: v / stride }; }
/**
 * Where a foot is at p of its round, 0 to 1, from one coming down of its heel to the next: the ball of the foot, `on` metres before the hips and `up` over the ground, and `tip`, how far its toes point down.
 * foot: from the ankle to the ball. While it is on the ground (p < duty) `on` falls by just as much as the body goes.
 */
export function footAt(p, { stride, duty, run }, foot) {
    const lead = 0.42 * duty * stride, strike = mix(0.3, 0.08, run), off = mix(0.68, 0.95, run), heel = 1.45 * foot;
    if (p < duty) { const q = p / duty, tip = q < 0.16 ? -strike * (1 - soft(q / 0.16)) : off * soft((q - 0.55) / 0.55) ** 1.2; return { on: lead - p * stride, up: heel * Math.sin(Math.max(0, -tip)), tip, down: true }; }
    const u = (p - duty) / (1 - duty), a = lead - duty * stride, m = -0.6 * stride * (1 - duty), u2 = u * u, u3 = u2 * u, off1 = off * soft(0.45 / 0.55) ** 1.2, tip = mix(off1, -strike, soft(u)) + (0.12 + 0.75 * run) * Math.sin(Math.PI * Math.min(1, 1.25 * u)) ** 2 * (u < 0.8 ? 1 : 0);
    return { on: (2 * u3 - 3 * u2 + 1) * a + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * lead + (u3 - u2) * m, up: (0.3 + 1.6 * run) * foot * Math.sin(Math.PI * u) ** 1.3 + heel * Math.sin(Math.max(0, -tip)), tip, down: false };
}
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), M = new THREE.Matrix4();
/** What the clips made of a figure this frame. A clip that stands still does not write its bones anew, so whatever is done to them after it has to be taken back before the next. put() before the mixer, take() after it. */
export function createRest(root) { const all = []; root.traverse((o) => { if (o.isBone) all.push([o, o.quaternion.clone(), o.position.clone()]); }); return { put() { for (const [o, q, p] of all) { o.quaternion.copy(q); o.position.copy(p); } }, take() { for (const [o, q, p] of all) { q.copy(o.quaternion); p.copy(o.position); } } }; }

/** Walks a figure that faces +z in its pivot, or gives null for one with no legs to do it with. step() comes after the clips and after the pivot is where it is to be. */
export function createStroll(root, pivot) {
    const legs = legsOf(root); if (!legs.l || !legs.r || legs.l.upper.parent !== legs.r.upper.parent || !legs.l.upper.parent.isBone) return null; const hips = legs.l.upper.parent, arms = armsOf(root), both = [legs.l, legs.r];
    // how the figure is made, from the pose its skin was fitted in: how long its legs are, how high its ankles, how far apart its hips, and how its feet lie when they are flat
    let skin = null; root.traverse((o) => { if (!skin && o.isSkinnedMesh && o.skeleton.bones.includes(legs.l.hand)) skin = o; }); if (!skin || !skin.skeleton.bones.includes(hips)) return null; pivot.updateMatrixWorld(true);
    const { bones, boneInverses } = skin.skeleton; let top = hips; while (top.parent && bones.includes(top.parent)) top = top.parent; const inv = new THREE.Matrix4().copy(pivot.matrixWorld).invert().multiply(top.matrixWorld).multiply(boneInverses[bones.indexOf(top)]), bind = (bone) => { const i = bones.indexOf(bone); return i < 0 ? null : new THREE.Matrix4().multiplyMatrices(inv, M.copy(boneInverses[i]).invert()); }, spot = (bone) => { const m = bind(bone); return m ? new THREE.Vector3().setFromMatrixPosition(m) : null; };
    const at = both.map((l) => ({ hip: spot(l.upper), knee: spot(l.fore), ankle: spot(l.hand), ball: l.toes ? spot(l.toes) : null })), H = spot(hips); if (!H || at.some((a) => !a.hip || !a.knee || !a.ankle)) return null;
    const leg = at[0].hip.distanceTo(at[0].knee) + at[0].knee.distanceTo(at[0].ankle), ankle = at[0].ankle.y, foot = at[0].ball ? at[0].ball.z - at[0].ankle.z : 0.14 * leg, sole = at[0].ball ? at[0].ball.y : 0.4 * ankle, wide = Math.abs(at[0].hip.x), low = H.y - at[0].hip.y, flat = both.map((l) => { const m = bind(l.hand), q = Q(), p = V(), s = V(); m.decompose(p, q, s); return q; }); if (!(leg > 0.05 && foot > 0.01)) return null;
    const spine = []; if (arms.l) for (let o = arms.l.upper.parent; o && o !== hips; o = o.parent) if (o.isBone && o.children.filter((c) => c.isBone).length) spine.unshift(o); if (spine.length > 1 && /clav|shoulder|collar/i.test(spine[spine.length - 1].name)) spine.pop(); const long = arms.l && arms.r ? 0.5 * (reachOf(arms.l) + reachOf(arms.r)) : 0;
    let skull = null; root.traverse((o) => { if (!skull && o.isBone && /(^|[^a-z])head$/i.test(o.name)) skull = o; }); let phase = 0, much = 0, pace = 1, age = 20 * Math.random(); const F = V(), L = V(), UP = new THREE.Vector3(0, 1, 0), T = V(), P = V(), pole = V(), q = Q(), r = Q(), tilt = Q(), base = V();
    return {
        leg, get much() { return much; }, get phase() { return phase; }, get gait() { return gaitAt(pace, leg); }, legs,
        /** speed in metres a second. Below a tenth of one it stands, as its clip has it, and breathes. */
        step(dt, speed) {
            const goes = speed > 0.1; if (goes) pace += (speed - pace) * (much > 0.05 ? 1 - Math.exp(-8 * dt) : 1); much = clamp(much + (goes ? 4.5 : -4) * dt, 0, 1); const w = soft(much); age += dt; pivot.updateMatrixWorld(true); pivot.getWorldQuaternion(r); F.set(0, 0, 1).applyQuaternion(r); L.set(1, 0, 0).applyQuaternion(r);
            if (w < 1) { const air = 0.022 * Math.sin(TAU * 0.24 * age) * (1 - w); if (spine.length) turn(spine[spine.length - 1], q.setFromAxisAngle(L, -air)); if (skull) { turn(skull, q.setFromAxisAngle(UP, (0.06 * Math.sin(0.41 * age) + 0.035 * Math.sin(1.13 * age + 2)) * (1 - w))); turn(skull, q.setFromAxisAngle(L, (0.02 * Math.sin(0.67 * age + 1)) * (1 - w) + air)); } }
            if (much <= 0) { phase = 0; return 0; } const G = gaitAt(pace, leg); phase = (phase + (goes ? G.beat : 0.6 * G.beat) * dt) % 1; base.setFromMatrixPosition(pivot.matrixWorld); const swing = Math.cos(TAU * phase), hard = Math.min(1, pace / 1.3);
            // the hips
            const bob = -mix(0.017 * Math.cos(2 * TAU * (phase - 0.05)), 0.035 * Math.cos(2 * TAU * (phase - G.duty / 2)), G.run) * hard, high = ankle + low + leg * (mix(0.962, 0.915, G.run) - 0.012 * hard + bob); T.copy(base).addScaledVector(L, 0.022 * leg * hard * Math.cos(TAU * (phase - G.duty / 2)) * (1 - 0.5 * G.run)).addScaledVector(UP, high).addScaledVector(F, 0.03 * leg * G.run); hips.parent.worldToLocal(T); hips.position.lerp(T, w);
            const lean = (0.035 + 0.13 * G.run) * hard * w, twist = (0.075 + 0.06 * G.run) * hard * w; hips.updateMatrixWorld(true); turn(hips, q.setFromAxisAngle(UP, -twist * swing)); spine.forEach((o, i) => { turn(o, q.setFromAxisAngle(UP, 2.1 * twist * swing / spine.length)); if (!i) turn(o, q.setFromAxisAngle(L, lean)); });
            // the feet, and the knees between
            both.forEach((l, i) => {
                const s = i ? -1 : 1, f = footAt((phase + (i ? 0.5 : 0)) % 1, G, foot), c = Math.cos(f.tip), z = Math.sin(f.tip), h = ankle - sole; T.copy(base).addScaledVector(L, s * mix(0.72, 0.4, G.run) * wide).addScaledVector(F, f.on + foot - foot * c + h * z).addScaledVector(UP, sole + f.up + foot * z + h * c); pole.copy(F).addScaledVector(L, 0.12 * s);
                tilt.setFromAxisAngle(L, f.tip).multiply(r).multiply(flat[i]); reach(l, T, pole, { much: w, turned: tilt }); if (l.toes && f.down && f.tip > 0) turn(l.toes, q.setFromAxisAngle(L, -f.tip * w));
            });
            // the arms
            if (long) for (const [a, s] of [[arms.l, 1], [arms.r, -1]]) { const t = -s * swing * mix(0.4 * hard, 0.75, G.run) + 0.08, bent = mix(0.97 - 0.05 * Math.max(0, t), 0.76, G.run); a.upper.updateWorldMatrix(true, false); a.upper.getWorldPosition(P); T.copy(P).addScaledVector(F, long * bent * Math.sin(t + 0.45 * G.run)).addScaledVector(UP, -long * bent * Math.cos(t + 0.45 * G.run)).addScaledVector(L, s * 0.07 * long); pole.copy(F).multiplyScalar(-1).addScaledVector(L, 0.35 * s).addScaledVector(UP, -0.3 * G.run); reach(a, T, pole, { much: w }); }
            return much;
        },
    };
}
