// WebGLEngine/tools/ship/subLookAheadStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 45" in brain/SUB_FIELD_NAV_WIP.md, the floor brain/subRoughFloor.mjs, the flight brain/subTerrain3dNav.mjs)
//   node tools/ship/subLookAheadStudyCmd.mjs --set dev|held45 [--seeds N] [--write]     (held45 is READ ONCE; --write puts every flight in brain/subLookAheadHeld45.jsonl)
// The floor seen further ahead: FOLLOW-UP 44's arm (the floor read under the hull and 20 m ahead, 3 m kept near the goal) against the same arm reading it every 20 m out to 40, 60 and 80 m.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as R from "../../brain/subRoughFloor.mjs";
import * as P from "./subTerrainStudy.mjs";
import { endGaps } from "./subRoughFloorStudy.mjs";
import { GOAL_RULE, OLD as FLOOR_ARM, SETS as SETS44, clearSeeds, cell, signTest } from "./subGoalRuleStudy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subLookAheadHeld45.jsonl", LOOKS = Object.freeze({ look20: 20, look40: 40, look60: 60, look80: 80 }), ARMS = Object.freeze(Object.keys(LOOKS)), OLD = "look20", DESIGNATED = "look60";
export const BARS = Object.freeze({ gain: 5, groundShare: 0.5, p: 0.05, cheap: 5, noiseReach: 3, noiseGround: 2, l1: 6, l2: 2, l5: 2, l6: 1 });
export const SETS = Object.freeze({ dev: SETS44.dev, held45: clearSeeds(45001, 60) });

export function fly(pilot, seed, arm, condition, o = {}) {
    if (!Object.hasOwn(LOOKS, arm)) throw new Error(`subLookAheadStudy.fly: unknown arm "${arm}" (${ARMS.join(", ")})`);
    return { ...R.flyRough(pilot, seed, FLOOR_ARM, condition, { ...o, goalRule: GOAL_RULE, look: LOOKS[arm] }), arm, goalGap: endGaps(seed).goal };
}
/** Seed by seed, then condition, then arm. */
export function evaluate(pilot, seeds) { const out = []; for (const seed of seeds) for (const c of R.CONDITIONS) for (const arm of ARMS) out.push(fly(pilot, seed, arm, c)); return out; }

/** One arm against look20 over the same flights: who only arrives where, the sign test, the median time added where both arrive. */
export function against(olds, news) {
    const w = new Map(news.map((r) => [r.seed, r])), both = olds.filter((r) => r.reached && w.get(r.seed)?.reached), gained = olds.filter((r) => !r.reached && w.get(r.seed)?.reached).map((r) => r.seed), lost = olds.filter((r) => r.reached && !w.get(r.seed)?.reached).map((r) => r.seed);
    return { gained, lost, p: signTest(gained.length, lost.length), added: both.length ? P.median(both.map((r) => w.get(r.seed).t - r.t)) : NaN };
}
export function judge(flights) {
    const at = (c, arm) => flights.filter((r) => r.condition === c && r.arm === arm), out = {};
    for (const c of R.CONDITIONS) out[c] = Object.fromEntries(ARMS.map((arm) => [arm, { ...cell(at(c, arm)), ...against(at(c, OLD), at(c, arm)) }]));
    const o = out.exact[OLD], d = out.exact[DESIGNATED], n = out.noisy[DESIGNATED];
    out.helps = d.reached >= o.reached + BARS.gain && d.grounded <= o.grounded * BARS.groundShare;
    out.paired = d.gained.length > d.lost.length && d.p <= BARS.p;
    out.cheap = d.added <= BARS.cheap;
    out.robust = n.reached >= d.reached - BARS.noiseReach && n.grounded <= d.grounded + BARS.noiseGround;
    out.chosen = ARMS.reduce((best, arm) => (out.exact[arm].reached > out.exact[best].reached ? arm : best));
    return out;
}
export function expectations(j) {
    const { look20: a, look40: b, look60: c, look80: d } = j.exact;
    return [["L1 look20 grounds at least 6 times", 75, a.grounded >= BARS.l1], ["L2 look60 grounds at most 2 times", 65, c.grounded <= BARS.l2], ["L3 LOOKING HELPS", 60, j.helps], ["L4 look40 lies between look20 and look60 in groundings", 75, b.grounded <= a.grounded && b.grounded >= c.grounded], ["L5 look80 reaches at most 2 more than look60", 80, d.reached <= c.reached + BARS.l5], ["L6 at most 1 seed lost", 70, c.lost.length <= BARS.l6], ["L7 CHEAP", 80, j.cheap], ["L8 NOISE-ROBUST", 85, j.robust]];
}
const row = (name, x) => `  ${name}  reached ${String(x.reached).padStart(2)}/${x.n}  grounded ${x.grounded}  collided ${x.collided}  left ${x.left}  timeout ${x.timeout}  other ${x.other}  gained ${x.gained.length} lost ${x.lost.length}${x.lost.length ? ` (${x.lost.join(", ")})` : ""} p ${x.p.toPrecision(2)}  added ${Number.isFinite(x.added) ? x.added.toFixed(1) : "n/a"} s  median least floor gap ${x.minFloor.toFixed(2)} m`;
export function lines(flights) {
    const j = judge(flights), L = [];
    for (const c of R.CONDITIONS) L.push(c.toUpperCase(), ...ARMS.map((arm) => row(arm, j[c][arm])));
    L.push(`${DESIGNATED} against ${OLD}: LOOKING HELPS: ${j.helps ? "YES" : "NO"}; PAIRED: ${j.paired ? "YES" : "NO"}; CHEAP: ${j.cheap ? "YES" : "NO"}; NOISE-ROBUST: ${j.robust ? "YES" : "NO"}; most arrivals: ${j.chosen}`);
    return { j, L };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || fs.existsSync, o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!Object.hasOwn(SETS, o.set ?? "")) { err(`subLookAheadStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subLookAheadStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subLookAheadStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && (o.set !== "held45" || o.seeds !== null)) { err("subLookAheadStudy: --write goes with the whole of --set held45 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subLookAheadStudy: ${OUT} is there already: the set is flown once`); return 2; }
    const seeds = o.seeds ? SETS[o.set].slice(0, o.seeds) : SETS[o.set], real = o.set === "held45" && !o.seeds, file = path.join(ENG, OUT);
    const flights = (io.flights || ((s) => (real && !o.write && exists(file) ? fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : evaluate(P.pilot, s))))(seeds);
    if (o.write) { writeFile(file, flights.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${flights.length} flights to ${OUT}; not read here: run it again without --write`); return 0; }
    out(`${o.set.toUpperCase()}: ${seeds.length} seeds, ${ARMS.join(", ")}, both conditions (${real ? "the registered read" : "a sanity run of the code, not a result"})`);
    const bad = flights.filter((r) => !Number.isFinite(r.path)); if (bad.length) out(`CHECK FAILED -- NOT WEIGHED: ${bad.length} paths are not finite`);
    const { j, L } = lines(flights); for (const l of L) out(l);
    if (real) for (const [l, p, held] of expectations(j)) out(`  ${held ? "HELD  " : "MISSED"} ${l} (forecast ${p} percent)`);
    return 0;
}
