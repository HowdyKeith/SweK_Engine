// WebGLEngine/tools/ship/headToHead107-selfcheck.mjs -- NeDO's self-contact in the solver (DAT with pairs), H107.
//
// NeDO's own solver and DAT (tools/ship/nedo-contact-solver-fixtures.json); the separating planes on hand-built
// pairs; the in-scope intersection count; the FOLD scene's pins; the verdict's three words and the checks by name;
// and the no-pairs path bit-identical to the tree before the round.
//
// SABOTAGE LOG (each in an isolated copy, never the live tree):
//   plane_truncation_t without gamma -> rows 1, 1b red by name.
//   the triangle's vertices never clipped (only the lone vertex) -> rows 1, 1b red by name.
//   every edge-edge pair skipped -> rows 1, 1b red by name.
//   the division plane split by the wrong side's approach -> rows 1, 1b red by name.
//   in DAT's scope when EITHER end is unfiltered -> row 3 red by name.
//   the gradient without the pairs -> row 1b red by name.
//   the fold's arc going down instead of over -> row 4 red by name.
//   pairs NOT re-detected when DAT refreshes its snapshot -> went 0 red at first: the fixtures' detector returns every
//     kept pair wherever the cloth is, so a stale pair list is invisible to them. Row 7 added (a detector spy on a step
//     that must refresh); re-sabotaged -> row 7 red by name.
//   H108: runArm ignoring the reference name -> row 8 red by name. h108 with memory 50 -> row 8 red by name. gapAlong ignoring
//     the name -> went 0 red at first: the row called it with no weights, so it threw whatever the name. Now it is called
//     with the real weights (a known name must run, an unknown one must throw); re-sabotaged -> row 8 red by name.
import fs from "node:fs";
import * as H from "./headToHead107.mjs";
import * as SC from "../../physics/xpbd/clothSelfContact.mjs";
import { datProject, datRadius } from "../../physics/learned/nedoSolver.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";
import * as X96 from "./headToHead96.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const W = loadWeights(JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8")),
                      new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url))));
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-contact-solver-fixtures.json", import.meta.url), "utf8"));

{ const a = H.fixtureAgreement(FX, W);
  ok("1 NeDO's DAT on its own cases: the same vertices cut (45, 27, none) and positions within 1e-6 m",
     a.dat.length === 3 && a.dat.every((d) => d.sameCut && d.positions <= 1e-6) && a.dat.map((d) => d.cut).join() === "45,27,0", a.dat.map((d) => `${d.case} ${d.cut} ${d.positions.toExponential(2)}`).join(", "));
  ok("1b NeDO's solver with self-contact: both cases' 3 steps within 1e-5 m, every proposal from NeDO's state within 1e-6 m",
     a.solver.length === 2 && a.solver.every((c) => c.steps.length === 3 && Math.max(...c.steps) <= 1e-5 && c.move <= 1e-6 && c.iterations === 15),
     a.solver.map((c) => `${c.case} ${Math.max(...c.steps).toExponential(2)}/${c.move.toExponential(2)}`).join(", ")); }

