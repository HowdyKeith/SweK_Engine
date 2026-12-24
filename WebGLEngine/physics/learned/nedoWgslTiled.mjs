// WebGLEngine/physics/learned/nedoWgslTiled.mjs -- H176
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S FORWARD PASS WITH NEDO-WEB-SIM'S TILED KERNEL: 32 VERTICES PER WORKGROUP, WEIGHTS HELD IN WORKGROUP MEMORY.
//
// The network stages are ported from NeDO Web Sim (github.com/scottstts/NeDO-Web-Sim, commit 574f9d9, Apache-2.0:
// src/core/gpu/shaders/nnEncode.wgsl and nnUpdate.wgsl; see physics/learned/nedo/NOTICE). What makes them fast, all theirs:
//   - one workgroup of 12 x 8 invocations takes 32 vertices; each invocation owns 8 channels of 4 vertices in vec4s;
//   - a 96 x 96 layer runs in 6 blocks of 16 inputs: the block's activations and weights are copied into workgroup memory
//     once, then every invocation multiplies from there. H134's kernel reads every weight from storage for every vertex;
//   - the 384-wide MLP runs as four 96-wide slices, so its hidden layer is never stored;
//   - erf is a closed form (Abramowitz and Stegun 7.1.26, error 1.5e-7) instead of our series of up to 60 terms.
// What is ours:
//   - the RMS and the final scale are H98's passes (p_rms, p_scale), unchanged;
//   - THE POOLED MEAN USES NO ATOMICS. Theirs adds each workgroup's sum into a few shared slots with a compare-exchange
//     loop, so the order of a float sum depends on scheduling. Here every workgroup has its own slot and t_head adds the
//     slots in order: the same input gives the same bits every time on one device;
//   - one solver group, no sleeping bodies; a mesh with no neighbours at a vertex divides by 1, as theirs does;
//   - the weights are repacked from our manifest, so any checkpoint of this architecture loads (Greener's too).
// NOT bit-identical to H98 / H119 / H134's kernels: the sums run in another order and erf differs. H176 bounds the
// difference against the float64 port. Same contract as makeNedoGpuFused: { code, phases, forward(), destroy() }.
// ---------------------------------------------------------------------------------------------------------------

import { WIDTH, TENSORS, kernelPreamble, packInput, packTopology, uniformsFor, unpack } from "./nedoWgsl.mjs";
import { nedoKernelWide, elementsOf, gridOf } from "./nedoWgslWide.mjs";

export const TILE = 32;   // vertices per workgroup
export const TILED = Object.freeze([["p_rms", "one"], ["t_enc", "tile"], ["t_upd", "tile"], ["t_head", "one"], ["p_scale", "n3"]]);
export const tilesOf = (n) => Math.ceil(n / TILE);
/** Workgroups for a phase, [x, y]: "tile" is one per 32 vertices. */
export function tiledGrid(kind, n) {
    if (kind === "one") return [1, 1];
    if (kind === "tile") { const t = tilesOf(n); if (t <= 65535) return [t, 1]; const y = Math.ceil(t / 65535); return [Math.ceil(t / y), y]; }
    return gridOf(elementsOf(kind, n));
}
/** Floats of scratch: the update (3n), the log scale (4), the RMS (4), then one 96-wide partial sum per tile. */
export const scratchFloats = (n) => 3 * n + 8 + WIDTH * tilesOf(n);
/** vec4s of vertex state: h0 then norm1(h0), 24 a vertex each. */
export const stateVec4s = (n) => 2 * 24 * n;

// The weights as the tiled kernel reads them: a layer's row k holds every output's weight for input k (ours are the other
// way round), in vec4s; a layer wider than 96 outputs is cut into 96-wide slices; 3-wide outputs are padded to 4.
const LAYERS = Object.freeze([["ENC0", "input_encoder.0", 9, 96], ["ENC2", "input_encoder.2", 96, 96], ["PROJ", "blocks.0.projection", 96, 96], ["MLP0", "blocks.0.mlp.0", 96, 384],
    ["MLP2", "blocks.0.mlp.2", 384, 96], ["DIR0", "direction_head.0", 96, 96], ["DIR2", "direction_head.2", 96, 3], ["SCA0", "scale_head.0", 96, 96], ["SCA2", "scale_head.2", 96, 3]]);
