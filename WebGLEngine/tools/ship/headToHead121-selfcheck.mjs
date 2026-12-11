// WebGLEngine/tools/ship/headToHead121-selfcheck.mjs -- H121's library (tools/ship/headToHead121.mjs): DRAPE at 40 and 80 iterations.
//
// The verdict on fabricated tables (accepted at 40, at 80 only, at neither; the largest gap falling at each doubling or
// not), the five checks failing by name, the control's 1 percent on both sides, H104's DRAPE-20 row as recorded, a short
// real adjudication with its row's shape, and the command (export-free, a short run never over the round's file).
//
// SABOTAGE LOG (each in an isolated copy of the file, never the live tree):
//   S1 the verdict naming the largest accepted count, not the smallest -> row 2 red by name.
//   S2 FALLS AT EACH DOUBLING read as 80 < 20 alone -> row 2 red by name.
//   S3 the control's tolerance at 2 percent -> row 4 red by name.
//   S4 check 1 not asking that every count ran its 300 steps -> row 3 red by name.
//   S5 the control reading the median alone -> rows 3 and 4 red by name.
//   S6 check 2 not reading the run's own reference -> row 3 red by name.
//   S7 the command's child not passing the reference to adjudicateOn -> not caught, and harmless: the child sets the
//      module's reference to H101's first (C.setReference), and check 2 grades the reference every row records.
import fs from "node:fs";
import * as H from "./headToHead121.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };
const h104 = JSON.parse(fs.readFileSync(new URL("../../brain/rig-results/head-to-head104.json", import.meta.url), "utf8"));
const c20 = H.h104Row(h104);

ok("1 H104's DRAPE-20 row is read from its file: refused, median 1.66e-2, largest 0.543, 300 steps on H101's reference",
   !!c20 && c20.pass === false && Math.abs(c20.median - 0.01658) < 1e-4 && Math.abs(c20.max - 0.5433) < 1e-3 && c20.steps === 300 && c20.reference === "h101" && H.h104Row({}) === null && H.h104Row(null) === null);

const gapsWith = (over) => Array.from({ length: 300 }, (_, i) => (over.includes(i + 1) ? 0.3 : 1e-4));
const row = (k, pass, max, over = []) => ({ pass, iterations: k, steps: 300, ran: 300, finite: true, pins: true, reference: "h101", median: pass ? 1e-4 : 0.02, max, gaps: gapsWith(over), refConverged: 299, seconds: 100 });
const run = (t40, t80, t20 = { ...row(20, false, c20.max, [80]), median: c20.median }) => ({ reference: "h101", steps: 300, table: { 20: t20, 40: t40, 80: t80 }, weights: { binOk: true, checkpointOk: true, countOk: true }, constants: { KEY: { medianGap: 0.01, maxGap: 0.1 } } });
{ const a = H.verdictOf(run(row(40, true, 0.05), row(80, true, 0.01))), b = H.verdictOf(run(row(40, false, 0.3, [80, 81]), row(80, true, 0.05))), c = H.verdictOf(run(row(40, false, 0.6, [80]), row(80, false, 0.2, [82])));
  ok("2 the verdict: the smallest of 40, 80 accepted, or NEITHER; the largest gaps and first steps over 0.1 at 20 / 40 / 80; FALLS AT EACH DOUBLING only when 40 < 20 and 80 < 40",
     a === "DRAPE ACCEPTED AT 40; THE LARGEST GAP AT 20 / 40 / 80: 5.43e-1 / 5.00e-2 / 1.00e-2, FIRST STEP OVER 0.1: 80 / NONE / NONE; IT FALLS AT EACH DOUBLING" &&
     b === "DRAPE ACCEPTED AT 80; THE LARGEST GAP AT 20 / 40 / 80: 5.43e-1 / 3.00e-1 / 5.00e-2, FIRST STEP OVER 0.1: 80 / 80 / NONE; IT FALLS AT EACH DOUBLING" &&
     c === "DRAPE ACCEPTED AT NEITHER; THE LARGEST GAP AT 20 / 40 / 80: 5.43e-1 / 6.00e-1 / 2.00e-1, FIRST STEP OVER 0.1: 80 / 80 / 82; IT DOES NOT FALL AT EACH DOUBLING", a + " | " + c); }

