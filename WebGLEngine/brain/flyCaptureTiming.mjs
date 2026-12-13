// WebGLEngine/brain/flyCaptureTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyCaptureCost-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 16 (committed at 740e30fc8, before this file existed).
//
// THE ENGINE'S OWN CUBE CAPTURE, ITEMISED, AND THE GPU ROUTE BESIDE IT. Pure: no node import, so the page the harness opens loads it and a gate loads it in node against a scripted handle. The loops (a frame is all six faces):
//   timeCpuParts   the CPU route with the clock read between its parts: (C) CAPTURE (captureLiveCubemap as it stands: six renders, six awaited readbacks, the unpack), (L) PACK the luminance (packLuma of the cube),
//                  (U) UPLOAD it (writeBuffer and the wait); the three parts of a frame sum to that frame.
//   timeCpuRoute   the same three calls with the clock read only at the start and the end (so the closure of the parts, Q2, is a check and not an identity, as 15's clean frame).
//   timeRender     (R) the six faces drawn into the target with NO readback, then the wait.
//   timeGpuRoute   the GPU route: for each face the engine draws it into the target and the luminance pass reads that target into the buffer; one wait at the end.
//   timeLumaAlone  (P) the six luminance passes on an already rendered target, one wait.
// The handle is the one thing that touches a device (makeCaptureHandle builds it from injected functions, so a gate can hand in scripted ones; the page hands in the real ones).
// Every number is a wall clock around awaited steps; a GPU step ends in `await queue.onSubmittedWorkDone()`, so the clock stops when the work has. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
"use strict";

export const CAPTURE_DEFAULTS = Object.freeze({ size: 256, reps: 20, warmup: 3 });
/** The thresholds of register 16, in one place. */
export const CAPTURE_THRESHOLDS = Object.freeze({ accuracyMax: 1e-6, sumTol: 0.10, captureMs: 8, captureOverRender: 2, cpuLoMs: 10, cpuHiMs: 35, passMs: 1, gpuOverCpu: 0.35, gpuMs: 6, packMs: 4 });
/** The gather's own numbers from register 15.3 (node-webgpu, the rig's card), used ONLY for the printed, ungraded estimate of a frame composed from two devices. */
export const GATHER_REF = Object.freeze({ dispatchAloneMs: 0.61, readMs: 0.35, unpackMs: 0.34, source: "register 15.3, node-webgpu on the rig's card" });
/** The three parts of the CPU route, in order. */
export const CPU_PARTS = Object.freeze(["capture", "pack", "upload"]);

export function summarize(ms) {
    if (!Array.isArray(ms) || ms.length === 0) throw new Error("summarize: no times");
    const s = Float64Array.from(ms).sort(), n = s.length, mid = n >> 1;
    return { n, median: n % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, min: s[0], max: s[n - 1] };
}
const checkRun = (name, reps, warmup) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
};

