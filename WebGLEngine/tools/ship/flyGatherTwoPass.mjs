// WebGLEngine/tools/ship/flyGatherTwoPass.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGatherTwoPass-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 14 (before this file existed).
//
//   node tools/ship/flyGatherTwoPass.mjs [--size 256] [--reps 20] [--warmup 3] [--out <json path>] [--json]
//
// THE GATHER IN TWO PASSES ON THIS MACHINE'S DEVICE: brain/flyGatherTwoPass.mjs's three kernels (the panorama once; the cones summed by a workgroup a cone; and the same sum a thread a cone as the ablation), run on ONE
// node-webgpu device beside the bench's first and table kernels, so every ratio is within one run on one device. Per kernel it times, as flyGatherBench.mjs does, a resident dispatch (a warm-up of --warmup, then --reps timed,
// each submitted and awaited with queue.onSubmittedWorkDone; median, min, max): pass 1 alone, each pass 2 alone, and the two passes in ONE command buffer, one submit (what a frame does), for both variants. It reads each
// variant's answer and the panorama back and compares them with the CPU twins (panoramaFromCube, gatherDetail) and with the table kernel's counts, runs each variant twice to see whether the words are the same, and times a whole
// frame (pack the luminance from the cube, upload it, the two passes, read back, unpack) for the parallel variant. The cube is the bench's noise cube at --size, pose P1, the bench's 1515 axes; the CPU path is timed on this machine.
// Every number is a `----` line (the adapter named by headlessGpu.noteNativeAdapter), then one line `TWOPASS_JSON {...}`. The forecasts of register 14 are printed with HELD or MISSED (T1 to T7, and W1 to W8 on a hardware
// adapter; a forecast that needs the other kind of device is printed NOT READ). NOTHING IS ASSERTED ON SPEED OR ON HOW CLOSE: a missed forecast is printed. T8 is the gate's own.
// NOT DONE: the engine's real capture (a browser), the engine's own cube render, webgl2 (no compute), a panorama size other than the settings'. No value of Zhao's eye map is read or written.
// Exit status: 0 it ran, 2 a bad option (refused before anything runs), 3 this machine has no node-webgpu device.
"use strict";
import fs from "node:fs";
import { performance } from "node:perf_hooks";
import { pathToFileURL } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import { storageWords, LIVENESS_SENTINEL, exitCleanly } from "./headlessGpu.mjs";
import { BENCH_DEFAULTS, summarize, noiseCube, benchAxes, accuracy, makeHandle, timeKernel, FLOOR_WGSL, openDevice } from "./flyGatherBench.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as T from "../../brain/flyGatherTwoPass.mjs";

export const TWOPASS_DEFAULTS = Object.freeze({ ...BENCH_DEFAULTS });
export const TWOPASS_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--out": "path" }, flags: ["--json"] });
/** The modes a handle can dispatch: one pass, or the two passes in one command buffer. */
export const MODES = Object.freeze({ pano: ["pano"], parallel: ["parallel"], serial: ["serial"], "both-parallel": ["pano", "parallel"], "both-serial": ["pano", "serial"] });
/** The frame of 16 ms (one 60 Hz frame), and the thresholds of the register-14 forecasts, in one place. */
export const FRAME_MS = 16;
export const THRESHOLDS = Object.freeze({ panoOverFrac: 0.0005, panoOverAbs: 1e-5, panoMaxAbs: 0.26, medianPct: 0.001, maxPct: 0.1, sameFrac: 0.95, countApart: 3, variantGapPct: 1e-5,
    softwareRatio: 0.5, hardMs: 16, fastMs: 5, vsFirst: 0.5, serialVsFirst: 0.5, parVsSerial: 0.7 });

// ---- pure helpers -------------------------------------------------------------------------------------------------------------------------------------------

