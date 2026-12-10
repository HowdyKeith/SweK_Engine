// WebGLEngine/tools/ship/headToHead104-selfcheck.mjs -- H104's library (tools/ship/headToHead104.mjs), on fabricated readings
//
// The 60-step answers it compares against are H102's saved result; the first-over rule; the golden verdict; the four
// checks failing by name (a short run is red on check 1, as the command's --steps smoke is meant to be); the
// opt-in per-step gaps of the adjudicator; the command's rig phase and the rig order entry. A real 2-step adjudication
// on HANG runs once so the gaps option is driven, not only read.
//
// SABOTAGE LOG (each in an isolated copy of the file, never the live tree):
//   firstOver's `>` -> `>=` -> row 2 red by name.
//   verdictOf comparing with AT_60 removed (always 3) -> row 3 red by name.
//   checksOf row 1 without `t.steps === STEPS` -> row 4 red by name.
//   nedoClothProposer's keepGaps spread removed -> row 5 red by name.
import fs from "node:fs";
import * as H from "./headToHead104.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { cheapestPassing, partOne } from "./headToHead102.mjs";

let fails = 0;
const ok = (name, c, d = "") => { console.log((c ? "  PASS  " : "  FAIL  ") + name + (d ? "   " + d : "")); if (!c) fails++; };

{ const r = JSON.parse(fs.readFileSync(new URL("../../brain/rig-results/head-to-head102.json", import.meta.url), "utf8"));
  const by = Object.fromEntries(r.partOne.map((p) => [p.scene, cheapestPassing(p.table)]));
  ok("1 AT_60 is H102's saved result: 60 steps on H101's reference, HANG 10, DRAPE 10, TWIST 20",
     r.part1Steps === 60 && r.reference === "h101" && JSON.stringify(by) === JSON.stringify({ ...H.AT_60 }), JSON.stringify(by)); }

ok("2 firstOver: the 1-based step of the first gap above 0.1; a gap AT 0.1 is not over; nulls are skipped; none is null",
   H.firstOver([0.01, null, 0.1, 0.2, 5]) === 4 && H.firstOver([0.1, 0.05]) === null && H.firstOver([]) === null && H.firstOver(undefined) === null && H.firstOver([null, 0.11]) === 2);

const tab = (pass, extra = {}) => Object.fromEntries(C.CLOTH_ITERS.map((k) => [k, { pass: pass.includes(k), reason: "", steps: H.STEPS, ran: H.STEPS, finite: true, pins: true, median: 0.001, max: 0.05, reference: "h101", gaps: [0.01, 0.2], ...extra }]));
const green = () => ({ reference: "h101", steps: 300, weights: { binOk: true, checkpointOk: true, countOk: true, sha: "abcdef0123456789" },
    constants: { KEY: { steps: 60, medianGap: 0.01, maxGap: 0.1 }, CLOTH_ITERS: [5, 10, 20] },
    sheets: [{ scene: "HANG", table: tab([10, 20]) }, { scene: "DRAPE", table: tab([]) }, { scene: "TWIST", table: tab([20]) }] });
{ const L = H.report(green());
  ok("3 golden verdict: HANG 10, DRAPE NONE, TWIST 20 is the same as over 60 steps in 2 of 3",
     L[L.length - 1] === "VERDICT OVER 300 STEPS THE ROUNDHOUSE ACCEPTS: HANG 10 / DRAPE NONE / TWIST 20; THE SAME COUNT AS OVER 60 STEPS IN 2 OF 3", L[L.length - 1]);
  ok("3b each sheet and count prints its median, largest and first step over 0.1", L.includes("DRAPE at 10: REFUSED -- median 1.00e-3, largest 5.00e-2, first step over 0.1 2, ran 300 of 300")); }

{ const bad = (f) => { const r = green(); f(r); return H.checksOf(r).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(","); };
  ok("4 each check fails by name: a 60-step table, a count that stopped early while finite, a missing sheet, another reference, the weights, another key",
     bad((r) => { r.sheets[0].table[5].steps = 60; }) === "1" && bad((r) => { r.sheets[1].table[10].ran = 120; }) === "1" && bad((r) => r.sheets.pop()) === "1" &&
     bad((r) => { r.sheets[2].table[20].reference = "h96"; }) === "2" && bad((r) => { r.reference = "h96"; }) === "2" && bad((r) => { r.weights.binOk = false; }) === "3" &&
     bad((r) => { r.constants.KEY.maxGap = 0.2; }) === "4" && bad(() => {}) === "" && bad((r) => { r.sheets[1].table[10].ran = 120; r.sheets[1].table[10].finite = false; }) === "",
     bad((r) => { r.sheets[0].table[5].steps = 60; }));
  const short = H.report({ ...green(), steps: 4, short: true, sheets: green().sheets.map((p) => ({ ...p, table: tab([20], { steps: 4, ran: 4 }) })) });
  ok("4b a short run is NOT WEIGHED on check 1 and says SHORT", short.includes("SHORT: 4 steps, a smoke; this is not the round's result") && short[short.length - 1] === "NOT WEIGHED: 1 check(s) failed -- 1"); }

{ const man = JSON.parse(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.manifest.json", import.meta.url), "utf8"));
  const bytes = new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url)));
  const { loadWeights } = await import("../../physics/learned/nedoNet.mjs");
  C.setReference("h101");
  const p = partOne("HANG", loadWeights(man, bytes), { steps: 2, reference: "h101", keepGaps: true }), q = C.adjudicateOn("HANG", C.candidateOf(2), { steps: 2, reference: "h101" });
  ok("5 the adjudicator returns its per-step gaps only when asked: H104's part one carries 2 per count, H102's call carries none",
     C.CLOTH_ITERS.every((k) => Array.isArray(p.table[k].gaps) && p.table[k].gaps.length === 2) && !("gaps" in q), JSON.stringify(p.table[5].gaps)); }

{ const cmd = fs.readFileSync(new URL("./headToHead104Cmd.mjs", import.meta.url), "utf8");
  const plan = JSON.parse(fs.readFileSync(new URL("./rigOrder.json", import.meta.url), "utf8")), j = plan.jobs.find((x) => x.round === "104");
  ok("6 the command offers the rig runner's `read` phase, asks for the gaps, and writes a short smoke beside the result, never as it",
     /args\[0\] === "read"/.test(cmd) && /keepGaps: true/.test(cmd) && /head-to-head104-short\.json/.test(cmd));
  ok("7 the rig order has H104, on any peer (it needs no GPU)", !!j && !(j.target && j.target.gpu === "required"), JSON.stringify(j)); }

// v4944 (definitionGates): REFERENCE is imported by headToHead104Cmd.mjs, so it is exercised here by name.
// SABOTAGE, restored (isolated copy): REFERENCE = "h108" -> exit 1, 4 red, row 5 among them by name.
ok("5 REFERENCE is H101's, the reference H102's 60-step result was read on and the one the command hands the runner",
   H.REFERENCE === "h101" && green().reference === H.REFERENCE, H.REFERENCE);

console.log("headToHead104-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
