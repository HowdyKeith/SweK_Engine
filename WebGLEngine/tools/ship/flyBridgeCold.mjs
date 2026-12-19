// WebGLEngine/tools/ship/flyBridgeCold.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyBridgeCold-selfcheck.mjs (pure) and tools/ship/flyBridgeColdRun-selfcheck.mjs (the real processes; the rig).
// Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 53 (committed at c547c7020, before any of the code). The rows are H1 to H8.
//
//   node tools/ship/flyBridgeCold.mjs [--processes 3] [--frames 60] [--passes 2] [--conditions C0,C1,C2,C3,C4,C0b] [--out <json path>] [--json]
//
// CAN THE FIRST RIG RUN'S SLOW BRIDGE COPIES BE REPRODUCED IN A FRESH NODE PROCESS, AND BY WHAT? Node makes the chain's own input once, in this process (the loom flight's key values on the generic eye, `--frames` of them). For each
// CONDITION in turn (a control, `--jitless`, `--no-opt`, `--single-threaded`, busy siblings as many as the machine has cores, and the control again) it starts `--processes` FRESH node processes one after another, each with the
// condition's flags before the script and the values on stdin. Each child (this file with the hidden --child option, whose value is the process's NUMBER from 1) times the smooth bridge's reference, tuned and delta copies over the
// series with brain/flyBridgeSpread.mjs's measureProcess (no warm-up, order rotated by the index), and prints one COLDCHILD_JSON line that also carries `process.execArgv`. For the busy-siblings condition this process starts the
// spinning siblings before the first child and stops them after the last (also when a child fails); each child's record is given the number started and the number still alive when it finished (looked up by pid, because the
// event loop is blocked while a child runs). This process collects the records and prints the report, the rows H1 to H7 of register 53 and the words (H8 is the gate's clock). NOTHING IS ASSERTED ON TIME: the rows say HELD, MISSED or NOT READ.
// THE KILL IS VERIFIED (2026-12-19): stop() kills the spinning siblings, then waits up to KILL_WAIT_MS (5 s, in 25 ms steps) until none is alive by pid and returns how many still are; a count above zero fails the run, naming the count and the condition, before the next condition is measured beside them (boundaryLint-selfcheck had read the bare kill as KILL_NOT_VERIFIED).
// A run shorter than the registered one (--processes below 3, --frames below 60, --passes below 2, or fewer conditions) says so and is a try-out, not the registered experiment.
// The generic eye only: --eyemap is REFUSED by name (Zhao's values stay outside the repository, Keith 2026-11-30).
// Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option, 3 a child failed or did not answer in time (the conditions that did answer are still printed).
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs, refusalLines } from "./cliArgs.mjs";
import { exitCleanly } from "./headlessGpu.mjs";
import { keyValues as latticeKeyValues } from "./flyEyeLattice.mjs";
import { seriesBuffer } from "./flyBridgeSpread.mjs";
import * as BS from "../../brain/flyBridgeSpread.mjs";
import * as BC from "../../brain/flyBridgeCold.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as F from "../../brain/flyEyeView.mjs";

const CMD = fileURLToPath(import.meta.url);
const TAG = "[flyBridgeCold]";
export const FLIGHT_FRAMES = BS.SPREAD_REGISTERED.frames;
/** A child's allowance, ms: --jitless is many times slower than the optimised loop; the allowance is for that and is a parameter (kit.childMs) so that a gate can shorten it. */
export const CHILD_MS = 120000;
/** How long stop() looks for the effect of its kill (tools/ship/boundaryLint.mjs KILL_NOT_VERIFIED: a kill is a signal, not a stop). */
export const KILL_WAIT_MS = 5000;
export const COLD_SPEC = Object.freeze({ values: { "--processes": "number", "--frames": "number", "--passes": "number", "--out": "path", "--child": "number", "--conditions": "string" }, flags: ["--json"] });

/** The options as a run, or the refusal as text. Pure. */
export function readOptions(values, flags = new Set()) {
    const v = values || {}, bad = (message) => ({ ok: false, message });
    const whole = (s, what, lo, hi) => { const x = s === undefined ? undefined : Number(s); return (x !== undefined && (!Number.isInteger(x) || x < lo || x > hi)) ? { err: `${what} ${s} -- a whole number from ${lo} to ${hi}` } : { x }; };
    const processes = whole(v["--processes"], "--processes", 1, 16), frames = whole(v["--frames"], "--frames", 2, FLIGHT_FRAMES), passes = whole(v["--passes"], "--passes", 1, 9), child = whole(v["--child"], "--child", 1, 16);
    for (const r of [processes, frames, passes, child]) if (r.err) return bad(r.err);
    if (child.x !== undefined && (v["--processes"] !== undefined || v["--out"] !== undefined || v["--conditions"] !== undefined)) return bad("--child -- the hidden option of the processes this command starts; it takes --frames and --passes and the values on stdin, not --processes, --conditions or --out");
    let conditions = BC.CONDITIONS.map((c) => c.id);
    if (v["--conditions"] !== undefined) {
        conditions = String(v["--conditions"]).split(",").map((s) => s.trim());
        const unknown = conditions.filter((id) => !BC.conditionOf(id));
        if (unknown.length || new Set(conditions).size !== conditions.length || conditions.some((id) => !id)) return bad(`--conditions ${v["--conditions"]} -- a comma list of distinct ids from ${BC.CONDITIONS.map((c) => c.id).join(", ")}${unknown.length ? " (not known: " + unknown.join(", ") + ")" : ""}`);
    }
    return { ok: true, opts: { processes: processes.x ?? BC.COLD_REGISTERED.processes, frames: frames.x ?? BC.COLD_REGISTERED.frames, passes: passes.x ?? BC.COLD_REGISTERED.passes, conditions, child: child.x === undefined ? null : child.x - 1, json: flags.has("--json"), out: v["--out"] || null } };
}

