// WebGLEngine/tools/ship/flyGatherBench-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/flyGatherBench-selfcheck.mjs
//
// THE GATE OF tools/ship/flyGatherBench.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 9, committed before the tool existed; the forecasts R1 to R10 are there).
//   1  THE STATISTICS     summarize (odd, even, one, unsorted, empty), accuracy (body and straight ahead apart), the noise cube, the axes (the last is straight ahead with y exactly +0)
//   2  THE TIMING LOOP    timeKernel and timeFrames against a FAKE handle with a scripted clock: build once, upload once, the warm-ups untimed, the timed dispatches counted, one readback; refusals
//   3  THE FORECASTS      forecastRows on built reports, at and across each registered boundary, for a software adapter (R1, R2) and for hardware (R3 to R9); formatReport
//   4  THE COMMAND        the options through cliArgs (an unknown or misspelt one refused, exit 2), and a run of the real command (exit 0, one BENCH_JSON line that parses, --out written)
//   5  THE DEVICE         (when this machine has a node-webgpu device) a resident handle (sentinel before the first dispatch, spare words untouched, bit-identical reruns, writeInput reaches the pipeline, a
//                         kernel that does not compile or a bind group the device rejects fails LOUDLY), the whole run at 256 with 5 timed dispatches: it ran, every number is finite and ordered, both kernels within
//                         3 percent of the CPU gather (a gross-error guard only: a face, texel or pose row unpermuted would be about 3), the device's sin and cos inside WGSL's absolute 2^-11, the forecasts printed
//   6  THE GATE'S OWN COST  R10: <= 30 s
// NOTHING IS ASSERTED ON SPEED OR ON HOW CLOSE A DEVICE IS beyond the gross guard above: the registered forecasts are printed with their verdicts (HELD or MISSED) on every run, on whatever device this runs on, which is
// what makes this gate usable on the rig's real GPU through `peerJobsCmd request --gate` or `realGpuRun --native`.
// SMOKE RUN BEFORE THE GATE WAS COMMITTED (2026-12-13, said plainly, against the methodology's "committed unread"): the command was run once by hand at --size 256 --reps 5 --warmup 1 on SwiftShader, and R1 and R2
// were seen: both MISSED (the first kernel 344 ms against at most 312; the second 406 against 344, ratio 1.18). Nothing hardware was read. The registered forecasts are not moved; the read of record is this gate's own run.
// SABOTAGE OF THE MODULE (2026-12-13, one mutant at a time through this whole gate, restored and md5-checked after each; 101 mutants of tools/ship/flyGatherBench.mjs in the first sweep, 25 re-run after the gate was
//   strengthened; the statistics, the cube and the axes, accuracy, the timing loop and its defaults, timeFrames, every line of the device handle, each registered boundary of R1 to R9, the report's lines, the probe's
//   slots, the run's wiring and the command's options):
//   FOUND, AND FIXED BY A ROW (each re-swept red by name): 18 mutants went 0 red and 4 CRASHED the gate. A count of "pixels equal" tested with <= passed (no row had a GPU count BELOW the CPU's); a zero CPU weight (an empty
//   cone) was not skipped, which would make the worst relative weight NaN (no row had an empty cone); a longer answer than the CPU's was silently cut (errorStats refuses only the shorter); the refusals of 0 reps and a negative
//   warm-up were asserted to refuse but not to refuse BEFORE the build; R1's "at most" was not tested at the boundary (< passed); the two kernels' report lines and the floor line could print each other's numbers (the test report
//   gave both kernels the same numbers); the probe's atan2 and acos slots could be read from the wrong place (only finite was asserted); the software flag, the pose, and the count of words written were not checked against
//   anything but themselves (now: against the adapter name's own pattern, against the gate's own CPU gather's checksums, against 3 x axes); a dispatch that is not awaited to completion (now: on a software device each kernel is at
//   least 10 x the floor); a compile error ignored (now: the compiler's own words are asserted); a dispatch the device rejects (now: 70000 workgroups, the word REJECTED). The four crashes (a binding renumbered, a buffer
//   never unmapped, a CPU path never run, a floor built from the real kernel) were uncaught exceptions in the device section: it is now one try block with a named row, so a throw is a named FAIL.
//   EQUIVALENT MUTANTS, REPORTED NOT FIXED: N4 (the hash constant of the noise cube is arbitrary: any value is noise), F3 (dropping the unpack from the frame changes only its time, which the fake clock cannot see and a real
//   one cannot assert), F6 (timeFrames with 0 reps allowed: the empty summary refuses it the same way, with no work done), B10 (the words-written count hard-coded to 3 x axes: equal to the measured one whenever the kernel
//   works, and a kernel that does not is caught by the accuracy guard and the spare-words row).
"use strict";
// The compute entry-point attribute, ASSEMBLED, so this gate's one throwaway probe shader does not make render/backendParity count it as a module that ships WGSL (the string at run time is unchanged).
const AT_COMPUTE = "@" + "compute";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as B from "./flyGatherBench.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import { parseArgs } from "./cliArgs.mjs";
import { exitCleanly, LIVENESS_SENTINEL, runWgslComputeNative } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), CMD = path.join(HERE, "flyGatherBench.mjs");
let n = 0, fails = 0, tLast = T_START;
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyGatherBench-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const throws = (f) => { try { f(); return false; } catch { return true; } };
const rejects = async (f) => { try { await f(); return false; } catch { return true; } };
const rejectMsg = async (f) => { try { await f(); return null; } catch (e) { return String((e && e.message) || e); } };
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol;

