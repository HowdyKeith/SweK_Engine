// WebGLEngine/tools/ship/headToHead111-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead111-selfcheck.mjs      (about a minute: short trajectories at 1-2 iterations, one GPU row, hand-built results)
//
// THE GATE OF tools/ship/headToHead111.mjs (Round H111 of brain/HEAD_TO_HEAD.md: the GPU DAT kernel against the float32 floor).
//   1 THE NOISE   2 THE WATCHED TRAJECTORY AND THE FLOOR   3 THE KERNEL ON A DEVICE (H109's 3 m/s state, NOT one of the run's three)
//   4 VERDICT AND CHECKS (each row broken)   5 REPORT
// SABOTAGE LOG (2026-12-10, an isolated worktree, the library restored and compared byte for byte): 12 sabotages, 9 red first. The three
//   null ones now have rows and were re-run red: one-sided noise (the noise row now asks for both directions), check 2's <= made <
//   (the 'exactly 3x' row used 3e-4 against 3 x 1e-4, which is not exact in binary; it now uses 1.5 against 0.5), and the count of
//   calls that cut (the state row now asks for exactly one, the step's first).
// NOT CHECKED here: the run's three speeds at 3 steps x 20 iterations (headToHead111Cmd.mjs run does them).
"use strict";
import fs from "node:fs";
import * as H from "./headToHead111.mjs";
import * as H9 from "./headToHead109.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";
import * as DW from "../../physics/learned/datWgsl.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import { resolveWebgpu, configureVulkanIcd, headlessGpuSkipReason, exitCleanly } from "./headlessGpu.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
process.on("uncaughtException", (e) => { ok("!! the gate ran to its end without throwing", false, e.stack); exitCleanly(1); });
process.on("unhandledRejection", (e) => { ok("!! the gate ran to its end without a rejected promise", false, e && e.stack); exitCleanly(1); });
const W = loadWeights(JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8")),
                      new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url))));
const J = JSON.stringify;

sec("1. THE NOISE");
ok("!! the registered constants: speeds 2, 4, 5 m/s, 3 steps x 20 iterations, calls within 1e-6 m, steps within 3x the floor, noise 2^-24, four seeds",
   J(H.SPEEDS) === "[2,4,5]" && H.STEPS === 3 && H.ITERS === 20 && H.CALL_BOUND === 1e-6 && H.FLOOR_RATIO === 3 && H.NOISE === 2 ** -24 && J(H.SEEDS) === "[1,2,3,4]");
{ const a = H.rng(7), b = H.rng(7), c = H.rng(8), xs = Array.from({ length: 1000 }, a), ys = Array.from({ length: 1000 }, b), zs = Array.from({ length: 5 }, c);
  ok("!! the generator repeats from its seed, differs between seeds, and stays in [0, 1) with a mean near 0.5",
     J(xs) === J(ys) && zs[0] !== xs[0] && xs.every((v) => v >= 0 && v < 1) && Math.abs(xs.reduce((s, v) => s + v, 0) / 1000 - 0.5) < 0.05); }
const st3 = H9.foldedState(3), sc3 = { faces: st3.model.faces, edges: st3.model.edges }, pairs3 = (await import("./headToHead107.mjs")).selfContactOf(st3.model).detect(st3.x);
const d3 = st3.v.map((q) => q * 1 / 300);
{ const p = SC.datFractions(st3.x, d3, pairs3, sc3.faces, sc3.edges, 0.85), q = await H.noisyPort(1)(st3.x, d3, pairs3, sc3.faces, sc3.edges, 0.85);
  const cut = [...p.keys()].filter((i) => p[i] < 1), rel = Math.max(...cut.map((i) => Math.abs(q[i] / p[i] - 1)));
  const up = cut.filter((i) => q[i] > p[i]).length, down = cut.filter((i) => q[i] < p[i]).length;
  ok("!! noise touches only cut fractions, by at most 2^-24 relative, in both directions", cut.length > 0 && [...p.keys()].every((i) => p[i] < 1 || q[i] === 1) && rel > 0 && rel <= 2 ** -24 * (1 + 1e-9) && up > 20 && down > 20,
     `${cut.length} cut (${up} up, ${down} down), worst ${rel.toExponential(3)}`); }
ok("!! the floor has five arms: float32 and four noise seeds", J(H.FLOOR_ARMS.map((a) => a[0])) === '["float32","noise-1","noise-2","noise-3","noise-4"]');

sec("2. THE WATCHED TRAJECTORY AND THE FLOOR (H109's 3 m/s state is not one of the run's speeds; 1 step, 2 iterations)");
const SHORT = { steps: 1, iterations: 2 };
{ const t = await H.trajectory(W, 3, H9.port, { ...SHORT, watch: true });
  ok("!! the port watched against itself: every call recorded at 0, and the first call cuts", t.calls.length >= 2 && t.calls.every((c) => c.pos === 0) && t.calls[0].cut > 0, J(t.calls)); }
{ const t = await H.trajectory(W, 3, H.noisyPort(9, 1e-3), { ...SHORT, watch: true });
  ok("!! an answer 1e-3 off relative is seen by the watch: its worst call is past 1e-6 m", Math.max(...t.calls.map((c) => c.pos)) > 1e-6, Math.max(...t.calls.map((c) => c.pos)).toExponential(2)); }
{ const row = await H.stateRow(W, 3, H9.port, SHORT);
  ok("!! a state row with the port as the 'kernel': gap 0, a floor above 0 from every arm, and calls counted",
     row.kernelGap.length === 1 && row.kernelGap[0] === 0 && row.floor[0] > 0 && Object.values(row.arms).every((a) => a[0] > 0) && row.calls >= 2 && row.callsCut === 1 && row.worstCall === 0,
     `floor ${row.floor[0].toExponential(2)}, arms ${J(Object.fromEntries(Object.entries(row.arms).map(([k, v]) => [k, v[0].toExponential(2)])))}`);
  ok("!! the floor is the largest arm", row.floor[0] === Math.max(...Object.values(row.arms).map((a) => a[0]))); }
