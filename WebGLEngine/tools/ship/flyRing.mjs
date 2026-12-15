// WebGLEngine/tools/ship/flyRing.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyRing-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 21 (committed at e57edfa71, before this file existed).
//
//   node tools/ship/flyRing.mjs [--size 256] [--reps 30] [--warmup 3] [--frames 6] [--hardware] [--out <json path>] [--json]
//
// HOW MANY FRAMES IN FLIGHT. The page of tools/ship/flyPipeline.mjs (19's moving field and flight, the luminance pass, the two-pass gather on the engine's own device), with the gather's ring 4, running
// brain/flyRingTiming.mjs: the correctness at 1, 2 and 3 frames in flight (untimed), then (P1), (P2) and (P3). WHICH ADAPTER IT GETS is the harness's; `--hardware` passes HARDWARE_ARGS; on software K3 to K6 print NOT READ.
// Every number is a `----` line, then one line `RING_JSON {...}`. NOTHING IS ASSERTED ON TIME.
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option, 3 no browser or no WebGPU page here, or the page failed or its device reported errors.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { benchAxes } from "./flyGatherBench.mjs";
import { PAGE_TIMEOUT_MS, describeAdapter } from "./flyCaptureCost.mjs";
import { formatReport, RING_REGISTERED } from "../../brain/flyRingTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyRing]";

export const RING_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. Frames at least 5: the deepest depth (3) must collect at least one frame inside the loop. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = RING_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000), frames = whole(v["--frames"], "--frames", 5, 60);
    for (const r of [size, reps, warmup, frames]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, frames: frames.x ?? d.frames, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { size, reps, warmup, frames, advance, ring, depths, axes }. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const MF = await import("/brain/flyMovingField.mjs");
    const L = await import("/brain/flyLumaPass.mjs");
    const PG = await import("/brain/flyPageGather.mjs");
    const PT = await import("/brain/flyPipelineTiming.mjs");
    const RT = await import("/brain/flyRingTiming.mjs");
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
        const r = await RT.runRing(h, { size: a.size, reps: a.reps, warmup: a.warmup, depths: a.depths });
        return { r, errs };
    } finally { try { if (gather) gather.destroy(); } catch (e) {} try { if (pass) pass.destroy(); } catch (e) {} try { if (field) field.destroy(); } catch (e) {} try { dev.destroy(); } catch (e) {} }
}`;

/** The page's argument. Pure given `axes`. */
export function ringArgs({ size, reps, warmup, frames, axes }) { return { size, reps, warmup, frames, advance: RING_REGISTERED.advance, ring: RING_REGISTERED.ring, depths: [...RING_REGISTERED.depths], axes }; }

/** The run through the harness. */
export async function runRingFrame({ size = RING_REGISTERED.size, reps = RING_REGISTERED.reps, warmup = RING_REGISTERED.warmup, frames = RING_REGISTERED.frames, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit };
    const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: ringArgs({ size, reps, warmup, frames, axes: K.axes() }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    return { skipped: false, failed: false, ...rr.result.r, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware, pageErrors: rr.pageErrors || [] };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const cli = parseArgs(argv, RING_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyRing", cli.errors, RING_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyRing", [o.message], RING_SPEC)) io.err(l); return 2; }
    const r = await runRingFrame({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the frames in flight did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("RING_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 21, committed at e57edfa71 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 21, registeredAt: "e57edfa71", forecasts: Object.freeze(["K1", "K2", "K3", "K4", "K5", "K6", "K7"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