{ // a vertex 1 mm above a triangle in the plane y = 0, moving 3 mm down (through) or 3 mm up (away)
  const tri = [0, 0, 0, 0.02, 0, 0, 0, 0, 0.02], x = Float64Array.from([...tri, 0.004, 0.001, 0.004]);
  const faces = new Int32Array([0, 1, 2]), edges = new Int32Array([0, 1, 0, 2, 1, 2]), pairs = { vt: [[3, 0]], ee: [] };
  const down = new Float64Array(12), up = new Float64Array(12); down[10] = -0.003; up[10] = 0.003;
  const fd = SC.datFractions(x, down, pairs, faces, edges, 0.85), fu = SC.datFractions(x, up, pairs, faces, edges, 0.85);
  const p = datProject(x, x.map((q, i) => q + down[i]), x, datRadius(), fd);
  ok("2 DAT on one pair: a vertex moving through a triangle is cut and stays above it; moving away it is not cut; the triangle, not moving, is not cut",
     fd[3] < 1 && p.positions[10] > 0 && fu[3] === 1 && fd[0] === 1 && fd[1] === 1 && fd[2] === 1, `fraction ${fd[3].toFixed(4)}, y after ${p.positions[10].toExponential(3)}`);
  const ones = new Float64Array(4).fill(1), a = datProject(x, x.map((q, i) => q + down[i]), x, datRadius()), b = datProject(x, x.map((q, i) => q + down[i]), x, datRadius(), ones);
  ok("2b fractions of 1 change nothing: the same positions, bit for bit, as no fractions", a.positions.every((q, i) => Object.is(q, b.positions[i])));
  const y = Float64Array.from([...tri, 0.004, -0.001, 0.004, 0.004, 0.001, 0.004]), faces2 = new Int32Array([0, 1, 2]), edges2 = new Int32Array([3, 4]);
  const filt = { vt: new Set(), ee: new Set() }, all = SC.intersections(y, faces2, edges2, filt);
  filt.vt.add(3 * 1 + 0); const half = SC.intersections(y, faces2, edges2, filt); filt.vt.add(4 * 1 + 0); const out = SC.intersections(y, faces2, edges2, filt);
  ok("3 an edge through a triangle counts; it is out of DAT's scope only when BOTH ends are filtered against the triangle",
     all.all === 1 && all.inScope === 1 && half.inScope === 1 && out.all === 1 && out.inScope === 0); }

{ const s = H.foldScene(), t0 = s.pinTargets(0), tEnd = s.pinTargets(H.FOLD_STEPS * X96.DT), tLate = s.pinTargets(H.STEPS * X96.DT), half = 0.5 * (X96.SIDE - 1) * X96.SPACING;
  ok("4 FOLD: 21 pins on the far edge, at rest at t = 0, carried to 7 mm above the near edge by step 240 and held there; the floor is y = 0",
     s.pins.length === 21 && s.pins.every((v, r) => [0, 1, 2].every((q) => Math.abs(t0[3 * r + q] - s.rest[3 * v + q]) < 1e-15)) &&
     Math.abs(tEnd[1] - 0.007) < 1e-12 && Math.abs(tEnd[2] + half) < 1e-12 && tLate.every((q, i) => q === tEnd[i]) &&
     s.planesAt(s.rest).normals[1] === 1 && s.planesAt(s.rest).points[1] === 0, `${tEnd[1]}, ${tEnd[2]}`); }

{ const rows = (n, f = {}) => Array.from({ length: H.STEPS }, (_, i) => ({ all: 0, inScope: 0, finite: true, pins: true, converged: true, ...(f[i] || {}) }));
  const base = () => ({ arms: { "NEDO-SC": { rows: rows() }, "NEDO-NOSC": { rows: rows(0, { 100: { inScope: 3, all: 3 } }) }, "REF-SC": { rows: rows() } }, gaps: [0.001],
    fixtures: { solver: [1, 2].map(() => ({ case: "c", steps: [1e-7, 1e-7, 1e-7], move: 1e-8, iterations: 15 })),
                dat: [{ case: "through", cut: 45, nedoCut: 45, sameCut: true, positions: 1e-7 }, { case: "graze", cut: 27, nedoCut: 27, sameCut: true, positions: 1e-7 }, { case: "apart", cut: 0, nedoCut: 0, sameCut: true, positions: 0 }] },
    identity: { hang: true, h97: true }, determinism: true });
  const word = (f) => { const r = base(); f(r); return H.report(r)[0]; };
  ok("5 the verdict: YES; NO at the first in-scope step (out-of-scope crossings do not count); NOT A TEST when NOSC never crosses in scope",
     word(() => {}) === "NEDO WITH SELF-CONTACT STAYS INTERSECTION-FREE: YES" &&
     word((r) => { r.arms["NEDO-SC"].rows[41].inScope = 1; }) === "NEDO WITH SELF-CONTACT STAYS INTERSECTION-FREE: NO (first failing step 42)" &&
     word((r) => { r.arms["NEDO-SC"].rows[41].all = 5; }) === "NEDO WITH SELF-CONTACT STAYS INTERSECTION-FREE: YES" &&
     word((r) => { r.arms["NEDO-SC"].rows[7].pins = false; }).endsWith("NO (first failing step 8)") &&
     word((r) => { r.arms["NEDO-NOSC"].rows[100] = { all: 9, inScope: 0, finite: true, pins: true }; }).startsWith("NEDO WITH SELF-CONTACT STAYS INTERSECTION-FREE: NOT A TEST"));
  const bad = (f) => { const r = base(); f(r); return H.checksOf(r).filter((c) => !c.pass).map((c) => c.id).join(","); };
  ok("5b each check fails by name",
     bad(() => {}) === "" && bad((r) => { r.fixtures.solver[1].steps[2] = 2e-5; }) === "1" && bad((r) => { r.fixtures.dat[0].sameCut = false; }) === "1" &&
     bad((r) => { r.fixtures.dat[2].cut = 1; }) === "1" && bad((r) => { for (let i = 0; i < 2; i++) r.arms["REF-SC"].rows[i].converged = false; }) === "2" &&
     bad((r) => { r.arms["REF-SC"].rows.pop(); }) === "2" && bad((r) => { r.identity.hang = false; }) === "3" && bad((r) => { r.determinism = false; }) === "4"); }

