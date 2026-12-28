// WebGLEngine/world/moveBody.mjs -- 2026-12-27 -- PUTS A MOVE (world/moveSolve.mjs) ON A BODY OF AVATAR TOWN, whatever it is built like: the rigged person, a stick figure, the robot, one you made.
//
// The bones are found by their names (world/townReach.mjs, world/townStroll.mjs) and how they lie at rest is read from the skin. Then, for every picture:
//   the hips    go where the move has them, measured in this body's own legs, and never higher than both feet can be reached from
//   the back    turns from the hips to the chest, a share for every bone between, and the neck from the chest to the head
//   the arms    point where yours did, and the upper arm rolls with the elbow as a shoulder does. This body may be stouter than you: an elbow or a hand that would go into its chest, belly or head is
//               led round it (mov2rig's `clearance`, MIT, (c) 2026 DEXTUNE: the idea; the shape is this body's own, measured)
//   the feet    stand where the move has them, and the knees are worked out between, so that a foot that is planted stays planted on short legs as on long
// What the clips made of the body is kept and given back: a move fades in over it and out again. createDancer plays a move, or shows what a camera sees this moment, and says how far to walk with it.
// Gate: tools/ship/townMoves-selfcheck.mjs.
"use strict";
import * as THREE from "../vendor/three/three.module.js";
import { armsOf, sideOf } from "./townReach.mjs"; import { CALF } from "./townStroll.mjs"; import { digitsOf } from "./townHands.mjs";
import { AT, SIZE, facing, lasts, mirrored, mixPose, poseAt } from "./moveSolve.mjs";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), soft = (k) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); }, UP = V(0, 1, 0), FRONT = V(0, 0, 1), M = new THREE.Matrix4(), HALF = 0.145;
const TWIST = /twist|roll|target|pole|ik$/i, off = (v, n) => v.addScaledVector(n, -v.dot(n));
/** A turn that takes +y to y and +x as near to x as that allows. */
const basis = (x, y, out = Q()) => { const b = y.clone().normalize(), a = off(x.clone(), b); if (a.lengthSq() < 1e-9) off(a.set(b.y, -b.x, 0), b); a.normalize(); return out.setFromRotationMatrix(M.makeBasis(a, b, V().crossVectors(a, b))); };
/** The angle from a to b about n, all of them of length one and a and b square to n. */
const round = (a, b, n) => Math.atan2(V().crossVectors(a, b).dot(n), a.dot(b));

