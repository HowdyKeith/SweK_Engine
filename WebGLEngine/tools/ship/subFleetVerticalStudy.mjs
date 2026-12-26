// WebGLEngine/tools/ship/subFleetVerticalStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 35" in brain/SUB_FIELD_NAV_WIP.md, the gate brain/subFleetVertical-selfcheck.mjs)
//   node tools/ship/subFleetVerticalStudy.mjs --set dev|held35 [--seeds N] [--seconds S (dev only)] [--write]   (held35: seeds 35001 to 35030, READ ONCE; --write puts every run in brain/subFleetHeld35.jsonl)
// Flies N = 4 and 8 couriers in the tank's sea under `any+predict` (reference), `fleet` (FOLLOW-UP 12's control) and `fleet-keel` (designated: the other subs as discs with a keel, a hold at 1 m/s when no route) and reads the registered verdict and V1 to V7.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/subFleetNav.mjs";
import * as S12 from "./subFleetStudy.mjs";
import * as N from "../../brain/subFieldNav.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subFleetHeld35.jsonl", ARMS = Object.freeze([F.REFERENCE, F.DESIGNATED, F.KEEL_FLEET]), CONTROL = F.DESIGNATED, KEEL = F.KEEL_FLEET;
export const HELD35 = Object.freeze(N.range(35001, 35030)), SETS = Object.freeze({ dev: F.SETS.dev, held35: HELD35 });
export const THRESH = Object.freeze({ contactFraction: 0.5, arrivalFraction: 0.9, v4: 1.10, seaFactor: 1.5, noRouteFraction: 0.5, contactVsFleet: 2, medianContacts: 1 });
export const cellKey = S12.cellKey;

