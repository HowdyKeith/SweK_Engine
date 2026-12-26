// WebGLEngine/physics/learned/nedoRigidDevice.mjs -- H194
// ---------------------------------------------------------------------------------------------------------------
// NEDO RIGID'S NETWORK, BOUND TO A DEVICE. One pipeline, the weights uploaded once, and one dispatch an iteration: the gradient and the history go
// up as float32, the direction and the two log scales come back. The host keeps everything else, so a step is a round trip an iteration -- which is
// the point H194 measures, and why `step` returns the milliseconds it spent as well as the answer.
//
// bind(world) -> { n, forward(input) -> Promise of { direction (Float64Array, D n), logScale (Float64Array) }, iterate(state, problem, iterations),
//                  destroy() }. iterate() is rigidIterate's loop with the network on the card: the same features, the same frames, the same moves.
// The device's own objects: GPUDevice, GPUBufferUsage, GPUMapMode and GPUShaderStage are handed in, as the cloth step's are.
// ---------------------------------------------------------------------------------------------------------------
import * as K from "./nedoRigidWgsl.mjs";
import * as R from "./nedoRigid.mjs";

const F32 = 4;
/** makeNedoRigidDevice(device, { manifest, bytes, BufferUsage, MapMode, ShaderStage }) -> { code, bind(world), destroy() } */
export function makeNedoRigidDevice(dev, { manifest, bytes, BufferUsage, MapMode, ShaderStage }) {
    const size = K.sizeOf(manifest), code = K.nedoRigidKernel(manifest), weights = K.packWeights(manifest, bytes);
    const module = dev.createShaderModule({ code }), kept = [];
    const pipelines = {};
    const buffer = (len, usage) => { const b = dev.createBuffer({ size: Math.max(4, len), usage }); kept.push(b); return b; };
    const W = buffer(weights.byteLength, BufferUsage.STORAGE | BufferUsage.COPY_DST); dev.queue.writeBuffer(W, 0, weights);
    const layout = dev.createBindGroupLayout({ entries: [
        { binding: 0, visibility: ShaderStage.COMPUTE, buffer: { type: "storage" } },
        { binding: 1, visibility: ShaderStage.COMPUTE, buffer: { type: "uniform" } },
        { binding: 2, visibility: ShaderStage.COMPUTE, buffer: { type: "read-only-storage" } },
        { binding: 3, visibility: ShaderStage.COMPUTE, buffer: { type: "read-only-storage" } },
        { binding: 4, visibility: ShaderStage.COMPUTE, buffer: { type: "read-only-storage" } }] });
    const pl = dev.createPipelineLayout({ bindGroupLayouts: [layout] });
    for (const [name] of K.STAGES) pipelines[name] = dev.createComputePipeline({ layout: pl, compute: { module, entryPoint: name } });

    function bind(world) {
        const n = world.n, O = Math.max(...world.object) + 1, G = Math.max(...world.group) + 1, L = K.layout(n, O, G, manifest), { D, pairs } = size;
        const fixed = new Uint8Array(n), topo = K.packTopology(fixed, world.object, world.group, world.graph);
        const scr = buffer(L.total * F32, BufferUsage.STORAGE | BufferUsage.COPY_SRC), inp = buffer((D * n * (1 + 2 * pairs) + 2 * G) * F32, BufferUsage.STORAGE | BufferUsage.COPY_DST);
        const topoB = buffer(topo.byteLength, BufferUsage.STORAGE | BufferUsage.COPY_DST), uni = buffer(16, BufferUsage.UNIFORM | BufferUsage.COPY_DST);
        const outBytes = (D * n + 2 * G) * F32, out = buffer(outBytes, BufferUsage.COPY_DST | BufferUsage.MAP_READ);
        dev.queue.writeBuffer(topoB, 0, topo); dev.queue.writeBuffer(uni, 0, new Uint32Array([n, O, G, 0]));
        const group = dev.createBindGroup({ layout, entries: [{ binding: 0, resource: { buffer: scr } }, { binding: 1, resource: { buffer: uni } }, { binding: 2, resource: { buffer: W } }, { binding: 3, resource: { buffer: inp } }, { binding: 4, resource: { buffer: topoB } }] });
        let alive = true;
        /** input: { gradient, past: [{ gradient, direction }], logScale }, all in body frames. */
        async function forward(input) {
            if (!alive) throw new Error("nedoRigidDevice: this binding is destroyed");
            dev.queue.writeBuffer(inp, 0, K.packInput(input, n, manifest));
            const enc = dev.createCommandEncoder(), pass = enc.beginComputePass();
            pass.setBindGroup(0, group);
            for (const [name, kind] of K.STAGES) { const [x, y] = K.gridOf(K.elementsOf(kind, n, O, G, manifest)); pass.setPipeline(pipelines[name]); pass.dispatchWorkgroups(x, y); }
            pass.end();
            enc.copyBufferToBuffer(scr, L.update * F32, out, 0, D * n * F32);
            enc.copyBufferToBuffer(scr, L.logScale * F32, out, D * n * F32, 2 * G * F32);
            dev.queue.submit([enc.finish()]);
            await out.mapAsync(MapMode.READ);
            const got = new Float32Array(out.getMappedRange().slice(0)); out.unmap();
            return { direction: Float64Array.from(got.subarray(0, D * n)), logScale: Float64Array.from(got.subarray(D * n, D * n + 2 * G)) };
        }
        return { n, objects: O, groups: G, layout: L, stages: K.STAGES.map(([name, kind]) => [name, K.elementsOf(kind, n, O, G, manifest)]), forward, destroy() { alive = false; } };
    }
    return { code, size, bind, destroy() { for (const b of kept) b.destroy && b.destroy(); kept.length = 0; } };
}

