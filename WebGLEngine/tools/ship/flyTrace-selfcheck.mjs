// WebGLEngine/tools/ship/flyTrace-selfcheck.mjs -- THE GATE OF brain/flyTraceTiming.mjs, tools/ship/flyTrace.mjs and tools/ship/webgpuHarness.mjs's `trace` (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 44,
// committed at 5fd0582cd before any of them existed).
//
//   node tools/ship/flyTrace-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants and what is traced; the harness's trace refusals and its event filter; the page side (traceBlock, runTraceLaunch) against a scripted module; analyzeTrace on events worked by hand;
// the forecasts R1 to R5 at their edges; the report; the command's launches through a scripted page runner (that it asks the harness to trace, and analyses what comes back); and, where a browser with WebGPU
// exists, the harness traced and untraced on a tiny page, a small real run (counts only) and THE REGISTERED EXPERIMENT, printed. R6 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 3 --warmup 1 --frames 2
// --launches 2 with every time masked. IT SHOWED MORE THAN COUNTS OF ROWS: the number of polling intervals in each run -- about 18,000 heard against 4,000 unheard -- which says on SwiftShader that the GPU process
// polls about four times as often when asked: a hint at R2. Said here and in section 44.1; R2 was not changed after it. The harness's trace option was also run once on a tiny page (names and counts only).
// The gate's first run up to section 6 found my mistake: the JSON line carried every interval (thousands a launch) and overflowed the child's output buffer; compactAnalysis keeps counts and medians.
//
// SABOTAGE LOG (2026-12-15, before the registered read). 20 one-spot mutants (the harness's trace option H1-H6, flyTraceTiming T1-T12, the command X1-X2), each gate run stopped where section 6 begins: ALL 20
// RED BY NAME -- H1 2, H2 1, H3 3, H4 1, H5 1, H6 1, T1 1, T2 2, T3 1, T4 1, T5 1, T6 3, T7 2, T8 1, T9 1, T10 2, T11 1, T12 4, X1 2, X2 3. No green mutant, so no finding.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyTrace.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyTrace.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const TT = await import("../../brain/flyTraceTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyTrace-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nextUp = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x); let b = d.getBigUint64(0); b += x >= 0 ? 1n : -1n; d.setBigUint64(0, b); return d.getFloat64(0); };
const nextDown = (x) => -nextUp(-x);






// ============================================================================================================================================
sec("1. THE CONSTANTS AND WHAT IS TRACED");
ok("register 44's configuration: size 256, 1024 bodies, 3 launches of 2 rounds, 2 warm-up and 10 pipelined steps, 2m's flight of 6; the ways MF (heard) and MFoff; the thresholds (R2 2 x, R3 0.5 to 5 ms, R4 0.3, R5 0.4)",
    eq(TT.TRACE_REGISTERED, { size: 256, bodies: 1024, launches: 3, rounds: 2, reps: 10, warmup: 2, frames: 6, advance: 1.5 }) && eq(TT.TRACE_WAYS, ["MF", "MFoff"]) && eq(TT.TRACE_OF, { MF: { hear: true }, MFoff: { hear: false } }) && eq(TT.TRACE_THRESHOLDS, { pollRatio: 2, pollLo: 0.5, pollHi: 5, resume: 0.3, effect: 0.4 }));
ok("what is traced: the categories disabled-by-default-gpu.dawn and blink.user_timing; kept: PerformPollingWork, OnGpuControlReturnData and the swek: marks; frozen", eq(TT.TRACE_SPEC, { categories: ["disabled-by-default-gpu.dawn", "blink.user_timing"], names: ["WebGPUDecoderImpl::PerformPollingWork", "WebGPUImplementation::OnGpuControlReturnData"], prefix: "swek:" }) && Object.isFrozen(TT.TRACE_SPEC) && Object.isFrozen(TT.TRACE_SPEC.names) && TT.POLL === TT.TRACE_SPEC.names[0] && TT.RETURN === TT.TRACE_SPEC.names[1]);
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration (3 launches); traceArgs hands through the registered rounds, bodies and advance", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, launches: 3, hardware: false, json: false, out: null }) && eq(X.traceArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 2, bodies: 1024, advance: 1.5, axes: [9] }));
    const sp = X.TRACE_CLI_SPEC, { parseArgs } = await import("./cliArgs.mjs");
    ok("TRACE_CLI_SPEC: exactly the options --frames --launches --out --reps --size --warmup and the flags --hardware and --json, frozen; a misspelt option refused", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--launches", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && parseArgs(["--launch", "2"], sp).errors.some((e) => /did you mean --launches/.test(e)));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyEyeFrame.mjs")', 'import("/brain/flyTraceTiming.mjs")', "modules[w] = await EF.createFlyEyeFrame({ device: dev, scene: fl[0].scene, axes, P: flight[0].P, size: a.size, hear: TT.TRACE_OF[w].hear });", "TT.runTraceLaunch({ modules, flights, mark: (n) => performance.mark(n), now: () => performance.now(), rounds: a.rounds, reps: a.reps, warmup: a.warmup })", "modules[w].destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): two engine fly-eye frame modules on one 1024-body flight, heard and not, the marked blocks with the page's own performance.mark; everything destroyed", needs.every((x) => S.includes(x)), needs.filter((x) => !S.includes(x)).join(" | "));
}

