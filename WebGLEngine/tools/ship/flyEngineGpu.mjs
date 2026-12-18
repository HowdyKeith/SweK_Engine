// WebGLEngine/tools/ship/flyEngineGpu.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEngineGpu-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 10 (F1 to F8), before this file existed.
//
//   node tools/ship/flyEngineGpu.mjs --out <dir> [--name N] [--backend webgpu|webgl2] [--size 256] [--pose p0|p1] [--ball-dist 6] [--frames 3] [--approach 0.6] [--kernel first|tables|both] [--diff-scale 1]
//
// THE GPU GATHER ON A FLIGHT, COMPARED WITH THE CPU PICTURES. The flight is tools/ship/flyEngineRender.mjs's (a straight flight at the lit ball, the heading kept; the engine's own gfx/device.js draws the six faces from
// each viewpoint in a headless browser; --backend is that render's backend). Per frame the CPU gathers the generic eye's 757 cells for the right eye and the mirrored 757 for the left (brain/flyGatherWgsl.gatherCpu: the
// panorama, then the gather) and each chosen kernel gathers the same 1514 axes on a node-webgpu device, from ONE resident pipeline built once for the whole flight (tools/ship/flyGatherBench.makeHandle): per frame only the
// cube's luminance is written, then dispatch, read back, unpack. The kernels always run on a node-webgpu device, whatever --backend drew the cube, because webgl2 has no compute.
//
// Written into <dir>, per frame i: <name>-f<i>-cpu-{right,left}.svg (what flyEngineRender writes: the CPU's pictures), <name>-f<i>-<kernel>-{right,left}.svg (the GPU's, at the CPU's colour scale, so they sit side by side) and
// <name>-f<i>-<kernel>-diff-{right,left}.svg (|GPU - CPU| in a LINEAR grey, white at --diff-scale percent of full scale, and the picture's title says so: a difference picture without that line is an autoscaled picture of
// noise); and <name>-gpu.json (the flight, the adapter, every cell's CPU and GPU value, each frame's comparison, the worst cells and the times). It exits 0 whenever it ran, whatever the comparison says, and prints the verdict of
// every forecast of register section 10, freshly computed, HELD or MISSED.
//
// NOT TAKEN HERE, and said so: --eyemap (Zhao's map; item 3 is where cells meet the connectome and it stays outside the repository, Part 46), a flight that turns (the pose rows are in the kernel's uniform and makeHandle has no call
// to rewrite it, so every frame's uniform must equal frame 0's and a flight whose frames differ is refused with that said), any other eye than the generic one.
// STAGE 2h (register section 18, registered before this code): a THIRD kernel, `twopass` -- tools/ship/flyGatherTwoPass.mjs's handle, built and uploaded once for the flight; per frame the luminance written, the parallel mode
// (pass 1 and pass 2 in one command buffer, one submit) dispatched, read back, unpacked: the steps the other two take. --kernel twopass runs it alone, --kernel all runs first, tables and twopass; `both` is still first and tables.
// Exit status: 0 it ran, 2 a refusal (a bad option), 3 no render path, no GPU device, or a run that did not run (a dispatch the device rejected).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, webgpuSkipReason } from "./webgpuHarness.mjs";
import { exitCleanly, LIVENESS_SENTINEL } from "./headlessGpu.mjs";
import { benchAxes, accuracy, makeHandle, openDevice, summarize } from "./flyGatherBench.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as T from "../../brain/flyGatherTwoPass.mjs";
import { makeTwoPassHandle } from "./flyGatherTwoPass.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyEngineGpu]";

export const GPU_FLIGHT_SPEC = Object.freeze({ values: { "--out": "string", "--name": "string", "--backend": "string", "--size": "string", "--pose": "string", "--ball-dist": "string", "--frames": "string", "--approach": "string", "--kernel": "string", "--diff-scale": "string" }, flags: [] });
export const GPU_FLIGHT_DEFAULTS = Object.freeze({ name: "fly", backend: "webgpu", size: 256, pose: "p0", ballDist: 6, frames: 3, approach: 0.6, kernel: "both", diffScale: 1 });
/** The ball's radius, cm (flyEngineRender's BALL_R). The eye is refused a flight that ends inside it. */
export const BALL_R = 1.5;
/** What register section 10 forecast F1 to F4 and F7 on: a p1 flight of 4 frames at size 128. F6 is read at size 256. */
export const REGISTERED = Object.freeze({ pose: "p1", frames: 4, size: 128, f6size: 256 });

