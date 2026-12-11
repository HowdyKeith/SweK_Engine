// WebGLEngine/physics/learned/nedoWgslWide.mjs -- H119
// ---------------------------------------------------------------------------------------------------------------
// NEDO'S FORWARD PASS AS SEVENTEEN DISPATCHES THAT USE THE WHOLE CARD.
//
// H98's kernel (physics/learned/nedoWgsl.mjs) runs the whole pass in ONE workgroup of 256 invocations, so on a real
// GPU most of the card sits idle: H103 measured it on a GTX 1080 at 5.7x JavaScript at every sheet size, the ratio
// flat with size, which is what one workgroup predicts. This kernel splits the pass at every storage barrier of H98's
// into its own entry point, and dispatches each over as many workgroups as that phase has elements (one invocation
// per element instead of 256 invocations striding over all of them). All seventeen dispatches go in one compute pass
// and one submission; WebGPU makes each dispatch's writes visible to the next.
//
// THE ARITHMETIC PER ELEMENT IS H98'S, FROM THE SAME TEXT. The constants, bindings and helpers are nedoWgsl's
// kernelPreamble, and every phase body is H98's loop body with the loop index replaced by the global invocation
// index. The two reductions keep H98's order exactly: the free-vertex RMS stays one workgroup with H98's strided
// partial sums and tree, and the pooled mean stays one invocation per channel summing the vertices in order. So the
// update and log scale are meant to be BIT-IDENTICAL to H98's kernel on the same device; H119's gate checks that on
// the emulated GPU here, and its rig job checks it on Greener's card before timing anything.
//
// Same bindings and buffers as makeNedoGpu (group 0: scr, U, W, inp, topo), with an explicit layout so every entry
// point shares one bind group.
// ---------------------------------------------------------------------------------------------------------------

import { WG, WIDTH, kernelPreamble, tensorIdent as T, layout, packInput, packTopology, uniformsFor, unpack } from "./nedoWgsl.mjs";

// The phases in dispatch order: entry point, and how many elements it covers for n vertices ("one" = one workgroup).
export const PHASES = Object.freeze([
    ["p_rms", "one"], ["p_feat", "n"], ["p_enc0", "nC"], ["p_enc1", "nC"], ["p_norm1", "n"], ["p_nbr", "nC"], ["p_proj", "nC"],
    ["p_norm2", "n"], ["p_mlp0", "n4C"], ["p_mlp2", "nC"], ["p_onorm", "n"], ["p_dir0", "nC"], ["p_pool", "C"],
    ["p_dir2", "n3"], ["p_s1", "C"], ["p_logs", "3"], ["p_scale", "n3"]]);

export function elementsOf(kind, n) {
    return { one: WG, n, nC: n * WIDTH, n4C: 4 * n * WIDTH, C: WIDTH, n3: 3 * n, "3": 3 }[kind];
}
// Workgroups for e elements, laid out as x by y so no dimension passes WebGPU's 65535.
export function gridOf(e) {
    const g = Math.max(1, Math.ceil(e / WG));
    if (g <= 65535) return [g, 1];
    const y = Math.ceil(g / 65535);
    return [Math.ceil(g / y), y];
}

