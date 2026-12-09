// WebGLEngine/tools/ship/headToHead104.mjs -- Round H104 of brain/HEAD_TO_HEAD.md
// ---------------------------------------------------------------------------------------------------------------
// H102'S ADJUDICATOR AT THE FULL 300 STEPS: H102's part I (tools/ship/headToHead102.mjs partOne) unchanged except
// its length, on H101's reference, judged by H102's key (median gap <= 0.01, largest <= 0.1, finite, pins held).
//
// Reads nothing from disk: the command (headToHead104Cmd.mjs) hands in the three sheets' part-one tables.
//   A  the cheapest count accepted over 300 steps on each sheet
//   B  in how many sheets it is the count H102 accepted over 60 steps
// ---------------------------------------------------------------------------------------------------------------

import * as C from "../../physics/learned/nedoClothProposer.mjs";
import * as X96 from "./headToHead96.mjs";
import { cheapestPassing } from "./headToHead102.mjs";

export const STEPS = X96.STEPS, REFERENCE = "h101";
// H102's recorded answers over 60 steps (brain/rig-results/head-to-head102.json; the gate checks the file says so).
export const AT_60 = Object.freeze({ HANG: 10, DRAPE: 10, TWIST: 20 });
const finiteNum = (x) => typeof x === "number" && Number.isFinite(x);

// The first step (1-based) whose gap exceeds the key's largest gap, or null.
export function firstOver(gaps, limit = C.KEY.maxGap) {
    for (let i = 0; i < (gaps || []).length; i++) if (gaps[i] !== null && gaps[i] > limit) return i + 1;
    return null;
}

export const acceptedOf = (p) => cheapestPassing(p.table) ?? "NONE";

export function verdictOf(r) {
    const by = Object.fromEntries((r.sheets || []).map((p) => [p.scene, acceptedOf(p)]));
    const A = `OVER 300 STEPS THE ROUNDHOUSE ACCEPTS: ${X96.SCENES.map((s) => `${s} ${by[s] ?? "?"}`).join(" / ")}`;
    const same = X96.SCENES.filter((s) => by[s] === AT_60[s]).length;
    return `${A}; THE SAME COUNT AS OVER 60 STEPS IN ${same} OF 3`;
}

export function checksOf(r) {
    const sheets = r.sheets || [], w = r.weights || {};
    const row = (p, k) => p && p.table && p.table[k];
    return [
        { name: "1 EVERY COUNT ON EVERY SHEET RAN ITS 300 STEPS OR STOPPED ON A NON-FINITE POSITION",
          ok: sheets.length === 3 && X96.SCENES.every((s) => { const p = sheets.find((x) => x.scene === s); return p && C.CLOTH_ITERS.every((k) => { const t = row(p, k); return t && t.steps === STEPS && (t.ran === STEPS || t.finite === false); }); }) },
        { name: "2 THE REFERENCE IS H101'S, RECORDED ON THE RUN AND ON EVERY ADJUDICATION",
          ok: r.reference === REFERENCE && sheets.every((p) => C.CLOTH_ITERS.every((k) => row(p, k) && row(p, k).reference === REFERENCE)) },
        { name: "3 THE WEIGHTS ARE H97'S FILE (SHA, CHECKPOINT AND COUNT AS ITS MANIFEST)", ok: w.binOk === true && w.checkpointOk === true && w.countOk === true },
        { name: "4 THE KEY AND COUNTS ARE H102'S CONSTANTS (MEDIAN 0.01, LARGEST 0.1; 5, 10, 20)",
          ok: !!r.constants && r.constants.KEY && r.constants.KEY.medianGap === 0.01 && r.constants.KEY.maxGap === 0.1 && JSON.stringify(r.constants.CLOTH_ITERS) === "[5,10,20]" &&
              C.KEY.medianGap === 0.01 && C.KEY.maxGap === 0.1 && JSON.stringify(C.CLOTH_ITERS) === "[5,10,20]" },
    ];
}

export function report(r) {
    const L = [`[h104] reference ${r.reference}; ${r.steps} steps per adjudication; weights ${r.weights && r.weights.sha ? r.weights.sha.slice(0, 12) : "?"}`];
    for (const p of r.sheets || []) for (const k of C.CLOTH_ITERS) {
        const t = p.table[k]; if (!t) continue;
        const f = (x) => (finiteNum(x) ? x.toExponential(2) : "?"), fo = firstOver(t.gaps);
        L.push(`${p.scene} at ${k}: ${t.pass ? "ACCEPTED" : "REFUSED"} -- median ${f(t.median)}, largest ${f(t.max)}, first step over 0.1 ${fo ?? "none"}, ran ${t.ran} of ${t.steps}${t.finite ? "" : ", NOT FINITE"}${t.pins ? "" : ", PINS MOVED"}`);
    }
    const checks = checksOf(r), bad = checks.filter((c) => !c.ok);
    for (const c of checks) L.push(`${c.ok ? "PASS" : "FAIL"}  CHECK ${c.name}`);
    if (r.short) L.push(`SHORT: ${r.steps} steps, a smoke; this is not the round's result`);
    L.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((c) => c.name.split(" ")[0]).join(", ")}` : `VERDICT ${verdictOf(r)}`);
    return L;
}