/** One child: the condition, its index within the condition, its input (the buffer), `frames` and `passes` -> { status, stdout, stderr }. The real one starts a fresh node process running this file with --child under the condition's flags. */
export function realSpawn(cond, i, o) {
    return spawnSync(process.execPath, BC.argvFor(cond, CMD, i, o.frames, o.passes), { input: o.input, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: o.childMs });
}
/** `n` busy siblings: node processes spinning in an empty loop. Returns { pids, alive() (how many still exist, looked up by pid), stop() (kills them, waits up to KILL_WAIT_MS for the effect and returns how many are still running) }. The real one waits a moment for them to be running. */
export function realSiblings(n) {
    const kids = [];
    for (let i = 0; i < n; i++) { const c = spawn(process.execPath, ["-e", "for(;;){}"], { stdio: "ignore" }); c.on("error", () => {}); kids.push(c); }
    if (n > 0) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
    // a sibling that died while the event loop was blocked (a child runs under spawnSync) is a zombie on linux until the loop reaps it, and a zombie still answers a kill of 0: its state letter in /proc is read too (Windows has no zombies)
    const exists = (pid) => {
        try { process.kill(pid, 0); } catch (e) { return false; }
        if (process.platform !== "linux") return true;
        try { const st = fs.readFileSync(`/proc/${pid}/stat`, "utf8"), at = st.lastIndexOf(")"); return st.slice(at + 2, at + 3) !== "Z"; } catch (e) { return false; }
    };
    return { pids: kids.map((k) => k.pid), alive: () => kids.filter((k) => k.pid !== undefined && exists(k.pid)).length, stop: () => {
        for (const k of kids) { try { k.kill(); } catch (e) { /* already gone */ } }
        // the effect is looked for, with the event loop blocked as it is while a child runs, and the number still running is returned: a sibling left spinning would be a load under the next condition's children
        const running = () => kids.filter((k) => k.pid !== undefined && exists(k.pid)).length, until = Date.now() + KILL_WAIT_MS;
        while (running() > 0 && Date.now() < until) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
        return running();
    } };
}

/** The parent: the key path once, then each condition's processes one after another. kit = { keyValues, eye, spawnChild, startSiblings, cores, platform, nodeVersion, childMs } may be scripted. */
export async function runCold({ processes = BC.COLD_REGISTERED.processes, frames = BC.COLD_REGISTERED.frames, passes = BC.COLD_REGISTERED.passes, conditions = BC.CONDITIONS.map((c) => c.id), kit = {} } = {}) {
    const K = { keyValues: latticeKeyValues, eye: () => F.makeEye(), spawnChild: realSpawn, startSiblings: realSiblings, cores: os.availableParallelism ? os.availableParallelism() : os.cpus().length, platform: process.platform, nodeVersion: process.version, childMs: CHILD_MS, ...kit };
    const eye = K.eye(), rows = B.stimulus(BS.SPREAD_REGISTERED.stimulus).slice(0, frames), input = seriesBuffer(K.keyValues(eye, rows).map((v) => Float32Array.from(v)));
    const out = { skipped: false, failed: false, platform: K.platform, nodeVersion: K.nodeVersion, cores: K.cores, frames, passes, requested: processes, shortened: processes < BC.COLD_REGISTERED.processes || frames < BC.COLD_REGISTERED.frames || passes < BC.COLD_REGISTERED.passes || conditions.length < BC.CONDITIONS.length, groups: [], why: null };
    for (const id of conditions) {
        const cond = BC.conditionOf(id), n = BC.siblingsFor(cond, K.cores), group = { id, flags: [...cond.flags], siblings: n, processes: [] };
        let sib = null;
        try {
            sib = K.startSiblings(n);
            for (let i = 0; i < processes; i++) {
                const r = K.spawnChild(cond, i, { frames, passes, input, childMs: K.childMs });
                const line = String((r && r.stdout) || "").split("\n").find((l) => l.startsWith("COLDCHILD_JSON "));
                const alive = sib ? sib.alive() : 0;
                if (!r || r.status !== 0 || !line) { out.failed = true; out.why = `${id} process ${i}: ${!r ? "no result" : r.error ? String(r.error.message || r.error) : r.status === null ? `no answer in ${K.childMs} ms (${r.signal || "killed"})` : `exit ${r.status}${line ? "" : ", no COLDCHILD_JSON line"}`}${r && r.stderr ? " -- " + String(r.stderr).split("\n").filter((l) => l && !/^Warning:/.test(l)).slice(0, 2).join(" | ").slice(0, 200) : ""}`; break; }
                let rec; try { rec = JSON.parse(line.slice(15)); } catch (e) { out.failed = true; out.why = `${id} process ${i}: its COLDCHILD_JSON line does not parse`; break; }
                group.processes.push({ ...rec, siblingsStarted: n, siblingsAlive: alive });
            }
        } finally {
            if (sib) {
                const left = Number(sib.stop()) || 0;   // how many were still running when the kill's wait ran out (a scripted stop returns nothing: none)
                if (left > 0) { out.failed = true; out.why = (out.why ? out.why + "; " : "") + `${id}: ${left} busy sibling(s) still running ${KILL_WAIT_MS / 1000} s after the kill, so the next condition would be measured beside them`; }
            }
        }
        out.groups.push(group);
        if (out.failed) break;
    }
    return out;
}

