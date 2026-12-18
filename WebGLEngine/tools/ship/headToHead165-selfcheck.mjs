// WebGLEngine/tools/ship/headToHead165-selfcheck.mjs -- the gate for Round H165 (our port's step rule against Shiu et al.'s Brian2 one).
// Brian2 and Shiu's code never enter the tree, so the gate holds the stepper and the grading: under the port's rules it equals stepCpu
// spike for spike; Brian2's order makes a kicked neuron fire one step later and drops the kick that lands in its spike step; an arrival
// at a refractory neuron is dropped only under Brian2's refractory rule; the bars are tested at their edges; the Brian2 numbers are
// H164's recorded means; the Brian2 side builds Shiu's own equations.
// Sabotages (2026-12-18, in a scratch git worktree, each restored): S1 Brian2 rule keeps arrivals while refractory -> red 4, 4c; S2 Brian2
// rule kicks before integrating -> red 3, 3b; S3 the port rule drops refractory arrivals -> red 4, 4c, 6; S4 refractory one step longer
// (> for >=) -> red 4c; S6 the MN9 bar ignored, S7 the alone arm not compared -> red 10 each; S8 H142 on the right MN9 only -> red 11;
// S9 runaway at >= 5x -> red 11b; S10 equations unchecked -> red 12; S11 the test net's Poisson seed moved -> red 5; S13 the Brian2 side
// moving the kick slot -> red 13. S12 float64 ignored -> GREEN at first (row 7 saw only the array type); row 7b now checks a float64
// value and S12 is red 7b. S14 the port check run as stepCpu against itself -> GREEN at first (identical output); row 7c pins the source
// and S14 is red 7c. S5 the 5% bar made strict (< for <=) stays GREEN and cannot be caught: an exact 5% edge is not representable for
// these references in floating point (80.4 + 10% reads outside either way), so the edges are tested 0.01% in and out instead.
// After the full run was seen to slow about 4x from its fourth trial (V8 de-optimising the general stepper), the default case got its own
// float32 loop (row 6b holds it equal to the general one); sabotaged the same day in a scratch worktree: S15 it keeps refractory arrivals
// -> red 4, 4c, 6b; S16 it kicks before integrating -> red 3, 6b; S17 its refractory one step longer -> red 4c, 6b; S18 the dispatch to it
// removed -> GREEN at first (same spikes, only slower); row 6c now tells the two loops apart by their state and S18 is red 6c.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead165.mjs";
import * as L from "../../brain/lifShiuWgsl.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
let fails = 0;
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };

const reg = fs.readFileSync(path.join(ENG, "brain/HEAD_TO_HEAD.md"), "utf8"), sec = reg.slice(reg.indexOf("## Round H165, REGISTERED"));
ok("1 bars, seeds and Brian2 numbers as registered: 5% spikes, 10% MN9, 20 Hz, sugar seeds 0-29, others 0-9, 12,754.4 / 80.4 / 430,639.8",
   H.SPIKES_TOL === 0.05 && H.MN9_TOL === 0.10 && H.REPRODUCED_HZ === 20 && H.SUGAR_SEEDS.join() === [...Array(30).keys()].join() && H.SEEDS.join() === "0,1,2,3,4,5,6,7,8,9"
   && H.STEPS === 10000 && H.HZ === 150 && H.FOUND.sugar === 20 && H.FOUND.one === 21 && H.FOUND.alone === 12 && H.ONE === "720575940629884119"
   && /within 5% of Brian2's 12,754\.4/.test(sec) && /within 10% of Brian2's 80\.4 Hz/.test(sec) && /within 5% of Brian2's 430,639\.8/.test(sec) && /seeds\s+0-29/.test(sec));
const h164 = JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head164.json"), "utf8"));
const m164 = (arm, k) => +(h164[arm].trials.reduce((q, t) => q + t[k], 0) / h164[arm].trials.length).toFixed(1);
ok("2 the Brian2 numbers are H164's recorded means (spikes and Shiu's MN9, three arms)", m164("sugar", "total") === H.BRIAN2.sugar.spikes && m164("sugar", "right") === H.BRIAN2.sugar.shiu
   && m164("one", "total") === H.BRIAN2.one.spikes && m164("alone", "total") === H.BRIAN2.alone.spikes && m164("alone", "right") === H.BRIAN2.alone.shiu, JSON.stringify(H.BRIAN2));

// Hand nets.
const always = (n, driven, rfc = 22) => { const rest = new Float32Array(n).fill(-52), thr = new Uint32Array(n), r = new Uint32Array(n).fill(rfc), out = new Uint32Array(n).fill(1); for (const i of driven) { thr[i] = 4294967295; r[i] = 0; } return { rest, thr, rfc: r, out }; };
const net0 = L.buildNet(1, [], [], []);
const run = (net, inp, steps, opts, init) => { const st = L.makeState(net.n, 64); if (init) init(st); (opts === "cpu" ? L.stepCpu : H.stepBrian2)(net, inp, st, steps, opts === "cpu" ? { seed: 1 } : { seed: 1, ...opts }); return st; };
const kp = run(net0, always(1, [0]), 10, { rules: "port" }), kb = run(net0, always(1, [0]), 10, {});
ok("3 a neuron kicked every step: the port's rule fires every step from step 0; Brian2's fires from step 1 and every other step (the kick in its spike step is lost)",
   kp.spikes.map((s) => s[0]).join() === "0,1,2,3,4,5,6,7,8,9" && kb.spikes.map((s) => s[0]).join() === "1,3,5,7,9", `${kp.spikes.map((s) => s[0])} / ${kb.spikes.map((s) => s[0])}`);
const kOrder = run(net0, always(1, [0]), 10, { drop: false });
ok("3b Brian2's order alone (no refractory drop) loses that kick too -- its reset comes after the inputs -- so it also fires every other step", kOrder.spikes.map((s) => s[0]).join() === "1,3,5,7,9", kOrder.spikes.map((s) => s[0]).join());
const pair = L.buildNet(2, [1], [0], [100]), hot = (st) => { st.v[0] = -40; st.v[1] = -40; };
const gOf = (opts) => run(pair, always(2, []), 20, opts, hot).g[0];
ok("4 an arrival at a refractory neuron (step 18, refractory to 22) is dropped under Brian2's refractory rule and kept under the port's rule or without the rule",
   gOf({}) === 0 && Math.abs(gOf({ rules: "port" }) - 27.5) < 1e-4 && Math.abs(gOf({ drop: false }) - 27.5) < 1e-4 && gOf("cpu") === gOf({ rules: "port" }), `${gOf({})} / ${gOf({ rules: "port" })} / ${gOf({ drop: false })}`);
const at = (step) => (st) => { st.v[0] = -40; st.ring[(step % 64) * 1 + 0] = 100; }, single = L.buildNet(1, [], [], []);
const gAt = (step, opts) => run(single, always(1, []), 24, opts, at(step)).g[0];
ok("4c Brian2's refractory length: after a spike at step 0 an arrival at step 21 is dropped and one at step 22 kept (22 steps of 0.1 ms)", gAt(21, {}) === 0 && gAt(22, {}) > 20 && gAt(21, { rules: "port" }) > 20, `${gAt(21, {})} / ${gAt(22, {})}`);
const late = L.buildNet(2, [1], [0], [100]), lateHot = (st) => { st.v[1] = -40; };
ok("4b an arrival at a neuron that is not refractory is kept under every rule", Math.abs(run(late, always(2, []), 20, {}, lateHot).g[0] - run(late, always(2, []), 20, "cpu", lateHot).g[0]) < 1e-3 && run(late, always(2, []), 20, {}, lateHot).g[0] > 20);

// The test net.
const T = H.testNet();
ok("5 the test net is the registered one: 300 neurons, 6,000 synapses, 15 driven, 1,174 kicks over 5,000 steps", T.dump.n === 300 && T.dump.pre.length === 6000 && T.dump.D === 15 && T.kicks.length === 1174 && T.dump.steps === 5000, `${T.kicks.length} kicks`);
const small = { ...H.TESTNET, n: 120, synapses: 2400, steps: 1500 };
const sCpu = H.runTest(L.stepCpu, {}, small), sPort = H.runTest(H.stepBrian2, { rules: "port" }, small), sB = H.runTest(H.stepBrian2, {}, small), s64 = H.runTest(H.stepBrian2, { f64: true }, small);
ok("6 under the port's rules the stepper equals stepCpu spike for spike (a 120-neuron net, 1,500 steps); Brian2's rules differ", sCpu.length > 0 && H.differingSteps(sPort, sCpu, 1500).length === 0 && H.differingSteps(sB, sCpu, 1500).length > 0, `${sCpu.length} spikes; Brian2 rules ${sB.length}`);
const sGen = H.runTest(H.stepBrian2, { generic: true }, small);
ok("6b the float32 Brian2 loop equals the general stepper under Brian2's rules spike for spike", sB.length > 0 && H.differingSteps(sB, sGen, 1500).length === 0 && sB.length === sGen.length, `${sB.length} / ${sGen.length}`);
const stF = L.makeState(2, 64), stG = L.makeState(2, 64); H.stepBrian2(L.buildNet(2, [], [], []), always(2, [0]), stF, 3, { seed: 1 }); H.stepBrian2(L.buildNet(2, [], [], []), always(2, [0]), stG, 3, { seed: 1, generic: true });
ok("6c the default call (Brian2's rules, float32) runs the float32 loop (its state keeps last spikes as Int32Array) and generic: true runs the general one", stF.last instanceof Int32Array && stG.last instanceof Float64Array);
const st64 = L.makeState(3, 64); H.stepBrian2(L.buildNet(3, [], [], []), always(3, [0]), st64, 3, { seed: 1, f64: true });
ok("7 float64 on request: the state becomes Float64Array; the float32 and float64 runs are both non-empty", st64.v instanceof Float64Array && s64.length > 0 && sB.length > 0);
const gDecay = (f64) => { const st = L.makeState(1, 64); st.g[0] = 10; H.stepBrian2(L.buildNet(1, [], [], []), always(1, []), st, 5, { seed: 1, f64 }); return st.g[0]; };
ok("7b float64 really computes in float64: g after 5 decays is not a float32 value with f64, and is one without", gDecay(true) !== Math.fround(gDecay(true)) && gDecay(false) === Math.fround(gDecay(false)), `${gDecay(true)} / ${gDecay(false)}`);
const lib = fs.readFileSync(path.join(ENG, "tools/ship/headToHead165.mjs"), "utf8");
ok("7c the test part's check 3 runs the stepper under the port's rules against stepCpu (not stepCpu against itself)", /portRule = runTest\(stepBrian2, \{ rules: "port" \}\)/.test(lib) && /port = runTest\(L\.stepCpu\)/.test(lib) && /differingSteps\(portRule, port,/.test(lib));
ok("8 differingSteps names the steps where the sets differ, order within a step ignored", H.differingSteps([[1, 2], [1, 3], [4, 0]], [[1, 3], [1, 2], [5, 0]], 6).join() === "4,5" && H.differingSteps([], [], 3).length === 0);

// Grading.
const arm = (found, spikes, shiu, n = 10, steps = H.STEPS) => ({ found, finite: true, spikes, shiu, perTrial: Array(n).fill(spikes), trials: Array(n).fill([shiu * steps / 1e4, shiu * steps / 1e4]) });
const test = { brian2: { spikes: 1, driven: 15, modelSha: "a".repeat(64), equations: "dv/dt = x : volt (unless refractory)" }, differ: 0, portDiffer: 0, port: 5 };
const good = () => ({ test: JSON.parse(JSON.stringify(test)), connectome: { sugar: arm(20, 12754.4, 80.4, 30), one: arm(21, 50000, 75), alone: arm(12, 430639.8, 0) } });
const V = (r) => H.verdictOf(r, H.checks(r)), r0 = good();
ok("9 a matching result: EXACT; MATCHES BRIAN2; H142 REPRODUCED", V(r0).verdict === "EXACT; MATCHES BRIAN2; H142 REPRODUCED", V(r0).verdict);
const edge = (f) => { const r = good(); f(r.connectome); return V(r); };
ok("10 the bars at their edges: sugar spikes 5% in / beyond, MN9 10% in / beyond, alone 5% in / beyond",
   edge((c) => { c.sugar.spikes = 12754.4 * 1.0499; }).matches && !edge((c) => { c.sugar.spikes = 12754.4 * 1.0501; }).matches && edge((c) => { c.sugar.spikes = 12754.4 * 0.9501; }).matches
   && edge((c) => { c.sugar.shiu = 80.4 * 1.0999; }).matches && !edge((c) => { c.sugar.shiu = 80.4 * 1.1001; }).matches && !edge((c) => { c.sugar.shiu = 80.4 * 0.8999; }).matches
   && edge((c) => { c.alone.spikes = 430639.8 * 0.9501; }).matches && !edge((c) => { c.alone.spikes = 430639.8 * 0.9499; }).matches
   && /NOT MATCHES \(sugar spikes, sugar MN9, alone spikes\)/.test(edge((c) => { c.sugar.spikes = 1; c.sugar.shiu = 1; c.alone.spikes = 1; }).verdict));
const rd = good(); rd.test.differ = 1;
ok("11 NOT EXACT on one differing step; H142 by its own 20 Hz rule on both sides' mean", /^NOT EXACT/.test(V(rd).verdict) && edge((c) => { c.sugar.trials = Array(30).fill([20, 20]); }).h142 && !edge((c) => { c.sugar.trials = Array(30).fill([30, 9.99]); }).h142
   && edge((c) => { c.sugar.trials = Array(30).fill([30, 10]); }).h142);
ok("11b the one arm's runaways: trials over 5x the sugar arm's mean spikes", H.runaways({ perTrial: [100, 501, 500, 9000] }, 100) === 2);
const bad = (f) => { const r = good(); f(r); return H.checks(r).filter((c) => !c.ok).map((c) => c.name[0]).join(); };
ok("12 each check fails on its own break", bad((r) => { r.test.brian2.equations = "dv/dt = x : volt"; }) === "1" && bad((r) => { r.test.brian2.driven = 14; }) === "1" && bad((r) => { r.test.brian2.modelSha = "x"; }) === "1"
   && bad((r) => { r.connectome.one.found = 20; }) === "2" && bad((r) => { r.connectome.alone.finite = false; }) === "2" && bad((r) => { r.test.portDiffer = 1; }) === "3" && bad((r) => { r.test.port = 0; }) === "3"
   && V((() => { const r = good(); r.test.portDiffer = 1; return r; })()).verdict === "NOT WEIGHED");

// The Brian2 side and the command.
const py = fs.readFileSync(path.join(ENG, "tools/ship/headToHead165Brian2.py"), "utf8"), cmd = fs.readFileSync(path.join(ENG, "tools/ship/headToHead165Cmd.mjs"), "utf8");
ok("13 the Brian2 side uses model.py's own eqs, threshold, refractory, delay and weights, kicks in the synapses slot (no 'when' moved), driven rfc 0",
   /model=P\["eqs"\], method="linear", threshold=P\["eq_th"\]/.test(py) && /refractory="rfc"/.test(py) && /delay=P\["t_dly"\]/.test(py) && /\* P\["w_syn"\]/.test(py) && /P\["f_poi"\]/.test(py)
   && /neu\.rfc\[np\.arange\(D\)\] = 0 \* ms/.test(py) && !/\.when\s*=/.test(py) && /hashlib\.sha256\(open\(model_path/.test(py));
ok("14 the command has no exports and reads H162's recorded right LB3b ids", !/^export /m.test(cmd) && /h162\.singles\.map\(\(s\) => s\.id\)/.test(cmd));
const res = path.join(ENG, "brain/rig-results/head-to-head165.json");
if (fs.existsSync(res)) {
    const r = JSON.parse(fs.readFileSync(res, "utf8"));
    if (r.connectome) { const cks = H.checks(r), v = H.verdictOf(r, cks); ok("15 the recorded result regrades to its recorded verdict", v.verdict === r.verdict.verdict, v.verdict); }
}
console.log(fails ? `${fails} FAILED` : "all checks pass");
process.exit(fails ? 1 : 0);
