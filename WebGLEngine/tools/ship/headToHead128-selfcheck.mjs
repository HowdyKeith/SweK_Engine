// WebGLEngine/tools/ship/headToHead128-selfcheck.mjs -- H128's library (tools/ship/headToHead128.mjs): NeDO fed the
// exact friction gradient on DRAPE, graded on the full energy.
//
// The verdict on fabricated tables (accepted at 5, at 20 only, at none), the four checks failing by name (the control
// bit for bit against H121's recorded gaps, the pre-contact steps bit for bit between the two gradients), the gradient
// option's default leaving every earlier caller unchanged, a short real adjudication of each arm, and the command.
//
// SABOTAGE LOG (2026-12-15, in a separate worktree, never the live tree):
//   T1 the verdict naming the largest accepted count, not the smallest -> row 2 red by name.
//   T2 the control graded on its largest gap, not every gap bit for bit -> row 3 red by name.
//   T3 the pre-contact check reading steps 0-4 only -> row 3 red by name.
//   T4 nedoArm keeping its NEDO-EXACT name but dropping the gradient -> 0 red at first (the short adjudication never
//      reaches contact); row 5 now drives the arm on a sliding contact state against step's exact move -> red by name.
//   T5 nedoSolver.step ignoring opts.gradient -> row 5 red by name.
//   T6 check 1 not asking that every arm stayed finite -> row 3 red by name.
//   T7 the command's child not passing the arm's gradient -> row 7 red by name.
import fs from "node:fs";
import * as H from "./headToHead128.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";
import * as X96 from "./headToHead96.mjs";
import { loadWeights, meshGraph } from "../../physics/learned/nedoNet.mjs";
import { createState, step } from "../../physics/learned/nedoSolver.mjs";
import { evaluate } from "../../physics/xpbd/incrementalPotential.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const h121 = JSON.parse(fs.readFileSync(new URL("../../brain/rig-results/head-to-head121.json", import.meta.url), "utf8"));
const c20 = H.h121Row(h121);

ok("1 H121's DRAPE-20 row is read from its file: 300 gaps, refused, largest 0.543, on H101's reference; arms are exact-5, exact-10, exact-20 and nedo-20",
   !!c20 && Array.isArray(c20.gaps) && c20.gaps.length === 300 && c20.pass === false && Math.abs(c20.max - 0.5433) < 1e-3 && c20.reference === "h101" && H.h121Row({}) === null && H.h121Row(null) === null &&
   JSON.stringify(H.ARMS) === '["exact-5","exact-10","exact-20","nedo-20"]' && H.armOf("exact-10").gradient === "exact" && H.armOf("exact-10").iterations === 10 && H.armOf("nedo-20").gradient === "nedo");

