// WebGLEngine/tools/ship/headToHead115-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead115-selfcheck.mjs      (about half a minute: fabricated results, then twenty real steps of HANG)
//
// ROUND H115 (backlog: xpbd-compliance-sweep), HELD. brain/HEAD_TO_HEAD.md registers it; tools/ship/headToHead115.mjs builds it on H96's
// scenes, arm and gap and H101's reference, over a 3 x 3 x 3 grid of stretch compliance, bending compliance and iterations.
//   1  THE VERDICT      fabricated results whose answers are known by construction come back as the five registered parts, in every branch
//   2  THE CHECKS       each of the six checks goes red on the one broken input that should break it, and all pass on a whole one
//   3  THE ARMS         27 of them, the grid the registration names; the control is H96's matched compliance, and on twenty real steps of HANG
//                       under H101's reference its gaps equal H96's own matched arm's, digit for digit
//   2b CHECK 5 AMENDED  after H116's result: only the steps H101 finished compared to the last digit; red on each broken input; the mask's DRAPE 56 re-derived
//   4  THE RECORD       when brain/rig-results/head-to-head115.json (and -h116.json, with the mask) is committed, its report is what report() makes of its results today
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
// SABOTAGE LOG (2026-12-10, the amendedControl naming row at the end): M1 AMENDED_LEFT_OUT_MAX 0.02 -> 2 red (the share row; the naming row).
//   M2 AMENDED_GAP_TOL 1e-5 -> 2 red (the tolerance row; the naming row). M3 one extra step allowed past the share -> 2 red (the same pair).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead115.mjs";
import * as H from "./headToHead96.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
console.log("headToHead115-selfcheck -- XPBD's compliance swept on NeDO's yardstick\n");

// fabricated: every arm a constant gap (its median), 300 steps; set(scene, s, b, it, v) overrides
const arm = (v, extra = {}) => ({ gaps: Array(300).fill(v), excess: 0, ran: 300, finite: true, pins: true, ms: 0, drift: 0.1, vmax: 0, ...extra });
function fabricate(set = []) {
    const results = {};
    for (const sc of H.SCENES) {
        const arms = {}; for (const id of X.ARM_IDS) arms[id] = arm(0.9);
        results[sc] = { scene: sc, reference: "h101", ref: { finite: true, steps: 300, pins: true }, arms, solves: { count: 300 * 28, converged: 300 * 28, tight: 0, iterations: [10, 20, 30] } };
    }
    for (const [sc, s, b, it, v] of set) results[sc].arms[X.armId(s, b, it)] = arm(v);
    return { steps: 300, results, constants: X.constantsOf() };
}
const prior = (au) => ({ results: Object.fromEntries(H.SCENES.map((sc) => [sc, { arms: { "XPBD-MATCHED-5": { gaps: au.results[sc].arms[X.armId("1x", 0.01, 5)].gaps.slice() } } }])) });

