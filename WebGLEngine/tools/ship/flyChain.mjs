// WebGLEngine/tools/ship/flyChain.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyChain-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 47 (committed at dd375089c, before this file existed).
//
//   node tools/ship/flyChain.mjs [--size 256] [--frames 157] [--warmup 8] [--hardware] [--out <json path>] [--json]
//
// THE CHAIN, MEASURED. ONE page in the engine's own origin (tools/ship/webgpuHarness.runInEngineOrigin) builds the fly-eye frame (brain/flyEyeFrame.mjs, the 757-cell generic eye of stage 3, cube --size), stage 3's two
// bridge maps and the connectome model, and runs brain/flyChain.mjs's passes: for each variant (mosaic, smooth) a LONE pass and a PIPELINED pass over the three flights (LOOM, RECEDE, PASS: 157 frames each, every
// one RENDERED through the card). The page returns its values, N_act series, spikes and clocks. THIS SIDE then does what the page is not trusted to grade itself on: the answer key's path (stage 3's keyValues, panorama 512,
// the same bridge and model), the card's values against the key's, and the re-run of the page's own values in node. Rows C1 to C14 print HELD, MISSED or NOT READ (C7 to C14 are timing and are read on a hardware adapter
// only); C15 is the gate's clock. NOTHING IS ASSERTED ON TIME. --hardware passes the harness's hardware arguments AND turns the module's hearing on; without it the launch is software and hearing is off (41.1).
// --frames shortens the flights for a try-out (the registered flights are 157): a shortened run says so and is not the registered experiment.
// The generic eye only: --eyemap is REFUSED by name (Zhao's values stay outside the repository, Keith 2026-11-30).
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option, 3 no browser or no WebGPU page here, or the page failed, the device reported errors, or the card's cone is not the eye's.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { runInEngineOrigin, HARDWARE_ARGS } from "./webgpuHarness.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { describeAdapter } from "./flyCaptureCost.mjs";
import { keyValues as latticeKeyValues, loadUnits } from "./flyEyeLattice.mjs";
import * as C from "../../brain/flyChain.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as F from "../../brain/flyEyeView.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyChain]";
/** The page's allowance: four passes of 471 frames on a software adapter take minutes. */
export const CHAIN_PAGE_TIMEOUT_MS = 1800000;
export const FLIGHT_FRAMES = 157;

