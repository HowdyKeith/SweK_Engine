// WebGLEngine/tools/ship/headToHead113-selfcheck.mjs -- Round H113's library (tools/ship/headToHead113.mjs): the lab's FOLD
// run in lockstep CPU / GPU, H107's crossing metric, the pins, the distance, and the checks, verdicts and report.
//
// No GPU here: the "GPU" arm is the float64 port behind a promise and the JS DAT behind a counter, so it must match the CPU
// arm bit for bit, and a network 1.001 times the port's must not.
//
// SABOTAGE LOG (2026-12-10, isolated worktree, 22 mutants of headToHead113.mjs, 21 red by name first):
//   no 2-ring filter -> 1; pins strict or loose -> 6; largest always 0 -> 3, 7; distance read off the CPU twice -> 3;
//   setDat dropped -> 2; the clock's time booked to the wrong arm -> 5; in-scope counting all crossings -> 8, 14; check 2
//   reading the CPU arm -> 9, 14; check 1 ignoring pins, or the run's length -> 11, 12; "ran" ignoring the path -> 12; NOT A
//   TEST tested before check 1 -> 11; the line on some instead of every -> 13; the first step 0-based -> 14; marks off by one
//   -> the gate threw (named red); the start's frame, or the start itself, ignored -> 2; "most" and "any" swapped -> 14;
//   finiteness ignored -> 11.
//   NULL, then fixed: the GPU rows read off the CPU cloth -> row 4b added (a network that answers NaN), red by name.
//   Found by the gate's first run, before any sabotage: largest() let a later vertex overwrite a NaN (fixed; row 7 holds it).
import fs from "node:fs";
import * as H from "./headToHead113.mjs";
import * as H107 from "./headToHead107.mjs";
import * as X96 from "./headToHead96.mjs";
import * as NN from "../../physics/learned/nedoNet.mjs";
import { datFractions } from "../../physics/xpbd/clothSelfContact.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
process.on("uncaughtException", (e) => { ok("THE GATE THREW: " + String(e && e.stack || e).slice(0, 300), false); console.log("headToHead113-selfcheck: " + fails + " FAILED"); process.exit(1); });
process.on("unhandledRejection", (e) => { ok("THE GATE THREW: " + String(e && e.stack || e).slice(0, 300), false); console.log("headToHead113-selfcheck: " + fails + " FAILED"); process.exit(1); });
const W = NN.loadWeights(JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8")),
                         new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url))));

ok("0 the round's constants: H107's 300 steps and 1e-9 m pins, iterations 5 and 20, marks at 10, 60, 240, 300",
   H.STEPS === 300 && H.PIN_TOL === 1e-9 && H.ITERS.join() === "5,20" && H.MARKS.join() === "10,60,240,300");

// ---- the run, on a fake GPU that is the port ----
const datCalls = { n: 0 };
const fake = { network: async (i, p, g) => NN.forward(W, i, p, g), dat: { fractions: async (...a) => { datCalls.n++; return datFractions(...a); } } };
const N = 3, pair = await H.runPair(20, W, fake, { steps: N });
// FOLD's far half turned over onto the near half, moving down at 3 m/s (nedoLabFold-selfcheck's sheet), so DAT has pairs to cut
const folded = (() => { const sc = H107.foldScene(), m = X96.modelOf(sc), x = Float64Array.from(sc.rest), v = new Float64Array(x.length);
    for (let i = 0; i < m.n; i++) { const y = x[3 * i + 1], z = x[3 * i + 2]; if (z > 1e-9) { x[3 * i + 1] = 2 * H107.AXIS_Y - y; x[3 * i + 2] = -z; if (!m.pinned[i]) v[3 * i + 1] = -3; } }
    return { x, v, frame: H107.FOLD_STEPS }; })();
