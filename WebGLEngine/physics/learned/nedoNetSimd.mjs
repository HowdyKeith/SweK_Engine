// WebGLEngine/physics/learned/nedoNetSimd.mjs -- H129 (brain/HEAD_TO_HEAD.md)
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S FORWARD PASS WITH ITS DENSE LAYERS IN WEBASSEMBLY SIMD, BIT-IDENTICAL TO nedoNet.forward.
//
// The dense layers whose width is a multiple of 8 (every hidden layer: 96 and 384 wide) run in a WebAssembly module
// generated at load time by the small byte encoder below -- no toolchain, nothing binary in the tree. Each f64x2 lane
// holds one output; a block is two rows by eight outputs (eight v128 accumulators). Every output still starts at 0,
// adds x[i] * w[i] for i = 0, 1, ..., I-1 in that order with a separate multiply and add (plain SIMD has no fused
// multiply-add), then adds the bias -- exactly nedoNet's linear(), so it rounds the same way bit for bit. The weights
// are transposed once per mesh so each lane pair loads contiguously.
//
// Everything else -- activations, LayerNorm, the graph mean, the two 3-wide heads -- is nedoNetFast's JavaScript,
// run on Float64Array views into the module's memory (which never grows after set-up, so the views stay valid).
// simdAvailable() says whether this engine validates the module; callers keep nedoNetFast where it does not.
// ---------------------------------------------------------------------------------------------------------------
import { NEDO_WIDTH, MIN_LOG_SCALE, F64_TINY, erf, freeRms } from "./nedoNet.mjs";
import { linearInto, makeFastForward } from "./nedoNetFast.mjs";

const silu = (v) => v / (1 + Math.exp(-v));
const gelu = (v) => 0.5 * v * (1 + erf(v * Math.SQRT1_2));
const softClip = (v) => 10 * Math.tanh(v / 10);

// ---------- a minimal WebAssembly encoder ----------
const uleb = (n) => { const o = []; do { let b = n & 0x7f; n >>>= 7; if (n) b |= 0x80; o.push(b); } while (n); return o; };
const sleb = (n) => { const o = []; for (;;) { const b = n & 0x7f; n >>= 7; if ((n === 0 && !(b & 0x40)) || (n === -1 && (b & 0x40))) { o.push(b); return o; } o.push(b | 0x80); } };
const section = (id, body) => [id, ...uleb(body.length), ...body];
const vec = (items) => [...uleb(items.length), ...items.flat()];
const I32 = 0x7f, V128 = 0x7b;
const op = {
    block: [0x02, 0x40], loop: [0x03, 0x40], end: [0x0b], br: (d) => [0x0c, ...uleb(d)], brIf: (d) => [0x0d, ...uleb(d)],
    get: (l) => [0x20, ...uleb(l)], set: (l) => [0x21, ...uleb(l)],
    i32: (v) => [0x41, ...sleb(v)], add: [0x6a], mul: [0x6c], geU: [0x4f],
    f64load: (off = 0) => [0x2b, 3, ...uleb(off)],
    vload: (off = 0) => [0xfd, ...uleb(0x00), 3, ...uleb(off)], vstore: (off = 0) => [0xfd, ...uleb(0x0b), 3, ...uleb(off)],
    vzero: [0xfd, ...uleb(0x0c), ...new Array(16).fill(0)], splat: [0xfd, ...uleb(0x14)], vadd: [0xfd, ...uleb(0xf0)], vmul: [0xfd, ...uleb(0xf2)],
};