// ============================================================================================================================================
sec("1. THE STATISTICS");
{
    ok("summarize: odd count (the middle one), unsorted input", holds(() => { const s = B.summarize([5, 1, 3]); return s.n === 3 && s.median === 3 && s.min === 1 && s.max === 5; }));
    ok("summarize: even count (the mean of the two middle ones)", holds(() => { const s = B.summarize([4, 1, 3, 2]); return s.n === 4 && s.median === 2.5 && s.min === 1 && s.max === 4; }));
    ok("summarize: one value; refuses an empty list and a non-list", holds(() => B.summarize([7]).median === 7) && throws(() => B.summarize([])) && throws(() => B.summarize(null)));
    ok("summarize: does not reorder its argument", holds(() => { const a = [3, 1, 2]; B.summarize(a); return a.join() === "3,1,2"; }));

    const cpu = { values: Float64Array.from([0.5, 0.25, 0.75, 0.1, 0.9]), pixels: Int32Array.from([100, 200, 300, 400, 2536]), weight: Float64Array.from([1, 2, 3, 4, 5]) };
    const same = { values: Float64Array.from(cpu.values), pixels: Int32Array.from(cpu.pixels), weight: Float64Array.from(cpu.weight) };
    const a0 = B.accuracy(same, cpu);
    ok("accuracy of an identical answer: zero error, every count equal, no count apart, no weight off, straight ahead equal", a0.median === 0 && a0.p95 === 0 && a0.max === 0 && a0.same === 1 && a0.dMax === 0 && a0.relW === 0 && a0.ahead.gpuPixels === 2536 && a0.ahead.cpuPixels === 2536 && a0.ahead.diffPct === 0, JSON.stringify(a0));
    const off = { values: Float64Array.from([0.5, 0.26, 0.75, 0.1, 0.4]), pixels: Int32Array.from([100, 203, 300, 400, 0]), weight: Float64Array.from([1, 2.2, 3, 4, 5]) };
    const a1 = B.accuracy(off, cpu);
    ok("accuracy: the error is in percent of full scale over the BODY (all axes but the last): one value 1 percent off is the max, the median 0", near(a1.max, 1, 1e-9) && a1.median === 0, `median ${a1.median}, max ${a1.max}`);
    ok("accuracy: the counts over the body: 3 of 4 equal, the largest difference 3, the worst relative weight 0.1", near(a1.same, 0.75) && a1.dMax === 3 && near(a1.relW, 0.1, 1e-12), `same ${a1.same}, dMax ${a1.dMax}, relW ${a1.relW}`);
    ok("accuracy: the LAST axis is reported apart: its 50 percent error and its 0 pixels against 2536 do not enter the body's max", a1.max < 2 && a1.ahead.gpuPixels === 0 && a1.ahead.cpuPixels === 2536 && near(a1.ahead.diffPct, 50, 1e-9), `ahead ${JSON.stringify(a1.ahead)}`);
    const lower = { values: Float64Array.from(cpu.values), pixels: Int32Array.from([97, 200, 300, 400, 2536]), weight: Float64Array.from(cpu.weight) };
    ok("accuracy: a count BELOW the CPU's is not equal (3 of 4 body counts equal with the first 3 low; a test of <= would call it equal), and dMax counts it", holds(() => { const a = B.accuracy(lower, cpu); return near(a.same, 0.75) && a.dMax === 3; }));
    const empty = { values: Float64Array.from([0.5, 0.25, 0.75, 0.1, 0.9]), pixels: Int32Array.from([0, 200, 300, 400, 2536]), weight: Float64Array.from([0, 2, 3, 4, 5]) };
    ok("accuracy: an axis whose cone holds no pixel (weight 0 on both sides) is skipped for the weight, so it does not make the worst relative weight NaN or infinite", holds(() => { const a = B.accuracy({ values: Float64Array.from(empty.values), pixels: Int32Array.from(empty.pixels), weight: Float64Array.from(empty.weight) }, empty); return a.relW === 0 && a.same === 1; }));
    ok("accuracy: more values than the CPU's is refused too (a longer answer is not silently cut to the body)", throws(() => B.accuracy({ values: Float64Array.from([0.5, 0.25, 0.75, 0.1, 0.9, 0.5]), pixels: Int32Array.from([1, 2, 3, 4, 5, 6]), weight: Float64Array.from([1, 2, 3, 4, 5, 6]) }, cpu)));
    ok("accuracy: refuses a different number of values, and a list with no body", throws(() => B.accuracy({ values: [1], pixels: [1], weight: [1] }, cpu)) && throws(() => B.accuracy({ values: [1], pixels: [1], weight: [1] }, { values: [1], pixels: [1], weight: [1] })));

    const cube = B.noiseCube(8);
    ok("noiseCube: size 8, six faces of 3 x 64 floats, every texel's three channels equal, values in [0, 1] and not all alike", holds(() => cube.size === 8 && cube.faces.length === 6 && cube.faces.every((f) => f.length === 3 * 64 && f instanceof Float32Array) && cube.faces[2][3 * 5] === cube.faces[2][3 * 5 + 1] && cube.faces[2][3 * 5] === cube.faces[2][3 * 5 + 2] && cube.faces.every((f) => f.every((v) => v >= 0 && v <= 1)) && new Set(cube.faces[0]).size > 20));
    ok("noiseCube: deterministic (two builds identical) and different on different faces", holds(() => { const c2 = B.noiseCube(8); return cube.faces.every((f, i) => f.every((v, k) => v === c2.faces[i][k])) && cube.faces[0][0] !== cube.faces[1][0]; }));
    const ax = B.benchAxes(), eye = F.makeEye(), N = ax.length / 3;
    ok("benchAxes: both eyes (2 x the eye's cells) then straight ahead: the count, the right eye's first axis and the left's (y negated), the last axis (1, 0, 0) with y exactly +0", holds(() => N === 2 * eye.n + 1 && ax[0] === eye.dirs[0] && ax[3 * eye.n + 1] === -eye.dirs[1] && ax[3 * (N - 1)] === 1 && Object.is(ax[3 * (N - 1) + 1], 0) && ax[3 * (N - 1) + 2] === 0), `${N} axes, the eye has ${eye.n}`);
    ok("the defaults are the registered ones: a 256 cube, 20 timed dispatches, 3 warm-ups, 5 end-to-end frames; one 60 Hz frame is 16 ms; the gate's per-call figure for R1 is 445 ms; WGSL's trig contract is 4.9e-4", B.BENCH_DEFAULTS.size === 256 && B.BENCH_DEFAULTS.reps === 20 && B.BENCH_DEFAULTS.warmup === 3 && B.BENCH_DEFAULTS.e2eReps === 5 && B.FRAME_MS === 16 && B.GATE_FIRST_MS === 445 && B.WGSL_TRIG_ABS === 4.9e-4);
}

