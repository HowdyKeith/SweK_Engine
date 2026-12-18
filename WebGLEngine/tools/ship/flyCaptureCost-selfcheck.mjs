// WebGLEngine/tools/ship/flyCaptureCost-selfcheck.mjs -- THE GATE OF brain/flyLumaPass.mjs, brain/flyCaptureTiming.mjs and tools/ship/flyCaptureCost.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 16, committed at 740e30fc8 before any of them existed; the forecasts Q1 to Q10 are there).
//
//   node tools/ship/flyCaptureCost-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants and the options; the luminance pass against SCRIPTED device objects (what it creates, with which sizes and usages, what one run submits, what a read-back does) and against node-webgpu with EXACT bytes (rgba8unorm and
// bgra8unorm targets, size 10 so the 8 x 8 workgroups overhang, every face's place in the buffer, the face a run writes and the faces it leaves alone); the loops of the timing module against a fake handle whose clock moves by a known step in each
// awaited call (so every median and every sum is known by construction, and the number of clock reads tells the partitioned loop from the clean one); the accuracy check; the forecasts Q1 to Q9 of register 16 at and across each boundary (the edge is
// the double itself and the next double up, found by bit arithmetic, so no row depends on a decimal that is not a double); the report's lines, whole; the handle on scripted device objects (the order of draws, passes and waits); the command (main()
// with a scripted page runner, so the exit codes and the arguments handed to the page are read), and the real command as a child process; and, where a browser with WebGPU exists, the registered experiment itself, whose forecasts are PRINTED with
// HELD, MISSED or NOT READ and never asserted: a forecast that is asserted cannot miss. WHAT IT DOES NOT READ: how fast anything is. The registered numbers are the rig's; on a software adapter Q3 to Q9 are NOT READ.
// (Section 7 runs the registered experiment at the registered 20 timed frames and 3 warm-ups, the command's own defaults, because a peer job runs a gate and not a command: what the rig's gate prints there is the read. It asks for the hardware launch
// arguments first (the harness's HARDWARE_ARGS, as gpuSwarm --hardware does) and, if that page does not run, says so and reads the harness's default launch instead.)
//
// DISCIPLINE: the three files and this gate are committed before the registered experiment is read (this gate is first run with `| grep -v '  ----  '`, so only its PASS and FAIL rows are seen). I DID see before that, said plainly: (1) a smoke
// page at size 64 of the luminance pass and the handle, of which I printed only booleans (the two luminances agree to within 1e-3, both are not all zero, the buffer's length is 24576 words, the device reported no error, the adapter is SwiftShader);
// no time and no accuracy value; (2) the command at --size 32 --reps 2 --warmup 1 --json, of which I printed only that CAPTURE_JSON parses, every time is finite, the keys, and that the accuracy is under 1e-3. No time was printed or read.
//
// ADDED AFTER THE READ OF 16.1 (the registered SwiftShader run, read at the gate as committed at f6f26d7bf, 166 rows): measureAccuracy returns two more numbers, the captured picture's mean luminance and how many of its values are above zero, and
// the report's accuracy line prints them; the gate reads them against the ANSWER KEY (the mean luminance of the registered scene ray cast through flyEngineView.lumaAlone over the same texel centres, within 0.02 at size 32 and 0.01 at size 256,
// bounds set after I saw the first run's differences, 0.0064 and about 0.0000; they are a check that the page is wired right, not Q1, and Q1's 1e-6 is still printed and not asserted). Why: a page that drew nothing, or the wrong scene, would
// have passed Q1 with two routes that agree about a black picture, and one row of this gate said the luminance was not all zero without asserting it. No registered threshold was touched and no forecast row changed.
//
// SABOTAGE LOG (the three files under test, mutants of their own text, the gate run on each until its first red row, the file restored and its md5 checked after each; the lists were scratch files and are not committed; the counts, the survivors and
// what was done about each are here and in register section 16.2):
//   FIRST SWEEP, against the gate as committed at f6f26d7bf (166 rows):
//     brain/flyLumaPass.mjs: 127 mutants, 126 red, 1 green. B3 (a compile error needed two errors to throw): the gate's only error row had two; a one-error row was added.
//     brain/flyCaptureTiming.mjs: 191 mutants, 184 red, 7 green. A8 is EQUIVALENT (`cpu.length === h.words` after `gpu.length === cpu.length` is the same test as the GPU's); A6 and A10 (the CPU array shorter than the GPU's, with the GPU's the right
//       length): a row; R10 and R21 (the order of the CPU parts loop and the clean route loop, and the route taken from the parts' frame): a handle whose capture is 0.5 ms slower at every call, so the two loops read differently; H15 and H28 (the wait
//       after the renders and after the upload not awaited): the fake's wait takes a timer tick now, not a microtask, so a missing await shows in the row that awaits the handle.
//     tools/ship/flyCaptureCost.mjs: 199 mutants, 181 red, 18 green. Rows added: C17 (the ball object not frozen), D7 (a device name never in the adapter text), O33 (readOptions called with no flag set), R18 (a page that said not ok but handed a
//       report), R21 (an error before a reason), R41 (the page's own errors dropped from the JSON). G14, G18, G20 and G23 (the page's target size, background, eye and face view-projection): the coarse agreement of the two routes and the mean
//       luminance against the answer key (the added numbers above). G22 (far plane 50 instead of 400): changes only about 0.0035 of the mean, below the key check's 0.01, so a row on the text of the page script's wiring; G21 (the near plane 0.05 written as
//       a literal) is the same text row and EQUIVALENT in behaviour, FIELD.near being 0.05. NOT KILLED and said plainly: G9 (the canvas's size, with an offscreen device it does not matter), G12 (an error message cut to 3 characters: only seen when the
//       device reports an error, and a good run has none), G15 (the target made without render: true: on this box the canvas format is the same rgba8unorm the plain texture gets, so it works here; whether it fails where the canvas is bgra8unorm, as the
//       rig's may be, I have not seen), G30 (the errors list not returned: same reason as G12), G32 and G33 (the handle and the device not destroyed just before the page closes).
//   FINAL SWEEP, the three lists again (127 + 205 + 199 = 531 mutants: the first lists, 14 new mutants of the picture's content in the accuracy check and its report line, four anchors moved by that edit) against the final gate (177 rows):
//     brain/flyLumaPass.mjs 127 red of 127; brain/flyCaptureTiming.mjs 204 red of 205 (A8, equivalent); tools/ship/flyCaptureCost.mjs 193 red of 199 (G9, G12, G15, G30, G32, G33, as above). 524 red, 7 green in all: 1 equivalent, 6 not killed.
//     Red only through the gate's own uncaught-exception row (the exception's text naming the effect, the gate losing the rest of its rows for that mutant): 9 of the luma ones, 7 of the timing ones, 12 of the tool ones.
//     Files restored byte-identical after every mutant (the harness checks the md5 each time); the md5s the sweeps ran on: flyLumaPass.mjs 204a1bf1ea1bae5437d386f4a45c39a3, flyCaptureTiming.mjs 85076581d93b2fd09f8b85fa3e366872,
//       flyCaptureCost.mjs dd34cb8c4918d460cd7dc2cd2d46351d.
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
import { faceTexelDir } from "../../render/cubeBake.js";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyCaptureCost.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
// A gate that ends without reaching its summary must not read as a pass: the summary is the last thing printed, and an exit before it is a red row of its own.
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// The files under test are imported AFTER the guard above is in place (a static import is evaluated first).
const X = await import("./flyCaptureCost.mjs");
const L = await import("../../brain/flyLumaPass.mjs");
const T = await import("../../brain/flyCaptureTiming.mjs");
const B = await import("./flyGatherBench.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyCaptureCost-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyCaptureCost-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
const yieldOnce = () => Promise.resolve();
/** THE ANSWER KEY'S MEAN: the mean luminance of the cube a size x size capture of the registered scene would hold, by ray casting each texel centre through flyEngineView's own key (lumaAlong). What the page's picture is read against, so that two routes that agree about an empty or wrong picture do not pass. */
const keyMean = (size, scene, eye) => { let t = 0; for (let f = 0; f < 6; f++) for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) t += V.lumaAlong(scene, eye, faceTexelDir(f, i, j, size)); return t / (6 * size * size); };
/** The double just above x, and just below it: the edges of a threshold are exact doubles, not decimals. */
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);