const NORMS = Object.freeze([["NORM1", "blocks.0.norm1"], ["NORM2", "blocks.0.norm2"], ["ONORM", "output_norm"]]);

/** { data: Float32Array, at: { NAME_W, NAME_B: offset in vec4s } } from a manifest and its float32 file. */
export function packTiled(manifest, bytes) {
    const by = new Map(manifest.tensors.map((t) => [t.name, t])), src = new Float32Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    for (const name of TENSORS) if (!by.has(name)) throw new Error("nedoWgslTiled: the manifest has no tensor " + name);
    const at = {}, parts = []; let vec4s = 0;
    const put = (key, a) => { at[key] = vec4s; parts.push([4 * vec4s, a]); vec4s += Math.ceil(a.length / 4); };
    const read = (name, len) => { const t = by.get(name); if (t.count !== len) throw new Error(`nedoWgslTiled: ${name} has ${t.count} values, the kernel is built for ${len}`); return src.subarray(t.offset, t.offset + len); };
    for (const [key, name, I, O] of LAYERS) {
        const w = read(name + ".weight", I * O), b = read(name + ".bias", O), S = Math.min(O, 96), pad = O < 4 ? 4 : S, out = new Float32Array(I * pad * (O / S));
        for (let s = 0; s < O / S; s++) for (let k = 0; k < I; k++) for (let c = 0; c < S; c++) out[(s * I + k) * pad + c] = w[(s * S + c) * I + k];
        put(key + "_W", out); put(key + "_B", b);
    }
    for (const [key, name] of NORMS) { put(key + "_W", read(name + ".weight", 96)); put(key + "_B", read(name + ".bias", 96)); }
    const data = new Float32Array(4 * vec4s); for (const [o, a] of parts) data.set(a, o);
    return { data, at };
}

const V4 = [0, 1, 2, 3], each = (f) => V4.map(f).join("\n");
const between = (s, a, b) => { const i = s.indexOf(a), j = b === null ? s.length : s.indexOf(b, i); if (i < 0 || j < 0) throw new Error("nedoWgslTiled: H119's text has moved: " + a); return s.slice(i, j); };

