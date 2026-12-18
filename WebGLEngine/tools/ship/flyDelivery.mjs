// WebGLEngine/tools/ship/flyDelivery.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyDelivery-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 25 (committed at 279d21090, before this file existed).
//
//   node tools/ship/flyDelivery.mjs [--size 256] [--reps 40] [--warmup 3] [--frames 6] [--hardware] [--out <json path>] [--json]
//
// WHEN THE PAGE HEARS. The page of tools/ship/flyTurn.mjs (six scenes, six targets, the batched luminance pass, the gather with ring 2, the turning flight) with the gather BUILT ON A PASS CLOCK'S DEVICE
// (brain/flyPassClock.mjs), so the turn frame's panorama and gather passes can be stamped; it runs brain/flyDeliveryTiming.mjs: the correctness (clock on against off), then (E) the empty round trip, (C) the tiny
// read-back and (R) the stamped turn frame, each alone. WHICH ADAPTER IT GETS is the harness's; `--hardware` passes HARDWARE_ARGS; on software O3 to O6 print NOT READ.
// Every number is a `----` line, then one line `DELIVERY_JSON {...}`. NOTHING IS ASSERTED ON TIME.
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
import { formatReport, DELIVERY_REGISTERED } from "../../brain/flyDeliveryTiming.mjs";
import { MOTION_FLIGHT } from "../../brain/flyMovingField.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const TAG = "[flyDelivery]";

export const DELIVERY_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--frames": "number", "--out": "path" }, flags: ["--json", "--hardware"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, d = DELIVERY_REGISTERED, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const size = whole(v["--size"], "--size", 8, 1024), reps = whole(v["--reps"], "--reps", 1, 1000), warmup = whole(v["--warmup"], "--warmup", 1, 1000), frames = whole(v["--frames"], "--frames", 2, 60);
    for (const r of [size, reps, warmup, frames]) if (r.err) return bad(r.err);
    return { ok: true, opts: { size: size.x ?? d.size, reps: reps.x ?? d.reps, warmup: warmup.x ?? d.warmup, frames: frames.x ?? d.frames, hardware: flags.has("--hardware"), json: flags.has("--json"), out: v["--out"] || null } };
}

/** The page's script: a SOURCE of an async function of one argument { size, reps, warmup, frames, yawDeg, advance, ring, axes }. */
export const PAGE_SCRIPT = `async (a) => {
    const { requestDevice } = await import("/gfx/device.js");
    const V = await import("/brain/flyEngineView.mjs");
    const MF = await import("/brain/flyMovingField.mjs");
    const PG = await import("/brain/flyPageGather.mjs");
    const LB = await import("/brain/flyLumaBatch.mjs");
    const TT = await import("/brain/flyTurnTiming.mjs");
    const DT = await import("/brain/flyDeliveryTiming.mjs");
    const PC = await import("/brain/flyPassClock.mjs");
    const G = await import("/brain/flyGatherWgsl.mjs");
    const C = await import("/render/liveCubeCapture.mjs");
    const cv = document.createElement("canvas"); cv.width = 64; cv.height = 64;
    const dev = await requestDevice(cv, { backend: "webgpu", offscreen: true });
    const q = dev.gpu.queue, realSubmit = q.submit.bind(q); let submitted = 0; let buffers = 0; q.submit = (x) => { submitted++; buffers += x.length; return realSubmit(x); };
    const errs = []; if (dev.gpu && dev.gpu.addEventListener) dev.gpu.addEventListener("uncapturederror", (e) => errs.push(String(e.error && e.error.message).slice(0, 300)));
    let fields = null, gather = null, batch = null, clock = null, dh = null;
    try {
        const flight = MF.turnFlight({ frames: a.frames, yawDeg: a.yawDeg }), slide = MF.motionFlight({ frames: a.frames, advance: a.advance }), axes = Float64Array.from(a.axes);
        const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1];
        fields = MF.buildMovingFields(dev, flight[0].scene, 6);
        const targets = [0, 1, 2, 3, 4, 5].map(() => dev.texture({ render: true, width: a.size, height: a.size }));
        batch = await LB.createLumaBatch({ gpu: dev.gpu, targets, size: a.size });
        clock = PC.createPassClock(dev.gpu);
        gather = await PG.createPageGather({ gpu: clock.device, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring });
        const h = TT.makeTurnHandle({ gpu: dev.gpu, device: dev, fields, batch, gather, flight, slide, targets, axes, size: a.size, near: V.FIELD.near, far: V.FIELD.far, background: bg, faceViewProj: C.faceViewProj, captureLiveCubemap: C.captureLiveCubemap, gatherCpu: G.gatherCpu, lumaAlong: V.lumaAlong, toWorld: V.toWorld, makeScene: V.makeScene, counts: () => ({ calls: submitted, cbs: buffers }) });
        dh = DT.makeDeliveryHandle({ gpu: dev.gpu, turn: h, gather, clock });
        const r = await DT.runDelivery(dh, { reps: a.reps, warmup: a.warmup });
        r.size = a.size;
        return { r, errs };
    } finally { try { if (dh) dh.destroy(); } catch (e) {} try { if (clock) clock.destroy(); } catch (e) {} try { if (gather) gather.destroy(); } catch (e) {} try { if (batch) batch.destroy(); } catch (e) {} try { if (fields) fields.destroy(); } catch (e) {} try { dev.destroy(); } catch (e) {} }
}`;

