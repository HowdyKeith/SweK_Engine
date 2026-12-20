// WebGLEngine/tools/ship/flyModelStep.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyModelStep-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 48 (committed at 14b3ee690, before any of the code).
//
//   node tools/ship/flyModelStep.mjs [--frames 157] [--reps 7] [--no-page] [--out <json path>] [--json]
//
// THE MODEL'S STEP, ITEMISED AND CUT, MEASURED. Node makes the chain's own input: the answer key's cell values of the three flights (LOOM, RECEDE, PASS, stage 3's keyValues at panorama 512, the generic 757-cell eye), through both
// variants' bridge (mosaic, smooth), six series of 200 x 150 frames. brain/flyModelFast.mjs's measureStep then runs on them: the reference step (flyEmdLplc2Gf.createModel), the fast model and the phased copy in lockstep
// (the equality), then the reference and the fast model alternated (the timing), then the phases. The same measurement runs again IN THE PAGE (Chromium's V8, where the chain's step runs), from the same cell values, through
// tools/ship/webgpuHarness.runInEngineOrigin; it needs no card. Rows M1 to M11 print HELD, MISSED or NOT READ, and M12 is the rig's (win32). NOTHING IS ASSERTED ON TIME.
// --frames shortens the flights for a try-out (the registered flights are 157): a shortened run says so and is not the registered experiment. --reps sets the timing repetitions (registered 7).
// The generic eye only: --eyemap is REFUSED by name (Zhao's values stay outside the repository, Keith 2026-11-30).
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option, 3 the page was wanted and was skipped or failed (the node half is still printed).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { keyValues as latticeKeyValues, loadUnits } from "./flyEyeLattice.mjs";
import * as FM from "../../brain/flyModelFast.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as F from "../../brain/flyEyeView.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyModelStep]";
/** The page's allowance: about twenty thousand steps of a CPU model, in a browser. */
export const STEP_PAGE_TIMEOUT_MS = 900000;
export const FLIGHT_FRAMES = 157;

export const STEP_SPEC = Object.freeze({ values: { "--frames": "number", "--reps": "number", "--out": "path" }, flags: ["--json", "--no-page"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const frames = whole(v["--frames"], "--frames", 2, FLIGHT_FRAMES), reps = whole(v["--reps"], "--reps", 1, 99);
    for (const r of [frames, reps]) if (r.err) return bad(r.err);
    return { ok: true, opts: { frames: frames.x ?? FLIGHT_FRAMES, reps: reps.x ?? FM.FAST_REGISTERED.reps, page: !flags.has("--no-page"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { values: { kind: [[cell values]] }, units, reps, warmReps, phaseReps }. It builds the maps and the bridge from the engine's own modules and measures. */
export const PAGE_SCRIPT = `async (a) => {
    const B = await import("/brain/flyEyeToFrame.mjs");
    const F = await import("/brain/flyEyeView.mjs");
    const FM = await import("/brain/flyModelFast.mjs");
    const eye = F.makeEye(), frames = {};
    for (const v of ["mosaic", "smooth"]) {
        const map = B.makeFrameMap(eye, v);
        for (const k of ["loom", "recede", "pass"]) frames[v + "-" + k] = a.values[k].map((vals) => B.eyeFrame(map, vals));
    }
    const r = FM.measureStep({ frames, units: a.units, reps: a.reps, warmReps: a.warmReps, phaseReps: a.phaseReps });
    return { r, agent: navigator.userAgent };
}`;

/** The page's argument. Pure. */
export function stepArgs({ values, units, reps }) { return { values, units: units.map((u) => ({ x: u.x, y: u.y })), reps, warmReps: FM.FAST_REGISTERED.warmReps, phaseReps: FM.FAST_REGISTERED.phaseReps }; }

/** The stimuli's rows, `frames` of each (the registered flights are 157). Pure. */
export const rowsOf = (kind, frames = FLIGHT_FRAMES) => B.stimulus(kind).slice(0, frames);

/**
 * The run: the answer key's cell values, the six series of frames, node's measurement, then the page's. kit = { keyValues(eye, rows), maps(eye), units(), eye(), runPage(req), measure(env), platform, nodeVersion } may be scripted;
 * the real ones are stage 3's, the harness and brain/flyModelFast.measureStep.
 */
export async function runStep({ frames = FLIGHT_FRAMES, reps = FM.FAST_REGISTERED.reps, page = true, kit = {}, engineRoot = ENG } = {}) {
    const K = { keyValues: latticeKeyValues, maps: (e) => ({ mosaic: B.makeFrameMap(e, "mosaic"), smooth: B.makeFrameMap(e, "smooth") }), units: () => loadUnits("R"), eye: () => F.makeEye(), runPage: runInEngineOrigin, measure: FM.measureStep, platform: process.platform, nodeVersion: process.version, ...kit };
    const units = K.units().map((u) => ({ x: u.x, y: u.y })), eye = K.eye(), maps = K.maps(eye), values = {}, flights = {};
    for (const kind of FM.FAST_REGISTERED.stimuli) values[kind] = K.keyValues(eye, rowsOf(kind, frames)).map((v) => Array.from(v));
    for (const v of FM.FAST_REGISTERED.variants) for (const kind of FM.FAST_REGISTERED.stimuli) flights[`${v}-${kind}`] = values[kind].map((vals) => B.eyeFrame(maps[v], vals));
    const node = K.measure({ frames: flights, units, reps });
    const out = { skipped: false, failed: false, platform: K.platform, nodeVersion: K.nodeVersion, frames, reps, shortened: frames < FLIGHT_FRAMES, node, page: null, agent: null, pageWanted: !!page, pageNote: null };
    if (!page) return out;
    const rr = await K.runPage({ engineRoot, timeoutMs: STEP_PAGE_TIMEOUT_MS, args: stepArgs({ values, units, reps }), script: PAGE_SCRIPT });
    if (rr.skipped) { out.pageNote = `no page here: ${String(rr.reason || "no reason given")}`; return out; }
    if (!rr.ok || !rr.result || !rr.result.r) { out.pageNote = `the page did not run: ${String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "it returned nothing").slice(0, 400)}`; return out; }
    out.page = rr.result.r; out.agent = String(rr.result.agent || "").slice(0, 200); out.pageErrors = rr.pageErrors || [];
    return out;
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const mapArg = argv.find((x) => x === "--eyemap" || String(x).startsWith("--eyemap="));
    if (mapArg !== undefined) { io.err(`${TAG} ${mapArg.split("=")[0]} is not taken in this round: the step is measured on the generic eye only, and Zhao's values stay outside the repository (register 48; Keith 2026-11-30)`); return 2; }
    const cli = parseArgs(argv, STEP_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyModelStep", cli.errors, STEP_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyModelStep", [o.message], STEP_SPEC)) io.err(l); return 2; }
    const r = await runStep({ ...o.opts, kit: io.kit || {} });
    if (!o.opts.json) {
        if (r.shortened) io.out(`  ----  SHORTENED: ${r.frames} frames a flight, not the registered ${FLIGHT_FRAMES}; this is a try-out and not register 48's experiment`);
        for (const l of FM.formatReport(r)) io.out(l);
        if (r.pageNote) io.out(`  ----  ${r.pageNote}`);
    }
    io.out("STEP_JSON " + JSON.stringify(r));
    let code = r.pageWanted && !r.page ? 3 : 0;
    if (code === 3) io.err(`${TAG} ${r.pageNote}`);
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); code = 1; }
    }
    return code;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 48, committed at 14b3ee690 before any of the code, and its forecasts. */
export const REGISTRATION = FM.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
