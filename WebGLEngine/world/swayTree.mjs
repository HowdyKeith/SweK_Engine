// WebGLEngine/world/swayTree.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/swayTree-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 4 (committed at 408b068ec, before this file existed).
//
// A YOUNG BIRCH THAT BENDS AND ROCKS IN THE WIND, AS PURE FUNCTIONS. A seed grows it; a wind bends each piece of wood by the drag on everything beyond it and rocks each branch at its own frequency; the pose at any moment is a
// closed formula, so the fly's answer key and the card can ask for the same instant and there is no simulation to keep in step. `coverPart` is the answer key for one look: the share of it a part covers, which is how thin leaves
// are drawn without flickering. render/rainGardenGpu.mjs has it again in WGSL, and a gate holds the two together. Units: centimetres, seconds, hertz, metres a second for the wind; +y up. No node import, no DOM, no
// Math.random. The physics is from memory and named in the note's 4.1; what is only chosen is named there too.
"use strict";
import { GARDEN, hash3, encode, hitBall } from "./rainGarden.mjs";

export const TREE = Object.freeze({
    height: 200, trunkR: 1.4, tipR: 0.2, trunkPieces: 10, lowest: 0.1, limbs: 24, limbPieces: 4, limbLength: 0.36, twigs: 6, twigPieces: 2, twigLength: 0.34, leaves: 8, leafHalf: 2.4, leafWide: 0.42, stalk: 1.6,   // cm; shares of the height, of a limb, of a leaf's half length
    young: 6e9, wood: 900, leafMass: 0.2, damping: 0.12,                                                                                   // Pa; kg/m3; kg/m2; of critical
    air: 1.2, drag: 0.3, woodDrag: 1, vogel: -0.7, foldFrom: 3, rough: 0.5, windAt: 200, gusts: 0.3, waves: 24, slowest: 0.1, fastest: 10,   // kg/m3; m/s from which leaves fold; cm; cm; share of the mean wind; Hz
    most: 1.2, lap: 0.3, flutter: 0.87, flutterAt: 6, flutterSlow: 2.5, flutterFast: 7, eyeOver: 0.5, perchHigh: 0.45,                                // rad, no piece turns further than this from rest; how far, in its own half widths, wood reaches past its end into the next piece; rad; m/s; Hz; cm over the bark; share of the height
    bark: Object.freeze([Object.freeze([0.36, 0.34, 0.31]), Object.freeze([0.17, 0.12, 0.09]), Object.freeze([0.12, 0.08, 0.055])]), leaf: Object.freeze([0.075, 0.17, 0.035]),   // linear albedo of trunk, limb, twig; of a leaf
    petal: Object.freeze([Object.freeze([0.75, 0.72, 0.55]), Object.freeze([0.38, 0.22, 0.62]), Object.freeze([0.8, 0.6, 0.1])]),   // of a flower's petals, cream and violet, and its middle (world/gardenFlowers.mjs): a leaf whose word 14 is 1, 2 or 3
});
/** Word 14 of a part that has a colour of its own (world/gardenAliens.mjs), 4 or more: linear red, green and blue, each the square of so many 31sts. colourOf reads it back. */
export const ownColour = (c) => 4 + [0, 1, 2].reduce((s, i) => s + Math.round(31 * Math.sqrt(Math.max(0, Math.min(1, c[i])))) * 32 ** i, 0);
export const colourOf = (w) => [0, 1, 2].map((i) => ((Math.floor((Math.round(w) - 4) / 32 ** i) % 32) / 31) ** 2);
/** Words a part takes: centre and half length; axis and half width; a leaf's normal and a piece of wood's taper; what it is (0 leaf, 1 trunk, 2 limb, 3 twig), its share of the daylight, which colour if it is no leaf's or bark's (1 to 3 a flower's, from 4 on its own), one spare. */
export const PART = 16;
/** Distances from the eye, cm, that cut the tree into slabs: rain and tree are drawn slab by slab, far to near, so a leaf hides the drops behind it. */
export const SLAB_EDGES = Object.freeze([15, 30, 45, 60, 75, 90, 110]), SLABS = SLAB_EDGES.length + 1;
export const slabOf = (dist) => { let s = 0; while (s < SLAB_EDGES.length && dist >= SLAB_EDGES[s]) s++; return s; };

