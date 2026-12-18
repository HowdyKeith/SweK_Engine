// WebGLEngine/tools/ship/flySched-selfcheck.mjs -- THE GATE OF brain/flySchedTiming.mjs and tools/ship/flySched.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 40, committed at 08dc671d5 before
// either existed).
//
//   node tools/ship/flySched-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); schedOrder, framesOf and timeline (worked by hand); schedBlock against a scripted handle and clock; runSchedLaunch; schedStats; the
// forecasts D1 to D5 at their edges; the report; the command's launches through a scripted page runner; and, where a browser with WebGPU exists, a small real run (counts and frame counts only) and THE REGISTERED
// EXPERIMENT, printed. D6 is this gate's own clock.
//
// D3's edge (15 percent) cannot be stood on exactly: 0.15 is not a binary fraction, so no period / step ratio minus 1 equals it. Its edge rows stand either side; a `<` for `<=` mutant of D3 cannot be told
// apart by any input and is left out of the sweep, said here.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 2 --warmup 1 --frames 2
// --launches 2 with every number masked: both launches ran, every timed frame's stamps read (4 + 4 in each); D1 read MISSED there because two launches are not eight.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 22 one-spot mutants (flySchedTiming S1-S20, flySched X1-X2), each gate run stopped where section 5 begins: 19 red by name -- S1 6, S2 3, S3 4, S4 3, S6 2,
// S7 1, S8 5, S9 1, S11 3, S12 2, S13 1, S15 3, S16 1, S17 1, S18 1, S19 1, S20 1, X1 1, X2 1 -- and THREE GREEN, a finding, fixed and re-run red. Each was a fixture too symmetric to tell the mutant apart:
// S5 (the period read off the work ends: the hand-worked frames had equal work), S10 (the card's timeline not offset by the warm-up: the scripted frames were alike and the warm-up 1), S14 (the cost read
// off the waits: the scripted F1 cost more only in its wait). Three rows now break each symmetry.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flySched.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flySched.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const PT = await import("../../brain/flyPairTiming.mjs");
const CT = await import("../../brain/flyCardTiming.mjs");
const ST = await import("../../brain/flySchedTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flySched-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 40's configuration: 8 launches of 2 rounds, 2 warm-up and 10 pipelined steps a block, 2z's size, bodies, flight and ring, a clock of 1024 stamps; the ways B and F1 (1 and 1024 bodies, one level)",
    eq(ST.SCHED_REGISTERED, { size: 256, bodies: 1024, launches: 8, rounds: 2, reps: 10, warmup: 2, frames: 6, advance: 1.5, ring: 2, capacity: 1024 }) && Object.isFrozen(ST.SCHED_REGISTERED) && eq(ST.SCHED_WAYS, ["B", "F1"]) && eq(ST.SCHED_FIELDS, { B: PT.PAIR_FIELDS.B, F1: PT.PAIR_FIELDS.F1 }));