const gapsWith = (over, base) => Array.from({ length: 300 }, (_, i) => (over.includes(i + 1) ? 0.3 : base ? base[i] : 1e-4));
const row = (pass, max, over = [], base = null) => ({ pass, steps: 300, ran: 300, finite: true, pins: true, reference: "h101", median: pass ? 1e-4 : 0.02, max, gaps: gapsWith(over, base), refConverged: 300 });
// an exact arm whose first ten gaps are the control's (H121's), as check 4 asks
const exact = (pass, max, over = []) => { const r = row(pass, max, over); for (let i = 0; i < H.PRE_CONTACT; i++) r.gaps[i] = c20.gaps[i]; return r; };
const run = (e5, e10, e20, ctl = { ...row(false, c20.max), gaps: c20.gaps.slice() }) => ({ reference: "h101", steps: 300, table: { "exact-5": e5, "exact-10": e10, "exact-20": e20, "nedo-20": ctl },
    weights: { binOk: true, checkpointOk: true, countOk: true }, constants: { KEY: { medianGap: 0.01, maxGap: 0.1 } } });
{ const a = H.verdictOf(run(exact(true, 0.05), exact(true, 0.02), exact(true, 0.01))), b = H.verdictOf(run(exact(false, 0.3, [80]), exact(false, 0.2, [81]), exact(true, 0.05))),
        c = H.verdictOf(run(exact(false, 0.6, [80]), exact(false, 0.4, [80]), exact(false, 0.3, [79])));
  ok("2 the verdict: the smallest count accepted, or NONE; the exact arms' largest gaps and first steps over 0.1 beside NeDO's own at 20",
     a === "DRAPE ON THE FULL ENERGY WITH THE EXACT GRADIENT: ACCEPTED AT 5; NEDO-EXACT'S LARGEST GAP AT 5 / 10 / 20: 5.00e-2 / 2.00e-2 / 1.00e-2 (NEDO'S OWN GRADIENT AT 20: 5.43e-1), FIRST STEP OVER 0.1: NONE / NONE / NONE" &&
     b === "DRAPE ON THE FULL ENERGY WITH THE EXACT GRADIENT: ACCEPTED AT 20; NEDO-EXACT'S LARGEST GAP AT 5 / 10 / 20: 3.00e-1 / 2.00e-1 / 5.00e-2 (NEDO'S OWN GRADIENT AT 20: 5.43e-1), FIRST STEP OVER 0.1: 80 / 81 / NONE" &&
     c === "DRAPE ON THE FULL ENERGY WITH THE EXACT GRADIENT: NONE; NEDO-EXACT'S LARGEST GAP AT 5 / 10 / 20: 6.00e-1 / 4.00e-1 / 3.00e-1 (NEDO'S OWN GRADIENT AT 20: 5.43e-1), FIRST STEP OVER 0.1: 80 / 80 / 79", c); }

{ const fail = (mut) => { const r = run(exact(false, 0.3, [80]), exact(true, 0.05), exact(true, 0.02)); mut(r); return H.checksOf(r, h121).filter((q) => !q.ok).map((q) => q.name.split(" ")[0]).join(","); };
  ok("3 each check fails by name: an arm short of 300 steps, non-finite or a pin moved (1), another reference, weights file or key (2), the control one gap off H121's in its last bit (3), an exact arm off the control before step 10 (4); a green run fails none",
     fail(() => {}) === "" && fail((r) => { r.table["exact-10"].ran = 299; }) === "1" && fail((r) => { r.table["exact-5"].finite = false; }) === "1" && fail((r) => { r.table["nedo-20"].pins = false; }) === "1" &&
     fail((r) => { r.reference = "h96"; }) === "2" && fail((r) => { r.table["exact-20"].reference = "h96"; }) === "2" && fail((r) => { r.weights.binOk = false; }) === "2" && fail((r) => { r.constants.KEY.medianGap = 0.02; }) === "2" &&
     fail((r) => { const g = r.table["nedo-20"].gaps; g[150] = g[150] * (1 + Number.EPSILON); }) === "3" &&
     fail((r) => { const g = r.table["exact-20"].gaps; g[9] = g[9] * (1 + Number.EPSILON); }) === "4" && fail((r) => { const g = r.table["exact-20"].gaps; g[10] = 0.5; }) === "");
}

{ const t = run(exact(false, 0.3), exact(false, 0.3), { ...row(false, 0.7), gaps: c20.gaps.slice() }); t.table["exact-20"].gaps[11] = 0.7;
  ok("4 firstDifference: the first step where exact-20 and the control part (11 here), null when they never do", H.firstDifference(t) === 11 && H.firstDifference(run(row(false, 1), row(false, 1), { ...row(false, 1), gaps: c20.gaps.slice() })) === null); }