// ============================================================================================================================================
sec("2. THE HARNESS'S trace: ITS REFUSALS AND ITS FILTER");
{
    const P = H.traceSpecProblem, ok1 = { categories: ["c"], names: ["n"], prefix: null };
    ok("traceSpecProblem: null and undefined are fine (no trace); a good spec is fine; a prefix alone or names alone is fine", P(null) === null && P(undefined) === null && P(ok1) === null && P({ categories: ["c"], names: [], prefix: "p" }) === null);
    ok("traceSpecProblem refuses by name: not an object, no categories, an empty category, names not a list, an empty prefix, a spec that keeps nothing", /trace must be null or/.test(P("x")) && /trace.categories must be a list of at least one/.test(P({ categories: [], names: ["n"] })) && /trace.categories/.test(P({ categories: [""], names: ["n"] })) &&
        /trace.names must be a list/.test(P({ categories: ["c"], names: "n" })) && /trace.prefix must be a non-empty string or null/.test(P({ categories: ["c"], names: ["n"], prefix: "" })) && /trace keeps nothing/.test(P({ categories: ["c"], names: [] })));
    const raw = [{ name: "A", ph: "X", ts: 1, dur: 2, pid: 1, tid: 2, args: { big: 1 } }, { name: "B", ph: "I", ts: 3, pid: 1, tid: 3 }, { name: "swek:x", ph: "I", ts: 4, pid: 2, tid: 1 }, { ph: "M" }, { name: "sweky", ph: "I", ts: 5 }];
    ok("keepTraceEvents: keeps the named events and those starting with the prefix, as { name, ph, ts, dur, pid, tid } (dur null when absent, args dropped); a nameless event is skipped", eq(H.keepTraceEvents(raw, { names: ["A"], prefix: "swek:" }), [{ name: "A", ph: "X", ts: 1, dur: 2, pid: 1, tid: 2 }, { name: "swek:x", ph: "I", ts: 4, dur: null, pid: 2, tid: 1 }]) && eq(H.keepTraceEvents(null, { names: ["A"] }), []));
    const rr = await H.runInEngineOrigin({ engineRoot: ENG, script: "async () => 1", trace: { categories: [], names: ["n"] } });
    ok("runInEngineOrigin refuses a bad trace by name before anything launches (ok false, not skipped, the reason the harness's)", rr.ok === false && rr.skipped === false && /^harness: trace.categories must be/.test(rr.reason));
}

