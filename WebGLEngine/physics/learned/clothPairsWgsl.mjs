// WebGLEngine/physics/learned/clothPairsWgsl.mjs -- item 2 of 2026-12-16 (Keith: "build self-contact"), stage A
// ---------------------------------------------------------------------------------------------------------------
// THE CLOTH'S SELF-CONTACT GRADIENT IN WGSL: one pair's contribution to its four vertices, as clothTerms
// (physics/xpbd/clothSelfContact.mjs) adds it -- the contact load along the closest-point normal, and the friction:
//   "nedo"  frictionWork's gradient with the load and the normal held (NeDO's own gradient)
//   "exact" friction's work differentiated through everything, the load and the closest point included. The float64
//           port takes it by the complex step (frictionGradientCS, h = 1e-30); float32 cannot hold an imaginary part
//           of 1e-30 next to a real one, so this takes the same derivative with forward-mode dual numbers: every
//           operation of frictionValueC, on (value, derivative) pairs, branching on the value as the complex code
//           branches on the real part. The two are the same derivative (the complex step's error is O(h^2)).
// One invocation per (pair, vertex slot, coordinate): it seeds that one coordinate and returns that one component.
// Positions come in relative to the pair's first vertex and moves as the displacement since the step's start; both
// the separation and the relative motion are sums with weights that add to zero, so neither depends on the origin.
// Credit for the contact and friction model is NeDO's (github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0).
// ---------------------------------------------------------------------------------------------------------------

import { SELF_CONTACT } from "../xpbd/clothSelfContact.mjs";

/** The WGSL functions: pairGrad(kind, P, D, c, m, exact) -> the gradient's component m at the pair's vertex slot c.
 *  Reads from a uniform-like struct PC { R, K, mu, eps, edgeEps } passed by value. */
