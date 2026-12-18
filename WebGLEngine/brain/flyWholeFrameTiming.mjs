// WebGLEngine/brain/flyWholeFrameTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWholeFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 17 (committed at b7bf704c1, before this file existed).
//
// THE WHOLE FRAME ON ONE DEVICE: THE LOOPS, THE FORECASTS AND THE REPORT. Pure: no node import, so the page the harness opens loads it and a gate loads it in node against a scripted handle. It adds three loops to register 16's
// (brain/flyCaptureTiming.mjs, used as it stands: summarize, timeRender, timeGpuRoute, the capture handle):
//   timeGather    (G)  the gather alone on a luminance already in the buffer: the two passes, the copy, the map and the unpack (15.3's REUSE frame, on this device).
//   timeGpuFrame  (F)  THE GPU FRAME: six times draw a face and run the luminance pass, the pose written, then the gather with NO wait between them; the clock at the start and after the unpack.
//   timeCpuFrame  (FC) THE CPU FRAME: captureLiveCubemap as it stands, packLuma, writeBuffer into the same luminance buffer, the pose written, then the gather; the clock at the start and after the unpack.
// plus the accuracy (once, untimed), the forecast rows of register 17 (W1 to W10; W11 is the gate's) and the report lines. The handle is the one thing that touches a device (makeWholeHandle is built from injected pieces, so a
// gate hands in scripted ones; the page hands in the real ones). Every number is a wall clock around awaited steps. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
// THE READINGS OF "WITHIN": W4 and W8 are read as the register's sentence reads, against the SUM or the ESTIMATE (|F - S| <= 0.15 S; |F - E| <= 0.25 E), not against the loop as 16's Q2 was.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as C from "./flyCaptureTiming.mjs";
import { PAGE_SENTINEL } from "./flyPageGather.mjs";

export const WHOLE_DEFAULTS = C.CAPTURE_DEFAULTS;
/** 15.3's dispatch alone, read and unpack, summed, as the estimate 2f prints and W8 grades against: 0.61 + 0.35 + 0.34. */
export const ESTIMATE_GATHER_MS = 1.30;
/** The thresholds of register 17, in one place. Accuracy is in PERCENT OF FULL SCALE (luminance 0 to 1), 14's own bounds. */
export const WHOLE_THRESHOLDS = Object.freeze({ medianPct: 0.001, maxPct: 0.1, routesPct: 0.001, closureTol: 0.15, gatherMs: 2.5, frameMs: 16.7, frameFastMs: 6.5, estimateTol: 0.25, gpuOverCpu: 0.35, cpuLoMs: 12, cpuHiMs: 40 });

const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};
const timeCall = async (name, method, h, reps, warmup) => {
    checkRun(name, reps, warmup);
    const each = [];
    for (let i = 0; i < warmup + reps; i++) { const a = h.now(); await h[method](); const b = h.now(); if (i >= warmup) each.push(b - a); }
    return C.summarize(each);
};
/** (G) the gather alone: the two passes, the copy, the map and the unpack, on a luminance already in the buffer. */
export const timeGather = (h, { reps = WHOLE_DEFAULTS.reps, warmup = WHOLE_DEFAULTS.warmup } = {}) => timeCall("timeGather", "gatherFrame", h, reps, warmup);
/** (F) the GPU frame. */
export const timeGpuFrame = (h, { reps = WHOLE_DEFAULTS.reps, warmup = WHOLE_DEFAULTS.warmup } = {}) => timeCall("timeGpuFrame", "gpuFrame", h, reps, warmup);
/** (FC) the CPU frame. */
export const timeCpuFrame = (h, { reps = WHOLE_DEFAULTS.reps, warmup = WHOLE_DEFAULTS.warmup } = {}) => timeCall("timeCpuFrame", "cpuFrame", h, reps, warmup);

// ---- the accuracy -------------------------------------------------------------------------------------------------------------------------------------------------

/**
 * How one gather's answer sits against another's, as flyGatherBench.accuracy reads it: over the BODY (every axis but the last) the percent-of-full-scale error (median, p95, max), the fraction of axes whose pixel counts
 * are equal and the largest count difference; the LAST axis (straight ahead, y exactly +0) apart, as `ahead`. Refuses lists of different lengths, and fewer than two axes. NaN is an error of NaN (it sticks in the max).
 */
