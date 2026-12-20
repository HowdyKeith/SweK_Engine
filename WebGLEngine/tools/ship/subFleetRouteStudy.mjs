// WebGLEngine/tools/ship/subFleetRouteStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 38" in brain/SUB_FIELD_NAV_WIP.md, the gate brain/subFleetRoute-selfcheck.mjs)
//   node tools/ship/subFleetRouteStudy.mjs --set dev|held38 [--seeds N] [--seconds S (dev only)] [--write]   (held38: seeds 38001 to 38030, READ ONCE; --write puts every run in brain/subFleetHeld38.jsonl and refuses a second write)
// Flies N = 4 and 8 couriers under `any+predict`, `fleet-keel`, `fleet-keel-ladder` (designated) and `fleet-keel-h15` and reads the registered verdict and Y1 to Y7.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/subFleetNav.mjs";
import * as S12 from "./subFleetStudy.mjs";
import * as N from "../../brain/subFieldNav.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subFleetHeld38.jsonl", ARMS = Object.freeze([F.REFERENCE, F.KEEL_FLEET, F.KEEL_LADDER, F.KEEL_H15]), DESIGNATED = F.KEEL_LADDER, KEEL = F.KEEL_FLEET, SHORT = F.KEEL_H15;
export const HELD38 = Object.freeze(N.range(38001, 38030)), SETS = Object.freeze({ dev: F.SETS.dev, held38: HELD38 });
export const THRESH = Object.freeze({ contactFraction: 0.5, arrivalFraction: 0.9, noRouteFraction: 0.5, arrivalGain: 1.10, contactPrice: 1.5, seaFactor: 1.10 });
export const cellKey = S12.cellKey;

