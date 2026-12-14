// WebGLEngine/tools/ship/flyGatherFrame.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGatherFrame-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 15 (committed at 5dc698733, before this file existed).
//
//   node tools/ship/flyGatherFrame.mjs [--size 256] [--reps 20] [--warmup 3] [--out <json path>] [--json]
//
// THE FRAME ITEMISED: after register 14.3 the parallel two-pass dispatch is 0.63 ms of a whole frame of 10.2 ms, and about 9.6 ms of the rest was not itemised. This times the five calls a frame is made of, on this machine's device, with the
// handle of tools/ship/flyGatherTwoPass.mjs (made once): (a) PACK the luminance from the cube, (b) WRITE it to the device (the call's own time), (c) DISPATCH the two passes in one submit right after the write, (d) READ the output back,
// (e) UNPACK it. Four loops, in this order, each of --warmup untimed frames and --reps timed ones:
//   1. PARTITIONED: each frame does (a) to (e) with the clock read between them, so every part has --reps times and the five parts of one frame sum to that frame exactly;
//   2. CLEAN: the same frames with the clock read only at the start and the end of each frame (register 15 says "the frame's median (the clock read at the frame's start and end)"; I chose this reading, before any run, so that P1
//      is a check and not an identity: in loop 1 the five parts of a frame sum to the frame by construction, and only the medians' sum can differ from the frame's median);
//   3. REUSE: (c), (d) and (e) only, no pack and no write: what a frame costs if the luminance has not changed;
//   4. ALONE: the dispatch with no write before it (flyGatherTwoPass.timeMode, as register 14.3 measured it).
// The cube is the bench's noise cube at --size, pose P1, the bench's 1515 axes, the parallel two-pass kernel, a panorama of 1024 x 512 with 2 x 2 sub-samples. One `resetOut` before the loops puts the sentinel in every output word; after
// them the words that are not the sentinel are counted (3 x the axes if a dispatch ran). Every number is a `----` line (the adapter named by headlessGpu.noteNativeAdapter), then one line `FRAME_JSON {...}`. The forecasts P1 to P9 of
// register 15 are printed with HELD, MISSED or NOT READ (P2 and P3 and P1 on any device; P4 to P9 need a hardware adapter); P10 is the gate's own cost. NOTHING IS ASSERTED ON TIME: a missed forecast is printed.
// NOT DONE: the engine's own capture (a browser's cube read back from a GPU texture), another cube size than --size, the CPU of another machine, webgl2 (no compute). No value of Zhao's eye map is read or written.
// Exit status: 0 it ran, 2 a bad option (refused before anything runs), 3 this machine has no node-webgpu device.
"use strict";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { parseOrExit } from "./cliArgs.mjs";
import { LIVENESS_SENTINEL, exitCleanly } from "./headlessGpu.mjs";
import { summarize, noiseCube, benchAxes, openDevice } from "./flyGatherBench.mjs";
import { makeTwoPassHandle, timeMode, MODES } from "./flyGatherTwoPass.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as T from "../../brain/flyGatherTwoPass.mjs";

export const FRAME_DEFAULTS = Object.freeze({ size: 256, reps: 20, warmup: 3 });
export const FRAME_SPEC = Object.freeze({ values: { "--size": "number", "--reps": "number", "--warmup": "number", "--out": "path" }, flags: ["--json"] });
/** The five calls of a frame, in order. */
export const PARTS = Object.freeze(["pack", "write", "dispatch", "read", "unpack"]);
/** The thresholds of register 15, in one place. */
export const FRAME_THRESHOLDS = Object.freeze({ sumTol: 0.10, packMs: 4, unpackMs: 0.1, frameRefMs: 10.2, frameTol: 0.20, dispatchExtraMs: 0.3, writeMs: 1.5, reuseMs: 5, readMs: 3 });

/** The words of a read-back as gatherDetail's triple. */
export const unpackWords = (raw, n) => G.unpackGather(Float32Array.from(raw), n);