console.log("1. THE VERDICT");
await section(async () => {
    // (1x, 1) is under 0.5 everywhere and falls 0.8 -> 0.3 -> 0.1; DRAPE's single best is (0.25x, 100); bending spreads HANG and TWIST, stretch spreads DRAPE
    const yes = fabricate([
        ["HANG", "1x", 1, 5, 0.8], ["HANG", "1x", 1, 20, 0.3], ["HANG", "1x", 1, 200, 0.1],
        ["DRAPE", "1x", 1, 5, 0.8], ["DRAPE", "1x", 1, 20, 0.25], ["DRAPE", "1x", 1, 200, 0.1], ["DRAPE", "0.25x", 100, 20, 0.2], ["DRAPE", "4x", 0.01, 20, 0.1],
        ["TWIST", "1x", 1, 5, 0.8], ["TWIST", "1x", 1, 20, 0.4], ["TWIST", "1x", 1, 200, 0.1],
        ["HANG", "1x", 0.01, 5, 0.95], ["DRAPE", "1x", 0.01, 5, 0.85], ["TWIST", "1x", 0.01, 5, 0.99],
    ]);
    const v = X.verdictOf(yes.results).split("; ");
    ok("!! five parts, in the registered order", v.length === 5 && /^AT 20 ITERATIONS THE SMALLEST/.test(v[0]) && /^ONE COMPLIANCE/.test(v[1]) && /^BENDING MOVES/.test(v[2]) && /^THE BEST COMPLIANCE/.test(v[3]) && /^THE CONTROL AT 5/.test(v[4]), v.map((p) => p.slice(0, 22)).join(" | "));
    ok("!! A names each scene's smallest 20-iteration median and its compliance", v[0] === "AT 20 ITERATIONS THE SMALLEST MEDIAN STEP GAP: HANG 0.3000 (1x, 1) / DRAPE 0.1000 (4x, 0.01) / TWIST 0.4000 (1x, 1)", v[0]);
    ok("!! B: YES with the compliance under 0.5 in all three", v[1] === "ONE COMPLIANCE HAS A MEDIAN GAP BELOW 0.5 AT 20 ITERATIONS IN ALL THREE SCENES: YES (1x, 1)", v[1]);
    ok("!! C counts the scenes where bending's spread beats stretch's (HANG and TWIST here, DRAPE goes to stretch)", v[2] === "BENDING MOVES THE GAP MORE THAN STRETCH AT 20 ITERATIONS IN 2 OF 3 SCENES", v[2]);
    ok("!! D: the best by mean falls 5 -> 20 -> 200 in every scene", v[3] === "THE BEST COMPLIANCE (1x, 1), THE GAP FALLS FROM 5 TO 20 TO 200 IN EVERY SCENE: YES", v[3]);
    ok("!! E prints the control at 5", v[4] === "THE CONTROL AT 5 ITERATIONS: HANG 0.9500 / DRAPE 0.8500 / TWIST 0.9900", v[4]);
    const no = X.verdictOf(fabricate([["HANG", "1x", 1, 20, 0.3], ["HANG", "1x", 1, 200, 0.3], ["DRAPE", "1x", 1, 20, 0.3], ["DRAPE", "1x", 1, 200, 0.1], ["TWIST", "1x", 1, 20, 0.6], ["TWIST", "1x", 1, 200, 0.1]]).results).split("; ");
    ok("!! B: NO when nothing is under 0.5 everywhere; D: NO when the best does not fall STRICTLY (HANG 0.9 -> 0.3 -> 0.3)", no[1].endsWith(": NO") && no[3] === "THE BEST COMPLIANCE (1x, 1), THE GAP FALLS FROM 5 TO 20 TO 200 IN EVERY SCENE: NO", `${no[1].slice(-4)} | ${no[3]}`);
});

console.log("\n2. THE CHECKS");
await section(async () => {
    const whole = fabricate(), p = prior(whole), names = (au, pr) => X.checksOf(au, pr).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(",");
    ok("!! a whole run passes all six", names(whole, p) === "", names(whole, p) || "all ok");
    const brk = (fn) => { const au = fabricate(); fn(au); return au; };
    const cases = [
        ["1", brk((au) => { au.results.DRAPE.arms[X.armId("4x", 100, 200)].finite = false; })],
        ["1", brk((au) => { au.results.TWIST.arms[X.armId("0.25x", 1, 5)].ran = 299; })],
        ["2", brk((au) => { au.results.HANG.solves.converged = au.results.HANG.solves.count - 200; })],
        ["2", brk((au) => { au.results.HANG.arms[X.armId("1x", 1, 20)].excess = 2e-9; })],
        ["3", brk((au) => { au.results.HANG.arms[X.armId("1x", 1, 20)].gaps = Array(300).fill(-1e-3); au.results.HANG.arms[X.armId("1x", 100, 20)].gaps = Array(300).fill(-1e-3); })],
        ["4", brk((au) => { au.results.TWIST.arms[X.armId("4x", 1, 200)].pins = false; })],
        ["6", brk((au) => { au.constants = { ...au.constants, reference: "h96" }; })],
    ];
    for (const [want, au] of cases) ok(`!! check ${want} alone goes red on its broken input`, names(au, prior(au)) === want, names(au, prior(au)) || "none red");
    const off = prior(whole); off.results.TWIST.arms["XPBD-MATCHED-5"].gaps[150] *= 1 + 1e-12;
    const last = prior(whole); last.results.HANG.arms["XPBD-MATCHED-5"].gaps[299] *= 1 + 1e-12;
    ok("!! check 5 goes red on one gap off by one part in 1e12 (mid-run, and the last step), and on no prior run handed in", names(whole, off) === "5" && names(whole, last) === "5" && names(whole, null) === "5", `${names(whole, off)} / ${names(whole, last)} / ${names(whole, null)}`);
});

