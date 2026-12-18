// WebGLEngine/tools/ship/flyWholeFrame-selfcheck.mjs -- THE GATE OF brain/flyPageGather.mjs, brain/flyWholeFrameTiming.mjs and tools/ship/flyWholeFrame.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 17, committed at b7bf704c1 before any of them existed; the forecasts W1 to W11 are there).
//
//   node tools/ship/flyWholeFrame-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants and the options; the in-page gather against SCRIPTED device objects (what it creates, with which sizes and usages, what it uploads, which buffers each bind group holds, what one frame encodes and
// submits, what a failed compile, pipeline or bind group does) and against node-webgpu with real compute (its eye values and its panorama against the CPU twin, a second pose, a rewritten luminance buffer, the spare words); the loops of
// the timing module against a fake handle whose clock moves by a known step in each awaited call; the accuracy functions against flyGatherBench.accuracy on fixtures; the forecasts W1 to W10 of register 17 at and across each boundary (an edge
// is found by bit arithmetic or by the module's own expression, so no row depends on a decimal that is not a double); the report's lines, whole; the handle on scripted device objects (the order of draws, passes, pose writes and gathers,
// and that NO wait sits between the luminance passes and the gather); the command (main() with a scripted page runner, so the exit codes and the arguments handed to the page are read), the real command as a child process; and, where a
// browser with WebGPU exists, the registered experiment itself, whose forecasts are PRINTED with HELD, MISSED or NOT READ and never asserted: a forecast that is asserted cannot miss. WHAT IT DOES NOT READ: how fast anything is. The
// registered numbers are the rig's; on a software adapter W5 to W10 are NOT READ.
// (Section 9 runs the registered experiment at the registered 20 timed frames and 3 warm-ups, the command's own defaults, because a peer job runs a gate and not a command: what the rig's gate prints there is the read. It asks for the hardware
// launch arguments first (the harness's HARDWARE_ARGS, as gpuSwarm --hardware does) and, if that page does not run, says so and reads the harness's default launch instead.)
//
// DISCIPLINE: the three files and this gate are committed before the registered experiment is read (this gate is first run with `| grep -v '  ----  '`, so only its PASS and FAIL rows are seen). I DID see before that, said plainly:
// the command at --size 32 --reps 2 --warmup 1 --json in a real page, of which I printed only booleans (software true, every time finite and above zero, all 3n output words written, the 3 spare words untouched, every one of the 1515 eye
// values above zero, the eye values within 0.1 percent of the CPU twin's and the two routes within 0.1 percent of each other). No time, no accuracy value and no number was printed or read.
//
// SABOTAGE LOG (2026-12-13). A mutant is ONE textual replacement in the file named; the gate is run on it until its first red row (which names the catch), the file is restored and its md5 checked. The mutant lists were written by hand
// and live in the session's scratch, not in the tree.
//   ROUND 1, against the first 172-row gate: 144 mutants of brain/flyPageGather.mjs (13 survived), 238 of brain/flyWholeFrameTiming.mjs (12) and 156 of tools/ship/flyWholeFrame.mjs (23): 538 mutants, 48 SURVIVORS. Read one by one:
//     - 40 were things this gate did not read; 22 rows were added, one text row covers the page's script, and the coarse mean check was tightened. They were: a pose without f or without l (in the builder and in setPose, each alone); a size of 2;
//       a single axis (its 12 bytes in a buffer of 16); the wait for the uploads before the third clock read; the default clock; two compile errors joined with a semicolon; a device error that is a bare string; the panorama read-back unmapped;
//       the loops' refusals naming the bad value; the longer list refused in bodyAccuracy; an axis straight ahead BELOW the twin; a read one word too long; the exact edge of W4 (the bound is inclusive); the report lines that print the CPU
//       frame's own numbers, the straight-ahead pixel counts and the count above zero; a missing number printed as a word; the command's error-only, nothing-at-all and one-device-error cases and its cuts (400 and 200 characters);
//       the default launch; the page's own adapter not winning; and, in the page's script, the error listener and its guard, the 300-character cut, the offscreen webgpu device, the render target, the clear colour, the cleanup and the
//       return (read as TEXT: a node gate cannot run the string). The coarse mean check against the answer key was 0.05 and is 0.006: the ball alone moves the mean by 0.0123 (0.5748 with it, 0.5871 without), the page's own gap to the key was 0.0006 at size 32.
//     - ONE WAS A BLIND SPOT IN THE MEASUREMENT, NOT IN THE ROWS: with the luminance pass's `run` replaced by a no-op the gate stayed green, because the CPU frame's earlier write into the SAME buffer leaves a correct luminance there for the
//       accuracy check to find. measureWholeAccuracy now fills the luminance buffer with the sentinel (handle.poisonLuma) before the GPU frame, so only that frame's own luminance passes can make its picture right.
//       The module was changed AFTER the SwiftShader read for it (register 17.2 says so); the mutant is now red in the real-browser row.
//     - ONE WAS DEAD CODE: the cleanup in the pipeline build destroyed the buffers made so far, and none exists yet at that point (the gate already asserted `no buffer made`). It was removed.
//     - SIX WERE NOT MUTANTS OF BEHAVIOUR: A12 (the two arguments of errorStats swapped: it takes the absolute difference), Q14 (the routes' bound read from the median's constant: both are 0.001, as registered), S10 (the canvas of an
//       offscreen device set to 0 by 0), S26 (the first pose of the gather's uniform: setPose writes the real one before any frame), S47 (`let h = null` against undefined: the cleanup is guarded by `if (h)`) and my own S16 (a mutant that
//       added a key the scene does not have; remade as one that empties `balls`, which the real-browser row kills).
//   ROUND 2, over the final files (the gather module md5 941af258, the timing module 4669e9b4, the command 584159c6; the gate was b85ef254 for the 143 + 247 + 156 = 546 runs and f7fe6de1 for the last six, which differs from it by a wider
//   pattern for the listener's guard and one more conjunct (the clear colour's line) in the text row of the page's script): 143 of 143 mutants of the gather killed BY NAME; 245 of 247 of the timing module (the two survivors are A12 and Q14 above); 153 of 156 of the command (the three are S10, S26 and S47 above;
//   S11, S28 and S29 were red after the text row was widened to the listener's guard and to the clear colour's line). 541 killed, 5 survived, all five unobservable as described. Every file was restored and its md5 equal after each part.
//   S29 (the clear colour's alpha 0) is behaviourally invisible (the luminance pass reads red, green and blue): it is red only through the text row. S28 (the sky over 256 instead of 255) is a 0.4 percent error the mean check cannot see; the text row names it.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as TW from "../../brain/flyGatherTwoPass.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyWholeFrame.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
// A gate that ends without reaching its summary must not read as a pass: the summary is the last thing printed, and an exit before it is a red row of its own.
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// The files under test are imported AFTER the guard above is in place (a static import is evaluated first).
const X = await import("./flyWholeFrame.mjs");
const PG = await import("../../brain/flyPageGather.mjs");
const W = await import("../../brain/flyWholeFrameTiming.mjs");
const C = await import("../../brain/flyCaptureTiming.mjs");
const XC = await import("./flyCaptureCost.mjs");
const TP = await import("./flyGatherTwoPass.mjs");
const B = await import("./flyGatherBench.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyWholeFrame-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyWholeFrame-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
const yieldOnce = () => Promise.resolve();
const tick = () => new Promise((r) => setTimeout(r, 0));
/** The double just above x, and just below it: the edges of a threshold are exact doubles, not decimals. */
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);
/** An edge row: `verdict(F)` must equal `pred(F)` at F0 and at the doubles on either side, AND the predicate must change somewhere among the three (so the row really sits on the edge). */
const onEdge = (F0, verdict, pred) => { const xs = [nextDown(F0), F0, nextUp(F0)], ps = xs.map(pred); return xs.every((x, k) => verdict(x) === ps[k]) && ps.some((p) => p) && ps.some((p) => !p); };
/** The answer key's mean eye value: the scene's luminance along each axis (world frame) by flyEngineView.lumaAlong, averaged. What the page's picture is read against, so that two routes that agree about an empty or wrong picture do not pass. */
const keyMeanEye = (scene, P, axes) => { let t = 0; const m = axes.length / 3; for (let k = 0; k < m; k++) t += V.lumaAlong(scene, P.eye, V.toWorld(P, [axes[3 * k], axes[3 * k + 1], axes[3 * k + 2]])); return t / m; };
const U = { MAP_READ: 1, MAP_WRITE: 2, COPY_SRC: 4, COPY_DST: 8, UNIFORM: 64, STORAGE: 128 }, M = { READ: 1, WRITE: 2 };   // the WebGPU spec's values