export function nedoKernelTiled(manifest, at) {
    const wide = nedoKernelWide(manifest);
    const pre = kernelPreamble(manifest), rmsFn = "fn L_rms() -> u32 { return L_s1() + C; }";
    if (pre.split(rmsFn).length !== 2) throw new Error("nedoWgslTiled: H98's scratch layout has moved");
    // p_rms and p_scale are H119's text; only the RMS's slot moves, so no 6 x 96 n floats of unused scratch are allocated.
    const pRms = between(wide, `@compute @workgroup_size(256)\nfn p_rms(`, "// 2. The nine features"), pScale = between(wide, `@compute @workgroup_size(256)\nfn p_scale(`, null);
    const norm = (i, out, key) => `
    let mean${out} = mean12(tx, ty, vec4<f32>(${V4.map((v) => `dot(${i}.a${v} + ${i}.b${v}, ONE4)`).join(", ")}));
${each((v) => `    let ${out}p${v} = ${i}.a${v} - mean${out}[${v}]; let ${out}q${v} = ${i}.b${v} - mean${out}[${v}];`)}
    let var${out} = mean12(tx, ty, vec4<f32>(${V4.map((v) => `dot(${out}p${v}, ${out}p${v}) + dot(${out}q${v}, ${out}q${v})`).join(", ")}));
    let inv${out} = vec4<f32>(1.0) / sqrt(var${out} + vec4<f32>(1e-5));
    let ${out}w0 = TW[${key}_W + c0]; let ${out}w1 = TW[${key}_W + c0 + 1u]; let ${out}b0 = TW[${key}_B + c0]; let ${out}b1 = TW[${key}_B + c0 + 1u];
    let ${out} = M8(${V4.map((v) => `${out}p${v} * inv${out}[${v}] * ${out}w0 + ${out}b0, ${out}q${v} * inv${out}[${v}] * ${out}w1 + ${out}b1`).join(",\n        ")});`;
    const bias = (key, off = "") => `let bA = TW[${key}_B${off} + c0]; let bB = TW[${key}_B${off} + c0 + 1u];`;
    const map8 = (f, m) => `M8(${V4.map((v) => `${f}(${m}.a${v}), ${f}(${m}.b${v})`).join(", ")})`;
    const tile = (name) => `@compute @workgroup_size(12, 8)
fn ${name}(@builtin(workgroup_id) wg: vec3<u32>, @builtin(num_workgroups) nw: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {
    let n = U.n; let w = wg.y * nw.x + wg.x; let base = w * ${TILE}u;
    if (base >= n) { return; }
    let tx = lid.x; let ty = lid.y; let tid = ty * 12u + tx;   // tx owns channels 8 tx .. 8 tx + 7, ty vertices 4 ty .. 4 ty + 3
    let c0 = tx * 2u; let v0 = base + ty * 4u;`;
    return `// NeDO forward pass, tiled (H176; the network stages after NeDO Web Sim, Apache-2.0), generated from the weights' manifest.
${pre.replace(rmsFn, "fn L_rms() -> u32 { return L_logScale() + 4u; }")}
fn L_pool() -> u32 { return L_logScale() + 8u; }
${Object.entries(at).map(([k, v]) => `const ${k}: u32 = ${v}u;`).join("\n")}
@group(0) @binding(5) var<storage, read_write> HV: array<vec4<f32>>;   // h0 (24 a vertex), then norm1(h0)
@group(0) @binding(6) var<storage, read> TW: array<vec4<f32>>;
const ONE4 = vec4<f32>(1.0);
var<workgroup> sF: array<f32, ${9 * TILE}>;        // the tile's nine features
var<workgroup> sA: array<vec4<f32>, ${4 * TILE}>;  // 16 activations a vertex: one block of a layer's input
var<workgroup> sW: array<vec4<f32>, 400>;          // 16 rows of weights, 25 vec4s apart; reused by the means and the pool
struct M8 { a0: vec4<f32>, b0: vec4<f32>, a1: vec4<f32>, b1: vec4<f32>, a2: vec4<f32>, b2: vec4<f32>, a3: vec4<f32>, b3: vec4<f32> }

${pRms}
fn silu4(x: vec4<f32>) -> vec4<f32> { return x / (ONE4 + exp(-clamp(x, vec4<f32>(-40.0), vec4<f32>(40.0)))); }
fn erf4(x: vec4<f32>) -> vec4<f32> {
    let a = abs(x); let t = ONE4 / (ONE4 + 0.3275911 * a);
    let p = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
    return select(ONE4, -ONE4, x < vec4<f32>(0.0)) * (ONE4 - p * exp(-a * a));
}
fn gelu4(x: vec4<f32>) -> vec4<f32> { return 0.5 * x * (ONE4 + erf4(x * 0.70710678118654752)); }
// The mean over 96 channels for a row's four vertices, from each invocation's sum over its eight.
fn mean12(tx: u32, ty: u32, v: vec4<f32>) -> vec4<f32> {
    let r = ty * 12u; sW[r + tx] = v; workgroupBarrier();
    let s = ${Array.from({ length: 12 }, (_, j) => `sW[r + ${j}u]`).join(" + ")};
    workgroupBarrier(); return s / 96.0;
}
// init + inp * (the 96 x 96 matrix at vec4 offset wb), six blocks of 16 inputs.
fn gemm(tx: u32, ty: u32, tid: u32, wb: u32, inp8: M8, init: M8) -> M8 {
    var o = init; let r4 = ty * 4u; let c0 = tx * 2u; let dst = (tid / 24u) * 25u + tid % 24u;
    for (var kb = 0u; kb < 6u; kb++) {
        if (tx >= kb * 2u && tx < kb * 2u + 2u) {
            let col = (tx - kb * 2u) * 2u;
${each((v) => `            sA[(r4 + ${v}u) * 4u + col] = inp8.a${v}; sA[(r4 + ${v}u) * 4u + col + 1u] = inp8.b${v};`)}
        }
        let src = wb + kb * 384u + tid;
${each((q) => `        sW[dst + ${100 * q}u] = TW[src + ${96 * q}u];`)}
        workgroupBarrier();
        for (var col = 0u; col < 4u; col++) {
${each((v) => `            let x${v} = sA[(r4 + ${v}u) * 4u + col];`)}
            let row = col * 100u + c0;
${each((k) => `            { let wA = sW[row + ${25 * k}u]; let wB = sW[row + ${25 * k + 1}u];
${each((v) => `              o.a${v} = fma(vec4<f32>(x${v}[${k}]), wA, o.a${v}); o.b${v} = fma(vec4<f32>(x${v}[${k}]), wB, o.b${v});`)} }`)}
        }
        workgroupBarrier();
    }
    return o;
}

// Features, encoder 9 -> 96 SiLU -> 96, norm1.
${tile("t_enc")}
    if (tid < ${TILE}u) {
        let v = base + tid; let f = tid * 9u;
        if (v < n) {
            let rms = scr[L_rms()]; let p = pinnedAt(v);
            for (var q = 0u; q < 3u; q++) {
                let sc = max(exp(inp[I_logScale() + q]), TINY);
                sF[f + q] = softClip(rawGrad(3u * v + q) / rms);
                sF[f + 3u + q] = softClip(select(inp[I_lastGrad() + 3u * v + q], 0.0, p) / rms);
                sF[f + 6u + q] = softClip(select(inp[I_lastUpd() + 3u * v + q], 0.0, p) / sc);
            }
        } else { for (var q = 0u; q < 9u; q++) { sF[f + q] = 0.0; } }
    }
    for (var i = tid; i < 216u; i += 96u) { sW[(i / 24u) * 25u + i % 24u] = TW[ENC0_W + i]; }
    workgroupBarrier();
    var e: M8;
    { ${bias("ENC0")} e = M8(bA, bB, bA, bB, bA, bB, bA, bB); }
    for (var k = 0u; k < 9u; k++) {
        let wA = sW[k * 25u + c0]; let wB = sW[k * 25u + c0 + 1u]; let f = ty * 36u + k;
${each((v) => `        { let x = vec4<f32>(sF[f + ${9 * v}u]); e.a${v} = fma(x, wA, e.a${v}); e.b${v} = fma(x, wB, e.b${v}); }`)}
    }
    workgroupBarrier();
    var h: M8;
    { ${bias("ENC2")} h = gemm(tx, ty, tid, ENC2_W, ${map8("silu4", "e")}, M8(bA, bB, bA, bB, bA, bB, bA, bB)); }
${norm("h", "g", "NORM1")}
${each((v) => `    if (v0 + ${v}u < n) { let o = (v0 + ${v}u) * 24u + c0; HV[o] = h.a${v}; HV[o + 1u] = h.b${v}; HV[24u * n + o] = g.a${v}; HV[24u * n + o + 1u] = g.b${v}; }`)}
}

struct P8 { a: vec4<f32>, b: vec4<f32> }
fn nbrMean(v: u32, c0: u32) -> P8 {
    var s = P8(vec4<f32>(0.0), vec4<f32>(0.0)); if (v >= U.n) { return s; }
    let r0 = topo[T_row() + v]; let r1 = topo[T_row() + v + 1u];
    for (var j = r0; j < r1; j++) { let o = 24u * U.n + topo[T_col() + j] * 24u + c0; s.a += HV[o]; s.b += HV[o + 1u]; }
    let d = f32(max(r1 - r0, 1u)); return P8(s.a / d, s.b / d);
}
fn h0At(v: u32, c: u32) -> vec4<f32> { if (v >= U.n) { return vec4<f32>(0.0); } return HV[v * 24u + c]; }

// The neighbour mean, projection, norm2, the MLP in four slices, the output norm, the tile's pool, the direction head.
${tile("t_upd")}
${each((v) => `    let m${v} = nbrMean(v0 + ${v}u, c0);`)}
    var r: M8;
    { ${bias("PROJ")} r = gemm(tx, ty, tid, PROJ_W, M8(${V4.map((v) => `m${v}.a, m${v}.b`).join(", ")}),
        M8(${V4.map((v) => `bA + h0At(v0 + ${v}u, c0), bB + h0At(v0 + ${v}u, c0 + 1u)`).join(", ")})); }
${norm("r", "t", "NORM2")}
    var x: M8;
    { ${bias("MLP2")} x = M8(${V4.map((v) => `r.a${v} + bA, r.b${v} + bB`).join(", ")}); }
    for (var s = 0u; s < 4u; s++) {
        ${bias("MLP0", " + s * 24u")}
        let u = gemm(tx, ty, tid, MLP0_W + s * 2304u, t, M8(bA, bB, bA, bB, bA, bB, bA, bB));
        x = gemm(tx, ty, tid, MLP2_W + s * 2304u, ${map8("gelu4", "u")}, x);
    }
${norm("x", "z", "ONORM")}
    // The tile's sum of z over its vertices (pinned ones too), into the tile's own slot.
    var sa = vec4<f32>(0.0); var sb = vec4<f32>(0.0);
${each((v) => `    if (v0 + ${v}u < n) { sa += z.a${v}; sb += z.b${v}; }`)}
    sW[ty * 24u + c0] = sa; sW[ty * 24u + c0 + 1u] = sb;
    workgroupBarrier();
    if (ty == 0u) {
        var pa = vec4<f32>(0.0); var pb = vec4<f32>(0.0);
        for (var j = 0u; j < 8u; j++) { pa += sW[j * 24u + c0]; pb += sW[j * 24u + c0 + 1u]; }
        let o = L_pool() + w * C + tx * 8u;
        for (var q = 0u; q < 4u; q++) { scr[o + q] = pa[q]; scr[o + 4u + q] = pb[q]; }
    }
    workgroupBarrier();
    var d: M8;
    { ${bias("DIR0")} d = gemm(tx, ty, tid, DIR0_W, z, M8(bA, bB, bA, bB, bA, bB, bA, bB)); }
${each((v) => `    { let a = silu4(d.a${v}); let b = silu4(d.b${v}); var s = vec4<f32>(0.0);
      for (var q = 0u; q < 4u; q++) { s += a[q] * TW[DIR2_W + 8u * tx + q] + b[q] * TW[DIR2_W + 8u * tx + 4u + q]; }
      sW[(ty * 4u + ${v}u) * 12u + tx] = s; }`)}
    workgroupBarrier();
    if (tid < ${TILE}u && base + tid < n) {
        var s = TW[DIR2_B]; for (var j = 0u; j < 12u; j++) { s += sW[tid * 12u + j]; }
        for (var q = 0u; q < 3u; q++) { scr[L_update() + 3u * (base + tid) + q] = tanh_(s[q]); }
    }
}

// The pooled mean over the tiles' sums, in tile order, and the scale head.
@compute @workgroup_size(96)
fn t_head(@builtin(local_invocation_index) c: u32) {
    let n = U.n; let tiles = (n + ${TILE - 1}u) / ${TILE}u;
    var s = 0.0; for (var w = 0u; w < tiles; w++) { s += scr[L_pool() + w * C + c]; }
    red[c] = s / f32(n);
    workgroupBarrier();
    var a = TW[SCA0_B + c / 4u][c % 4u];
    for (var k = 0u; k < C; k++) { a = fma(red[k], TW[SCA0_W + k * 24u + c / 4u][c % 4u], a); }
    redB[c] = silu(a);
    workgroupBarrier();
    if (c < 3u) {
        var z = TW[SCA2_B][c]; for (var k = 0u; k < C; k++) { z = fma(redB[k], TW[SCA2_W + k][c], z); }
        scr[L_logScale() + c] = max(inp[I_logScale() + c] + (2.0 * tanh_(z / 2.0) - 1.0), MIN_LOG_SCALE);
    }
}
${pScale}`;
}