{ const before = JSON.parse(fs.readFileSync(new URL("./h107-hang3-solver.json", import.meta.url), "utf8")).values, now = H.hang3Solver(W);
  ok("6 without selfContact, a 3-step HANG solver run is bit-identical to the tree before this round", before.length === now.length && before.every((e, i) => Object.is(e, now[i]))); }

{ // a sheet falling at 4 m/s moves 13 mm in a step, past DAT's 8.5 mm ball, so the snapshot must refresh mid-step
  const { createState, step } = await import("../../physics/learned/nedoSolver.mjs");
  const { meshGraph } = await import("../../physics/learned/nedoNet.mjs");
  const sc0 = H.selfContactOf(X96.modelOf(H.foldScene())), s = H.foldScene(), m = X96.modelOf(s), calls = [];
  const sc = { ...sc0, detect: (x) => { calls.push(Float64Array.from(x)); return sc0.detect(x); } };
  const v = new Float64Array(s.rest.length); for (let i = 1; i < v.length; i += 3) v[i] = -4;
  const st = createState(s.rest, v);
  step(st, m, { dt: X96.DT, gravity: s.gravity, planes: s.planesAt(s.rest), pinTargets: s.pinTargets(X96.DT) }, { iterations: 2, weights: W, graph: meshGraph(m.n, m.edges), selfContact: sc });
  const last = calls[calls.length - 1];
  ok("7 pairs are re-detected at every snapshot refresh: the detector runs at the start and again, last on the snapshot the step ends with",
     calls.length >= 2 && Object.is(calls[0][1], s.rest[1]) && last.every((q, i) => Object.is(q, st.reference[i])) && !calls[1].every((q, i) => Object.is(q, calls[0][i])),
     `${calls.length} detections`); }

