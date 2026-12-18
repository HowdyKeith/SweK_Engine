// WebGLEngine/tools/ship/flyPair-selfcheck.mjs -- THE GATE OF brain/flyPairTiming.mjs and tools/ship/flyPair.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 37, committed at 32b938b3a before
// either existed).
//
//   node tools/ship/flyPair-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants, the options and the page's script (as text); roundOrder, the interval (worked by hand) and pairStats; runPairLaunch against a fake handle (whose ways cost apart, and whose
// costs depend on the order); the forecasts Z1 to Z6 at their edges; the report; the command's launches through a scripted page runner; and, where a browser with WebGPU exists, a small real run (counts and
// levels only) and THE REGISTERED EXPERIMENT, printed. Z7 is this gate's own clock.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read (first run with `| grep -v '  ----  '`). Before that I ran the command once at --size 32 --reps 1 --warmup 1 --frames 2
// --launches 2 with every number masked: both launches ran, every way's levels as in 35 (F1 [1059], F2 [26, 1033]); Z1 read MISSED there because two launches are not the registered eight.
// The first blind run of this gate read 4 red, every one a fixture of mine: a mean of eight copies of 0.4 (or 0.7, 0.95, 0.5, 1.4) is not exact in binary, so the edge rows stood off their edges. Moved to
// two equal launches or 0.75; the second blind run read 35 of 35. Its `----` lines, and the first run's, were not read before section 37.1.
//
// SABOTAGE LOG (2026-12-14, before the registered read). 17 one-spot mutants (flyPairTiming Q1-Q14, flyPair X1-X3), each gate run stopped where section 5 begins: 15 red by name -- Q1 2, Q2 2, Q3 1, Q4 3,
// Q5 3, Q6 4, Q8 1, Q9 1, Q11 1, Q12 2, Q13 1, Q14 1, X1 4, X2 1, X3 2 -- and TWO GREEN, a finding, fixed and re-run: Q7 (Z2 read as lo >= 0) and Q10 (Z5 read as sd <= 0.5). The edge rows stood a hair either
// side of each edge, never on it. Two exact-edge rows now (an interval of exactly 0 to 0; five gains whose standard deviation is exactly 0.5). Re-run: both red.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyPair.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const X = await import("./flyPair.mjs");
const MT = await import("../../brain/flyManyTiming.mjs");
const PT = await import("../../brain/flyPairTiming.mjs");
const LT = await import("../../brain/flyLodTiming.mjs");
const V = await import("../../brain/flyEngineView.mjs");
const MF = await import("../../brain/flyMovingField.mjs");
const H = await import("./webgpuHarness.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyPair-selfcheck.mjs"), secRows = []; let secName = "(setup)";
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
ok("register 37's configuration: size 256, 1024 bodies, 8 launches of 2 rounds, 2 warm-up and 10 pipelined steps a block, 2m's flight of 6, a ring of 2, 35's coarse level (subdiv 2 below r / d 0.05)",
    eq(PT.PAIR_REGISTERED, { size: 256, bodies: 1024, launches: 8, rounds: 2, reps: 10, warmup: 2, frames: 6, advance: 1.5, ring: 2, coarse: { subdiv: 2, threshold: 0.05 } }) && Object.isFrozen(PT.PAIR_REGISTERED) && eq(PT.PAIR_REGISTERED.coarse, LT.LOD_REGISTERED.coarse));
