// WebGLEngine/world/townFlyStand.mjs -- 2026-12-27 -- THE BIG FLY ON ITS PEDESTAL IN AVATAR TOWN: where it stands, its body made ready to draw, and which lens of its eyes shows what.
//
// Keith: "could we see a large 3d Fly model on a presentation pedestal like the Town TV, and on the eye facets we present what the fly is seeing in game?", then "could we use the other hyper realistic fly model
// we have?". So it is vendor/flybody (Google DeepMind and HHMI Janelia, Apache-2.0), standing as render/flyRealPose.mjs has it at rest, in the colours render/flyRealMesh.mjs gives it, which are chosen by eye.
// THE LENSES ARE THE MODEL'S OWN: each eye is one skin with about 1,060 bumps in it, and lensesOf finds them by the grooves between. A lens shows what the fly in the game sees the way that lens faces. The game's
// fly has about 750 ommatidia an eye (ui/flyTv.mjs's EYES, a generic lattice), so some neighbours show the same; a lens that faces where that lattice has none, or outside the game's view, is dark.
// Whoever stands before the fly sees its picture the wrong way round, as one does looking into somebody's eyes.
// IT HOLDS A LITTLE GUN (2026-12-27, Keith: "can we make the fly hold a little fly gun?", render/flyGun.mjs) in its right front leg, and stands on the other five; it flashes when the fly in the game shoots.
// AND IT BEATS ITS WINGS (Keith: "will the fly wings flap as the fly in game flaps?") when the fly in the game is startled. That one has no wings, only the player's legs: but a startled fly puts up its wings and goes, so
// this is what it would do. The beat is render/flyRealPose.mjs's, shown some thirty times slower than a fly's 200 beats a second, which nobody could see.
// AND IT FLIES (2026-12-28) as long as that one is in the air: up off its pedestal by RISE, leaning as that one leans, its wings beating.
// AND IT HANGS (2026-12-28, Keith: "Tilt the pedestal fly") as the fly in the game does on a wall or a ceiling (ui/flyQuake.js, ui/flyDoom.mjs): out of the top of the pedestal comes a plate of glass it holds on to, and the two of them turn over
// together, in the air over the pedestal, as low as they can without anything going through it. Which way the fly in the game faces is left out: the big one keeps its nose to the street.
// ON A FRIEND'S PAGE TOO (2026-12-28, Keith: "Show friends too"): of your game only the picture of the fly's eyes reaches them, so how it hangs, whether it shoots and how often it was startled goes along in five numbers (tellOf,
// toldOf), five times a second, with what the pages of a town tell each other about the screen (ui/screenLink.mjs), and like the picture only while you share it.
// Pure: no picture, no fetch. world/townFlyStandWorker.mjs makes it ready off the page's thread, world/townFlyStandScene.mjs draws it. Gate: tools/ship/townFlyStand-selfcheck.mjs.
"use strict";
import { decodeFly, buildSkin, buildWings, growBristles } from "../render/flyRealMesh.mjs"; import { makeRig } from "../render/flyRealRig.mjs"; import { makePoser } from "../render/flyRealPose.mjs"; import { TAKEOFF } from "../render/flyBody.mjs"; import { HELD, takeUp, gunAt, muzzleAt } from "../render/flyGun.mjs"; import { spin } from "../ui/flyClimb.mjs";

/** x, z: the middle; face: the way it looks, over the street at the big screen, so that who comes from the south-west sees the side of an eye, for a fly's eyes look sideways; plaque: the way its plaque looks; r: the pedestal; high: its top over the ground; size: metres for a millimetre of fly; close: nearer than this it is drawn with all it has; wake: farther than this it is one lump whose eyes show nothing. */
export const STATUE = Object.freeze({ x: 10.4, z: 7.8, face: -0.05, plaque: -1, r: 3.4, high: 0.5, size: 1.7, near: 7, close: 14, wake: 28 });
/** Whether a walker r wide would stand in the pedestal. */
export const statueWall = (x, z, r = 0) => Math.hypot(x - STATUE.x, z - STATUE.z) < STATUE.r + r;
export const byStatue = (p) => Math.hypot(p.x - STATUE.x, p.z - STATUE.z) < STATUE.near;