const T = TREE, TAU = 2 * Math.PI, G = GARDEN, clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const need = (name, what, x, lo, hi) => { if (!(Number.isFinite(x) && x >= lo && x <= hi)) throw new Error(`${name}: ${what} ${x} -- a number from ${lo} to ${hi}`); };
/** v turned about the axis w by |w| radians. */
export function spin(v, w) { const a = Math.hypot(w[0], w[1], w[2]); if (a < 1e-12) return v; const k = [w[0] / a, w[1] / a, w[2] / a], c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = dot(k, v) * (1 - c); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; }

// ---- growing ----------------------------------------------------------------------------------------------------------------------------------------------------

/**
 * A tree from a seed, standing at `at` ([x, z], cm). Returns { seed, at, height, wood, leaves, branches }: wood: { parent, on (how far along the parent it starts, 0 to 1), b (its branch), dir, len, r0, r1, level, foot, lever, stiff }, a parent always
 * before its children; leaves: { wood, on, axis, normal, half, hz, phase, light, at }; branches: { level, pieces, hz }. lever: the sum of arm x area over everything beyond the piece's middle, m3; stiff: its length over E I, rad/(N m).
 */
export function growTree({ seed = 1, at = [0, 0], height = T.height } = {}) {
    if (!Number.isInteger(seed)) throw new Error(`growTree: seed ${seed} -- a whole number`); need("growTree", "height (cm)", height, 50, 400); need("growTree", "x (cm)", at[0], -1000, 1000); need("growTree", "z (cm)", at[1], -1000, 1000);
    const wood = [], leaves = [], branches = []; let n = 0; const r = (a, b) => a + (b - a) * hash3(seed, n++, 3131);
    const grow = (parent, on, dir, len, r0, r1, pieces, level, wander, rise) => {
        const b = branches.length, own = []; branches.push({ level, pieces: own, hz: 0 }); let p = parent, d = dir;
        for (let i = 0; i < pieces; i++) { wood.push({ parent: p, on: i ? 1 : on, b, dir: d, len: len / pieces, r0: r0 + ((r1 - r0) * i) / pieces, r1: r0 + ((r1 - r0) * (i + 1)) / pieces, level }); p = wood.length - 1; own.push(p); d = unit([d[0] + r(-wander, wander), d[1] + r(-wander, wander) + rise, d[2] + r(-wander, wander)]); }
        return own;
    };
    const trunk = grow(-1, 0, [0, 1, 0], height, T.trunkR, T.tipR, T.trunkPieces, 0, 0.06, 0.05); let turn = r(0, TAU);
    for (let i = 0; i < T.limbs; i++) {
        const h = T.lowest + ((0.96 - T.lowest) * (i + 0.5)) / T.limbs, x = h * T.trunkPieces, s = trunk[Math.min(T.trunkPieces - 1, Math.floor(x))], u = x - Math.floor(x), el = ((20 + 45 * h + r(-8, 8)) * Math.PI) / 180; turn += TAU * (1 - 2 / (1 + Math.sqrt(5)));
        const len = height * T.limbLength * Math.pow(1 - h, 0.6) * (0.55 + 0.45 * Math.min(1, h / 0.25)) * r(0.8, 1.15) + 6, thick = Math.min(0.75 * (wood[s].r0 + (wood[s].r1 - wood[s].r0) * u), 0.0075 * len), own = grow(s, u, [Math.cos(el) * Math.cos(turn), Math.sin(el), Math.cos(el) * Math.sin(turn)], len, thick, 0.1, T.limbPieces, 1, 0.12, 0.03);
        for (let j = 0; j < T.twigs; j++) {
            const v = 0.25 + (0.75 * (j + 0.7)) / T.twigs, y = v * T.limbPieces, q = own[Math.min(T.limbPieces - 1, Math.floor(y))], D = wood[q].dir, side = unit(cross(D, [0, 1, 0])), up = cross(side, D), a = (j % 2 ? 1 : -1) * r(0.6, 1.1), lift = r(-0.25, 0.25), d = unit([0, 1, 2].map((k) => D[k] * Math.cos(a) + side[k] * Math.sin(a) + up[k] * lift));
            const w0 = y - Math.floor(y), tw = grow(q, w0, d, len * T.twigLength * (1.15 - 0.6 * v) * r(0.8, 1.2) + 4, Math.min(0.13, 0.9 * (wood[q].r0 + (wood[q].r1 - wood[q].r0) * w0)), 0.05, T.twigPieces, 2, 0.2, -0.03);
            for (let k = 0; k < T.leaves; k++) {
                const z = ((k + 1) / T.leaves) * T.twigPieces, w = tw[Math.min(T.twigPieces - 1, Math.ceil(z) - 1)], W = wood[w].dir, across = unit(cross(W, [0, 1, 0])), way = k === T.leaves - 1 ? 0 : k % 2 ? 1 : -1;
                const axis = unit([0.5 * W[0] + 0.9 * way * across[0] + r(-0.25, 0.25), 0.5 * W[1] + 0.9 * way * across[1] - 0.35 + r(-0.25, 0.25), 0.5 * W[2] + 0.9 * way * across[2] + r(-0.25, 0.25)]), face = [r(-0.5, 0.5), 1, r(-0.5, 0.5)];
                leaves.push({ wood: w, on: z - Math.ceil(z) + 1, axis, normal: unit(cross(cross(axis, face), axis)), half: T.leafHalf * r(0.75, 1.15), hz: r(T.flutterSlow, T.flutterFast), phase: r(0, TAU), light: 1 });
            }
        }
    }
    const tree = { seed, at: [at[0], at[1]], height, wood, leaves, branches };
    for (const s of wood) s.foot = s.parent < 0 ? [at[0], 0, at[1]] : add(wood[s.parent].foot, wood[s.parent].dir, wood[s.parent].len * s.on);
    for (const l of leaves) { l.at = add(add(wood[l.wood].foot, wood[l.wood].dir, wood[l.wood].len * l.on), l.axis, T.stalk + l.half); const q = Math.hypot((l.at[0] - at[0]) / (0.3 * height), (l.at[1] - 0.55 * height) / (0.5 * height), (l.at[2] - at[1]) / (0.3 * height)); l.light = 0.35 + 0.65 * Math.min(1, q * q); }
    weighTree(tree); return tree;
}
/** The wind's speed at a height (cm), as a share of its speed at TREE.windAt: a log profile over bare soil. */
export const windShare = (y) => Math.log(Math.max(3 * T.rough, y) / T.rough) / Math.log(T.windAt / T.rough);
export const leafArea = (half) => (half * half * T.leafWide * 8) / 3 * 1e-4;
/** Works out, for every piece of a tree, the lever the wind has on it and how stiff it is, and each branch's own frequency (Rayleigh's method on how it would sag under its own weight along itself). growTree calls it; a tree made by hand needs it. */
export function weighTree(t) {
    const { wood, leaves, branches } = t, n = wood.length, kids = Array.from({ length: n }, () => []), hung = Array.from({ length: n }, () => []), beyond = Array(n);
    wood.forEach((s, i) => { if (s.parent >= 0) kids[s.parent].push(i); }); leaves.forEach((l, i) => hung[l.wood].push(i));
    const middle = (s) => add(s.foot, s.dir, s.len / 2), ofWood = (s) => { const r = (s.r0 + s.r1) / 2, at = middle(s), g = windShare(at[1]); return { at, area: (((2 * r * s.len * 1e-4) * T.woodDrag) / T.drag) * g * g, mass: T.wood * Math.PI * r * r * s.len * 1e-6 }; }, ofLeaf = (l) => { const g = windShare(l.at[1]), a = leafArea(l.half); return { at: l.at, area: a * g * g, mass: T.leafMass * a }; };
    for (let i = n - 1; i >= 0; i--) { const all = hung[i].map((j) => ofLeaf(leaves[j])); for (const k of kids[i]) { all.push(ofWood(wood[k])); for (const x of beyond[k]) all.push(x); } beyond[i] = all; }
    wood.forEach((s, i) => { const m = middle(s), r = (s.r0 + s.r1) / 200; s.stiff = s.len / 100 / (T.young * (Math.PI / 4) * r ** 4); s.lever = [0, 0, 0]; for (const x of beyond[i]) s.lever = add(s.lever, add(x.at, m, -1), x.area / 100); });
    for (const b of branches) {
        const first = wood[b.pieces[0]], last = wood[b.pieces[b.pieces.length - 1]], along = unit(add(add(last.foot, last.dir, last.len), first.foot, -1)), loads = [ofWood(first), ...beyond[b.pieces[0]]], far = (x, i) => Math.max(0, dot(add(x.at, middle(wood[i]), -1), along)) / 100;
        const bend = b.pieces.map((i) => { let M = 0; for (const x of beyond[i]) M += x.mass * 9.81 * far(x, i); return M * wood[i].stiff; }); let a = 0, c = 0; for (const x of loads) { let y = 0; b.pieces.forEach((i, k) => { y += bend[k] * far(x, i); }); a += x.mass * y; c += x.mass * y * y; } b.hz = Math.sqrt((9.81 * a) / c) / TAU;
    }
}