// ============================================================================================================================================
sec("1. THE CONSTANTS AND THE OPTIONS");
{
    ok("the defaults are 256, 20 and 3, frozen, and the command's are the module's", Object.isFrozen(T.CAPTURE_DEFAULTS) && eq(T.CAPTURE_DEFAULTS, { size: 256, reps: 20, warmup: 3 }) && X.COST_DEFAULTS === T.CAPTURE_DEFAULTS);
    ok("the thresholds of register 16 are in one frozen place, as registered", Object.isFrozen(T.CAPTURE_THRESHOLDS) && eq(T.CAPTURE_THRESHOLDS, { accuracyMax: 1e-6, sumTol: 0.10, captureMs: 8, captureOverRender: 2, cpuLoMs: 10, cpuHiMs: 35, passMs: 1, gpuOverCpu: 0.35, gpuMs: 6, packMs: 4 }));
    ok("the three parts of the CPU route, in order and frozen: capture, pack, upload", Object.isFrozen(T.CPU_PARTS) && T.CPU_PARTS.join() === "capture,pack,upload");
    ok("the gather's reference numbers are register 15.3's (dispatch alone 0.61, read 0.35, unpack 0.34), frozen, and say where they come from", Object.isFrozen(T.GATHER_REF) && T.GATHER_REF.dispatchAloneMs === 0.61 && T.GATHER_REF.readMs === 0.35 && T.GATHER_REF.unpackMs === 0.34 && /register 15\.3/.test(T.GATHER_REF.source));
    ok("the luminance pass: workgroup 8, 6 x size x size words, ceil(size / 8) workgroups each way", L.LUMA_WORKGROUP === 8 && L.lumaWords(256) === 393216 && L.lumaWords(10) === 600 && eq(L.lumaDispatch(256), { x: 32, y: 32 }) && eq(L.lumaDispatch(10), { x: 2, y: 2 }) && eq(L.lumaDispatch(8), { x: 1, y: 1 }) && eq(L.lumaDispatch(9), { x: 2, y: 2 }) && eq(L.lumaDispatch(1), { x: 1, y: 1 }));
    ok("the WGSL: the Rec. 709 weights, the textureLoad, the row flip (n - 1 - y), the face offset, the bounds guard, workgroup (8, 8), and it is ASCII", /0\.2126 \* c\.r \+ 0\.7152 \* c\.g \+ 0\.0722 \* c\.b/.test(L.LUMA_WGSL) && /textureLoad\(src, vec2<i32>\(i32\(g\.x\), i32\(g\.y\)\), 0\)/.test(L.LUMA_WGSL) && /luma\[p\.face \* p\.n \* p\.n \+ \(p\.n - 1u - g\.y\) \* p\.n \+ g\.x\]/.test(L.LUMA_WGSL) && /if \(g\.x >= p\.n \|\| g\.y >= p\.n\) \{ return; \}/.test(L.LUMA_WGSL) && /@workgroup_size\(8, 8\)/.test(L.LUMA_WGSL) && !/[^\x00-\x7F]/.test(L.LUMA_WGSL));
    ok("the weights are flyEngineView.lumaOf's (a white texel is 1, a pure green is 0.7152)", V.lumaOf(1, 1, 1) === 0.2126 + 0.7152 + 0.0722 && V.lumaOf(0, 1, 0) === 0.7152);
    ok("the command's spec: --size, --reps, --warmup (numbers), --out (a path), --json and --hardware (flags); frozen", Object.isFrozen(X.COST_SPEC) && eq(X.COST_SPEC, { values: { "--size": "number", "--reps": "number", "--warmup": "number", "--out": "path" }, flags: ["--json", "--hardware"] }));
    const R = (v, f = []) => X.readOptions(v, new Set(f));
    ok("readOptions with no flag set at all (called with the values only) is the same as an empty one (ADDED AFTER THE FIRST SWEEP: a mutant that required the second argument survived)", eq(X.readOptions({}), R({})) && X.readOptions({}).ok === true && X.readOptions({ "--size": 64 }).opts.size === 64);
    ok("readOptions: nothing given is the defaults (256, 20, 3), no hardware, no json, no out", eq(R({}), { ok: true, opts: { size: 256, reps: 20, warmup: 3, hardware: false, json: false, out: null } }));
    ok("readOptions: what is given is used, and the flags are read", eq(R({ "--size": 64, "--reps": 5, "--warmup": 2, "--out": "x.json" }, ["--json", "--hardware"]), { ok: true, opts: { size: 64, reps: 5, warmup: 2, hardware: true, json: true, out: "x.json" } }));
    ok("readOptions: --hardware alone is hardware and not json, --json alone the reverse", R({}, ["--hardware"]).opts.hardware === true && R({}, ["--hardware"]).opts.json === false && R({}, ["--json"]).opts.json === true && R({}, ["--json"]).opts.hardware === false);
    ok("readOptions: the size is a whole number from 8 to 1024 (8 and 1024 pass, 7, 1025 and 8.5 are refused, naming --size)", R({ "--size": 8 }).ok && R({ "--size": 1024 }).ok && [7, 1025, 8.5].every((s) => { const r = R({ "--size": s }); return !r.ok && /--size/.test(r.message) && /8 to 1024/.test(r.message); }));
    ok("readOptions: the reps are a whole number from 1 to 1000 (1 and 1000 pass; 0, 1001 and 2.5 are refused, naming --reps)", R({ "--reps": 1 }).ok && R({ "--reps": 1000 }).ok && [0, 1001, 2.5].every((s) => { const r = R({ "--reps": s }); return !r.ok && /--reps/.test(r.message); }));
    ok("readOptions: the warm-up is a whole number from 1 to 1000 (1 and 1000 pass; 0, 1001 and 0.5 are refused, naming --warmup)", R({ "--warmup": 1 }).ok && R({ "--warmup": 1000 }).ok && [0, 1001, 0.5].every((s) => { const r = R({ "--warmup": s }); return !r.ok && /--warmup/.test(r.message); }));
    ok("describeAdapter: the vendor, architecture, device and description that exist, joined by spaces; unnamed and absent adapters say so", X.describeAdapter({ vendor: "nvidia", architecture: "pascal", device: null, description: "D3D12 driver 1" }) === "nvidia pascal D3D12 driver 1" && X.describeAdapter({ vendor: "nvidia", architecture: "pascal", device: "gtx 1080", description: "D3D12 driver 1" }) === "nvidia pascal gtx 1080 D3D12 driver 1" && X.describeAdapter({ vendor: "google", architecture: "swiftshader" }) === "google swiftshader" && /unknown \(no name\)/.test(X.describeAdapter({})) && /unknown \(the harness could not describe it\)/.test(X.describeAdapter(null)));
    ok("the scene is stage 1's: pose P1 (forward 0.5, 0.2, -0.84, roll 25), the ball at azimuth 60, elevation 10, 6 cm, radius 1.5", Object.isFrozen(X.COST_SCENE) && Object.isFrozen(X.COST_SCENE.ball) && eq(X.COST_SCENE, { forward: [0.5, 0.2, -0.84], rollDeg: 25, ball: { az: 60, el: 10, dist: 6, r: 1.5 } }));
    ok("costScene() is that scene and its eye, serialisable: one ball of radius 1.5 on the ground, the eye P1's", holds(() => { const P = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), s = X.costScene(); return eq(s.eye, P.eye) && s.scene.ground === true && s.scene.balls.length === 1 && s.scene.balls[0].r === 1.5 && eq(s.scene.balls[0].c, V.bodyAt(P, 60, 10, 6, 1.5).c) && eq(JSON.parse(JSON.stringify(s)), s); }));
    ok("the page's time allowed is 600 s", X.PAGE_TIMEOUT_MS === 600000);
    const src = ["brain/flyLumaPass.mjs", "brain/flyCaptureTiming.mjs", "tools/ship/flyCaptureCost.mjs", "tools/ship/flyCaptureCost-selfcheck.mjs"].map((f) => fs.readFileSync(path.join(ENG, f), "utf8"));
    ok("the four files are ASCII only", src.every((s) => !/[^\x00-\x7F]/.test(s)));
    ok("the page's script is the source of an async function of one argument", holds(() => { const f = (0, eval)("(" + X.PAGE_SCRIPT + ")"); return typeof f === "function" && f.constructor.name === "AsyncFunction" && f.length === 1; }));
    ok("the page's script imports the engine's device, the field, the pass, the timing module, the gather's packing and the capture, and runs the registered loops with the argument's size, reps and warm-up", ["/gfx/device.js", "/brain/flyEngineView.mjs", "/brain/flyLumaPass.mjs", "/brain/flyCaptureTiming.mjs", "/brain/flyGatherWgsl.mjs", "/render/liveCubeCapture.mjs"].every((p) => X.PAGE_SCRIPT.includes(`import("${p}")`)) && X.PAGE_SCRIPT.includes("T.runCapture(h, { size: a.size, reps: a.reps, warmup: a.warmup })") && X.PAGE_SCRIPT.includes("backend: \"webgpu\", offscreen: true") && X.PAGE_SCRIPT.includes("uncapturederror"));
    ok("the page's script draws and captures with the FIELD's own near and far and its sky as the background (the text of the wiring; a far plane of 50 instead of 400 changes only about 0.0035 of the picture's mean, below the answer-key check's 0.01, so the value check cannot see it; ADDED AFTER THE SECOND SWEEP)", X.PAGE_SCRIPT.includes("near: V.FIELD.near, far: V.FIELD.far") && X.PAGE_SCRIPT.includes("const bg = [V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255, 1]") && X.PAGE_SCRIPT.includes("background: bg"));
}