/** Whether two lists hold the same words (Object.is on every element: NaN equals NaN, +0 and -0 differ). A different length is not the same. */
export function sameWords(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let k = 0; k < a.length; k++) if (!Object.is(a[k], b[k])) return false;
    return true;
}
/** The number of positions at which two pixel-count lists differ. Refuses lists of different lengths. */
export function countsApart(a, b) {
    if (a.length !== b.length) throw new Error("countsApart: " + a.length + " counts against " + b.length);
    let d = 0;
    for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) d++;
    return d;
}
/** The largest |a - b| in percent of full scale (luminance 0 to 1). Refuses lists of different lengths. */
export function valueGapPct(a, b) {
    if (a.length !== b.length) throw new Error("valueGapPct: " + a.length + " values against " + b.length);
    let m = 0;
    for (let k = 0; k < a.length; k++) { const d = 100 * Math.abs(a[k] - b[k]); if (Number.isNaN(d)) return Infinity; if (d > m) m = d; }
    return m;
}

// ---- the timing loop, against a handle (a fake in the gate, a device in a run) ----------------------------------------------------------------------------------

/** `warmup` untimed dispatches of `mode`, then `reps` timed ones (wall clock, each awaited): summarize(ms). h = { now(), dispatch(mode) }. */
export async function timeMode(h, mode, { warmup = TWOPASS_DEFAULTS.warmup, reps = TWOPASS_DEFAULTS.reps } = {}) {
    if (!Number.isInteger(reps) || reps < 1) throw new Error("timeMode: reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error("timeMode: warmup " + warmup + " -- a whole number, 0 or more");
    if (!MODES[mode]) throw new Error("timeMode: mode " + JSON.stringify(mode) + " -- one of " + Object.keys(MODES).join(", "));
    for (let i = 0; i < warmup; i++) await h.dispatch(mode);
    const each = [];
    for (let i = 0; i < reps; i++) { const a = h.now(); await h.dispatch(mode); each.push(h.now() - a); }
    return summarize(each);
}
/** An end-to-end frame, `reps` times, in `mode` ("both-parallel" by default): pack the luminance from the cube, upload it, the passes, read back, unpack. Returns summarize(ms). */
export async function timeFrame(h, { cube, n, mode = "both-parallel", reps = TWOPASS_DEFAULTS.e2eReps } = {}) {
    if (!Number.isInteger(reps) || reps < 1) throw new Error("timeFrame: reps " + reps);
    if (!MODES[mode]) throw new Error("timeFrame: mode " + JSON.stringify(mode));
    const each = [];
    for (let i = 0; i < reps; i++) {
        const a = h.now();
        h.writeLuma(G.packLuma(cube));
        await h.dispatch(mode);
        G.unpackGather(Float32Array.from(await h.readOut()), n);
        each.push(h.now() - a);
    }
    return summarize(each);
}

// ---- the device handle -----------------------------------------------------------------------------------------------------------------------------------------

/**
 * A handle on the three kernels on one native device: the three pipelines, the panorama's buffer and every input made ONCE. dispatch(mode) puts the mode's passes into one command buffer and awaits the queue;
 * readOut() returns the output's words, readPano() the panorama's; resetOut() puts the sentinel back in every word of the output (so one mode's answer is not read for another's); writeLuma(data) rewrites the cube's luminance.
 */
export function makeTwoPassHandle({ dev, U, M, cube, P, axes, settings = {}, now = () => performance.now() }) {
    const s = T.twoPassSettings(settings), n = axes.length / 3, outWords = 3 * n + 3, outBytes = outWords * 4, panoWords = T.panoWords(s), panoBytes = panoWords * 4;
    const code = { pano: T.PANO_WGSL, parallel: T.gather2Code("parallel"), serial: T.gather2Code("serial") };
    const dims = { pano: T.panoDispatch(s), parallel: T.gather2Dispatch(n, "parallel"), serial: T.gather2Dispatch(n, "serial") };
    const pipes = {}, binds = {}, checked = new Set(), bufs = [];
    let outBuf = null, readBuf = null, panoBuf = null, panoRead = null, lumaBuf = null;
    const messageOf = (e) => String((e && e.message) || e).slice(0, 300);
    const mk = (size, usage) => { const b = dev.createBuffer({ size, usage }); bufs.push(b); return b; };
    const withData = (words, usage) => { const w = storageWords(words), b = mk(w.byteLength, usage); dev.queue.writeBuffer(b, 0, w); return b; };
    return {
        now, n, outWords, panoWords,
        async build() {
            for (const id of Object.keys(code)) {
                dev.pushErrorScope("validation");
                const shader = dev.createShaderModule({ code: code[id] });
                const ci = await shader.getCompilationInfo(), errs = ci.messages.filter((m) => m.type === "error").map((m) => `${m.lineNum}:${m.linePos} ${m.message}`);
                if (errs.length) { await dev.popErrorScope(); throw new Error("WGSL did not compile (" + id + "): " + errs.join("; ")); }
                pipes[id] = await dev.createComputePipelineAsync({ layout: "auto", compute: { module: shader, entryPoint: "main" } });
                const v = await dev.popErrorScope();
                if (v) throw new Error("the device rejected the " + id + " pipeline: " + messageOf(v));
            }
        },
        async upload() {
            outBuf = mk(outBytes, U.STORAGE | U.COPY_SRC | U.COPY_DST);
            dev.queue.writeBuffer(outBuf, 0, new Float32Array(outWords).fill(LIVENESS_SENTINEL));
            readBuf = mk(outBytes, U.COPY_DST | U.MAP_READ);
            panoBuf = mk(panoBytes, U.STORAGE | U.COPY_SRC | U.COPY_DST);
            dev.queue.writeBuffer(panoBuf, 0, new Float32Array(panoWords).fill(LIVENESS_SENTINEL));
            panoRead = mk(panoBytes, U.COPY_DST | U.MAP_READ);
            const uni = T.packUniformTwoPass(cube, P, n, s), uniBuf = mk(Math.max(16, uni.length * 4), U.UNIFORM | U.COPY_DST);
            dev.queue.writeBuffer(uniBuf, 0, new Float32Array(uni));
            const p1 = T.packPanoInputs(cube, s), p2 = T.packGather2Inputs(axes, s), tab = p1.find((x) => x.binding === T.PANO_BINDINGS.tab);
            lumaBuf = withData(p1.find((x) => x.binding === T.PANO_BINDINGS.luma).data, U.STORAGE | U.COPY_DST);
            const tabBuf = withData(tab.data, U.STORAGE | U.COPY_DST), inp2 = {};
            for (const x of p2) inp2[x.binding] = x.binding === T.GATHER2_BINDINGS.tab ? tabBuf : withData(x.data, U.STORAGE | U.COPY_DST);
            dev.pushErrorScope("validation");
            binds.pano = dev.createBindGroup({ layout: pipes.pano.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: panoBuf } }, { binding: 1, resource: { buffer: uniBuf } }, { binding: 3, resource: { buffer: lumaBuf } }, { binding: 5, resource: { buffer: tabBuf } }] });
            for (const id of T.GATHER2_VARIANTS) {
                const B = T.GATHER2_BINDINGS;
                binds[id] = dev.createBindGroup({ layout: pipes[id].getBindGroupLayout(0), entries: [{ binding: B.out, resource: { buffer: outBuf } }, { binding: B.uniform, resource: { buffer: uniBuf } }, { binding: B.axes, resource: { buffer: inp2[B.axes] } },
                    { binding: B.range, resource: { buffer: inp2[B.range] } }, { binding: B.tab, resource: { buffer: tabBuf } }, { binding: B.pano, resource: { buffer: panoBuf } }] });
            }
            const v = await dev.popErrorScope();
            if (v) throw new Error("the device rejected a bind group: " + messageOf(v));
            await dev.queue.onSubmittedWorkDone();
        },
        writeLuma(data) { if (!lumaBuf) throw new Error("writeLuma: upload() has not run"); dev.queue.writeBuffer(lumaBuf, 0, storageWords(data)); },
        resetOut() { dev.queue.writeBuffer(outBuf, 0, new Float32Array(outWords).fill(LIVENESS_SENTINEL)); },
        async dispatch(mode) {
            const parts = MODES[mode];
            if (!parts) throw new Error("dispatch: mode " + JSON.stringify(mode) + " -- one of " + Object.keys(MODES).join(", "));
            const first = !checked.has(mode); checked.add(mode);
            if (first) dev.pushErrorScope("validation");
            const enc = dev.createCommandEncoder();
            for (const id of parts) { const cp = enc.beginComputePass(); cp.setPipeline(pipes[id]); cp.setBindGroup(0, binds[id]); cp.dispatchWorkgroups(...dims[id]); cp.end(); }
            dev.queue.submit([enc.finish()]);
            await dev.queue.onSubmittedWorkDone();
            if (first) { const v = await dev.popErrorScope(); if (v) throw new Error("the device REJECTED the " + mode + " dispatch -- an empty read-back is not a measurement: " + messageOf(v)); }
        },
        async readOut() {
            const enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(outBuf, 0, readBuf, 0, outBytes); dev.queue.submit([enc.finish()]);
            await readBuf.mapAsync(M.READ); const out = Array.from(new Float32Array(readBuf.getMappedRange())); readBuf.unmap(); return out;
        },
        async readPano() {
            const enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(panoBuf, 0, panoRead, 0, panoBytes); dev.queue.submit([enc.finish()]);
            await panoRead.mapAsync(M.READ); const out = new Float32Array(panoRead.getMappedRange()).slice(); panoRead.unmap(); return out;
        },
        destroy() { for (const b of bufs) { try { b.destroy(); } catch { /* already gone */ } } },
    };
}

