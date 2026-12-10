// WebGLEngine/tools/ship/headToHead109-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead109-selfcheck.mjs      (about a minute: the kernel on node-webgpu, NeDO's DAT cases, one folded state,
//                                                         one solver step each way, the identity runs, hand-built results)
//
// THE GATE OF tools/ship/headToHead109.mjs AND physics/learned/datWgsl.mjs (Round H109 of brain/HEAD_TO_HEAD.md: DAT's fractions in WGSL,
// and the solver's DAT as a yielded request a caller can answer).
//   1 PACKING   2 THE KERNEL ON A DEVICE (and two broken ones)   3 THE SOLVER WITH THE KERNEL   4 IDENTITY   5 TIMING ON A FAKE CLOCK
//   6 VERDICT AND CHECKS (each row broken)   7 REPORT (with amendment 1's float32 floor)
// SABOTAGE LOG (2026-12-10). Hand sabotages, all red by name: a kernel without gamma, one skipping edge-edge pairs (first null on the
//   folded state, which is all vertex-triangle cuts; now graded on NeDO's graze case), one skipping vertex-triangle pairs, an answer
//   cutting nothing, and the read-back's padding (the bug this gate found: 52 fractions for 49 vertices).
//   Serial mutation pass on headToHead109.mjs, an isolated worktree, one mutant per code line and operator: 77 mutants, 51 red. Of the
//   26 alive, rows now catch 5 (the bit comparison's && and every, check 2's move as v x dt, checks 2 and 3 at exactly their bounds),
//   re-mutated red. Still alive, said plainly: identity's ok combining its four parts (every/some): the parts are always all true
//   here, so nothing tells them apart. The other 20: equivalent -- pin times past the fold's end clamp to pi (8), HANG's pins do not move
//   (2), step and stepAsync are bit-identical so swapping which runs is invisible (4), a vertex index one past the end reads undefined
//   and skips (1), the fold's z test at 0 vs 1e-6 on a grid of 0 and >= spacing (2), a longer pinned array (1), !! on a value only
//   ever read for truth (1), and the timing's move scale (1); and NOT CHECKED here: runState (the 250-step state; the run builds it).
// NOT CHECKED, said plainly: the third folded state (FOLD after 250 NeDO-SC steps; headToHead109Cmd.mjs run does it), the solver's
//   3 steps at 20 iterations (smoke-run here at 1 step, 5 iterations), a hardware GPU (this box's adapter is SwiftShader).
"use strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import * as H from "./headToHead109.mjs";
import * as DW from "../../physics/learned/datWgsl.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";
import { DT as X96DT } from "./headToHead96.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
process.on("uncaughtException", (e) => { ok("!! the gate ran to its end without throwing", false, e.stack); exitCleanly(1); });
process.on("unhandledRejection", (e) => { ok("!! the gate ran to its end without a rejected promise", false, e && e.stack); exitCleanly(1); });
const ENG = fileURLToPath(new URL("../..", import.meta.url)).replace(/[\\/]$/, "");
const W = loadWeights(JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8")),
                      new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url))));
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-contact-solver-fixtures.json", import.meta.url), "utf8"));
const J = JSON.stringify;

sec("1. PACKING");
{ const p = DW.packPairs({ vt: [[1, 2], [3, 4]], ee: [[5, 6]] });
  ok("!! pairs pack as [v, f] for each vertex-triangle pair, then [ea, eb] for each edge-edge pair", p.nvt === 2 && p.nee === 1 && J(Array.from(p.data)) === "[1,2,3,4,5,6]", J(Array.from(p.data))); }
ok("!! the bounds are the registered ones: 1e-6 m (checks 1 and 2), 1e-5 m (check 3), 3 steps at 20 iterations",
   H.POS_BOUND === 1e-6 && H.STEP_BOUND === 1e-5 && H.SOLVER_STEPS === 3 && H.SOLVER_ITERS === 20);