// ---- the options -------------------------------------------------------------------------------------------------------------------------------------------

/**
 * The options as a flight, or the refusal as text. Pure (nothing exits): { ok: true, opts } or { ok: false, message }. The checks are flyEngineRender's (a number from lo to hi, a whole number where it must be), its
 * guard (a flight that ends at or past the ball's surface is not the flight asked for: the picture is the ball's dark inside) and this command's two (--kernel, --diff-scale).
 */
export function readOptions(values) {
    const v = values || {}, d = GPU_FLIGHT_DEFAULTS, bad = (message) => ({ ok: false, message });
    const num = (s, what, lo, hi, int = false) => { const x = Number(s); return (!Number.isFinite(x) || x < lo || x > hi || (int && !Number.isInteger(x))) ? { err: `${what} ${s} -- ${int ? "a whole number" : "a number"} from ${lo} to ${hi}` } : { x }; };
    if (!v["--out"]) return bad("--out is needed to run");
    const name = v["--name"] || d.name, backend = v["--backend"] || d.backend, pose = v["--pose"] || d.pose, kernel = v["--kernel"] || d.kernel;
    if (!/^[A-Za-z0-9_.-]{1,60}$/.test(name)) return bad(`--name ${name} -- letters, digits, _ . - only`);
    if (!["webgpu", "webgl2"].includes(backend)) return bad(`--backend ${backend} -- webgpu or webgl2`);
    if (!["p0", "p1"].includes(pose)) return bad(`--pose ${pose} -- p0 or p1`);
    if (!KERNEL_CHOICES.includes(kernel)) return bad(`--kernel ${kernel} -- first, tables, twopass, both (first and tables) or all`);
    const sz = num(v["--size"] ?? d.size, "--size", 32, 1024, true); if (sz.err) return bad(sz.err);
    const bd = num(v["--ball-dist"] ?? d.ballDist, "--ball-dist", 3, 50); if (bd.err) return bad(bd.err);
    const fr = num(v["--frames"] ?? d.frames, "--frames", 1, 16, true); if (fr.err) return bad(fr.err);
    const ap = num(v["--approach"] ?? d.approach, "--approach", 0, 0.9); if (ap.err) return bad(ap.err);
    const ds = num(v["--diff-scale"] ?? d.diffScale, "--diff-scale", 0.01, 100); if (ds.err) return bad(ds.err);
    const reach = (bd.x - BALL_R) / bd.x;
    if (fr.x > 1 && ap.x >= reach) return bad(`--approach ${ap.x} with --ball-dist ${bd.x} puts the eye inside the ball (radius ${BALL_R}): it reaches the surface at ${reach.toFixed(3)}; use less than that`);
    return { ok: true, opts: { out: v["--out"], name, backend, size: sz.x, pose, ballDist: bd.x, frames: fr.x, approach: ap.x, kernel, diffScale: ds.x } };
}
/** v2h -- what --kernel takes, and the kernel ids each choice runs, in the order they run. */
export const KERNEL_CHOICES = Object.freeze(["first", "tables", "twopass", "both", "all"]);
export const KERNEL_IDS = Object.freeze(["first", "tables", "twopass"]);
export const kernelIds = (kernel) => (kernel === "both" ? ["first", "tables"] : kernel === "all" ? [...KERNEL_IDS] : [kernel]);
/** The two-pass kernel's mode on a flight: the parallel pass 2 after pass 1, one submit (register 14's W1 route). */
export const TWOPASS_MODE = "both-parallel";

