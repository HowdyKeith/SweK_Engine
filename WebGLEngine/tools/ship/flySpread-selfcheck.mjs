// WebGLEngine/tools/ship/flySpread-selfcheck.mjs -- THE GATE OF brain/flySpreadTiming.mjs and tools/ship/flySpread.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 36, committed at cd01a2cd7
// before either existed).
//
//   node tools/ship/flySpread-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); runLaunch against a fake handle; spreadOf; the forecasts S1 to S5 at their edges; the report; the command's four launches through a
// scripted page runner (their order, their arguments, a launch failing, the adapter changing); and, where a browser with WebGPU exists, a small real run (counts only) and THE REGISTERED EXPERIMENT, printed.
// S6 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 1 --warmup 1 --lone 1
// --frames 2 with every number masked: the four launches ran in order P, L, P, L and S1 held. The report's first line printed the REGISTERED rounds and steps rather than the run's; fixed before the gate.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 17 one-spot mutants (flySpreadTiming P1-P13, flySpread X1-X4), each gate run stopped where section 5 begins: 16 red by name -- P1 1, P3 1, P4 1, P5 1,
// P6 6, P7 2, P8 1, P9 2, P10 1, P11 1, P12 1, P13 3, X1 3, X2 1, X3 2, X4 1 -- and ONE GREEN, a finding, fixed and re-run: P2 (the lone cost read off the pipelined medians). The fake handle's lone and pipelined
// steps cost the same, so the two costs could not differ. A handle whose lone frames cost 10 ms a body more now proves the lone cost is the lone medians'. Re-run: red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flySpread.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flySpread.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const SP = await import("../../brain/flySpreadTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flySpread-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 36's configuration: size 256, 2 rounds of 2 warm-up, 10 pipelined and 2 lone steps per N, 2m's flight of 6, a ring of 2; the pages P (1, 1024) and L (1, 16, 128, 1024), launched P, L, P, L",
    eq(SP.SPREAD_REGISTERED, { size: 256, rounds: 2, reps: 10, warmup: 2, lone: 2, frames: 6, advance: 1.5, ring: 2, pages: { P: [1, 1024], L: [1, 16, 128, 1024] }, launches: ["P", "L", "P", "L"] }) && [SP.SPREAD_REGISTERED, SP.SPREAD_REGISTERED.pages, SP.SPREAD_REGISTERED.pages.P, SP.SPREAD_REGISTERED.pages.L, SP.SPREAD_REGISTERED.launches].every(Object.isFrozen));
ok("the thresholds (S2 span 1.0; S3 0.5; S4 0.45 to 2.25, the two earlier readings; S5 0.5) and the claim 1 call, 2 buffers; L is 2p's ladder, P its two ends", eq(SP.SPREAD_THRESHOLDS, { span: 1.0, pageGap: 0.5, lo: 0.45, hi: 2.25, lone: 0.5 }) && eq(SP.SPREAD_CLAIM, { calls: 1, cbs: 2 }) && eq(SP.SPREAD_REGISTERED.pages.L, MT.MANY_REGISTERED.ladder) && eq(SP.SPREAD_REGISTERED.pages.P, [MT.MANY_REGISTERED.ladder[0], MT.MANY_REGISTERED.ladder.at(-1)]));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1, lone 0", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, lone: 2, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/], [{ "--lone": "0" }, /--lone 0/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("spreadArgs: the page's ladder, the registered rounds, advance and ring, the rest handed through; a page not registered refused by name", eq(X.spreadArgs({ page: "L", size: 1, reps: 2, warmup: 3, frames: 4, lone: 5, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, lone: 5, rounds: 2, ladder: [1, 16, 128, 1024], advance: 1.5, ring: 2, axes: [9] }) && eq(X.spreadArgs({ page: "P", axes: [] }).ladder, [1, 1024]) && throwsWith(() => X.spreadArgs({ page: "Q" }), /page Q -- one of P, L/));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flySpreadTiming.mjs")', 'import("/brain/flyManyTiming.mjs")', "MT.stillBalls(Math.max(...a.ladder) - 1, { eye: [...flight[0].eye] })", "flights[N] = MT.manyFlight(flight, N, stills); fields[N] = MF.buildMovingFields(dev, flights[N][0].scene, 6); }",
        "MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: a.ladder, fields, flights,", "frameViews: GD.frameViews", "counts: () => ({ calls: submitted, cbs: buffers })", "SP.runLaunch(h, { rounds: a.rounds, reps: a.reps, warmup: a.warmup, lone: a.lone })", "atlas.destroy();", "fields[k].destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): one field per N of the launch's ladder at ONE level (no coarse), 2p's still balls, the atlas, the engine's frameViews, the device's own counter, runLaunch, everything destroyed; no hearing, no picture", needs.every((x) => S.includes(x)) && !S.includes("channelYield") && !S.includes("coarse") && !S.includes("raw("), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.SPREAD_SPEC, p = parseArgs(["--lon", "2"], sp);
    ok("SPREAD_SPEC: exactly the options --frames --lone --out --reps --size --warmup and the flags --hardware and --json, frozen; a misspelt option refused", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--lone", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && p.errors.some((e) => /unknown option --lon -- did you mean --lone\?/.test(e)));
}

