// WebGLEngine/tools/ship/flyBridgeStep.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyBridgeStep-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 50 (committed at f77c7f0ec, before any of the code).
//
//   node tools/ship/flyBridgeStep.mjs [--frames 157] [--reps 7] [--no-page] [--out <json path>] [--json]
//
// THE BRIDGE, ITEMISED AND CUT, MEASURED. Node makes the chain's own input: the answer key's cell values of the three flights (LOOM, RECEDE, PASS, stage 3's keyValues at panorama 512, the generic 757-cell eye), packed as the card's
// words (3 a cell), and a seeded NOISE series in which every cell changes every frame. brain/flyBridgeFast.mjs's measureBridge then runs on them through both maps (mosaic, smooth): the reference bridge (cellValues, eyeFrame), the
// tuned and the delta bridge and the phased copy in lockstep (the equality, bit for bit), then the three timed in a rotating order, then the phases. The same measurement runs again IN THE PAGE (Chromium's V8, where the chain's bridge
// runs), from the same values, through tools/ship/webgpuHarness.runInEngineOrigin; it needs no card. Rows B1 to B15 print HELD, MISSED or NOT READ, and B16 is the rig's (win32). NOTHING IS ASSERTED ON TIME.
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
import { keyValues as latticeKeyValues } from "./flyEyeLattice.mjs";
import * as BX from "../../brain/flyBridgeFast.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as F from "../../brain/flyEyeView.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyBridgeStep]";
/** The page's allowance: about thirty thousand bridge calls, in a browser. */
export const BRIDGE_PAGE_TIMEOUT_MS = 600000;
export const FLIGHT_FRAMES = 157;