console.log("\n2b. CHECK 5 AS AMENDED AFTER H116'S RESULT (ONLY THE STEPS H101 FINISHED, AT MOST 1 PERCENT LEFT OUT, EACH WITHIN 1e-6)");
await section(async () => {
    // an H116 run whose control equals H101's on every step but DRAPE 56 and 71, where it moved by d; the mask leaves those two out
    const mk = ({ d = 5e-16, at = [56, 71], leave = [56, 71], drift = null } = {}) => {
        const au = fabricate(); au.constants = X.constantsOf("h116"); for (const sc of H.SCENES) au.results[sc].reference = "h116";
        const ctl = X.armId("1x", 0.01, 5); for (const sc of H.SCENES) au.results[sc].arms[ctl] = arm(0.9, { gaps: Array.from({ length: 300 }, (_, i) => 0.9 + i * 1e-4) });
        const p = prior(au), m = { reference: "h101", converged: Object.fromEntries(H.SCENES.map((sc) => [sc, Array(300).fill(true)])) };
        for (const i of at) au.results.DRAPE.arms[ctl].gaps[i] += d; for (const i of leave) m.converged.DRAPE[i] = false;
        if (drift !== null) au.results.HANG.arms[ctl].gaps[drift] += 1e-15;
        return { au, p, m };
    };
    const five = (o, mask = true) => { const { au, p, m } = mk(o); return X.checksOf(au, p, mask ? m : null)[4]; };
    const whole = five();
    ok("!! a whole H116 run passes the amended check, names it amended, and lists the steps it left out", whole.ok && /AMENDED/.test(whole.name) && /^2 of 900 steps left out .*: DRAPE 56, DRAPE 71$/.test(whole.detail), whole.detail);
    ok("!! a gap that moves on a step H101 finished goes red (to the last digit still holds there)", !five({ drift: 150 }).ok);
    ok("!! a step left out that moves by more than 1e-6 goes red", !five({ d: 2e-6 }).ok && five({ d: 9e-7 }).ok);
    const many = Array.from({ length: 10 }, (_, i) => 100 + i);
    ok("!! more than 1 percent of the steps left out goes red (10 of 900), even when every one of them agrees", !five({ at: [], leave: many }).ok && five({ at: [], leave: many.slice(0, 9) }).ok);
    ok("!! with no mask handed in the amended check goes red rather than passing", !five({}, false).ok);
    const h101 = fabricate(), plain = X.checksOf(h101, prior(h101), null)[4];
    ok("!! an H101 run is still graded by the original check 5, mask or none", plain.ok && !/AMENDED/.test(plain.name));
    // the mask's one red step that comes early: DRAPE 56, re-derived on the control's own trajectory under H101's reference
    const f = path.join(ENG, "brain/rig-results/head-to-head115-control-h101.json");
    if (!fs.existsSync(f)) { console.log("  ----  no control mask committed yet"); return; }
    const committed = JSON.parse(fs.readFileSync(f, "utf8")), live = X.controlMask(57, ["DRAPE"]).converged.DRAPE;
    ok("!! the committed mask's first 57 DRAPE steps are what controlMask() derives today (step 56 the one H101 does not finish)", live.every((b, i) => b === committed.converged.DRAPE[i]) && live[56] === false && live.slice(0, 56).every(Boolean), `committed leaves out ${H.SCENES.map((sc) => sc + " " + committed.converged[sc].filter((b) => !b).length).join(", ")}`);
});

console.log("\n3. THE ARMS");
await section(async () => {
    const ids = X.ARMS().map((a) => a.id), uniq = new Set(ids);
    ok("!! 27 arms, the registered grid: stretch 0.25x/1x/4x of 1/15, bending 0.01/1/100, iterations 5/20/200", ids.length === 27 && uniq.size === 27 && ids.join() === X.ARM_IDS.join() && X.STRETCH.map((x) => x[1]).join() === "0.25,1,4" && X.BENDING.join() === "0.01,1,100" && X.ITERS.join() === "5,20,200" && X.REFERENCE === "h101", `${ids.length} arms, ${ids[0]} .. ${ids[26]}`);
    const c = X.complianceOf(X.CONTROL.s, X.CONTROL.b);
    ok("!! the control's compliance is H96's matched one, number for number", c.structural === H.MATCHED.structural && c.shear === H.MATCHED.shear && c.bending === H.MATCHED.bending, JSON.stringify(c));
    const steps = 20, mine = X.runScene("HANG", { steps, arms: X.ARMS().filter((a) => a.id === X.armId("1x", 0.01, 5) || a.id === X.armId("1x", 100, 5)) });
    const theirs = H.runScene("HANG", [H.xpbdArm("XPBD-MATCHED-5", H.MATCHED, 5)], { steps, reference: "h101", apart: false });
    const a = mine.arms[X.armId("1x", 0.01, 5)].gaps, b = theirs.arms["XPBD-MATCHED-5"].gaps, d = mine.arms[X.armId("1x", 100, 5)].gaps;
    ok("!! on twenty real steps of HANG the control's gaps are H96's matched arm's, digit for digit -- and a soft-bending arm's are not", a.length === steps && a.every((g, i) => g === b[i]) && d.some((g, i) => g !== a[i]), `control median ${H.gapStats({ gaps: a }).median?.toFixed(4)}`);
});

