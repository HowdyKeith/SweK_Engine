// WebGLEngine/tools/ship/subFleetShortStudyStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 40" in brain/SUB_FIELD_NAV_WIP.md, the gate brain/subFleetShort-selfcheck.mjs)
//   node tools/ship/subFleetShortStudyStudy.mjs --set dev|held40 [--seeds N] [--seconds S (dev only)] [--write]   (held40: seeds 40001 to 40030, READ ONCE; --write puts every run in brain/subFleetHeld40.jsonl and refuses a second write)
// Flies N = 4 and 8 couriers under `any+predict`, `fleet-keel-h10`, `fleet-keel-h0`, `fleet-keel-h3`, `fleet-keel-h5` (designated) and `fleet-keel-h10f0` and reads the registered verdict and W1 to W8.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/subFleetNav.mjs";
import * as S12 from "./subFleetStudy.mjs";
import * as N from "../../brain/subFieldNav.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subFleetHeld40.jsonl", ARMS = Object.freeze([F.REFERENCE, F.KEEL_H10, F.KEEL_H0, F.KEEL_H3, F.KEEL_H5, F.KEEL_H10F0]), DESIGNATED = F.KEEL_H5, H0 = F.KEEL_H0, H3 = F.KEEL_H3, H10 = F.KEEL_H10, H10F0 = F.KEEL_H10F0;
export const HELD40 = Object.freeze(N.range(40001, 40030)), SETS = Object.freeze({ dev: F.SETS.dev, held40: HELD40 });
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
/** The single look-aheads in seconds, shortest first, with the arm that flies each. */
export const LOOKS = Object.freeze([[0, H0], [3, H3], [5, DESIGNATED], [10, H10]]);
const chain = (vals) => vals.every((v) => Number.isFinite(v)) && vals.every((v, i) => i === 0 || vals[i - 1] >= v);
/** PEAK: the look-ahead of 0, 3, 5 and 10 s with the most pooled arrivals (a tie goes to the longer look-ahead); null if a cell is missing. */
export function peak(cells) {
    if (!LOOKS.every(([, a]) => has(cells, a))) return null;
    let best = null; for (const [sec, a] of LOOKS) { const v = pooled(cells, a, "arrivals"); if (best === null || v >= best[1]) best = [sec, v]; }
    return best[0];
}
/** The verdict (GAIN and KEEPS MOVING of the designated arm against the reference, pooled) and W1 to W8 (a missing cell is a miss). */
export function judge(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, ref = F.REFERENCE, d = DESIGNATED, both = has(cells, ref) && has(cells, d), all = LOOKS.every(([, a]) => has(cells, a));
    const gain = both && P(d, "subContacts") <= T.contactFraction * P(ref, "subContacts"), moves = both && P(ref, "arrivals") > 0 && P(d, "arrivals") >= T.arrivalFraction * P(ref, "arrivals");
    const by = (f) => LOOKS.map(([, a]) => f(a)), pk = peak(cells);
    return { gain, moves, peak: pk, verdict: gain && moves ? "SUPPORTED" : gain || moves ? "PARTLY SUPPORTED" : "NOT SUPPORTED", w1: gain, w2: moves, w3: pk !== null && pk < 10, w4: all && chain(by((a) => P(a, "arrivals"))),
        w5: all && chain(by((a) => P(a, "subContacts"))), w6: all && P(H0, "subContacts") >= 2 * P(H10, "subContacts") - 1e-9, w7: all && has(cells, H10F0) && P(H10F0, "arrivals") >= P(H10, "arrivals"), w8: all && chain(by((a) => -share(cells, a))) };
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
        `PEAK (the look-ahead of 0, 3, 5 and 10 s with the most arrivals): ${j.peak === null ? "n/a" : j.peak + " s"}`, `W1 GAIN: ${yn(j.w1)}`, `W2 KEEPS MOVING: ${yn(j.w2)}`, `W3 PEAK is shorter than 10 s: ${yn(j.w3)}`, `W4 arrivals fall as the look-ahead lengthens (0 >= 3 >= 5 >= 10 s): ${yn(j.w4)}`,
        `W5 sub contacts fall as the look-ahead lengthens: ${yn(j.w5)}`, `W6 ${H0}'s sub contacts at least twice ${H10}'s: ${yn(j.w6)}`, `W7 ${H10F0}'s arrivals at least ${H10}'s: ${yn(j.w7)}`, `W8 the no-route share rises as the look-ahead lengthens: ${yn(j.w8)}`].join("\n");
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), sets = io.sets || SETS, fly = io.fly || ((seed, n, arm, seconds) => F.flyFleet(S12.pilot, seed, n, arm, { seconds }));
    const o = { set: "dev", seeds: null, write: false, seconds: F.SECONDS_FLEET };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!sets[o.set]) { err(`subFleetShortStudyStudy: --set needs one of ${Object.keys(sets).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subFleetShortStudyStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--seconds") { const v = Number(argv[++i]); if (!Number.isFinite(v) || v <= 0) { err("subFleetShortStudyStudy: --seconds needs a positive number"); return 2; } o.seconds = v; }
        else { err(`subFleetShortStudyStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held40") { err("subFleetShortStudyStudy: --write goes with --set held40 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subFleetShortStudyStudy: --write needs the whole set (no --seeds)"); return 2; }
    if (o.seconds !== F.SECONDS_FLEET && o.set !== "dev") { err("subFleetShortStudyStudy: --seconds goes with --set dev only (HELD40 is always 240 s)"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subFleetShortStudyStudy: ${OUT} exists: HELD40 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? sets[o.set].slice(0, o.seeds) : sets[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} seas x fleets of ${F.SIZES.join(" and ")} x ${ARMS.length} arms, ${o.seconds} s a run`);
    for (const seed of seeds) for (const n of F.SIZES) for (const arm of ARMS) runs.push(fly(seed, n, arm, o.seconds));
    const cells = summarize(runs); out(""); out(table(cells, `standard 500 x 300 m tank, hold ${F.HOLD_SPEED} m/s, look-aheads 0, 3, 5 and 10 s, ${o.seconds} s`)); out(verdictText(judge(cells)));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} runs to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
