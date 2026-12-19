// WebGLEngine/tools/ship/flyBridgeSpread.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyBridgeSpread-selfcheck.mjs (pure) and tools/ship/flyBridgeSpreadRun-selfcheck.mjs (the real processes; the rig).
// Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 52 part B (committed at 1cd90f557, before any of the code).
//
//   node tools/ship/flyBridgeSpread.mjs [--processes 8] [--frames 157] [--passes 3] [--out <json path>] [--json]
//
// THE BRIDGE'S RUN-TO-RUN SPREAD. Node makes the chain's own input once, in this process: the answer key's cell values of the LOOM flight (stage 3's keyValues at panorama 512, the generic 757-cell eye), `--frames` of them. It then
// starts `--processes` FRESH node processes, one after another, and hands each the same values on stdin. Each child (this file with the hidden --child option, whose value is the process's NUMBER from 1: the argument parser refuses 0) builds the smooth map, times a fixed calibration loop, then the smooth
// bridge's reference, tuned and delta copies over the series for `--passes` passes in an order rotated by its index, then the calibration loop again (brain/flyBridgeSpread.mjs's measureProcess), and prints one SPREADCHILD_JSON line.
// This process collects them and prints the report and the rows S1 to S4 of register 52 (S5 is the gate's clock). NOTHING IS ASSERTED ON TIME: the rows say HELD, MISSED or NOT READ.
// A run shorter than the registered one (--processes below 8, --frames below 157, --passes below 3) says so and is a try-out, not the registered experiment.
// The generic eye only: --eyemap is REFUSED by name (Zhao's values stay outside the repository, Keith 2026-11-30).
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option, 3 a child failed or did not answer in time (the processes that did answer are still printed).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { keyValues as latticeKeyValues } from "./flyEyeLattice.mjs";
import * as BS from "../../brain/flyBridgeSpread.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as F from "../../brain/flyEyeView.mjs";