/** The flight, as flyEngineRender draws it: the pose, the ball at fly azimuth 60 and elevation 10, `frames` viewpoints from the start to `approach` of the way to the ball's centre, the heading kept. */
export function flightViews({ pose = "p0", ballDist = 6, frames = 3, approach = 0.6 } = {}) {
    const P0 = pose === "p1" ? V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }) : V.makePose();
    const ball = V.bodyAt(P0, 60, 10, ballDist, BALL_R), scene = V.makeScene({ balls: [ball] });
    const views = Array.from({ length: frames }, (_, i) => { const t = frames > 1 ? (approach * i) / (frames - 1) : 0; return { t, P: V.makePose({ eye: P0.eye.map((e, k) => e + (ball.c[k] - e) * t), forward: P0.f, up: P0.u }) }; });
    return { P0, ball, scene, views };
}

// ---- the comparison ---------------------------------------------------------------------------------------------------------------------------------------

/** The k cells where |GPU - CPU| is largest among the first `nCells` values (both eyes: the right eye's cells, then the left's), as { eye, cell, diffPct, cpu, gpu, cpuPixels, gpuPixels }, largest first. */
export function worstCells(gpu, cpu, nEye, k = 5) {
    const n = 2 * nEye, rows = [];
    for (let i = 0; i < n; i++) rows.push({ eye: i < nEye ? "right" : "left", cell: i < nEye ? i : i - nEye, diffPct: 100 * Math.abs(gpu.values[i] - cpu.values[i]), cpu: cpu.values[i], gpu: gpu.values[i], cpuPixels: cpu.pixels[i], gpuPixels: gpu.pixels[i] });
    return rows.sort((a, b) => b.diffPct - a.diffPct).slice(0, k);
}
const sameWords = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** What one kernel is made of: its code, its uniform for this cube and pose, its inputs (the cube luminance among them) and the binding that luminance goes to. */
export function kernelSpec(id, cube, P, axes) {
    const n = axes.length / 3;
    if (id === "first") { const B = G.GATHER_BINDINGS; return { code: G.GATHER_WGSL, uniform: G.packUniform(cube, P, n, {}), lumaBinding: B.luma, inputs: [{ binding: B.axes, data: G.packAxes(axes) }, { binding: B.luma, data: G.packLuma(cube) }] }; }
    if (id === "twopass") return { uniform: T.packUniformTwoPass(cube, P, n, {}) };   // the handle packs its own inputs; the uniform is what a flight must share
    if (id === "tables") { const B = G.GATHER_TABLES_BINDINGS; return { code: G.GATHER_TABLES_WGSL, uniform: G.packUniformTables(cube, P, n, {}), lumaBinding: B.luma, inputs: [{ binding: B.axes, data: G.packAxes(axes) }, { binding: B.luma, data: G.packLuma(cube) }, { binding: B.range, data: G.packRanges(axes) }, { binding: B.tab, data: G.packTables() }] }; }
    throw new Error("kernelSpec: kernel " + id + " -- first, tables or twopass");
}

/**
 * THE DEVICE CORE. cubes[i] is frame i's capture ({ size, faces }), views[i] = { t, P } its viewpoint (P the pose). Per frame: the CPU gather (gatherCpu, both eyes' axes then straight ahead with y exactly +0: benchAxes),
 * and for each kernel in `kernels` a resident handle built ONCE for the flight (build, upload) and used per frame: pack the cube's luminance, write it, dispatch, read back, unpack. `device` is flyGatherBench.openDevice's
 * result (the gate wraps its `dev` to count calls); `handleFactory` is makeHandle's signature. A flight whose frames do not share one uniform (a different cube size, a different pose) is REFUSED, said so, before any
 * device work: the handle holds the uniform it was built with.
 * Returns { n, nEye, axes, cpu: [{ values, pixels, weight, ms }], kernels: { id: { buildMs, uploadMs, frames: [{ acc, worst, wrote, pad, gpu, ms: { pack, write, dispatch, readback, unpack, e2e } }] } } }.
 */