/** null for a body without arms, or legs, that can be found. pivot: what the body stands in, facing +z. */
export function createMover(root, pivot) {
    const arms = armsOf(root), skins = [], loose = {}; root.updateMatrixWorld(true); pivot.updateMatrixWorld(true); root.traverse((o) => { if (o.isSkinnedMesh) skins.push(o); if (o.isBone && /foot|ankle/i.test(o.name) && !TWIST.test(o.name)) loose[sideOf(o.name)] ||= o; }); if (!arms.l || !arms.r || !skins.length) return null;
    const shins = {}; root.traverse((o) => { if (!o.isBone || !CALF.test(o.name) || TWIST.test(o.name)) return; const s = sideOf(o.name); if (s && !shins[s] && o.parent && o.parent.isBone) shins[s] = o; }); if (!shins.l || !shins.r || shins.l.parent.parent !== shins.r.parent.parent || !shins.l.parent.parent.isBone) return null;
    const legs = {}; for (const s of ["l", "r"]) { const foot = shins[s].children.find((c) => c.isBone && !TWIST.test(c.name)) || null; legs[s] = { thigh: shins[s].parent, shin: shins[s], foot: foot || loose[s] || null, apart: !foot && !!loose[s] }; }

    // how it lies at rest, in the pivot's own space: from the skins, for a clip may have moved the bones already
    const home = new Map(), into = pivot.matrixWorld.clone().invert(); for (const s of skins.sort((a, b) => b.skeleton.bones.length - a.skeleton.bones.length)) { const { bones, boneInverses } = s.skeleton; let top = bones[0]; while (top.parent && bones.includes(top.parent)) top = top.parent; const a = into.clone().multiply(top.matrixWorld).multiply(boneInverses[bones.indexOf(top)]); bones.forEach((b, i) => { if (!home.has(b)) home.set(b, a.clone().multiply(M.copy(boneInverses[i]).invert())); }); }
    const spot = (b) => V().setFromMatrixPosition(home.get(b) || M.multiplyMatrices(into, b.matrixWorld)), way = (b) => { const q = Q(); (home.get(b) || M.multiplyMatrices(into, b.matrixWorld)).decompose(V(), q, V()); return q; };
    if (spot(arms.l.upper).x < spot(arms.r.upper).x) { [arms.l, arms.r] = [arms.r, arms.l]; } if (spot(legs.l.thigh).x < spot(legs.r.thigh).x) [legs.l, legs.r] = [legs.r, legs.l];   // a rig that calls its left its right
    const hips = legs.l.thigh.parent, back = []; { let o = arms.l.upper.parent; const mine = new Set(); for (let q = arms.r.upper.parent; q; q = q.parent) mine.add(q); while (o && !mine.has(o)) o = o.parent; for (; o && o !== hips; o = o.parent) if (o.isBone) back.unshift(o); if (o !== hips) return null; }   // from the hips to where both arms begin
    let skull = null; root.traverse((o) => { if (!skull && o.isBone && /(^|[^a-z])head$/i.test(o.name)) skull = o; }); const chest = back[back.length - 1] || hips, neck = []; if (skull) { let o = skull.parent; for (; o && o !== chest && o.isBone; o = o.parent) neck.unshift(o); if (o !== chest) neck.length = 0; }

    // the limbs
    const T = [V(1, 0, 0), V(-1, 0, 0)], swing = (a, b) => Q().setFromUnitVectors(a, b), limbs = [arms.l, arms.r].map((a, k) => {
        const S = spot(a.upper), E = spot(a.fore), W = spot(a.hand), u = E.clone().sub(S), f = W.clone().sub(E), l1 = u.length(), l2 = f.length(); u.normalize(); f.normalize(); const under = a.fore.children.filter((b) => b.isBone && !TWIST.test(b.name)), stiff = under.length > 1, d = digitsOf(root, sideOf(a.fore.name)), first = (n) => d[n] && spot(d[n][0]), i = first("index"), p = first("pinky") || first("ring"), m = first("middle") || i, toT = swing(f, T[k]);
        const along = m ? m.clone().sub(W).normalize() : f.clone(); let palm = i && p ? (k ? V().crossVectors(i.clone().sub(p), along) : V().crossVectors(along, i.clone().sub(p))) : null; palm = off((palm && palm.lengthSq() > 1e-10 ? palm.applyQuaternion(toT) : V(0, -1, 0)), T[k]).normalize();
        return { ...a, k, l1, l2, stiff, upper0: swing(u, T[k]).multiply(way(a.upper)), fore0: toT.clone().multiply(way(a.fore)), hand0: toT.clone().multiply(way(a.hand)), along: along.applyQuaternion(toT), palm };
    });
    const feet = [legs.l, legs.r].map((g, k) => {
        const H = spot(g.thigh), K = spot(g.shin); let A, high = 0, ahead; if (g.foot) { A = spot(g.foot); high = A.y; const toe = !g.apart && g.foot.children.find((c) => c.isBone), b = toe && spot(toe); ahead = b && Math.hypot(b.x - A.x, b.z - A.z) > 0.01 ? V(b.x - A.x, 0, b.z - A.z) : V(0, 0, 0.14 * (H.y - A.y)); }
        else { const l = Math.max(0.05, H.distanceTo(K)); high = 0.03 * l; A = V(K.x, high, K.z); ahead = V(); }   // legs that end without a foot stand on their tips
        const y0 = V().subVectors(H, K), z0 = V().subVectors(K, A); return { ...g, k, l1: y0.length(), l2: z0.length(), high, ahead, yaw: ahead.lengthSq() ? Math.atan2(ahead.x, ahead.z) : 0, hip: H, thigh0: basis(T[0], y0).invert().multiply(way(g.thigh)), shin0: basis(T[0], z0).invert().multiply(way(g.shin)), foot0: g.foot ? way(g.foot) : null, end: g.foot && !g.apart ? null : A.clone().applyMatrix4((home.get(g.shin) || M.multiplyMatrices(into, g.shin.matrixWorld)).clone().invert()) };
    });
    const leg = (feet[0].l1 + feet[0].l2 + feet[1].l1 + feet[1].l2) / 2; if (!(leg > 0.05)) return null; const H0 = spot(hips), joint = feet[0].hip.clone().lerp(feet[1].hip, 0.5), half = Math.abs(feet[0].hip.x - feet[1].hip.x) / 2;

    // how stout it is: a round thing in the chest, one in the belly and one in the head, from the skin that hangs on those bones
    const shapes = (() => {
        const kind = new Map([[hips, 0], ...back.map((b, i) => [b, i < back.length / 2 && back.length > 1 ? 0 : 1])]); if (skull) skull.traverse((b) => { if (b.isBone) kind.set(b, 2); }); if (!back.length) kind.set(hips, 1); const got = [[], [], []], p = V(), m = new THREE.Matrix4(), fat = [];
        root.traverse((o) => {
            const g = o.isMesh && o.geometry, pos = g && g.getAttribute("position"); if (!pos) return; const step = Math.max(1, Math.floor(pos.count / 4000)); if (o.isSkinnedMesh) { const J = g.getAttribute("skinIndex"), W = g.getAttribute("skinWeight"), { bones, boneInverses } = o.skeleton, to = bones.map((b, i) => home.get(b) && home.get(b).clone().multiply(boneInverses[i]).multiply(o.bindMatrix)); for (let i = 0; i < pos.count; i += step) { let b = 0; for (let c = 1; c < 4; c++) if (W.getComponent(i, c) > W.getComponent(i, b)) b = c; const j = J.getComponent(i, b), n = kind.get(bones[j]); if (bones[j] === limbs[0].fore && to[j]) fat.push(p.fromBufferAttribute(pos, i).applyMatrix4(to[j]).clone()); if (n !== undefined && to[j]) got[n].push(p.fromBufferAttribute(pos, i).applyMatrix4(to[j]).clone()); } return; }
            let b = o.parent; while (b && !b.isBone) b = b.parent; if (!b || (!kind.has(b) && b !== limbs[0].fore)) return; m.multiplyMatrices(M.copy(b.matrixWorld).invert(), o.matrixWorld).premultiply(home.get(b) || M.clone().identity()); for (let i = 0; i < pos.count; i += step) { p.fromBufferAttribute(pos, i).applyMatrix4(m); (kind.has(b) ? got[kind.get(b)] : fat).push(p.clone()); } });
        const E = spot(limbs[0].fore), D = spot(limbs[0].hand).sub(E).normalize(), thick = fat.map((q) => off(q.clone().sub(E), D).length()).sort((a, b) => a - b), arm = thick.length ? thick[Math.floor(thick.length * 0.6)] : 0.02 * leg;
        return got.map((list, n) => { if (list.length < 12) return null; const lo = V(), hi = V(); for (const c of ["x", "y", "z"]) { const s = list.map((q) => q[c]).sort((a, b) => a - b); lo[c] = s[Math.floor(0.03 * s.length)]; hi[c] = s[Math.ceil(0.97 * (s.length - 1))]; } const at = lo.clone().lerp(hi, 0.5), r = hi.clone().sub(lo).multiplyScalar(0.5), wide = Math.min(r.x, 0.92 * Math.abs(spot(limbs[0].upper).x)); return { bone: [hips, chest, skull][n], at: at.sub(spot([hips, chest, skull][n])), r: V((n < 2 ? wide : r.x) + 0.8 * arm, 1.12 * r.y + 0.8 * arm, r.z + 0.8 * arm) }; }).filter(Boolean);
    })();

    // the bones that are turned, and those between them, which go back to how they lie at rest: twist bones and collarbones
    const mine = [...new Set([hips, ...back, ...neck, ...(skull ? [skull] : []), ...limbs.flatMap((a) => { const up = []; for (let o = a.upper.parent; o && o !== chest; o = o.parent) up.unshift(o); return [...up, a.upper, a.fore, ...(a.stiff ? [] : [a.hand]), ...a.upper.children.filter((b) => b.isBone && TWIST.test(b.name)), ...a.fore.children.filter((b) => b.isBone && TWIST.test(b.name))]; }), ...feet.flatMap((f) => [f.thigh, f.shin, ...(f.foot ? [f.foot] : [])])])], rest = mine.map((b) => { const m = home.get(b), up = home.get(b.parent), p = b.position.clone(), q = b.quaternion.clone(); if (m && up) up.clone().invert().multiply(m).decompose(p, q, V()); return [p, q]; }), clip = mine.map((b) => [b.position.clone(), b.quaternion.clone()]);
    let kept = false; const P = Q(), I = Q(), X = V(), Y = V(), Z = V(), N = V(), pose = new Float64Array(SIZE), hipQ = Q(), chestQ = Q(), headQ = Q(), hip0 = way(hips), rests = new Map([...back, ...neck, ...(skull ? [skull] : [])].map((b) => [b, way(b)]));
    const vec = (p, i, out = V()) => out.set(p[i], p[i + 1], p[i + 2]), here = (b, out = V()) => out.setFromMatrixPosition(b.matrixWorld).applyMatrix4(into), world = (b, q) => { b.parent.matrixWorld.decompose(X, P, Y); b.quaternion.copy(P.invert()).multiply(I.copy(pivotQ)).multiply(q); b.updateMatrixWorld(true); }, pivotQ = Q();
    /** Out of every round thing it is in, and a little to the front, for that is where hands are. */
    const clear = (p) => { let deep = 0; for (let n = 0; n < 4; n++) { let moved = false; for (const s of shapes) { const q = s.bone === skull ? headQ : s.bone === hips ? hipQ : chestQ, c = s.now, d = Z.copy(p).sub(c).applyQuaternion(P.copy(q).invert()), k = Math.hypot(d.x / s.r.x, d.y / s.r.y, d.z / s.r.z); if (k >= 0.999) continue; deep = Math.max(deep, 1 - k); moved = true; if (k < 0.05) d.set(0, 0, 0.05 * s.r.z); d.z += 0.35 * (1 - k) * s.r.z; const j = Math.hypot(d.x / s.r.x, d.y / s.r.y, d.z / s.r.z); d.multiplyScalar(1 / Math.max(1e-3, j)); p.copy(d.applyQuaternion(q).add(c)); } if (!moved) break; } return deep; };

    /** Puts every bone where `p` has it. */
    function put(p) {
        pivot.updateWorldMatrix(true, false); into.copy(pivot.matrixWorld).invert(); pivot.matrixWorld.decompose(X, pivotQ, Y); mine.forEach((b, i) => { b.position.copy(rest[i][0]); b.quaternion.copy(rest[i][1]); });
        basis(vec(p, AT.hips), vec(p, AT.hips + 3), hipQ); basis(vec(p, AT.chest), vec(p, AT.chest + 3), chestQ); basis(vec(p, AT.head), vec(p, AT.head + 3), headQ);
        // where the feet go, and how low that asks the hips to be
        const side = V(1, 0, 0).applyQuaternion(hipQ), goal = feet.map((f) => {
            const i = AT.foot[f.k], w = f.k ? -1 : 1, dir = vec(p, i + 3), yaw = Math.atan2(dir.x, dir.z), tip = Math.asin(clamp(dir.y, -1, 1)), turn = Q().setFromAxisAngle(UP, yaw).multiply(P.setFromAxisAngle(T[0], -tip)), wide = (half - HALF * leg) * w, ball = V((p[i] - p[0]) * leg + p[i + 9] * w * wide, p[i + 1] * leg, (p[i + 2] - p[2]) * leg + p[i + 10] * w * wide), long = f.ahead.length();
            const ankle = long ? V(0, f.high, -long).applyQuaternion(turn).add(ball) : V(ball.x - 0.17 * leg * Math.sin(yaw), ball.y + f.high + 0.17 * leg * Math.max(0, -Math.sin(tip)), ball.z - 0.17 * leg * Math.cos(yaw)); return { ankle, turn, hip: f.hip.clone().sub(joint).applyQuaternion(hipQ) };
        }), low = V().copy(H0).sub(joint).applyQuaternion(hipQ); let y = p[1] * leg + feet[0].high; goal.forEach((g, k) => { const x = g.hip.x - g.ankle.x, z = g.hip.z - g.ankle.z, l = 0.998 * (feet[k].l1 + feet[k].l2); y = Math.min(y, g.ankle.y - g.hip.y + Math.sqrt(Math.max(0.04 * l * l, l * l - x * x - z * z))); });
        X.set(low.x, y + low.y, low.z).applyMatrix4(pivot.matrixWorld); hips.parent.worldToLocal(X); hips.position.copy(X); world(hips, Q().copy(hipQ).multiply(hip0));
        back.forEach((b, i) => world(b, Q().slerpQuaternions(hipQ, chestQ, (i + 1) / back.length).multiply(rests.get(b)))); if (!back.length) chestQ.copy(hipQ); neck.forEach((b, i) => world(b, Q().slerpQuaternions(chestQ, headQ, 0.5 * (i + 1) / neck.length).multiply(rests.get(b)))); if (skull) world(skull, Q().copy(headQ).multiply(rests.get(skull)));
        for (const s of shapes) s.now = V().copy(s.at).applyQuaternion(s.bone === skull ? headQ : s.bone === hips ? hipQ : chestQ).add(here(s.bone));
        // the arms
        for (const a of limbs) {
            const i = AT.arm[a.k], S = here(a.upper), u = vec(p, i), f = vec(p, i + 3), E = V().copy(S).addScaledVector(u, a.l1), t = T[a.k]; if (clear(E)) { u.subVectors(E, S).normalize(); E.copy(S).addScaledVector(u, a.l1); } const W = V().copy(E).addScaledVector(f, a.l2), half9 = V().copy(E).addScaledVector(f, 0.55 * a.l2); if (clear(half9)) { f.subVectors(half9, E).normalize(); W.copy(E).addScaledVector(f, a.l2); } if (clear(W)) f.subVectors(W, E).normalize();
            const inv = Q().copy(chestQ).invert(), uc = V().copy(u).applyQuaternion(inv), R = Q().copy(chestQ).multiply(swing(t, uc)), fc = V().copy(f).applyQuaternion(Q().copy(R).invert()), bent = Math.hypot(fc.y, fc.z);   // in the arm's own frame, held out sideways: an elbow closes to the front
            { const n = V(1, 0, 0), roll = Math.atan2(-fc.y, fc.z), w = soft((bent - 0.12) / 0.4) * soft((Math.PI - Math.abs(roll)) / 0.5); R.multiply(P.setFromAxisAngle(n, clamp(roll, -1.9, 1.9) * w)); } world(a.upper, Q().copy(R).multiply(a.upper0)); fc.copy(f).applyQuaternion(Q().copy(R).invert()); const Rf = Q().copy(R).multiply(swing(t, fc));
            // the palm: the forearm takes half of its turn, as two bones that lie across each other do, and the hand the rest
            const hand = vec(p, i + 6), want = off(vec(p, i + 9), f), was = V().copy(a.palm).applyQuaternion(Rf); let wring = want.lengthSq() > 0.05 ? round(was, want.normalize(), f) : a.wring || 0; if (Math.abs(wring) > 2.6 && a.wring !== undefined && wring * a.wring < 0) wring = a.wring; wring = clamp(wring, -1.75, 1.75); a.wring = wring; const all = Q().setFromAxisAngle(f, wring);
            world(a.fore, Q().setFromAxisAngle(f, a.stiff ? wring : 0.5 * wring).multiply(Rf).multiply(a.fore0)); if (!a.stiff) { const lie = V().copy(f), bend = swing(lie, hand.dot(lie) > -0.9 ? hand : lie); world(a.hand, bend.multiply(all).multiply(Rf).multiply(a.hand0)); }
        }
        // the legs
        for (const f of feet) {
            const g = goal[f.k], H = here(f.thigh), d = V().subVectors(g.ankle, H), far = clamp(d.length(), Math.abs(f.l1 - f.l2) + 0.01 * leg, 0.9995 * (f.l1 + f.l2)); d.normalize(); const knee = off(vec(p, AT.foot[f.k] + 6), d); if (knee.lengthSq() < 1e-6) off(knee.copy(FRONT).applyQuaternion(hipQ), d); knee.normalize(); const c = clamp((f.l1 * f.l1 + far * far - f.l2 * f.l2) / (2 * f.l1 * far), -1, 1), K = V().copy(H).addScaledVector(d, f.l1 * c).addScaledVector(knee, f.l1 * Math.sqrt(1 - c * c)), A = V().copy(H).addScaledVector(d, far), x = V().crossVectors(knee, d).negate();   // x: to the body's left, for a leg that points down with the knee in front
            world(f.thigh, basis(x, Y.subVectors(H, K)).multiply(f.thigh0)); world(f.shin, basis(x, V().subVectors(K, A)).multiply(f.shin0)); if (f.foot) { if (f.apart) { X.copy(A).applyMatrix4(pivot.matrixWorld); f.foot.parent.worldToLocal(X); f.foot.position.copy(X); } world(f.foot, Q().copy(g.turn).multiply(P.setFromAxisAngle(UP, -f.yaw)).multiply(f.foot0)); }
        }
    }
    return {
        leg, half, hips, chest, skull, limbs, feet, shapes,
        /** Gives the bones back to the clips: before they are moved on. */ before() { if (kept) mine.forEach((b, i) => { b.position.copy(clip[i][0]); b.quaternion.copy(clip[i][1]); }); kept = false; },
        /** After the clips: p over what they made, `much` of it. */
        after(p, much = 1) { if (!(much > 0)) return; mine.forEach((b, i) => { clip[i][0].copy(b.position); clip[i][1].copy(b.quaternion); }); kept = true; pose.set(p); put(pose); if (much < 1) { mine.forEach((b, i) => { b.position.lerpVectors(clip[i][0], b.position, much); b.quaternion.slerpQuaternions(clip[i][1], P.copy(b.quaternion), much); }); hips.updateMatrixWorld(true); for (const f of feet) if (f.apart) f.foot.updateMatrixWorld(true); } },
        /** Where a foot's ankle, a hand and the hips are, about the pivot: for the gate. */
        spots() { into.copy(pivot.matrixWorld).invert(); return { ankles: feet.map((f) => (f.foot ? here(f.foot) : f.end.clone().applyMatrix4(f.shin.matrixWorld).applyMatrix4(into))), ends: feet.map((f) => (f.end ? f.end.clone().applyMatrix4(f.shin.matrixWorld).applyMatrix4(into) : here(f.foot))), hands: limbs.map((a) => here(a.hand)), elbows: limbs.map((a) => here(a.fore)), shoulders: limbs.map((a) => here(a.upper)), hips: here(hips), deep: limbs.map((a) => Math.max(clear(here(a.hand)), clear(here(a.fore)))) }; },
    };
}