export function bodyAccuracy(a, b) {
    const n = b.values.length, body = n - 1, last = n - 1;
    if (n < 2) throw new Error("bodyAccuracy: " + n + " axes -- a body and one more");
    if (a.values.length !== n) throw new Error("bodyAccuracy: " + a.values.length + " values against " + n);
    const st = V.errorStats(Array.from(a.values.slice(0, body)), Array.from(b.values.slice(0, body)));
    let same = 0, dMax = 0;
    for (let k = 0; k < body; k++) { if (a.pixels[k] === b.pixels[k]) same++; dMax = Math.max(dMax, Math.abs(a.pixels[k] - b.pixels[k])); }
    return { median: st.median, p95: st.p95, max: st.max, same: same / body, dMax, ahead: { gpuPixels: a.pixels[last], cpuPixels: b.pixels[last], diffPct: 100 * Math.abs(a.values[last] - b.values[last]) } };
}

/**
 * Accuracy, once and untimed. The output is reset to the sentinel AND the luminance buffer is filled with it (so that only THIS GPU frame's own luminance passes can make the picture right: the CPU frame's
 * earlier write into the same buffer cannot stand in for them; a sweep found a luminance pass that never ran passing this check without the fill), a GPU frame runs and its raw words are read for LIVENESS (every one of the 3n words must differ from the sentinel, the 3 spare words must equal it);
 * then a cube is captured by the engine, the CPU twin gathers it (f64: panoramaFromCube then gatherDetail), and the CPU frame's route (packLuma, upload, the same gather) gathers it too.
 * Returns { vsTwin: the GPU frame against the twin (bodyAccuracy), cpuVsTwin: the CPU frame against the twin, routesMaxPct: the largest |GPU frame - CPU frame| over EVERY axis in percent of full scale,
 *           live: { words, written, spareUntouched, n }, mean: the twin's mean eye value, nonzero: how many of the n twin values are above zero }.
 */
export async function measureWholeAccuracy(h) {
    h.resetOut(); h.poisonLuma();
    const raw = await h.gpuFrameRaw(), n = h.n, gpu = h.unpack(raw);
    let written = 0;
    for (let k = 0; k < 3 * n; k++) if (raw[k] !== PAGE_SENTINEL) written++;
    const spareUntouched = raw.length === 3 * n + 3 && raw[3 * n] === PAGE_SENTINEL && raw[3 * n + 1] === PAGE_SENTINEL && raw[3 * n + 2] === PAGE_SENTINEL;
    const cube = await h.capture(), twin = h.twin(cube), cpu = h.unpack(await h.cpuFrameFromCube(cube));
    let routesMaxPct = 0, sum = 0, nonzero = 0;
    for (let k = 0; k < n; k++) { routesMaxPct = Math.max(routesMaxPct, 100 * Math.abs(gpu.values[k] - cpu.values[k])); sum += twin.values[k]; if (twin.values[k] > 0) nonzero++; }
    return { vsTwin: bodyAccuracy(gpu, twin), cpuVsTwin: bodyAccuracy(cpu, twin), routesMaxPct, live: { words: raw.length, written, spareUntouched, n }, mean: sum / n, nonzero };
}

/** The whole measurement against a handle. Returns { size, reps, warmup, n, settings, build, render, gpuRoute, gather, gpuFrame, cpuFrame, accuracy }. The order is fixed: render, the GPU route, the gather, the GPU frame, the CPU frame, the accuracy. */
export async function runWhole(h, { size = WHOLE_DEFAULTS.size, reps = WHOLE_DEFAULTS.reps, warmup = WHOLE_DEFAULTS.warmup } = {}) {
    checkRun("runWhole", reps, warmup);
    const o = { reps, warmup };
    const render = await C.timeRender(h, o), gpuRoute = await C.timeGpuRoute(h, o), gather = await timeGather(h, o), gpuFrame = await timeGpuFrame(h, o), cpuFrame = await timeCpuFrame(h, o);
    const accuracy = await measureWholeAccuracy(h);
    return { size, reps, warmup, n: h.n, settings: h.settings, build: { pipelinesMs: h.buildMs, uploadMs: h.uploadMs }, render, gpuRoute, gather, gpuFrame, cpuFrame, accuracy };
}

/**
 * The handle on a real device, built from INJECTED functions (the page hands in the real ones, a gate scripted ones). `env` is flyCaptureTiming.makeCaptureHandle's, and besides it:
 *   gather (a flyPageGather.createPageGather result, on the same device, reading pass.buffer), P (the pose the gather's uniform is written with each frame), axes (the flat list the gather and the twin share),
 *   gatherCpu(cube, P, axes) (the CPU twin: flyGatherWgsl.gatherCpu), now().
 */