/** The page's argument. Pure given `axes`. */
export function deliveryArgs({ size, reps, warmup, frames, axes }) { return { size, reps, warmup, frames, yawDeg: DELIVERY_REGISTERED.yawDeg, advance: MOTION_FLIGHT.advance, ring: DELIVERY_REGISTERED.ring, axes }; }

/** The run through the harness. */
export async function runDeliveryFrame({ size = DELIVERY_REGISTERED.size, reps = DELIVERY_REGISTERED.reps, warmup = DELIVERY_REGISTERED.warmup, frames = DELIVERY_REGISTERED.frames, hardware = false, kit = {}, engineRoot = ENG } = {}) {
    const K = { runPage: runInEngineOrigin, hardwareArgs: HARDWARE_ARGS, axes: () => Array.from(benchAxes()), ...kit };
    const rr = await K.runPage({ engineRoot, timeoutMs: PAGE_TIMEOUT_MS, args: deliveryArgs({ size, reps, warmup, frames, axes: K.axes() }), script: PAGE_SCRIPT, ...(hardware ? { launchArgs: [...K.hardwareArgs] } : {}) });
    if (rr.skipped) return { skipped: true, reason: String(rr.reason || "no reason given") };
    if (!rr.ok || !rr.result || !rr.result.r) return { failed: true, reason: String(rr.reason || rr.error || (rr.pageErrors || []).join(" | ") || "the page returned nothing").slice(0, 400) };
    if (rr.result.errs && rr.result.errs.length) return { failed: true, reason: ("the device reported errors: " + rr.result.errs.join(" | ")).slice(0, 400) };
    return { skipped: false, failed: false, ...rr.result.r, adapter: describeAdapter(rr.adapter), software: rr.software !== false, hardwareAsked: !!hardware, pageErrors: rr.pageErrors || [] };
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const cli = parseArgs(argv, DELIVERY_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyDelivery", cli.errors, DELIVERY_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyDelivery", [o.message], DELIVERY_SPEC)) io.err(l); return 2; }
    const r = await runDeliveryFrame({ ...o.opts, kit: io.kit || {} });
    if (r.skipped) { io.err(`${TAG} no WebGPU page here: ${r.reason}`); return 3; }
    if (r.failed) { io.err(`${TAG} the delivery run did not run: ${r.reason}`); return 3; }
    if (!o.opts.json) for (const l of formatReport(r)) io.out(l);
    io.out("DELIVERY_JSON " + JSON.stringify(r));
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); return 1; }
    }
    return 0;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 25, committed at 279d21090 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 25, registeredAt: "279d21090", forecasts: Object.freeze(["O1", "O2", "O3", "O4", "O5", "O6", "O7"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