export function nedoKernelWide(manifest) {
    const head = (name) => `@compute @workgroup_size(${WG})
fn ${name}(@builtin(workgroup_id) wg: vec3<u32>, @builtin(num_workgroups) nw: vec3<u32>, @builtin(local_invocation_index) lid: u32) {
    let n = U.n; let k = (wg.y * nw.x + wg.x) * WG + lid;`;
    return `// NeDO forward pass, phase-split (H119), generated from the weights' manifest.
${kernelPreamble(manifest)}
// 1. NeDO's free_rms in one workgroup: H98's loop and tree, unchanged.
@compute @workgroup_size(${WG})
fn p_rms(@builtin(local_invocation_index) lid: u32) {
    let n = U.n;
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
}
// 2. The nine features, one invocation per vertex.
${head("p_feat")}
    if (k >= n) { return; }
    let v = k; let rms = scr[L_rms()];
    let p = pinnedAt(v);
    for (var q = 0u; q < 3u; q++) {
        let sc = max(exp(inp[I_logScale() + q]), TINY);
        scr[L_feat() + 9u * v + q] = softClip(rawGrad(3u * v + q) / rms);
        scr[L_feat() + 9u * v + 3u + q] = softClip(select(inp[I_lastGrad() + 3u * v + q], 0.0, p) / rms);
        scr[L_feat() + 9u * v + 6u + q] = softClip(select(inp[I_lastUpd() + 3u * v + q], 0.0, p) / sc);
    }
}
// 3. The encoder: 9 -> 96 SiLU into b, 96 -> 96 into h.
${head("p_enc0")}
    if (k >= n * C) { return; } let v = k / C; let o = k % C;
    scr[L_b() + k] = silu(dot_(L_feat() + 9u * v, 9u, ${T("input_encoder.0.weight")}, o, ${T("input_encoder.0.bias")}));
}
${head("p_enc1")}
    if (k >= n * C) { return; } let v = k / C; let o = k % C;
    scr[L_h() + k] = dot_(L_b() + C * v, C, ${T("input_encoder.2.weight")}, o, ${T("input_encoder.2.bias")});
}
// 4. The graph block: norm1 into a, the neighbour mean into b, h += projection(b).
${head("p_norm1")}
    if (k >= n) { return; } layerNorm(L_h(), L_a(), k, ${T("blocks.0.norm1.weight")}, ${T("blocks.0.norm1.bias")});
}
${head("p_nbr")}
    if (k >= n * C) { return; } let v = k / C; let c = k % C;
    let r0 = topo[T_row() + v]; let r1 = topo[T_row() + v + 1u];
    var s = 0.0; for (var j = r0; j < r1; j++) { s += scr[L_a() + topo[T_col() + j] * C + c]; }
    scr[L_b() + k] = s / f32(r1 - r0);
}
${head("p_proj")}
    if (k >= n * C) { return; } let v = k / C; let o = k % C;
    scr[L_h() + k] += dot_(L_b() + C * v, C, ${T("blocks.0.projection.weight")}, o, ${T("blocks.0.projection.bias")});
}
// norm2 into a; the MLP 96 -> 384 GELU into b; h += 384 -> 96.
${head("p_norm2")}
    if (k >= n) { return; } layerNorm(L_h(), L_a(), k, ${T("blocks.0.norm2.weight")}, ${T("blocks.0.norm2.bias")});
}
${head("p_mlp0")}
    if (k >= n * 4u * C) { return; } let v = k / (4u * C); let o = k % (4u * C);
    scr[L_b() + k] = gelu(dot_(L_a() + C * v, C, ${T("blocks.0.mlp.0.weight")}, o, ${T("blocks.0.mlp.0.bias")}));
}
${head("p_mlp2")}
    if (k >= n * C) { return; } let v = k / C; let o = k % C;
    scr[L_h() + k] += dot_(L_b() + 4u * C * v, 4u * C, ${T("blocks.0.mlp.2.weight")}, o, ${T("blocks.0.mlp.2.bias")});
}
// 5. The output norm into a; the direction head's first layer into b.
${head("p_onorm")}
    if (k >= n) { return; } layerNorm(L_h(), L_a(), k, ${T("output_norm.weight")}, ${T("output_norm.bias")});
}
${head("p_dir0")}
    if (k >= n * C) { return; } let v = k / C; let o = k % C;
    scr[L_b() + k] = silu(dot_(L_a() + C * v, C, ${T("direction_head.0.weight")}, o, ${T("direction_head.0.bias")}));
}
// 6. The pooled hidden state: one invocation per channel, the vertices summed in order (H98's order).
${head("p_pool")}
    if (k >= C) { return; } let c = k;
    var s = 0.0; for (var v = 0u; v < n; v++) { s += scr[L_a() + v * C + c]; } scr[L_pooled() + c] = s / f32(n);
}
${head("p_dir2")}
    if (k >= n * 3u) { return; } let v = k / 3u; let o = k % 3u;
    scr[L_update() + k] = tanh_(dot_(L_b() + C * v, C, ${T("direction_head.2.weight")}, o, ${T("direction_head.2.bias")}));
}
${head("p_s1")}
    if (k >= C) { return; } let o = k;
    scr[L_s1() + o] = silu(dot_(L_pooled(), C, ${T("scale_head.0.weight")}, o, ${T("scale_head.0.bias")}));
}
${head("p_logs")}
    if (k >= 3u) { return; }
    let s2 = dot_(L_s1(), C, ${T("scale_head.2.weight")}, k, ${T("scale_head.2.bias")});
    scr[L_logScale() + k] = max(inp[I_logScale() + k] + (2.0 * tanh_(s2 / 2.0) - 1.0), MIN_LOG_SCALE);
}
// 7. update = exp(logScale) * direction.
${head("p_scale")}
    if (k >= n * 3u) { return; } scr[L_update() + k] = exp(scr[L_logScale() + k % 3u]) * scr[L_update() + k];
}
`;
}

// The same contract as makeNedoGpu: { code, forward(input, pinned, graph, topoPacked?), destroy() }.
// `phases` lets a gate drop or reorder a dispatch (default: PHASES).
export function makeNedoGpuWide(gpu, { manifest, bytes, BufferUsage = globalThis.GPUBufferUsage, MapMode = globalThis.GPUMapMode, ShaderStage = globalThis.GPUShaderStage, code = null, phases = PHASES }) {
    code = code || nedoKernelWide(manifest);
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
        const scr = gpu.createBuffer({ size: size4(4 * L.total), usage: BufferUsage.STORAGE | BufferUsage.COPY_SRC });
        const uni = gpu.createBuffer({ size: 16, usage: BufferUsage.UNIFORM | BufferUsage.COPY_DST });
        const inp = gpu.createBuffer({ size: size4(4 * (9 * n + 4)), usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
        const topo = gpu.createBuffer({ size: size4(4 * topoLen), usage: BufferUsage.STORAGE | BufferUsage.COPY_DST });
        const read = gpu.createBuffer({ size: size4(4 * (3 * n + 4)), usage: BufferUsage.COPY_DST | BufferUsage.MAP_READ });
        const bind = gpu.createBindGroup({ layout: bgl, entries: [
            { binding: 0, resource: { buffer: scr } }, { binding: 1, resource: { buffer: uni } }, { binding: 2, resource: { buffer: wbuf } },
            { binding: 3, resource: { buffer: inp } }, { binding: 4, resource: { buffer: topo } }] });
        gpu.queue.writeBuffer(uni, 0, uniformsFor(n));
        const grids = pipes.map((p) => gridOf(elementsOf(p.kind, n)));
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
