// WebGLEngine/physics/learned/nedoWgsl.mjs -- H98
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S LEARNED OPTIMIZER, ITS FORWARD PASS, AS ONE WGSL COMPUTE DISPATCH.
//
// The same network as physics/learned/nedoNet.mjs (NeDO, github.com/zhojyu/nedo, commit 5f9e94f, Apache-2.0 -- see
// physics/learned/nedo/NOTICE), in float32 on the device, in the port's operation order where it can be kept:
// the free-vertex RMS (two reductions), the nine soft-clipped features, the 9->96->96 encoder, the mean-neighbour
// block (LayerNorm, projection, LayerNorm, 96->384->96 GELU MLP), the output LayerNorm, the 96->96->3 direction head,
// the pooled 96->96->3 scale head and the log-scale controller.
//
// ONE WORKGROUP OF 256 INVOCATIONS RUNS THE WHOLE PASS, phase by phase with storage barriers between them. The
// sheets this serves are hundreds of vertices; one workgroup keeps every reduction on the device with no second
// dispatch and no atomics, and one submission per network call is what the page needs. A mesh of tens of thousands
// of vertices would want the phases split into dispatches; that is not this round.
//
// The kernel is generated from the weights' manifest: every tensor's offset into the one weights buffer is a
// constant in the WGSL, so a different checkpoint of the same architecture (H99's, H100's) is a different string.
//
// Bindings (group 0): 0 `scr` read_write (the update, the new log scale, then scratch), 1 `U` uniform (n),
// 2 `W` the weights, 3 `inp` (gradient, last gradient, last update, log scale), 4 `topo` (pinned, CSR row starts,
// neighbour list). Fixed indices, so the native harness (bindings by index) and a named-buffer runner agree.
//
// makeNedoGpu() builds its own pipeline and keeps its buffers, rather than going through render/computeRun.mjs:
// computeRun uploads every buffer and reads back every read_write buffer on each dispatch, and the 454 KB of
// weights should be uploaded once and only the update read back (render/snowGpu.mjs is the precedent).
// ---------------------------------------------------------------------------------------------------------------

export const WG = 256;
export const WIDTH = 96;
export const TENSORS = Object.freeze([
    "input_encoder.0.weight", "input_encoder.0.bias", "input_encoder.2.weight", "input_encoder.2.bias",
    "blocks.0.norm1.weight", "blocks.0.norm1.bias", "blocks.0.projection.weight", "blocks.0.projection.bias",
    "blocks.0.norm2.weight", "blocks.0.norm2.bias", "blocks.0.mlp.0.weight", "blocks.0.mlp.0.bias",
    "blocks.0.mlp.2.weight", "blocks.0.mlp.2.bias", "output_norm.weight", "output_norm.bias",
    "direction_head.0.weight", "direction_head.0.bias", "direction_head.2.weight", "direction_head.2.bias",
    "scale_head.0.weight", "scale_head.0.bias", "scale_head.2.weight", "scale_head.2.bias"]);

const ident = (name) => "O_" + name.replace(/[^A-Za-z0-9]/g, "_");

// The scratch layout, in floats, for n vertices. Offsets are computed in the kernel from n the same way.
export function layout(n) {
    const o = {};
    let at = 0;
    const put = (k, len) => { o[k] = at; at += len; };
    put("update", 3 * n); put("logScale", 4); put("feat", 9 * n); put("h", WIDTH * n); put("a", WIDTH * n);
    put("b", 4 * WIDTH * n); put("pooled", WIDTH); put("s1", WIDTH); put("rms", 4);
    o.total = at;
    return o;
}