// ---- the wind ---------------------------------------------------------------------------------------------------------------------------------------------------

/** The wind's mean push, N/m2 on a square metre of leaf with its drag in it, at `speed` m/s: the square of the speed, less what folding leaves save. */
export const pushOf = (speed) => 0.5 * T.air * T.drag * speed * speed * Math.pow(1 + (speed / T.foldFrom) ** 2, T.vogel / 2);
/**
 * A wind on a tree: `speed` m/s at 2 m, blowing toward [x, z]. bend and flutter (1, or 0 to switch one off) are for taking the motion apart. Returns { tree, speed, toward, bend (each piece's mean turn, a vector in radians), hz, sway (for each branch,
 * the size and phase of its answer to each wave), flutter (radians) } for poseTree. The same seed gives the same gusts.
 */
export function windOn(tree, { speed = 5, toward = [1, 0], seed = tree.seed, bend = 1, flutter = 1 } = {}) {
    need("windOn", "speed (m/s)", speed, 0, 30); const l = Math.hypot(toward[0], toward[1]); if (!(l > 1e-9)) throw new Error("windOn: toward -- a direction [x, z] that is not nothing");
    const w = [toward[0] / l, 0, toward[1] / l], push = pushOf(speed), U = Math.max(speed, 0.1), lo = Math.log(T.slowest), hi = Math.log(T.fastest), hz = [], size = [], phase = []; let sum = 0;
    for (let i = 0; i < T.waves; i++) { const f = Math.exp(lo + ((hi - lo) * (i + hash3(seed, i, 51))) / T.waves), n = (f * (T.windAt / 100)) / U, e = (105 * n) / Math.pow(1 + 33 * n, 5 / 3); hz.push(f); size.push(e); sum += e; phase.push(TAU * hash3(seed, i, 52)); }
    for (let i = 0; i < T.waves; i++) size[i] = Math.sqrt((2 * size[i]) / sum) * T.gusts * (2 + T.vogel);
    const sway = tree.branches.map((b) => { const late = dot(tree.wood[b.pieces[0]].foot, w) / 100 / U; return hz.map((f, i) => { const r = f / b.hz, re = 1 - r * r, im = 2 * T.damping * r; return [size[i] / Math.hypot(re, im), phase[i] - TAU * f * late - Math.atan2(im, re)]; }); });
    return { tree, speed, toward: [w[0], w[2]], bend: tree.wood.map((s) => cross(s.lever, w).map((x) => x * push * s.stiff * bend)), hz, sway, flutter: (flutter * T.flutter * speed * speed) / (speed * speed + T.flutterAt * T.flutterAt) };
}
/** How hard each branch is blown at time t, against its mean: 1 in a steady wind. */
const gustsAt = (W, t) => W.sway.map((c) => { let s = 1; for (let i = 0; i < c.length; i++) s += c[i][0] * Math.cos(TAU * W.hz[i] * t + c[i][1]); return s; });
const held = (w) => { const m = Math.hypot(w[0], w[1], w[2]); return m < 1e-12 ? w : w.map((x) => (x * T.most * Math.tanh(m / T.most)) / m); };
// every piece's foot, direction and turn at time t; `upTo` stops after that piece
function bent(W, t, upTo = W.tree.wood.length - 1) {
    const g = gustsAt(W, t), turn = [], foot = [], dir = [], total = [], wood = W.tree.wood;
    for (let i = 0; i <= upTo; i++) { const s = wood[i], p = s.parent; total.push(p < 0 ? add([0, 0, 0], W.bend[i], g[s.b]) : add(total[p], W.bend[i], g[s.b])); turn.push(held(total[i])); dir.push(spin(s.dir, turn[i])); foot.push(p < 0 ? s.foot : add(foot[p], dir[p], wood[p].len * s.on)); }
    return { turn, foot, dir };
}
/** The tree at time t: PART words for each piece of wood, then for each leaf, in the order they grew. */
export function poseTree(W, t, out = null) {
    if (!Number.isFinite(t)) throw new Error(`poseTree: t ${t} -- a time in seconds`); const { wood, leaves } = W.tree, n = wood.length, w = out || new Float32Array(PART * (n + leaves.length)), { turn, foot, dir } = bent(W, t);
    wood.forEach((s, i) => { const c = add(foot[i], dir[i], s.len / 2), o = PART * i; w[o] = c[0]; w[o + 1] = c[1]; w[o + 2] = c[2]; w[o + 3] = s.len / 2; w[o + 4] = dir[i][0]; w[o + 5] = dir[i][1]; w[o + 6] = dir[i][2]; w[o + 7] = (s.r0 + s.r1) / 2; w[o + 8] = w[o + 9] = w[o + 10] = 0; w[o + 11] = (s.r1 - s.r0) / 2; w[o + 12] = 1 + s.level; w[o + 13] = 1; w[o + 14] = w[o + 15] = 0; });
    leaves.forEach((l, j) => {
        const i = l.wood, a = spin(l.axis, turn[i]), k = W.flutter * Math.sin(TAU * l.hz * t + l.phase), m = spin(spin(l.normal, turn[i]), [a[0] * k, a[1] * k, a[2] * k]), c = add(add(foot[i], dir[i], wood[i].len * l.on), a, T.stalk + l.half), o = PART * (n + j);
        w[o] = c[0]; w[o + 1] = c[1]; w[o + 2] = c[2]; w[o + 3] = l.half; w[o + 4] = a[0]; w[o + 5] = a[1]; w[o + 6] = a[2]; w[o + 7] = l.half * T.leafWide; w[o + 8] = m[0]; w[o + 9] = m[1]; w[o + 10] = m[2]; w[o + 11] = 0; w[o + 12] = 0; w[o + 13] = l.light; w[o + 14] = w[o + 15] = 0;
    });
    return w;
}
/** The piece of wood a fly sits on: the third quarter of the limb whose own middle is nearest TREE.perchHigh of the way up. */
export function perchOf(tree) { let best = null, gap = Infinity; for (const b of tree.branches) { if (b.level !== 1) continue; const s = tree.wood[b.pieces[2]], y = Math.abs(s.foot[1] + (s.dir[1] * s.len) / 2 - T.perchHigh * tree.height); if (y < gap) { gap = y; best = b.pieces[2]; } } return best; }
/** Where a fly sitting on the middle of piece `i` has its eye at time t, and how it is turned: { eye, forward (out along the wood), up }, carried and turned with the wood. brain/flyEngineView.mjs's makePose takes it. */
export function perchFrame(W, t, i = perchOf(W.tree)) {
    const s = W.tree.wood[i]; if (!s) throw new Error(`perchFrame: piece ${i} -- one of the tree's ${W.tree.wood.length} pieces of wood`); const { turn, foot, dir } = bent(W, t, i), up = spin(unit(cross(cross(s.dir, Math.abs(s.dir[1]) > 0.99 ? [1, 0, 0] : [0, 1, 0]), s.dir)), turn[i]);
    return { eye: add(add(foot[i], dir[i], s.len / 2), up, (s.r0 + s.r1) / 2 + T.eyeOver), forward: dir[i], up };
}
/** The last piece of the limb that perchOf's fly sits on. */
export function limbEnd(tree) { const i = perchOf(tree); return tree.branches.find((b) => b.pieces.includes(i)).pieces.at(-1); }
/** The seat at the far end of that piece, given as perchFrame gives its own: { eye, forward, up }. (From brain/flyBlind.mjs; the rain garden's fly sits there since section 26 of brain/FLY_RAIN_WORLD_WIP.md.) */
export function limbEndFrame(W, t, i = limbEnd(W.tree)) { const f = perchFrame(W, t, i), far = W.tree.wood[i].len / 2; return { ...f, eye: f.eye.map((x, k) => x + f.forward[k] * far) }; }