sec("2. THE KERNEL ON A DEVICE (node-webgpu), AND TWO BROKEN ONES");
const skip = headlessGpuSkipReason();
let fractions = null, G = globalThis, dev = null;
if (skip) ok("*** node-webgpu reached a GPU *** -- NOT A PASS", false, skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]); globalThis.__h109Instance = inst; G = mod.globals || globalThis;
    dev = await (await inst.requestAdapter()).requestDevice();
    const make = (code) => { const g = DW.makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode, code }); return (...a) => g.fractions(...a); };
    fractions = make(DW.DAT_WGSL);
    { const one = await fractions(new Float64Array(3 * 49), new Float64Array(3 * 49).fill(0.001), { vt: [[0, 1]], ee: [] }, Int32Array.from([1, 2, 3, 4, 5, 6]), Int32Array.from([1, 2]), 0.85);
      ok("!! the kernel returns exactly one fraction a vertex (49, where the read-back buffer is rounded up to 52)", one.length === 49, String(one.length)); }
    const nc = await H.nedoCases(FX, fractions);
    ok("!! check 1 on this box's adapter: NeDO's three cases cut 45, 27 and none, the same vertices, positions within 1e-6 m",
       nc.length === 3 && nc.every((c) => c.sameCut && c.positions <= 1e-6) && nc.map((c) => c.cut).join() === "45,27,0", nc.map((c) => `${c.case} ${c.cut} ${c.positions.toExponential(2)}`).join(", "));
    const st = H.foldedState(3), ag = await H.agreement(st, fractions);
    ok("!! check 2 on the 3 m/s folded state: the same 189 vertices cut as the port, positions within 1e-6 m, over 11,218 pairs",
       ag.cutKernel === 189 && ag.cutPort === 189 && ag.cutDiffer === 0 && ag.positions <= 1e-6 && ag.pairs === 11218, J(ag));
    ok("!! the move asked about is one step's inertial move: 3 m/s x dt", Math.abs(ag.move - 3 * X96DT) < 1e-12, `${ag.move} vs ${3 * X96DT}`);
    ok("!! and not by accident: the kernel's positions differ from the port's by more than zero (float32 against float64)", ag.positions > 0, ag.positions.toExponential(2));
    // A kernel with gamma taken out of the cut (the move stops AT the plane, not 0.85 of the way): check 1 and check 2 both see it.
    const noGamma = make(DW.DAT_WGSL.replace("return min(max(s0 / (s0 - s1) * gamma, 0.0), 1.0);", "return min(max(s0 / (s0 - s1), 0.0), 1.0);"));
    const ng1 = await H.nedoCases(FX, noGamma), ng2 = await H.agreement(st, noGamma);
    ok("!! a kernel without gamma: NeDO's 'through' case moves past 1e-6 m, and the folded state's positions past 1e-6 m",
       ng1.find((c) => c.case === "through").positions > 1e-6 && ng2.positions > 1e-6, `${ng1[0].positions.toExponential(2)} ${ng2.positions.toExponential(2)}`);
    // A kernel that ignores every edge-edge pair (the folded state is all vertex-triangle cuts, so NeDO's graze case is where it shows),
    // and one that ignores every vertex-triangle pair.
    const noEE = make(DW.DAT_WGSL.replace("let q = k - u.nvt;", "if (k >= u.nvt) { return; }\n    let q = k - u.nvt;"));
    const ee1 = await H.nedoCases(FX, noEE);
    ok("!! a kernel that skips the edge-edge pairs: check 1 reads 24 cut where NeDO cut 27 on 'graze'", ee1[1].cut === 24 && !ee1[1].sameCut, J(ee1.map((c) => c.cut)));
    const noVT = make(DW.DAT_WGSL.replace("if (k < u.nvt) {", "if (k < u.nvt) { return; }\n    if (false) {"));
    const vt1 = await H.nedoCases(FX, noVT);
    ok("!! a kernel that skips the vertex-triangle pairs: check 1 reads 43 cut where NeDO cut 45 on 'through'", vt1[0].cut === 43 && !vt1[0].sameCut, J(vt1.map((c) => c.cut)));
    // An answer from nowhere -- every fraction 1, no cut -- is red on check 1 by name.
    const none = await H.nedoCases(FX, async (o) => new Float64Array(o.length / 3).fill(1));
    ok("!! an answer that cuts nothing: check 1 reads 0 cut where NeDO cut 45", none[0].cut === 0 && !none[0].sameCut);
}

