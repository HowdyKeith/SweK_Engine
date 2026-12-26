// WebGLEngine/rig/humanoidFit.mjs -- 2026-12-23
//
// WHERE THE JOINTS ARE IN A FIGURE THAT HAS NONE, from its triangles alone. For something with a head, two arms and two legs, standing up; anything else
// is refused with the reason, not rigged badly. (gpu/autoSpineRig.js is for fish, birds and beasts; rig/forceSkin.js binds to a template of fixed bones.)
//
// EVERYTHING IS MEASURED THROUGH THE BODY. The model is filled into a grid and distances are walked cell to cell inside it, so a hand that hangs beside
// a thigh is an arm's length from it, not a centimetre. The hands are the cells farthest from the chest that way; the elbow and wrist lie on the way back; and
// each vertex belongs to the bones it is near by the same walk (the idea of geodesic voxel binding, Dionne and de Lasa 2013; the code is this tree's own).
// Crossing a gap between loose parts is allowed and costs GAP times as much, because many models are pieces laid side by side.
//
// CHOSEN OVER THE TWO LIBRARIES ON THE BACKLOG (2026-12-23): boytchev/disfigure moves vertices in TSL with no skeleton, so none of this tree's players could
// use the result; sketchpunklabs/autoskinning makes real weights but needs a forked three.js, and a skeleton to be given to it. Real joints in a GLB play everywhere.
// Pure. Gate: tools/ship/humanoidRig-selfcheck.mjs, which hides a rigged figure's skeleton and compares what is found here with it.
"use strict";

export const COARSE = 80, FINE = 140, GAP = 20;   // cells in the height: the fine grid is for figures so thin that the coarse one joins a hand to a hip
const STEP = [10, 14, 17];   // one cell straight, across an edge, across a corner, in tenths
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

function makeGrid(pos, idx, lo, hi, GRID) {
    const cell = (hi[1] - lo[1]) / GRID, dim = [0, 1, 2].map((a) => Math.ceil((hi[a] - lo[a]) / cell) + 4 | 1), org = [0, 1, 2].map((a) => (lo[a] + hi[a]) / 2 - (dim[a] * cell) / 2), n = dim[0] * dim[1] * dim[2];
    const at = (p) => [0, 1, 2].map((a) => Math.max(0, Math.min(dim[a] - 1, Math.floor((p[a] - org[a]) / cell)))), id = ([x, y, z]) => x + dim[0] * (y + dim[1] * z), centre = (i) => { const x = i % dim[0], y = Math.floor(i / dim[0]) % dim[1], z = Math.floor(i / (dim[0] * dim[1])); return [org[0] + (x + 0.5) * cell, org[1] + (y + 0.5) * cell, org[2] + (z + 0.5) * cell]; };
    const kind = new Uint8Array(n);   // 0 inside, 1 surface, 2 outside
    for (let t = 0; t < idx.length; t += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => [pos[3 * idx[t + k]], pos[3 * idx[t + k] + 1], pos[3 * idx[t + k] + 2]]), m = Math.min(400, Math.ceil(Math.max(dist(a, b), dist(b, c), dist(c, a)) / (cell * 0.6)) || 1);
        for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, v = j / m; kind[id(at([0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * u + (c[q] - a[q]) * v)))] = 1; }
    }
    const near = [1, -1, dim[0], -dim[0], dim[0] * dim[1], -dim[0] * dim[1]], stack = [0]; kind[0] = 2;   // the border is empty, so corner 0 is outside
    while (stack.length) { const i = stack.pop(), x = i % dim[0], y = Math.floor(i / dim[0]) % dim[1], z = Math.floor(i / (dim[0] * dim[1])), fine = [x < dim[0] - 1, x > 0, y < dim[1] - 1, y > 0, z < dim[2] - 1, z > 0]; near.forEach((d, k) => { if (fine[k] && !kind[i + d]) { kind[i + d] = 2; stack.push(i + d); } }); }
    const steps = []; for (let z = -1; z <= 1; z++) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const k = Math.abs(x) + Math.abs(y) + Math.abs(z); if (k) steps.push([x, y, z, x + dim[0] * (y + dim[1] * z), STEP[k - 1]]); }
    /** Distance in tenths of a cell from the seeds to every cell, and the way back. */
    const walk = (seeds) => {
        const d = new Uint32Array(n).fill(0xffffffff), from = new Int32Array(n).fill(-1), buckets = []; const put = (i, v) => { (buckets[v] ||= []).push(i); };
        for (const s of seeds) if (d[s]) { d[s] = 0; put(s, 0); }
        for (let v = 0; v < buckets.length; v++) for (const i of buckets[v] || []) {
            if (d[i] !== v) continue; const x = i % dim[0], y = Math.floor(i / dim[0]) % dim[1], z = Math.floor(i / (dim[0] * dim[1]));
            for (const [dx, dy, dz, o, c] of steps) { const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= dim[0] || Y >= dim[1] || Z >= dim[2]) continue; const w = v + (kind[i + o] === 2 ? c * GAP : c); if (w < d[i + o]) { d[i + o] = w; from[i + o] = i; put(i + o, w); } }
        }
        return { d, from };
    };
    const full = []; for (let i = 0; i < n; i++) if (kind[i] !== 2) full.push(i);
    return { cell, dim, org, n, kind, at, id, centre, walk, full };
}

