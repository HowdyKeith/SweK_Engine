// WebGLEngine/tools/ship/headToHead102-selfcheck.mjs -- H102's library (tools/ship/headToHead102.mjs), on fabricated readings
//
// The verdict lines (§3 and §4's wording), the search answered from a table of verdicts, Part II's summary (medians,
// totals, which solves AGREE counts), and the five checks that decide whether a run is the registered one: a shortened
// part I or part II reads red, part I NOT RUN passes only with no part I and a reason, a part I judged by another
// reference fails, and NOT WEIGHED prints no verdict. The cloth proposers themselves are
// physics/learned/nedoClothProposer-selfcheck.mjs's.
//
// SABOTAGE LOG (single-operator mutants over tools/ship/headToHead102.mjs, each in a tarred copy, never the live tree):
//   pass 1: 87 mutants, 58 survived -- Part I and Part II were never run by any gate and the report text was
//           unchecked. Golden report lines from a varied fabricated run, summary counts and a real short Part I/II
//           on HANG were added.
//   pass 2: 29 survived -- one count on another reference, a short adjudication, a search run backwards, a sheet
//           missing a row, AGREE at exactly 1e-9, childArgs dropping a flag's value: section 3b rows added.
//   pass 3: 18 survived, classified (none reaches a verdict, a check or a counted total):
//     TIMING, printed and not weighed (H102 §7): L31 seconds, L59 nedoMs, L60 coldMs, L61 warmMs (- -> +, / -> *).
//     KILLED after the pass: L87 agree's `<` -> `<=` -- row "an energy difference of exactly 1e-9 is not agreement"
//       added; the mutant re-applied by hand goes red by that name.
//     EQUIVALENT: L39 find === -> !== (three specs, one per sheet; the !== finds another sheet's spec whose
//       adjudicate is replaced by the table lookup, so the search runs the same); L44 and L108 `!!` dropped (the
//       values are already booleans); L69 `<` -> `<=` (writes vn[length], a no-op on a typed array); L126 the display formatter's boundary (0.01 prints the same either way).
//     UNREACHABLE: L41 the table-lookup's fallback branch (the search probes only the three counts the table holds).
//     MASKED: L58 pinTargets' time in Part II's NeDO step -- NeDO places its pins from the argument but the warm point
//       is re-pinned by stepProblem's warm option before L-BFGS sees it, so the solve is unchanged.
//     WEAK, said here: L66 `den >= GAP_FLOOR` -> `>` (no denominator at the floor), L67 warmFinite every -> some
//       (a counted-only field: the full run printed "NeDO non-finite 0"; no row drives Part II's NeDO to one NaN).
import * as H from "./headToHead102.mjs";
import * as X96 from "./headToHead96.mjs";
import * as C from "../../physics/learned/nedoClothProposer.mjs";

