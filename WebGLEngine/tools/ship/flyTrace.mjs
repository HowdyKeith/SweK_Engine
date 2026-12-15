// WebGLEngine/tools/ship/flyTrace.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTrace-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 44 (committed at 5fd0582cd, before this file existed).
//
//   node tools/ship/flyTrace.mjs [--size 256] [--reps 10] [--warmup 2] [--frames 6] [--launches 3] [--hardware] [--out <json path>] [--json]
//
// READING THE BROWSER. Three LAUNCHES (--launches), each its own call of the harness WITH ITS TRACE (tools/ship/webgpuHarness.mjs's `trace`: Chromium's own trace of the page's script): a page holding two
// brain/flyEyeFrame.mjs modules with 1024 bodies, MF (heard) and MFoff (not), running brain/flyTraceTiming.mjs's marked blocks; then analyzeTrace on each launch's trace. WHICH ADAPTER IT GETS is the harness's;
// `--hardware` passes HARDWARE_ARGS; on software R2 to R5 print NOT READ. Every number is a `----` line, then one line `TRACE_JSON {...}` (the trace's counts, not its events). NOTHING IS ASSERTED ON TIME.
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
import { formatReport, TRACE_REGISTERED, TRACE_SPEC, analyzeTrace, compactAnalysis } from "../../brain/flyTraceTiming.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyTrace]";

export const TRACE_CLI_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--launches": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = TRACE_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000), frames = whole(v["--frames"], "--frames", 2, 60), launches = whole(v["--launches"], "--launches", 2, 31);
    for (const r of [size, reps, warmup, frames, launches]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, frames: frames.x ?? d.frames, launches: launches.x ?? d.launches, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { size, reps, warmup, frames, advance, ring, axes }. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const MF = await import("/brain/flyMovingField.mjs");
    const MT = await import("/brain/flyManyTiming.mjs");
    const EF = await import("/brain/flyEyeFrame.mjs");
    const TT = await import("/brain/flyTraceTiming.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    const modules = {};
    try {
        const flight = MF.motionFlight({ frames: a.frames, advance: a.advance }), axes = Float64Array.from(a.axes);
        const stills = MT.stillBalls(a.bodies - 1, { eye: [...flight[0].eye] }), fl = MT.manyFlight(flight, a.bodies, stills), flights = {};
        for (const w of TT.TRACE_WAYS) { flights[w] = fl; modules[w] = await EF.createFlyEyeFrame({ device: dev, scene: fl[0].scene, axes, P: flight[0].P, size: a.size, hear: TT.TRACE_OF[w].hear }); }
        const r = await TT.runTraceLaunch({ modules, flights, mark: (n) => performance.mark(n), now: () => performance.now(), rounds: a.rounds, reps: a.reps, warmup: a.warmup });
        r.size = a.size; r.n = modules.MF.n; r.asks = { MF: modules.MF.asks(), MFoff: modules.MFoff.asks() };
        return { r, errs };
    } finally { for (const w of Object.keys(modules)) { try { modules[w].destroy(); } catch (e) {} } try { dev.destroy(); } catch (e) {} }
}`;

/** One launch's page argument. Pure given `axes`. */
export function traceArgs({ size, reps, warmup, frames, axes }) { return { size, reps, warmup, frames, rounds: TRACE_REGISTERED.rounds, bodies: TRACE_REGISTERED.bodies, advance: TRACE_REGISTERED.advance, axes }; }

/** The launches through the harness, one after another; the first that is skipped or fails ends the run. */
export async function runTraceFrame({ size = TRACE_REGISTERED.size, reps = TRACE_REGISTERED.reps, warmup = TRACE_REGISTERED.warmup, frames = TRACE_REGISTERED.frames, launches: count = TRACE_REGISTERED.launches, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit }, axes = K.axes(), launches = [];
    let adapter = null, software = null; const pageErrors = [];
    for (let i = 0; i < count; i++) {
        const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: traceArgs({ size, reps, warmup, frames, axes }), script: PAGE_SCRIPT, trace: { categories: [...TRACE_SPEC.categories], names: [...TRACE_SPEC.names], prefix: TRACE_SPEC.prefix }, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
        const tag = `launch ${i + 1}`;
        if (rr.skipped) return { skipped: true, reason: `${tag}: ` + String(rr.reason || "no reason given") };
        if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: (`${tag}: ` + String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing")).slice(0, 400) };
        if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: (`${tag}: the device reported errors: ` + rr.result.errs.join(" | ")).slice(0, 400) };
        const ad = describeAdapter(rr.adapter), sw = rr.software !== false;
        if (adapter !== null && (ad !== adapter || sw !== software)) return { failed: true, reason: `${tag}: the adapter changed between launches (${adapter} to ${ad})` };
        adapter = ad; software = sw; pageErrors.push(...(rr.pageErrors || []));
        const tr = rr.trace || null, page = rr.result.r;
        if (!tr) return { failed: true, reason: `${tag}: the harness returned no trace` };
        launches.push({ page, trace: { kept: (tr.events || []).length, total: tr.total, ...(tr.error ? { error: tr.error } : {}) }, an: compactAnalysis(analyzeTrace(tr.events || [], page)) });
    }
    return { skipped: false, failed: false, adapter, software, hardwareAsked: !!hardware, size: launches[0].page.size, n: launches[0].page.n, launches, pageErrors };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const cli = parseArgs(argv, TRACE_CLI_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyTrace", cli.errors, TRACE_CLI_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyTrace", [o.message], TRACE_CLI_SPEC)) io.err(l); return 2; }
    const r = await runTraceFrame({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the traced run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("TRACE_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 44, committed at 5fd0582cd before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 44, registeredAt: "5fd0582cd", forecasts: Object.freeze(["R1", "R2", "R3", "R4", "R5", "R6"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