// ---- how it is seen ---------------------------------------------------------------------------------------------------------------------------------------------

/** The parts in the order they are drawn for an eye, far to near by their centres: { words, n, first, count } with first[s] and count[s] the place and number of slab s's parts. `keep` (an object of the caller's, one an eye) holds the order from one time to the next: a tree in the wind changes little of it, so it is nearly sorted already. */
export function orderParts(parts, eye, out = null, keep = null) {
    const n = parts.length / PART, had = keep && keep.order && keep.order.length === n, far = had ? keep.far : new Float64Array(n), order = had ? keep.order : new Uint32Array(n), words = out && out.length === parts.length ? out : new Float32Array(parts.length), first = new Uint32Array(SLABS), count = new Uint32Array(SLABS);
    for (let i = 0; i < n; i++) { const o = PART * i; far[i] = Math.hypot(parts[o] - eye[0], parts[o + 1] - eye[1], parts[o + 2] - eye[2]); if (!had) order[i] = i; count[slabOf(far[i])]++; }
    if (!had) order.sort((a, b) => far[b] - far[a] || a - b); else for (let i = 1; i < n; i++) { const k = order[i], x = far[k]; let j = i - 1; for (; j >= 0; j--) { const m = order[j]; if (far[m] > x || (far[m] === x && m < k)) break; order[j + 1] = m; } order[j + 1] = k; } if (keep) { keep.far = far; keep.order = order; }
    for (let i = 0; i < n; i++) { const o = PART * order[i]; for (let k = 0; k < PART; k++) words[PART * i + k] = parts[o + k]; } let at = 0; for (let s = SLABS - 1; s >= 0; s--) { first[s] = at; at += count[s]; }
    return { words, n, first, count };
}
/** The share of a window `f` wide about x that lies within p of nothing. */
const inside = (x, p, f) => { const a = Math.min(x + f / 2, p) - Math.max(x - f / 2, -p); return a <= 0 ? 0 : a / f; };
/**
 * THE ANSWER KEY FOR ONE LOOK AND ONE PART: the share (0 to 1) of a look `ang` radians wide, from `eye` along unit `d`, that the part at words p[o..] covers. h gets s (how far off) and ny (how far up the surface faces, 0 to 1 for a leaf).
 * A leaf is flat, 1 - u^2 wide and fuller toward its stalk; wood is a round tapered rod. Their areas are right however thin they are against the look, which is the point.
 */
