// WebGLEngine/tools/ship/headToHead129-selfcheck.mjs -- H129: NeDO's network in WebAssembly SIMD (physics/learned/
// nedoNetSimd.mjs), bit-identical, and its round library (tools/ship/headToHead129.mjs).
//
// The generated module validating; the SIMD network bit-identical to nedoNet.forward on H97's fixtures and to
// nedoNetFast on sheets with an odd vertex count (the one-row path) and an even one; three solver steps bit-identical;
// the checks failing by name on synthetic results; the verdict's 1.5x edge; NOT RUN never weighed; the command.
//
// SABOTAGE LOG (2026-12-15, in a separate worktree at c1d0185f8, never the live tree):
//   U1 the inner product as p*w + acc instead of acc + p*w -> 0 red, and harmless: IEEE addition is commutative, so
//      the two give the same bits (H126's S1, the same finding).
//   U2 the accumulators starting at the bias instead of 0 -> rows 2, 3, 4 red by name.
//   U3 an odd last row never run (no l1 call) -> rows 2, 3, 4 red by name.
//   U4 the second row multiplied by the first row's input -> rows 2, 3, 4 red by name.
//   U5 the weights copied untransposed -> rows 2, 3, 4 red by name.
//   U6 the verdict's edge as > 1.5 instead of >= -> row 6 red by name.
//   U7 check 3 not reading the load when timing began -> row 5 red by name.
//   U8 check 2 not asking for 300 steps -> row 5 red by name.
import fs from "node:fs";
import * as H from "./headToHead129.mjs";
import * as X96 from "./headToHead96.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { loadWeights, forward } from "../../physics/learned/nedoNet.mjs";
import { makeFastForward } from "../../physics/learned/nedoNetFast.mjs";
import { moduleBytes, simdAvailable, makeSimdForward } from "../../physics/learned/nedoNetSimd.mjs";
import { outputsIdentical, sheetModel } from "./headToHead126.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const dir = new URL("../../physics/learned/nedo/", import.meta.url), m = JSON.parse(fs.readFileSync(new URL(C.WEIGHTS_FILES.manifest, dir), "utf8"));
const W = loadWeights(m, new Uint8Array(fs.readFileSync(new URL(C.WEIGHTS_FILES.bin, dir))));

{ const b = moduleBytes(2), mod = WebAssembly.validate(b) ? new WebAssembly.Module(b) : null, ex = mod ? WebAssembly.Module.exports(mod).map((e) => e.name + ":" + e.kind).join(",") : "";
  ok("1 the generated module validates (WebAssembly with 128-bit SIMD) and exports its memory m and the two linear kernels l2 (row pairs) and l1 (one row)",
     simdAvailable() === true && !!mod && ex === "m:memory,l2:function,l1:function", ex); }

{ const fx = JSON.parse(fs.readFileSync(new URL("./nedo-fixtures.json", import.meta.url), "utf8")), r = H.fixtureIdentity(fx, W);
  ok("2 bit-identical to nedoNet.forward on every one of H97's network fixtures", r.length >= 3 && r.every((c) => c.identical), r.map((c) => c.case + " " + c.identical).join(", ")); }

{ const rows = [21, 4, 2].map((side) => {
    const { n, model, graph } = sheetModel(side), f = makeFastForward(W, n, graph), s = makeSimdForward(W, n, graph);
    const inp = { gradient: new Float64Array(3 * n).map((_, i) => Math.sin(1.3 * i)), lastGradient: new Float64Array(3 * n).map((_, i) => 0.2 * Math.cos(0.9 * i)), lastUpdate: new Float64Array(3 * n).map((_, i) => 3e-4 * Math.sin(i)), logScale: [-6.1, -7.3, -8.2] };
    const a = f(inp, model.pinned), b = s(inp, model.pinned), b2 = s(inp, model.pinned);
    return { side, n, same: outputsIdentical(a, b) && outputsIdentical(b, b2), plain: side === 4 ? outputsIdentical(forward(W, inp, model.pinned, graph), b) : true };
  });
  ok("3 bit-identical to nedoNetFast on sheets of 441 (odd: the one-row kernel runs the last row), 16 and 4 vertices, and to nedoNet.forward on 16; a second call on the same buffers gives the same bits",
     rows.every((r) => r.same && r.plain), rows.map((r) => `${r.n}: ${r.same && r.plain}`).join(", ")); }