const dir = new URL("../../physics/learned/nedo/", import.meta.url), m = JSON.parse(fs.readFileSync(new URL(C.WEIGHTS_FILES.manifest, dir), "utf8"));
const W = loadWeights(m, new Uint8Array(fs.readFileSync(new URL(C.WEIGHTS_FILES.bin, dir))));
{ // the gradient option: absent and "nedo" are the same step; "exact" hands the network evaluate's exact gradient (they differ only in contact)
  const sc = X96.sceneOf("DRAPE"), md = X96.modelOf(sc), g = meshGraph(md.n, md.edges);
  const x = Float64Array.from(sc.rest, (q, i) => (i % 3 === 1 ? 0.149 - 0.5 * (sc.rest[i - 1] ** 2 + sc.rest[i + 1] ** 2) : q)), v = new Float64Array(3 * md.n).map((_, i) => (i % 3 === 0 ? 0.2 : 0));
  const go = (o) => { const s = createState(x, v); step(s, md, { dt: X96.DT, gravity: sc.gravity, planes: sc.planesAt(x), pinTargets: null }, { iterations: 3, weights: W, graph: g, ...o }); return s.positions; };
  const p0 = go({}), p1 = go({ gradient: "nedo" }), p2 = go({ gradient: "exact" });
  const same = p0.every((q, i) => Object.is(q, p1[i])), differ = p2.some((q, i) => q !== p0[i]);
  const ctx = { inertial: x, current: Float64Array.from(x, (q, i) => q - (i % 3 === 0 ? 1e-4 : 0)), planes: sc.planesAt(x), dt: X96.DT, gravity: sc.gravity };
  const gn = evaluate(md, x, ctx, { gradient: "nedo" }).grad, ge = evaluate(md, x, ctx, { gradient: "exact" }).grad;
  // the arm itself on the contact state (S4 of the sabotage log: an arm that kept its name but dropped the gradient went 0 red)
  const armX = (o) => C.nedoArm(3, W, o).make(sc, md)(x, v, 0).x;
  const goA = (o) => { const s2 = createState(x, v); step(s2, md, { dt: X96.DT, gravity: sc.gravity, planes: sc.planesAt(x), pinTargets: sc.pinTargets(X96.DT) }, { iterations: 3, weights: W, graph: g, ...o }); return s2.positions; };
  const ax = armX({ gradient: "exact" }), an = armX({}), dx = goA({ gradient: "exact" });
  const armOk = ax.every((q, i) => Object.is(q, dx[i])) && ax.some((q, i) => q !== an[i]);
  ok("5 nedoSolver.step's gradient option: absent is bit-identical to \"nedo\"; \"exact\" moves a sheet in sliding contact; evaluate's two gradients differ there; nedoArm's exact arm takes exactly step's exact move on it, unlike its own-gradient arm",
     same && differ && ge.some((q, i) => q !== gn[i]) && armOk && C.nedoArm(5, W).id === "NEDO-5" && C.nedoArm(5, W, { gradient: "exact" }).id === "NEDO-EXACT-5", `arm ${armOk}`); }

{ C.setReference(H.REFERENCE);
  const v = C.adjudicateOn(H.SCENE, { iterations: 5, arm: C.nedoArm(5, W, { gradient: "exact" }) }, { steps: 2, reference: H.REFERENCE, keepGaps: true, yardstick: "full" });
  ok("6 a short real adjudication of NeDO-exact at 5 on DRAPE: its row carries the steps, gaps, finite, pins, reference and the arm",
     v.steps === 2 && v.ran === 2 && Array.isArray(v.gaps) && v.gaps.length === 2 && v.finite === true && v.pins === true && v.reference === "h101" && v.arm === "NEDO-EXACT-5", `median ${v.median}`); }

{ const cmd = fs.readFileSync(new URL("./headToHead128Cmd.mjs", import.meta.url), "utf8");
  ok("7 the command is export-free, runs one child per arm passing the arm's gradient to nedoArm, grades against H121's file, on H101's reference and the full yardstick; a short run writes -short.json",
     !/\nexport /.test(cmd) && /H\.ARMS\.map\(\(k\) =>/.test(cmd) && /C\.nedoArm\(k, weights\(\)\.W, \{ gradient \}\)/.test(cmd) && /head-to-head121\.json/.test(cmd) &&
     /SHORT \? "head-to-head128-short\.json" : "head-to-head128\.json"/.test(cmd) && /reference: H\.REFERENCE/.test(cmd) && /yardstick: "full"/.test(cmd)); }

console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
process.exitCode = fails ? 1 : 0;