// ============================================================================================================================================
sec("3. THE PAGE SIDE AND THE TRACE SIDE");
{
    ok("traceOrder: MF, MFoff on even rounds, MFoff, MF on odd; markName", eq(TT.traceOrder(0), ["MF", "MFoff"]) && eq(TT.traceOrder(1), ["MFoff", "MF"]) && TT.markName(3, "MF", 7, "submit") === "swek:b3:MF:7:submit");
    const log = []; let t = 0, s = 0; const mod = { async submit(v) { log.push("S" + v.k); t += 1; return { s: s++ }; }, async collect(tk) { log.push("C" + tk.s); t += 0.5; } };
    const steps = await TT.traceBlock(mod, [{ k: 0 }, { k: 1 }], { b: 2, w: "MF", reps: 2, warmup: 1, mark: (n) => log.push(n), now: () => t });
    ok("traceBlock: each step marks submit, submits frame i mod length, collects the frame before, marks collected; the warm-up untimed; the last frame collected at the end; timed steps 1.5 ms", log.join() === "swek:b2:MF:0:submit,S0,swek:b2:MF:0:collected,swek:b2:MF:1:submit,S1,C0,swek:b2:MF:1:collected,swek:b2:MF:2:submit,S0,C1,swek:b2:MF:2:collected,C2" && eq(steps, [1.5, 1.5]));
    const log2 = []; const mods = { MF: { async submit() { return 1; }, async collect() {} }, MFoff: { async submit() { return 1; }, async collect() {} } };
    const pg = await TT.runTraceLaunch({ modules: mods, flights: { MF: [{}], MFoff: [{}] }, mark: (n) => log2.push(n), now: () => 0, rounds: 2, reps: 1, warmup: 1 });
    ok("runTraceLaunch: blocks numbered in run order -- MF, MFoff, MFoff, MF -- each its marks; the steps pooled per way", eq(pg.blocks, [{ b: 0, w: "MF" }, { b: 1, w: "MFoff" }, { b: 2, w: "MFoff" }, { b: 3, w: "MF" }]) && log2.filter((x) => x.endsWith(":submit")).map((x) => x.split(":")[1]).join() === "b0,b0,b1,b1,b2,b2,b3,b3" && pg.steps.MF.length === 2 && eq(pg.order, [["MF", "MFoff"], ["MFoff", "MF"]]));
    ok("runTraceLaunch refuses by name: a way without a module, a way without a flight, no mark or clock, warmup 0", await rejectsWith(() => TT.runTraceLaunch({ modules: { MF: mods.MF }, flights: { MF: [{}], MFoff: [{}] }, mark: () => {}, now: () => 0 }), /way MFoff needs a fly-eye frame module/) && await rejectsWith(() => TT.runTraceLaunch({ modules: mods, flights: { MF: [{}] }, mark: () => {}, now: () => 0 }), /way MFoff needs a flight/) &&
        await rejectsWith(() => TT.runTraceLaunch({ modules: mods, flights: { MF: [{}], MFoff: [{}] }, now: () => 0 }), /mark\(name\) and now\(\)/) && await rejectsWith(() => TT.runTraceLaunch({ modules: mods, flights: { MF: [{}], MFoff: [{}] }, mark: () => {}, now: () => 0, warmup: 0 }), /warmup 0/));
}
// events worked by hand (microseconds): block 0 is MF with warm-up 1 and 2 timed steps (i = 1, 2); block 1 is MFoff, the same
const EV = (o = {}) => {
    const e = [];
    const M = (b, w, i, what, ts) => e.push({ name: TT.markName(b, w, i, what), ph: "I", ts });
    M(0, "MF", 0, "submit", 0); M(0, "MF", 0, "collected", 900);
    M(0, "MF", 1, "submit", 1000); M(0, "MF", 1, "collected", 2000); M(0, "MF", 2, "submit", 2000); M(0, "MF", 2, "collected", 3000);
    for (const ts of [1100, 1300, 1500, 1700, 2100, 2300, 2500]) e.push({ name: TT.POLL, ph: "X", ts });
    e.push({ name: TT.RETURN, ph: "X", ts: 1900 }, { name: TT.RETURN, ph: "X", ts: 1950 }, { name: TT.RETURN, ph: "X", ts: 2800 });
    M(1, "MFoff", 1, "submit", 10000); M(1, "MFoff", 1, "collected", 12000); M(1, "MFoff", 2, "submit", 12000); M(1, "MFoff", 2, "collected", 14000);
    for (const ts of [10000, 11000, 12000, 13000]) e.push({ name: TT.POLL, ph: "X", ts });
    e.push({ name: TT.RETURN, ph: "X", ts: o.noReturn ? 9000 : 11900 }, { name: TT.RETURN, ph: "X", ts: 13500 });
    return e;
};
const PAGE = { rounds: 1, reps: 2, warmup: 1, blocks: [{ b: 0, w: "MF" }, { b: 1, w: "MFoff" }], steps: { MF: [1, 1], MFoff: [2, 2] } };
{
    const an = TT.analyzeTrace(EV(), PAGE);
    ok("analyzeTrace, worked by hand: MF's polls inside its timed window (1000 to 3000 us) are 1100 .. 2500 -> six intervals of 0.2 ms; MFoff's four polls 10000 .. 13000 -> three of 1.0 ms", eq(an.perWay.MF.intervals.map((x) => +x.toFixed(6)), [0.2, 0.2, 0.2, 0.4, 0.2, 0.2]) && eq(an.perWay.MFoff.intervals, [1, 1, 1]) && Math.abs(an.med.MF.interval - 0.2) < 1e-12 && an.med.MFoff.interval === 1);
    ok("analyzeTrace: the resume is the collected mark minus the LAST return inside the step (MF step 1: 2000 - 1950 = 0.05 ms; step 2: 3000 - 2800 = 0.2); MFoff 0.1 and 0.5; polls per step MF 4 and 3, MFoff 2 and 2", eq(an.perWay.MF.resumes.map((x) => +x.toFixed(6)), [0.05, 0.2]) && eq(an.perWay.MFoff.resumes.map((x) => +x.toFixed(6)), [0.1, 0.5]) && eq(an.perWay.MF.polls, [4, 3]) && eq(an.perWay.MFoff.polls, [2, 2]));
    ok("analyzeTrace: every block holds polls and returns, no mark is missing; the medians carry the page's steps", ["MF", "MFoff"].every((w) => an.perWay[w].blocksWithPolls === 1 && an.perWay[w].blocksWithReturns === 1 && an.perWay[w].missingMarks === 0 && an.perWay[w].blocks === 1) && an.med.MF.step === 1 && an.med.MFoff.step === 2);
    const an2 = TT.analyzeTrace(EV({ noReturn: true }), PAGE);
    ok("a step with no return inside it is counted (noReturn), not given a resume; a return BEFORE the step's submit mark does not count", an2.perWay.MFoff.noReturn === 1 && an2.perWay.MFoff.resumes.length === 1);
    const an3 = TT.analyzeTrace(EV().filter((e) => e.name !== TT.markName(0, "MF", 2, "collected")), PAGE);
    ok("a missing mark is counted (missingMarks), and its block's window is not read", an3.perWay.MF.missingMarks === 1 && an3.perWay.MF.intervals.length === 0 && an3.perWay.MF.blocksWithPolls === 0);
    ok("analyzeTrace refuses events that are not a list", throwsWith(() => TT.analyzeTrace(null, PAGE), /events/));
    const ca = TT.compactAnalysis(an);
    ok("compactAnalysis drops the lists and keeps their counts (MF 6 intervals, 2 resumes) and the medians", !("intervals" in ca.perWay.MF) && !("resumes" in ca.perWay.MF) && !("polls" in ca.perWay.MFoff) && ca.perWay.MF.nIntervals === 6 && ca.perWay.MF.nResumes === 2 && ca.perWay.MFoff.missingMarks === 0 && eq(ca.med, an.med));
}