/** LOOP 1. The CPU route with the clock read between its parts. Returns each part's summarize(ms), the frame's (their sum, per frame) and the last cube. */
export async function timeCpuParts(h, { reps = CAPTURE_DEFAULTS.reps, warmup = CAPTURE_DEFAULTS.warmup } = {}) {
    checkRun("timeCpuParts", reps, warmup);
    const each = { capture: [], pack: [], upload: [] }, whole = [];
    let cube = null;
    for (let i = 0; i < warmup + reps; i++) {
        const t0 = h.now(); cube = await h.capture();
        const t1 = h.now(); const data = h.packCpu(cube);
        const t2 = h.now(); await h.upload(data);
        const t3 = h.now();
        if (i < warmup) continue;
        each.capture.push(t1 - t0); each.pack.push(t2 - t1); each.upload.push(t3 - t2); whole.push(t3 - t0);
    }
    return { capture: summarize(each.capture), pack: summarize(each.pack), upload: summarize(each.upload), frame: summarize(whole), cube };
}
/** LOOP 2. The same three calls with the clock read only at the start and the end of each frame. Returns summarize(ms). */
export async function timeCpuRoute(h, { reps = CAPTURE_DEFAULTS.reps, warmup = CAPTURE_DEFAULTS.warmup } = {}) {
    checkRun("timeCpuRoute", reps, warmup);
    const each = [];
    for (let i = 0; i < warmup + reps; i++) {
        const a = h.now();
        await h.upload(h.packCpu(await h.capture()));
        const b = h.now();
        if (i >= warmup) each.push(b - a);
    }
    return summarize(each);
}
const timeCall = async (name, method, h, reps, warmup) => {
    checkRun(name, reps, warmup);
    const each = [];
    for (let i = 0; i < warmup + reps; i++) { const a = h.now(); await h[method](); const b = h.now(); if (i >= warmup) each.push(b - a); }
    return summarize(each);
};
/** (R) the six faces drawn with no readback, then the wait. */
export const timeRender = (h, { reps = CAPTURE_DEFAULTS.reps, warmup = CAPTURE_DEFAULTS.warmup } = {}) => timeCall("timeRender", "renderFaces", h, reps, warmup);
/** The GPU route: six times, draw a face and run the luminance pass on it; one wait. */
export const timeGpuRoute = (h, { reps = CAPTURE_DEFAULTS.reps, warmup = CAPTURE_DEFAULTS.warmup } = {}) => timeCall("timeGpuRoute", "gpuRoute", h, reps, warmup);
/** (P) the six luminance passes on an already rendered target. */
export const timeLumaAlone = (h, { reps = CAPTURE_DEFAULTS.reps, warmup = CAPTURE_DEFAULTS.warmup } = {}) => timeCall("timeLumaAlone", "lumaAlone", h, reps, warmup);

/** Accuracy, once and untimed: the GPU route's buffer against packLuma of a captured cube. { n, max, over: how many values differ by more than `tol`, tol, lengthOk, mean: the captured picture's mean luminance, nonzero: how many of its values are above zero }.
 *  (The last two say what the two routes agreed ABOUT: two all-black routes agree to the last bit, so a gate reads them against the answer key.) */
export async function measureAccuracy(h, { tol = CAPTURE_THRESHOLDS.accuracyMax } = {}) {
    await h.gpuRoute();
    const gpu = await h.readLuma(), cpu = h.packCpu(await h.capture());
    const lengthOk = gpu.length === cpu.length && gpu.length === h.words;
    let max = 0, over = 0, sum = 0, nonzero = 0;
    const n = Math.min(gpu.length, cpu.length);
    for (let k = 0; k < n; k++) { const d = Math.abs(gpu[k] - cpu[k]); max = Math.max(max, d); if (!(d <= tol)) over++; sum += cpu[k]; if (cpu[k] > 0) nonzero++; }   // Math.max keeps a NaN once seen; `!(d <= tol)` counts it
    return { n, max, over, tol, lengthOk, mean: sum / n, nonzero };
}

/** The whole measurement against a handle. Returns { size, reps, warmup, parts, framePartitioned, cpuRoute, render, gpuRoute, lumaAlone, accuracy }. The order is fixed: render, the parts, the clean route, the GPU route, the pass alone, the accuracy. */
export async function runCapture(h, { size = CAPTURE_DEFAULTS.size, reps = CAPTURE_DEFAULTS.reps, warmup = CAPTURE_DEFAULTS.warmup } = {}) {
    checkRun("runCapture", reps, warmup);
    const o = { reps, warmup };
    const render = await timeRender(h, o), p = await timeCpuParts(h, o), cpuRoute = await timeCpuRoute(h, o), gpuRoute = await timeGpuRoute(h, o), lumaAlone = await timeLumaAlone(h, o);
    const accuracy = await measureAccuracy(h);
    return { size, reps, warmup, parts: { capture: p.capture, pack: p.pack, upload: p.upload }, framePartitioned: p.frame, cpuRoute, render, gpuRoute, lumaAlone, accuracy };
}