console.log("\n3b. H116'S REFERENCE (H101'S, WITH A MEMORY-400 FALLBACK ON A SOLVE IT DOES NOT FINISH)");
await section(async () => {
    const R = H.REFERENCES, f = R.h116.fallback;
    ok("!! H116's reference is H101's plus the registered fallback (memory 400, 20 restarts, stall 2000), and H101's has none", !R.h101.fallback && R.h116.memory === R.h101.memory && R.h116.restarts === R.h101.restarts && R.h116.stall === R.h101.stall && f.memory === 400 && f.restarts === 20 && f.stall === 2000 && f.accept === R.h101.accept && f.tolerance === R.h101.tolerance && f.maxIterations === R.h101.maxIterations && X.REFERENCES_ALLOWED.join() === "h101,h116", JSON.stringify(f));
    // H116's feasibility found H101's reference stalling far off on arm (4x, 1, 5)'s DRAPE trajectory at step 47. The arm's trajectory does not depend on the reference, so stepping it 47 times rebuilds that state.
    const scene = H.sceneOf("DRAPE"), model = H.modelOf(scene), step = H.xpbdArm("x", X.complianceOf("4x", 1), 5).make(scene, model);
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    for (let n = 0; n < 47; n++) { const r = step(x, v, n); x = r.x; v = r.v; }
    const p = H.stepProblem(scene, x, v, 47), a = H.lbfgs(model, p.ctx, p.x0, R.h101);
    const both = H.runScene("DRAPE", [], { steps: 2, reference: "h116", apart: false }), plain = H.runScene("DRAPE", [], { steps: 2, reference: "h101", apart: false });
    ok("!! on a solve H101's reference finishes, H116's is H101's to the last digit and its fallback never runs", both.solves.fallback === 0 && both.ref.final.every((q, i) => q === plain.ref.final[i]) && both.solves.iterations.join() === plain.solves.iterations.join(), `fallback ran ${both.solves.fallback} times on 2 steps`);
    // through runScene itself (the wiring, not just the settings): 48 steps of that arm under H116's reference reach step 47's solve
    const run = H.runScene("DRAPE", [H.xpbdArm("X", X.complianceOf("4x", 1), 5)], { steps: 48, reference: "h116", apart: false }), sv = run.solves;
    ok("!! and on the far-off stall the feasibility found (DRAPE step 47 on arm (4x, 1, 5)), H101's stops short, and runScene under H116's reference runs the fallback, keeps its answer, and finishes every solve", !a.converged && a.gmax > 1e-4 && sv.fallback >= 1 && sv.rescued >= 1 && sv.converged === sv.count && run.arms.X.excess < 1e-9, `H101 ${a.gmax.toExponential(2)} N; runScene: ${sv.converged} of ${sv.count} converged, fallback ran ${sv.fallback}, rescued ${sv.rescued}`);
});

console.log("\n4. THE RECORD");
await section(async () => {
    for (const name of ["head-to-head115.json", "head-to-head115-h116.json"]) {
    const f = path.join(ENG, "brain/rig-results", name);
    if (!fs.existsSync(f)) { console.log(`  ----  no ${name} committed yet: the run has not been recorded`); continue; }
    const j = JSON.parse(fs.readFileSync(f, "utf8")), pf = path.join(ENG, "brain/rig-results/head-to-head96-h101.json"), mf = path.join(ENG, "brain/rig-results/head-to-head115-control-h101.json");
    const again = X.report(j, fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, "utf8")) : null, fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, "utf8")) : null);
    ok(`!! ${name}: the committed report is what report() makes of the committed results today, line for line`, again.length === j.report.length && again.every((l, i) => l === j.report[i]), `${again.length} lines; last: ${again[again.length - 1].slice(0, 120)}`);
    }
});

