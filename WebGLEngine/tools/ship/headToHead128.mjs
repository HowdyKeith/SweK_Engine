// WebGLEngine/tools/ship/headToHead128.mjs -- Round H128 of brain/HEAD_TO_HEAD.md (registered 2026-12-15)
// ---------------------------------------------------------------------------------------------------------------
// DOES DRAPE PASS ON THE FULL ENERGY IF NEDO IS FED THE EXACT FRICTION GRADIENT? H104's adjudication (adjudicateOn,
// 300 steps, H101's reference, the full-energy yardstick, H102's key) on DRAPE with NeDO-exact at 5, 10 and 20
// iterations, and NeDO with its own gradient at 20 as a control against H121's recorded DRAPE-20.
//
// Reads nothing from disk: the command (headToHead128Cmd.mjs) hands in the four adjudications and H121's JSON.
//   A  the smallest count NeDO-exact passes DRAPE at, or NONE
//   B  NeDO-exact's largest gap at 5 / 10 / 20 against NeDO's own at 20
// ---------------------------------------------------------------------------------------------------------------

import * as C from "../../physics/learned/nedoClothProposer.mjs";
import { firstOver, REFERENCE, STEPS } from "./headToHead104.mjs";

export { REFERENCE, STEPS };
export const SCENE = "DRAPE", EXACT = Object.freeze([5, 10, 20]), CONTROL = 20, PRE_CONTACT = 10;
export const ARMS = Object.freeze([...EXACT.map((k) => "exact-" + k), "nedo-" + CONTROL]);
export const armOf = (id) => { const [g, k] = id.split("-"); return { gradient: g, iterations: +k }; };
const finiteNum = (x) => typeof x === "number" && Number.isFinite(x);
const fmt = (x) => (finiteNum(x) ? x.toExponential(2) : "?");
const sameArr = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((q, i) => Object.is(q, b[i]));

/** H121's recorded DRAPE-20 row, or null. */
export const h121Row = (h121) => (h121 && h121.table && h121.table[CONTROL]) || null;

export function verdictOf(r) {
    const t = r.table || {};
    const acc = EXACT.find((k) => t["exact-" + k] && t["exact-" + k].pass);
    const A = `DRAPE ON THE FULL ENERGY WITH THE EXACT GRADIENT: ${acc ? "ACCEPTED AT " + acc : "NONE"}`;
    const mx = EXACT.map((k) => (t["exact-" + k] ? t["exact-" + k].max : NaN)), own = t["nedo-" + CONTROL] ? t["nedo-" + CONTROL].max : NaN;
    const B = `NEDO-EXACT'S LARGEST GAP AT ${EXACT.join(" / ")}: ${mx.map(fmt).join(" / ")} (NEDO'S OWN GRADIENT AT ${CONTROL}: ${fmt(own)}), FIRST STEP OVER 0.1: ${EXACT.map((k) => (t["exact-" + k] ? firstOver(t["exact-" + k].gaps) ?? "NONE" : "?")).join(" / ")}`;
    return `${A}; ${B}`;
}

export function checksOf(r, h121) {
    const t = r.table || {}, w = r.weights || {}, c = h121Row(h121), me = t["nedo-" + CONTROL], ex = t["exact-" + CONTROL];
    return [
        { name: "1 EVERY ARM RAN ITS 300 STEPS FINITE WITH ITS PINS HELD", ok: ARMS.every((a) => t[a] && t[a].steps === STEPS && t[a].ran === STEPS && t[a].finite === true && t[a].pins === true) },
        { name: "2 H101'S REFERENCE ON THE RUN AND EVERY ARM, H97'S WEIGHTS, H102'S KEY UNCHANGED",
          ok: r.reference === REFERENCE && ARMS.every((a) => t[a] && t[a].reference === REFERENCE) && w.binOk === true && w.checkpointOk === true && w.countOk === true &&
              !!r.constants && !!r.constants.KEY && r.constants.KEY.medianGap === 0.01 && r.constants.KEY.maxGap === 0.1 && C.KEY.medianGap === 0.01 && C.KEY.maxGap === 0.1 },
        { name: "3 CONTROL: NEDO-20 WITH ITS OWN GRADIENT REPRODUCES H121'S DRAPE-20 GAPS BIT FOR BIT", ok: !!c && !!me && sameArr(me.gaps, c.gaps) },
        { name: "4 BEFORE CONTACT THE GRADIENTS AGREE: NEDO-EXACT-20'S GAPS ON STEPS 0-9 EQUAL THE CONTROL'S BIT FOR BIT",
          ok: !!me && !!ex && Array.isArray(me.gaps) && Array.isArray(ex.gaps) && me.gaps.length >= PRE_CONTACT && sameArr(ex.gaps.slice(0, PRE_CONTACT), me.gaps.slice(0, PRE_CONTACT)) },
    ];
}

/** The first step at which an exact arm's gap differs from the control's (where the two gradients part), or null. */
export function firstDifference(r, k = CONTROL) {
    const a = r.table && r.table["exact-" + k], b = r.table && r.table["nedo-" + CONTROL];
    if (!a || !b || !Array.isArray(a.gaps) || !Array.isArray(b.gaps)) return null;
    const i = a.gaps.findIndex((q, j) => !Object.is(q, b.gaps[j]));
    return i < 0 ? null : i;
}

export function report(r, h121) {
    const t = r.table || {}, c = h121Row(h121);
    const L = [`[h128] ${SCENE}, reference ${r.reference}, full-energy yardstick; ${r.steps} steps per adjudication; arms ${ARMS.join(", ")}`];
    for (const a of ARMS) {
        const x = t[a]; if (!x) { L.push(`${a}: not run`); continue; }
        const over = (x.gaps || []).filter((g) => g !== null && g > C.KEY.maxGap).length;
        L.push(`${a}: ${x.pass ? "ACCEPTED" : "REFUSED"} -- median ${fmt(x.median)}, largest ${fmt(x.max)}, first step over 0.1 ${firstOver(x.gaps) ?? "none"}, steps over 0.1 ${over}, reference converged ${x.refConverged}/${x.ran}, ${x.finite ? "finite" : "NON-FINITE"}, pins ${x.pins ? "held" : "MOVED"}`);
        if (Array.isArray(x.gaps) && x.gaps.length >= 90) L.push(`   gaps at steps 76-90: ${x.gaps.slice(75, 90).map(fmt).join(" ")}`);
    }
    L.push(`the exact and own-gradient arms at ${CONTROL} first differ at step ${firstDifference(r) ?? "none"}`);
    if (c) L.push(`H121's DRAPE-20 (this box): median ${fmt(c.median)}, largest ${fmt(c.max)}`);
    const checks = checksOf(r, h121), bad = checks.filter((q) => !q.ok);
    for (const q of checks) L.push(`${q.ok ? "PASS" : "FAIL"}  CHECK ${q.name}`);
    if (r.short) L.push(`SHORT: ${r.steps} steps, a smoke; this is not the round's result`);
    L.push(bad.length ? `NOT WEIGHED: ${bad.length} check(s) failed -- ${bad.map((q) => q.name.split(" ")[0]).join(", ")}` : `VERDICT ${verdictOf(r)}`);
    return L;
}