export async function runGpuFlight({ cubes, views, kernels = ["first", "tables"], device, handleFactory = makeHandle, twoPassFactory = makeTwoPassHandle }) {
    if (!Array.isArray(cubes) || cubes.length === 0 || cubes.length !== views.length) throw new Error(`runGpuFlight: ${cubes && cubes.length} cubes for ${views && views.length} views -- the same number, at least one`);
    for (const id of kernels) if (!KERNEL_IDS.includes(id)) throw new Error("runGpuFlight: kernel " + id + " -- first, tables or twopass");
    const axes = benchAxes(), n = axes.length / 3, nEye = (n - 1) / 2, specs = {};
    for (const id of kernels) {
        specs[id] = kernelSpec(id, cubes[0], views[0].P, axes);
        for (let i = 1; i < cubes.length; i++) {
            const u = kernelSpec(id, cubes[i], views[i].P, axes).uniform;
            if (!sameWords(Array.from(u), Array.from(specs[id].uniform))) throw new Error(`runGpuFlight: frame ${i}'s uniform differs from frame 0's (the cube size or the pose changed): this command keeps one uniform for the whole flight, a flight that turns is not taken`);
        }
    }
    const cpu = cubes.map((cube, i) => { const t = performance.now(), r = G.gatherCpu(cube, views[i].P, axes); return { values: r.values, pixels: r.pixels, weight: r.weight, ms: performance.now() - t }; });
    const out = {}, outCount = 3 * n + 3, workgroups = Math.ceil(n / G.GATHER_WG), { dev, U, M } = device;
    for (const id of kernels) {
        const s = specs[id];
        // v2h -- the two-pass handle speaks its own words (writeLuma, dispatch(mode), readOut); it is put behind the one-pass handle's here, so the frame loop below is one loop for all three kernels
        const h = id !== "twopass" ? handleFactory({ dev, U, M, code: s.code, outCount, uniform: s.uniform, inputs: s.inputs, workgroups })
            : (() => { const t = twoPassFactory({ dev, U, M, cube: cubes[0], P: views[0].P, axes });
                return { now: t.now, build: () => t.build(), upload: () => t.upload(), writeInput: (_binding, data) => t.writeLuma(data), dispatch: () => t.dispatch(TWOPASS_MODE), readback: () => t.readOut(), destroy: () => t.destroy() }; })();
        const b0 = h.now(); await h.build(); const b1 = h.now(); await h.upload(); const b2 = h.now(), frames = [];
        try {
            for (let i = 0; i < cubes.length; i++) {
                const a = h.now(), luma = G.packLuma(cubes[i]), b = h.now();
                h.writeInput(s.lumaBinding, luma); const c = h.now();
                await h.dispatch(); const d = h.now();
                const raw = Float32Array.from(await h.readback()), e = h.now(), gpu = G.unpackGather(raw, n), f = h.now();
                frames.push({ acc: accuracy(gpu, cpu[i]), worst: worstCells(gpu, cpu[i], nEye), wrote: raw.filter((w) => w !== LIVENESS_SENTINEL).length, pad: gpu.pad, gpu: { values: gpu.values, pixels: gpu.pixels, weight: gpu.weight }, ms: { pack: b - a, write: c - b, dispatch: d - c, readback: e - d, unpack: f - e, e2e: f - a } });
            }
        } finally { h.destroy(); }
        out[id] = { buildMs: b1 - b0, uploadMs: b2 - b1, frames };
    }
    return { n, nEye, axes, cpu, kernels: out };
}

// ---- the forecasts of register section 10, as code ----------------------------------------------------------------------------------------------------------

const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));
/**
 * F1, F2, F3, F4, F6 and F7 of register section 10, each graded on the run it is handed: { id, held: true | false | null, text }. `held` is null when the run did not have what the forecast speaks of (a kernel not run, one frame).
 * `r` = { pose, size, frames, ran: result of runGpuFlight }. A run that is not the registered configuration is graded all the same and the text says which it was. F5 (the CPU numbers against the render command's) and F8 (the
 * gate's cost) are the gate's, because they need the render command's own output and the gate's own clock.
 */
