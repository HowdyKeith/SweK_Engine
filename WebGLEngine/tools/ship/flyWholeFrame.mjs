// WebGLEngine/tools/ship/flyWholeFrame.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWholeFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 17 (committed at b7bf704c1, before this file existed).
//
//   node tools/ship/flyWholeFrame.mjs [--size 256] [--reps 20] [--warmup 3] [--hardware] [--out <json path>] [--json]
//
// THE WHOLE FRAME ON ONE DEVICE. Register 16 ended on an estimate "composed from two devices": the GPU route measured in the engine's page plus the gather measured in node-webgpu. This opens the engine's own origin in Chromium
// (tools/ship/webgpuHarness.runInEngineOrigin), makes a gfx/device.js webgpu device there, builds stage 1's field with pose P1, and runs the two-pass gather (brain/flyPageGather.mjs) on THAT device, reading the buffer
// brain/flyLumaPass.mjs's pass writes. It times (R) the six renders, (GR) the GPU route of 16, (G) the gather alone, (F) THE GPU FRAME (six draws and luminance passes, the pose, the gather, no wait between) and (FC) THE CPU FRAME
// (captureLiveCubemap, packLuma, writeBuffer, the pose, the gather), each --warmup untimed frames and --reps timed ones; then once, untimed, the page's eye values against the CPU twin and the two routes against each other.
// The loops, the forecasts (W1 to W10) and the report are brain/flyWholeFrameTiming.mjs's (page- and node-loadable). The axes are the bench's generic hex hemisphere (flyGatherBench.benchAxes), computed here and handed to the page.
// The page is served the engine tree over 127.0.0.1; WHICH ADAPTER IT GETS is the harness's: the ordinary run asks for SwiftShader on win32 (Keith's decision), `--hardware` passes the harness's HARDWARE_ARGS (what gpuSwarm --hardware
// does) and the report says which adapter ran and whether it is software. Where it is software W5 to W10 print NOT READ. An adapter the harness cannot describe is treated as NOT hardware (nothing is claimed).
// Every number is a `----` line, then one line `WHOLE_JSON {...}`. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
// NOT DONE: a flight (the loops draw the same pose and scene), the kernel wired into flyEngineGpu, webgl2 (no compute), another cube size than --size, another panorama, GPU timestamps, another GPU, a real fly eye's axes. No value of Zhao's eye map is read or written.
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option (refused before anything runs), 3 no browser or no WebGPU page here, or the page failed or its device reported errors.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { benchAxes } from "./flyGatherBench.mjs";
import { COST_SPEC, COST_SCENE, PAGE_TIMEOUT_MS, readOptions, costScene, describeAdapter } from "./flyCaptureCost.mjs";
import { formatReport } from "../../brain/flyWholeFrameTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyWholeFrame]";

export { readOptions, describeAdapter };
export const WHOLE_SPEC = COST_SPEC;

/** The page's script: a SOURCE of an async function of one argument { scene, pose, axes, size, reps, warmup }. It uses only browser globals, the engine's own modules, and the argument. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const L = await import("/brain/flyLumaPass.mjs");
    const PG = await import("/brain/flyPageGather.mjs");
    const W = await import("/brain/flyWholeFrameTiming.mjs");
    const G = await import("/brain/flyGatherWgsl.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    let h = null;
    try {
        const P = V.makePose({ forward: a.pose.forward, rollDeg: a.pose.rollDeg });
        const sc = V.buildField(dev, a.scene), target = dev.texture({ render: true, width: a.size, height: a.size });
        const pass = await L.createLumaPass({ gpu: dev.gpu, target, size: a.size });
        const axes = Float64Array.from(a.axes);
        const gather = await PG.createPageGather({ gpu: dev.gpu, lumaBuffer: pass.buffer, size: a.size, axes, P });
        const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
        h = W.makeWholeHandle({ gpu: dev.gpu, device: dev, scene: sc, eye: P.eye, size: a.size, near: V.FIELD.near, far: V.FIELD.far, background: bg, faceViewProj: C.faceViewProj, captureLiveCubemap: C.captureLiveCubemap, packLuma: G.packLuma, pass, target, gather, P, axes, gatherCpu: G.gatherCpu });
        const r = await W.runWhole(h, { size: a.size, reps: a.reps, warmup: a.warmup });
        return { r, errs };
    } finally { try { if (h) h.destroy(); } catch (e) {} try { dev.destroy(); } catch (e) {} }
}`;

/** The page's argument for a scene: stage 1's field (the ball), the pose P1 (forward and roll), the bench's axes as a plain list. Pure given `axes`. */
export function wholeArgs({ size, reps, warmup, axes }) {
    const { scene } = costScene();
    return { scene, pose: { forward: [...COST_SCENE.forward], rollDeg: COST_SCENE.rollDeg }, axes, size, reps, warmup };
}

/**
 * The run through the harness. `kit.runPage` is the harness's runInEngineOrigin (a gate hands in a scripted one), `kit.hardwareArgs` the arguments of `--hardware`, `kit.axes()` the flat axes (the bench's by default).
 * Returns { skipped: true, reason } when there is no WebGPU page here, { failed: true, reason } when the page ran and did not finish, else the report (see formatReport).
 */
export async function runWholeFrame({ size = 256, reps = 20, warmup = 3, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit };
    const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: wholeArgs({ size, reps, warmup, axes: K.axes() }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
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
    const cli = parseArgs(argv, WHOLE_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyWholeFrame", cli.errors, WHOLE_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyWholeFrame", [o.message], WHOLE_SPEC)) io.err(l); return 2; }
    const opts = o.opts;
    const r = await runWholeFrame({ size: opts.size, reps: opts.reps, warmup: opts.warmup, hardware: opts.hardware, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the whole frame did not run: ${r.reason}`); return 3; }
    if (!opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("WHOLE_JSON " + JSON.stringify(r));
    if (opts.out) {
        try { (io.writeFile || fs.writeFileSync)(opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 17, committed at b7bf704c1 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 17, registeredAt: "b7bf704c1", forecasts: Object.freeze(["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const code = await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) });
    exitCleanly(code);
}
