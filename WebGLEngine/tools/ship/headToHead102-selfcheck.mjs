// WebGLEngine/tools/ship/headToHead102-selfcheck.mjs -- H102's library (tools/ship/headToHead102.mjs), on fabricated readings
//
// The verdict lines (§3 and §4's wording), the search answered from a table of verdicts, Part II's summary (medians,
// totals, which solves AGREE counts), and the five checks that decide whether a run is the registered one: a shortened
// part I or part II reads red, part I NOT RUN passes only with no part I and a reason, a part I judged by another
// reference fails, and NOT WEIGHED prints no verdict. The cloth proposers themselves are
// physics/learned/nedoClothProposer-selfcheck.mjs's.
//
// SABOTAGE LOG: see the end of this header once the pass has run.
import * as H from "./headToHead102.mjs";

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

console.log(fails ? `\nheadToHead102-selfcheck: ${fails} FAILED` : "\nheadToHead102-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
