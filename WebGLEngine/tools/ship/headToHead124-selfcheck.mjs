// WebGLEngine/tools/ship/headToHead124-selfcheck.mjs -- H124's library (tools/ship/headToHead124.mjs): H123 re-graded with a
// stronger yardstick (friction differenced vertex by vertex, then a polish on NeDO's own gradient field).
//
// The vertex-wise difference agrees with the energy's totals; the polish never raises the field, leaves a point already at its
// target alone, and finishes the fixed point on a contact step from DRAPE's own trajectory without moving it more than 1e-6 m;
// the loads are re-read at the polished point; the gap is 0 there and 1 at the start; runArm from step 20 grades a stand-in
// that returns the fixed point 0; the five checks fail by name at their edges; the verdict; the command is export-free.
//
// SABOTAGE LOG (each in a separate git worktree, never the live tree):
//   S1 the vertex-wise friction difference reading one point twice -> rows 1, 2 and 5 red by name.
//   S2 the polish keeping a step that doubles the field -> first NOT caught (row 3 read only the end); the polish now returns
//      its trace of kept residuals and row 3 asks that each falls -> row 3 red by name.
//   S3 the fixed point returning the loop's loads, not the polished point's -> row 2 red by name.
//   S4 check 1's share at 99 percent -> row 6 red by name.
//   S5 check 2's move at 1e-5 m -> rows 6 and 7 red by name.
//   S6 check 2 dropped -> rows 6 and 7 red by name.
//   S7 runArm grading with H123's frozenGap (friction differenced by totals) -> not caught, and harmless at the scale read:
//      the two differences agree to about 1e-12 relative on row 1's step, far below the key.
//   S8 the polish skipped -> rows 2 and 3 red by name.
//   S9 the polish stopping at 1e-8 instead of 1e-9 -> row 2 red by name.
import fs from "node:fs";
import * as H from "./headToHead124.mjs";
import * as H123 from "./headToHead123.mjs";
import * as X96 from "./headToHead96.mjs";
import { evaluate, freeGradient } from "../../physics/xpbd/incrementalPotential.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const mx = (a) => a.reduce((m, q) => Math.max(m, Math.abs(q)), 0);

// A contact step from DRAPE's own trajectory: the H101 reference run 20 steps from rest.
const scene = X96.sceneOf("DRAPE"), model = X96.modelOf(scene), m0 = H.frictionless(scene);
let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
for (let n = 0; n < 20; n++) { const q = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, q.ctx, q.x0, X96.REFERENCES.h101); for (let i = 0; i < x.length; i++) v[i] = (r.x[i] - x[i]) / X96.DT; x = r.x; }
const p = X96.stepProblem(scene, x, v, 20);

{ const L = H.loadsOf(model.n, p.x0, p.ctx), e = H.frozenEnergy(m0, p.ctx, L), old = H123.frozenEnergy(m0, p.ctx, L);
  const y = Float64Array.from(p.x0); for (let i = 0; i < y.length; i++) y[i] += 1e-4 * Math.sin(5 * i);
  const d = e.difference(y, p.x0), t = e.evaluate(y).total - e.evaluate(p.x0).total, o = old.difference(y, p.x0);
  ok("1 the vertex-wise difference agrees with the energy's totals and with H123's (friction in contact on this step)",
     [...L].some((q) => q > 0) && d !== 0 && Math.abs(d - t) <= 1e-9 * Math.abs(t) && Math.abs(d - o) <= 1e-12 * Math.abs(o),
     `${d.toExponential(6)} vs totals ${t.toExponential(6)} vs H123 ${o.toExponential(6)}`); }

const fp = H.fixedPoint(model, m0, p.ctx, p.x0);
ok("2 the polished fixed point on that step: NeDO's gradient <= 1e-9 there, no worse than the loop's, moved at most 1e-6 m, loads re-read at the polished point",
   fp.converged && fp.residual <= H.POLISH.target && fp.residual <= fp.loopResidual && fp.move <= H.BAR.move && fp.loads.every((q, i) => q === H.loadsOf(model.n, fp.x, p.ctx)[i]),
   `loop ${fp.loopResidual.toExponential(2)} -> ${fp.residual.toExponential(2)}, moved ${fp.move.toExponential(2)} m, rounds ${fp.rounds}`);
{ const again = H.polish(model, p.ctx, fp.x), F = (y) => mx(freeGradient(model, evaluate(model, y, p.ctx, { gradient: "nedo" }).grad));
  const rough = Float64Array.from(fp.x); for (let i = 0; i < rough.length; i++) if (!model.pinned[Math.floor(i / 3)]) rough[i] += 1e-7 * Math.cos(3 * i);
  const pr = H.polish(model, p.ctx, rough);
  ok("3 the polish leaves a point already at its target alone, and from a nudged point lowers the field at every kept step",
     again.iterations === 0 && again.x.every((q, i) => q === fp.x[i]) && pr.residual <= F(rough) && pr.residual === F(pr.x) &&
     pr.trace.length > 2 && pr.trace[0] === F(rough) && pr.trace.every((q, i) => i === 0 || q < pr.trace[i - 1]), `nudged ${F(rough).toExponential(2)} -> ${pr.residual.toExponential(2)} in ${pr.iterations}`); }
