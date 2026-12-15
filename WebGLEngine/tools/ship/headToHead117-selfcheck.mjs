// WebGLEngine/tools/ship/headToHead117-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead117-selfcheck.mjs      (about a minute: fabricated results, then real steps of HANG and TWIST)
//
// ROUND H117 (backlog: xpbd-substeps). brain/HEAD_TO_HEAD.md registers it; tools/ship/headToHead117.mjs builds it on H96's scenes, arm and gap,
// H115's compliances and H116's reference, over bending x substeps x iterations per substep.
//   1  THE VERDICT      fabricated results whose answers are known by construction come back as the five registered parts, in every branch
//   2  THE CHECKS       each of the six checks goes red on the one broken input that should break it, and all pass on a whole one
//   3  THE ARMS         27 of them, the registered grid; S = 1 is H96's arm digit for digit on real steps; S > 1 keeps the pins on a moving
//                       target (TWIST) and is not S = 1; S substeps of 1 iteration equal S hand-made sub-frames of dt/S
//   4  THE RECORD       when brain/rig-results/head-to-head117.json is committed, its report is what report() makes of its results today
//
// SABOTAGE LOG: see the bottom of this file.
"use strict";
// SABOTAGE LOG (2026-12-10, the REFERENCE / ITERS / H115_BEST naming rows at the end): M4 H115_BEST's DRAPE typed 0.6471 -> 2 red (C; the
//   re-derivation row). M5 REFERENCE h101 -> 12 red (checks 5-6 everywhere, runScene's row, the naming row). M6 ITERS 1/5/10 -> 6 red (A, B,
//   C, a section throwing on a missing arm, the grid row, the naming row).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as X from "./headToHead117.mjs";
import * as H from "./headToHead96.mjs";
import { complianceOf } from "./headToHead115.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const section = async (fn) => { try { await fn(); } catch (e) { ok(`!! the section THREW instead of answering: ${e.message}`, false, String(e.stack).split("\n")[1]); } };
console.log("headToHead117-selfcheck -- XPBD's substeps on NeDO's yardstick\n");

const arm = (v, extra = {}) => ({ gaps: Array(300).fill(v), excess: 0, ran: 300, finite: true, pins: true, ms: 0, drift: 0.1, vmax: 0, ...extra });
function fabricate(set = []) {
    const results = {};
    for (const sc of H.SCENES) {
        const arms = {}; for (const id of X.ARM_IDS) arms[id] = arm(0.9);
        results[sc] = { scene: sc, reference: "h116", ref: { finite: true, steps: 300, pins: true }, arms, solves: { count: 300 * 28, converged: 300 * 28, tight: 0, iterations: [10, 20, 30] } };
    }
    for (const [sc, b, S, k, v] of set) results[sc].arms[X.armId(b, S, k)] = arm(v);
    return { steps: 300, results, constants: X.constantsOf() };
}
// H115's H116 run as check 5 reads it: the S = 1 arms' gaps under H115's ids
const prior = (au) => ({ constants: { reference: "h116" }, results: Object.fromEntries(H.SCENES.map((sc) => [sc, { arms: Object.fromEntries(X.CHECK5_ARMS.map(({ id, h115 }) => [h115, { gaps: au.results[sc].arms[id].gaps.slice() }])) }])) });