// 2026-12-10 -- amendedControl and its two constants NAMED by a row that calls them at their boundaries (definitionGates' ratchets
// grew by exactly these three and headToHead117's three; named rather than raised). Synthetic inputs, 3 scenes x 300 steps = 900.
await section(async () => {
    const ctl = X.armId(X.CONTROL.s, X.CONTROL.b, 5), N = 300;
    const mk = (nLeft, drift) => {
        const R = {}, h = { results: {} }, mask = { converged: {} };
        let left = nLeft;
        for (const sc of H.SCENES) {
            const g = Array.from({ length: N }, (_, i) => 0.5 + i / 1000);
            const m = g.map(() => true);
            for (let i = 0; i < N && left > 0; i++, left--) m[i] = false;
            R[sc] = { arms: { [ctl]: { gaps: g.map((q, i) => (m[i] ? q : q + drift)) } } };
            h.results[sc] = { arms: { "XPBD-MATCHED-5": { gaps: g.slice() } } };
            mask.converged[sc] = m;
        }
        return X.amendedControl(R, h, mask);
    };
    const atMax = Math.floor(X.AMENDED_LEFT_OUT_MAX * 3 * N);
    ok("!! amendedControl at its boundaries: AMENDED_LEFT_OUT_MAX (1 percent) and AMENDED_GAP_TOL (1e-6) are the lines, not near them",
        X.AMENDED_LEFT_OUT_MAX === 0.01 && X.AMENDED_GAP_TOL === 1e-6 &&
        mk(atMax, 0).ok && !mk(atMax + 1, 0).ok &&
        mk(5, X.AMENDED_GAP_TOL / 2).ok && !mk(5, X.AMENDED_GAP_TOL * 2).ok &&
        mk(5, 0).left.length === 5 && !X.amendedControl({}, null, null).ok,
        `${atMax} of ${3 * N} left out passes and ${atMax + 1} does not; a left-out step moved by half the tolerance passes, by twice it does not; no inputs is a refusal`);
});
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-10): 5 mutants of tools/ship/headToHead115.mjs, each restored byte for byte.
//   H1 C's comparison reversed (stretch counted as the winner) -> 1 red (C). H3 the control's stretch 1x read as 1.0001x -> 3 red (the grid,
//   the control's compliance, the twenty real steps). H5 each scene's "smallest" picked as the largest -> 1 red (A).
//   H2 check 5 skipping the last step and H4 D accepting a gap that only stays level were 0 RED AT FIRST: the fabricated prior was nudged at
//   step 150 only, and the "does not fall" case had 200 iterations at 0.9 against 20 at 0.3, which is not falling under either rule. The
//   inputs were fixed (a nudge at step 299 too; HANG 0.9 -> 0.3 -> 0.3), and both went 1 red.
// SABOTAGE LOG (2026-12-10, H116's fallback, section 3b): 4 mutants of tools/ship/headToHead96.mjs, each restored byte for byte.
//   J1 runScene never calling the fallback -> 1 red (the stall row, through runScene). J2 keeping the worse of the two answers -> 1 red (the same).
//   J3 the fallback's memory 50 instead of 400 -> 2 red (the settings row; the stall row, which memory 50 does not rescue). J4 the fallback run on
//   every solve -> 1 red (a solve H101 finishes is no longer H101's to the last digit). The stall row first called the fallback's settings directly,
//   which J1 would have left green; it was moved through runScene before any sabotage was run.
// SABOTAGE LOG (2026-12-10, check 5 amended after H116's result, section 2b): mutants of tools/ship/headToHead115.mjs, each restored byte for byte.
//   K1 the left-out tolerance 1 instead of 1e-6 -> 1 red (a left-out step moving by more than 1e-6). K2 the left-out share 100 percent instead of 1
//   -> 1 red (10 of 900 left out). K3 a step H101 finished never compared -> 1 red (a gap that moves there). K4 no mask read as a pass -> 1 red (no mask).
//   K5b the mask derived with the fallback's settings (memory 400) instead of H101's -> 1 red (the committed mask re-derived: step 56 now finishes).
//   K5 (the mask derived with REFERENCES.h116) and K6 (the step index shifted by one) were 0 red and are EQUIVALENT, not missed: lbfgs never reads
//   h116's fallback (only runScene does), so h116 hands it H101's settings; and the index only moves pin targets, which in DRAPE are static (checked).