export const PAIR_FNS = /* wgsl */ `
struct PC { R: f32, K: f32, mu: f32, eps: f32, edgeEps: f32 };
struct D3 { x: vec2<f32>, y: vec2<f32>, z: vec2<f32> };
fn dk(v: f32) -> vec2<f32> { return vec2<f32>(v, 0.0); }
fn dm(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> { return vec2<f32>(a.x * b.x, a.x * b.y + a.y * b.x); }
fn dq(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> { return vec2<f32>(a.x / b.x, (a.y * b.x - a.x * b.y) / (b.x * b.x)); }
fn dsq(a: vec2<f32>) -> vec2<f32> { let r = sqrt(max(a.x, 0.0)); return vec2<f32>(r, select(0.0, a.y / (2.0 * r), r > 0.0)); }
fn dcl(a: vec2<f32>) -> vec2<f32> { if (a.x < 0.0) { return vec2<f32>(0.0); } if (a.x > 1.0) { return vec2<f32>(1.0, 0.0); } return a; }
fn d3sub(a: D3, b: D3) -> D3 { return D3(a.x - b.x, a.y - b.y, a.z - b.z); }
fn d3add(a: D3, b: D3) -> D3 { return D3(a.x + b.x, a.y + b.y, a.z + b.z); }
fn d3sc(s: vec2<f32>, a: D3) -> D3 { return D3(dm(s, a.x), dm(s, a.y), dm(s, a.z)); }
fn d3dot(a: D3, b: D3) -> vec2<f32> { return (dm(a.x, b.x) + dm(a.y, b.y)) + dm(a.z, b.z); }
fn d3cross(a: D3, b: D3) -> D3 { return D3(dm(a.y, b.z) - dm(a.z, b.y), dm(a.z, b.x) - dm(a.x, b.z), dm(a.x, b.y) - dm(a.y, b.x)); }
fn d3re(a: D3) -> vec3<f32> { return vec3<f32>(a.x.x, a.y.x, a.z.x); }

// triangleClosestC: barycentric (u, v, w) of p's closest point on (a, b, c)
fn triClosestD(p: D3, a: D3, b: D3, c: D3) -> array<vec2<f32>, 3> {
    let ab = d3sub(b, a); let ac = d3sub(c, a); let n = d3cross(ab, ac); let area2 = d3dot(n, n); let ap = d3sub(p, a);
    if (area2.x > 0.0) {
        let v = dq(d3dot(d3cross(ap, ac), n), area2); let w = dq(d3dot(d3cross(ab, ap), n), area2); let u = (dk(1.0) - v) - w;
        if (min(u.x, min(v.x, w.x)) >= 0.0) { return array<vec2<f32>, 3>(u, v, w); }
    }
    var V = array<D3, 3>(a, b, c);
    var bary = array<vec2<f32>, 3>(dk(1.0), dk(0.0), dk(0.0));
    var best = d3dot(d3sub(p, a), d3sub(p, a));
    for (var i = 0u; i < 3u; i++) {
        let j = (i + 1u) % 3u; let e = d3sub(V[j], V[i]); let l2 = d3dot(e, e);
        if (l2.x > 0.0) {
            let t = dcl(dq(d3dot(d3sub(p, V[i]), e), l2)); let q = d3add(V[i], d3sc(t, e)); let dd = d3dot(d3sub(p, q), d3sub(p, q));
            if (dd.x < best.x) { best = dd; bary = array<vec2<f32>, 3>(dk(0.0), dk(0.0), dk(0.0)); bary[i] = dk(1.0) - t; bary[j] = t; }
        }
    }
    return bary;
}
// edgeEdgeClosestC (Warp's closest_point_edge_edge): (s on edge 1, t on edge 2)
fn eeClosestD(p1: D3, q1: D3, p2: D3, q2: D3, eps: f32) -> vec4<f32> {
    let d1 = d3sub(q1, p1); let d2 = d3sub(q2, p2); let r = d3sub(p1, p2);
    let a = d3dot(d1, d1); let e = d3dot(d2, d2); let f = d3dot(d2, r);
    var s = dk(0.0); var t = dk(0.0);
    let g1 = a.x <= eps; let g2 = e.x <= eps;
    if (g1 && g2) { }
    else if (g1) { t = dcl(dq(f, e)); }
    else if (g2) { s = dcl(dq(dk(0.0) - d3dot(d1, r), a)); }
    else {
        let c = d3dot(d1, r); let b = d3dot(d1, d2); let den = dm(a, e) - dm(b, b);
        var sI = dk(0.0); if (den.x > 0.0) { sI = dcl(dq(dm(b, f) - dm(c, e), den)); }
        let tI = dq(dm(b, sI) + f, e);
        if (tI.x < 0.0) { s = dcl(dq(dk(0.0) - c, a)); }
        else if (tI.x > 1.0) { s = dcl(dq(b - c, a)); t = dk(1.0); }
        else { s = sI; t = tI; }
    }
    return vec4<f32>(s, t);
}
// The pair's weights (vt: 1, -u, -s, -t; ee: 1 - s, s, t - 1, -t) at positions P.
fn pairWeights(kind: u32, P: array<D3, 4>, edgeEps: f32) -> array<vec2<f32>, 4> {
    if (kind == 0u) { let b = triClosestD(P[0], P[1], P[2], P[3]); return array<vec2<f32>, 4>(dk(1.0), dk(0.0) - b[0], dk(0.0) - b[1], dk(0.0) - b[2]); }
    let st = eeClosestD(P[0], P[1], P[2], P[3], edgeEps); let s = st.xy; let t = st.zw;
    return array<vec2<f32>, 4>(dk(1.0) - s, s, t - dk(1.0), dk(0.0) - t);
}

// One component of the pair's gradient: slot c (0..3), coordinate m (0..2). P: positions relative to the pair's first
// vertex; D: each vertex's displacement since the step's start (x - current).
fn pairGrad(kind: u32, P: array<vec3<f32>, 4>, D: array<vec3<f32>, 4>, c: u32, m: u32, exact: bool, pc: PC) -> f32 {
    var PD: array<D3, 4>; var DD: array<D3, 4>;
    for (var k = 0u; k < 4u; k++) {
        var sd = vec3<f32>(0.0); if (k == c) { sd[m] = 1.0; }
        PD[k] = D3(vec2<f32>(P[k].x, sd.x), vec2<f32>(P[k].y, sd.y), vec2<f32>(P[k].z, sd.z));
        DD[k] = D3(vec2<f32>(D[k].x, sd.x), vec2<f32>(D[k].y, sd.y), vec2<f32>(D[k].z, sd.z));
    }
    let w = pairWeights(kind, PD, pc.edgeEps);
    var sep = D3(dk(0.0), dk(0.0), dk(0.0)); var rel = D3(dk(0.0), dk(0.0), dk(0.0));
    for (var k = 0u; k < 4u; k++) { sep = d3add(sep, d3sc(w[k], PD[k])); rel = d3add(rel, d3sc(w[k], DD[k])); }
    let dist = dsq(d3dot(sep, sep));
    if (!(dist.x < pc.R)) { return 0.0; }
    // contact: -load n, times the slot's weight (the closest point held: the envelope theorem)
    let pen = max(pc.R - dist.x, 0.0);
    var load = pc.K * (pen / pc.R) * pen;
    var nv = vec3<f32>(0.0);
    if (dist.x > 0.0) { nv = d3re(sep) / dist.x; } else { load = 0.0; }
    var g = w[c].x * -load * nv[m];
    if (!exact) {
        // frictionWork's gradient with the load and normal held (NeDO's)
        let r = d3re(rel); let tv = r - dot(r, nv) * nv; let tl = length(tv);
        let L = pc.mu * load; let ratio = min(tl / pc.eps, 1.0);
        var der = L; if (tl < pc.eps) { der = L * ratio * (2.0 - ratio); }
        if (tl > 0.0) { var gf = der * tv / tl; gf = gf - dot(gf, nv) * nv; g = g + w[c].x * gf[m]; }
        return g;
    }
    // frictionValueC in dual numbers: its derivative along the seeded coordinate
    if (!(dist.x > 0.0)) { return g; }
    let pd = dk(pc.R) - dist; let ld = dm(dk(pc.mu * pc.K / pc.R), dm(pd, pd)); let nrm = d3sc(dq(dk(1.0), dist), sep);
    let tan = d3sub(rel, d3sc(d3dot(rel, nrm), nrm)); let d = dsq(d3dot(tan, tan));
    var val: vec2<f32>;
    if (d.x < pc.eps) { let ratio = dq(d, dk(pc.eps)); val = dm(ld, dm(dm(d, ratio), dk(1.0) - dq(ratio, dk(3.0)))); }
    else { val = dm(ld, d - dk(pc.eps / 3.0)); }
    return g + val.y;
}
`;