/** The lenses of an eye's skin. position, index: triangles, three places a corner; axes: a normal a corner. Gives { of, dirs, n }: the lens each corner belongs to, -1 in the grooves, and the way each lens faces.
 *  A corner is in a groove when its neighbours stand out further than it does; what is left falls apart into the lenses. */
export function lensesOf(position, normal, index) {
    const N = position.length / 3, sum = new Float32Array(3 * N), many = new Uint16Array(N), next = new Int32Array(2 * index.length), first = new Int32Array(N + 1), of = new Int32Array(N).fill(-1), dirs = [];
    for (let t = 0; t < index.length; t += 3) for (let c = 0; c < 3; c++) { const a = index[t + c]; many[a] += 2; for (const j of [1, 2]) { const b = index[t + (c + j) % 3]; for (let k = 0; k < 3; k++) sum[3 * a + k] += position[3 * b + k]; } }
    for (let v = 0; v < N; v++) first[v + 1] = first[v] + many[v]; const at = first.slice(0, N); for (let t = 0; t < index.length; t += 3) for (let c = 0; c < 3; c++) { const a = index[t + c]; next[at[a]++] = index[t + (c + 1) % 3]; next[at[a]++] = index[t + (c + 2) % 3]; }
    const out = Float32Array.from({ length: N }, (_, v) => { let s = 0; for (let k = 0; k < 3; k++) s += (position[3 * v + k] - sum[3 * v + k] / many[v]) * normal[3 * v + k]; return s; }), GROOVE = 0.0004;   // mm
    for (let v = 0; v < N; v++) { if (of[v] >= 0 || out[v] <= GROOVE) continue; const n = dirs.length, todo = [v], d = [0, 0, 0]; of[v] = n; while (todo.length) { const x = todo.pop(); for (let k = 0; k < 3; k++) d[k] += normal[3 * x + k]; for (let i = first[x]; i < first[x + 1]; i++) { const w = next[i]; if (of[w] < 0 && out[w] > GROOVE) { of[w] = n; todo.push(w); } } } const l = Math.hypot(...d); dirs.push(d.map((c) => c / l)); }
    return { of, dirs, n: dirs.length };
}
/** How long ago it was startled, for one that is in the air: it stays among the beats, and drops out a whole one when they are over. */
export const onWing = (t) => (t < 0 ? 0 : t < FLAP.up + FLAP.beating - 1 / FLAP.hz ? t : FLAP.up + (t - FLAP.up) % (1 / FLAP.hz));
/** Which of `flap.ways` the wings are at, t seconds after it was startled: up, some beats, and folded again; -1 when it is over. */
export const FLAP = Object.freeze({ up: 0.16, beating: 1.5, down: 0.45, hz: 7 });
export function wingsAt(t, { open, beats }) {
    if (!(t >= 0) || t >= FLAP.up + FLAP.beating + FLAP.down) return -1; if (t < FLAP.up) return Math.min(open - 1, Math.floor(t / FLAP.up * open)); const b = t - FLAP.up; if (b < FLAP.beating) return open + Math.floor((b * FLAP.hz % 1) * beats); return Math.max(0, open - 1 - Math.floor((b - FLAP.beating) / FLAP.down * open));
}
const times = (a, b) => Array.from({ length: 16 }, (_, i) => { const r = i % 4, c = i - r; return a[r] * b[c] + a[4 + r] * b[c + 1] + a[8 + r] * b[c + 2] + a[12 + r] * b[c + 3]; });   // as three.js writes them, column after column
const BACK = 0.86, REACH = 0.42;   // a flying fly holds its nose up, and this one stands: the whole beat would go through its legs, so it has the upper, hinder part of it
/** For each wing, how it is turned from its folded place at each step of its opening and of one beat, in the town's metres. */
function flapping(poser, pose, mid) {
    const folded = pose.beats[0], up = poser.poseOf("takeoff", TAKEOFF.wingsRaised).beats[0], beats = poser.poseOf("flight", 0).beats.map((b) => b.map((x, i) => (i % 3 ? x : BACK + REACH * (x - 0.14)))), mix = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u), opening = [...Array.from({ length: 8 }, (_, i) => mix(folded, up, i / 8)), ...Array.from({ length: 4 }, (_, i) => mix(up, beats[0], i / 4))];
    const { wingRows: R } = poser.partsOf({ ...pose, beats: [folded, ...opening, ...beats] }), s = STATUE.size, town = [0, 0, s, 0, s, 0, 0, 0, 0, s, 0, 0, -mid[1] * s, 0, -mid[0] * s, 1], back = [0, 1 / s, 0, 0, 0, 0, 1 / s, 0, 1 / s, 0, 0, 0, mid[0], mid[1], 0, 1];
    const at = (k, w) => { const q = R.subarray(12 * (2 * k + w), 12 * (2 * k + w) + 12); return [q[0], q[4], q[8], 0, q[1], q[5], q[9], 0, q[2], q[6], q[10], 0, q[3], q[7], q[11], 1]; }, undo = (m) => { const o = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0, 0, 0, 0, 1]; for (let r = 0; r < 3; r++) o[12 + r] = -(o[r] * m[12] + o[4 + r] * m[13] + o[8 + r] * m[14]); return o; };
    return { open: opening.length, beats: beats.length, ways: [0, 1].map((w) => { const first = times(undo(at(0, w)), back); return Array.from({ length: opening.length + beats.length }, (_, k) => times(town, times(at(k + 1, w), first))); }) };
}
/** For each lens, which eye it is on (0 left, 1 right) and the ommatidium of that eye that looks the same way within `far` degrees, or -1. sides: the eye of each lens. */
export function pair(dirs, sides, eyes, far = 5) {
    const least = Math.cos(far * Math.PI / 180); return Int32Array.from(dirs, (d, i) => { const E = eyes[sides[i]]; let best = least, k = -1; for (let j = 0; j < E.n; j++) { const c = d[0] * E.dirs[3 * j] + d[1] * E.dirs[3 * j + 1] + d[2] * E.dirs[3 * j + 2]; if (c > best) { best = c; k = j; } } return k; });
}
/** How the big fly leans: f, the way its nose points, and u, the way its back does, in the pedestal's own metres (x left, y up, z where it faces). up: how much of "up" there is ahead of the fly in the game, to its left and over
 *  its back: [0, 0, 1] on a floor, [0, 0, -1] on a ceiling, [1, 0, 0] going straight up a wall; null: there is none, and it stands. dt: seconds. It turns the shortest way, no faster than LEAN degrees a second, and then its nose
 *  back to the front, no faster than FRONT. */