// The kernel's constants, bindings and helper functions, everything before its entry point. H119's phase-split kernel
// (physics/learned/nedoWgslWide.mjs) is built on the same text, so the two run the same arithmetic per element.
export function kernelPreamble(manifest) {
    const byName = new Map(manifest.tensors.map((t) => [t.name, t]));
    for (const name of TENSORS) if (!byName.has(name)) throw new Error("nedoWgsl: the manifest has no tensor " + name);
    if (manifest.config && manifest.config.width !== undefined && manifest.config.width !== WIDTH) throw new Error("nedoWgsl: width " + manifest.config.width + ", the kernel is built for " + WIDTH);
    const consts = TENSORS.map((name) => `const ${ident(name)}: u32 = ${byName.get(name).offset}u;`).join("\n");
    return `${consts}
const WG: u32 = ${WG}u;
const C: u32 = ${WIDTH}u;
const TINY: f32 = 1.1754944e-38;
const MIN_LOG_SCALE: f32 = -20.0;

struct Uniforms { n: u32, p1: u32, p2: u32, p3: u32 };
@group(0) @binding(0) var<storage, read_write> scr: array<f32>;
@group(0) @binding(1) var<uniform> U: Uniforms;
@group(0) @binding(2) var<storage, read> W: array<f32>;
@group(0) @binding(3) var<storage, read> inp: array<f32>;
@group(0) @binding(4) var<storage, read> topo: array<u32>;

var<workgroup> red: array<f32, ${WG}>;
var<workgroup> redB: array<f32, ${WG}>;

fn tanh_(x: f32) -> f32 { let e = exp(-2.0 * abs(x)); let t = (1.0 - e) / (1.0 + e); return select(t, -t, x < 0.0); }
fn silu(v: f32) -> f32 { return v / (1.0 + exp(-v)); }
// erf in float32: the JavaScript port's all-positive series for exp(x^2) erf(x), used up to |x| = 3.9, where erf
// rounds to 1 in float32. (Abramowitz and Stegun 7.1.26 was tried first: the largest update difference on H97's
// fixtures was 9.3e-6 of the largest update with it and 8.7e-6 with this -- float32 sums, not erf, set the floor.)
fn erf_(x: f32) -> f32 {
    let a = abs(x);
    if (a >= 3.9) { return select(1.0, -1.0, x < 0.0); }
    let x2 = 2.0 * a * a;
    var term = a; var sum = a;
    for (var k = 1u; k < 60u; k++) { term *= x2 / f32(2u * k + 1u); sum += term; if (term < sum * 1e-8) { break; } }
    let y = min(1.1283791670955126 * exp(-a * a) * sum, 1.0);
    return select(y, -y, x < 0.0);
}
fn gelu(v: f32) -> f32 { return 0.5 * v * (1.0 + erf_(v * 0.70710678118654752)); }
fn softClip(v: f32) -> f32 { return 10.0 * tanh_(v / 10.0); }

fn L_update() -> u32 { return 0u; }
fn L_logScale() -> u32 { return 3u * U.n; }
fn L_feat() -> u32 { return L_logScale() + 4u; }
fn L_h() -> u32 { return L_feat() + 9u * U.n; }
fn L_a() -> u32 { return L_h() + C * U.n; }
fn L_b() -> u32 { return L_a() + C * U.n; }
fn L_pooled() -> u32 { return L_b() + 4u * C * U.n; }
fn L_s1() -> u32 { return L_pooled() + C; }
fn L_rms() -> u32 { return L_s1() + C; }
fn I_grad() -> u32 { return 0u; }
fn I_lastGrad() -> u32 { return 3u * U.n; }
fn I_lastUpd() -> u32 { return 6u * U.n; }
fn I_logScale() -> u32 { return 9u * U.n; }
fn T_row() -> u32 { return U.n; }
fn T_col() -> u32 { return 2u * U.n + 1u; }

fn pinnedAt(v: u32) -> bool { return topo[v] != 0u; }
fn rawGrad(i: u32) -> f32 { return select(inp[I_grad() + i], 0.0, pinnedAt(i / 3u)); }

// LayerNorm of C floats at src (vertex v) into dst, eps 1e-5.
fn layerNorm(src: u32, dst: u32, v: u32, w: u32, b: u32) {
    var mean = 0.0; for (var c = 0u; c < C; c++) { mean += scr[src + v * C + c]; } mean /= f32(C);
    var va = 0.0; for (var c = 0u; c < C; c++) { let d = scr[src + v * C + c] - mean; va += d * d; } va /= f32(C);
    let s = 1.0 / sqrt(va + 1e-5);
    for (var c = 0u; c < C; c++) { scr[dst + v * C + c] = (scr[src + v * C + c] - mean) * s * W[w + c] + W[b + c]; }
}
// One output of a linear layer: b[o] + sum_i x[xo + i] W[wo + o*I + i].
fn dot_(x: u32, I: u32, w: u32, o: u32, b: u32) -> f32 {
    var s = 0.0; let wo = w + o * I; for (var i = 0u; i < I; i++) { s += scr[x + i] * W[wo + i]; } return s + W[b + o];
}
`;
}