// `phases` lets a gate drop or reorder a pass (default: TILED).
export function makeNedoGpuTiled(gpu, { manifest, bytes, BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode, ShaderStage = globalThis.GPUShaderStage, code = null, phases = TILED }) {
    const packed = packTiled(manifest, bytes);
    code = code || nedoKernelTiled(manifest, packed.at);
    const module = gpu.createShaderModule({ code });
    const st = (b, type) => ({ binding: b, visibility: ShaderStage.COMPUTE, buffer: { type } });
    const bgl = gpu.createBindGroupLayout({ entries: [st(0, "storage"), st(1, "uniform"), st(3, "read-only-storage"), st(4, "read-only-storage"), st(5, "storage"), st(6, "read-only-storage")] });
    const pl = gpu.createPipelineLayout({ bindGroupLayouts: [bgl] });
    const pipes = phases.map(([entry, kind]) => ({ entry, kind, pipe: gpu.createComputePipeline({ layout: pl, compute: { module, entryPoint: entry } }) }));
    const wbuf = gpu.createBuffer({ size: packed.data.byteLength, usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
    gpu.queue.writeBuffer(wbuf, 0, packed.data);
    let sized = null;
    const size4 = (b) => Math.max(16, Math.ceil(b / 16) * 16);
    function buffersFor(n, topoLen) {
        if (sized && sized.n === n && sized.topoLen === topoLen) return sized;
        if (sized) for (const b of sized.list) b.destroy();
        const mk = (bytes_, usage) => gpu.createBuffer({ size: size4(bytes_), usage });
        const scr = mk(4 * scratchFloats(n), BufferUsage.STORAGE | BufferUsage.COPY_SRC), uni = mk(16, BufferUsage.UNIFORM | BufferUsage.COPY_DST);
        const inp = mk(4 * (9 * n + 4), BufferUsage.STORAGE | BufferUsage.COPY_DST), topo = mk(4 * topoLen, BufferUsage.STORAGE | BufferUsage.COPY_DST);
        const hv = mk(16 * stateVec4s(n), BufferUsage.STORAGE), read = mk(4 * (3 * n + 4), BufferUsage.COPY_DST | BufferUsage.MAP_READ);
        const bind = gpu.createBindGroup({ layout: bgl, entries: [[0, scr], [1, uni], [3, inp], [4, topo], [5, hv], [6, wbuf]].map(([binding, buffer]) => ({ binding, resource: { buffer } })) });
        gpu.queue.writeBuffer(uni, 0, uniformsFor(n));
        sized = { n, topoLen, scr, uni, inp, topo, read, bind, grids: pipes.map((p) => tiledGrid(p.kind, n)), list: [scr, uni, inp, topo, hv, read], topoKey: null };
        return sized;
    }
    return {
        code, phases: pipes.map((p) => p.entry),
        async forward(input, pinned, graph, topoPacked = null) {
            const n = pinned.length, topo = topoPacked || packTopology(pinned, graph), B = buffersFor(n, topo.length);
            if (B.topoKey !== topo) { gpu.queue.writeBuffer(B.topo, 0, topo); B.topoKey = topo; }
            gpu.queue.writeBuffer(B.inp, 0, packInput(input, n));
            const enc = gpu.createCommandEncoder(), pass = enc.beginComputePass();
            pass.setBindGroup(0, B.bind);
            pipes.forEach((p, i) => { pass.setPipeline(p.pipe); pass.dispatchWorkgroups(B.grids[i][0], B.grids[i][1]); });
            pass.end();
            enc.copyBufferToBuffer(B.scr, 0, B.read, 0, 4 * (3 * n + 4));
            gpu.queue.submit([enc.finish()]);
            await B.read.mapAsync(MapMode.READ);
            const out = new Float32Array(B.read.getMappedRange().slice(0));
            B.read.unmap();
            const r = unpack(out, n);
            r.rawGradient = new Float64Array(3 * n);
            for (let v = 0; v < n; v++) if (!pinned[v]) for (let q = 0; q < 3; q++) r.rawGradient[3 * v + q] = input.gradient[3 * v + q];
            return r;
        },
        destroy() { if (sized) for (const b of sized.list) b.destroy(); sized = null; wbuf.destroy(); },
    };
}
