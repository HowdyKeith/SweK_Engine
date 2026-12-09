// WebGLEngine/tools/ship/headToHead99.mjs -- Round H99 of brain/HEAD_TO_HEAD.md
// ---------------------------------------------------------------------------------------------------------------
// OUR OWN NEDO WEIGHTS (NeDO's trainer, unedited, on the CPU, on procedural sheets -- tools/ship/nedoTrainCpu.py and
// nedoSheets.py) GRADED AGAINST THE RELEASED WEIGHTS AND XPBD (MATCHED) ON H96'S SCENES, WITH H97'S HARNESS.
//
// Reads nothing from disk: the command (headToHead99Cmd.mjs) hands in the weights, the fixtures and the two logs.
// The arms are H97's (XPBD (matched) and NEDO, released, at 5/10/20) and NEDO-OURS at 5/10/20; the gap, the drift
// and the scenes are H96's.
// ---------------------------------------------------------------------------------------------------------------

import crypto from "node:crypto";
import * as X96 from "./headToHead96.mjs";
import * as X97 from "./headToHead97.mjs";
import { loadWeights } from "../../physics/learned/nedoNet.mjs";

export const TRAIN_STEPS = 20000, PARAMETERS = 113574, SHEET_SIDES = Object.freeze([8, 16]), H96_SIDE = 21, WINDOW = 1000, WITHIN = 2;
export const OURS_IDS = Object.freeze(X97.NEDO_ITERS.map((k) => `NEDO-OURS-${k}`));
export const ARM_IDS = Object.freeze([...X97.ARM_IDS, ...OURS_IDS]);
const XPBD_IDS = X97.NEDO_ITERS.map((k) => `XPBD-MATCHED-${k}`);

export const ARMS = (released, ours) => [...X97.ARMS(released), ...X97.NEDO_ITERS.map((k) => X97.nedoArm(`NEDO-OURS-${k}`, k, ours))];

// (1) our weights: the file's sha256 is the manifest's, 113574 of them, from the checkpoint at step 20000.
export function weightsCheck(manifest, bytes) {
    const sha = crypto.createHash("sha256").update(bytes).digest("hex"), count = manifest.tensors.reduce((a, t) => a + t.count, 0);
    return { sha, binOk: sha === manifest.binSha256, count, countOk: count === PARAMETERS && manifest.parameters === PARAMETERS && 4 * count === bytes.length,
             step: manifest.trainedStep, stepOk: manifest.trainedStep === TRAIN_STEPS && manifest.checkpointMatchesWeights === true };
}

const jsonl = (text) => text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));

