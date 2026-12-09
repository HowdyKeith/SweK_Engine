// WebGLEngine/tools/ship/headToHead97-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead97-selfcheck.mjs      (seconds: NeDO's fixtures, the released weights, hand-built runs, a two-step real run)
//
// THE GATE OF tools/ship/headToHead97.mjs, physics/learned/nedoNet.mjs AND physics/learned/nedoSolver.mjs (Round H97 of brain/HEAD_TO_HEAD.md, registered
// first and amended twice before any run: NeDO's released weights run in SweK as a third solver on H96's scenes, held to NeDO's own Python).
//   1 CONSTANTS   2 THE WEIGHTS   3 THE NETWORK (PyTorch in float64 and float32, the pieces)   4 THE SOLVER (DAT, NeDO's steps and iterations)   5 THE ARM
//   6 READINGS (the six parts in every branch)   7 CHECKS (each row broken)   8 REPORT AND GOLDEN LINES   9 ROWS ADDED BY THE MUTATION PASS.
// SABOTAGE LOG (2026-12-09; every pass in an isolated copy, as tools/ship/headToHead96-selfcheck.mjs describes):
//   tools/ship/headToHead97.mjs: 78 mutants, 11 surviving -- 10 gaps, each given a row in section 9 (TWIST pin targets
//     at (n+1) dt, the relative readings recomputed, bounded(undefined), C on a tie, check 3's edges and HANG's second
//     step alone, the REF line's sort), and one dead export (`audit`), removed.
//   physics/learned/nedoSolver.mjs: 79 mutants, 21 surviving; rows added (DAT's refresh edge, the slanted cut from off
//     the reference and from (0.008, 0, 0) moving +0.002 m, the prepare cap, the planes passthrough). Rerun: 48 + 3
//     mutants, 15 surviving, all below.
//   physics/learned/nedoNet.mjs: 149 mutants, 22 surviving; the weights-size message got a row (a buffer 4 bytes long,
//     so the size check and not the DataView throws); rerun of line 34: 3 of 3 red. The other 21 are below.
//   WHAT SURVIVES, AND WHY: loop bounds `<` -> `<=` (typed arrays; NeDO's 96-wide loops read undefined -> NaN only past
//   the end of a Float64Array that is not read); boundary flips at values a float never equals; erf's series and
//   continued-fraction internals (break tests, the Lentz `tiny` guards, `delta - 1`): they decide how many terms are
//   summed, not the sum to float64, and the forward pass is held to PyTorch at 1e-12; the sign of erf(x) at x === 0;
//   DAT's `|| a > 0` and `budget < 1 &&` (the cut is applied only to a move that leaves the radius, which both
//   operands then agree on).
// NOT CHECKED, said plainly: the real 300-step run (the round's run on the rig); NeDO's Python (tools/ship/nedoFixtures.py ran it once, on this box's CPU,
//   with triton stubbed, Warp launched on the CPU, the fused path off and no contact pairs); NeDO on a GPU; self-contact (not ported).
"use strict";
import fs from "node:fs";
let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exitCode = 1; };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
const J = JSON.stringify, near = (a, b, t = 1e-9) => Math.abs(a - b) < t;
import * as X96 from "./headToHead96.mjs";
import * as X from "./headToHead97.mjs";
import * as NN from "../../physics/learned/nedoNet.mjs";
import * as NS from "../../physics/learned/nedoSolver.mjs";
import { buildClothModel } from "../../physics/xpbd/incrementalPotential.mjs";
const FX = JSON.parse(fs.readFileSync(new URL("./nedo-fixtures.json", import.meta.url), "utf8"));
const WI = { manifest: JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8")), bytes: fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url)) };
const W = NN.loadWeights(WI.manifest, WI.bytes);
console.log("headToHead97-selfcheck -- Round H97\n");

sec("1. CONSTANTS");
{
    const c = X.constantsOf();
    ok("!! NeDO at 5, 10, 20 iterations; bounded is under 10 m/s; the tolerances 1e-12 (float64), 1e-5 (float32), 1e-6 m (a step), 1e-8 m (a move), 1e-5 (a log scale), 1e-4 (an update); 113574 parameters; the checkpoint's sha256",
        J(c.NEDO_ITERS) === "[5,10,20]" && c.SPEED_LIMIT === 10 && J(c.TOL) === J({ f64: 1e-12, f32: 1e-5, step: 1e-6, move: 1e-8, logScale: 1e-5, update: 1e-4 }) && c.PARAMETERS === 113574 && c.CHECKPOINT_SHA256 === "5df65e05d5b5f9247aa3b35abc78bd22505d395375afcaa14f8263476f85762a");
    ok("!! seven arms in order: REF, XPBD-MATCHED-5/10/20, NEDO-5/10/20; ARMS builds the six non-REF ones, the XPBD ones H96's own",
        J(X.ARM_IDS) === J(["REF", "XPBD-MATCHED-5", "XPBD-MATCHED-10", "XPBD-MATCHED-20", "NEDO-5", "NEDO-10", "NEDO-20"]) && J(X.ARMS(W).map((a) => a.id)) === J(X.ARM_IDS.slice(1)));
    ok("!! NeDO's solver constants: query radius 0.02, gamma 0.85, initial scale 1e-4, 8 refreshes; DAT's radius 0.0085 m; the log-scale cap log(0.0085); the network 96 wide, log scale floor -20",
        J(NS.NEDO_SOLVER) === J({ queryRadius: 0.02, gamma: 0.85, initialScale: 1e-4, prepareRefreshes: 8 }) && near(NS.datRadius(), 0.0085, 1e-15) && near(NS.maxLogScale(), Math.log(0.0085), 1e-12) && NN.NEDO_WIDTH === 96 && NN.MIN_LOG_SCALE === -20);
}

sec("2. THE WEIGHTS");
{
    const w = X.weightsCheck(WI.manifest, WI.bytes);
    ok("!! the released weights: the file's sha256 is the manifest's, the manifest's checkpoint is the registered one, 113574 float32s (454296 bytes)", w.binOk && w.checkpointOk && w.countOk && w.count === 113574 && WI.bytes.length === 454296);
    const t = Buffer.from(WI.bytes); t[1000] ^= 1;
    ok("!! one bit flipped in the file turns the sha256 red; a manifest naming another checkpoint turns it red; a short file turns the count red",
        !X.weightsCheck(WI.manifest, t).binOk && !X.weightsCheck({ ...WI.manifest, checkpointSha256: "0".repeat(64) }, WI.bytes).checkpointOk && !X.weightsCheck(WI.manifest, WI.bytes.subarray(0, 454292)).countOk);
}

sec("3. THE NETWORK");
{
    const f = X.forwardAgreement(FX, W);
    ok("!! the forward pass is PyTorch's on three graphs (pinned and fresh, free with history, a zero gradient): float64 within 1e-12 of the largest update, float32 within 1e-5, the float64 log scales within 1e-12",
        f.cases === 3 && f.f64 <= 1e-12 && f.f32 <= 1e-5 && f.logScale64 <= 1e-12 && f.f32 > f.f64, `${f.f64.toExponential(2)} / ${f.f32.toExponential(2)} / ${f.logScale64.toExponential(2)}`);
    ok("!! erf: 0, odd, 0.5204998778130465 at 0.5, 0.9999779095030014 at 3, the two branches meet at 2.5 within 1e-15",
        NN.erf(0) === 0 && NN.erf(-1.2) === -NN.erf(1.2) && near(NN.erf(0.5), 0.5204998778130465, 1e-15) && near(NN.erf(3), 0.9999779095030014, 1e-15) && near(NN.erf(2.5 - 1e-12), NN.erf(2.5), 1e-14));
    const g = NN.meshGraph(4, [0, 1, 1, 2, 2, 3]);
    ok("!! the graph: each vertex's neighbours and itself (a path of four, in NeDO's order: flipped-edge sources, then edge sources, then itself)", J(g) === "[[1,0],[0,2,1],[1,3,2],[2,3]]");
    ok("!! freeRms is NeDO's free_rms: every entry summed (NeDO zeroes the pinned rows before it), divided by three per FREE vertex; scaled by the peak so 1e200 neither overflows nor loses digits; all zero reads float64's tiny",
        near(NN.freeRms([3, 4, 0, 0, 0, 0], [0, 1]), Math.sqrt(25 / 3), 1e-15) && near(NN.freeRms([3, 4, 0, 6, 0, 0], [0, 1]), Math.sqrt(61 / 3), 1e-15) && near(NN.freeRms([3e200, 4e200, 0, 0, 0, 0], [0, 1]) / 1e200, Math.sqrt(25 / 3), 1e-14) && NN.freeRms([0, 0, 0], [0]) === NN.F64_TINY);
    const c = FX.network.find((q) => q.case === "pinned-fresh"), out = NN.forward(W, c, c.pinned, NN.meshGraph(c.n, c.edges)), pv = c.pinned.map((p, v) => (p ? v : -1)).filter((v) => v >= 0);
    ok("!! the network does NOT hold the pins (NeDO's does not either): a pinned vertex's update is PyTorch's float64 one, not zero -- the solver puts pins back at their targets", pv.length === 2 && pv.every((v) => [0, 1, 2].every((q) => out.update[3 * v + q] !== 0 && Math.abs(out.update[3 * v + q] - c.f64.update[3 * v + q]) <= 1e-12 * Math.abs(c.f64.update[3 * v + q]))));
}

sec("4. THE SOLVER");
{
    const r = 0.0085, ref = new Float64Array([0, 0, 0, 1, 1, 1]), cur = new Float64Array([0, 0, 0, 1, 1, 1]);
    const a = NS.datProject(ref, new Float64Array([0.001, 0, 0, 1, 1, 1.002]), cur, r);
    ok("!! DAT inside the ball: the proposal kept exactly, no refresh", a.positions[0] === 0.001 && a.positions[5] === 1.002 && !a.refresh);
    const b = NS.datProject(ref, new Float64Array([0.02, 0, 0, 1, 1, 1]), cur, r);
    ok("!! DAT outside: the move cut to the ball's surface (0.0085 m) and a refresh asked for; the other vertex unmoved", near(b.positions[0], r, 1e-15) && b.refresh && b.positions[3] === 1);
    const s = X.solverAgreement(FX, W);
    ok("!! (3a) NeDO's solver step for step: HANG and FAST three steps within 1e-6 m, TWIST its first", ["hang", "fast"].every((k) => s[k].steps.length === 3 && s[k].steps.every((d) => d <= 1e-6)) && s.twist.steps[0] <= 1e-6,
        J(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.steps.map((d) => +d.toExponential(2))]))));
    ok("!! (3b) every one of NeDO's 45 iterations from NeDO's own state: the move within 1e-8 m, the log scale within 1e-5, the update within 1e-4 of the largest",
        Object.values(s).length === 3 && Object.values(s).every((v) => v.iterations === 15 && v.move <= 1e-8 && v.logScale <= 1e-5 && v.update <= 1e-4), J(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, [v.move, v.logScale, v.update].map((d) => +d.toExponential(2))]))));
    const c = FX.solver[0], m = buildClothModel(c.rest, c.faces, c.pinned), st = NS.createState(c.rest, c.velocity);
    NS.step(st, m, { dt: 1 / 300, gravity: c.gravity, planes: null, pinTargets: c.steps[0].targets }, { iterations: 5, weights: W, graph: NN.meshGraph(m.n, m.edges) });
    ok("!! the state carries NeDO's history: after one step three log scales, each at most the cap, the last update the DAT-cut move", st.history.logScale.length === 3 && st.history.logScale.every((q) => q <= NS.maxLogScale()) && st.history.lastUpdate.length === 3 * m.n && st.previousVelocity !== null);
}