/** The child: the values on stdin (frames x n float32), the smooth map, measureProcess; the record also names the flags this process was started with. io.stdin() returns the buffer. Returns the exit code. */
export function childMain(o, io) {
    const eye = (io.kit && io.kit.eye ? io.kit.eye : () => F.makeEye())(), map = B.makeFrameMap(eye, BS.SPREAD_REGISTERED.variant);
    let buf; try { buf = io.stdin ? io.stdin() : fs.readFileSync(0); } catch (e) { io.err(`${TAG} --child ${o.child}: could not read its values on stdin: ${String((e && e.message) || e).slice(0, 160)}`); return 2; }
    if (!buf || buf.byteLength !== o.frames * map.n * 4) { io.err(`${TAG} --child ${o.child}: expected ${o.frames} x ${map.n} float32 values on stdin (${o.frames * map.n * 4} bytes), got ${buf ? buf.byteLength : 0}`); return 2; }
    const all = new Float32Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)), raws = [];
    for (let i = 0; i < o.frames; i++) raws.push(BS.packRaw(all.subarray(i * map.n, (i + 1) * map.n)));
    const rec = BS.measureProcess({ index: o.child, map, raws, passes: o.passes, ...(io.kit && io.kit.measure ? io.kit.measure : {}) });
    io.out("COLDCHILD_JSON " + JSON.stringify({ ...rec, execArgv: [...((io.kit && io.kit.execArgv) || process.execArgv)], node: process.version }));
    return 0;
}

/** The command as a function: main(argv, io) -> the exit code. */
export async function main(argv, io) {
    const mapArg = argv.find((x) => x === "--eyemap" || String(x).startsWith("--eyemap="));
    if (mapArg !== undefined) { io.err(`${TAG} ${mapArg.split("=")[0]} is not taken in this round: the bridge is measured on the generic eye only, and Zhao's values stay outside the repository (register 53; Keith 2026-11-30)`); return 2; }
    const cli = parseArgs(argv, COLD_SPEC);
    if (cli.errors.length) { for (const l of refusalLines("flyBridgeCold", cli.errors, COLD_SPEC)) io.err(l); return 2; }
    const o = readOptions(cli.values, cli.flags);
    if (!o.ok) { for (const l of refusalLines("flyBridgeCold", [o.message], COLD_SPEC)) io.err(l); return 2; }
    if (o.opts.child !== null) return childMain(o.opts, io);
    const r = await runCold({ ...o.opts, kit: io.kit || {} });
    if (!o.opts.json) {
        if (r.shortened) io.out(`  ----  SHORTENED: ${r.groups.length} of ${BC.CONDITIONS.length} conditions, ${r.requested} processes each, ${r.frames} frames, ${r.passes} passes; the registered run is ${BC.CONDITIONS.length} conditions, ${BC.COLD_REGISTERED.processes} processes, ${BC.COLD_REGISTERED.frames} frames, ${BC.COLD_REGISTERED.passes} passes; this is a try-out and not register 53's experiment`);
        for (const l of BC.formatCold(r)) io.out(l);
        if (r.why) io.out(`  ----  STOPPED: ${r.why}`);
    }
    io.out("COLD_JSON " + JSON.stringify(r));
    let code = r.failed ? 3 : 0;
    if (code === 3) io.err(`${TAG} ${r.why}`);
    if (o.opts.out) {
        try { (io.writeFile || fs.writeFileSync)(o.opts.out, JSON.stringify(r, null, 1) + "\n"); }
        catch (e) { io.err(`${TAG} could not write --out ${o.opts.out}: ${String((e && e.message) || e).slice(0, 200)}`); code = code || 1; }
    }
    return code;
}

/** The registered experiment this command runs: brain/FLY_ENGINE_VIEW_WIP.md section 53, committed at c547c7020 before any of the code, and its forecasts. */
export const REGISTRATION = BC.REGISTRATION;

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) exitCleanly(await main(process.argv.slice(2), { out: (l) => console.log(l), err: (l) => console.error(l) }));