const pairF = await H.runPair(5, W, fake, { steps: 2, start: folded });
const ref = H107.runArm("NEDO-SC", W, { steps: N, keepPositions: true }).rows;
const sameRow = (a, b) => a.all === b.all && a.inScope === b.inScope && a.finite === b.finite && a.pins === b.pins;
ok("1 the CPU arm is H107's NEDO-SC (20 iterations, self-contact on) step for step: the same crossings, finiteness and pins",
   pair.cpu.length === N && pair.cpu.every((r, n) => sameRow(r, ref[n])) && ref.every((r, n) => sameRow(H.rowOf(Float64Array.from(r.E), n), r)));
ok("2 a GPU arm that is the port stays at distance 0 from rest and on a folded sheet, every step on the WebGPU path with its DAT answering, and its rows are the CPU's",
   [pair, pairF].every((p) => p.distance.every((d) => d === 0) && p.gpuPath.every((b) => b === true) && p.gpu.every((r, n) => sameRow(r, p.cpu[n]))) &&
   pair.distance.length === N && pairF.distance.length === 2 && datCalls.n > 0 && pairF.cpu.every((r) => r.pins),
   `${datCalls.n} DAT calls`);
const off = await H.runPair(5, W, { network: async (i, p, g) => { const o = NN.forward(W, i, p, g); return { ...o, update: o.update.map((v) => v * 1.001) }; }, dat: fake.dat }, { steps: 2 });
ok("3 a network 1.001 times the port's moves the GPU arm off the CPU arm: the distance reads the GPU cloth", off.distance.every((d) => d > 0), off.distance.map((d) => d.toExponential(2)).join(", "));
const noDat = await H.runPair(5, W, { network: fake.network, dat: null }, { steps: 1 });
ok("4 a GPU arm without the DAT kernel is not counted as the GPU path (the round needs both on the device)", noDat.gpuPath.every((b) => b === false));
const nan = await H.runPair(5, W, { network: async (i, p, g) => { const o = NN.forward(W, i, p, g); return { ...o, update: o.update.map(() => NaN) }; }, dat: fake.dat }, { steps: 1 });
ok("4b the GPU arm's rows are read off the GPU cloth: a network that answers NaN leaves the GPU row non-finite and the CPU row finite",
   nan.gpu[0].finite === false && nan.cpu[0].finite === true && Number.isNaN(nan.distance[0]));
let tick = 0; const clock = await H.runPair(5, W, fake, { steps: 2, now: () => (tick += 1) });
ok("5 the wall time is summed per arm on the clock handed in (a clock that ticks 1 a reading: 1 per step per arm)", clock.ms.cpu === 2 && clock.ms.gpu === 2);

// ---- pins, distance ----
{ const sc = H107.foldScene(), x = Float64Array.from(sc.rest), v0 = sc.pins[0];
  const n0 = 7, tt = sc.pinTargets((n0 + 1) * X96.DT);
  const put = (dz) => { const y = Float64Array.from(x); sc.pins.forEach((v, r) => { y[3 * v] = tt[3 * r]; y[3 * v + 1] = tt[3 * r + 1]; y[3 * v + 2] = tt[3 * r + 2]; }); y[3 * v0 + 2] += dz; return y; };
  ok("6 the pins hold within 1e-9 m of their target at step n: 5e-10 off holds, 2e-9 off does not", H.pinsAt(put(5e-10), n0) && !H.pinsAt(put(2e-9), n0)); }
ok("7 the distance is the largest absolute vertex difference, and a NaN anywhere wins (first, middle or last)", H.largest([0, 1, 2], [0, 1.5, 1.75]) === 0.5 && Number.isNaN(H.largest([0, NaN, 2], [0, 1, 2])) && Number.isNaN(H.largest([NaN, 0], [0, 0])) && Number.isNaN(H.largest([0, 0], [0, NaN])) && H.largest([1], [1]) === 0 && H.largest([-3], [1]) === 4);

