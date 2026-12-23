// WebGLEngine/tools/ship/subGoalRuleStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 44" in brain/SUB_FIELD_NAV_WIP.md, the floor brain/subRoughFloor.mjs, the flight brain/subTerrain3dNav.mjs)
//   node tools/ship/subGoalRuleStudy.mjs --set dev|held44 [--seeds N] [--write]     (held44 is READ ONCE; --write puts every flight in brain/subGoalRuleHeld44.jsonl)
// A goal closer to the floor than the pilot will go: FOLLOW-UP 34's floor arm against the same arm that holds 3 m instead of 10 m above the floor once it is within 40 m of the goal.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "../../brain/subRoughFloor.mjs";
import * as T from "../../brain/subTerrain3dNav.mjs";
import * as P from "./subTerrainStudy.mjs";
import { endGaps, endsClear } from "./subRoughFloorStudy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subGoalRuleHeld44.jsonl", GOAL_RULE = Object.freeze({ within: 40, altitude: 3 }), OLD = "any+floor", NEW = "any+floor+goal", ARMS = Object.freeze([OLD, NEW]);
export const BARS = Object.freeze({ gain: 8, ground: 2, noiseReach: 3, noiseGround: 2, p: 0.05, r1: 8, r2: 3, r4: 48, r5: 1 });
/** The first `n` seeds from `from` up whose start and goal are both at least 3 m above the floor. */
export function clearSeeds(from, n) { const out = []; for (let s = from; out.length < n; s++) if (endsClear(s)) out.push(s); return Object.freeze(out); }
export const SETS = Object.freeze({ dev: Object.freeze(R.SETS.dev.filter(endsClear)), held44: clearSeeds(44001, 60) });

export function fly(pilot, seed, arm, condition, o = {}) {
    if (!ARMS.includes(arm)) throw new Error(`subGoalRuleStudy.fly: unknown arm "${arm}" (${ARMS.join(", ")})`);
    return { ...R.flyRough(pilot, seed, OLD, condition, { ...o, goalRule: arm === NEW ? GOAL_RULE : null }), arm, goalGap: endGaps(seed).goal };
}
/** Seed by seed, then condition, then arm. */
export function evaluate(pilot, seeds) { const out = []; for (const seed of seeds) for (const c of R.CONDITIONS) for (const arm of ARMS) out.push(fly(pilot, seed, arm, c)); return out; }