sec("5. THE ARM");
{
    const run = X96.runScene("HANG", [X.nedoArm("NEDO-5", 5, W)], { steps: 2, apart: false }), a = run.arms["NEDO-5"];
    ok("!! a real run (HANG, 2 steps, H96's runScene): NeDO ran both steps, finite, with two gaps from H96's measure, positive and below 1, under 10 m/s", a.ran === 2 && a.finite && a.gaps.length === 2 && a.gaps.every((g) => g > 0 && g < 1) && a.vmax < 10 && run.solves.count === 4, J(a.gaps.map((g) => +g.toFixed(6))));
    const sc = X96.sceneOf("HANG"), md = X96.modelOf(sc), stepper = X.nedoArm("n", 5, W).make(sc, md);
    const o1 = stepper(sc.rest, new Float64Array(1323), 0), o2 = stepper(o1.x, o1.v, 1);
    const st = NS.createState(sc.rest, new Float64Array(1323)), gr = NN.meshGraph(md.n, md.edges);
    for (let n = 0; n < 2; n++) NS.step(st, md, { dt: X96.DT, gravity: sc.gravity, planes: null, pinTargets: sc.pinTargets((n + 1) * X96.DT) }, { iterations: 5, weights: W, graph: gr });
    ok("!! the arm is NeDO's solver with its state carried across steps: two arm steps equal two direct steps to the last digit", J([...o2.x]) === J([...st.positions]) && J([...o2.v]) === J([...st.velocity]));
}