// ============================================================================================================================================
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
{
    ok("the sentinel is -999999, exact in f32, and the pose uniform is 80 bytes (20 f32)", PG.PAGE_SENTINEL === -999999 && Math.fround(PG.PAGE_SENTINEL) === PG.PAGE_SENTINEL && PG.POSE_BYTES === 80 && G.GATHER_UNIFORM_FLOATS === 20);
    ok("the defaults are register 16's, 256, 20 and 3, the same object; the thresholds are frozen and are register 17's, each exactly", W.WHOLE_DEFAULTS === C.CAPTURE_DEFAULTS && Object.isFrozen(W.WHOLE_THRESHOLDS) && eq(W.WHOLE_THRESHOLDS, { medianPct: 0.001, maxPct: 0.1, routesPct: 0.001, closureTol: 0.15, gatherMs: 2.5, frameMs: 16.7, frameFastMs: 6.5, estimateTol: 0.25, gpuOverCpu: 0.35, cpuLoMs: 12, cpuHiMs: 40 }));
    ok("W1's accuracy bounds are 14's own, unchanged (the two-pass tool's THRESHOLDS)", W.WHOLE_THRESHOLDS.medianPct === TP.THRESHOLDS.medianPct && W.WHOLE_THRESHOLDS.maxPct === TP.THRESHOLDS.maxPct);
    ok("the estimate's gather is 1.30 and is the sum of 15.3's dispatch, read and unpack that register 16 prints (0.61 + 0.35 + 0.34)", W.ESTIMATE_GATHER_MS === 1.30 && Math.abs(C.GATHER_REF.dispatchAloneMs + C.GATHER_REF.readMs + C.GATHER_REF.unpackMs - W.ESTIMATE_GATHER_MS) < 1e-9);
    ok("the command takes register 16's command's options and parser (the same spec object, readOptions and describeAdapter), under its own name", X.WHOLE_SPEC === XC.COST_SPEC && X.readOptions === XC.readOptions && X.describeAdapter === XC.describeAdapter && eq(X.WHOLE_SPEC.values, { "--size": "number", "--reps": "number", "--warmup": "number", "--out": "path" }) && eq(X.WHOLE_SPEC.flags, ["--json", "--hardware"]));
    ok("the page's script is the source of an async function of one argument", holds(() => { const fn = new Function("return (" + X.PAGE_SCRIPT + ")")(); return typeof fn === "function" && fn.constructor.name === "AsyncFunction" && fn.length === 1; }));
    {
        const paths = [...X.PAGE_SCRIPT.matchAll(/import\("(\/[^"]+)"\)/g)].map((m) => m[1]);
        ok("every module the page imports is a file of the engine tree it is served (seven of them, named from the engine's root)", paths.length === 7 && paths.every((p) => fs.existsSync(path.join(ENG, p))) && paths.includes("/brain/flyPageGather.mjs") && paths.includes("/brain/flyWholeFrameTiming.mjs") && paths.includes("/brain/flyLumaPass.mjs"), paths.join(" "));
    }
    ok("the page's script wires the gather to the luminance pass's own buffer (`lumaBuffer: pass.buffer`), the pose, the bench axes it was handed and the CPU twin", /lumaBuffer: pass\.buffer/.test(X.PAGE_SCRIPT) && /V\.makePose\(\{ forward: a\.pose\.forward, rollDeg: a\.pose\.rollDeg \}\)/.test(X.PAGE_SCRIPT) && /Float64Array\.from\(a\.axes\)/.test(X.PAGE_SCRIPT) && /gatherCpu: G\.gatherCpu/.test(X.PAGE_SCRIPT) && /W\.runWhole\(h, \{ size: a\.size, reps: a\.reps, warmup: a\.warmup \}\)/.test(X.PAGE_SCRIPT));
    ok("the page's script, read as TEXT (a node gate cannot run it; the real run in section 8 shows only that a picture came back): the device is the engine's own, webgpu and offscreen; its uncaptured errors are collected, each cut to 300 characters; the target is a render texture of the cube's size; the clear colour is the field's sky, each channel over 255, opaque (the same line flyEngineView.captureField has); and the handle and the device are destroyed in a `finally` before the report and the errors are returned", /requestDevice\(cv, \{ backend: "webgpu", offscreen: true \}\)/.test(X.PAGE_SCRIPT) && /if \(dev\.gpu && dev\.gpu\.addEventListener\) dev\.gpu\.addEventListener\("uncapturederror", \(e\) => errs\.push\(String\(e\.error && e\.error\.message\)\.slice\(0, 300\)\)\)/.test(X.PAGE_SCRIPT) && /dev\.texture\(\{ render: true, width: a\.size, height: a\.size \}\)/.test(X.PAGE_SCRIPT) && /const bg = \[V\.FIELD\.sky\[0\] \/ 255, V\.FIELD\.sky\[1\] \/ 255, V\.FIELD\.sky\[2\] \/ 255, 1\];/.test(X.PAGE_SCRIPT) && /finally \{ try \{ if \(h\) h\.destroy\(\); \} catch \(e\) \{\} try \{ dev\.destroy\(\); \} catch \(e\) \{\} \}/.test(X.PAGE_SCRIPT) && /return \{ r, errs \};/.test(X.PAGE_SCRIPT));
    const wa = X.wholeArgs({ size: 64, reps: 5, warmup: 2, axes: [1, 0, 0] }), sc = XC.costScene();
    ok("wholeArgs: the scene of register 16's command, the pose P1 (forward and roll, as COPIES of the constant), the axes handed in, and the options", eq(wa.scene, sc.scene) && eq(wa.pose, { forward: [0.5, 0.2, -0.84], rollDeg: 25 }) && wa.pose.forward !== XC.COST_SCENE.forward && eq(wa.axes, [1, 0, 0]) && wa.size === 64 && wa.reps === 5 && wa.warmup === 2 && eq(Object.keys(wa).sort(), ["axes", "pose", "reps", "scene", "size", "warmup"]));
    ok("the pose in the page's arguments rebuilds the eye the scene's ball was placed from (makePose of that forward and roll has the same eye as costScene's)", eq(V.makePose({ forward: wa.pose.forward, rollDeg: wa.pose.rollDeg }).eye, sc.eye));
}

// ============================================================================================================================================
sec("2. THE GATHER IN THE PAGE, against scripted device objects");
// the settings are small so the tables are small: an 8 x 4 panorama of 2 x 2 sub-samples
const SET = { width: 8, height: 4, ss: 2 }, POSE0 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), POSE1 = V.makePose({ forward: [1, 0, 0], rollDeg: 0 });
const AX3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SZ = 4, LUMA_BYTES = 4 * 6 * SZ * SZ;
const mkGpu = ({ compile = {}, pops = [], words = null, outWords = 12 } = {}) => {
    const log = [], bufs = [], mods = [], pipes = [], binds = [], encs = [], writes = [], subs = [];
    let popAt = 0;
    const gpu = {
        log, bufs, mods, pipes, binds, encs, writes, subs,
        pushErrorScope(t) { log.push("push:" + t); },
        async popErrorScope() { log.push("pop"); await yieldOnce(); return pops[popAt++] || null; },
        createShaderModule({ code }) { const m = { code, id: mods.length, async getCompilationInfo() { await yieldOnce(); return { messages: [{ type: "warning", lineNum: 1, linePos: 1, message: "just a warning" }, ...(compile[m.id] ? [].concat(compile[m.id]).map((message, i) => ({ type: "error", lineNum: 3 + i, linePos: 4, message })) : [])] }; } }; mods.push(m); log.push("module:" + m.id); return m; },
        async createComputePipelineAsync(d) { await yieldOnce(); const p = { desc: d, id: pipes.length, getBindGroupLayout: (i) => ({ pipe: p.id, group: i }) }; pipes.push(p); log.push("pipeline:" + p.id); return p; },
        createBuffer({ size, usage }) {
            const b = { size, usage, id: bufs.length, destroyed: 0, throws: false, destroy() { b.destroyed++; if (b.throws) throw new Error("gone"); }, async mapAsync(mode) { log.push(`map:${b.id}:${mode}`); await tick(); }, getMappedRange() { return (b.mem = b.mem || (words ? Float32Array.from(words) : new Float32Array(outWords).fill(7)).buffer); }, unmap() { log.push("unmap:" + b.id); } };
            bufs.push(b); log.push("buffer:" + b.id); return b;
        },
        createBindGroup(d) { binds.push(d); log.push("bind:" + (binds.length - 1)); return { id: binds.length - 1 }; },
        createCommandEncoder() { const e = { ops: [], beginComputePass() { const p = { cmds: [], setPipeline(x) { p.cmds.push(["pipe", x.id]); }, setBindGroup(i, g) { p.cmds.push(["bind", i, g.id]); }, dispatchWorkgroups(...a) { p.cmds.push(["dispatch", ...a]); }, end() { e.ops.push({ pass: p.cmds }); } }; return p; }, copyBufferToBuffer(...a) { e.ops.push({ copy: a.map((v) => (v && v.id !== undefined ? "b" + v.id : v)) }); }, finish() { return { enc: e }; } }; encs.push(e); return e; },
        queue: { writeBuffer(b, off, d) { writes.push({ b: b.id, off, d: Array.from(d) }); log.push(`write:${b.id}`); }, submit(cbs) { subs.push(cbs); log.push("submit"); }, async onSubmittedWorkDone() { log.push("wait"); await tick(); } },
    };
    return gpu;
};
const mkLuma = (size = LUMA_BYTES) => ({ id: "LUMA", size, destroyed: 0, destroy() { this.destroyed++; } });
const build = (gpu, o = {}) => PG.createPageGather({ gpu, lumaBuffer: mkLuma(), size: SZ, axes: AX3, P: POSE0, settings: SET, U, M, ...o });
{
    const g0 = mkGpu();
    ok("refused: no device, a device that is not one, a size that is not a whole number of at least 2 (checked BEFORE the luminance buffer: a bad size must say so), a luminance buffer that is missing or one byte short, axes that are none or not a multiple of 3, a pose without f, l or u, no usage constants", await (async () => {
        const R = async (o, re) => rejectsWith(() => build(g0, o), re);
        return await R({ gpu: null }, /createPageGather: gpu is not a GPUDevice/) && await R({ gpu: {} }, /gpu is not a GPUDevice/)
            && await R({ size: 1 }, /size 1 -- a whole number, at least 2/) && await R({ size: 2.5 }, /size 2\.5/) && await R({ size: "x" }, /size x/)
            && await R({ lumaBuffer: null }, /lumaBuffer must hold 6 x 4 x 4 f32 words \(384 bytes\)/) && await R({ lumaBuffer: mkLuma(LUMA_BYTES - 1) }, /lumaBuffer must hold/)
            && await R({ axes: [] }, /axes need a flat list of 3 numbers each, at least one axis \(0 numbers\)/) && await R({ axes: [1, 0, 0, 0] }, /\(4 numbers\)/) && await R({ axes: undefined }, /\(none numbers\)/)
            && await R({ P: { f: 1, l: 2 } }, /P needs f, l and u/) && await R({ P: { l: 1, u: 2 } }, /P needs f, l and u/) && await R({ P: { f: 1, u: 2 } }, /P needs f, l and u/) && await R({ P: null }, /P needs f, l and u/) && await R({ U: null }, /GPUBufferUsage and GPUMapMode are needed/) && await R({ M: null }, /GPUBufferUsage and GPUMapMode are needed/);
    })() && g0.log.length === 0);
    ok("a luminance buffer of exactly the right size is accepted (and a larger one), and the refusal of the settings is the table kernel's (a cone wider than the series' limit)", await (async () => { const g = mkGpu(); await build(g, { lumaBuffer: mkLuma(LUMA_BYTES) }); await build(mkGpu(), { lumaBuffer: mkLuma(LUMA_BYTES + 4) }); return await rejectsWith(() => build(mkGpu(), { settings: { ...SET, cutFwhm: 100, fwhmDeg: 1 } }), /cone of 100 degrees/); })());
    ok("more axes than one workgroup each can carry (65536) are refused BEFORE anything is created (no module, no buffer)", await (async () => { const g = mkGpu(); const r = await rejectsWith(() => build(g, { axes: new Float64Array(3 * 65536) }), /65536 axes -- at most 65535/); return r && g.mods.length === 0 && g.bufs.length === 0; })());
    ok("the smallest cube is accepted: a size of 2, with a luminance buffer of exactly 6 x 2 x 2 f32 words (96 bytes)", await (async () => { const g = mkGpu(); const p2 = await build(g, { size: 2, lumaBuffer: mkLuma(96) }); return p2.n === 3 && g.bufs.length === 8; })());
    ok("a single axis: its 12 bytes live in a buffer of 16 (no buffer is smaller than 16 bytes), the 12 bytes are what is written, and the output is 6 words (3 and 3 spare)", await (async () => { const g = mkGpu(); const p1 = await build(g, { axes: [0, 0, 1] }); return p1.n === 1 && p1.outWords === 6 && g.bufs[1].size === 16 && g.writes[1].b === 1 && eq(g.writes[1].d, [0, 0, 1]) && g.bufs[2].size === 16 && g.bufs[3].size === 24; })());
}
{
    const g = mkGpu(), luma = mkLuma(), clock = [10, 14, 20]; let ci = 0;
    const pg = await build(g, { lumaBuffer: luma, now: () => { g.log.push("clock"); return clock[ci++]; } });
    const s = TW.twoPassSettings(SET), n = 3;
    ok("two shader modules are made, pass 1's text then the parallel gather's text, each compiled and each in its own error scope; two pipelines follow, `auto` layout, entry point `main`, each on its own module", g.mods.length === 2 && g.mods[0].code === TW.PANO_WGSL && g.mods[1].code === TW.gather2Code("parallel") && g.pipes.length === 2 && g.pipes.every((p, k) => p.desc.layout === "auto" && p.desc.compute.entryPoint === "main" && p.desc.compute.module === g.mods[k]));
    ok("the error scopes are balanced and in order: push, module, (compile info), pipeline, pop for each of the two; then one push and one pop around the bind groups", eq(g.log.filter((l) => /^(push|pop|module|pipeline)/.test(l)), ["push:validation", "module:0", "pipeline:0", "pop", "push:validation", "module:1", "pipeline:1", "pop", "push:validation", "pop"]), g.log.filter((l) => /^(push|pop|module|pipeline)/.test(l)).join());
    const want = [[G.packTables(s).byteLength, U.STORAGE | U.COPY_DST], [4 * 9, U.STORAGE | U.COPY_DST], [4 * 4 * n, U.STORAGE | U.COPY_DST], [4 * (3 * n + 3), U.STORAGE | U.COPY_SRC | U.COPY_DST], [4 * (3 * n + 3), U.COPY_DST | U.MAP_READ], [4 * 8 * 4, U.STORAGE | U.COPY_SRC | U.COPY_DST], [4 * 8 * 4, U.COPY_DST | U.MAP_READ], [80, U.UNIFORM | U.COPY_DST]];
    ok("eight buffers, in this order, of these sizes and usages: the tables, the axes, each axis's four loop bounds, the output (3 words an axis and 3 spare), its staging copy, the panorama, its staging copy, the 80-byte uniform; the luminance buffer is NOT one of them", g.bufs.length === 8 && want.every(([sz, us], k) => g.bufs[k].size === sz && g.bufs[k].usage === us), g.bufs.map((b) => b.size + "/" + b.usage).join(" "));
    const w = g.writes;
    ok("the inputs are uploaded once and exactly: the tables (G.packTables), the axes (as f32), the loop bounds (G.packRanges), the output filled with the sentinel (3n + 3 words), the uniform (T.packUniformTwoPass of { size } and the first pose)", w.length === 5 && w[0].b === 0 && eq(w[0].d, Array.from(G.packTables(s))) && w[1].b === 1 && eq(w[1].d, AX3) && w[2].b === 2 && eq(w[2].d, Array.from(G.packRanges(AX3, s))) && w[3].b === 3 && w[3].d.length === 12 && w[3].d.every((v) => v === PG.PAGE_SENTINEL) && w[4].b === 7 && eq(w[4].d, Array.from(Float32Array.from(TW.packUniformTwoPass({ size: SZ }, POSE0, n, s)))) && w.every((x) => x.off === 0));
    const [bp, bg] = g.binds;
    ok("pass 1's bind group: the panorama at 0, the uniform at 1, THE LUMINANCE BUFFER HANDED IN (the very object) at 3, the tables at 5, on pipeline 0's layout 0", bp.layout.pipe === 0 && eq(bp.entries.map((e) => e.binding), [0, 1, 3, 5]) && bp.entries[0].resource.buffer === g.bufs[5] && bp.entries[1].resource.buffer === g.bufs[7] && bp.entries[2].resource.buffer === luma && bp.entries[3].resource.buffer === g.bufs[0]);
    ok("pass 2's bind group: the output at 0, the uniform at 1, the axes at 2, the loop bounds at 4, the tables at 5, the panorama at 6, on pipeline 1's layout 0", bg.layout.pipe === 1 && eq(bg.entries.map((e) => e.binding), [0, 1, 2, 4, 5, 6]) && [3, 7, 1, 2, 0, 5].every((id, k) => bg.entries[k].resource.buffer === g.bufs[id]));
    ok("the clock is read three times (before the pipelines, after them, after the uploads): buildMs and uploadMs are the differences (4 and 6)", pg.buildMs === 4 && pg.uploadMs === 6 && ci === 3);
    ok("the uploads are timed to their COMPLETION: the device's wait comes before the third clock read (clock, clock, wait, clock)", eq(g.log.filter((l) => l === "wait" || l === "clock"), ["clock", "clock", "wait", "clock"]));
    ok("with no clock handed in the default is a real one: both build times are finite and above zero", await (async () => { const d = await build(mkGpu()); return Number.isFinite(d.buildMs) && Number.isFinite(d.uploadMs) && d.buildMs > 0 && d.uploadMs > 0; })());
    ok("the numbers it reports: n, the words of the output (3n + 3), the words of the panorama (W x H), and the settings are the table kernel's", pg.n === 3 && pg.outWords === 12 && pg.panoWords === 32 && eq(pg.settings, s));
    // 2026-12-14 (register 20, stage 2j): the object gained ring, submit, collect and pending (a pipelined read-back, gated in tools/ship/flyPipeline-selfcheck.mjs); frame() is unchanged
    ok("the object's contract: n, outWords, panoWords, settings, buildMs, uploadMs, setPose, resetOut, frame, unpack, readPano, destroy, and (2j) ring, submit, collect, pending, and (2q, register 26) encodeParts, and (2t, register 29) setHear, asks", eq(Object.keys(pg).sort(), ["asks", "buildMs", "collect", "destroy", "encodeParts", "frame", "n", "outWords", "panoWords", "pending", "readPano", "resetOut", "ring", "setHear", "setPose", "settings", "submit", "unpack", "uploadMs"]));
    // one frame
    g.log.length = 0; g.subs.length = 0;
    const raw = await pg.frame();
    const enc = g.encs[0];
    ok("the first frame: one error scope around the encode and the submit, then one command buffer holding pass 1, then pass 2, then the copy of the output into its staging buffer, submitted ONCE", eq(g.log.slice(0, 3), ["push:validation", "submit", "pop"]) && g.subs.length === 1 && g.subs[0].length === 1 && g.subs[0][0].enc === enc && enc.ops.length === 3, g.log.join());
    ok("pass 1 is pipeline 0 on bind group 0 with (ceil(W / 64), H, 1) = (1, 4, 1) workgroups; pass 2 is pipeline 1 on bind group 1 with (n, 1, 1) = (3, 1, 1); the copy is the output (buffer 3) to its staging buffer (4), 12 words, from 0 to 0", eq(enc.ops[0], { pass: [["pipe", 0], ["bind", 0, 0], ["dispatch", 1, 4, 1]] }) && eq(enc.ops[1], { pass: [["pipe", 1], ["bind", 0, 1], ["dispatch", 3, 1, 1]] }) && eq(enc.ops[2], { copy: ["b3", 0, "b4", 0, 48] }), JSON.stringify(enc.ops));
    ok("the staging buffer is mapped for READ and awaited, then unmapped, and the words come back as a Float32Array of 12 (the fake's 7s)", g.log.includes("map:4:1") && g.log.indexOf("map:4:1") < g.log.indexOf("unmap:4") && raw instanceof Float32Array && raw.length === 12 && Array.from(raw).every((v) => v === 7));
    g.log.length = 0; await pg.frame();
    ok("the second frame has NO error scope (only the first is checked) and the same three operations", !g.log.some((l) => /^(push|pop)/.test(l)) && g.encs[1].ops.length === 3 && g.subs.length === 2);
    const g2 = mkGpu({ words: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }), pg2 = await build(g2);
    const r1 = await pg2.frame(); r1[0] = 99; const r2 = await pg2.frame();
    ok("the words are a COPY: changing the array a frame returned changes nothing in the next frame's", r1[0] === 99 && r2[0] === 1 && r2[11] === 12);
    // the pose and the sentinel
    g2.writes.length = 0; pg2.setPose(POSE1);
    ok("setPose writes the 80-byte uniform at offset 0 of the uniform buffer (7) with the new pose's numbers", g2.writes.length === 1 && g2.writes[0].b === 7 && g2.writes[0].off === 0 && g2.writes[0].d.length === 20 && eq(g2.writes[0].d, Array.from(Float32Array.from(TW.packUniformTwoPass({ size: SZ }, POSE1, 3, TW.twoPassSettings(SET))))) && !eq(g2.writes[0].d, Array.from(Float32Array.from(TW.packUniformTwoPass({ size: SZ }, POSE0, 3, TW.twoPassSettings(SET))))));
    ok("setPose refuses a pose without f, l or u (each missing in turn, a lone f, and none at all), naming itself, and writes nothing", (() => { g2.writes.length = 0; const bad = [{ f: POSE1.f, l: POSE1.l }, { f: POSE1.f, u: POSE1.u }, { l: POSE1.l, u: POSE1.u }, { f: [1, 0, 0] }, null]; return bad.every((p) => { let m = ""; try { pg2.setPose(p); } catch (e) { m = e.message; } return /^setPose: P needs f, l and u/.test(m); }) && g2.writes.length === 0; })());
    g2.writes.length = 0; pg2.resetOut();
    ok("resetOut writes the sentinel into every one of the 12 output words (buffer 3) and nothing else", g2.writes.length === 1 && g2.writes[0].b === 3 && g2.writes[0].d.length === 12 && g2.writes[0].d.every((v) => v === -999999));
    const u = pg2.unpack(Float32Array.from([0.5, 10, 2, 0.25, 20, 4, 0.125, 30, 6, 1, 2, 3]));
    ok("unpack is flyGatherWgsl.unpackGather: values, pixel counts, weights, and the 3 spare words as `pad`", eq(Array.from(u.values), [0.5, 0.25, 0.125]) && eq(Array.from(u.pixels), [10, 20, 30]) && eq(Array.from(u.weight), [2, 4, 6]) && eq(u.pad, [1, 2, 3]));
    // the panorama read-back
    g2.log.length = 0; g2.subs.length = 0;
    const pano = await pg2.readPano();
    ok("readPano: copies the panorama (buffer 5) to its staging buffer (6), 128 bytes, submits once, maps it for READ, and returns the 32 words as a copy", g2.encs[g2.encs.length - 1].ops.length === 1 && eq(g2.encs[g2.encs.length - 1].ops[0], { copy: ["b5", 0, "b6", 0, 128] }) && g2.subs.length === 1 && g2.log.includes("map:6:1") && pano instanceof Float32Array && pano.length === 12 /* the fake returns its 12 words */ && g2.log.includes("unmap:6") && g2.log.indexOf("map:6:1") < g2.log.indexOf("unmap:6"));
    // destroy
    const lumaD = mkLuma(); const g3 = mkGpu(), pg3 = await build(g3, { lumaBuffer: lumaD }); g3.bufs[2].throws = true; pg3.destroy();
    ok("destroy destroys each of the eight buffers once, a buffer that throws does not stop the rest, and the luminance buffer (the luminance pass's) is left alone", g3.bufs.every((b) => b.destroyed === 1) && lumaD.destroyed === 0);
}
{
    // failures
    const g = mkGpu({ compile: { 0: "unexpected token" } });
    ok("a shader that does not compile in pass 1: thrown as `the WGSL did not compile (pano): 3:4 <message>` with the warnings left out, the error scope popped, no pipeline made and no buffer made", await (async () => { let m = ""; try { await build(g); } catch (e) { m = e.message; } return /^createPageGather: the WGSL did not compile \(pano\): 3:4 unexpected token$/.test(m) && g.log.filter((l) => l === "pop").length === 1 && g.pipes.length === 0 && g.bufs.length === 0; })());
    const g7 = mkGpu({ compile: { 1: ["type mismatch", "unknown name"] } });
    ok("two compile errors are both reported, each with its own line and column, joined by a semicolon and a space", await (async () => { let m = ""; try { await build(g7); } catch (e) { m = e.message; } return /did not compile \(gather\): 3:4 type mismatch; 4:4 unknown name$/.test(m); })());
    const g8 = mkGpu({ pops: ["a bare string"] });
    ok("a device error that is a bare string (no message property) is reported as that string", await (async () => { let m = ""; try { await build(g8); } catch (e) { m = e.message; } return /^createPageGather: the device rejected the pano pipeline: a bare string$/.test(m); })());
    const g1 = mkGpu({ compile: { 1: "type mismatch" } });
    ok("a shader that does not compile in pass 2 names `gather`; pass 1's pipeline was made, and nothing is uploaded", await (async () => { let m = ""; try { await build(g1); } catch (e) { m = e.message; } return /did not compile \(gather\): 3:4 type mismatch/.test(m) && g1.pipes.length === 1 && g1.bufs.length === 0; })());
    const g2 = mkGpu({ pops: [{ message: "bad layout" }] });
    ok("a pipeline the device rejects (pass 1's scope pops an error): thrown with the device's own words and the pipeline named, nothing uploaded", await (async () => { let m = ""; try { await build(g2); } catch (e) { m = e.message; } return /^createPageGather: the device rejected the pano pipeline: bad layout$/.test(m) && g2.pipes.length === 1 && g2.bufs.length === 0; })());
    const g3 = mkGpu({ pops: [null, { message: "bad entry" }] });
    ok("pass 2's pipeline rejected: the gather pipeline is named", await (async () => { let m = ""; try { await build(g3); } catch (e) { m = e.message; } return /rejected the gather pipeline: bad entry/.test(m); })());
    const g4 = mkGpu({ pops: [null, null, { message: "bad bind group" }] });
    ok("a bind group the device rejects: thrown with the device's words, and every buffer already made is destroyed (nothing is left behind)", await (async () => { let m = ""; try { await build(g4); } catch (e) { m = e.message; } return /^createPageGather: the device rejected a bind group: bad bind group$/.test(m) && g4.bufs.length === 8 && g4.bufs.every((b) => b.destroyed === 1); })());
    const g5 = mkGpu({ pops: [null, null, null, { message: "frame rejected" }] }), pg5 = await build(g5);
    ok("a first frame the device rejects is thrown (`an empty read-back is not a measurement`), with the device's words; the device is not asked to map", await (async () => { let m = ""; g5.log.length = 0; try { await pg5.frame(); } catch (e) { m = e.message; } return /^the device REJECTED the first frame -- an empty read-back is not a measurement: frame rejected$/.test(m) && !g5.log.some((l) => l.startsWith("map:")); })());
    const longMsg = "z".repeat(900), g6 = mkGpu({ pops: [{ message: longMsg }] });
    ok("a device message is cut to 300 characters", await (async () => { let m = ""; try { await build(g6); } catch (e) { m = e.message; } return m.endsWith("z".repeat(300)) && !m.endsWith("z".repeat(301)); })());
}

