// WebGLEngine/tools/ship/subPlanEdgeStudy.mjs -- FOLLOW-UP 18 of brain/SUB_FIELD_NAV_WIP.md (registered first): the plan's own arc kept in the band, and FOLLOW-UP 13 on a fresh set. The gate is
// subPlanEdgeStudy-selfcheck.mjs; the command is subPlanEdgeCmd.mjs (export-free).
//
// Three arms of brain/subAvoidNav.mjs (PLAN_ARMS) flown on hard-traffic. Q1, the replication: least-edge against least. Q2, the change: plan against least-edge. Each on REACHED, paired, the exact one-sided sign test at
// p at most 0.05 either way, the verdict words registered.
"use strict";
import * as A from "../../brain/subAvoidNav.mjs";
import * as H from "../../brain/subHardNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import { pilot as PILOT } from "./subAvoidStudy.mjs";

export const HELD18 = A.HELD18, DEV18 = A.SETS.dev, ARMS = A.PLAN_ARMS, ALPHA = 0.05, KIND = "hard-traffic";
const [LEAST, LEASTEDGE, PLAN] = ARMS;
export const QUESTIONS = Object.freeze({
    q1: Object.freeze({ a: LEASTEDGE, b: LEAST, words: Object.freeze(["LEAST-EDGE BEATS LEAST", "LEAST BEATS LEAST-EDGE", "NO DIFFERENCE SHOWN"]) }),
    q2: Object.freeze({ a: PLAN, b: LEASTEDGE, words: Object.freeze(["PLAN BEATS LEAST-EDGE", "LEAST-EDGE BEATS PLAN", "NO DIFFERENCE SHOWN"]) }),
});

/** The exact one-sided sign test: P(X >= w) for X ~ Binomial(w + l, 1/2); 1 when there are no discordant pairs. */
export function signP(w, l) {
    const n = w + l; if (n === 0) return 1;
    let p = 0, c = 1; for (let k = 0; k <= n; k++) { if (k > 0) c = (c * (n - k + 1)) / k; if (k >= w) p += c; }
    return p / 2 ** n;
}
/** One flight's record, the fields the study reads. */
export const rec = (r) => ({ arm: r.arm, seed: r.seed, status: r.status, hit: r.hit, reached: r.reached, t: r.t, path: r.path, ticks: r.ticks, fires: r.fires, turns: r.turns, stuck: r.stuck, edgeFires: r.edgeFires });
/** Fly `seeds` under `arms` (scenario by scenario, every arm on the same scenario). */
export function fly(seeds, arms = ARMS, pilot = PILOT) {
    const rows = [];
    for (const seed of seeds) { const sc = H.hardScenario(seed, KIND); for (const arm of arms) rows.push(rec(A.flyAvoid(pilot, sc, arm))); }
    return rows;
}
/** A question read on `rows`: { a, b, wins (a reached, b not), losses (the reverse), n paired, pA, pB, reading }. */
export function readQ(rows, q) {
    const by = (arm) => new Map(rows.filter((r) => r.arm === arm).map((r) => [r.seed, r])), A_ = by(q.a), B_ = by(q.b);
    let wins = 0, losses = 0, n = 0;
    for (const [seed, ra] of A_) { const rb = B_.get(seed); if (!rb) continue; n++; if (ra.reached && !rb.reached) wins++; if (rb.reached && !ra.reached) losses++; }
    const pA = signP(wins, losses), pB = signP(losses, wins);
    return { a: q.a, b: q.b, n, wins, losses, pA, pB, reading: n === 0 ? "NOT WEIGHED" : pA <= ALPHA ? q.words[0] : pB <= ALPHA ? q.words[1] : q.words[2] };
}
/** Per arm: { n, reached, left, collided, shipHits, bergHits, timeout, fires, turns, stuck, edgeFires }. */
export function summarize(rows) {
    const out = {};
    for (const arm of ARMS) {
        const rs = rows.filter((r) => r.arm === arm); if (!rs.length) continue;
        const cnt = (f) => rs.filter(f).length, sum = (k) => rs.reduce((s, r) => s + (r[k] || 0), 0);
        out[arm] = { n: rs.length, reached: cnt((r) => r.reached), left: cnt((r) => r.status === "left"), collided: cnt((r) => r.status === "collided"), shipHits: cnt((r) => r.status === "collided" && r.hit === "ship"), bergHits: cnt((r) => r.status === "collided" && r.hit !== "ship"), timeout: cnt((r) => r.status === "timeout"), fires: sum("fires"), turns: sum("turns"), stuck: sum("stuck"), edgeFires: sum("edgeFires") };
    }
    return out;
}
/** Goals inside the band (the registration's DEV report): the seeds whose goal lies within EDGE_EXTRA of the region's side. */
export function goalsInBand(seeds) {
    const R = N.REGION, E = H.EDGE_EXTRA;
    return seeds.filter((s) => { const g = H.hardScenario(s, KIND).goal; return g.x < R.x0 + E || g.x > R.x1 - E || g.y < R.y0 + E || g.y > R.y1 - E; });
}
/** The registered checks: every arm flown once on every seed, every path finite. { ok, failures }. */
export function checksOf(rows, seeds, arms = ARMS) {
    const f = [];
    for (const arm of arms) for (const s of seeds) { const k = rows.filter((r) => r.arm === arm && r.seed === s).length; if (k !== 1) f.push(`${arm} on ${s}: flown ${k} times`); }
    for (const r of rows) if (!Number.isFinite(r.path)) f.push(`${r.arm} ${r.seed}: path not finite`);
    return { ok: f.length === 0, failures: f.slice(0, 10) };
}
/** The DEV amendment test: degenerate if edgeFires is 0, or the plan arm flies exactly as its reference on every seed. */
export function degenerate(rows) {
    const p = rows.filter((r) => r.arm === PLAN), ref = new Map(rows.filter((r) => r.arm === LEASTEDGE).map((r) => [r.seed, r]));
    const edge = p.reduce((s, r) => s + r.edgeFires, 0), same = p.every((r) => { const q = ref.get(r.seed); return q && q.status === r.status && q.ticks === r.ticks && q.path === r.path; });
    return { degenerate: edge === 0 || same, edgeFires: edge, allSame: same };
}
/** Seeds split into `parts` (part k of K takes every K-th seed from k). */
export const partOf = (seeds, k, K) => seeds.filter((_, i) => i % K === k);
export function reportLines() {
    return ["[subPlanEdgeStudy] FOLLOW-UP 18 of brain/SUB_FIELD_NAV_WIP.md: the plan's own arc kept in the band (Q2) and FOLLOW-UP 13 on a fresh set (Q1)",
        `  HELD18 ${HELD18[0]}-${HELD18.at(-1)} (${HELD18.length} x ${ARMS.length} arms); DEV ${DEV18[0]}-${DEV18.at(-1)}; the exact one-sided sign test at p <= ${ALPHA}`];
}
