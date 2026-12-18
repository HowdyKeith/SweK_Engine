// WebGLEngine/tools/ship/flySweep-selfcheck.mjs -- THE GATE OF brain/flySweepTiming.mjs and tools/ship/flySweep.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 45, committed at 3ad226a17 before
// either existed).
//
//   node tools/ship/flySweep-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants and the settings; runSweepLaunch against a scripted measure (the order, which settings return words, the picture change against N1024); lineFit and sweepStats worked by hand;
// the forecasts K1 to K7 at their edges; the report; the command's launches through a scripted page runner; and, where a browser with WebGPU exists, a small real run (counts only) and THE REGISTERED
// EXPERIMENT, printed. K8 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --frames 2 --launches 2 with
// the times masked. IT SHOWED MORE THAN COUNTS: the report printed each grid setting's saving as a whole percentage (61 to 97 percent at size 32) and K2's verdict -- MISSED at size 32 (the picture change did
// not always fall with a finer coarse level there). K2 is graded on any device, so that is a reading of a registered forecast at an unregistered size, before the read. Said here and in section 45.1; nothing
// registered was changed after it.
//
// Before the blind run, my own mistakes in the gate and the module: K6 and K7 threw on a launch missing a setting (now a disagreement, not a crash); an inline comment swallowed the rest of its line; the report
// row expected the fixture's knee at 128 where its cost there is 0.088 (the knee is 256).
//
// SABOTAGE LOG (2026-12-15, before the registered read). 17 one-spot mutants (flySweepTiming W1-W15, flySweep X1-X2), each gate run stopped where section 5 begins: 13 red by name -- W1 1, W2 2, W4 1, W5 2, W6 1,
// W8 2, W9 1, W10 1, W11 1, W13 1, W14 1, X1 1, X2 1 -- and FOUR GREEN, a finding, fixed and re-run red. Each a fixture too symmetric: W3 (the picture change read as the smallest: the fake's words alike in every
// frame), W7 (the knee read with >: no cost exactly 0.1), W12 (K3 reading only the first launch) and W15 (K7 reading only the first: the failing launch was first). Four rows now break them.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flySweep.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flySweep.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const PT = await import("../../brain/flyPairTiming.mjs");
const SW = await import("../../brain/flySweepTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flySweep-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
sec("1. THE CONSTANTS AND THE SETTINGS");
ok("register 45's configuration: size 256, 2 launches, 6 flight frames, 6 stamped lone frames a setting, a ring of 2; the ladder 1 to 1024; the grid subdiv 1, 2, 3 by threshold 0.02, 0.03, 0.05, 0.08",
    eq(SW.SWEEP_REGISTERED, { size: 256, launches: 2, frames: 6, advance: 1.5, stamped: 6, ring: 2 }) && eq(SW.SWEEP_LADDER, [1, 64, 128, 256, 384, 512, 768, 1024]) && eq(SW.SWEEP_SUBDIVS, [1, 2, 3]) && eq(SW.SWEEP_CUTS, [0.02, 0.03, 0.05, 0.08]));
ok("the thresholds: the knee at 0.1 ms between 64 and 256, linear from 256 at r2 0.98, launches within 0.02 ms, 1024's cost 0.85 to 1.0, a saving of 80 percent at a change of 0.01", eq(SW.SWEEP_THRESHOLDS, { knee: 0.1, kneeLo: 64, kneeHi: 256, linFrom: 256, r2: 0.98, agree: 0.02, costLo: 0.85, costHi: 1.0, saving: 0.8, picture: 0.01 }));
{
    const S = SW.sweepSettings();
    ok("sweepSettings: 20 in run order -- the 8 ladder settings (one level) first, then the 12 grid settings at 1024 bodies, subdiv by threshold", S.length === 20 && eq(S.slice(0, 8).map((s) => s.id), ["N1", "N64", "N128", "N256", "N384", "N512", "N768", "N1024"]) && S.slice(0, 8).every((s) => s.kind === "ladder" && s.coarse === null) && eq(S[8], { id: "S1T0.02", kind: "grid", bodies: 1024, coarse: { subdiv: 1, threshold: 0.02 } }) && S[19].id === "S3T0.08" && S.slice(8).every((s) => s.bodies === 1024));
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration (2 launches); --reps and --warmup are not options here; sweepArgs hands through the stamped frames, advance and ring", eq(R({}).opts, { size: 256, frames: 6, launches: 2, hardware: false, json: false, out: null }) && eq(Object.keys(X.SWEEP_SPEC.values).sort(), ["--frames", "--launches", "--out", "--size"]) && Object.isFrozen(X.SWEEP_SPEC) && eq(X.sweepArgs({ size: 1, frames: 2, axes: [9] }), { size: 1, frames: 2, stamped: 6, advance: 1.5, ring: 2, axes: [9] }));
    const P = X.PAGE_SCRIPT, needs = ['import("/brain/flySweepTiming.mjs")', "clock = PC.createPassClock(dev.gpu);", "gather = await PG.createPageGather({ gpu: clock.device,", "CT.probeGather(gather,", "live = MF.buildMovingFields(dev, fl[0].scene, 6, { coarse: s.coarse });", "spans.push(await CT.stampedLone(h, clock, pg.probe, s.id, k % fl.length))", "w.push(Float32Array.from(await h.raw(s.id, k)))", "live.destroy()", "SW.runSweepLaunch({ measure, n: gather.n })", "clock.destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): one clock, batch and gather for every setting; each setting's field built with its coarse level, six stamped lone frames, its words when asked, and destroyed before the next", needs.every((x) => P.includes(x)), needs.filter((x) => !P.includes(x)).join(" | "));
}

// ============================================================================================================================================
sec("2. runSweepLaunch, lineFit AND sweepStats");
const fakeMeasure = (o = {}) => {
    const log = [];
    const render = (s) => (s.kind === "ladder" ? 0.0625 + (s.bodies <= 64 ? 0 : (s.bodies - 64) / 1024) : 0.0625 + 0.25 / s.coarse.subdiv + s.coarse.threshold);
    const m = async (s, { words }) => { log.push(s.id + (words ? "+w" : "")); const sp = { render: render(s), compute: 0.25, works: 8 };
        const w = words ? [0, 1].map((k) => Float32Array.from([s.kind === "grid" ? (o.change ? o.change(s) : 0.5 + 0.01 / s.coarse.subdiv) : 0.5, 0, 0])) : null; return { spans: Array(6).fill(sp).map((x, i) => (o.nullAt === s.id && i === 0 ? null : x)), words: w }; };
    return { log, m };
};
{
    const fm = fakeMeasure(), r = await SW.runSweepLaunch({ measure: fm.m, n: 1 });
    ok("runSweepLaunch: every setting measured in order; words asked only of N1024 and the grid", fm.log.length === 20 && eq(fm.log.slice(0, 8), ["N1", "N64", "N128", "N256", "N384", "N512", "N768", "N1024+w"]) && fm.log.slice(8).every((x) => x.endsWith("+w")));
    ok("per setting: the median render and compute spans, the frames read and the nulls; the grid's picture change against N1024's words (subdiv 1 0.01, 2 0.005); the ladder's change null", r.settings.N1.render === 0.0625 && r.settings.N1024.render === 0.0625 + 960 / 1024 && r.settings.N1.compute === 0.25 && r.settings.N1.spans === 6 && r.settings.N1.nulls === 0 && Math.abs(r.settings["S1T0.05"].change - 0.01) < 1e-7 && Math.abs(r.settings["S2T0.05"].change - 0.005) < 1e-7 && r.settings.N64.change === null);
    const r2 = await SW.runSweepLaunch({ measure: fakeMeasure({ nullAt: "N256" }).m, n: 1 });
    ok("a stamped frame that read nothing is counted in nulls and left out of the median", r2.settings.N256.nulls === 1 && r2.settings.N256.spans === 6 && Number.isFinite(r2.settings.N256.render));
    ok("runSweepLaunch refuses by name: no measure, n 0, settings without N1024, a grid setting before N1024", await rejectsWith(() => SW.runSweepLaunch({ n: 1 }), /measure\(setting/) && await rejectsWith(() => SW.runSweepLaunch({ measure: fm.m, n: 0 }), /n 0/) && await rejectsWith(() => SW.runSweepLaunch({ measure: fm.m, n: 1, settings: SW.sweepSettings().filter((s) => s.id !== "N1024") }), /must hold N1024/) &&
        await rejectsWith(() => SW.runSweepLaunch({ measure: fm.m, n: 1, settings: [SW.sweepSettings()[8], SW.sweepSettings()[7]] }), /grid was reached before N1024/));
    // ADDED AFTER THE SWEEP (W3, the picture change read as the SMALLEST over the frames, was green: the fake's words were alike in every frame). Words that differ by frame: the change is the largest.
    { const ref = [Float32Array.from([0.5, 0, 0]), Float32Array.from([0.5, 0, 0])], w = [Float32Array.from([0.51, 0, 0]), Float32Array.from([0.54, 0, 0])];
      const rr = await SW.runSweepLaunch({ n: 1, settings: [{ id: "N1024", kind: "ladder", bodies: 1024, coarse: null }, { id: "S2T0.05", kind: "grid", bodies: 1024, coarse: { subdiv: 2, threshold: 0.05 } }], measure: async (st) => ({ spans: [{ render: 1, compute: 1, works: 8 }], words: st.kind === "grid" ? w : ref }) });
      ok("the picture change is the LARGEST over the flight frames (0.04 of 0.01 and 0.04)", Math.abs(rr.settings["S2T0.05"].change - 0.04) < 1e-6); }
    // ADDED AFTER THE SWEEP (W7, the knee read with > 0.1, was green: no fixture cost exactly 0.1). A cost of exactly the double 0.1 (0.1 - 0) is the knee.
    ok("the knee ON its edge: a cost of exactly 0.1 at N 64 (render 0.1 over 0) makes 64 the knee", SW.sweepStats({ settings: { N1: { render: 0 }, N64: { render: 0.1 }, N128: { render: 0.2 }, N1024: { render: 1 } } }).knee === 64);
    const lf = SW.lineFit([0, 1, 2, 3], [1, 3, 5, 7]), lf2 = SW.lineFit([0, 1, 2, 3], [1, 0, 3, 2]);
    ok("lineFit, worked by hand: (0,1) (1,3) (2,5) (3,7) is y = 1 + 2x with r2 1; (0,1) (1,0) (2,3) (3,2) has slope 0.6, intercept 0.6, r2 0.36; refusals by name", lf.a === 1 && lf.b === 2 && lf.r2 === 1 && Math.abs(lf2.b - 0.6) < 1e-12 && Math.abs(lf2.a - 0.6) < 1e-12 && Math.abs(lf2.r2 - 0.36) < 1e-12 && throwsWith(() => SW.lineFit([1], [1]), /at least two/));
    const st = SW.sweepStats(r);
    ok("sweepStats, worked by hand on that launch: cost(64) 0, cost(128) 1/16, cost(256) 3/16 -> the knee at 256; above 256 a line of 1/1024 ms a body with r2 1; the grid's saving and share", st.cost[64] === 0 && st.cost[128] === 64 / 1024 && st.cost[256] === 192 / 1024 && st.knee === 256 && Math.abs(st.fit.b - 1 / 1024) < 1e-12 && Math.abs(st.fit.r2 - 1) < 1e-12 &&
        Math.abs(st.grid["S1T0.02"].saving - (r.settings.N1024.render - r.settings["S1T0.02"].render)) < 1e-12 && Math.abs(st.grid["S1T0.02"].share - st.grid["S1T0.02"].saving / (960 / 1024)) < 1e-12);
}

// ============================================================================================================================================
sec("3. THE FORECASTS AND THE REPORT");
const LA = (o = {}) => {
    const set = {}; const cost = o.cost || ((N) => (N <= 64 ? 0.03 * N / 64 : 0.03 + (N - 64) * 0.00092));
    for (const N of SW.SWEEP_LADDER) set["N" + N] = { render: 0.07 + cost(N), compute: 0.42, spans: 6, nulls: 0, change: null };
    for (const d of SW.SWEEP_SUBDIVS) for (const t of SW.SWEEP_CUTS) set[`S${d}T${t}`] = { render: 0.07 + (o.gridRender ? o.gridRender(d, t) : 0.05 * d + t), compute: 0.42, spans: 6, nulls: 0, change: o.change ? o.change(d, t) : 0.008 / d * (t / 0.02) * 0.25 };
    return { settings: set };
};
const mkR = (launches = [LA(), LA()], o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches, ...o });
const row = (r, id) => SW.forecastRows(r).find((x) => x.id === id);
{
    ok("seven rows K1 to K7, all held on this fixture; on software (or no flag) K3 to K7 NOT READ, K1 and K2 graded", eq(SW.forecastRows(mkR()).map((x) => x.id), ["K1", "K2", "K3", "K4", "K5", "K6", "K7"]) && SW.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => SW.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "K3,K4,K5,K6,K7"));
    const one = (mut) => { const l = LA(); mut(l.settings); return mkR([LA(), l]); };
    ok("K1: one launch misses; a setting missing misses; a null stamped frame misses; five frames instead of six misses", row(mkR([LA()]), "K1").held === false && row(one((s) => { delete s["S2T0.05"]; }), "K1").held === false && row(one((s) => { s.N384.nulls = 1; }), "K1").held === false && row(one((s) => { s.N1.spans = 5; }), "K1").held === false);
    ok("K2 ON its edges: equal changes across subdivs hold (<=); subdiv 3 above subdiv 2 at one threshold misses; a missing change misses", row(mkR([LA({ change: () => 0.005 }), LA({ change: () => 0.005 })]), "K2").held === true && row(mkR([LA(), LA({ change: (d, t) => (d === 3 && t === 0.03 ? 0.009 : 0.008 / d) })]), "K2").held === false && row(one((s) => { s["S1T0.08"].change = NaN; }), "K2").held === false);
    const costAt = (c) => mkR([0, 1].map(() => LA({ cost: (N) => (N === 1024 ? c : N <= 64 ? 0 : 0.2 + (N - 256) * 0.0007) })));
    // ADDED AFTER THE SWEEP (W12, K3 reading only the first launch, was green: every fixture had both launches alike). The second launch out of range alone misses.
    ok("K3 reads BOTH launches: the first at 0.9375 and the second at 1.0625 misses", row(mkR([LA({ cost: (N) => (N === 1024 ? 0.9375 : N <= 64 ? 0 : 0.2 + (N - 256) * 0.0007) }), LA({ cost: (N) => (N === 1024 ? 1.0625 : N <= 64 ? 0 : 0.2 + (N - 256) * 0.0007) })]), "K3").held === false);
    ok("K3 at its edges: a 1024 cost of 1.0 holds and 0.875 holds; 1.0625 misses and 0.8125 misses", row(costAt(1.0), "K3").held === true && row(costAt(0.875), "K3").held === true && row(costAt(1.0625), "K3").held === false && row(costAt(0.8125), "K3").held === false);
    const kneeAt = (c64, c256) => mkR([0, 1].map(() => LA({ cost: (N) => (N === 1 ? 0 : N === 64 ? c64 : N === 128 ? c64 : N === 256 ? c256 : c256 + (N - 256) * 0.001) })));
    ok("K4 beside its edges (0.1 is not a binary fraction): cost(64) 0.09375 and cost(256) 0.125 hold; cost(64) 0.125 misses; cost(256) 0.0625 misses", row(kneeAt(0.09375, 0.125), "K4").held === true && row(kneeAt(0.125, 0.25), "K4").held === false && row(kneeAt(0.03125, 0.0625), "K4").held === false);
    ok("K5: a straight line above 256 holds (r2 1); a bent one misses", row(mkR(), "K5").held === true && row(mkR([LA(), LA({ cost: (N) => (N <= 64 ? 0 : N < 512 ? 0.0001 * N : 0.004 * N - 2) })]), "K5").held === false);
    const shift = (d) => { const l = LA(); l.settings.N512.render += d; return mkR([LA(), l]); };
    ok("K6 beside its edge (0.02 is not a binary fraction): a difference of 0.015625 holds; 0.03125 misses; one launch alone misses", row(shift(0.015625), "K6").held === true && row(shift(0.03125), "K6").held === false && row(mkR([LA()]), "K6").held === false);
    ok("K7: a setting saving 80 percent or more at a change of at most 0.01 in both launches holds; none such misses; one that qualifies in only one launch misses", row(mkR(), "K7").held === true &&
        row(mkR([LA({ change: () => 0.02 }), LA({ change: () => 0.02 })]), "K7").held === false && row(mkR([LA({ change: () => 0.005, gridRender: () => 0.5 }), LA({ change: () => 0.005 })]), "K7").held === false && row(mkR([LA({ change: () => 0.005 }), LA({ change: () => 0.005, gridRender: () => 0.5 })]), "K7").held === false);   // ADDED AFTER THE SWEEP (W15: the failing launch SECOND, too)
    const L = SW.formatReport(mkR());
    ok("the report: `----` lines; the adapter; per launch the ladder (render span and cost per N, the knee, the slope, the fixed work) and the grid (render, share saved, picture change); the seven forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /2 launches; each setting 6 stamped lone frames on the card's clock/.test(L[0]) && /^  ----  launch 1 ladder .*: 1 0\.070 \(0\.000\), 64 0\.100 \(0\.030\), .*; knee 256; above 256: 0\.920 us a body, r2 1\.0000; compute/.test(L[1]) && /^  ----  launch 1 grid .*subdiv 1: 0\.02 0\.140 /.test(L[2]) && eq(L.slice(-7).map((l) => (l.match(/FORECAST (K\d)/) || [])[1]), ["K1", "K2", "K3", "K4", "K5", "K6", "K7"]));
}

// ============================================================================================================================================
sec("4. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen) => async (o) => { seen.push(o); return { ok: true, adapter: { vendor: "nvidia", architecture: "pascal" }, software: false, pageErrors: [], result: { r: { ...LA(), size: o.args.size, n: 1515 }, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes TWO harness calls with the registered arguments and the hardware arguments; exits 0, prints the report then SWEEP_JSON, writes --out as the same object", (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 2 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args, { size: 64, frames: 6, stamped: 6, advance: 1.5, ring: 2, axes: [1] })) && /^SWEEP_JSON /.test(a.o.out.at(-1)) && eq(JSON.parse(a.o.out.at(-1).slice(11)), JSON.parse(a.o.file[1])));
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    ok("a launch that is skipped or fails ends the run with exit 3, naming the launch", await endsAt3(async () => ({ skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/) && await endsAt3(async () => ({ ok: false, error: "boom" }), /the sweep did not run: launch 1: boom/));
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 5 are skipped");
    else {
        const rc = run(["--size", "32", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^SWEEP_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, two launches) exits 0 with a SWEEP_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches every one of the 20 settings read six stamped frames with no null, and every grid setting has a finite picture change", jc.launches.every((x) => SW.sweepSettings().every((s) => x.settings[s.id] && x.settings[s.id].spans === 6 && x.settings[s.id].nulls === 0 && (s.kind !== "grid" || Number.isFinite(x.settings[s.id].change)))));
    }
}

// ============================================================================================================================================
sec("5. THE REGISTERED EXPERIMENT (size 256; two launches of the ladder and the grid; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runSweepFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runSweepFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran two pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 2, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, all 20 settings in both launches", r.size === 256 && r.n === 1515 && r.launches.every((x) => SW.sweepSettings().every((s) => x.settings[s.id])));
    ok("no page error", r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 45 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of SW.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", SW.forecastRows(r).every((x) => (r.software && /^K[3-7]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast K8: ${secs <= 600 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 600 s (the section 6 line is the last the gate prints before its verdict)`);
    ok("K8 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flySweep.mjs", "brain/flySweepTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
