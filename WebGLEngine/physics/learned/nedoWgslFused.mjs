// WebGLEngine/physics/learned/nedoWgslFused.mjs -- item 3 of 2026-12-16 (Keith: "do all 6")
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S FORWARD PASS IN FIVE DISPATCHES INSTEAD OF H119'S SEVENTEEN, MEANT TO BE BIT-IDENTICAL.
//
// H119's kernel (nedoWgslWide.mjs) ends a dispatch at every storage barrier of H98's, so all n vertices finish one phase
// before any starts the next. Most of those phases only read the SAME vertex's previous output, so one workgroup per
// vertex can run a chain of them with workgroup storage barriers in between. Only three things need every vertex done
// first: the neighbour mean (reads the neighbours' norm1), the pooled mean (reads every vertex) and the final scale
// (reads the log scale). The passes are therefore
//   D1 p_rms (H119's, unchanged: one workgroup)
//   D2 f_vtx1, one workgroup per vertex: features, encoder 0 and 1, norm1
//   D3 f_vtx2, one workgroup per vertex: neighbour mean, projection, norm2, MLP 0 and 2, output norm, direction 0 and 2
//   D4 f_head, one workgroup: the pooled mean, scale head 0, the log scale
//   D5 p_scale (H119's, unchanged: one invocation per component)
// THE ARITHMETIC IS H119'S: the same preamble, the same dot_ / layerNorm / silu / gelu / tanh_ calls on the same values in
// the same order; single-invocation pieces (features, layer norms) run in invocation 0, and the pooled sum keeps H98's
// vertex order. Only ADDRESSES differ, and only where a chained vertex would overwrite something another vertex's
// workgroup may still be reading in the same dispatch:
//   - norm2 and the output norm write to a new region X (H119 writes them to a, which D3's neighbour mean reads);
//   - the MLP's 384-wide hidden layer goes to a new region M (H119 puts it in b laid out 4C per vertex, which overlaps the
//     C-per-vertex b regions of four other vertices still in their neighbour mean or direction head);
//   - the pooled mean reads X instead of a.
// Scratch is H119's layout plus 5 C n floats. Same contract as makeNedoGpuWide: { code, phases, forward(), destroy() }.
// ---------------------------------------------------------------------------------------------------------------

import { WIDTH, layout, packInput, packTopology, uniformsFor, unpack, tensorIdent as T } from "./nedoWgsl.mjs";
import { nedoKernelWide, elementsOf, gridOf } from "./nedoWgslWide.mjs";

export const FW = 128;   // invocations per fused workgroup (C = 96 and 4C = 384 strided over them)
export const FUSED = Object.freeze([["p_rms", "one"], ["f_vtx1", "vtx"], ["f_vtx2", "vtx"], ["f_head", "one"], ["p_scale", "n3"]]);
export const extraFloats = (n) => 5 * WIDTH * n;

/** Workgroups for a fused phase: [x, y]. "one" is one workgroup; "vtx" one per vertex; "n3" H119's grid. */
export function fusedGrid(kind, n) {
    if (kind === "one") return [1, 1];
    if (kind === "vtx") { if (n <= 65535) return [n, 1]; const y = Math.ceil(n / 65535); return [Math.ceil(n / y), y]; }
    return gridOf(elementsOf(kind, n));
}