ok("the ways and fields are 35's (B, F1, F2); the thresholds (Z1 a tenth; Z3 0.4; Z4 +0.2; Z5 0.5; Z6 0.5 to 1.4); the claim 1/2", eq(PT.PAIR_WAYS, LT.LOD_WAYS) && eq(PT.PAIR_FIELDS, LT.LOD_FIELDS) && eq(PT.PAIR_THRESHOLDS, { fineShare: 0.1, gainMin: 0.4, overCost: 0.2, sdMax: 0.5, costLo: 0.5, costHi: 1.4 }) && eq(PT.PAIR_CLAIM, { calls: 1, cbs: 2 }));
ok("T975: 30 entries; df 1 12.706, df 7 2.365 (the registered eight launches), df 30 2.042; falling", PT.T975.length === 30 && PT.T975[0] === 12.706 && PT.T975[6] === 2.365 && PT.T975[29] === 2.042 && PT.T975.every((t, i) => i === 0 || t < PT.T975[i - 1]) && Object.isFrozen(PT.T975));
{
    const R = (v, f) => X.readOptions(v, new Set(f || []));
    ok("no options: the registered configuration; refusals by name: size 7, reps 0, frames 1, launches 1 and 32", eq(R({}).opts, { size: 256, reps: 10, warmup: 2, frames: 6, launches: 8, hardware: false, json: false, out: null }) && [[{ "--size": "7" }, /--size 7/], [{ "--reps": "0" }, /--reps 0/], [{ "--frames": "1" }, /--frames 1/], [{ "--launches": "1" }, /--launches 1/], [{ "--launches": "32" }, /--launches 32/]].every(([v, re]) => R(v).ok === false && re.test(R(v).message)));
    ok("pairArgs: the registered rounds, bodies, advance and ring, the rest handed through", eq(X.pairArgs({ size: 1, reps: 2, warmup: 3, frames: 4, axes: [9] }), { size: 1, reps: 2, warmup: 3, frames: 4, rounds: 2, bodies: 1024, advance: 1.5, ring: 2, axes: [9] }));
    const S = X.PAGE_SCRIPT, needs = ['import("/brain/flyPairTiming.mjs")', "MT.stillBalls(a.bodies - 1, { eye: [...flight[0].eye] })", "flights[w] = MT.manyFlight(flight, d.bodies, stills); fields[w] = MF.buildMovingFields(dev, flights[w][0].scene, 6, { coarse: d.coarse });",
        "MT.makeManyHandle({ gpu: dev.gpu, device: dev, ladder: [...PT.PAIR_WAYS], fields, flights,", "frameViews: GD.frameViews", "counts: () => ({ calls: submitted, cbs: buffers })", 'PT.runPairLaunch(h, { levels: (w) => LT.fleetLevels(fields[w].scenes, "ball"), rounds: a.rounds, reps: a.reps, warmup: a.warmup })', "atlas.destroy();", "fields[k].destroy()", "dev.destroy()"];
    ok("the page's script (as TEXT): 35's three fields with their levels from 2p's still balls, the atlas, the engine's frameViews, the device's own counter, runPairLaunch with the ball fleet's levels, everything destroyed; no hearing, no picture", needs.every((x) => S.includes(x)) && !S.includes("channelYield") && !S.includes("raw("), needs.filter((x) => !S.includes(x)).join(" | "));
    const { parseArgs } = await import("./cliArgs.mjs"), sp = X.PAIR_SPEC, p = parseArgs(["--launch", "2"], sp);
    ok("PAIR_SPEC: exactly the options --frames --launches --out --reps --size --warmup and the flags --hardware and --json, frozen; a misspelt option refused", Object.isFrozen(sp) && eq(Object.keys(sp.values).sort(), ["--frames", "--launches", "--out", "--reps", "--size", "--warmup"]) && eq([...sp.flags].sort(), ["--hardware", "--json"]) && p.errors.some((e) => /unknown option --launch -- did you mean --launches\?/.test(e)));
}

