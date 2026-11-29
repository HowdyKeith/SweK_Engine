// WebGLEngine/tools/ship/subDepthReconcileStudy.mjs -- FOLLOW-UP 16 of brain/SUB_FIELD_NAV_WIP.md (registered first): the two depth series, reconciled. The gate is subDepthReconcileStudy-selfcheck.mjs; the command
// is subDepthReconcileCmd.mjs (export-free).
//
// Q1: series B's `any+3d` (brain/subTerrain3dNav.mjs flyTerrain, its own loop) flown on MAIN's world (brain/subNav3d.mjs scenario3d: keel wall, ridge, both), given main's scenario and a floor function (a ridge's
//     crest inside its x-range, 1000 m elsewhere), against main's `any+vertical` (subNav3d.fly3d) on the same scenarios.
// Q2: main's `any+vertical` (subNavPlus.flyPlus with subNav3d's depth schedule; no walls, so the waypoint's depth) flown on SERIES B's world (hard-islands over terrainFor(seed); the seabed as groundAt), against
//     series B's `any+3d` there.
"use strict";

import * as M from "../../brain/subNav3d.mjs";
import * as T from "../../brain/subTerrain3dNav.mjs";
import * as H from "../../brain/subHardNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import * as P from "../../brain/subNavPlus.mjs";
import { pilot as PILOT } from "./subNavPlusStudy.mjs";

export const HELD16A = Object.freeze(N.range(16001, 16040)), HELD16B = Object.freeze(N.range(16101, 16160));
export const DEV16A = Object.freeze(N.range(16201, 16212)), DEV16B = Object.freeze(N.range(16301, 16330));
export const BAR = 32, GAIN_MAX = 4, RATIO = 1.02, DEEP = 1000, SPACING_MIN = 130;

/** Main's world as a floor: a ridge's crest inside its x-range (any y), DEEP elsewhere. */
export const mainFloor = (sc) => (x) => { for (const w of sc.walls) if (w.type === "ridge" && x >= w.x0 && x <= w.x1) return w.crest; return DEEP; };
/** Series B's world as main's scenario: the hard-islands scenario with no walls. */
export const bScenario = (seed) => Object.freeze({ ...H.hardScenario(seed, T.KIND), walls: Object.freeze([]) });

const rec = (side, world, r, extra = {}) => ({ side, world, kind: r.kind, seed: r.seed, status: r.status, reached: !!r.reached, path: r.path, t: r.t, ...extra });
/** Q1's two flights on one of main's scenarios: main's `any+vertical` and series B's `any+3d` (its own loop, main's scenario and floor). */
export function flyMainWorld(sc, pilot = PILOT) {
    const a = M.fly3d(pilot, sc, "any+vertical"), b = T.flyTerrain(pilot, sc.seed, "any+3d", { scenario: sc, terrain: mainFloor(sc) });
    return [rec("main", "main", a, { chord: a.chord }), rec("B", "main", b, { dives: b.dives, grounded: b.grounded, passable: b.passable, minFloor: b.minFloor, chord: b.chord })];
}
/** Q2's two flights on one of series B's seeds: series B's `any+3d` and main's `any+vertical` (flyPlus, the plan at the minimum depth, series B's seabed as groundAt). */
export function flyBWorld(seed, pilot = PILOT, { terrain: given = null } = {}) {   // `terrain` (a floor function) only for the gate: the round flies terrainFor(seed)
    const sc = bScenario(seed), terrain = given || T.terrainFor(seed);
    const b = T.flyTerrain(pilot, seed, "any+3d", given ? { terrain: given } : {}), groundAt = (x, y, depth) => depth + H.VRADIUS >= T.floorOf(terrain, x, y);
    const a = P.flyPlus(pilot, { ...sc, minDepth: M.planDepth(sc) }, "any", { groundAt, depthOf: M.depthSchedule(sc) });
    return [rec("B", "B", b, { dives: b.dives, grounded: b.grounded, passable: b.passable }), rec("main", "B", { ...a, kind: T.KIND, seed })];
}
export const scenariosA = (seeds) => seeds.flatMap((seed) => M.KINDS3D.map((kind) => M.scenario3d(seed, kind)));