// ---- checks, verdicts, line, report, on made-up runs ----
const R = (inScope = 0, all = inScope, finite = true, pins = true) => ({ inScope, all, finite, pins });
const run = ({ k = 5, steps = 4, cpu = [], gpu = [], path = true } = {}) => {
    const c = Array.from({ length: steps }, (_, n) => cpu[n] || R()), g = Array.from({ length: steps }, (_, n) => gpu[n] || R());
    return { k, cpu: c, gpu: g, distance: Array.from({ length: steps }, (_, n) => (n + 1) * 1e-4), ms: { cpu: 8, gpu: 20 }, gpuPath: g.map(() => path) }; };
const V = (p) => H.verdictOf(H.checksOf(p, 4));
ok("8 HOLDS: GPU finite with pins, no crossing in scope in either arm (crossings out of scope do not count)", V(run({ gpu: [R(0, 3)], cpu: [R(0, 2)] })) === "HOLDS");
ok("9 DOES NOT HOLD: a crossing in scope on the GPU arm while the CPU arm has none", V(run({ gpu: [null, R(1)] })) === "DOES NOT HOLD");
ok("10 NOT A TEST: the CPU arm crosses in scope (with or without the GPU arm crossing)", V(run({ cpu: [null, null, R(2)] })) === "NOT A TEST" && V(run({ cpu: [R(1)], gpu: [R(1)] })) === "NOT A TEST");
ok("11 DOES NOT HOLD: the GPU arm goes non-finite, or loses a pin, at any step -- even when the CPU arm crosses",
   V(run({ gpu: [null, null, null, R(0, 0, false)] })) === "DOES NOT HOLD" && V(run({ gpu: [R(0, 0, true, false)] })) === "DOES NOT HOLD" && V(run({ gpu: [R(0, 0, false)], cpu: [R(1)] })) === "DOES NOT HOLD");
ok("12 a run that stopped short fails check 1 (DOES NOT HOLD); a run off the WebGPU path is NOT RUN",
   H.verdictOf(H.checksOf(run({ steps: 3 }), 4)) === "DOES NOT HOLD" && V(run({ path: false })) === "NOT RUN");
ok("13 the line: GPU FOLD HOLDS only when both counts hold; otherwise each count's verdict",
   H.lineOf([{ k: 5, verdict: "HOLDS" }, { k: 20, verdict: "HOLDS" }]) === "GPU FOLD HOLDS" &&
   H.lineOf([{ k: 5, verdict: "NOT A TEST" }, { k: 20, verdict: "HOLDS" }]) === "5 it: NOT A TEST; 20 it: HOLDS");
{ const p = run({ k: 20, gpu: [null, R(3), R(7)], cpu: [null, null, null, R(0, 1)] }), txt = H.report({ steps: 4, pairs: [p] });
  ok("14 the report: each check's PASS/FAIL, counts with the first step 1-based and the most at once, any-crossing steps, the distances, ms per step, the line",
     /k = 20: DOES NOT HOLD/.test(txt) && /2 GPU no crossing in DAT's scope: FAIL \(2 steps, first 2, most 7\)/.test(txt) && /3 CPU no crossing in DAT's scope: PASS \(0 steps, first -, most 0\)/.test(txt) &&
     /steps with any crossing: GPU 2, CPU 1/.test(txt) && /over the run 4\.00e-4/.test(txt) && /ms\/step: CPU 2\.0, GPU 5\.0/.test(txt) && /^H113: 20 it: DOES NOT HOLD$/m.test(txt), txt.split("\n").slice(0, 3).join(" | ")); }
{ const p = run({ steps: 300 }); p.distance = p.distance.map((_, n) => n === 9 ? 1.5e-3 : n === 299 ? 2.5e-2 : 1e-6);
  const txt = H.report({ steps: 300, pairs: [p] });
  ok("15 the marks read the distance after steps 10, 60, 240 and 300 (1-based)", /step 10 1\.50e-3, step 60 1\.00e-6, step 240 1\.00e-6, step 300 2\.50e-2; over the run 2\.50e-2/.test(txt)); }

console.log("headToHead113-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