export const CHAIN_SPEC = Object.freeze({ values: { "--size": "number", "--frames": "number", "--warmup": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = C.CHAIN_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), frames = whole(v["--frames"], "--frames", 2, FLIGHT_FRAMES), warmup = whole(v["--warmup"], "--warmup", 1, 1000);
    for (const r of [size, frames, warmup]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, frames: frames.x ?? FLIGHT_FRAMES, warmup: warmup.x ?? d.warmup, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { size, frames, warmup, hear, units }. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const F = await import("/brain/flyEyeView.mjs");
    const B = await import("/brain/flyEyeToFrame.mjs");
    const EF = await import("/brain/flyEyeFrame.mjs");
    const CH = await import("/brain/flyChain.mjs");
    const GW = await import("/brain/flyGatherWgsl.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    let frame = null;
    try {
        const eye = F.makeEye(), P0 = V.makePose(), flights = {};
        for (const k of CH.CHAIN_REGISTERED.stimuli) { const rows = B.stimulus(k).slice(0, a.frames); flights[k] = { views: CH.flightViews(rows, P0), theta: rows.map((r) => r.theta) }; }
        const gs = GW.gatherSettings(), cone = { gather: { fwhmDeg: gs.fwhmDeg, cutFwhm: gs.cutFwhm }, eye: { fwhmDeg: F.EYE.fwhmDeg, cutFwhm: F.EYE.cutFwhm } };
        const t0 = performance.now();
        frame = await EF.createFlyEyeFrame({ device: dev, scene: flights.loom.views[0].scene, axes: Float64Array.from(eye.dirs), P: P0, size: a.size, hear: a.hear, ring: CH.CHAIN_REGISTERED.ring });
        const t1 = performance.now();
        const maps = { mosaic: B.makeFrameMap(eye, "mosaic"), smooth: B.makeFrameMap(eye, "smooth") };
        const t2 = performance.now();
        const r = await CH.runChain({ frame, flights, maps, units: a.units, warmup: a.warmup, builds: { frame: t1 - t0, maps: t2 - t1 } });
        r.cone = cone; r.hearing = frame.hearing; r.size = a.size;
        return { r, errs };
    } finally {
        try { if (frame) frame.destroy(); } catch (e) {}
        try { dev.destroy(); } catch (e) {}
    }
}`;

/** The page's argument. Pure. */
export function chainArgs({ size, frames, warmup, hear, units }) { return { size, frames, warmup, hear: !!hear, units: units.map((u) => ({ x: u.x, y: u.y })) }; }

/** The stimuli's rows, `frames` of each (the registered flights are 157). Pure. */
export const rowsOf = (kind, frames = FLIGHT_FRAMES) => B.stimulus(kind).slice(0, frames);

/** The most the page's and node's first-spike angle may differ: two engines' Math (Math.asin at one loom frame, register 47.4) are a last bit apart, and nothing else is let through. */
export const ANGLE_TOL_DEG = 1e-9;

/** Do the page's reading and the node's agree? Every field equal by exact text but `firstTheta`, which may differ by at most ANGLE_TOL_DEG. { same, angle }: angle is true when they are equal only up to that. Pure. */
export function readingsAgree(a, b) {
    if (JSON.stringify(a) === JSON.stringify(b)) return { same: true, angle: false };
    if (!a || !b || typeof a.firstTheta !== "number" || typeof b.firstTheta !== "number" || !(Math.abs(a.firstTheta - b.firstTheta) <= ANGLE_TOL_DEG)) return { same: false, angle: false };
    const same = JSON.stringify({ ...a, firstTheta: 0 }) === JSON.stringify({ ...b, firstTheta: 0 });
    return { same, angle: same };
}

/**
 * What this side grades: the answer key's path, the card's values against the key's, the re-run of the page's values. page = the page's result (with .values); returns { key: { v: { kind: read } }, err, rerun: { equal, bad, angle } }.
 * kit.keyValues(eye, rows) and kit.maps(eye) may be scripted; the real ones are stage 3's.
 */
export function gradeOnNode({ page, eye, units, frames, kit = {} }) {
    const K = { keyValues: latticeKeyValues, maps: (e) => ({ mosaic: B.makeFrameMap(e, "mosaic"), smooth: B.makeFrameMap(e, "smooth") }), pieces: {}, ...kit };
    const maps = K.maps(eye), keyVals = {}, theta = {}, key = { mosaic: {}, smooth: {} }, bad = [], angle = [];
    for (const kind of C.CHAIN_REGISTERED.stimuli) { const rows = rowsOf(kind, frames); theta[kind] = rows.map((r) => r.theta); keyVals[kind] = K.keyValues(eye, rows).map((v) => Array.from(v)); }
    for (const v of C.CHAIN_REGISTERED.variants) for (const kind of C.CHAIN_REGISTERED.stimuli) {
        key[v][kind] = C.readingsOfValues({ values: keyVals[kind], map: maps[v], units, theta: theta[kind], pieces: K.pieces }).read;
        const mine = C.readingsOfValues({ values: page.values[kind], map: maps[v], units, theta: theta[kind], pieces: K.pieces }), theirs = page.variants[v].lone.flights[kind];
        const rd = readingsAgree(mine.read, theirs.read);
        if (JSON.stringify(mine.nAct) !== JSON.stringify(theirs.nAct) || JSON.stringify(mine.spikes) !== JSON.stringify(theirs.spikes) || !rd.same) bad.push(`${v}-${kind}`);
        else if (rd.angle) angle.push(`${v}-${kind}`);
    }
    return { key, err: C.valuesError(page.values, keyVals), rerun: { equal: bad.length === 0, bad, angle } };
}

/** The run: the page through the harness, then this side's grading. */
export async function runChain({ size = C.CHAIN_REGISTERED.size, frames = FLIGHT_FRAMES, warmup = C.CHAIN_REGISTERED.warmup, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, units: () => loadUnits("R"), eye: () => F.makeEye(), ...kit }, units = K.units(), eye = K.eye();
    const rr = await K.runPage({ engineRoot, timeoutMs: CHAIN_PAGE_TIMEOUT_MS, args: chainArgs({ size, frames, warmup, hear: hardware, units }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    const page = rr.result.r, cone = page.cone;
    if (!cone || cone.gather.fwhmDeg !== cone.eye.fwhmDeg || cone.gather.cutFwhm !== cone.eye.cutFwhm) return { failed: true, reason: `the card's cone is not the eye's: the gather's FWHM ${cone && cone.gather.fwhmDeg} and cut ${cone && cone.gather.cutFwhm} against the eye's ${cone && cone.eye.fwhmDeg} and ${cone && cone.eye.cutFwhm} (register 47: the question is registered again, not answered)` };
    const graded = gradeOnNode({ page, eye, units, frames, kit });
    delete page.values;
    return { skipped: false, failed: false, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware, hear: !!page.hearing, size: page.size, frames, shortened: frames < FLIGHT_FRAMES, page, ...graded, pageErrors: rr.pageErrors || [] };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const mapArg = argv.find((x) => x === "--eyemap" || String(x).startsWith("--eyemap="));
    if (mapArg !== undefined) { io.err(`${TAG} ${mapArg.split("=")[0]} is not taken in this round: the chain runs the generic eye only, and Zhao's values stay outside the repository (register 47; Keith 2026-11-30)`); return 2; }
    const cli = parseArgs(argv, CHAIN_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyChain", cli.errors, CHAIN_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyChain", [o.message], CHAIN_SPEC)) io.err(l); return 2; }
    const r = await runChain({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the chain's run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) {
        if (r.shortened) io.out(`  ----  SHORTENED: ${r.frames} frames a flight, not the registered 157; this is a try-out and not register 47's experiment`);
        for (const l of C.formatReport(r)) io.out(l);
        if (r.rerun && r.rerun.angle && r.rerun.angle.length) io.out(`  ----  NOTE: the first-spike angle differs in its last bits (within ${ANGLE_TOL_DEG} degrees) in ${r.rerun.angle.join(", ")}: the page and node compute the stimulus angle with two engines' Math; N_act and the spikes are equal (register 47.4)`);
    }
    io.out("CHAIN_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 47, committed at dd375089c before this file existed, and its forecasts. */
export const REGISTRATION = C.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
