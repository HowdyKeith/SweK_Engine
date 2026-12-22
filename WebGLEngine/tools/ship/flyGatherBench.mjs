// WebGLEngine/tools/ship/flyGatherBench.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGatherBench-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 9 (before this file existed).
//
//   node tools/ship/flyGatherBench.mjs [--size 256] [--reps 20] [--warmup 3] [--out <json path>] [--json]
//
// WHAT ONE DISPATCH OF THE FLY'S GPU GATHER COSTS, WITH THE COMPILE TAKEN OUT, AND HOW CLOSE EACH KERNEL IS TO THE CPU GATHER ON THE DEVICE THIS MACHINE HAS.
// brain/flyGatherWgsl-selfcheck.mjs times a call of runWgslComputeNative, which builds the shader module, the pipeline and every buffer on each call, so its times contain each kernel's compile (register 9.0).
// This makes ONE node-webgpu device, and per kernel times apart: the build (shader module, compilation info, pipeline), the upload, `--warmup` untimed dispatches, then `--reps` timed ones (each submitted and awaited
// with queue.onSubmittedWorkDone: wall clock, no readback; median, min, max), the readback, and an end-to-end frame (pack the luminance from the cube, upload it, dispatch, read back, unpack). A trivial kernel's
// dispatch is the floor of the submit-and-wait itself. It also reads the device's own sin, cos, acos and atan2(-0, 1), and times the CPU path (panorama plus gather) on the same machine.
// The cube is the gate's noise cube (hash noise: every texel different, so a texel flip shows and the content does not change the timing), at --size, pose P1, both eyes' axes of the generic eye (1514) and one more,
// straight ahead (1, 0, 0) with y exactly +0, which the first kernel could not find on SwiftShader.
// Every number is printed as a `----` line (the adapter's name by headlessGpu.noteNativeAdapter, which tools/ship/realGpuRun.mjs keeps), then one line `BENCH_JSON {...}`. The forecasts of register 9 are printed
// with their verdicts: those for a software device (R1, R2) when the adapter is software, those for hardware (R3 to R9) when it is not. NOTHING IS ASSERTED ON SPEED OR ON HOW CLOSE: a missed forecast is printed.
// What this does not do: use the engine's real capture (that needs a browser: the gather gate does, and `realGpuRun.mjs --native` runs that gate), time the engine's own cube render, or time webgl2 (no compute there).
// No value of Zhao's eye map is read or written here.
// Exit status: 0 it ran, 2 a bad option (refused before anything runs), 3 this machine has no node-webgpu device.
"use strict";
import fs from "node:fs";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import { headlessGpuSkipReason, configureVulkanIcd, resolveWebgpu, storageWords, noteNativeAdapter, runWgslComputeNative, LIVENESS_SENTINEL, exitCleanly } from "./headlessGpu.mjs";
import { startCard } from "./cardState.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";

export const BENCH_DEFAULTS = Object.freeze({ size: 256, reps: 20, warmup: 3, e2eReps: 5 });
export const BENCH_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--out": "path" }, flags: ["--json"] });
/** The gate's per-call figure for the first kernel on SwiftShader, which forecast R1 is made against (register 9.3): 445 ms. */
export const GATE_FIRST_MS = 445;
/** One 60 Hz frame, in ms (forecast R6). */
export const FRAME_MS = 16;
/** The one WGSL contract the device is held to by the gate: sin and cos within an absolute 2^-11 on [-pi, pi]. */
export const WGSL_TRIG_ABS = 4.9e-4;

// ---- statistics ----------------------------------------------------------------------------------------------------------------------------------------

