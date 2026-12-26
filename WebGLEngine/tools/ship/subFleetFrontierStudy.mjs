// WebGLEngine/tools/ship/subFleetFrontierStudyStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 41" in brain/SUB_FIELD_NAV_WIP.md, the gate brain/subFleetFrontier-selfcheck.mjs)
//   node tools/ship/subFleetFrontierStudyStudy.mjs --set dev|held41 [--seeds N] [--seconds S (dev only)] [--write]   (held41: seeds 41001 to 41030, READ ONCE; --write puts every run in brain/subFleetHeld41.jsonl and refuses a second write)
// Flies N = 4 and 8 couriers under `any+predict`, `fleet-keel-h3`, `fleet-keel-h5`, `fleet-keel-h10f0`, `fleet-keel-h5f0` (designated) and `fleet-keel-h3f0` and reads the registered verdict, BOTH and V1 to V8.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/subFleetNav.mjs";
import * as S12 from "./subFleetStudy.mjs";
import * as N from "../../brain/subFieldNav.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subFleetHeld41.jsonl", ARMS = Object.freeze([F.REFERENCE, F.KEEL_H3, F.KEEL_H5, F.KEEL_H10F0, F.KEEL_H5F0, F.KEEL_H3F0]), DESIGNATED = F.KEEL_H5F0, H3 = F.KEEL_H3, H5 = F.KEEL_H5, H10F0 = F.KEEL_H10F0, H3F0 = F.KEEL_H3F0;
export const HELD41 = Object.freeze(N.range(41001, 41030)), SETS = Object.freeze({ dev: F.SETS.dev, held41: HELD41 });
export const THRESH = Object.freeze({ contactFraction: 0.5, arrivalFraction: 0.9 });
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
/** The five keel arms BOTH reads. */
export const KEEL_ARMS = Object.freeze([H3, H5, H10F0, DESIGNATED, H3F0]);
/** The share of the reference's arrivals an arm reaches, pooled; NaN with no reference. */
const reach = (cells, arm) => { const r = pooled(cells, F.REFERENCE, "arrivals"); return r > 0 ? pooled(cells, arm, "arrivals") / r : NaN; };
/** BOTH: the keel arms (in KEEL_ARMS order) that hold GAIN and KEEPS MOVING together against the reference, pooled; a missing arm or reference holds nothing. */
export function both(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, ref = F.REFERENCE;
    if (!has(cells, ref)) return [];
    return KEEL_ARMS.filter((a) => has(cells, a) && P(a, "subContacts") <= T.contactFraction * P(ref, "subContacts") && P(ref, "arrivals") > 0 && P(a, "arrivals") >= T.arrivalFraction * P(ref, "arrivals"));
}
/** The verdict (GAIN and KEEPS MOVING of the designated arm against the reference, pooled), BOTH and V1 to V8 (a missing cell is a miss). */
export function judge(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, ref = F.REFERENCE, d = DESIGNATED, has2 = has(cells, ref) && has(cells, d);
    const gain = has2 && P(d, "subContacts") <= T.contactFraction * P(ref, "subContacts"), moves = has2 && P(ref, "arrivals") > 0 && P(d, "arrivals") >= T.arrivalFraction * P(ref, "arrivals");
    const gainOf = (a) => has(cells, ref) && has(cells, a) && P(a, "subContacts") <= T.contactFraction * P(ref, "subContacts"), r5 = reach(cells, H5), bo = both(cells);
    return { gain, moves, both: bo, verdict: gain && moves ? "SUPPORTED" : gain || moves ? "PARTLY SUPPORTED" : "NOT SUPPORTED", v1: gain, v2: moves, v3: bo.length > 0, v4: gainOf(H5), v5: has(cells, H5) && r5 >= 0.845 && r5 <= 0.905,
        v6: has(cells, d) && has(cells, H5) && P(d, "subContacts") <= P(H5, "subContacts"), v7: has(cells, H3F0) && has(cells, H3) && P(H3F0, "arrivals") >= P(H3, "arrivals"), v8: gainOf(H10F0) };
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
        `BOTH (keel arms holding GAIN and KEEPS MOVING together): ${j.both.length ? j.both.join(", ") : "none"}`, `V1 GAIN: ${yn(j.v1)}`, `V2 KEEPS MOVING: ${yn(j.v2)}`, `V3 BOTH is not empty: ${yn(j.v3)}`, `V4 ${H5} holds GAIN again: ${yn(j.v4)}`, `V5 ${H5}'s arrivals are 0.845 to 0.905 of the reference's: ${yn(j.v5)}`,
        `V6 ${d}'s sub contacts at most ${H5}'s: ${yn(j.v6)}`, `V7 ${H3F0}'s arrivals at least ${H3}'s: ${yn(j.v7)}`, `V8 ${H10F0} holds GAIN again: ${yn(j.v8)}`].join("\n");
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), sets = io.sets || SETS, fly = io.fly || ((seed, n, arm, seconds) => F.flyFleet(S12.pilot, seed, n, arm, { seconds }));
    const o = { set: "dev", seeds: null, write: false, seconds: F.SECONDS_FLEET };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!sets[o.set]) { err(`subFleetFrontierStudyStudy: --set needs one of ${Object.keys(sets).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subFleetFrontierStudyStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--seconds") { const v = Number(argv[++i]); if (!Number.isFinite(v) || v <= 0) { err("subFleetFrontierStudyStudy: --seconds needs a positive number"); return 2; } o.seconds = v; }
        else { err(`subFleetFrontierStudyStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held41") { err("subFleetFrontierStudyStudy: --write goes with --set held41 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subFleetFrontierStudyStudy: --write needs the whole set (no --seeds)"); return 2; }
    if (o.seconds !== F.SECONDS_FLEET && o.set !== "dev") { err("subFleetFrontierStudyStudy: --seconds goes with --set dev only (HELD41 is always 240 s)"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subFleetFrontierStudyStudy: ${OUT} exists: HELD41 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? sets[o.set].slice(0, o.seeds) : sets[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} seas x fleets of ${F.SIZES.join(" and ")} x ${ARMS.length} arms, ${o.seconds} s a run`);
    for (const seed of seeds) for (const n of F.SIZES) for (const arm of ARMS) runs.push(fly(seed, n, arm, o.seconds));
    const cells = summarize(runs); out(""); out(table(cells, `standard 500 x 300 m tank, hold ${F.HOLD_SPEED} m/s, look-aheads 3, 5, 10/0, 5/0 and 3/0 s, ${o.seconds} s`)); out(verdictText(judge(cells)));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} runs to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