// ============================================================================================================================================
sec("2. roundOrder, interval, pairStats AND runPairLaunch");
{
    ok("roundOrder: B first always; F1, F2 in rounds 0, 2, ...; F2, F1 in rounds 1, 3, ...", eq(PT.roundOrder(0), ["B", "F1", "F2"]) && eq(PT.roundOrder(1), ["B", "F2", "F1"]) && eq(PT.roundOrder(2), ["B", "F1", "F2"]) && eq(PT.roundOrder(5), ["B", "F2", "F1"]));
    const iv = PT.interval([1, 2, 3, 4]);
    ok("interval, worked by hand: [1, 2, 3, 4] -> mean 2.5, sd sqrt(5/3) = 1.2910, se 0.6455, t(0.975, 3) 3.182, 95 percent 0.446 to 4.554", iv.n === 4 && iv.mean === 2.5 && Math.abs(iv.sd - Math.sqrt(5 / 3)) < 1e-12 && Math.abs(iv.se - Math.sqrt(5 / 3) / 2) < 1e-12 && iv.t === 3.182 && Math.abs(iv.lo - (2.5 - 3.182 * Math.sqrt(5 / 3) / 2)) < 1e-12 && Math.abs(iv.hi - (2.5 + 3.182 * Math.sqrt(5 / 3) / 2)) < 1e-12);
    ok("interval: eight equal values (0.75, exact in binary) give sd 0 and an interval of one point; refusals by name: one value, a NaN, 32 values", (() => { const e = PT.interval(Array(8).fill(0.75)); return e.sd === 0 && e.lo === 0.75 && e.hi === 0.75 && e.t === 2.365; })() && throwsWith(() => PT.interval([1]), /at least two finite values/) && throwsWith(() => PT.interval([1, NaN]), /at least two finite values/) && throwsWith(() => PT.interval(Array(32).fill(1)), /32 values -- the t table runs to 31/));
    const ps = PT.pairStats([{ gain: 1, cost: 2 }, { gain: 3, cost: 2 }]);
    ok("pairStats: the gains and costs in launch order and an interval of each; fewer than two launches refused", eq(ps.gains, [1, 3]) && eq(ps.costs, [2, 2]) && ps.gain.mean === 2 && ps.cost.sd === 0 && throwsWith(() => PT.pairStats([{ gain: 1, cost: 1 }]), /at least two launches/));
}
const fakeHandle = ({ ladder = ["B", "F1", "F2"], F = 3, msOf = () => 1 } = {}) => {
    const log = []; let t = 0, s = 0, prevWay = null;
    return { log, ladder, F, now() { return t; }, async submit(w, k) { log.push("S" + w + ":" + k); t += msOf(w, prevWay); prevWay = w; return { s: s++, k, w }; }, async collect(tk) { log.push("C" + tk.k); return [tk.k]; }, async flush(tk) { log.push("F" + (tk ? tk.k : "-")); return null; },
        async raw() { throw new Error("runPairLaunch drew a picture"); }, async count(w) { log.push("N" + w); return { ...PT.PAIR_CLAIM }; } };
};
{
    const lev = (log) => async (w) => { log.push("L" + w); return w === "F2" ? [1, 9] : [10]; };
    const h = fakeHandle({ msOf: (w) => ({ B: 1, F1: 4, F2: 2.5 }[w]) }), r = await PT.runPairLaunch(h, { levels: lev(h.log), rounds: 2, reps: 2, warmup: 1 });
    const blocks = h.log.filter((x) => x[0] === "S").map((x) => x.slice(1, x.indexOf(":"))).filter((x, i, a) => i === 0 || x !== a[i - 1]);
    ok("runPairLaunch: every way counted and its levels read straight after its frame; then round 1 B, F1, F2 and round 2 B, F2, F1, each a pipelined block; no lone step, no picture", h.log.slice(0, 6).join() === "NB,LB,NF1,LF1,NF2,LF2" && eq(blocks, ["B", "F1", "F2", "B", "F2", "F1"]) && eq(r.order, [["B", "F1", "F2"], ["B", "F2", "F1"]]) && h.log.filter((x) => x[0] === "F").length === 6);
    ok("per way: 4 pooled steps, 2 round medians; THE GAIN median(F1) - median(F2) = 1.5, THE COST median(F1) - median(B) = 3; counts and levels as read", PT.PAIR_WAYS.every((w) => r.pipe[w].n === 4 && r.perRound[w].length === 2) && r.gain === 1.5 && r.cost === 3 && eq(r.levels, { B: [10], F1: [10], F2: [1, 9] }) && eq(r.counted.F1, PT.PAIR_CLAIM));
    // a way that costs more when it follows F1 (a card still busy): swapping the order every round puts F2 after F1 in one round and before it in the other, so the slow steps land on both
    const hs = fakeHandle({ msOf: (w, prev) => ({ B: 1, F1: 4, F2: 2 }[w]) + (prev === "F1" && w !== "F1" ? 2 : 0) }), rs = await PT.runPairLaunch(hs, { levels: async () => [1], rounds: 2, reps: 3, warmup: 1 });
    ok("a cost carried over from the way before (2 ms on a step straight after F1) lands on the WARM-UPS -- F2's first step in round 1, B's first in round 2 -- so F2's round medians stay 2, 2 and the gain reads 4 - 2 = 2", eq(rs.perRound.F2, [2, 2]) && rs.gain === 2 && rs.pipe.B.median === 1);
    ok("refusals by name: rounds 0, reps 0, warmup -1, no levels, a ladder not B, F1, F2", await rejectsWith(() => PT.runPairLaunch(fakeHandle(), { levels: async () => [1], rounds: 0 }), /rounds 0/) && await rejectsWith(() => PT.runPairLaunch(fakeHandle(), { levels: async () => [1], reps: 0 }), /reps 0/) && await rejectsWith(() => PT.runPairLaunch(fakeHandle(), { levels: async () => [1], warmup: -1 }), /warmup -1/) &&
        await rejectsWith(() => PT.runPairLaunch(fakeHandle(), {}), /levels\(way\)/) && await rejectsWith(() => PT.runPairLaunch(fakeHandle({ ladder: ["B", "F2", "F1"] }), { levels: async () => [1] }), /ladder must be B, F1, F2/) && await rejectsWith(() => PT.runPairLaunch(fakeHandle({ ladder: ["B", "F1"] }), { levels: async () => [1] }), /ladder must be B, F1, F2/));
}