export function forecastRows(r) {
    const k = r.ran.kernels, rows = [], reg = r.pose === REGISTERED.pose && r.frames === REGISTERED.frames && r.size === REGISTERED.size;
    const tail = reg ? "" : ` [not the registered configuration (${REGISTERED.pose}, ${REGISTERED.frames} frames, size ${REGISTERED.size}): this run is ${r.pose}, ${r.frames} frames, size ${r.size}]`;
    const row = (id, held, text) => rows.push({ id, held, text: text + tail });
    const none = (id, what) => rows.push({ id, held: null, text: `not graded: ${what}` });
    if (k.tables) { const fr = k.tables.frames, ok = fr.every((x) => x.acc.median <= 0.001 && x.acc.p95 <= 0.02 && x.acc.max <= 0.2); row("F1", ok, `tables kernel, every frame median<=0.001 p95<=0.02 max<=0.2: ${fr.map((x) => `${f3(x.acc.median)}/${f3(x.acc.p95)}/${f3(x.acc.max)}`).join(" ")} (percent of full scale)`); } else none("F1", "the tables kernel was not run");
    if (k.first) { const fr = k.first.frames, ok = fr.every((x) => x.acc.p95 > 0.02 && x.acc.max <= 1.0); row("F2", ok, `first kernel, every frame p95>0.02 and max<=1.0: ${fr.map((x) => `${f3(x.acc.p95)}/${f3(x.acc.max)}`).join(" ")}`); } else none("F2", "the first kernel was not run");
    if (k.first && k.tables) {
        const a = k.first.frames.map((x) => x.acc.ahead), b = k.tables.frames.map((x) => x.acc.ahead), ok = a.every((x) => x.gpuPixels === 0 && x.cpuPixels > 0) && b.every((x) => Math.abs(x.gpuPixels - x.cpuPixels) <= 1);
        row("F3", ok, `straight ahead, pixels per frame: CPU ${a.map((x) => x.cpuPixels).join(",")}; first kernel ${a.map((x) => x.gpuPixels).join(",")} (wanted 0); tables ${b.map((x) => x.gpuPixels).join(",")} (wanted the CPU's within 1)`);
    } else none("F3", "needs both kernels");
    if (k.tables && k.tables.frames.length > 1) { const fr = k.tables.frames, m0 = fr[0].acc.max, mL = fr[fr.length - 1].acc.max; row("F4", mL <= 3 * Math.max(m0, 0.02), `tables kernel max, last frame ${f3(mL)} against 3 x max(frame 0 ${f3(m0)}, 0.02) = ${f3(3 * Math.max(m0, 0.02))}`); } else none("F4", "needs the tables kernel and two frames");
    if (k.tables) { const e2e = summarize(k.tables.frames.map((x) => x.ms.e2e)).median, cpu = summarize(r.ran.cpu.map((x) => x.ms)).median; row("F6", e2e > cpu, `tables end to end, median of the frames ${e2e.toFixed(0)} ms against the CPU path's ${cpu.toFixed(0)} ms (size ${r.size}; the registered reading is size ${REGISTERED.f6size})`); } else none("F6", "the tables kernel was not run");
    if (k.first && k.first.frames.length > 1) { const mx = k.first.frames.map((x) => x.acc.max), top = Math.max(...mx); row("F7", mx[mx.length - 1] === top, `first kernel's max error by frame ${mx.map(f3).join(", ")}: the largest, ${f3(top)}, is in frame ${mx.lastIndexOf(top)} of 0 to ${mx.length - 1}`); } else none("F7", "needs the first kernel and two frames");
    // ---- v2h: register section 18's H1 to H6 and R1 to R5 (H8 is the gate's clock; there is no H7, a numbering slip at registration) ----
    const tp = k.twopass, med = (xs) => summarize(xs).median;
    if (tp) {
        const fr = tp.frames;
        row("H1", fr.every((x) => x.acc.median <= 0.001 && x.acc.p95 <= 0.02 && x.acc.max <= 0.2), `twopass, every frame median<=0.001 p95<=0.02 max<=0.2: ${fr.map((x) => `${f3(x.acc.median)}/${f3(x.acc.p95)}/${f3(x.acc.max)}`).join(" ")}`);
        row("H2", fr.every((x) => Math.abs(x.acc.ahead.gpuPixels - x.acc.ahead.cpuPixels) <= 1), `twopass straight ahead, pixels per frame ${fr.map((x) => x.acc.ahead.gpuPixels).join(",")} against the CPU's ${fr.map((x) => x.acc.ahead.cpuPixels).join(",")} (within 1)`);
        row("H5", fr.every((x) => x.wrote === 3 * r.ran.n && x.pad.every((w) => w === LIVENESS_SENTINEL)), `twopass words written per frame ${fr.map((x) => x.wrote).join(",")} of ${3 * r.ran.n}, the spare words ${fr.every((x) => x.pad.every((w) => w === LIVENESS_SENTINEL)) ? "untouched" : "WRITTEN"}`);
    } else for (const id of ["H1", "H2", "H5"]) none(id, "the twopass kernel was not run");
    if (tp && k.tables) {
        const a = tp.frames, b = k.tables.frames, cells = (fi) => a[fi].gpu.pixels.length;
        const sameCounts = a.every((x, i) => Array.from(x.gpu.pixels).every((c, j) => c === b[i].gpu.pixels[j]));
        const differ = a.map((x, i) => Array.from(x.gpu.pixels).filter((c, j) => c !== b[i].gpu.pixels[j]).length);
        row("H3", sameCounts, `twopass counts against the table kernel's, cells differing per frame: ${differ.join(",")} of ${cells(0)}`);
        const gap = a.map((x, i) => { let m = 0; for (let j = 0; j < x.gpu.values.length; j++) m = Math.max(m, 100 * Math.abs(x.gpu.values[j] - b[i].gpu.values[j])); return m; });
        row("H4", gap.every((g) => g <= 1e-3), `twopass against the table kernel, the largest value gap per frame ${gap.map((g) => g.toExponential(2)).join(", ")} percent (bound 1e-3)`);
        const dT = med(a.map((x) => x.ms.dispatch)), dB = med(b.map((x) => x.ms.dispatch)), eT = med(a.map((x) => x.ms.e2e)), eB = med(b.map((x) => x.ms.e2e));
        if (r.software === true) row("H6", dT <= 0.5 * dB, `SOFTWARE adapter: twopass dispatch median ${dT.toFixed(1)} ms against the table kernel's ${dB.toFixed(1)}, ratio ${(dT / dB).toFixed(2)} (bound 0.5)`);
        else none("H6", r.software === false ? "SwiftShader's forecast, and this adapter is hardware" : "the adapter was not named");
        if (r.software === false) {
            row("R3", eT <= 0.5 * eB, `hardware: twopass end to end median ${eT.toFixed(2)} ms against the table kernel's ${eB.toFixed(2)}, ratio ${(eT / eB).toFixed(3)} (bound 0.5)`);
            row("R5", dB >= 15, `hardware: the table kernel's dispatch median ${dB.toFixed(2)} ms (at least 15)`);
        } else for (const id of ["R3", "R5"]) none(id, "the rig's forecast, read on a hardware adapter only");
    } else for (const id of ["H3", "H4", "H6", "R3", "R5"]) none(id, "needs the twopass and the table kernel");
    if (tp && r.software === false) {
        const fr = tp.frames, d = med(fr.map((x) => x.ms.dispatch)), e = med(fr.map((x) => x.ms.e2e));
        row("R1", d <= 2, `hardware: twopass dispatch median ${d.toFixed(2)} ms (at most 2)`);
        row("R2", e <= 16, `hardware: twopass end to end median ${e.toFixed(2)} ms (at most 16)`);
        row("R4", fr.every((x) => x.acc.median <= 0.001 && x.acc.p95 <= 0.02 && x.acc.max <= 0.2), `hardware: twopass as H1, every frame ${fr.map((x) => `${f3(x.acc.median)}/${f3(x.acc.p95)}/${f3(x.acc.max)}`).join(" ")}`);
    } else for (const id of ["R1", "R2", "R4"]) none(id, tp ? "the rig's forecast, read on a hardware adapter only" : "the twopass kernel was not run");
    return rows;
}
export const verdictOf = (row) => (row.held === null ? "n/a" : row.held ? "HELD" : "MISSED");