/** Two ways to write the edge-edge closest point's denominator. "gram": a e - b b, as Warp and the float64 port have it (the default: H135 to H181
 *  ran on it). In float32 it loses its digits once two edges are within about 1e-4 rad of parallel, and the point can then land anywhere along the
 *  edge. "cross" (H182): the same numbers as |d1 x d2|^2 and (d1 x d2).(d2 x r), where nothing cancels. */
export const EDGE_FORMS = Object.freeze(["gram", "cross"]);
/** The pair functions (alone or inside a kernel) with the edge-edge closest point in the form asked for. */
export function withEdgeForm(code, form = "gram") {
    if (!EDGE_FORMS.includes(form)) throw new Error("clothPairsWgsl: no edge form " + form);
    if (form === "gram") return code;
    const swap = (a, b) => { if (code.split(a).length !== 2) throw new Error("clothPairsWgsl: PAIR_FNS has moved: " + a); code = code.replace(a, () => b); };
    swap("let den = dm(a, e) - dm(b, b);", "let nn = d3cross(d1, d2); let den = d3dot(nn, nn);");
    swap("dq(dm(b, f) - dm(c, e), den)", "dq(d3dot(nn, d3cross(d2, r)), den)");
    return code;
}

/** The constants clothTerms uses, as the PC struct's five floats (NeDO's material: mu 0.6; friction eps = 0.01 dt). */
export function pairConstants(dt, material = { friction: 0.6 }) {
    const mu = material.clothFriction ?? material.friction;
    return { R: SELF_CONTACT.radius, K: SELF_CONTACT.stiffness, mu, eps: 0.01 * dt, edgeEps: SELF_CONTACT.edgeEps };
}

