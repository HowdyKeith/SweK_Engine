// WebGLEngine/world/flyAlive.mjs -- 2026-12-29 -- THE FLY WITH ITS JOINTS, for who looks at it from close by in a game: ui/flyViews.mjs's camera on its back and behind it, and the voxel world. Keith: "lets do 2 through 6" (2: a livelier back camera).
//
// Avatar Town's fly stands in one pose, and so do Quake's and Doom's. This one is the same model (vendor/flybody) with every part still on its joint, moved by render/flyRealPose.mjs: it walks on five legs, for the sixth holds the little gun
// (render/flyGun.mjs), looks where it is about to turn, beats its wings, and lies on its back when it is dead.
//   partsOf(json, buffer)  what is drawn: { solid, film, flash }, each { position, normal, color, bone, index }; places in millimetres from the part's own joint. In a worker, for it takes a second: world/flyAliveWorker.mjs
//   lighter(parts, cell)   the same with fewer corners
//   createAlive(json)      -> { rows(how, clock), bones, mid }: where every part is, twelve numbers each, x ahead, y left, z up, the ground at 0
//   how                    { flies, walks, dead, eats, turn, pace, pitch }: turn: degrees it is about to turn, left is more; pace: how fast it steps; pitch: how far its nose is up while it flies
// MADE UP, as render/flyRealPose.mjs says of all its poses; and the wings beat some ten times a second here, not two hundred, or nobody would see it. Pure. Gate: tools/ship/flyViews-selfcheck.mjs.
"use strict";
import { decodeFly, buildSkin, buildWings, growBristles } from "../render/flyRealMesh.mjs"; import { makeRig, legOf, placeBodies, qconj, qrot } from "../render/flyRealRig.mjs"; import { makePoser, createMover, BEATS } from "../render/flyRealPose.mjs"; import { HELD, muzzleAt, gunAt, takeUp } from "../render/flyGun.mjs";
export const BEAT_HZ = 11, CLAW = "claw_T1_right";
/** Fewer corners: all of one part within one little cube become one. shade: how much of the open sky a corner sees is worked into its colour. */
export function thinned({ position, normal, paint, meta, index }, cell, keep = null) {
    const seen = new Map(), to = new Int32Array(position.length / 3).fill(-1), P = [], M = [], C = [], B = [], many = [], idx = [];
    const corner = (v) => { if (to[v] >= 0) return to[v]; const b = meta[4 * v], key = `${b},${Math.floor(position[3 * v] / cell)},${Math.floor(position[3 * v + 1] / cell)},${Math.floor(position[3 * v + 2] / cell)}`; let i = seen.get(key); if (i === undefined) { i = many.length; seen.set(key, i); many.push(0); B.push(b); P.push(0, 0, 0); M.push(0, 0, 0); C.push(0, 0, 0); } many[i]++; const shade = 0.35 + 0.65 * meta[4 * v + 1] / 255; for (let k = 0; k < 3; k++) { P[3 * i + k] += position[3 * v + k]; M[3 * i + k] += normal[4 * v + k]; C[3 * i + k] += shade * paint[4 * v + k] / 65535; } return to[v] = i; };
    for (let t = 0; t < index.length; t += 3) { if (keep && !keep(t)) continue; const [a, b, c] = [corner(index[t]), corner(index[t + 1]), corner(index[t + 2])]; if (a !== b && b !== c && c !== a) idx.push(a, b, c); }
    return { position: Float32Array.from(P, (x, i) => x / many[Math.floor(i / 3)]), normal: Float32Array.from(M, (x, i) => { const j = 3 * Math.floor(i / 3); return x / (Math.hypot(M[j], M[j + 1], M[j + 2]) || 1); }), color: Float32Array.from(C, (x, i) => x / many[Math.floor(i / 3)]), bone: Uint8Array.from(B), index: Uint32Array.from(idx) };
}
/** The same fly with fewer corners, for a headset, which draws it twice, and for one of many: what partsOf gives, made coarser to `cell` millimetres. */
export function lighter({ solid, film, flash }, cell = 0.075) {
    const n = solid.bone.length, normal = new Float32Array(4 * n), paint = new Float32Array(4 * n), meta = new Uint8Array(4 * n).fill(255); for (let i = 0; i < n; i++) { meta[4 * i] = solid.bone[i]; for (let k = 0; k < 3; k++) { normal[4 * i + k] = solid.normal[3 * i + k]; paint[4 * i + k] = 65535 * solid.color[3 * i + k]; } }
    return { solid: thinned({ position: solid.position, normal, paint, meta, index: solid.index }, cell), film, flash };
}
function join(list) {
    const o = {}, n = list.map((g) => g.bone.length); for (const [k, T] of [["position", Float32Array], ["normal", Float32Array], ["color", Float32Array], ["bone", Uint8Array], ["index", Uint32Array]]) { o[k] = new T(list.reduce((s, g) => s + g[k].length, 0)); let at = 0, base = 0; list.forEach((g, i) => { o[k].set(k === "index" ? g[k].map((x) => x + base) : g[k], at); at += g[k].length; base += n[i]; }); } return o;
}
/** Standing with the gun in its claw: the pose, and that leg's angles, which it keeps whatever the others do. */
function armed(rig, poser) { const pose = poser.poseOf("rest", 0); takeUp(rig, pose); return { pose, leg: legOf(rig, HELD.leg).joints.map((j) => [j, pose.q[j]]) }; }
export function partsOf(json, buffer) {
    const fly = decodeFly(json, buffer), rig = makeRig(json), poser = makePoser(rig), skin = buildSkin(json, fly), W = buildWings(json, fly), { pose } = armed(rig, poser), P = placeBodies(rig, pose.q, pose.root), c = rig.index[CLAW], q = qconj([0, 1, 2, 3].map((k) => P.q[4 * c + k])), o = [0, 1, 2].map((k) => P.p[3 * c + k]);
    const body = thinned(skin, 0.03), into = (v, place) => qrot(q, place ? v.map((x, k) => x - o[k]) : v), held = (g) => { const n = g.position.length / 3, a = { position: new Float32Array(3 * n), normal: new Float32Array(3 * n), color: Float32Array.from(g.color), bone: new Uint8Array(n).fill(c), index: Uint32Array.from(g.index) }; for (let i = 0; i < 3 * n; i += 3) { a.position.set(into([...g.position.subarray(i, i + 3)], true), i); a.normal.set(into([...g.normal.subarray(i, i + 3)], false), i); } return a; };
    return { solid: join([body, thinned(growBristles(json, fly, { share: 0.4, segments: 2, sides: 3 }), 1e-4), thinned(W, 0.012, (t) => t >= 3 * W.split), held(gunAt(HELD.at, HELD.way))]), film: thinned(W, 0.05, (t) => t < 3 * W.split), flash: held(star()) };
}
/** The flash before the barrel: spikes every way, the longest ahead. */
function star() {
    const at = muzzleAt(HELD.at, HELD.way), [f, l, u] = HELD.way, P = [], N = [], C = [], idx = []; for (let i = 0; i < 9; i++) { const a = i * 2.399963, y = i / 8, r = Math.sqrt(1 - y * y), d = f.map((x, k) => y * x + r * (Math.cos(a) * l[k] + Math.sin(a) * u[k])), long = 0.16 + 0.42 * y * y, s = Math.abs(d[2]) < 0.8 ? [d[1], -d[0], 0] : [0, d[2], -d[1]], w = Math.hypot(...s), b = s.map((x) => 0.05 * x / w), t = [d[1] * b[2] - d[2] * b[1], d[2] * b[0] - d[0] * b[2], d[0] * b[1] - d[1] * b[0]], n = P.length / 3; for (const [p, c] of [[at.map((x, k) => x + d[k] * long), [1, 0.35, 0.04]], ...[b, t, b.map((x) => -x), t.map((x) => -x)].map((q) => [at.map((x, k) => x + q[k]), [1, 0.95, 0.6]])]) { P.push(...p); N.push(...d); C.push(...c); } for (let k = 0; k < 4; k++) idx.push(n, n + 1 + k, n + 1 + (k + 1) % 4); }
    return { position: Float32Array.from(P), normal: Float32Array.from(N), color: Float32Array.from(C), index: Uint32Array.from(idx) };
}

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export function createAlive(json) {
    const rig = makeRig(json), poser = makePoser(rig), J = rig.jointIndex, { leg } = armed(rig, poser), mover = createMover(poser), wing = [rig.index.wing_left, rig.index.wing_right], feet = poser.stand.feet, mid = [0, 1].map((k) => (Math.min(...feet.map((f) => f[k])) + Math.max(...feet.map((f) => f[k]))) / 2);
    let state = "", since = 0, last = null, turned = 0, nose = 0, out = {};
    return { bones: rig.n, mid, get state() { return state; },
        rows({ flies = false, walks = false, dead = false, eats = false, turn = 0, pace = 2.4, pitch = 0.3 } = {}, clock) {
            const dt = last === null ? 0 : clamp(clock - last, 0, 0.25), now = dead ? "caught" : flies ? "flight" : walks ? "walk" : eats ? "feed" : "rest"; last = clock; if (now !== state) { state = now; since = clock; }
            const p = mover.update(state, clock - since, clock, { gait: pace, id: state, step: dt }), pose = { ...p, q: Float64Array.from(p.q), root: { p: [...p.root.p], q: [...p.root.q] } }; for (const [j, a] of dead ? [] : leg) pose.q[j] = a;
            /* its head goes first where it is about to turn, as far as its neck lets it, and comes back slowly */ const to = dead ? 0 : clamp(turn / 60, -1, 1); turned += clamp(to - turned, -7 * dt, 7 * dt); for (const [n, by] of [["head_abduct", 0.2], ["head_twist", -0.14]]) { const j = rig.joints[J[n]]; pose.q[J[n]] = clamp(pose.q[J[n]] + by * turned, j.lo, j.hi); }
            /* in the air it is where the game has it: only its nose goes up */ nose += clamp((flies && !dead ? pitch : 0) - nose, -2 * dt, 2 * dt); if (flies && !dead) { pose.root = { p: [0, 0, poser.stand.height], q: [Math.cos(nose / 2), 0, -Math.sin(nose / 2), 0] }; }
            if (p.beats.length > 1) pose.beats = [p.beats[Math.floor((clock * BEAT_HZ % 1) * Math.min(BEATS, p.beats.length))]];
            const r = out = poser.partsOf(pose, out), rows = Float32Array.from(r.rows); wing.forEach((b, i) => rows.set(r.wingRows.subarray(12 * i, 12 * i + 12), 12 * b)); return rows;
        } };
}
