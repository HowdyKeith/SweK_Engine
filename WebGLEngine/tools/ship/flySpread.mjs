// WebGLEngine/tools/ship/flySpread.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySpread-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 36 (committed at cd01a2cd7, before this file existed).
//
//   node tools/ship/flySpread.mjs [--size 256] [--reps 10] [--warmup 2] [--frames 6] [--lone 2] [--hardware] [--out <json path>] [--json]
//
// THE 1024-BODY COST, REPEATED. Four LAUNCHES, one after another -- P, L, P, L -- each its own call of the harness (a fresh browser, page and device): the page of tools/ship/flyMany.mjs with one field per N of
// the launch's ladder (P: 1, 1024; L: 1, 16, 128, 1024), running brain/flySpreadTiming.mjs's runLaunch. Then the spread of the launches' costs. WHICH ADAPTER IT GETS is the harness's; `--hardware` passes
// HARDWARE_ARGS; on software S2 to S5 print NOT READ. Every number is a `----` line, then one line `SPREAD_JSON {...}`. NOTHING IS ASSERTED ON TIME.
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
import { formatReport, SPREAD_REGISTERED } from "../../brain/flySpreadTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flySpread]";

export const SPREAD_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--lone": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = SPREAD_REGISTERED, bad = (message) => ({ ok: false, message });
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
    const SP = await import("/brain/flySpreadTiming.mjs");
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
        const stills = MT.stillBalls(Math.max(...a.ladder) - 1, { eye: [...flight[0].eye] }), flights = {};
        for (const N of a.ladder) { flights[N] = MT.manyFlight(flight, N, stills); fields[N] = MF.buildMovingFields(dev, flights[N][0].scene, 6); }
        const targets = [0, 1, 2, 3, 4, 5].map(() => dev.texture({ render: true, width: a.size, height: a.size }));
        batch = await LB.createLumaBatch({ gpu: dev.gpu, targets, size: a.size });
        gather = await PG.createPageGather({ gpu: dev.gpu, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring });
        const atlas = dev.texture({ render: true, width: 6 * a.size, height: a.size });
        const h = MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: a.ladder, fields, flights, batch, gather, targets, atlas, size: a.size, near: V.FIELD.near, far: V.FIELD.far, background: bg, faceViewProj: C.faceViewProj, frameViews: GD.frameViews, counts: () => ({ calls: submitted, cbs: buffers }) });
        const r = await SP.runLaunch(h, { rounds: a.rounds, reps: a.reps, warmup: a.warmup, lone: a.lone });
        atlas.destroy();
        r.size = a.size; r.n = gather.n;
        return { r, errs };
    } finally { try { if (gather) gather.destroy(); } catch (e) {} try { if (batch) batch.destroy(); } catch (e) {} for (const k of Object.keys(fields)) { try { fields[k].destroy(); } catch (e) {} } try { dev.destroy(); } catch (e) {} }
}`;

/** One launch's page argument. Pure given `axes`. */
export function spreadArgs({ page, size, reps, warmup, frames, lone, axes }) {
    const ladder = SPREAD_REGISTERED.pages[page];
    if (!ladder) throw new Error("spreadArgs: page " + page + " -- one of " + Object.keys(SPREAD_REGISTERED.pages).join(", "));
    return { size, reps, warmup, frames, lone, rounds: SPREAD_REGISTERED.rounds, ladder: [...ladder], advance: SPREAD_REGISTERED.advance, ring: SPREAD_REGISTERED.ring, axes };
}

/** The four launches through the harness, one after another; the first that is skipped or fails ends the run. */
export async function runSpreadFrame({ size = SPREAD_REGISTERED.size, reps = SPREAD_REGISTERED.reps, warmup = SPREAD_REGISTERED.warmup, frames = SPREAD_REGISTERED.frames, lone = SPREAD_REGISTERED.lone, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit }, axes = K.axes(), launches = [];
    let adapter = null, software = null; const pageErrors = [];
    for (const [i, page] of SPREAD_REGISTERED.launches.entries()) {
        const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: spreadArgs({ page, size, reps, warmup, frames, lone, axes }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
        const tag = `launch ${i + 1} (${page})`;
        if (rr.skipped) return { skipped: true, reason: `${tag}: ` + String(rr.reason || "no reason given") };
        if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: (`${tag}: ` + String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing")).slice(0, 400) };
        if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: (`${tag}: the device reported errors: ` + rr.result.errs.join(" | ")).slice(0, 400) };
        const ad = describeAdapter(rr.adapter), sw = rr.software !== false;
        if (adapter !== null && (ad !== adapter || sw !== software)) return { failed: true, reason: `${tag}: the adapter changed between launches (${adapter} to ${ad})` };
        adapter = ad; software = sw; pageErrors.push(...(rr.pageErrors || []));
        launches.push({ page, ...rr.result.r });
    }
    return { skipped: false, failed: false, adapter, software, hardwareAsked: !!hardware, size: launches[0].size, n: launches[0].n, launches, pageErrors };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const cli = parseArgs(argv, SPREAD_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flySpread", cli.errors, SPREAD_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flySpread", [o.message], SPREAD_SPEC)) io.err(l); return 2; }
    const r = await runSpreadFrame({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the spread run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("SPREAD_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 36, committed at cd01a2cd7 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 36, registeredAt: "cd01a2cd7", forecasts: Object.freeze(["S1", "S2", "S3", "S4", "S5", "S6"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