export function summarize(runs) {
    const cells = {};
    for (const n of F.SIZES) for (const arm of ARMS) {
        const rs = runs.filter((r) => r.n === n && r.arm === arm);
        if (!rs.length) continue;
        const sum = (k) => rs.reduce((m, r) => m + r[k], 0);
        cells[cellKey(n, arm)] = { n, arm, runs: rs.length, subs: sum("subs"), subContacts: sum("subContacts"), seaHits: sum("seaHits"), arrivals: sum("arrivals"), travel: sum("travel"), plans: sum("plans"), noRoutePlans: sum("noRoutePlans"), fallbackPlans: sum("fallbackPlans"), lost: sum("lost"), medianContacts: S12.median(rs.map((r) => r.subContacts)) };
    }
    return cells;
}
const pooled = (cells, arm, k) => F.SIZES.reduce((m, n) => m + ((cells[cellKey(n, arm)] || {})[k] || 0), 0);
const has = (cells, arm) => F.SIZES.some((n) => !!cells[cellKey(n, arm)]);
const share = (cells, arm) => { const p = pooled(cells, arm, "plans"); return p > 0 ? pooled(cells, arm, "noRoutePlans") / p : NaN; };
/** The verdict (GAIN and KEEPS MOVING of the designated arm against the reference, pooled) and Y1 to Y7 (a missing cell is a miss). */
export function judge(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, ref = F.REFERENCE, d = DESIGNATED, both = has(cells, ref) && has(cells, d), three = both && has(cells, KEEL);
    const gain = both && P(d, "subContacts") <= T.contactFraction * P(ref, "subContacts"), moves = both && P(ref, "arrivals") > 0 && P(d, "arrivals") >= T.arrivalFraction * P(ref, "arrivals");
    return { gain, moves, verdict: gain && moves ? "SUPPORTED" : gain || moves ? "PARTLY SUPPORTED" : "NOT SUPPORTED", y1: three && share(cells, d) <= T.noRouteFraction * share(cells, KEEL) + 1e-12, y2: gain, y3: moves,
        y4: three && P(KEEL, "arrivals") > 0 && P(d, "arrivals") >= T.arrivalGain * P(KEEL, "arrivals") - 1e-9, y5: three && P(d, "subContacts") >= T.contactPrice * P(KEEL, "subContacts") - 1e-9,
        y6: three && has(cells, SHORT) && P(SHORT, "arrivals") >= P(KEEL, "arrivals"), y7: three && P(d, "seaHits") <= T.seaFactor * P(KEEL, "seaHits") + 1e-9 };
}
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(cells, title) {
    const L = [title, "fleet arm              | runs subs | sub contacts median/run | sea hits | arrivals | travel (km) | plans no-route, fallback | lost"];
    for (const n of F.SIZES) for (const arm of ARMS) { const x = cells[cellKey(n, arm)]; if (!x) continue; L.push(`${String(n).padStart(2)} ${arm.padEnd(18)} | ${String(x.runs).padStart(4)} ${String(x.subs).padStart(4)} | ${String(x.subContacts).padStart(12)} ${f2s(x.medianContacts).padStart(10)} | ${String(x.seaHits).padStart(8)} | ${String(x.arrivals).padStart(8)} | ${f2s(x.travel / 1000).padStart(11)} | ${x.noRoutePlans} of ${x.plans}, ${x.fallbackPlans} | ${x.lost}`); }
    return L.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), T = THRESH, d = DESIGNATED;
    return [`${d} against ${F.REFERENCE}, the sizes pooled: sub contacts at most ${T.contactFraction} of the reference's ${yn(j.gain)}; arrivals at least ${T.arrivalFraction} of the reference's ${yn(j.moves)} => ${j.verdict}`,
        `Y1 NO-ROUTE CUT (${d}'s no-route share of plans at most ${T.noRouteFraction} of ${KEEL}'s): ${yn(j.y1)}`, `Y2 GAIN: ${yn(j.y2)}`, `Y3 KEEPS MOVING: ${yn(j.y3)}`, `Y4 ${d}'s arrivals at least ${T.arrivalGain} times ${KEEL}'s: ${yn(j.y4)}`,
        `Y5 ${d}'s sub contacts at least ${T.contactPrice} times ${KEEL}'s: ${yn(j.y5)}`, `Y6 ${SHORT}'s arrivals at least ${KEEL}'s: ${yn(j.y6)}`, `Y7 ${d}'s contacts with the sea at most ${T.seaFactor} times ${KEEL}'s: ${yn(j.y7)}`].join("\n");
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), sets = io.sets || SETS, fly = io.fly || ((seed, n, arm, seconds) => F.flyFleet(S12.pilot, seed, n, arm, { seconds }));
    const o = { set: "dev", seeds: null, write: false, seconds: F.SECONDS_FLEET };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!sets[o.set]) { err(`subFleetRouteStudy: --set needs one of ${Object.keys(sets).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subFleetRouteStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--seconds") { const v = Number(argv[++i]); if (!Number.isFinite(v) || v <= 0) { err("subFleetRouteStudy: --seconds needs a positive number"); return 2; } o.seconds = v; }
        else { err(`subFleetRouteStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held38") { err("subFleetRouteStudy: --write goes with --set held38 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subFleetRouteStudy: --write needs the whole set (no --seeds)"); return 2; }
    if (o.seconds !== F.SECONDS_FLEET && o.set !== "dev") { err("subFleetRouteStudy: --seconds goes with --set dev only (HELD38 is always 240 s)"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subFleetRouteStudy: ${OUT} exists: HELD38 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? sets[o.set].slice(0, o.seeds) : sets[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} seas x fleets of ${F.SIZES.join(" and ")} x ${ARMS.length} arms, ${o.seconds} s a run`);
    for (const seed of seeds) for (const n of F.SIZES) for (const arm of ARMS) runs.push(fly(seed, n, arm, o.seconds));
    const cells = summarize(runs); out(""); out(table(cells, `standard 500 x 300 m tank, hold ${F.HOLD_SPEED} m/s, look-aheads ${F.LADDER_HORIZONS.join("/")} s and ${F.H15_HORIZONS[0]} s, ${o.seconds} s`)); out(verdictText(judge(cells)));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} runs to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