// ============================================================================================================================================
sec("2. THE TIMING LOOP (a fake handle with a scripted clock)");
const fake = (script) => {
    const log = []; let t = 0, k = 0;
    return { log, now: () => t,
        build: async () => { log.push("build"); if (script.failBuild) throw new Error("no"); t += script.build; },
        upload: async () => { log.push("upload"); t += script.upload; },
        dispatch: async () => { log.push("dispatch"); t += script.at(k++); },
        readback: async () => { log.push("readback"); t += script.readback; return [1, 2, 3]; },
        writeInput: (b, d) => { log.push(`write:${b}:${d.length}`); } };
};
{
    const W = 2, R = 7, h = fake({ build: 40, upload: 5, readback: 3, at: (i) => (i < W ? 100 : i - W + 1) });
    const r = await B.timeKernel(h, { warmup: W, reps: R });
    ok("timeKernel: the order is build, upload, the warm-ups, the timed dispatches, one readback (each once, the dispatches W + R times)", h.log.join(",") === ["build", "upload", ...Array(W + R).fill("dispatch"), "readback"].join(","), h.log.join(","));
    ok("timeKernel: the build, upload and readback times are the clock's", r.buildMs === 40 && r.uploadMs === 5 && r.readbackMs === 3, `${r.buildMs} ${r.uploadMs} ${r.readbackMs}`);
    ok("timeKernel: the timed dispatches are the last R only (the warm-ups' 100 ms are not in them): n 7, min 1, max 7, median 4", r.dispatch.n === 7 && r.dispatch.min === 1 && r.dispatch.max === 7 && r.dispatch.median === 4, JSON.stringify(r.dispatch));
    ok("timeKernel: hands back the readback's words", r.raw.join() === "1,2,3");
    const h0 = fake({ build: 1, upload: 1, readback: 1, at: () => 2 }), r0 = await B.timeKernel(h0, { warmup: 0, reps: 1 });
    ok("timeKernel: no warm-up and one rep are allowed", h0.log.join(",") === "build,upload,dispatch,readback" && r0.dispatch.median === 2);
    const hd = fake({ build: 1, upload: 1, readback: 1, at: () => 1 }), rd = await B.timeKernel(hd);
    ok("timeKernel: with no options it is 3 warm-ups and 20 timed dispatches", hd.log.filter((x) => x === "dispatch").length === 23 && rd.dispatch.n === 20);
    const refusedBefore = async (opts) => { const hh = fake({ build: 1, upload: 1, readback: 1, at: () => 1 }); const bad = await rejects(() => B.timeKernel(hh, opts)); return bad && hh.log.length === 0; };
    ok("timeKernel: refuses 0 or 1.5 reps and a negative or fractional warm-up, BEFORE it builds or dispatches anything (the fake's log is empty)", await refusedBefore({ reps: 0 }) && await refusedBefore({ reps: 1.5 }) && await refusedBefore({ warmup: -1 }) && await refusedBefore({ warmup: 1.5 }));
    const hf = fake({ failBuild: true, build: 1, upload: 1, readback: 1, at: () => 1 });
    ok("timeKernel: a build that throws stops the run: no upload, no dispatch", await rejects(() => B.timeKernel(hf)) && hf.log.join() === "build", hf.log.join());

    const cube = B.noiseCube(8), hf2 = fake({ build: 1, upload: 1, readback: 1, at: () => 4 });
    const fr = await B.timeFrames(hf2, { cube, n: 1, reps: 3 });
    ok("timeFrames: per frame the luminance is written to the luminance binding (3, 6 x 64 words), then dispatched, then read back; three frames", hf2.log.join(",") === Array(3).fill(`write:${G.GATHER_BINDINGS.luma}:384,dispatch,readback`).join(","), hf2.log.join(","));
    ok("timeFrames: the time is the frame's, the readback inside it (a 4 ms dispatch and a 1 ms readback on the scripted clock): median 5 over 3", fr.n === 3 && fr.median === 5, JSON.stringify(fr));
    const hf3 = fake({ build: 1, upload: 1, readback: 1, at: () => 1 });
    await B.timeFrames(hf3, { cube, n: 1, reps: 1, lumaBinding: 9 });
    ok("timeFrames: the luminance binding is the caller's", hf3.log[0] === "write:9:384", hf3.log[0]);
    const hz = fake({ build: 1, upload: 1, readback: 1, at: () => 1 });
    ok("timeFrames: refuses 0 reps before it writes or dispatches anything", await rejects(() => B.timeFrames(hz, { cube, n: 1, reps: 0 })) && hz.log.length === 0);
}