// A standalone kernel over a list of pairs, for checking the functions against clothTerms: pairs packed as
// [kind, then 12 relative positions, then 12 displacements] (25 floats each, kind as a float); out[12 p + 3 c + m].
export const PAIR_CHECK_WGSL = PAIR_FNS + /* wgsl */ `
struct PU { count: u32, exact: u32, R: f32, K: f32, mu: f32, eps: f32, edgeEps: f32, pad: f32 };
@group(0) @binding(0) var<storage, read> pr: array<f32>;
@group(0) @binding(1) var<uniform> U: PU;
@group(0) @binding(2) var<storage, read_write> out: array<f32>;
@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
    let k = gid.x; if (k >= U.count * 12u) { return; }
    let p = k / 12u; let c = (k % 12u) / 3u; let m = k % 3u; let o = 25u * p;
    var P: array<vec3<f32>, 4>; var D: array<vec3<f32>, 4>;
    for (var i = 0u; i < 4u; i++) {
        P[i] = vec3<f32>(pr[o + 1u + 3u * i], pr[o + 2u + 3u * i], pr[o + 3u + 3u * i]);
        D[i] = vec3<f32>(pr[o + 13u + 3u * i], pr[o + 14u + 3u * i], pr[o + 15u + 3u * i]);
    }
    out[k] = pairGrad(u32(pr[o]), P, D, c, m, U.exact != 0u, PC(U.R, U.K, U.mu, U.eps, U.edgeEps));
}
`;

/** Packs pairs for PAIR_CHECK_WGSL from float64 positions x and the step's start cur (both 3n). */
export function packPairs(x, cur, pairs, faces, edges) {
    const list = [...pairs.vt.map(([v, f]) => [0, v, faces[3 * f], faces[3 * f + 1], faces[3 * f + 2]]),
                  ...pairs.ee.map(([a, b]) => [1, edges[2 * a], edges[2 * a + 1], edges[2 * b], edges[2 * b + 1]])];
    const out = new Float32Array(25 * list.length);
    list.forEach(([kind, ...ids], p) => {
        const o = 25 * p; out[o] = kind;
        ids.forEach((id, c) => { for (let m = 0; m < 3; m++) { out[o + 1 + 3 * c + m] = x[3 * id + m] - x[3 * ids[0] + m]; out[o + 13 + 3 * c + m] = x[3 * id + m] - cur[3 * id + m]; } });
    });
    return { packed: out, list };
}

/** Runs the check kernel: Promise<Float32Array> of 12 per pair. */
export function makePairCheck(gpu, { edgeForm = "gram", BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode } = {}) {
    const module = gpu.createShaderModule({ code: withEdgeForm(PAIR_CHECK_WGSL, edgeForm) });
    const pipe = gpu.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "main" } });
    return async function run(packed, count, consts, exact) {
        const size4 = (b) => Math.max(16, Math.ceil(b / 16) * 16);
        const pr = gpu.createBuffer({ size: size4(packed.byteLength), usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
        gpu.queue.writeBuffer(pr, 0, packed);
        const ub = new ArrayBuffer(32), u = new Uint32Array(ub), f = new Float32Array(ub);
        u[0] = count; u[1] = exact ? 1 : 0; f[2] = consts.R; f[3] = consts.K; f[4] = consts.mu; f[5] = consts.eps; f[6] = consts.edgeEps;
        const uni = gpu.createBuffer({ size: 32, usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST }); gpu.queue.writeBuffer(uni, 0, ub);
        const out = gpu.createBuffer({ size: size4(48 * count), usage: BufferUsage.STORAGE | BufferUsage.COPY_SRC });
        const rd = gpu.createBuffer({ size: size4(48 * count), usage: BufferUsage.COPY_DST | BufferUsage.MAP_READ });
        const bind = gpu.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: pr } }, { binding: 1, resource: { buffer: uni } }, { binding: 2, resource: { buffer: out } }] });
        const enc = gpu.createCommandEncoder(), pass = enc.beginComputePass();
        pass.setPipeline(pipe); pass.setBindGroup(0, bind); pass.dispatchWorkgroups(Math.ceil(12 * count / 64)); pass.end();
        enc.copyBufferToBuffer(out, 0, rd, 0, 48 * count);
        gpu.queue.submit([enc.finish()]);
        await rd.mapAsync(MapMode.READ);
        const r = new Float32Array(rd.getMappedRange().slice(0)).subarray(0, 12 * count);
        rd.unmap(); for (const b of [pr, uni, out, rd]) b.destroy();
        return r;
    };
}
