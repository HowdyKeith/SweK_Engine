// WebGLEngine/tools/ship/flyMotionFrame.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyMotionFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 19 (committed at 924ebbbf6, before this file existed).
//
//   node tools/ship/flyMotionFrame.mjs [--sizes 128,256,512] [--reps 12] [--warmup 3] [--frames 6] [--advance 1.5] [--hardware] [--out <json path>] [--json]
//
// THE WHOLE FRAME IN MOTION. 17's whole frame (tools/ship/flyWholeFrame.mjs) drew one pose of one static scene and timed it with wall clocks. This opens the engine's own origin in Chromium
// (tools/ship/webgpuHarness.runInEngineOrigin), makes a gfx/device.js webgpu device there and, for each cube size, builds stage 1's field IN MOTION (brain/flyMovingField.mjs: the ball sweeps azimuth 60 to 0 and the
// eye advances, register 19's flight), the luminance pass and the two-pass gather on a device wrapped by brain/flyPassClock.mjs, and times (S) the static frame, (M) the moving frame and (T) the stamped frame (GPU
// timestamps of the draws, the luminance passes, the panorama pass and the gather pass); at --accuracy-size (256 when it is run, else the first size) each flight frame against its own CPU twin and the previous one's.
// The page also asks for a `low-power` and a `high-performance` adapter and names both; when they differ, (M) at 256 (or the first size) runs on the second too. The loops, the forecasts (I1 to I11) and the report
// are brain/flyMotionTiming.mjs's. WHICH ADAPTER IT GETS is the harness's, as for flyWholeFrame: the ordinary run is SwiftShader on win32, `--hardware` passes HARDWARE_ARGS; where it is software I5 to I11 print NOT READ.
// Every number is a `----` line, then one line `MOTION_JSON {...}`. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option (refused before anything runs), 3 no browser or no WebGPU page here, or the page failed or its device reported errors.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { benchAxes } from "./flyGatherBench.mjs";
import { PAGE_TIMEOUT_MS, describeAdapter } from "./flyCaptureCost.mjs";
import { formatReport, MOTION_REGISTERED } from "../../brain/flyMotionTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyMotionFrame]";