// linear<rows>(x, R, I, wt, b, O, y): byte offsets; rows = 2 walks row pairs (R even), rows = 1 one row at a time.
// y[r*O + o] = b[o] + sum_i x[r*I + i] wt[i*O + o], i in order; O a multiple of 8.
function linearBody(rows) {
    // params 0..6: x R I wt b O y; i32 locals 7..: r o i px qx wp yo bo ; v128 locals: acc[8], p, q, w[4]
    const [X, R, I, WT, B, O, Y] = [0, 1, 2, 3, 4, 5, 6], [r, o, i, px, qx, wp, yo, bo] = [7, 8, 9, 10, 11, 12, 13, 14];
    const ACC = (k) => 15 + k, P = 23, Q = 24, W = (k) => 25 + k;
    const nAcc = 4 * rows, c = [];
    const emit = (...xs) => { for (const x of xs) c.push(...x); };
    emit(op.i32(0), op.set(r));
    emit(op.block, op.loop);                                                     // rows
    emit(op.get(r), op.get(R), op.geU, op.brIf(1));
    emit(op.i32(0), op.set(o));
    emit(op.block, op.loop);                                                     // output blocks of 8
    emit(op.get(o), op.get(O), op.geU, op.brIf(1));
    for (let k = 0; k < nAcc; k++) emit(op.vzero, op.set(ACC(k)));
    emit(op.get(X), op.get(r), op.get(I), op.mul, op.i32(8), op.mul, op.add, op.set(px));            // px = x + r*I*8
    if (rows === 2) emit(op.get(px), op.get(I), op.i32(8), op.mul, op.add, op.set(qx));             // qx = px + I*8
    emit(op.get(WT), op.get(o), op.i32(8), op.mul, op.add, op.set(wp));                            // wp = wt + o*8
    emit(op.i32(0), op.set(i));
    emit(op.block, op.loop);                                                     // the inner product, i in order
    emit(op.get(i), op.get(I), op.geU, op.brIf(1));
    emit(op.get(px), op.f64load(0), op.splat, op.set(P));
    if (rows === 2) emit(op.get(qx), op.f64load(0), op.splat, op.set(Q));
    for (let k = 0; k < 4; k++) emit(op.get(wp), op.vload(16 * k), op.set(W(k)));
    for (let k = 0; k < 4; k++) emit(op.get(ACC(k)), op.get(P), op.get(W(k)), op.vmul, op.vadd, op.set(ACC(k)));
    if (rows === 2) for (let k = 0; k < 4; k++) emit(op.get(ACC(4 + k)), op.get(Q), op.get(W(k)), op.vmul, op.vadd, op.set(ACC(4 + k)));
    emit(op.get(px), op.i32(8), op.add, op.set(px));
    if (rows === 2) emit(op.get(qx), op.i32(8), op.add, op.set(qx));
    emit(op.get(wp), op.get(O), op.i32(8), op.mul, op.add, op.set(wp));
    emit(op.get(i), op.i32(1), op.add, op.set(i));
    emit(op.br(0), op.end, op.end);
    // y = acc + b, row by row
    emit(op.get(B), op.get(o), op.i32(8), op.mul, op.add, op.set(bo));
    for (let row = 0; row < rows; row++) {
        emit(op.get(Y), op.get(r), op.i32(row), op.add, op.get(O), op.mul, op.get(o), op.add, op.i32(8), op.mul, op.add, op.set(yo));
        for (let k = 0; k < 4; k++) emit(op.get(yo), op.get(ACC(4 * row + k)), op.get(bo), op.vload(16 * k), op.vadd, op.vstore(16 * k));
    }
    emit(op.get(o), op.i32(8), op.add, op.set(o));
    emit(op.br(0), op.end, op.end);
    emit(op.get(r), op.i32(rows), op.add, op.set(r));
    emit(op.br(0), op.end, op.end, op.end);
    const locals = [[8, I32], [14, V128]].map(([nn, t]) => [...uleb(nn), t]);
    const body = [...vec(locals), ...c];
    return [...uleb(body.length), ...body];
}

/** The module's bytes: memory of `pages` 64 KiB pages exported as "m", functions "l2" and "l1". */
export function moduleBytes(pages) {
    const type = [0x60, ...vec([[I32], [I32], [I32], [I32], [I32], [I32], [I32]]), 0];
    const name = (s) => [...uleb(s.length), ...[...s].map((ch) => ch.charCodeAt(0))];
    return new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
        ...section(1, vec([type])),
        ...section(3, vec([[0], [0]])),
        ...section(5, vec([[0x01, ...uleb(pages), ...uleb(pages)]])),
        ...section(7, vec([[...name("m"), 0x02, 0], [...name("l2"), 0x00, 0], [...name("l1"), 0x00, 1]])),
        ...section(10, vec([linearBody(2), linearBody(1)])),
    ]);
}

let available = null;
/** Whether this engine has WebAssembly with 128-bit SIMD (validates the module). */
export function simdAvailable() {
    if (available === null) { try { available = typeof WebAssembly === "object" && WebAssembly.validate(moduleBytes(1)); } catch { available = false; } }
    return available;
}