// ============================================================================================================================================
sec("3. THE GATHER IN THE PAGE, on node-webgpu with real compute");
let OD = null;
{
    OD = await B.openDevice({});
    if (OD.skipped) say("no node-webgpu device on this machine (" + OD.reason + "): this section is skipped; every other section ran");
    else {
        const { dev, U: NU, M: NM } = OD, N = 64, cube = B.noiseCube(N), axes = B.benchAxes(), n = axes.length / 3, S = { width: 256, height: 128, ss: 2 };
        const lumaBuf = dev.createBuffer({ size: 4 * 6 * N * N, usage: NU.STORAGE | NU.COPY_DST });
        dev.queue.writeBuffer(lumaBuf, 0, G.packLuma(cube));
        const pg = await PG.createPageGather({ gpu: dev, lumaBuffer: lumaBuf, size: N, axes, P: POSE0, settings: S, U: NU, M: NM });
        const raw = await pg.frame(), got = pg.unpack(raw), cpu = G.gatherCpu(cube, POSE0, axes, S), acc = W.bodyAccuracy(got, cpu);
        ok(`the eye values against the CPU twin (the cube's noise, ${n} axes, a 256 x 128 panorama): median <= 0.001 and max <= 0.1 percent of full scale over the body (14's bounds), the pixel counts equal in at least 95 percent of axes and never 3 apart`, acc.median <= 0.001 && acc.max <= 0.1 && acc.same >= 0.95 && acc.dMax < 3, `median ${acc.median.toExponential(2)}, max ${acc.max.toExponential(2)}, equal ${(100 * acc.same).toFixed(1)} percent`);
        ok("the straight-ahead axis (the last one, y exactly +0) agrees with the CPU twin to 0.1 percent: the table kernel has no signed-zero fault", acc.ahead.diffPct <= 0.1 && acc.ahead.gpuPixels === acc.ahead.cpuPixels, `${acc.ahead.diffPct.toExponential(2)} percent, ${acc.ahead.gpuPixels} pixels against ${acc.ahead.cpuPixels}`);
        const pd = TW.panoDifference(await pg.readPano(), TW.panoramaCpu(cube, POSE0, S).data, TP.THRESHOLDS.panoOverAbs);
        ok("pass 1's panorama against panoramaFromCube: at most 0.05 percent of the pixels differ by more than 1e-5 and none by more than 0.26 (14's T1 bounds)", pd.n === 256 * 128 && pd.overFrac <= TP.THRESHOLDS.panoOverFrac && pd.maxDiff <= TP.THRESHOLDS.panoMaxAbs, `${pd.over} pixels over, the largest ${pd.maxDiff.toExponential(2)}`);
        ok("the output has 3n + 3 words, every one of the 3n differs from the sentinel, the pixel counts are positive, and the 3 spare words are untouched (no thread wrote past its end)", raw.length === 3 * n + 3 && Array.from(raw.slice(0, 3 * n)).every((v) => v !== PG.PAGE_SENTINEL) && Array.from(got.pixels).every((p) => p > 0) && Array.from(raw.slice(3 * n)).every((v) => v === PG.PAGE_SENTINEL) && eq(got.pad, [PG.PAGE_SENTINEL, PG.PAGE_SENTINEL, PG.PAGE_SENTINEL]));
        const raw2 = await pg.frame();
        ok("a second frame, nothing changed, is bit-identical to the first in every word", same(raw, raw2));
        pg.resetOut(); const raw3 = await pg.frame();
        ok("resetOut and then a frame gives the same words again (the sentinel is overwritten by the kernel, not left)", same(raw, raw3));
        pg.setPose(POSE1); const rawP = await pg.frame(), accP = W.bodyAccuracy(pg.unpack(rawP), G.gatherCpu(cube, POSE1, axes, S));
        ok("setPose to another pose: the answer changes (in at least 10 percent of the axes) and agrees with the CPU twin at that pose to the same bounds", (() => { let d = 0; for (let k = 0; k < n; k++) if (Math.abs(rawP[3 * k] - raw[3 * k]) > 1e-4) d++; return d >= 0.1 * n; })() && accP.median <= 0.001 && accP.max <= 0.1, `median ${accP.median.toExponential(2)}, max ${accP.max.toExponential(2)}`);
        pg.setPose(POSE0); const rawB = await pg.frame();
        ok("setPose back to the first pose reproduces the first frame bit for bit", same(raw, rawB));
        const cube2 = { ...cube, faces: [...cube.faces].reverse() };
        dev.queue.writeBuffer(lumaBuf, 0, G.packLuma(cube2)); const rawL = await pg.frame(), accL = W.bodyAccuracy(pg.unpack(rawL), G.gatherCpu(cube2, POSE0, axes, S));
        ok("the gather reads the buffer it was handed, not a copy of it: after the luminance buffer is rewritten (the faces in the other order) the answer is the CPU twin's for the new cube, and differs from the old one", accL.median <= 0.001 && accL.max <= 0.1 && !same(rawL, raw), `median ${accL.median.toExponential(2)}, max ${accL.max.toExponential(2)}`);
        const one = await PG.createPageGather({ gpu: dev, lumaBuffer: lumaBuf, size: N, axes: [1, 0, 0], P: POSE0, settings: S, U: NU, M: NM }), r1 = await one.frame();
        dev.queue.writeBuffer(lumaBuf, 0, G.packLuma(cube));
        const r1b = await one.frame(), c1 = G.gatherCpu(cube, POSE0, [1, 0, 0], S);
        ok("a single axis (one workgroup) runs: 6 words, the first the cone average of the straight-ahead axis within 0.1 percent of the CPU twin's, the pixel count positive and the spare words untouched", r1b.length === 6 && Math.abs(r1b[0] - c1.values[0]) * 100 <= 0.1 && r1b[1] > 0 && r1b[3] === PG.PAGE_SENTINEL && r1b[4] === PG.PAGE_SENTINEL && r1b[5] === PG.PAGE_SENTINEL && r1.length === 6, `${r1b[0]} against ${c1.values[0]}`);
        one.destroy(); pg.destroy();
        ok("destroy twice does not throw", holds(() => { pg.destroy(); return true; }));
        lumaBuf.destroy();
    }
}

