// WebGLEngine/tools/ship/subAvoidRouteAudit.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 28 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md; the gate is tools/ship/subAvoidRouteAudit-selfcheck.mjs)
//
// THE ROUTE AUDIT, post hoc and labelled so; it flies NOTHING. Every avoid@2.5 record of HELD22, HELD23, HELD25, HELD26 and HELD27 (300 missions; the missions regenerated from each set's first seed) gets its ROUTE EDGE: the smallest distance from the mission's start and each waypoint to the nearest side of the region (the region is convex, so the straight legs between them are no nearer
// than their ends). A mission is NEAR when its route edge is under NEAR_M (40 m, fixed before anything was measured). THE GATE FOR A STEP 2: the exit rate (status left) among NEAR missions is at least GATE_RATIO (2) times the rate among the others AND at least GATE_N (10) of the exits are in NEAR missions.
//   node tools/ship/subAvoidRouteAudit.mjs
// Nothing is written. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as S27 from "../../brain/subAvoidSteerMissionNav.mjs";
import * as SA from "./subAvoidSteerAudit.mjs";
import { median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const NEAR_M = 40, GATE_RATIO = 2, GATE_N = 10, BAND_M = 20, BANDS = 6, SET_N = 60;
export const FILES = Object.freeze([...SA.FILES, { set: "held27", file: "brain/subAvoidSteerHeld27.jsonl", first: S27.HELD_FIRST }]);
export const DRIFT_SEEDS = Object.freeze([20199, 20202, 20350, 20366, 20392]);

/** The smallest distance from the start and every waypoint of `mission` to a side of `region`. */
export function routeEdge(mission, region = N.REGION) {
    const pts = [mission.scenario.start, ...mission.points];
    return Math.min(...pts.map((p) => Math.min(p.x - region.x0, region.x1 - p.x, p.y - region.y0, region.y1 - p.y)));
}
/** The band of a route edge: 0 for [0, 20), 1 for [20, 40) ... the last band (BANDS - 1) takes everything from (BANDS - 1) * 20 m up; below zero is band 0. */
export const bandOf = (edge) => Math.max(0, Math.min(BANDS - 1, Math.floor(edge / BAND_M)));
/** { near, far (missions), exitsNear, exitsFar, rateNear, rateFar, opens, ratio } from rows { edge, exit }. */
export function tally(rows) {
    const nearRows = rows.filter((r) => r.edge < NEAR_M), farRows = rows.filter((r) => !(r.edge < NEAR_M));
    const exitsNear = nearRows.filter((r) => r.exit).length, exitsFar = farRows.filter((r) => r.exit).length;
    const rateNear = nearRows.length ? exitsNear / nearRows.length : 0, rateFar = farRows.length ? exitsFar / farRows.length : 0;
    return { near: nearRows.length, far: farRows.length, exitsNear, exitsFar, rateNear, rateFar, opens: nearRows.length > 0 && exitsNear >= GATE_N && rateNear >= GATE_RATIO * rateFar };
}
/** The edge bands: [{ lo, missions, exits }] for band 0 to BANDS - 1. */
export function bands(rows) {
    return Array.from({ length: BANDS }, (_, b) => { const rs = rows.filter((r) => bandOf(r.edge) === b); return { lo: b * BAND_M, missions: rs.length, exits: rs.filter((r) => r.exit).length }; });
}
/** Post hoc, NOT the gate: the missions at or below the median route edge against those above it: { split, low: { missions, exits }, high }. */
export function medianSplit(rows) {
    const split = rows.length ? median(rows.map((r) => r.edge)) : NaN, lo = rows.filter((r) => r.edge <= split), hi = rows.filter((r) => r.edge > split);
    return { split, low: { missions: lo.length, exits: lo.filter((r) => r.exit).length }, high: { missions: hi.length, exits: hi.filter((r) => r.exit).length } };
}
const pct = (a, b) => (b > 0 ? (100 * a / b).toFixed(1) : "-");
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), read = io.read || ((p) => fs.readFileSync(path.join(ENG, p), "utf8")), mk = io.missions || E.missions;
    if (argv.length) { err(`subAvoidRouteAudit: takes no arguments (${JSON.stringify(argv[0])})`); return 2; }
    const rows = [], steer = [];
    for (const { set, file, first } of FILES) {
        let text; try { text = read(file); } catch { err(`subAvoidRouteAudit: cannot read ${file}`); return 2; }
        const recs = text.split("\n").filter(Boolean).map((l) => JSON.parse(l)), placed = mk(first, SET_N).placed;
        for (const r of recs) {
            if (r.arm !== A.DESIGNATED && !(set === "held27" && r.arm === S27.DESIGNATED)) continue;
            const m = placed.find((p) => p.seed === r.seed);
            if (!m) { err(`subAvoidRouteAudit: seed ${r.seed} of ${set} is not among the placed missions`); return 2; }
            const row = { set, seed: r.seed, edge: routeEdge(m), exit: r.status === "left" };
            (r.arm === A.DESIGNATED ? rows : steer).push(row);
        }
    }
    const t = tally(rows), exits = rows.filter((r) => r.exit), allNear = rows.filter((r) => r.edge < NEAR_M).length;
    out(`ROUTE AUDIT (post hoc, nothing flown): ${rows.length} missions of avoid@2.5 in HELD22, HELD23, HELD25, HELD26 and HELD27, ${exits.length} exits; NEAR is a route edge under ${NEAR_M} m`);
    out(`  ${"set".padEnd(6)} ${"seed".padStart(6)} ${"edge(m)".padStart(8)} near`);
    for (const r of exits) out(`  ${r.set.padEnd(6)} ${String(r.seed).padStart(6)} ${r.edge.toFixed(1).padStart(8)} ${r.edge < NEAR_M ? "NEAR" : "far"}`);
    out(`NEAR ${t.near} missions with ${t.exitsNear} exits (${pct(t.exitsNear, t.near)} %); far ${t.far} missions with ${t.exitsFar} exits (${pct(t.exitsFar, t.far)} %)`);
    out("route edge by band (m, missions, exits, exit rate):");
    for (const b of bands(rows)) out(`  ${String(b.lo).padStart(3)}${b.lo === (BANDS - 1) * BAND_M ? "+" : " "} ${String(b.missions).padStart(5)} ${String(b.exits).padStart(5)} ${pct(b.exits, b.missions).padStart(6)} %`);
    const ms = medianSplit(rows);
    out(`post hoc, not the gate: route edge at or below its median (${ms.split.toFixed(1)} m): ${ms.low.exits} exits of ${ms.low.missions} (${pct(ms.low.exits, ms.low.missions)} %); above: ${ms.high.exits} of ${ms.high.missions} (${pct(ms.high.exits, ms.high.missions)} %); the smallest route edge of any mission is ${Math.min(...rows.map((r) => r.edge)).toFixed(1)} m and the largest ${Math.max(...rows.map((r) => r.edge)).toFixed(1)} m`);
    const drift = rows.filter((r) => DRIFT_SEEDS.includes(r.seed) && r.exit);
    out(`the ${DRIFT_SEEDS.length} DRIFT exits of FOLLOW-UP 27 (post hoc): route edge ${drift.map((r) => `${r.seed} ${r.edge.toFixed(1)}`).join(", ") || "none found"}`);
    const h27 = rows.filter((r) => r.set === "held27"), a27 = h27.filter((r) => r.exit), sx = steer.filter((r) => r.exit);
    const nearShare = (xs) => (xs.length ? xs.filter((r) => r.edge < NEAR_M).length / xs.length : NaN);
    out(`avoidsteer@2.5 on HELD27 (post hoc): ${sx.length} exits, ${sx.filter((r) => r.edge < NEAR_M).length} in NEAR missions; avoid@2.5 on HELD27: ${a27.length} exits, ${a27.filter((r) => r.edge < NEAR_M).length} in NEAR missions`);
    out(`largest question, the gate (NEAR exit rate at least ${GATE_RATIO} times the rest, and at least ${GATE_N} exits in NEAR): ${t.opens ? "STEP 2 OPENS" : "STEP 2 STAYS CLOSED"}`);
    const e = { A1: t.opens, A2: rows.length === 300 && exits.length === 34, A3: t.exitsNear >= 18, A4: t.near >= 0.2 * rows.length, A5: sx.length > 0 && a27.length > 0 && nearShare(sx) >= nearShare(a27) };
    out(`predictions held: ${Object.entries(e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