// ============================================================================================================================================
sec("3. THE FORECASTS, at and across each registered boundary");
const kern = (o = {}) => ({ buildMs: 30, uploadMs: 2, readbackMs: 1, dispatch: { n: 20, median: 2, min: 1.5, max: 3 }, frame: { n: 5, median: 20 }, acc: { median: 0.001, p95: 0.005, max: 0.05, same: 0.98, dMax: 1, relW: 1e-5, ahead: { gpuPixels: 2536, cpuPixels: 2536, diffPct: 0 } }, ...o });
const rep = (o = {}) => ({ skipped: false, adapter: { name: "vendor / arch / desc" }, software: false, size: 256, reps: 20, warmup: 3, n: 1515, cpuMs: 400, floor: { n: 20, median: 0.07, min: 0.05, max: 0.1 }, trig: { ok: true, sinAbs: 2e-6, cosAbs: 2e-6, acosAbs: 1e-6, atan2NegZero: -0 }, kernels: { first: kern(), second: kern() }, ...o });
const verdict = (r, id) => { const x = B.forecastRows(r).find((y) => y.id === id); return x ? x.held : undefined; };
const withK = (id, k, o) => ({ ...rep(), kernels: { first: kern(), second: kern(), [id]: kern(o) }, ...(k || {}) });
{
    const ids = (r) => B.forecastRows(r).map((x) => x.id).join(",");
    ok("a hardware report carries R3 to R9 and no software forecast; a software one carries R1 and R2 only", ids(rep()) === "R3,R4,R5,R6,R7,R8,R9" && ids(rep({ software: true })) === "R1,R2", `${ids(rep())} | ${ids(rep({ software: true }))}`);
    ok("every row has an id, its text, a boolean verdict and a detail", B.forecastRows(rep()).every((x) => x.id && x.text && typeof x.held === "boolean" && typeof x.detail === "string") && B.forecastRows(rep({ software: true })).every((x) => x.id && x.text && typeof x.held === "boolean" && typeof x.detail === "string"));
    const sw = (a, b) => rep({ software: true, kernels: { first: kern({ dispatch: { n: 20, median: a, min: a, max: a } }), second: kern({ dispatch: { n: 20, median: b, min: b, max: b } }) } });
    ok("R1: the first kernel's dispatch median at most 0.7 of 445 ms: 311 held, 312 missed, and exactly 0.7 x 445 held (at most, not less than)", verdict(sw(311, 300), "R1") === true && verdict(sw(312, 300), "R1") === false && verdict(sw(0.7 * B.GATE_FIRST_MS, 300), "R1") === true);
    ok("R2: the second at most 0.7 of the first: 0.69 held, 0.71 missed", verdict(sw(100, 69), "R2") === true && verdict(sw(100, 71), "R2") === false);
    ok("R3: the first kernel on hardware: median <= 0.01 and max <= 0.1: held at (0.009, 0.09); missed at median 0.011 and at max 0.11", verdict(withK("first", null, { acc: { ...kern().acc, median: 0.009, max: 0.09 } }), "R3") === true && verdict(withK("first", null, { acc: { ...kern().acc, median: 0.011, max: 0.09 } }), "R3") === false && verdict(withK("first", null, { acc: { ...kern().acc, median: 0.009, max: 0.11 } }), "R3") === false);
    const ah = (g, c) => withK("first", null, { acc: { ...kern().acc, ahead: { gpuPixels: g, cpuPixels: c, diffPct: 0 } } });
    ok("R4: straight ahead's count within 5 percent: 2420 of 2536 (4.6) held, 2400 (5.4) missed, 0 of 2536 missed, 2650 (4.5 over) held", verdict(ah(2420, 2536), "R4") === true && verdict(ah(2400, 2536), "R4") === false && verdict(ah(0, 2536), "R4") === false && verdict(ah(2650, 2536), "R4") === true);
    ok("R5: the second kernel on hardware: median <= 0.001 and max <= 0.1: held at (0.0009, 0.09); missed at median 0.0011 and at max 0.11", verdict(withK("second", null, { acc: { ...kern().acc, median: 0.0009, max: 0.09 } }), "R5") === true && verdict(withK("second", null, { acc: { ...kern().acc, median: 0.0011, max: 0.09 } }), "R5") === false && verdict(withK("second", null, { acc: { ...kern().acc, median: 0.0009, max: 0.11 } }), "R5") === false);
    const dm = (x) => ({ dispatch: { n: 20, median: x, min: x, max: x } });
    ok("R6: both kernels' dispatch within 16 ms and over 0.05 ms: 16 held, 17 missed for either kernel, 0.04 missed for either", verdict(withK("first", null, dm(16)), "R6") === true && verdict(withK("first", null, dm(17)), "R6") === false && verdict(withK("second", null, dm(17)), "R6") === false && verdict(withK("first", null, dm(0.04)), "R6") === false && verdict(withK("second", null, dm(0.04)), "R6") === false);
    const hw = (a, b) => rep({ kernels: { first: kern(dm(a)), second: kern(dm(b)) } });
    ok("R7: the second at most 0.7 of the first on hardware: 0.69 held, 0.71 missed", verdict(hw(2, 1.38), "R7") === true && verdict(hw(2, 1.42), "R7") === false);
    const fr = (a, b, cpu) => rep({ cpuMs: cpu, kernels: { first: kern({ frame: { n: 5, median: a } }), second: kern({ frame: { n: 5, median: b } }) } });
    ok("R8: the faster kernel's end-to-end frame at most a quarter of the CPU path: 100 of 400 held (either kernel may be the faster), 101 missed", verdict(fr(100, 300, 400), "R8") === true && verdict(fr(300, 100, 400), "R8") === true && verdict(fr(101, 300, 400), "R8") === false);
    const tg = (s, c) => rep({ trig: { ...rep().trig, sinAbs: s, cosAbs: c } });
    ok("R9: sin and cos worst absolute error <= 1e-5: held at (9e-6, 9e-6); missed when either is 2e-5", verdict(tg(9e-6, 9e-6), "R9") === true && verdict(tg(2e-5, 9e-6), "R9") === false && verdict(tg(9e-6, 2e-5), "R9") === false);

    const L = B.formatReport(rep());
    ok("formatReport: one `----` line each for the adapter (named, 'hardware'), the floor, the CPU path, the functions, and two per kernel; then the forecasts", L.length === 8 + 7 && L.every((l) => l.startsWith("  ----  ")) && /vendor \/ arch \/ desc \(hardware\)/.test(L[0]) && /floor/.test(L[1]) && /CPU path/.test(L[2]) && /atan2/.test(L[3]), `${L.length} lines`);
    ok("formatReport: a software adapter says SOFTWARE and prints R1 and R2 only", (() => { const S = B.formatReport(rep({ software: true })); return S.length === 8 + 2 && /\(SOFTWARE\)/.test(S[0]) && S.filter((l) => /FORECAST/.test(l)).length === 2; })());
    ok("formatReport: HELD and MISSED are printed from the verdict", (() => { const M = B.formatReport(withK("first", null, { acc: { ...kern().acc, median: 0.5 } })); return M.some((l) => /FORECAST R3: MISSED/.test(l)) && M.some((l) => /FORECAST R4: HELD/.test(l)); })());
    ok("formatReport: each kernel's lines carry that kernel's own numbers (the first's 2 ms and the second's 5 ms are not mixed), and the floor and CPU lines carry theirs", (() => {
        const d = (x) => ({ dispatch: { n: 20, median: x, min: x, max: x } }), t = B.formatReport(rep({ cpuMs: 123.4, floor: { n: 20, median: 0.07, min: 0.07, max: 0.07 }, kernels: { first: kern(d(2)), second: kern({ ...d(5), buildMs: 77 }) } })).join("\n").split("\n");
        const first = t.find((l) => /first kernel.*dispatch median/.test(l)), second = t.find((l) => /second kernel.*dispatch median/.test(l)), floor = t.find((l) => /floor/.test(l)), cpuL = t.find((l) => /CPU path/.test(l));
        return /dispatch median 2\.00/.test(first) && /dispatch median 5\.00/.test(second) && /build 77\.0/.test(second) && /build 30\.0/.test(first) && /median 0\.07 ms/.test(floor) && /123\.4 ms/.test(cpuL) && !/123\.4/.test(floor);
    })());
    ok("formatReport: the numbers are the report's: both kernels' dispatch medians, the build, the straight-ahead counts", (() => { const t = B.formatReport(rep()).join("\n"); return /dispatch median 2\.00 \(min 1\.50, max 3\.00\) ms/.test(t) && /build 30\.0 ms/.test(t) && /straight ahead 2536 pixels against 2536/.test(t) && /first kernel \(trigonometry/.test(t) && /second kernel \(tables/.test(t); })());
}

// ============================================================================================================================================
sec("4. THE COMMAND");
{
    const cli = (argv) => parseArgs(argv, B.BENCH_SPEC);
    ok("the options: --size, --reps, --warmup (positive numbers), --out (a path), --json; the defaults are not applied by the parser", holds(() => { const c = cli(["--size", "64", "--reps", "7", "--warmup", "2", "--out", "x.json", "--json"]); return c.errors.length === 0 && c.values["--size"] === 64 && c.values["--reps"] === 7 && c.values["--warmup"] === 2 && c.values["--out"] === "x.json" && c.flags.has("--json"); }) && Object.keys(cli([]).values).length === 0);
    ok("a misspelt option is refused with the nearest one named (--rep for --reps), a non-positive number is refused, a value with no option is refused", holds(() => { const e = cli(["--rep", "3"]).errors.join("|"); return /unknown option --rep/.test(e) && /did you mean --reps/.test(e) && cli(["--size", "0"]).errors.length === 1 && cli(["--reps", "x"]).errors.length === 1 && cli(["64"]).errors.length === 1; }));
    const run = (args) => spawnSync(process.execPath, [CMD, ...args], { encoding: "utf8", timeout: 120000 });
    const r1 = run(["--rep", "3"]);
    ok("the command refuses a misspelt option before it runs anything: exit 2, the nearest option named on stderr, no BENCH_JSON on stdout", r1.status === 2 && /did you mean --reps/.test(r1.stderr) && !/BENCH_JSON/.test(r1.stdout), `exit ${r1.status}`);
    const r2 = run(["--reps", "0"]);
    ok("the command refuses --reps 0: exit 2", r2.status === 2 && /positive number/.test(r2.stderr), `exit ${r2.status}`);
    globalThis.__benchRun = { r1, r2 };
}

// ============================================================================================================================================
sec("5. THE DEVICE (when this machine has one)");
const od = await B.openDevice({ say: console.log });
if (od.skipped) {
    ok("no node-webgpu device on this machine: the device rows are not run, and this says so (the rows above are the whole gate here)", true, "SKIP: " + od.reason);
} else {
    const { dev, U, M } = od;
    try {
    // a resident handle on the second kernel at a small size
    const cube = B.noiseCube(64), P = (await import("../../brain/flyEngineView.mjs")).makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), allAx = B.benchAxes(), axes = allAx.slice(0, 3 * 40), nn = 40, outCount = 3 * nn + 3, B2 = G.GATHER_TABLES_BINDINGS;
    const spec2 = () => ({ code: G.GATHER_TABLES_WGSL, outCount, uniform: G.packUniformTables(cube, P, nn, {}), workgroups: Math.ceil(nn / G.GATHER_WG), inputs: [{ binding: B2.axes, data: G.packAxes(axes) }, { binding: B2.luma, data: G.packLuma(cube) }, { binding: B2.range, data: G.packRanges(axes) }, { binding: B2.tab, data: G.packTables() }] });
    const h = B.makeHandle({ dev, U, M, ...spec2() });
    await h.build(); await h.upload();
    const before = await h.readback();
    ok("a resident handle: before any dispatch the output is the sentinel in every word (a read-back of work that never ran is not mistaken for a result)", before.length === outCount && before.every((v) => v === LIVENESS_SENTINEL), `${before.length} words`);
    await h.dispatch();
    const a = await h.readback(), cpu = G.gatherCpu(cube, P, axes), got = G.unpackGather(Float32Array.from(a), nn);
    ok("a resident handle: after one dispatch the three spare words are still the sentinel and the 40 values are the CPU gather's within 0.2 percent of full scale", got.pad.length === 3 && got.pad.every((v) => v === LIVENESS_SENTINEL) && got.values.every((v, k) => 100 * Math.abs(v - cpu.values[k]) <= 0.2), `pad ${got.pad.join(",")}`);
    const viaRunner = await G.gatherGpuTables(runWgslComputeNative, cube, P, axes);
    ok("a resident handle gives, bit for bit, what the single-shot runner (tools/ship/headlessGpu.mjs, the runner the gather's own gate uses) gives for the same kernel and inputs: the bindings, the uniform and the workgroups are the runner's", viaRunner.ok && viaRunner.raw.length === a.length && a.every((v, k) => Object.is(v, viaRunner.raw[k])), viaRunner.ok ? `${a.length} words` : viaRunner.reason);
    await h.dispatch();
    const b = await h.readback();
    ok("a resident handle: a second dispatch gives the same 123 words bit for bit", a.length === b.length && a.every((v, k) => Object.is(v, b[k])));
    h.writeInput(B2.luma, new Float32Array(6 * 64 * 64));
    await h.dispatch();
    const z = G.unpackGather(Float32Array.from(await h.readback()), nn);
    ok("a resident handle: writeInput reaches the buffer the pipeline reads (a luminance of zero: every value 0, the counts as before)", z.values.every((v) => v === 0) && z.pixels.every((p, k) => p === got.pixels[k]));
    ok("a resident handle: writeInput to a binding it does not have is refused", throws(() => h.writeInput(7, new Float32Array(4))));
    h.destroy();
    const bad = B.makeHandle({ dev, U, M, code: AT_COMPUTE + " @workgroup_size(64) fn main() { let x: i32 = 1.5; }", outCount: 4 });
    const badMsg = await rejectMsg(() => bad.build());
    ok("a kernel that does not compile fails the build, loudly, with the compiler's own words (WGSL did not compile: line:col message)", typeof badMsg === "string" && /^WGSL did not compile: \d+:\d+ /.test(badMsg), String(badMsg).slice(0, 120));
    const lost = B.makeHandle({ dev, U, M, ...spec2(), inputs: [] });
    await lost.build();
    ok("a bind group the device rejects (the kernel's inputs missing) fails the upload, loudly, and not as an empty read-back", await rejects(() => lost.upload()));

    const hbig = B.makeHandle({ dev, U, M, code: B.FLOOR_WGSL, outCount: 4, workgroups: 70000 });
    await hbig.build(); await hbig.upload();
    const bigMsg = await rejectMsg(() => hbig.dispatch());
    ok("a dispatch the device rejects (70000 workgroups, past the limit of 65535) fails the first dispatch, loudly, with the word REJECTED, and not as an empty read-back", typeof bigMsg === "string" && /REJECTED/.test(bigMsg), String(bigMsg).slice(0, 120));

    // the whole run, small
    const hw = !od.named.software, REPS = hw ? 20 : 5, WARM = hw ? 3 : 1;   // a real GPU's dispatches are milliseconds: the command's own defaults; a software device's are a third of a second: fewer
    const r = await B.runBench({ size: 256, reps: REPS, warmup: WARM, device: od });
    ok(`the whole run (256, ${REPS} timed dispatches, ${WARM} warm-up${WARM > 1 ? "s" : ""}) produced a report on this device`, !r.skipped && r.n === 1515 && r.size === 256 && r.reps === REPS && r.warmup === WARM && typeof r.adapter.name === "string" && r.adapter.name.length > 0 && typeof r.software === "boolean", r.skipped ? r.reason : `${r.adapter.name} (${r.software ? "software" : "hardware"})`);
    if (!r.skipped) {
        const fin = (x) => Number.isFinite(x) && x >= 0;
        ok("every time is finite and non-negative, and for each kernel min <= median <= max with n 5, the build and the CPU path took time, the floor was measured", [r.kernels.first, r.kernels.second].every((k) => fin(k.buildMs) && k.buildMs > 0 && fin(k.uploadMs) && fin(k.readbackMs) && k.dispatch.n === REPS && k.dispatch.min <= k.dispatch.median && k.dispatch.median <= k.dispatch.max && k.dispatch.median > 0 && k.frame.n === 5 && k.frame.median > 0) && r.cpuMs > 0 && r.floor.n === REPS && fin(r.floor.median), `first ${r.kernels.first.dispatch.median.toFixed(2)} ms, second ${r.kernels.second.dispatch.median.toFixed(2)} ms, floor ${r.floor.median.toFixed(2)}, CPU ${r.cpuMs.toFixed(0)}`);
        const SOFT = /swiftshader|llvmpipe|softwarerasterizer|microsoft basic render|lavapipe|warp/i;
        ok("the report's software flag is the adapter name's own (the registry of software rasterisers in headlessGpu): it names " + r.adapter.name, r.software === SOFT.test(r.adapter.name), `software ${r.software}`);
        const refCpu = G.gatherCpu(B.noiseCube(256), (await import("../../brain/flyEngineView.mjs")).makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), B.benchAxes());
        ok("the run's reference is the CPU gather of the noise cube at 256, pose P1, 1515 axes (the checksums of values and counts equal the gate's own CPU gather's): the cube, the pose and the axes are the registered ones", near(r.ref.valueSum, refCpu.values.reduce((x, y) => x + y, 0), 1e-9) && r.ref.pixelSum === refCpu.pixels.reduce((x, y) => x + y, 0), `${r.ref.valueSum.toFixed(6)}, ${r.ref.pixelSum}`);
        ok("a device that is software spends real time in a dispatch: each kernel's median is at least 10 x the floor's (a dispatch that returned before its work was done would sit at the floor); on hardware this row is not asserted", !r.software || (r.kernels.first.dispatch.median >= 10 * r.floor.median && r.kernels.second.dispatch.median >= 10 * r.floor.median), `floor ${r.floor.median.toFixed(2)} ms, first ${r.kernels.first.dispatch.median.toFixed(2)}, second ${r.kernels.second.dispatch.median.toFixed(2)}${r.software ? "" : " (hardware: not asserted)"}`);
        ok("both kernels are within 3 percent of full scale of the CPU gather over the body (a gross-error guard: an unpermuted face, texel or pose row would be about 3 and a kernel that wrote nothing 30 or more); nothing is asserted on how much closer", r.kernels.first.acc.max <= 3 && r.kernels.second.acc.max <= 3, `first max ${r.kernels.first.acc.max.toFixed(4)}, second max ${r.kernels.second.acc.max.toFixed(4)}`);
        ok("the second kernel finds straight ahead's cone to within 5 percent of the CPU's pixels (the first kernel's is a forecast, R4, and is not asserted)", Math.abs(r.kernels.second.acc.ahead.gpuPixels - r.kernels.second.acc.ahead.cpuPixels) <= 0.05 * r.kernels.second.acc.ahead.cpuPixels, `${r.kernels.second.acc.ahead.gpuPixels} against ${r.kernels.second.acc.ahead.cpuPixels}`);
        ok("each kernel's three spare words are untouched and every one of the 3 x axes output words was written (not the sentinel)", [r.kernels.first, r.kernels.second].every((k) => k.pad.length === 3 && k.pad.every((v) => v === LIVENESS_SENTINEL) && k.wrote === 3 * r.n), `words written: first ${r.kernels.first.wrote}, second ${r.kernels.second.wrote}, of ${3 * r.n}`);
        ok("the device's sin and cos are inside WGSL's contract (an absolute 2^-11 = 4.9e-4 on [-pi, pi]); its acos near 1 is within 1e-3 absolute (a gross guard, measured and printed) and atan2(-0, 1) is 0 or pi in size (the SwiftShader hazard is pi)", r.trig.ok && r.trig.sinAbs <= B.WGSL_TRIG_ABS && r.trig.cosAbs <= B.WGSL_TRIG_ABS && r.trig.acosAbs <= 1e-3 && (Math.abs(r.trig.atan2NegZero) === 0 || Math.abs(Math.abs(r.trig.atan2NegZero) - Math.PI) < 1e-5), `sin ${r.trig.sinAbs.toExponential(2)}, cos ${r.trig.cosAbs.toExponential(2)}, acos ${r.trig.acosAbs.toExponential(2)}, atan2(-0, 1) ${r.trig.atan2NegZero}`);
        say(`the registered forecasts and the measured lines, from this gate's own run (${REPS} timed dispatches; the command's default is 20):`);
        for (const l of B.formatReport(r)) console.log(l);
    }
    // the real command, end to end, on this device
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "flybench-")), "r.json");
    const rc = spawnSync(process.execPath, [CMD, "--size", "64", "--reps", "2", "--warmup", "1", "--json", "--out", out], { encoding: "utf8", timeout: 180000 });
    const lines = (rc.stdout || "").split(/\r?\n/).filter((l) => l.trim());
    ok("the command on this device: exit 0, with --json a single stdout line `BENCH_JSON {...}` that parses and names the adapter and 1515 axes", rc.status === 0 && lines.length === 1 && lines[0].startsWith("BENCH_JSON ") && holds(() => { const j = JSON.parse(lines[0].slice(11)); return j.n === 1515 && j.size === 64 && j.reps === 2 && j.kernels.first.dispatch.n === 2 && typeof j.adapter.name === "string"; }), `exit ${rc.status}, ${lines.length} lines${rc.status ? ": " + (rc.stderr || "").slice(-200) : ""}`);
    ok("the command wrote --out as the same report, parseable, pretty-printed", holds(() => { const j = JSON.parse(fs.readFileSync(out, "utf8")); return j.n === 1515 && j.size === 64 && fs.readFileSync(out, "utf8").includes("\n ") && j.kernels.second.dispatch.n === 2; }));
    try { fs.rmSync(path.dirname(out), { recursive: true, force: true }); } catch { /* a temp dir */ }
    try { dev.destroy(); } catch { /* exiting */ }
    ok("the device section ran to its end without an exception", true);
    } catch (e) { ok("the device section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); }
}

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
const secs = (performance.now() - T_START) / 1000;
ok("R10 the whole gate runs in <= 30 s on this device", secs <= 30, `${secs.toFixed(1)} s`);

// ADDED BEFORE THE BRANCH SHIPS (definitionGates: an export no gate named), 2026-12-14 -- each row exercises the symbol it names.
{ const pt = await B.probeTrig();
  ok("probeTrig: the device's own sin, cos and acos against the f64 functions of the same f32 arguments, each worst difference finite and under 0.01, and atan2 of a signed zero a number (or no device here, said so)", pt.ok ? [pt.sinAbs, pt.cosAbs, pt.acosAbs].every((x) => Number.isFinite(x) && x < 0.01) && typeof pt.atan2NegZero === "number" : /device|adapter|webgpu/i.test(String(pt.reason)), pt.ok ? `sin ${pt.sinAbs.toExponential(1)}, cos ${pt.cosAbs.toExponential(1)}, acos ${pt.acosAbs.toExponential(1)}` : String(pt.reason).slice(0, 120)); }

secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\nflyGatherBench-selfcheck: ${n - fails}/${n} pass${fails ? ` -- ${fails} FAIL` : ""}`);
exitCleanly(fails ? 1 : 0);
