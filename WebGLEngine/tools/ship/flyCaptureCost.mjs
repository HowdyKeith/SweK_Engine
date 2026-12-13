// WebGLEngine/tools/ship/flyCaptureCost.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyCaptureCost-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 16 (committed at 740e30fc8, before this file existed).
//
//   node tools/ship/flyCaptureCost.mjs [--size 256] [--reps 20] [--warmup 3] [--hardware] [--out <json path>] [--json]
//
// THE ENGINE'S OWN CUBE CAPTURE, ITEMISED, AND A GPU LUMINANCE PASS BESIDE IT. After register 15.3 the luminance's journey (pack, write, transfer) was 77 percent of a 5.46 ms frame, and the cube the gather reads is made by captureLiveCubemap (six
// renders, six awaited readbacks, an unpack) and then packed in JavaScript. This opens the engine's own origin in Chromium (tools/ship/webgpuHarness.runInEngineOrigin), makes a gfx/device.js webgpu device there, builds stage 1's field with the P1 eye,
// and times (R) the six renders alone, (C) captureLiveCubemap as it stands, (L) packLuma of its cube, (U) the upload, the CPU route (C, L, U in a row), the GPU route (draw a face and run brain/flyLumaPass on its target, six times, one wait),
// and the pass alone, each --warmup untimed frames and --reps timed ones; then once, untimed, the GPU luminance against packLuma of a captured cube. The loops and the forecasts are brain/flyCaptureTiming.mjs's (page- and node-loadable).
// The page is served the engine tree over 127.0.0.1; WHICH ADAPTER IT GETS is the harness's: the ordinary run asks for SwiftShader on win32 (Keith's decision), `--hardware` passes the harness's HARDWARE_ARGS (what gpuSwarm --hardware does) and the
// report says which adapter ran and whether it is software. Where it is software Q3 to Q9 print NOT READ. An adapter the harness cannot describe is treated as NOT hardware (nothing is claimed).
// Every number is a `----` line, then one line `CAPTURE_JSON {...}`. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
// NOT DONE: the gather in the page (it runs in node-webgpu, register 15.3), webgl2 (no compute), another cube size than --size, a changing scene, GPU timestamps, another GPU. No value of Zhao's eye map is read or written.
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option (refused before anything runs), 3 no browser or no WebGPU page here, or the page failed or its device reported errors.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import { CAPTURE_DEFAULTS, formatReport } from "../../brain/flyCaptureTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyCaptureCost]";

export const COST_DEFAULTS = CAPTURE_DEFAULTS;
export const COST_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--out": "path" }, flags: ["--json", "--hardware"] });
/** Stage 1's pose and ball (register 12: P1 and the ball at azimuth 60, elevation 10, 6 cm away, radius 1.5 cm): the one scene this measures. */
export const COST_SCENE = Object.freeze({ forward: [0.5, 0.2, -0.84], rollDeg: 25, ball: Object.freeze({ az: 60, el: 10, dist: 6, r: 1.5 }) });
/** The page's time allowed, ms. A peer job's own timeout is the outer bound. */
export const PAGE_TIMEOUT_MS = 600000;

/** The options as a run, or the refusal as text. Pure. { ok: true, opts } or { ok: false, message }. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = COST_DEFAULTS, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000);
    for (const r of [size, reps, warmup]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The adapter the harness described, as a name for the report. */
export function describeAdapter(a) {
    if (!a) return "unknown (the harness could not describe it)";
    return [a.vendor, a.architecture, a.device, a.description].filter(Boolean).join(" ") || "unknown (no name)";
}

/** The page's script: a SOURCE of an async function of one argument { scene, eye, size, reps, warmup }. It uses only browser globals, the engine's own modules, and the argument. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const L = await import("/brain/flyLumaPass.mjs");
    const T = await import("/brain/flyCaptureTiming.mjs");
    const G = await import("/brain/flyGatherWgsl.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    let h = null;
    try {
        const sc = V.buildField(dev, a.scene), target = dev.texture({ render: true, width: a.size, height: a.size });
        const pass = await L.createLumaPass({ gpu: dev.gpu, target, size: a.size });
        const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
        h = T.makeCaptureHandle({ gpu: dev.gpu, device: dev, scene: sc, eye: a.eye, size: a.size, near: V.FIELD.near, far: V.FIELD.far, background: bg, faceViewProj: C.faceViewProj, captureLiveCubemap: C.captureLiveCubemap, packLuma: G.packLuma, pass, target });
        const r = await T.runCapture(h, { size: a.size, reps: a.reps, warmup: a.warmup });
        return { r, errs };
    } finally { try { if (h) h.destroy(); } catch (e) {} try { dev.destroy(); } catch (e) {} }
}`;

/** The scene and the eye the page is handed (JSON-serialisable). Pure. */
export function costScene() {
    const P = V.makePose({ forward: [...COST_SCENE.forward], rollDeg: COST_SCENE.rollDeg }), b = COST_SCENE.ball;
    return { scene: V.makeScene({ balls: [V.bodyAt(P, b.az, b.el, b.dist, b.r)] }), eye: P.eye };
}

/**
 * The run through the harness. `kit.runPage` is the harness's runInEngineOrigin (a gate hands in a scripted one) and `kit.hardwareArgs` the arguments of `--hardware`.
 * Returns { skipped: true, reason } when there is no WebGPU page here, { failed: true, reason } when the page ran and did not finish, else the report (see formatReport).
 */
export async function runCost({ size = COST_DEFAULTS.size, reps = COST_DEFAULTS.reps, warmup = COST_DEFAULTS.warmup, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, ...kit };
    const { scene, eye } = costScene();
    const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: { scene, eye, size, reps, warmup }, script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    const adapter = rr.adapter ? { name: describeAdapter(rr.adapter), vendor: rr.adapter.vendor || null, architecture: rr.adapter.architecture || null } : { name: describeAdapter(null), vendor: null, architecture: null };
    return { skipped: false, failed: false, ...rr.result.r, adapter, software: rr.software !== false, hardwareAsked: !!hardware, pageErrors: rr.pageErrors || [] };
}

// ---- the command ---------------------------------------------------------------------------------------------------------------------------------------------------

/**
 * The command as a function: main(argv, io) -> the exit code. io = { out(line), err(line), kit } (a gate hands in scripted ones; the command hands in the console). Nothing exits here.
 */
export async function main(argv, io) {
    const cli = parseArgs(argv, COST_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyCaptureCost", cli.errors, COST_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyCaptureCost", [o.message], COST_SPEC)) io.err(l); return 2; }
    const opts = o.opts;
    const r = await runCost({ size: opts.size, reps: opts.reps, warmup: opts.warmup, hardware: opts.hardware, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the engine's capture did not run: ${r.reason}`); return 3; }
    if (!opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("CAPTURE_JSON " + JSON.stringify(r));
    if (opts.out) {
        try { (io.writeFile || fs.writeFileSync)(opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const code = await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) });
    exitCleanly(code);
}