export function nedoKernelFused(manifest) {
    const vtx = (name) => `@compute @workgroup_size(${FW})
fn ${name}(@builtin(workgroup_id) wg: vec3<u32>, @builtin(num_workgroups) nw: vec3<u32>, @builtin(local_invocation_index) lid: u32) {
    let n = U.n; let v = wg.y * nw.x + wg.x;
    if (v >= n) { return; }`;
    return `${nedoKernelWide(manifest)}
// ---- the fused passes (nedoWgslFused.mjs) ----
const FW: u32 = ${FW}u;
fn L_x() -> u32 { return L_rms() + 4u; }
fn L_m() -> u32 { return L_x() + C * U.n; }
${vtx("f_vtx1")}
    if (lid == 0u) {
        let rms = scr[L_rms()]; let p = pinnedAt(v);
        for (var q = 0u; q < 3u; q++) {
            let sc = max(exp(inp[I_logScale() + q]), TINY);
            scr[L_feat() + 9u * v + q] = softClip(rawGrad(3u * v + q) / rms);
            scr[L_feat() + 9u * v + 3u + q] = softClip(select(inp[I_lastGrad() + 3u * v + q], 0.0, p) / rms);
            scr[L_feat() + 9u * v + 6u + q] = softClip(select(inp[I_lastUpd() + 3u * v + q], 0.0, p) / sc);
        }
    }
    storageBarrier();
    for (var o = lid; o < C; o += FW) { scr[L_b() + C * v + o] = silu(dot_(L_feat() + 9u * v, 9u, ${T("input_encoder.0.weight")}, o, ${T("input_encoder.0.bias")})); }
    storageBarrier();
    for (var o = lid; o < C; o += FW) { scr[L_h() + C * v + o] = dot_(L_b() + C * v, C, ${T("input_encoder.2.weight")}, o, ${T("input_encoder.2.bias")}); }
    storageBarrier();
    if (lid == 0u) { layerNorm(L_h(), L_a(), v, ${T("blocks.0.norm1.weight")}, ${T("blocks.0.norm1.bias")}); }
}
${vtx("f_vtx2")}
    let r0 = topo[T_row() + v]; let r1 = topo[T_row() + v + 1u];
    for (var c = lid; c < C; c += FW) {
        var s = 0.0; for (var j = r0; j < r1; j++) { s += scr[L_a() + topo[T_col() + j] * C + c]; }
        scr[L_b() + C * v + c] = s / f32(r1 - r0);
    }
    storageBarrier();
    for (var o = lid; o < C; o += FW) { scr[L_h() + C * v + o] += dot_(L_b() + C * v, C, ${T("blocks.0.projection.weight")}, o, ${T("blocks.0.projection.bias")}); }
    storageBarrier();
    if (lid == 0u) { layerNorm(L_h(), L_x(), v, ${T("blocks.0.norm2.weight")}, ${T("blocks.0.norm2.bias")}); }
    storageBarrier();
    for (var o = lid; o < 4u * C; o += FW) { scr[L_m() + 4u * C * v + o] = gelu(dot_(L_x() + C * v, C, ${T("blocks.0.mlp.0.weight")}, o, ${T("blocks.0.mlp.0.bias")})); }
    storageBarrier();
    for (var o = lid; o < C; o += FW) { scr[L_h() + C * v + o] += dot_(L_m() + 4u * C * v, 4u * C, ${T("blocks.0.mlp.2.weight")}, o, ${T("blocks.0.mlp.2.bias")}); }
    storageBarrier();
    if (lid == 0u) { layerNorm(L_h(), L_x(), v, ${T("output_norm.weight")}, ${T("output_norm.bias")}); }
    storageBarrier();
    for (var o = lid; o < C; o += FW) { scr[L_b() + C * v + o] = silu(dot_(L_x() + C * v, C, ${T("direction_head.0.weight")}, o, ${T("direction_head.0.bias")})); }
    storageBarrier();
    for (var o = lid; o < 3u; o += FW) { scr[L_update() + 3u * v + o] = tanh_(dot_(L_b() + C * v, C, ${T("direction_head.2.weight")}, o, ${T("direction_head.2.bias")})); }
}
@compute @workgroup_size(${FW})
fn f_head(@builtin(local_invocation_index) lid: u32) {
    let n = U.n;
    for (var c = lid; c < C; c += FW) { var s = 0.0; for (var v = 0u; v < n; v++) { s += scr[L_x() + v * C + c]; } scr[L_pooled() + c] = s / f32(n); }
    storageBarrier();
    for (var o = lid; o < C; o += FW) { scr[L_s1() + o] = silu(dot_(L_pooled(), C, ${T("scale_head.0.weight")}, o, ${T("scale_head.0.bias")})); }
    storageBarrier();
    if (lid < 3u) {
        let s2 = dot_(L_s1(), C, ${T("scale_head.2.weight")}, lid, ${T("scale_head.2.bias")});
        scr[L_logScale() + lid] = max(inp[I_logScale() + lid] + (2.0 * tanh_(s2 / 2.0) - 1.0), MIN_LOG_SCALE);
    }
}
`;
}

// `phases` lets a gate drop or reorder a pass (default: FUSED).
export function makeNedoGpuFused(gpu, { manifest, bytes, BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode, ShaderStage = globalThis.GPUShaderStage, code = null, phases = FUSED }) {
    code = code || nedoKernelFused(manifest);
    const module = gpu.createShaderModule({ code });
    const st = (b, type) => ({ binding: b, visibility: ShaderStage.COMPUTE, buffer: { type } });
    const bgl = gpu.createBindGroupLayout({ entries: [st(0, "storage"), st(1, "uniform"), st(2, "read-only-storage"), st(3, "read-only-storage"), st(4, "read-only-storage")] });
    const pl = gpu.createPipelineLayout({ bindGroupLayouts: [bgl] });
    const pipes = phases.map(([entry, kind]) => ({ entry, kind, pipe: gpu.createComputePipeline({ layout: pl, compute: { module, entryPoint: entry } }) }));
    const wbuf = gpu.createBuffer({ size: bytes.byteLength, usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
    gpu.queue.writeBuffer(wbuf, 0, bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let sized = null;
    const size4 = (b) => Math.max(16, Math.ceil(b / 16) * 16);
    function buffersFor(n, topoLen) {
        if (sized && sized.n === n && sized.topoLen === topoLen) return sized;
        if (sized) for (const b of sized.list) b.destroy();
        const L = layout(n);
        const scr = gpu.createBuffer({ size: size4(4 * (L.total + extraFloats(n))), usage: BufferUsage.STORAGE | BufferUsage.COPY_SRC });
        const uni = gpu.createBuffer({ size: 16, usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST });
        const inp = gpu.createBuffer({ size: size4(4 * (9 * n + 4)), usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
        const topo = gpu.createBuffer({ size: size4(4 * topoLen), usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
        const read = gpu.createBuffer({ size: size4(4 * (3 * n + 4)), usage: BufferUsage.COPY_DST | BufferUsage.MAP_READ });
        const bind = gpu.createBindGroup({ layout: bgl, entries: [
            { binding: 0, resource: { buffer: scr } }, { binding: 1, resource: { buffer: uni } }, { binding: 2, resource: { buffer: wbuf } },
            { binding: 3, resource: { buffer: inp } }, { binding: 4, resource: { buffer: topo } }] });
        gpu.queue.writeBuffer(uni, 0, uniformsFor(n));
        const grids = pipes.map((p) => fusedGrid(p.kind, n));
        sized = { n, topoLen, scr, uni, inp, topo, read, bind, grids, list: [scr, uni, inp, topo, read], topoKey: null };
        return sized;
    }
    return {
        code, phases: pipes.map((p) => p.entry),
        async forward(input, pinned, graph, topoPacked = null) {
            const n = pinned.length;
            const topo = topoPacked || packTopology(pinned, graph);
            const B = buffersFor(n, topo.length);
            if (B.topoKey !== topo) { gpu.queue.writeBuffer(B.topo, 0, topo); B.topoKey = topo; }
            gpu.queue.writeBuffer(B.inp, 0, packInput(input, n));
            const enc = gpu.createCommandEncoder();
            const pass = enc.beginComputePass();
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
