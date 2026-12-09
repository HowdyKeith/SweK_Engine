// WebGLEngine/tools/ship/headToHead99-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/headToHead99-selfcheck.mjs      (seconds: H99's weights, logs and fixtures, a two-step real run, hand-built runs)
//
// THE GATE OF tools/ship/headToHead99.mjs (Round H99 of brain/HEAD_TO_HEAD.md: our own NeDO weights, trained by NeDO's
// trainer on the CPU on procedural sheets, graded against the released weights and XPBD on H96's scenes).
//   1 CONSTANTS AND ARMS   2 OUR WEIGHTS   3 THE LOGS   4 OUR FORWARD PASS AGAINST PYTORCH   5 A REAL RUN (two steps)
//   6 READINGS (the five parts in every branch)   7 CHECKS (each row broken)   8 REPORT AND GOLDEN LINES
// SABOTAGE LOG (2026-12-09, a serial mutation pass in an isolated copy of the tree, one mutant per code line and operator, the file
//   restored and compared byte for byte after each): headToHead99.mjs, 60 mutants, 50 red on the first pass. Of the 10 alive, three
//   were gaps and got rows: the last loss window's edge (step end - 1000 is outside it), a sheet with only one side 21 (not H96's
//   21x21), and the forward bound at exactly 1e-12 (within). Re-mutated, those lines are red. The 7 left are equivalent: `!!`
//   dropped where only truthiness is read (5), `1e-12` and `2000` inside a check's name, and `&&` -> `||` in the loss filter,
//   which differs only on a NaN loss, which JSON cannot carry.
// NOT CHECKED, said plainly: the 300-step run (headToHead99Cmd.mjs run; smoke-run here at 3 steps, every row green but
//   H96's 4.9 and 4.10, which 3 steps are meant to turn red); the training itself (tools/ship/nedoTrainCpu.py ran once,
//   here; its log and sheet log are what this gate reads); NeDO's Python (nedoFixtures.py ran once with our checkpoint).
"use strict";
import fs from "node:fs";
let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exitCode = 1; };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const sec = (t) => console.log("\n" + t);
const J = JSON.stringify;
import * as X96 from "./headToHead96.mjs";
import * as X97 from "./headToHead97.mjs";
import * as X from "./headToHead99.mjs";
import * as NN from "../../physics/learned/nedoNet.mjs";
const rd = (p, enc = "utf8") => fs.readFileSync(new URL(p, import.meta.url), enc);
const OURS = { manifest: JSON.parse(rd("../../physics/learned/nedo/nedo-h99-sheets.manifest.json")), bytes: new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-h99-sheets.f32.bin", import.meta.url))) };
const REL = { manifest: JSON.parse(rd("../../physics/learned/nedo/nedo-2026-12-08.manifest.json")), bytes: new Uint8Array(fs.readFileSync(new URL("../../physics/learned/nedo/nedo-2026-12-08.f32.bin", import.meta.url))) };
const FXO = JSON.parse(rd("./nedo-h99-fixtures.json")), TRAIN = rd("./nedo-h99-train.jsonl"), SHEETS = rd("./nedo-h99-sheets.jsonl");
const WO = NN.loadWeights(OURS.manifest, OURS.bytes), WR = NN.loadWeights(REL.manifest, REL.bytes);
console.log("headToHead99-selfcheck -- Round H99\n");

sec("1. CONSTANTS AND ARMS");
ok("!! the registered numbers: 20000 training steps, 113574 parameters, sheets of 8 to 16 a side, H96's side 21, 1000-step loss windows, within 2x",
    X.TRAIN_STEPS === 20000 && X.PARAMETERS === 113574 && J(X.SHEET_SIDES) === "[8,16]" && X.H96_SIDE === 21 && X.WINDOW === 1000 && X.WITHIN === 2 && J(X.constantsOf()) === J({ TRAIN_STEPS: 20000, PARAMETERS: 113574, SHEET_SIDES: [8, 16], WINDOW: 1000, WITHIN: 2, OURS_IDS: ["NEDO-OURS-5", "NEDO-OURS-10", "NEDO-OURS-20"] }));
ok("!! ten arms: H97's seven (REF, XPBD (matched) and the released NeDO at 5/10/20) then NEDO-OURS at 5/10/20; ARMS builds the nine non-REF ones",
    J(X.ARM_IDS) === J([...X97.ARM_IDS, "NEDO-OURS-5", "NEDO-OURS-10", "NEDO-OURS-20"]) && J(X.ARMS(WR, WO).map((a) => a.id)) === J(X.ARM_IDS.slice(1)));

sec("2. OUR WEIGHTS");
{
    const w = X.weightsCheck(OURS.manifest, OURS.bytes);
    ok("!! our weights: the file's sha256 is the manifest's, 113574 float32s, from the checkpoint at step 20000 whose network the file is", w.binOk && w.countOk && w.stepOk && w.count === 113574 && w.step === 20000, w.sha.slice(0, 16));
    ok("!! and they are not the released weights (a different file)", w.sha !== REL.manifest.binSha256 && OURS.manifest.binSha256 !== REL.manifest.binSha256);
    const t = Uint8Array.from(OURS.bytes); t[4000] ^= 1;
    const bad = [X.weightsCheck(OURS.manifest, t).binOk, X.weightsCheck({ ...OURS.manifest, trainedStep: 18000 }, OURS.bytes).stepOk, X.weightsCheck({ ...OURS.manifest, checkpointMatchesWeights: false }, OURS.bytes).stepOk,
                 X.weightsCheck(OURS.manifest, OURS.bytes.subarray(0, OURS.bytes.length - 4)).countOk];
    ok("!! one flipped bit, the step 18000, a checkpoint whose network is not the file's, and four bytes short are each seen", bad.every((b) => b === false));
}

sec("3. THE LOGS");
{
    const t = X.trainLog(TRAIN), s = X.sheetLog(SHEETS);
    ok("!! the training log reaches step 20000 (201 rows, every 100 steps from step 1), with losses in both 1000-step windows", t.lastStep === 20000 && t.rows === 201 && Number.isFinite(t.first) && Number.isFinite(t.last), `first ${t.first.toFixed(4)}, last ${t.last.toFixed(4)}, ${t.resets} resets, ${t.seconds.toFixed(0)} s`);
    ok("!! the sheet log: every sheet 8 to 16 a side and none of them 21x21", s.sheets > 0 && s.minSide === 8 && s.maxSide === 16 && s.h96 === 0, `${s.sheets} sheets`);
    const T = X.trainLog('{"step": 1, "loss": 1}\n{"event": "x"}\n{"step": 100, "loss": 3}\n{"step": 1000, "loss": 5}\n{"step": 1100, "loss": 9}\n{"step": 2000, "loss": null}\n{"step": 2100, "loss": 7, "resets": 4, "seconds": 9}\n');
    ok("!! the windows by hand: the first is steps up to 1000 (1, 3, 5 -> 3), the last is the 1000 steps after step end - 1000 (step 1100 is not in it, 2000's null loss is skipped: 7); event lines are not steps",
        T.rows === 6 && T.lastStep === 2100 && T.first === 3 && T.last === 7 && T.resets === 4 && T.seconds === 9);
    const S = X.sheetLog('{"W": 21, "H": 21}\n{"W": 7, "H": 30}\n{"W": 21, "H": 8}\n');
    ok("!! a 21x21 sheet is counted (a 21x8 one is not), and the sides' range is read from both W and H", S.h96 === 1 && S.minSide === 7 && S.maxSide === 30 && S.sheets === 3 && X.sheetLog("").sheets === 0 && X.sheetLog("").minSide === null);
}

sec("4. OUR FORWARD PASS AGAINST PYTORCH");
{
    const f = X97.forwardAgreement(FXO, WO);
    ok("!! check 3: the port with our weights equals NeDO's network in PyTorch float64 within 1e-12 of the largest update on the three graphs", f.cases === 3 && f.f64 <= 1e-12, f.f64.toExponential(2));
    const g = X97.forwardAgreement(FXO, WR);
    ok("!! and the fixtures are ours: the released weights miss them by far more", g.f64 > 1e-3, g.f64.toExponential(2));
}

sec("5. A REAL RUN (two steps)");
{
    const r = X96.runScene("HANG", X.ARMS(WR, WO).filter((a) => /^NEDO-(OURS-)?5$/.test(a.id)), { steps: 2, apart: false });
    const o = r.arms["NEDO-OURS-5"], n = r.arms["NEDO-5"];
    ok("!! HANG, two steps of the released and our NeDO at 5: both ran, finite, pinned, with H96's record, and they are different solvers", o.ran === 2 && n.ran === 2 && o.finite && n.finite && o.pins && n.pins && Array.isArray(o.gaps) && "drift" in o && J(o.gaps) !== J(n.gaps),
        `gaps ${o.gaps.map((v) => v.toExponential(2)).join(" ")} against ${n.gaps.map((v) => v.toExponential(2)).join(" ")}`);
}

// ---------- a hand-built run ----------
const fill = (v) => Array.from({ length: 300 }, () => v);
const BASE = { HANG: { M: [0.3, 0.2, 0.1], N: [0.2, 0.1, 0.05], O: [0.25, 0.3, 0.04] }, DRAPE: { M: [0.4, 0.3, 0.25], N: [0.5, 0.2, 0.1], O: [1.1, 0.5, 0.3] }, TWIST: { M: [0.2, 0.15, 0.12], N: [0.1, 0.08, 0.06], O: [0.2, 0.2, 0.2] } };
function mkAu(edit) {
    const results = {};
    for (const s of X96.SCENES) {
        const arms = {};
        X97.NEDO_ITERS.forEach((k, i) => {
            arms[`XPBD-MATCHED-${k}`] = { gaps: fill(BASE[s].M[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 1.5, drift: 0.02, vmax: 0.5 };
            arms[`NEDO-${k}`] = { gaps: fill(BASE[s].N[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 4 * k, drift: 0.01, vmax: 0.6 };
            arms[`NEDO-OURS-${k}`] = { gaps: fill(BASE[s].O[i]), excess: 1e-13, ran: 300, finite: true, pins: true, ms: 4 * k, drift: 0.04, vmax: 0.7 };
        });
        results[s] = { scene: s, ref: { id: "REF", ms: 100, pins: true, finite: true, steps: 300, contact: s === "DRAPE" ? 1e-6 : 0, minApart: 0.03 }, arms, solves: { count: 3000, converged: 3000, tight: 2900, iterations: [50, 60] } };
    }
    results.TWIST.twistAngle = 2 * Math.PI / 3;
    const au = { steps: 300, results, weights: { binOk: true, countOk: true, stepOk: true, count: 113574, step: 20000 }, train: { rows: 201, lastStep: 20000, first: 0.16, last: 0.05, resets: 789, seconds: 651 },
        sheets: { sheets: 801, minSide: 8, maxSide: 16, h96: 0 }, forward: { f64: 1e-14, f32: 6e-6, logScale64: 0, cases: 3 },
        energy: { worst: 2e-7, structure: true, cases: 3 }, gradient: { worst: 2e-8, scale: 3 }, frame: { same: true, moved: 0.006 }, constants: X96.constantsOf(), h99: X.constantsOf() };
    if (edit) edit(au);
    return au;
}

sec("6. READINGS");
{
    const v = X.verdictOf(mkAu().results).split("; ");
    ok("!! five parts on the hand-built run: A ours at 5; B 1 OF 9 (HANG 20: 0.04 below 0.05); C 2 OF 9 (HANG 5 and 20); D YES; E 2 OF 3 (DRAPE 1.1 is above 2 x 0.5)",
        v.length === 5 && v[0] === "OUR NEDO AT 5 ITERATIONS, MEDIAN STEP GAP: HANG 0.2500 / DRAPE 1.1000 / TWIST 0.2000" && v[1] === "OURS HAVE THE SMALLER MEDIAN GAP THAN THE RELEASED WEIGHTS AT THE SAME ITERATIONS IN 1 OF 9"
        && v[2] === "OURS HAVE THE SMALLER MEDIAN GAP THAN XPBD (MATCHED) AT THE SAME ITERATIONS IN 2 OF 9" && v[3] === "OURS STAY BOUNDED AT 5 ITERATIONS IN EVERY SCENE: YES"
        && v[4] === "OURS ARE WITHIN 2X OF THE RELEASED WEIGHTS' MEDIAN GAP AT 5 IN 2 OF 3", J(v));
    const w = X.verdictOf(mkAu((a) => { a.results.HANG.arms["NEDO-OURS-10"].gaps = fill(0.1); a.results.DRAPE.arms["NEDO-OURS-5"].gaps = fill(1.0); a.results.TWIST.arms["NEDO-OURS-5"].vmax = 10.01; a.results.HANG.arms["NEDO-OURS-20"].gaps = fill(0.1); }).results).split("; ");
    ok("!! the other branches: a tie with the released weights is not a win (HANG 10 at 0.1: B 0 OF 9), a tie with XPBD is not either (HANG 20 at 0.1: C 2 OF 9, HANG 5 and 10), D NO above 10 m/s, E: exactly 2x is within (DRAPE 1.0 = 2 x 0.5 -> 3 OF 3)",
        w[1].endsWith("IN 0 OF 9") && w[2].endsWith("IN 2 OF 9") && w[3].endsWith(": NO") && w[4].endsWith("IN 3 OF 3"), J(w));
    const d = (edit) => X.verdictOf(mkAu(edit).results).split("; ")[3].endsWith(": NO");
    ok("!! D NO when ours at 5 is not finite, ran fewer steps or is missing in a scene; exactly 10 m/s is bounded",
        d((a) => { a.results.HANG.arms["NEDO-OURS-5"].finite = false; }) && d((a) => { a.results.HANG.arms["NEDO-OURS-5"].ran = 299; a.results.HANG.arms["NEDO-OURS-5"].gaps = fill(0.25).slice(0, 299); }) && d((a) => { delete a.results.DRAPE.arms["NEDO-OURS-5"]; }) && !d((a) => { a.results.HANG.arms["NEDO-OURS-5"].vmax = 10; }));
    const z = X.verdictOf(mkAu((a) => { for (const s of X96.SCENES) for (const k of X97.NEDO_ITERS) a.results[s].arms[`NEDO-OURS-${k}`].gaps = fill(null); delete a.results.TWIST.arms["NEDO-5"]; }).results).split("; ");
    ok("!! nothing to read reads n/a and 0 and never throws", z[0].endsWith("HANG n/a / DRAPE n/a / TWIST n/a") && z[1].endsWith("IN 0 OF 9") && z[2].endsWith("IN 0 OF 9") && z[4].endsWith("IN 0 OF 3"), J(z));
}

sec("7. CHECKS");
{
    const C = (edit) => X.checksOf(mkAu(edit)), names = (cs) => cs.filter((r) => !r.ok).map((r) => r.name.split(" ")[0]).join(), red = (edit, n) => names(C(edit)) === String(n);
    const base = C();
    ok("!! thirteen rows (1, 2, 3, H96's 1 and 4-10 as 4.x, 5, 6), all green on the hand-built run", base.length === 13 && base.every((r) => r.ok === true) && base.map((r) => r.name.split(" ")[0]).join() === "1,2,3,4.1,4.4,4.5,4.6,4.7,4.8,4.9,4.10,5,6", names(base));
    const rows = [
        [(a) => { a.weights.binOk = false; }, "1"], [(a) => { a.weights.stepOk = false; }, "1"], [(a) => { a.weights = undefined; }, "1"],
        [(a) => { a.train.lastStep = 19900; }, "2"], [(a) => { a.sheets.h96 = 1; }, "2"], [(a) => { a.sheets.minSide = 7; }, "2"], [(a) => { a.sheets.maxSide = 17; }, "2"], [(a) => { a.sheets.sheets = 0; }, "2"], [(a) => { a.train = null; }, "2"],
        [(a) => { a.forward.f64 = 1.1e-12; }, "3"], [(a) => { a.forward.cases = 2; }, "3"],
        [(a) => { a.results.DRAPE.arms["XPBD-MATCHED-10"].finite = false; }, "4.1"], [(a) => { a.frame.same = false; }, "4.4"], [(a) => { a.results.DRAPE.ref.contact = 0; }, "4.9"],
        [(a) => { delete a.results.HANG.arms["NEDO-OURS-20"].drift; }, "5"], [(a) => { a.h99.WITHIN = 3; }, "6"], [(a) => { a.h99.SHEET_SIDES = [8, 21]; }, "6"],
    ];
    const missed = rows.filter(([f, n]) => !red(f, n)).map(([, n], i) => `${i}:${n}`);
    ok("!! each check broken goes red alone (17 breakages: 3 of 1, 6 of 2, 2 of 3, three of H96's, one of 5, two of 6)", missed.length === 0, missed.join(" "));
    ok("!! 1e-12 exactly is within (check 3 green)", red((a) => { a.forward.f64 = 1e-12; }, ""));
    ok("!! and a NeDO arm of ours that is not finite is a finding for D, not a failed check (H96's checks run on XPBD's arms)", red((a) => { a.results.TWIST.arms["NEDO-OURS-5"].finite = false; }, ""));
}

sec("8. REPORT AND GOLDEN LINES");
{
    const L = X.report(mkAu());
    const GOLD = [
        "TRAINING 20000 steps in 651.0000 s, 789 resets; loss over the first 1000 steps 0.1600, over the last 1000 0.0500",
        "GAP HANG XPBD-MATCHED-5: median 0.3000 p90 0.3000; DRIFT 0.0200; ran 300; fastest vertex 0.5000 m/s",
        "GAP HANG NEDO-5: median 0.2000 p90 0.2000; DRIFT 0.0100; ran 300; fastest vertex 0.6000 m/s",
        "GAP HANG NEDO-OURS-5: median 0.2500 p90 0.2500; DRIFT 0.0400; ran 300; fastest vertex 0.7000 m/s",
    ];
    ok("!! golden lines: 1 training line, 27 gap lines (3 scenes x 3 iterations x 3 arms), 13 checks, the verdict; the first four frozen", L.length === 42 && J(L.slice(0, 4)) === J(GOLD) && L[41] === "VERDICT: " + X.verdictOf(mkAu().results), L.find((l, i) => i < 4 && l !== GOLD[i]) || "");
    ok("!! the check lines read `CHECK ok` and carry their detail", L[28] === "CHECK ok   1 OUR WEIGHTS: THE FILE'S SHA256 THE MANIFEST'S, 113574 OF THEM, FROM THE CHECKPOINT AT STEP 20000" && L[29] === "CHECK ok   2 THE LOGS: TRAINING REACHES STEP 20000, SHEETS LOGGED, NONE OF THEM 21X21, SIDES 8 TO 16 (step 20000, 801 sheets, sides 8-16, 0 at 21x21)");
    const B = X.report(mkAu((a) => { a.sheets.h96 = 2; delete a.results.TWIST.arms["NEDO-OURS-10"]; }));
    ok("!! a failed check prints NOT WEIGHED in place of the verdict; a missing arm prints `missing`", B[B.length - 1] === "NOT WEIGHED: 2 check(s) failed -- 2, 5" && B.includes("GAP TWIST NEDO-OURS-10: missing") && !B.some((l) => l.startsWith("VERDICT")));
}

// v4943 (definitionGates named agreements as unnamed): the assembly the command runs, against the parts graded above.
{
    const FX96 = JSON.parse(rd("./nedo-fixtures.json"));
    const ag = X.agreements({ fixturesOurs: FXO, fixtures: FX96, ours: OURS, trainText: TRAIN, sheetText: SHEETS });
    ok("!! agreements() carries our weights' check, the two logs and our forward pass against PyTorch, unchanged from the parts",
        ag.weights.binOk && J(ag.forward) === J(X97.forwardAgreement(FXO, WO)) && J(ag.train) === J(X.trainLog(TRAIN)) && J(ag.h99) === J(X.constantsOf()));
}

finished = true;
console.log(`\n${fails ? "SOME CHECKS FAILED: " + fails : "all checks pass"}`);
if (fails) process.exitCode = 1;