// ============================================================================================================================================
sec("4. THE LOOPS, against a fake handle whose clock moves by a known step in each awaited call");
// the steps are binary fractions, so every sum and median below is exact
const STEP = { render: 2.5, gpuRoute: 3, gather: 1.5, gpuFrame: 4.5, cpuFrame: 21 };
const S0 = PG.PAGE_SENTINEL;
const tri = (values, pixels = [10, 20, 30], weight = [1, 2, 3]) => ({ values: Float64Array.from(values), pixels: Int32Array.from(pixels), weight: Float64Array.from(weight) });
const rawOf = (t, spare = [S0, S0, S0]) => { const out = []; for (let k = 0; k < t.values.length; k++) out.push(t.values[k], t.pixels[k], t.weight[k]); return Float32Array.from([...out, ...spare]); };
const TWIN3 = tri([0, 0.5, 0.25]);
/** A handle whose every method advances a fake clock by a known step and logs itself; the accuracy methods are scripted by `acc` ({ gpu, cpu, twin } triples, or a raw override). */
const mkLoop = (steps = STEP, acc = {}) => {
    const log = [], c = { t: 0, reads: 0 }, gpuT = acc.gpu || tri([0, 0.5, 0.25]), cpuT = acc.cpu || tri([0, 0.5, 0.25]), twinT = acc.twin || TWIN3;
    const h = {
        n: 3, outWords: 12, settings: { width: 8, height: 4, ss: 2 }, buildMs: 1.5, uploadMs: 2.5,
        now() { c.reads++; return c.t; },
        async renderFaces() { log.push("render"); await yieldOnce(); c.t += steps.render; },
        async gpuRoute() { log.push("gpuRoute"); await yieldOnce(); c.t += steps.gpuRoute; },
        async gatherFrame() { log.push("gather"); await yieldOnce(); c.t += steps.gather; },
        async gpuFrame() { log.push("gpuFrame"); await yieldOnce(); c.t += steps.gpuFrame; },
        async cpuFrame() { log.push("cpuFrame"); await yieldOnce(); c.t += steps.cpuFrame; },
        resetOut() { log.push("resetOut"); },
        poisonLuma() { log.push("poisonLuma"); },
        async gpuFrameRaw() { log.push("gpuFrameRaw"); await yieldOnce(); return acc.gpuRaw || rawOf(gpuT); },
        unpack(raw) { return G.unpackGather(raw, 3); },
        async capture() { log.push("capture"); await yieldOnce(); return { tag: "CUBE" }; },
        twin(cube) { log.push("twin:" + cube.tag); return twinT; },
        async cpuFrameFromCube(cube) { log.push("cpuFrameFromCube:" + cube.tag); await yieldOnce(); return acc.cpuRaw || rawOf(cpuT); },
    };
    return { h, log, c };
};
for (const [name, fn, method, key, label, step] of [["timeGather", W.timeGather, "gatherFrame", "gather", "gather", STEP.gather], ["timeGpuFrame", W.timeGpuFrame, "gpuFrame", "gpuFrame", "gpuFrame", STEP.gpuFrame], ["timeCpuFrame", W.timeCpuFrame, "cpuFrame", "cpuFrame", "cpuFrame", STEP.cpuFrame]]) {
    const Lp = mkLoop(), r = await fn(Lp.h, { reps: 3, warmup: 2 });
    ok(`${name}: calls only ${method}, once a frame, 5 frames (2 warm-ups, 3 timed); the clock twice a frame; the median is its step (${step}) over the 3 timed frames`, Lp.log.length === 5 && Lp.log.every((l) => l === label) && Lp.c.reads === 10 && r.n === 3 && r.median === step && r.min === step && r.max === step);
    const D = mkLoop(); await fn(D.h);
    ok(`${name}: with no options 23 calls (3 warm-ups, 20 timed)`, D.log.length === 23);
    ok(`${name}: the call is awaited (a frame that yields before it acts is timed whole)`, await (async () => { const A = mkLoop({ ...STEP, [key]: 9 }); const rr = await fn(A.h, { reps: 2, warmup: 0 }); return rr.median === 9; })());
    const steps = [1, 5, 3]; let i = 0, U1 = mkLoop(); U1.h[method] = async () => { U1.log.push(label); await yieldOnce(); U1.c.t += steps[i++ % 3]; };
    const ru = await fn(U1.h, { reps: 3, warmup: 0 });
    ok(`${name}: an uneven frame (1, 5 and 3 ms) has median 3, min 1, max 5`, ru.median === 3 && ru.min === 1 && ru.max === 5 && ru.n === 3);
}
{
    const refusals = [[{ reps: 0 }, /reps/], [{ reps: 1.5 }, /reps/], [{ warmup: -1 }, /warmup/], [{ warmup: 0.5 }, /warmup/]];
    for (const [name, fn] of [["timeGather", W.timeGather], ["timeGpuFrame", W.timeGpuFrame], ["timeCpuFrame", W.timeCpuFrame], ["runWhole", W.runWhole]]) {
        ok(`${name}: refuses 0 or 1.5 reps and a negative or fractional warm-up, naming the function and the option, BEFORE it calls anything`, await (async () => { let allOk = true; for (const [o, re] of refusals) { const Lp = mkLoop(); allOk = allOk && await rejectsWith(() => fn(Lp.h, o), new RegExp("^" + name + ": .*" + re.source)) && Lp.log.length === 0 && Lp.c.reads === 0; } return allOk; })());
    }
    ok("no warm-up and one rep are allowed in each loop", await (async () => { const a = mkLoop(), b = mkLoop(), c = mkLoop(); const x = await W.timeGather(a.h, { reps: 1, warmup: 0 }), y = await W.timeGpuFrame(b.h, { reps: 1, warmup: 0 }), z = await W.timeCpuFrame(c.h, { reps: 1, warmup: 0 }); return x.n === 1 && y.n === 1 && z.n === 1 && a.log.length === 1 && b.log.length === 1 && c.log.length === 1; })());
    ok("the refusals name the bad VALUE and say what is wanted: `reps 1.5 -- a whole number, at least 1` and `warmup -1 -- a whole number, 0 or more`, behind the function's own name", await (async () => { for (const [name, fn] of [["timeGather", W.timeGather], ["timeGpuFrame", W.timeGpuFrame], ["timeCpuFrame", W.timeCpuFrame], ["runWhole", W.runWhole]]) { if (!(await rejectsWith(() => fn(mkLoop().h, { reps: 1.5 }), new RegExp("^" + name + ": reps 1\\.5 -- a whole number, at least 1$"))) || !(await rejectsWith(() => fn(mkLoop().h, { warmup: -1 }), new RegExp("^" + name + ": warmup -1 -- a whole number, 0 or more$")))) return false; } return true; })());
}
{
    const Lp = mkLoop(), r = await W.runWhole(Lp.h, { size: 64, reps: 2, warmup: 1 });
    const loops = ["render", "gpuRoute", "gather", "gpuFrame", "cpuFrame"].flatMap((l) => [l, l, l]);
    ok("runWhole: the five loops run in a fixed order (render, the GPU route, the gather, the GPU frame, the CPU frame), each 1 warm-up and 2 timed, and then the accuracy: reset, the luminance buffer filled with the sentinel, the GPU frame's raw words, a capture, the twin on THAT cube, the CPU frame from THAT cube", eq(Lp.log, [...loops, "resetOut", "poisonLuma", "gpuFrameRaw", "capture", "twin:CUBE", "cpuFrameFromCube:CUBE"]), Lp.log.join(" ").slice(0, 200));
    ok("runWhole: each loop's result is its own (render 2.5, the GPU route 3, the gather 1.5, the GPU frame 4.5, the CPU frame 21), n 2 each", r.render.median === 2.5 && r.gpuRoute.median === 3 && r.gather.median === 1.5 && r.gpuFrame.median === 4.5 && r.cpuFrame.median === 21 && [r.render, r.gpuRoute, r.gather, r.gpuFrame, r.cpuFrame].every((s) => s.n === 2));
    ok("runWhole carries the options, the handle's n, settings and build times (the pipelines 1.5 ms, the uploads 2.5), and the accuracy", r.size === 64 && r.reps === 2 && r.warmup === 1 && r.n === 3 && eq(r.settings, { width: 8, height: 4, ss: 2 }) && eq(r.build, { pipelinesMs: 1.5, uploadMs: 2.5 }) && typeof r.accuracy.routesMaxPct === "number");
    ok("the report is JSON-clean: no function, no typed array", eq(JSON.parse(JSON.stringify(r)), r));
    const D = mkLoop(), rd = await W.runWhole(D.h);
    ok("runWhole with no options: size 256, and each loop 23 calls (3 warm-ups, 20 timed)", rd.size === 256 && rd.reps === 20 && rd.warmup === 3 && ["render", "gpuRoute", "gather", "gpuFrame", "cpuFrame"].every((l) => D.log.filter((x) => x === l).length === 23));
}