export const LEAN = 150, FRONT = 60, UPRIGHT = Object.freeze({ f: Object.freeze([0, 0, 1]), u: Object.freeze([0, 1, 0]) }), PLATE = Object.freeze({ r: STATUE.r - 0.08, thick: 0.1 });
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
export function lean({ f, u }, up, dt) {
    const l = Math.hypot(...(up || [])), b = l > 0.5 ? up.map((x) => x / l) : [0, 0, 1], a = [f[1], cross(u, f)[1], u[1]], by = Math.acos(Math.max(-1, Math.min(1, dot(a, b)))), most = LEAN * dt * Math.PI / 180;
    if (by > 1e-9) { const own = cross(a, b), n = Math.hypot(...own) < 1e-6 ? [1, 0, 0] : unit(own), left = cross(u, f), axis = unit([0, 1, 2].map((k) => n[0] * f[k] + n[1] * left[k] + n[2] * u[k])), go = -Math.min(by, most); f = spin(f, axis, go); u = spin(u, axis, go); }   // right over: it rolls
    const flat = Math.hypot(f[0], f[2]), off = Math.atan2(f[0], f[2]), back = flat < 0.2 ? 0 : -Math.sign(off) * Math.min(Math.abs(off), FRONT * dt * Math.PI / 180); if (back) { f = spin(f, [0, 1, 0], back); u = spin(u, [0, 1, 0], back); }   // straight up or down it has no front to turn to
    if (b[2] === 1 && f[2] > 1 - 1e-9 && u[1] > 1 - 1e-9) return UPRIGHT; f = unit(f); const k = dot(f, u); return { f, u: unit(u.map((x, i) => x - k * f[i])) };
}
/** Where the middle of the plate's top is then, over the middle of the pedestal's: the fly stays over it, and the lowest of everything (`hull`, below) just clear of it. When it stands the plate is inside the pedestal, and it is out of it when the fly leans by 23 degrees. */
export const RISE = 0.7;
const WAIST = 1.5, AIR = 0.12;
/** air: 0 with the plate, 1 without it, for a fly in the air, which stays over the middle and up by RISE. */
export function aloft({ f, u }, hull, air = 0) {
    if (u[1] === 1) return [0, air * RISE, 0]; const left = cross(u, f); let own = 0, low = -PLATE.r * Math.sqrt(Math.max(0, 1 - u[1] * u[1])) - Math.max(0, PLATE.thick * u[1]); for (let i = 0; i < hull.length; i += 3) own = Math.min(own, hull[i] * left[1] + hull[i + 1] * u[1] + hull[i + 2] * f[1]); low = Math.min(low, own); const out = Math.min(1, 12 * (1 - u[1]));
    const on = 1 - air; return [-WAIST * u[0] * on, on * (-low - PLATE.thick * (1 - out) + AIR * out) + air * (RISE - own), -WAIST * u[2] * on];
}
/** Of so many corners (lists of three places a corner) those that stick out furthest, one for each of 300 ways. */
export function outmost(lists) {
    const ways = Array.from({ length: 300 }, (_, i) => { const y = 1 - (i + 0.5) / 150, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [r * Math.cos(a), y, r * Math.sin(a)]; }), far = new Float64Array(300).fill(-Infinity), at = new Float32Array(900);
    for (const P of lists) for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 300; k++) { const d = P[i] * ways[k][0] + P[i + 1] * ways[k][1] + P[i + 2] * ways[k][2]; if (d > far[k]) { far[k] = d; at[3 * k] = P[i]; at[3 * k + 1] = P[i + 1]; at[3 * k + 2] = P[i + 2]; } }
    const seen = new Set(), out = []; for (let k = 0; k < 300; k++) { const p = [at[3 * k], at[3 * k + 1], at[3 * k + 2]], key = p.join(); if (!seen.has(key)) { seen.add(key); out.push(...p); } } return Float32Array.from(out);
}
/** Fewer triangles for who is far off: all corners in one little cube become one. */
export function coarser({ position, normal, color, index }, cell) {
    const N = position.length / 3, seen = new Map(), to = new Uint32Array(N), P = [], M = [], C = [], n = []; for (let v = 0; v < N; v++) { const key = [0, 1, 2].map((k) => Math.floor(position[3 * v + k] / cell)).join(); let i = seen.get(key); if (i === undefined) { i = n.length; seen.set(key, i); n.push(0); P.push(0, 0, 0); M.push(0, 0, 0); C.push(0, 0, 0); } to[v] = i; n[i]++; for (let k = 0; k < 3; k++) { P[3 * i + k] += position[3 * v + k]; M[3 * i + k] += normal[3 * v + k]; C[3 * i + k] += color[3 * v + k]; } }
    const idx = []; for (let t = 0; t < index.length; t += 3) { const a = to[index[t]], b = to[index[t + 1]], c = to[index[t + 2]]; if (a !== b && b !== c && c !== a) idx.push(a, b, c); }
    return { position: Float32Array.from(P, (x, i) => x / n[Math.floor(i / 3)]), normal: Float32Array.from(M, (x, i) => { const j = 3 * Math.floor(i / 3); return x / (Math.hypot(M[j], M[j + 1], M[j + 2]) || 1); }), color: Float32Array.from(C, (x, i) => x / n[Math.floor(i / 3)]), index: Uint32Array.from(idx) };
}