// ============================================================================================================================================
sec("2. runLaunch AND spreadOf");
const fakeHandle = ({ ladder = [1, 4], F = 3, msOf = () => 1 } = {}) => {
    const log = []; let t = 0, s = 0;
    return { log, ladder, F, now() { return t; }, async submit(N, k) { log.push("S" + N + ":" + k); t += msOf(N, log.length); return { s: s++, k, N }; }, async collect(tk) { log.push("C" + tk.k); return [tk.k]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; },
        async raw() { throw new Error("runLaunch drew a picture"); }, async count(N) { log.push("N" + N); return { ...SP.SPREAD_CLAIM }; } };
};
{
    const h = fakeHandle({ msOf: (N) => (N === 1 ? 1 : 3) }), r = await SP.runLaunch(h, { rounds: 2, reps: 2, warmup: 1, lone: 1 });
    ok("runLaunch: every N counted, then ROUNDS of the ladder ascending, a pipelined block then the lone steps at each N; no picture drawn", h.log.slice(0, 2).join() === "N1,N4" && h.log.slice(2, 2 + 9).join() === "S1:0,S1:1,C0,S1:2,C1,F2,S1:0,C0,S4:0" && eq(h.log.filter((x) => x[0] === "S").map((x) => x.slice(1, x.indexOf(":"))).filter((x, i, a) => i === 0 || x !== a[i - 1]), ["1", "4", "1", "4"]));
    ok("per N: the pipelined steps pooled (4) and the lone (2), a median per round; THE COST is the top N's median less N 1's, pipelined (2) and lone (2)", r.ladder.every((N) => r.pipe[N].n === 4 && r.alone[N].n === 2 && r.perRound[N].length === 2) && r.cost.pipe === 2 && r.cost.lone === 2 && eq(r.counted, { 1: SP.SPREAD_CLAIM, 4: SP.SPREAD_CLAIM }));
    // ADDED AFTER THE SWEEP (P2, the lone cost read off the PIPELINED medians, was green: this fake's lone and pipelined steps cost the same, so the two costs could not differ). A handle whose collect of the
    // frame it has just submitted -- a lone step -- costs 10 ms a body more: lone 1 at 11 ms, lone 4 at 43, pipelined 1 and 3.
    { const hb = fakeHandle({ msOf: (N) => (N === 1 ? 1 : 3) }); let last = null; const sub = hb.submit, col = hb.collect; let extra = 0;
      const hl = { ...hb, now: () => hb.now() + extra, async submit(N, k) { last = await sub(N, k); return last; }, async collect(tk) { if (tk === last) extra += 10 * tk.N; return col(tk); } };
      const rl = await SP.runLaunch(hl, { rounds: 1, reps: 2, warmup: 1, lone: 2 });
      ok("the lone cost is read off the LONE medians: a handle whose lone frames cost 10 ms a body more reads lone 43 - 11 = 32, pipelined 3 - 1 = 2", rl.cost.lone === 32 && rl.cost.pipe === 2 && rl.alone[4].median === 43 && rl.alone[1].median === 11, JSON.stringify(rl.cost)); }
    const r3 = await SP.runLaunch(fakeHandle({ ladder: [1, 2, 8], msOf: (N) => ({ 1: 1, 2: 5, 8: 2.5 }[N]) }), { rounds: 1, reps: 1, warmup: 0, lone: 1 });
    ok("the cost is read off the TOP rung and N 1, not the dearest rung (ladder 1, 2, 8 at 1, 5, 2.5 ms: 1.5)", r3.cost.pipe === 1.5);
    ok("refusals by name: rounds 0, reps 0, warmup -1, lone 0; a ladder not starting at 1, not rising, or of one rung", await rejectsWith(() => SP.runLaunch(fakeHandle(), { rounds: 0 }), /rounds 0/) && await rejectsWith(() => SP.runLaunch(fakeHandle(), { reps: 0 }), /reps 0/) && await rejectsWith(() => SP.runLaunch(fakeHandle(), { warmup: -1 }), /warmup -1/) && await rejectsWith(() => SP.runLaunch(fakeHandle(), { lone: 0 }), /lone 0/) &&
        await rejectsWith(() => SP.runLaunch(fakeHandle({ ladder: [2, 4] })), /must start at 1 and rise/) && await rejectsWith(() => SP.runLaunch(fakeHandle({ ladder: [1, 4, 4] })), /must start at 1 and rise/) && await rejectsWith(() => SP.runLaunch(fakeHandle({ ladder: [1] })), /must start at 1 and rise/));
    const L4 = [["P", 0.5, 0.1], ["L", 1.5, 0.2], ["P", 0.7, 0.3], ["L", 2.1, 0.4]].map(([page, pipe, lone]) => ({ page, cost: { pipe, lone } })), s = SP.spreadOf(L4);
    ok("spreadOf: the costs in launch order, the span (2.1 - 0.5), the median (mean of the middle two, 1.1), the mean per page (P 0.6, L 1.8), the lone costs", eq(s.pipe, [0.5, 1.5, 0.7, 2.1]) && Math.abs(s.span - 1.6) < 1e-12 && Math.abs(s.median - 1.1) < 1e-12 && Math.abs(s.meanOf.P - 0.6) < 1e-12 && Math.abs(s.meanOf.L - 1.8) < 1e-12 && eq(s.lone, [0.1, 0.2, 0.3, 0.4]) && throwsWith(() => SP.spreadOf([]), /no launches/));
    ok("spreadOf: an odd count's median is the middle one", SP.spreadOf(L4.slice(0, 3)).median === 0.7);
}