// ---- the forecasts of register 14, as code ----------------------------------------------------------------------------------------------------------------------

/** The rows of register 14: { id, text, held (true, false, or null for NOT READ), detail }. T1 to T6 on any device, T7 on a software one; W1 to W8 on hardware. T8 is the gate's. Pure. */
export function forecastRows(r) {
    const th = THRESHOLDS, f = (x) => (Number.isFinite(x) ? (x < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x)), rows = [], par = r.variants.parallel, ser = r.variants.serial, pd = r.pano;
    const both = (fn) => fn(par) && fn(ser), soft = !!r.software, notRead = (why) => ({ held: null, detail: "NOT READ: " + why });
    rows.push({ id: "T1", text: `pass 1's panorama against panoramaFromCube: at most ${100 * th.panoOverFrac} percent of ${pd.n} pixels differ by more than ${th.panoOverAbs} and none by more than ${th.panoMaxAbs}`, held: pd.overFrac <= th.panoOverFrac && pd.maxDiff <= th.panoMaxAbs, detail: `${pd.over} pixels (${(100 * pd.overFrac).toFixed(4)} percent) over, the largest difference ${pd.maxDiff.toExponential(2)}` });
    rows.push({ id: "T2", text: `each pass 2 against the CPU gather: median <= ${th.medianPct} and max <= ${th.maxPct} percent of full scale`, held: both((k) => k.acc.median <= th.medianPct && k.acc.max <= th.maxPct), detail: `parallel median ${par.acc.median.toFixed(5)} max ${par.acc.max.toFixed(5)}, serial median ${ser.acc.median.toFixed(5)} max ${ser.acc.max.toFixed(5)}` });
    rows.push({ id: "T3", text: "the pixel counts are identical to the table kernel's in every axis, both variants", held: both((k) => k.countsVsSecond === 0), detail: `axes that differ: parallel ${par.countsVsSecond}, serial ${ser.countsVsSecond}` });
    rows.push({ id: "T4", text: `the counts equal the CPU's in at least ${100 * th.sameFrac} percent of axes and are never ${th.countApart} apart`, held: both((k) => k.acc.same >= th.sameFrac && k.acc.dMax < th.countApart), detail: `parallel equal in ${(100 * par.acc.same).toFixed(1)} percent, at most ${par.acc.dMax} apart; serial ${(100 * ser.acc.same).toFixed(1)}, ${ser.acc.dMax}` });
    rows.push({ id: "T5", text: "two runs of each variant are bit-identical in every word, panorama included", held: both((k) => k.repeatable) && r.panoRepeatable, detail: `parallel ${par.repeatable}, serial ${ser.repeatable}, panorama ${r.panoRepeatable}` });
    rows.push({ id: "T6", text: `the two variants agree to ${th.variantGapPct} percent of full scale (only the order of the sum differs)`, held: r.variantGapPct <= th.variantGapPct, detail: `the largest gap ${r.variantGapPct.toExponential(2)} percent` });
    rows.push({ id: "T7", text: `SwiftShader: the parallel two-pass dispatch median is at most ${th.softwareRatio} of the table kernel's in the same run`, ...(soft ? { held: par.both.median <= th.softwareRatio * r.second.dispatch.median, detail: `${f(par.both.median)} ms against ${f(r.second.dispatch.median)}, ratio ${f(par.both.median / r.second.dispatch.median)}` } : notRead("this adapter is hardware")) });
    const first = r.first.dispatch.median, hw = (id, text, fn) => rows.push({ id, text, ...(soft ? notRead("this adapter is software") : fn()) });
    hw("W1", `the parallel two-pass dispatch (both passes, one submit) median is at most ${th.hardMs} ms (one 60 Hz frame)`, () => ({ held: par.both.median <= th.hardMs, detail: `${f(par.both.median)} ms` }));
    hw("W2", `the same is at most ${th.fastMs} ms`, () => ({ held: par.both.median <= th.fastMs, detail: `${f(par.both.median)} ms` }));
    hw("W3", `the parallel two-pass dispatch is at most ${th.vsFirst} of the first kernel's dispatch median in the same run`, () => ({ held: par.both.median <= th.vsFirst * first, detail: `${f(par.both.median)} ms against ${f(first)}, ratio ${f(par.both.median / first)}` }));
    hw("W4", `the lookups alone: the serial two-pass dispatch is at most ${th.serialVsFirst} of the first kernel's`, () => ({ held: ser.both.median <= th.serialVsFirst * first, detail: `${f(ser.both.median)} ms against ${f(first)}, ratio ${f(ser.both.median / first)}` }));
    hw("W5", `the threads: the parallel two-pass dispatch is at most ${th.parVsSerial} of the serial one's`, () => ({ held: par.both.median <= th.parVsSerial * ser.both.median, detail: `${f(par.both.median)} ms against ${f(ser.both.median)}, ratio ${f(par.both.median / ser.both.median)}` }));
    hw("W6", `a whole frame (pack, upload, both passes, read back, unpack), parallel, is at most ${th.hardMs} ms`, () => ({ held: par.frame.median <= th.hardMs, detail: `${f(par.frame.median)} ms` }));
    hw("W7", `accuracy on hardware, both variants: median <= ${th.medianPct} and max <= ${th.maxPct} percent of full scale`, () => ({ held: both((k) => k.acc.median <= th.medianPct && k.acc.max <= th.maxPct), detail: `parallel median ${par.acc.median.toFixed(5)} max ${par.acc.max.toFixed(5)}, serial median ${ser.acc.median.toFixed(5)} max ${ser.acc.max.toFixed(5)}` }));
    hw("W8", "pass 1 alone takes longer than the parallel pass 2 alone", () => ({ held: r.passes.pano.median > par.pass2.median, detail: `pass 1 ${f(r.passes.pano.median)} ms, pass 2 ${f(par.pass2.median)} ms` }));
    return rows;
}