/** An eye with one corner for each lens and none for the grooves, for who stands farther off: its corners are in the lenses' order. */
export function simpler({ position, normal, index }, { of, n }) {
    const to = of.slice(); for (let left = true; left;) { left = false; for (let t = 0; t < index.length; t += 3) { const l = Math.max(to[index[t]], to[index[t + 1]], to[index[t + 2]]); if (l < 0) { left = true; continue; } for (let c = 0; c < 3; c++) if (to[index[t + c]] < 0) to[index[t + c]] = l; } }
    const P = new Float32Array(3 * n), M = new Float32Array(3 * n), many = new Uint16Array(n), idx = []; of.forEach((l, v) => { if (l < 0) return; many[l]++; for (let k = 0; k < 3; k++) { P[3 * l + k] += position[3 * v + k]; M[3 * l + k] += normal[3 * v + k]; } });
    for (let l = 0; l < n; l++) { const s = Math.hypot(M[3 * l], M[3 * l + 1], M[3 * l + 2]) || 1; for (let k = 0; k < 3; k++) { P[3 * l + k] /= many[l]; M[3 * l + k] /= s; } } for (let t = 0; t < index.length; t += 3) { const a = to[index[t]], b = to[index[t + 1]], c = to[index[t + 2]]; if (a !== b && b !== c && c !== a) idx.push(a, b, c); }
    return { position: P, normal: M, color: new Float32Array(3 * n), index: Uint32Array.from(idx) };
}
const RED = [0.352, 0.0116, 0.0024];