export function makeWholeHandle(env) {
    const base = C.makeCaptureHandle(env), { gpu, scene, eye, near, far, background, faceViewProj, packLuma, pass, target, gather, P, axes, gatherCpu } = env;
    const draw = (f) => scene.frame({ viewProj: faceViewProj(eye, f, { near, far }), eye, clear: background, read: false, target });
    const drawAll = () => { for (let f = 0; f < 6; f++) { draw(f); pass.run(f); } };
    const cpuRaw = async (cube) => { gpu.queue.writeBuffer(pass.buffer, 0, packLuma(cube)); gather.setPose(P); return gather.frame(); };
    return {
        ...base,
        n: gather.n, outWords: gather.outWords, settings: gather.settings, buildMs: gather.buildMs, uploadMs: gather.uploadMs,
        async gatherFrame() { return gather.unpack(await gather.frame()); },
        async gpuFrame() { drawAll(); gather.setPose(P); return gather.unpack(await gather.frame()); },
        async cpuFrame() { return gather.unpack(await cpuRaw(await base.capture())); },
        async gpuFrameRaw() { drawAll(); gather.setPose(P); return gather.frame(); },
        cpuFrameFromCube: (cube) => cpuRaw(cube),
        twin: (cube) => gatherCpu(cube, P, axes),
        unpack: (raw) => gather.unpack(raw),
        resetOut: () => gather.resetOut(),
        /** Fills the luminance pass's buffer with the sentinel (the accuracy check does it before the GPU frame, so only that frame's own luminance passes can fill it). */
        poisonLuma: () => gpu.queue.writeBuffer(pass.buffer, 0, new Float32Array(pass.words).fill(PAGE_SENTINEL)),
        destroy() { try { gather.destroy(); } catch { /* the device is going away */ } base.destroy(); },
    };
}

// ---- the forecasts of register 17, as code ---------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (x < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const sci = (x) => (Number.isFinite(x) ? x.toExponential(2) : String(x));
/** The rows of register 17: { id, text, held (true, false, or null for NOT READ), detail }. W1 to W4 on any device, W5 to W10 on a hardware one (r.software false). W11 is the gate's. Pure. */
export function forecastRows(r) {
    const th = WHOLE_THRESHOLDS, soft = !!r.software, rows = [], a = r.accuracy, n = a.live.n;
    rows.push({ id: "W1", text: `the page's eye values after a GPU frame against the CPU twin: median <= ${th.medianPct} and max <= ${th.maxPct} percent of full scale over the body`, held: a.vsTwin.median <= th.medianPct && a.vsTwin.max <= th.maxPct, detail: `median ${sci(a.vsTwin.median)}, max ${sci(a.vsTwin.max)} percent` });
    rows.push({ id: "W2", text: `the GPU frame's values and the CPU frame's agree to ${th.routesPct} percent of full scale at every axis`, held: a.routesMaxPct <= th.routesPct, detail: `the largest difference ${sci(a.routesMaxPct)} percent` });
    rows.push({ id: "W3", text: "after the first GPU frame all 3n output words differ from the sentinel and the 3 spare words equal it", held: a.live.written === 3 * n && a.live.spareUntouched === true && a.live.words === 3 * n + 3, detail: `${a.live.written} of ${3 * n} words written, the spare words ${a.live.spareUntouched ? "untouched" : "TOUCHED"}, ${a.live.words} words read` });
    const sum = r.gpuRoute.median + r.gather.median;
    rows.push({ id: "W4", text: `(F) the GPU frame is within ${100 * th.closureTol} percent of (GR) + (G)`, held: Math.abs(r.gpuFrame.median - sum) <= th.closureTol * sum, detail: `(F) ${f(r.gpuFrame.median)} ms against (GR) ${f(r.gpuRoute.median)} + (G) ${f(r.gather.median)} = ${f(sum)}, ratio ${(r.gpuFrame.median / sum).toFixed(3)}` });
    const notRead = { held: null, detail: "NOT READ: this adapter is software" }, hw = (id, text, fn) => rows.push({ id, text, ...(soft ? notRead : fn()) });
    hw("W5", `(G) the gather in the page <= ${th.gatherMs} ms`, () => ({ held: r.gather.median <= th.gatherMs, detail: `${f(r.gather.median)} ms` }));
    hw("W6", `(F) the GPU frame <= ${th.frameMs} ms (one 60 Hz frame)`, () => ({ held: r.gpuFrame.median <= th.frameMs, detail: `${f(r.gpuFrame.median)} ms` }));
    hw("W7", `(F) the GPU frame <= ${th.frameFastMs} ms`, () => ({ held: r.gpuFrame.median <= th.frameFastMs, detail: `${f(r.gpuFrame.median)} ms` }));
    const est = r.gpuRoute.median + ESTIMATE_GATHER_MS;
    hw("W8", `(F) is within ${100 * th.estimateTol} percent of (GR) + ${ESTIMATE_GATHER_MS.toFixed(2)} (the estimate register 16 prints)`, () => ({ held: Math.abs(r.gpuFrame.median - est) <= th.estimateTol * est, detail: `(F) ${f(r.gpuFrame.median)} ms against the estimate ${f(est)}, ratio ${(r.gpuFrame.median / est).toFixed(3)}` }));
    hw("W9", `(F) is at most ${th.gpuOverCpu} of (FC) the CPU frame`, () => ({ held: r.gpuFrame.median <= th.gpuOverCpu * r.cpuFrame.median, detail: `${f(r.gpuFrame.median)} ms against ${f(r.cpuFrame.median)}, ratio ${(r.gpuFrame.median / r.cpuFrame.median).toFixed(3)}` }));
    hw("W10", `(FC) the CPU frame is between ${th.cpuLoMs} and ${th.cpuHiMs} ms`, () => ({ held: r.cpuFrame.median >= th.cpuLoMs && r.cpuFrame.median <= th.cpuHiMs, detail: `${f(r.cpuFrame.median)} ms` }));
    return rows;
}