let fails = 0;
const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
console.log("headToHead102-selfcheck -- H102's readings\n");
console.log("1. THE VERDICTS, THE SUMMARY AND THE CHECKS");
{
    const t = (pass, k) => ({ pass, steps: 60, ran: 60, finite: true, reference: "h101", median: pass ? 1e-4 : 0.5, max: 0.01, refConverged: 60, seconds: 1, iterations: k });
    const table = { 5: t(false, 5), 10: t(true, 10), 20: t(true, 20) };
    const p1 = { scene: "HANG", table, search: H.searchFrom("HANG", table) };
    ok("the search, answered from the table, wants 5, is refused, and lands on 10", H.verdictOne(p1) === "ROUNDHOUSE ON CLOTH (HANG): SEARCH WANTED 5 -- REFUSED; THE CHEAPEST ACCEPTED COUNT 10" && p1.search.accepted === 10, H.verdictOne(p1));
    const none = { 5: t(false, 5), 10: t(false, 10), 20: t(false, 20) };
    ok("...and NONE when nothing passes", /COUNT NONE$/.test(H.verdictOne({ scene: "DRAPE", table: none, search: H.searchFrom("DRAPE", none) })));
    const row = (c, w, rel) => ({ coldIt: c, warmIt: w, coldOk: true, warmOk: true, den: 1, dE: rel, rel, dist: 1e-9, nedoMs: 1, coldMs: 1, warmMs: 1, warmFinite: true });
    const s1 = H.partTwoSummary([{ rows: [row(60, 40, 1e-12), row(70, 50, -1e-12), row(80, 90, 0)] }]);
    ok("Part II: medians, totals and AGREE YES", H.verdictTwo(s1) === "WARM START: MEDIAN ITERATIONS 50 AGAINST COLD 70 -- FEWER; CONVERGED 3 AGAINST 3 OF 3; THE TWO MINIMISERS AGREE: YES" && s1.warmTotal === 180, H.verdictTwo(s1));
    const s2 = H.partTwoSummary([{ rows: [row(60, 60, 2e-9), { ...row(70, 70, 0.5), warmOk: false }] }]);
    ok("...NOT FEWER, a solve that did not converge left out of AGREE, and AGREE NO above 1e-9", /NOT FEWER; CONVERGED 1 AGAINST 2 OF 2; THE TWO MINIMISERS AGREE: NO$/.test(H.verdictTwo(s2)) && s2.disagree === 1, H.verdictTwo(s2));
    // third sabotage pass: agree's `<` -> `<=` survived. §4: YES only when every energy difference is BELOW 1e-9.
    const sB = H.partTwoSummary([{ rows: [row(60, 50, 1e-9)] }]);
    ok("an energy difference of exactly 1e-9 is not agreement", sB.agree === false && sB.disagree === 1, `agree ${sB.agree}, disagree ${sB.disagree}`);
    const full = { reference: "h101", part2Steps: 300, partOneStatus: "RUN", partOne: ["HANG", "DRAPE", "TWIST"].map((s) => ({ scene: s, table, search: p1.search })),
                   partTwo: ["HANG", "DRAPE", "TWIST"].map((s) => ({ scene: s, reference: "h101", rows: Array(300).fill(row(1, 1, 0)) })), weightsOk: true };
    ok("a run as registered passes all five checks", H.checksOf(full).every((c) => c.pass), H.checksOf(full).filter((c) => !c.pass).map((c) => c.name).join("; "));
    const short = { ...full, partOne: full.partOne.map((p) => ({ ...p, table: { ...table, 10: { ...table[10], steps: 2, ran: 2 } } })) };
    ok("a shortened part I reads red on check 2", H.checksOf(short).find((c) => /^2 /.test(c.name)).pass === false);
    ok("a shortened part II reads red on check 4", H.checksOf({ ...full, part2Steps: 2, partTwo: full.partTwo.map((p) => ({ ...p, rows: p.rows.slice(0, 2) })) }).find((c) => /^4 /.test(c.name)).pass === false);
    ok("part I NOT RUN passes check 1 only with no part I and prints why", H.checksOf({ ...full, partOneStatus: "NOT RUN", partOneWhy: "H101 check 5", partOne: [] })[0].pass &&
       !H.checksOf({ ...full, partOneStatus: "NOT RUN" })[0].pass && H.report({ ...full, partOneStatus: "NOT RUN", partOneWhy: "H101 check 5", partOne: [] }).some((l) => l === "ROUNDHOUSE ON CLOTH: NOT RUN -- H101 check 5"));
    ok("a part I judged by another reference fails check 1", !H.checksOf({ ...full, reference: "h96" })[0].pass);
    ok("NOT WEIGHED prints no verdict", !H.report({ ...full, weightsOk: false }).some((l) => /^(ROUNDHOUSE|WARM START)/.test(l)) && H.report({ ...full, weightsOk: false }).includes("CHECKS 4 OF 5 (NOT WEIGHED)"));
}