{ const t = await H.trajectoryIdentity("TWIST", W, 3, 5);
  ok("4 three steps of TWIST at 5 iterations through nedoSolver: the plain network and the SIMD one give the same positions and velocities bit for bit", t.identical && t.steps === 3, `first difference ${t.firstDiff}`); }

const good = () => ({ cores: 4, startLoad: 0.4, waitedS: 0, fixtures: [{ case: "a", identical: true }, { case: "b", identical: true }, { case: "c", identical: true }], contact: { identical: true },
    trajectories: X96.SCENES.map((s) => ({ scene: s, steps: H.STEPS, iterations: 10, identical: true })),
    timing: H.SIDES.map((s) => ({ side: s, n: s * s, reps: H.REPS, fast: 30, simd: 15, factor: 2, maxLoad: 0.5 })) });
{ const fail = (mut) => { const r = good(); mut(r); return H.checksOf(r).failed.join(","); };
  ok("5 each check fails by name: a fixture or the contact case different (1), a sheet missing, short or different (2), the load at the start at or above 1.0 or a reading at or above half the cores (3), a size missing or with fewer calls (4); a good result fails none",
     fail(() => {}) === "" && fail((r) => { r.fixtures[1].identical = false; }) === "1" && fail((r) => { r.contact.identical = false; }) === "1" && fail((r) => { r.trajectories.pop(); }) === "2" &&
     fail((r) => { r.trajectories[0].steps = 299; }) === "2" && fail((r) => { r.trajectories[2].identical = false; }) === "2" && fail((r) => { r.startLoad = 1.0; }) === "3" &&
     fail((r) => { r.timing[2].maxLoad = 2.0; }) === "3" && fail((r) => { r.timing.pop(); }) === "4" && fail((r) => { r.timing[0].reps = 19; }) === "4"); }

{ const at = (f, s) => { const r = good(); r.timing[0].fast = f; r.timing[0].simd = s; return H.verdictOf(r); };
  const a = at(30, 20), b = at(30, 20.01), nr = H.verdictOf({ ...good(), notRun: "the box stayed busy" });
  ok("6 the verdict: FASTER at exactly 1.5x at 21 x 21, NOT FASTER just under it; every size reported; NOT RUN is never weighed",
     a.weighed && a.faster && /^FASTER AT 21 x 21: 1\.50x/.test(a.line) && b.weighed && !b.faster && /^NOT FASTER/.test(b.line) && /81 x 81: 2\.00x/.test(a.line) && !nr.weighed && /^NOT RUN/.test(nr.line) && H.FASTER === 1.5 && H.QUIET === 1.0, a.line); }

{ const cmd = fs.readFileSync(new URL("./headToHead129Cmd.mjs", import.meta.url), "utf8");
  const children = cmd.indexOf("Promise.all(X96.SCENES.map"), wait = cmd.indexOf("while (os.loadavg()[0] >= H.QUIET)"), timed = cmd.indexOf("timing: H.timing(W)");
  ok("7 the command is export-free, runs the three trajectories in parallel children first, then waits for the load to fall below QUIET (NOT RUN after 900 s), then times; a short run writes -short.json",
     !/\nexport /.test(cmd) && children > 0 && wait > children && timed > wait && /notRun: `the one-minute load stayed at or above/.test(cmd) && /SHORT \? "head-to-head129-short\.json" : "head-to-head129\.json"/.test(cmd)); }

console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
process.exitCode = fails ? 1 : 0;