export const tensorIdent = ident;

export function nedoKernel(manifest) {
    return `// NeDO forward pass (H98), generated from the weights' manifest.
${kernelPreamble(manifest)}
@compute @workgroup_size(${WG})
fn main(@builtin(local_invocation_index) lid: u32) {
    let n = U.n;
    // 1. NeDO's free_rms: the peak, the free count, then the sum of (raw/peak)^2.
    var peak = 0.0; var free = 0.0;
    for (var v = lid; v < n; v += WG) {
        if (!pinnedAt(v)) { free += 1.0; }
        for (var q = 0u; q < 3u; q++) { peak = max(peak, abs(rawGrad(3u * v + q))); }
    }
    red[lid] = peak; redB[lid] = free;
    workgroupBarrier();
    for (var s = WG / 2u; s > 0u; s >>= 1u) { if (lid < s) { red[lid] = max(red[lid], red[lid + s]); redB[lid] += redB[lid + s]; } workgroupBarrier(); }
    let P = red[0]; let F = redB[0];
    workgroupBarrier();
    let div = select(1.0, P, P > 0.0);
    var sq = 0.0;
    for (var i = lid; i < 3u * n; i += WG) { let s = rawGrad(i) / div; sq += s * s; }
    red[lid] = sq;
    workgroupBarrier();
    for (var s = WG / 2u; s > 0u; s >>= 1u) { if (lid < s) { red[lid] += red[lid + s]; } workgroupBarrier(); }
    let ms = red[0] / max(F * 3.0, 1.0);
    let rms = max(P * sqrt(max(ms, TINY)), TINY);
    if (lid == 0u) { scr[L_rms()] = rms; }
    // 2. The nine features.
    for (var v = lid; v < n; v += WG) {
        let p = pinnedAt(v);
        for (var q = 0u; q < 3u; q++) {
            let sc = max(exp(inp[I_logScale() + q]), TINY);
            scr[L_feat() + 9u * v + q] = softClip(rawGrad(3u * v + q) / rms);
            scr[L_feat() + 9u * v + 3u + q] = softClip(select(inp[I_lastGrad() + 3u * v + q], 0.0, p) / rms);
            scr[L_feat() + 9u * v + 6u + q] = softClip(select(inp[I_lastUpd() + 3u * v + q], 0.0, p) / sc);
        }
    }
    storageBarrier(); workgroupBarrier();
    // 3. The encoder: 9 -> 96 SiLU into b, 96 -> 96 into h.
    for (var k = lid; k < n * C; k += WG) { let v = k / C; let o = k % C;
        scr[L_b() + k] = silu(dot_(L_feat() + 9u * v, 9u, ${ident("input_encoder.0.weight")}, o, ${ident("input_encoder.0.bias")})); }
    storageBarrier(); workgroupBarrier();
    for (var k = lid; k < n * C; k += WG) { let v = k / C; let o = k % C;
        scr[L_h() + k] = dot_(L_b() + C * v, C, ${ident("input_encoder.2.weight")}, o, ${ident("input_encoder.2.bias")}); }
    storageBarrier(); workgroupBarrier();
    // 4. The graph block: norm1 into a, the neighbour mean into b, h += projection(b).
    for (var v = lid; v < n; v += WG) { layerNorm(L_h(), L_a(), v, ${ident("blocks.0.norm1.weight")}, ${ident("blocks.0.norm1.bias")}); }
    storageBarrier(); workgroupBarrier();
    for (var k = lid; k < n * C; k += WG) { let v = k / C; let c = k % C;
        let r0 = topo[T_row() + v]; let r1 = topo[T_row() + v + 1u];
        var s = 0.0; for (var j = r0; j < r1; j++) { s += scr[L_a() + topo[T_col() + j] * C + c]; }
        scr[L_b() + k] = s / f32(r1 - r0); }
    storageBarrier(); workgroupBarrier();
    for (var k = lid; k < n * C; k += WG) { let v = k / C; let o = k % C;
        scr[L_h() + k] += dot_(L_b() + C * v, C, ${ident("blocks.0.projection.weight")}, o, ${ident("blocks.0.projection.bias")}); }
    storageBarrier(); workgroupBarrier();
    // norm2 into a; the MLP 96 -> 384 GELU into b; h += 384 -> 96.
    for (var v = lid; v < n; v += WG) { layerNorm(L_h(), L_a(), v, ${ident("blocks.0.norm2.weight")}, ${ident("blocks.0.norm2.bias")}); }
    storageBarrier(); workgroupBarrier();
    for (var k = lid; k < n * 4u * C; k += WG) { let v = k / (4u * C); let o = k % (4u * C);
        scr[L_b() + k] = gelu(dot_(L_a() + C * v, C, ${ident("blocks.0.mlp.0.weight")}, o, ${ident("blocks.0.mlp.0.bias")})); }
    storageBarrier(); workgroupBarrier();
    for (var k = lid; k < n * C; k += WG) { let v = k / C; let o = k % C;
        scr[L_h() + k] += dot_(L_b() + 4u * C * v, 4u * C, ${ident("blocks.0.mlp.2.weight")}, o, ${ident("blocks.0.mlp.2.bias")}); }
    storageBarrier(); workgroupBarrier();
    // 5. The output norm into a; the direction head: 96 -> 96 SiLU into b, 96 -> 3 tanh into the update slot.
    for (var v = lid; v < n; v += WG) { layerNorm(L_h(), L_a(), v, ${ident("output_norm.weight")}, ${ident("output_norm.bias")}); }
    storageBarrier(); workgroupBarrier();
    for (var k = lid; k < n * C; k += WG) { let v = k / C; let o = k % C;
        scr[L_b() + k] = silu(dot_(L_a() + C * v, C, ${ident("direction_head.0.weight")}, o, ${ident("direction_head.0.bias")})); }
    // 6. The pooled hidden state (every vertex, pinned or not) -- reads a, which nothing above is writing now.
    for (var c = lid; c < C; c += WG) { var s = 0.0; for (var v = 0u; v < n; v++) { s += scr[L_a() + v * C + c]; } scr[L_pooled() + c] = s / f32(n); }
    storageBarrier(); workgroupBarrier();
    for (var k = lid; k < n * 3u; k += WG) { let v = k / 3u; let o = k % 3u;
        scr[L_update() + k] = tanh_(dot_(L_b() + C * v, C, ${ident("direction_head.2.weight")}, o, ${ident("direction_head.2.bias")})); }
    for (var o = lid; o < C; o += WG) { scr[L_s1() + o] = silu(dot_(L_pooled(), C, ${ident("scale_head.0.weight")}, o, ${ident("scale_head.0.bias")})); }
    storageBarrier(); workgroupBarrier();
    if (lid < 3u) {
        let s2 = dot_(L_s1(), C, ${ident("scale_head.2.weight")}, lid, ${ident("scale_head.2.bias")});
        scr[L_logScale() + lid] = max(inp[I_logScale() + lid] + (2.0 * tanh_(s2 / 2.0) - 1.0), MIN_LOG_SCALE);
    }
    storageBarrier(); workgroupBarrier();
    // 7. update = exp(logScale) * direction.
    for (var k = lid; k < n * 3u; k += WG) { scr[L_update() + k] = exp(scr[L_logScale() + k % 3u]) * scr[L_update() + k]; }
}
`;
}