/**
 * The handle on a real device, built from INJECTED functions (the page hands in the real ones, a gate scripted ones):
 *   env = { gpu (the raw GPUDevice), device (the engine's gfx/device.js device), scene (a gpuDriven scene), eye, size, near, far, background,
 *           faceViewProj(eye, f, { near, far }), captureLiveCubemap(device, scene, eye, opts), packLuma(cube), pass (a createLumaPass result), target (device.texture({ render: true })), now() }
 */
export function makeCaptureHandle(env) {
    const { gpu, device, scene, eye, size, near, far, background, faceViewProj, captureLiveCubemap, packLuma, pass, target } = env, now = env.now || (() => performance.now());
    const wait = () => gpu.queue.onSubmittedWorkDone();
    const draw = (f) => scene.frame({ viewProj: faceViewProj(eye, f, { near, far }), eye, clear: background, read: false, target });
    return {
        words: pass.words,
        now,
        async renderFaces() { for (let f = 0; f < 6; f++) draw(f); await wait(); },
        capture() { return captureLiveCubemap(device, scene, eye, { size, near, far, background }); },
        packCpu: (cube) => packLuma(cube),
        async upload(data) { gpu.queue.writeBuffer(pass.buffer, 0, data); await wait(); },
        async gpuRoute() { for (let f = 0; f < 6; f++) { draw(f); pass.run(f); } await wait(); },
        async lumaAlone() { for (let f = 0; f < 6; f++) pass.run(f); await wait(); },
        readLuma: () => pass.readBack(),
        destroy() { try { pass.destroy(); } catch { /* the device is going away */ } try { target.destroy(); } catch { /* same */ } },
    };
}

// ---- the forecasts of register 16, as code ---------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (x < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const sci = (x) => (Number.isFinite(x) ? x.toExponential(2) : String(x));
/** The rows of register 16: { id, text, held (true, false, or null for NOT READ), detail }. Q1 and Q2 on any device, Q3 to Q9 on a hardware one (r.software false). Q10 is the gate's. Pure. */
export function forecastRows(r) {
    const th = CAPTURE_THRESHOLDS, soft = !!r.software, rows = [], p = r.parts, a = r.accuracy;
    const sum = CPU_PARTS.reduce((s, k) => s + p[k].median, 0);
    rows.push({ id: "Q1", text: `the GPU luminance equals packLuma of the captured cube to ${sci(th.accuracyMax)} at every value`, held: !!a.lengthOk && a.over === 0 && a.max <= th.accuracyMax, detail: `${a.n} values, the largest difference ${sci(a.max)}, ${a.over} over the bound${a.lengthOk ? "" : ", THE LENGTHS DIFFER"}` });
    rows.push({ id: "Q2", text: `the CPU route's loop is within ${100 * th.sumTol} percent of the sum of (C), (L) and (U)`, held: Math.abs(sum - r.cpuRoute.median) <= th.sumTol * r.cpuRoute.median, detail: `the sum ${f(sum)} ms against the loop's ${f(r.cpuRoute.median)}, ratio ${(sum / r.cpuRoute.median).toFixed(3)}` });
    const notRead = { held: null, detail: "NOT READ: this adapter is software" }, hw = (id, text, fn) => rows.push({ id, text, ...(soft ? notRead : fn()) });
    hw("Q3", `(C) the engine's capture median >= ${th.captureMs} ms`, () => ({ held: p.capture.median >= th.captureMs, detail: `${f(p.capture.median)} ms` }));
    hw("Q4", `(C) is at least ${th.captureOverRender} times (R) the six renders`, () => ({ held: p.capture.median >= th.captureOverRender * r.render.median, detail: `${f(p.capture.median)} ms against ${f(r.render.median)}, ratio ${(p.capture.median / r.render.median).toFixed(2)}` }));
    hw("Q5", `the CPU route's median is between ${th.cpuLoMs} and ${th.cpuHiMs} ms`, () => ({ held: r.cpuRoute.median >= th.cpuLoMs && r.cpuRoute.median <= th.cpuHiMs, detail: `${f(r.cpuRoute.median)} ms` }));
    hw("Q6", `(P) the luminance pass alone <= ${th.passMs} ms`, () => ({ held: r.lumaAlone.median <= th.passMs, detail: `${f(r.lumaAlone.median)} ms` }));
    hw("Q7", `the GPU route is at most ${th.gpuOverCpu} of the CPU route`, () => ({ held: r.gpuRoute.median <= th.gpuOverCpu * r.cpuRoute.median, detail: `${f(r.gpuRoute.median)} ms against ${f(r.cpuRoute.median)}, ratio ${(r.gpuRoute.median / r.cpuRoute.median).toFixed(3)}` }));
    hw("Q8", `the GPU route <= ${th.gpuMs} ms`, () => ({ held: r.gpuRoute.median <= th.gpuMs, detail: `${f(r.gpuRoute.median)} ms` }));
    hw("Q9", `(L) packLuma in the page <= ${th.packMs} ms`, () => ({ held: p.pack.median <= th.packMs, detail: `${f(p.pack.median)} ms` }));
    return rows;
}