sec("3. THE SOLVER WITH THE KERNEL (one step at 5 iterations; the run does 3 at 20)");
if (fractions) {
    // NOT asserted against check 3's 1e-5 m: the solver carries a float32 rounding of the fractions alone past it (amendment 1).
    const d = await H.solverAgreement(W, { fractions }, 1, 5), fl = await H.roundingFloor(W, 1, 5);
    ok("!! one step with the kernel's fractions is measured, finite and within 1e-3 m of the port's; the float32 floor is measured beside it",
       d.length === 1 && Number.isFinite(d[0]) && d[0] > 0 && d[0] <= 1e-3 && fl.length === 1 && fl[0] > 0 && fl[0] <= 1e-3, `kernel ${d[0].toExponential(2)}, port in float32 ${fl[0].toExponential(2)}`);
    const calls = [];
    const counted = { fractions: async (...a) => { calls.push(a[2].vt.length + a[2].ee.length); return H.port(...a); } };
    const e = await H.solverAgreement(W, counted, 1, 5);
    ok("!! the solver asks opts.dat for every projection (the step's DAT does not fall back to the port behind its back), with pairs", calls.length >= 5 && calls.every((n) => n > 0) && e[0] === 0, `${calls.length} calls, ${e[0]}`);
    const cutsNothing = await H.solverAgreement(W, { fractions: async (o) => new Float64Array(o.length / 3).fill(1) }, 1, 5);
    ok("!! a DAT answer that cuts nothing moves the step past 1e-5 m: check 3 can see a wrong answer", cutsNothing[0] > 1e-5, cutsNothing[0].toExponential(2));
} else ok("*** the solver rows need the device *** -- NOT A PASS", false);

sec("4. IDENTITY: without opts.dat, the tree before the round");
{ const id = await H.identity(W, ENG);
  ok("!! step() and stepAsync() bit for bit: 3 HANG steps (h107-hang3) and 2 FOLD steps with pairs (h109-fold2, written before the build)", id.ok, J(id)); }

{ const a = [1, 2, 3], NaNs = [NaN, 0];
  ok("!! the bit comparison: equal arrays are the same; one differing entry, a different length, -0 against 0 are not; NaN is itself",
     H.same(a, [1, 2, 3]) && !H.same(a, [1, 2, 4]) && !H.same(a, [9, 2, 3]) && !H.same(a, [1, 2]) && !H.same([0], [-0]) && H.same(NaNs, [NaN, 0])); }

sec("5. TIMING ON A FAKE CLOCK");
{ let clock = 0; const tm = await H.timing(async () => { clock += 10; }, 4, () => clock++);
  ok("!! the kernel's time is (4 x 10 + 1) / 4 = 10.25 ms a call on a clock that ticks 1 a reading and 10 a call, on 11,218 pairs", tm.kernelMs === 10.25 && tm.pairs === 11218, J(tm)); }

sec("6. VERDICT AND CHECKS");
const good = () => ({ nedo: [{ case: "through", cut: 45, nedoCut: 45, sameCut: true, positions: 1e-7 }, { case: "graze", cut: 27, nedoCut: 27, sameCut: true, positions: 2e-7 }, { case: "apart", cut: 0, nedoCut: 0, sameCut: true, positions: 0 }],
    states: [1, 2, 3].map((k) => ({ state: "s" + k, pairs: 100, cutPort: 5, cutKernel: 5, cutDiffer: 0, positions: 5e-8 })), solver: [1e-7, 2e-7, 3e-7], identity: { ok: true } });