// inp: gradient | last gradient | last update (3n each) | log scale (3), float32.
export function packInput(input, n) {
    const a = new Float32Array(9 * n + 4);
    a.set(input.gradient, 0); a.set(input.lastGradient, 3 * n); a.set(input.lastUpdate, 6 * n);
    for (let q = 0; q < 3; q++) a[9 * n + q] = input.logScale[q];
    return a;
}

// topo: pinned (n) | CSR row starts (n+1) | neighbour list, from nedoNet's meshGraph lists (order kept).
export function packTopology(pinned, graph) {
    const n = pinned.length;
    let m = 0; for (const l of graph) m += l.length;
    const t = new Uint32Array(2 * n + 1 + m);
    for (let v = 0; v < n; v++) t[v] = pinned[v] ? 1 : 0;
    let at = 0;
    for (let v = 0; v < n; v++) { t[n + v] = at; for (const u of graph[v]) t[2 * n + 1 + at++] = u; }
    t[2 * n] = at;
    return t;
}

export const uniformsFor = (n) => new Uint32Array([n, 0, 0, 0]);

// Reads the update and log scale out of the scratch buffer's floats.
export function unpack(scr, n) {
    return { update: Float64Array.from(scr.subarray(0, 3 * n)), logScale: Array.from(scr.subarray(3 * n, 3 * n + 3), Number) };
}