// ============================================================================================================================================
sec("2. THE LUMINANCE PASS, against scripted device objects");
const FU = { STORAGE: 1, COPY_SRC: 2, COPY_DST: 4, UNIFORM: 8, MAP_READ: 16 }, FM = { READ: "READ!" };
const mkGpu = ({ messages = [], mapped = null, throwOnDestroy = false } = {}) => {
    const log = [], bufs = [], ops = [];
    const gpu = {
        log, bufs, ops,
        createShaderModule({ code }) { log.push("module"); gpu.code = code; return { async getCompilationInfo() { await yieldOnce(); log.push("info"); return { messages }; } }; },
        createComputePipeline(d) { log.push("pipeline:" + d.layout + ":" + d.compute.entryPoint); gpu.pipe = { getBindGroupLayout: (i) => ({ layoutOf: i }) }; return gpu.pipe; },
        createBuffer(d) { const b = { id: bufs.length, size: d.size, usage: d.usage, destroyed: 0, unmapped: 0, async mapAsync(m) { await yieldOnce(); b.mapMode = m; b.mappedAt = log.length; }, getMappedRange() { return mapped ? mapped.slice(0) : new ArrayBuffer(d.size); }, unmap() { b.unmapped++; }, destroy() { b.destroyed++; if (throwOnDestroy) throw new Error("gone"); } }; bufs.push(b); return b; },
        createBindGroup(d) { const g = { layout: d.layout, entries: d.entries }; gpu.groups = (gpu.groups || []).concat([g]); return g; },
        createCommandEncoder() { const e = { copies: [] }; return { beginComputePass() { const p = { calls: [] }; e.pass = p; return { setPipeline(x) { p.calls.push(["pipeline", x]); }, setBindGroup(i, g) { p.calls.push(["group", i, g]); }, dispatchWorkgroups(x, y) { p.calls.push(["dispatch", x, y]); }, end() { p.calls.push(["end"]); } }; }, copyBufferToBuffer(...a) { e.copies.push(a); }, finish() { return e; } }; },
        queue: { writeBuffer(b, off, data) { ops.push(["write", b.id, off, Array.from(data)]); }, submit(cmds) { ops.push(["submit", cmds]); } },
    };
    return gpu;
};
const FT = { view: { fake: "view" } };
{
    const gpu = mkGpu(), pass = await L.createLumaPass({ gpu, target: FT, size: 20, U: FU, M: FM });
    ok("createLumaPass: compiles the WGSL once (a module, then its compilation info), makes an `auto`-layout compute pipeline with the entry point main, in that order", eq(gpu.log, ["module", "info", "pipeline:auto:main"]) && gpu.code === L.LUMA_WGSL, gpu.log.join(","));
    ok("createLumaPass: the luminance buffer is 6 x 20 x 20 words = 9600 bytes of usage STORAGE | COPY_SRC | COPY_DST, and it is the one the pass hands back", pass.words === 2400 && pass.size === 20 && pass.buffer === gpu.bufs[0] && gpu.bufs[0].size === 9600 && gpu.bufs[0].usage === (FU.STORAGE | FU.COPY_SRC | FU.COPY_DST), `${gpu.bufs[0].size} bytes, usage ${gpu.bufs[0].usage}`);
    ok("createLumaPass: six uniform buffers of 16 bytes (UNIFORM | COPY_DST), each written once at creation with [face, size, 0, 0] as u32 words", gpu.bufs.length === 7 && gpu.bufs.slice(1).every((b) => b.size === 16 && b.usage === (FU.UNIFORM | FU.COPY_DST)) && eq(gpu.ops.filter((o) => o[0] === "write").map((o) => [o[1], o[2], o[3]]), [1, 2, 3, 4, 5, 6].map((id, f) => [id, 0, [f, 20, 0, 0]])));
    ok("createLumaPass: six bind groups on the pipeline's layout 0, each binding 0 the target's view, 1 the luminance buffer, 2 its own face's uniform buffer", gpu.groups.length === 6 && gpu.groups.every((g, f) => eq(g.layout, { layoutOf: 0 }) && g.entries.length === 3 && g.entries[0].binding === 0 && g.entries[0].resource === FT.view && g.entries[1].binding === 1 && g.entries[1].resource.buffer === gpu.bufs[0] && g.entries[2].binding === 2 && g.entries[2].resource.buffer === gpu.bufs[1 + f]));
    gpu.ops.length = 0; pass.run(3);
    const sub = gpu.ops.filter((o) => o[0] === "submit");
    ok("run(3) submits ONE command buffer holding one compute pass: the pipeline, the bind group of face 3 at index 0, a dispatch of ceil(20 / 8) = 3 by 3 workgroups, end -- and nothing else (no write, no copy)", sub.length === 1 && gpu.ops.length === 1 && sub[0][1].length === 1 && eq(sub[0][1][0].pass.calls.map((c) => c[0]), ["pipeline", "group", "dispatch", "end"]) && sub[0][1][0].pass.calls[0][1] === gpu.pipe && sub[0][1][0].pass.calls[1][1] === 0 && sub[0][1][0].pass.calls[1][2] === gpu.groups[3] && sub[0][1][0].pass.calls[2][1] === 3 && sub[0][1][0].pass.calls[2][2] === 3 && sub[0][1][0].copies.length === 0);
    ok("run: every face 0 to 5 uses its own bind group", await (async () => { let good = true; for (let f = 0; f < 6; f++) { gpu.ops.length = 0; pass.run(f); good = good && gpu.ops[0][1][0].pass.calls[1][2] === gpu.groups[f]; } return good; })());
    ok("run refuses a face that is not a whole number from 0 to 5 (-1, 6, 1.5, 'a'), naming the face, before it submits", (() => { gpu.ops.length = 0; const bad = [-1, 6, 1.5, "a", undefined]; const all = bad.every((f) => { try { pass.run(f); return false; } catch (e) { return /createLumaPass\.run: face /.test(e.message) && /0 to 5/.test(e.message); } }); return all && gpu.ops.length === 0; })());
}
{
    const gpu = mkGpu({ messages: [{ type: "warning", lineNum: 1, linePos: 1, message: "just a warning" }] });
    const pass = await L.createLumaPass({ gpu, target: FT, size: 8, U: FU, M: FM });
    ok("createLumaPass: a warning in the compilation info is not an error (the pass is made)", pass.words === 384 && gpu.log.includes("pipeline:auto:main"));
    const g2 = mkGpu({ messages: [{ type: "warning", lineNum: 1, linePos: 1, message: "w" }, { type: "error", lineNum: 3, linePos: 5, message: "boom" }, { type: "error", lineNum: 7, linePos: 2, message: "bang" }] });
    ok("createLumaPass: an error in the compilation info throws, listing each error as line:column message and not the warning, BEFORE any pipeline or buffer is made", await rejectsWith(() => L.createLumaPass({ gpu: g2, target: FT, size: 8, U: FU, M: FM }), /^createLumaPass: the WGSL did not compile: 3:5 boom \| 7:2 bang$/) && !g2.log.some((l) => l.startsWith("pipeline")) && g2.bufs.length === 0);
    const g3 = mkGpu({ messages: [{ type: "error", lineNum: 4, linePos: 9, message: "only one" }] });
    ok("createLumaPass: ONE error in the compilation info is enough to throw, and the message lists just it (ADDED AFTER THE FIRST SWEEP: a mutant that wanted two errors survived a gate whose only error row had two)", await rejectsWith(() => L.createLumaPass({ gpu: g3, target: FT, size: 8, U: FU, M: FM }), /^createLumaPass: the WGSL did not compile: 4:9 only one$/) && g3.bufs.length === 0);
}
{
    const mk = () => mkGpu();
    const refuse = async (opts, re) => rejectsWith(() => L.createLumaPass(opts), re);
    ok("createLumaPass refuses, naming itself: no argument, a gpu that is not a device, a target with no view, a size that is not a whole number of at least 1, no usage or map-mode tables", await refuse(undefined, /createLumaPass: gpu is not a GPUDevice/) && await refuse({ gpu: {}, target: FT, size: 8, U: FU, M: FM }, /gpu is not a GPUDevice/) && await refuse({ gpu: mk(), target: {}, size: 8, U: FU, M: FM }, /target needs a view/) && await refuse({ gpu: mk(), size: 8, U: FU, M: FM }, /target needs a view/) && await refuse({ gpu: mk(), target: FT, size: 0, U: FU, M: FM }, /size 0 -- a whole number, at least 1/) && await refuse({ gpu: mk(), target: FT, size: 2.5, U: FU, M: FM }, /size 2\.5/) && await refuse({ gpu: mk(), target: FT, size: 8, U: null, M: FM }, /GPUBufferUsage and GPUMapMode are needed/) && await refuse({ gpu: mk(), target: FT, size: 8, U: FU, M: null }, /GPUBufferUsage and GPUMapMode are needed/));
    ok("createLumaPass accepts a size of 1 (the smallest) and makes nothing before a refusal (no buffer for a refused size)", await (async () => { const g = mk(); const p = await L.createLumaPass({ gpu: g, target: FT, size: 1, U: FU, M: FM }); const g2 = mk(); await refuse({ gpu: g2, target: FT, size: 0, U: FU, M: FM }, /size/); return p.words === 6 && g2.bufs.length === 0 && g2.log.length === 0; })());
}
{
    // read-back: the staging buffer, the copy, the map, a COPY of the mapped bytes, the unmap and the destroy
    const words = new Float32Array([0.25, 0.5, 0.75, 1, 1.25, 1.5]);
    const gpu = mkGpu({ mapped: words.buffer }), pass = await L.createLumaPass({ gpu, target: FT, size: 1, U: FU, M: FM });
    gpu.ops.length = 0;
    const out = await pass.readBack(), st = gpu.bufs[gpu.bufs.length - 1];
    ok("readBack: a staging buffer of the same bytes (24) with usage MAP_READ | COPY_DST, one copy buffer 0 to staging 0 of 24 bytes, submitted once", st.size === 24 && st.usage === (FU.MAP_READ | FU.COPY_DST) && eq(gpu.ops.map((o) => o[0]), ["submit"]) && gpu.ops[0][1][0].copies.length === 1 && gpu.ops[0][1][0].copies[0][0] === gpu.bufs[0] && gpu.ops[0][1][0].copies[0][1] === 0 && gpu.ops[0][1][0].copies[0][2] === st && gpu.ops[0][1][0].copies[0][3] === 0 && gpu.ops[0][1][0].copies[0][4] === 24);
    ok("readBack: the staging buffer is mapped for READ, awaited (the words are there when it returns), unmapped once and destroyed once", st.mapMode === "READ!" && out instanceof Float32Array && same(out, words) && st.unmapped === 1 && st.destroyed === 1);
    ok("readBack: the result is a COPY, not a view on the mapped memory (changing the mapped bytes afterwards does not change it)", await (async () => { const buf = new Float32Array([1, 2, 3, 4, 5, 6]).buffer, g = mkGpu(); g.createBuffer = ((orig) => (d) => { const b = orig(d); b.getMappedRange = () => buf; return b; })(g.createBuffer); const p = await L.createLumaPass({ gpu: g, target: FT, size: 1, U: FU, M: FM }); const o = await p.readBack(); new Float32Array(buf)[0] = 99; return o[0] === 1; })());
    ok("destroy destroys the luminance buffer and the six uniform buffers, once each, and a buffer that throws on destroy does not stop it", await (async () => { const g = mkGpu({ throwOnDestroy: true }), p = await L.createLumaPass({ gpu: g, target: FT, size: 1, U: FU, M: FM }); p.destroy(); return g.bufs.length === 7 && g.bufs.every((b) => b.destroyed === 1); })() && await (async () => { const g = mkGpu(), p = await L.createLumaPass({ gpu: g, target: FT, size: 1, U: FU, M: FM }); p.destroy(); return g.bufs.every((b) => b.destroyed === 1); })());
}

// ============================================================================================================================================
sec("3. THE LUMINANCE PASS, on node-webgpu with exact bytes");
let OD = null;
{
    OD = await B.openDevice({});
    if (OD.skipped) say("no node-webgpu device on this machine (" + OD.reason + "): this section is skipped; every other section ran");
    else {
        const { dev, U, M } = OD, TEX = { COPY_SRC: 1, COPY_DST: 2, TEXTURE_BINDING: 4 };   // the WebGPU spec's values
        const N = 10, FACE = (f, col, row) => [(col * 25 + f * 7) % 256, (row * 23 + f * 11) % 256, (col * row + f * 13) % 256, 255];
        const makeTarget = (format) => { const tex = dev.createTexture({ size: [N, N], format, usage: TEX.TEXTURE_BINDING | TEX.COPY_DST }); return { tex, view: tex.createView() }; };
        const fillFace = (target, format, f) => { const bytes = new Uint8Array(N * N * 4); for (let row = 0; row < N; row++) for (let col = 0; col < N; col++) { const [r, g, b, a] = FACE(f, col, row), o = (row * N + col) * 4; if (format === "bgra8unorm") { bytes[o] = b; bytes[o + 1] = g; bytes[o + 2] = r; } else { bytes[o] = r; bytes[o + 1] = g; bytes[o + 2] = b; } bytes[o + 3] = a; } dev.queue.writeTexture({ texture: target.tex }, bytes, { bytesPerRow: N * 4, rowsPerImage: N }, [N, N]); };
        // the expected: captureLiveCubemap's own unpack (a readback's row 0 is the top; the cube's v increases upward; px / 255) and flyGatherWgsl.packLuma
        const expected = () => { const faces = []; for (let f = 0; f < 6; f++) { const out = new Float32Array(N * N * 3); for (let row = 0; row < N; row++) { const j = N - 1 - row; for (let col = 0; col < N; col++) { const [r, g, b] = FACE(f, col, row), o = (j * N + col) * 3; out[o] = r / 255; out[o + 1] = g / 255; out[o + 2] = b / 255; } } faces.push(out); } return G.packLuma({ level: 0, roughness: 0, alpha: 0, size: N, faces }); };
        for (const format of ["rgba8unorm", "bgra8unorm"]) {
            const target = makeTarget(format);
            const pass = await L.createLumaPass({ gpu: dev, target, size: N, U, M });
            for (let f = 0; f < 6; f++) { fillFace(target, format, f); pass.run(f); }
            const got = await pass.readBack(), want = expected();
            let max = 0, bad = 0; for (let k = 0; k < want.length; k++) { const d = Math.abs(got[k] - want[k]); if (!(d <= max)) max = d; if (!(d <= 1e-6)) bad++; }
            ok(`${format}: the six faces, one run each after its own bytes, come back as flyGatherWgsl.packLuma of the same bytes unpacked the way captureLiveCubemap unpacks them (all ${want.length} words within 1e-6; a bgra texture is read as its logical r, g, b and so needs no swizzle)`, got.length === want.length && bad === 0 && want.some((v) => v > 0.1), `${bad} words off, the largest difference ${max.toExponential(2)}`);
            ok(`${format}: the face order is the buffer's: face f of the buffer holds what was in the target when run(f) ran (the six faces are all different)`, (() => { const faces = Array.from({ length: 6 }, (_, f) => Array.from(got.slice(f * N * N, (f + 1) * N * N))); return faces.every((a, f) => faces.every((b, g) => f === g || !eq(a, b))); })());
            pass.destroy(); target.tex.destroy();
        }
        {
            const target = makeTarget("rgba8unorm"), pass = await L.createLumaPass({ gpu: dev, target, size: N, U, M });
            dev.queue.writeBuffer(pass.buffer, 0, new Float32Array(6 * N * N).fill(-7));
            fillFace(target, "rgba8unorm", 2); pass.run(2);
            const got = await pass.readBack(), want = expected();
            const inFace = (f) => got.slice(f * N * N, (f + 1) * N * N);
            ok("run(2) writes face 2's 100 words and ONLY those: every other word still holds the -7 written before (the 8 x 8 workgroups overhang a size of 10, so the bounds guard is read here: without it the overhanging threads write into their neighbours)", Array.from(inFace(2)).every((v, k) => Math.abs(v - want[2 * N * N + k]) <= 1e-6) && [0, 1, 3, 4, 5].every((f) => Array.from(inFace(f)).every((v) => v === -7)));
            pass.destroy(); target.tex.destroy();
        }
        {
            const target = makeTarget("rgba8unorm"), pass = await L.createLumaPass({ gpu: dev, target, size: N, U, M });
            const bytes = new Uint8Array(N * N * 4); bytes.fill(255); dev.queue.writeTexture({ texture: target.tex }, bytes, { bytesPerRow: N * 4, rowsPerImage: N }, [N, N]);
            pass.run(0); const w = await pass.readBack();
            const wsum = 0.2126 + 0.7152 + 0.0722;
            ok("a white target gives the sum of the weights in every word of the face (about 1), and the five faces not run stay zero (a new buffer is zeroed)", Array.from(w.slice(0, N * N)).every((v) => Math.abs(v - wsum) <= 1e-6) && Array.from(w.slice(N * N)).every((v) => v === 0), `${w[0]}`);
            const g = new Uint8Array(N * N * 4); for (let k = 0; k < N * N; k++) { g[4 * k + 1] = 255; g[4 * k + 3] = 255; } dev.queue.writeTexture({ texture: target.tex }, g, { bytesPerRow: N * 4, rowsPerImage: N }, [N, N]);
            pass.run(1); const w2 = await pass.readBack();
            ok("a pure green target gives 0.7152 (the green weight alone), so the weights are the right way round", Array.from(w2.slice(N * N, 2 * N * N)).every((v) => Math.abs(v - 0.7152) <= 1e-6));
            const r = new Uint8Array(N * N * 4); for (let k = 0; k < N * N; k++) { r[4 * k] = 255; r[4 * k + 3] = 255; } dev.queue.writeTexture({ texture: target.tex }, r, { bytesPerRow: N * 4, rowsPerImage: N }, [N, N]);
            pass.run(2); const w3 = await pass.readBack();
            ok("a pure red target gives 0.2126", Array.from(w3.slice(2 * N * N, 3 * N * N)).every((v) => Math.abs(v - 0.2126) <= 1e-6));
            const b = new Uint8Array(N * N * 4); for (let k = 0; k < N * N; k++) { b[4 * k + 2] = 255; b[4 * k + 3] = 255; } dev.queue.writeTexture({ texture: target.tex }, b, { bytesPerRow: N * 4, rowsPerImage: N }, [N, N]);
            pass.run(3); const w4 = await pass.readBack();
            ok("a pure blue target gives 0.0722", Array.from(w4.slice(3 * N * N, 4 * N * N)).every((v) => Math.abs(v - 0.0722) <= 1e-6));
            pass.destroy(); target.tex.destroy();
        }
        {
            const N2 = 16, target = (() => { const tex = dev.createTexture({ size: [N2, N2], format: "rgba8unorm", usage: TEX.TEXTURE_BINDING | TEX.COPY_DST }); return { tex, view: tex.createView() }; })(), pass = await L.createLumaPass({ gpu: dev, target, size: N2, U, M });
            const bytes = new Uint8Array(N2 * N2 * 4); for (let row = 0; row < N2; row++) for (let col = 0; col < N2; col++) { const o = (row * N2 + col) * 4; bytes[o + 1] = row === 0 && col === 0 ? 255 : 0; bytes[o + 3] = 255; }
            dev.queue.writeTexture({ texture: target.tex }, bytes, { bytesPerRow: N2 * 4, rowsPerImage: N2 }, [N2, N2]);
            pass.run(5); const w = await pass.readBack(), f5 = w.slice(5 * N2 * N2, 6 * N2 * N2);
            ok("the row flip, read on one texel: the target's top-left texel (column 0, row 0) lands at column 0 of the buffer's LAST row of that face (index (16 - 1) * 16 + 0 = 240 within face 5), and nowhere else", Math.abs(f5[240] - 0.7152) <= 1e-6 && Array.from(f5).every((v, k) => k === 240 || v === 0));
            pass.destroy(); target.tex.destroy();
        }
    }
}