ok("4 graded in its own energy the polished point is 0 and the start 1",
   H.frozenGap(m0, p.ctx, fp, fp.x, p.x0) === 0 && Math.abs(H.frozenGap(m0, p.ctx, fp, p.x0, p.x0) - 1) < 1e-12);
{ const arm = { id: "FIXED", make: (sc, md) => (xx, vv, n) => { const q = X96.stepProblem(sc, xx, vv, n), f = H.fixedPoint(md, H.frictionless(sc), q.ctx, q.x0); return { x: f.x, v: f.x.map((c, i) => (c - xx[i]) / X96.DT) }; } };
  const r = H.runArm(arm, 2, scene, { x, v, n: 20 });
  ok("5 runArm from step 20 (in contact): a stand-in that returns the fixed point grades 0 frozen and above 0 full, with its polish moves recorded",
     r.ran === 2 && r.finite && r.pins && r.frozen.every((g) => g === 0) && r.full.every((g) => g > 1e-6) && r.move.length === 2 && r.move.every((m) => m <= H.BAR.move) && r.fixed.every((f) => f <= H.ACCEPT),
     JSON.stringify({ frozen: r.frozen, full: r.full, move: r.move })); }

const arm = (over = {}) => ({ arm: "x", steps: 300, ran: 300, finite: true, pins: true, full: Array(300).fill(0.02), frozen: Array(300).fill(1e-4), residual: Array(300).fill(1e-3), fixed: Array(300).fill(1e-9), move: Array(300).fill(1e-10), ...over });
const control = Array(300).fill(0.02);
const table = (mut = {}) => ({ 5: arm(mut[5]), 10: arm(mut[10]), 20: arm(mut[20]) });
const failed = (t, c = control) => H.checksOf(t, c).failed.join(",");
const misses = (m) => [...Array(m).fill(2e-8), ...Array(300 - m).fill(1e-9)];
ok("6 each check fails by name: fewer than 99.5% at 1e-8 (one miss in 300 passes, two fail) or a step over 5e-8 (1); a polish move over 1e-6 m (2); the control off by more than 1% (3); not finite, a pin, a short run (4); a frozen gap below -1e-6 (5)",
   failed(table()) === "" && failed(table({ 10: { fixed: misses(1) } })) === "" && failed(table({ 10: { fixed: misses(2) } })) === "1" &&
   failed(table({ 5: { fixed: [6e-8, ...Array(299).fill(1e-9)] } })) === "1" &&
   failed(table({ 20: { move: [1.1e-6, ...Array(299).fill(0)] } })) === "2" && failed(table({ 20: { move: [1e-6, ...Array(299).fill(0)] } })) === "" &&
   failed(table(), control.map((g, i) => (i === 3 ? g * 1.011 : g))) === "3" && failed(table(), control.map((g, i) => (i === 3 ? g * 1.009 : g))) === "" && failed(table(), control.slice(1)) === "3" &&
   failed(table({ 5: { finite: false } })) === "4" && failed(table({ 10: { pins: false } })) === "4" && failed(table({ 20: { ran: 299 } })) === "4" &&
   failed(table({ 5: { frozen: [-2e-6, ...Array(299).fill(1e-4)] } })) === "5" && failed(table({ 5: { frozen: [-5e-7, ...Array(299).fill(1e-4)] } })) === "");
{ const v2 = H.verdictOf(table({ 5: { frozen: Array(300).fill(0.011) }, 10: { frozen: [0.2, ...Array(299).fill(1e-4)] } }), control);
  const v3 = H.verdictOf(table({ 5: { frozen: Array(300).fill(0.01) }, 10: { frozen: [0.1, ...Array(299).fill(1e-4)] } }), control);
  const h123 = { table: { 5: arm({ frozen: [0.147, ...Array(299).fill(1e-4)] }), 10: arm(), 20: arm() } };
  ok("7 the verdict at the key's edges, NOT WEIGHED naming the check, and the report setting H123's largest beside each arm",
     v2.accepted.join() === "20" && v3.accepted.join() === "5,10,20" && /FIRST STEP OVER 0\.1: none \/ 0 \/ none/.test(v2.line) &&
     H.verdictOf(table({ 20: { move: [1e-5, ...Array(299).fill(0)] } }), control).line === "NOT WEIGHED: check 2 failed" &&
     H.report({ table: table() }, control, h123)[1].includes("(H123 largest 1.47e-1)"), v2.line); }

{ const src = fs.readFileSync(new URL("./headToHead124Cmd.mjs", import.meta.url), "utf8");
  ok("8 the command is export-free, writes head-to-head124.json (a short run beside it), reads the control from H121's file and H123's for the report",
     !/^export /m.test(src) && /"head-to-head124\.json"/.test(src) && /"head-to-head124-short\.json"/.test(src) && /head-to-head121\.json/.test(src) && /head-to-head123\.json/.test(src) && /\.table\[H\.CONTROL\.iterations\]\.gaps/.test(src)); }

console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
process.exitCode = fails ? 1 : 0;
