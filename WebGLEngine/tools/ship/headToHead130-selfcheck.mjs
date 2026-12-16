// WebGLEngine/tools/ship/headToHead130-selfcheck.mjs -- gate for Round H130's library (tools/ship/headToHead130.mjs).
// Drives runSheet through the real registry on HANG at a 2-step window (the proposer's own short switch), and the
// four checks on hand-made records. The 300-step run is headToHead130Cmd.mjs.
// SABOTAGE LOG (2026-12-16, scratch worktree, each restored after):
//   B1 PROPOSER_GRADIENT back to "nedo"                  -> section 1's arm row red
//   B2 check 2 per run instead of pooled                  -> the clean-run row and the pooled row red
//   B3 check 3 at 2 significant figures                   -> 0 red at first (the row's reading differed in the second
//      figure too); the row now differs only in the third, and B3 -> that row red
//   B4 check 4 lets a pass below the boundary through     -> check 4's row red
//   B5 DRAPE compared to H128's nedo-20 arm               -> section 3's row red
import * as H from "./headToHead130.mjs";
import * as P from "../../physics/proposers.mjs";
import * as K from "../../physics/knobRegistry.mjs";

let fails = 0;
const ok = (name, cond, detail = "") => { if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };

console.log("1. THE SHEET RUNS THROUGH THE REGISTRY, AS THE ROUTE DOES");
{
    process.env.SWEK_NEDO_CLOTH_STEPS = "2";
    const r = await H.runSheet("HANG", P, K);
    delete process.env.SWEK_NEDO_CLOTH_STEPS;
    ok("it runs nedo-cloth-hang and records a trail of probed counts in order",
       r.id === "nedo-cloth-hang" && r.trail.length >= 2 && r.trail.every((t, i) => i === 0 || t.iterations > r.trail[i - 1].iterations), JSON.stringify(r.trail.map((t) => t.iterations)));
    ok("each probe carries the proposer's arm (exact gradient), the full yardstick, h101 and the window it ran",
       r.trail.every((t) => /^NEDO-EXACT-\d+$/.test(t.arm) && t.yardstick === "full" && t.reference === "h101" && t.steps === 2 && t.ran === 2), r.trail.map((t) => t.arm).join(","));
    ok("the search is recorded and its direction checked", r.searched && r.searched.directionOk === true);
}

console.log("2. THE CHECKS");
{
    const t = (iterations, pass, extra = {}) => ({ iterations, pass, median: 1e-3, max: 1e-2, steps: 300, ran: 300, finite: true, pins: true, refConverged: 300, ...extra });
    const good = [{ sheet: "HANG", accepted: 10, trail: [t(5, false), t(10, true), t(20, true)] }, { sheet: "DRAPE", accepted: 10, trail: [t(5, false), t(10, true, { median: 4.53e-4, max: 0.0119, refConverged: 298 })] },
                  { sheet: "TWIST", accepted: null, trail: [t(5, false), t(10, false), t(20, false)] }];
    const prior = { HANG: {}, DRAPE: { 10: { median: 4.527766e-4, max: 0.0118678, from: "H128" } }, TWIST: {} };
    const c = H.checks(good, prior);
    ok("a clean run is weighed, check 3 compares only what was probed and matches at 3 figures", c.weighed && c.compared.length === 1 && c.compared[0].same, JSON.stringify(c.compared));
    ok("check 1: a probe that stopped short fails it", !H.checks([{ ...good[0], trail: [t(5, false), t(10, true, { ran: 299 })] }], prior).c1);
    ok("check 1: a lost pin fails it", !H.checks([{ ...good[0], trail: [t(5, false), t(10, true, { pins: false })] }], prior).c1);
    ok("check 2 is pooled: 2,689 of 2,700 passes, 2,686 does not",
       H.checks([{ sheet: "X", accepted: null, trail: [t(5, false, { ran: 300, steps: 300, refConverged: 289 }), ...Array.from({ length: 8 }, () => t(5, false))] }], {}).c2 &&
       !H.checks([{ sheet: "X", accepted: null, trail: [t(5, false, { refConverged: 286 }), ...Array.from({ length: 8 }, () => t(5, false))] }], {}).c2);
    ok("check 3: a reading off only in the third figure fails it (0.0117 against 0.0119: the same at two figures)", !H.checks(good, { ...prior, DRAPE: { 10: { median: 4.527766e-4, max: 0.0117, from: "H128" } } }).c3);
    ok("check 4: an accepted count below a refused one fails it",
       !H.checks([{ sheet: "HANG", accepted: 10, trail: [t(5, true), t(10, true), t(20, true)] }], {}).c4 && !H.checks([{ sheet: "HANG", accepted: 10, trail: [t(5, false), t(10, true), t(20, false)] }], {}).c4);
    ok("check 4: NONE with a passing probe fails it", !H.checks([{ sheet: "HANG", accepted: null, trail: [t(5, false), t(20, true)] }], {}).c4);
    ok("the verdict line", H.verdictLine(good) === "THE LAB OFFERS: HANG 10 / DRAPE 10 / TWIST NONE");
}

console.log("3. THE EARLIER READINGS");
{
    const fs = await import("node:fs");
    const rd = (f) => JSON.parse(fs.readFileSync(new URL("../../brain/rig-results/" + f, import.meta.url), "utf8"));
    const pr = H.priorReadings(rd("head-to-head104.json"), rd("head-to-head128.json"));
    ok("DRAPE 10 is H128's exact-10 and HANG/TWIST are H104's, DRAPE's H104 rows left out",
       pr.DRAPE[10].from === "H128" && Math.abs(pr.DRAPE[10].max - 0.0118678) < 1e-6 && Object.keys(pr.DRAPE).join() === "10" && pr.HANG[10].from === "H104" && pr.TWIST[20].from === "H104");
}
console.log("headToHead130-selfcheck: " + (fails ? fails + " FAILED" : "all checks pass"));
process.exitCode = fails ? 1 : 0;