// ============================================================================================================================================
sec("4. THE LOOPS, against a fake handle whose clock moves by a known step in each awaited call");
// the steps are binary fractions, so every sum and median below is exact
const STEP = { render: 2.5, capture: 14, pack: 3, upload: 2, gpu: 3, luma: 0.5 };
const mkLoop = (steps = STEP, readLuma = null) => {
    const log = [], c = { t: 0, reads: 0 };
    const h = {
        words: 4, now() { c.reads++; return c.t; },
        async renderFaces() { log.push("render"); await yieldOnce(); c.t += steps.render; },
        async capture() { log.push("capture"); await yieldOnce(); c.t += steps.capture; return { tag: "CUBE" + log.length }; },
        packCpu(cube) { log.push("pack:" + cube.tag); c.t += steps.pack; return new Float32Array([1, 2, 3]); },
        async upload(d) { log.push("upload:" + d.length); await yieldOnce(); c.t += steps.upload; },
        async gpuRoute() { log.push("gpu"); await yieldOnce(); c.t += steps.gpu; },
        async lumaAlone() { log.push("luma"); await yieldOnce(); c.t += steps.luma; },
        async readLuma() { log.push("readLuma"); await yieldOnce(); return readLuma ? readLuma() : new Float32Array([1, 2, 3, 4]); },
    };
    return { h, log, c };
};
{
    ok("summarize: the median of an odd count is the middle value, of an even count the mean of the two middle values; min, max and n (the input is not reordered)", holds(() => { const a = [5, 1, 3], s = T.summarize(a), e = T.summarize([4, 1, 3, 2]); return s.median === 3 && s.min === 1 && s.max === 5 && s.n === 3 && eq(a, [5, 1, 3]) && e.median === 2.5 && e.n === 4 && T.summarize([7]).median === 7; }));
    ok("summarize refuses an empty list and anything that is not an array, naming itself", await rejectsWith(() => T.summarize([]), /summarize: no times/) && await rejectsWith(() => T.summarize(undefined), /summarize: no times/) && await rejectsWith(() => T.summarize("abc"), /summarize: no times/));
    ok("summarize sorts as numbers, not as text (9 and 10 and 100)", T.summarize([100, 9, 10]).median === 10 && T.summarize([100, 9, 10]).min === 9);
}
{
    const Lp = mkLoop(), r = await T.timeCpuParts(Lp.h, { reps: 3, warmup: 2 });
    const frame = []; for (let i = 0; i < 5; i++) frame.push("capture", "pack:CUBE" + (3 * i + 1), "upload:3");
    ok("timeCpuParts: every frame, the warm-ups included, does capture, pack the cube that capture returned, upload what pack returned, in that order (2 warm-ups and 3 timed: 5 frames)", eq(Lp.log, frame), Lp.log.slice(0, 3).join(","));
    ok("timeCpuParts: each part's median is that part's own step (capture 14, pack 3, upload 2) over the 3 timed frames only", r.capture.median === 14 && r.pack.median === 3 && r.upload.median === 2 && [r.capture, r.pack, r.upload].every((s) => s.n === 3 && s.min === s.median && s.max === s.median));
    ok("timeCpuParts: the frame is the three parts of each frame added (19) over the 3 timed frames", r.frame.n === 3 && r.frame.median === 19 && r.frame.min === 19 && r.frame.max === 19);
    ok("timeCpuParts: the clock is read four times a frame (before the capture and after each of the three parts)", Lp.c.reads === 4 * 5);
    ok("timeCpuParts: it returns the last frame's cube (the fifth capture, the fake's 13th log entry)", r.cube.tag === "CUBE13", r.cube.tag);
    const steps = [1, 5, 3]; let i = 0;
    const U = mkLoop(); U.h.capture = async () => { U.log.push("capture"); await yieldOnce(); U.c.t += steps[i++ % 3]; return { tag: "x" }; };
    const ru = await T.timeCpuParts(U.h, { reps: 3, warmup: 0 });
    ok("timeCpuParts: an uneven part (captures of 1, 5 and 3 ms) has median 3, min 1, max 5, and the frame (captures plus the other 5) median 8, min 6, max 10", ru.capture.median === 3 && ru.capture.min === 1 && ru.capture.max === 5 && ru.frame.median === 8 && ru.frame.min === 6 && ru.frame.max === 10);
    const D = mkLoop(); await T.timeCpuParts(D.h);
    ok("timeCpuParts: with no options it does the defaults, 3 warm-ups and 20 timed frames (23)", D.log.filter((l) => l === "capture").length === 23);
}
{
    const Lp = mkLoop(), r = await T.timeCpuRoute(Lp.h, { reps: 3, warmup: 2 });
    ok("timeCpuRoute: the same three calls in the same order every frame (5 frames), the pack on the cube the capture returned", Lp.log.length === 15 && eq(Lp.log.slice(0, 3), ["capture", "pack:CUBE1", "upload:3"]) && Lp.log.every((l, k) => (k % 3 === 0 ? l === "capture" : k % 3 === 1 ? l.startsWith("pack:CUBE") : l === "upload:3")));
    ok("timeCpuRoute: the clock is read TWICE a frame, at its start and its end (no read lands between the parts), and a frame is 19 over the 3 timed frames", Lp.c.reads === 2 * 5 && r.n === 3 && r.median === 19 && r.min === 19 && r.max === 19);
    const D = mkLoop(); await T.timeCpuRoute(D.h);
    ok("timeCpuRoute: with no options 23 frames", D.log.filter((l) => l === "capture").length === 23);
    const A = mkLoop(); A.h.upload = (d) => { A.log.push("upload-not-awaited"); A.c.t += 100; }; A.h.capture = async () => { A.log.push("capture"); await yieldOnce(); A.c.t += 14; return { tag: "c" }; };
    const ra = await T.timeCpuRoute(A.h, { reps: 1, warmup: 0 });
    ok("timeCpuRoute: what the upload returns is awaited (a synchronous upload still counts, and the wait for a promise is inside the frame)", ra.median === 117);
}
for (const [name, fn, method, step] of [["timeRender", T.timeRender, "render", STEP.render], ["timeGpuRoute", T.timeGpuRoute, "gpu", STEP.gpu], ["timeLumaAlone", T.timeLumaAlone, "luma", STEP.luma]]) {
    const Lp = mkLoop(), r = await fn(Lp.h, { reps: 3, warmup: 2 });
    ok(`${name}: calls only ${method === "render" ? "renderFaces" : method === "gpu" ? "gpuRoute" : "lumaAlone"}, once a frame, 5 frames (2 warm-ups, 3 timed); the clock twice a frame; the median is its step (${step}) over the 3 timed frames`, Lp.log.length === 5 && Lp.log.every((l) => l === method) && Lp.c.reads === 10 && r.n === 3 && r.median === step && r.min === step && r.max === step);
    const D = mkLoop(); await fn(D.h);
    ok(`${name}: with no options 23 calls (3 warm-ups, 20 timed)`, D.log.length === 23);
    ok(`${name}: the call is awaited (a frame that yields before it acts is timed whole)`, await (async () => { const A = mkLoop({ ...STEP, [method]: 9 }); const rr = await fn(A.h, { reps: 2, warmup: 0 }); return rr.median === 9; })());
}
{
    const refusals = [[{ reps: 0 }, /reps/], [{ reps: 1.5 }, /reps/], [{ warmup: -1 }, /warmup/], [{ warmup: 0.5 }, /warmup/]];
    for (const [name, fn] of [["timeCpuParts", T.timeCpuParts], ["timeCpuRoute", T.timeCpuRoute], ["timeRender", T.timeRender], ["timeGpuRoute", T.timeGpuRoute], ["timeLumaAlone", T.timeLumaAlone], ["runCapture", T.runCapture]]) {
        ok(`${name}: refuses 0 or 1.5 reps and a negative or fractional warm-up, naming the function and the option, BEFORE it calls anything`, await (async () => { let allOk = true; for (const [o, re] of refusals) { const Lp = mkLoop(); allOk = allOk && await rejectsWith(() => fn(Lp.h, o), new RegExp("^" + name + ": .*" + re.source)) && Lp.log.length === 0 && Lp.c.reads === 0; } return allOk; })());
    }
    ok("no warm-up and one rep are allowed in each loop", await (async () => { const a = mkLoop(), b = mkLoop(), c = mkLoop(); const x = await T.timeCpuParts(a.h, { reps: 1, warmup: 0 }), y = await T.timeCpuRoute(b.h, { reps: 1, warmup: 0 }), z = await T.timeRender(c.h, { reps: 1, warmup: 0 }); return x.frame.n === 1 && y.n === 1 && z.n === 1 && a.log.length === 3 && b.log.length === 3 && c.log.length === 1; })());
}
{
    // the accuracy check
    const tol = T.CAPTURE_THRESHOLDS.accuracyMax;
    const acc = async (gpuV, cpuV, words = gpuV.length) => { const Lp = mkLoop(); Lp.h.words = words; Lp.h.readLuma = async () => { Lp.log.push("readLuma"); return Float32Array.from(gpuV); }; Lp.h.packCpu = (cube) => { Lp.log.push("pack:" + cube.tag); return Float64Array.from(cpuV); }; const a = await T.measureAccuracy(Lp.h); return { a, log: Lp.log }; };
    const e1 = await acc([1, 2, 3, 4], [1, 2, 3, 4]);
    ok("measureAccuracy: runs the GPU route, reads its luminance, captures a cube and packs it, in that order (once each)", eq(e1.log, ["gpu", "readLuma", "capture", "pack:CUBE3"]), e1.log.join(","));
    ok("measureAccuracy: identical arrays: the largest difference 0, none over, the lengths agree, n = 4, the tolerance is the registered 1e-6", e1.a.max === 0 && e1.a.over === 0 && e1.a.lengthOk === true && e1.a.n === 4 && e1.a.tol === 1e-6);
    ok("measureAccuracy: the picture's content is the CPU array's: the mean luminance (2.5 of [1, 2, 3, 4]) and how many values are above zero (4); [0, 2, 0, 4] has mean 1.5 and 2 above zero; a negative value is not above zero; the GPU's words are not what is averaged", e1.a.mean === 2.5 && e1.a.nonzero === 4 && (await acc([0, 0, 0, 0], [0, 2, 0, 4])).a.mean === 1.5 && (await acc([0, 0, 0, 0], [0, 2, 0, 4])).a.nonzero === 2 && (await acc([0, 0], [-1, 1])).a.nonzero === 1 && (await acc([9, 9, 9, 9], [1, 2, 3, 4])).a.mean === 2.5);
    const e2 = await acc([1, 2, 3, 4], [1, 2 + 5e-7, 3 + 2e-6, 4]);
    ok("measureAccuracy: differences of 5e-7 and 2e-6 give a largest difference of 2e-6 (to double precision) and ONE value over 1e-6", Math.abs(e2.a.max - 2e-6) < 1e-12 && e2.a.over === 1, `${e2.a.max}, ${e2.a.over} over`);
    const e3 = await acc([0, 0, 0], [0, 0, tol]);
    ok("measureAccuracy: a difference of exactly the tolerance is not over it", e3.a.over === 0 && e3.a.max === tol);
    const e4 = await acc([0, 0, 0], [0, 0, nextUp(tol)]);
    ok("measureAccuracy: a difference of the double above the tolerance is over it", e4.a.over === 1 && e4.a.max === nextUp(tol));
    const e5 = await acc([1, NaN, 3, 4], [1, 2, 3, 4]);
    ok("measureAccuracy: a NaN in the GPU's words is counted as over, and the largest difference is NaN (a later finite word does not hide it)", e5.a.over === 1 && Number.isNaN(e5.a.max));
    const e6 = await acc([1, 2, 3], [1, 2, 3, 4], 4);
    ok("measureAccuracy: arrays of different length are not agreeing (lengthOk false), n is the shorter", e6.a.lengthOk === false && e6.a.n === 3 && e6.a.mean === 2);
    const e7 = await acc([1, 2, 3, 4], [1, 2, 3, 4], 6);
    ok("measureAccuracy: the same length as each other but not the handle's word count is not agreeing either", e7.a.lengthOk === false && e7.a.n === 4);
    const e9 = await acc([1, 2, 3, 4], [1, 2, 3], 4);
    ok("measureAccuracy: a CPU array SHORTER than the GPU's, the GPU's being the handle's word count, is not agreeing (lengthOk false) and n is the shorter, 3 (ADDED AFTER THE FIRST SWEEP: two mutants survived without a case where the two lengths differ and the GPU's is the right one)", e9.a.lengthOk === false && e9.a.n === 3 && e9.a.mean === 2);
    const e8 = await acc([5, 2, 3, 4], [0, 2, 3, 4]);
    ok("measureAccuracy: the largest difference is the largest in either direction and wherever it is (the first word here), and the sign does not matter", e8.a.max === 5 && e8.a.over === 1 && (await acc([0, 2, 3, 4], [5, 2, 3, 4])).a.max === 5);
    ok("measureAccuracy: another tolerance can be given and is the one reported", await (async () => { const Lp = mkLoop(); Lp.h.packCpu = () => new Float32Array([1, 2, 3, 4]); const a = await T.measureAccuracy(Lp.h, { tol: 0.5 }); return a.tol === 0.5 && a.over === 0; })());
}
{
    const Lp = mkLoop(), r = await T.runCapture(Lp.h, { size: 128, reps: 1, warmup: 0 });
    ok("runCapture: the order is the register's: the six renders, the CPU parts, the clean CPU route, the GPU route, the pass alone, then the accuracy check (the GPU route, its read-back, a capture and a pack)", eq(Lp.log, ["render", "capture", "pack:CUBE2", "upload:3", "capture", "pack:CUBE5", "upload:3", "gpu", "luma", "gpu", "readLuma", "capture", "pack:CUBE12"]), Lp.log.join(","));
    ok("runCapture: returns the size, reps and warm-up it was given and the eight measurements, and no cube and no per-frame list", eq(Object.keys(r).sort(), ["accuracy", "cpuRoute", "framePartitioned", "gpuRoute", "lumaAlone", "parts", "render", "reps", "size", "warmup"]) && r.size === 128 && r.reps === 1 && r.warmup === 0 && eq(Object.keys(r.parts), ["capture", "pack", "upload"]));
    ok("runCapture: each measurement is the loop's own (render 2.5, capture 14, pack 3, upload 2, the partitioned and clean CPU route 19, GPU route 3, the pass alone 0.5)", r.render.median === 2.5 && r.parts.capture.median === 14 && r.parts.pack.median === 3 && r.parts.upload.median === 2 && r.framePartitioned.median === 19 && r.cpuRoute.median === 19 && r.gpuRoute.median === 3 && r.lumaAlone.median === 0.5);
    const Dr = mkLoop(); let kk = 0; Dr.h.capture = async () => { Dr.log.push("capture"); await yieldOnce(); Dr.c.t += 14 + 0.5 * kk++; return { tag: "CUBE" + Dr.log.length }; };
    const rr2 = await T.runCapture(Dr.h, { reps: 1, warmup: 0 });
    ok("runCapture: the CPU PARTS loop runs before the clean CPU route loop, and each result is its own loop's (a handle whose capture is 0.5 ms slower at every call: the parts' frame is 19 and the route's 19.5; ADDED AFTER THE FIRST SWEEP: two mutants, the order of the two loops and the route taken from the parts' frame, survived a handle that did not change)", rr2.framePartitioned.median === 19 && rr2.cpuRoute.median === 19.5 && rr2.parts.capture.median === 14, `${rr2.framePartitioned.median} and ${rr2.cpuRoute.median}`);
    const D = mkLoop(); const rd = await T.runCapture(D.h);
    ok("runCapture: with no options the size is 256 and the loops are the defaults (3 warm-ups, 20 timed)", rd.size === 256 && rd.reps === 20 && rd.warmup === 3 && D.log.filter((l) => l === "render").length === 23);
    ok("the report is JSON-clean: no function, no typed array", eq(JSON.parse(JSON.stringify(r)), r));
}

