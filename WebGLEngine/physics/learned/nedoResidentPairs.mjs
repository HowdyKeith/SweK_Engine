// WebGLEngine/physics/learned/nedoResidentPairs.mjs -- H177
// ---------------------------------------------------------------------------------------------------------------
// THE CLOTH'S CONTACT PAIRS FOUND ON THE GPU, SO THE RESIDENT STEP NEVER WAITS FOR THE HOST.
//
// H135's step halts whenever DAT's snapshot refreshes: the host detects the pairs (clothSelfContact.detect), uploads them and
// resumes, and every dispatch goes through dispatchWorkgroupsIndirect so that a halt can zero the rest. NeDO Web Sim
// (github.com/scottstts/NeDO-Web-Sim @ 574f9d9, Apache-2.0) searches on the device instead and lets a flag decide, per
// iteration, whether the search does any work. This module takes that idea, not its code:
//   - every kernel is dispatched directly at a fixed size and returns at once unless the snapshot has just refreshed;
//   - the search is brute force with a box test first (their spatial hash pays on meshes far larger than the lab's 441 vertices);
//   - count, prefix, write: the pairs land in detect()'s own order (vertex-triangle by vertex then face, edge-edge by edge),
//     with no atomic append, so the list, the per-vertex rows and the step's sums are the same on every run;
//   - more pairs than the buffer holds are dropped and counted; nedoResident.mjs then restores the step's start, grows the
//     buffer and takes the step again.
// Distances use positions relative to one vertex, from the step's hi/lo start plus the snapshot's displacement.
// ---------------------------------------------------------------------------------------------------------------
import { CONTACT_WGSL, CWG } from "./nedoResidentContact.mjs";
import { SELF_CONTACT } from "../xpbd/clothSelfContact.mjs";

export const PWG = 64;
// wk: force | go | pairs found | the most a search needed this step | searches run (H183, never reset: a running count for stats)
//     | each primitive's count then offset (n + E + 1) | a cursor per vertex
export const WK_HEAD = 5;
export const wkWords = (n, E) => WK_HEAD + n + E + 1 + n;
/** Words of the pair buffer at a capacity: 5 a pair | rows (n + 1) | slots (4 a pair) | the pair count. */
export const prWords = (n, cap) => 9 * cap + n + 2;

/** The contact kernels (as given: H182 hands them in its edge form) with the pair count read from the buffer: the uniform's count is the capacity, which fixes the offsets. */
export function contactWgslOnDevice(code = CONTACT_WGSL) {
    let t = code;
    const swap = (a, b, times) => { if (t.split(a).length - 1 !== times) throw new Error("nedoResidentPairs: CONTACT_WGSL has moved: " + a); t = t.split(a).join(b); };
    swap("if (k >= 12u * PU.count ||", "if (k >= 12u * np() ||", 1); swap("if (k >= PU.count ||", "if (k >= np() ||", 2);
    swap("fn pid(p: u32, c: u32)", "fn np() -> u32 { return pr[9u * PU.count + S.n + 1u]; }\nfn pid(p: u32, c: u32)", 1);
    return t;
}

/** Edges (2 E words), then a bit per ordered vertex pair: w within rings - 1 edges of v (filterKeys' "near"). */
export function packSearch(edges, n, rings = SELF_CONTACT.rings) {
    const E = edges.length / 2, W = Math.ceil(n / 32), out = new Uint32Array(2 * E + n * W), adj = Array.from({ length: n }, (_, v) => new Set([v]));
    for (let e = 0; e < E; e++) { adj[edges[2 * e]].add(edges[2 * e + 1]); adj[edges[2 * e + 1]].add(edges[2 * e]); }
    out.set(edges, 0);
    for (let v = 0; v < n; v++) {
        let near = new Set([v]);
        for (let r = 0; r < rings - 1; r++) { const next = new Set(); for (const w of near) for (const u of adj[w]) next.add(u); near = next; }
        for (const w of near) out[2 * E + v * W + (w >> 5)] |= 1 << (w & 31);
    }
    return { E, W, data: out };
}
export function searchUniforms(E, W, cap) {
    const b = new ArrayBuffer(32), u = new Uint32Array(b), f = new Float32Array(b);
    u[0] = E; u[1] = W; u[2] = cap; f[4] = SELF_CONTACT.queryRadius; f[5] = SELF_CONTACT.edgeEps;
    return b;
}