// ============================================================================================================================================
sec("3. THE FORECASTS AND THE REPORT");
const S_ = (median) => ({ n: 20, median, p90: median * 1.2, min: median / 2, max: median * 3 });
const launch = (gain, cost, o = {}) => ({ rounds: 2, reps: 10, warmup: 2, counted: { B: { calls: 1, cbs: 2 }, F1: { calls: 1, cbs: 2 }, F2: { calls: 1, cbs: 2 } }, levels: { B: [2], F1: [1059], F2: [26, 1033] }, order: [PT.roundOrder(0), PT.roundOrder(1)],
    pipe: { B: S_(1.2), F1: S_(1.2 + cost), F2: S_(1.2 + cost - gain) }, perRound: { B: [1.2, 1.2], F1: [2, 2], F2: [1.5, 1.5] }, gain, cost, ...o });
const GAINS = [0.2, 0.4, 0.6, 0.8, 1.0, 0.6, 0.4, 0.8];
const mkR = (gains = GAINS, costs = Array(8).fill(0.9), o = {}) => ({ adapter: "nvidia pascal", software: false, size: 256, launches: gains.map((g, i) => launch(g, costs[i])), ...o });
const row = (r, id) => PT.forecastRows(r).find((x) => x.id === id);
{
    const g = PT.interval(GAINS);
    ok("six rows Z1 to Z6, all held at the point estimates (gains mean 0.6, sd " + g.sd.toFixed(3) + "; costs 0.9); on software (or no flag) Z2 to Z6 NOT READ", eq(PT.forecastRows(mkR()).map((x) => x.id), ["Z1", "Z2", "Z3", "Z4", "Z5", "Z6"]) && PT.forecastRows(mkR()).every((x) => x.held === true) && [true, undefined].every((sw) => PT.forecastRows(mkR(undefined, undefined, { software: sw })).filter((x) => x.held === null).map((x) => x.id).join() === "Z2,Z3,Z4,Z5,Z6"));
    const one = (o) => mkR(undefined, undefined, { launches: mkR().launches.map((x, i) => (i === 5 ? { ...x, ...o } : x)) });
    ok("Z1: seven launches miss; one way at 1/3 misses; one launch whose F2 instances differ from F1's, or whose fine share is over a tenth, or with one level, misses", row(mkR(GAINS.slice(0, 7)), "Z1").held === false && row(one({ counted: { ...launch(0, 0).counted, F2: { calls: 1, cbs: 3 } } }), "Z1").held === false &&
        row(one({ levels: { B: [2], F1: [1059], F2: [26, 1034] } }), "Z1").held === false && row(one({ levels: { B: [2], F1: [100], F2: [11, 89] } }), "Z1").held === false && row(one({ levels: { B: [2], F1: [100], F2: [10, 90] } }), "Z1").held === true && row(one({ levels: { B: [2], F1: [1059], F2: [1059] } }), "Z1").held === false);
    const edgeZ2 = (lo) => { const base = [-1, 1, -1, 1, -1, 1, -1, 1], s = PT.interval(base), m = lo + s.t * s.se; return base.map((x) => x + m); };
    ok("Z2 at its edge: an interval whose low end is a hair above zero holds, a hair below misses", row(mkR(edgeZ2(1e-9)), "Z2").held === true && row(mkR(edgeZ2(-1e-9)), "Z2").held === false);
    // (the edge rows use TWO equal launches: their mean is exact, where eight copies of 0.4 do not sum to an exact 3.2 -- the first blind run found that, four rows red, before any read)
    // ADDED AFTER THE SWEEP (Q7, Z2 read as >= 0, and Q10, Z5 read as <= 0.5, were both green: the edge rows stood a hair either side of each edge and never ON it). Exact edges: two launches of gain 0 give
    // an interval of exactly 0 to 0; five gains 0.25, 0.25, 0.75, 1.25, 1.25 have mean 0.75 and a standard deviation of exactly 0.5 (all dyadic).
    ok("Z2 ON its edge: an interval of exactly 0 to 0 misses (the interval must lie ABOVE zero)", PT.interval([0, 0]).lo === 0 && row(mkR([0, 0]), "Z2").held === false);
    ok("Z5 ON its edge: a standard deviation of exactly 0.5 misses (it must be UNDER 0.5)", PT.interval([0.25, 0.25, 0.75, 1.25, 1.25]).sd === 0.5 && row(mkR([0.25, 0.25, 0.75, 1.25, 1.25]), "Z5").held === false);
    ok("Z3 at its edge: a mean gain of exactly 0.4 holds, a double below misses", row(mkR([0.4, 0.4]), "Z3").held === true && row(mkR([0.4, 0.4].map(nextDown)), "Z3").held === false);
    ok("Z4 at its edge: mean gain 0.95 with mean cost 0.75 holds (exactly +0.2), a gain a double above misses", row(mkR([0.95, 0.95], [0.75, 0.75]), "Z4").held === true && row(mkR([0.95, 0.95].map(nextUp), [0.75, 0.75]), "Z4").held === false);
    const sdOf = (sd) => [-1, 1, -1, 1, -1, 1, -1, 1].map((x) => 0.6 + x * sd * Math.sqrt(7 / 8));
    ok("Z5 near its edge: a standard deviation of 0.499 holds, 0.501 misses", Math.abs(PT.interval(sdOf(0.499)).sd - 0.499) < 1e-12 && row(mkR(sdOf(0.499)), "Z5").held === true && row(mkR(sdOf(0.501)), "Z5").held === false);
    ok("Z6 at its edges: mean costs 0.5 and 1.4 hold; a double outside either misses", [0.5, 1.4].every((c) => row(mkR([0.6, 0.6], [c, c]), "Z6").held === true) && [nextDown(0.5), nextUp(1.4)].every((c) => row(mkR([0.6, 0.6], [c, c]), "Z6").held === false));
    const L = PT.formatReport(mkR());
    ok("the report: `----` lines; the adapter and the run's own rounds and steps; a line per launch with its medians, round medians, gain, cost and levels; the intervals; the six forecasts last",
        L.every((l) => l.startsWith("  ----  ")) && /8 launches, each a fresh page: 2 rounds \(B, then F1 and F2 in swapped order\), 2 warm-up and 10 pipelined steps a block/.test(L[0]) && /^  ----  launch 3: medians B 1.20, F1 2.10, F2 1.50; round medians F1 2.00, 2.00, F2 1.50, 1.50; GAIN 0.60, cost 0.90; levels F2 \[26,1033\]$/.test(L[3]) &&
        /the gain F1 - F2 over 8 launches: mean 0.60, sd 0.26, se 0.09, 95 percent 0.38 to 0.82 ms \(t 2.365\); the cost F1 - B: mean 0.90, sd 0.00/.test(L[9]) && eq(L.slice(-6).map((l) => (l.match(/FORECAST (Z\d)/) || [])[1]), ["Z1", "Z2", "Z3", "Z4", "Z5", "Z6"]));
}

