// WebGLEngine/render/flyRealMale.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRealMale-selfcheck.mjs
//
// THE REAL FLY, MALE, made from the published female by one rule (registered first: docs/fly-real-male.md).
//
//   maleOf(json, fly)            { json, fly, surface, extra }: his numbers, his corners, his colours and his combs, in the form the builders of render/flyRealMesh.mjs take. Hers are not touched
//   place(p)                     where a point of her standing abdomen lies in him (the thorax's frame, mm, before the size)
//   surfaceOfHim(name, mat, u)   the surface of a point of him: hers, but for the end of the abdomen
//   combTeeth(json, fly)         the teeth of his combs, as hairs for growBristles to add
//
// WHAT IS PUBLISHED: females are 1.15 times as long in the thorax and 1.16 in the wing (David et al., J. Genet. 82, 2003, by its abstract); his fifth and sixth back plates are dark almost all over (PMC5002358); he has no seventh plate
// (PMC3519658); a comb of blunt dark teeth stands at the far end of the first piece of each front foot, on its front lower side (PMC3462374), 9 to 11 of them (PMC4191799); his abdomen ends round and hers in a point (teaching guides).
// *** WHAT IS CHOSEN BY EYE: how much shorter and narrower his abdomen is, how round it ends, every colour, and where each tooth stands. No measured body of a male was found. *** Everything else is hers.
//
// THE SHAPE is one map of the space around the standing abdomen, the same for every plate, so what lies under another plate stays under it. The map is two slides, one after the other. A slide has a straight line; a point at `t` along the
// line goes to another place along it, its distance from the line is made smaller or larger, across the fly (`wide`) and in its upright plane (`high`), and the line itself may curl downward (`curl`). The first line runs down the abdomen's
// length and makes it shorter and narrower. The second runs through the middle of the last third to the tip, pushes that third together and curls it under: the back plates go round the end as a dome, and the point ends up below, where a
// male has his arch. The joints go through the same map and keep their axes and ranges.
// Pure: no I/O, no clock, no random source, no DOM.
"use strict";
import { makeRig, restAngles, placeBodies, pointOn, legOf, qrot, qconj } from "./flyRealRig.mjs";
import { surfaceOf, COLOURS } from "./flyRealMesh.mjs";

export const SIZE = 0.87, TEETH = 10;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** 0 before a, 1 after b, smooth between; and the same added up from the left. */
const ease = (t, a, b) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const eased = (t, a, b) => { const u = clamp01((t - a) / (b - a)); return (b - a) * (u * u * u - u * u * u * u / 2) + Math.max(0, t - b); };
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };

// from: a point of the line [x, z]; along: its direction. short: [how much of the length is taken away at the end, from, to]; wide, high: [at the start, at the end, from, to]; curl: [radians, from, to]. The places were read off her standing model
const LENGTH = Object.freeze({ from: [-0.447, 0.043], along: unit([-0.962, -0.272]), short: [0.13, 0, 0.30], wide: [0.96, 0.88, 0, 0.45], high: [0.97, 0.87, 0, 0.45] });
const END = Object.freeze({ from: [-1.217, -0.322], along: unit([-0.8198, -0.5726]), short: [0.66, 0.04, 0.56], wide: [1, 1.7, 0.28, 0.58], high: [1, 1.3, 0.28, 0.55], curl: [1.05, -0.30, 0.60] });
const MIDDLE = -0.004;                                                            // her own middle plane is this far off y = 0
/** Where the line has got to at t, [along, across], and its heading there: straight on as far as the curl begins, then added up in short steps (Simpson's rule), each step ending where the next begins. */
function line(t, { short, curl }) {
    const G = (s) => s - short[0] * eased(s, short[1], short[2]); if (!curl || t <= curl[1]) return [G(t), 0, 0];
    const turn = (s) => curl[0] * ease(s, curl[1], curl[2]), rate = (s) => 1 - short[0] * ease(s, short[1], short[2]), step = 1 / 64; let s = curl[1], along = G(s), across = 0;
    for (; s < t; s += step) { const e = Math.min(t, s + step), m = (s + e) / 2; for (const [at, w] of [[s, 1], [m, 4], [e, 1]]) { along += (e - s) / 6 * w * rate(at) * Math.cos(turn(at)); across += (e - s) / 6 * w * rate(at) * Math.sin(turn(at)); } }
    return [along, across, turn(t)];
}
function slide([x, y, z], way) {
    const { from, along: [a, b], wide, high } = way, dx = x - from[0], dz = z - from[1], t = dx * a + dz * b, [to, down, turn] = line(t, way), n = (dz * a - dx * b) * (high[0] + (high[1] - high[0]) * ease(t, high[2], high[3]));
    const p = to - n * Math.sin(turn), q = down + n * Math.cos(turn);              // along the line and across it (toward the belly), once it has turned
    return [from[0] + p * a - q * b, MIDDLE + (y - MIDDLE) * (wide[0] + (wide[1] - wide[0]) * ease(t, wide[2], wide[3])), from[1] + p * b + q * a];
}
export const place = (p) => slide(slide(p, LENGTH), END);
/** A direction square to the skin, carried through the map at p: what the map does to the two directions that lie in the skin there, crossed. */
function squareTo(p, n, step = 1e-4) {
    const J = [0, 1, 2].map((k) => { const a = p.slice(), b = p.slice(); a[k] += step; b[k] -= step; const A = place(a), B = place(b); return A.map((x, i) => x - B[i]); });
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], c = [cross(J[1], J[2]), cross(J[2], J[0]), cross(J[0], J[1])];
    return unit([0, 1, 2].map((i) => n[0] * c[0][i] + n[1] * c[1][i] + n[2] * c[2][i]));
}

