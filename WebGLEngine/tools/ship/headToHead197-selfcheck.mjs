// WebGLEngine/tools/ship/headToHead197-selfcheck.mjs -- grades Round H197's library, tools/ship/headToHead197.mjs, on real steps with the float64 network
// standing in for the card, and on a made-up run. The card's own network is headToHead194-selfcheck's business.
// Run: node tools/ship/headToHead197-selfcheck.mjs
// SABOTAGED 2026-12-30, 32 breaks of the library in scratch worktrees beside an unbroken control (green): 30 red by name (one by the gate throwing), 2
// equivalent. The two: the opponents read off the raw curve (the last count under a time is the same on the settled one), and a missing-opponent guard
// that another clause already covered, now gone.
//   the reference: no finishing pass; finished from the target; accept at 1e-5; the arms graded by H194's own
//   the opponents: a tie refused; the first count for the last; costOf off the raw curve; one named with no count; left out of the arms; always in them
//   the checks: 1 any adapter; 2 at 90%; 3 without its timing, its arms' finiteness, its count, its length or its floor, or refusing a hole; 4 without its
//   zero times, its cost or its unknown count; 5 on direction alone, scale alone, or fewer poses
//   the parts: ahead at some count, on a tie, with no median, reversed; the verdict ignoring its checks; a rehearsal given a verdict
"use strict";
import fs from "node:fs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import * as X from "./headToHead178.mjs";
import * as H194 from "./headToHead194.mjs";
import * as H from "./headToHead197.mjs";
import { finish } from "./headToHead196.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