// ============================================================================================================================================
sec("4. THE COMMAND, through a scripted page runner, and a small real run");
const browserWhy = H.webgpuSkipReason();
{
    const good = (seen, adapter = () => ({ vendor: "nvidia", architecture: "pascal" }), software = () => false) => async (o) => { seen.push(o); return { ok: true, adapter: adapter(seen.length), software: software(seen.length), pageErrors: [], result: { r: { ...launch(0.5, 0.9), size: o.args.size, n: 1515 }, errs: [] } }; };
    const io = (kit) => { const o = { out: [], err: [] }; return { io: { out: (l) => o.out.push(l), err: (l) => o.err.push(l), kit, writeFile: (p, s) => { o.file = [p, s]; } }, o }; };
    const seen = [], a = io({ runPage: good(seen), axes: () => [1], hardwareArgs: ["--hw"] });
    ok("a good run makes EIGHT harness calls, each the same script, arguments, axes and hardware arguments; exits 0, prints the report then PAIR_JSON, writes --out as the same object",
        (await X.main(["--size", "64", "--hardware", "--out", "o"], a.io)) === 0 && seen.length === 8 && seen.every((s) => s.script === X.PAGE_SCRIPT && eq(s.launchArgs, ["--hw"]) && eq(s.args, { size: 64, reps: 10, warmup: 2, frames: 6, rounds: 2, bodies: 1024, advance: 1.5, ring: 2, axes: [1] })) &&
        /^PAIR_JSON /.test(a.o.out.at(-1)) && a.o.out.slice(0, -1).every((l) => l.startsWith("  ----  ")) && eq(JSON.parse(a.o.out.at(-1).slice(10)), JSON.parse(a.o.file[1])) && JSON.parse(a.o.file[1]).launches.length === 8 && JSON.parse(a.o.file[1]).software === false);
    const s3 = []; await X.main(["--launches", "3", "--json"], io({ runPage: good(s3), axes: () => [] }).io);
    ok("--launches 3 makes three harness calls", s3.length === 3);
    const endsAt3 = async (rp, re) => { const c = io({ runPage: rp, axes: () => [] }); return (await X.main([], c.io)) === 3 && c.o.err.some((l) => re.test(l)) && c.o.out.length === 0; };
    const nth = (k, bad) => { const g = good([]); let i = 0; return async (o) => (++i === k ? bad : g(o)); };
    ok("a launch that is skipped, fails, or reports device errors ends the run with exit 3, naming the launch; an adapter or software flag that changes between launches does too",
        await endsAt3(nth(1, { skipped: true, reason: "none" }), /no WebGPU page here: launch 1: none/) && await endsAt3(nth(6, { ok: false, error: "boom" }), /the paired run did not run: launch 6: boom/) && await endsAt3(nth(2, { ok: true, result: { r: {}, errs: ["lost"] } }), /launch 2: the device reported errors: lost/) &&
        await endsAt3(good([], (k) => ({ vendor: "nvidia", architecture: k === 8 ? "ampere" : "pascal" })), /launch 8: the adapter changed between launches/) && await endsAt3(good([], () => ({ vendor: "nvidia", architecture: "pascal" }), (k) => k === 4), /launch 4: the adapter changed/));
    ok("exit 2 on a bad option; exit 1 on a failed --out write after the PAIR_JSON line", (await X.main(["--launches", "1"], io({ runPage: async () => { throw new Error("no"); } }).io)) === 2 && await (async () => { const c = io({ runPage: good([]), axes: () => [] }); c.io.writeFile = () => { throw new Error("disk"); }; return (await X.main(["--out", "x"], c.io)) === 1 && /^PAIR_JSON /.test(c.o.out.at(-1)) && c.o.err.some((l) => /could not write --out x: disk/.test(l)); })());
    if (browserWhy) say("no browser with WebGPU here (" + browserWhy + "): the real run and section 5 are skipped");
    else {
        const rc = run(["--size", "32", "--reps", "1", "--warmup", "1", "--frames", "2", "--launches", "2", "--json"]), jc = JSON.parse((rc.stdout.match(/^PAIR_JSON (.*)$/m) || [])[1] || "null");
        ok("a small real run (size 32, a flight of 2, two launches) exits 0 with a PAIR_JSON line, no page error", rc.status === 0 && !!jc && jc.pageErrors.length === 0 && jc.launches.length === 2, rc.stderr.slice(0, 200));
        if (jc) ok("in both launches THE DEVICE'S OWN QUEUE counted 1/2 for every way, the GPU's cull split F2's bodies as F1's in two levels, the rounds swapped, the gain and cost finite", jc.launches.every((x) => PT.PAIR_WAYS.every((w) => eq(x.counted[w], PT.PAIR_CLAIM)) && x.levels.F2.length === 2 && x.levels.F2[0] + x.levels.F2[1] === x.levels.F1[0] && eq(x.order, [PT.roundOrder(0), PT.roundOrder(1)]) && Number.isFinite(x.gain) && Number.isFinite(x.cost)), JSON.stringify(jc.launches.map((x) => x.levels)));
    }
}