ok("the thresholds (D2 a third; D3 15 percent; D4 r 0.6; D5 0.2 ms) and the claim 1/2", eq(ST.SCHED_THRESHOLDS, { gapShare: 1 / 3, track: 0.15, r: 0.6, submit: 0.2 }) && eq(ST.SCHED_CLAIM, { calls: 1, cbs: 2 }) && Object.isFrozen(ST.SCHED_THRESHOLDS));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, launches 1", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, launches: 8, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--launches": "1" }, /--launches 1/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("schedArgs: the registered rounds, capacity, bodies, advance and ring, the rest handed through", eq(X.schedArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 2, capacity: 1024, bodies: 1024, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flySchedTiming.mjs")', "clock = PC.createPassClock(dev.gpu, { capacity: a.capacity });", "batch = await LB.createLumaBatch({ gpu: clock.device, targets, size: a.size });", "gather = await PG.createPageGather({ gpu: clock.device,",
        "CT.probeGather(gather, () => { const e = clock.device.createCommandEncoder(); e.beginComputePass().end(); return e.finish(); })", "for (const w of ST.SCHED_WAYS) { const d = ST.SCHED_FIELDS[w];", "ladder: [...ST.SCHED_WAYS],", "batch, gather: pg.gather, targets,",
        "ST.runSchedLaunch(h, { clock, probe: pg.probe, rounds: a.rounds, reps: a.reps, warmup: a.warmup })", "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): the clock of the registered capacity, the batch and the gather on its device, the gather wrapped by probeGather, the two fields B and F1, runSchedLaunch; everything destroyed", needs.every((x) => S.includes(x)) && !S.includes("channelYield") && !S.includes("raw("), needs.filter((x) => !S.includes(x)).join(" | "));
    const sp = X.SCHED_SPEC;
    ok("SCHED_SPEC: exactly the options --frames --launches --out --reps --size --warmup and the flags --hardware and --json, frozen", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--launches", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]));
}

// ============================================================================================================================================
sec("2. schedOrder, framesOf, timeline, schedBlock, runSchedLaunch AND schedStats");
const P_ = (b, e) => ({ label: "probe", begin: b, end: e }), W_ = (b, e) => ({ label: "work", begin: b, end: e });
{
    ok("schedOrder: B, F1 on even rounds; F1, B on odd", eq(ST.schedOrder(0), ["B", "F1"]) && eq(ST.schedOrder(1), ["F1", "B"]) && eq(ST.schedOrder(4), ["B", "F1"]));
    const st = [W_(0, 0.1), P_(1, 1.1), W_(2, 2.5), W_(2.5, 3), P_(4, 4.1), W_(5, 5.5), W_(5.6, 6), P_(7, 7.1), W_(8, 9), P_(10, 10.1), W_(11, NaN), W_(12, 13)];
    const fr = ST.framesOf(st);
    ok("framesOf, worked by hand: a work pass before any probe is ignored; a new frame at each probe; frame 0 probe 1 to 1.1, work 2 to 3 (two passes); frame 2 has one work pass (null); frame 3 a NaN (null)", fr.length === 4 && eq(fr[0], { probeBegin: 1, probeEnd: 1.1, workBegin: 2, workEnd: 3, works: 2 }) && eq(fr[1], { probeBegin: 4, probeEnd: 4.1, workBegin: 5, workEnd: 6, works: 2 }) && fr[2] === null && fr[3] === null && throwsWith(() => ST.framesOf(null), /a list of stamps/));
    const tl = ST.timeline(fr, 1);
    // ADDED AFTER THE SWEEP (S5, the period read off the work ends, was green: the hand-worked frames had equal work). Frames whose work differs: probe 1, work end 3; probe 4, work end 7 -> period 3, not 4.
    ok("timeline: the period is probe begin to probe begin (3), not work end to work end (4), when the frames' work differs", eq(ST.timeline([{ probeBegin: 1, probeEnd: 1.1, workBegin: 2, workEnd: 3, works: 2 }, { probeBegin: 4, probeEnd: 4.1, workBegin: 5, workEnd: 7, works: 2 }]), [{ period: 3, busy: 3, gap: 1 }]));
    ok("timeline, worked by hand: frame 1 against frame 0: period 4 - 1 = 3, busy 6 - 4 = 2, gap 4 - 3 = 1; a null on either side gives null", tl.length === 3 && eq(tl[0], { period: 3, busy: 2, gap: 1 }) && tl[1] === null && tl[2] === null && eq(ST.timeline(fr, 0), tl) && ST.timeline(fr, 2).length === 2);
}
const scripted = (o = {}) => {
    const log = []; let t = 0, serial = 0;
    const h = { F: 3, ladder: ["B", "F1"], now: () => t, async submit(w, k) { log.push("S" + w + k); t += (o.submitMs || 1) + (w === "F1" ? (o.f1SubmitExtra || 0) : 0); if (o.throwAt && serial === o.throwAt) throw new Error("lost"); return { s: serial++, w }; }, async collect(tk) { log.push("C" + tk.s); t += (o.waitMs || 2) + (tk.w === "F1" ? (o.f1Extra || 0) : 0); }, async flush(tk) { log.push("F" + (tk ? tk.s : "-")); }, async count(w) { log.push("N" + w); return { ...ST.SCHED_CLAIM }; } };
    let frames = 0; const clock = { labels(l) { log.push("L"); frames++; }, on() { log.push("on"); frames = 0; }, off() { log.push("off"); }, async readStamps() { log.push("read"); const out = []; let at = 0; for (let i = 0; i < frames; i++) { out.push(P_(at, at + 0.1), W_(at + 4, at + 5), W_(at + 5, at + 6)); at += 10 + (o.grow ? i : 0); } return out; } };
    return { log, h, clock, probe: (x) => log.push("probe:" + x) };
};
{
    const s = scripted(), b = await ST.schedBlock(s.h, s.clock, s.probe, "F1", { reps: 3, warmup: 1 });
    ok("schedBlock: the probe on and the clock on, labels reset before every submit, each submit then the collect of the frame before, the last flushed, the clock off and the probe off, then the stamps read", s.log.join() === "probe:true,on,L,SF10,L,SF11,C0,L,SF12,C1,L,SF10,C2,F3,off,probe:false,read");
    ok("schedBlock: per timed step (the warm-up dropped) submit 1, wait 2, step 3 (the first timed step waits on the warm-up's frame); the card's timeline from the stamps: period 10, busy 6, gap 4, three timed frames of four read", eq(b.submit, [1, 1, 1]) && eq(b.wait, [2, 2, 2]) && eq(b.step, [3, 3, 3]) && b.card.length === 3 && b.card.every((c) => eq(c, { period: 10, busy: 6, gap: 4 })) && b.frames === 4);
    // ADDED AFTER THE SWEEP (S10, the card's timeline not offset by the warm-up, was green: the scripted frames were all alike and the warm-up was 1). Frames whose period grows by 1 ms each, warm-up 2: the first
    // timed frame is frame 2 against frame 1 (period 11), not frame 1 against frame 0 (period 10).
    { const sg = scripted({ grow: true }), bg = await ST.schedBlock(sg.h, sg.clock, sg.probe, "B", { reps: 3, warmup: 2 });
      ok("schedBlock: the card's timeline starts at the first TIMED frame: with a warm-up of 2 and periods 10, 11, 12, 13, the timed periods are 11, 12, 13", eq(bg.card.map((c) => c.period), [11, 12, 13]), JSON.stringify(bg.card.map((c) => c.period))); }
    const s2 = scripted({ throwAt: 2 });
    ok("schedBlock: a submit that throws still flushes the frame in flight, and leaves the clock off and the probe off", await rejectsWith(() => ST.schedBlock(s2.h, s2.clock, s2.probe, "B", { reps: 3, warmup: 1 }), /lost/) && s2.log.slice(-3).join() === "F1,off,probe:false");
    const s3 = scripted({ f1Extra: 0.5 }), r = await ST.runSchedLaunch(s3.h, { clock: s3.clock, probe: s3.probe, rounds: 2, reps: 2, warmup: 1 });
    const ways = s3.log.filter((x) => x[0] === "S").map((x) => x.slice(1, -1)).filter((x, i, a) => i === 0 || x !== a[i - 1]);
    ok("runSchedLaunch: both ways counted with the probe off; rounds B, F1 then F1, B, each a stamped block", s3.log.slice(0, 2).join() === "NB,NF1" && eq(ways, ["B", "F1", "B"]) && eq(r.order, [["B", "F1"], ["F1", "B"]]) && s3.log.filter((x) => x === "probe:true").length === 4);
    ok("per way: 4 pooled steps, periods and gaps; medians B step 3, F1 step 3.5 (its waits 2.5); THE COST 0.5, the wait cost 0.5, the submit cost 0; no null frame", ["B", "F1"].every((w) => r.per[w].step.length === 4 && r.per[w].period.length === 4 && r.cardNulls[w] === 0) && r.med.B.step === 3 && r.med.F1.step === 3.5 && r.cost === 0.5 && r.waitCost === 0.5 && r.submitCost === 0 && r.med.F1.gap === 4);
    // ADDED AFTER THE SWEEP (S14, the cost read off the waits, was green: the scripted F1 cost more only in its wait). F1 also 0.25 ms longer to submit: the cost is the steps' (0.75), the wait cost 0.5.
    { const s5 = scripted({ f1Extra: 0.5, f1SubmitExtra: 0.25 }), r5 = await ST.runSchedLaunch(s5.h, { clock: s5.clock, probe: s5.probe, rounds: 2, reps: 2, warmup: 1 });
      ok("the cost is the STEPS' difference (0.75 = submit 0.25 + wait 0.5), the wait cost the waits' (0.5), the submit cost the submits' (0.25)", r5.cost === 0.75 && r5.waitCost === 0.5 && r5.submitCost === 0.25, JSON.stringify([r5.cost, r5.waitCost, r5.submitCost])); }
    ok("refusals by name: rounds 0, reps 0, warmup 0 (the first timed frame needs one before it), no clock, no probe, a ladder not B, F1", await rejectsWith(() => ST.runSchedLaunch(s3.h, { clock: s3.clock, probe: s3.probe, rounds: 0 }), /rounds 0/) && await rejectsWith(() => ST.runSchedLaunch(s3.h, { clock: s3.clock, probe: s3.probe, reps: 0 }), /reps 0/) &&
        await rejectsWith(() => ST.runSchedLaunch(s3.h, { clock: s3.clock, probe: s3.probe, warmup: 0 }), /warmup 0/) && await rejectsWith(() => ST.runSchedLaunch(s3.h, { probe: s3.probe }), /a pass clock/) && await rejectsWith(() => ST.runSchedLaunch(s3.h, { clock: s3.clock }), /probe\(on\)/) &&
        await rejectsWith(() => ST.runSchedLaunch({ ...s3.h, ladder: ["F1", "B"] }, { clock: s3.clock, probe: s3.probe }), /ladder must be B, F1/));
    // a stamp read that loses a frame: its timed frame is counted as null, not dropped silently
    const s4 = scripted(); const rd = s4.clock.readStamps; s4.clock.readStamps = async () => (await rd()).filter((x, i) => i !== 7);
    const r4 = await ST.runSchedLaunch(s4.h, { clock: s4.clock, probe: s4.probe, rounds: 1, reps: 3, warmup: 1 });
    ok("a timed frame whose stamps lost a work pass is counted in cardNulls (2 a way here: it and the frame after it) and left out of the medians", r4.cardNulls.B === 2 && r4.per.B.period.length === 1 && r4.cardNulls.F1 === 2);
}
const LN = (o) => { const m = (w) => ({ step: o[w][0], submit: o[w][1], wait: o[w][2], period: o[w][3], busy: o[w][4], gap: o[w][5] });
    return { rounds: 2, reps: 10, warmup: 2, counted: { B: { calls: 1, cbs: 2 }, F1: { calls: 1, cbs: 2 } }, cardNulls: { B: 0, F1: 0 }, per: Object.fromEntries(["B", "F1"].map((w) => [w, { period: Array(20).fill(m(w).period), gap: Array(20).fill(m(w).gap) }])),
        med: { B: m("B"), F1: m("F1") }, cost: o.F1[0] - o.B[0], waitCost: o.F1[2] - o.B[2], submitCost: o.F1[1] - o.B[1], ...(o.extra || {}) }; };
{
    const Ls = [LN({ B: [1, 0.25, 0.75, 1, 0.5, 0.5], F1: [2, 0.25, 1.75, 2, 1, 1] }), LN({ B: [1, 0.25, 0.75, 1, 0.5, 0.5], F1: [3, 0.5, 2.5, 3, 1, 2] })], s = ST.schedStats(Ls);
    ok("schedStats, worked by hand: costs 1 and 2, wait costs 1 and 1.75 (r 1), submit costs 0 and 0.25 (mean 0.125), F1 gap shares 1/2 and 2/3, pace 1 everywhere", eq(s.cost, [1, 2]) && eq(s.waitCost, [1, 1.75]) && Math.abs(s.r - 1) < 1e-12 && s.meanSubmitCost === 0.125 && eq(s.gapShare, [0.5, 2 / 3]) && s.pace.every((p) => p.B === 1 && p.F1 === 1) && throwsWith(() => ST.schedStats(Ls.slice(0, 1)), /at least two launches/));
}

// ============================================================================================================================================
sec("3. THE FORECASTS AND THE REPORT");
const base = (i) => LN({ B: [1.25, 0.25, 1, 1.25, 0.25, 1], F1: [2.25 + 0.25 * i, 0.25, 2 + 0.25 * i, 2.25 + 0.25 * i, 1, 1.25 + 0.25 * i] });
const mkR = (launches = Array.from({ length: 8 }, (_, i) => base(i)), o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches, ...o });
const row = (r, id) => ST.forecastRows(r).find((x) => x.id === id);
const with8 = (fn) => mkR(Array.from({ length: 8 }, (_, i) => fn(base(i), i)));
{
    ok("five rows D1 to D5, all held on this fixture; on software (or no flag) D2 to D5 NOT READ", eq(ST.forecastRows(mkR()).map((x) => x.id), ["D1", "D2", "D3", "D4", "D5"]) && ST.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => ST.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "D2,D3,D4,D5"));
    ok("D1: seven launches miss; one null card frame misses; fewer periods than rounds x reps misses; a way at 1/3 misses", row(mkR(mkR().launches.slice(0, 7)), "D1").held === false && row(with8((x, i) => (i === 2 ? { ...x, cardNulls: { B: 0, F1: 1 } } : x)), "D1").held === false &&
        row(with8((x, i) => (i === 2 ? { ...x, per: { ...x.per, B: { ...x.per.B, period: Array(19).fill(1) } } } : x)), "D1").held === false && row(with8((x, i) => (i === 5 ? { ...x, counted: { ...x.counted, F1: { calls: 1, cbs: 3 } } } : x)), "D1").held === false);
    const gapAt = (g, p) => with8((x) => ({ ...x, med: { ...x.med, F1: { ...x.med.F1, gap: g, period: p, step: p } } }));
    ok("D2 ON its edge: a gap of exactly a third of the period (1 of 3) holds in every launch; a period one double longer in one launch misses", row(gapAt(1, 3), "D2").held === true && row(with8((x, i) => ({ ...x, med: { ...x.med, F1: { ...x.med.F1, gap: 1, period: i === 4 ? nextUp(3) : 3, step: 3 } } })), "D2").held === false);   // (nextDown(1) / 3 rounds UP past a third; 1 / nextUp(3) is below it)
    const paceAt = (ratio) => with8((x, i) => (i === 6 ? { ...x, med: { ...x.med, B: { ...x.med.B, period: x.med.B.step * ratio } } } : x));
    ok("D3 either side of its edge (15 percent cannot be stood on exactly): a ratio of 1.14 or 0.86 holds, 1.16 or 0.84 misses, in either way", row(paceAt(1.14), "D3").held === true && row(paceAt(0.86), "D3").held === true && row(paceAt(1.16), "D3").held === false && row(paceAt(0.84), "D3").held === false && row(with8((x, i) => (i === 1 ? { ...x, med: { ...x.med, F1: { ...x.med.F1, period: x.med.F1.step * 1.2 } } } : x)), "D3").held === false);
    // D4's edge: four launches whose page cost and wait cost give r exactly 0.6 (3a's searched fixture: 0, 1, 2, 3 against 1, 0, 3, 2)
    const four = [0, 1, 2, 3].map((c, i) => ({ ...base(0), cost: c, waitCost: [1, 0, 3, 2][i] }));
    ok("D4 ON its edge: r exactly 0.6 holds; costs that run opposite to the waits miss", ST.schedStats(four).r === 0.6 && row(mkR(four), "D4").held === true && row(with8((x, i) => ({ ...x, waitCost: 3 - 0.25 * i })), "D4").held === false);
    ok("D5 ON its edge: a mean submit cost of exactly 0.2 (two launches of 0.2) holds; a hair above misses", row(mkR([{ ...base(0), submitCost: 0.2 }, { ...base(1), submitCost: 0.2 }]), "D5").held === true && row(mkR([{ ...base(0), submitCost: nextUp(0.2) }, { ...base(1), submitCost: nextUp(0.2) }]), "D5").held === false);
    const L = ST.formatReport(mkR());
    ok("the report: `----` lines; the adapter and the run's own rounds and steps; a line per launch with each way's step, submit, wait and the card's period, busy and gap, and the costs; the spread across launches; the five forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /8 launches, each a fresh page: 2 rounds \(B, F1 then F1, B\), 2 warm-up and 10 pipelined steps a block, the card's clock on through every block/.test(L[0]) &&
        /^  ----  launch 1: B step 1.25 \(submit 0.250, wait 1.00\), card period 1.25, busy 0.250, gap 1.00; F1 step 2.25 \(submit 0.250, wait 2.00\), card period 2.25, busy 1.000, gap 1.25; COST 1.00 \(wait 1.00, submit 0.000\)$/.test(L[1]) && /across launches: page cost 1.00, 1.25, .* \(r 1.000\); submit cost mean 0.000; F1 gap share 0.556/.test(L[9]) && eq(L.slice(-5).map((l) => (l.match(/FORECAST (D\d)/) || [])[1]), ["D1", "D2", "D3", "D4", "D5"]));
}

// ============================================================================================================================================
sec("4. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen, adapter = () => ({ vendor: "nvidia", architecture: "pascal" })) => async (o) => { seen.push(o); return { ok: true, adapter: adapter(seen.length), software: false, pageErrors: [], result: { r: { ...base(1), size: o.args.size, n: 1515 }, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes EIGHT harness calls, each the same script and arguments with the hardware arguments; exits 0, prints the report then SCHED_JSON, writes --out as the same object",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 8 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args, { size: 64, reps: 10, warmup: 2, frames: 6, rounds: 2, capacity: 1024, bodies: 1024, advance: 1.5, ring: 2, axes: [1] })) &&
        /^SCHED_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.out.at(-1).slice(11)), JSON.parse(a.o.file[1])) && JSON.parse(a.o.file[1]).launches.length === 8);
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    const nth = (k, bad) => { const g = good([]); let i = 0; return async (o) => (++i === k ? bad : g(o)); };
    ok("a launch that is skipped, fails, or reports device errors ends the run with exit 3, naming the launch; an adapter that changes does too", await endsAt3(nth(1, { skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/) && await endsAt3(nth(4, { ok: false, error: "boom" }), /the scheduling run did not run: launch 4: boom/) && await endsAt3(nth(2, { ok: true, result: { r: {}, errs: ["lost"] } }), /launch 2: the device reported errors: lost/) && await endsAt3(good([], (k) => ({ vendor: "nvidia", architecture: k === 7 ? "ampere" : "pascal" })), /launch 7: the adapter changed/));
    ok("exit 2 on a bad option; exit 1 on a failed --out write after the SCHED_JSON line", (await X.main(["--launches", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^SCHED_JSON /.test(c.o.out.at(-1)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 5 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "2", "--warmup", "1", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^SCHED_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, a flight of 2, two launches) exits 0 with a SCHED_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches both ways counted 1/2 (the probe off) and EVERY timed pipelined frame's stamps read: 4 a way, no null, finite periods and gaps", jc.launches.every((x) => ST.SCHED_WAYS.every((w) => eq(x.counted[w], ST.SCHED_CLAIM) && x.cardNulls[w] === 0 && x.per[w].period.length === 4 && x.per[w].period.every(Number.isFinite) && x.per[w].gap.every(Number.isFinite))), JSON.stringify(jc.launches.map((x) => ST.SCHED_WAYS.map((w) => x.per[w].period.length + "/" + x.cardNulls[w]))));
    }
}

// ============================================================================================================================================
sec("5. THE REGISTERED EXPERIMENT (size 256; eight launches of B and F1, the card's clock on through the pipelined blocks; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runSchedFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runSchedFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran eight pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 8, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 rounds, every way 20 timed steps", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.rounds === 2 && eq(x.order, [ST.schedOrder(0), ST.schedOrder(1)]) && ST.SCHED_WAYS.every((w) => x.per[w].step.length === 20)));
    ok("no page error", r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 40 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of ST.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", ST.forecastRows(r).every((x) => (r.software && /^D[2-5]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast D6: ${secs <= 540 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 540 s (the section 6 line is the last the gate prints before its verdict)`);
    ok("D6 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flySched.mjs", "brain/flySchedTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