/**
 * What a body does with moves. mover: createMover's. play() starts one, show() has it stand as a camera sees you this moment, stop() lets it go back to standing. step(dt) goes on and says how far the
 * body has gone in its own space ({ x, z } in metres, to its left and ahead) and how far it has turned for good; draw() after the clips.
 */
export function createDancer(mover) {
    let move = null, t = 0, how = {}, much = 0, want = 0, over = 0, spin = 0, live = false; const now = new Float64Array(SIZE), next = new Float64Array(SIZE), gone = new Float64Array(SIZE), turned = new Float64Array(SIZE); let root = null; const FADE = 0.35;
    const get = (m, at, out) => { poseAt(m, at, out); if (how.swap) out.set(mirrored(out)); return out; };
    /** The pose with everything in it turned by `spin` about the middle: what is left of a turn the body has taken over. */
    const spun = (p) => { if (!spin) return p; const c = Math.cos(spin), s = Math.sin(spin); turned.set(p); for (let i = 0; i < SIZE; i++) if (i % 3 === 0 && i < AT.foot[0]) { const x = p[i], z = p[i + 2]; turned[i] = x * c + z * s; turned[i + 2] = z * c - x * s; } for (const f of AT.foot) for (const k of [0, 3, 6]) { const x = p[f + k], z = p[f + k + 2]; turned[f + k] = x * c + z * s; turned[f + k + 2] = z * c - x * s; } for (const f of AT.foot) { const x = p[f + 9], z = p[f + 10]; turned[f + 9] = x * c + z * s; turned[f + 10] = z * c - x * s; } return turned; };
    const travel = (p) => { const d = root ? { x: (p[0] - root[0]) * mover.leg, z: (p[2] - root[1]) * mover.leg } : { x: 0, z: 0 }; root = [p[0], p[2]]; const c = Math.cos(spin), s = Math.sin(spin); return { x: d.x * c + d.z * s, z: d.z * c - d.x * s, turn: 0 }; };
    const begin = () => { if (much > 0) { gone.set(spun(now)); over = 1; } else over = 0; spin = 0; root = null; want = 1; };
    return {
        mover, get on() { return much > 0 || want > 0; }, get busy() { return want > 0; }, get live() { return live; }, get at() { return t; }, get move() { return move; }, get much() { return much; }, get pose() { return much > 0 ? spun(now) : null; },
        play(m, { loop = false, swap = false } = {}) { begin(); live = false; move = m; how = { loop, swap }; t = 0; get(m, 0, now); },
        show(p) { if (!live) { begin(); live = true; move = null; } now.set(p); },
        /** Lets go. How far the body has turned comes with the next step, and the body keeps it. */ stop() { if (want > 0) { want = 0; live = false; } },
        step(dt) {
            let d = { x: 0, z: 0, turn: 0 }; if (want > 0) {
                if (move) { t += dt; const end = lasts(move); if (t >= end && !how.loop) { get(move, end, now); d = travel(now); want = 0; } else { if (t >= end) { t %= Math.max(0.05, end); gone.set(now); over = 1; root = null; } get(move, t, now); d = travel(now); } }
                else d = travel(now);
                if (!want) d.turn = 0;
            }
            over = Math.max(0, over - dt / FADE); if (!want && much > 0 && !spin && move !== undefined) { const a = facing(now); if (Math.abs(a) > 1e-3) { spin = -a; d.turn = a; } else spin = 1e-9; }
            much = clamp(much + (want ? dt : -dt) / FADE, 0, 1); if (!much && !want) { move = null; spin = 0; } return d;
        },
        /** before the clips, and after them */ before() { mover.before(); },
        draw() { if (!(much > 0)) return; let p = spun(now); if (over > 0) { const k = soft(1 - over); next.set(p); const a = gone.slice(); for (const f of [0, 2]) { const o = a[f]; a[f] = next[f]; for (const s of AT.foot) a[s + f] += next[f] - o; } p = mixPose(a, next, k); } mover.after(p, soft(much)); },
    };
}
