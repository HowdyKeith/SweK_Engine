// WebGLEngine/tools/ship/headToHead121.mjs -- Round H121 of brain/HEAD_TO_HEAD.md (registered 2026-12-10)
// ---------------------------------------------------------------------------------------------------------------
// DOES DRAPE PASS H102'S KEY AT 40 OR 80 ITERATIONS? H104's adjudication (nedoClothProposer adjudicateOn, 300 steps,
// H101's reference, H102's key) on DRAPE with NeDO at 40 and 80 iterations, and at 20 as a control against H104's
// recorded DRAPE-20.
//
// Reads nothing from disk: the command (headToHead121Cmd.mjs) hands in the three adjudications and H104's JSON.
//   A  the smallest of 40, 80 that DRAPE accepts, or NEITHER
//   B  the largest gap at 20 / 40 / 80 and whether it falls at each doubling
// ---------------------------------------------------------------------------------------------------------------

import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { firstOver, REFERENCE, STEPS } from "./headToHead104.mjs";

export { REFERENCE, STEPS };
export const SCENE = "DRAPE", COUNTS = Object.freeze([20, 40, 80]), NEW = Object.freeze([40, 80]), CONTROL = 20, CONTROL_TOL = 0.01;
const finiteNum = (x) => typeof x === "number" && Number.isFinite(x);
const fmt = (x) => (finiteNum(x) ? x.toExponential(2) : "?");

/** H104's recorded DRAPE-20 row, or null. */
export const h104Row = (h104) => { const p = ((h104 && h104.sheets) || []).find((s) => s.scene === SCENE); return (p && p.table && p.table[CONTROL]) || null; };

export function verdictOf(r) {
    const t = r.table || {};
    const acc = NEW.find((k) => t[k] && t[k].pass);
    const A = `DRAPE ${acc ? "ACCEPTED AT " + acc : "ACCEPTED AT NEITHER"}`;
    const mx = COUNTS.map((k) => (t[k] ? t[k].max : NaN));
    const falls = finiteNum(mx[0]) && finiteNum(mx[1]) && finiteNum(mx[2]) && mx[1] < mx[0] && mx[2] < mx[1];
    const B = `THE LARGEST GAP AT ${COUNTS.join(" / ")}: ${mx.map(fmt).join(" / ")}, FIRST STEP OVER 0.1: ${COUNTS.map((k) => (t[k] ? firstOver(t[k].gaps) ?? "NONE" : "?")).join(" / ")}; IT ${falls ? "FALLS AT EACH DOUBLING" : "DOES NOT FALL AT EACH DOUBLING"}`;
    return `${A}; ${B}`;
}

export function checksOf(r, h104) {
    const t = r.table || {}, w = r.weights || {}, c = h104Row(h104), me = t[CONTROL];
    const near = (a, b) => finiteNum(a) && finiteNum(b) && b !== 0 && Math.abs(a - b) / Math.abs(b) <= CONTROL_TOL;
    return [
        { name: "1 EVERY COUNT RAN ITS 300 STEPS FINITE WITH ITS PINS HELD", ok: COUNTS.every((k) => t[k] && t[k].steps === STEPS && t[k].ran === STEPS && t[k].finite === true && t[k].pins === true) },
        { name: "2 THE REFERENCE IS H101'S, RECORDED ON THE RUN AND EVERY ADJUDICATION", ok: r.reference === REFERENCE && COUNTS.every((k) => t[k] && t[k].reference === REFERENCE) },
        { name: "3 THE WEIGHTS ARE H97'S FILE (SHA, CHECKPOINT AND COUNT AS ITS MANIFEST)", ok: w.binOk === true && w.checkpointOk === true && w.countOk === true },
        { name: "4 H102'S KEY IS UNCHANGED (MEDIAN 0.01, LARGEST 0.1)", ok: !!r.constants && r.constants.KEY && r.constants.KEY.medianGap === 0.01 && r.constants.KEY.maxGap === 0.1 && C.KEY.medianGap === 0.01 && C.KEY.maxGap === 0.1 },
        { name: "5 CONTROL: DRAPE-20'S MEDIAN AND LARGEST GAPS ARE WITHIN 1 PERCENT OF H104'S", ok: !!c && !!me && near(me.median, c.median) && near(me.max, c.max) },
    ];
}

export function report(r, h104) {
    const t = r.table || {}, c = h104Row(h104);
    const L = [`[h121] ${SCENE}, reference ${r.reference}; ${r.steps} steps per adjudication; counts ${COUNTS.join(", ")}`];
    for (const k of COUNTS) {
        const x = t[k]; if (!x) { L.push(`${SCENE} at ${k}: not run`); continue; }
        const over = (x.gaps || []).filter((g) => g !== null && g > C.KEY.maxGap).length;
        L.push(`${SCENE} at ${k}: ${x.pass ? "ACCEPTED" : "REFUSED"} -- median ${fmt(x.median)}, largest ${fmt(x.max)}, first step over 0.1 ${firstOver(x.gaps) ?? "none"}, steps over 0.1 ${over}, reference converged ${x.refConverged}/${x.ran}, ${finiteNum(x.seconds) ? x.seconds.toFixed(0) + " s" : "?"}`);
        if (Array.isArray(x.gaps) && x.gaps.length >= 90) L.push(`   gaps at steps 76-90: ${x.gaps.slice(75, 90).map(fmt).join(" ")}`);
    }
    if (c) L.push(`H104's DRAPE-20 (Greener): median ${fmt(c.median)}, largest ${fmt(c.max)}`);
    const checks = checksOf(r, h104), bad = checks.filter((q) => !q.ok);
    for (const q of checks) L.push(`${q.ok ? "PASS" : "FAIL"}  CHECK ${q.name}`);
    if (r.short) L.push(`SHORT: ${r.steps} steps, a smoke; this is not the round's result`);
    L.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((q) => q.name.split(" ")[0]).join(", ")}` : `VERDICT ${verdictOf(r)}`);
    return L;
}
