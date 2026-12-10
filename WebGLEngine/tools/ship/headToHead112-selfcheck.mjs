// WebGLEngine/tools/ship/headToHead112-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead112-selfcheck.mjs      (a second: H106's fixtures, the copy with three roundings, hand-built tables)
//
// THE GATE OF tools/ship/headToHead112.mjs (Round H112 of brain/HEAD_TO_HEAD.md: H106's CLEAR gap in float32).
//   1 THE COPY (bit for bit with no rounding; every operation rounded once)   2 VERDICT AND CHECKS   3 REPORT
// SABOTAGE LOG (2026-12-10, an isolated worktree, the library restored and compared byte for byte): 12 sabotages, 8 red first (the
//   rounding count catches any rounding left out; the verdict rows catch the bounds and the identity flag). The ALL32 arm unrounded in
//   table() was null (the gate never called table()); it now has a row on a made-up fixture, so the real gaps stay the run's, and is red.
//   Three stay alive and are EQUIVALENT, said plainly: (a) gbx + gcx + gex reassociated -- ge is a vector parallel to the edge projected
//   off it, about 1e-17, so the order almost never moves a bit, not even on the jittered sheets; (b) the collapsed-triangle line
//   'derivative = slope' -- with the guard at 1e-20, (bulk (sqrt(1e-20) - 1) - muS) / (2 sqrt(1e-20)) IS slope's formula; (c) the
//   zero-length-edge test -- a shared edge under 1e-6 m drives both triangle normals under 1e-6 on any sheet this size, so al and bl
//   already skip it. The jittered and collapsed identity rows stay: they hold the copy to evaluate() off the fixtures' own states.
"use strict";
import fs from "node:fs";
import * as H from "./headToHead112.mjs";
import * as IP from "../../physics/xpbd/incrementalPotential.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-contact-fixtures.json", import.meta.url), "utf8"));
const clear = FX.contact.find((c) => c.case === "clear"), J = JSON.stringify;

console.log("1. THE COPY");
ok("!! with no rounding the copy is evaluate()'s 'nedo' gradient bit for bit on FOLDED, CROSSED and CLEAR", FX.contact.length === 3 && FX.contact.every(H.identityOf));
ok("!! ...and reproduces H106's without-pairs gaps: FOLDED 7.97e-9, CROSSED 1.47e-8, CLEAR 2.12e-6",
   J(FX.contact.map((c) => H.gapOf(c, H.ID).toExponential(2))) === '["7.97e-9","1.47e-8","2.12e-6"]', J(FX.contact.map((c) => H.gapOf(c, H.ID).toExponential(2))));
{ let n = 0; H.elasticGradient(H.modelOf(clear), Float64Array.from(clear.x), H.ctxOf(clear), (v) => { n++; return v; });
  ok("!! every input and every arithmetic result goes through the rounding: 58,603 calls on CLEAR (81 vertices, 128 faces, 176 hinges), counted when the copy was written",
     n === 58603, String(n)); }
{ const g = H.elasticGradient(H.modelOf(clear), Float64Array.from(clear.x), H.ctxOf(clear), Math.fround);
  ok("!! with Math.fround every gradient entry is a float32 value, and the gradient moves from float64's", g.every((v) => Object.is(v, Math.fround(v))) && g.some((v, i) => v !== H.elasticGradient(H.modelOf(clear), Float64Array.from(clear.x), H.ctxOf(clear))[i])); }
{ const m = H.modelOf(clear), x = Float64Array.from(clear.x), ctx = H.ctxOf(clear), c2 = { ...ctx, inertial: ctx.inertial.map((v, i) => (i === 4 ? v + 1e-3 : v)) };
  const a = H.elasticGradient(m, x, ctx), b = H.elasticGradient(m, x, c2), want = -1e-3 * m.vertexMass[1] / IP.NEDO_PHYSICS.dt ** 2;
  ok("!! the inertial target enters as mass / dt^2 times (x - target): moving one target by 1e-3 moves that entry by -1e-3 x mass / dt^2",
     Math.abs((b[4] - a[4]) - want) <= 1e-9 * Math.abs(want) && want !== 0, `${(b[4] - a[4]).toExponential(4)} vs ${want.toExponential(4)}`);
  ok("!! ...and only that entry", a.every((v, i) => i === 4 || v === b[i])); }