/** { n, median, min, max } of a list of times; the median of an even count is the mean of the two middle ones. Refuses an empty list. */
export function summarize(ms) {
    if (!Array.isArray(ms) || ms.length === 0) throw new Error("summarize: no times");
    const s = Float64Array.from(ms).sort(), n = s.length, mid = n >> 1;
    return { n, median: n % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, min: s[0], max: s[n - 1] };
}
/** The synthetic cube: six faces of one value per texel from a hash (the gate's noise cube). */
export function noiseCube(size) {
    const hash01 = (f, i, j) => { let h = (Math.imul(f + 1, 73856093) ^ Math.imul(i + 7, 19349663) ^ Math.imul(j + 13, 83492791)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
    return { size, faces: Array.from({ length: 6 }, (_, f) => { const b = new Float32Array(3 * size * size); for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) { const k = (j * size + i) * 3, y = hash01(f, i, j); b[k] = b[k + 1] = b[k + 2] = y; } return b; }) };
}
/** Both eyes' axes of the generic eye (right, then the mirrored left), then straight ahead (1, 0, 0) with y exactly +0 as the last axis. */
export function benchAxes() {
    const eye = F.makeEye(), left = F.mirrorEye(eye), a = new Float64Array(6 * eye.n + 3);
    a.set(eye.dirs, 0); a.set(left.dirs, 3 * eye.n); a.set([1, 0, 0], 6 * eye.n);
    return a;
}
/**
 * How a kernel's answer sits against the CPU gather's. Over the BODY (every axis but the last): the percent-of-full-scale error (median, p95, max), the fraction of axes whose pixel counts are equal, the largest count
 * difference, the worst relative weight. The LAST axis (straight ahead, y exactly +0) is reported apart, as `ahead`, because the first kernel's atan2 of a signed zero is wrong on some devices and one 50 percent row would hide the body.
 */
export function accuracy(gpu, cpu) {
    const n = cpu.values.length, body = n - 1, last = n - 1;
    if (n < 2) throw new Error("accuracy: " + n + " axes -- a body and one more");
    if (gpu.values.length !== n) throw new Error(`accuracy: ${gpu.values.length} values against ${n}`);
    const st = V.errorStats(Array.from(gpu.values.slice(0, body)), Array.from(cpu.values.slice(0, body)));
    let same = 0, dMax = 0, relW = 0;
    for (let k = 0; k < body; k++) {
        if (gpu.pixels[k] === cpu.pixels[k]) same++;
        dMax = Math.max(dMax, Math.abs(gpu.pixels[k] - cpu.pixels[k]));
        if (cpu.weight[k] > 0) relW = Math.max(relW, Math.abs(gpu.weight[k] - cpu.weight[k]) / cpu.weight[k]);
    }
    return { median: st.median, p95: st.p95, max: st.max, same: same / body, dMax, relW,
             ahead: { gpuPixels: gpu.pixels[last], cpuPixels: cpu.pixels[last], diffPct: 100 * Math.abs(gpu.values[last] - cpu.values[last]) } };
}

// ---- the timing loop, against a handle (a fake in the gate, a device in a run) --------------------------------------------------------------------------

/**
 * h = { now(), build(), upload(), dispatch(), readback() } (all but now() async; readback returns the output's words). The order is the point: build once, upload once, `warmup` untimed dispatches,
 * `reps` timed ones, one readback. Returns { buildMs, uploadMs, dispatch: summarize(...), readbackMs, raw }.
 */
export async function timeKernel(h, { warmup = BENCH_DEFAULTS.warmup, reps = BENCH_DEFAULTS.reps } = {}) {
    if (!Number.isInteger(reps) || reps < 1) throw new Error("timeKernel: reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error("timeKernel: warmup " + warmup + " -- a whole number, 0 or more");
    const t0 = h.now(); await h.build(); const t1 = h.now(); await h.upload(); const t2 = h.now();
    for (let i = 0; i < warmup; i++) await h.dispatch();
    const each = [];
    for (let i = 0; i < reps; i++) { const a = h.now(); await h.dispatch(); each.push(h.now() - a); }
    const r0 = h.now(), raw = await h.readback(), r1 = h.now();
    return { buildMs: t1 - t0, uploadMs: t2 - t1, dispatch: summarize(each), readbackMs: r1 - r0, raw };
}
/** An end-to-end frame, `reps` times: pack the cube's luminance, upload it (input `lumaBinding`), dispatch, read back, unpack. Returns summarize(ms). */
export async function timeFrames(h, { cube, n, reps = BENCH_DEFAULTS.e2eReps, lumaBinding = G.GATHER_BINDINGS.luma } = {}) {
    if (!Number.isInteger(reps) || reps < 1) throw new Error("timeFrames: reps " + reps);
    const each = [];
    for (let i = 0; i < reps; i++) {
        const a = h.now();
        h.writeInput(lumaBinding, G.packLuma(cube));
        await h.dispatch();
        G.unpackGather(Float32Array.from(await h.readback()), n);
        each.push(h.now() - a);
    }
    return summarize(each);
}

// ---- the device handle -----------------------------------------------------------------------------------------------------------------------------------

/** A handle on one kernel on one native device: buffers and pipeline made once. `inputs` are read-only storage buffers [{ binding, data }], `uniform` the Float32Array at binding 1 (or null). */
export function makeHandle({ dev, U, M, code, outCount, uniform = null, inputs = [], workgroups = 1, now = () => performance.now() }) {
    let pipe = null, bind = null, outBuf = null, readBuf = null, uniBuf = null, checked = false;
    const bufs = new Map(), bytes = outCount * 4;
    const messageOf = (e) => String((e && e.message) || e).slice(0, 300);
    return {
        now,
        async build() {
            dev.pushErrorScope("validation");
            const shader = dev.createShaderModule({ code });
            const ci = await shader.getCompilationInfo(), errs = ci.messages.filter((m) => m.type === "error").map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
            if (errs.length) { await dev.popErrorScope(); throw new Error("WGSL did not compile: " + errs.join("; ")); }
            pipe = await dev.createComputePipelineAsync({ layout: "auto", compute: { module: shader, entryPoint: "main" } });
            const v = await dev.popErrorScope();
            if (v) throw new Error("the device rejected the pipeline: " + messageOf(v));
        },
        async upload() {
            outBuf = dev.createBuffer({ size: bytes, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST });
            dev.queue.writeBuffer(outBuf, 0, new Float32Array(outCount).fill(LIVENESS_SENTINEL));
            readBuf = dev.createBuffer({ size: bytes, usage: U.COPY_DST | U.MAP_READ });
            const entries = [{ binding: 0, resource: { buffer: outBuf } }];
            if (uniform) {
                uniBuf = dev.createBuffer({ size: Math.max(16, uniform.length * 4), usage: U.UNIFORM | U.COPY_DST });
                dev.queue.writeBuffer(uniBuf, 0, new Float32Array(uniform));
                entries.push({ binding: 1, resource: { buffer: uniBuf } });
            }
            for (const inp of inputs) {
                const words = storageWords(inp.data), b = dev.createBuffer({ size: words.byteLength, usage: U.STORAGE | U.COPY_DST });
                dev.queue.writeBuffer(b, 0, words); bufs.set(inp.binding, b); entries.push({ binding: inp.binding, resource: { buffer: b } });
            }
            dev.pushErrorScope("validation");
            bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries });
            const v = await dev.popErrorScope();
            if (v) throw new Error("the device rejected the bind group: " + messageOf(v));
            await dev.queue.onSubmittedWorkDone();
        },
        writeInput(binding, data) { const b = bufs.get(binding); if (!b) throw new Error("writeInput: no input at binding " + binding); dev.queue.writeBuffer(b, 0, storageWords(data)); },
        async dispatch() {
            const first = !checked; checked = true;
            if (first) dev.pushErrorScope("validation");
            const enc = dev.createCommandEncoder(), cp = enc.beginComputePass();
            cp.setPipeline(pipe); cp.setBindGroup(0, bind); cp.dispatchWorkgroups(workgroups); cp.end();
            dev.queue.submit([enc.finish()]);
            await dev.queue.onSubmittedWorkDone();
            if (first) { const v = await dev.popErrorScope(); if (v) throw new Error("the device REJECTED the dispatch -- an empty read-back is not a measurement: " + messageOf(v)); }
        },
        async readback() {
            const enc = dev.createCommandEncoder();
            enc.copyBufferToBuffer(outBuf, 0, readBuf, 0, bytes);
            dev.queue.submit([enc.finish()]);
            await readBuf.mapAsync(M.READ);
            const out = Array.from(new Float32Array(readBuf.getMappedRange()));
            readBuf.unmap();
            return out;
        },
        destroy() { outBuf?.destroy(); readBuf?.destroy(); uniBuf?.destroy(); for (const b of bufs.values()) b.destroy(); },
    };
}