export const PAIRS_WGSL = /* wgsl */ `
struct SU { n: u32, F: u32, H: u32, planes: u32,
            dt: f32, g: f32, gStep: f32, r: f32, kc: f32, eps: f32, mu: f32, muS: f32,
            bulk: f32, slope: f32, radius: f32, refreshR: f32, capLog: f32, p0: f32, p1: f32, p2: f32 };
struct DU { E: u32, W: u32, cap: u32, p0: u32, R: f32, edgeEps: f32, p1: f32, p2: f32 };
@group(0) @binding(0) var<uniform> S: SU;
@group(0) @binding(1) var<uniform> Q: DU;
@group(0) @binding(2) var<storage, read> st: array<f32>;
@group(0) @binding(3) var<storage, read> geo: array<f32>;
@group(0) @binding(4) var<storage, read> tp: array<u32>;
@group(0) @binding(5) var<storage, read> ed: array<u32>;
@group(0) @binding(6) var<storage, read_write> fl: array<atomic<u32>>;
@group(0) @binding(7) var<storage, read_write> pr: array<u32>;
@group(0) @binding(8) var<storage, read_write> wk: array<atomic<u32>>;
@group(0) @binding(9) var<storage, read_write> ps: array<f32>;

fn go() -> bool { return atomicLoad(&wk[1]) != 0u; }
fn cntAt() -> u32 { return ${WK_HEAD}u; }
fn curAt() -> u32 { return ${WK_HEAD}u + S.n + Q.E + 1u; }
fn rowAt() -> u32 { return 5u * Q.cap; }
fn slotAt() -> u32 { return 5u * Q.cap + S.n + 1u; }
fn found() -> u32 { return atomicLoad(&wk[2]); }
// H183: count a search the moment it is let through, so the card's own float32 count is read rather than the host's guess.
fn setGo(on: bool) { atomicStore(&wk[1], select(0u, 1u, on)); if (on) { atomicAdd(&wk[4], 1u); } }
// The snapshot's position of j relative to i's, and an absolute one for the box test.
fn g3(o: u32, v: u32) -> vec3f { return vec3f(geo[o + 3u * v], geo[o + 3u * v + 1u], geo[o + 3u * v + 2u]); }
fn rf(v: u32) -> vec3f { let o = 6u * S.n + 3u * v; return vec3f(st[o], st[o + 1u], st[o + 2u]); }
fn rl(i: u32, j: u32) -> vec3f { return (g3(0u, j) - g3(0u, i)) + ((g3(3u * S.n, j) - g3(3u * S.n, i)) + (rf(j) - rf(i))); }
fn pa(v: u32) -> vec3f { return vec3f(ps[3u * v], ps[3u * v + 1u], ps[3u * v + 2u]); }
fn near(v: u32, w: u32) -> bool { return ((ed[2u * Q.E + v * Q.W + (w >> 5u)] >> (w & 31u)) & 1u) != 0u; }
fn apart(alo: vec3f, ahi: vec3f, blo: vec3f, bhi: vec3f) -> bool { let r = vec3f(Q.R * 1.001 + 1e-6); return any(alo > bhi + r) || any(blo > ahi + r); }

// Should the search run? At a step's start only when the host asks (a loaded state); after a commit, when it refreshed the snapshot.
@compute @workgroup_size(1)
fn d_force() { setGo(atomicLoad(&wk[0]) != 0u); atomicStore(&wk[0], 0u); }
@compute @workgroup_size(1)
fn d_prep() { setGo(atomicLoad(&fl[0]) != 0u && atomicLoad(&fl[1]) == 0u); }
@compute @workgroup_size(1)
fn d_iter() { setGo(atomicLoad(&fl[0]) != 0u); }

@compute @workgroup_size(${PWG})
fn d_pos(@builtin(global_invocation_id) gid: vec3u) {
    let v = gid.x; if (v >= S.n || !go()) { return; }
    let p = g3(0u, v) + (g3(3u * S.n, v) + rf(v)); ps[3u * v] = p.x; ps[3u * v + 1u] = p.y; ps[3u * v + 2u] = p.z;
}

// clothSelfContact's triDist2 and segDist2 (NeDO's closest points), p and the first edge's start at the origin.
fn segPoint2(a: vec3f, b: vec3f) -> f32 { let e = b - a; let l2 = dot(e, e); if (!(l2 > 0.0)) { return dot(a, a); } let q = a + clamp(-dot(a, e) / l2, 0.0, 1.0) * e; return dot(q, q); }
fn triDist2(a: vec3f, b: vec3f, c: vec3f) -> f32 {
    let ab = b - a; let ac = c - a; let nn = cross(ab, ac); let area2 = dot(nn, nn); let ap = -a;
    if (area2 > 0.0) {
        let v = dot(cross(ap, ac), nn) / area2; let w = dot(cross(ab, ap), nn) / area2; let u = 1.0 - v - w;
        if (min(u, min(v, w)) >= 0.0) { let q = a + v * ab + w * ac; return dot(q, q); }
    }
    return min(segPoint2(a, b), min(segPoint2(b, c), segPoint2(c, a)));
}
fn segDist2(q1: vec3f, p2: vec3f, q2: vec3f) -> f32 {
    let d1 = q1; let d2 = q2 - p2; let r = -p2; let a = dot(d1, d1); let e = dot(d2, d2); let f = dot(d2, r);
    var s = 0.0; var t = 0.0; let g1 = a <= Q.edgeEps; let g2 = e <= Q.edgeEps;
    if (g1 && g2) { }
    else if (g1) { t = clamp(f / e, 0.0, 1.0); }
    else if (g2) { s = clamp(-dot(d1, r) / a, 0.0, 1.0); }
    else {
        let c = dot(d1, r); let b = dot(d1, d2); let den = a * e - b * b;
        var sI = 0.0; if (den > 0.0) { sI = clamp((b * f - c * e) / den, 0.0, 1.0); }
        let tI = (b * sI + f) / e;
        if (tI < 0.0) { s = clamp(-c / a, 0.0, 1.0); }
        else if (tI > 1.0) { s = clamp((b - c) / a, 0.0, 1.0); t = 1.0; }
        else { s = sI; t = tI; }
    }
    let w = s * d1 - p2 - t * d2; return dot(w, w);
}

// One primitive's pairs, in ascending order: vertex v against every face, or edge a against every later edge. Writes them from
// slot "at" (when writing) and returns how many there are.
fn put(p: u32, k: u32, a: u32, b: u32, c: u32, d: u32) {
    if (p >= Q.cap) { return; }
    pr[5u * p] = k; pr[5u * p + 1u] = a; pr[5u * p + 2u] = b; pr[5u * p + 3u] = c; pr[5u * p + 4u] = d;
    let z = curAt(); atomicAdd(&wk[z + a], 1u); atomicAdd(&wk[z + b], 1u); atomicAdd(&wk[z + c], 1u); atomicAdd(&wk[z + d], 1u);
}
fn search(i: u32, write: bool, at: u32) -> u32 {
    var m = 0u; let r2 = Q.R * Q.R;
    if (i < S.n) {
        let p = pa(i);
        for (var f = 0u; f < S.F; f++) {
            let a = tp[3u * f]; let b = tp[3u * f + 1u]; let c = tp[3u * f + 2u]; let A = pa(a); let B = pa(b); let C = pa(c);
            if (apart(p, p, min(A, min(B, C)), max(A, max(B, C)))) { continue; }
            if (i == a || i == b || i == c || near(i, a) || near(i, b) || near(i, c)) { continue; }
            if (!(triDist2(rl(i, a), rl(i, b), rl(i, c)) < r2)) { continue; }
            if (write) { put(at + m, 0u, i, a, b, c); }
            m++;
        }
        return m;
    }
    let e = i - S.n; let a = ed[2u * e]; let b = ed[2u * e + 1u]; let A = pa(a); let B = pa(b); let lo = min(A, B); let hi = max(A, B);
    for (var o = e + 1u; o < Q.E; o++) {
        let c = ed[2u * o]; let d = ed[2u * o + 1u]; let C = pa(c); let D = pa(d);
        if (apart(lo, hi, min(C, D), max(C, D))) { continue; }
        if (a == c || a == d || b == c || b == d || near(a, c) || near(a, d) || near(b, c) || near(b, d)) { continue; }
        if (!(segDist2(rl(a, b), rl(a, c), rl(a, d)) < r2)) { continue; }
        if (write) { put(at + m, 1u, a, b, c, d); }
        m++;
    }
    return m;
}
@compute @workgroup_size(${PWG})
fn d_count(@builtin(global_invocation_id) gid: vec3u) {
    let i = gid.x; if (i >= S.n + Q.E || !go()) { return; }
    atomicStore(&wk[cntAt() + i], search(i, false, 0u));
}
// Counts to offsets, the total, and the cursors back to 0.
@compute @workgroup_size(1)
fn d_scan() {
    if (!go()) { return; }
    var s = 0u; for (var i = 0u; i < S.n + Q.E; i++) { let c = atomicLoad(&wk[cntAt() + i]); atomicStore(&wk[cntAt() + i], s); s += c; }
    atomicStore(&wk[2], min(s, Q.cap)); atomicMax(&wk[3], s); pr[9u * Q.cap + S.n + 1u] = min(s, Q.cap);
    for (var v = 0u; v < S.n; v++) { atomicStore(&wk[curAt() + v], 0u); }
}
@compute @workgroup_size(${PWG})
fn d_write(@builtin(global_invocation_id) gid: vec3u) {
    let i = gid.x; if (i >= S.n + Q.E || !go() || found() == 0u) { return; }
    _ = search(i, true, atomicLoad(&wk[cntAt() + i]));
}
// Each vertex's row of slots (4 p + c): lengths to offsets, fill in any order, then each vertex sorts its own row.
@compute @workgroup_size(1)
fn d_rows() {
    if (!go()) { return; }
    var s = 0u; for (var v = 0u; v < S.n; v++) { pr[rowAt() + v] = s; s += atomicLoad(&wk[curAt() + v]); atomicStore(&wk[curAt() + v], 0u); }
    pr[rowAt() + S.n] = s;
}
@compute @workgroup_size(${PWG})
fn d_fill(@builtin(global_invocation_id) gid: vec3u) {
    let p = gid.x; if (!go() || p >= found()) { return; }
    for (var c = 0u; c < 4u; c++) { let v = pr[5u * p + 1u + c]; pr[slotAt() + pr[rowAt() + v] + atomicAdd(&wk[curAt() + v], 1u)] = 4u * p + c; }
}
@compute @workgroup_size(${PWG})
fn d_sort(@builtin(global_invocation_id) gid: vec3u) {
    let v = gid.x; if (v >= S.n || !go()) { return; }
    let a = slotAt() + pr[rowAt() + v]; let b = slotAt() + pr[rowAt() + v + 1u];
    for (var i = a + 1u; i < b; i++) { let x = pr[i]; var j = i; while (j > a && pr[j - 1u] > x) { pr[j] = pr[j - 1u]; j--; } pr[j] = x; }
}
`;
export const PAIRS_ENTRIES = ["d_force", "d_prep", "d_iter", "d_pos", "d_count", "d_scan", "d_write", "d_rows", "d_fill", "d_sort"];
// H186: the same search with whole blocks of BOX consecutive faces or edges passed over when the box around the block is out of reach. The
// sheets number faces and edges row by row, so a block is a short strip. A block's box holds its members' boxes and "apart" is the same test, so
// a block passed over holds nothing the plain search would keep: the pairs, their order and every later sum are the same words.
export const BOX = 16;
export const boxCount = (F, E) => Math.ceil(F / BOX) + Math.ceil(E / BOX);
export function pairsWgslBoxed(code = PAIRS_WGSL) {
    let t = code;
    const swap = (a, b) => { if (t.split(a).length !== 2) throw new Error("nedoResidentPairs: PAIRS_WGSL has moved: " + a); t = t.replace(a, () => b); };
    swap("for (var f = 0u; f < S.F; f++) {", `for (var z = 0u; z < S.F; z += ${BOX}u) { if (far(z / ${BOX}u, p, p)) { continue; } for (var f = z; f < min(z + ${BOX}u, S.F); f++) {`);
    swap("            m++;\n        }\n        return m;", "            m++;\n        } }\n        return m;");
    swap("for (var o = e + 1u; o < Q.E; o++) {", `for (var z = (e + 1u) / ${BOX}u * ${BOX}u; z < Q.E; z += ${BOX}u) { if (far(faceBoxes() + z / ${BOX}u, lo, hi)) { continue; } for (var o = max(z, e + 1u); o < min(z + ${BOX}u, Q.E); o++) {`);
    swap("        m++;\n    }\n    return m;\n}", "        m++;\n    } }\n    return m;\n}");
    swap("fn search(i: u32,", `fn faceBoxes() -> u32 { return (S.F + ${BOX - 1}u) / ${BOX}u; }
fn far(b: u32, lo: vec3f, hi: vec3f) -> bool { let o = S.n + 2u * b; return apart(lo, hi, pa(o), pa(o + 1u)); }
fn search(i: u32,`);
    return t + `
// The box around block b: faces first, then edges. Kept after the positions, two points a box.
@compute @workgroup_size(${PWG})
fn d_box(@builtin(global_invocation_id) gid: vec3u) {
    let b = gid.x; let fb = faceBoxes(); if (b >= fb + (Q.E + ${BOX - 1}u) / ${BOX}u || !go()) { return; }
    var lo = vec3f(1e30); var hi = vec3f(-1e30);
    if (b < fb) { for (var k = 3u * ${BOX}u * b; k < min(3u * ${BOX}u * (b + 1u), 3u * S.F); k++) { let p = pa(tp[k]); lo = min(lo, p); hi = max(hi, p); } }
    else { for (var k = 2u * ${BOX}u * (b - fb); k < min(2u * ${BOX}u * (b - fb + 1u), 2u * Q.E); k++) { let p = pa(ed[k]); lo = min(lo, p); hi = max(hi, p); } }
    let o = 3u * S.n + 6u * b; ps[o] = lo.x; ps[o + 1u] = lo.y; ps[o + 2u] = lo.z; ps[o + 3u] = hi.x; ps[o + 4u] = hi.y; ps[o + 5u] = hi.z;
}
`;
}
/** The search's dispatches after its flag kernel: [entry, invocations] for n vertices, E edges, a capacity; boxes: boxCount, or 0 for the plain search. */
export const searchPlan = (n, E, cap, boxes = 0) => [["d_pos", n], ...(boxes ? [["d_box", boxes]] : []), ["d_count", n + E], ["d_scan", 0], ["d_write", n + E], ["d_rows", 0], ["d_fill", cap], ["d_sort", n]];
export { CWG };