/** The report as lines: per frame and kernel the comparison and the times, the worst cell, then every forecast's verdict. */
export function formatReport(r) {
    const L = [], { ran } = r;
    L.push(`${TAG} adapter: ${r.adapter}${r.software ? " (SOFTWARE: a CPU's times)" : ""}; flight ${r.pose}, ${r.frames} frame(s), size ${r.size}, render backend ${r.backend}; ${ran.n - 1} cells over both eyes + straight ahead`);
    for (const id of Object.keys(ran.kernels)) {
        const kk = ran.kernels[id];
        L.push(`${TAG} kernel ${id}: pipeline built once, ${kk.buildMs.toFixed(0)} ms build, ${kk.uploadMs.toFixed(0)} ms first upload`);
        kk.frames.forEach((x, i) => {
            const w = x.worst[0];
            L.push(`${TAG}   frame ${i} (t ${r.views[i].t.toFixed(2)}): median ${f3(x.acc.median)} p95 ${f3(x.acc.p95)} max ${f3(x.acc.max)} percent of full scale; counts equal in ${(100 * x.acc.same).toFixed(1)} percent, up to ${x.acc.dMax} apart; straight ahead ${x.acc.ahead.gpuPixels} px against ${x.acc.ahead.cpuPixels}; worst cell ${w.eye} #${w.cell} (${f3(w.diffPct)}); frame ${x.ms.e2e.toFixed(0)} ms (pack ${x.ms.pack.toFixed(0)}, write ${x.ms.write.toFixed(0)}, dispatch ${x.ms.dispatch.toFixed(0)}, readback ${x.ms.readback.toFixed(0)}, unpack ${x.ms.unpack.toFixed(0)}); the CPU path ${ran.cpu[i].ms.toFixed(0)} ms`);
        });
    }
    for (const row of forecastRows(r)) L.push(`${TAG} forecast ${row.id}: ${verdictOf(row)} -- ${row.text}`);
    return L;
}