const MODE_DEFAULT = "both-parallel";
const checkRun = (name, reps, warmup, mode) => {
    if (!Number.isInteger(reps) || reps < 1) throw new Error(name + ": reps " + reps + " -- a whole number, at least 1");
    if (!Number.isInteger(warmup) || warmup < 0) throw new Error(name + ": warmup " + warmup + " -- a whole number, 0 or more");
    if (!MODES[mode]) throw new Error(name + ": mode " + JSON.stringify(mode) + " -- one of " + Object.keys(MODES).join(", "));
};

/** LOOP 1. `warmup` untimed frames, then `reps` timed, each doing pack, write, dispatch, read, unpack with the clock read between them. h = { now(), writeLuma(data), dispatch(mode), readOut() }. Returns each part's summarize(ms), the frame's (their sum, per frame) and the last read's words. */
export async function timeParts(h, { cube, n, mode = MODE_DEFAULT, reps = FRAME_DEFAULTS.reps, warmup = FRAME_DEFAULTS.warmup, pack = G.packLuma, unpack = unpackWords } = {}) {
    checkRun("timeParts", reps, warmup, mode);
    const each = { pack: [], write: [], dispatch: [], read: [], unpack: [] }, whole = [];
    let raw = null;
    for (let i = 0; i < warmup + reps; i++) {
        const t0 = h.now(); const data = pack(cube);
        const t1 = h.now(); h.writeLuma(data);
        const t2 = h.now(); await h.dispatch(mode);
        const t3 = h.now(); raw = await h.readOut();
        const t4 = h.now(); unpack(raw, n);
        const t5 = h.now();
        if (i < warmup) continue;
        each.pack.push(t1 - t0); each.write.push(t2 - t1); each.dispatch.push(t3 - t2); each.read.push(t4 - t3); each.unpack.push(t5 - t4); whole.push(t5 - t0);
    }
    return { pack: summarize(each.pack), write: summarize(each.write), dispatch: summarize(each.dispatch), read: summarize(each.read), unpack: summarize(each.unpack), frame: summarize(whole), raw };
}
/** LOOP 2. The same frames with the clock read only at the start and the end of each. Returns summarize(ms). */
export async function timeFrameClean(h, { cube, n, mode = MODE_DEFAULT, reps = FRAME_DEFAULTS.reps, warmup = FRAME_DEFAULTS.warmup, pack = G.packLuma, unpack = unpackWords } = {}) {
    checkRun("timeFrameClean", reps, warmup, mode);
    const each = [];
    for (let i = 0; i < warmup + reps; i++) {
        const a = h.now();
        h.writeLuma(pack(cube));
        await h.dispatch(mode);
        unpack(await h.readOut(), n);
        const b = h.now();
        if (i >= warmup) each.push(b - a);
    }
    return summarize(each);
}
/** LOOP 3. A frame whose luminance has not changed: dispatch, read, unpack; no pack, no write. Returns summarize(ms). */
export async function timeReuse(h, { n, mode = MODE_DEFAULT, reps = FRAME_DEFAULTS.reps, warmup = FRAME_DEFAULTS.warmup, unpack = unpackWords } = {}) {
    checkRun("timeReuse", reps, warmup, mode);
    const each = [];
    for (let i = 0; i < warmup + reps; i++) {
        const a = h.now();
        await h.dispatch(mode);
        unpack(await h.readOut(), n);
        const b = h.now();
        if (i >= warmup) each.push(b - a);
    }
    return summarize(each);
}

// ---- the forecasts of register 15, as code --------------------------------------------------------------------------------------------------------------------------

