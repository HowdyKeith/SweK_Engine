// WebGLEngine/tools/ship/flyDepth-selfcheck.mjs -- THE GATE OF brain/flyDepthTiming.mjs and tools/ship/flyDepth.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 42, committed at d3510a179 before
// either existed).
//
//   node tools/ship/flyDepth-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); depthOrder; depthBlock against a scripted handle and clock at depths 1 and 2 (what it submits and collects, the lag, the flush,
// the card's timeline); runDepthLaunch; depthStats (worked by hand); the forecasts P1 to P5 at their edges; the report; the command's launches through a scripted page runner; and, where a browser with WebGPU
// exists, a small real run (counts, frame counts and lags only) and THE REGISTERED EXPERIMENT, printed. P6 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 2 --warmup 2 --frames 2
// --launches 2 with every number masked but the lags: both launches ran, every step collected at its depth (B 1, BD 2, F1 1, F1D 2); P1 read MISSED there because two launches are not eight.
//
// One fixture mistake of mine, before the blind run: the warm-up row's timed periods are 2, 3, 4 (as its own text said), not 3, 4, 5.
//
// SABOTAGE LOG (2026-12-15, before the registered read). 19 one-spot mutants (flyDepthTiming Q1-Q18, flyDepth X1), each gate run stopped where section 5 begins: 18 red by name -- Q1 1, Q2 4, Q3 5, Q4 4, Q5 2,
// Q7 1, Q8 1, Q9 1, Q10 2, Q11 1, Q12 1, Q13 1, Q14 1, Q15 1, Q16 1, Q17 1, Q18 1, X1 2 -- and ONE GREEN THAT IS NOT A FINDING: Q6 (the lag reported as the registered depth instead of measured). While
// collection is right the measured lag IS the depth, so no input tells Q6 from the code; it is an equivalent mutant. The collection order itself is read directly (the rows that kill Q2, Q3 and Q10).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyDepth.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyDepth.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const PT = await import("../../brain/flyPairTiming.mjs");
const CT = await import("../../brain/flyCardTiming.mjs");
const ST = await import("../../brain/flySchedTiming.mjs");
const DT = await import("../../brain/flyDepthTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyDepth-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
sec("1. THE CONSTANTS, THE OPTIONS AND THE PAGE'S SCRIPT");
ok("register 42's configuration is 3b's with the gather's ring 3 (8 launches, 2 rounds, 2 warm-up and 10 pipelined steps, a clock of 1024 stamps); the ways B, BD, F1, F1D on the fields B, B, F1, F1 at depths 1, 2, 1, 2",
    eq(DT.DEPTH_REGISTERED, { ...ST.SCHED_REGISTERED, ring: 3 }) && Object.isFrozen(DT.DEPTH_REGISTERED) && eq(DT.DEPTH_WAYS, ["B", "BD", "F1", "F1D"]) && eq(DT.DEPTH_OF, { B: { field: "B", depth: 1 }, BD: { field: "B", depth: 2 }, F1: { field: "F1", depth: 1 }, F1D: { field: "F1", depth: 2 } }) && eq(DT.DEPTH_THRESHOLDS, { gain: 0.2, flat: 0.15 }) && eq(DT.DEPTH_CLAIM, { calls: 1, cbs: 2 }));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, launches 1", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, launches: 8, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--launches": "1" }, /--launches 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("depthArgs: the registered rounds, capacity, bodies, advance and RING 3, the rest handed through", eq(X.depthArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 2, capacity: 1024, bodies: 1024, advance: 1.5, ring: 3, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyDepthTiming.mjs")', "clock = PC.createPassClock(dev.gpu, { capacity: a.capacity });", "gather = await PG.createPageGather({ gpu: clock.device, lumaBuffer: batch.buffer, size: a.size, axes, P: flight[0].P, ring: a.ring });", "CT.probeGather(gather,",
        "for (const w of DT.DEPTH_WAYS) { wf[w] = fields[DT.DEPTH_OF[w].field]; wl[w] = flights[DT.DEPTH_OF[w].field]; }", "ladder: [...DT.DEPTH_WAYS], fields: wf, flights: wl,", "DT.runDepthLaunch(h, { clock, probe: pg.probe, rounds: a.rounds, reps: a.reps, warmup: a.warmup })", "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 3b's page with the gather's ring from the arguments, BD and F1D sharing B's and F1's fields, runDepthLaunch; everything destroyed; no hearing", needs.every((x) => S.includes(x)) && !S.includes("setHear") && !S.includes("raw("), needs.filter((x) => !S.includes(x)).join(" | "));
    const sp = X.DEPTH_SPEC;
    ok("DEPTH_SPEC: exactly the options --frames --launches --out --reps --size --warmup and the flags --hardware and --json, frozen", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--launches", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]));
}

// ============================================================================================================================================
sec("2. depthOrder, depthBlock, runDepthLaunch AND depthStats");
const P_ = (b, e) => ({ label: "probe", begin: b, end: e }), W_ = (b, e) => ({ label: "work", begin: b, end: e });
const scripted = (o = {}) => {
    const log = []; let t = 0, serial = 0, inflight = 0, maxIn = 0;
    const h = { F: 3, ladder: ["B", "BD", "F1", "F1D"], now: () => t, async submit(w, k) { log.push("S" + serial); inflight++; maxIn = Math.max(maxIn, inflight); t += 0.25; return { s: serial++, w }; },
        async collect(tk) { log.push("C" + tk.s); inflight--; t += ({ B: 1, BD: 0.75, F1: 2, F1D: 1.5 }[tk.w]) - 0.25; }, async flush(tk) { log.push("F" + tk.s); inflight--; }, async count(w) { log.push("N" + w); return { ...DT.DEPTH_CLAIM }; } };
    let frames = 0; const clock = { labels() { frames++; }, on() { frames = 0; log.push("on"); }, off() { log.push("off"); }, async readStamps() { const out = []; let at = 0; for (let i = 0; i < frames; i++) { out.push(P_(at, at + 0.1), W_(at + 0.2, at + 0.5), W_(at + 0.5, at + 1)); at += 1 + (o.grow ? i : 0.5); } return out; } };
    return { log, h, clock, probe: (x) => log.push("probe:" + x), maxIn: () => maxIn };
};
{
    ok("depthOrder: B, BD, F1, F1D on even rounds, reversed on odd", eq(DT.depthOrder(0), ["B", "BD", "F1", "F1D"]) && eq(DT.depthOrder(1), ["F1D", "F1", "BD", "B"]));
    const s1 = scripted(), b1 = await DT.depthBlock(s1.h, s1.clock, s1.probe, "F1", { reps: 2, warmup: 2, depth: 1 });
    ok("depthBlock at depth 1: submit i then collect i - 1; the last frame flushed; never more than 2 in flight; every timed step's lag 1", s1.log.join() === "probe:true,on,S0,S1,C0,S2,C1,S3,C2,F3,off,probe:false" && eq(b1.lag, [1, 1]) && s1.maxIn() === 2);
    const s2 = scripted(), b2 = await DT.depthBlock(s2.h, s2.clock, s2.probe, "F1D", { reps: 3, warmup: 2, depth: 2 });
    ok("depthBlock at depth 2: submit i then collect i - 2 (the first two steps fill the pipeline and collect nothing); the last two frames flushed oldest first; at most 3 in flight; every timed step's lag 2", s2.log.join() === "probe:true,on,S0,S1,S2,C0,S3,C1,S4,C2,F3,F4,off,probe:false" && eq(b2.lag, [2, 2, 2]) && s2.maxIn() === 3);
    ok("depthBlock times each step as submit plus the collect it made: depth 2, F1D's collect 1.25 after its submit 0.25 -> steps 1.5, submits 0.25, waits 1.25", eq(b2.step, [1.5, 1.5, 1.5]) && eq(b2.submit, [0.25, 0.25, 0.25]) && eq(b2.wait, [1.25, 1.25, 1.25]));
    const sg = scripted({ grow: true }), bg = await DT.depthBlock(sg.h, sg.clock, sg.probe, "F1D", { reps: 3, warmup: 2, depth: 2 });
    ok("the card's timeline starts at the first TIMED frame (warm-up 2, periods 1, 2, 3, 4, 5: the timed periods 2, 3, 4) and reads busy 1, gap = period - busy", eq(bg.card.map((c) => c.period), [2, 3, 4]) && bg.card.every((c) => c.busy === 1 && c.gap === c.period - 1), JSON.stringify(bg.card));
    ok("depthBlock refuses by name: depth 0, and a warm-up shorter than the depth (no collect in the first timed step)", await rejectsWith(() => DT.depthBlock(s1.h, s1.clock, s1.probe, "B", { reps: 1, warmup: 2, depth: 0 }), /depth 0/) && await rejectsWith(() => DT.depthBlock(s1.h, s1.clock, s1.probe, "B", { reps: 1, warmup: 1, depth: 2 }), /warmup 1 -- at least the depth \(2\)/));
    const s3 = scripted(); const sb = s3.h.submit; let n = 0; s3.h.submit = async (w, k) => { if (++n === 4) throw new Error("lost"); return sb(w, k); };
    ok("a submit that throws still flushes every frame in flight (oldest first) and switches the clock and the probe off", await rejectsWith(() => DT.depthBlock(s3.h, s3.clock, s3.probe, "F1D", { reps: 3, warmup: 2, depth: 2 }), /lost/) && s3.log.slice(-4).join() === "F1,F2,off,probe:false");
    const s4 = scripted(), r = await DT.runDepthLaunch(s4.h, { clock: s4.clock, probe: s4.probe, rounds: 2, reps: 2, warmup: 2 });
    ok("runDepthLaunch: every way counted, then the rounds B, BD, F1, F1D and reversed, each way at its depth (lags 1, 2, 1, 2); per way 4 pooled steps; the effects F1D - F1: step -0.5, gap 0; BD - B: step -0.25", s4.log.slice(0, 4).join() === "NB,NBD,NF1,NF1D" && eq(r.order, [DT.depthOrder(0), DT.depthOrder(1)]) &&
        eq(Object.fromEntries(DT.DEPTH_WAYS.map((w) => [w, [...new Set(r.lags[w])]])), { B: [1], BD: [2], F1: [1], F1D: [2] }) && DT.DEPTH_WAYS.every((w) => r.per[w].step.length === 4 && r.cardNulls[w] === 0) && eq(r.effect.F1, { step: -0.5, gap: 0 }) && eq(r.effect.B, { step: -0.25, gap: 0 }));
    ok("runDepthLaunch refuses by name: warmup 1 (depth 2 needs two), no clock, no probe, a ladder not B, BD, F1, F1D", await rejectsWith(() => DT.runDepthLaunch(s4.h, { clock: s4.clock, probe: s4.probe, warmup: 1 }), /warmup 1/) && await rejectsWith(() => DT.runDepthLaunch(s4.h, { probe: s4.probe }), /a pass clock/) && await rejectsWith(() => DT.runDepthLaunch(s4.h, { clock: s4.clock }), /probe\(on\)/) && await rejectsWith(() => DT.runDepthLaunch({ ...s4.h, ladder: ["B", "F1"] }, { clock: s4.clock, probe: s4.probe }), /ladder must be B, BD, F1, F1D/));
}
const LN = (m, o = {}) => ({ rounds: 2, reps: 10, warmup: 2, counted: Object.fromEntries(DT.DEPTH_WAYS.map((w) => [w, { calls: 1, cbs: 2 }])), cardNulls: { B: 0, BD: 0, F1: 0, F1D: 0 }, lags: { B: Array(20).fill(1), BD: Array(20).fill(2), F1: Array(20).fill(1), F1D: Array(20).fill(2) },
    per: Object.fromEntries(DT.DEPTH_WAYS.map((w) => [w, { period: Array(20).fill(1), gap: Array(20).fill(m[w].gap) }])), med: m, effect: { F1: { step: m.F1D.step - m.F1.step, gap: m.F1D.gap - m.F1.gap }, B: { step: m.BD.step - m.B.step, gap: m.BD.gap - m.B.gap } }, ...o });
const M_ = (b, bd, f1, f1d, g1, g1d) => ({ B: { step: b, gap: 0.75 }, BD: { step: bd, gap: 0.75 }, F1: { step: f1, gap: g1 }, F1D: { step: f1d, gap: g1d } });
{
    const s = DT.depthStats([LN(M_(1, 1.25, 2.5, 2, 0.5, 0.25)), LN(M_(1.5, 1.5, 3, 2.25, 1, 0.25))]);
    ok("depthStats, worked by hand: F1D - F1 steps -0.5 and -0.75 (mean -0.625); gaps -0.25, -0.75; mean gaps F1D 0.25, F1 0.75; BD - B 0.25, 0 (mean 0.125); spreads B sqrt(0.125), BD sqrt(0.03125), F1 sqrt(0.125), F1D sqrt(0.03125)",
        eq(s.stepF1, [-0.5, -0.75]) && s.meanStepF1 === -0.625 && eq(s.gapF1, [-0.25, -0.75]) && s.meanGapF1D === 0.25 && s.meanGapF1 === 0.75 && eq(s.stepB, [0.25, 0]) && s.meanStepB === 0.125 && Math.abs(s.spread.B - Math.sqrt(0.125)) < 1e-12 && Math.abs(s.spread.F1D - Math.sqrt(0.03125)) < 1e-12 && throwsWith(() => DT.depthStats([LN(M_(1, 1, 1, 1, 1, 1))]), /at least two launches/));
}

// ============================================================================================================================================
sec("3. THE FORECASTS AND THE REPORT");
const base = (i) => LN(M_(1.25, 1.25 + 0.0625 * (i % 2), 2.5 + 0.25 * (i % 2), 2, 0.75, 0.25));
const mkR = (launches = Array.from({ length: 8 }, (_, i) => base(i)), o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches, ...o });
const row = (r, id) => DT.forecastRows(r).find((x) => x.id === id);
const with8 = (fn) => mkR(Array.from({ length: 8 }, (_, i) => fn(base(i), i)));
{
    ok("five rows P1 to P5, all held on this fixture; on software (or no flag) P2 to P5 NOT READ", eq(DT.forecastRows(mkR()).map((x) => x.id), ["P1", "P2", "P3", "P4", "P5"]) && DT.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => DT.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "P2,P3,P4,P5"));
    ok("P1: seven launches miss; a lag of 1 in a depth-2 way misses; a missing lag misses; a null card frame misses; a way at 1/3 misses", row(mkR(mkR().launches.slice(0, 7)), "P1").held === false && row(with8((x, i) => (i === 2 ? { ...x, lags: { ...x.lags, F1D: [1, ...Array(19).fill(2)] } } : x)), "P1").held === false &&
        row(with8((x, i) => (i === 2 ? { ...x, lags: { ...x.lags, BD: Array(19).fill(2) } } : x)), "P1").held === false && row(with8((x, i) => (i === 4 ? { ...x, cardNulls: { ...x.cardNulls, F1: 1 } } : x)), "P1").held === false && row(with8((x, i) => (i === 0 ? { ...x, counted: { ...x.counted, B: { calls: 1, cbs: 3 } } } : x)), "P1").held === false);
    const gapAt = (g) => with8((x) => LN({ ...x.med, F1D: { ...x.med.F1D, gap: g } }));
    ok("P2 ON its edge: a deep gap equal to the shallow one (0.75) misses (it must shrink); 0.5 holds", row(gapAt(0.75), "P2").held === false && row(gapAt(0.5), "P2").held === true);
    const stepAt = (d) => mkR([0, 1].map(() => LN({ ...base(0).med, F1: { step: 2.5, gap: 0.75 }, F1D: { step: 2.5 + d, gap: 0.25 } })));
    ok("P3 ON its edge: two launches each -0.25 hold against -0.2 and each -0.125 miss; (-0.2 itself: an F1 of 2.5 and an F1D of 2.3 do not differ by exactly 0.2 in binary, so the rows stand beside it)", row(stepAt(-0.25), "P3").held === true && row(stepAt(-0.125), "P3").held === false);
    const flatAt = (d) => mkR([0, 1].map(() => LN({ ...base(0).med, B: { step: 1, gap: 0.75 }, BD: { step: 1 + d, gap: 0.75 } })));
    ok("P4 beside its edges: a one-body effect of +0.125 or -0.125 holds against 0.15; +0.25 or -0.25 misses", row(flatAt(0.125), "P4").held === true && row(flatAt(-0.125), "P4").held === true && row(flatAt(0.25), "P4").held === false && row(flatAt(-0.25), "P4").held === false);
    ok("P5 ON its edge: F1D's spread equal to F1's misses (it must be smaller); F1D with none against F1 with some holds", row(with8((x) => LN({ ...x.med, F1D: { ...x.med.F1D, step: x.med.F1.step } })), "P5").held === false && row(mkR(), "P5").held === true);
    const L = DT.formatReport(mkR());
    ok("the report: `----` lines; the adapter and the run's own rounds and steps; a line per launch with each way's step, submit, wait, period, busy and gap; the depth's effect across launches; the five forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /8 launches, each a fresh page: 2 rounds \(B, BD, F1, F1D then reversed\), 2 warm-up and 10 pipelined steps a block/.test(L[0]) && /^  ----  launch 1: B step 1.25 .*; F1D step 2.00 .* gap 0.250$/.test(L[1]) &&
        /the depth's effect, F1D - F1: step -0.50, -0.75, .*\(mean -0.625\); .*\(F1D 0.250 against F1 0.750\); BD - B step 0.00, 0.06/.test(L[9]) && eq(L.slice(-5).map((l) => (l.match(/FORECAST (P\d)/) || [])[1]), ["P1", "P2", "P3", "P4", "P5"]));
}

// ============================================================================================================================================
sec("4. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen, adapter = () => ({ vendor: "nvidia", architecture: "pascal" })) => async (o) => { seen.push(o); return { ok: true, adapter: adapter(seen.length), software: false, pageErrors: [], result: { r: { ...base(1), size: o.args.size, n: 1515 }, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes EIGHT harness calls with the registered arguments (ring 3) and the hardware arguments; exits 0, prints the report then DEPTH_JSON, writes --out as the same object",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 8 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args, { size: 64, reps: 10, warmup: 2, frames: 6, rounds: 2, capacity: 1024, bodies: 1024, advance: 1.5, ring: 3, axes: [1] })) &&
        /^DEPTH_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.out.at(-1).slice(11)), JSON.parse(a.o.file[1])));
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    const nth = (k, bad) => { const g = good([]); let i = 0; return async (o) => (++i === k ? bad : g(o)); };
    ok("a launch that is skipped, fails, or reports device errors ends the run with exit 3, naming the launch; an adapter that changes does too", await endsAt3(nth(1, { skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/) && await endsAt3(nth(6, { ok: false, error: "boom" }), /the depth run did not run: launch 6: boom/) && await endsAt3(nth(2, { ok: true, result: { r: {}, errs: ["lost"] } }), /launch 2: the device reported errors: lost/) && await endsAt3(good([], (k) => ({ vendor: "nvidia", architecture: k === 8 ? "ampere" : "pascal" })), /launch 8: the adapter changed/));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 5 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "2", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^DEPTH_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, two launches) exits 0 with a DEPTH_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches every way counted 1/2, every timed frame's timeline read (4 a way), and every step collected at its way's depth (the real gather's ring 3 refused nothing)", jc.launches.every((x) => DT.DEPTH_WAYS.every((w) => eq(x.counted[w], DT.DEPTH_CLAIM) && x.cardNulls[w] === 0 && x.per[w].period.length === 4 && x.lags[w].every((l) => l === DT.DEPTH_OF[w].depth))), JSON.stringify(jc.launches.map((x) => x.lags)));
    }
}

// ============================================================================================================================================
sec("5. THE REGISTERED EXPERIMENT (size 256; eight launches of B, BD, F1, F1D, the card's clock on through the pipelined blocks; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runDepthFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runDepthFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran eight pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 8, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 rounds, every way 20 timed steps", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.rounds === 2 && DT.DEPTH_WAYS.every((w) => x.per[w].step.length === 20)));
    ok("no page error", r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 42 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of DT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", DT.forecastRows(r).every((x) => (r.software && /^P[2-5]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast P6: ${secs <= 720 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 720 s (the section 6 line is the last the gate prints before its verdict)`);
    ok("P6 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyDepth.mjs", "brain/flyDepthTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