/** { "n|arm": { n, arm, runs, subs, subContacts, seaHits, arrivals, travel, plans, noRoutePlans, lost, medianContacts } } for the three arms, the cells flown. */
export function summarize(runs) {
    const cells = {};
    for (const n of F.SIZES) for (const arm of ARMS) {
        const rs = runs.filter((r) => r.n === n && r.arm === arm);
        if (!rs.length) continue;
        const sum = (k) => rs.reduce((m, r) => m + r[k], 0);
        cells[cellKey(n, arm)] = { n, arm, runs: rs.length, subs: sum("subs"), subContacts: sum("subContacts"), seaHits: sum("seaHits"), arrivals: sum("arrivals"), travel: sum("travel"), plans: sum("plans"), noRoutePlans: sum("noRoutePlans"), lost: sum("lost"), medianContacts: S12.median(rs.map((r) => r.subContacts)) };
    }
    return cells;
}
const pooled = (cells, arm, k) => F.SIZES.reduce((m, n) => m + ((cells[cellKey(n, arm)] || {})[k] || 0), 0);
/** The verdict (GAIN and KEEPS MOVING of the keel arm against the reference, sizes pooled) and V1 to V7; a missing cell is a miss, never a throw. */
export function judge(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, rc = P(F.REFERENCE, "subContacts"), kc = P(KEEL, "subContacts"), ra = P(F.REFERENCE, "arrivals"), ka = P(KEEL, "arrivals");
    const has = (a) => F.SIZES.some((n) => !!cells[cellKey(n, a)]), both = has(F.REFERENCE) && has(KEEL);
    const gain = both && kc <= T.contactFraction * rc, moves = both && ra > 0 && ka >= T.arrivalFraction * ra, r8 = cells[cellKey(8, F.REFERENCE)];
    const share = (a) => (P(a, "plans") > 0 ? P(a, "noRoutePlans") / P(a, "plans") : NaN);
    return { gain, moves, verdict: gain && moves ? "SUPPORTED" : gain || moves ? "PARTLY SUPPORTED" : "NOT SUPPORTED", v1: !!r8 && r8.medianContacts >= T.medianContacts, v2: gain, v3: moves,
        v4: has(CONTROL) && has(KEEL) && P(CONTROL, "arrivals") > 0 && ka >= T.v4 * P(CONTROL, "arrivals") - 1e-9, v5: both && P(KEEL, "seaHits") <= T.seaFactor * P(F.REFERENCE, "seaHits"),
        v6: Number.isFinite(share(KEEL)) && Number.isFinite(share(CONTROL)) && share(KEEL) <= T.noRouteFraction * share(CONTROL), v7: has(CONTROL) && has(KEEL) && kc <= T.contactVsFleet * P(CONTROL, "subContacts"), share: { keel: share(KEEL), fleet: share(CONTROL) } };
}
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(cells, title) {
    const L = [title, "fleet arm            | runs subs | sub contacts median/run | sea hits | arrivals | travel (km) | plans no-route | lost"];
    for (const n of F.SIZES) for (const arm of ARMS) { const x = cells[cellKey(n, arm)]; if (!x) continue; L.push(`${String(n).padStart(2)} ${arm.padEnd(14)} | ${String(x.runs).padStart(4)} ${String(x.subs).padStart(4)} | ${String(x.subContacts).padStart(12)} ${f2s(x.medianContacts).padStart(10)} | ${String(x.seaHits).padStart(8)} | ${String(x.arrivals).padStart(8)} | ${f2s(x.travel / 1000).padStart(11)} | ${x.noRoutePlans} of ${x.plans}${x.plans ? ` (${(100 * x.noRoutePlans / x.plans).toFixed(1)}%)` : ""} | ${x.lost}`); }
    return L.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), T = THRESH;
    return [`${KEEL} against ${F.REFERENCE}, the sizes pooled: sub contacts at most ${T.contactFraction} of the reference's ${yn(j.gain)}; arrivals at least ${T.arrivalFraction} of the reference's ${yn(j.moves)} => ${j.verdict}`,
        `V1 the reference's median N = 8 run has at least ${T.medianContacts} sub contact: ${yn(j.v1)}`, `V2 the sub-contact gain: ${yn(j.v2)}`, `V3 the arrivals are kept: ${yn(j.v3)}`, `V4 ${KEEL}'s arrivals are at least ${T.v4} times ${CONTROL}'s: ${yn(j.v4)}`,
        `V5 ${KEEL}'s contacts with the sea are at most ${T.seaFactor} times the reference's: ${yn(j.v5)}`, `V6 the no-route share of ${KEEL}'s plans (${f2s(100 * j.share.keel)}%) is at most half ${CONTROL}'s (${f2s(100 * j.share.fleet)}%): ${yn(j.v6)}`, `V7 ${KEEL}'s sub contacts are at most ${T.contactVsFleet} times ${CONTROL}'s: ${yn(j.v7)}`].join("\n");
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, sets = io.sets || SETS, fly = io.fly || ((seed, n, arm, seconds) => F.flyFleet(S12.pilot, seed, n, arm, { seconds }));
    const o = { set: "dev", seeds: null, write: false, seconds: F.SECONDS_FLEET };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!sets[o.set]) { err(`subFleetVerticalStudy: --set needs one of ${Object.keys(sets).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subFleetVerticalStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--seconds") { const v = Number(argv[++i]); if (!Number.isFinite(v) || v <= 0) { err("subFleetVerticalStudy: --seconds needs a positive number"); return 2; } o.seconds = v; }
        else { err(`subFleetVerticalStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held35") { err("subFleetVerticalStudy: --write goes with --set held35 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subFleetVerticalStudy: --write needs the whole set (no --seeds)"); return 2; }
    if (o.seconds !== F.SECONDS_FLEET && o.set !== "dev") { err("subFleetVerticalStudy: --seconds goes with --set dev only (HELD35 is always 240 s)"); return 2; }
    const seeds = o.seeds ? sets[o.set].slice(0, o.seeds) : sets[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} seas x fleets of ${F.SIZES.join(" and ")} x ${ARMS.length} arms, ${o.seconds} s a run`);
    for (const seed of seeds) for (const n of F.SIZES) for (const arm of ARMS) runs.push(fly(seed, n, arm, o.seconds));
    const cells = summarize(runs); out(""); out(table(cells, `standard 500 x 300 m tank, a sub contact under ${F.CONTACT_XY} m apart and ${F.CONTACT_Z} m in depth, replan every 3 s, ${o.seconds} s`));
    const j = judge(cells); out(verdictText(j));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} runs to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