/** The report as lines: `----` for a measured number, the forecasts with HELD, MISSED or NOT READ. Pure. */
export function formatReport(r) {
    const L = [], s = (d) => `median ${f(d.median)} (min ${f(d.min)}, max ${f(d.max)}) ms`, p = r.parts, a = r.accuracy;
    L.push(`  ----  adapter: ${r.adapter.name} (${r.software ? "SOFTWARE" : "hardware"}); the engine's own gfx/device.js webgpu device; stage 1's field, pose P1's eye, cube ${r.size} x ${r.size} x 6, ${r.warmup} warm-up and ${r.reps} timed frames in each loop (a frame is six faces)`);
    L.push(`  ----  (R) RENDER  six faces drawn into the target, no readback: ${s(r.render)}`);
    L.push(`  ----  (C) CAPTURE captureLiveCubemap as it stands (six renders, six awaited readbacks, the unpack): ${s(p.capture)}`);
    L.push(`  ----  (L) PACK    packLuma of the captured cube, in the page: ${s(p.pack)}`);
    L.push(`  ----  (U) UPLOAD  writeBuffer of the luminance and the wait: ${s(p.upload)}`);
    const sum = CPU_PARTS.reduce((t, k) => t + p[k].median, 0);
    L.push(`  ----  the sum of (C), (L) and (U): ${f(sum)} ms; the partitioned CPU route (the three parts of each frame summed): ${s(r.framePartitioned)}`);
    L.push(`  ----  THE CPU ROUTE (capture, pack, upload; the clock read only at the start and the end): ${s(r.cpuRoute)}`);
    L.push(`  ----  THE GPU ROUTE (six times: draw a face, run the luminance pass on it; one wait): ${s(r.gpuRoute)}`);
    L.push(`  ----  (P) the luminance pass alone (six passes on a rendered target): ${s(r.lumaAlone)}`);
    L.push(`  ----  accuracy: the GPU luminance against packLuma of the captured cube, ${a.n} values, the largest difference ${sci(a.max)}, ${a.over} over ${sci(a.tol)}${a.lengthOk ? "" : ", THE LENGTHS DIFFER"}; the captured picture: mean luminance ${a.mean.toFixed(3)}, ${a.nonzero} of ${a.n} values above zero`);
    if (r.software) L.push("  ----  ESTIMATE of a whole frame (the GPU route plus the gather as 15.3 measured it): NOT READ: this adapter is software");
    else {
        const g = GATHER_REF, est = r.gpuRoute.median + g.dispatchAloneMs + g.readMs + g.unpackMs;
        L.push(`  ----  ESTIMATE, NOT A MEASURED FRAME, composed from two devices: the GPU route ${f(r.gpuRoute.median)} + the gather's dispatch ${g.dispatchAloneMs}, read ${g.readMs} and unpack ${g.unpackMs} (${g.source}) = ${f(est)} ms; the CPU route plus the same three is ${f(r.cpuRoute.median + g.dispatchAloneMs + g.readMs + g.unpackMs)} ms`);
    }
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
