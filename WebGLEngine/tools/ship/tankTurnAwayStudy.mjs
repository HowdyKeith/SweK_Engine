// WebGLEngine/tools/ship/tankTurnAwayStudy.mjs -- FOLLOW-UP 19 of brain/SUB_FIELD_NAV_WIP.md (registered first): the aquarium's couriers turn away. The gate is tankTurnAwayStudy-selfcheck.mjs; the command is
// tankTurnAwayCmd.mjs (export-free).
//
// One any+predict courier per tank sea, flown by tools/ship/tankNavRun.mjs flyCourier with the navigator's turnAway OFF (the reference) and ON (designated), paired by sea. The verdict is on CONTACTS, the exact
// one-sided sign test at p at most 0.05 either way (brain/subAvoidNav's studies' test, tools/ship/subPlanEdgeStudy.mjs signP); the guard on ARRIVALS (ON at least 0.9 of OFF); the default moves only on both.
"use strict";
import { flyCourier } from "./tankNavRun.mjs";
import { signP } from "./subPlanEdgeStudy.mjs";

const range = (a, b) => Object.freeze(Array.from({ length: b - a + 1 }, (_, i) => a + i));
export const HELD19 = range(19001, 19060), DEV19 = range(1, 12), ARM = "any+predict", ALPHA = 0.05, GUARD = 0.9, ARMS = Object.freeze(["off", "on"]);
export const WORDS = Object.freeze(["TURN-AWAY CUTS CONTACTS", "TURN-AWAY ADDS CONTACTS", "NO DIFFERENCE SHOWN"]);
export { signP };

/** One flight's record, the fields the study reads. */
export const rec = (r) => ({ arm: r.turnAway ? "on" : "off", seed: r.seed, arrivals: r.arrivals, hits: r.hits, travel: r.travel, lost: r.lost, ticks: r.ticks, fires: r.fires, turns: r.turns, stuck: r.stuck });
/** Fly `seeds`, each sea OFF then ON (or the `arms` given). `fly` is for the gate. */
export function fly(seeds, { arms = ARMS, flyOne = flyCourier } = {}) {
    const rows = [];
    for (const seed of seeds) for (const arm of arms) rows.push(rec(flyOne(seed, ARM, { turnAway: arm === "on" })));
    return rows;
}
const pairs = (rows) => { const off = new Map(rows.filter((r) => r.arm === "off").map((r) => [r.seed, r])), out = []; for (const r of rows) if (r.arm === "on" && off.has(r.seed)) out.push([off.get(r.seed), r]); return out; };
/** The verdict: { n paired, wins (ON fewer contacts), losses (ON more), ties, pA, pB, reading }. */
export function readQ(rows) {
    const ps = pairs(rows); let wins = 0, losses = 0;
    for (const [a, b] of ps) { if (b.hits < a.hits) wins++; else if (b.hits > a.hits) losses++; }
    const pA = signP(wins, losses), pB = signP(losses, wins);
    return { n: ps.length, wins, losses, ties: ps.length - wins - losses, pA, pB, reading: ps.length === 0 ? "NOT WEIGHED" : pA <= ALPHA ? WORDS[0] : pB <= ALPHA ? WORDS[1] : WORDS[2] };
}
/** The guard: ON's arrivals (over the paired seas) at least GUARD times OFF's. */
export function guardOf(rows) {
    const ps = pairs(rows), off = ps.reduce((s, [a]) => s + a.arrivals, 0), on = ps.reduce((s, [, b]) => s + b.arrivals, 0);
    return { off, on, holds: ps.length > 0 && on >= GUARD * off };
}
/** The registered default: ON only if the reading is TURN-AWAY CUTS CONTACTS and the guard holds. */
export const defaultOf = (q, g) => (q.reading === WORDS[0] && g.holds ? "on" : "off");
/** Per arm: { n, arrivals, hits, seasWithContact, seasWithArrival, travel, fires, turns, stuck, lost }. */
export function summarize(rows) {
    const out = {};
    for (const arm of ARMS) {
        const rs = rows.filter((r) => r.arm === arm); if (!rs.length) continue;
        const sum = (k) => rs.reduce((s, r) => s + (r[k] || 0), 0);
        out[arm] = { n: rs.length, arrivals: sum("arrivals"), hits: sum("hits"), seasWithContact: rs.filter((r) => r.hits > 0).length, seasWithArrival: rs.filter((r) => r.arrivals > 0).length, travel: sum("travel"), fires: sum("fires"), turns: sum("turns"), stuck: sum("stuck"), lost: rs.filter((r) => r.lost !== null).length };
    }
    return out;
}
/** The registration's R1 to R4, scored held or missed (moving nothing). */
export function predictions(rows) {
    const q = readQ(rows), g = guardOf(rows), s = summarize(rows), off = s.off || { hits: NaN, lost: NaN }, on = s.on || { hits: NaN, lost: NaN };
    return { r1: q.reading === WORDS[0], r2: g.holds, r3: on.hits <= (2 / 3) * off.hits, r4: off.lost === 0 && on.lost === 0 };
}
/** The registered checks: every arm flown once on every seed, every travel finite. { ok, failures }. */
export function checksOf(rows, seeds, arms = ARMS) {
    const f = [];
    for (const arm of arms) for (const s of seeds) { const k = rows.filter((r) => r.arm === arm && r.seed === s).length; if (k !== 1) f.push(`${arm} on ${s}: flown ${k} times`); }
    for (const r of rows) if (!Number.isFinite(r.travel)) f.push(`${r.arm} ${r.seed}: travel not finite`);
    return { ok: f.length === 0, failures: f.slice(0, 10) };
}
/** The DEV amendment test: degenerate if ON never fires, or ON flies OFF's flight (arrivals, contacts, travel) in every sea. */
export function degenerate(rows) {
    const ps = pairs(rows), fires = ps.reduce((s, [, b]) => s + b.fires, 0), same = ps.every(([a, b]) => a.arrivals === b.arrivals && a.hits === b.hits && a.travel === b.travel);
    return { degenerate: fires === 0 || same, fires, allSame: same };
}
/** Seeds split into `parts` (part k of K takes every K-th seed from k). */
export const partOf = (seeds, k, K) => seeds.filter((_, i) => i % K === k);
export function reportLines() {
    return ["[tankTurnAwayStudy] FOLLOW-UP 19 of brain/SUB_FIELD_NAV_WIP.md: the aquarium's couriers turn away (FOLLOW-UP 13's least-edge rule in the tank navigator)",
        `  HELD19 tank seas ${HELD19[0]}-${HELD19.at(-1)} (${HELD19.length} x off and on); DEV ${DEV19[0]}-${DEV19.at(-1)}; the exact one-sided sign test on contacts at p <= ${ALPHA}; the guard ON arrivals >= ${GUARD} x OFF`];
}