// ---- the files ---------------------------------------------------------------------------------------------------------------------------------------------

/** The pictures and the json for a run, into `outDir`; returns the list of files written. The CPU's and the GPU's pictures share one colour scale (the largest CPU value of the flight, both eyes), the difference pictures their own, said in their title. */
export function writeFlight({ outDir, name, r }) {
    fs.mkdirSync(outDir, { recursive: true });
    const eye = F.makeEye(), left = F.mirrorEye(eye), nEye = r.ran.nEye, files = [], put = (f, s) => { fs.writeFileSync(path.join(outDir, f), s); files.push(f); };
    const halves = (vals) => ({ right: Array.from(vals.slice(0, nEye)), left: Array.from(vals.slice(nEye, 2 * nEye)) });
    const cpuH = r.ran.cpu.map((c) => halves(c.values)), hi = Math.max(...cpuH.flatMap((h) => [...h.right, ...h.left])), dHi = r.diffScale / 100;
    const pic = (vals, e, title, opts = {}) => F.eyeSvg(e, vals, { lo: 0, hi, pitchDeg: F.EYE.pitchDeg, title, ...opts }) + "\n";
    r.views.forEach((v, i) => {
        for (const side of ["right", "left"]) {
            const e = side === "right" ? eye : left;
            put(`${name}-f${i}-cpu-${side}.svg`, pic(cpuH[i][side], e, `cpu ${side} eye, ${name} frame ${i}`));
            for (const id of Object.keys(r.ran.kernels)) {
                const g = halves(r.ran.kernels[id].frames[i].gpu.values)[side], d = g.map((x, k) => Math.abs(x - cpuH[i][side][k]));
                put(`${name}-f${i}-${id}-${side}.svg`, pic(g, e, `${id} kernel ${side} eye, ${name} frame ${i}`));
                put(`${name}-f${i}-${id}-diff-${side}.svg`, pic(d, e, `|${id} kernel - cpu| ${side} eye, ${name} frame ${i}: white is ${r.diffScale} percent of full scale, grey is linear`, { hi: dHi, gamma: 1 }));
            }
        }
    });
    const json = { name, backend: r.backend, size: r.size, pose: r.pose, ballDist: r.ballDist, approach: r.approach, adapter: r.adapter, software: r.software, n: nEye, scale: hi, diffScale: r.diffScale, kernels: Object.keys(r.ran.kernels),
        frames: r.views.map((v, i) => ({ eye: v.P.eye, t: v.t, cpu: cpuH[i], cpuMs: r.ran.cpu[i].ms,
            kernels: Object.fromEntries(Object.keys(r.ran.kernels).map((id) => { const x = r.ran.kernels[id].frames[i]; return [id, { ...halves(x.gpu.values), acc: x.acc, worst: x.worst, wrote: x.wrote, ms: x.ms }]; })) })) };
    put(`${name}-gpu.json`, JSON.stringify(json) + "\n");
    return files;
}

