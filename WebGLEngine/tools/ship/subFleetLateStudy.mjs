// WebGLEngine/tools/ship/subFleetLateStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 43" in brain/SUB_FIELD_NAV_WIP.md, the gate brain/subFleetLate-selfcheck.mjs)
//   node tools/ship/subFleetLateStudyCmd.mjs --set dev|held43 [--seeds N] [--seconds S (dev only)] [--write]   (held43: seeds 43001 to 43030, READ ONCE; --write puts every run in brain/subFleetHeld43.jsonl and refuses a second write)
// Flies N = 4 and 8 couriers under `any+predict`, `fleet-keel-h5` (the control) and `fleet-keel-h5w120`, `fleet-keel-h5w150` (designated) and `fleet-keel-h5w180` and reads the registered verdict, BOTH and V1 to V8.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/subFleetNav.mjs";
import * as S12 from "./subFleetStudy.mjs";
import * as N from "../../brain/subFieldNav.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subFleetHeld43.jsonl", ARMS = Object.freeze([F.REFERENCE, F.KEEL_H5, F.KEEL_H5W120, F.KEEL_H5W150, F.KEEL_H5W180]), DESIGNATED = F.KEEL_H5W150, W120 = F.KEEL_H5W120, W180 = F.KEEL_H5W180, H5 = F.KEEL_H5;
export const HELD43 = Object.freeze(N.range(43001, 43030)), SETS = Object.freeze({ dev: F.SETS.dev, held43: HELD43 });
export const THRESH = Object.freeze({ contactFraction: 0.5, arrivalFraction: 0.9 });
export const cellKey = S12.cellKey;