export const BRIDGE_SPEC = Object.freeze({ values: { "--frames": "number", "--reps": "number", "--out": "path" }, flags: ["--json", "--no-page"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const frames = whole(v["--frames"], "--frames", 2, FLIGHT_FRAMES), reps = whole(v["--reps"], "--reps", 1, 99);
    for (const r of [frames, reps]) if (r.err) return bad(r.err);
    return { ok: true, opts: { frames: frames.x ?? FLIGHT_FRAMES, reps: reps.x ?? BX.BRIDGE_REGISTERED.reps, page: !flags.has("--no-page"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The noise series: `frames` vectors of `n` uniform values in 0 to 1 from a fixed seed (mulberry32), so every cell changes every frame. Pure. */
export function noiseValues(seed = BX.BRIDGE_REGISTERED.noiseSeed, frames = BX.BRIDGE_REGISTERED.noiseFrames, n = BX.BRIDGE_REGISTERED.n) {
    let s = seed >>> 0;
    const next = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return Array.from({ length: frames }, () => Array.from({ length: n }, next));
}

/** The gather's words for a vector of cell values: 3 a cell (the value, a count of 1, a weight of 1). Pure. */
export function rawOf(vals) { const r = new Float32Array(3 * vals.length); for (let k = 0; k < vals.length; k++) { r[3 * k] = vals[k]; r[3 * k + 1] = 1; r[3 * k + 2] = 1; } return r; }

/** The page's script: a SOURCE of an async function of one argument { values: { kind: [[cell values]] }, noise: [[cell values]], reps, warmReps, phaseReps }. It builds the maps from the engine's own modules and measures. */
export const PAGE_SCRIPT = `async (a) => {
    const B = await import("/brain/flyEyeToFrame.mjs");
    const F = await import("/brain/flyEyeView.mjs");
    const X = await import("/brain/flyBridgeFast.mjs");
    const eye = F.makeEye(), maps = { mosaic: B.makeFrameMap(eye, "mosaic"), smooth: B.makeFrameMap(eye, "smooth") };
    const rawOf = (vals) => { const r = new Float32Array(3 * vals.length); for (let k = 0; k < vals.length; k++) { r[3 * k] = vals[k]; r[3 * k + 1] = 1; r[3 * k + 2] = 1; } return r; };
    const series = {};
    for (const v of ["mosaic", "smooth"]) for (const k of ["loom", "recede", "pass"]) series[v + "-" + k] = { variant: v, raws: a.values[k].map(rawOf) };
    const noise = { variant: "smooth", raws: a.noise.map(rawOf) };
    const r = X.measureBridge({ maps, series, noise, reps: a.reps, warmReps: a.warmReps, phaseReps: a.phaseReps });
    return { r, agent: navigator.userAgent };
}`;

/** The page's argument. Pure. */
export function bridgeArgs({ values, noise, reps }) { return { values, noise, reps, warmReps: BX.BRIDGE_REGISTERED.warmReps, phaseReps: BX.BRIDGE_REGISTERED.phaseReps }; }

/** The stimuli's rows, `frames` of each (the registered flights are 157). Pure. */
export const rowsOf = (kind, frames = FLIGHT_FRAMES) => B.stimulus(kind).slice(0, frames);

/**
 * The run: the answer key's cell values, the six series of words and the noise series, node's measurement, then the page's. kit = { keyValues(eye, rows), maps(eye), eye(), runPage(req), measure(env), platform, nodeVersion } may be
 * scripted; the real ones are stage 3's, the harness and brain/flyBridgeFast.measureBridge.
 */
export async function runBridge({ frames = FLIGHT_FRAMES, reps = BX.BRIDGE_REGISTERED.reps, page = true, kit = {}, engineRoot = ENG } = {}) {
    const K = { keyValues: latticeKeyValues, maps: (e) => ({ mosaic: B.makeFrameMap(e, "mosaic"), smooth: B.makeFrameMap(e, "smooth") }), eye: () => F.makeEye(), runPage: runInEngineOrigin, measure: BX.measureBridge, platform: process.platform, nodeVersion: process.version, ...kit };
    const eye = K.eye(), maps = K.maps(eye), values = {}, series = {};
    for (const kind of BX.BRIDGE_REGISTERED.stimuli) values[kind] = K.keyValues(eye, rowsOf(kind, frames)).map((v) => Array.from(v));
    for (const v of BX.BRIDGE_REGISTERED.variants) for (const kind of BX.BRIDGE_REGISTERED.stimuli) series[`${v}-${kind}`] = { variant: v, raws: values[kind].map(rawOf) };
    const noise = noiseValues(BX.BRIDGE_REGISTERED.noiseSeed, Math.min(frames, BX.BRIDGE_REGISTERED.noiseFrames));
    const node = K.measure({ maps, series, noise: { variant: "smooth", raws: noise.map(rawOf) }, reps });
    const out = { skipped: false, failed: false, platform: K.platform, nodeVersion: K.nodeVersion, frames, reps, shortened: frames < FLIGHT_FRAMES, node, page: null, agent: null, pageWanted: !!page, pageNote: null };
    if (!page) return out;
    const rr = await K.runPage({ engineRoot, timeoutMs: BRIDGE_PAGE_TIMEOUT_MS, args: bridgeArgs({ values, noise, reps }), script: PAGE_SCRIPT });
    if (rr.skipped) { out.pageNote = `no page here: ${String(rr.reason || "no reason given")}`; return out; }
    if (!rr.ok || !rr.result || !rr.result.r) { out.pageNote = `the page did not run: ${String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "it returned nothing").slice(0, 400)}`; return out; }
    out.page = rr.result.r; out.agent = String(rr.result.agent || "").slice(0, 200); out.pageErrors = rr.pageErrors || [];
    return out;
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const mapArg = argv.find((x) => x === "--eyemap" || String(x).startsWith("--eyemap="));
    if (mapArg !== undefined) { io.err(`${TAG} ${mapArg.split("=")[0]} is not taken in this round: the bridge is measured on the generic eye only, and Zhao's values stay outside the repository (register 50; Keith 2026-11-30)`); return 2; }
    const cli = parseArgs(argv, BRIDGE_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyBridgeStep", cli.errors, BRIDGE_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyBridgeStep", [o.message], BRIDGE_SPEC)) io.err(l); return 2; }
    const r = await runBridge({ ...o.opts, kit: io.kit || {} });
    if (!o.opts.json) {
        if (r.shortened) io.out(`  ----  SHORTENED: ${r.frames} frames a flight, not the registered ${FLIGHT_FRAMES}; this is a try-out and not register 50's experiment`);
        for (const l of BX.formatReport(r)) io.out(l);
        if (r.pageNote) io.out(`  ----  ${r.pageNote}`);
    }
    io.out("BRIDGE_JSON " + JSON.stringify(r));
    let code = r.pageWanted && !r.page ? 3 : 0;
    if (code === 3) io.err(`${TAG} ${r.pageNote}`);
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); code = 1; }
    }
    return code;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 50, committed at f77c7f0ec before any of the code, and its forecasts. */
export const REGISTRATION = BX.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