// ============================================================================================================================================
sec("5. THE FORECASTS AND THE REPORT");
const SM = (median, min = median, max = median) => ({ n: 20, median, min, max });
const BASE = () => ({ size: 256, reps: 20, warmup: 3, adapter: { name: "Fake GPU 9000" }, software: false,
    render: SM(2.5, 2.25, 3.75), parts: { capture: SM(14, 13.5, 16), pack: SM(3, 2.5, 3.5), upload: SM(2, 1.75, 2.5) }, framePartitioned: SM(19, 18.5, 22), cpuRoute: SM(19, 18.5, 21), gpuRoute: SM(3, 2.75, 4), lumaAlone: SM(0.5, 0.25, 0.75),
    accuracy: { n: 393216, max: 2.5e-7, over: 0, tol: 1e-6, lengthOk: true, mean: 0.4, nonzero: 393216 } });
const row = (r, id) => T.forecastRows(r).find((x) => x.id === id);
const withPart = (k, v) => { const r = BASE(); r.parts[k] = SM(v); return r; };
{
    const rows = T.forecastRows(BASE());
    ok("forecastRows: nine rows Q1 to Q9, in order, each with its text and a detail; all HELD on the base case (true, not just truthy)", eq(rows.map((x) => x.id), ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9"]) && rows.every((x) => x.held === true && typeof x.text === "string" && x.text.length > 10 && typeof x.detail === "string"), rows.map((x) => x.held).join());
    // Q1
    const q1 = (a) => { const r = BASE(); r.accuracy = { n: 393216, max: 2.5e-7, over: 0, tol: 1e-6, lengthOk: true, ...a }; return row(r, "Q1"); };
    ok("Q1: held at a largest difference of exactly 1e-6 with none over; missed at the double above", q1({ max: 1e-6 }).held === true && q1({ max: nextUp(1e-6) }).held === false);
    ok("Q1: missed when one value is over, however small the largest difference is; missed when the lengths differ (and the detail says so); missed on a NaN", q1({ over: 1 }).held === false && q1({ lengthOk: false }).held === false && /THE LENGTHS DIFFER/.test(q1({ lengthOk: false }).detail) && !/THE LENGTHS DIFFER/.test(q1({}).detail) && q1({ max: NaN }).held === false);
    ok("Q1's detail: the count of values, the largest difference and the count over the bound", q1({}).detail === "393216 values, the largest difference 2.50e-7, 0 over the bound", q1({}).detail);
    // Q2
    const q2 = (cpuRoute) => { const r = BASE(); r.cpuRoute = SM(cpuRoute); r.parts = { capture: SM(14), pack: SM(3), upload: SM(3) }; return row(r, "Q2"); };   // the sum is 20
    ok("Q2: the sum of the three medians (20) against the loop's: held at 20, 18.2 and 22 (the tolerance is 10 percent of the LOOP: a loop of 18.2 allows 1.82 and the sum is 1.8 away), missed at 18.1 (1.9 away, 1.81 allowed) and 22.5", q2(20).held === true && q2(18.2).held === true && q2(22).held === true && q2(18.1).held === false && q2(22.5).held === false);
    const q2e = (s, c) => { const r = BASE(); r.cpuRoute = SM(c); r.parts = { capture: SM(s), pack: SM(0), upload: SM(0) }; return row(r, "Q2"); };
    ok("Q2: the edge is `|sum - loop| <= 0.1 x loop`: held at a sum of exactly 22 against a loop of 20 (a difference of exactly 2 = 0.1 x 20), missed at the double above; held at 18 and missed at the double below", q2e(22, 20).held === true && q2e(nextUp(22), 20).held === false && q2e(18, 20).held === true && q2e(nextDown(18), 20).held === false);
    ok("Q2's detail: the sum, the loop and the ratio of the two", row(BASE(), "Q2").detail === "the sum 19.0 ms against the loop's 19.0, ratio 1.000", row(BASE(), "Q2").detail);
    // Q3 to Q9 edges
    const edges = [["Q3", (v) => withPart("capture", v), 8], ["Q6", (v) => { const r = BASE(); r.lumaAlone = SM(v); return r; }, 1], ["Q8", (v) => { const r = BASE(); r.gpuRoute = SM(v); return r; }, 6], ["Q9", (v) => withPart("pack", v), 4]];
    ok("Q3: the capture median >= 8 ms: held at exactly 8, missed at the double below", row(edges[0][1](8), "Q3").held === true && row(edges[0][1](nextDown(8)), "Q3").held === false);
    ok("Q6: the pass alone <= 1 ms: held at exactly 1, missed at the double above", row(edges[1][1](1), "Q6").held === true && row(edges[1][1](nextUp(1)), "Q6").held === false);
    ok("Q8: the GPU route <= 6 ms: held at exactly 6, missed at the double above", row(edges[2][1](6), "Q8").held === true && row(edges[2][1](nextUp(6)), "Q8").held === false);
    ok("Q9: packLuma <= 4 ms: held at exactly 4, missed at the double above", row(edges[3][1](4), "Q9").held === true && row(edges[3][1](nextUp(4)), "Q9").held === false);
    const q4 = (cap, ren) => { const r = BASE(); r.parts.capture = SM(cap); r.render = SM(ren); return row(r, "Q4"); };
    ok("Q4: the capture is at least twice the six renders: held at exactly twice (8 against 4), missed when the capture is the double below; missed when the render is the double above", q4(8, 4).held === true && q4(nextDown(8), 4).held === false && q4(8, nextUp(4)).held === false && q4(100, 4).held === true && q4(1, 4).held === false);
    const q5 = (c) => { const r = BASE(); r.cpuRoute = SM(c); return row(r, "Q5"); };
    ok("Q5: the CPU route between 10 and 35 ms inclusive: held at exactly 10 and exactly 35, missed at the double below 10 and the double above 35", q5(10).held === true && q5(35).held === true && q5(nextDown(10)).held === false && q5(nextUp(35)).held === false && q5(20).held === true && q5(1).held === false && q5(100).held === false);
    const q7 = (g, c) => { const r = BASE(); r.gpuRoute = SM(g); r.cpuRoute = SM(c); return row(r, "Q7"); };
    const lim = 0.35 * 20;
    ok("Q7: the GPU route at most 0.35 of the CPU route: held at exactly 0.35 x 20 (the double that product is), missed at the double above; a bigger CPU route moves the limit (0.35 x 40)", q7(lim, 20).held === true && q7(nextUp(lim), 20).held === false && q7(0.35 * 40, 40).held === true && q7(nextUp(0.35 * 40), 40).held === false && q7(lim, 40).held === true);
    ok("Q3 to Q9's details name their numbers (the capture, the ratios, the medians)", row(BASE(), "Q3").detail === "14.0 ms" && row(BASE(), "Q4").detail === "14.0 ms against 2.50, ratio 5.60" && row(BASE(), "Q5").detail === "19.0 ms" && row(BASE(), "Q6").detail === "0.50 ms" && row(BASE(), "Q7").detail === "3.00 ms against 19.0, ratio 0.158" && row(BASE(), "Q8").detail === "3.00 ms" && row(BASE(), "Q9").detail === "3.00 ms");
    // software
    const sw = BASE(); sw.software = true; const srows = T.forecastRows(sw);
    ok("on a software adapter Q3 to Q9 are NOT READ (held null, the detail says why, the text is kept) and Q1 and Q2 are graded as ever", srows.slice(2).every((x) => x.held === null && x.detail === "NOT READ: this adapter is software" && x.text.length > 10) && srows[0].held === true && srows[1].held === true);
    const sw2 = BASE(); sw2.software = true; sw2.accuracy.over = 3; sw2.cpuRoute = SM(40);
    ok("on a software adapter a missed Q1 and a missed Q2 are still missed (the verdicts are not hidden behind NOT READ)", T.forecastRows(sw2)[0].held === false && T.forecastRows(sw2)[1].held === false);
    const unknown = BASE(); unknown.software = true; unknown.adapter = { name: "unknown (the harness could not describe it)" };
    ok("an adapter that could not be described is software as far as the rows go (nothing is claimed about it)", T.forecastRows(unknown).slice(2).every((x) => x.held === null));
}
{
    const R = BASE(), lines = T.formatReport(R);
    const want = [
        "  ----  adapter: Fake GPU 9000 (hardware); the engine's own gfx/device.js webgpu device; stage 1's field, pose P1's eye, cube 256 x 256 x 6, 3 warm-up and 20 timed frames in each loop (a frame is six faces)",
        "  ----  (R) RENDER  six faces drawn into the target, no readback: median 2.50 (min 2.25, max 3.75) ms",
        "  ----  (C) CAPTURE captureLiveCubemap as it stands (six renders, six awaited readbacks, the unpack): median 14.0 (min 13.5, max 16.0) ms",
        "  ----  (L) PACK    packLuma of the captured cube, in the page: median 3.00 (min 2.50, max 3.50) ms",
        "  ----  (U) UPLOAD  writeBuffer of the luminance and the wait: median 2.00 (min 1.75, max 2.50) ms",
        "  ----  the sum of (C), (L) and (U): 19.0 ms; the partitioned CPU route (the three parts of each frame summed): median 19.0 (min 18.5, max 22.0) ms",
        "  ----  THE CPU ROUTE (capture, pack, upload; the clock read only at the start and the end): median 19.0 (min 18.5, max 21.0) ms",
        "  ----  THE GPU ROUTE (six times: draw a face, run the luminance pass on it; one wait): median 3.00 (min 2.75, max 4.00) ms",
        "  ----  (P) the luminance pass alone (six passes on a rendered target): median 0.50 (min 0.25, max 0.75) ms",
        "  ----  accuracy: the GPU luminance against packLuma of the captured cube, 393216 values, the largest difference 2.50e-7, 0 over 1.00e-6; the captured picture: mean luminance 0.400, 393216 of 393216 values above zero",
        "  ----  ESTIMATE, NOT A MEASURED FRAME, composed from two devices: the GPU route 3.00 + the gather's dispatch 0.61, read 0.35 and unpack 0.34 (register 15.3, node-webgpu on the rig's card) = 4.30 ms; the CPU route plus the same three is 20.3 ms",
        "  ----  FORECAST Q1: HELD -- the GPU luminance equals packLuma of the captured cube to 1.00e-6 at every value   393216 values, the largest difference 2.50e-7, 0 over the bound",
        "  ----  FORECAST Q2: HELD -- the CPU route's loop is within 10 percent of the sum of (C), (L) and (U)   the sum 19.0 ms against the loop's 19.0, ratio 1.000",
        "  ----  FORECAST Q3: HELD -- (C) the engine's capture median >= 8 ms   14.0 ms",
        "  ----  FORECAST Q4: HELD -- (C) is at least 2 times (R) the six renders   14.0 ms against 2.50, ratio 5.60",
        "  ----  FORECAST Q5: HELD -- the CPU route's median is between 10 and 35 ms   19.0 ms",
        "  ----  FORECAST Q6: HELD -- (P) the luminance pass alone <= 1 ms   0.50 ms",
        "  ----  FORECAST Q7: HELD -- the GPU route is at most 0.35 of the CPU route   3.00 ms against 19.0, ratio 0.158",
        "  ----  FORECAST Q8: HELD -- the GPU route <= 6 ms   3.00 ms",
        "  ----  FORECAST Q9: HELD -- (L) packLuma in the page <= 4 ms   3.00 ms",
    ];
    ok("formatReport: twenty lines, whole, in order: the adapter, the eight measurements and the sum, the accuracy, the estimate, the nine forecasts", lines.length === want.length && want.every((w, k) => lines[k] === w), lines.length + " lines; the first that differs: " + (want.find((w, k) => lines[k] !== w) || "none").slice(0, 160) + " | " + (lines.find((l, k) => l !== want[k]) || "none").slice(0, 160));
    const S = BASE(); S.software = true; S.adapter = { name: "google swiftshader" }; S.accuracy = { n: 393216, max: 2e-6, over: 4, tol: 1e-6, lengthOk: false, mean: 0.5, nonzero: 393000 };
    const sl = T.formatReport(S);
    ok("formatReport on a software adapter: the adapter line says SOFTWARE, the estimate line says NOT READ (no number from two devices is composed), Q1 is MISSED with the lengths named, Q3 to Q9 NOT READ", /\(SOFTWARE\)/.test(sl[0]) && sl[10] === "  ----  ESTIMATE of a whole frame (the GPU route plus the gather as 15.3 measured it): NOT READ: this adapter is software" && sl[9] === "  ----  accuracy: the GPU luminance against packLuma of the captured cube, 393216 values, the largest difference 2.00e-6, 4 over 1.00e-6, THE LENGTHS DIFFER; the captured picture: mean luminance 0.500, 393000 of 393216 values above zero" && /FORECAST Q1: MISSED/.test(sl[11]) && sl.slice(13).every((l, k) => l.startsWith(`  ----  FORECAST Q${k + 3}: NOT READ -- `)) && sl.length === 20);
    ok("formatReport: every line starts with the four-dash marker (so a gate's first run, filtered on it, shows nothing of the numbers) and none is longer than 330 characters", lines.every((l) => l.startsWith("  ----  ") && l.length <= 330) && sl.every((l) => l.startsWith("  ----  ")));
    const big = BASE(); big.parts.capture = SM(10, 9.5, 120.25); const bl = T.formatReport(big);
    ok("formatReport: a number of exactly 10 is printed with one decimal and one just under with two; a number that is not finite is printed as it is", /median 10\.0 \(min 9\.50, max 120\.3\) ms|median 10\.0 \(min 9\.50, max 120\.2\) ms/.test(bl[2]) && T.formatReport({ ...BASE(), render: SM(NaN) })[1].includes("median NaN") && T.formatReport({ ...BASE(), render: SM(Infinity) })[1].includes("median Infinity"));
}

// ============================================================================================================================================
sec("6. THE HANDLE, on scripted device objects");
{
    const mk = ({ withNow = true } = {}) => {
        const log = [], eye = [1, 2, 3], target = { id: "T", destroyed: 0, destroy() { this.destroyed++; if (this.throws) throw new Error("gone"); } }, buffer = { id: "BUF" };
        const gpu = { queue: { async onSubmittedWorkDone() { log.push("wait:start"); await new Promise((r) => setTimeout(r, 0)); log.push("wait:end"); }, writeBuffer(b, off, d) { log.push(`writeBuffer:${b.id}:${off}:${d.length}`); } } };
        const scene = { frame(o) { log.push(`frame:${o.viewProj.tag}:${o.read}:${o.target === target}:${o.eye === eye}:${o.clear.join("/")}`); return { fake: true }; } };
        const pass = { words: 24, buffer, run(f) { log.push("run" + f); }, async readBack() { await yieldOnce(); log.push("readBack"); return new Float32Array([9]); }, destroy() { log.push("pass.destroy"); if (pass.throws) throw new Error("gone"); } };
        const env = { gpu, device: { d: 1 }, scene, eye, size: 32, near: 0.5, far: 99, background: [0.1, 0.2, 0.3, 1], target, pass,
            faceViewProj: (e, f, o) => ({ tag: `f${f}@${e.join("/")}:${o.near}:${o.far}` }),
            captureLiveCubemap: async (dev, sc, e, o) => { log.push(`capture:${dev.d}:${sc === scene}:${e === eye}:${JSON.stringify(o)}`); await yieldOnce(); return { tag: "CUBE" }; },
            packLuma: (cube) => { log.push("packLuma:" + cube.tag); return new Float32Array([1, 2]); }, ...(withNow ? { now: () => 123.5 } : {}) };
        return { env, log, target, pass };
    };
    const facesOf = (log) => log.filter((l) => l.startsWith("frame:"));
    {
        const { env, log } = mk(), h = T.makeCaptureHandle(env);
        ok("the handle: words is the pass's, now is the one handed in", h.words === 24 && h.now() === 123.5);
        ok("the handle's clock defaults to performance.now when none is handed in (a number that moves forward)", (() => { const e = mk({ withNow: false }).env, hh = T.makeCaptureHandle(e), a = hh.now(), b = hh.now(); return typeof a === "number" && b >= a && a !== 123.5; })());
        await h.renderFaces();
        ok("renderFaces: six frames, one per face 0 to 5, each with that face's view-projection from the eye with the near and far, the clear colour, NO readback, drawn into the one target, and ONE wait after all six, awaited", eq(log, [0, 1, 2, 3, 4, 5].map((f) => `frame:f${f}@1/2/3:0.5:99:false:true:true:0.1/0.2/0.3/1`).concat(["wait:start", "wait:end"])), log.join(" | ").slice(0, 200));
        log.length = 0; await h.gpuRoute();
        ok("gpuRoute: the exact interleave is frame0, run0, frame1, run1, ..., frame5, run5, wait", log.map((l) => l.startsWith("frame:") ? "F" + l.split(":")[1][1] : l).join() === "F0,run0,F1,run1,F2,run2,F3,run3,F4,run4,F5,run5,wait:start,wait:end");
        log.length = 0; await h.lumaAlone();
        ok("lumaAlone: the six passes run0 to run5 with no draw, then one awaited wait", log.join() === "run0,run1,run2,run3,run4,run5,wait:start,wait:end");
        log.length = 0; const cube = await h.capture();
        ok("capture: calls captureLiveCubemap with the device, the scene, the eye and { size, near, far, background } exactly, and returns its cube", cube.tag === "CUBE" && log.length === 1 && log[0] === `capture:1:true:true:${JSON.stringify({ size: 32, near: 0.5, far: 99, background: [0.1, 0.2, 0.3, 1] })}`, log[0]);
        log.length = 0; const data = h.packCpu(cube);
        ok("packCpu: is packLuma of the cube it is handed", log.join() === "packLuma:CUBE" && data.length === 2);
        log.length = 0; await h.upload(new Float32Array(7));
        ok("upload: writes the data into the pass's buffer at offset 0, then waits, awaited (writeBuffer:BUF:0:7, wait:start, wait:end)", log.join() === "writeBuffer:BUF:0:7,wait:start,wait:end");
        log.length = 0; const lum = await h.readLuma();
        ok("readLuma: is the pass's read-back, awaited", lum[0] === 9 && log.join() === "readBack");
    }
    {
        const { env, log, target, pass } = mk(), h = T.makeCaptureHandle(env);
        h.destroy();
        ok("destroy: destroys the pass and the target, once each", log.join() === "pass.destroy" && target.destroyed === 1);
        const m2 = mk(); m2.pass.throws = true; m2.target.throws = true; const h2 = T.makeCaptureHandle(m2.env);
        ok("destroy: a pass or a target that throws on destroy does not stop the other, and nothing escapes", holds(() => { h2.destroy(); return m2.target.destroyed === 1 && m2.log.includes("pass.destroy"); }));
    }
    ok("the handle's methods are the contract the loops call: words, now, renderFaces, capture, packCpu, upload, gpuRoute, lumaAlone, readLuma, destroy", eq(Object.keys(T.makeCaptureHandle(mk().env)).sort(), ["capture", "destroy", "gpuRoute", "lumaAlone", "now", "packCpu", "readLuma", "renderFaces", "upload", "words"]));
}

// ============================================================================================================================================
sec("7. THE COMMAND, through a scripted page runner, and as a child process");
let browserWhy = H.webgpuSkipReason();
{
    const fakeResult = () => { const r = BASE(); delete r.adapter; delete r.software; return r; };
    const mkIo = (kit, extra = {}) => { const out = [], err = []; return { io: { out: (l) => out.push(l), err: (l) => err.push(l), kit, ...extra }, out, err }; };
    const page = (rr, calls = []) => async (o) => { calls.push(o); await yieldOnce(); return rr; };
    const good = { ok: true, result: { r: fakeResult(), errs: [] }, pageErrors: [], adapter: { vendor: "nvidia", architecture: "pascal", device: null, description: "D3D12 driver" }, software: false };
    // exits
    for (const [argv, re, name] of [[["--bogus"], /unknown option --bogus/, "an unknown option"], [["--rep", "3"], /did you mean --reps/, "a misspelt option"], [["--size", "abc"], /--size needs a positive number/, "a size that is not a number"], [["--reps", "0"], /--reps needs a positive number/, "zero reps"], [["--size", "7"], /--size 7 -- a whole number from 8 to 1024/, "a size below 8"], [["--reps", "2.5"], /--reps 2\.5/, "fractional reps"], [["--warmup", "1.5"], /--warmup 1\.5/, "a fractional warm-up"], [["stray"], /unexpected argument "stray"/, "a stray word"]]) {
        const calls = [], m = mkIo({ runPage: page(good, calls) }), code = await X.main(argv, m.io);
        ok(`main: ${name} is refused: exit 2, the reason and the options on stderr with the command named, nothing on stdout, and the page is NEVER asked`, code === 2 && m.err.some((l) => re.test(l)) && m.err.every((l) => l.startsWith("[flyCaptureCost] ")) && m.err.some((l) => /options: --size --reps --warmup --out/.test(l)) && m.out.length === 0 && calls.length === 0, m.err[0]);
    }
    {
        const calls = [], m = mkIo({ runPage: page(good, calls) }), code = await X.main([], m.io);
        ok("main with no option: the page is asked ONCE, with the engine root, the 600 s, the page script, the registered 256 / 20 / 3, the P1 scene and eye, and NO launch arguments (the harness's default)", code === 0 && calls.length === 1 && calls[0].engineRoot === ENG && calls[0].timeoutMs === 600000 && calls[0].script === X.PAGE_SCRIPT && eq(calls[0].args, { ...X.costScene(), size: 256, reps: 20, warmup: 3 }) && !("launchArgs" in calls[0]), JSON.stringify(Object.keys(calls[0] || {})));
        ok("main: prints the report's 20 lines and then ONE `CAPTURE_JSON` line, nothing on stderr; the adapter is described from the harness and is not software", m.out.length === 21 && m.out[20].startsWith("CAPTURE_JSON ") && m.err.length === 0 && /^  ----  adapter: nvidia pascal D3D12 driver \(hardware\);/.test(m.out[0]) && T.formatReport(JSON.parse(m.out[20].slice(13))).every((l, k) => l === m.out[k]));
        const j = JSON.parse(m.out[20].slice(13));
        const mp = mkIo({ runPage: page({ ...good, pageErrors: ["warn 1", "warn 2"] }, []) }); await X.main(["--json"], mp.io);
        ok("main: the page's own errors, when the page ran and returned a report anyway, are kept in the JSON (ADDED AFTER THE FIRST SWEEP: dropping them survived)", eq(JSON.parse(mp.out[0].slice(13)).pageErrors, ["warn 1", "warn 2"]));
        ok("main: the JSON is the page's report with the adapter (name, vendor, architecture), software false, hardwareAsked false, and no function", j.adapter.name === "nvidia pascal D3D12 driver" && j.adapter.vendor === "nvidia" && j.adapter.architecture === "pascal" && j.software === false && j.hardwareAsked === false && j.skipped === false && j.failed === false && j.size === 256 && j.cpuRoute.median === 19 && eq(j.pageErrors, []));
    }
    {
        const calls = [], m = mkIo({ runPage: page(good, calls), hardwareArgs: ["--hw-a", "--hw-b"] }), code = await X.main(["--size", "64", "--reps", "5", "--warmup", "2", "--hardware"], m.io);
        ok("main --hardware: the page is asked with launchArgs of the kit's hardware arguments (a COPY), the options as given; hardwareAsked is true in the JSON", code === 0 && eq(calls[0].launchArgs, ["--hw-a", "--hw-b"]) && calls[0].launchArgs !== m.io.kit.hardwareArgs && calls[0].args.size === 64 && calls[0].args.reps === 5 && calls[0].args.warmup === 2 && JSON.parse(m.out[m.out.length - 1].slice(13)).hardwareAsked === true);
        const m2 = mkIo({ runPage: page(good, []) }); await X.main(["--hardware"], m2.io);
        ok("main --hardware with no kit arguments uses the harness's HARDWARE_ARGS", true === (await (async () => { const calls2 = []; const m3 = mkIo({ runPage: page(good, calls2) }); await X.main(["--hardware"], m3.io); return eq(calls2[0].launchArgs, [...H.HARDWARE_ARGS]) && H.HARDWARE_ARGS.length >= 1; })()));
    }
    {
        const m = mkIo({ runPage: page(good, []) }), code = await X.main(["--json"], m.io);
        ok("main --json: the CAPTURE_JSON line alone (no `----` line, no forecast)", code === 0 && m.out.length === 1 && m.out[0].startsWith("CAPTURE_JSON "));
    }
    {
        const swr = { ...good, software: true, adapter: { vendor: "google", architecture: "swiftshader" } }, nul = { ...good, software: null, adapter: null }, m1 = mkIo({ runPage: page(swr, []) }), m2 = mkIo({ runPage: page(nul, []) });
        await X.main([], m1.io); await X.main([], m2.io);
        const j1 = JSON.parse(m1.out[20].slice(13)), j2 = JSON.parse(m2.out[20].slice(13));
        ok("main on a software adapter: software true, Q3 to Q9 NOT READ in the printed lines", j1.software === true && j1.adapter.name === "google swiftshader" && m1.out.filter((l) => /FORECAST Q[3-9]: NOT READ/.test(l)).length === 7);
        ok("main where the harness could not describe the adapter (software null, adapter null): software is TRUE (nothing is claimed), the adapter is named as unknown, Q3 to Q9 NOT READ", j2.software === true && /unknown \(the harness could not describe it\)/.test(j2.adapter.name) && j2.adapter.vendor === null && m2.out.filter((l) => /FORECAST Q[3-9]: NOT READ/.test(l)).length === 7);
    }
    {
        const m = mkIo({ runPage: page({ ok: false, skipped: true, reason: "no chromium at /x", result: null, pageErrors: [], adapter: null, software: null }, []) }), code = await X.main([], m.io);
        ok("main where the harness has no browser: exit 3, `[flyCaptureCost] no WebGPU page here: <reason>` on stderr, nothing on stdout", code === 3 && m.err.length === 1 && m.err[0] === "[flyCaptureCost] no WebGPU page here: no chromium at /x" && m.out.length === 0, m.err[0]);
        const m2 = mkIo({ runPage: page({ ok: false, skipped: true, result: null }, []) }), c2 = await X.main([], m2.io);
        ok("main where the skip has no reason: exit 3 and it says so (`no reason given`)", c2 === 3 && /no reason given/.test(m2.err[0]));
    }
    for (const [name, rr, re] of [["the page failed with a reason", { ok: false, reason: "requestAdapter() returned null", result: null, pageErrors: [] }, /requestAdapter\(\) returned null/], ["the page failed with page errors only", { ok: false, result: null, pageErrors: ["TypeError: x", "console: y"] }, /TypeError: x \| console: y/], ["the page returned nothing", { ok: true, result: null, pageErrors: [] }, /the page returned nothing/], ["the page returned no report", { ok: true, result: { errs: [] }, pageErrors: [] }, /the page returned nothing/], ["the page said not ok but handed a report (ADDED AFTER THE FIRST SWEEP)", { ok: false, result: { r: fakeResult(), errs: [] }, pageErrors: ["boom"] }, /boom/], ["both a reason and an error are given: the reason comes first (ADDED AFTER THE FIRST SWEEP)", { ok: false, reason: "first one", error: "second one", result: null }, /: first one$/], ["the device reported errors", { ...good, result: { r: fakeResult(), errs: ["Validation Error: bad bind group", "second"] } }, /the device reported errors: Validation Error: bad bind group \| second/]]) {
        const m = mkIo({ runPage: page(rr, []) }), code = await X.main([], m.io);
        ok(`main where ${name}: exit 3, \`[flyCaptureCost] the engine's capture did not run: <reason>\` on stderr, no report and no CAPTURE_JSON on stdout`, code === 3 && m.err.length === 1 && m.err[0].startsWith("[flyCaptureCost] the engine's capture did not run: ") && re.test(m.err[0]) && m.out.length === 0, m.err[0].slice(0, 120));
    }
    ok("a long failure reason is cut to 400 characters", await (async () => { const m = mkIo({ runPage: page({ ok: false, reason: "x".repeat(900), result: null }, []) }); await X.main([], m.io); return m.err[0].length === "[flyCaptureCost] the engine's capture did not run: ".length + 400; })());
    {
        const written = [], m = mkIo({ runPage: page(good, []) }, { writeFile: (p, s) => written.push([p, s]) }), code = await X.main(["--out", "r.json"], m.io);
        ok("main --out: after the report and the JSON line are printed, the file is written with the pretty-printed JSON ending in exactly one newline; exit 0", code === 0 && written.length === 1 && written[0][0] === "r.json" && written[0][1].endsWith("}\n") && !written[0][1].endsWith("}\n\n") && /\n /.test(written[0][1]) && eq(JSON.parse(written[0][1]), JSON.parse(m.out[20].slice(13))));
        const bad = mkIo({ runPage: page(good, []) }, { writeFile: () => { throw new Error("EISDIR: illegal operation on a directory"); } }), c2 = await X.main(["--out", "/some/dir"], bad.io);
        ok("main --out that cannot be written: the report and the JSON line are ALREADY printed (an expensive run is not lost to a bad path), exit 1, the failure on stderr with the path and the reason", c2 === 1 && bad.out.length === 21 && bad.err.length === 1 && /^\[flyCaptureCost\] could not write --out \/some\/dir: EISDIR/.test(bad.err[0]));
        const none = mkIo({ runPage: page(good, []) }, { writeFile: () => { throw new Error("must not be called"); } }), c3 = await X.main([], none.io);
        ok("main without --out writes no file", c3 === 0 && none.err.length === 0);
    }
    ok("runCost with no kit uses the harness's runInEngineOrigin (the function itself) and hands the page the engine tree of this checkout", typeof X.runCost === "function" && /runInEngineOrigin/.test(fs.readFileSync(path.join(ENG, "tools/ship/flyCaptureCost.mjs"), "utf8")));
    // the real command, as a child
    const c1 = run(["--rep", "3"]), c2 = run(["--reps", "0"]), c3 = run(["--size", "7"]);
    ok("the command as a child refuses a misspelt option, --reps 0 and --size 7 before it runs anything: exit 2 each, naming the command, no CAPTURE_JSON on stdout", c1.status === 2 && c2.status === 2 && c3.status === 2 && /did you mean --reps/.test(c1.stderr) && /flyCaptureCost/.test(c3.stderr) && ![c1, c2, c3].some((c) => /CAPTURE_JSON/.test(c.stdout)), `exits ${c1.status} ${c2.status} ${c3.status}`);
    if (browserWhy) say("no browser with WebGPU on this machine (" + browserWhy + "): the command's real runs and section 8 are skipped; every other section ran");
    else {
        const out = path.join(tmp, "cost.json"), r = run(["--size", "32", "--reps", "2", "--warmup", "1", "--out", out]);
        const jl = (r.stdout.match(/^CAPTURE_JSON (.*)$/m) || [])[1];
        let j = null; try { j = JSON.parse(jl); } catch { /* the row below fails */ }
        ok("the command in a real browser at --size 32 --reps 2 --warmup 1: exit 0, one CAPTURE_JSON line that parses, names the adapter, carries the options it was given, every time finite, the accuracy lengths agree, the 20 report lines and no stderr", r.status === 0 && j && typeof j.adapter.name === "string" && j.adapter.name.length > 0 && j.size === 32 && j.reps === 2 && j.warmup === 1 && j.accuracy.lengthOk === true && j.accuracy.n === 6 * 32 * 32 && [j.render, j.parts.capture, j.parts.pack, j.parts.upload, j.framePartitioned, j.cpuRoute, j.gpuRoute, j.lumaAlone].every((s) => [s.median, s.min, s.max].every(Number.isFinite) && s.n === 2) && (r.stdout.match(/^  ----  /gm) || []).length === 20 && r.stderr === "", `exit ${r.status}: ${r.stderr.trim().slice(0, 140)}`);
        const key32 = (() => { const sc = X.costScene(); return keyMean(32, sc.scene, sc.eye); })();
        ok("the engine's picture in the page is the registered scene: its mean luminance is the answer key's (ray cast through flyEngineView.lumaAlong over the same texel centres) to within 0.02 at size 32 (the first run read 0.0064 off), nearly every value is above zero, and the two routes agree to 1e-3 (a COARSE check that the page is wired right, not Q1: two routes that agree about a black or a wrong picture would pass Q1; ADDED AFTER THE FIRST SWEEP)", j && Math.abs(j.accuracy.mean - key32) <= 0.02 && j.accuracy.nonzero >= 0.99 * j.accuracy.n && j.accuracy.max < 1e-3, `engine ${j && j.accuracy.mean.toFixed(4)} against the key ${key32.toFixed(4)}`);
        ok("the command wrote --out as the same report, parseable, pretty-printed, ending in exactly one newline", holds(() => { const raw = fs.readFileSync(out, "utf8"), f = JSON.parse(raw); return f.adapter.name === j.adapter.name && f.size === 32 && /\n /.test(raw) && raw.endsWith("}\n") && !raw.endsWith("}\n\n"); }));
        const rj = run(["--size", "16", "--reps", "1", "--warmup", "1", "--json"]);
        ok("--json as a child prints the CAPTURE_JSON line and no report line", rj.status === 0 && /^CAPTURE_JSON /m.test(rj.stdout) && !/  ----  /.test(rj.stdout) && !/FORECAST/.test(rj.stdout));
        const rh = run(["--size", "16", "--reps", "1", "--warmup", "1", "--hardware", "--json"]), jh = JSON.parse((rh.stdout.match(/^CAPTURE_JSON (.*)$/m) || [])[1] || "null");
        ok("--hardware as a child runs too (on a box with no GPU the harness reaches the software adapter without it; the report says which it was) and records that hardware was asked", rh.status === 0 && jh && jh.hardwareAsked === true && typeof jh.software === "boolean");
        const rw = run(["--size", "16", "--reps", "1", "--warmup", "1", "--out", tmp]);
        ok("a failed --out write (the path is a directory) comes AFTER the numbers are on the screen: exit 1, the report and the CAPTURE_JSON line already printed, the failure named on stderr", rw.status === 1 && /^CAPTURE_JSON /m.test(rw.stdout) && /FORECAST Q1: /.test(rw.stdout) && rw.stderr.includes("could not write --out") && rw.stderr.includes(path.basename(tmp)), `exit ${rw.status}: ${rw.stderr.trim().slice(0, 140)}`);
    }
}

// ============================================================================================================================================
sec("8. THE REGISTERED EXPERIMENT (size 256, pose P1, the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runCost({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runCost({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran in a page and named its adapter; the software flag is true unless the harness said hardware", r.skipped === false && r.failed === false && typeof r.adapter.name === "string" && r.adapter.name.length > 0 && typeof r.software === "boolean", `${r.adapter && r.adapter.name}, software ${r.software}, asked for ${asked}`);
    const all = [r.render, r.parts.capture, r.parts.pack, r.parts.upload, r.framePartitioned, r.cpuRoute, r.gpuRoute, r.lumaAlone];
    ok("every time is finite and positive, min <= median <= max, with n = the registered 20 each", all.every((s) => Number.isFinite(s.median) && s.median > 0 && s.min > 0 && s.min <= s.median && s.median <= s.max && s.n === 20));
    ok("the partitioned CPU route (the three parts of each frame added) is at least each part's median", T.CPU_PARTS.every((k) => r.framePartitioned.median >= r.parts[k].median));
    ok("the accuracy check compared the whole buffer: 393216 values, and the lengths agree", r.accuracy.n === 393216 && r.accuracy.lengthOk === true && Number.isFinite(r.accuracy.max));
    const sc8 = X.costScene(), key256 = keyMean(256, sc8.scene, sc8.eye);
    ok("the engine's picture at 256 is the registered scene (the answer key's mean luminance to within 0.01 at size 256, the first run read it equal to four places, nearly every value above zero) and the two routes agree to 1e-3: a coarse check that the page is wired right, not Q1 (the luminance is not all zero)", Math.abs(r.accuracy.mean - key256) <= 0.01 && r.accuracy.nonzero >= 0.99 * r.accuracy.n && r.accuracy.max < 1e-3, `engine ${r.accuracy.mean.toFixed(4)} against the key ${key256.toFixed(4)}`);
    ok("the page reported no page error and the report is JSON-clean", r.pageErrors.length === 0 && eq(JSON.parse(JSON.stringify(r)), r), r.pageErrors.join(" | ").slice(0, 200));
    say(`the registered experiment, with the registered 20 timed frames and 3 warm-ups in each loop (the command's defaults; this section is what a peer's gate request reads), launched with ${asked}, and the forecasts of section 16 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of T.formatReport(r)) console.log(l);
    ok("the registered forecasts that this adapter can grade were all graded and printed (a verdict is not asserted: a missed forecast is printed)", T.forecastRows(r).every((x) => (r.software && !/^Q[12]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the device section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("9. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast Q10: ${secs <= 120 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 120 s (the section 9 line is the last the gate prints before its verdict)`);
    ok("Q10 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);
}
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