/** The parts of the body in one level of the grid: { cells, c: [x, z] centre, x0, x1, z0, z1 }, in metres. */
function level(g, y) {
    const seen = new Set(), out = [], Y = Math.max(0, Math.min(g.dim[1] - 1, y));
    for (let z = 0; z < g.dim[2]; z++) for (let x = 0; x < g.dim[0]; x++) {
        const s = g.id([x, Y, z]); if (g.kind[s] === 2 || seen.has(s)) continue; const q = [[x, z]]; seen.add(s); const p = { cells: 0, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, c: [0, 0] };
        while (q.length) {
            const [a, b] = q.pop(), [wx, , wz] = g.centre(g.id([a, Y, b])); p.cells++; p.c[0] += wx; p.c[1] += wz; p.x0 = Math.min(p.x0, wx); p.x1 = Math.max(p.x1, wx); p.z0 = Math.min(p.z0, wz); p.z1 = Math.max(p.z1, wz);
            for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const X = a + i, Z = b + j; if (X < 0 || Z < 0 || X >= g.dim[0] || Z >= g.dim[2]) continue; const k = g.id([X, Y, Z]); if (g.kind[k] !== 2 && !seen.has(k)) { seen.add(k); q.push([X, Z]); } }
        }
        p.c = p.c.map((v) => v / p.cells); out.push(p);
    }
    return out;
}

export const BONES = ["root", "hips", "spine", "head", "upperArm.L", "foreArm.L", "hand.L", "upperArm.R", "foreArm.R", "hand.R", "thigh.L", "shin.L", "thigh.R", "shin.R"];
export const PARENT = Object.freeze({ hips: "root", spine: "hips", head: "spine", "upperArm.L": "spine", "foreArm.L": "upperArm.L", "hand.L": "foreArm.L", "upperArm.R": "spine", "foreArm.R": "upperArm.R", "hand.R": "foreArm.R", "thigh.L": "hips", "shin.L": "thigh.L", "thigh.R": "hips", "shin.R": "thigh.R" });

/**
 * positions x, y, z after another, Y up; indices three to a triangle. facing: "+z", "-z", "+x" or "-x" to say which way it looks, or null to work it out from its feet.
 * Returns { ok: true, turn, joints, ends, joint, weight, facing, sure, touch, height } or { ok: false, why }. Joints and weights are for the figure turned by `turn`
 * quarter-turns about Y so that it looks along +Z, standing on y = 0 at x = 0. Left is its own left, +X. ends: fingertips, ankles and crown.
 */