// ============================================================================================================================================
sec("3. THE FORECASTS AND THE REPORT");
const S_ = (median) => ({ n: 20, median, p90: median * 1.2, min: median / 2, max: median * 3 });
const launch = (page, top, one = 1.0, loneTop = 4.0, loneOne = 3.8) => { const ladder = SP.SPREAD_REGISTERED.pages[page], pipe = {}, alone = {}, counted = {}, perRound = {}; for (const N of ladder) { pipe[N] = S_(N === 1 ? one : N === ladder.at(-1) ? top : one + 0.1); alone[N] = S_(N === 1 ? loneOne : N === ladder.at(-1) ? loneTop : loneOne); counted[N] = { calls: 1, cbs: 2 }; perRound[N] = [1, 1]; }
    return { page, ladder: [...ladder], rounds: 2, reps: 10, warmup: 2, lone: 2, counted, pipe, alone, perRound, cost: { pipe: top - one, lone: loneTop - loneOne } }; };
const mkR = (tops = [1.5, 2.4, 1.6, 2.8], o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches: ["P", "L", "P", "L"].map((p, i) => launch(p, tops[i])), ...o });
const row = (r, id) => SP.forecastRows(r).find((x) => x.id === id);
{
    ok("five rows S1 to S5, all held at the point estimates (costs 0.5, 1.4, 0.6, 1.8); on software (or no flag) S2 to S5 NOT READ", eq(SP.forecastRows(mkR()).map((x) => x.id), ["S1", "S2", "S3", "S4", "S5"]) && SP.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => SP.forecastRows(mkR(undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "S2,S3,S4,S5"));
    ok("S1: a launch missing, the launches out of order, a page with another ladder, or one N counting 1/3 each miss", row(mkR(undefined, { launches: mkR().launches.slice(0, 3) }), "S1").held === false && row(mkR(undefined, { launches: [mkR().launches[1], mkR().launches[0], ...mkR().launches.slice(2)] }), "S1").held === false &&
        row(mkR(undefined, { launches: mkR().launches.map((x, i) => (i === 0 ? { ...x, ladder: [1, 128] } : x)) }), "S1").held === false && row(mkR(undefined, { launches: mkR().launches.map((x, i) => (i === 3 ? { ...x, counted: { ...x.counted, 16: { calls: 1, cbs: 3 } } } : x)) }), "S1").held === false);
    const atc = (costs) => ({ ...mkR(), launches: mkR().launches.map((x, i) => ({ ...x, cost: { ...x.cost, pipe: costs[i] } })) });
    ok("S2 at its edge: a span of exactly 1.0 misses (more than), a double above holds", row(atc([0.5, 1.5, 0.5, 1.5]), "S2").held === false && row(atc([0.5, nextUp(1.5), 0.5, 1.5]), "S2").held === true);
    ok("S3 at its edge: L's mean exactly 0.5 above P's holds, a double below misses", row(atc([0.5, 1.0, 0.5, 1.0]), "S3").held === true && row(atc([0.5, nextDown(1.0), 0.5, nextDown(1.0)]), "S3").held === false);
    ok("S4 at its edges: a median of 0.45 and of 2.25 hold; a double outside either misses", row(atc([0.45, 0.45, 0.45, 0.45]), "S4").held === true && row(atc([2.25, 2.25, 2.25, 2.25]), "S4").held === true && row(atc([0.45, 0.45, 0.45, 0.45].map(nextDown)), "S4").held === false && row(atc([2.25, 2.25, 2.25, 2.25].map(nextUp)), "S4").held === false);
    const lr = (tops) => ({ ...mkR(), launches: mkR().launches.map((x, i) => ({ ...x, cost: { ...x.cost, lone: tops[i] } })) });
    ok("S5 at its edge: every lone cost at 0.5 holds; one a double above misses; one negative holds", row(lr([0.5, 0.5, 0.5, 0.5]), "S5").held === true && row(lr([0.5, nextUp(0.5), 0.1, 0.1]), "S5").held === false && row(lr([-0.3, 0.1, 0.1, 0.1]), "S5").held === true);
    const L = SP.formatReport(mkR());
    ok("the report: `----` lines; the adapter, the four launches and the run's own rounds and steps; a line per launch with every N's medians and its cost; the spread; the five forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /4 launches \(P, L, P, L\), each a fresh page: 2 rounds of every N ascending, 2 warm-up and 10 pipelined steps, then 2 lone/.test(L[0]) && /^  ----  launch 2 \(L, N 1, 16, 128, 1024\): pipelined medians 1 1.00, 16 1.10, 128 1.10, 1024 2.40; lone .*THE COST 1.40 pipelined, 0.20 lone$/.test(L[2]) &&
        /the spread: pipelined costs 0.50, 1.40, 0.60, 1.80 ms \(span 1.30, median 1.00\); mean per page P 0.55, L 1.60/.test(L[5]) && eq(L.slice(-5).map((l) => (l.match(/FORECAST (S\d)/) || [])[1]), ["S1", "S2", "S3", "S4", "S5"]));
    const L2 = SP.formatReport(mkR(undefined, { launches: mkR().launches.map((x) => ({ ...x, rounds: 1, reps: 3, warmup: 1, lone: 1 })) }));
    ok("the report's first line reads the run's own rounds and steps, not the registered ones (the smoke run's finding)", /1 rounds of every N ascending, 1 warm-up and 3 pipelined steps, then 1 lone/.test(L2[0]));
}

// ============================================================================================================================================
sec("4. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const page = (o) => { const p = o.args.ladder.length === 2 ? "P" : "L", x = launch(p, 2); delete x.page; return { ...x, size: o.args.size, n: 1515 }; };
    const good = (seen, adapter = () => ({ vendor: "nvidia", architecture: "pascal" }), software = () => false) => async (o) => { seen.push(o); return { ok: true, adapter: adapter(seen.length), software: software(seen.length), pageErrors: [], result: { r: page(o), errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes FOUR harness calls in order P, L, P, L (ladders 1, 1024 then 1, 16, 128, 1024), each the same script, axes and hardware arguments; exits 0, prints the report then SPREAD_JSON, writes --out as the same object",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 4 && eq(seen.map((s) => s.args.ladder), [[1, 1024], [1, 16, 128, 1024], [1, 1024], [1, 16, 128, 1024]]) && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args.axes, [1]) && s.args.size === 64 && s.args.rounds === 2) &&
        /^SPREAD_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(12)), JSON.parse(a.o.file[1])) && eq(JSON.parse(a.o.file[1]).launches.map((x) => x.page), ["P", "L", "P", "L"]) && JSON.parse(a.o.file[1]).software === false);
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    const nth = (k, bad) => { const g = good([]); let i = 0; return async (o) => (++i === k ? bad : g(o)); };
    ok("a launch that is skipped, fails, or reports device errors ends the run with exit 3, naming the launch; an adapter that changes between launches does too",
        await endsAt3(nth(1, { skipped: true, reason: "none" }), /no WebGPU page here: launch 1 \(P\): none/) && await endsAt3(nth(3, { ok: false, error: "boom" }), /the spread run did not run: launch 3 \(P\): boom/) && await endsAt3(nth(2, { ok: true, result: { r: {}, errs: ["lost"] } }), /launch 2 \(L\): the device reported errors: lost/) &&
        await endsAt3(good([], (k) => ({ vendor: "nvidia", architecture: k === 4 ? "ampere" : "pascal" })), /launch 4 \(L\): the adapter changed between launches/) && await endsAt3(good([], () => ({ vendor: "nvidia", architecture: "pascal" }), (k) => k === 2), /launch 2 \(L\): the adapter changed/));
    ok("exit 2 on a bad option; exit 1 on a failed --out write after the SPREAD_JSON line", (await X.main(["--frames", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^SPREAD_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 5 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "1", "--warmup", "1", "--lone", "1", "--frames", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^SPREAD_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, a flight of 2) exits 0 with a SPREAD_JSON line, four launches P, L, P, L, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && eq(jc.launches.map((x) => x.page), ["P", "L", "P", "L"]), rc.stderr.slice(0, 200));
        if (jc) ok("in every launch THE DEVICE'S OWN QUEUE counted 1 call and 2 buffers at every N, and every cost is finite", jc.launches.every((x) => x.ladder.every((N) => eq(x.counted[N], SP.SPREAD_CLAIM)) && Number.isFinite(x.cost.pipe) && Number.isFinite(x.cost.lone)));
    }
}

// ============================================================================================================================================
sec("5. THE REGISTERED EXPERIMENT (size 256; four launches P, L, P, L; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runSpreadFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runSpreadFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran four pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 4, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 rounds, every N 20 pipelined and 4 lone steps", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.rounds === 2 && x.ladder.every((N) => x.pipe[N].n === 20 && x.alone[N].n === 4)));
    ok("every summary finite, min <= median <= p90 <= max; no page error", r.launches.every((x) => x.ladder.every((N) => [x.pipe[N], x.alone[N]].every((t) => [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max))) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 36 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of SP.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", SP.forecastRows(r).every((x) => (r.software && /^S[2-5]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast S6: ${secs <= 300 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 300 s (the section 6 line is the last the gate prints before its verdict)`);
    ok("S6 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flySpread.mjs", "brain/flySpreadTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
