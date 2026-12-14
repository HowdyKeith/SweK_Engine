// WebGLEngine/tools/ship/flyPipeline.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyPipeline-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 20 (committed at 83f759f7f, before this file existed).
//
//   node tools/ship/flyPipeline.mjs [--size 256] [--reps 20] [--warmup 3] [--frames 6] [--hardware] [--out <json path>] [--json]
//
// THE FRAME'S OTHER 4.5 MS. Opens the engine's own origin in Chromium (tools/ship/webgpuHarness.runInEngineOrigin), makes a gfx/device.js webgpu device there, builds 19's moving field and flight, the luminance pass,
// and the two-pass gather with a RING of 2 staging buffers (brain/flyPageGather.mjs's submit and collect, register 20), and runs brain/flyPipelineTiming.mjs: the correctness of the pipelined read-back (untimed),
// then (M) the moving frame, (I) the itemized frame and (P) the pipelined frame. WHICH ADAPTER IT GETS is the harness's, as for flyMotionFrame; `--hardware` passes HARDWARE_ARGS; on software J3 to J7 print NOT READ.
// Every number is a `----` line, then one line `PIPE_JSON {...}`. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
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
import { formatReport, PIPE_REGISTERED } from "../../brain/flyPipelineTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyPipeline]";

export const PIPE_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = PIPE_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000), frames = whole(v["--frames"], "--frames", 2, 60);
    for (const r of [size, reps, warmup, frames]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, frames: frames.x ?? d.frames, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { size, reps, warmup, frames, advance, ring, axes }. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const MF = await import("/brain/flyMovingField.mjs");
    const L = await import("/brain/flyLumaPass.mjs");
    const PG = await import("/brain/flyPageGather.mjs");
    const PT = await import("/brain/flyPipelineTiming.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    let field = null, pass = null, gather = null;
    try {
        const flight = MF.motionFlight({ frames: a.frames, advance: a.advance }), axes = Float64Array.from(a.axes);
        const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
        field = MF.buildMovingField(dev, flight[0].scene);
        const target = dev.texture({ render: true, width: a.size, height: a.size });
        pass = await L.createLumaPass({ gpu: dev.gpu, target, size: a.size });
        gather = await PG.createPageGather({ gpu: dev.gpu, lumaBuffer: pass.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring });
        const h = PT.makePipeHandle({ field, pass, gather, flight, near: V.FIELD.near, far: V.FIELD.far, background: bg, target, faceViewProj: C.faceViewProj });
        const r = await PT.runPipe(h, { size: a.size, reps: a.reps, warmup: a.warmup });
        return { r, errs };
    } finally { try { if (gather) gather.destroy(); } catch (e) {} try { if (pass) pass.destroy(); } catch (e) {} try { if (field) field.destroy(); } catch (e) {} try { dev.destroy(); } catch (e) {} }
}`;

/** The page's argument. Pure given `axes`. */
export function pipeArgs({ size, reps, warmup, frames, axes }) { return { size, reps, warmup, frames, advance: PIPE_REGISTERED.advance, ring: PIPE_REGISTERED.ring, axes }; }

/** The run through the harness (a gate hands in `kit`). Returns { skipped, reason } | { failed, reason } | the report. */
export async function runPipeline({ size = PIPE_REGISTERED.size, reps = PIPE_REGISTERED.reps, warmup = PIPE_REGISTERED.warmup, frames = PIPE_REGISTERED.frames, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit };
    const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: pipeArgs({ size, reps, warmup, frames, axes: K.axes() }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    return { skipped: false, failed: false, ...rr.result.r, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware, pageErrors: rr.pageErrors || [] };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const cli = parseArgs(argv, PIPE_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyPipeline", cli.errors, PIPE_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyPipeline", [o.message], PIPE_SPEC)) io.err(l); return 2; }
    const r = await runPipeline({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the pipelined frame did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("PIPE_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 20, committed at 83f759f7f before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 20, registeredAt: "83f759f7f", forecasts: Object.freeze(["J1", "J2", "J3", "J4", "J5", "J6", "J7", "J8"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
