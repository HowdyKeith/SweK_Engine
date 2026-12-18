// WebGLEngine/tools/ship/flyHearLoop.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyHearLoop-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 41 (committed at fe07061a4, before this file existed).
//
//   node tools/ship/flyHearLoop.mjs [--size 256] [--reps 10] [--warmup 2] [--frames 6] [--launches 8] [--hardware] [--out <json path>] [--json]
//
// ASKING FOR COMPLETION INSIDE THE PIPELINED LOOP. Eight LAUNCHES (--launches), each its own call of the harness: 3b's page (tools/ship/flySched.mjs) with the B and F1 fields each under two ways, heard and
// not (BH and F1H share B's and F1's fields), hearing switched per block through the gather's setHear({ yieldTask: channelYield() }), running brain/flyHearLoopTiming.mjs's runHearLaunch. WHICH ADAPTER IT GETS
// is the harness's; `--hardware` passes HARDWARE_ARGS; on software H2 to H5 print NOT READ. Every number is a `----` line, then one line `HEARLOOP_JSON {...}`. NOTHING IS ASSERTED ON TIME.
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
import { formatReport, HEARLOOP_REGISTERED } from "../../brain/flyHearLoopTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyHearLoop]";

export const HEARLOOP_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--launches": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = HEARLOOP_REGISTERED, bad = (message) => ({ ok: false, message });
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
    const CT = await import("/brain/flyCardTiming.mjs");
    const ST = await import("/brain/flySchedTiming.mjs");
    const HL = await import("/brain/flyHearLoopTiming.mjs");
    const HS = await import("/gfx/hearSooner.mjs");
    const PC = await import("/brain/flyPassClock.mjs");
    const GD = await import("/render/gpuDriven.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const q = dev.gpu.queue, realSubmit = q.submit.bind(q); let submitted = 0; let buffers = 0; q.submit = (x) => { submitted++; buffers += x.length; return realSubmit(x); };
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const fields = {}; let gather = null, batch = null, clock = null;
    try {
        const flight = MF.motionFlight({ frames: a.frames, advance: a.advance }), axes = Float64Array.from(a.axes);
        const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
        const stills = MT.stillBalls(a.bodies - 1, { eye: [...flight[0].eye] }), flights = {};
        for (const w of ST.SCHED_WAYS) { const d = ST.SCHED_FIELDS[w]; flights[w] = MT.manyFlight(flight, d.bodies, stills); fields[w] = MF.buildMovingFields(dev, flights[w][0].scene, 6, { coarse: d.coarse }); }
        const wf = {}, wl = {}; for (const w of HL.HEARLOOP_WAYS) { wf[w] = fields[HL.HEARLOOP_OF[w].field]; wl[w] = flights[HL.HEARLOOP_OF[w].field]; }   // BH and F1H share B's and F1's fields
        const targets = [0, 1, 2, 3, 4, 5].map(() => dev.texture({ render: true, width: a.size, height: a.size }));
        clock = PC.createPassClock(dev.gpu, { capacity: a.capacity });
        batch = await LB.createLumaBatch({ gpu: clock.device, targets, size: a.size });
        gather = await PG.createPageGather({ gpu: clock.device, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring });
        const pg = CT.probeGather(gather, () => { const e = clock.device.createCommandEncoder(); e.beginComputePass().end(); return e.finish(); });
        const atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });
        const h = MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: [...HL.HEARLOOP_WAYS], fields: wf, flights: wl, batch, gather: pg.gather, targets, atlas, size: a.size, near: V.FIELD.near, far: V.FIELD.far, background: bg, faceViewProj: C.faceViewProj, frameViews: GD.frameViews, counts: () => ({ calls: submitted, cbs: buffers }) });
        const yieldTask = HS.channelYield();
        const r = await HL.runHearLaunch(h, { clock, probe: pg.probe, hear: (on) => gather.setHear(on ? { yieldTask } : null), asks: () => gather.asks(), rounds: a.rounds, reps: a.reps, warmup: a.warmup });
        try { yieldTask.close(); } catch (e) {}
        atlas.destroy();
        r.size = a.size; r.n = gather.n;
        return { r, errs };
    } finally { try { if (clock) clock.destroy(); } catch (e) {} try { if (gather) gather.destroy(); } catch (e) {} try { if (batch) batch.destroy(); } catch (e) {} for (const k of Object.keys(fields)) { try { fields[k].destroy(); } catch (e) {} } try { dev.destroy(); } catch (e) {} }
}`;

/** One launch's page argument. Pure given `axes`. */
export function hearLoopArgs({ size, reps, warmup, frames, axes }) { return { size, reps, warmup, frames, rounds: HEARLOOP_REGISTERED.rounds, capacity: HEARLOOP_REGISTERED.capacity, bodies: HEARLOOP_REGISTERED.bodies, advance: HEARLOOP_REGISTERED.advance, ring: HEARLOOP_REGISTERED.ring, axes }; }

/** The launches through the harness, one after another; the first that is skipped or fails ends the run. */
export async function runHearLoopFrame({ size = HEARLOOP_REGISTERED.size, reps = HEARLOOP_REGISTERED.reps, warmup = HEARLOOP_REGISTERED.warmup, frames = HEARLOOP_REGISTERED.frames, launches: count = HEARLOOP_REGISTERED.launches, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit }, axes = K.axes(), launches = [];
    let adapter = null, software = null; const pageErrors = [];
    for (let i = 0; i < count; i++) {
        const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: hearLoopArgs({ size, reps, warmup, frames, axes }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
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
    const cli = parseArgs(argv, HEARLOOP_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyHearLoop", cli.errors, HEARLOOP_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyHearLoop", [o.message], HEARLOOP_SPEC)) io.err(l); return 2; }
    const r = await runHearLoopFrame({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the hearing run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("HEARLOOP_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 41, committed at fe07061a4 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 41, registeredAt: "fe07061a4", forecasts: Object.freeze(["H1", "H2", "H3", "H4", "H5", "H6"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