// ============================================================================================================================================
sec("5. THE ACCURACY");
{
    const N = 12, cpuV = Array.from({ length: N }, (_, k) => (k + 1) / 20), gpuV = cpuV.map((v, k) => v + (((k * 7) % 5) - 2) * 0.0004), cpuP = Array.from({ length: N }, (_, k) => 100 + k), gpuP = cpuP.map((p, k) => p + (k % 4 === 0 ? k % 3 : 0)), wt = Array.from({ length: N }, (_, k) => 5 + k);
    gpuV[N - 1] = cpuV[N - 1] + 0.01;
    const a = tri(gpuV, gpuP, wt), b = tri(cpuV, cpuP, wt), mine = W.bodyAccuracy(a, b), theirs = B.accuracy(a, b);
    ok("bodyAccuracy is flyGatherBench.accuracy's arithmetic: the median, p95 and max over the body, the fraction of equal counts, the largest count difference, and the axis straight ahead apart, on a fixture with all of them non-trivial", mine.max > 0 && mine.same < 1 && mine.same > 0 && mine.dMax > 0 && mine.median === theirs.median && mine.p95 === theirs.p95 && mine.max === theirs.max && mine.same === theirs.same && mine.dMax === theirs.dMax && eq(mine.ahead, theirs.ahead), JSON.stringify(mine).slice(0, 200));
    const only = (k, d) => { const v = Array.from({ length: 4 }, () => 0.5); v[k] += d; return W.bodyAccuracy(tri(v, [1, 2, 3, 4], [1, 1, 1, 1]), tri([0.5, 0.5, 0.5, 0.5], [1, 2, 3, 4], [1, 1, 1, 1])); };
    ok("a difference only on the LAST axis (2^-9 of full scale) leaves the body at zero and shows in `ahead` (0.1953125 percent); a difference only on the first axis shows in the body's max and not in `ahead`", only(3, 2 ** -9).max === 0 && only(3, 2 ** -9).median === 0 && only(3, 2 ** -9).ahead.diffPct === 100 * 2 ** -9 && only(0, 2 ** -9).max === 100 * 2 ** -9 && only(0, 2 ** -9).ahead.diffPct === 0);
    ok("the axis straight ahead is a difference in EITHER direction: a GPU value BELOW the twin's by 2^-9 reads as the same positive 0.1953125 percent", only(3, -(2 ** -9)).ahead.diffPct === 100 * 2 ** -9 && only(3, -(2 ** -9)).max === 0);
    ok("pixel counts: one body axis 3 apart gives dMax 3 and the equal fraction 2/3 over a body of 3; a count differing only on the last axis is not in the body but is named in `ahead`", (() => { const x = W.bodyAccuracy(tri([0.5, 0.5, 0.5, 0.5], [1, 2, 3, 4], [1, 1, 1, 1]), tri([0.5, 0.5, 0.5, 0.5], [1, 2, 6, 9], [1, 1, 1, 1])); return x.dMax === 3 && Math.abs(x.same - 2 / 3) < 1e-12 && x.ahead.gpuPixels === 4 && x.ahead.cpuPixels === 9; })());
    ok("a NaN in a body value sticks in the max (a kernel that wrote nothing must not read as agreeing); two axes are the fewest", Number.isNaN(W.bodyAccuracy(tri([NaN, 0.5, 0.5]), tri([0.5, 0.5, 0.5])).max) && W.bodyAccuracy(tri([0.5, 0.5], [1, 2], [1, 1]), tri([0.5, 0.5], [1, 2], [1, 1])).max === 0);
    ok("bodyAccuracy refuses lists of different lengths and fewer than two axes, naming itself", await rejectsWith(() => W.bodyAccuracy(tri([1, 2, 3]), tri([1, 2, 3, 4], [1, 2, 3, 4], [1, 1, 1, 1])), /^bodyAccuracy: 3 values against 4/) && await rejectsWith(() => W.bodyAccuracy(tri([1], [1], [1]), tri([1], [1], [1])), /^bodyAccuracy: 1 axes -- a body and one more/));
    ok("bodyAccuracy refuses the longer list in EITHER place (the GPU's list longer than the twin's: 4 values against 3)", await rejectsWith(() => W.bodyAccuracy(tri([1, 2, 3, 4], [1, 2, 3, 4], [1, 1, 1, 1]), tri([1, 2, 3])), /^bodyAccuracy: 4 values against 3/));
}
{
    const good = await W.measureWholeAccuracy(mkLoop().h);
    ok("measureWholeAccuracy on two exact routes: the GPU and CPU frames equal the twin, every output word written and the spares untouched, the routes agree to zero; the picture is the TWIN's (mean 0.25 over [0, 0.5, 0.25], two values above zero)", good.vsTwin.max === 0 && good.cpuVsTwin.max === 0 && good.routesMaxPct === 0 && eq(good.live, { words: 12, written: 9, spareUntouched: true, n: 3 }) && good.mean === 0.25 && good.nonzero === 2, JSON.stringify(good.live));
    const lp = mkLoop(); await W.measureWholeAccuracy(lp.h);
    ok("measureWholeAccuracy: the output is reset FIRST and the luminance buffer filled with the sentinel (so that only the GPU frame's own luminance passes can make its picture right), then the GPU frame read, a cube captured, and the twin and the CPU frame both take THAT cube (and nothing else is called)", eq(lp.log, ["resetOut", "poisonLuma", "gpuFrameRaw", "capture", "twin:CUBE", "cpuFrameFromCube:CUBE"]));
    const rw = rawOf(tri([0, 0.5, 0.25])); rw[4] = S0;
    ok("one output word still holding the sentinel is counted: 8 of 9 written", (await W.measureWholeAccuracy(mkLoop(STEP, { gpuRaw: rw }).h)).live.written === 8);
    const spare = (k) => { const r = rawOf(tri([0, 0.5, 0.25])); r[9 + k] = 0; return r; };
    ok("a spare word touched, whichever of the three (first, second, third), reads as TOUCHED", (await Promise.all([0, 1, 2].map((k) => W.measureWholeAccuracy(mkLoop(STEP, { gpuRaw: spare(k) }).h)))).every((r) => r.live.spareUntouched === false && r.live.written === 9));
    ok("a read of the wrong length (11 words for 3 axes) is TOUCHED and reports the 11 it read", await (async () => { const r = await W.measureWholeAccuracy(mkLoop(STEP, { gpuRaw: rawOf(tri([0, 0.5, 0.25])).slice(0, 11) }).h).catch((e) => null); return r === null || (r.live.spareUntouched === false && r.live.words === 11); })());
    ok("a read that is one word TOO LONG (13 words for 3 axes, the three spare words still the sentinel) is TOUCHED as well, and reports the 13 it read", await (async () => { const r = await W.measureWholeAccuracy(mkLoop(STEP, { gpuRaw: Float32Array.from([...rawOf(tri([0, 0.5, 0.25])), S0]) }).h).catch(() => null); return r !== null && r.live.spareUntouched === false && r.live.words === 13 && r.live.written === 9; })());
    const nanRaw = rawOf(tri([0, 0.5, 0.25])); nanRaw[3] = NaN;
    const rn = await W.measureWholeAccuracy(mkLoop(STEP, { gpuRaw: nanRaw }).h);
    ok("a NaN output word counts as written (it is not the sentinel) and then shows in the accuracy: the max against the twin is NaN and so is the routes' difference", rn.live.written === 9 && Number.isNaN(rn.vsTwin.max) && Number.isNaN(rn.routesMaxPct));
    const d = 2 ** -11, shifted = tri([d, 0.5, 0.25]), r1 = await W.measureWholeAccuracy(mkLoop(STEP, { gpu: shifted }).h);
    ok("the GPU frame off by 2^-11 on the first axis: against the twin the body's max is 100 x 2^-11 and the median over the two body axes half of it; the CPU frame (exact) is zero against the twin; the routes differ by 100 x 2^-11", r1.vsTwin.max === 100 * d && r1.vsTwin.median === 50 * d && r1.cpuVsTwin.max === 0 && r1.routesMaxPct === 100 * d);
    const r2 = await W.measureWholeAccuracy(mkLoop(STEP, { cpu: tri([0, 0.5, 0.25 + 2 ** -9]) }).h);
    ok("the CPU frame off by 2^-9 on the LAST axis only: the routes' largest difference (over EVERY axis) sees it, 100 x 2^-9; the body of the CPU frame against the twin does not", r2.routesMaxPct === 100 * 2 ** -9 && r2.cpuVsTwin.max === 0 && r2.cpuVsTwin.ahead.diffPct === 100 * 2 ** -9);
    const r3 = await W.measureWholeAccuracy(mkLoop(STEP, { gpu: tri([1, 1, 1]), twin: tri([0.5, 0, 0]) }).h);
    ok("the mean and the count above zero are the TWIN's, not the GPU frame's (a twin of [0.5, 0, 0] gives 1/6 and one above zero whatever the frames hold)", r3.mean === 0.5 / 3 && r3.nonzero === 1);
}

// ============================================================================================================================================
sec("6. THE FORECASTS AND THE REPORT");
const SM = (median, min = median, max = median) => ({ n: 20, median, min, max });
const ACC = () => ({ vsTwin: { median: 2.5e-6, p95: 1e-5, max: 5e-5, same: 0.998, dMax: 1, ahead: { gpuPixels: 640, cpuPixels: 640, diffPct: 2e-5 } }, cpuVsTwin: { median: 2.5e-6, p95: 1e-5, max: 5e-5, same: 0.998, dMax: 1, ahead: { gpuPixels: 640, cpuPixels: 640, diffPct: 2e-5 } }, routesMaxPct: 1e-7, live: { words: 4548, written: 4545, spareUntouched: true, n: 1515 }, mean: 0.4, nonzero: 1515 });
const BASE = () => ({ size: 256, reps: 20, warmup: 3, n: 1515, settings: { width: 1024, height: 512, ss: 2 }, build: { pipelinesMs: 30.5, uploadMs: 12.25 }, adapter: { name: "Fake GPU 9000" }, software: false,
    render: SM(2.5, 2.25, 3.75), gpuRoute: SM(3, 2.75, 4), gather: SM(1.5, 1.25, 2.5), gpuFrame: SM(4.5, 4.25, 6), cpuFrame: SM(21, 20, 25), accuracy: ACC() });
