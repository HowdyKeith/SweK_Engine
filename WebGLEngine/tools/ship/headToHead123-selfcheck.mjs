// WebGLEngine/tools/ship/headToHead123-selfcheck.mjs -- H123's library (tools/ship/headToHead123.mjs): DRAPE graded against
// NeDO's own fixed point.
//
// The frozen-load energy's gradient is the "nedo" gradient at its own loads and its difference() agrees with its totals; the
// fixed point converges on a contact step and grades itself 0 and the start 1; H96's L-BFGS is bit-identical with and without
// an energy handed in; a stand-in arm that returns the fixed point grades 0 frozen; the four checks fail by name; the key's
// edges; the command is export-free.
//
// SABOTAGE LOG (each in a separate git worktree, never the live tree):
//   S1 the frozen energy's gradient given friction's load derivative (the exact gradient) -> rows 1 and 3 red by name.
//   S2 the fixed point not re-freezing the loads at its answer -> row 3 red by name.
//   S3 check 1's share at 90 percent -> row 7 red by name.
//   S4 the control's tolerance at 2 percent -> row 7 red by name.
//   S5 check 4's floor at -1e-5 -> row 7 red by name.
//   S6 the key read strictly (median < 0.01, largest < 0.1) -> row 8 red by name.
//   S7 H96's L-BFGS Armijo test on total energies instead of difference() -> first NOT caught (both of row 5's paths ran the
//      same broken code); row 5 now pins the default path's answer on its step as a digest, recorded with the L-BFGS from
//      before the optional energy was added and unchanged after it -> rows 5 and 6 red by name.
//   S8 runArm's frozen gap read from the full-energy reference -> first NOT caught (row 6 ran from rest, where the two
//      references agree); runArm now takes a start state and row 6 runs from step 20, in contact -> row 6 red by name.
//   S9 runArm ignoring the start state's step index -> not caught, and harmless on DRAPE: the index only sets pin targets,
//      and DRAPE has no pins.
import fs from "node:fs";
import { createHash } from "node:crypto";
const DIGEST = "1cc54b8875237557";
import * as H from "./headToHead123.mjs";
import * as X96 from "./headToHead96.mjs";
import { evaluate, difference, freeGradient } from "../../physics/xpbd/incrementalPotential.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const mx = (a) => a.reduce((m, q) => Math.max(m, Math.abs(q)), 0);

// A contact step from DRAPE's own trajectory: the H101 reference run 20 steps from rest (first contact is step 11).
// Hand-made contact states (the sheet pulled onto a shell 1.5 mm off the sphere, moving at 0.05 or 0.3 m/s) did NOT converge
// in 40 freeze-and-solve rounds (residual 6.7e-5 and 8.6e-7): the fixed point is not found everywhere, which check 1 of the
// round grades on the real run.
const scene = X96.sceneOf("DRAPE"), model = X96.modelOf(scene), m0 = H.frictionless(scene);
let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
for (let n = 0; n < 20; n++) { const q = X96.stepProblem(scene, x, v, n), r = X96.lbfgs(model, q.ctx, q.x0, X96.REFERENCES.h101); for (let i = 0; i < x.length; i++) v[i] = (r.x[i] - x[i]) / X96.DT; x = r.x; }
const p = X96.stepProblem(scene, x, v, 20), L = H.loadsOf(model.n, x, p.ctx);
const contacts = [...L].filter((q) => q > 0).length;

{ const y = Float64Array.from(p.x0); for (let i = 0; i < y.length; i++) y[i] += 1e-4 * Math.sin(7 * i);
  const Ly = H.loadsOf(model.n, y, p.ctx), e = H.frozenEnergy(m0, p.ctx, Ly);
  const gF = freeGradient(model, e.evaluate(y).grad), gN = freeGradient(model, evaluate(model, y, p.ctx, { gradient: "nedo" }).grad), gX = freeGradient(model, evaluate(model, y, p.ctx, { gradient: "exact" }).grad);
  const d = gF.map((q, i) => q - gN[i]), dx = gF.map((q, i) => q - gX[i]);
  ok("1 at its own loads the frozen energy's gradient IS the gradient NeDO is fed (and is not the exact one) on a step with contact",
     contacts > 10 && mx(d) <= 1e-12 * mx(gN) && mx(dx) > 1e-6 * mx(gX), `contacts ${contacts}, |frozen - nedo| ${mx(d).toExponential(2)}, |frozen - exact| ${mx(dx).toExponential(2)}`);
  const z = Float64Array.from(y); z[100] += 2e-4;
  const dd = e.difference(z, y), dt = e.evaluate(z).total - e.evaluate(y).total;
  ok("2 its difference() agrees with its totals, friction included", Math.abs(dd - dt) <= 1e-9 * Math.max(Math.abs(dt), 1e-12) + 1e-15 && dd !== 0, `${dd.toExponential(4)} vs ${dt.toExponential(4)}`); }

const fp = H.fixedPoint(model, m0, p.ctx, p.x0);
ok("3 the fixed point converges on that step: the \"nedo\" gradient there <= 1e-8, the loads are its own", fp.converged && fp.residual <= H.ACCEPT && fp.loads.every((q, i) => q === H.loadsOf(model.n, fp.x, p.ctx)[i]),
   `rounds ${fp.rounds}, residual ${fp.residual.toExponential(2)}`);