// ---------- a hand-built run for readings, checks and lines ----------
const fill = (v) => Array.from({ length: 300 }, () => v);
const BASE = { HANG: { M: [0.3, 0.2, 0.1], N: [0.2, 0.1, 0.05] }, DRAPE: { M: [0.4, 0.3, 0.25], N: [0.5, 0.2, 0.1] }, TWIST: { M: [0.2, 0.15, 0.12], N: [0.1, 0.08, 0.06] } };
function mkAu(edit) {
    const results = {};
    for (const s of X96.SCENES) {
        const arms = {};
        X.NEDO_ITERS.forEach((k, i) => {
            arms[`XPBD-MATCHED-${k}`] = { gaps: fill(BASE[s].M[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 1.5, drift: 0.02, vmax: 0.5 };
            arms[`NEDO-${k}`] = { gaps: fill(BASE[s].N[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 4 * k, drift: s === "DRAPE" ? 0.03 : 0.01, vmax: 0.6 };
        });
        results[s] = { scene: s, ref: { id: "REF", ms: 100, pins: true, finite: true, steps: 300, contact: s === "DRAPE" ? 1e-6 : 0, minApart: 0.03 }, arms, solves: { count: 2100, converged: 2100, tight: 2000, iterations: [50, 60, 70, 80] } };
    }
    results.TWIST.twistAngle = 2 * Math.PI / 3;
    const step3 = () => ({ steps: [1e-7, 2e-7, 3e-7], move: 1e-9, logScale: 1e-6, update: 1e-5, iterations: 15 });
    const au = { results, weights: { binOk: true, checkpointOk: true, countOk: true, count: 113574 }, forward: { f64: 1e-14, f32: 1e-7, logScale64: 1e-15, cases: 3 }, solver: { hang: step3(), fast: step3(), twist: { ...step3(), steps: [1e-7, 2e-6, 6.3e-6] } },
        energy: { worst: 2e-7, structure: true, cases: 3 }, gradient: { worst: 2e-8, scale: 3 }, frame: { same: true, moved: 0.006 }, constants: X96.constantsOf(), nedo: X.constantsOf() };
    if (edit) edit(au);
    return au;
}

sec("6. READINGS");
{
    const v = X.verdictOf(mkAu().results).split("; ");
    ok("!! the verdict has six parts in the registered words, on the hand-built run: A NeDO at 5's medians; B 8 OF 9 (DRAPE at 5 is 0.5 against 0.4); C YES; D YES; E the drifts; F 2 OF 3 (DRAPE 0.03 against 0.02)",
        v.length === 6 && v[0] === "NEDO AT 5 ITERATIONS, MEDIAN STEP GAP: HANG 0.2000 / DRAPE 0.5000 / TWIST 0.1000" && v[1] === "NEDO HAS THE SMALLER MEDIAN GAP THAN XPBD (MATCHED) AT THE SAME ITERATIONS IN 8 OF 9"
        && v[2] === "NEDO'S GAP FALLS FROM 5 TO 10 TO 20 IN EVERY SCENE: YES" && v[3] === "NEDO STAYS BOUNDED AT 5 ITERATIONS IN EVERY SCENE: YES"
        && v[4] === "DRIFT FROM IMPLICIT EULER AFTER 1 S, NEDO AT 5: HANG 0.0100 / DRAPE 0.0300 / TWIST 0.0100" && v[5] === "NEDO AT 5 IS CLOSER TO IMPLICIT EULER AFTER 1 S THAN XPBD (MATCHED) AT 5 IN 2 OF 3", J(v));
    const w = X.verdictOf(mkAu((a) => { a.results.HANG.arms["NEDO-10"].gaps = fill(0.2); a.results.TWIST.arms["NEDO-5"].vmax = 10.5; a.results.DRAPE.arms["NEDO-20"].gaps = fill(0.3); a.results.HANG.arms["NEDO-5"].drift = 0.02; }).results).split("; ");
    ok("!! the other branches: C NO when one scene's 5 equals its 10 (strictly falling); D NO above 10 m/s; B counts that tie as no win and a 20 above XPBD's as a loss (6 OF 9); F a tie is not closer",
        w[2].endsWith(": NO") && w[3].endsWith(": NO") && w[1].endsWith("IN 6 OF 9") && w[4].includes("HANG 0.0200") && w[5].endsWith("IN 1 OF 3"), J(w));
    const d = (edit) => X.verdictOf(mkAu(edit).results).split("; ")[3].endsWith(": NO");
    ok("!! D NO when NeDO at 5 is not finite in a scene, ran fewer steps, or is missing; exactly 10 m/s is bounded",
        d((a) => { a.results.DRAPE.arms["NEDO-5"].finite = false; }) && d((a) => { a.results.DRAPE.arms["NEDO-5"].ran = 120; a.results.DRAPE.arms["NEDO-5"].gaps = fill(0.5).slice(0, 120); }) && d((a) => { delete a.results.HANG.arms["NEDO-5"]; })
        && !d((a) => { a.results.HANG.arms["NEDO-5"].vmax = 10; }) && !X.bounded(undefined) && X.bounded({ finite: true, ran: 2, gaps: [1, 1], vmax: 10 }));
    const z = X.verdictOf(mkAu((a) => { for (const s of X96.SCENES) for (const k of X.NEDO_ITERS) a.results[s].arms[`NEDO-${k}`].gaps = fill(null); delete a.results.TWIST.arms["NEDO-5"]; }).results).split("; ");
    ok("!! nothing to read reads n/a and 0 -- the verdict never throws on a missing arm or every step left out", z[0].endsWith("HANG n/a / DRAPE n/a / TWIST n/a") && z[1].endsWith("IN 0 OF 9") && z[2].endsWith("NO") && z[4].endsWith("TWIST n/a") && z[5].endsWith("IN 1 OF 3"), J(z));
}

sec("7. CHECKS");
{
    const C = (edit) => X.checksOf(mkAu(edit)), names = (cs) => cs.filter((r) => !r.ok).map((r) => r.name.split(" ")[0]).join(), red = (edit, n) => names(C(edit)) === String(n);
    const base = C();
    ok("!! thirteen rows (1, 2, 3, H96's 1 and 4-10 as 4.x, 5, 6), all green on the hand-built run", base.length === 13 && base.every((r) => r.ok === true) && base.map((r) => r.name.split(" ")[0]).join() === "1,2,3,4.1,4.4,4.5,4.6,4.7,4.8,4.9,4.10,5,6", base.map((r) => r.name.split(" ")[0]).join());
    ok("!! 1 red alone: the file not the manifest's; another checkpoint; the wrong count", red((a) => { a.weights.binOk = false; }, 1) && red((a) => { a.weights.checkpointOk = false; }, 1) && red((a) => { a.weights.countOk = false; }, 1));
    ok("!! 2 red alone: float64 at 1.1e-12; float32 at 1.1e-5; two graphs; green at exactly the tolerances", red((a) => { a.forward.f64 = 1.1e-12; }, 2) && red((a) => { a.forward.f32 = 1.1e-5; }, 2) && red((a) => { a.forward.cases = 2; }, 2) && C((a) => { a.forward.f64 = 1e-12; a.forward.f32 = 1e-5; })[1].ok);
    ok("!! 3 red alone: a HANG step 1.1e-6 m off; FAST's third; TWIST's first; a move 1.1e-8; a log scale 1.1e-5; an update 1.1e-4; 14 iterations; a case missing -- and TWIST's second and third steps are REPORTED, not judged",
        red((a) => { a.solver.hang.steps[0] = 1.1e-6; }, 3) && red((a) => { a.solver.fast.steps[2] = 1.1e-6; }, 3) && red((a) => { a.solver.twist.steps[0] = 1.1e-6; }, 3) && red((a) => { a.solver.twist.move = 1.1e-8; }, 3) && red((a) => { a.solver.hang.logScale = 1.1e-5; }, 3)
        && red((a) => { a.solver.fast.update = 1.1e-4; }, 3) && red((a) => { a.solver.hang.iterations = 14; }, 3) && red((a) => { delete a.solver.fast; }, 3) && red((a) => { a.solver.hang.steps = [1e-7, 1e-7]; }, 3)
        && C((a) => { a.solver.twist.steps = [1e-7, 1, 1]; })[2].ok && C()[2].detail.includes("twist after 3 steps 6.30e-6 m (REPORTED)"));
    ok("!! 4 is H96's, over REF and XPBD (matched) only: an XPBD arm that stopped early is 4.1 red; a pin off is 4.7; a constant moved is 4.8; no contact is 4.9; a NeDO arm that stopped early is not a check (it is D)",
        red((a) => { a.results.DRAPE.arms["XPBD-MATCHED-10"].ran = 299; }, "4.1") && red((a) => { a.results.HANG.arms["XPBD-MATCHED-5"].pins = false; }, "4.7") && red((a) => { a.constants.G = 9.8; }, "4.8") && red((a) => { a.results.DRAPE.ref.contact = 0; }, "4.9")
        && red((a) => { a.results.TWIST.twistAngle = 2; }, "4.10") && red((a) => { a.frame.same = false; }, "4.4") && red((a) => { a.results.HANG.solves.converged = 2000; }, "4.5") && red((a) => { a.results.HANG.arms["XPBD-MATCHED-20"].gaps = fill(-1); }, "4.6")
        && red((a) => { a.results.HANG.arms["NEDO-5"].ran = 3; a.results.HANG.arms["NEDO-5"].finite = false; a.results.HANG.arms["NEDO-5"].pins = false; }, ""));
    ok("!! 5 red alone: an arm without H96's record", red((a) => { delete a.results.DRAPE.arms["NEDO-10"].drift; }, 5) && red((a) => { a.results.HANG.arms["NEDO-20"].gaps = null; }, 5));
    const K = (f) => red((a) => { f(a.nedo); }, 6);
    ok("!! 6 red alone for each NeDO constant moved", K((c) => { c.NEDO_ITERS = [5, 10, 40]; }) && K((c) => { c.SPEED_LIMIT = 20; }) && K((c) => { c.TOL.f32 = 1e-4; }) && K((c) => { c.TOL.step = 1e-5; }) && K((c) => { c.PARAMETERS = 1; }) && K((c) => { c.CHECKPOINT_SHA256 = "x"; }));
}

sec("8. REPORT AND GOLDEN LINES");
{
    const L = X.report(mkAu());
    const GOLD = [
        "REF HANG: 2100 solves, 2100 converged at 1e-8 N, 2000 at 1e-10 N, iterations median 65 largest 80",
        "GAP HANG XPBD-MATCHED-5: median 0.3000 p90 0.3000 largest 0.3000 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP HANG NEDO-5: median 0.2000 p90 0.2000 largest 0.2000 left out 0; DRIFT 0.0100; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "GAP HANG XPBD-MATCHED-10: median 0.2000 p90 0.2000 largest 0.2000 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP HANG NEDO-10: median 0.1000 p90 0.1000 largest 0.1000 left out 0; DRIFT 0.0100; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "GAP HANG XPBD-MATCHED-20: median 0.1000 p90 0.1000 largest 0.1000 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP HANG NEDO-20: median 0.0500 p90 0.0500 largest 0.0500 left out 0; DRIFT 0.0100; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "REF DRAPE: 2100 solves, 2100 converged at 1e-8 N, 2000 at 1e-10 N, iterations median 65 largest 80",
        "GAP DRAPE XPBD-MATCHED-5: median 0.4000 p90 0.4000 largest 0.4000 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP DRAPE NEDO-5: median 0.5000 p90 0.5000 largest 0.5000 left out 0; DRIFT 0.0300; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "GAP DRAPE XPBD-MATCHED-10: median 0.3000 p90 0.3000 largest 0.3000 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP DRAPE NEDO-10: median 0.2000 p90 0.2000 largest 0.2000 left out 0; DRIFT 0.0300; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "GAP DRAPE XPBD-MATCHED-20: median 0.2500 p90 0.2500 largest 0.2500 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP DRAPE NEDO-20: median 0.1000 p90 0.1000 largest 0.1000 left out 0; DRIFT 0.0300; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "REF TWIST: 2100 solves, 2100 converged at 1e-8 N, 2000 at 1e-10 N, iterations median 65 largest 80",
        "GAP TWIST XPBD-MATCHED-5: median 0.2000 p90 0.2000 largest 0.2000 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP TWIST NEDO-5: median 0.1000 p90 0.1000 largest 0.1000 left out 0; DRIFT 0.0100; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "GAP TWIST XPBD-MATCHED-10: median 0.1500 p90 0.1500 largest 0.1500 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP TWIST NEDO-10: median 0.0800 p90 0.0800 largest 0.0800 left out 0; DRIFT 0.0100; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "GAP TWIST XPBD-MATCHED-20: median 0.1200 p90 0.1200 largest 0.1200 left out 0; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s; 1.50 ms a step",
        "GAP TWIST NEDO-20: median 0.0600 p90 0.0600 largest 0.0600 left out 0; DRIFT 0.0100; ran 300; fastest vertex 0.6000 m/s; 4.00 ms an iteration",
        "CHECK ok   1 THE WEIGHTS ARE THE CHECKPOINT'S: THE FILE'S SHA256 THE MANIFEST'S, THE CHECKPOINT'S THE REGISTERED ONE, 113574 OF THEM",
        "CHECK ok   2 THE FORWARD PASS IS NEDO'S: FLOAT64 WITHIN 1e-12, FLOAT32 WITHIN 1e-5 OF THE LARGEST UPDATE (THREE GRAPHS) (1.00e-14 / 1.00e-7)",
        "CHECK ok   3 THE SOLVER IS NEDO'S: (3a) HANG AND FAST THREE STEPS AND TWIST ONE WITHIN 1e-6 M; (3b) EVERY ITERATION FROM NEDO'S STATE: MOVE 1e-8 M, LOG SCALE 1e-5, UPDATE 1e-4 (steps 1.0e-7 2.0e-7 3.0e-7 1.0e-7 2.0e-7 3.0e-7 1.0e-7; twist after 3 steps 6.30e-6 m (REPORTED))",
        "CHECK ok   4.1 EVERY ARM RAN EVERY STEP IN EVERY SCENE, EVERY POSITION FINITE",
        "CHECK ok   4.4 THE XPBD FRAME WITHOUT A SPHERE IS clothFrame TO THE LAST DIGIT",
        "CHECK ok   4.5 THE REFERENCE CONVERGED (1e-8 N) ON AT LEAST 99.5 PERCENT OF ITS SOLVES, ITS ENERGY ESTIMATE BELOW 1e-9 OF EVERY DENOMINATOR (6300 of 6300; worst estimate 1.00e-13)",
        "CHECK ok   4.6 THE REFERENCE IS NOT BEATEN (AT MOST 0.5 PERCENT OF STEPS BELOW -1e-6) (0 of 2700)",
        "CHECK ok   4.7 EVERY PIN AT ITS TARGET AT EVERY STEP IN EVERY ARM",
        "CHECK ok   4.8 THE MATERIAL, dt, SIZES AND SPEEDS ARE THE REGISTERED ONES",
        "CHECK ok   4.9 THE SPHERE REACHES THE RUN (REF'S CONTACT ENERGY IS POSITIVE IN DRAPE)",
        "CHECK ok   4.10 THE TWIST REACHES 120 DEGREES BETWEEN THE PINNED COLUMNS AT 1 S (120.000000 deg)",
        "CHECK ok   5 THE GAP AND DRIFT ARE H96'S (EVERY ARM CARRIES H96'S RECORD)",
        "CHECK ok   6 THE NEDO CONSTANTS ARE THE REGISTERED ONES (5, 10, 20 ITERATIONS; 10 M/S; THE TOLERANCES)",
        "VERDICT: NEDO AT 5 ITERATIONS, MEDIAN STEP GAP: HANG 0.2000 / DRAPE 0.5000 / TWIST 0.1000; NEDO HAS THE SMALLER MEDIAN GAP THAN XPBD (MATCHED) AT THE SAME ITERATIONS IN 8 OF 9; NEDO'S GAP FALLS FROM 5 TO 10 TO 20 IN EVERY SCENE: YES; NEDO STAYS BOUNDED AT 5 ITERATIONS IN EVERY SCENE: YES; DRIFT FROM IMPLICIT EULER AFTER 1 S, NEDO AT 5: HANG 0.0100 / DRAPE 0.0300 / TWIST 0.0100; NEDO AT 5 IS CLOSER TO IMPLICIT EULER AFTER 1 S THAN XPBD (MATCHED) AT 5 IN 2 OF 3",
    ];
    ok("!! the report: per scene a REF line and six GAP lines; thirteen CHECK lines; the VERDICT last", L.length === 3 * 7 + 13 + 1 && L[L.length - 1].startsWith("VERDICT: ") && L.filter((l) => l.startsWith("CHECK ok   ")).length === 13);
    ok("!! golden lines, frozen (35, checked by hand against the hand-built run)", Array.isArray(GOLD) && GOLD.length === 35 && J(L) === J(GOLD));
    const bad = X.report(mkAu((a) => { a.weights.binOk = false; a.results.DRAPE.ref.contact = 0; }));
    ok("!! a red run says NOT WEIGHED and names the checks, and prints no verdict", bad[bad.length - 1] === "NOT WEIGHED: 2 check(s) failed -- 1, 4.9" && !bad.some((l) => l.startsWith("VERDICT")) && bad.filter((l) => l.startsWith("CHECK FAIL")).length === 2);
}

sec("9. ROWS ADDED BY THE MUTATION PASS");
{
    // L31: the arm hands the solver the pins' targets at the step's END; HANG's pins never move, so only TWIST can see it
    const sc = X96.sceneOf("TWIST"), md = X96.modelOf(sc), o = X.nedoArm("n", 5, W).make(sc, md)(sc.rest, new Float64Array(1323), 2);
    const st = NS.createState(sc.rest, new Float64Array(1323));
    NS.step(st, md, { dt: X96.DT, gravity: 0, planes: null, pinTargets: sc.pinTargets(3 * X96.DT) }, { iterations: 5, weights: W, graph: NN.meshGraph(md.n, md.edges) });
    ok("!! the arm's pin targets are the scene's at (n + 1) dt: a TWIST step at n = 2 equals a direct step to the targets at 3/300 s, to the last digit", J([...o.x]) === J([...st.positions]));
    // L53, L73: the readings are RELATIVE to the largest update, recomputed here from the fixtures
    let f32 = 0; for (const c of FX.network) { const out = NN.forward(W, c, c.pinned, NN.meshGraph(c.n, c.edges)), big = Math.max(...c.f32.update.map(Math.abs)); f32 = Math.max(f32, Math.max(...c.f32.update.map((v, i) => Math.abs(v - out.update[i]))) / big); }
    ok("!! forwardAgreement's float32 reading is the largest difference over the largest update, recomputed here (to 1e-15 relative), and float32's noise shows (above 1e-7)", near(X.forwardAgreement(FX, W).f32, f32, 1e-15 * f32) && f32 > 1e-7);
    const s = X.solverAgreement(FX, W);
    ok("!! solverAgreement's update reading is relative too: NeDO's float32 shows in every case (above 1e-7 of the largest update)", ["hang", "twist", "fast"].every((k) => s[k].update > 1e-7 && s[k].update <= 1e-4));
    // L89
    ok("!! bounded of a missing arm is false (not undefined)", X.bounded(undefined) === false && X.bounded(null) === false);
    // L97
    ok("!! C on a tie alone: NeDO at 5 equal to NeDO at 10 in one scene (everything else falling) reads NO", X.verdictOf(mkAu((a) => { a.results.TWIST.arms["NEDO-10"].gaps = fill(0.1); }).results).split("; ")[2].endsWith(": NO"));
    // L126, L127: check 3's edges
    const C3 = (edit) => X.checksOf(mkAu(edit))[2].ok;
    ok("!! check 3 is green at exactly its tolerances: every step 1e-6 m, the move 1e-8 m, the log scale 1e-5, the update 1e-4", C3((a) => { for (const k of ["hang", "fast", "twist"]) { a.solver[k].steps = [1e-6, 1e-6, 1e-6]; a.solver[k].move = 1e-8; a.solver[k].logScale = 1e-5; a.solver[k].update = 1e-4; } }));
    ok("!! check 3 red on HANG's second step alone, and on FAST's first alone", !C3((a) => { a.solver.hang.steps[1] = 2e-6; }) && !C3((a) => { a.solver.fast.steps[0] = 2e-6; }));
    // L144: the iterations are sorted before they are read
    const R = X.report(mkAu((a) => { for (const k of X96.SCENES) a.results[k].solves.iterations = [80, 50, 70, 60]; }));
    ok("!! the REF line sorts the iterations it reads (80, 50, 70, 60 -> median 65, largest 80)", R[0] === "REF HANG: 2100 solves, 2100 converged at 1e-8 N, 2000 at 1e-10 N, iterations median 65 largest 80");
    // ---- nedoNet and nedoSolver ----
    ok("!! a weights file with bytes left over is refused, and the error says how many bytes for how many floats (a short one cannot be read at all)", (() => { try { NN.loadWeights(WI.manifest, Buffer.concat([WI.bytes, Buffer.alloc(4)])); return false; } catch (e) { return e.message === "weights: 454300 bytes for 113574 floats"; } })()
        && (() => { try { NN.loadWeights(WI.manifest, WI.bytes.subarray(0, 8)); return false; } catch { return true; } })());
    const rD = NS.datRadius(), z3 = new Float64Array(3), at = (d) => NS.datProject(z3, Float64Array.from([d, 0, 0]), z3, rD).refresh;
    ok("!! DAT asks for a refresh from r (1 - 1e-6) on: at r (1 - 1e-7) yes, at r (1 - 2e-6) no", at(rD * (1 - 1e-7)) === true && at(rD * (1 - 2e-6)) === false);
    const oo = [0.003, -0.002, 0.001], dv = [0.01, 0.012, -0.007], q = NS.datProject(z3, Float64Array.from(oo.map((v, i) => v + dv[i])), Float64Array.from(oo), rD), mv = [0, 1, 2].map((i) => q.positions[i] - oo[i]), t = mv[0] / dv[0];
    ok("!! DAT from a point off the reference, in a slanted direction: the move is cut along itself to the ball's surface (|x - reference| = r to 1e-15, the same direction, a fraction in (0, 1))",
        near(Math.hypot(...q.positions), rD, 1e-15) && near(mv[1], t * dv[1], 1e-15) && near(mv[2], t * dv[2], 1e-15) && t > 0 && t < 1 && q.refresh);
    const far = NS.datProject(z3, Float64Array.from([0.010, 0, 0]), Float64Array.from([0.008, 0, 0]), rD);
    ok("!! DAT from a point 0.008 m out, moving 0.002 m further out: the move is cut at the surface (0.0085 m), though the same move backwards would stay inside", near(far.positions[0], rD, 1e-15) && far.refresh);
    const c0 = FX.solver[0], m0 = buildClothModel(c0.rest, c0.faces, c0.pinned), fast = new Float64Array(c0.rest.length);
    for (let i = 0; i < m0.n; i++) fast[3 * i + 2] = 30;
    const sp = NS.createState(c0.rest, fast); NS.step(sp, m0, { dt: 1 / 300, gravity: 9.81, planes: null, pinTargets: c0.steps[0].targets }, { iterations: 0, weights: W, graph: NN.meshGraph(m0.n, m0.edges) });
    const free = c0.pinned.findIndex((p) => !p);
    ok("!! the prepare pass refreshes at most 8 times: a sheet aimed 0.1 m away in one step (30 m/s) gets 8 radii (0.068 m) and no further before any iteration",
        near(sp.positions[3 * free + 2] - c0.rest[3 * free + 2], 8 * rD, 1e-12) && sp.positions[3 * free] === c0.rest[3 * free], String(sp.positions[3 * free + 2] - c0.rest[3 * free + 2]));
    const planesAt = (dy) => ({ points: Float64Array.from(c0.rest, (v, i) => (i % 3 === 1 ? v + dy : v)), normals: Float64Array.from(c0.rest, (_, i) => (i % 3 === 1 ? 1 : 0)), displacement: new Float64Array(c0.rest.length) });
    const one = (planes) => { const s1 = NS.createState(c0.rest, c0.velocity); NS.step(s1, m0, { dt: 1 / 300, gravity: c0.gravity, planes, pinTargets: c0.steps[0].targets }, { iterations: 1, weights: W, graph: NN.meshGraph(m0.n, m0.edges) }); return J([...s1.positions]); };
    ok("!! the solver hands the body planes to the energy: a floor 1 mm above the sheet changes the step; one 1 m below it changes nothing", one(planesAt(0.001)) !== one(null) && one(planesAt(-1)) === one(null));
}

// v4943 (definitionGates named agreements as unnamed): the assembly the command runs, against the parts graded above.
{
    const ag = X.agreements(FX, WI);
    ok("!! agreements() carries the weights check and the forward agreement the rows above grade separately, unchanged",
        ag.weights.binOk && ag.weights.checkpointOk && J(ag.forward) === J(X.forwardAgreement(FX, W)) && "solver" in ag && "energy" in ag);
}

console.log(`\n${fails ? "SOME CHECKS FAILED: " + fails : "all checks pass"}`);
finished = true; if (fails) process.exitCode = 1;