// ---- the command -------------------------------------------------------------------------------------------------------------------------------------------

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 10, committed at acf78fe5b before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 10, registeredAt: "acf78fe5b", forecasts: Object.freeze(["F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const argv = process.argv.slice(2), refuse = (msg, code = 2) => { console.error(`${TAG} REFUSED: ${msg}`); exitCleanly(code); };
    const cli = parseArgs(argv, GPU_FLIGHT_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyEngineGpu", cli.errors, GPU_FLIGHT_SPEC)) console.error(l); exitCleanly(2); }
    if (argv.length === 0) {
        console.log(`${TAG} would draw the engine's field through gfx/device.js from the fly's viewpoint, the same flight as flyEngineRender (--pose p0|p1, the ball --ball-dist cm away, --frames N viewpoints flying at it), gather the generic eye's cells on the CPU and with the GPU kernel(s) chosen by --kernel first|tables|both from one resident pipeline, and write the CPU's, the GPU's and the difference pictures and ${GPU_FLIGHT_DEFAULTS.name}-gpu.json into --out. Nothing was drawn.`);
        exitCleanly(0);
    } else {
        const o = readOptions(cli.values);
        if (!o.ok) refuse(o.message);
        const opts = o.opts, skip = webgpuSkipReason();
        if (skip) refuse(`no render path on this machine: ${skip}`, 3);
        const od = await openDevice({ say: console.log });
        if (od.skipped) refuse(`no node-webgpu device on this machine: ${od.reason}`, 3);
        const { scene, views } = flightViews(opts);
        const rr = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 240000, args: { scene, eyes: views.map((x) => x.P.eye), size: opts.size, backend: opts.backend }, script: `async (a) => {
            const { requestDevice } = await import("/gfx/device.js");
            const V = await import("/brain/flyEngineView.mjs");
            const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
            const dev = await requestDevice(cv, { backend: a.backend, offscreen: a.backend === "webgpu" });
            const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
            const cubes = []; for (const eye of a.eyes) cubes.push(V.packCube(await V.captureField(dev, a.scene, eye, { size: a.size })));
            dev.destroy(); return { errs, cubes };
        }` });
        if (!rr.ok || !rr.result) refuse(`the engine's render did not run: ${String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ")).slice(0, 300)}`, 3);
        if (rr.result.errs.length) refuse(`the device reported errors: ${rr.result.errs.join(" | ").slice(0, 300)}`, 3);
        let ran;
        try { ran = await runGpuFlight({ cubes: rr.result.cubes.map((c) => V.unpackCube(c)), views, kernels: kernelIds(opts.kernel), device: od }); }
        catch (e) { refuse(`the GPU gather did not run: ${String((e && e.message) || e).slice(0, 400)}`, 3); }
        const r = { pose: opts.pose, size: opts.size, frames: opts.frames, backend: opts.backend, ballDist: opts.ballDist, approach: opts.approach, diffScale: opts.diffScale, adapter: od.named.name, software: od.named.software, views, ran };
        const files = writeFlight({ outDir: opts.out, name: opts.name, r });
        for (const l of formatReport(r)) console.log(l);
        console.log(`${TAG} wrote ${files.length} files into ${opts.out}`);
        exitCleanly(0);
    }
}