{ const fail = (mut) => { const r = run(row(40, false, 0.3), row(80, true, 0.05)); mut(r); return H.checksOf(r, h104).filter((q) => !q.ok).map((q) => q.name.split(" ")[0]).join(","); };
  ok("3 each check fails by name: a count short of 300 steps, not finite or a pin moved (1; a count missing altogether is 1 and 2), another reference on the run or a row (2), another weights file (3), H102's key changed (4), DRAPE-20 off H104's (5); a green run fails none",
     fail(() => {}) === "" && fail((r) => { r.table[80].ran = 299; }) === "1" && fail((r) => { r.table[40].finite = false; }) === "1" && fail((r) => { r.table[20].pins = false; }) === "1" && fail((r) => { delete r.table[40]; }) === "1,2" &&
     fail((r) => { r.reference = "h96"; }) === "2" && fail((r) => { r.table[80].reference = "h96"; }) === "2" && fail((r) => { r.weights.countOk = false; }) === "3" && fail((r) => { r.constants.KEY.maxGap = 0.2; }) === "4" &&
     fail((r) => { r.table[20].median = c20.median * 1.02; }) === "5" && fail((r) => { r.table[20].max = c20.max * 0.98; }) === "5"); }

{ const at = (m, x) => { const r = run(row(40, false, 0.3), row(80, true, 0.05)); r.table[20].median = c20.median * m; r.table[20].max = c20.max * x; return H.checksOf(r, h104)[4].ok; };
  ok("4 the control's 1 percent holds on both sides of H104's median and largest (0.995 and 1.005 pass; 0.985 and 1.015 do not)",
     at(1, 1) && at(0.995, 1.005) && at(1.005, 0.995) && !at(0.985, 1) && !at(1, 1.015) && H.CONTROL === 20 && H.CONTROL_TOL === 0.01 && JSON.stringify(H.COUNTS) === "[20,40,80]"); }

{ const dir = new URL("../../physics/learned/nedo/", import.meta.url), m = JSON.parse(fs.readFileSync(new URL(C.WEIGHTS_FILES.manifest, dir), "utf8"));
  const W = loadWeights(m, new Uint8Array(fs.readFileSync(new URL(C.WEIGHTS_FILES.bin, dir))));
  const v = C.adjudicateOn(H.SCENE, { iterations: 40, arm: C.nedoArm(40, W) }, { steps: 2, reference: H.REFERENCE, keepGaps: true, yardstick: "full" });
  ok("5 a short real adjudication at 40 iterations on DRAPE: its row carries the steps, ran, gaps, finite, pins, reference and the arm's count",
     v.steps === 2 && v.ran === 2 && Array.isArray(v.gaps) && v.gaps.length === 2 && v.finite === true && v.pins === true && v.reference === "h101" && v.arm === "NEDO-40" && v.iterations === 40, `median ${v.median}`); }

{ const cmd = fs.readFileSync(new URL("./headToHead121Cmd.mjs", import.meta.url), "utf8");
  ok("6 the command is export-free, runs one child per count of 20, 40, 80 on H101's reference, and a short run writes -short.json, never the round's file",
     !/\nexport /.test(cmd) && /H\.COUNTS\.map\(\(k\) =>/.test(cmd) && /SHORT \? "head-to-head121-short\.json" : "head-to-head121\.json"/.test(cmd) && /reference: H\.REFERENCE/.test(cmd)); }

console.log(fails ? `${fails} check(s) FAILED` : "all checks pass");
process.exitCode = fails ? 1 : 0;