console.log("1. THE VERDICT");
await section(async () => {
    // bending 1: S20 K1 beats S1 K20 and S4 K5 everywhere, falls 0.9 -> 0.6 -> 0.4 at K1; (1, S20, K20) under 0.5 everywhere; bending 0.01 and 100 stay 0.9
    const set = [];
    for (const sc of H.SCENES) set.push([sc, 1, 1, 20, 0.7], [sc, 1, 4, 5, 0.6], [sc, 1, 20, 1, 0.4], [sc, 1, 1, 1, 0.95], [sc, 1, 4, 1, 0.6], [sc, 1, 20, 20, 0.2]);
    set.push(["DRAPE", 1, 20, 20, 0.1], ["HANG", 0.01, 1, 5, 0.95], ["DRAPE", 0.01, 1, 5, 0.85], ["TWIST", 0.01, 1, 5, 0.99]);
    const v = X.verdictOf(fabricate(set).results).split("; ");
    ok("!! five parts, in the registered order", v.length === 5 && /^AT EQUAL WORK 20/.test(v[0]) && /^ONE ARM/.test(v[1]) && /^THE SMALLEST MEDIAN/.test(v[2]) && /^AT ONE ITERATION/.test(v[3]) && /^THE CONTROL/.test(v[4]), v.map((p) => p.slice(0, 18)).join(" | "));
    ok("!! A prints each cell's three medians and counts the cells where S20 K1 is the smallest (3 of 9: bending 1 in each scene)", v[0].startsWith("AT EQUAL WORK 20 (S1 K20 / S4 K5 / S20 K1): HANG 0.01: 0.9000 / 0.9000 / 0.9000, HANG 1: 0.7000 / 0.6000 / 0.4000, ") && v[0].endsWith("S20 K1 THE SMALLEST IN 3 OF 9"), v[0].slice(-40));
    ok("!! B: YES with the arm under 0.5 in all three (the smallest worst scene)", v[1] === "ONE ARM HAS A MEDIAN GAP BELOW 0.5 IN ALL THREE SCENES: YES (XPBD-B1-S20-K20)", v[1]);
    ok("!! C names each scene's smallest median, its arm, and H115's best beside it", v[2] === "THE SMALLEST MEDIAN STEP GAP: HANG 0.2000 (XPBD-B1-S20-K20, H115 0.8412) / DRAPE 0.1000 (XPBD-B1-S20-K20, H115 0.6417) / TWIST 0.2000 (XPBD-B1-S20-K20, H115 0.8619)", v[2]);
    ok("!! D counts the cells where the one-iteration gap falls strictly from S 1 to 4 to 20 (3 of 9)", v[3] === "AT ONE ITERATION, THE GAP FALLS FROM S 1 TO 4 TO 20 IN 3 OF 9", v[3]);
    ok("!! E prints the control", v[4] === "THE CONTROL (S1, K5, BENDING 0.01): HANG 0.9500 / DRAPE 0.8500 / TWIST 0.9900", v[4]);
    // ties are not wins: S20 K1 equal to S4 K5; a level step is not a fall; nothing under 0.5
    const tie = [];
    for (const sc of H.SCENES) tie.push([sc, 1, 1, 20, 0.7], [sc, 1, 4, 5, 0.6], [sc, 1, 20, 1, 0.6], [sc, 1, 1, 1, 0.9], [sc, 1, 4, 1, 0.6]);
    const w = X.verdictOf(fabricate(tie).results).split("; ");
    ok("!! a tie is not the smallest (0 of 9), a level step is not a fall (0 of 9), and B reads NO", w[0].endsWith("IN 0 OF 9") && w[3].endsWith("IN 0 OF 9") && w[1].endsWith(": NO"), `${w[0].slice(-9)} | ${w[3].slice(-9)} | ${w[1].slice(-4)}`);
});

console.log("\n2. THE CHECKS");
await section(async () => {
    const whole = fabricate(), names = (au, pr) => X.checksOf(au, pr).filter((c) => !c.ok).map((c) => c.name.split(" ")[0]).join(",");
    ok("!! a whole run passes all six", names(whole, prior(whole)) === "", names(whole, prior(whole)) || "all ok");
    const brk = (fn) => { const au = fabricate(); fn(au); return au; };
    const cases = [
        ["1", brk((au) => { au.results.DRAPE.arms[X.armId(100, 20, 20)].finite = false; })],
        ["1", brk((au) => { au.results.TWIST.arms[X.armId(1, 4, 1)].ran = 299; })],
        ["2", brk((au) => { au.results.HANG.solves.converged = au.results.HANG.solves.count - 200; })],
        ["2", brk((au) => { au.results.HANG.arms[X.armId(1, 20, 1)].excess = 2e-9; })],
        ["3", brk((au) => { au.results.HANG.arms[X.armId(1, 20, 1)].gaps = Array(300).fill(-1e-3); au.results.HANG.arms[X.armId(100, 4, 5)].gaps = Array(300).fill(-1e-3); })],
        ["4", brk((au) => { au.results.TWIST.arms[X.armId(1, 20, 5)].pins = false; })],
        ["6", brk((au) => { au.constants = { ...au.constants, reference: "h101" }; })],
        ["6", brk((au) => { au.constants = { ...au.constants, SUBSTEPS: [1, 4, 10] }; })],
    ];
    for (const [want, au] of cases) ok(`!! check ${want} alone goes red on its broken input`, names(au, prior(au)) === want, names(au, prior(au)) || "none red");
    const off = prior(whole); off.results.TWIST.arms[X.h115Id(100, 20)].gaps[150] *= 1 + 1e-12;
    const last = prior(whole); last.results.HANG.arms[X.h115Id(0.01, 5)].gaps[299] *= 1 + 1e-12;
    const other = prior(whole); other.constants.reference = "h101";
    ok("!! check 5 goes red on one gap off by one part in 1e12 (mid-run; the last step), on H115's H101 run instead of its H116 run, and on none handed in", names(whole, off) === "5" && names(whole, last) === "5" && names(whole, other) === "5" && names(whole, null) === "5", `${names(whole, off)} / ${names(whole, last)} / ${names(whole, other)} / ${names(whole, null)}`);
    ok("!! check 5 covers the six S = 1 arms H115 ran (k 5 and 20 at each bending) and no others", X.CHECK5_ARMS.length === 6 && X.CHECK5_ARMS.every(({ id }) => /-S1-K(5|20)$/.test(id)), X.CHECK5_ARMS.map((a) => a.id).join(" "));
});