// (2) the training log: the last step, the loss's mean over the first and the last 1000 steps, resets, wall time.
export function trainLog(text) {
    const rows = jsonl(text).filter((r) => typeof r.step === "number");
    const last = rows.length ? rows[rows.length - 1] : null, end = last ? last.step : 0;
    const mean = (rs) => { const v = rs.map((r) => r.loss).filter((x) => typeof x === "number" && Number.isFinite(x)); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    return { rows: rows.length, lastStep: end, first: mean(rows.filter((r) => r.step <= WINDOW)), last: mean(rows.filter((r) => r.step > end - WINDOW)),
             resets: last ? last.resets : null, seconds: last ? last.seconds : null };
}
// (2) the sheet log: how many sheets, the sides drawn, and whether any is H96's 21x21.
export function sheetLog(text) {
    const rows = jsonl(text);
    const sides = rows.flatMap((r) => [r.W, r.H]);
    return { sheets: rows.length, minSide: sides.length ? Math.min(...sides) : null, maxSide: sides.length ? Math.max(...sides) : null, h96: rows.filter((r) => r.W === H96_SIDE && r.H === H96_SIDE).length };
}

// Everything but the scene runs: our weights, the logs, our forward pass against PyTorch, and H96's fixtures.
export function agreements({ fixturesOurs, fixtures, ours, trainText, sheetText }) {
    const W = loadWeights(ours.manifest, ours.bytes);
    return { weights: weightsCheck(ours.manifest, ours.bytes), train: trainLog(trainText), sheets: sheetLog(sheetText), forward: X97.forwardAgreement(fixturesOurs, W),
             energy: X96.energyAgreement(fixtures), gradient: X96.gradientAgreement(fixtures), frame: X96.frameIdentity(), constants: X96.constantsOf(), h99: constantsOf() };
}
export function constantsOf() { return { TRAIN_STEPS, PARAMETERS, SHEET_SIDES: SHEET_SIDES.slice(), WINDOW, WITHIN, OURS_IDS: OURS_IDS.slice() }; }

const f3 = (v) => (v === null || v === undefined ? "n/a" : Math.abs(v) >= 0.01 || v === 0 ? v.toFixed(4) : v.toExponential(2));
const med = (res, s, id) => (res[s] && res[s].arms[id] ? X96.gapStats(res[s].arms[id]).median : null);

export function verdictOf(res, steps = X96.STEPS) {
    const S = X96.SCENES, K = X97.NEDO_ITERS;
    const A = `OUR NEDO AT 5 ITERATIONS, MEDIAN STEP GAP: ${S.map((s) => `${s} ${f3(med(res, s, "NEDO-OURS-5"))}`).join(" / ")}`;
    const beat = (other) => { let n = 0; for (const s of S) for (const k of K) { const a = med(res, s, `NEDO-OURS-${k}`), b = med(res, s, `${other}-${k}`); if (a !== null && b !== null && a < b) n++; } return n; };
    const B = `OURS HAVE THE SMALLER MEDIAN GAP THAN THE RELEASED WEIGHTS AT THE SAME ITERATIONS IN ${beat("NEDO")} OF 9`;
    const C = `OURS HAVE THE SMALLER MEDIAN GAP THAN XPBD (MATCHED) AT THE SAME ITERATIONS IN ${beat("XPBD-MATCHED")} OF 9`;
    const D = `OURS STAY BOUNDED AT 5 ITERATIONS IN EVERY SCENE: ${S.every((s) => res[s] && X97.bounded(res[s].arms["NEDO-OURS-5"]) && res[s].arms["NEDO-OURS-5"].ran === steps) ? "YES" : "NO"}`;
    const near = S.filter((s) => { const a = med(res, s, "NEDO-OURS-5"), b = med(res, s, "NEDO-5"); return a !== null && b !== null && a <= WITHIN * b; }).length;
    const E = `OURS ARE WITHIN 2X OF THE RELEASED WEIGHTS' MEDIAN GAP AT 5 IN ${near} OF 3`;
    return [A, B, C, D, E].join("; ");
}

export function checksOf(au, opts = {}) {
    const steps = opts.steps ?? X96.STEPS, w = au.weights, t = au.train, sh = au.sheets, fw = au.forward, c = au.h99;
    const h96 = X96.checksOf(au, { armIds: XPBD_IDS, steps }).filter((r) => /^(1|4|5|6|7|8|9|10) /.test(r.name));
    const sameFns = X96.SCENES.every((s) => au.results[s] && OURS_IDS.every((id) => { const a = au.results[s].arms[id]; return a && Array.isArray(a.gaps) && "drift" in a && "excess" in a; }));
    return [
        { name: "1 OUR WEIGHTS: THE FILE'S SHA256 THE MANIFEST'S, 113574 OF THEM, FROM THE CHECKPOINT AT STEP 20000", ok: !!(w && w.binOk && w.countOk && w.stepOk) },
        { name: "2 THE LOGS: TRAINING REACHES STEP 20000, SHEETS LOGGED, NONE OF THEM 21X21, SIDES 8 TO 16", ok: !!(t && sh && t.lastStep === TRAIN_STEPS && sh.sheets > 0 && sh.h96 === 0 && sh.minSide >= SHEET_SIDES[0] && sh.maxSide <= SHEET_SIDES[1]),
          detail: t && sh ? `step ${t.lastStep}, ${sh.sheets} sheets, sides ${sh.minSide}-${sh.maxSide}, ${sh.h96} at 21x21` : "missing" },
        { name: "3 OUR FORWARD PASS IS NEDO'S NETWORK WITH OUR WEIGHTS: PYTORCH FLOAT64 WITHIN 1e-12 OF THE LARGEST UPDATE (THREE GRAPHS)", ok: !!(fw && fw.cases === 3 && fw.f64 <= 1e-12), detail: fw ? fw.f64.toExponential(2) : "missing" },
        ...h96.map((r) => ({ ...r, name: "4." + r.name })),
        { name: "5 THE GAP AND DRIFT OF OUR ARMS ARE H96'S (EVERY ONE CARRIES H96'S RECORD)", ok: sameFns },
        { name: "6 THE H99 CONSTANTS ARE THE REGISTERED ONES (20000 STEPS, SIDES 8 TO 16, 1000-STEP WINDOWS, 2X)", ok: !!(c && c.TRAIN_STEPS === 20000 && c.PARAMETERS === 113574 && c.SHEET_SIDES.join() === "8,16" && c.WINDOW === 1000 && c.WITHIN === 2) },
    ];
}

export function report(au, opts = {}) {
    const R = au.results, lines = [], t = au.train;
    if (t) lines.push(`TRAINING ${t.lastStep} steps in ${f3(t.seconds)} s, ${t.resets} resets; loss over the first 1000 steps ${f3(t.first)}, over the last 1000 ${f3(t.last)}`);
    for (const s of X96.SCENES) for (const k of X97.NEDO_ITERS) for (const id of [`XPBD-MATCHED-${k}`, `NEDO-${k}`, `NEDO-OURS-${k}`]) {
        const a = R[s] && R[s].arms[id];
        if (!a) { lines.push(`GAP ${s} ${id}: missing`); continue; }
        const st = X96.gapStats(a);
        lines.push(`GAP ${s} ${id}: median ${f3(st.median)} p90 ${f3(st.p90)}; DRIFT ${f3(a.drift)}; ran ${a.ran}${a.finite ? "" : " NOT FINITE"}; fastest vertex ${f3(a.vmax)} m/s`);
    }
    const checks = checksOf(au, opts), bad = checks.filter((c) => !c.ok);
    for (const c of checks) lines.push(`CHECK ${c.ok ? "ok  " : "FAIL"} ${c.name}${c.detail ? ` (${c.detail})` : ""}`);
    lines.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT: ${verdictOf(R, opts.steps ?? X96.STEPS)}`);
    return lines;
}