/** Q1 per kind: { mainReached, bReached, mainOnly, bOnly, n, verdict: MATCHES | FALLS SHORT }, and the reading. */
export function readQ1(rows) {
    const per = {};
    for (const kind of M.KINDS3D) {
        const m = rows.filter((r) => r.world === "main" && r.kind === kind && r.side === "main"), b = rows.filter((r) => r.world === "main" && r.kind === kind && r.side === "B");
        const byB = new Map(b.map((r) => [r.seed, r])); let mainOnly = 0, bOnly = 0;
        for (const r of m) { const q = byB.get(r.seed); if (!q) continue; if (r.reached && !q.reached) mainOnly++; if (q.reached && !r.reached) bOnly++; }
        const bReached = b.filter((r) => r.reached).length;
        per[kind] = { n: b.length, mainReached: m.filter((r) => r.reached).length, bReached, mainOnly, bOnly, bGrounded: b.filter((r) => r.status === "grounded").length, verdict: bReached >= BAR && mainOnly - bOnly <= GAIN_MAX ? "MATCHES" : "FALLS SHORT" };
    }
    const k = Object.values(per).filter((x) => x.verdict === "MATCHES").length;
    return { per, reading: k === M.KINDS3D.length ? "SERIES B'S ARM CROSSES MAIN'S WALLS" : k > 0 ? "SERIES B'S ARM CROSSES MAIN'S WALLS IN PART" : "SERIES B'S ARM DOES NOT CROSS MAIN'S WALLS" };
}
/** Q2: over the seeds both arms reach, summed path of main's arm / summed path of series B's: { n, ratio, mainReached, bReached, reading }. */
export function readQ2(rows) {
    const b = rows.filter((r) => r.world === "B" && r.side === "B"), m = new Map(rows.filter((r) => r.world === "B" && r.side === "main").map((r) => [r.seed, r]));
    let sm = 0, sb = 0, n = 0;
    for (const r of b) { const q = m.get(r.seed); if (q && q.reached && r.reached) { sm += q.path; sb += r.path; n++; } }
    const ratio = n ? sm / sb : null;
    return { n, ratio, mainReached: [...m.values()].filter((r) => r.reached).length, bReached: b.filter((r) => r.reached).length, reading: ratio === null ? "NOT WEIGHED" : ratio >= RATIO ? "MAIN'S SCHEDULE MISSES SERIES B'S SHORTCUT" : "MAIN'S SCHEDULE TAKES SERIES B'S SHORTCUT" };
}
/** The registered checks: main's walls inside the region, 130 m between the walls of `both`, every window feasible; every series-B scenario with a berg passable under; every path finite. { ok, failures }. */
export function checksOf(scA, seedsB, rows) {
    const failures = [];
    for (const sc of scA) {
        for (const w of sc.walls) { if (!(w.x0 > N.REGION.x0 && w.x1 < N.REGION.x1)) failures.push(`${sc.kind} ${sc.seed}: a wall outside the region`); const win = M.windowOf(w); if (!(win.lo <= win.hi)) failures.push(`${sc.kind} ${sc.seed}: an empty window`); }
        if (sc.kind === "both") { const k = sc.walls.find((w) => w.type === "keel"), r = sc.walls.find((w) => w.type === "ridge"); if (!(r.x0 - k.x1 >= SPACING_MIN)) failures.push(`both ${sc.seed}: walls ${(r.x0 - k.x1).toFixed(0)} m apart`); }
    }
    for (const seed of seedsB) { const sc = H.hardScenario(seed, T.KIND), terr = T.terrainFor(seed); if (!sc.obstacles.some((o) => T.passableUnder(terr, o))) failures.push(`B ${seed}: no berg passable under`); }
    for (const r of rows) if (!Number.isFinite(r.path)) failures.push(`${r.side} on ${r.world} ${r.kind} ${r.seed}: path not finite`);
    return { ok: failures.length === 0, failures };
}
export function reportLines() {
    return ["[subDepthReconcileStudy] FOLLOW-UP 16 of brain/SUB_FIELD_NAV_WIP.md: the two depth series reconciled -- series B's dive-under arm on main's walls (Q1), main's depth schedule on series B's seabed (Q2)",
        `  HELD16A ${HELD16A[0]}-${HELD16A.at(-1)} x ${M.KINDS3D.length} kinds; HELD16B ${HELD16B[0]}-${HELD16B.at(-1)}; DEV ${DEV16A[0]}-${DEV16A.at(-1)} and ${DEV16B[0]}-${DEV16B.at(-1)}`];
}