/** The rows of register 15: { id, text, held (true, false, or null for NOT READ), detail }. P1 to P3 on any device, P4 to P9 on a hardware one. P10 is the gate's. Pure. */
export function forecastRows(r) {
    const th = FRAME_THRESHOLDS, f = (x) => (Number.isFinite(x) ? (x < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x)), rows = [], p = r.parts, soft = !!r.software;
    const med = (k) => p[k].median, sum = PARTS.reduce((a, k) => a + med(k), 0);
    rows.push({ id: "P1", text: `the five parts' medians sum to within ${100 * th.sumTol} percent of the clean frame's median`, held: Math.abs(sum - r.frame.median) <= th.sumTol * r.frame.median, detail: `the sum ${f(sum)} ms against the frame's ${f(r.frame.median)}, ratio ${(sum / r.frame.median).toFixed(3)}` });
    rows.push({ id: "P2", text: `(a) PACK median <= ${th.packMs} ms`, held: med("pack") <= th.packMs, detail: `${f(med("pack"))} ms` });
    rows.push({ id: "P3", text: `(e) UNPACK median <= ${th.unpackMs} ms`, held: med("unpack") <= th.unpackMs, detail: `${f(med("unpack"))} ms` });
    const notRead = { held: null, detail: "NOT READ: this adapter is software" }, hw = (id, text, fn) => rows.push({ id, text, ...(soft ? notRead : fn()) });
    hw("P4", `the clean frame's median is within ${100 * th.frameTol} percent of register 14.3's ${th.frameRefMs} ms`, () => ({ held: Math.abs(r.frame.median - th.frameRefMs) <= th.frameTol * th.frameRefMs, detail: `${f(r.frame.median)} ms` }));
    hw("P5", "(d) READ is the largest of the five medians", () => { const big = PARTS.every((k) => k === "read" || med("read") > med(k)); return { held: big, detail: PARTS.map((k) => `${k} ${f(med(k))}`).join(", ") }; });
    hw("P6", `(c) DISPATCH after a write exceeds the dispatch alone by at least ${th.dispatchExtraMs} ms`, () => ({ held: med("dispatch") - r.alone.median >= th.dispatchExtraMs, detail: `${f(med("dispatch"))} ms against ${f(r.alone.median)} alone, a difference of ${f(med("dispatch") - r.alone.median)}` }));
    hw("P7", `(b) the write call <= ${th.writeMs} ms`, () => ({ held: med("write") <= th.writeMs, detail: `${f(med("write"))} ms` }));
    hw("P8", `the REUSE frame (dispatch, read, unpack) <= ${th.reuseMs} ms`, () => ({ held: r.reuse.median <= th.reuseMs, detail: `${f(r.reuse.median)} ms` }));
    hw("P9", `(d) READ median >= ${th.readMs} ms`, () => ({ held: med("read") >= th.readMs, detail: `${f(med("read"))} ms` }));
    return rows;
}