console.log("\n2. GOLDEN LINES: A VARIED FABRICATED RUN (one sheet accepting at 10, one at nothing, one non-monotone)");
// The fabricated run the golden lines are read from (copied verbatim into headToHead102-selfcheck.mjs).
function fabricated() {
    const t = (pass, k, median, max, extra = {}) => ({ pass, steps: 60, ran: 60, finite: true, reference: "h101", median, max, refConverged: 59, seconds: 12.4, iterations: k, ...extra });
    const tables = {
        HANG: { 5: t(false, 5, 0.0213, 0.152), 10: t(true, 10, 4.1e-4, 0.0643), 20: t(true, 20, 1.2e-6, 2.1e-4) },
        DRAPE: { 5: t(false, 5, 0.0501, 0.519), 10: t(false, 10, 0.0512, 0.404), 20: t(false, 20, 0.0166, 0.543) },
        TWIST: { 5: t(false, 5, 0.0303, 213.3), 10: t(true, 10, 3.6e-4, 0.0021), 20: t(false, 20, 6.4e-7, 0.21) },
    };
    const partOne = Object.entries(tables).map(([scene, table]) => ({ scene, table, search: H.searchFrom(scene, table) }));
    const row = (c, w, rel, o = {}) => ({ coldIt: c, warmIt: w, coldOk: true, warmOk: true, den: 1e-3, dE: rel === null ? 0 : rel * 1e-3, rel, dist: 3e-10, nedoMs: 1800, coldMs: 140, warmMs: 90, warmFinite: true, ...o });
    const rows = (s) => Array.from({ length: 300 }, (_, i) => i === 7 ? row(98, 300, 4e-9) : i === 8 ? row(120, 64, null, { den: 1e-17 }) : i === 9 ? row(400, 410, 0, { coldOk: false }) :
        i === 10 ? row(77, 40, 0, { warmOk: false, warmFinite: s !== "DRAPE" }) : row(100 + (i % 7), 60 + (i % 5), (i % 2 ? 1 : -1) * 1e-12, { dist: i === 11 ? 2.5e-8 : 3e-10 }));
    const partTwo = ["HANG", "DRAPE", "TWIST"].map((scene) => ({ scene, reference: "h101", steps: 300, rows: rows(scene) }));
    const r = { reference: "h101", part2Steps: 300, part1Steps: 60, partOneStatus: "RUN", partOneWhy: null, partOne, partTwo, weightsOk: true, weightsSha: "4eb429bf" };
    r.partTwoSummary = H.partTwoSummary(r.partTwo);
    return r;
}
const GOLDEN = [
    "[h102] reference h101; part I RUN; part II 300 steps per sheet",
    "  HANG: 5 it: median 0.0213 max 0.1520 refused (59/60 ref solves converged, 12 s) | 10 it: median 4.10e-4 max 0.0643 PASS (59/60 ref solves converged, 12 s) | 20 it: median 1.20e-6 max 2.10e-4 PASS (59/60 ref solves converged, 12 s)",
    "    the Roundhouse's search probed 5, 10, 20 and accepted 10; the table's cheapest passing count is 10 -- THE SAME",
    "  DRAPE: 5 it: median 0.0501 max 0.5190 refused (59/60 ref solves converged, 12 s) | 10 it: median 0.0512 max 0.4040 refused (59/60 ref solves converged, 12 s) | 20 it: median 0.0166 max 0.5430 refused (59/60 ref solves converged, 12 s)",
    "    the Roundhouse's search probed 5, 20 and accepted nothing; the table's cheapest passing count is none -- THE SAME",
    "  TWIST: 5 it: median 0.0303 max 213.3000 refused (59/60 ref solves converged, 12 s) | 10 it: median 3.60e-4 max 2.10e-3 PASS (59/60 ref solves converged, 12 s) | 20 it: median 6.40e-7 max 0.2100 refused (59/60 ref solves converged, 12 s)",
    "    the Roundhouse's search probed 5, 20 and accepted nothing; the table's cheapest passing count is 10 -- DIFFERENT (the search assumes the key is monotone in the count)",
    "  part II: iterations total warm 57495 against cold 93558; worst energy difference 4.00e-9 of the denominator over 894 solves both converged (3 left out below the floor), 3 above 1e-9; worst vertex distance 2.50e-8 m",
    "  part II, per step (median ms): NeDO 1800 -- cold solve 140, warm solve 90; NeDO non-finite 1. Wall time is printed, not weighed (H102 \u00a77).",
    "    HANG: median iterations warm 62 cold 103; converged warm 299 cold 299 of 300",
    "    DRAPE: median iterations warm 62 cold 103; converged warm 299 cold 299 of 300",
    "    TWIST: median iterations warm 62 cold 103; converged warm 299 cold 299 of 300",
    "  PASS  1 PART I RAN ON THE REGISTERED REFERENCE OR WAS NOT RUN BY THE PRECONDITION  -- reference h101",
    "  PASS  2 EVERY ADJUDICATION RAN THE REGISTERED 60 STEPS (OR STOPPED ON A NON-FINITE POSITION)  -- HANG 60/60/60, DRAPE 60/60/60, TWIST 60/60/60",
    "  PASS  3 THE SEARCH ADJUDICATED ONLY COUNTS THE PAGE OFFERS, CHEAP END FIRST BY ITS SCORE  -- HANG probed 5/10/20, DRAPE probed 5/20, TWIST probed 5/20",
    "  PASS  4 PART II SOLVED EVERY STEP TWICE ON ALL THREE SHEETS  -- HANG 300, DRAPE 300, TWIST 300",
    "  PASS  5 THE WEIGHTS ARE THE RELEASED ONES  -- 4eb429bf",
    "CHECKS 5 OF 5",
    "ROUNDHOUSE ON CLOTH (HANG): SEARCH WANTED 5 -- REFUSED; THE CHEAPEST ACCEPTED COUNT 10",
    "ROUNDHOUSE ON CLOTH (DRAPE): SEARCH WANTED 5 -- REFUSED; THE CHEAPEST ACCEPTED COUNT NONE",
    "ROUNDHOUSE ON CLOTH (TWIST): SEARCH WANTED 5 -- REFUSED; THE CHEAPEST ACCEPTED COUNT 10",
    "WARM START: MEDIAN ITERATIONS 62 AGAINST COLD 103 -- FEWER; CONVERGED 897 AGAINST 897 OF 900; THE TWO MINIMISERS AGREE: NO",
];
{
    const r = fabricated(), lines = H.report(r);
    const bad = GOLDEN.map((g, i) => (lines[i] === g ? null : i)).filter((i) => i !== null);
    ok("the report is the golden lines, every one", lines.length === GOLDEN.length && bad.length === 0, bad.length ? "line " + bad[0] + ": " + lines[bad[0]] : GOLDEN.length + " lines");
    const s = r.partTwoSummary;
    ok("the summary's counts: both converged, left out below the floor, above 1e-9, NeDO non-finite",
       s.both === 894 && s.leftOut === 3 && s.disagree === 3 && s.warmNonFinite === 1 && s.worstRel === 4e-9 && s.worstDist === 2.5e-8 && s.coldTotal === 93558 && s.warmTotal === 57495, JSON.stringify(s));
}