const ABDOMEN = /^abdomen/;
export function maleOf(json, fly) {
    const rig = makeRig(json), at = placeBodies(rig, restAngles(rig)), turn = (i) => [0, 1, 2, 3].map((k) => at.q[i * 4 + k]), home = (i) => [0, 1, 2].map((k) => at.p[i * 3 + k]), first = rig.index.abdomen;
    // where each body's own zero goes: the abdomen's first joint stays on the thorax, the others go through the map
    const zero = rig.bodies.map((b, i) => (ABDOMEN.test(b.name) && i !== first ? place(home(i)) : home(i)));
    const bodies = json.bodies.map((b, i) => (ABDOMEN.test(b.name) && i !== first ? { ...b, pos: qrot(qconj(turn(rig.bodies[i].parent)), zero[i].map((x, k) => x - zero[rig.bodies[i].parent][k])) } : b));
    const pos = fly.pos.slice(), nrm = fly.nrm.slice();
    for (const m of fly.meshes) {
        if (!ABDOMEN.test(m.name)) continue; const q = turn(m.bone), back = qconj(q);
        for (let v = m.v0 * 3, e = v + m.verts * 3; v < e; v += 3) { const p = pointOn(at, m.bone, [pos[v], pos[v + 1], pos[v + 2]]), n = qrot(q, [nrm[v], nrm[v + 1], nrm[v + 2]]); pos.set(qrot(back, place(p).map((x, k) => x - zero[m.bone][k])), v); nrm.set(qrot(back, squareTo(p, n)), v); }
    }
    // the authors' own rough shapes for the abdomen are hers, and are left out rather than handed on wrong
    const his = { ...json, bodies, size: SIZE, shapes: (json.shapes || []).filter((s) => !ABDOMEN.test(s.body)) }, body = { ...fly, pos, nrm };
    return { json: his, fly: body, surface: surfaceOfHim, extra: combTeeth(his, body) };
}

/** The surface of a point of him. The fifth and sixth back plates are dark all over; what is left of the seventh and the tip stands where a male has his arch. */
export function surfaceOfHim(name, mat, u) {
    const f = surfaceOf(name, mat, u), k = ABDOMEN.test(name) ? Number(name[8]) : 0; if (k < 5) return f;
    const dark = (c, b) => c.map((x, i) => x + (COLOURS.band[i] - x) * b);
    if (mat === "lower") return k < 7 ? f : { ...f, rgb: dark(COLOURS.belly, 0.75), thin: 0.1 };
    return { ...f, rgb: dark(COLOURS.abdomen, k < 7 ? 0.96 : 0.89), thin: 0 };
}

/** Ten teeth in one row along the last third of the first foot piece of each front leg, leaning toward the foot's end. They grow out of its front lower side: a front leg leans forward and out, so when he stands that side faces inward, a little
 *  forward and a little down. */
export function combTeeth(json, fly) {
    const rig = makeRig(json), at = placeBodies(rig, restAngles(rig)), out = [];
    for (const leg of ["L1", "R1"]) {
        const bone = legOf(rig, leg).bodies[3], back = qconj([0, 1, 2, 3].map((k) => at.q[bone * 4 + k])), m = fly.meshes.find((x) => x.bone === bone && /^tarsus_T1_1_/.test(x.name)), left = leg[0] === "L" ? 1 : -1, P = fly.pos;
        const ends = [m.lo[1], m.lo[1] + m.size[1]], far = Math.abs(ends[1]) > Math.abs(ends[0]) ? ends[1] : ends[0], a = [0, Math.sign(far), 0], want = qrot(back, [0.38, -0.80 * left, -0.45]), front = unit([want[0], 0, want[2]]);
        const round = [a[1] * front[2] * left, 0, -a[1] * front[0] * left];       // square to both the leg and `front`, toward the ground
        // the leg cut across at ten places: the middle of each cut, and how far the skin reaches from there toward `front`; then a straight line through each of these numbers, so that the teeth stand in a row
        const ys = Array.from({ length: TEETH }, (_, i) => far * (0.60 + 0.335 * i / (TEETH - 1))), seen = ys.map((y) => {
            const cut = []; for (let t = m.i0; t < m.i0 + m.tris * 3; t += 3) for (const [i, j] of [[0, 1], [1, 2], [2, 0]]) { const p = fly.index[t + i] * 3, q = fly.index[t + j] * 3, u = (y - P[p + 1]) / (P[q + 1] - P[p + 1]); if (u >= 0 && u < 1) cut.push([P[p] + u * (P[q] - P[p]), P[p + 2] + u * (P[q + 2] - P[p + 2])]); }
            const mid = [0, 1].map((k) => (Math.min(...cut.map((c) => c[k])) + Math.max(...cut.map((c) => c[k]))) / 2); return [...mid, Math.max(...cut.map((c) => (c[0] - mid[0]) * front[0] + (c[1] - mid[1]) * front[2]))];
        });
        const c = (TEETH - 1) / 2, lines = [0, 1, 2].map((k) => { const mean = seen.reduce((s, x) => s + x[k], 0) / TEETH, slope = seen.reduce((s, x, i) => s + (i - c) * x[k], 0) / seen.reduce((s, _, i) => s + (i - c) ** 2, 0); return (i) => mean + slope * (i - c); });
        for (let i = 0; i < TEETH; i++) {
            const [x, z, r] = lines.map((f) => f(i));
            out.push({ bone, sky: 200, root: [x + front[0] * r * 0.9, ys[i], z + front[2] * r * 0.9], d: unit([0, 1, 2].map((k) => 0.62 * front[k] + 0.70 * round[k] + 0.30 * a[k])), n: front, len: 0.046, width: 0.0046, side: [0, 0, 0], blunt: true, rgb: COLOURS.bristle });
        }
    }
    return out;
}
