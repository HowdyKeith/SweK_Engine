// WebGLEngine/tools/ship/flyCard-selfcheck.mjs -- THE GATE OF brain/flyCardTiming.mjs and tools/ship/flyCard.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 39, committed at 8993c3313 before
// either existed).
//
//   node tools/ship/flyCard-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); spansOf and pearson (worked by hand); probeGather; stampedLone against a scripted clock; runCardLaunch against a fake handle;
// cardStats; the forecasts C1 to C6 at their edges; the report; the command's launches through a scripted page runner; and, where a browser with WebGPU exists, a small real run (counts and stamp counts only)
// and THE REGISTERED EXPERIMENT, printed. C7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 1 --warmup 1 --frames 2
// --launches 2 with every number masked: both launches ran, every way 1/2, and every stamped frame read (18 of 18 in each launch); C1 read MISSED there because two launches are not the registered eight.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 18 one-spot mutants (flyCardTiming K1-K16, flyCard X1-X2), each gate run stopped where section 5 begins: 17 red by name -- K1 4, K2 4, K3 2, K4 5,
// K5 1, K6 2, K7 1, K8 3, K9 1, K10 3, K11 2, K12 5, K14 1, K15 1, K16 2, X1 1, X2 2 -- and ONE GREEN, a finding, fixed and re-run: K13 (C2 read as r > 0.6). No row stood on r = 0.6; a searched fixture
// (0, 1, 2, 3 against 1, 0, 3, 2: r exactly 0.6) now does. Re-run: red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyCard.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyCard.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const PT = await import("../../brain/flyPairTiming.mjs");
const CT = await import("../../brain/flyCardTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyCard-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 39's configuration: 2z's (8 launches of B, F1, F2, 2 rounds, 2 warm-up and 10 pipelined steps, 1024 bodies, 35's coarse level) and 3 stamped lone frames after every block", eq(CT.CARD_REGISTERED, { ...PT.PAIR_REGISTERED, stamped: 3 }) && CT.CARD_REGISTERED.launches === 8 && Object.isFrozen(CT.CARD_REGISTERED) && CT.CARD_WAYS === PT.PAIR_WAYS && CT.CARD_FIELDS === PT.PAIR_FIELDS);
ok("the thresholds (C2 r 0.6; C3 ratio 1.2; C4 0.5; C5 0.5) and the claim 1/2", eq(CT.CARD_THRESHOLDS, { r: 0.6, speedRatio: 1.2, gain: 0.5, cost: 0.5 }) && eq(CT.CARD_CLAIM, { calls: 1, cbs: 2 }) && Object.isFrozen(CT.CARD_THRESHOLDS));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, launches 1", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, launches: 8, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--launches": "1" }, /--launches 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("cardArgs: the registered rounds, stamped frames, bodies, advance and ring, the rest handed through", eq(X.cardArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 2, stamped: 3, bodies: 1024, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyCardTiming.mjs")', 'import("/brain/flyPassClock.mjs")', "clock = PC.createPassClock(dev.gpu);", "batch = await LB.createLumaBatch({ gpu: clock.device, targets, size: a.size });", "gather = await PG.createPageGather({ gpu: clock.device, lumaBuffer: batch.buffer,",
        "CT.probeGather(gather, () => { const e = clock.device.createCommandEncoder(); e.beginComputePass().end(); return e.finish(); })", "batch, gather: pg.gather, targets,", "fields[w] = MF.buildMovingFields(dev, flights[w][0].scene, 6, { coarse: d.coarse });",
        'CT.runCardLaunch(h, { clock, probe: pg.probe, levels: (w) => LT.fleetLevels(fields[w].scenes, "ball"), rounds: a.rounds, reps: a.reps, warmup: a.warmup, stamped: a.stamped })', "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the batch and the gather on the clock's device, the gather wrapped by probeGather with an empty compute pass made on that device, 35's three fields, runCardLaunch with the clock and the probe; everything destroyed", needs.every((x) => S.includes(x)) && !S.includes("channelYield") && !S.includes("raw("), needs.filter((x) => !S.includes(x)).join(" | "));
    const sp = X.CARD_SPEC;
    ok("CARD_SPEC: exactly the options --frames --launches --out --reps --size --warmup and the flags --hardware and --json, frozen", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--launches", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]));
}

// ============================================================================================================================================
sec("2. spansOf, pearson, probeGather, stampedLone, runCardLaunch AND cardStats");
{
    const st = [{ label: "probe", begin: 0, end: 0.1 }, { label: "work", begin: 1.6, end: 1.7 }, { label: "work", begin: 1.75, end: 1.9 }, { label: "work", begin: 1.95, end: 2.1 }];
    const sp = CT.spansOf(st);
    ok("spansOf, worked by hand: render = 1.6 - 0.1 = 1.5, compute = 2.1 - 1.6 = 0.5, three work passes", Math.abs(sp.render - 1.5) < 1e-12 && Math.abs(sp.compute - 0.5) < 1e-12 && sp.works === 3);
    ok("spansOf reads the FIRST work begin and the LAST work end whatever their order in the list", (() => { const s = CT.spansOf([st[0], st[3], st[1], st[2]]); return Math.abs(s.render - 1.5) < 1e-12 && Math.abs(s.compute - 0.5) < 1e-12; })());
    ok("spansOf is null: no probe, two probes, one work pass, a NaN stamp, not a list", CT.spansOf(st.slice(1)) === null && CT.spansOf([st[0], ...st]) === null && CT.spansOf(st.slice(0, 2)) === null && CT.spansOf([st[0], st[1], { label: "work", begin: NaN, end: NaN }]) === null && CT.spansOf(null) === null);
    ok("pearson, worked by hand: [1, 2, 3] against [2, 4, 6] is 1, against [6, 4, 2] is -1, [1, 2, 3, 4] against [1, 3, 2, 4] is 0.8; a list that does not vary gives NaN; unequal lengths refused", Math.abs(CT.pearson([1, 2, 3], [2, 4, 6]) - 1) < 1e-12 && Math.abs(CT.pearson([1, 2, 3], [6, 4, 2]) + 1) < 1e-12 && Math.abs(CT.pearson([1, 2, 3, 4], [1, 3, 2, 4]) - 0.8) < 1e-12 && Number.isNaN(CT.pearson([1, 1, 1], [1, 2, 3])) && throwsWith(() => CT.pearson([1, 2], [1]), /same length/));
    const seen = [], g = { ring: 2, n: 7, submit: async (o) => { seen.push(o); return "T"; }, collect: async () => [1] };
    let made = 0; const pg = CT.probeGather(g, () => "PROBE" + ++made);
    await pg.gather.submit({ before: ["A"], prelude: 1 }); pg.probe(true); await pg.gather.submit({ before: ["A"], prelude: 1 }); await pg.gather.submit({}); pg.probe(false); const o4 = { before: ["Z"] }; await pg.gather.submit(o4);
    ok("probeGather: off, submit passes the caller's options untouched (the same object); on, a fresh probe FIRST in before, the caller's after; the gather's ring and other members read through", seen[0].before.join() === "A" && eq(seen[1].before, ["PROBE1", "A"]) && seen[1].prelude === 1 && eq(seen[2].before, ["PROBE2"]) && seen[3] === o4 && made === 2 && pg.gather.ring === 2 && pg.gather.n === 7);
    ok("probeGather refuses by name: no gather, no makeProbe", throwsWith(() => CT.probeGather(null, () => 1), /a gather with submit/) && throwsWith(() => CT.probeGather(g, null), /makeProbe/));
}
const scriptedClock = (log, stamps) => ({ labels(l) { log.push("labels:" + l.join("/")); }, on() { log.push("on"); }, off() { log.push("off"); }, async readStamps() { log.push("read"); return stamps(); } });
const STAMPS = (render, compute) => [{ label: "probe", begin: 0, end: 0.1 }, { label: "work", begin: 0.1 + render, end: 0.1 + render + compute / 2 }, { label: "work", begin: 0.1 + render + compute / 2, end: 0.1 + render + compute }];
{
    const log = [], h = { async submit(w, k) { log.push("S" + w + k); return "t"; }, async collect() { log.push("C"); } };
    const s = await CT.stampedLone(h, scriptedClock(log, () => STAMPS(1, 0.5)), (x) => log.push("probe:" + x), "F1", 2);
    ok("stampedLone: labels probe then work, the clock on, the probe on, submit and collect the frame, the clock off, the probe off, then the stamps read and spanned", log.join() === "labels:probe/work,on,probe:true,SF12,C,off,probe:false,read" && Math.abs(s.render - 1) < 1e-12 && Math.abs(s.compute - 0.5) < 1e-12);
    const log2 = [], hb = { async submit() { throw new Error("lost"); }, async collect() {} };
    ok("stampedLone: a submit that throws still leaves the clock off and the probe off", await rejectsWith(() => CT.stampedLone(hb, scriptedClock(log2, () => []), (x) => log2.push("probe:" + x), "B", 0), /lost/) && log2.slice(-2).join() === "off,probe:false");
}
const fakeHandle = ({ ladder = ["B", "F1", "F2"], F = 3, msOf = () => 1 } = {}) => {
    const log = []; let t = 0, s = 0;
    return { log, ladder, F, now() { return t; }, async submit(w, k) { log.push("S" + w + ":" + k); t += msOf(w); return { s: s++, k, w }; }, async collect(tk) { log.push("C" + tk.k); return [tk.k]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; },
        async count(w) { log.push("N" + w); return { ...CT.CARD_CLAIM }; } };
};
{
    const h = fakeHandle({ msOf: (w) => ({ B: 1, F1: 4, F2: 2.5 }[w]) }); let cur = null;
    const clk = { labels() {}, on() {}, off() {}, async readStamps() { return STAMPS({ B: 0.2, F1: 1.4, F2: 0.5 }[cur], { B: 0.4, F1: 0.41, F2: 0.42 }[cur]); } };
    const hs = { ...h, async submit(w, k) { cur = w; return h.submit(w, k); } };
    const r = await CT.runCardLaunch(hs, { clock: clk, probe: () => {}, levels: async (w) => (w === "F2" ? [1, 9] : [10]), rounds: 2, reps: 2, warmup: 1, stamped: 2 });
    const kinds = h.log.filter((x) => x[0] === "S").map((x) => x.slice(1, x.indexOf(":")));
    ok("runCardLaunch: every way counted; round 1 B, F1, F2 and round 2 B, F2, F1; each way's pipelined block (3 submits) then its 2 stamped lone frames", h.log.slice(0, 3).join() === "NB,NF1,NF2" && eq(r.order, [PT.roundOrder(0), PT.roundOrder(1)]) && kinds.join() === "B,B,B,B,B,F1,F1,F1,F1,F1,F2,F2,F2,F2,F2,B,B,B,B,B,F2,F2,F2,F2,F2,F1,F1,F1,F1,F1");
    ok("per way: 4 spans (2 rounds x 2), the medians render B 0.2, F1 1.4, F2 0.5 and compute 0.4, 0.41, 0.42; the page's gain 1.5 and cost 3 as in 2z", CT.CARD_WAYS.every((w) => r.spans[w].length === 4) && Math.abs(r.render.F1 - 1.4) < 1e-12 && Math.abs(r.render.B - 0.2) < 1e-12 && Math.abs(r.compute.F2 - 0.42) < 1e-12 && r.gain === 1.5 && r.cost === 3 && eq(r.levels.F2, [1, 9]));
    const clkBad = { labels() {}, on() {}, off() {}, async readStamps() { return []; } }, rb = await CT.runCardLaunch(fakeHandle(), { clock: clkBad, probe: () => {}, levels: async () => [1], rounds: 1, reps: 1, warmup: 0, stamped: 1 });
    ok("a stamped frame that read nothing is kept as null and its way's medians read NaN (not 0)", rb.spans.B[0] === null && Number.isNaN(rb.render.B) && Number.isNaN(rb.compute.F1));
    const P = { clock: clk, probe: () => {}, levels: async () => [1] };
    ok("refusals by name: rounds 0, reps 0, warmup -1, stamped 0, no clock, no probe, no levels, a ladder not B, F1, F2", await rejectsWith(() => CT.runCardLaunch(fakeHandle(), { ...P, rounds: 0 }), /rounds 0/) && await rejectsWith(() => CT.runCardLaunch(fakeHandle(), { ...P, reps: 0 }), /reps 0/) && await rejectsWith(() => CT.runCardLaunch(fakeHandle(), { ...P, warmup: -1 }), /warmup -1/) &&
        await rejectsWith(() => CT.runCardLaunch(fakeHandle(), { ...P, stamped: 0 }), /stamped 0/) && await rejectsWith(() => CT.runCardLaunch(fakeHandle(), { ...P, clock: null }), /a pass clock/) && await rejectsWith(() => CT.runCardLaunch(fakeHandle(), { ...P, probe: null }), /probe\(on\)/) &&
        await rejectsWith(() => CT.runCardLaunch(fakeHandle(), { ...P, levels: null }), /levels\(way\)/) && await rejectsWith(() => CT.runCardLaunch(fakeHandle({ ladder: ["B", "F2", "F1"] }), P), /ladder must be B, F1, F2/));
}
const L_ = (cost, gain, renderB, renderF1, renderF2, speed) => ({ rounds: 2, stamped: 3, reps: 10, warmup: 2, counted: { B: { calls: 1, cbs: 2 }, F1: { calls: 1, cbs: 2 }, F2: { calls: 1, cbs: 2 } }, levels: { B: [2], F1: [1059], F2: [26, 1033] },
    pipe: { B: { median: 1.2 }, F1: { median: 1.2 + cost }, F2: { median: 1.2 + cost - gain } }, cost, gain, render: { B: renderB, F1: renderF1, F2: renderF2 }, compute: { B: speed, F1: speed, F2: speed },
    spans: Object.fromEntries(["B", "F1", "F2"].map((w) => [w, Array(6).fill({ render: 1, compute: speed, works: 8 })])) });
{
    const Ls = [L_(1.5, 1.2, 0.25, 1.75, 0.5, 0.5), L_(0.2, 0.1, 0.25, 0.5, 0.375, 0.375), L_(1.0, 0.8, 0.25, 1.25, 0.5, 0.5), L_(0.5, 0.4, 0.25, 0.75, 0.375, 0.375)], s = CT.cardStats(Ls);
    ok("cardStats, worked by hand: the card's cost 1.5, 0.25, 1.0, 0.5 against the page's 1.5, 0.2, 1.0, 0.5; the card's gain mean (1.25 + 0.125 + 0.75 + 0.375) / 4 = 0.625; speed 0.5, 0.375, 0.5, 0.375 (ratio 4/3); cheap launches 2, 4 at 0.375, dear 3, 1 at 0.5",
        eq(s.cardCost, [1.5, 0.25, 1.0, 0.5]) && s.meanCardGain === 0.625 && s.meanCardCost === 0.8125 && s.speedRatio === 0.5 / 0.375 && eq(s.cheap, [1, 3]) && eq(s.dear, [2, 0]) && s.cheapSpeed === 0.375 && s.dearSpeed === 0.5 && s.r > 0.99);
    ok("cardStats: with an odd count the middle launch is in neither half; fewer than two refused", (() => { const t = CT.cardStats(Ls.slice(0, 3)); return t.cheap.length === 1 && t.dear.length === 1 && eq(t.cheap, [1]) && eq(t.dear, [0]); })() && throwsWith(() => CT.cardStats(Ls.slice(0, 1)), /at least two launches/));
}

// ============================================================================================================================================
sec("3. THE FORECASTS AND THE REPORT");
const mk8 = (o = {}) => Array.from({ length: 8 }, (_, i) => L_(0.5 + 0.25 * i, 0.4 + 0.125 * i, 0.25, 0.25 + 0.5 + 0.25 * i, 0.25 + 0.125, 0.375 + (i >= 4 ? 0.125 : 0)));
const mkR = (launches = mk8(), o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches, ...o });
const row = (r, id) => CT.forecastRows(r).find((x) => x.id === id);
{
    ok("six rows C1 to C6, all held on this fixture (r 1, ratio 4/3, the card's gain and cost above 0.5, cheap faster); on software (or no flag) C2 to C6 NOT READ", eq(CT.forecastRows(mkR()).map((x) => x.id), ["C1", "C2", "C3", "C4", "C5", "C6"]) && CT.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => CT.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "C2,C3,C4,C5,C6"));
    const one = (o) => mkR(mk8().map((x, i) => (i === 3 ? { ...x, ...o } : x)));
    ok("C1: seven launches miss; one way at 1/3 misses; one stamped frame null, or with one work pass, or one missing, misses", row(mkR(mk8().slice(0, 7)), "C1").held === false && row(one({ counted: { ...mk8()[0].counted, B: { calls: 2, cbs: 2 } } }), "C1").held === false &&
        row(one({ spans: { ...mk8()[3].spans, F2: [null, ...Array(5).fill({ render: 1, compute: 1, works: 8 })] } }), "C1").held === false && row(one({ spans: { ...mk8()[3].spans, F1: [{ render: 1, compute: 1, works: 1 }, ...Array(5).fill({ render: 1, compute: 1, works: 8 })] } }), "C1").held === false && row(one({ spans: { ...mk8()[3].spans, B: Array(5).fill({ render: 1, compute: 1, works: 8 }) } }), "C1").held === false);
    // edges: r exactly 0.6 is hard to build exactly; C2 is read on its two sides and on r = NaN (a card cost that does not vary)
    const flat = mk8().map((x) => ({ ...x, render: { ...x.render, F1: 1.5, B: 0.25 } }));
    ok("C2: a card cost that tracks the page's holds; one that runs opposite misses; one that does not vary (r NaN) misses", row(mkR(), "C2").held === true && row(mkR(mk8().map((x, i) => ({ ...x, render: { ...x.render, F1: 0.25 + 3 - 0.25 * i } }))), "C2").held === false && row(mkR(flat), "C2").held === false);
    // ADDED AFTER THE SWEEP (K13, C2 read as r > 0.6, was green: no row stood ON r = 0.6). A searched fixture: card costs 0, 1, 2, 3 against page costs 1, 0, 3, 2 give r exactly 0.6 in binary.
    ok("C2 ON its edge: four launches whose r is exactly 0.6 hold (r >= 0.6)", (() => { const four = [0, 1, 2, 3].map((c, i) => L_([1, 0, 3, 2][i], 0.5, 0, c, 0, 0.4)); return CT.cardStats(four).r === 0.6 && row(mkR(four), "C2").held === true; })());
    const sp = (a, b) => mkR(mk8().map((x, i) => ({ ...x, compute: { ...x.compute, B: i === 0 ? a : b } })));
    ok("C3 at its edge: max / min exactly 1.2 holds (0.5 against 0.6 is not exact: 0.625 against 0.75 is), a double below misses", row(sp(0.625, 0.75), "C3").held === true && row(sp(0.625, nextDown(0.75)), "C3").held === false);
    const gainAt = (g) => mkR(mk8().map((x) => ({ ...x, render: { ...x.render, F1: 1, F2: 1 - g } })));
    ok("C4 at its edge: a card gain of exactly 0.5 in every launch holds, a little below misses", row(gainAt(0.5), "C4").held === true && row(gainAt(0.4999), "C4").held === false);
    const costAt = (c) => mkR(mk8().map((x) => ({ ...x, render: { ...x.render, B: 0.25, F1: 0.25 + c } })));
    ok("C5 at its edge: a card cost of exactly 0.5 in every launch holds, a little below misses", row(costAt(0.5), "C5").held === true && row(costAt(0.4999), "C5").held === false);
    const sameSpeed = mkR(mk8().map((x) => ({ ...x, compute: { ...x.compute, B: 0.5 } })));
    ok("C6: cheap launches faster holds; the same speed in all misses (lower, not equal); cheap launches slower misses", row(mkR(), "C6").held === true && row(sameSpeed, "C6").held === false && row(mkR(mk8().map((x, i) => ({ ...x, compute: { ...x.compute, B: i < 4 ? 0.5 : 0.375 } }))), "C6").held === false);
    const L = CT.formatReport(mkR());
    ok("the report: `----` lines; the adapter and the run's own rounds, steps and stamped frames; a line per launch with the page's medians and the card's spans; the card against the page; the six forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /8 launches, each a fresh page: 2 rounds \(B, then F1 and F2 swapped\), 2 warm-up and 10 pipelined steps a block, then 3 stamped lone frames/.test(L[0]) && /^  ----  launch 1: page medians B 1.20, F1 1.70, F2 1.30 \(cost 0.50, gain 0.40\); card render spans B 0.250, F1 0.750, F2 0.375; compute spans B 0.375/.test(L[1]) &&
        /the card against the page: F1 - B render 0.500, 0.750, .* \(r 1.000\); .*cheap launches 1, 2, 3, 4 compute 0.375, dear 5, 6, 7, 8 0.500$/.test(L[9]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (C\d)/) || [])[1]), ["C1", "C2", "C3", "C4", "C5", "C6"]));
}