// ============================================================================================================================================
sec("4. THE FORECASTS AND THE REPORT");
const AN = (mfI, offI, mfR, offR, mfS, offS) => ({ perWay: { MF: { missingMarks: 0, blocks: 2, blocksWithPolls: 2, blocksWithReturns: 2, nIntervals: 1, nResumes: 1, noReturn: 0 }, MFoff: { missingMarks: 0, blocks: 2, blocksWithPolls: 2, blocksWithReturns: 2, nIntervals: 1, nResumes: 1, noReturn: 0 } },
    med: { MF: { interval: mfI, resume: mfR, polls: 5, step: mfS }, MFoff: { interval: offI, resume: offR, polls: 2, step: offS } } });
const LN = (an, o = {}) => ({ page: { rounds: 2, reps: 10, warmup: 2 }, trace: { kept: 500, total: 9000 }, an, ...o });
const mkR = (launches = [0, 1, 2].map(() => LN(AN(0.25, 1, 0.0625, 0.0625, 1.75, 2.5))), o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches, ...o });
const row = (r, id) => TT.forecastRows(r).find((x) => x.id === id);
{
    ok("five rows R1 to R5, all held on this fixture; on software (or no flag) R2 to R5 NOT READ", eq(TT.forecastRows(mkR()).map((x) => x.id), ["R1", "R2", "R3", "R4", "R5"]) && TT.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => TT.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "R2,R3,R4,R5"));
    const bad = (mut) => { const a = AN(0.25, 1, 0.0625, 0.0625, 1.75, 2.5); mut(a); return mkR([LN(AN(0.25, 1, 0.0625, 0.0625, 1.75, 2.5)), LN(a), LN(AN(0.25, 1, 0.0625, 0.0625, 1.75, 2.5))]); };
    ok("R1: two launches miss; a trace error misses; a missing mark, a block without polls, a block without returns, or fewer blocks than rounds each miss", row(mkR(mkR().launches.slice(0, 2)), "R1").held === false && row(mkR([LN(AN(0.25, 1, 0, 0, 1, 2)), LN(AN(0.25, 1, 0, 0, 1, 2), { trace: { kept: 1, total: 1, error: "x" } }), LN(AN(0.25, 1, 0, 0, 1, 2))]), "R1").held === false &&
        row(bad((a) => { a.perWay.MF.missingMarks = 1; }), "R1").held === false && row(bad((a) => { a.perWay.MFoff.blocksWithPolls = 1; }), "R1").held === false && row(bad((a) => { a.perWay.MF.blocksWithReturns = 1; }), "R1").held === false && row(bad((a) => { a.perWay.MF.blocks = 3; }), "R1").held === false);
    ok("R2 ON its edge: an unheard interval of exactly twice the heard (0.5 against 0.25) holds in every launch; a double below in one misses", row(mkR([0, 1, 2].map(() => LN(AN(0.25, 0.5, 0.0625, 0.0625, 1.75, 2.5)))), "R2").held === true && row(mkR([0, 1, 2].map((i) => LN(AN(0.25, i === 1 ? nextDown(0.5) : 0.5, 0.0625, 0.0625, 1.75, 2.5)))), "R2").held === false);
    ok("R3 ON its edges: 0.5 and 5 hold; a double outside either, in one launch, misses", [0.5, 5].every((v) => row(mkR([0, 1, 2].map(() => LN(AN(0.125, v, 0.0625, 0.0625, 1.75, 2.5)))), "R3").held === true) && [nextDown(0.5), nextUp(5)].every((v) => row(mkR([0, 1, 2].map((i) => LN(AN(0.125, i === 2 ? v : 1, 0.0625, 0.0625, 1.75, 2.5)))), "R3").held === false));
    ok("R4 beside its edge (0.3 is not a binary fraction): resumes of 0.25 both ways hold; 0.3125 in one way of one launch misses", row(mkR([0, 1, 2].map(() => LN(AN(0.25, 1, 0.25, 0.25, 1.75, 2.5)))), "R4").held === true && row(mkR([0, 1, 2].map((i) => LN(AN(0.25, 1, 0.25, i === 0 ? 0.3125 : 0.25, 1.75, 2.5)))), "R4").held === false);
    ok("R5 beside its edge (0.4 is not a binary fraction): a mean effect of 0.5 holds; 0.375 misses; heard slower misses", row(mkR([0, 1, 2].map(() => LN(AN(0.25, 1, 0.0625, 0.0625, 2, 2.5)))), "R5").held === true && row(mkR([0, 1, 2].map(() => LN(AN(0.25, 1, 0.0625, 0.0625, 2.125, 2.5)))), "R5").held === false && row(mkR([0, 1, 2].map(() => LN(AN(0.25, 1, 0.0625, 0.0625, 3, 2.5)))), "R5").held === false);
    const L = TT.formatReport(mkR([0, 1, 2].map(() => LN(AN(0.25, 1, 0.0625, 0.0625, 1.75, 2.5)))));
    ok("the report: `----` lines; the adapter and the run's own rounds and steps; a line per launch with the trace's counts and each way's step, polling interval, polls a step and resume; the five forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /3 launches, each a fresh page of two modules \(MF heard, MFoff not\), traced: 2 rounds, 2 warm-up and 10 pipelined steps a block/.test(L[0]) && /^  ----  launch 1: trace 500 events kept of 9000; MF step 1.75, polling interval 0.250 \(1\), polls a step 5.00, resume 0.063 \(1; no return 0\); MFoff step 2.50, polling interval 1.000/.test(L[1]) && eq(L.slice(-5).map((l) => (l.match(/FORECAST (R\d)/) || [])[1]), ["R1", "R2", "R3", "R4", "R5"]));
}