export function coverPart(p, o, eye, d, ang, h, less = 0) {
    const mx = eye[0] - p[o], my = eye[1] - p[o + 1], mz = eye[2] - p[o + 2], ax = p[o + 4], ay = p[o + 5], az = p[o + 6], H = p[o + 3], ad = ax * d[0] + ay * d[1] + az * d[2], ma = mx * ax + my * ay + mz * az;
    if (p[o + 12] > 0.5) {
        const q = Math.max(1e-6, 1 - ad * ad), sn = Math.sqrt(q), md = mx * d[0] + my * d[1] + mz * d[2], s = (ad * ma - md) / q, y = (ma - ad * md) / q; if (s <= 0) return 0;
        const lx = (d[1] * az - d[2] * ay) / sn, ly = (d[2] * ax - d[0] * az) / sn, lz = (d[0] * ay - d[1] * ax) / sn, x = mx * lx + my * ly + mz * lz, r = p[o + 7] + p[o + 11] * clamp(y / H, -1, 1), w = ang * s - less; if (w < 0) return 0; const c = inside(x, r, w) * inside(y, H + T.lap * r, w / sn); if (c <= 0) return 0;
        const u = clamp(x / r, -1, 1), v = Math.sqrt(1 - u * u); h.s = Math.max(1e-3, s - (r * v) / sn); h.ny = u * ly - (v * (d[1] - ad * ay)) / sn; return c;
    }
    const nx = p[o + 8], ny = p[o + 9], nz = p[o + 10], dn = d[0] * nx + d[1] * ny + d[2] * nz; if (Math.abs(dn) < 1e-4) return 0; const s = -(mx * nx + my * ny + mz * nz) / dn; if (s <= 0) return 0;
    const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax, bd = bx * d[0] + by * d[1] + bz * d[2], u = (ma + s * ad) / H, v = mx * bx + my * by + mz * bz + s * bd, along = 1 + (ad / dn) ** 2, w = ang * s - less, fu = (w / H) * Math.sqrt(along), a = Math.max(-1, u - fu / 2), b = Math.min(1, u + fu / 2); if (b <= a) return 0;
    // the look's round spot lies on a tilted leaf as a slanted ellipse: how far it leans (lean, per half length), and how wide it is across at one place along
    const lean = (H * ad * bd) / (dn * dn * along), across = w / (Math.abs(dn) * Math.sqrt(along)), fv = Math.sqrt(across * across + (lean * (b - a)) ** 2);
    const wide = p[o + 7] * (1 - (a + b) / 8 - (a * a + a * b + b * b) / 3 + ((a + b) * (a * a + b * b)) / 16); h.s = s; h.ny = Math.abs(ny); return ((b - a) / fu) * inside(v + lean * ((a + b) / 2 - u), wide, fv);
}
/** The light a part throws back, linear, where its surface faces up by ny (coverPart's), under the overcast sky times `lit`. */
export function partLinear(p, o, ny, lit = 1) { const e = G.zenith * (7 / 9) * lit * p[o + 13], k = p[o + 12], own = p[o + 14] > 3.5 ? colourOf(p[o + 14]) : null; if (k < 0.5) return (own || (p[o + 14] > 0.5 ? T.petal[Math.min(2, Math.round(p[o + 14]) - 1)] : T.leaf)).map((c) => c * e * (0.6 + 0.4 * ny)); return (own || T.bark[Math.min(2, Math.round(k) - 1)]).map((c) => c * e * (0.5 + 0.5 * ny)); }
/** The same as it is stored: a part's colour. */
export const partColour = (p, o, ny, lit = 1) => partLinear(p, o, ny, lit).map(encode);
/** One look through a whole tree: the stored colour `under` (what is behind it) with every part laid over it, far to near. order: orderParts'. A ball hides what is behind it, and so does the ground. */
export function treeOver(order, eye, d, ang, under, { ball = null, lit = 1 } = {}) {
    const p = order.words, h = { s: 0, ny: 0 }, b = hitBall(ball, eye, d), g = d[1] < 0 ? -eye[1] / d[1] : Infinity, stop = b > 0 ? Math.min(b, g) : g; let c = under;
    for (let i = 0; i < order.n; i++) { const a = coverPart(p, PART * i, eye, d, ang, h); if (a > 0 && h.s < stop) { const q = partColour(p, PART * i, h.ny, lit); c = c.map((x, k) => x + a * (q[k] - x)); } } return c;
}