// A device-resident network: the weights uploaded once, the pipeline built once, buffers kept per vertex count.
// gpu: a GPUDevice (the browser's navigator.gpu, or node-webgpu's). bytes: the float32 weights file.
// code: the kernel text, for a gate that runs a deliberately broken one (default: nedoKernel(manifest)).
export function makeNedoGpu(gpu, { manifest, bytes, BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode, code = null }) {
    code = code || nedoKernel(manifest);
    const module = gpu.createShaderModule({ code });
    const pipeline = gpu.createComputePipeline({ layout: "auto", compute: { module, entryPoint: "main" } });
    const wbuf = gpu.createBuffer({ size: bytes.byteLength, usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
    gpu.queue.writeBuffer(wbuf, 0, bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let sized = null;
    const size4 = (b) => Math.max(16, Math.ceil(b / 16) * 16);
    function buffersFor(n, topoLen) {
        if (sized && sized.n === n && sized.topoLen === topoLen) return sized;
        if (sized) for (const b of sized.list) b.destroy();
        const L = layout(n);
        const scr = gpu.createBuffer({ size: size4(4 * L.total), usage: BufferUsage.STORAGE | BufferUsage.COPY_SRC });
        const uni = gpu.createBuffer({ size: 16, usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST });
        const inp = gpu.createBuffer({ size: size4(4 * (9 * n + 4)), usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
        const topo = gpu.createBuffer({ size: size4(4 * topoLen), usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
        const read = gpu.createBuffer({ size: size4(4 * (3 * n + 4)), usage: BufferUsage.COPY_DST | BufferUsage.MAP_READ });
        const bind = gpu.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [
            { binding: 0, resource: { buffer: scr } }, { binding: 1, resource: { buffer: uni } }, { binding: 2, resource: { buffer: wbuf } },
            { binding: 3, resource: { buffer: inp } }, { binding: 4, resource: { buffer: topo } }] });
        gpu.queue.writeBuffer(uni, 0, uniformsFor(n));
        sized = { n, topoLen, scr, uni, inp, topo, read, bind, list: [scr, uni, inp, topo, read], topoKey: null };
        return sized;
    }
    return {
        code,
        async forward(input, pinned, graph, topoPacked = null) {
            const n = pinned.length;
            const topo = topoPacked || packTopology(pinned, graph);
            const B = buffersFor(n, topo.length);
            if (B.topoKey !== topo) { gpu.queue.writeBuffer(B.topo, 0, topo); B.topoKey = topo; }
            gpu.queue.writeBuffer(B.inp, 0, packInput(input, n));
            const enc = gpu.createCommandEncoder();
            const pass = enc.beginComputePass(); pass.setPipeline(pipeline); pass.setBindGroup(0, B.bind); pass.dispatchWorkgroups(1); pass.end();
            enc.copyBufferToBuffer(B.scr, 0, B.read, 0, 4 * (3 * n + 4));
            gpu.queue.submit([enc.finish()]);
            await B.read.mapAsync(MapMode.READ);
            const out = new Float32Array(B.read.getMappedRange().slice(0));
            B.read.unmap();
            const r = unpack(out, n);
            // the raw gradient the solver's history carries: the gradient with pinned vertices zeroed, as the port's
            r.rawGradient = new Float64Array(3 * n);
            for (let v = 0; v < n; v++) if (!pinned[v]) for (let q = 0; q < 3; q++) r.rawGradient[3 * v + q] = input.gradient[3 * v + q];
            return r;
        },
        destroy() { if (sized) for (const b of sized.list) b.destroy(); sized = null; wbuf.destroy(); },
    };
}