/** The floor of a submit-and-wait: a kernel that writes one word. */
export const FLOOR_WGSL = `@group(0) @binding(0) var<storage, read_write> o: array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3<u32>) { if (g.x == 0u) { o[0] = 1.0; } }`;

// ---- the forecasts of register 9.3, as code --------------------------------------------------------------------------------------------------------------

/** The forecasts that apply to this report: R1 and R2 on a software adapter, R3 to R9 on hardware. Pure: [{ id, text, held, detail }]. */
export function forecastRows(r) {
    const a = r.kernels.first, b = r.kernels.second, f = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x)), rows = [];
    const ratio = b.dispatch.median / a.dispatch.median;
    if (r.software) {
        rows.push({ id: "R1", text: `SwiftShader, resident: the first kernel's dispatch median is at most 0.7 of the gate's per-call figure of ${GATE_FIRST_MS} ms (${(0.7 * GATE_FIRST_MS).toFixed(0)} ms)`, held: a.dispatch.median <= 0.7 * GATE_FIRST_MS, detail: `${f(a.dispatch.median)} ms` });
        rows.push({ id: "R2", text: "SwiftShader, resident: the second kernel's dispatch median is at most 0.7 of the first's", held: ratio <= 0.7, detail: `${f(b.dispatch.median)} ms against ${f(a.dispatch.median)}, ratio ${f(ratio)}` });
    } else {
        rows.push({ id: "R3", text: "the first kernel agrees with the CPU gather: median <= 0.01 and max <= 0.1 percent of full scale", held: a.acc.median <= 0.01 && a.acc.max <= 0.1, detail: `median ${a.acc.median.toFixed(5)}, p95 ${a.acc.p95.toFixed(5)}, max ${a.acc.max.toFixed(5)}` });
        rows.push({ id: "R4", text: "the first kernel finds straight ahead's cone: its pixel count within 5 percent of the CPU's", held: Math.abs(a.acc.ahead.gpuPixels - a.acc.ahead.cpuPixels) <= 0.05 * Math.max(1, a.acc.ahead.cpuPixels), detail: `${a.acc.ahead.gpuPixels} against ${a.acc.ahead.cpuPixels}` });
        rows.push({ id: "R5", text: "the second kernel agrees as on SwiftShader: median <= 0.001 and max <= 0.1 percent of full scale", held: b.acc.median <= 0.001 && b.acc.max <= 0.1, detail: `median ${b.acc.median.toFixed(5)}, p95 ${b.acc.p95.toFixed(5)}, max ${b.acc.max.toFixed(5)}` });
        rows.push({ id: "R6", text: `one dispatch of each kernel takes at most ${FRAME_MS} ms (one 60 Hz frame) and more than 0.05 ms`, held: [a, b].every((k) => k.dispatch.median <= FRAME_MS && k.dispatch.median > 0.05), detail: `first ${f(a.dispatch.median)} ms, second ${f(b.dispatch.median)} ms` });
        rows.push({ id: "R7", text: "the second kernel's dispatch median is at most 0.7 of the first's", held: ratio <= 0.7, detail: `ratio ${f(ratio)}` });
        const e2e = Math.min(a.frame.median, b.frame.median);
        rows.push({ id: "R8", text: "the end-to-end frame of the faster kernel takes at most a quarter of the CPU path's time on this machine", held: e2e <= 0.25 * r.cpuMs, detail: `${f(e2e)} ms against the CPU path's ${f(r.cpuMs)} ms` });
        rows.push({ id: "R9", text: "the device's sin and cos have a worst absolute error <= 1e-5 over [-pi, pi]", held: r.trig.sinAbs <= 1e-5 && r.trig.cosAbs <= 1e-5, detail: `sin ${r.trig.sinAbs.toExponential(1)}, cos ${r.trig.cosAbs.toExponential(1)}` });
    }
    return rows;
}