/** rigidIterate with the network on the card: the same features, frames and moves, so only the network differs. Returns the pose. */
export async function rigidIterateOn(net, world, state, problem, iterations, trace = null) {
    const n = world.n, s0 = Math.log(R.INITIAL_SCALE), room = Math.log(R.CARRY_RATIO);
    const q4 = (x, i) => [x[4 * i], x[4 * i + 1], x[4 * i + 2], x[4 * i + 3]], back = (q, v) => R.rotate([-q[0], -q[1], -q[2], q[3]], v);   // nedoRigid keeps these private
    const frame = (q, v, f) => { const o = new Float64Array(6 * n); for (let b = 0; b < n; b++) for (let p = 0; p < 2; p++) o.set(f(q4(q, b), [0, 1, 2].map((c) => v[6 * b + 3 * p + c])), 6 * b + 3 * p); return o; };
    let pose = problem.start, past = state.past || Array.from({ length: R.WINDOW }, () => ({ gradient: new Float64Array(6 * n), direction: new Float64Array(6 * n) }));
    let scale = (state.logScale || [s0, s0]).map((v) => Math.min(Math.max(v, s0 - room), s0 + room));
    for (let k = 0; k < iterations; k++) {
        const g = R.rigidEnergy(world, pose.pos, pose.quat, problem.ctx).grad, local = (v) => frame(pose.quat, v, back);
        const r = await net.forward({ gradient: local(g), past: past.map((h) => ({ gradient: local(h.gradient), direction: local(h.direction) })), logScale: scale });
        const d = frame(pose.quat, r.direction, R.rotate);
        scale = Array.from(r.logScale); past = [{ gradient: g, direction: d }, ...past.slice(0, R.WINDOW - 1)];
        pose = R.moved(pose.pos, pose.quat, d.map((v, i) => v * Math.exp(scale[i % 6 > 2 ? 1 : 0])));
        if (trace) trace(k, pose);
    }
    state.past = past; state.logScale = scale; return pose;
}
