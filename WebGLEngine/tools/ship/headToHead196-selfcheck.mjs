// WebGLEngine/tools/ship/headToHead196-selfcheck.mjs -- grades Round H196's library, tools/ship/headToHead196.mjs, on real steps and on a made-up run.
// Run: node tools/ship/headToHead196-selfcheck.mjs
// SABOTAGED 2026-12-30, 35 breaks of the library in scratch worktrees beside an unbroken control (green): all 35 red by name.
//   the finishing pass: given a configuration again (H194's fault); its answer swapped for H194's; the second road the first; accept at 1e-5
//   a step: room from the start; height reversed; converged read off H194; H194's gradient lost
//   the run: NeDO's history dropped; one more NeDO iteration; 160 running 80; 112 running 160; the world advanced by NeDO; graded off the stride
//   the measures: a missing gap matching any; tiny dropped; the control not moved; rejudged claiming every step; dearer taking cheaper counts, or all;
//   closer taking a missing median, or a tie
//   checks and parts: 1 without the sha, or with any failed check; 2 at 90%; 3 without its control, or its L-BFGS arm; 4 without its count, or its floor;
//   5 and GAPS STAND one way only; WEIGHED always yes; CLOSER on some count, or on none; the verdict ignoring its checks
"use strict";
import fs from "node:fs";
import * as R from "../../physics/learned/nedoRigid.mjs";
import * as H194 from "./headToHead194.mjs";
import * as X from "./headToHead178.mjs";
import * as H from "./headToHead196.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