export const MOTION_SPEC = Object.freeze({ values: { "--sizes": "string", "--reps": "number", "--warmup": "number", "--frames": "number", "--advance": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. { ok: true, opts } or { ok: false, message }. Sizes: 1 to 4 distinct whole numbers from 8 to 1024, comma-separated. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = MOTION_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000), frames = whole(v["--frames"], "--frames", 2, 60);
    for (const r of [reps, warmup, frames]) if (r.err) return bad(r.err);
    let advance = d.advance;
    if (v["--advance"] !== undefined) { advance = Number(v["--advance"]); if (!(Number.isFinite(advance) && advance >= 0 && advance <= 3)) return bad(`--advance ${v["--advance"]} -- a number from 0 to 3 (cm; the ball is 6 cm away, radius 1.5)`); }
    let sizes = [...d.sizes];
    if (v["--sizes"] !== undefined) {
        const parts = String(v["--sizes"]).split(",").map((x) => x.trim());
        sizes = parts.map(Number);
        if (!parts.length || parts.length > 4 || sizes.some((x) => !Number.isInteger(x) || x < 8 || x > 1024) || new Set(sizes).size !== sizes.length) return bad(`--sizes ${v["--sizes"]} -- 1 to 4 distinct whole numbers from 8 to 1024, comma-separated`);
    }
    const accuracySize = sizes.includes(d.accuracySize) ? d.accuracySize : sizes[0];
    return { ok: true, opts: { sizes, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, frames: frames.x ?? d.frames, advance, accuracySize, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { sizes, reps, warmup, frames, advance, accuracySize, axes }. It uses only browser globals, the engine's own modules, and the argument. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const MF = await import("/brain/flyMovingField.mjs");
    const PC = await import("/brain/flyPassClock.mjs");
    const L = await import("/brain/flyLumaPass.mjs");
    const PG = await import("/brain/flyPageGather.mjs");
    const MT = await import("/brain/flyMotionTiming.mjs");
    const G = await import("/brain/flyGatherWgsl.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const nameOf = (d) => { const i = (d && d.adapterInfo) || {}; return [i.vendor, i.architecture, i.description].filter(Boolean).join(" ") || "unknown (no name)"; };
    const open = async (pref) => { const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64; return requestDevice(cv, { backend: "webgpu", offscreen: true, powerPreference: pref }); };
    const flight = MF.motionFlight({ frames: a.frames, advance: a.advance }), axes = Float64Array.from(a.axes);
    const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
    const errs = [];
    const runOn = async (dev, size, opts) => {
        let h = null;
        try {
            const clock = PC.createPassClock(dev.gpu);
            const field = MF.buildMovingField(dev, flight[0].scene), target = dev.texture({ render: true, width: size, height: size });
            const pass = await L.createLumaPass({ gpu: clock.device, target, size });
            const gather = await PG.createPageGather({ gpu: clock.device, lumaBuffer: pass.buffer, size, axes, P: flight[0].P });
            h = MT.makeMotionHandle({ gpu: dev.gpu, device: dev, field, pass, gather, clock, flight, axes, size, near: V.FIELD.near, far: V.FIELD.far, background: bg, target, faceViewProj: C.faceViewProj, captureLiveCubemap: C.captureLiveCubemap, gatherCpu: G.gatherCpu });
            return await MT.runSize(h, opts);
        } finally { try { if (h) h.destroy(); } catch (e) {} }
    };
    const dev = await open(undefined);
    if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    let low = null, high = null, second = null;
    try {
        const sizes = [];
        for (const size of a.sizes) sizes.push(await runOn(dev, size, { reps: a.reps, warmup: a.warmup, accuracy: size === a.accuracySize }));
        const dl = await open("low-power"), dh = await open("high-performance");
        low = nameOf(dl); high = nameOf(dh);
        try {
            if (low !== high) {
                const s2 = a.sizes.includes(256) ? 256 : a.sizes[0], other = nameOf(dev) === low ? dh : dl;
                const r2 = await runOn(other, s2, { reps: a.reps, warmup: a.warmup, accuracy: false });
                second = { adapter: nameOf(other), size: s2, moving: r2.moving };
            }
        } finally { try { dl.destroy(); } catch (e) {} try { dh.destroy(); } catch (e) {} }
        return { sizes, adapters: { low, high }, second, errs, timestampsGranted: !!(dev.capabilities && dev.capabilities.timestamps) };
    } finally { try { dev.destroy(); } catch (e) {} }
}`;

/** The page's argument. Pure given `axes`. */
export function motionArgs({ sizes, reps, warmup, frames, advance, accuracySize, axes }) { return { sizes: [...sizes], reps, warmup, frames, advance, accuracySize, axes }; }

/**
 * The run through the harness. `kit.runPage` is the harness's runInEngineOrigin (a gate hands in a scripted one), `kit.hardwareArgs` the arguments of `--hardware`, `kit.axes()` the flat axes (the bench's by default).
 * Returns { skipped: true, reason } when there is no WebGPU page here, { failed: true, reason } when the page ran and did not finish, else the report (see formatReport).
 */
export async function runMotionFrame({ sizes = MOTION_REGISTERED.sizes, reps = MOTION_REGISTERED.reps, warmup = MOTION_REGISTERED.warmup, frames = MOTION_REGISTERED.frames, advance = MOTION_REGISTERED.advance, accuracySize = MOTION_REGISTERED.accuracySize, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit };
    const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: motionArgs({ sizes, reps, warmup, frames, advance, accuracySize, axes: K.axes() }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.sizes) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    return { skipped: false, failed: false, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware, frames, advance, accuracySize, sizes: rr.result.sizes, adapters: rr.result.adapters, second: rr.result.second, timestampsGranted: rr.result.timestampsGranted, pageErrors: rr.pageErrors || [] };
}

/** The command as a function: main(argv, io) -> the exit code. io = { out(line), err(line), kit, writeFile }. Nothing exits here. */
export async function main(argv, io) {
    const cli = parseArgs(argv, MOTION_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyMotionFrame", cli.errors, MOTION_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyMotionFrame", [o.message], MOTION_SPEC)) io.err(l); return 2; }
    const opts = o.opts;
    const r = await runMotionFrame({ ...opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the moving frame did not run: ${r.reason}`); return 3; }
    if (!opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("MOTION_JSON " + JSON.stringify(r));
    if (opts.out) {
        try { (io.writeFile || fs.writeFileSync)(opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 19, committed at 924ebbbf6 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 19, registeredAt: "924ebbbf6", forecasts: Object.freeze(["I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8", "I9", "I10", "I11", "I12"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const code = await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) });
    exitCleanly(code);
}
