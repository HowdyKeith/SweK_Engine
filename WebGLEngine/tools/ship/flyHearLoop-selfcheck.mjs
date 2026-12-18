// WebGLEngine/tools/ship/flyHearLoop-selfcheck.mjs -- THE GATE OF brain/flyHearLoopTiming.mjs and tools/ship/flyHearLoop.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 41, committed at fe07061a4
// before either existed).
//
//   node tools/ship/flyHearLoop-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); hearOrder; runHearLaunch against a scripted handle, clock and hearing switch (the order, the switch per block, the asks counted
// per block, the effects); hearStats (worked by hand); the forecasts H1 to H5 at their edges; the report; the command's launches through a scripted page runner; and, where a browser with WebGPU exists, a
// small real run (counts, frame counts and ask counts only) and THE REGISTERED EXPERIMENT, printed. H6 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 2 --warmup 1 --frames 2
// --launches 2 with every time masked: both launches ran; the heard blocks asked (about 6500 to 9900 times a block at that size) and the unheard none; H1 read MISSED there because two launches are not eight.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 17 one-spot mutants (flyHearLoopTiming L1-L15, flyHearLoop X1-X2), each gate run stopped where section 5 begins: 16 red by name -- L1 2, L2 4, L3 2,
// L4 2, L5 1, L6 1, L7 1, L8 3, L9 2, L10 1, L11 1, L12 1, L14 1, L15 1, X1 2, X2 2 -- and ONE GREEN, a finding, fixed and re-run: L13 (H5 read as > 0.1). Its row stood beside the edge and wrongly said 0.1
// could not be stood on; an unheard submit of 0 against a heard one of 0.1 stands on it exactly. Re-run: red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyHearLoop.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyHearLoop.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const PT = await import("../../brain/flyPairTiming.mjs");
const CT = await import("../../brain/flyCardTiming.mjs");
const ST = await import("../../brain/flySchedTiming.mjs");
const HL = await import("../../brain/flyHearLoopTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyHearLoop-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 41's configuration is 3b's (8 launches, 2 rounds, 2 warm-up and 10 pipelined steps, a clock of 1024 stamps); the ways B, BH, F1, F1H on the fields B, B, F1, F1, the H ways heard",
    eq(HL.HEARLOOP_REGISTERED, ST.SCHED_REGISTERED) && Object.isFrozen(HL.HEARLOOP_REGISTERED) && eq(HL.HEARLOOP_WAYS, ["B", "BH", "F1", "F1H"]) && eq(HL.HEARLOOP_OF, { B: { field: "B", heard: false }, BH: { field: "B", heard: true }, F1: { field: "F1", heard: false }, F1H: { field: "F1", heard: true } }) && eq(HL.HEARLOOP_THRESHOLDS, { submit: 0.1 }) && eq(HL.HEARLOOP_CLAIM, { calls: 1, cbs: 2 }));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, launches 1", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, launches: 8, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--launches": "1" }, /--launches 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("hearLoopArgs: the registered rounds, capacity, bodies, advance and ring, the rest handed through", eq(X.hearLoopArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 2, capacity: 1024, bodies: 1024, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyHearLoopTiming.mjs")', 'import("/gfx/hearSooner.mjs")', "clock = PC.createPassClock(dev.gpu, { capacity: a.capacity });", "gather = await PG.createPageGather({ gpu: clock.device,", "CT.probeGather(gather,",
        "for (const w of HL.HEARLOOP_WAYS) { wf[w] = fields[HL.HEARLOOP_OF[w].field]; wl[w] = flights[HL.HEARLOOP_OF[w].field]; }", "ladder: [...HL.HEARLOOP_WAYS], fields: wf, flights: wl,", "const yieldTask = HS.channelYield();",
        "HL.runHearLaunch(h, { clock, probe: pg.probe, hear: (on) => gather.setHear(on ? { yieldTask } : null), asks: () => gather.asks(), rounds: a.rounds, reps: a.reps, warmup: a.warmup })", "yieldTask.close()", "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 3b's page, BH and F1H sharing B's and F1's fields, a MessageChannel yield, hearing switched on the REAL gather (setHear) with its asks counted, runHearLaunch; everything destroyed", needs.every((x) => S.includes(x)) && !S.includes("raw("), needs.filter((x) => !S.includes(x)).join(" | "));
    const sp = X.HEARLOOP_SPEC;
    ok("HEARLOOP_SPEC: exactly the options --frames --launches --out --reps --size --warmup and the flags --hardware and --json, frozen", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--launches", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]));
}

// ============================================================================================================================================
sec("2. hearOrder, runHearLaunch AND hearStats");
const P_ = (b, e) => ({ label: "probe", begin: b, end: e }), W_ = (b, e) => ({ label: "work", begin: b, end: e });
const scripted = (o = {}) => {
    const log = []; let t = 0, serial = 0, heard = false, asks = 0;
    const cost = (w) => ({ B: 1, BH: 1.5, F1: 2, F1H: 2.25 }[w]);
    const h = { F: 3, ladder: ["B", "BH", "F1", "F1H"], now: () => t, async submit(w, k) { log.push("S" + w); t += heard ? 0.5 : 0.25; return { s: serial++, w }; }, async collect(tk) { t += cost(tk.w) - (heard ? 0.5 : 0.25); if (heard) asks += o.asksPer || 3; }, async flush() {}, async count(w) { log.push("N" + w + (heard ? "!" : "")); return { ...HL.HEARLOOP_CLAIM }; } };
    let frames = 0, gapNow = 0;
    const clock = { labels() { frames++; }, on() { frames = 0; }, off() {}, async readStamps() { const out = []; let at = 0; for (let i = 0; i < frames; i++) { out.push(P_(at, at + 0.1), W_(at + 0.2, at + 0.5), W_(at + 0.5, at + 1)); at += 1 + gapNow; } return out; } };
    const hear = (on) => { heard = !!on; gapNow = on ? (o.gapHeard ?? 0.25) : 0.5; log.push("hear:" + !!on); };
    return { log, h, clock, probe: () => {}, hear, asks: () => asks };
};
{
    ok("hearOrder: B, BH, F1, F1H on even rounds, F1H, F1, BH, B on odd", eq(HL.hearOrder(0), ["B", "BH", "F1", "F1H"]) && eq(HL.hearOrder(1), ["F1H", "F1", "BH", "B"]) && eq(HL.hearOrder(2), HL.hearOrder(0)));
    const s = scripted(), r = await HL.runHearLaunch(s.h, { clock: s.clock, probe: s.probe, hear: s.hear, asks: s.asks, rounds: 2, reps: 2, warmup: 1 });
    const blocks = s.log.filter((x) => x.startsWith("S")).map((x) => x.slice(1)).filter((x, i, a) => i === 0 || x !== a[i - 1]);
    ok("runHearLaunch: hearing off, every way counted UNHEARD; then the blocks B, BH, F1, F1H, F1H, F1, BH, B, hearing switched on for BH and F1H only and off after each block", s.log.slice(0, 5).join() === "hear:false,NB,NBH,NF1,NF1H" && eq(blocks, ["B", "BH", "F1", "F1H", "F1", "BH", "B"])   /* F1H ends round 1 and opens round 2: one run of its submits */ && eq(r.order, [HL.hearOrder(0), HL.hearOrder(1)]) &&
        eq(s.log.filter((x) => x.startsWith("hear:")).slice(1), ["hear:false", "hear:false", "hear:true", "hear:false", "hear:false", "hear:false", "hear:true", "hear:false", "hear:true", "hear:false", "hear:false", "hear:false", "hear:true", "hear:false", "hear:false", "hear:false"]));
    ok("the asks are counted per block: heard blocks 6 each (2 collects of 3 asks: the third frame is flushed, not collected), unheard blocks 0", eq(r.asked, { B: [0, 0], BH: [6, 6], F1: [0, 0], F1H: [6, 6] }));
    ok("per way medians from the pooled steps: steps B 1, BH 1.5, F1 2, F1H 2.25; submits 0.25 and 0.5; the card's gap 0.5 unheard and 0.25 heard; the effects F1H - F1: step 0.25, gap -0.25, submit 0.25", r.med.B.step === 1 && r.med.BH.step === 1.5 && r.med.F1.step === 2 && r.med.F1H.step === 2.25 && r.med.F1.submit === 0.25 && r.med.F1H.submit === 0.5 && r.med.F1.gap === 0.5 && r.med.F1H.gap === 0.25 &&
        eq(r.effect.F1, { step: 0.25, gap: -0.25, submit: 0.25 }) && eq(r.effect.B, { step: 0.5, gap: -0.25, submit: 0.25 }) && HL.HEARLOOP_WAYS.every((w) => r.cardNulls[w] === 0 && r.per[w].gap.length === 4));
    const s2 = scripted(); const sb = s2.h.submit; let n = 0; s2.h.submit = async (w, k) => { if (w === "F1H" && ++n === 2) throw new Error("lost"); return sb(w, k); };
    ok("a block that throws still switches hearing off", await rejectsWith(() => HL.runHearLaunch(s2.h, { clock: s2.clock, probe: s2.probe, hear: s2.hear, asks: s2.asks, rounds: 1, reps: 2, warmup: 1 }), /lost/) && s2.log.at(-1) === "hear:false");
    const P = { clock: s.clock, probe: s.probe, hear: s.hear, asks: s.asks };
    ok("refusals by name: rounds 0, reps 0, warmup 0, no clock, no probe, no hearing switch or ask counter, a ladder not B, BH, F1, F1H", await rejectsWith(() => HL.runHearLaunch(s.h, { ...P, rounds: 0 }), /rounds 0/) && await rejectsWith(() => HL.runHearLaunch(s.h, { ...P, reps: 0 }), /reps 0/) && await rejectsWith(() => HL.runHearLaunch(s.h, { ...P, warmup: 0 }), /warmup 0/) &&
        await rejectsWith(() => HL.runHearLaunch(s.h, { ...P, clock: null }), /a pass clock/) && await rejectsWith(() => HL.runHearLaunch(s.h, { ...P, probe: null }), /probe\(on\)/) && await rejectsWith(() => HL.runHearLaunch(s.h, { ...P, asks: null }), /hear\(on\) switches hearing/) && await rejectsWith(() => HL.runHearLaunch({ ...s.h, ladder: ["B", "F1"] }, P), /ladder must be B, BH, F1, F1H/));
}
const LN = (m, o = {}) => ({ rounds: 2, reps: 10, warmup: 2, counted: Object.fromEntries(HL.HEARLOOP_WAYS.map((w) => [w, { calls: 1, cbs: 2 }])), cardNulls: { B: 0, BH: 0, F1: 0, F1H: 0 }, asked: { B: [0, 0], BH: [40, 41], F1: [0, 0], F1H: [60, 61] },
    per: Object.fromEntries(HL.HEARLOOP_WAYS.map((w) => [w, { period: Array(20).fill(1), gap: Array(20).fill(m[w].gap) }])), med: m, effect: { F1: { step: m.F1H.step - m.F1.step, gap: m.F1H.gap - m.F1.gap, submit: m.F1H.submit - m.F1.submit }, B: { step: m.BH.step - m.B.step, gap: m.BH.gap - m.B.gap, submit: m.BH.submit - m.B.submit } }, ...o });
const M_ = (bStep, bhStep, f1, f1h, g1, g1h, s1, s1h) => ({ B: { step: bStep, submit: 0.25, gap: 0.5 }, BH: { step: bhStep, submit: 0.5, gap: 0.5 }, F1: { step: f1, submit: s1, gap: g1 }, F1H: { step: f1h, submit: s1h, gap: g1h } });
{
    const Ls = [LN(M_(1, 1.5, 2, 2.5, 0.5, 0.75, 0.5, 0.75)), LN(M_(2, 1.5, 3, 3.25, 0.75, 1.0, 0.5, 0.625))], s = HL.hearStats(Ls);
    ok("hearStats, worked by hand: F1H - F1 steps 0.5 and 0.25 (mean 0.375), gaps 0.25, 0.25, submits 0.25, 0.125 (mean 0.1875); mean gap heard 0.875 against 0.625; BH - B steps 0.5, -0.5; step spread B sqrt(0.5), BH 0",
        eq(s.stepF1, [0.5, 0.25]) && s.meanStepF1 === 0.375 && eq(s.gapF1, [0.25, 0.25]) && s.meanSubmitF1 === 0.1875 && s.meanGapF1 === 0.875 && s.meanGapF1Off === 0.625 && eq(s.stepB, [0.5, -0.5]) && Math.abs(s.spread.B - Math.sqrt(0.5)) < 1e-12 && s.spread.BH === 0 && throwsWith(() => HL.hearStats(Ls.slice(0, 1)), /at least two launches/));
}

// ============================================================================================================================================
sec("3. THE FORECASTS AND THE REPORT");
const base = (i) => LN(M_(1.25 + (i % 2) * 0.25, 1.5, 2.25, 2.5 + 0.125 * (i % 3), 0.5, 0.75, 0.5, 0.75));
const mkR = (launches = Array.from({ length: 8 }, (_, i) => base(i)), o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches, ...o });
const row = (r, id) => HL.forecastRows(r).find((x) => x.id === id);
const with8 = (fn) => mkR(Array.from({ length: 8 }, (_, i) => fn(base(i), i)));
{
    ok("five rows H1 to H5; on this fixture H1, H2, H4 (BH's steps all 1.5: no spread) and H5 hold and H3 misses (the heard gap is longer); on software (or no flag) H2 to H5 NOT READ", eq(HL.forecastRows(mkR()).map((x) => x.id), ["H1", "H2", "H3", "H4", "H5"]) && eq(HL.forecastRows(mkR()).map((x) => x.held), [true, true, false, true, true]) && [true, undefined].every((sw) => HL.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "H2,H3,H4,H5"));
    ok("H1: seven launches miss; a heard block that asked 0 misses; an unheard block that asked misses; a null card frame misses; a way at 1/3 misses", row(mkR(mkR().launches.slice(0, 7)), "H1").held === false && row(with8((x, i) => (i === 3 ? { ...x, asked: { ...x.asked, F1H: [60, 0] } } : x)), "H1").held === false &&
        row(with8((x, i) => (i === 3 ? { ...x, asked: { ...x.asked, B: [0, 1] } } : x)), "H1").held === false && row(with8((x, i) => (i === 6 ? { ...x, cardNulls: { ...x.cardNulls, BH: 1 } } : x)), "H1").held === false && row(with8((x, i) => (i === 1 ? { ...x, counted: { ...x.counted, F1H: { calls: 2, cbs: 2 } } } : x)), "H1").held === false);
    const stepAt = (d) => with8((x) => { const m = { ...x.med, F1H: { ...x.med.F1H, step: x.med.F1.step + d } }; return LN(m); });
    ok("H2 ON its edge: a mean step effect of exactly 0 holds; -0.125 in every launch misses", row(stepAt(0), "H2").held === true && row(stepAt(-0.125), "H2").held === false);
    const gapAt = (gh) => with8((x) => LN({ ...x.med, F1H: { ...x.med.F1H, gap: gh } }));
    ok("H3 ON its edge: a heard gap equal to the unheard (0.5) misses (it must SHRINK); 0.25 holds", row(gapAt(0.5), "H3").held === false && row(gapAt(0.25), "H3").held === true);
    ok("H4 ON its edge: BH's spread equal to B's misses (it must be smaller); BH with no spread against B with some holds", row(with8((x, i) => LN({ ...x.med, BH: { ...x.med.BH, step: x.med.B.step } })), "H4").held === false && row(mkR(), "H4").held === true);
    const subAt = (d) => with8((x) => LN({ ...x.med, F1H: { ...x.med.F1H, submit: x.med.F1.submit + d } }));
    ok("H5 beside its edge: a submit effect of 0.125 in every launch holds against 0.1, and of 0.0625 misses", row(subAt(0.125), "H5").held === true && row(subAt(0.0625), "H5").held === false);
    // ADDED AFTER THE SWEEP (L13, H5 read as > 0.1, was green: the row above stood beside the edge and its text wrongly said the edge could not be stood on). An unheard submit of 0 and a heard one of 0.1 give
    // an effect of exactly the double 0.1, and two such launches a mean of exactly 0.1.
    { const at = (x) => LN({ ...x.med, F1: { ...x.med.F1, submit: 0 }, F1H: { ...x.med.F1H, submit: 0.1 } });
      ok("H5 ON its edge: a mean submit effect of exactly 0.1 holds (>= 0.1)", HL.hearStats([at(base(0)), at(base(1))]).meanSubmitF1 === 0.1 && row(mkR([at(base(0)), at(base(1))]), "H5").held === true); }
    const L = HL.formatReport(mkR());
    ok("the report: `----` lines; the adapter and the run's own rounds and steps; a line per launch with each way's step, submit, wait, gap, busy and asks; hearing's effect across launches; the five forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /8 launches, each a fresh page: 2 rounds \(B, BH, F1, F1H then reversed\), 2 warm-up and 10 pipelined steps a block/.test(L[0]) && /^  ----  launch 1: B step 1.25 \(submit 0.250, wait undefined\) gap 0.500 busy undefined asks 0\/0; BH step 1.50 .* asks 40\/41; F1 .*; F1H step 2.50 .* asks 60\/61$/.test(L[1]) &&
        /hearing's effect, F1H - F1: step 0.25, 0.38, 0.50, .*\(mean /.test(L[9]) && eq(L.slice(-5).map((l) => (l.match(/FORECAST (H\d)/) || [])[1]), ["H1", "H2", "H3", "H4", "H5"]));
}

// ============================================================================================================================================
sec("4. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen, adapter = () => ({ vendor: "nvidia", architecture: "pascal" })) => async (o) => { seen.push(o); return { ok: true, adapter: adapter(seen.length), software: false, pageErrors: [], result: { r: { ...base(1), size: o.args.size, n: 1515 }, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes EIGHT harness calls with the registered arguments and the hardware arguments; exits 0, prints the report then HEARLOOP_JSON, writes --out as the same object",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 8 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args, { size: 64, reps: 10, warmup: 2, frames: 6, rounds: 2, capacity: 1024, bodies: 1024, advance: 1.5, ring: 2, axes: [1] })) &&
        /^HEARLOOP_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.out.at(-1).slice(14)), JSON.parse(a.o.file[1])));
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    const nth = (k, bad) => { const g = good([]); let i = 0; return async (o) => (++i === k ? bad : g(o)); };
    ok("a launch that is skipped, fails, or reports device errors ends the run with exit 3, naming the launch; an adapter that changes does too", await endsAt3(nth(1, { skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/) && await endsAt3(nth(3, { ok: false, error: "boom" }), /the hearing run did not run: launch 3: boom/) && await endsAt3(nth(2, { ok: true, result: { r: {}, errs: ["lost"] } }), /launch 2: the device reported errors: lost/) && await endsAt3(good([], (k) => ({ vendor: "nvidia", architecture: k === 5 ? "ampere" : "pascal" })), /launch 5: the adapter changed/));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 5 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^HEARLOOP_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, two launches) exits 0 with a HEARLOOP_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches every way counted 1/2, every timed frame's timeline read (4 a way), the heard blocks asked and the unheard did not", jc.launches.every((x) => HL.HEARLOOP_WAYS.every((w) => eq(x.counted[w], HL.HEARLOOP_CLAIM) && x.cardNulls[w] === 0 && x.per[w].period.length === 4 && x.asked[w].every((n) => (HL.HEARLOOP_OF[w].heard ? n >= 1 : n === 0)))), JSON.stringify(jc.launches.map((x) => x.asked)));
    }
}

// ============================================================================================================================================
sec("5. THE REGISTERED EXPERIMENT (size 256; eight launches of B, BH, F1, F1H, the card's clock on through the pipelined blocks; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runHearLoopFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runHearLoopFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran eight pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 8, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 rounds, every way 20 timed steps", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.rounds === 2 && HL.HEARLOOP_WAYS.every((w) => x.per[w].step.length === 20)));
    ok("no page error", r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 41 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of HL.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", HL.forecastRows(r).every((x) => (r.software && /^H[2-5]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast H6: ${secs <= 720 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 720 s (the section 6 line is the last the gate prints before its verdict)`);
    ok("H6 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyHearLoop.mjs", "brain/flyHearLoopTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