/** The report as lines: `----` for a measured number, the forecasts with HELD, MISSED or NOT READ. Pure. */
export function formatReport(r) {
    const f = (x) => (Number.isFinite(x) ? (x < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x)), L = [], s = (d) => `median ${f(d.median)} (min ${f(d.min)}, max ${f(d.max)}) ms`;
    L.push(`  ----  adapter: ${r.adapter.name} (${r.software ? "SOFTWARE" : "hardware"}); cube ${r.size} x ${r.size} x 6, pose P1, ${r.n} axes, panorama ${r.settings.width} x ${r.settings.height}, ${r.settings.ss} x ${r.settings.ss} sub-samples, ${r.warmup} warm-up and ${r.reps} timed dispatches each`);
    L.push(`  ----  the floor of a submit-and-wait (a kernel that writes one word): ${s(r.floor)}`);
    L.push(`  ----  the CPU path (panorama and gather, both eyes): ${f(r.cpuMs)} ms`);
    L.push(`  ----  the first kernel (a thread an axis, trigonometry in the shader): dispatch ${s(r.first.dispatch)}`);
    L.push(`  ----  the table kernel (a thread an axis, tables): dispatch ${s(r.second.dispatch)}`);
    L.push(`  ----  pass 1 alone (the panorama, a thread a pixel): dispatch ${s(r.passes.pano)}; build of the three pipelines ${f(r.buildMs)} ms, upload ${f(r.uploadMs)} ms`);
    for (const id of T.GATHER2_VARIANTS) {
        const k = r.variants[id], name = id === "parallel" ? "parallel (a workgroup of 64 an axis, a tree reduction)" : "serial (a thread an axis, reading the panorama)";
        L.push(`  ----  pass 2 ${name} alone: dispatch ${s(k.pass2)}`);
        L.push(`  ----  the two passes, ${id}, one submit: dispatch ${s(k.both)}${id === "parallel" ? `; a whole frame (pack, upload, dispatch, read back, unpack) median ${f(r.variants.parallel.frame.median)} ms` : ""}`);
        L.push(`  ----  the two passes, ${id}: against the CPU gather median ${k.acc.median.toFixed(5)}, p95 ${k.acc.p95.toFixed(5)}, max ${k.acc.max.toFixed(5)} percent of full scale; counts equal in ${(100 * k.acc.same).toFixed(1)} percent, at most ${k.acc.dMax} apart, ${k.countsVsSecond} axes differ from the table kernel's; worst relative weight ${k.acc.relW.toExponential(1)}; straight ahead ${k.acc.ahead.gpuPixels} pixels against ${k.acc.ahead.cpuPixels}; repeated run identical ${k.repeatable}`);
    }
    L.push(`  ----  the panorama against panoramaFromCube: ${r.pano.over} of ${r.pano.n} pixels over ${THRESHOLDS.panoOverAbs}, the largest difference ${r.pano.maxDiff.toExponential(2)} (pixel ${r.pano.worst}); repeated run identical ${r.panoRepeatable}; the two variants differ by at most ${r.variantGapPct.toExponential(2)} percent of full scale`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

// ---- a run ---------------------------------------------------------------------------------------------------------------------------------------------------------

/** The whole run on this machine's device. Returns { skipped, reason } when there is none, else the report (see formatReport).
 *  `kit` is the device-facing and clock-facing functions the run calls, named so that a gate can hand in scripted ones (added after the first sweep: 89 of 375 mutants of this
 *  function stayed green because the registered run's forecasts are printed, not asserted, and nothing else read what the run does with what it is given). The default of each is the real one. */
export async function runTwoPass({ size = TWOPASS_DEFAULTS.size, reps = TWOPASS_DEFAULTS.reps, warmup = TWOPASS_DEFAULTS.warmup, e2eReps = TWOPASS_DEFAULTS.e2eReps, requireFn = null, say = () => {}, device = null, kit = {} } = {}) {
    const K = { openDevice, makeHandle, timeKernel, makeTwoPassHandle, timeMode, timeFrame, noiseCube, benchAxes, gatherCpu: G.gatherCpu, panoramaCpu: T.panoramaCpu, now: () => performance.now(), ...kit };
    const od = device || await K.openDevice({ requireFn, say });
    if (od.skipped) return od;
    const { adapter, dev, U, M, named } = od;
    try {
        const settings = T.twoPassSettings({}), cube = K.noiseCube(size), P = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), axes = K.benchAxes(), n = axes.length / 3, outCount = 3 * n + 3, workgroups = Math.ceil(n / G.GATHER_WG);
        let cpuMs = Infinity, cpu = null;
        for (let q = 0; q < 2; q++) { const t = K.now(); cpu = K.gatherCpu(cube, P, axes); cpuMs = Math.min(cpuMs, K.now() - t); }
        const cpuPano = K.panoramaCpu(cube, P, settings);
        const fh = K.makeHandle({ dev, U, M, code: FLOOR_WGSL, outCount: 4, workgroups: 1 }), ft = await K.timeKernel(fh, { warmup, reps }); fh.destroy();
        const B1 = G.GATHER_BINDINGS, B2 = G.GATHER_TABLES_BINDINGS;
        const firstH = K.makeHandle({ dev, U, M, code: G.GATHER_WGSL, outCount, uniform: G.packUniform(cube, P, n, {}), inputs: [{ binding: B1.axes, data: G.packAxes(axes) }, { binding: B1.luma, data: G.packLuma(cube) }], workgroups });
        const first = await K.timeKernel(firstH, { warmup, reps }); firstH.destroy();
        const secondH = K.makeHandle({ dev, U, M, code: G.GATHER_TABLES_WGSL, outCount, uniform: G.packUniformTables(cube, P, n, {}), inputs: [{ binding: B2.axes, data: G.packAxes(axes) }, { binding: B2.luma, data: G.packLuma(cube) }, { binding: B2.range, data: G.packRanges(axes) }, { binding: B2.tab, data: G.packTables() }], workgroups });
        const second = await K.timeKernel(secondH, { warmup, reps }), secondOut = G.unpackGather(Float32Array.from(second.raw), n); secondH.destroy();
        const h = K.makeTwoPassHandle({ dev, U, M, cube, P, axes, settings });
        const t0 = h.now(); await h.build(); const t1 = h.now(); await h.upload(); const t2 = h.now();
        const variants = {}, outs = {}, outWords = {};
        let panoOne = null, panoRepeatable = true;
        for (const id of T.GATHER2_VARIANTS) {
            const mode = "both-" + id;
            h.resetOut(); await h.dispatch(mode);
            const raw = Float32Array.from(await h.readOut()), pano = await h.readPano();
            if (id === "parallel") panoOne = pano;
            h.resetOut(); await h.dispatch(mode);
            const raw2 = Float32Array.from(await h.readOut()), pano2 = await h.readPano();
            panoRepeatable = panoRepeatable && sameWords(pano, pano2);
            outWords[id] = raw; outs[id] = G.unpackGather(raw, n);
            variants[id] = { acc: accuracy(outs[id], cpu), countsVsSecond: countsApart(outs[id].pixels.slice(0, n), secondOut.pixels.slice(0, n)), repeatable: sameWords(raw, raw2), pad: outs[id].pad, wrote: raw.filter((v) => v !== LIVENESS_SENTINEL).length };
        }
        const pano = T.panoDifference(panoOne, cpuPano.data, THRESHOLDS.panoOverAbs);
        const variantGapPct = valueGapPct(outs.parallel.values, outs.serial.values);
        const passes = { pano: await K.timeMode(h, "pano", { warmup, reps }) };
        for (const id of T.GATHER2_VARIANTS) {
            variants[id].pass2 = await K.timeMode(h, id, { warmup, reps });
            variants[id].both = await K.timeMode(h, "both-" + id, { warmup, reps });
        }
        variants.parallel.frame = await K.timeFrame(h, { cube, n, mode: "both-parallel", reps: e2eReps });
        h.destroy();
        return { skipped: false, adapter: { name: named.name, vendor: adapter.info?.vendor || null, architecture: adapter.info?.architecture || null }, software: named.software, size, reps, warmup, n, settings, cpuMs, floor: ft.dispatch, buildMs: t1 - t0, uploadMs: t2 - t1,
                 first: { dispatch: first.dispatch }, second: { dispatch: second.dispatch }, passes, variants, pano, panoRepeatable, variantGapPct,
                 ref: { valueSum: cpu.values.reduce((x, y) => x + y, 0), pixelSum: cpu.pixels.reduce((x, y) => x + y, 0) } };
    } finally { if (!device) { try { dev.destroy(); } catch { /* the process is about to exit */ } } }
}

// ---- the command ---------------------------------------------------------------------------------------------------------------------------------------------------

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const cli = parseOrExit("flyGatherTwoPass", TWOPASS_SPEC);
    const r = await runTwoPass({ size: cli.values["--size"], reps: cli.values["--reps"], warmup: cli.values["--warmup"], say: cli.flags.has("--json") ? () => {} : console.log });
    if (r.skipped) { console.error("[flyGatherTwoPass] no node-webgpu device here: " + r.reason); exitCleanly(3); }
    else {
        if (!cli.flags.has("--json")) for (const l of formatReport(r)) console.log(l);
        console.log("TWOPASS_JSON " + JSON.stringify(r));
        if (cli.values["--out"]) fs.writeFileSync(cli.values["--out"], JSON.stringify(r, null, 1) + "\n");
        exitCleanly(0);
    }
}