/** The report as lines: `----` for a measured number, the forecasts with HELD, MISSED or NOT READ. Pure. */
export function formatReport(r) {
    const L = [], s = (d) => `median ${f(d.median)} (min ${f(d.min)}, max ${f(d.max)}) ms`, a = r.accuracy, v = a.vsTwin, c = a.cpuVsTwin;
    L.push(`  ----  adapter: ${r.adapter.name} (${r.software ? "SOFTWARE" : "hardware"}); the engine's own gfx/device.js webgpu device; stage 1's field, pose P1, cube ${r.size} x ${r.size} x 6, ${r.n} axes, panorama ${r.settings.width} x ${r.settings.height}, ${r.settings.ss} x ${r.settings.ss} sub-samples; ${r.warmup} warm-up and ${r.reps} timed frames in each loop`);
    L.push(`  ----  built once, not graded: the pipelines ${f(r.build.pipelinesMs)} ms, the uploads ${f(r.build.uploadMs)} ms`);
    L.push(`  ----  (R) RENDER  six faces drawn into the target, no readback: ${s(r.render)}`);
    L.push(`  ----  (GR) THE GPU ROUTE of register 16 (six times: draw a face, run the luminance pass on it; one wait): ${s(r.gpuRoute)}`);
    L.push(`  ----  (G) THE GATHER ALONE in the page (two passes, copy, map, unpack; the luminance already there): ${s(r.gather)}`);
    L.push(`  ----  (F) THE GPU FRAME (six draws and luminance passes, the pose, the gather, no wait between): ${s(r.gpuFrame)}`);
    L.push(`  ----  (FC) THE CPU FRAME (captureLiveCubemap, packLuma, writeBuffer, the pose, the gather): ${s(r.cpuFrame)}`);
    if (r.software) L.push("  ----  ESTIMATE of a whole frame (the GPU route plus the gather as 15.3 measured it): NOT READ: this adapter is software");
    else {
        const est = r.gpuRoute.median + ESTIMATE_GATHER_MS;
        L.push(`  ----  ESTIMATE, composed from two devices (register 16's): (GR) ${f(r.gpuRoute.median)} + ${ESTIMATE_GATHER_MS.toFixed(2)} (15.3's dispatch, read and unpack) = ${f(est)} ms, beside the MEASURED (F) ${f(r.gpuFrame.median)} ms; the CPU frame is ${(r.cpuFrame.median / r.gpuFrame.median).toFixed(1)} times the GPU frame`);
    }
    L.push(`  ----  accuracy (percent of full scale, over ${r.n - 1} axes and the last apart): the GPU frame against the CPU twin: median ${sci(v.median)}, p95 ${sci(v.p95)}, max ${sci(v.max)}; counts equal in ${(100 * v.same).toFixed(1)} percent of axes, at most ${v.dMax} apart; the axis straight ahead differs by ${sci(v.ahead.diffPct)} (${v.ahead.gpuPixels} pixels against ${v.ahead.cpuPixels})`);
    L.push(`  ----  accuracy: the CPU frame against the CPU twin: median ${sci(c.median)}, p95 ${sci(c.p95)}, max ${sci(c.max)}; the GPU frame against the CPU frame at every axis: the largest difference ${sci(a.routesMaxPct)}`);
    L.push(`  ----  liveness: ${a.live.written} of ${3 * a.live.n} output words written, the 3 spare words ${a.live.spareUntouched ? "untouched" : "TOUCHED"}; the picture (the twin's eye values): mean ${a.mean.toFixed(3)}, ${a.nonzero} of ${a.live.n} above zero`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