export function cell(runs) {
    const count = (s) => runs.filter((r) => r.status === s).length, done = runs.filter((r) => r.reached), known = ["reached", "grounded", "collided", "left", "timeout"];
    return { n: runs.length, reached: done.length, grounded: count("grounded"), collided: count("collided"), left: count("left"), timeout: count("timeout"), other: runs.filter((r) => !known.includes(r.status)).length, time: P.median(done.map((r) => r.t)), minFloor: P.median(runs.map((r) => r.minFloor)) };
}
/** The exact two-sided sign test on the seeds where only one arm arrives. */
export function signTest(a, b) { const n = a + b, k = Math.min(a, b); if (!n) return 1; let c = 1, s = 0; for (let i = 0; i <= k; i++) { s += c; c = c * (n - i) / (i + 1); } return Math.min(1, 2 * s / 2 ** n); }
export function judge(flights) {
    const at = (c, arm) => flights.filter((r) => r.condition === c && r.arm === arm), out = {};
    for (const c of R.CONDITIONS) { const o = at(c, OLD), w = Object.fromEntries(at(c, NEW).map((r) => [r.seed, r])); out[c] = { old: cell(o), new: cell(at(c, NEW)), gained: o.filter((r) => !r.reached && w[r.seed]?.reached).map((r) => r.seed), lost: o.filter((r) => r.reached && !w[r.seed]?.reached).map((r) => r.seed) }; }
    const e = out.exact, n = out.noisy.new;
    out.p = signTest(e.gained.length, e.lost.length);
    out.helps = e.new.reached >= e.old.reached + BARS.gain && e.new.grounded <= e.old.grounded + BARS.ground;
    out.paired = e.gained.length > e.lost.length && out.p <= BARS.p;
    out.robust = n.reached >= e.new.reached - BARS.noiseReach && n.grounded <= e.new.grounded + BARS.noiseGround;
    return out;
}
export function expectations(j) {
    const { old: o, new: w, lost } = j.exact;
    return [["R1 any+floor times out in at least 8", 75, o.timeout >= BARS.r1], ["R2 the new arm times out in at most 3", 65, w.timeout <= BARS.r2], ["R3 RULE HELPS", 60, j.helps], ["R4 the new arm reaches at least 48", 60, w.reached >= BARS.r4], ["R5 at most 1 seed lost", 75, lost.length <= BARS.r5], ["R6 NOISE-ROBUST", 80, j.robust]];
}
const row = (name, x) => `  ${name.padEnd(15)} reached ${String(x.reached).padStart(2)}/${x.n}  grounded ${x.grounded}  collided ${x.collided}  left ${x.left}  timeout ${x.timeout}  other ${x.other}  median time ${Number.isFinite(x.time) ? x.time.toFixed(1) : "n/a"} s  median least floor gap ${x.minFloor.toFixed(2)} m`;
export function lines(flights) {
    const j = judge(flights), L = [], bands = [["goal 3 to 6 m above the floor", 3, 6], ["6 to 10 m", 6, 10], ["10 m or more", 10, Infinity]];
    for (const c of R.CONDITIONS) L.push(`${c.toUpperCase()}`, row(OLD, j[c].old), row(NEW, j[c].new), `  arrivals only the new arm has: ${j[c].gained.length}; only the old arm has: ${j[c].lost.length}${j[c].lost.length ? ` (seeds ${j[c].lost.join(", ")})` : ""}`);
    for (const [name, lo, hi] of bands) { const g = (arm) => flights.filter((r) => r.condition === "exact" && r.arm === arm && r.goalGap >= lo && r.goalGap < hi); L.push(`  ${name}: ${OLD} ${g(OLD).filter((r) => r.reached).length}/${g(OLD).length}, ${NEW} ${g(NEW).filter((r) => r.reached).length}/${g(NEW).length}`); }
    L.push(`RULE HELPS: ${j.helps ? "YES" : "NO"}; PAIRED: ${j.paired ? "YES" : "NO"} (p = ${j.p.toPrecision(2)}); NOISE-ROBUST: ${j.robust ? "YES" : "NO"}`);
    return { j, L };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || fs.existsSync, o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!Object.hasOwn(SETS, o.set ?? "")) { err(`subGoalRuleStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subGoalRuleStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subGoalRuleStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && (o.set !== "held44" || o.seeds !== null)) { err("subGoalRuleStudy: --write goes with the whole of --set held44 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subGoalRuleStudy: ${OUT} is there already: the set is flown once`); return 2; }
    const seeds = o.seeds ? SETS[o.set].slice(0, o.seeds) : SETS[o.set], flights = (io.flights || ((s) => evaluate(P.pilot, s)))(seeds), real = o.set === "held44" && !o.seeds;
    if (o.write) { writeFile(path.join(ENG, OUT), flights.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${flights.length} flights to ${OUT}; not read here: run it again without --write`); return 0; }
    out(`${o.set.toUpperCase()}: ${seeds.length} seeds, ${ARMS.join(" and ")}, both conditions (${real ? "the registered read" : "a sanity run of the code, not a result"})`);
    const bad = flights.filter((r) => !Number.isFinite(r.path)); if (bad.length) out(`CHECK FAILED -- NOT WEIGHED: ${bad.length} paths are not finite`);
    const { j, L } = lines(flights); for (const l of L) out(l);
    if (real) for (const [l, p, held] of expectations(j)) out(`  ${held ? "HELD  " : "MISSED"} ${l} (forecast ${p} percent)`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
