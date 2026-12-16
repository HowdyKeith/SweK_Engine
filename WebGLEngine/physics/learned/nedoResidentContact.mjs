// WebGLEngine/physics/learned/nedoResidentContact.mjs -- item 2 of 2026-12-16 (self-contact inside the resident step), stage B
// ---------------------------------------------------------------------------------------------------------------
// The kernels the resident step (physics/learned/nedoResident.mjs) adds for the cloth's self-contact, on the same
// buffers, in their own pipeline layout (the step's layout is at the 8-storage-buffer limit):
//   k_pairs    one invocation per (pair, vertex slot, coordinate): the pair's gradient component (clothPairsWgsl.mjs's
//              pairGrad, "nedo" or "exact"), from positions relative to the pair's first vertex (formed from the step's
//              hi/lo start plus the displacements, as the step forms an edge) and the displacements since the step's start
//   k_pgather  one per vertex: adds its pair slots to the gradient k_grad wrote (a gather through a host-built CSR)
//   k_frinit   one per vertex: DAT's fraction back to 1 (fl[4 + v], as float bits)
//   k_datPrep / k_datIter   one per pair: DAT's fractions (datWgsl.mjs's per-pair logic, its helper functions taken
//              verbatim from DAT_WGSL) for the move the step's projection is about to make -- the prepare round's target,
//              or an iteration's candidate plus the network's update with pins placed. Positions are absolute float32
//              (hi + (lo + d)), as NeDO's own DAT and the GPU DAT of H109 take them.
// The projection in the step's kernels reads the fraction back from fl[4 + v]. Every kernel here returns at once once
// the step has halted (fl[3]): the host then re-detects the pairs on the refreshed snapshot and resumes.
// Credit for the contact model and DAT is NeDO's (github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0).
// ---------------------------------------------------------------------------------------------------------------

import { PAIR_FNS } from "./clothPairsWgsl.mjs";
import { DAT_WGSL, ONE_BITS } from "./datWgsl.mjs";

export { ONE_BITS };
export const CWG = 64;