function layerNormInto(y, x, R, C, w, b) {
    for (let r = 0; r < R; r++) {
        const o = r * C;
        let mean = 0; for (let c = 0; c < C; c++) mean += x[o + c]; mean /= C;
        let v = 0; for (let c = 0; c < C; c++) { const d = x[o + c] - mean; v += d * d; } v /= C;
        const s = 1 / Math.sqrt(v + 1e-5);
        for (let c = 0; c < C; c++) y[o + c] = (x[o + c] - mean) * s * w[c] + b[c];
    }
    return y;
}

// H129's switch-over: the SIMD network where this engine has WebAssembly SIMD, nedoNetFast otherwise. The two are
// bit-identical (H129 checks 1-2), so a caller's results do not depend on which one it got.
export function makeBestForward(W, n, graph) { return simdAvailable() ? makeSimdForward(W, n, graph) : makeFastForward(W, n, graph); }

// A forward pass for one mesh, as nedoNetFast.makeFastForward. Throws where simdAvailable() is false.
export function makeSimdForward(W, n, graph) {
    if (!simdAvailable()) throw new Error("nedoNetSimd: this engine has no WebAssembly SIMD; use nedoNetFast");
    const C = NEDO_WIDTH;
    if (graph.length !== n) throw new Error("nedoNetSimd: graph has " + graph.length + " lists for " + n + " vertices");
    const start = new Int32Array(n + 1);
    for (let v = 0; v < n; v++) start[v + 1] = start[v] + graph[v].length;
    const nbr = new Int32Array(start[n]);
    for (let v = 0; v < n; v++) graph[v].forEach((u, k) => { nbr[start[v] + k] = u; });
    const w = (k) => { if (!W[k]) throw new Error("nedoNetSimd: no tensor " + k); return W[k]; };
    // the layers the module runs: [weight, bias, I, O]
    const L = {
        e0: [w("input_encoder.0.weight"), w("input_encoder.0.bias"), 9, C], e2: [w("input_encoder.2.weight"), w("input_encoder.2.bias"), C, C],
        p: [w("blocks.0.projection.weight"), w("blocks.0.projection.bias"), C, C], m0: [w("blocks.0.mlp.0.weight"), w("blocks.0.mlp.0.bias"), C, 4 * C],
        m2: [w("blocks.0.mlp.2.weight"), w("blocks.0.mlp.2.bias"), 4 * C, C], d0: [w("direction_head.0.weight"), w("direction_head.0.bias"), C, C],
        s0: [w("scale_head.0.weight"), w("scale_head.0.bias"), C, C],
    };
    const T = {
        n1w: w("blocks.0.norm1.weight"), n1b: w("blocks.0.norm1.bias"), n2w: w("blocks.0.norm2.weight"), n2b: w("blocks.0.norm2.bias"),
        onw: w("output_norm.weight"), onb: w("output_norm.bias"), d2w: w("direction_head.2.weight"), d2b: w("direction_head.2.bias"),
        s2w: w("scale_head.2.weight"), s2b: w("scale_head.2.bias"),
    };
    // memory plan, in float64 slots (every block a multiple of 2, so v128 loads stay 16-byte aligned)
    let top = 0; const at = (len) => { const s = top; top += len + (len & 1); return s; };
    const lay = {};
    for (const [k, [wt, , I, O]] of Object.entries(L)) { if (wt.length !== I * O) throw new Error("nedoNetSimd: " + k + " is not " + O + " x " + I); lay[k] = { wt: at(I * O), b: at(O), I, O }; }
    const buf = { feat: at(9 * n), t: at(n * C), h: at(n * C), nrm: at(n * C), mean: at(n * C), wide: at(n * 4 * C), d1: at(n * C), pooled: at(C), s1: at(C) };
    const pages = Math.ceil((top * 8) / 65536) + 1;
    const inst = new WebAssembly.Instance(new WebAssembly.Module(moduleBytes(pages)), {});
    const mem = new Float64Array(inst.exports.m.buffer), l2 = inst.exports.l2, l1 = inst.exports.l1;
    for (const [k, [wt, b, I, O]] of Object.entries(L)) {
        const s = lay[k];
        for (let o = 0; o < O; o++) for (let i = 0; i < I; i++) mem[s.wt + i * O + o] = wt[o * I + i];   // transposed: wt[i*O + o]
        mem.set(b, s.b);
    }
    const view = (k, len) => mem.subarray(buf[k], buf[k] + len);
    const feat = view("feat", 9 * n), t = view("t", n * C), h = view("h", n * C), nrm = view("nrm", n * C), mean = view("mean", n * C);
    const wide = view("wide", n * 4 * C), d1 = view("d1", n * C), pooled = view("pooled", C), s1 = view("s1", C);
    const raw = new Float64Array(3 * n), dir = new Float64Array(3 * n), s2 = new Float64Array(3);
    // y = layer(x) over R rows: pairs in l2, an odd last row in l1
    const lin = (k, xKey, R, yKey) => {
        const s = lay[k], x8 = buf[xKey] * 8, y8 = buf[yKey] * 8, pairs = R & ~1;
        if (pairs) l2(x8, pairs, s.I, s.wt * 8, s.b * 8, s.O, y8);
        if (R & 1) l1(x8 + pairs * s.I * 8, 1, s.I, s.wt * 8, s.b * 8, s.O, y8 + pairs * s.O * 8);
    };
    return function forward(input, pinned) {
        if (pinned.length !== n) throw new Error("nedoNetSimd: built for " + n + " vertices, called with " + pinned.length);
        raw.fill(0);
        for (let v = 0; v < n; v++) if (!pinned[v]) for (let q = 0; q < 3; q++) raw[3 * v + q] = input.gradient[3 * v + q];
        const rms = freeRms(raw, pinned);
        const sc0 = Math.max(Math.exp(input.logScale[0]), F64_TINY), sc1 = Math.max(Math.exp(input.logScale[1]), F64_TINY), sc2 = Math.max(Math.exp(input.logScale[2]), F64_TINY);
        const sc = [sc0, sc1, sc2];
        for (let v = 0; v < n; v++) {
            const p = pinned[v];
            for (let q = 0; q < 3; q++) {
                feat[9 * v + q] = softClip(raw[3 * v + q] / rms);
                feat[9 * v + 3 + q] = softClip((p ? 0 : input.lastGradient[3 * v + q]) / rms);
                feat[9 * v + 6 + q] = softClip((p ? 0 : input.lastUpdate[3 * v + q]) / sc[q]);
            }
        }
        lin("e0", "feat", n, "t");
        for (let i = 0; i < n * C; i++) t[i] = silu(t[i]);
        lin("e2", "t", n, "h");
        layerNormInto(nrm, h, n, C, T.n1w, T.n1b);
        mean.fill(0);
        for (let v = 0; v < n; v++) {
            const o = v * C, a = start[v], e = start[v + 1];
            for (let k = a; k < e; k++) { const uo = nbr[k] * C; for (let c = 0; c < C; c++) mean[o + c] += nrm[uo + c]; }
            const len = e - a;
            for (let c = 0; c < C; c++) mean[o + c] /= len;
        }
        lin("p", "mean", n, "t");
        for (let i = 0; i < n * C; i++) h[i] += t[i];
        layerNormInto(nrm, h, n, C, T.n2w, T.n2b);
        lin("m0", "nrm", n, "wide");
        for (let i = 0; i < n * 4 * C; i++) wide[i] = gelu(wide[i]);
        lin("m2", "wide", n, "t");
        for (let i = 0; i < n * C; i++) h[i] += t[i];
        layerNormInto(nrm, h, n, C, T.onw, T.onb);
        lin("d0", "nrm", n, "d1");
        for (let i = 0; i < n * C; i++) d1[i] = silu(d1[i]);
        linearInto(dir, d1, n, C, T.d2w, T.d2b, 3);
        for (let i = 0; i < 3 * n; i++) dir[i] = Math.tanh(dir[i]);
        pooled.fill(0);
        for (let v = 0; v < n; v++) for (let c = 0; c < C; c++) pooled[c] += nrm[v * C + c];
        for (let c = 0; c < C; c++) pooled[c] /= n;
        lin("s0", "pooled", 1, "s1");
        for (let c = 0; c < C; c++) s1[c] = silu(s1[c]);
        linearInto(s2, s1, 1, C, T.s2w, T.s2b, 3);
        const logScale = [0, 1, 2].map((q) => Math.max(input.logScale[q] + (2 * Math.tanh(s2[q] / 2) - 1), MIN_LOG_SCALE));
        const update = new Float64Array(3 * n);
        for (let v = 0; v < n; v++) for (let q = 0; q < 3; q++) update[3 * v + q] = Math.exp(logScale[q]) * dir[3 * v + q];
        return { update, logScale, rawGradient: Float64Array.from(raw), direction: Float64Array.from(dir) };
    };
}