/** The whole fly, standing, in metres, z ahead, x left, y up, five feet on 0 and round the middle, a gun in the sixth: { body, mid, thin, far, hair, wings, eyes: { ..., of, dirs, sides, top }, few } (mid and thin: with fewer triangles; far: thin with its eyes and wings in it; lump: that, coarser still, for a headset; wings: each { film, veins, few }, folded; flap: how they move; few: the eyes with one corner a lens; muzzle: where the barrel ends; hull: the corners that stick out furthest, the wings wherever they beat; slip: how far, in mm, the foot is from the grip), geometry as { position, normal, color, index }. json, buffer: vendor/flybody's two files. */
export function standing(json, buffer) {
    const fly = decodeFly(json, buffer), rig = makeRig(json), poser = makePoser(rig), pose = poser.poseOf("rest", 0), slip = takeUp(rig, pose), { rows, wingRows } = poser.partsOf(pose), feet = Object.entries(rig.feet).filter(([n]) => n !== HELD.leg).map(([, f]) => [0, 1, 2].map((r) => rows[12 * f.body + 4 * r] * f.point[0] + rows[12 * f.body + 4 * r + 1] * f.point[1] + rows[12 * f.body + 4 * r + 2] * f.point[2] + rows[12 * f.body + 4 * r + 3]));
    const mid = [0, 1].map((k) => (Math.min(...feet.map((f) => f[k])) + Math.max(...feet.map((f) => f[k]))) / 2), wing = { [rig.index.wing_left]: 0, [rig.index.wing_right]: 12 };
    /** One of flyRealMesh's sets of arrays with every bone's place worked into it, and the shade it lies in (`meta`'s share of open sky) into its colour. keep: which triangles. */
    const set = (o, keep = null) => {
        const from = new Int32Array(o.n).fill(-1), list = []; let n = 0; for (let t = 0; t < o.index.length; t += 3) { if (keep && !keep(o.index[t], t)) continue; for (let c = 0; c < 3; c++) { const v = o.index[t + c]; if (from[v] < 0) from[v] = n++; list.push(from[v]); } }
        const g = { position: new Float32Array(3 * n), normal: new Float32Array(3 * n), color: new Float32Array(3 * n), index: Uint32Array.from(list) }; for (let v = 0; v < o.n; v++) {
            const i = from[v]; if (i < 0) continue; const b = o.meta[4 * v], R = b in wing ? wingRows : rows, at = b in wing ? wing[b] : 12 * b, p = o.position.subarray(3 * v, 3 * v + 3), m = o.normal.subarray(4 * v, 4 * v + 3), w = [0, 1, 2].map((r) => R[at + 4 * r] * p[0] + R[at + 4 * r + 1] * p[1] + R[at + 4 * r + 2] * p[2] + R[at + 4 * r + 3]), q = [0, 1, 2].map((r) => R[at + 4 * r] * m[0] + R[at + 4 * r + 1] * m[1] + R[at + 4 * r + 2] * m[2]), l = Math.hypot(...q) || 1, shade = 0.35 + 0.65 * o.meta[4 * v + 1] / 255;
            g.position.set([(w[1] - mid[1]) * STATUE.size, w[2] * STATUE.size, (w[0] - mid[0]) * STATUE.size], 3 * i); g.normal.set([q[1] / l, q[2] / l, q[0] / l], 3 * i); for (let k = 0; k < 3; k++) g.color[3 * i + k] = shade * o.paint[4 * v + k] / 65535;
        } return g;
    };
    const skin = buildSkin(json, fly), W = buildWings(json, fly), isEye = (v) => skin.meta[4 * v + 3] > 127, body = set(skin, (v) => !isEye(v)), eye = set(skin, isEye), veins = set(W, (v, t) => t >= 3 * W.split), wings = [rig.index.wing_left, rig.index.wing_right].map((b) => { const mine = (v) => W.meta[4 * v] === b, v = set(W, (c, t) => t >= 3 * W.split && mine(c)); return { film: set(W, (c, t) => t < 3 * W.split && mine(c)), veins: v, few: coarser(v, 0.026 * STATUE.size) }; }), hair = set(growBristles(json, fly, { share: 0.5, segments: 2, sides: 3 }));
    const join = (a, b) => { const o = {}, n = a.position.length / 3; for (const k of ["position", "normal", "color", "index"]) { o[k] = new a[k].constructor(a[k].length + b[k].length); o[k].set(a[k]); o[k].set(b[k], a[k].length); } for (let i = a.index.length; i < o.index.length; i++) o.index[i] += n; return o; }, whole = join(body, veins);
    const mm = eye.position.map((x) => x / STATUE.size), L = lensesOf(mm, eye.normal, eye.index), sides = new Uint8Array(L.n), top = new Float32Array(L.of.length); L.of.forEach((l, v) => { if (l < 0) return; sides[l] = eye.position[3 * v] > 0 ? 0 : 1; const d = L.dirs[l]; top[v] = 0.55 + 0.45 * Math.max(0, d[0] * eye.normal[3 * v] + d[1] * eye.normal[3 * v + 1] + d[2] * eye.normal[3 * v + 2]) ** 6; });   // a lens is brightest in its middle
    const few = simpler(eye, L), red = { ...few, color: few.color.map((_, i) => RED[i % 3]) }, thin = coarser(whole, 0.055 * STATUE.size), town = (p) => [(p[1] - mid[1]) * STATUE.size, p[2] * STATUE.size, (p[0] - mid[0]) * STATUE.size], g = gunAt(HELD.at, HELD.way), arm = { position: new Float32Array(g.position.length), normal: new Float32Array(g.normal.length), color: g.color, index: g.index }; for (let i = 0; i < g.position.length; i += 3) { arm.position.set(town(g.position.subarray(i, i + 3)), i); arm.normal.set([g.normal[i + 1], g.normal[i + 2], g.normal[i]], i); }
    const flap = flapping(poser, pose, mid), far = join(join(thin, red), arm), lump = join(join(coarser(whole, 0.08 * STATUE.size), red), arm), swept = flap.ways.flatMap((list, w) => list.map((m) => { const P = wings[w].few.position, o = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) for (let r = 0; r < 3; r++) o[i + r] = m[r] * P[i] + m[4 + r] * P[i + 1] + m[8 + r] * P[i + 2] + m[12 + r]; return o; })), tips = swept.map((P) => outmost([P]));
    return { hull: outmost([far.position, ...tips]), body: join(body, arm), mid: join(coarser(body, 0.026 * STATUE.size), arm), thin: join(coarser(body, 0.055 * STATUE.size), arm), far, lump, muzzle: town(muzzleAt(HELD.at, HELD.way)), slip, few, hair, wings, flap, eyes: { ...eye, of: L.of, dirs: L.dirs.map(([x, y, z]) => [z, x, y]), sides, top }, feet: feet.map((f) => [(f[1] - mid[1]) * STATUE.size, f[2] * STATUE.size, (f[0] - mid[0]) * STATUE.size]) };   // dirs: as ui/flyTv.mjs has them, x ahead, y left, z up
}

