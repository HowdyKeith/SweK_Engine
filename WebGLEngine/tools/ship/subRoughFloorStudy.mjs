// WebGLEngine/tools/ship/subRoughFloorStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 34" in brain/SUB_FIELD_NAV_WIP.md, the library brain/subRoughFloor.mjs, the gate tools/ship/subRoughFloorStudy-selfcheck.mjs)
//   node tools/ship/subRoughFloorStudy.mjs --set dev|held34 [--seeds N] [--write]     (held34: seeds 34001 to 34060, READ ONCE; --write puts every flight in brain/subRoughFloorHeld34.jsonl)
// Flies the three arms over the rough floor under both conditions and prints the checks, a table per condition, the registered verdicts (FLOOR HELPS, the 3D rule, NOISE-ROBUST) and R1 to R8.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "../../brain/subRoughFloor.mjs";
import * as T from "../../brain/subTerrain3dNav.mjs";
import * as H from "../../brain/subHardNav.mjs";
import * as P from "./subTerrainStudy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subRoughFloorHeld34.jsonl";
export const RULE = Object.freeze({ floorGain: 8, floorGroundFrac: 0.5, noiseReach: 3, noiseGround: 2, r1: 15, r2: 3, r3: 45, r7: 10 });

/** The gap (m) between the floor and the depth at the start and the goal of a seed: { start, goal }. */
export function endGaps(seed) { const f = R.floorFn(R.roughParams(seed)), sc = H.hardScenario(seed, T.KIND); return { start: f(sc.start.x, sc.start.y) - sc.start.depth, goal: f(sc.goal.x, sc.goal.y) - sc.goal.depth }; }
/** A seed whose start and goal are both at least CLEAR_M above the floor (the POST HOC subset; not the verdict). */
export const CLEAR_M = 3;
export const endsClear = (seed) => { const g = endGaps(seed); return g.start >= CLEAR_M && g.goal >= CLEAR_M; };
/** The registered checks for seeds and flights: the floor finite at the start, the goal and the crest; the crest as drawn (within 1 m); every path finite; and the DEGENERACY test of the registration: a start or a goal at or under the floor in MOST seeds (more than half) fails. { ok, failures, under (seeds with a start or goal at or under the floor), clear (seeds with both ends CLEAR_M above) }. */
export function checksOf(seeds, flights) {
    const failures = []; let under = 0, clear = 0;
    for (const seed of seeds) {
        const q = R.roughParams(seed), f = R.floorFn(q), c = R.crestAt(q), g = endGaps(seed);
        if (!Number.isFinite(g.start) || !Number.isFinite(g.goal)) failures.push(`${seed}: the floor at the start or the goal is not finite`);
        if (g.start <= 0 || g.goal <= 0) under++;
        if (g.start >= CLEAR_M && g.goal >= CLEAR_M) clear++;
        if (!(Math.abs(c.depth - q.crest) <= 1.0) || !Number.isFinite(f(0, 0))) failures.push(`${seed}: the crest is ${c.depth.toFixed(1)} m, drawn ${q.crest.toFixed(1)}`);
    }
    if (under * 2 > seeds.length) failures.push(`the start or the goal is at or under the floor in ${under} of ${seeds.length} seeds (more than half: the floor is degenerate)`);
    for (const r of flights) if (!Number.isFinite(r.path)) failures.push(`${r.seed} ${r.condition} ${r.arm}: the path is not finite`);
    return { ok: failures.length === 0, failures, under, clear };
}
const of = (flights, c) => flights.filter((r) => r.condition === c);
/** Cells, the paired ratio and the verdicts of both conditions: { exact: { cells, ratio, j3d }, noisy: {...}, floorHelps, noiseRobust, verdict3d }. */
export function judge(flights) {
    const out = {};
    for (const c of R.CONDITIONS) { const fl = of(flights, c), cells = P.summarize(fl), ratio = P.pairedPathRatio(fl, T.DESIGNATED, T.REFERENCE); out[c] = { cells, ratio, j3d: P.judge(cells, ratio) }; }
    const e = out.exact.cells, n = out.noisy.cells, a = e.any, f = e[T.REFERENCE], fn = n[T.REFERENCE];
    out.floorHelps = !!a && !!f && f.reached >= a.reached + RULE.floorGain && f.grounded <= RULE.floorGroundFrac * a.grounded;
    out.noiseRobust = !!f && !!fn && fn.reached >= f.reached - RULE.noiseReach && fn.grounded <= f.grounded + RULE.noiseGround;
    out.verdict3d = out.exact.j3d.verdict;
    return out;
}
/** R1 to R8 scored: [[label, forecast percent, boolean]]. */
export function expectations(j) {
    const e = j.exact.cells, a = e.any || {}, f = e[T.REFERENCE] || {}, d = e[T.DESIGNATED] || {};
    return [["R1 any grounds in at least 15 of 60", 65, a.grounded >= RULE.r1], ["R2 any+floor grounds in at most 3 of 60", 65, f.grounded <= RULE.r2], ["R3 any+floor reaches at least 45 of 60", 55, f.reached >= RULE.r3], ["R4 FLOOR HELPS", 70, j.floorHelps],
        ["R5 SHORTER (paired median path ratio at most 0.97)", 25, j.exact.j3d.shorter], ["R6 SAFE", 60, j.exact.j3d.safe], ["R7 any+3d held down by a keel in at least 10 of 60", 45, d.dived >= RULE.r7], ["R8 NOISE-ROBUST", 70, j.noiseRobust]];
}
export function lines(flights, title) {
    const j = judge(flights), L = [];
    for (const c of R.CONDITIONS) { L.push(P.table(j[c].cells, `${title} ${c.toUpperCase()}`)); L.push(`  paired median path ratio any+3d / any+floor: ${Number.isFinite(j[c].ratio) ? j[c].ratio.toFixed(3) : "n/a"}; the 3D rule reads ${j[c].j3d.verdict}`); }
    L.push(`FLOOR HELPS: ${j.floorHelps ? "YES" : "NO"}; NOISE-ROBUST: ${j.noiseRobust ? "YES" : "NO"}; 3D (exact): ${j.verdict3d}`);
    return { j, L };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, sets = io.sets || R.SETS;
    const o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!sets[o.set]) { err(`subRoughFloorStudy: --set needs one of ${Object.keys(sets).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subRoughFloorStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subRoughFloorStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held34") { err("subRoughFloorStudy: --write goes with --set held34 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subRoughFloorStudy: --write needs the whole set (no --seeds)"); return 2; }
    const seeds = o.seeds ? sets[o.set].slice(0, o.seeds) : sets[o.set], flights = (io.flights || ((s) => R.evaluateRough(P.pilot, s)))(seeds), ck = checksOf(seeds, flights), real = o.set !== "dev";
    out(`${o.set.toUpperCase()}: ${seeds.length} seeds, ${T.TERRAIN_ARMS.join(", ")}, both conditions (${real ? "the registered read" : "a sanity run of the code, not a result"})`);
    if (!ck.ok) for (const f of ck.failures) out(`CHECK FAILED -- the readings below are NOT WEIGHED: ${f}`); else out(`checks: the floor is finite, the crest is as drawn, every path is finite; the start or the goal is at or under the floor in ${ck.under} of ${seeds.length} seeds (the degeneracy bar is more than half); ${ck.clear} seeds have both ends ${CLEAR_M} m clear`);
    const { j, L } = lines(flights, o.set.toUpperCase()); for (const l of L) out(l);
    { const keep = seeds.filter(endsClear), sub = flights.filter((r) => keep.includes(r.seed)); out(`POST HOC (not the verdict): the ${keep.length} seeds with both ends ${CLEAR_M} m clear of the floor`); for (const c of R.CONDITIONS) out(P.table(P.summarize(of(sub, c)), `  ${c}`)); }
    if (real) for (const [l, p, ok2] of expectations(j)) out(`  expectation (about ${p} percent): ${l}: ${ok2 ? "YES" : "NO"}`);
    if (o.write) { writeFile(path.join(ENG, OUT), flights.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${flights.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