export function fitHumanoid(positions, indices, { facing = null } = {}) {
    if (facing !== null) return fitOnce(positions, indices, facing); const a = fitOnce(positions, indices, null, true); if (!a.ok) return a; const sure = (f, s = a.sure) => { const r = fitOnce(positions, indices, f); return r.ok ? { ...r, sure: s } : r; };
    // feet as long behind as in front say the wrong thing; hands held well out in front say the right one. Where the two disagree the hands win, and it is not sure.
    const ahead = ["L", "R"].reduce((s, k) => s + a.joints["hand." + k][2] - a.joints["upperArm." + k][2], 0) / 2; if (ahead > -0.08 * a.height) return sure(a.facing);
    return sure({ "+z": "-z", "-z": "+z", "+x": "-x", "-x": "+x" }[a.facing], false);
}
function fitOnce(positions, indices, facing, jointsOnly = false) {
    const a = fitOn(positions, indices, facing, jointsOnly, COARSE); if (a.ok ? Math.min(a.arms.L, a.arms.R) >= 0.25 * a.height : !/arm/.test(a.why)) return a;
    const b = fitOn(positions, indices, facing, jointsOnly, FINE); return b.ok ? b : a;
}
function fitOn(positions, indices, facing, jointsOnly, GRID) {
    const no = (why) => ({ ok: false, why }), nv = positions.length / 3; if (!nv || indices.length < 60) return no("there is too little of it to be a figure");
    const box = (p) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < p.length; i++) { const a = i % 3; if (p[i] < lo[a]) lo[a] = p[i]; if (p[i] > hi[a]) hi[a] = p[i]; } return [lo, hi]; };
    let [lo, hi] = box(positions); const ext = hi.map((v, a) => v - lo[a]); if (!ext.every(Number.isFinite)) return no("its positions are not numbers");
    if (ext[1] < 0.7 * Math.max(ext[0], ext[2])) return no("it is wider than it is tall, so it is not standing up");
    if (Math.min(ext[0], ext[2]) > 0.75 * ext[1]) return no("it is as deep as it is wide, which a standing figure is not");
    let turn = { "+z": 0, "+x": 1, "-z": 2, "-x": 3 }[facing] ?? (ext[0] >= ext[2] ? 0 : 1);
    const turned = (p, k, o) => { const q = new Float32Array(p.length); for (let i = 0; i < p.length; i += 3) { const x = p[i] - o[0], z = p[i + 2] - o[2]; const [X, Z] = [[x, z], [z, -x].map((v) => -v), [-x, -z], [z, -x]][k]; q[i] = X; q[i + 1] = p[i + 1] - o[1]; q[i + 2] = Z; } return q; };
    const mid = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]; let pos = turned(positions, turn, mid), g, H = ext[1], sure = facing !== null;
    const lev = (f) => Math.floor((f * H - g.org[1]) / g.cell);
    for (let pass = 0; ; pass++) {
        [lo, hi] = box(pos); g = makeGrid(pos, indices, lo, hi, GRID); if (sure || pass) break;
        // the toes: how far the soles reach in front of the ankles
        const mean = (f0, f1) => { let s = 0, n = 0; for (let y = lev(f0); y <= lev(f1); y++) for (const p of level(g, y)) { s += (p.z0 + p.z1) / 2 * p.cells; n += p.cells; } return n ? s / n : 0; }, toes = mean(0.005, 0.03) - mean(0.08, 0.14);
        sure = Math.abs(toes) > 0.006 * H; if (!sure || toes > 0) break; turn = (turn + 2) % 4; pos = turned(positions, turn, mid);
    }
    // up the middle: legs, crotch, neck
    let cx = 0; { let s = 0, n = 0; for (let y = lev(0.93); y <= lev(0.99); y++) for (const p of level(g, y)) { s += p.c[0] * p.cells; n += p.cells; } if (n) cx = s / n; }
    if (Math.abs(cx) > 0.2 * H) cx = 0;
    const trunk = (f) => level(g, lev(f)).sort((a, b) => Math.max(a.x0 - cx, cx - a.x1, 0) - Math.max(b.x0 - cx, cx - b.x1, 0) || b.cells - a.cells)[0];
    const joined = (f) => { const [X, Y] = g.at([cx, f * H, 0]); for (let z = 0; z < g.dim[2]; z++) if (g.kind[g.id([X, Y, z])] !== 2) return true; return false; };   // the grid is an odd number of cells wide, so a gap between the legs gets a column of its own
    let crotch = null; for (let f = 0.15; f < 0.66; f += 1 / GRID) if ([0, 1, 2, 3].every((k) => joined(f + k / GRID))) { crotch = f; break; }
    if (crotch === null) return no("its two halves never meet, so there is no body between the legs");
    const robe = crotch < 0.2; if (robe) crotch = 0.47;
    const legs = (f) => [1, -1].map((s) => level(g, lev(f)).filter((p) => s * (p.c[0] - cx) > 0).sort((a, b) => Math.abs(a.c[0] - cx) - Math.abs(b.c[0] - cx))[0]);
    if (!robe && legs(0.12).some((p) => !p)) return no("it does not stand on two legs");
    // down from the crown: the neck is where the shoulders begin, or else the narrowest place under the head
    let neck = null; { let head = 0, best = 0.95; for (let f = 0.96; f > 0.5; f -= 1 / GRID) { const p = trunk(f); if (!p) continue; const w = p.x1 - p.x0 + g.cell; if (head && f < 0.92 && (w > 1.5 * head || (best < 0.7 && w > 1.6 * best * head))) { neck = f; break; } if (f > 0.6 && f < 0.94 && head && w / head < best - 1e-6) { best = w / head; neck = f; } head = Math.max(head, Math.min(w, 0.45 * H)); } }
    if (neck === null) return no("no neck was found: nothing near the top is narrower than what is above it");
    // loose pieces: a skirt or a belt crosses the middle and stops short of the shoulders, so no part of it is an arm however near the hands hang
    const boss = Int32Array.from({ length: nv }, (_, i) => i), find = (i) => { while (boss[i] !== i) { boss[i] = boss[boss[i]]; i = boss[i]; } return i; }, spot = new Map();
    for (let i = 0; i < nv; i++) { const k = [0, 1, 2].map((a) => Math.round((pos[3 * i + a] / H) * 20000)).join(); if (spot.has(k)) boss[find(i)] = find(spot.get(k)); else spot.set(k, i); }
    for (let t = 0; t < indices.length; t += 3) { boss[find(indices[t + 1])] = find(indices[t]); boss[find(indices[t + 2])] = find(indices[t]); }
    const span = new Map(); for (let i = 0; i < nv; i++) { const b = find(i), s = span.get(b) || [Infinity, -Infinity, -Infinity, Infinity], x = pos[3 * i]; span.set(b, [Math.min(s[0], x), Math.max(s[1], x), Math.max(s[2], pos[3 * i + 1]), Math.min(s[3], pos[3 * i + 1])]); }
    const loose = (i, y) => { const [a, b, top] = span.get(find(i)); return a < cx - 0.02 * H && b > cx + 0.02 * H && top < y; }, rest = []; for (let t = 0; t < indices.length; t += 3) if (!(loose(indices[t], (neck - 0.09) * H) && span.get(find(indices[t]))[3] < 0.36 * H)) rest.push(indices[t], indices[t + 1], indices[t + 2]);
    const noSkirt = rest.length < indices.length ? makeGrid(pos, rest, lo, hi, GRID) : g, may = noSkirt.kind;   // where an arm may be, and the way to it: not in a skirt nor by way of one (a pelvis of its own does not reach so low)
    // the arms: the cells farthest from the chest that are not reached by way of the hips
    const inside = (p) => { let b = g.full[0], m = Infinity; for (const i of g.full) { const c = g.centre(i), d = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2; if (d < m) { m = d; b = i; } } return b; };
    const zAt = (f) => { const p = trunk(f); return p ? p.c[1] : 0; }, body = (f) => [cx, f * H, zAt(f)], chestF = neck - Math.min(0.1, (neck - crotch) * 0.3), chest = inside(body(chestF)), low = inside(body(crotch + 0.02));
    const A = noSkirt.walk([chest]), B = g.walk([low]), d0 = noSkirt === g ? A.d[low] : g.walk([chest]).d[low], headR = (() => { let w = 0; for (let f = neck + 0.03; f < 0.99; f += 1 / GRID) { const p = trunk(f); if (p) w = Math.max(w, Math.min(0.3 * H, p.x1 - p.x0)); } return w / 2 + g.cell; })();
    const chestW = (() => { let w = 0; for (let f = crotch + 0.06; f < neck - 0.05; f += 1 / GRID) { const p = trunk(f); if (p && p.x1 - p.x0 < 0.26 * H) w = Math.max(w, p.x1 - p.x0); } return w / 2; })(), out = Math.max(0.06 * H, Math.min(0.13 * H, chestW * 1.2));
    const joints = {}, ends = {}, near = (p, r) => { const s = [0, 0, 0]; let n = 0; for (const i of g.full) { const c = g.centre(i); if (dist(c, p) <= r) { c.forEach((v, k) => { s[k] += v; }); n++; } } return n ? s.map((v) => v / n) : p; };
    for (const [side, s] of [["L", 1], ["R", -1]]) {
        let tip = -1, far = 0; for (const i of g.full) { if (may[i] === 2) continue; const c = g.centre(i); if (s * (c[0] - cx) < out * 0.8 || (c[1] > neck * H && Math.abs(c[0] - cx) < headR) || c[1] < 0.2 * H || B.d[i] + d0 - A.d[i] < 0.75 * GRID) continue; if (A.d[i] > far && A.d[i] < 0xffffffff) { far = A.d[i]; tip = i; } }
        if (tip < 0) return no("no " + (s > 0 ? "left" : "right") + " arm was found apart from the body");
        const way = []; for (let i = tip; i >= 0; i = A.from[i]) way.push(g.centre(i)); const top = near([cx + s * out, (neck - 0.035) * H, zAt(neck - 0.035)], 0.03 * H); let cut = 0; way.forEach((p, i) => { if (dist(p, top) < dist(way[cut], top)) cut = i; });
        const arm = [top, ...way.slice(0, cut).reverse()], run = [0]; for (let i = 1; i < arm.length; i++) run.push(run[i - 1] + dist(arm[i], arm[i - 1])); const L = run.at(-1);
        if (L < 0.16 * H) return no("the " + (s > 0 ? "left" : "right") + " arm is too short to be one, or is closed against the body"); if (L > 0.95 * H) return no("one arm is longer than an arm can be");
        const along = (t) => { const w = t * L, i = Math.max(1, run.findIndex((r) => r >= w)); return lerp(arm[i - 1], arm[i], (w - run[i - 1]) / ((run[i] - run[i - 1]) || 1)); };
        joints["upperArm." + side] = arm[0]; joints["foreArm." + side] = near(along(0.41), 0.035 * H); joints["hand." + side] = near(along(0.755), 0.03 * H); ends["hand." + side] = arm.at(-1); ends["arm." + side] = L;
        const hip = robe ? null : legs(crotch - 0.05)[s > 0 ? 0 : 1], knee = robe ? null : legs(0.045 + (crotch + 0.025) * 0.5)[s > 0 ? 0 : 1], ankle = robe ? null : legs(0.07)[s > 0 ? 0 : 1], hx = hip ? s * Math.min(Math.abs(hip.c[0] - cx), 0.1 * H) : s * 0.05 * H;
        joints["thigh." + side] = [cx + hx, (crotch + 0.07) * H, hip ? hip.c[1] : zAt(crotch)]; joints["shin." + side] = knee ? [knee.c[0], (0.045 + (crotch + 0.025) * 0.5) * H, knee.c[1]] : [cx + hx, 0.27 * H, zAt(0.27)]; ends["shin." + side] = ankle ? [ankle.c[0], 0.045 * H, ankle.c[1]] : [cx + hx, 0.045 * H, zAt(0.05)];
    }
    if (Math.min(ends["arm.L"], ends["arm.R"]) < 0.5 * Math.max(ends["arm.L"], ends["arm.R"])) return no("one arm is less than half as long as the other");
    joints.root = [0, 0, 0]; joints.hips = body(crotch + 0.08); joints.spine = body(crotch + 0.08 + (neck - crotch) * 0.13); joints.head = body(neck); ends.head = [cx, 0.98 * H, zAt(0.95)];
    // ALONG THE SKIN a hand that rests on a hip is still an arm's length from it, up to the shoulder and down again. So where an arm and the body are one piece,
    // a line drawn on the skin from fingertips to shoulder and the middle of the trunk divide it: each point goes with the line it is much nearer to, that way.
    const skin = (() => {
        const id = new Map(), node = new Int32Array(nv), at = []; for (let i = 0; i < nv; i++) { const k = [0, 1, 2].map((a) => Math.round((pos[3 * i + a] / H) * 20000)).join(); if (!id.has(k)) { id.set(k, at.length); at.push([pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]]); } node[i] = id.get(k); }
        // long edges are halved first, the same way from both sides: a walk may only turn at a point, and a plain model has few
        const mid = new Map(), next = at.map(() => new Set()), todo = [], most = 0.04 * H; for (let t = 0; t < indices.length; t += 3) { const f = [0, 1, 2].map((k) => node[indices[t + k]]); if (f[0] !== f[1] && f[1] !== f[2] && f[2] !== f[0]) todo.push(f); }
        while (todo.length) {
            const f = todo.pop(), l = [0, 1, 2].map((k) => dist(at[f[k]], at[f[(k + 1) % 3]])), k = l.indexOf(Math.max(...l)); if (l[k] <= most || at.length > 4e5) { for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { next[f[a]].add(f[b]); next[f[b]].add(f[a]); } continue; }
            const [a, b, c] = [f[k], f[(k + 1) % 3], f[(k + 2) % 3]], key = Math.min(a, b) + "," + Math.max(a, b); if (!mid.has(key)) { mid.set(key, at.length); at.push(lerp(at[a], at[b], 0.5)); next.push(new Set()); } const m = mid.get(key); todo.push([a, m, c], [m, b, c]);
        }
        const closest = (p, ok = () => true) => { let b = -1, m = Infinity; at.forEach((q, i) => { const d = dist(p, q); if (d < m && ok(i)) { m = d; b = i; } }); return b; };
        const from = (seeds) => { const d = new Float64Array(at.length).fill(Infinity), back = new Int32Array(at.length).fill(-1), U = H / 2000, buckets = [seeds]; for (const q of seeds) d[q] = 0; for (let k = 0; k < buckets.length; k++) for (const u of buckets[k] || []) { if (Math.floor(d[u] / U) !== k) continue; for (const v of next[u]) { const w = d[u] + dist(at[u], at[v]); if (w < d[v] - 1e-9) { d[v] = w; back[v] = u; (buckets[Math.floor(w / U)] ||= []).push(v); } } } return { d, back }; };
        const line = (a, ok, b) => { const { d, back } = from([a]), end = closest(b, (i) => d[i] < Infinity && ok(i)), way = []; for (let i = end; i >= 0; i = back[i]) way.push(i); return { way, end, reach: d[end], d }; };
        return ["L", "R"].map((s) => {
            const p = joints["upperArm." + s], arm = line(closest(ends["hand." + s]), () => true, p); if (dist(at[arm.end], p) > 0.09 * H || arm.reach < 0.8 * ends["arm." + s]) return null;   // the arm is pieces laid end to end
            const mids = []; at.forEach((q, i) => { if (arm.d[i] < Infinity && Math.abs(q[0] - cx) < 0.03 * H && q[1] > crotch * H && q[1] < (neck - 0.03) * H) mids.push(i); }); if (mids.length < 6) return null;   // front and back, down the middle
            const a = from(arm.way.filter((q) => arm.d[q] < 0.6 * arm.reach)).d, b = from(mids).d; const side = (q) => { const x = a[q], y = b[q]; return x > (at[q][1] < p[1] - 0.1 * H ? 0.9 : 1.25) * y && x > 0.05 * H ? 2 : y > 1.25 * x && arm.d[q] < 0.8 * arm.reach ? 0 : 1; };
            // and the elbow and the wrist are in the middle of what is arm at their distance, where the way through the grid may have cut across the body
            for (const [n, t] of [["foreArm.", 0.41], ["hand.", 0.755]]) { const c = [0, 0, 0]; let m = 0; at.forEach((p, q) => { if (side(q) === 0 && Math.abs(arm.d[q] - (1 - t) * arm.reach) < 0.02 * H) { m++; p.forEach((x, k) => { c[k] += x; }); } }); if (m > 5) { const was = joints[n + s], now = c.map((x) => x / m); if (dist(was, now) > 0.04 * H) joints[n + s] = now; } }
            return (v) => side(node[v]);   // 2 is body, 0 arm, 1 the shoulder between them
        });
    })();
    if (jointsOnly) return { ok: true, joints, arms: { L: ends["arm.L"], R: ends["arm.R"] }, facing: ["+z", "+x", "-z", "-x"][turn], sure, height: H };
    // a hand that hangs against the body or a skirt shares cells with it, and cannot be told from it: said, so that the page can say it
    const touch = Math.min(ends["arm.L"], ends["arm.R"]) < 0.25 * H || ["L", "R"].some((s) => { const p = joints["hand." + s]; return p[1] < joints["upperArm." + s][1] - 0.12 * H && level(g, g.at(p)[1]).some((q) => q.x0 <= p[0] && q.x1 >= p[0] && q.x0 <= cx && q.x1 >= cx); });
    // whose is each vertex
    const seg = { hips: [[joints["thigh.L"], joints["thigh.R"]], [joints.hips, joints.spine]], spine: [[joints.spine, joints.head], [joints["upperArm.L"], joints["upperArm.R"]].map((p) => lerp(p, body(chestF), 0.25))], head: [[body(neck + 0.02), ends.head]] };
    for (const s of ["L", "R"]) { seg["upperArm." + s] = [[joints["upperArm." + s], joints["foreArm." + s]]]; seg["foreArm." + s] = [[joints["foreArm." + s], joints["hand." + s]]]; seg["hand." + s] = [[joints["hand." + s], ends["hand." + s]]]; seg["thigh." + s] = [[joints["thigh." + s], joints["shin." + s]]]; seg["shin." + s] = [[joints["shin." + s], ends["shin." + s]]]; }
    const names = Object.keys(seg), field = names.map((n) => { const cells = new Set(); for (const [a, b] of seg[n]) { const m = Math.max(1, Math.ceil(dist(a, b) / (g.cell * 0.5))); for (let i = 0; i <= m; i++) cells.add(g.id(g.at(lerp(a, b, i / m)))); } return g.walk([...cells]).d; });
    const shoulder = Math.min(joints["upperArm.L"][1], joints["upperArm.R"][1]), armless = (i) => loose(i, shoulder - 0.05 * H), isArm = names.map((n) => /Arm|hand/.test(n));
    const joint = new Uint8Array(4 * nv), weight = new Float32Array(4 * nv), d = new Float64Array(names.length);
    for (let v = 0; v < nv; v++) {
        const f = [0, 1, 2].map((a) => (pos[3 * v + a] - g.org[a]) / g.cell - 0.5), b = f.map((x, a) => Math.max(0, Math.min(g.dim[a] - 2, Math.floor(x)))), r = f.map((x, a) => Math.max(0, Math.min(1, x - b[a])));
        // read between the full cells round it, so that neighbours differ smoothly; an empty cell is across a gap and is not asked
        d.fill(0); let sum = 0; for (let k = 0; k < 8; k++) { const o = [k & 1, (k >> 1) & 1, k >> 2], i = g.id(b.map((x, a) => x + o[a])); if (g.kind[i] === 2) continue; const w = o.reduce((m, x, a) => m * (x ? r[a] : 1 - r[a]), 1) + 1e-6; sum += w; for (let n = 0; n < d.length; n++) d[n] += w * field[n][i]; }
        const bare = armless(v), far = skin.map((f) => (f ? f(v) : 1)), bars = names.map((n, i) => (bare && isArm[i]) || (isArm[i] ? far[n.endsWith("L") ? 0 : 1] === 2 : far.includes(0)));
        const top = names.map((n, i) => [BONES.indexOf(n), bars[i] ? 0 : 1 / ((sum ? d[i] / sum : 1) + GRID / 16) ** 4]).sort((a, c) => c[1] - a[1]).slice(0, 4), all = top.reduce((s, t) => s + t[1], 0); top.forEach(([j, w], i) => { joint[4 * v + i] = j; weight[4 * v + i] = w / all; });
    }
    return { ok: true, arms: { L: ends["arm.L"], R: ends["arm.R"] }, turn, joints, ends, joint, weight, facing: ["+z", "+x", "-z", "-x"][turn], sure, touch, height: H, shift: mid, positions: pos };
}
