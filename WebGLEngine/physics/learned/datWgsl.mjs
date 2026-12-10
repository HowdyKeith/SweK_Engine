// WebGLEngine/physics/learned/datWgsl.mjs -- H109
// ---------------------------------------------------------------------------------------------------------------
// DAT'S FRACTIONS IN WGSL: NeDO's self-contact truncation (Divide and Truncate) on the GPU.
//
// A line-for-line port of datFractions in physics/xpbd/clothSelfContact.mjs (itself a port of NeDO's
// nedo/collision/dat.py and separators.py, commit 5f9e94f, Apache-2.0, adapted there from Newton): one thread per pair
// -- vertex-triangle first, then edge-edge -- runs the box test, finds a separating plane (vtSeparator / eeSeparator
// with their candidate axes and certify), places the division plane between the two sides by how fast each approaches
// it, and cuts each of the pair's vertices' moves short of it (planeTruncationT with gamma). A vertex in several pairs
// keeps the smallest fraction: an atomicMin on the fraction's bits, since non-negative floats order as their bits.
//
// float32 throughout, as NeDO's own DAT is (Warp kernels); the JavaScript port is float64 with NeDO's float32
// epsilons. H109 grades the two against each other and against NeDO's cases.
//
// makeDatGpu(device) -> { fractions(origin, disp, pairs, faces, edges, gamma) -> Promise<Float64Array> }: the same
// arguments and answer as datFractions. The solver's stepAsync takes it as opts.dat (physics/learned/nedoSolver.mjs).
// ---------------------------------------------------------------------------------------------------------------

export const WG = 64;
export const ONE_BITS = 0x3f800000;   // 1.0f: no cut