console.log("\n3. THE ARMS");
await section(async () => {
    ok("!! 27 arms, the registered grid: bending 0.01/1/100 x substeps 1/4/20 x iterations 1/5/20, stretch 1x", X.ARM_IDS.length === 27 && new Set(X.ARM_IDS).size === 27 && X.ARM_IDS[0] === "XPBD-B0.01-S1-K1" && X.ARM_IDS[26] === "XPBD-B100-S20-K20" && X.STRETCH === "1x", `${X.ARM_IDS[0]} .. ${X.ARM_IDS[26]}`);
    const scene = H.sceneOf("TWIST"), model = H.modelOf(scene), c = complianceOf("1x", 1);
    const run = (stepper, n) => { let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n); for (let i = 0; i < n; i++) { const r = stepper(x, v, i); x = r.x; v = r.v; } return x; };
    const s1 = run(X.substepArm("a", c, 1, 5).make(scene, model), 20), h96 = run(H.xpbdArm("b", c, 5).make(scene, model), 20);
    ok("!! S = 1 is H96's own arm: 20 real TWIST steps, the same positions to the last digit", s1.every((q, i) => q === h96[i]));
    const s4 = run(X.substepArm("c", c, 4, 5).make(scene, model), 20);
    ok("!! S = 4 is not S = 1 (the substeps reach the step)", s4.some((q, i) => q !== s1[i]), `largest difference ${Math.max(...s4.map((q, i) => Math.abs(q - s1[i]))).toExponential(2)} m`);
    const pins = (() => { let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n), good = true; const st = X.substepArm("d", c, 20, 1).make(scene, model); for (let n = 0; n < 10; n++) { const r = st(x, v, n); const tg = scene.pinTargets((n + 1) * H.DT); good = good && scene.pins.every((vv, k) => r.x[3 * vv] === tg[3 * k] && r.x[3 * vv + 1] === tg[3 * k + 1] && r.x[3 * vv + 2] === tg[3 * k + 2]); x = r.x; v = r.v; } return good; })();
    ok("!! on TWIST's moving pins, S = 20 ends every step with every pin exactly at its (n+1) dt target", pins);
    // S sub-frames of dt/S, written out by hand from H96's pieces, against the arm
    const S = 4, h = H.DT / S, setup = H.xpbdSetup(scene, model, c), g = [0, -scene.gravity, 0];
    let x = Float64Array.from(scene.rest), v = new Float64Array(3 * model.n);
    for (let n = 0; n < 5; n++) { const buf = { pos: Float64Array.from(x), vel: Float64Array.from(v), pred: new Float64Array(x.length), prev: new Float64Array(x.length) };
        for (let j = 1; j <= S; j++) { H.placePins(scene, buf.pos, scene.pinTargets(j === S ? (n + 1) * H.DT : n * H.DT + j * h)); H.xpbdFrame(buf, setup, { dt: h, iterations: 1, gravity: g, sphere: scene.sphere }); }
        x = buf.pos; v = buf.vel; }
    const arm4 = run(X.substepArm("e", c, 4, 1).make(scene, model), 5);
    ok("!! S = 4, K = 1 is four hand-made sub-frames of dt/4 with pins at each sub-frame's end, to the last digit", arm4.every((q, i) => q === x[i]));
    const r = X.runScene("HANG", { steps: 6, arms: X.ARMS().filter((a) => a.id === "XPBD-B0.01-S1-K5" || a.id === "XPBD-B0.01-S20-K1") });
    ok("!! runScene under H116's reference: the control's gaps are positive and the S = 20 arm's differ from them", r.reference === "h116" && r.arms["XPBD-B0.01-S1-K5"].gaps.every((q) => q === null || q > 0) && r.arms["XPBD-B0.01-S20-K1"].gaps.some((q, i) => q !== r.arms["XPBD-B0.01-S1-K5"].gaps[i]));
});