console.log("\n3. PART I AND PART II, RUN FOR REAL ON A SHORT WINDOW (HANG)");
{
    await C.ready();
    const W = C.weights(), p1 = H.partOne("HANG", W, { steps: 2, reference: "h101" });
    ok("part I adjudicates all three counts on the window and reference asked", C.CLOTH_ITERS.every((k) => p1.table[k].iterations === k && p1.table[k].steps === 2 && p1.table[k].ran === 2 && p1.table[k].reference === "h101" && p1.table[k].seconds >= 0),
       C.CLOTH_ITERS.map((k) => k + ":" + p1.table[k].pass).join(" "));
    ok("...and the search is the Roundhouse's over that table", p1.search.greedy === 5 && p1.search.accepted === H.cheapestPassing(p1.table) && p1.search.directionOk === true, JSON.stringify(p1.search));
    const p2 = H.partTwo("HANG", W, { steps: 2, reference: "h101" });
    const [a, b] = p2.rows;
    ok("part II: two rows, both minimisers converged, the warm one in fewer iterations, the same minimum",
       p2.rows.length === 2 && p2.reference === "h101" && a.coldOk && a.warmOk && b.coldOk && b.warmOk && a.warmIt < a.coldIt && Math.abs(a.rel) < 1e-9 && a.dist < 1e-6 && a.warmFinite && a.den > 0,
       `cold ${a.coldIt} warm ${a.warmIt}; rel ${a.rel?.toExponential(2)}; dist ${a.dist.toExponential(2)}`);
    // the trajectory is the COLD solve's: step 1's cold solve from an independent cold step 0 takes the same iterations
    const sc = X96.sceneOf("HANG"), m = X96.modelOf(sc), x0 = Float64Array.from(sc.rest), v0 = new Float64Array(x0.length);
    const q0 = X96.stepProblem(sc, x0, v0, 0), r0 = X96.lbfgs(m, q0.ctx, q0.x0, X96.REFERENCES.h101), v1 = r0.x.map((xi, i) => (xi - x0[i]) / X96.DT);
    const q1 = X96.stepProblem(sc, r0.x, v1, 1), r1 = X96.lbfgs(m, q1.ctx, q1.x0, X96.REFERENCES.h101);
    ok("...and it follows the cold solve's trajectory", r0.iterations === a.coldIt && r1.iterations === b.coldIt, `${r0.iterations}/${r1.iterations} against ${a.coldIt}/${b.coldIt}`);
}

