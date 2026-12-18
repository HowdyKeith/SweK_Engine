// WebGLEngine/tools/ship/flyEyeFrame.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEyeFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 43 (committed at 18bca97ba, before this file existed).
//
//   node tools/ship/flyEyeFrame.mjs [--size 256] [--reps 10] [--warmup 2] [--frames 6] [--launches 4] [--hardware] [--out <json path>] [--json]
//
// THE FLY-EYE FRAME MODULE, MEASURED. Four LAUNCHES (--launches), each its own call of the harness: a page holding four brain/flyEyeFrame.mjs modules -- M1, M1off, MF, MF2 -- that first compares the module's
// words with an A1 frame built by hand (brain/flyManyTiming.mjs's handle, hearing off), then runs brain/flyEyeFrameTiming.mjs's runEyeLaunch. WHICH ADAPTER IT GETS is the harness's; `--hardware` passes
// HARDWARE_ARGS; on software E3 to E5 print NOT READ. Every number is a `----` line, then one line `EYE_JSON {...}`. NOTHING IS ASSERTED ON TIME.
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option, 3 no browser or no WebGPU page here, or a launch's page failed or its device reported errors.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { benchAxes } from "./flyGatherBench.mjs";
import { PAGE_TIMEOUT_MS, describeAdapter } from "./flyCaptureCost.mjs";
import { formatReport, EYE_REGISTERED } from "../../brain/flyEyeFrameTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyEyeFrame]";

export const EYE_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--launches": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = EYE_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000), frames = whole(v["--frames"], "--frames", 2, 60), launches = whole(v["--launches"], "--launches", 2, 31);
    for (const r of [size, reps, warmup, frames, launches]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, frames: frames.x ?? d.frames, launches: launches.x ?? d.launches, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { size, reps, warmup, frames, advance, ring, axes }. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const MF = await import("/brain/flyMovingField.mjs");
    const PG = await import("/brain/flyPageGather.mjs");
    const LB = await import("/brain/flyLumaBatch.mjs");
    const MT = await import("/brain/flyManyTiming.mjs");
    const EF = await import("/brain/flyEyeFrame.mjs");
    const ET = await import("/brain/flyEyeFrameTiming.mjs");
    const GD = await import("/render/gpuDriven.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const q = dev.gpu.queue, realSubmit = q.submit.bind(q); let submitted = 0; let buffers = 0; q.submit = (x) => { submitted++; buffers += x.length; return realSubmit(x); };
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const frames = {}, ref = { fields: {}, parts: [] };
    try {
        const flight = MF.motionFlight({ frames: a.frames, advance: a.advance }), axes = Float64Array.from(a.axes);
        const stills = MT.stillBalls(a.bodies - 1, { eye: [...flight[0].eye] }), flights = {};
        for (const w of ET.EYE_WAYS) { const d = ET.EYE_OF[w]; flights[w] = MT.manyFlight(flight, d.bodies, stills); frames[w] = await EF.createFlyEyeFrame({ device: dev, scene: flights[w][0].scene, axes, P: flight[0].P, size: a.size, hear: d.hear, coarse: d.coarse }); }
        // the A1 frame built by hand (2v), hearing off, on its own fields and gather: the module must give its words
        const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1], rf = { 1: flights.M1, 1024: flights.MF };
        for (const N of [1, 1024]) ref.fields[N] = MF.buildMovingFields(dev, rf[N][0].scene, 6);
        const targets = [0, 1, 2, 3, 4, 5].map(() => dev.texture({ render: true, width: a.size, height: a.size })), atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });
        ref.parts.push(...targets, atlas);
        const batch = await LB.createLumaBatch({ gpu: dev.gpu, targets, size: a.size }); ref.parts.push(batch);
        const gather = await PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: 2 }); ref.parts.push(gather);
        const rh = MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: [1, 1024], fields: ref.fields, flights: rf, batch, gather, targets, atlas, size: a.size, near: V.FIELD.near, far: V.FIELD.far, background: bg, faceViewProj: C.faceViewProj, frameViews: GD.frameViews, counts: () => ({ calls: submitted, cbs: buffers }) });
        const same = { M1: [], MF: [] };
        for (const [w, N] of [["M1", 1], ["MF", 1024]]) for (let k = 0; k < flight.length; k++) {
            const m = Float32Array.from(await frames[w].frame(flights[w][k])), h0 = Float32Array.from(await rh.raw(N, k));
            same[w].push(m.length === h0.length && m.every((x, i) => Object.is(x, h0[i])));
        }
        const h = ET.eyeHandle({ frames, flights, counts: () => ({ calls: submitted, cbs: buffers }) });
        const r = await ET.runEyeLaunch(h, { asks: (w) => frames[w].asks(), rounds: a.rounds, reps: a.reps, warmup: a.warmup });
        r.same = same; r.size = a.size; r.n = frames.MF.n;
        return { r, errs };
    } finally {
        for (const w of Object.keys(frames)) { try { frames[w].destroy(); } catch (e) {} }
        for (const x of ref.parts) { try { x.destroy(); } catch (e) {} }
        for (const k of Object.keys(ref.fields)) { try { ref.fields[k].destroy(); } catch (e) {} }
        try { dev.destroy(); } catch (e) {}
    }
}`;

/** One launch's page argument. Pure given `axes`. */
export function eyeArgs({ size, reps, warmup, frames, axes }) { return { size, reps, warmup, frames, rounds: EYE_REGISTERED.rounds, bodies: EYE_REGISTERED.bodies, advance: EYE_REGISTERED.advance, axes }; }

/** The launches through the harness, one after another; the first that is skipped or fails ends the run. */
export async function runEyeFrame({ size = EYE_REGISTERED.size, reps = EYE_REGISTERED.reps, warmup = EYE_REGISTERED.warmup, frames = EYE_REGISTERED.frames, launches: count = EYE_REGISTERED.launches, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit }, axes = K.axes(), launches = [];
    let adapter = null, software = null; const pageErrors = [];
    for (let i = 0; i < count; i++) {
        const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: eyeArgs({ size, reps, warmup, frames, axes }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
        const tag = `launch ${i + 1}`;
        if (rr.skipped) return { skipped: true, reason: `${tag}: ` + String(rr.reason || "no reason given") };
        if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: (`${tag}: ` + String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing")).slice(0, 400) };
        if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: (`${tag}: the device reported errors: ` + rr.result.errs.join(" | ")).slice(0, 400) };
        const ad = describeAdapter(rr.adapter), sw = rr.software !== false;
        if (adapter !== null && (ad !== adapter || sw !== software)) return { failed: true, reason: `${tag}: the adapter changed between launches (${adapter} to ${ad})` };
        adapter = ad; software = sw; pageErrors.push(...(rr.pageErrors || []));
        launches.push(rr.result.r);
    }
    return { skipped: false, failed: false, adapter, software, hardwareAsked: !!hardware, size: launches[0].size, n: launches[0].n, launches, pageErrors };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const cli = parseArgs(argv, EYE_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyEyeFrame", cli.errors, EYE_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyEyeFrame", [o.message], EYE_SPEC)) io.err(l); return 2; }
    const r = await runEyeFrame({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the frame module's run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("EYE_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 43, committed at 18bca97ba before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 43, registeredAt: "18bca97ba", forecasts: Object.freeze(["E1", "E2", "E3", "E4", "E5", "E6"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
