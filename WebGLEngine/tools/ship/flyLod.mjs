// WebGLEngine/tools/ship/flyLod.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyLod-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 35 (committed at 9b68f54cf, before this file existed).
//
//   node tools/ship/flyLod.mjs [--size 256] [--reps 10] [--warmup 2] [--frames 6] [--lone 4] [--hardware] [--out <json path>] [--json]
//
// A SECOND LEVEL OF DETAIL. The page of tools/ship/flyMany.mjs (six targets, the batch, the gather, the moving flight, the atlas 6S x S, the device's queue.submit wrapped to count, 2p's seeded still balls) with
// three fields -- B (1 body), F1 (1024 bodies, one level), F2 (the same, two levels: buildMovingFields' `coarse`) -- running brain/flyLodTiming.mjs: the one-pass atlas frame pipelined and lone, alternated in rounds.
// WHICH ADAPTER IT GETS is the harness's; `--hardware` passes HARDWARE_ARGS; on software L4 to L7 print NOT READ. Every number is a `----` line, then one line `LOD_JSON {...}`. NOTHING IS ASSERTED ON TIME.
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
import { formatReport, LOD_REGISTERED } from "../../brain/flyLodTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyLod]";

export const LOD_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--lone": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = LOD_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000), frames = whole(v["--frames"], "--frames", 2, 60), lone = whole(v["--lone"], "--lone", 1, 1000);
    for (const r of [size, reps, warmup, frames, lone]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, frames: frames.x ?? d.frames, lone: lone.x ?? d.lone, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { size, reps, warmup, frames, advance, ring, axes }. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const MF = await import("/brain/flyMovingField.mjs");
    const PG = await import("/brain/flyPageGather.mjs");
    const LB = await import("/brain/flyLumaBatch.mjs");
    const MT = await import("/brain/flyManyTiming.mjs");
    const LT = await import("/brain/flyLodTiming.mjs");
    const GD = await import("/render/gpuDriven.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const q = dev.gpu.queue, realSubmit = q.submit.bind(q); let submitted = 0; let buffers = 0; q.submit = (x) => { submitted++; buffers += x.length; return realSubmit(x); };
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const fields = {}; let gather = null, batch = null;
    try {
        const flight = MF.motionFlight({ frames: a.frames, advance: a.advance }), axes = Float64Array.from(a.axes);
        const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
        const stills = MT.stillBalls(a.bodies - 1, { eye: [...flight[0].eye] }), flights = {};
        for (const w of LT.LOD_WAYS) { const d = LT.LOD_FIELDS[w]; flights[w] = MT.manyFlight(flight, d.bodies, stills); fields[w] = MF.buildMovingFields(dev, flights[w][0].scene, 6, { coarse: d.coarse }); }
        const targets = [0, 1, 2, 3, 4, 5].map(() => dev.texture({ render: true, width: a.size, height: a.size }));
        batch = await LB.createLumaBatch({ gpu: dev.gpu, targets, size: a.size });
        gather = await PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring });
        const atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });
        const h = MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: [...LT.LOD_WAYS], fields, flights, batch, gather, targets, atlas, size: a.size, near: V.FIELD.near, far: V.FIELD.far, background: bg, faceViewProj: C.faceViewProj, frameViews: GD.frameViews, counts: () => ({ calls: submitted, cbs: buffers }) });
        const r = await LT.runLod(h, { levels: (w) => LT.fleetLevels(fields[w].scenes, "ball"), n: gather.n, rounds: a.rounds, reps: a.reps, warmup: a.warmup, lone: a.lone });
        atlas.destroy();
        r.size = a.size; r.n = gather.n;
        return { r, errs };
    } finally { try { if (gather) gather.destroy(); } catch (e) {} try { if (batch) batch.destroy(); } catch (e) {} for (const k of Object.keys(fields)) { try { fields[k].destroy(); } catch (e) {} } try { dev.destroy(); } catch (e) {} }
}`;

/** The page's argument. Pure given `axes`. */
export function lodArgs({ size, reps, warmup, frames, lone, axes }) { return { size, reps, warmup, frames, lone, rounds: LOD_REGISTERED.rounds, bodies: LOD_REGISTERED.bodies, advance: LOD_REGISTERED.advance, ring: LOD_REGISTERED.ring, axes }; }

/** The run through the harness. */
export async function runLodFrame({ size = LOD_REGISTERED.size, reps = LOD_REGISTERED.reps, warmup = LOD_REGISTERED.warmup, frames = LOD_REGISTERED.frames, lone = LOD_REGISTERED.lone, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit };
    const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: lodArgs({ size, reps, warmup, frames, lone, axes: K.axes() }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    return { skipped: false, failed: false, ...rr.result.r, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware, pageErrors: rr.pageErrors || [] };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const cli = parseArgs(argv, LOD_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyLod", cli.errors, LOD_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyLod", [o.message], LOD_SPEC)) io.err(l); return 2; }
    const r = await runLodFrame({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the level-of-detail run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("LOD_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 35, committed at 9b68f54cf before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 35, registeredAt: "9b68f54cf", forecasts: Object.freeze(["L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