/** What each ommatidium saw, read back out of the picture of the two eyes (ui/flyTv.mjs draws it): for a friend's fly, of whose eyes only that picture arrives. rgba: the picture, w x h; places: placeOf for the whole one, W x H. */
export function readBack(rgba, w, h, eyes, placeOf, W, H) {
    return eyes.map((eye, e) => Float32Array.from({ length: eye.n }, (_, k) => { const [x, y] = placeOf(e, k), q = 4 * (Math.min(h - 1, Math.floor(y * h / H)) * w + Math.min(w - 1, Math.floor(x * w / W))), g = rgba[q + 1]; return rgba[q + 2] - rgba[q] > 9 ? -1 : Math.pow(g / 255, 2.2); }));   // bluish: what is outside the fly's view
}
/** What a friend's big fly has to know of the fly in your game: how much of "up" is ahead of it, to its left and over its back, whether it shoots (1), is in the air (2) and the picture is not of its eyes (4), and how often it was startled. ai-bridge/routes/town.js holds it to numbers. */
export const tellOf = ({ tilt, firing, jumps, aloft, plain }) => [...(tilt || [0, 0, 1]).map((x) => Math.round(1000 * x) / 1000), (firing ? 1 : 0) + (aloft ? 2 : 0) + (plain ? 4 : 0), jumps || 0];
/** The same at the friend's; null when nothing was said, as by a page or a bridge from before it: then it stands. */
export const toldOf = (w) => (Array.isArray(w) && w.length === 5 && w.every(Number.isFinite) ? { up: w.slice(0, 3), firing: w[3] % 2 === 1, jumps: w[4], aloft: (w[3] & 2) !== 0, plain: (w[3] & 4) !== 0 } : null);
/** What the plaque says. seeing: the name of the game the fly is in, "" when it only looks at a picture, null when there is none. */
export const plaque = (seeing) => (seeing === null ? { title: "The fly", small: ["A fruit fly, 1,700 times its size.", "Put a fly in a game on the big screen,", "and see here what it sees."] } : { title: seeing ? `The fly in ${seeing}` : "The fly", small: ["Each lens of its eyes is as bright", seeing ? "as what the fly in the game sees there." : "as what it sees on the big screen.", "Dark: outside its view."] });