export function summarize(runs) {
    const cells = {};
    for (const n of F.SIZES) for (const arm of ARMS) {
        const rs = runs.filter((r) => r.n === n && r.arm === arm);
        if (!rs.length) continue;
        const sum = (k) => rs.reduce((m, r) => m + (r[k] || 0), 0);
        cells[cellKey(n, arm)] = { n, arm, runs: rs.length, subs: sum("subs"), subContacts: sum("subContacts"), seaHits: sum("seaHits"), arrivals: sum("arrivals"), travel: sum("travel"), plans: sum("plans"), noRoutePlans: sum("noRoutePlans"), fallbackPlans: sum("fallbackPlans"), stalls: sum("stalls"), watchdogGoals: sum("watchdogGoals"), lost: sum("lost"), medianContacts: S12.median(rs.map((r) => r.subContacts)) };
    }
    return cells;
}
const pooled = (cells, arm, k) => F.SIZES.reduce((m, n) => m + ((cells[cellKey(n, arm)] || {})[k] || 0), 0);
const has = (cells, arm) => F.SIZES.some((n) => !!cells[cellKey(n, arm)]);
/** The four keel arms BOTH reads. */
export const KEEL_ARMS = Object.freeze([H5, W120, DESIGNATED, W180]);
/** BOTH: the keel arms (in KEEL_ARMS order) that hold GAIN and KEEPS MOVING together against the reference, pooled; a missing arm or reference holds nothing. */
export function both(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, ref = F.REFERENCE;
    if (!has(cells, ref)) return [];
    return KEEL_ARMS.filter((a) => has(cells, a) && P(a, "subContacts") <= T.contactFraction * P(ref, "subContacts") && P(ref, "arrivals") > 0 && P(a, "arrivals") >= T.arrivalFraction * P(ref, "arrivals"));
}
/** The verdict (GAIN and KEEPS MOVING of the designated arm against the reference, pooled), BOTH and V1 to V8 (a missing cell is a miss). */
export function judge(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, ref = F.REFERENCE, d = DESIGNATED, has2 = has(cells, ref) && has(cells, d);
    const gain = has2 && P(d, "subContacts") <= T.contactFraction * P(ref, "subContacts"), moves = has2 && P(ref, "arrivals") > 0 && P(d, "arrivals") >= T.arrivalFraction * P(ref, "arrivals"), bo = both(cells);
    return { gain, moves, both: bo, verdict: gain && moves ? "SUPPORTED" : gain || moves ? "PARTLY SUPPORTED" : "NOT SUPPORTED", v1: gain, v2: moves,
        v3: has(cells, d) && has(cells, H5) && P(d, "arrivals") >= P(H5, "arrivals"), v4: has(cells, W180) && has(cells, H5) && P(W180, "arrivals") >= P(H5, "arrivals"), v5: has(cells, W120) && has(cells, H5) && P(W120, "arrivals") >= P(H5, "arrivals"),
        v6: has(cells, W120) && has(cells, d) && has(cells, W180) && P(W180, "arrivals") >= P(d, "arrivals") && P(d, "arrivals") >= P(W120, "arrivals"), v7: bo.length > 0, v8: has(cells, d) && has(cells, H5) && P(d, "stalls") < P(H5, "stalls") };
}
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(cells, title) {
    const L = [title, "fleet arm              | runs subs | sub contacts median/run | sea hits | arrivals | travel (km) | stalls | watchdog goals | plans no-route | lost"];
    for (const n of F.SIZES) for (const arm of ARMS) { const x = cells[cellKey(n, arm)]; if (!x) continue; L.push(`${String(n).padStart(2)} ${arm.padEnd(18)} | ${String(x.runs).padStart(4)} ${String(x.subs).padStart(4)} | ${String(x.subContacts).padStart(12)} ${f2s(x.medianContacts).padStart(10)} | ${String(x.seaHits).padStart(8)} | ${String(x.arrivals).padStart(8)} | ${f2s(x.travel / 1000).padStart(11)} | ${String(x.stalls).padStart(6)} | ${String(x.watchdogGoals).padStart(14)} | ${x.noRoutePlans} of ${x.plans} | ${x.lost}`); }
    return L.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), T = THRESH, d = DESIGNATED;
    return [`${d} against ${F.REFERENCE}, the sizes pooled: sub contacts at most ${T.contactFraction} of the reference's ${yn(j.gain)}; arrivals at least ${T.arrivalFraction} of the reference's ${yn(j.moves)} => ${j.verdict}`,
        `BOTH (keel arms holding GAIN and KEEPS MOVING together): ${j.both.length ? j.both.join(", ") : "none"}`, `V1 GAIN: ${yn(j.v1)}`, `V2 KEEPS MOVING: ${yn(j.v2)}`, `V3 ${d}'s arrivals at least ${H5}'s: ${yn(j.v3)}`, `V4 ${W180}'s arrivals at least ${H5}'s: ${yn(j.v4)}`,
        `V5 ${W120}'s arrivals at least ${H5}'s: ${yn(j.v5)}`, `V6 arrivals rise with the bar (${W180} at least ${d} at least ${W120}): ${yn(j.v6)}`, `V7 BOTH is not empty: ${yn(j.v7)}`, `V8 ${d}'s stalls are fewer than ${H5}'s: ${yn(j.v8)}`].join("\n");
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), sets = io.sets || SETS, fly = io.fly || ((seed, n, arm, seconds) => F.flyFleet(S12.pilot, seed, n, arm, { seconds }));
    const o = { set: "dev", seeds: null, write: false, seconds: F.SECONDS_FLEET };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!sets[o.set]) { err(`subFleetLateStudy: --set needs one of ${Object.keys(sets).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subFleetLateStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--seconds") { const v = Number(argv[++i]); if (!Number.isFinite(v) || v <= 0) { err("subFleetLateStudy: --seconds needs a positive number"); return 2; } o.seconds = v; }
        else { err(`subFleetLateStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held43") { err("subFleetLateStudy: --write goes with --set held43 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subFleetLateStudy: --write needs the whole set (no --seeds)"); return 2; }
    if (o.seconds !== F.SECONDS_FLEET && o.set !== "dev") { err("subFleetLateStudy: --seconds goes with --set dev only (HELD43 is always 240 s)"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subFleetLateStudy: ${OUT} exists: HELD43 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? sets[o.set].slice(0, o.seeds) : sets[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} seas x fleets of ${F.SIZES.join(" and ")} x ${ARMS.length} arms, ${o.seconds} s a run`);
    for (const seed of seeds) for (const n of F.SIZES) for (const arm of ARMS) runs.push(fly(seed, n, arm, o.seconds));
    const cells = summarize(runs); out(""); out(table(cells, `standard 500 x 300 m tank, hold ${F.HOLD_SPEED} m/s, look-ahead 5 s, time-only watchdog 120, 150 and 180 s, ${o.seconds} s`)); out(verdictText(judge(cells)));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} runs to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