ok("!! gaps are the largest coordinate difference per step", J(H.gapOf([[0, 1, 2], [5, 5]], [[0, 1.5, 1.75], [5, 4]])) === "[0.5,1]");

sec("3. THE KERNEL ON A DEVICE (H109's 3 m/s state, 1 step at 5 iterations)");
const skip = headlessGpuSkipReason();
if (skip) ok("*** node-webgpu reached a GPU *** -- NOT A PASS", false, skip);
else {
    configureVulkanIcd();
    const { mod } = resolveWebgpu(), inst = mod.create([]); globalThis.__h111Instance = inst; const G = mod.globals || globalThis;
    const dev = await (await inst.requestAdapter()).requestDevice(), gpu = DW.makeDatGpu(dev, { BufferUsage: G.GPUBufferUsage, MapMode: G.GPUMapMode });
    const t = await H.trajectory(W, 3, (...a) => gpu.fractions(...a), { steps: 1, iterations: 5, watch: true });
    ok("!! along a kernel-driven step, every DAT call is within 1e-6 m of the port on its own inputs", t.calls.length >= 5 && t.calls.every((c) => c.pos <= 1e-6), J(t.calls.map((c) => c.pos.toExponential(1))));
}

sec("4. VERDICT AND CHECKS");
const good = () => ({ states: H.SPEEDS.map((speed) => ({ speed, kernelGap: [1e-4, 2e-4, 3e-4], floor: [1e-4, 1e-4, 1e-4], arms: {}, calls: 60, callsCut: 3, worstCall: 1e-7 })), identity: { ok: true, gate: true } });
ok("!! all checks: WGSL DAT: PORTED", H.verdictOf(good()) === "WGSL DAT: PORTED", H.verdictOf(good()));
const broke = (f, want, name) => { const r = good(); f(r); const v = H.verdictOf(r); ok("!! " + name + " -> " + want, v === want, v); };
broke((r) => { r.states[1].worstCall = 1.01e-6; }, "WGSL DAT: NOT PORTED -- check 1", "a call 1.01e-6 m off");
broke((r) => { r.states[1].worstCall = 1e-6; }, "WGSL DAT: PORTED", "a call exactly 1e-6 m off (inclusive)");
broke((r) => { r.states[0].calls = 0; }, "WGSL DAT: NOT PORTED -- check 1", "a state with no calls watched");
broke((r) => { r.states[2].worstCall = NaN; }, "WGSL DAT: NOT PORTED -- check 1", "a NaN call");
broke((r) => { r.states.pop(); }, "WGSL DAT: NOT PORTED -- check 1", "two states, not three");
broke((r) => { r.states[2].kernelGap[2] = 3.01e-4; }, "WGSL DAT: NOT PORTED -- check 2", "a step 3.01x its floor");
broke((r) => { r.states[2].floor[1] = 0.5; r.states[2].kernelGap[1] = 1.5; }, "WGSL DAT: PORTED", "a step exactly 3x its floor (inclusive; 1.5 against 0.5, exact in binary)");
broke((r) => { r.states[0].floor[0] = 0; r.states[0].kernelGap[0] = 0; }, "WGSL DAT: NOT PORTED -- check 2", "a floor of 0 (nothing measured)");
broke((r) => { r.states[0].kernelGap[0] = NaN; }, "WGSL DAT: NOT PORTED -- check 2", "a NaN step");
broke((r) => { r.states[1].kernelGap.pop(); }, "WGSL DAT: NOT PORTED -- check 2", "two steps, not three");
broke((r) => { r.identity.ok = false; r.states[0].worstCall = 1; }, "NOT WEIGHED -- check 3", "identity broken (and check 1: identity wins)");
broke((r) => { r.identity.gate = false; }, "NOT WEIGHED -- check 3", "H109's gate red");
broke((r) => { delete r.identity; }, "NOT WEIGHED -- check 3", "identity never run");

sec("5. REPORT");
{ const r = good(); r.states[0].arms = { float32: [1e-4, 2e-4, 3e-4] }; const L = H.report(r);
  ok("!! the report: verdict first, three check lines, the ratio per step, and a floor-arms line a state",
     L[0] === "WGSL DAT: PORTED" && L.filter((l) => /^  check [123] (PASS|FAIL)/.test(l)).length === 3 && /2 m\/s: 1\.00e-4\/1\.00e-4 = 1\.00x, 2\.00e-4\/1\.00e-4 = 2\.00x/.test(L[2]) && /^  2 m\/s floor arms: float32 1\.00e-4\/2\.00e-4\/3\.00e-4/.test(L[4]) && L.length === 7, J(L)); }

console.log("\nheadToHead111-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
exitCleanly(fails ? 1 : 0);