let fails = 0;
const ok = (n, c, d = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${n}${d ? "   " + d : ""}`); };
const at = (p) => new URL("../../" + p, import.meta.url), W = loadWeights(JSON.parse(fs.readFileSync(at("physics/learned/nedo/nedo-rigid-pr8.manifest.json"), "utf8")), new Uint8Array(fs.readFileSync(at("physics/learned/nedo/nedo-rigid-pr8.f32.bin"))));
const { BARS, LONGEST, PORT, ARM, record, finish, gradeStep, readCell, finishedRate, medianGap, apart, misaligned, rejudged, dearer, closer, checks, partsOf, verdictOf, report } = H;
const { sha, record: rec } = record();

console.log("1. what was registered");
ok("the bars are the registered ones", JSON.stringify(BARS) === JSON.stringify({ accept: 1e-8, finished: 0.995, room: 1e-9, port: 0.1, lbfgs: 1e-6, tiny: 1e-12, negative: -1e-6 }) && Object.isFrozen(BARS));
ok("160 iterations is the longest count H194 timed, and the CHAIN48 arm at 112 is one it recorded", LONGEST === 160 && PORT === 5 && ARM.count === rec.cells[ARM.cell].arms[ARM.id].count && ARM.count === 112);
ok("H194's record is NOT WEIGHED on its second check alone", rec.verdict.startsWith("NOT WEIGHED (check 2") && rec.checks.filter((c) => !c.pass).length === 1);

console.log("2. one real step of the hinged chain");
{
    const w = R.chainWorld(), s = R.rigidState(w), p = R.rigidProblem(w, s), base = H194.referenceOf(w, p), done = finish(w, p, base.pose), E = (a, b) => R.rigidDifference(w, a, b, p.ctx);
    ok("!! H194's reference stops over the bar and the finishing pass goes under it, at the same energy", !base.converged && base.gmax > 1e-7 && done.gmax <= BARS.accept && Math.abs(E(base.pose, done.pose)) < 1e-13, `${base.gmax.toExponential(1)} to ${done.gmax.toExponential(1)}`);
    const ten = H194.lbfgsAt(w, p, 10), g = gradeStep(w, p, base, { A: ten, B: p.target, C: base.pose });
    ok("a step's gap is the energy above the finished answer over the step's room; the target's own is 1", g.gaps.A === E(ten, done.pose) / E(p.target, done.pose) && Math.abs(g.gaps.B - 1) < 1e-12 && Math.abs(g.gaps.C) < 1e-9 && g.gaps.A > 0.01, `${g.gaps.A.toFixed(3)}`);
    ok("it keeps H194's gradient beside the finished one, its answer's height, and what a second road from the target found", g.h194 === base.gmax && g.gmax === done.gmax && g.converged && g.above === E(base.pose, done.pose) && g.roads === E(finish(w, p, p.target).pose, done.pose) && g.room === E(p.target, done.pose));
    const bad = gradeStep(w, p, { pose: ten, gmax: 1 }, {}); ok("an H194 answer that was NOT at the bottom shows as height above it", bad.above > 1e-6 && bad.converged);
}

console.log("3. a short run against H194's record");
const short = Object.fromEntries(H194.CELLS.map((c) => [c.key, readCell(c, W, { steps: 7 })]));
for (const c of H194.CELLS) {
    const mine = short[c.key].rows, there = rec.cells[c.key].arms;
    ok(`!! ${c.key}: steps 0 and 6 reproduce the recorded gaps of NeDO at 5`, mine.length === 2 && short[c.key].bodies === rec.cells[c.key].bodies && apart(mine.map((q) => q.gaps["NEDO-5"]), there["NEDO-5"].gaps.slice(0, 2)) <= BARS.port, apart(mine.map((q) => q.gaps["NEDO-5"]), there["NEDO-5"].gaps.slice(0, 2)).toExponential(1));
    ok(`${c.key}: the arms are NeDO at 5 and L-BFGS at 160${c.key === ARM.cell ? ", and at 112" : ""}`, Object.keys(mine[0].gaps).join() === ["NEDO-5", "LBFGS-160", ...(c.key === ARM.cell ? ["OVER-5"] : [])].join());
}
ok("!! CHAIN48: L-BFGS at 112 reproduces its recorded gaps too", apart(short.CHAIN48.rows.map((q) => q.gaps["OVER-5"]), rec.cells.CHAIN48.arms["OVER-5"].gaps.slice(0, 2), BARS.tiny) <= BARS.lbfgs);
{
    const w = R.chainWorld(), s = R.rigidState(w); for (let k = 0; k < 6; k++) { const p = R.rigidProblem(w, s); R.rigidFinish(w, s, H194.referenceOf(w, p).pose); }
    const p = R.rigidProblem(w, s), base = H194.referenceOf(w, p), g = gradeStep(w, p, base, { L: H194.lbfgsAt(w, p, 160) });
    ok("the world is advanced by H194's own answer, and the arm named 160 ran 160", g.h194 === short.CHAIN.rows[1].h194 && g.gaps.L === short.CHAIN.rows[1].gaps["LBFGS-160"]);
}

console.log("4. the measures");
ok("apart: the largest relative difference, Infinity where one side has no gap or the lists differ", Math.abs(apart([1, 2.2], [1, 2]) - 0.1) < 1e-12 && apart([null, 1], [null, 1]) === 0 && apart([null], [1]) === Infinity && apart([1], [null]) === Infinity && apart([1], [1, 1]) === Infinity && apart([], []) === Infinity);
ok("apart forgives `tiny` and no more", apart([1e-13], [0], 1e-12) === 0 && Math.abs(apart([1 + 3e-12], [1], 1e-12) - 2e-12) < 1e-15 && apart([1e-13], [2e-13]) === 0.5);
ok("misaligned: this list from its second against that one from its first, holes left out", misaligned([9, 1, 2], [1, 2, 7]) === 0 && Math.abs(misaligned([9, 3, 2], [1, 2, 7]) - 2) < 1e-12 && misaligned([9, null, 2], [1, 2, 7]) === 0 && misaligned([9, 5, 2], [null, 2, 7]) === 0);
ok("closer: only a smaller finite median, never a missing one", closer({ lbfgs: 1, nedo: 2 }) && !closer({ lbfgs: 2, nedo: 1 }) && !closer({ lbfgs: 1, nedo: 1 }) && !closer({ lbfgs: null, nedo: 1 }) && !closer({ lbfgs: -1, nedo: null }));

// a whole made-up run that passes: H194's own gaps, finished
const make = () => ({ sha, onDisk: sha, record: structuredClone(rec), cells: Object.fromEntries(H194.CELLS.map((c) => [c.key, { bodies: 6, rows: Array.from({ length: 40 }, (_, i) => ({ gmax: 1e-10, converged: true, h194: 1e-5, room: 1e-3, above: 1e-15, roads: -1e-15, gaps: { "NEDO-5": rec.cells[c.key].arms["NEDO-5"].gaps[i], "LBFGS-160": 1e-7 * (i + 1), ...(c.key === ARM.cell ? { "OVER-5": rec.cells[c.key].arms["OVER-5"].gaps[i] } : {}) } })) }])) });
const failing = (f) => { const r = make(); f(r); return checks(r).filter((c) => !c.pass).map((c) => c.id).join(); }, part = (f, i) => { const r = make(); f(r); return partsOf(r)[i].yes; };
{
    const r = make(), c = r.cells.CHAIN; c.rows[0].converged = c.rows[1].converged = false;
    ok("finishedRate and medianGap read the rows", finishedRate(c) === 0.95 && medianGap(c, "LBFGS-160") === H194.medianOf(Array.from({ length: 40 }, (_, i) => 1e-7 * (i + 1))));
    const j = rejudged(rec, r.cells);
    ok("!! rejudged changes the count of converged steps and nothing else, and leaves the record alone", j.cells.CHAIN.converged === 38 && j.cells.HEAP.converged === 40 && rec.cells.CHAIN.converged === 0 && H194.CELLS.every((k) => { const { converged: a, ...x } = j.cells[k.key], { converged: b, ...y } = rec.cells[k.key]; return JSON.stringify(x) === JSON.stringify(y); }));
    const d = dearer(rec, "CHAIN", c), e = dearer(rec, "CHAIN48", r.cells.CHAIN48);
    ok("!! dearer: every NeDO count that cost at least 160 iterations' time -- all three on CHAIN, not the 5 on CHAIN48", d.map((q) => q.k).join() === "5,10,20" && e.map((q) => q.k).join() === "10,20" && d[0].ms === rec.cells.CHAIN.times["NEDO-5"] && d[0].lbfgsMs === rec.cells.CHAIN.curve.at(-1)[1] && d[1].nedo === rec.cells.CHAIN.arms["NEDO-10"].median && d[0].lbfgs === medianGap(c, "LBFGS-160"));
}

console.log("5. checks, parts, verdict");
ok("the made-up run passes every check", failing(() => {}) === "", checks(make()).map((c) => c.id).join());
ok("1: a record that is not the branch's, or that failed another check, fails", failing((r) => { r.onDisk = "0".repeat(64); }) === "1" && failing((r) => { r.record.checks[4].pass = false; }) === "1" && failing((r) => { r.sha = r.onDisk = ""; }) === "1");
ok("2: one unfinished step in 40 fails, on any cell", H194.CELLS.every((c) => failing((r) => { r.cells[c.key].rows[3].converged = false; }) === "2"));
ok("3: gaps that would fit the record as well one step along fail", failing((r) => { r.record.cells.CHAIN.arms["NEDO-5"].gaps.fill(0.04); r.cells.CHAIN.rows.forEach((q) => { q.gaps["NEDO-5"] = 0.04; }); }) === "3");
ok("3: a NeDO gap 12% off fails and 8% does not; L-BFGS's at 112 by 2e-6 fails", failing((r) => { r.cells.HEAP.rows[20].gaps["NEDO-5"] *= 1.12; }) === "3" && failing((r) => { r.cells.HEAP.rows[20].gaps["NEDO-5"] *= 1.08; }) === "" && failing((r) => { const g = r.cells.CHAIN48.rows[2].gaps; g["OVER-5"] = g["OVER-5"] * (1 + 2e-6) + 2e-12; }) === "3");
ok("4: a missing step, a number that is not finite, a gap under -1e-6 fail", failing((r) => { r.cells.CHAIN.rows.pop(); r.record.cells.CHAIN.arms["NEDO-5"].gaps.pop(); }) === "4" && failing((r) => { r.cells.CHAIN.rows[1].above = NaN; }) === "4" && failing((r) => { r.cells.CHAIN.rows[1].gaps["LBFGS-160"] = -2e-6; }) === "4");
ok("5: two roads that end 2e-9 of the room apart fail, either way", failing((r) => { r.cells.CHAIN.rows[1].roads = 2e-12; }) === "5" && failing((r) => { r.cells.CHAIN.rows[1].roads = -2e-12; }) === "5");
ok("a missing cell fails its checks and does not throw", failing((r) => { delete r.cells.HEAP; }).startsWith("2,3,4,5"));
ok("GAPS STAND: an answer 2e-9 of the room above, or below, turns it", part(() => {}, 0) && !part((r) => { r.cells.HEAP.rows[9].above = 2e-12; }, 0) && !part((r) => { r.cells.HEAP.rows[9].above = -2e-12; }, 0));
ok("!! H194 WEIGHED is its own verdict function's answer", part(() => {}, 1) && partsOf(make())[1].detail === H194.verdictOf(rejudged(rec, make().cells)) && !part((r) => { r.cells.HEAP.rows[0].converged = false; }, 1));
ok("CLOSER FOR LESS: one count where NeDO is closer turns it, and so does a cell with no dearer count", [2, 3, 4].every((i) => part(() => {}, i)) && !part((r) => { r.record.cells.CHAIN.arms["NEDO-20"].median = 1e-9; }, 2) && !part((r) => { for (const k of [5, 10, 20]) r.record.cells.HEAP.times["NEDO-" + k] = 0.01; }, 3) && !part((r) => { r.cells.CHAIN48.rows.forEach((q) => { q.gaps["LBFGS-160"] = null; }); }, 4));
ok("the verdict names a failed check, else the parts in order", verdictOf(make()) === "H194'S GAPS STAND; H194 WEIGHED; L-BFGS CLOSER FOR LESS on CHAIN; L-BFGS CLOSER FOR LESS on HEAP; L-BFGS CLOSER FOR LESS on CHAIN48" && (() => { const r = make(); r.cells.CHAIN.rows[0].converged = false; return verdictOf(r).startsWith("NOT WEIGHED (check 2"); })() && (() => { const r = make(); r.cells.CHAIN.rows[0].above = 1; return verdictOf(r).startsWith("NOT: H194'S GAPS STAND"); })());
{ const l = report(make()); ok("the report has a line a cell, five checks, five parts and the verdict; a partial run only its cells", l.length === 14 && l.at(-1) === "VERDICT: " + verdictOf(make()) && report({ cells: { CHAIN: make().cells.CHAIN } }).length === 1); }
console.log(fails ? `\n${fails} FAILED` : "\nall checks pass");
process.exit(fails ? 1 : 0);