const row = (r, id) => W.forecastRows(r).find((x) => x.id === id);
const withAcc = (patch) => { const r = BASE(); r.accuracy = { ...ACC(), ...patch }; return r; };
const withVs = (patch) => withAcc({ vsTwin: { ...ACC().vsTwin, ...patch } });
const withLive = (patch) => withAcc({ live: { ...ACC().live, ...patch } });
const withT = (k, v) => { const r = BASE(); r[k] = SM(v); return r; };
{
    const rows = W.forecastRows(BASE());
    ok("forecastRows: ten rows W1 to W10, in order, each with its text and a detail; all HELD on the base case (true, not just truthy)", eq(rows.map((x) => x.id), ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10"]) && rows.every((x) => x.held === true && typeof x.text === "string" && x.text.length > 10 && typeof x.detail === "string"), rows.map((x) => x.held).join());
    const w1 = (p) => row(withVs(p), "W1");
    ok("W1: the median bound 0.001 held at exactly 0.001, missed at the double above; the max bound 0.1 held at exactly 0.1, missed at the double above; a NaN in either is a miss", w1({ median: 0.001 }).held === true && w1({ median: nextUp(0.001) }).held === false && w1({ max: 0.1 }).held === true && w1({ max: nextUp(0.1) }).held === false && w1({ median: NaN }).held === false && w1({ max: NaN }).held === false);
    ok("W1 needs BOTH bounds: a median over with the max inside is a miss, and the reverse", w1({ median: 0.01, max: 0.05 }).held === false && w1({ median: 1e-6, max: 0.5 }).held === false);
    const w2 = (v) => row(withAcc({ routesMaxPct: v }), "W2");
    ok("W2: the routes' largest difference 0.001 percent: held at exactly 0.001, missed at the double above, missed on a NaN", w2(0.001).held === true && w2(nextUp(0.001)).held === false && w2(NaN).held === false && w2(0).held === true);
    const w3 = (p) => row(withLive(p), "W3");
    ok("W3: all 4545 words written with the spares untouched and 4548 read is held; one word short, a spare touched, or a read of 4547 or 4549 words is a miss", w3({}).held === true && w3({ written: 4544 }).held === false && w3({ spareUntouched: false }).held === false && w3({ words: 4547 }).held === false && w3({ words: 4549 }).held === false);
    ok("W3 reads 3n from the report's own n (a run of 3 axes with 9 words written and 12 read is held)", row(withLive({ n: 3, written: 9, words: 12 }), "W3").held === true && row(withLive({ n: 3, written: 4545, words: 12 }), "W3").held === false);
    // W4: the sum is (GR) + (G); the edge is read by the module's own expression
    const w4 = (F, GR = 3, G1 = 1.5) => { const r = BASE(); r.gpuRoute = SM(GR); r.gather = SM(G1); r.gpuFrame = SM(F); return row(r, "W4").held; };
    for (const [GR, G1] of [[3, 1.5], [3, 5]]) {
        const S = GR + G1, pred = (F) => Math.abs(F - S) <= 0.15 * S;
        ok(`W4 with (GR) ${GR} + (G) ${G1} = ${S}: the edge is |F - S| <= 0.15 S on both sides: at ${S + 0.15 * S} and the doubles either side, and at ${S - 0.15 * S} and the doubles either side the verdict is the expression's`, onEdge(S + 0.15 * S, (F) => w4(F, GR, G1), pred) && onEdge(S - 0.15 * S, (F) => w4(F, GR, G1), pred));
        ok(`W4 with the sum ${S}: held at 1.14 S and 0.86 S, missed at 1.16 S and 0.84 S`, w4(1.14 * S, GR, G1) === true && w4(0.86 * S, GR, G1) === true && w4(1.16 * S, GR, G1) === false && w4(0.84 * S, GR, G1) === false);
    }
    ok("W4 at an edge that is EXACT in doubles (the sum 12 + 8 = 20: 0.15 x 20 is 3, and |23 - 20| and |17 - 20| are 3): held on both, missed at the double beyond each (the bound is inclusive)", Math.abs(23 - 20) === 0.15 * 20 && Math.abs(17 - 20) === 0.15 * 20 && w4(23, 12, 8) === true && w4(17, 12, 8) === true && w4(nextUp(23), 12, 8) === false && w4(nextDown(17), 12, 8) === false);
    const edge = (id, key, v, lim) => [row(withT(key, lim), id).held === true, row(withT(key, nextUp(lim)), id).held === false, v];
    ok("W5: (G) <= 2.5 ms: held at exactly 2.5, missed at the double above", row(withT("gather", 2.5), "W5").held === true && row(withT("gather", nextUp(2.5)), "W5").held === false);
    ok("W6: (F) <= 16.7 ms: held at 16.7, missed at the double above (and W4 is not what this row reads)", row(withT("gpuFrame", 16.7), "W6").held === true && row(withT("gpuFrame", nextUp(16.7)), "W6").held === false);
    ok("W7: (F) <= 6.5 ms: held at exactly 6.5, missed at the double above", row(withT("gpuFrame", 6.5), "W7").held === true && row(withT("gpuFrame", nextUp(6.5)), "W7").held === false);
    {
        const GR = 2.7, E = GR + W.ESTIMATE_GATHER_MS, w8 = (F, gr = GR, g = 1.5) => { const r = BASE(); r.gpuRoute = SM(gr); r.gather = SM(g); r.gpuFrame = SM(F); return row(r, "W8").held; }, pred = (F) => Math.abs(F - E) <= 0.25 * E;
        ok(`W8 with (GR) ${GR}: the estimate is (GR) + 1.30 = ${E}; the edge is |F - E| <= 0.25 E: at ${E + 0.25 * E} and ${E - 0.25 * E} and the doubles either side the verdict is the expression's`, onEdge(E + 0.25 * E, (F) => w8(F), pred) && onEdge(E - 0.25 * E, (F) => w8(F), pred));
        ok("W8 reads the 1.30 and NOT the measured (G): the same (F) is held or missed by (GR) + 1.30 whatever (G) is", w8(E, GR, 1.5) === true && w8(E, GR, 9) === true && w8(1.3 * E, GR, 1.5) === false && w8(1.3 * E, GR, 9) === false && w8(0.7 * E, GR, 9) === false);
    }
    const w9 = (F, FC = 20) => { const r = BASE(); r.gpuFrame = SM(F); r.cpuFrame = SM(FC); return row(r, "W9").held; };
    ok("W9: (F) at most 0.35 of (FC): held at exactly 0.35 x 20 (the double that product is), missed at the double above; a bigger CPU frame moves the limit (0.35 x 40)", w9(0.35 * 20) === true && w9(nextUp(0.35 * 20)) === false && w9(0.35 * 40, 40) === true && w9(nextUp(0.35 * 40), 40) === false && w9(0.35 * 20, 40) === true);
    ok("W10: (FC) between 12 and 40 ms inclusive: held at exactly 12 and exactly 40, missed at the double below 12 and the double above 40", row(withT("cpuFrame", 12), "W10").held === true && row(withT("cpuFrame", 40), "W10").held === true && row(withT("cpuFrame", nextDown(12)), "W10").held === false && row(withT("cpuFrame", nextUp(40)), "W10").held === false && row(withT("cpuFrame", 1), "W10").held === false && row(withT("cpuFrame", 100), "W10").held === false);
    const B0 = BASE(), d = (id) => row(B0, id).detail;
    ok("the details name their numbers", d("W1") === "median 2.50e-6, max 5.00e-5 percent" && d("W2") === "the largest difference 1.00e-7 percent" && d("W3") === "4545 of 4545 words written, the spare words untouched, 4548 words read" && d("W4") === "(F) 4.50 ms against (GR) 3.00 + (G) 1.50 = 4.50, ratio 1.000" && d("W5") === "1.50 ms" && d("W6") === "4.50 ms" && d("W7") === "4.50 ms" && d("W8") === "(F) 4.50 ms against the estimate 4.30, ratio 1.047" && d("W9") === "4.50 ms against 21.0, ratio 0.214" && d("W10") === "21.0 ms", [d("W3"), d("W4"), d("W8")].join(" | "));
    ok("the texts carry the registered numbers (0.001 and 0.1; 15 percent; 2.5; 16.7; 6.5; 25 percent and 1.30; 0.35; 12 and 40) and the touched spare words are named in W3's detail", /0\.001 and max <= 0\.1 percent/.test(row(B0, "W1").text) && /0\.001 percent/.test(row(B0, "W2").text) && /within 15 percent of \(GR\) \+ \(G\)/.test(row(B0, "W4").text) && /<= 2\.5 ms/.test(row(B0, "W5").text) && /<= 16\.7 ms/.test(row(B0, "W6").text) && /<= 6\.5 ms/.test(row(B0, "W7").text) && /within 25 percent of \(GR\) \+ 1\.30/.test(row(B0, "W8").text) && /at most 0\.35 of/.test(row(B0, "W9").text) && /between 12 and 40 ms/.test(row(B0, "W10").text) && /TOUCHED/.test(row(withLive({ spareUntouched: false }), "W3").detail.toUpperCase()));
    // software
    const sw = BASE(); sw.software = true; const srows = W.forecastRows(sw);
    ok("on a software adapter W5 to W10 are NOT READ (held null, the detail says why, the text is kept) and W1 to W4 are graded as ever", srows.slice(4).every((x) => x.held === null && x.detail === "NOT READ: this adapter is software" && x.text.length > 10) && srows.slice(0, 4).every((x) => x.held === true));
    const sw2 = withVs({ max: 5 }); sw2.software = true; sw2.accuracy.routesMaxPct = 1; sw2.accuracy.live.written = 1; sw2.gpuFrame = SM(40);
    ok("on a software adapter a missed W1, W2, W3 and W4 are still missed (the verdicts are not hidden behind NOT READ)", W.forecastRows(sw2).slice(0, 4).every((x) => x.held === false));
    const unknown = BASE(); unknown.software = true; unknown.adapter = { name: "unknown (the harness could not describe it)" };
    ok("an adapter that could not be described is software as far as the rows go (nothing is claimed about it)", W.forecastRows(unknown).slice(4).every((x) => x.held === null));
}
{
    const R = BASE(), lines = W.formatReport(R), fr = W.forecastRows(R);
    const want = [
        "  ----  adapter: Fake GPU 9000 (hardware); the engine's own gfx/device.js webgpu device; stage 1's field, pose P1, cube 256 x 256 x 6, 1515 axes, panorama 1024 x 512, 2 x 2 sub-samples; 3 warm-up and 20 timed frames in each loop",
        "  ----  built once, not graded: the pipelines 30.5 ms, the uploads 12.3 ms",
        "  ----  (R) RENDER  six faces drawn into the target, no readback: median 2.50 (min 2.25, max 3.75) ms",
        "  ----  (GR) THE GPU ROUTE of register 16 (six times: draw a face, run the luminance pass on it; one wait): median 3.00 (min 2.75, max 4.00) ms",
        "  ----  (G) THE GATHER ALONE in the page (two passes, copy, map, unpack; the luminance already there): median 1.50 (min 1.25, max 2.50) ms",
        "  ----  (F) THE GPU FRAME (six draws and luminance passes, the pose, the gather, no wait between): median 4.50 (min 4.25, max 6.00) ms",
        "  ----  (FC) THE CPU FRAME (captureLiveCubemap, packLuma, writeBuffer, the pose, the gather): median 21.0 (min 20.0, max 25.0) ms",
        "  ----  ESTIMATE, composed from two devices (register 16's): (GR) 3.00 + 1.30 (15.3's dispatch, read and unpack) = 4.30 ms, beside the MEASURED (F) 4.50 ms; the CPU frame is 4.7 times the GPU frame",
        "  ----  accuracy (percent of full scale, over 1514 axes and the last apart): the GPU frame against the CPU twin: median 2.50e-6, p95 1.00e-5, max 5.00e-5; counts equal in 99.8 percent of axes, at most 1 apart; the axis straight ahead differs by 2.00e-5 (640 pixels against 640)",
        "  ----  accuracy: the CPU frame against the CPU twin: median 2.50e-6, p95 1.00e-5, max 5.00e-5; the GPU frame against the CPU frame at every axis: the largest difference 1.00e-7",
        "  ----  liveness: 4545 of 4545 output words written, the 3 spare words untouched; the picture (the twin's eye values): mean 0.400, 1515 of 1515 above zero",
        ...fr.map((x) => `  ----  FORECAST ${x.id}: HELD -- ${x.text}   ${x.detail}`),
    ];
    ok("formatReport: twenty-one lines, whole, in order: the adapter, the build, the five measurements, the estimate, the three accuracy lines, the ten forecasts", lines.length === 21 && want.every((w, k) => lines[k] === w), lines.length + " lines; the first that differs: " + (want.find((w, k) => lines[k] !== w) || "none").slice(0, 200) + " | " + (lines.find((l, k) => l !== want[k]) || "none").slice(0, 200));
    const S = BASE(); S.software = true; S.adapter = { name: "google swiftshader" }; S.accuracy.vsTwin.max = 0.5; S.accuracy.live.spareUntouched = false; S.accuracy.live.written = 4000;
    const sl = W.formatReport(S);
    ok("formatReport on a software adapter: the adapter line says SOFTWARE, the estimate line says NOT READ (no number from two devices is composed), W1 and W3 are MISSED, W5 to W10 NOT READ, the liveness line says TOUCHED", /\(SOFTWARE\)/.test(sl[0]) && sl[7] === "  ----  ESTIMATE of a whole frame (the GPU route plus the gather as 15.3 measured it): NOT READ: this adapter is software" && /FORECAST W1: MISSED/.test(sl[11]) && /FORECAST W3: MISSED/.test(sl[13]) && sl.slice(15).every((l, k) => l.startsWith(`  ----  FORECAST W${k + 5}: NOT READ -- `)) && /4000 of 4545 output words written, the 3 spare words TOUCHED/.test(sl[10]) && sl.length === 21);
    ok("formatReport: every line starts with the four-dash marker (so a gate's first run, filtered on it, shows nothing of the numbers) and none is longer than 400 characters", lines.every((l) => l.startsWith("  ----  ") && l.length <= 400) && sl.every((l) => l.startsWith("  ----  ")));
    const big = BASE(); big.render = SM(10, 9.5, 120.25); const bl = W.formatReport(big);
    ok("formatReport: a number of exactly 10 is printed with one decimal and one just under with two; a number that is not finite is printed as it is", /median 10\.0 \(min 9\.50, max 120\.3\) ms|median 10\.0 \(min 9\.50, max 120\.2\) ms/.test(bl[2]) && W.formatReport({ ...BASE(), render: SM(NaN) })[2].includes("median NaN") && W.formatReport({ ...BASE(), render: SM(Infinity) })[2].includes("median Infinity"));
    const lowAcc = BASE(); lowAcc.accuracy.vsTwin.same = 0.5; lowAcc.accuracy.vsTwin.dMax = 7;
    ok("the accuracy line prints the equal-count fraction as a percent with one decimal and the largest count difference", /counts equal in 50\.0 percent of axes, at most 7 apart/.test(W.formatReport(lowAcc)[8]));
    const dv = BASE(); dv.accuracy.cpuVsTwin = { median: 3.5e-6, p95: 2e-5, max: 7e-5, same: 0.9, dMax: 2, ahead: { gpuPixels: 640, cpuPixels: 641, diffPct: 3e-5 } }; dv.accuracy.vsTwin.ahead = { gpuPixels: 650, cpuPixels: 640, diffPct: 2e-5 }; dv.accuracy.nonzero = 1200;
    const dl = W.formatReport(dv);
    ok("the two accuracy lines print their OWN numbers (the GPU frame's median 2.50e-6 on the first and the CPU frame's 3.50e-6, 2.00e-5 and 7.00e-5 on the second), the axis straight ahead prints the GPU frame's pixel count first (650 against 640), and the liveness line prints the count above zero (1200 of 1515)", /the GPU frame against the CPU twin: median 2\.50e-6, p95 1\.00e-5, max 5\.00e-5; counts equal/.test(dl[8]) && /\(650 pixels against 640\)/.test(dl[8]) && /the CPU frame against the CPU twin: median 3\.50e-6, p95 2\.00e-5, max 7\.00e-5;/.test(dl[9]) && /mean 0\.400, 1200 of 1515 above zero/.test(dl[10]), dl.slice(8, 11).join(" | ").slice(0, 300));
    ok("a number that is missing altogether (undefined) is printed as the word and does not stop the report: 21 lines, the render line and the routes' difference carry the word", (() => { try { const ml = W.formatReport({ ...BASE(), render: { n: 20, median: undefined, min: undefined, max: undefined }, accuracy: { ...ACC(), routesMaxPct: undefined } }); return ml.length === 21 && ml[2].includes("median undefined (min undefined, max undefined) ms") && ml[9].includes("the largest difference undefined"); } catch (e) { return false; } })());
}

// ============================================================================================================================================
sec("7. THE HANDLE, on scripted device objects");
const mkH = (over = {}) => {
    const log = [], writes = [], eye = [1, 2, 3], target = { id: "T", destroyed: 0, destroy() { this.destroyed++; } }, buffer = { id: "LUMA" };
    const gpu = { queue: { async onSubmittedWorkDone() { log.push("wait:start"); await tick(); log.push("wait:end"); }, writeBuffer(b, off, d) { log.push(`writeBuffer:${b.id}:${off}:${d.length}`); writes.push({ b: b.id, off, d: Array.from(d) }); } } };
    const scene = { frame(o) { log.push(`frame:${o.viewProj.tag}:${o.read}:${o.target === target}:${o.eye === eye}:${o.clear.join("/")}`); } };
    const pass = { words: 24, buffer, run(f) { log.push("run" + f); }, destroy() { log.push("pass.destroy"); } };
    const POSE = { tag: "P", f: [1, 0, 0], l: [0, 1, 0], u: [0, 0, 1] }, axes = [1, 0, 0];
    const gather = { n: 3, outWords: 12, settings: { width: 8 }, buildMs: 1.5, uploadMs: 2.5, throws: false, setPose(p) { log.push("setPose:" + p.tag); }, async frame() { log.push("gather:start"); await yieldOnce(); log.push("gather:end"); return Float32Array.from([1, 2, 3]); }, unpack(raw) { log.push("unpack"); return { tag: "TRIPLE" }; }, resetOut() { log.push("resetOut"); }, destroy() { log.push("gather.destroy"); if (gather.throws) throw new Error("gone"); } };
    const env = { gpu, device: { d: 1 }, scene, eye, size: 32, near: 0.5, far: 99, background: [0.1, 0.2, 0.3, 1], target, pass, faceViewProj: (e, f) => ({ tag: `f${f}` }),
        captureLiveCubemap: async () => { log.push("capture"); await yieldOnce(); return { tag: "CUBE" }; }, packLuma: (cube) => { log.push("packLuma:" + cube.tag); return new Float32Array([1, 2]); },
        gather, P: POSE, axes, gatherCpu: (cube, P, ax) => { log.push(`twin:${cube.tag}:${P === POSE}:${ax === axes}`); return { tag: "TWIN" }; }, now: () => 7, ...over };
    return { env, log, writes, target, pass, gather, POSE, axes };
};
{
    const { env, log, writes } = mkH(), h = W.makeWholeHandle(env);
    const draws = (extra) => [0, 1, 2, 3, 4, 5].flatMap((f) => [`frame:f${f}:false:true:true:0.1/0.2/0.3/1`, "run" + f]).concat(extra);
    ok("the handle: the gather's n, outWords, settings and build times, and register 16's handle (words, now) underneath", h.n === 3 && h.outWords === 12 && eq(h.settings, { width: 8 }) && h.buildMs === 1.5 && h.uploadMs === 2.5 && h.words === 24 && h.now() === 7);
    const t1 = await h.gatherFrame();
    ok("gatherFrame: the gather's frame, awaited, then its unpack, and nothing else; returns the unpacked triple", eq(log, ["gather:start", "gather:end", "unpack"]) && t1.tag === "TRIPLE");
    log.length = 0; const t2 = await h.gpuFrame();
    ok("gpuFrame: six draws each followed by its luminance pass (faces 0 to 5, no readback, into the target), THEN the pose, THEN the gather and its unpack, and NO wait between the luminance passes and the gather", eq(log, draws(["setPose:P", "gather:start", "gather:end", "unpack"])) && !log.some((l) => l.startsWith("wait")) && t2.tag === "TRIPLE", log.join(" ").slice(0, 160));
    log.length = 0; const raw = await h.gpuFrameRaw();
    ok("gpuFrameRaw: the same draws, the pose and the gather, with NO unpack, and the raw words come back", eq(log, draws(["setPose:P", "gather:start", "gather:end"])) && raw instanceof Float32Array && raw.length === 3);
    log.length = 0; const t3 = await h.cpuFrame();
    ok("cpuFrame: the engine's capture, packLuma of THAT cube, the write of it into the luminance pass's buffer at offset 0 (2 words), the pose, the gather, the unpack", eq(log, ["capture", "packLuma:CUBE", "writeBuffer:LUMA:0:2", "setPose:P", "gather:start", "gather:end", "unpack"]) && t3.tag === "TRIPLE");
    log.length = 0; const raw2 = await h.cpuFrameFromCube({ tag: "MINE" });
    ok("cpuFrameFromCube: no capture; packLuma of the cube it is handed, the write, the pose, the gather, NO unpack; the raw words", eq(log, ["packLuma:MINE", "writeBuffer:LUMA:0:2", "setPose:P", "gather:start", "gather:end"]) && raw2.length === 3);
    log.length = 0; const tw = h.twin({ tag: "CUBE" });
    ok("twin: the CPU gather of the cube it is handed, with the handle's pose and axes (the very objects)", log.join() === "twin:CUBE:true:true" && tw.tag === "TWIN");
    log.length = 0; const un = h.unpack(Float32Array.from([1])); h.resetOut();
    ok("unpack and resetOut are the gather's", un.tag === "TRIPLE" && eq(log, ["unpack", "resetOut"]));
    log.length = 0; writes.length = 0; h.poisonLuma();
    ok("poisonLuma writes the sentinel into EVERY word of the luminance pass's buffer (24 words, from offset 0) in one write, and nothing else", writes.length === 1 && writes[0].b === "LUMA" && writes[0].off === 0 && writes[0].d.length === 24 && writes[0].d.every((v) => v === PG.PAGE_SENTINEL) && log.length === 1);
    log.length = 0; await h.renderFaces();
    ok("register 16's methods are still there through it: renderFaces draws six faces and waits once", log.filter((l) => l.startsWith("frame:")).length === 6 && log.filter((l) => l === "wait:end").length === 1);
    ok("the contract the loops call: n, outWords, settings, buildMs, uploadMs, gatherFrame, gpuFrame, cpuFrame, gpuFrameRaw, cpuFrameFromCube, twin, unpack, resetOut, poisonLuma, destroy, and register 16's ten", eq(Object.keys(h).sort(), ["buildMs", "capture", "cpuFrame", "cpuFrameFromCube", "destroy", "gatherFrame", "gpuFrame", "gpuFrameRaw", "gpuRoute", "lumaAlone", "n", "now", "outWords", "packCpu", "poisonLuma", "readLuma", "renderFaces", "resetOut", "settings", "twin", "unpack", "upload", "uploadMs", "words"]));
}
{
    const { env, log, target } = mkH(), h = W.makeWholeHandle(env);
    log.length = 0; h.destroy();
    ok("destroy: the gather first, then the pass and the target (once each)", eq(log, ["gather.destroy", "pass.destroy"]) && target.destroyed === 1);
    const m2 = mkH(); m2.gather.throws = true; const h2 = W.makeWholeHandle(m2.env); m2.log.length = 0;
    ok("destroy: a gather that throws on destroy does not stop the pass and the target, and nothing escapes", holds(() => { h2.destroy(); return m2.log.includes("pass.destroy") && m2.target.destroyed === 1; }));
}

// ============================================================================================================================================
sec("8. THE COMMAND, through a scripted page runner, and as a child process");
let browserWhy = H.webgpuSkipReason();
{
    const fakeResult = () => { const r = BASE(); delete r.adapter; delete r.software; return r; };
    const mkIo = (kit, extra = {}) => { const out = [], err = []; return { io: { out: (l) => out.push(l), err: (l) => err.push(l), kit, ...extra }, out, err }; };
    const page = (rr, calls = []) => async (o) => { calls.push(o); await yieldOnce(); return rr; };
    const good = { ok: true, result: { r: fakeResult(), errs: [] }, pageErrors: [], adapter: { vendor: "nvidia", architecture: "pascal", device: null, description: "D3D12 driver" }, software: false };
    const AXK = () => [1, 0, 0, 0, 1, 0];
    for (const [argv, re, name] of [[["--bogus"], /unknown option --bogus/, "an unknown option"], [["--rep", "3"], /did you mean --reps/, "a misspelt option"], [["--size", "abc"], /--size needs a positive number/, "a size that is not a number"], [["--reps", "0"], /--reps needs a positive number/, "zero reps"], [["--size", "7"], /--size 7 -- a whole number from 8 to 1024/, "a size below 8"], [["--reps", "2.5"], /--reps 2\.5/, "fractional reps"], [["--warmup", "1.5"], /--warmup 1\.5/, "a fractional warm-up"], [["stray"], /unexpected argument "stray"/, "a stray word"]]) {
        const calls = [], m = mkIo({ runPage: page(good, calls), axes: AXK }), code = await X.main(argv, m.io);
        ok(`main: ${name} is refused: exit 2, the reason and the options on stderr with the command named, nothing on stdout, and the page is NEVER asked`, code === 2 && m.err.some((l) => re.test(l)) && m.err.every((l) => l.startsWith("[flyWholeFrame] ")) && m.err.some((l) => /options: --size --reps --warmup --out/.test(l)) && m.out.length === 0 && calls.length === 0, m.err[0]);
    }
    {
        const calls = [], m = mkIo({ runPage: page(good, calls), axes: AXK }), code = await X.main([], m.io);
        ok("main with no option: the page is asked ONCE, with the engine root, the 600 s, the page script, the registered 256 / 20 / 3, the P1 scene and pose and the kit's axes, and NO launch arguments (the harness's default)", code === 0 && calls.length === 1 && calls[0].engineRoot === ENG && calls[0].timeoutMs === 600000 && calls[0].script === X.PAGE_SCRIPT && eq(calls[0].args, X.wholeArgs({ size: 256, reps: 20, warmup: 3, axes: AXK() })) && !("launchArgs" in calls[0]), JSON.stringify(Object.keys(calls[0] || {})));
        ok("main: prints the report's 21 lines and then ONE `WHOLE_JSON` line, nothing on stderr; the adapter is described from the harness and is not software", m.out.length === 22 && m.out[21].startsWith("WHOLE_JSON ") && m.err.length === 0 && /^  ----  adapter: nvidia pascal D3D12 driver \(hardware\);/.test(m.out[0]) && W.formatReport(JSON.parse(m.out[21].slice(11))).every((l, k) => l === m.out[k]));
        const j = JSON.parse(m.out[21].slice(11));
        const mp = mkIo({ runPage: page({ ...good, pageErrors: ["warn 1", "warn 2"] }, []), axes: AXK }); await X.main(["--json"], mp.io);
        ok("main: the page's own errors, when the page ran and returned a report anyway, are kept in the JSON", eq(JSON.parse(mp.out[0].slice(11)).pageErrors, ["warn 1", "warn 2"]));
        ok("main: the JSON is the page's report with the adapter (name, vendor, architecture), software false, hardwareAsked false, and no function", j.adapter.name === "nvidia pascal D3D12 driver" && j.adapter.vendor === "nvidia" && j.adapter.architecture === "pascal" && j.software === false && j.hardwareAsked === false && j.skipped === false && j.failed === false && j.size === 256 && j.cpuFrame.median === 21 && eq(j.pageErrors, []));
    }
    ok("runWholeFrame with no options at all asks for the DEFAULT launch (no launch arguments): hardware is opt-in, and the report says it was not asked for", await (async () => { const calls = []; const r = await X.runWholeFrame({ kit: { runPage: page(good, calls), axes: AXK } }); return r.skipped === false && calls.length === 1 && !("launchArgs" in calls[0]) && r.hardwareAsked === false; })());
    ok("the page cannot name its own adapter: a report that carries an `adapter` of its own is read with the one the harness described", await (async () => { const sneaky = { ...good, result: { r: { ...fakeResult(), adapter: { name: "FROM THE PAGE" } }, errs: [] } }; const m = mkIo({ runPage: page(sneaky, []), axes: AXK }); await X.main([], m.io); return JSON.parse(m.out[m.out.length - 1].slice(11)).adapter.name === "nvidia pascal D3D12 driver"; })());
    {
        const calls = []; const m = mkIo({ runPage: page(good, calls) }); await X.main([], m.io);
        const ax = calls[0].args.axes, bench = Array.from(B.benchAxes());
        ok("main with no kit axes hands the page the bench's generic axes (1515 of them, 4545 numbers, exactly flyGatherBench.benchAxes)", ax.length === 4545 && Array.isArray(ax) && eq(ax, bench));
    }
    {
        const calls = [], m = mkIo({ runPage: page(good, calls), hardwareArgs: ["--hw-a", "--hw-b"], axes: AXK }), code = await X.main(["--size", "64", "--reps", "5", "--warmup", "2", "--hardware"], m.io);
        ok("main --hardware: the page is asked with launchArgs of the kit's hardware arguments (a COPY), the options as given; hardwareAsked is true in the JSON", code === 0 && eq(calls[0].launchArgs, ["--hw-a", "--hw-b"]) && calls[0].launchArgs !== m.io.kit.hardwareArgs && calls[0].args.size === 64 && calls[0].args.reps === 5 && calls[0].args.warmup === 2 && JSON.parse(m.out[m.out.length - 1].slice(11)).hardwareAsked === true);
        ok("main --hardware with no kit arguments uses the harness's HARDWARE_ARGS", await (async () => { const calls2 = []; const m3 = mkIo({ runPage: page(good, calls2), axes: AXK }); await X.main(["--hardware"], m3.io); return eq(calls2[0].launchArgs, [...H.HARDWARE_ARGS]) && H.HARDWARE_ARGS.length >= 1; })());
    }
    {
        const m = mkIo({ runPage: page(good, []), axes: AXK }), code = await X.main(["--json"], m.io);
        ok("main --json: the WHOLE_JSON line alone (no `----` line, no forecast)", code === 0 && m.out.length === 1 && m.out[0].startsWith("WHOLE_JSON "));
    }
    {
        const swr = { ...good, software: true, adapter: { vendor: "google", architecture: "swiftshader" } }, nul = { ...good, software: null, adapter: null }, m1 = mkIo({ runPage: page(swr, []), axes: AXK }), m2 = mkIo({ runPage: page(nul, []), axes: AXK });
        await X.main([], m1.io); await X.main([], m2.io);
        const j1 = JSON.parse(m1.out[21].slice(11)), j2 = JSON.parse(m2.out[21].slice(11));
        ok("main on a software adapter: software true, W5 to W10 NOT READ in the printed lines", j1.software === true && j1.adapter.name === "google swiftshader" && m1.out.filter((l) => /FORECAST W([5-9]|10): NOT READ/.test(l)).length === 6);
        ok("main where the harness could not describe the adapter (software null, adapter null): software is TRUE (nothing is claimed), the adapter is named as unknown, W5 to W10 NOT READ", j2.software === true && /unknown \(the harness could not describe it\)/.test(j2.adapter.name) && j2.adapter.vendor === null && m2.out.filter((l) => /FORECAST W([5-9]|10): NOT READ/.test(l)).length === 6);
    }
    {
        const m = mkIo({ runPage: page({ ok: false, skipped: true, reason: "no chromium at /x", result: null, pageErrors: [], adapter: null, software: null }, []), axes: AXK }), code = await X.main([], m.io);
        ok("main where the harness has no browser: exit 3, `[flyWholeFrame] no WebGPU page here: <reason>` on stderr, nothing on stdout", code === 3 && m.err.length === 1 && m.err[0] === "[flyWholeFrame] no WebGPU page here: no chromium at /x" && m.out.length === 0, m.err[0]);
        const m2 = mkIo({ runPage: page({ ok: false, skipped: true, result: null }, []), axes: AXK }), c2 = await X.main([], m2.io);
        ok("main where the skip has no reason: exit 3 and it says so (`no reason given`)", c2 === 3 && /no reason given/.test(m2.err[0]));
    }
    for (const [name, rr, re] of [["the page failed with a reason", { ok: false, reason: "requestAdapter() returned null", result: null, pageErrors: [] }, /requestAdapter\(\) returned null/], ["the page failed with page errors only", { ok: false, result: null, pageErrors: ["TypeError: x", "console: y"] }, /TypeError: x \| console: y/], ["the page returned nothing", { ok: true, result: null, pageErrors: [] }, /the page returned nothing/], ["the page returned no report", { ok: true, result: { errs: [] }, pageErrors: [] }, /the page returned nothing/], ["the page said not ok but handed a report", { ok: false, result: { r: fakeResult(), errs: [] }, pageErrors: ["boom"] }, /boom/], ["both a reason and an error are given: the reason comes first", { ok: false, reason: "first one", error: "second one", result: null }, /: first one$/], ["the device reported errors", { ...good, result: { r: fakeResult(), errs: ["Validation Error: bad bind group", "second"] } }, /the device reported errors: Validation Error: bad bind group \| second/], ["the page failed with an error and nothing else", { ok: false, error: "the page threw", result: null }, /: the page threw$/], ["the page failed and said nothing at all", { ok: false }, /: the page returned nothing$/], ["the device reported ONE error", { ...good, result: { r: fakeResult(), errs: ["only the one"] } }, /the device reported errors: only the one$/]]) {
        const m = mkIo({ runPage: page(rr, []), axes: AXK }), code = await X.main([], m.io);
        ok(`main where ${name}: exit 3, \`[flyWholeFrame] the whole frame did not run: <reason>\` on stderr, no report and no WHOLE_JSON on stdout`, code === 3 && m.err.length === 1 && m.err[0].startsWith("[flyWholeFrame] the whole frame did not run: ") && re.test(m.err[0]) && m.out.length === 0, m.err[0].slice(0, 120));
    }
    ok("a long list of device errors is cut to 400 characters too (the prefix and the errors together)", await (async () => { const m = mkIo({ runPage: page({ ...good, result: { r: fakeResult(), errs: ["e".repeat(900)] } }, []), axes: AXK }); await X.main([], m.io); return m.err[0].length === "[flyWholeFrame] the whole frame did not run: ".length + 400; })());
    ok("a long failure reason is cut to 400 characters", await (async () => { const m = mkIo({ runPage: page({ ok: false, reason: "x".repeat(900), result: null }, []), axes: AXK }); await X.main([], m.io); return m.err[0].length === "[flyWholeFrame] the whole frame did not run: ".length + 400; })());
    {
        const written = [], m = mkIo({ runPage: page(good, []), axes: AXK }, { writeFile: (p, s) => written.push([p, s]) }), code = await X.main(["--out", "r.json"], m.io);
        ok("main --out: after the report and the JSON line are printed, the file is written with the pretty-printed JSON ending in exactly one newline; exit 0", code === 0 && written.length === 1 && written[0][0] === "r.json" && written[0][1].endsWith("}\n") && !written[0][1].endsWith("}\n\n") && /\n /.test(written[0][1]) && eq(JSON.parse(written[0][1]), JSON.parse(m.out[21].slice(11))));
        const bad = mkIo({ runPage: page(good, []), axes: AXK }, { writeFile: () => { throw new Error("EISDIR: illegal operation on a directory"); } }), c2 = await X.main(["--out", "/some/dir"], bad.io);
        ok("main --out that cannot be written: the report and the JSON line are ALREADY printed (an expensive run is not lost to a bad path), exit 1, the failure on stderr with the path and the reason", c2 === 1 && bad.out.length === 22 && bad.err.length === 1 && /^\[flyWholeFrame\] could not write --out \/some\/dir: EISDIR/.test(bad.err[0]));
        const long = mkIo({ runPage: page(good, []), axes: AXK }, { writeFile: () => { throw new Error("e".repeat(900)); } }); await X.main(["--out", "p.json"], long.io);
        ok("a long --out failure reason is cut to 200 characters", long.err.length === 1 && long.err[0] === "[flyWholeFrame] could not write --out p.json: " + "e".repeat(200));
        const none = mkIo({ runPage: page(good, []), axes: AXK }, { writeFile: () => { throw new Error("must not be called"); } }), c3 = await X.main([], none.io);
        ok("main without --out writes no file", c3 === 0 && none.err.length === 0);
    }
    ok("runWholeFrame with no kit uses the harness's runInEngineOrigin (the function itself)", typeof X.runWholeFrame === "function" && /runInEngineOrigin/.test(fs.readFileSync(CMD, "utf8")));
    // the real command, as a child
    const c1 = run(["--rep", "3"]), c2 = run(["--reps", "0"]), c3 = run(["--size", "7"]);
    ok("the command as a child refuses a misspelt option, --reps 0 and --size 7 before it runs anything: exit 2 each, naming the command, no WHOLE_JSON on stdout", c1.status === 2 && c2.status === 2 && c3.status === 2 && /did you mean --reps/.test(c1.stderr) && /flyWholeFrame/.test(c3.stderr) && ![c1, c2, c3].some((c) => /WHOLE_JSON/.test(c.stdout)), `exits ${c1.status} ${c2.status} ${c3.status}`);
    if (browserWhy) say("no browser with WebGPU on this machine (" + browserWhy + "): the command's real runs and section 9 are skipped; every other section ran");
    else {
        const out = path.join(tmp, "whole.json"), r = run(["--size", "32", "--reps", "2", "--warmup", "1", "--out", out]);
        const jl = (r.stdout.match(/^WHOLE_JSON (.*)$/m) || [])[1];
        let j = null; try { j = JSON.parse(jl); } catch { /* the row below fails */ }
        ok("the command in a real browser at --size 32 --reps 2 --warmup 1: exit 0, one WHOLE_JSON line that parses, names the adapter, carries the options it was given, 1515 axes, every time finite with n = 2, the 21 report lines and no stderr", r.status === 0 && j && typeof j.adapter.name === "string" && j.adapter.name.length > 0 && j.size === 32 && j.reps === 2 && j.warmup === 1 && j.n === 1515 && [j.render, j.gpuRoute, j.gather, j.gpuFrame, j.cpuFrame].every((s) => [s.median, s.min, s.max].every(Number.isFinite) && s.n === 2) && Number.isFinite(j.build.pipelinesMs) && Number.isFinite(j.build.uploadMs) && (r.stdout.match(/^  ----  /gm) || []).length === 21 && r.stderr === "", `exit ${r.status}: ${r.stderr.trim().slice(0, 140)}`);
        const wa = X.wholeArgs({ size: 32, reps: 2, warmup: 1, axes: [] }), P1 = V.makePose({ forward: wa.pose.forward, rollDeg: wa.pose.rollDeg }), key32 = keyMeanEye(wa.scene, P1, B.benchAxes());
        ok("the page's picture is the registered scene and the gather is wired to it: all 3n output words written, the spare words untouched, every eye value above zero, the two routes within 1 percent of the twin and of each other (a COARSE check that the page is wired right, not W1 or W2), and the twin's mean eye value within 0.006 of the answer key's (the scene ray cast along each axis through flyEngineView.lumaAlong; the ball alone moves it by 0.0123, so a picture without the ball or with the sky's channels crossed is not within it)", j && j.accuracy.live.written === 3 * j.n && j.accuracy.live.spareUntouched === true && j.accuracy.nonzero === j.n && j.accuracy.vsTwin.max < 1 && j.accuracy.cpuVsTwin.max < 1 && j.accuracy.routesMaxPct < 1 && Math.abs(j.accuracy.mean - key32) <= 0.006, `the twin's mean ${j && j.accuracy.mean.toFixed(4)} against the key ${key32.toFixed(4)}`);
        ok("the command wrote --out as the same report, parseable, pretty-printed, ending in exactly one newline", holds(() => { const raw = fs.readFileSync(out, "utf8"), f = JSON.parse(raw); return f.adapter.name === j.adapter.name && f.size === 32 && /\n /.test(raw) && raw.endsWith("}\n") && !raw.endsWith("}\n\n"); }));
        const rj = run(["--size", "16", "--reps", "1", "--warmup", "1", "--json"]);
        ok("--json as a child prints the WHOLE_JSON line and no report line", rj.status === 0 && /^WHOLE_JSON /m.test(rj.stdout) && !/  ----  /.test(rj.stdout) && !/FORECAST/.test(rj.stdout));
        const rh = run(["--size", "16", "--reps", "1", "--warmup", "1", "--hardware", "--json"]), jh = JSON.parse((rh.stdout.match(/^WHOLE_JSON (.*)$/m) || [])[1] || "null");
        ok("--hardware as a child runs too (on a box with no GPU the harness reaches the software adapter without it; the report says which it was) and records that hardware was asked", rh.status === 0 && jh && jh.hardwareAsked === true && typeof jh.software === "boolean");
        const rw = run(["--size", "16", "--reps", "1", "--warmup", "1", "--out", tmp]);
        ok("a failed --out write (the path is a directory) comes AFTER the numbers are on the screen: exit 1, the report and the WHOLE_JSON line already printed, the failure named on stderr", rw.status === 1 && /^WHOLE_JSON /m.test(rw.stdout) && /FORECAST W1: /.test(rw.stdout) && rw.stderr.includes("could not write --out") && rw.stderr.includes(path.basename(tmp)), `exit ${rw.status}: ${rw.stderr.trim().slice(0, 140)}`);
    }
}

// ============================================================================================================================================
sec("9. THE REGISTERED EXPERIMENT (size 256, pose P1, the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runWholeFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runWholeFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter; the software flag is true unless the harness said hardware", r.skipped === false && r.failed === false && typeof r.adapter.name === "string" && r.adapter.name.length > 0 && typeof r.software === "boolean", `${r.adapter && r.adapter.name}, software ${r.software}, asked for ${asked}`);
    const all = [r.render, r.gpuRoute, r.gather, r.gpuFrame, r.cpuFrame];
    ok("every time is finite and positive, min <= median <= max, with n = the registered 20 each", all.every((s) => Number.isFinite(s.median) && s.median > 0 && s.min > 0 && s.min <= s.median && s.median <= s.max && s.n === 20));
    ok("the run used the registered cube, axes and panorama: 256, 20 timed and 3 warm-up, 1515 axes, 1024 x 512 with 2 x 2 sub-samples, and the build times are finite", r.size === 256 && r.reps === 20 && r.warmup === 3 && r.n === 1515 && eq(r.settings, { width: 1024, height: 512, ss: 2, fwhmDeg: r.settings.fwhmDeg, cutFwhm: r.settings.cutFwhm }) && Number.isFinite(r.build.pipelinesMs) && Number.isFinite(r.build.uploadMs));
    const wa = X.wholeArgs({ size: 256, reps: 20, warmup: 3, axes: [] }), P1 = V.makePose({ forward: wa.pose.forward, rollDeg: wa.pose.rollDeg }), key256 = keyMeanEye(wa.scene, P1, B.benchAxes());
    ok("the page's picture is the registered scene and the gather is wired to it (a COARSE check, not W1 to W3): output words written, every eye value above zero, the routes within 1 percent of the twin and of each other, and the twin's mean eye value within 0.006 of the answer key's (the ball alone moves it by 0.0123)", r.accuracy.live.written > 0 && r.accuracy.nonzero === r.n && r.accuracy.vsTwin.max < 1 && r.accuracy.cpuVsTwin.max < 1 && r.accuracy.routesMaxPct < 1 && Math.abs(r.accuracy.mean - key256) <= 0.006, `the twin's mean ${r.accuracy.mean.toFixed(4)} against the key ${key256.toFixed(4)}`);
    ok("the page reported no page error and the report is JSON-clean", r.pageErrors.length === 0 && eq(JSON.parse(JSON.stringify(r)), r), r.pageErrors.join(" | ").slice(0, 200));
    say(`the registered experiment, with the registered 20 timed frames and 3 warm-ups in each loop (the command's defaults; this section is what a peer's gate request reads), launched with ${asked}, and the forecasts of section 17 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of W.formatReport(r)) console.log(l);
    ok("the registered forecasts that this adapter can grade were all graded and printed (a verdict is not asserted: a missed forecast is printed)", W.forecastRows(r).every((x) => (r.software && !/^W[1-4]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the device section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("10. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast W11: ${secs <= 150 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 150 s (the section 10 line is the last the gate prints before its verdict)`);
    ok("W11 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);
}
// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyWholeFrame.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
