// WebGLEngine/tools/ship/takeLifScale.mjs -- the Shiu LIF model (brain/lifShiuWgsl.mjs) at the fly brain's size, on a RANDOM graph.
// No connectome data is read or written: the graph is randomNet(138,639 neurons, ~15 million connections), the size of FlyWire's
// whole-brain graph as Shiu et al. 2024 used it. Builds it, runs it on WebGPU, runs the same steps on the CPU reference, and says
// whether the two agree spike for spike, with the time per step of each. Writes nothing.
//   node tools/ship/takeLifScale.mjs [--neurons N] [--synapses E] [--steps S] [--driven F] [--allow-software]
"use strict";
import * as L from "../../brain/lifShiuPort.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";
import { parseOrExit } from "./cliArgs.mjs";   // v4950 -- converted at the ship from the silent indexOf reader: an option this tool does not know is refused, not read past

const CLI = parseOrExit("takeLifScale", { values: { "--neurons": "number", "--synapses": "number", "--steps": "number", "--driven": "number" }, flags: ["--allow-software"] });
const arg = (k, d) => { const v = CLI.values["--" + k]; return v === undefined || v === null ? d : v; };
const n = arg("neurons", 138639), E = arg("synapses", 15000000), steps = arg("steps", 180), driven = arg("driven", 0.01);
const skip = headlessGpuSkipReason();
if (skip) { console.log("[lifScale] NOT RUN: no WebGPU here (" + skip + ")"); exitCleanly(3); }
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]), G = mod.globals || globalThis;
    globalThis.__lifScaleInstance = inst;
    const adapter = await inst.requestAdapter(), info = adapter.info || {};
    const software = /swiftshader|llvmpipe|software|basic render/i.test(`${info.vendor} ${info.architecture} ${info.device} ${info.description}`);
    if (software && !CLI.flags.has("--allow-software")) console.log("[lifScale] note: software adapter (" + (info.description || info.architecture || "?") + "); times say nothing about a real card");
    const dev = await adapter.requestDevice({ requiredLimits: { maxStorageBufferBindingSize: adapter.limits.maxStorageBufferBindingSize, maxBufferSize: adapter.limits.maxBufferSize } });
    const card = await startCard();
    let t0 = performance.now();
    const net = L.randomNet(n, E, { seed: 1 });
    console.log(`[lifScale] built a random ${n}-neuron, ${net.E}-connection graph in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
    const opts = { rate: Array.from({ length: n }, (_, i) => (i % Math.round(1 / driven) === 0 ? 150 : 0)) }, inp = L.inputsOf(n, opts);
    const g = L.makeLifGpu(dev, net, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, seed: 7, cap: 1 << 20 }); g.setInputs(inp);
    await g.run(L.constantsOf().L);   // warm-up: compile and first upload
    t0 = performance.now(); const out = await g.run(steps); const gpuMs = (performance.now() - t0) / steps;
    const st = L.makeState(n, 36); L.stepCpu(net, inp, st, L.constantsOf().L, { seed: 7 });
    t0 = performance.now(); const before = st.spikes.length; L.stepCpu(net, inp, st, steps, { seed: 7 }); const cpuMs = (performance.now() - t0) / steps;
    const cpuSpikes = st.spikes.slice(before);
    const same = out.seen === cpuSpikes.length && out.spikes.length === cpuSpikes.length && out.spikes.every((s, j) => s[0] === cpuSpikes[j][0] && s[1] === cpuSpikes[j][1]);
    const s = await g.read(); let dv = 0; for (let i = 0; i < n; i++) dv = Math.max(dv, Math.abs(s.v[i] - st.v[i]));
    g.destroy();
    console.log(`[lifScale] ${steps} steps (${(steps * 0.1).toFixed(1)} ms of model time), ${Math.round(n * driven)} neurons driven at 150 Hz: ${out.seen} spikes on the GPU, ${cpuSpikes.length} on the CPU`);
    console.log(`[lifScale] GPU ${gpuMs.toFixed(2)} ms/step, CPU ${cpuMs.toFixed(2)} ms/step on ${info.description || info.architecture || "this adapter"}`);
    console.log(same && dv < 1e-3 ? `[lifScale] AGREE: same spikes, step and neuron; voltages within ${dv.toExponential(2)} mV` : `[lifScale] DISAGREE: spikes same ${same}, max dv ${dv}`);
    console.log("[lifScale] " + (await card.end()).line);
    exitCleanly(same && dv < 1e-3 ? 0 : 1);
}