// DAT's helpers, verbatim, from its epsilons up to its entry point, with its own position, displacement and fraction
// accessors left out (defined below on the resident buffers).
function datHelpers() {
    const a = DAT_WGSL.indexOf("const FP32_EPS"), b = DAT_WGSL.indexOf("@compute");
    if (a < 0 || b < 0) throw new Error("nedoResidentContact: DAT_WGSL's layout moved");
    let t = DAT_WGSL.slice(a, b);
    const drop = [/fn P\(i: u32\) -> vec3f \{[^\n]*\n/, /fn D\(i: u32\) -> vec3f \{[^\n]*\n/];
    for (const r of drop) { if (!r.test(t)) throw new Error("nedoResidentContact: DAT_WGSL's accessors moved"); t = t.replace(r, ""); }
    if (!t.includes("atomicMin(&fr[i],") || !t.includes("u.gamma")) throw new Error("nedoResidentContact: DAT_WGSL's clip moved");
    return t.replace("atomicMin(&fr[i],", "atomicMin(&fl[4u + i],").replace("u.gamma", "PU.gamma");
}

export const CONTACT_WGSL = /* wgsl */ `
struct SU { n: u32, F: u32, H: u32, planes: u32,
            dt: f32, g: f32, gStep: f32, r: f32, kc: f32, eps: f32, mu: f32, muS: f32,
            bulk: f32, slope: f32, radius: f32, refreshR: f32, capLog: f32, p0: f32, p1: f32, p2: f32 };
struct CU { count: u32, exact: u32, R: f32, K: f32, mu: f32, eps: f32, edgeEps: f32, gamma: f32 };
@group(0) @binding(0) var<uniform> S: SU;
@group(0) @binding(1) var<storage, read> st: array<f32>;
@group(0) @binding(2) var<storage, read> geo: array<f32>;
@group(0) @binding(3) var<storage, read> tp: array<u32>;
@group(0) @binding(4) var<storage, read> net: array<f32>;
@group(0) @binding(5) var<storage, read_write> fl: array<atomic<u32>>;
@group(0) @binding(6) var<storage, read> pr: array<u32>;
@group(0) @binding(7) var<storage, read_write> pg: array<f32>;
@group(0) @binding(8) var<uniform> PU: CU;
@group(0) @binding(9) var<storage, read_write> inp: array<f32>;

fn oD() -> u32 { return 0u; }
fn oTG() -> u32 { return 12u * S.n; }
fn gXH() -> u32 { return 0u; }
fn gXL() -> u32 { return 3u * S.n; }
fn gPD() -> u32 { return 12u * S.n; }
fn tPN() -> u32 { return 3u * S.F + 4u * S.H; }
fn g3(o: u32, v: u32) -> vec3<f32> { return vec3<f32>(geo[o + 3u * v], geo[o + 3u * v + 1u], geo[o + 3u * v + 2u]); }
fn s3(o: u32, v: u32) -> vec3<f32> { return vec3<f32>(st[o + 3u * v], st[o + 3u * v + 1u], st[o + 3u * v + 2u]); }
fn rel(i: u32, j: u32) -> vec3<f32> { return (g3(gXH(), j) - g3(gXH(), i)) + ((g3(gXL(), j) - g3(gXL(), i)) + (s3(oD(), j) - s3(oD(), i))); }
fn halted() -> bool { return atomicLoad(&fl[3]) != 0u; }
// pr: [kind, i0, i1, i2, i3] per pair | CSR rows (n + 1) | slots (4 per pair, slot = 4 p + c)
fn pid(p: u32, c: u32) -> u32 { return pr[5u * p + 1u + c]; }
fn rowAt(v: u32) -> u32 { return pr[5u * PU.count + v]; }
fn slotAt(e: u32) -> u32 { return pr[5u * PU.count + S.n + 1u + e]; }

${PAIR_FNS}

@compute @workgroup_size(${CWG})
fn k_pairs(@builtin(global_invocation_id) gid: vec3<u32>) {
    let k = gid.x; if (k >= 12u * PU.count || halted()) { return; }
    let p = k / 12u; let c = (k % 12u) / 3u; let m = k % 3u;
    var P: array<vec3<f32>, 4>; var D: array<vec3<f32>, 4>;
    let i0 = pid(p, 0u);
    for (var q = 0u; q < 4u; q++) { let i = pid(p, q); P[q] = select(rel(i0, i), vec3<f32>(0.0), q == 0u); D[q] = s3(oD(), i); }
    pg[k] = pairGrad(pr[5u * p], P, D, c, m, PU.exact != 0u, PC(PU.R, PU.K, PU.mu, PU.eps, PU.edgeEps));
}
@compute @workgroup_size(${CWG})
fn k_pgather(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n || halted()) { return; }
    var g = vec3<f32>(0.0);
    for (var e = rowAt(v); e < rowAt(v + 1u); e++) { let s = slotAt(e); g = g + vec3<f32>(pg[3u * s], pg[3u * s + 1u], pg[3u * s + 2u]); }
    inp[3u * v] = inp[3u * v] + g.x; inp[3u * v + 1u] = inp[3u * v + 1u] + g.y; inp[3u * v + 2u] = inp[3u * v + 2u] + g.z;
}
@compute @workgroup_size(${CWG})
fn k_frinit(@builtin(global_invocation_id) gid: vec3<u32>) {
    let v = gid.x; if (v >= S.n || halted()) { return; }
    atomicStore(&fl[4u + v], ${ONE_BITS}u);
}

${datHelpers()}

// The absolute float32 position at the move's start, and the move the projection is about to make.
fn PA(i: u32) -> vec3f { return g3(gXH(), i) + (g3(gXL(), i) + s3(oD(), i)); }
fn propOf(i: u32, iter: bool) -> vec3f {
    if (!iter) { return s3(oTG(), i); }
    if (tp[tPN() + i] != 0u) { return g3(gPD(), i); }
    return s3(oD(), i) + vec3f(net[3u * i], net[3u * i + 1u], net[3u * i + 2u]);
}
fn datPair(k: u32, iter: bool) {
    let kind = pr[5u * k];
    let i0 = pid(k, 0u); let i1 = pid(k, 1u); let i2 = pid(k, 2u); let i3 = pid(k, 3u);
    let p0 = PA(i0); let p1 = PA(i1); let p2 = PA(i2); let p3 = PA(i3);
    let d0 = propOf(i0, iter) - s3(oD(), i0); let d1 = propOf(i1, iter) - s3(oD(), i1);
    let d2 = propOf(i2, iter) - s3(oD(), i2); let d3 = propOf(i3, iter) - s3(oD(), i3);
    if (kind == 0u) {
        let bv = expandBox(p0, p0, sqrt(len2(d0)));
        let bt = expandBox(min(p1, min(p2, p3)), max(p1, max(p2, p3)), sqrt(max(len2(d1), max(len2(d2), len2(d3)))));
        if (separated(bv, bt)) { return; }
        if (len2(d0) == 0.0 && len2(d1) == 0.0 && len2(d2) == 0.0 && len2(d3) == 0.0) { return; }
        let eps = pairEps(p0, p1, p2, p3);
        let sep = vtSeparator(p0, p1, p2, p3, eps);
        if (!(sep.gap > 0.0)) { return; }
        let vApp = max(-dot(sep.n, d0), 0.0);
        let tApp = max(max(dot(sep.n, d1), dot(sep.n, d2)), max(dot(sep.n, d3), 0.0));
        let plane = divisionPlane(sep.n, sep.support, sep.gap, vApp, tApp, eps);
        let ng = -1.0 * sep.n;
        clip(i0, p0, d0, sep.n, plane, eps);
        clip(i1, p1, d1, ng, plane, eps); clip(i2, p2, d2, ng, plane, eps); clip(i3, p3, d3, ng, plane, eps);
        return;
    }
    let ba = expandBox(min(p0, p1), max(p0, p1), sqrt(max(len2(d0), len2(d1))));
    let bb = expandBox(min(p2, p3), max(p2, p3), sqrt(max(len2(d2), len2(d3))));
    if (separated(ba, bb)) { return; }
    if (len2(d0) == 0.0 && len2(d1) == 0.0 && len2(d2) == 0.0 && len2(d3) == 0.0) { return; }
    let eps = pairEps(p0, p1, p2, p3);
    let sep = eeSeparator(p0, p1, p2, p3, eps);
    if (!(sep.gap > 0.0)) { return; }
    let aApp = max(max(-dot(sep.n, d0), -dot(sep.n, d1)), 0.0);
    let bApp = max(max(dot(sep.n, d2), dot(sep.n, d3)), 0.0);
    let plane = divisionPlane(sep.n, sep.support, sep.gap, aApp, bApp, eps);
    let ng = -1.0 * sep.n;
    clip(i0, p0, d0, sep.n, plane, eps); clip(i1, p1, d1, sep.n, plane, eps);
    clip(i2, p2, d2, ng, plane, eps); clip(i3, p3, d3, ng, plane, eps);
}
@compute @workgroup_size(${CWG})
fn k_datPrep(@builtin(global_invocation_id) gid: vec3<u32>) {
    let k = gid.x; if (k >= PU.count || halted() || atomicLoad(&fl[1]) != 0u) { return; }
    datPair(k, false);
}
@compute @workgroup_size(${CWG})
fn k_datIter(@builtin(global_invocation_id) gid: vec3<u32>) {
    let k = gid.x; if (k >= PU.count || halted()) { return; }
    datPair(k, true);
}
`;

export const CONTACT_ENTRIES = ["k_pairs", "k_pgather", "k_frinit", "k_datPrep", "k_datIter"];

// The pair buffer for detect()'s pairs: each pair's kind and its four vertices (vt: v, then the face's three; ee: the
// two edges' ends), then each vertex's slots (4 p + c) in ascending order as a CSR. Vertex-triangle pairs first.
export function packContact(pairs, faces, edges, n) {
    const list = [...pairs.vt.map(([v, f]) => [0, v, faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]]),
                  ...pairs.ee.map(([a, b]) => [1, edges[2 * a], edges[2 * a + 1], edges[2 * b], edges[2 * b + 1]])];
    const P = list.length, row = new Uint32Array(n + 1);
    for (const e of list) for (let c = 1; c <= 4; c++) row[e[c] + 1]++;
    for (let v = 0; v < n; v++) row[v + 1] += row[v];
    const at = row.slice(0, n), col = new Uint32Array(4 * P);
    list.forEach((e, p) => { for (let c = 0; c < 4; c++) col[at[e[c + 1]]++] = 4 * p + c; });
    const out = new Uint32Array(5 * P + n + 1 + 4 * P);
    list.forEach((e, p) => out.set(e, 5 * p));
    out.set(row, 5 * P); out.set(col, 5 * P + n + 1);
    return { count: P, data: out };
}

// The contact uniform: count, exact, then clothTerms' constants (R, K, mu, friction eps = frictionEps dt, edgeEps) and
// DAT's gamma.
export function contactUniforms(count, exact, { R, K, mu, eps, edgeEps }, gamma) {
    const b = new ArrayBuffer(32), u = new Uint32Array(b), f = new Float32Array(b);
    u[0] = count; u[1] = exact ? 1 : 0; f[2] = R; f[3] = K; f[4] = mu; f[5] = eps; f[6] = edgeEps; f[7] = gamma;
    return b;
}