{ // H108: the reference is chosen by name; H107's stays h101; h108 is H96's L-BFGS with memory 100 and 20 restarts, and reaches the solver
  const J = JSON.stringify, d = H.runArm("REF-SC", null, { steps: 2 }), a = H.runArm("REF-SC", null, { steps: 2, reference: "h101" }), b = H.runArm("REF-SC", null, { steps: 2, reference: "h108" });
  let threw = 0; for (const f of [() => H.runArm("REF-SC", null, { steps: 1, reference: "nope" }), () => H.gapAlong(W, { steps: 1, reference: "nope" })]) { try { f(); } catch { threw++; } }
  const g1 = H.gapAlong(W, { steps: 1, reference: "h108" }); // the real weights, so only an unknown name can throw
  ok("8 H108's reference: h101 is H107's default and H96's own; h108 = H96's L-BFGS with memory 100, restarts 20; it reaches the solver (2 FOLD steps differ in iterations); an unknown name throws",
     H.REFERENCE === "h101" && H.REFERENCES.h101 === X96.REFERENCES.h101 && J(H.REFERENCES.h108) === J({ ...X96.LBFGS, memory: 100, restarts: 20 }) && Object.keys(H.REFERENCES).join() === "h101,h108" &&
     J(d.rows) === J(a.rows) && a.rows.length === 2 && b.rows.length === 2 && a.rows.map((q) => q.iterations).join() !== b.rows.map((q) => q.iterations).join() && threw === 2 && g1.length === 1,
     `h101 ${a.rows.map((q) => q.iterations).join("/")}, h108 ${b.rows.map((q) => q.iterations).join("/")}, threw ${threw}`); }

// v4944 (definitionGates): the exports other rounds import (H109, H110, H111, H113 and the lab's fold), each exercised here by name.
// SABOTAGE, restored (isolated copy): S1 allKeptPairs without its own-face test -> 0 red, A FINDING: NeDO's 2-ring filter already drops
// those pairs, so the test is redundant and no input reaches it; S1b every edge against every edge (b from 0) -> row 10 red by name;
// S1c vertex-triangle pairs written [f, v] -> row 10 red by name (and rows 1, 1b); S2 verdictOf ignoring a run that stopped short
// -> row 11 red by name; S3 PIN_TOL 1e-8 -> row 9 red by name.
{ const J = JSON.stringify;
  ok("9 the arms, the fold's axis and the bounds other rounds import are H107's registered ones: NEDO-SC, NEDO-NOSC, REF-SC; 0.004 m; 1e-5 m a step; pins within 1e-9 m",
     J(H.ARMS) === J(["NEDO-SC", "NEDO-NOSC", "REF-SC"]) && H.AXIS_Y === 0.004 && H.STEP_BOUND === 1e-5 && H.PIN_TOL === 1e-9, J([H.ARMS, H.AXIS_Y, H.STEP_BOUND, H.PIN_TOL]));
  const two = { n: 6, faces: new Uint32Array([0, 1, 2, 3, 4, 5]), edges: new Uint32Array([0, 1, 1, 2, 0, 2, 3, 4, 4, 5, 3, 5]) }, { all } = H.allKeptPairs(two);
  ok("10 allKeptPairs on two separate triangles: each vertex against the other triangle only (6), each edge against the other triangle's three (9)",
     all.vt.length === 6 && all.ee.length === 9 && all.vt.every(([v, f]) => (v < 3) === (f === 1)) && all.ee.every(([a, b]) => a < 3 && b >= 3), `${all.vt.length} vt, ${all.ee.length} ee`);
  const rows = (k, bad) => Array.from({ length: k }, (_, i) => ({ inScope: i === bad ? 1 : 0, finite: true, pins: true }));
  const r = (sc, no) => ({ arms: { "NEDO-SC": { rows: sc }, "NEDO-NOSC": { rows: no } } });
  const yes = H.verdictOf(r(rows(H.STEPS), rows(H.STEPS, 7))), no = H.verdictOf(r(rows(H.STEPS, 4), rows(H.STEPS, 7))), nat = H.verdictOf(r(rows(H.STEPS), rows(H.STEPS))), short = H.verdictOf(r(rows(H.STEPS - 1), rows(H.STEPS, 7)));
  ok("11 verdictOf: clean for all 300 steps while NEDO-NOSC crosses -> YES; a crossing at step 5 -> NO, first failing step 5; a run that stopped at 299 -> NO; NEDO-NOSC never crossing -> NOT A TEST",
     yes.word === "YES" && no.word === "NO" && no.line.endsWith("(first failing step 5)") && short.word === "NO" && nat.word === "NOT A TEST", J([yes.line, no.line, short.line, nat.word])); }

console.log("headToHead107-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