/** The report as lines: `----` for a measured number, the forecasts with HELD, MISSED or NOT READ. Pure. */
export function formatReport(r) {
    const f = (x) => (Number.isFinite(x) ? (x < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x)), L = [], s = (d) => `median ${f(d.median)} (min ${f(d.min)}, max ${f(d.max)}) ms`;
    const names = { pack: "(a) PACK   G.packLuma(cube)", write: "(b) WRITE  h.writeLuma(data), the call", dispatch: "(c) DISPATCH both passes, one submit, after a write", read: "(d) READ   h.readOut()", unpack: "(e) UNPACK Float32Array.from and unpackGather" };
    L.push(`  ----  adapter: ${r.adapter.name} (${r.software ? "SOFTWARE" : "hardware"}); cube ${r.size} x ${r.size} x 6, pose P1, ${r.n} axes, parallel two-pass, panorama ${r.settings.width} x ${r.settings.height}, ${r.settings.ss} x ${r.settings.ss} sub-samples, ${r.warmup} warm-up and ${r.reps} timed frames in each loop`);
    for (const k of PARTS) L.push(`  ----  ${names[k]}: ${s(r.parts[k])}`);
    const sum = PARTS.reduce((a, k) => a + r.parts[k].median, 0);
    L.push(`  ----  the sum of the five medians: ${f(sum)} ms; the partitioned frame (the five parts of each frame summed): ${s(r.framePartitioned)}`);
    L.push(`  ----  the clean frame (the clock read only at the start and the end): ${s(r.frame)}`);
    L.push(`  ----  the REUSE frame (dispatch, read, unpack; no pack, no write): ${s(r.reuse)}`);
    L.push(`  ----  the dispatch alone (no write before it): ${s(r.alone)}`);
    L.push(`  ----  the build of the three pipelines ${f(r.buildMs)} ms, the upload ${f(r.uploadMs)} ms; output words written ${r.wrote} of ${3 * r.n} (the 3 spare words untouched: ${r.padUntouched})`);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

// ---- a run -------------------------------------------------------------------------------------------------------------------------------------------------------------

/**
 * The whole run on this machine's device. Returns { skipped, reason } when there is none, else the report (see formatReport).
 * `kit` is the device-facing and clock-facing functions the run calls, named so that a gate can hand in scripted ones; the default of each is the real one.
 */
export async function runFrame({ size = FRAME_DEFAULTS.size, reps = FRAME_DEFAULTS.reps, warmup = FRAME_DEFAULTS.warmup, requireFn = null, say = () => {}, device = null, kit = {} } = {}) {
    const K = { openDevice, makeTwoPassHandle, timeMode, noiseCube, benchAxes, pack: G.packLuma, unpack: unpackWords, ...kit };
    const od = device || await K.openDevice({ requireFn, say });
    if (od.skipped) return od;
    const { adapter, dev, U, M, named } = od;
    try {
        const settings = T.twoPassSettings({}), cube = K.noiseCube(size), P = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), axes = K.benchAxes(), n = axes.length / 3;
        const h = K.makeTwoPassHandle({ dev, U, M, cube, P, axes, settings });
        const t0 = h.now(); await h.build(); const t1 = h.now(); await h.upload(); const t2 = h.now();
        h.resetOut();
        const o = { cube, n, mode: MODE_DEFAULT, reps, warmup, pack: K.pack, unpack: K.unpack };
        const parts = await timeParts(h, o), frame = await timeFrameClean(h, o), reuse = await timeReuse(h, o), alone = await K.timeMode(h, MODE_DEFAULT, { warmup, reps });
        const last = Array.from(await h.readOut()), wrote = last.slice(0, 3 * n).filter((v) => v !== LIVENESS_SENTINEL).length, pad = last.slice(3 * n, 3 * n + 3);
        h.destroy();
        const { raw, frame: framePartitioned, ...partsOnly } = parts;
        return { skipped: false, adapter: { name: named.name, vendor: adapter.info?.vendor || null, architecture: adapter.info?.architecture || null }, software: named.software, size, reps, warmup, n, settings,
                 parts: partsOnly, framePartitioned, frame, reuse, alone, buildMs: t1 - t0, uploadMs: t2 - t1, wrote, padUntouched: pad.length === 3 && pad.every((v) => v === LIVENESS_SENTINEL) };
    } finally { if (!device) { try { dev.destroy(); } catch { /* the process is about to exit */ } } }
}

// ---- the command ---------------------------------------------------------------------------------------------------------------------------------------------------

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 15, committed at 5dc698733 before this file existed, and its forecasts. (Added before the branch ships: it is what makes this
 *  module an ANALYSIS RECORD to tools/ship/graveyard -- a module that holds a registered measurement and whose gate proves it -- rather than an orphaned utility; its gate reads it against the note.) */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 15, registeredAt: "5dc698733", forecasts: Object.freeze(["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10"]) });

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
    const cli = parseOrExit("flyGatherFrame", FRAME_SPEC);
    const r = await runFrame({ size: cli.values["--size"], reps: cli.values["--reps"], warmup: cli.values["--warmup"], say: cli.flags.has("--json") ? () => {} : console.log });
    if (r.skipped) { console.error("[flyGatherFrame] no node-webgpu device here: " + r.reason); exitCleanly(3); }
    else {
        if (!cli.flags.has("--json")) for (const l of formatReport(r)) console.log(l);
        console.log("FRAME_JSON " + JSON.stringify(r));
        if (cli.values["--out"]) fs.writeFileSync(cli.values["--out"], JSON.stringify(r, null, 1) + "\n");
        exitCleanly(0);
    }
}