/** The report as lines: `----` for a measured number, the forecasts with HELD or MISSED. Pure. */
export function formatReport(r) {
    const f = (x) => (Number.isFinite(x) ? (x < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x)), L = [];
    L.push(`  ----  adapter: ${r.adapter.name} (${r.software ? "SOFTWARE" : "hardware"}); cube ${r.size} x ${r.size} x 6, pose P1, ${r.n} axes, ${r.warmup} warm-up and ${r.reps} timed dispatches each`);
    L.push(`  ----  the floor of a submit-and-wait (a kernel that writes one word): median ${f(r.floor.median)} ms`);
    L.push(`  ----  the CPU path (panorama and gather, both eyes): ${f(r.cpuMs)} ms`);
    L.push(`  ----  the device's own functions: sin worst ${r.trig.sinAbs.toExponential(2)}, cos worst ${r.trig.cosAbs.toExponential(2)}, acos on [0.98, 0.9999] worst absolute ${r.trig.acosAbs.toExponential(2)}, atan2(-0, 1) = ${r.trig.atan2NegZero}`);
    for (const [id, name] of [["first", "first kernel (trigonometry in the shader)"], ["second", "second kernel (tables, no trigonometry)"]]) {
        const k = r.kernels[id];
        L.push(`  ----  ${name}: build ${f(k.buildMs)} ms, upload ${f(k.uploadMs)} ms, dispatch median ${f(k.dispatch.median)} (min ${f(k.dispatch.min)}, max ${f(k.dispatch.max)}) ms, readback ${f(k.readbackMs)} ms, end-to-end frame median ${f(k.frame.median)} ms`);
        L.push(`  ----  ${name}: against the CPU gather median ${k.acc.median.toFixed(5)}, p95 ${k.acc.p95.toFixed(5)}, max ${k.acc.max.toFixed(5)} percent of full scale; counts equal in ${(100 * k.acc.same).toFixed(1)} percent, at most ${k.acc.dMax} apart; worst relative weight ${k.acc.relW.toExponential(1)}; straight ahead ${k.acc.ahead.gpuPixels} pixels against ${k.acc.ahead.cpuPixels}`);
    }
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

// ---- a run ---------------------------------------------------------------------------------------------------------------------------------------------

/** The device's own sin, cos, acos near 1 and atan2 of a signed zero, by one single-shot compute (headlessGpu's runner). */
export async function probeTrig(requireFn = null) {
    const NP = 4096, code = `@group(0) @binding(0) var<storage, read_write> o: array<f32>;
@group(0) @binding(2) var<storage, read> x: array<f32>;
@group(0) @binding(3) var<storage, read> cs: array<f32>;
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) g: vec3<u32>) {
  let i = g.x; if (i >= ${NP}u) { return; }
  let ang = x[i];
  o[i * 4u + 0u] = sin(ang);
  o[i * 4u + 1u] = cos(ang);
  o[i * 4u + 2u] = acos(cs[i]);
  o[i * 4u + 3u] = atan2(-x[${NP}u], 1.0);
}`;
    // the arguments are f32 values the kernel is handed, so the reference is the f64 function of THAT number: what is measured is the device's function and not the rounding of its argument
    const xs = new Float32Array(NP + 1), cs = new Float32Array(NP); for (let i = 0; i < NP; i++) { xs[i] = (i / (NP - 1) * 2 - 1) * 3.14159265; cs[i] = 0.98 + 0.0199 * (i / (NP - 1)); } xs[NP] = 0;
    const r = await runWgslComputeNative({ code, outCount: NP * 4, workgroups: NP / 64, inputs: [{ binding: 2, data: xs }, { binding: 3, data: cs }], requireFn });
    if (!r.ok) return { ok: false, reason: (r.errors || []).join("|") || r.reason };
    let sinAbs = 0, cosAbs = 0, acosAbs = 0;
    for (let i = 0; i < NP; i++) {
        sinAbs = Math.max(sinAbs, Math.abs(r.values[4 * i] - Math.sin(xs[i]))); cosAbs = Math.max(cosAbs, Math.abs(r.values[4 * i + 1] - Math.cos(xs[i])));
        acosAbs = Math.max(acosAbs, Math.abs(r.values[4 * i + 2] - Math.acos(cs[i])));
    }
    return { ok: true, sinAbs, cosAbs, acosAbs, atan2NegZero: r.values[3] };
}

const KEEP = [];
/** One node-webgpu device for the caller to keep: { skipped, reason } when there is none, else { adapter, dev, U, M, named: { name, software } }. The adapter is named by headlessGpu.noteNativeAdapter (through `say`). */
export async function openDevice({ requireFn = null, say = () => {} } = {}) {
    const skip = headlessGpuSkipReason(requireFn);
    if (skip) return { skipped: true, reason: skip };
    configureVulkanIcd();
    const { mod } = resolveWebgpu(requireFn), gpu = mod.create([]), adapter = await gpu.requestAdapter();
    if (!adapter) return { skipped: true, reason: "requestAdapter() returned null" };
    const dev = await adapter.requestDevice(), Gl = mod.globals || globalThis, U = Gl.GPUBufferUsage || globalThis.GPUBufferUsage, M = Gl.GPUMapMode || globalThis.GPUMapMode;
    KEEP.push(gpu, adapter, dev);   // Dawn tears a device down when its instance is collected: a device handed to a caller must keep its instance alive
    return { skipped: false, adapter, dev, U, M, named: noteNativeAdapter(adapter, { say, gate: process.argv[1] || "" }) };
}

/** The whole run on this machine's device. Returns { skipped, reason } when there is none, else the report (see formatReport). */
export async function runBench({ size = BENCH_DEFAULTS.size, reps = BENCH_DEFAULTS.reps, warmup = BENCH_DEFAULTS.warmup, e2eReps = BENCH_DEFAULTS.e2eReps, requireFn = null, say = () => {}, device = null } = {}) {
    const od = device || await openDevice({ requireFn, say });
    if (od.skipped) return od;
    const { adapter, dev, U, M, named } = od;
    try {
        const cube = noiseCube(size), P = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), axes = benchAxes(), n = axes.length / 3, outCount = 3 * n + 3, workgroups = Math.ceil(n / G.GATHER_WG);
        let cpuMs = Infinity, cpu = null;
        for (let q = 0; q < 2; q++) { const t = performance.now(); cpu = G.gatherCpu(cube, P, axes); cpuMs = Math.min(cpuMs, performance.now() - t); }
        const trig = await probeTrig(requireFn);
        if (!trig.ok) throw new Error("the trigonometry probe failed: " + trig.reason);
        const B2 = G.GATHER_TABLES_BINDINGS, B1 = G.GATHER_BINDINGS;
        const specs = {
            first: { code: G.GATHER_WGSL, uniform: G.packUniform(cube, P, n, {}), inputs: [{ binding: B1.axes, data: G.packAxes(axes) }, { binding: B1.luma, data: G.packLuma(cube) }] },
            second: { code: G.GATHER_TABLES_WGSL, uniform: G.packUniformTables(cube, P, n, {}), inputs: [{ binding: B2.axes, data: G.packAxes(axes) }, { binding: B2.luma, data: G.packLuma(cube) }, { binding: B2.range, data: G.packRanges(axes) }, { binding: B2.tab, data: G.packTables() }] },
        };
        const fh = makeHandle({ dev, U, M, code: FLOOR_WGSL, outCount: 4, workgroups: 1 }), ft = await timeKernel(fh, { warmup, reps }); fh.destroy();
        const kernels = {};
        for (const id of ["first", "second"]) {
            const h = makeHandle({ dev, U, M, code: specs[id].code, outCount, uniform: specs[id].uniform, inputs: specs[id].inputs, workgroups }), t = await timeKernel(h, { warmup, reps });
            const raw = Float32Array.from(t.raw), gpuOut = G.unpackGather(raw, n), frame = await timeFrames(h, { cube, n, reps: e2eReps, lumaBinding: id === "first" ? B1.luma : B2.luma });
            kernels[id] = { buildMs: t.buildMs, uploadMs: t.uploadMs, dispatch: t.dispatch, readbackMs: t.readbackMs, frame, acc: accuracy(gpuOut, cpu), pad: gpuOut.pad, wrote: raw.filter((v) => v !== LIVENESS_SENTINEL).length };
            h.destroy();
        }
        return { skipped: false, adapter: { name: named.name, vendor: adapter.info?.vendor || null, architecture: adapter.info?.architecture || null }, software: named.software, size, reps, warmup, n, cpuMs, floor: ft.dispatch, trig, kernels,
                 ref: { valueSum: cpu.values.reduce((x, y) => x + y, 0), pixelSum: cpu.pixels.reduce((x, y) => x + y, 0) } };
    } finally { if (!device) { try { dev.destroy(); } catch { /* the process is about to exit */ } } }
}

// ---- the command ---------------------------------------------------------------------------------------------------------------------------------------

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const cli = parseOrExit("flyGatherBench", BENCH_SPEC);
    const card = await startCard(), r = await runBench({ size: cli.values["--size"], reps: cli.values["--reps"], warmup: cli.values["--warmup"], say: cli.flags.has("--json") ? () => {} : console.log });
    if (r.skipped) { console.error("[flyGatherBench] no node-webgpu device here: " + r.reason); exitCleanly(3); }
    else {
        r.card = await card.end();
        if (!cli.flags.has("--json")) for (const l of [...formatReport(r), "  ----  " + r.card.line]) console.log(l);
        console.log("BENCH_JSON " + JSON.stringify(r));
        if (cli.values["--out"]) fs.writeFileSync(cli.values["--out"], JSON.stringify(r, null, 1) + "\n");
        exitCleanly(0);
    }
}
