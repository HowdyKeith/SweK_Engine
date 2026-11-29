// WebGLEngine/tools/ship/subFleetReconcileStudy.mjs -- FOLLOW-UP 17 of brain/SUB_FIELD_NAV_WIP.md (registered first): the two fleet series, reconciled. Is main's SHIPPED fleet avoidance (brain/subTankNav.mjs, the
// Sub Aquarium page's navigator, stepped with the other subs and avoidFleet on) series B's registered `fleet` arm (brain/subFleetNav.mjs)? Flown by series B's own harness, subFleetNav.flyFleet, which takes the
// `main-fleet` arm by name. The gate is subFleetReconcileStudy-selfcheck.mjs; the command is subFleetReconcileCmd.mjs (export-free).
"use strict";

import * as F from "../../brain/subFleetNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import { pilot as PILOT } from "./subNavPlusStudy.mjs";

export const HELD17 = Object.freeze(N.range(16401, 16430)), DEV17 = Object.freeze(N.range(16501, 16505));
export const ARMS = Object.freeze(["any+predict", "fleet", F.MAIN_FLEET]), SIZES = F.SIZES, SAME_MIN = 0.9, POOL_TOL = 0.1;

/** One run: series B's record of the arm on the sea and fleet size. */
export const flyOne = (seed, n, arm, pilot = PILOT, o = {}) => F.flyFleet(pilot, seed, n, arm, o);
/** Every run of a set: seed-major, then size, then the three arms. */
export function flySet(seeds, pilot = PILOT) { const out = []; for (const seed of seeds) for (const n of SIZES) for (const arm of ARMS) out.push(flyOne(seed, n, arm, pilot)); return out; }

const key = (r) => `${r.seed}/${r.n}`;
/** The reading: per run main-fleet against fleet (THE SAME RUN iff sub contacts, sea hits and arrivals are equal); pooled contacts and arrivals; the reference reported. */
export function readHeld(rows) {
    const by = (arm) => new Map(rows.filter((r) => r.arm === arm).map((r) => [key(r), r])), m = by(F.MAIN_FLEET), f = by("fleet"), ref = by("any+predict");
    let same = 0, n = 0; const parts = { subContacts: {}, seaHits: {}, arrivals: {} };
    for (const [k, a] of m) { const b = f.get(k); if (!b) continue; n++; let eq = true; for (const x of Object.keys(parts)) if (a[x] !== b[x]) { eq = false; parts[x][a.n] = (parts[x][a.n] || 0) + 1; } if (eq) same++; }
    const pool = (map, x) => [...map.values()].reduce((s, r) => s + r[x], 0);
    const P = { main: { subContacts: pool(m, "subContacts"), arrivals: pool(m, "arrivals"), seaHits: pool(m, "seaHits") }, fleet: { subContacts: pool(f, "subContacts"), arrivals: pool(f, "arrivals"), seaHits: pool(f, "seaHits") },
        reference: { subContacts: pool(ref, "subContacts"), arrivals: pool(ref, "arrivals"), seaHits: pool(ref, "seaHits") } };
    const within = (a, b) => (b === 0 ? a === 0 : Math.abs(a - b) / b <= POOL_TOL);
    const isSame = n > 0 && same / n >= SAME_MIN && within(P.main.subContacts, P.fleet.subContacts) && within(P.main.arrivals, P.fleet.arrivals);
    return { n, same, share: n ? same / n : 0, pooled: P, differsOn: parts, reading: isSame ? "MAIN'S SHIPPED AVOIDANCE IS SERIES B'S FLEET ARM" : "THEY DIFFER" };
}
/** The registered checks: every start drawn; no run loses a vessel in one arm that another arm keeps; the reference has a sub contact somewhere at N = 8. { ok, failures }. */
export function checksOf(rows) {
    const failures = [], runs = new Map();
    for (const r of rows) { if (r.subs !== r.n) failures.push(`${key(r)} ${r.arm}: ${r.subs} of ${r.n} starts drawn`); (runs.get(key(r)) || runs.set(key(r), []).get(key(r))).push(r); }
    for (const [k, rs] of runs) { const lost = rs.map((r) => r.lost > 0); if (lost.some(Boolean) && !lost.every(Boolean)) failures.push(`${k}: a vessel lost in ${rs.filter((r) => r.lost > 0).map((r) => r.arm).join(", ")} only`); }
    if (!rows.some((r) => r.arm === "any+predict" && r.n === 8 && r.subContacts > 0)) failures.push("the reference has no sub contact at N = 8");
    return { ok: failures.length === 0, failures };
}
export function reportLines() {
    return ["[subFleetReconcileStudy] FOLLOW-UP 17 of brain/SUB_FIELD_NAV_WIP.md: is main's shipped fleet avoidance (subTankNav) series B's registered fleet arm (subFleetNav)?",
        `  HELD17 ${HELD17[0]}-${HELD17.at(-1)} at ${SIZES.join(" and ")} subs, three arms; DEV ${DEV17[0]}-${DEV17.at(-1)}`];
}