// ============================================================================================================================================
sec("5. THE COMMAND, through a scripted page runner; the harness traced and untraced; a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const page = { rounds: 1, reps: 2, warmup: 1, blocks: PAGE.blocks, steps: PAGE.steps, order: [["MF", "MFoff"]], size: 64, n: 1515, asks: { MF: 9, MFoff: 0 } };
    const good = (seen, o = {}) => async (opts) => { seen.push(opts); return { ok: true, adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, pageErrors: [], result: { r: page, errs: [] }, ...(o.noTrace ? {} : { trace: { events: EV(), total: 99 } }) }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes THREE harness calls, each ASKING THE HARNESS TO TRACE (the registered categories, names and prefix) with the hardware arguments; exits 0, prints the report then TRACE_JSON",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 3 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.trace, { categories: [...TT.TRACE_SPEC.categories], names: [...TT.TRACE_SPEC.names], prefix: "swek:" })) && /^TRACE_JSON /.test(a.o.out.at(-1)));
    const js = JSON.parse(a.o.file[1]);
    ok("the TRACE_JSON line keeps each launch's trace COUNTS (kept, total), not its events, and the analysis COMPACTED -- counts and medians, no lists (MF's intervals 0.2 ms, MFoff's 1.0)", js.launches.length === 3 && js.launches.every((x) => x.trace.kept === EV().length && x.trace.total === 99 && !("events" in x.trace) && !("intervals" in x.an.perWay.MF) && x.an.perWay.MF.nIntervals === 6 && Math.abs(x.an.med.MF.interval - 0.2) < 1e-12 && x.an.med.MFoff.interval === 1));
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    ok("a launch whose harness returns no trace ends the run with exit 3, by name; a skipped launch too", await endsAt3(good([], { noTrace: true }), /launch 1: the harness returned no trace/) && await endsAt3(async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real runs and section 6 are skipped");
    else {
        const tiny = "async () => { performance.mark('swek:tiny'); const ad = await navigator.gpu.requestAdapter(); const dev = await ad.requestDevice(); const b = dev.createBuffer({ size: 256, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); const e = dev.createCommandEncoder(); dev.queue.submit([e.finish()]); await b.mapAsync(GPUMapMode.READ); return 7; }";
        const t1 = await H.runInEngineOrigin({ engineRoot: ENG, script: tiny, trace: { categories: [...TT.TRACE_SPEC.categories], names: [...TT.TRACE_SPEC.names], prefix: "swek:" } }), t0 = await H.runInEngineOrigin({ engineRoot: ENG, script: tiny });
        ok("the harness on a tiny page: traced, the result as before plus a trace holding the page's own mark and at least one kept GPU event, only kept events' fields; untraced, the same result and NO trace field", t1.ok && t1.result === 7 && t1.trace && !t1.trace.error && t1.trace.events.some((e) => e.name === "swek:tiny") && t1.trace.events.some((e) => TT.TRACE_SPEC.names.includes(e.name)) && t1.trace.events.every((e) => eq(Object.keys(e).sort(), ["dur", "name", "ph", "pid", "tid", "ts"])) && t0.ok && t0.result === 7 && !("trace" in t0), JSON.stringify({ kept: t1.trace && t1.trace.events.length, total: t1.trace && t1.trace.total }));
        const rc = run(["--size", "32", "--reps", "3", "--warmup", "1", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^TRACE_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, two launches) exits 0 with a TRACE_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches the trace came back without error, every timed step's marks were in it, every block held polls and returns, and the heard module asked while the unheard did not", jc.launches.every((x) => !x.trace.error && TT.TRACE_WAYS.every((w) => x.an.perWay[w].missingMarks === 0 && x.an.perWay[w].blocksWithPolls === x.an.perWay[w].blocks && x.an.perWay[w].blocksWithReturns === x.an.perWay[w].blocks) && x.page.asks.MF > 0 && x.page.asks.MFoff === 0), JSON.stringify(jc.launches.map((x) => x.trace)));
    }
}

// ============================================================================================================================================
sec("6. THE REGISTERED EXPERIMENT (size 256; three traced launches of MF and MFoff, 1024 bodies; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runTraceFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runTraceFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran three traced pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 3, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 rounds, every way 20 timed steps", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.page.rounds === 2 && TT.TRACE_WAYS.every((w) => x.page.steps[w].length === 20)));
    ok("no page error", r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 44 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of TT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", TT.forecastRows(r).every((x) => (r.software && /^R[2-5]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast R6: ${secs <= 600 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 600 s (the section 7 line is the last the gate prints before its verdict)`);
    ok("R6 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyTrace.mjs", "brain/flyTraceTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