const CMD = fileURLToPath(import.meta.url), ENG = path.resolve(path.dirname(CMD), "..", "..");
const TAG = "[flyBridgeSpread]";
export const FLIGHT_FRAMES = BS.SPREAD_REGISTERED.frames;
/** A child's allowance, ms: its timing is a few seconds on a current core; the allowance is for a box that is many times slower, and is a parameter (kit.childMs) so that a gate can shorten it. */
export const CHILD_MS = 180000;
export const SPREAD_SPEC = Object.freeze({ values: { "--processes": "number", "--frames": "number", "--passes": "number", "--out": "path", "--child": "number" }, flags: ["--json"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const processes = whole(v["--processes"], "--processes", 2, 64), frames = whole(v["--frames"], "--frames", 2, FLIGHT_FRAMES), passes = whole(v["--passes"], "--passes", 1, 9), child = whole(v["--child"], "--child", 1, 64);
    for (const r of [processes, frames, passes, child]) if (r.err) return bad(r.err);
    if (child.x !== undefined && (v["--processes"] !== undefined || v["--out"] !== undefined)) return bad("--child -- the hidden option of the processes this command starts; it takes --frames and --passes and the values on stdin, not --processes or --out");
    return { ok: true, opts: { processes: processes.x ?? BS.SPREAD_REGISTERED.processes, frames: frames.x ?? FLIGHT_FRAMES, passes: passes.x ?? BS.SPREAD_REGISTERED.passes, child: child.x === undefined ? null : child.x - 1, json: flags.has("--json"), out: v["--out"] || null } };
}

/** The values of the loom's first `frames` frames as one buffer of float32 (frames x n), what a child takes on stdin. Pure given the key path. */
export function seriesBuffer(valuesList) {
    const n = valuesList[0].length, a = new Float32Array(valuesList.length * n);
    valuesList.forEach((v, i) => a.set(v, i * n));
    return Buffer.from(a.buffer, a.byteOffset, a.byteLength);
}

/** One child: its index, its input (the buffer), `frames` and `passes` -> { status, stdout, stderr }. The real one starts a fresh node process running this file with --child. */
export function realSpawn(i, o) {
    return spawnSync(process.execPath, [CMD, "--child", String(i + 1), "--frames", String(o.frames), "--passes", String(o.passes)], { input: o.input, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: o.childMs });
}

/** The parent: the key path once, then the processes one after another. kit = { keyValues, eye, spawnChild, platform, nodeVersion, childMs } may be scripted. */
export async function runSpread({ processes = BS.SPREAD_REGISTERED.processes, frames = FLIGHT_FRAMES, passes = BS.SPREAD_REGISTERED.passes, kit = {} } = {}) {
    const K = { keyValues: latticeKeyValues, eye: () => F.makeEye(), spawnChild: realSpawn, platform: process.platform, nodeVersion: process.version, childMs: CHILD_MS, ...kit };
    const eye = K.eye(), rows = B.stimulus(BS.SPREAD_REGISTERED.stimulus).slice(0, frames), input = seriesBuffer(K.keyValues(eye, rows).map((v) => Float32Array.from(v)));
    const out = { skipped: false, failed: false, platform: K.platform, nodeVersion: K.nodeVersion, frames, passes, requested: processes, shortened: processes < BS.SPREAD_REGISTERED.processes || frames < FLIGHT_FRAMES || passes < BS.SPREAD_REGISTERED.passes, processes: [], why: null };
    for (let i = 0; i < processes; i++) {
        const r = K.spawnChild(i, { frames, passes, input, childMs: K.childMs });
        const line = String((r && r.stdout) || "").split("\n").find((l) => l.startsWith("SPREADCHILD_JSON "));
        if (!r || r.status !== 0 || !line) { out.failed = true; out.why = `process ${i}: ${!r ? "no result" : r.error ? String(r.error.message || r.error) : r.status === null ? `no answer in ${K.childMs} ms (${r.signal || "killed"})` : `exit ${r.status}${line ? "" : ", no SPREADCHILD_JSON line"}`}${r && r.stderr ? " -- " + String(r.stderr).split("\n")[0].slice(0, 200) : ""}`; break; }
        let rec; try { rec = JSON.parse(line.slice(17)); } catch (e) { out.failed = true; out.why = `process ${i}: its SPREADCHILD_JSON line does not parse`; break; }
        out.processes.push(rec);
    }
    return out;
}

/** The child: the values on stdin (frames x n float32), the smooth map, measureProcess. io.stdin() returns the buffer. Returns the exit code. */
export function childMain(o, io) {
    const eye = (io.kit && io.kit.eye ? io.kit.eye : () => F.makeEye())(), map = B.makeFrameMap(eye, BS.SPREAD_REGISTERED.variant);
    let buf; try { buf = io.stdin ? io.stdin() : fs.readFileSync(0); } catch (e) { io.err(`${TAG} --child ${o.child}: could not read its values on stdin: ${String((e && e.message) || e).slice(0, 160)}`); return 2; }
    if (!buf || buf.byteLength !== o.frames * map.n * 4) { io.err(`${TAG} --child ${o.child}: expected ${o.frames} x ${map.n} float32 values on stdin (${o.frames * map.n * 4} bytes), got ${buf ? buf.byteLength : 0}`); return 2; }
    const all = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)), raws = [];
    for (let i = 0; i < o.frames; i++) raws.push(BS.packRaw(all.subarray(i * map.n, (i + 1) * map.n)));
    const rec = BS.measureProcess({ index: o.child, map, raws, passes: o.passes, ...(io.kit && io.kit.measure ? io.kit.measure : {}) });
    io.out("SPREADCHILD_JSON " + JSON.stringify(rec));
    return 0;
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const mapArg = argv.find((x) => x === "--eyemap" || String(x).startsWith("--eyemap="));
    if (mapArg !== undefined) { io.err(`${TAG} ${mapArg.split("=")[0]} is not taken in this round: the bridge is measured on the generic eye only, and Zhao's values stay outside the repository (register 52; Keith 2026-11-30)`); return 2; }
    const cli = parseArgs(argv, SPREAD_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyBridgeSpread", cli.errors, SPREAD_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyBridgeSpread", [o.message], SPREAD_SPEC)) io.err(l); return 2; }
    if (o.opts.child !== null) return childMain(o.opts, io);
    const r = await runSpread({ ...o.opts, kit: io.kit || {} });
    if (!o.opts.json) {
        if (r.shortened) io.out(`  ----  SHORTENED: ${r.processes.length} of ${r.requested} processes, ${r.frames} frames, ${r.passes} passes; the registered run is ${BS.SPREAD_REGISTERED.processes} processes, ${FLIGHT_FRAMES} frames, ${BS.SPREAD_REGISTERED.passes} passes; this is a try-out and not register 52's experiment`);
        for (const l of BS.formatSpread(r)) io.out(l);
        if (r.why) io.out(`  ----  STOPPED: ${r.why}`);
    }
    io.out("SPREAD_JSON " + JSON.stringify(r));
    let code = r.failed ? 3 : 0;
    if (code === 3) io.err(`${TAG} ${r.why}`);
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); code = code || 1; }
    }
    return code;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 52 part B, committed at 1cd90f557 before any of the code, and its forecasts. */
export const REGISTRATION = BS.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