export const DAT_WGSL = /* wgsl */ `
struct U { nvt: u32, nee: u32, gamma: f32, pad: u32 }
@group(0) @binding(0) var<uniform> u: U;
@group(0) @binding(1) var<storage, read> origin: array<f32>;
@group(0) @binding(2) var<storage, read> disp: array<f32>;
@group(0) @binding(3) var<storage, read> pairs: array<u32>;
@group(0) @binding(4) var<storage, read> faces: array<u32>;
@group(0) @binding(5) var<storage, read> edges: array<u32>;
@group(0) @binding(6) var<storage, read_write> fr: array<atomic<u32>>;

const FP32_EPS: f32 = 1.1920929e-7;
const SEPARATION_EPS: f32 = 1e-6;
const ULP_FACTOR: f32 = 4.0;
const SMALL: f32 = 1e-9;
const MARGIN: f32 = 1.0638297872340425;   // 1 / 0.94

struct Box { lo: vec3f, hi: vec3f }
struct Sep { valid: bool, n: vec3f, support: vec3f, gap: f32 }

fn P(i: u32) -> vec3f { return vec3f(origin[3u * i], origin[3u * i + 1u], origin[3u * i + 2u]); }
fn D(i: u32) -> vec3f { return vec3f(disp[3u * i], disp[3u * i + 1u], disp[3u * i + 2u]); }
fn amax(a: vec3f) -> f32 { let b = abs(a); return max(b.x, max(b.y, b.z)); }
fn len2(a: vec3f) -> f32 { return dot(a, a); }
fn sepEps(scale: f32) -> f32 { return max(SEPARATION_EPS, ULP_FACTOR * FP32_EPS * scale); }

fn expandBox(lo: vec3f, hi: vec3f, motion: f32) -> Box {
    let scale = max(1.0, max(amax(lo), amax(hi)));
    let extent = max(hi.x - lo.x, max(hi.y - lo.y, hi.z - lo.z));
    let pad = (motion + 24.0 * sepEps(scale) + 0.01 * extent) * MARGIN + 1e-5 * scale;
    return Box(lo - vec3f(pad), hi + vec3f(pad));
}
fn separated(a: Box, b: Box) -> bool { return any(a.hi < b.lo) || any(b.hi < a.lo); }

fn certify(raw: vec3f, pos: array<vec3f, 2>, np: u32, neg: array<vec3f, 3>, nn: u32) -> Sep {
    var ps = pos; var ns = neg;
    let length = sqrt(len2(raw));
    if (length <= SMALL) { return Sep(false, vec3f(0.0), ns[0], 0.0); }
    let n = (1.0 / length) * raw;
    let o = ns[0];
    var posMin = dot(n, ps[0] - o);
    for (var i = 1u; i < np; i++) { posMin = min(posMin, dot(n, ps[i] - o)); }
    var support = ns[0];
    var negMax = 0.0;
    for (var i = 1u; i < nn; i++) { let p = dot(n, ns[i] - o); if (p > negMax) { negMax = p; support = ns[i]; } }
    let gap = posMin - negMax;
    return Sep(gap > 0.0, n, support, gap);
}
fn certifyU(axis: vec3f, pos: array<vec3f, 2>, np: u32, neg: array<vec3f, 3>, nn: u32) -> Sep {
    let r = certify(axis, pos, np, neg, nn);
    if (r.valid) { return r; }
    return certify(-1.0 * axis, pos, np, neg, nn);
}
fn featureCross(a: vec3f, b: vec3f) -> vec3f {
    let a2 = len2(a); let b2 = len2(b);
    if (a2 <= SMALL * SMALL || b2 <= SMALL * SMALL) { return vec3f(0.0); }
    let c = cross(a, b); let c2 = len2(c);
    if (c2 <= 1e-8 * a2 * b2) { return vec3f(0.0); }
    return (1.0 / sqrt(c2)) * c;
}
fn closestOnSegment(p: vec3f, a: vec3f, b: vec3f) -> vec3f {
    let d = b - a; let d2 = len2(d);
    if (d2 <= SMALL * SMALL) { return a; }
    if (len2(p - a) <= len2(p - b)) { return a + clamp(dot(p - a, d) / d2, 0.0, 1.0) * d; }
    return b - clamp(dot(p - b, -1.0 * d) / d2, 0.0, 1.0) * d;
}
fn triangleClosest(p: vec3f, a: vec3f, b: vec3f, c: vec3f) -> vec3f {
    let ab = b - a; let ac = c - a;
    let nrm = vec3f(ab.y * ac.z - ab.z * ac.y, ab.z * ac.x - ab.x * ac.z, ab.x * ac.y - ab.y * ac.x);
    let area2 = len2(nrm); let ap = p - a;
    if (area2 > 0.0) {
        let v = ((ap.y * ac.z - ap.z * ac.y) * nrm.x + (ap.z * ac.x - ap.x * ac.z) * nrm.y + (ap.x * ac.y - ap.y * ac.x) * nrm.z) / area2;
        let w = ((ab.y * ap.z - ab.z * ap.y) * nrm.x + (ab.z * ap.x - ab.x * ap.z) * nrm.y + (ab.x * ap.y - ab.y * ap.x) * nrm.z) / area2;
        let uu = 1.0 - v - w;
        if (min(uu, min(v, w)) >= 0.0) { return vec3f(uu, v, w); }
    }
    var V = array<vec3f, 3>(a, b, c);
    var bary = vec3f(1.0, 0.0, 0.0);
    var best = len2(p - a);
    for (var i = 0u; i < 3u; i++) {
        let j = (i + 1u) % 3u; let e = V[j] - V[i]; let l2 = len2(e);
        if (l2 > 0.0) {
            let t = clamp(dot(p - V[i], e) / l2, 0.0, 1.0);
            let q = V[i] + t * e; let d = len2(p - q);
            if (d < best) { best = d; bary = vec3f(0.0); bary[i] = 1.0 - t; bary[j] = t; }
        }
    }
    return bary;
}
fn edgeEdgeClosest(p1: vec3f, q1: vec3f, p2: vec3f, q2: vec3f, eps: f32) -> vec2f {
    let d1 = q1 - p1; let d2 = q2 - p2; let r = p1 - p2;
    let a = dot(d1, d1); let e = dot(d2, d2); let f = dot(d2, r);
    var s = 0.0; var t = 0.0;
    let degen1 = a <= eps; let degen2 = e <= eps;
    if (degen1 && degen2) { }
    else if (degen1) { t = clamp(f / e, 0.0, 1.0); }
    else if (degen2) { s = clamp(-dot(d1, r) / a, 0.0, 1.0); }
    else {
        let c = dot(d1, r); let b = dot(d1, d2); let denom = a * e - b * b;
        var sInit = 0.0;
        if (denom > 0.0) { sInit = clamp((b * f - c * e) / denom, 0.0, 1.0); }
        let tInit = (b * sInit + f) / e;
        if (tInit < 0.0) { s = clamp(-c / a, 0.0, 1.0); }
        else if (tInit > 1.0) { s = clamp((b - c) / a, 0.0, 1.0); t = 1.0; }
        else { s = sInit; t = tInit; }
    }
    return vec2f(s, t);
}
fn vtSeparator(v: vec3f, a: vec3f, b: vec3f, c: vec3f, eps: f32) -> Sep {
    let bc = triangleClosest(v, a, b, c);
    let closest = bc.x * a + bc.y * b + bc.z * c;
    let pos = array<vec3f, 2>(v, v); let neg = array<vec3f, 3>(a, b, c);
    var best = certifyU(v - closest, pos, 1u, neg, 3u);
    if (best.valid && best.gap >= 2.0 * eps) { return best; }
    if (!best.valid) { best = Sep(false, vec3f(0.0), a, 0.0); }
    let fn0 = featureCross(b - a, c - a);
    for (var i = 0u; i < 4u; i++) {
        var axis = fn0;
        if (i == 1u) { axis = cross(fn0, b - a); } else if (i == 2u) { axis = cross(fn0, c - a); } else if (i == 3u) { axis = cross(fn0, c - b); }
        let r = certifyU(axis, pos, 1u, neg, 3u);
        if (r.valid && r.gap > best.gap) { best = r; }
    }
    return best;
}
fn eeSeparator(a0: vec3f, a1: vec3f, b0: vec3f, b1: vec3f, eps: f32) -> Sep {
    let da = a1 - a0; let db = b1 - b0;
    let st = edgeEdgeClosest(a0, a1, b0, b1, SMALL * SMALL);
    let axis0 = (a0 + st.x * da) - (b0 + st.y * db);
    let pos = array<vec3f, 2>(a0, a1); let neg = array<vec3f, 3>(b0, b1, b1);
    var best = certifyU(axis0, pos, 2u, neg, 2u);
    if (best.valid && best.gap >= 2.0 * eps) { return best; }
    if (!best.valid) { best.gap = 0.0; }
    let da2 = len2(da); let db2 = len2(db); let crossAxis = featureCross(db, da);
    for (var i = 1u; i < 8u; i++) {
        var axis = crossAxis;
        if (i == 2u) { axis = a0 - closestOnSegment(a0, b0, b1); }
        else if (i == 3u) { axis = a1 - closestOnSegment(a1, b0, b1); }
        else if (i == 4u) { axis = closestOnSegment(b0, a0, a1) - b0; }
        else if (i == 5u) { axis = closestOnSegment(b1, a0, a1) - b1; }
        else if (i == 6u) { axis = select(vec3f(0.0), axis0 - (dot(axis0, da) / da2) * da, da2 > SMALL * SMALL); }
        else if (i == 7u) { axis = select(vec3f(0.0), axis0 - (dot(axis0, db) / db2) * db, db2 > SMALL * SMALL); }
        let r = certifyU(axis, pos, 2u, neg, 2u);
        if (r.valid && r.gap > best.gap) { best = r; }
    }
    return best;
}
fn divisionPlane(n: vec3f, support: vec3f, gap: f32, posApproach: f32, negApproach: f32, eps: f32) -> vec3f {
    var ratio = 0.5;
    if (gap >= 2.0 * eps) {
        let total = posApproach + negApproach;
        if (total > 0.0) { ratio = negApproach / total; }
        let lo = max(0.05, eps / gap);
        ratio = min(max(ratio, lo), 1.0 - lo);
    }
    return support + (ratio * gap) * n;
}
fn truncT(v: vec3f, dv: vec3f, n: vec3f, d: vec3f, gamma: f32, minDist: f32) -> f32 {
    let s0 = dot(n, v - d) - minDist; let s1 = s0 + dot(n, dv);
    if (s0 < 0.0) { return select(0.0, 1.0, s1 >= s0); }
    if (s1 >= 0.0) { return 1.0; }
    return min(max(s0 / (s0 - s1) * gamma, 0.0), 1.0);
}
fn clip(i: u32, p: vec3f, d: vec3f, n: vec3f, plane: vec3f, eps: f32) {
    let t = truncT(p, d, n, plane, u.gamma, eps);
    if (t < 1.0) { atomicMin(&fr[i], select(bitcast<u32>(t), 0u, t <= 0.0)); }
}
fn pairEps(a: vec3f, b: vec3f, c: vec3f, d: vec3f) -> f32 { return sepEps(max(1.0, max(max(amax(a), amax(b)), max(amax(c), amax(d))))); }

@compute @workgroup_size(${WG})
fn main(@builtin(global_invocation_id) gid: vec3u) {
    let k = gid.x;
    if (k >= u.nvt + u.nee) { return; }
    let gamma = u.gamma;
    if (k < u.nvt) {
        let v = pairs[2u * k]; let f = pairs[2u * k + 1u];
        let i0 = faces[3u * f]; let i1 = faces[3u * f + 1u]; let i2 = faces[3u * f + 2u];
        let pv = P(v); let dv = D(v);
        let p0 = P(i0); let p1 = P(i1); let p2 = P(i2); let d0 = D(i0); let d1 = D(i1); let d2 = D(i2);
        let bv = expandBox(pv, pv, sqrt(len2(dv)));
        let bt = expandBox(min(p0, min(p1, p2)), max(p0, max(p1, p2)), sqrt(max(len2(d0), max(len2(d1), len2(d2)))));
        if (separated(bv, bt)) { return; }
        if (len2(dv) == 0.0 && len2(d0) == 0.0 && len2(d1) == 0.0 && len2(d2) == 0.0) { return; }
        let eps = pairEps(pv, p0, p1, p2);
        let sep = vtSeparator(pv, p0, p1, p2, eps);
        if (!(sep.gap > 0.0)) { return; }
        let vApp = max(-dot(sep.n, dv), 0.0);
        let tApp = max(max(dot(sep.n, d0), dot(sep.n, d1)), max(dot(sep.n, d2), 0.0));
        let plane = divisionPlane(sep.n, sep.support, sep.gap, vApp, tApp, eps);
        let ng = -1.0 * sep.n;
        clip(v, pv, dv, sep.n, plane, eps);
        clip(i0, p0, d0, ng, plane, eps); clip(i1, p1, d1, ng, plane, eps); clip(i2, p2, d2, ng, plane, eps);
        return;
    }
    let q = k - u.nvt;
    let ea = pairs[2u * u.nvt + 2u * q]; let eb = pairs[2u * u.nvt + 2u * q + 1u];
    let i0 = edges[2u * ea]; let i1 = edges[2u * ea + 1u]; let i2 = edges[2u * eb]; let i3 = edges[2u * eb + 1u];
    let p0 = P(i0); let p1 = P(i1); let p2 = P(i2); let p3 = P(i3);
    let d0 = D(i0); let d1 = D(i1); let d2 = D(i2); let d3 = D(i3);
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
`;