// ============================================================================================================================================
sec("4. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen, adapter = () => ({ vendor: "nvidia", architecture: "pascal" }), software = () => false) => async (o) => { seen.push(o); return { ok: true, adapter: adapter(seen.length), software: software(seen.length), pageErrors: [], result: { r: { ...L_(0.9, 0.7, 0.25, 1.15, 0.45, 0.4), size: o.args.size, n: 1515 }, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes EIGHT harness calls, each the same script and arguments with the hardware arguments; exits 0, prints the report then CARD_JSON, writes --out as the same object",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 8 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args, { size: 64, reps: 10, warmup: 2, frames: 6, rounds: 2, stamped: 3, bodies: 1024, advance: 1.5, ring: 2, axes: [1] })) &&
        /^CARD_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.out.at(-1).slice(10)), JSON.parse(a.o.file[1])) && JSON.parse(a.o.file[1]).launches.length === 8);
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    const nth = (k, bad) => { const g = good([]); let i = 0; return async (o) => (++i === k ? bad : g(o)); };
    ok("a launch that is skipped, fails, or reports device errors ends the run with exit 3, naming the launch; an adapter that changes does too", await endsAt3(nth(1, { skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/) && await endsAt3(nth(5, { ok: false, error: "boom" }), /the card run did not run: launch 5: boom/) && await endsAt3(nth(2, { ok: true, result: { r: {}, errs: ["lost"] } }), /launch 2: the device reported errors: lost/) && await endsAt3(good([], (k) => ({ vendor: "nvidia", architecture: k === 3 ? "ampere" : "pascal" })), /launch 3: the adapter changed/));
    ok("exit 2 on a bad option; exit 1 on a failed --out write after the CARD_JSON line", (await X.main(["--launches", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^CARD_JSON /.test(c.o.out.at(-1)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 5 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "1", "--warmup", "1", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^CARD_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, a flight of 2, two launches) exits 0 with a CARD_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches every way counted 1/2 (the probe is off while counting) and EVERY stamped frame read a probe and at least two work passes with finite spans (6 a way)", jc.launches.every((x) => CT.CARD_WAYS.every((w) => eq(x.counted[w], CT.CARD_CLAIM) && x.spans[w].length === 6 && x.spans[w].every((s) => s && s.works >= 2 && Number.isFinite(s.render) && Number.isFinite(s.compute)))), JSON.stringify(jc.launches.map((x) => CT.CARD_WAYS.map((w) => x.spans[w].filter(Boolean).length))));
    }
}

// ============================================================================================================================================
sec("5. THE REGISTERED EXPERIMENT (size 256; eight launches of B, F1, F2 with stamped lone frames; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runCardFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runCardFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran eight pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 8, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 swapped rounds, every way 20 pipelined steps and 6 stamped frames", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.rounds === 2 && x.stamped === 3 && CT.CARD_WAYS.every((w) => x.pipe[w].n === 20 && x.spans[w].length === 6)));
    ok("no page error", r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 39 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of CT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", CT.forecastRows(r).every((x) => (r.software && /^C[2-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast C7: ${secs <= 540 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 540 s (the section 6 line is the last the gate prints before its verdict)`);
    ok("C7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyCard.mjs", "brain/flyCardTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
