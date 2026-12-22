// WebGLEngine/tools/ship/flyChainFast.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyChainFast-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 49 (committed at 001e985c8, before this file existed).
//
//   node tools/ship/flyChainFast.mjs [--size 256] [--frames 157] [--warmup 8] [--hardware] [--out <json path>] [--json]
//
// THE CHAIN WITH THE FAST MODEL. The chain of tools/ship/flyChain.mjs (register 47) run THREE times in ONE page, on one frame module: the reference model (R1), the fast model of brain/flyModelFast.mjs (F), the reference again (R3)
// (brain/flyChainFast.mjs runTriple). The page returns the three runs' timings, their N_act series, spikes and readings and the fast run's cell values, and compares the three itself. THIS SIDE then does what the page cannot be
// trusted to grade itself on, with the swept chain command's own pieces: the answer key's path (stage 3, panorama 512, through the REFERENCE model in node), the card's values against the key's, and the re-run of the FAST
// page's values through the reference model in node (F2). Rows F1 to F14 print HELD, MISSED or NOT READ (F5 to F14 are timing and are read on a hardware adapter only); F15 is the gate's clock. NOTHING IS ASSERTED ON TIME.
// --hardware passes the harness's hardware arguments AND turns the module's hearing on; without it the launch is software and hearing is off (41.1).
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
import { loadUnits } from "./flyEyeLattice.mjs";
import { CHAIN_SPEC, CHAIN_PAGE_TIMEOUT_MS, FLIGHT_FRAMES, ANGLE_TOL_DEG, readOptions, chainArgs, gradeOnNode } from "./flyChain.mjs";
import * as C from "../../brain/flyChain.mjs";
import * as CF from "../../brain/flyChainFast.mjs";
import * as F from "../../brain/flyEyeView.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyChainFast]";
export { FLIGHT_FRAMES, CHAIN_PAGE_TIMEOUT_MS };

/** The options are the chain's: the same values and flags. */
export const FASTCHAIN_SPEC = CHAIN_SPEC;

/** The page's script: a SOURCE of an async function of one argument { size, frames, warmup, hear, units }. The chain's, with runTriple for runChain. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const F = await import("/brain/flyEyeView.mjs");
    const B = await import("/brain/flyEyeToFrame.mjs");
    const EF = await import("/brain/flyEyeFrame.mjs");
    const CH = await import("/brain/flyChain.mjs");
    const CF = await import("/brain/flyChainFast.mjs");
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
        const r = await CF.runTriple({ frame, flights, maps, units: a.units, warmup: a.warmup, builds: { frame: t1 - t0, maps: t2 - t1 } });
        r.cone = cone; r.hearing = frame.hearing; r.size = a.size;
        return { r, errs };
    } finally {
        try { if (frame) frame.destroy(); } catch (e) {}
        try { dev.destroy(); } catch (e) {}
    }
}`;

/** The run: the page through the harness, then this side's grading (the chain command's gradeOnNode, on the FAST run's values). */
export async function runChainFast({ size = C.CHAIN_REGISTERED.size, frames = FLIGHT_FRAMES, warmup = C.CHAIN_REGISTERED.warmup, hardware = false, kit = {}, engineRoot = ENG } = {}) {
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
    if (mapArg !== undefined) { io.err(`${TAG} ${mapArg.split("=")[0]} is not taken in this round: the chain runs the generic eye only, and Zhao's values stay outside the repository (register 49; Keith 2026-11-30)`); return 2; }
    const cli = parseArgs(argv, FASTCHAIN_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyChainFast", cli.errors, FASTCHAIN_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyChainFast", [o.message], FASTCHAIN_SPEC)) io.err(l); return 2; }
    const r = await runChainFast({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the chain's run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) {
        if (r.shortened) io.out(`  ----  SHORTENED: ${r.frames} frames a flight, not the registered 157; this is a try-out and not register 49's experiment`);
        for (const l of CF.formatReport(r)) io.out(l);
        if (r.rerun && r.rerun.angle && r.rerun.angle.length) io.out(`  ----  NOTE: the first-spike angle differs in its last bits (within ${ANGLE_TOL_DEG} degrees) in ${r.rerun.angle.join(", ")}: the page and node compute the stimulus angle with two engines' Math; N_act and the spikes are equal (register 47.4)`);
    }
    io.out("FASTCHAIN_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 49, committed at 001e985c8 before this file existed, and its forecasts. */
export const REGISTRATION = CF.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