ok("!! all four checks: WGSL DAT: PORTED", H.verdictOf(good()).line === "WGSL DAT: PORTED");
const broke = (f, want, name) => { const r = good(); f(r); const v = H.verdictOf(r).line; ok("!! " + name + " -> " + want, v === want, v); };
broke((r) => { r.nedo[0].positions = 1.01e-6; }, "WGSL DAT: NOT PORTED -- check 1", "a NeDO case 1.01e-6 m off");
broke((r) => { r.nedo[1].positions = 1e-6; }, "WGSL DAT: PORTED", "a NeDO case exactly 1e-6 m off (the bound is inclusive)");
broke((r) => { r.nedo[0].sameCut = false; }, "WGSL DAT: NOT PORTED -- check 1", "a different set of cut vertices");
broke((r) => { r.nedo[0].cut = 44; }, "WGSL DAT: NOT PORTED -- check 1", "44 cut where NeDO cut 45");
broke((r) => { r.nedo.pop(); }, "WGSL DAT: NOT PORTED -- check 1", "two cases, not three");
broke((r) => { r.states[2].positions = 1.01e-6; }, "WGSL DAT: NOT PORTED -- check 2", "the third state 1.01e-6 m off");
broke((r) => { r.states[1].positions = 1e-6; }, "WGSL DAT: PORTED", "a state exactly 1e-6 m off (inclusive)");
broke((r) => { r.solver[0] = 1e-5; }, "WGSL DAT: PORTED", "a solver step exactly 1e-5 m off (inclusive)");
broke((r) => { r.states[0].positions = NaN; }, "WGSL DAT: NOT PORTED -- check 2", "a NaN position");
broke((r) => { r.states[1].pairs = 0; }, "WGSL DAT: NOT PORTED -- check 2", "a state with no pairs (nothing was asked)");
broke((r) => { r.states.pop(); }, "WGSL DAT: NOT PORTED -- check 2", "two states, not three");
broke((r) => { r.solver[1] = 1.01e-5; }, "WGSL DAT: NOT PORTED -- check 3", "a solver step 1.01e-5 m off");
broke((r) => { r.solver[2] = NaN; }, "WGSL DAT: NOT PORTED -- check 3", "a NaN solver step");
broke((r) => { r.solver.pop(); }, "WGSL DAT: NOT PORTED -- check 3", "two solver steps, not three");
broke((r) => { r.identity.ok = false; r.nedo[0].positions = 1; }, "NOT WEIGHED -- check 4", "identity broken (and check 1 too: identity wins)");
broke((r) => { delete r.identity; }, "NOT WEIGHED -- check 4", "identity never run");

sec("7. REPORT");
{ const r = good(); r.timing = { portMs: 26.3, kernelMs: 23.9, pairs: 11218 }; r.adapter = "google / swiftshader"; r.floor = [3.2e-5, 1e-5, 2e-5]; const L = H.report(r);
  ok("!! the report leads with the verdict, has one line a check, and the timing line names the adapter and says it is not graded",
     L[0] === "WGSL DAT: PORTED" && L.filter((l) => /^  check \d (PASS|FAIL)/.test(l)).length === 4 && /reported, not graded; google \/ swiftshader\): port 26\.3 ms a call, kernel 23\.9 ms, 11218 pairs/.test(L[6]) &&
     /rounded to float32, in the same solver \(reported, not graded\): 3\.20e-5, 1\.00e-5, 2\.00e-5 m/.test(L[5]), L[5] + " | " + L[6]); }

// v4944 (definitionGates): checksOf and portFloat32 are imported by H111 and H113, so they are exercised here by name.
// SABOTAGE, restored (isolated copy): portFloat32 without its Math.fround -> its row red by name (and the solver row beside it);
// check 4 passing unconditionally -> the checksOf row red by name, with the two identity verdict rows.
{ const c = H.checksOf(good()), noId = (() => { const r = good(); r.identity = { ok: false }; return H.checksOf(r); })();
  ok("!! checksOf: four checks numbered 1-4, all passing on the good result; taking the identity away fails check 4 alone",
     c.map((q) => q.id).join() === "1,2,3,4" && c.every((q) => q.pass) && noId.map((q) => q.pass).join() === "true,true,true,false"); }
{ const x0 = new Float64Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0.2, 0.2, 0.1]), d = new Float64Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -0.2]);
  const args = [x0, d, { vt: [[3, 0]], ee: [] }, new Uint32Array([0, 1, 2]), new Uint32Array([0, 1, 1, 2, 0, 2]), 0.5];
  const a = await H.port(...args), b = await H.portFloat32(...args);
  ok("!! portFloat32 is the port's fractions rounded to float32, entry for entry, on a vertex driven through a triangle (the port cuts it)",
     a.length === 4 && a[3] < 1 && b.length === 4 && b.every((q, i) => q === Math.fround(a[i])), J([...a]) + " -> " + J([...b])); }

console.log("\nheadToHead109-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
