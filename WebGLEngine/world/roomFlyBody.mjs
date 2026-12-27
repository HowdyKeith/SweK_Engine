// WebGLEngine/world/roomFlyBody.mjs -- 2026-12-27 -- THE BODY OF THE FLY ON YOUR ROOM'S WALLS, made light enough to walk: vendor/flybody (Google DeepMind and HHMI Janelia, Apache-2.0) in the colours render/flyRealMesh.mjs
// gives it, with a tenth of its triangles. Every part stays its own, so that its joints still bend. In millimetres, in each part's own frame. Pure. Gate: tools/ship/roomFly-selfcheck.mjs.
"use strict";
import { decodeFly, buildSkin, buildWings } from "../render/flyRealMesh.mjs";

/** All corners of one part in one little cube become one, but not a dark hair and the skin it stands on, nor the two sides of a wing. o: a set of flyRealMesh's arrays; take(t): which triangles (t: where one starts in the index); thin: a wing. Gives { position, normal, color, bone, index }. */
export function lighter(o, cell, take = () => true, thin = false) {
    const to = new Int32Array(o.n).fill(-1), seen = new Map(), P = [], N = [], C = [], B = [], many = [], index = [];
    const corner = (v) => { if (to[v] >= 0) return to[v]; const b = o.meta[4 * v], n = [0, 1, 2].map((i) => o.normal[4 * v + i]), most = Math.max(...n.map(Math.abs)), k = [b, Math.max(o.paint[4 * v], o.paint[4 * v + 1]) < 5000, thin && n.findIndex((x) => Math.abs(x) === most) * 2 + (n.find((x) => Math.abs(x) === most) > 0), ...[0, 1, 2].map((i) => Math.floor(o.position[3 * v + i] / cell))].join(); let i = seen.get(k); if (i === undefined) { seen.set(k, i = B.length); B.push(b); many.push(0); P.push(0, 0, 0); N.push(0, 0, 0); C.push(0, 0, 0); }
        const shade = 0.35 + 0.65 * o.meta[4 * v + 1] / 255; many[i]++; for (let j = 0; j < 3; j++) { P[3 * i + j] += o.position[3 * v + j]; N[3 * i + j] += o.normal[4 * v + j]; C[3 * i + j] += shade * o.paint[4 * v + j] / 65535; } return (to[v] = i); };
    for (let t = 0; t < o.index.length; t += 3) if (take(t)) { const a = corner(o.index[t]), b = corner(o.index[t + 1]), c = corner(o.index[t + 2]); if (a !== b && b !== c && c !== a) index.push(a, b, c); }
    return { position: Float32Array.from(P, (x, i) => x / many[Math.floor(i / 3)]), normal: Float32Array.from(N, (x, i) => { const j = 3 * Math.floor(i / 3); return x / (Math.hypot(N[j], N[j + 1], N[j + 2]) || 1); }), color: Float32Array.from(C, (x, i) => x / many[Math.floor(i / 3)]), bone: Uint16Array.from(B), index: Uint32Array.from(index) };
}
export const FINE = 0.035;   // mm
/** { rig (what render/flyRealRig.mjs's makeRig reads), skin, wings: [left, right] of { film, veins } } */
export function bodyOf(json, buffer, cell = FINE) {
    const fly = decodeFly(json, buffer), skin = buildSkin(json, fly), W = buildWings(json, fly), name = (v) => json.bodies[W.meta[4 * v]].name;
    return { rig: { bodies: json.bodies, feet: json.feet, shapes: json.shapes, size: json.size }, skin: lighter(skin, cell), wings: ["wing_left", "wing_right"].map((w) => ({ film: lighter(W, 2 * cell, (t) => t < 3 * W.split && name(W.index[t]) === w, true), veins: lighter(W, cell, (t) => t >= 3 * W.split && name(W.index[t]) === w) })) };
}