ok("4 graded in its own energy the fixed point is 0 and the start 1; another point is positive",
   H.frozenGap(m0, p.ctx, fp, fp.x, p.x0) === 0 && Math.abs(H.frozenGap(m0, p.ctx, fp, p.x0, p.x0) - 1) < 1e-12 && H.frozenGap(m0, p.ctx, fp, p.x0.map((q, i) => 0.5 * (q + fp.x[i])), p.x0) > 0);
{ const a = X96.lbfgs(model, p.ctx, p.x0, X96.REFERENCES.h101), b = X96.lbfgs(model, p.ctx, p.x0, X96.REFERENCES.h101, { evaluate: (y) => evaluate(model, y, p.ctx, { gradient: "exact" }), difference: (s, t) => difference(model, s, t, p.ctx) });
  // The default path's answer on this step, pinned as a digest (recorded 2026-12-11, before and after the optional energy was added).
  const digest = createHash("sha256").update(Buffer.from(a.x.buffer)).digest("hex").slice(0, 16);
  ok("5 H96's L-BFGS is bit-identical with no energy and with its own energy handed in, and its answer matches the recorded digest; the frozen one finds another point",
     digest === DIGEST && a.x.every((q, i) => q === b.x[i]) && a.iterations === b.iterations && mx(a.x.map((q, i) => q - fp.x[i])) > 1e-9, `digest ${digest}, |full - fixed| ${mx(a.x.map((q, i) => q - fp.x[i])).toExponential(2)}`); }

{ // A stand-in arm that steps to the fixed point: frozen gaps 0, two steps.
  const arm = { id: "FIXED", make: (sc, md) => (xx, vv, n) => { const q = X96.stepProblem(sc, xx, vv, n), f = H.fixedPoint(md, H.frictionless(sc), q.ctx, q.x0); return { x: f.x, v: f.x.map((c, i) => (c - xx[i]) / X96.DT) }; } };
  const r = H.runArm(arm, 2, scene, { x, v, n: 20 });
  ok("6 runArm, from step 20 (in contact): a stand-in that returns the fixed point grades 0 frozen and above 0 in the full energy, finite, pins held",
     r.ran === 2 && r.finite && r.pins && r.frozen.every((g) => g === 0) && r.full.every((g) => g > 1e-6) && r.fixed.every((f) => f <= H.ACCEPT), JSON.stringify({ frozen: r.frozen, full: r.full })); }

// Fabricated tables for the checks and the verdict.
const arm = (over = {}) => ({ arm: "x", steps: 300, ran: 300, finite: true, pins: true, full: Array(300).fill(0.02), frozen: Array(300).fill(1e-4), residual: Array(300).fill(1e-3), fixed: Array(300).fill(1e-9), ...over });
const control = Array(300).fill(0.02);
const table = (mut = {}) => ({ 5: arm(mut[5]), 10: arm(mut[10]), 20: arm(mut[20]) });
const failed = (t, c = control) => H.checksOf(t, c).failed.join(",");
ok("7 each check fails by name: fixed point short of 95% or a step over 5e-8 (1), the control off by more than 1% or shorter (2), not finite / a pin / short run (3), a frozen gap below -1e-6 (4)",
   failed(table()) === "" &&
   failed(table({ 10: { fixed: [...Array(16).fill(2e-8), ...Array(284).fill(1e-9)] } })) === "1" && failed(table({ 10: { fixed: [...Array(15).fill(2e-8), ...Array(285).fill(1e-9)] } })) === "" &&
   failed(table({ 5: { fixed: [6e-8, ...Array(299).fill(1e-9)] } })) === "1" &&
   failed(table(), control.map((g, i) => (i === 7 ? g * 1.011 : g))) === "2" && failed(table(), control.map((g, i) => (i === 7 ? g * 1.009 : g))) === "" && failed(table(), control.slice(1)) === "2" &&
   failed(table({ 20: { full: [null, ...Array(299).fill(0.02)] } })) === "2" &&
   failed(table({ 5: { finite: false } })) === "3" && failed(table({ 10: { pins: false } })) === "3" && failed(table({ 20: { ran: 299 } })) === "3" &&
   failed(table({ 5: { frozen: [-2e-6, ...Array(299).fill(1e-4)] } })) === "4" && failed(table({ 5: { frozen: [-5e-7, ...Array(299).fill(1e-4)] } })) === "");
{ const v1 = H.verdictOf(table(), control), v2 = H.verdictOf(table({ 5: { frozen: Array(300).fill(0.011) }, 10: { frozen: [0.2, ...Array(299).fill(1e-4)] } }), control);
  const v3 = H.verdictOf(table({ 5: { frozen: Array(300).fill(0.01) }, 10: { frozen: [0.1, ...Array(299).fill(1e-4)] } }), control);
  ok("8 the verdict: the key's edges (median 0.01 and largest 0.1 accepted, a hair over refused), the first step over 0.1, NOT WEIGHED naming the check",
     v1.accepted.join() === "5,10,20" && v2.accepted.join() === "20" && v3.accepted.join() === "5,10,20" && /FIRST STEP OVER 0\.1: none \/ 0 \/ none/.test(v2.line) &&
     H.verdictOf(table({ 5: { pins: false } }), control).line === "NOT WEIGHED: check 3 failed" && H.report({ table: table({ 5: { pins: false } }) }, control)[0].includes("NOT WEIGHED"), v2.line); }

{ const src = fs.readFileSync(new URL("./headToHead123Cmd.mjs", import.meta.url), "utf8");
  ok("9 the command is export-free, writes head-to-head123.json (a short run beside it), and reads the control from H121's file",
     !/^export /m.test(src) && /"head-to-head123\.json"/.test(src) && /"head-to-head123-short\.json"/.test(src) && /head-to-head121\.json/.test(src) && /\.table\[H\.CONTROL\.iterations\]\.gaps/.test(src)); }

console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
process.exitCode = fails ? 1 : 0;