{ // the copy against evaluate() off the fixtures' own states: jittered, a collapsed triangle (the slope branch), a zero-length hinge edge
  const same = (m, x, ctx) => { const a = H.elasticGradient(m, x, ctx), b = IP.evaluate(m, x, ctx, { gradient: "nedo" }).grad; return a.every((v, i) => Object.is(v, b[i])); };
  let seed = 5; const u = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  const jit = FX.contact.map((c) => { const x = Float64Array.from(c.x, (v) => v + 1e-3 * u()); return same(H.modelOf(c), x, H.ctxOf(c)); });
  const m = H.modelOf(clear), [fi, fj, fk] = [m.faces[30], m.faces[31], m.faces[32]], xc = Float64Array.from(clear.x);
  for (const q of [0, 1, 2]) { xc[3 * fj + q] = xc[3 * fi + q]; xc[3 * fk + q] = xc[3 * fi + q]; }
  const [h2, h3] = [m.hinges[4 * 40 + 2], m.hinges[4 * 40 + 3]], xe = Float64Array.from(clear.x);
  for (const q of [0, 1, 2]) xe[3 * h3 + q] = xe[3 * h2 + q];
  ok("!! the copy is evaluate() bit for bit on jittered sheets (1e-3), with a collapsed triangle, and with a hinge's edge of zero length",
     jit.every(Boolean) && same(m, xc, H.ctxOf(clear)) && same(m, xe, H.ctxOf(clear)), J({ jit, collapsed: same(m, xc, H.ctxOf(clear)), zeroEdge: same(m, xe, H.ctxOf(clear)) })); }
{ // table() on a made-up fixture whose 'NeDO' gradient IS the float64 copy's: F64's gap 0, ALL32's not (the real gaps are the run's)
  const g = Array.from(H.elasticGradient(H.modelOf(clear), Float64Array.from(clear.x), H.ctxOf(clear)));
  const t = H.table({ contact: [{ ...clear, grad: g, gradNoPairs: g }] });
  ok("!! table() grades two arms, F64 with no rounding and ALL32 with Math.fround: on a fixture equal to the copy, F64 0 and ALL32 above 0",
     J(Object.keys(t)) === '["F64","ALL32"]' && t.F64.clear === 0 && t.ALL32.clear > 0, J(t)); }

console.log("2. VERDICT AND CHECKS");
const T = (all32, f64 = 2.12e-6) => ({ F64: { folded: 8e-9, crossed: 1.5e-8, clear: f64 }, ALL32: { folded: 1e-8, crossed: 2e-8, clear: all32 } });
const G = { bits: true, h106: true, h110: true, gates: true };
const v = (t, i, want, name) => { const got = H.verdictOf(t, i); ok("!! " + name + " -> " + want, got === want, got); };
v(T(9e-7), G, "EXPLAINED", "ALL32 9e-7");
v(T(1e-6), G, "EXPLAINED", "ALL32 exactly 1e-6 (inclusive)");
v(T(1.01e-6), G, "PARTLY", "ALL32 1.01e-6");
v(T(1.0625e-6, 2.125e-6), G, "PARTLY", "ALL32 exactly half of F64 (1.0625e-6 against 2.125e-6)");
v(T(1.07e-6), G, "NOT EXPLAINED", "ALL32 just over half");
v(T(NaN), G, "NOT EXPLAINED", "ALL32 NaN");
v(T(9e-7), { ...G, bits: false }, "NOT WEIGHED -- check 2", "the copy not bit-identical");
v(T(9e-7), { ...G, gates: false }, "NOT WEIGHED -- check 2", "a gate red");
v(T(9e-7), null, "NOT WEIGHED -- check 2", "identity never run");

console.log("3. REPORT");
{ const L = H.report(T(9e-7), G);
  ok("!! the report: verdict, two check lines, a row an arm with all three cases", L[0] === "H112: EXPLAINED" && L.length === 5 && /^  ALL32  FOLDED 1\.00e-8   CROSSED 2\.00e-8   CLEAR 9\.00e-7$/.test(L[4]), J(L)); }

console.log("headToHead112-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