// ============================================================================================================================================
sec("5. THE REGISTERED EXPERIMENT (size 256; eight launches of B, F1, F2; the engine's own device), printed");
if (browserWhy) say("skipped: no browser with WebGPU (" + browserWhy + ")");
else try {
    let r = await X.runPairFrame({ hardware: true }), asked = "the harness's hardware launch arguments";
    if (r.skipped || r.failed) { say(`the hardware launch did not run (${r.reason}); the rest of this section is the harness's DEFAULT launch`); r = await X.runPairFrame({ hardware: false }); asked = "the harness's default launch (the hardware one did not run)"; }
    ok("the run ran eight pages and named its adapter", r.skipped === false && r.failed === false && typeof r.adapter === "string" && r.adapter.length > 0 && typeof r.software === "boolean" && r.launches.length === 8, `${r.adapter}, software ${r.software}`);
    ok("it ran the registered configuration: size 256, 1515 axes, each launch 2 swapped rounds, every way 20 pipelined steps", r.size === 256 && r.n === 1515 && r.launches.every((x) => x.rounds === 2 && eq(x.order, [PT.roundOrder(0), PT.roundOrder(1)]) && PT.PAIR_WAYS.every((w) => x.pipe[w].n === 20)));
    ok("every summary finite, min <= median <= p90 <= max; no page error", r.launches.every((x) => PT.PAIR_WAYS.every((w) => { const t = x.pipe[w]; return [t.min, t.median, t.p90, t.max].every(Number.isFinite) && t.min <= t.median && t.median <= t.p90 && t.p90 <= t.max; })) && r.pageErrors.length === 0);
    say(`the registered experiment, launched with ${asked}, and the forecasts of section 37 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of PT.formatReport(r)) console.log(l);
    ok("the registered forecasts this adapter can grade were graded and printed (a verdict is not asserted)", PT.forecastRows(r).every((x) => (r.software && /^Z[2-6]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("6. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast Z7: ${secs <= 480 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 480 s (the section 6 line is the last the gate prints before its verdict)`);
    ok("Z7 is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, and the command's and the timing module's headers name the same section and commit",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\*\\*" + id + "\\*\\*").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && ["tools/ship/flyPair.mjs", "brain/flyPairTiming.mjs"].every((f) => fs.readFileSync(path.join(ENG, f), "utf8").split("\n")[0].includes(`section ${R.section} (committed at ${R.registeredAt}`))); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