console.log("\n4. THE RECORD");
await section(async () => {
    const f = path.join(ENG, "brain/rig-results/head-to-head117.json");
    if (!fs.existsSync(f)) { console.log("  ----  no head-to-head117.json committed yet: the run has not been recorded"); return; }
    const j = JSON.parse(fs.readFileSync(f, "utf8")), pf = path.join(ENG, "brain/rig-results/head-to-head115-h116.json");
    const again = X.report(j, fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf, "utf8")) : null);
    ok("!! head-to-head117.json: the committed report is what report() makes of the committed results today, line for line", again.length === j.report.length && again.every((l, i) => l === j.report[i]), `${again.length} lines; last: ${again[again.length - 1].slice(0, 120)}`);
});

// 2026-12-10 -- REFERENCE, ITERS and H115_BEST NAMED by a row that checks each against what it stands for (definitionGates' ratchets grew
// by exactly these three and headToHead115's three; named rather than raised).
await section(async () => {
    const med = (g) => { const v = g.filter((x) => x !== null).sort((a, b) => a - b), n = v.length; return n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2; };
    const h115 = JSON.parse(fs.readFileSync(path.join(ENG, "brain/rig-results/head-to-head115-h116.json"), "utf8"));
    const derived = Object.fromEntries(H.SCENES.map((sc) => [sc, Math.min(...Object.entries(h115.results[sc].arms).filter(([id]) => /-20$/.test(id)).map(([, a]) => med(a.gaps)))]));
    ok("!! H115_BEST is H115's 20-iteration best per scene re-derived from its H116 run's record, to the 4 places the verdict printed",
        Object.isFrozen(X.H115_BEST) && H.SCENES.every((sc) => derived[sc].toFixed(4) === X.H115_BEST[sc].toFixed(4)),
        H.SCENES.map((sc) => `${sc} ${derived[sc].toFixed(4)} vs ${X.H115_BEST[sc]}`).join(", "));
    ok("!! REFERENCE is h116, a reference headToHead96 defines, and ITERS is the registered 1 / 5 / 20 that ARM_IDS is built over",
        X.REFERENCE === "h116" && !!H.REFERENCES[X.REFERENCE] && Object.isFrozen(X.ITERS) && JSON.stringify(X.ITERS) === "[1,5,20]" &&
        X.ARM_IDS.length === X.BENDING.length * X.SUBSTEPS.length * X.ITERS.length && X.ITERS.every((k) => X.ARM_IDS.some((id) => id.endsWith("-K" + k))),
        `${X.ARM_IDS.length} arms = ${X.BENDING.length} x ${X.SUBSTEPS.length} x ${X.ITERS.length}`);
});
console.log(`\n${fails === 0 ? "ALL PASS" : fails + " FAILED"}`);
process.exit(fails === 0 ? 0 : 1);

// SABOTAGE LOG (2026-12-10): 10 mutants of tools/ship/headToHead117.mjs, each restored byte for byte; every one red by name.
//   L1 the last substep's pin time computed as n dt + S h instead of exactly (n+1) dt -> 1 red (TWIST's pins at S = 20). L2 each substep run
//   over the full dt -> 1 red (the hand-made sub-frames). L3 S = 1 handed k + 1 iterations -> 1 red (H96's own arm). L4 a tie counted as the
//   smallest -> 2 red (A; the tie row). L5 a level step counted as a fall -> 2 red (D; the tie row). L6 check 5 not asking that H115's run was
//   the H116 one -> 1 red. L7 check 6 not reading the grid -> 1 red. L8 C picking the largest -> 1 red. L9 check 5 skipping the last step ->
//   1 red. L10 the substeps never placing the pins -> 2 red (the pins; the hand-made sub-frames).