// Pairs as one u32 array: [v, f] for each vertex-triangle pair, then [ea, eb] for each edge-edge pair.
export function packPairs(pairs) {
    const nvt = pairs.vt.length, nee = pairs.ee.length, out = new Uint32Array(2 * (nvt + nee));
    for (let k = 0; k < nvt; k++) { out[2 * k] = pairs.vt[k][0]; out[2 * k + 1] = pairs.vt[k][1]; }
    for (let k = 0; k < nee; k++) { out[2 * (nvt + k)] = pairs.ee[k][0]; out[2 * (nvt + k) + 1] = pairs.ee[k][1]; }
    return { nvt, nee, data: out };
}

export function makeDatGpu(gpu, { BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode, code = DAT_WGSL } = {}) {
    const module = gpu.createShaderModule({ code });
    const pipeline = gpu.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "main" } });
    const size4 = (b) => Math.max(16, Math.ceil(b / 16) * 16);
    const STO = BufferUsage.STORAGE | BufferUsage.COPY_DST;
    let topo = null, sized = null;
    const make = (bytes, usage) => gpu.createBuffer({ size: size4(bytes), usage });
    function topology(faces, edges) {
        if (topo && topo.faces === faces && topo.edges === edges) return topo;
        if (topo) { topo.fb.destroy(); topo.eb.destroy(); }
        const fb = make(4 * faces.length, STO), eb = make(4 * edges.length, STO);
        gpu.queue.writeBuffer(fb, 0, Uint32Array.from(faces)); gpu.queue.writeBuffer(eb, 0, Uint32Array.from(edges));
        return (topo = { faces, edges, fb, eb });
    }
    function buffers(n, npairs) {
        if (sized && sized.n === n && sized.cap >= npairs) return sized;
        if (sized) for (const b of sized.list) b.destroy();
        const cap = Math.max(npairs, 1024);
        const uni = make(16, BufferUsage.UNIFORM | BufferUsage.COPY_DST), org = make(12 * n, STO), dsp = make(12 * n, STO);
        const prs = make(8 * cap, STO), frb = make(4 * n, STO | BufferUsage.COPY_SRC), read = make(4 * n, BufferUsage.COPY_DST | BufferUsage.MAP_READ);
        return (sized = { n, cap, uni, org, dsp, prs, frb, read, list: [uni, org, dsp, prs, frb, read], bind: null, topo: null });
    }
    return {
        code,
        async fractions(origin, disp, pairs, faces, edges, gamma) {
            const n = origin.length / 3, packed = packPairs(pairs), np = packed.nvt + packed.nee;
            if (np === 0) return new Float64Array(n).fill(1);
            const T = topology(faces, edges), B = buffers(n, np);
            if (!B.bind || B.topo !== T) {
                B.bind = gpu.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [
                    { binding: 0, resource: { buffer: B.uni } }, { binding: 1, resource: { buffer: B.org } }, { binding: 2, resource: { buffer: B.dsp } },
                    { binding: 3, resource: { buffer: B.prs } }, { binding: 4, resource: { buffer: T.fb } }, { binding: 5, resource: { buffer: T.eb } },
                    { binding: 6, resource: { buffer: B.frb } }] });
                B.topo = T;
            }
            const uni = new ArrayBuffer(16), dv = new DataView(uni);
            dv.setUint32(0, packed.nvt, true); dv.setUint32(4, packed.nee, true); dv.setFloat32(8, gamma, true);
            gpu.queue.writeBuffer(B.uni, 0, uni);
            gpu.queue.writeBuffer(B.org, 0, Float32Array.from(origin));
            gpu.queue.writeBuffer(B.dsp, 0, Float32Array.from(disp));
            gpu.queue.writeBuffer(B.prs, 0, packed.data);
            gpu.queue.writeBuffer(B.frb, 0, new Uint32Array(n).fill(ONE_BITS));
            const enc = gpu.createCommandEncoder(), pass = enc.beginComputePass();
            pass.setPipeline(pipeline); pass.setBindGroup(0, B.bind); pass.dispatchWorkgroups(Math.ceil(np / WG)); pass.end();
            enc.copyBufferToBuffer(B.frb, 0, B.read, 0, 4 * n);
            gpu.queue.submit([enc.finish()]);
            await B.read.mapAsync(MapMode.READ);
            const f = new Float32Array(B.read.getMappedRange().slice(0, 4 * n));   // the buffer is rounded up to 16 bytes: read n, not its size
            B.read.unmap();
            return Float64Array.from(f);
        },
        destroy() { if (sized) for (const b of sized.list) b.destroy(); if (topo) { topo.fb.destroy(); topo.eb.destroy(); } sized = topo = null; },
    };
}