console.log("\n3b. EDGES THE SECOND SABOTAGE PASS FOUND");
{
    const r = fabricated(), clone = (o) => JSON.parse(JSON.stringify(o));
    const red = (x, n) => H.checksOf(x).find((c) => c.name.startsWith(n + " ")).pass === false;
    const a = clone(r); a.partOne[1].table[20].reference = "h96";
    ok("one count judged by another reference fails check 1", red(a, 1));
    const b = clone(r); b.partOne[0].table[10].ran = 30;
    ok("a finite adjudication that stopped short fails check 2", red(b, 2));
    const c = clone(r); c.partOne[2].search.directionOk = false;
    ok("a search whose direction is not the score's fails check 3", red(c, 3));
    const d = clone(r); d.partTwo[1].rows = d.partTwo[1].rows.slice(0, 299);
    ok("one sheet short a row fails check 4", red(d, 4));
    const e = H.checksOf({ ...r, partOneStatus: "NOT RUN", partOneWhy: null, partOne: [] })[0];
    ok("part I NOT RUN with no reason reads '?' in check 1's detail (the command refuses NOT RUN without --why), and the header prints the reason", e.detail === "not run: ?" && e.pass === true && H.report({ ...r, partOneStatus: "NOT RUN", partOneWhy: "H101 failed", partOne: [] })[0] === "[h102] reference h101; part I NOT RUN (H101 failed); part II 300 steps per sheet");
    const row = (rel) => ({ coldIt: 1, warmIt: 1, coldOk: true, warmOk: true, rel, dist: 0, nedoMs: 0, coldMs: 0, warmMs: 0, warmFinite: true });
    ok("AGREE needs a graded solve, and 1e-9 exactly is not agreement", H.partTwoSummary([{ rows: [] }]).agree === false && H.partTwoSummary([{ rows: [row(1e-9)] }]).disagree === 1 && H.partTwoSummary([{ rows: [row(0.99e-9)] }]).agree === true);
    const W = C.weights(), p2 = H.partTwo("HANG", W, { steps: 1, reference: "h96" });
    ok("part II uses the reference asked for, and rel is dE / den", p2.reference === "h96" && p2.rows[0].rel === p2.rows[0].dE / p2.rows[0].den, `${p2.rows[0].dE} / ${p2.rows[0].den}`);
}

console.log("\n4. THE COMMAND HANDS ITS CHILDREN EVERY FLAG'S VALUE");
{
    const { childArgs } = await import("./headToHead102Cmd.mjs");
    const a = ["run", "--reference", "h101", "--part1", "run", "--steps", "300"];
    ok("only the leading verb is dropped; `--part1 run` keeps its value", JSON.stringify(childArgs(a)) === JSON.stringify(["--reference", "h101", "--part1", "run", "--steps", "300"]) && JSON.stringify(childArgs(["read"])) === JSON.stringify(["read"]),
       JSON.stringify(childArgs(a)));
}

// v4943 (definitionGates named these as unnamed): the registered constants (H102 §4).
ok("the registered constants: the warm start is NeDO's 20-iteration step, Part II runs 300 steps a sheet, AGREE is 1e-9",
   H.WARM_ITERS === 20 && H.PART2_STEPS === 300 && H.AGREE === 1e-9, JSON.stringify([H.WARM_ITERS, H.PART2_STEPS, H.AGREE]));

console.log(fails ? `\nheadToHead102-selfcheck: ${fails} FAILED` : "\nheadToHead102-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