let fails = 0;
const ok = (n, c, d = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); };
const at = (p) => new URL("../../" + p, import.meta.url), W = loadWeights(JSON.parse(fs.readFileSync(at("physics/learned/nedo/nedo-rigid-pr8.manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(at("physics/learned/nedo/nedo-rigid-pr8.f32.bin"))));
const { ACCEPT, finishedReference, opponents, armsOf, costOf, gradeCell, checks, ahead, partsOf, verdictOf, report } = H;

console.log("1. the reference");
{
    const w = R.chainWorld(), s = R.rigidState(w), p = R.rigidProblem(w, s), a = H194.referenceOf(w, p), b = finishedReference(w, p), c = finish(w, p, a.pose);
    ok("!! H194's reference stops over 1e-8 on the first step of the chain; this one goes under it, from H194's answer", ACCEPT === 1e-8 && a.gmax > 1e-7 && b.gmax <= 1e-8 && b.converged === true && b.gmax === c.gmax && b.pose.pos.every((v, i) => v === c.pose.pos[i]), `${a.gmax.toExponential(1)}, ${b.gmax.toExponential(1)}`);
}

console.log("2. the opponents");
const curve = [[1, 0.5], [2, 0.3], [4, 0.6], [8, 1], [16, 2], [32, 4]], times = { "NEDO-5": 1, "NEDO-10": 3.9, "NEDO-20": 9 };
ok("!! the largest count that cost no more than NeDO did: a tie counts, the next one up does not", JSON.stringify(opponents(curve, times)) === '{"UNDER-5":8,"UNDER-10":16,"UNDER-20":32}');
ok("a NeDO time under the whole curve has no opponent, and is left out of the arms", JSON.stringify(opponents(curve, { ...times, "NEDO-5": 0.1 })) === '{"UNDER-10":16,"UNDER-20":32}' && armsOf(opponents(curve, { ...times, "NEDO-5": 0.1 })).join() === "NEDO-5,NEDO-10,UNDER-10,NEDO-20,UNDER-20");
ok("a slow first reading does not outlive a cheaper longer one: 1 iteration costs what 2 did", costOf(curve, 1) === 0.3 && costOf(curve, 16) === 2 && costOf(curve, 3) === null && opponents(curve, { ...times, "NEDO-5": 0.35 })["UNDER-5"] === 2);

console.log("3. grading, on seven steps of the chain");
{
    const c = H194.CELLS[0], w = c.make(), counts = { "UNDER-5": 40, "UNDER-10": 80, "UNDER-20": 160 }, stand = { forward: async (i) => R.rigidNetwork(W, H194.featuresOf(w, i), w.graph, w.group, i.logScale) };
    const g = await gradeCell(w, stand, W, counts, { steps: 7 }), w2 = c.make(), s = R.rigidState(w2), want = [];
    for (let k = 0; k < 7; k++) { const p = R.rigidProblem(w2, s), r = finishedReference(w2, p), E = (a, b) => R.rigidDifference(w2, a, b, p.ctx); if (k % 6 === 0) want.push(X.gapOf({ above: E(H194.lbfgsAt(w2, p, 40), r.pose), room: E(p.target, r.pose) })); R.rigidFinish(w2, s, r.pose); }
    ok("!! every graded step converged, and UNDER-5's gaps are L-BFGS's at its count, off the finished reference, on the finished reference's own run", g.solves === 2 && g.converged === 2 && JSON.stringify(g.gaps["UNDER-5"]) === JSON.stringify(want), want.map((v) => v.toExponential(2)).join(", "));
    ok("the longer count is closer, and all six arms are there", Object.keys(g.gaps).join() === armsOf(counts).join() && g.gaps["UNDER-20"][1] < g.gaps["UNDER-5"][1]);
}

const make = () => ({ adapter: "nvidia / pascal / D3D12", agreement: Object.fromEntries(H194.CELLS.map((c) => [c.key, [0, 1, 2].map(() => ({ direction: 2e-6, scale: 3e-6 }))])), cells: Object.fromEntries(H194.CELLS.map((c) => { const counts = opponents(curve, times); return [c.key, { bodies: 6, finite: true, times: { ...times }, curve: structuredClone(curve), counts, solves: 40, converged: 40, arms: Object.fromEntries(armsOf(counts).map((id) => [id, { median: id.startsWith("NEDO") ? 0.03 : 1e-7, gaps: Array(40).fill(id.startsWith("NEDO") ? 0.03 : 1e-7), finite: true }])) }]; })) });
const failing = (f) => { const r = make(); f(r); return checks(r).filter((c) => !c.pass).map((c) => c.id).join(); }, part = (f, i = 0) => { const r = make(); f(r); return partsOf(r)[i].yes; };
console.log("4. checks");
ok("the made-up run passes", failing(() => {}) === "" && checks(make()).length === 5);
ok("1: a software adapter, or none, fails", failing((r) => { r.adapter = "google / swiftshader"; }) === "1" && failing((r) => { r.adapter = null; }) === "1");
ok("2: one unfinished step in 40 fails, in any cell", H194.CELLS.every((c) => failing((r) => { r.cells[c.key].converged = 39; }) === "2"));
ok("3: an arm or a timing not finite, a short run, a missing gap or one under -1e-6 fails; a hole does not", failing((r) => { r.cells.HEAP.arms["NEDO-10"].finite = false; }) === "3" && failing((r) => { r.cells.HEAP.finite = false; }) === "3" && failing((r) => { const d = r.cells.HEAP; d.solves = d.converged = 39; for (const a of Object.values(d.arms)) a.gaps.pop(); }) === "3" && failing((r) => { r.cells.HEAP.arms["UNDER-5"].gaps.pop(); }) === "3" && failing((r) => { r.cells.HEAP.arms["UNDER-5"].gaps[3] = -2e-6; }) === "3" && failing((r) => { r.cells.HEAP.arms["UNDER-5"].gaps[3] = null; }) === "");
ok("4: an opponent that cost more than its NeDO arm, or is missing, or a time of zero, fails", failing((r) => { r.cells.CHAIN.counts["UNDER-5"] = 16; }) === "4" && failing((r) => { delete r.cells.CHAIN.counts["UNDER-5"]; }) === "4" && failing((r) => { r.cells.CHAIN.curve[0][1] = 0; }) === "4" && failing((r) => { r.cells.CHAIN.counts["UNDER-5"] = 3; }) === "4");
ok("5: one pose 2e-5 apart in direction or in scale fails, and so does a pose not read", failing((r) => { r.agreement.HEAP[2].direction = 2e-5; }) === "5" && failing((r) => { r.agreement.HEAP[2].scale = 2e-5; }) === "5" && failing((r) => { r.agreement.HEAP.pop(); }) === "5");
ok("a cell that did not run fails and does not throw", failing((r) => { delete r.cells.CHAIN48; delete r.agreement.CHAIN48; }) === "2,3,4,5");

console.log("5. parts, verdict, report");
ok("ahead: lower at all three counts; one count, a tie or a missing median is not enough", H194.CELLS.every((_, i) => part(() => {}, i)) && !part((r) => { r.cells.CHAIN.arms["NEDO-20"].median = 1e-8; }) && !part((r) => { r.cells.CHAIN.arms["NEDO-5"].median = 1e-7; }) && !part((r) => { r.cells.CHAIN.arms["UNDER-10"].median = null; }) && !part((r) => { r.cells.CHAIN.arms["NEDO-10"].median = null; r.cells.CHAIN.arms["UNDER-10"].median = -1e-14; }) && !ahead({ arms: {} }));
ok("the verdict names a failed check, else the parts in order", verdictOf(make()) === H194.CELLS.map((c) => "L-BFGS AHEAD AT EQUAL TIME on " + c.key).join("; ") && (() => { const r = make(); r.cells.HEAP.converged = 0; return verdictOf(r).startsWith("NOT WEIGHED (check 2"); })() && (() => { const r = make(); r.cells.CHAIN.arms["NEDO-20"].median = 1e-8; return verdictOf(r).startsWith("NOT: L-BFGS AHEAD AT EQUAL TIME on CHAIN;"); })());
ok("the report: adapter, five checks, three parts, verdict; a rehearsal has no checks and no verdict; a box with no card one line", report(make()).length === 10 && report({ ...make(), smoke: true }).length === 4 && report({ adapter: null, notRun: "no card" }).join() === "adapter null, NOT RUN: no card");
{ const src = fs.readFileSync(at("tools/ship/headToHead197Cmd.mjs"), "utf8"); ok("the command times NeDO and the curve before it grades, writes only off a rehearsal, and takes its opponents from its own curve", src.indexOf("H.curveOf(") > src.indexOf("H.timeOf(runs)") && src.indexOf("Q.gradeCell(") > src.indexOf("Q.opponents(d.curve, d.times)") && src.indexOf("if (SMOKE) return;") > 0 && src.indexOf("if (SMOKE) return;") < src.indexOf("writeFileSync")); }
console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exit(fails ? 1 : 0);
