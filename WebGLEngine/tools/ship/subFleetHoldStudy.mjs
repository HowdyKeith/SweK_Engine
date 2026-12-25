// WebGLEngine/tools/ship/subFleetHoldStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 37" in brain/SUB_FIELD_NAV_WIP.md, the gate brain/subFleetHold-selfcheck.mjs)
//   node tools/ship/subFleetHoldStudy.mjs --set dev|held37 [--seeds N] [--seconds S (dev only)] [--write]   (held37: seeds 37001 to 37030, READ ONCE; --write puts every run in brain/subFleetHeld37.jsonl and refuses a second write)
// Flies N = 4 and 8 couriers under `any+predict`, `fleet-keel` (hold 1 m/s), `fleet-keel-nohold` (designated) and `fleet-keel-hold2` and reads the registered verdict and X1 to X6.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/subFleetNav.mjs";
import * as S12 from "./subFleetStudy.mjs";
import * as N from "../../brain/subFieldNav.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subFleetHeld37.jsonl", ARMS = Object.freeze([F.REFERENCE, F.KEEL_FLEET, F.KEEL_NOHOLD, F.KEEL_HOLD2]), DESIGNATED = F.KEEL_NOHOLD, HOLD1 = F.KEEL_FLEET, HOLD2 = F.KEEL_HOLD2;
export const HELD37 = Object.freeze(N.range(37001, 37030)), SETS = Object.freeze({ dev: F.SETS.dev, held37: HELD37 });
export const THRESH = Object.freeze({ contactFraction: 0.5, arrivalFraction: 0.9, holdCost: 1.10, seaFactor: 1.10 });
export const cellKey = S12.cellKey;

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
const has = (cells, arm) => F.SIZES.some((n) => !!cells[cellKey(n, arm)]);
/** The verdict (GAIN and KEEPS MOVING of the designated arm against the reference, pooled) and X1 to X6 (a missing cell is a miss). */
export function judge(cells) {
    const P = (a, k) => pooled(cells, a, k), T = THRESH, ref = F.REFERENCE, d = DESIGNATED, both = has(cells, ref) && has(cells, d), three = both && has(cells, HOLD1);
    const gain = both && P(d, "subContacts") <= T.contactFraction * P(ref, "subContacts"), moves = both && P(ref, "arrivals") > 0 && P(d, "arrivals") >= T.arrivalFraction * P(ref, "arrivals");
    const costs = three && P(HOLD1, "arrivals") > 0 && P(d, "arrivals") >= T.holdCost * P(HOLD1, "arrivals") - 1e-9;
    return { gain, moves, verdict: gain && moves ? "SUPPORTED" : gain || moves ? "PARTLY SUPPORTED" : "NOT SUPPORTED", x1: costs, x2: gain, x3: moves, x4: three && has(cells, HOLD2) && P(HOLD2, "arrivals") >= P(HOLD1, "arrivals") && P(HOLD2, "arrivals") <= P(d, "arrivals"),
        x5: three && P(d, "seaHits") >= T.seaFactor * P(HOLD1, "seaHits") - 1e-9, x6: three && P(d, "travel") >= P(HOLD1, "travel") };
}
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(cells, title) {
    const L = [title, "fleet arm              | runs subs | sub contacts median/run | sea hits | arrivals | travel (km) | plans no-route | lost"];
    for (const n of F.SIZES) for (const arm of ARMS) { const x = cells[cellKey(n, arm)]; if (!x) continue; L.push(`${String(n).padStart(2)} ${arm.padEnd(18)} | ${String(x.runs).padStart(4)} ${String(x.subs).padStart(4)} | ${String(x.subContacts).padStart(12)} ${f2s(x.medianContacts).padStart(10)} | ${String(x.seaHits).padStart(8)} | ${String(x.arrivals).padStart(8)} | ${f2s(x.travel / 1000).padStart(11)} | ${x.noRoutePlans} of ${x.plans} | ${x.lost}`); }
    return L.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), T = THRESH, d = DESIGNATED;
    return [`${d} against ${F.REFERENCE}, the sizes pooled: sub contacts at most ${T.contactFraction} of the reference's ${yn(j.gain)}; arrivals at least ${T.arrivalFraction} of the reference's ${yn(j.moves)} => ${j.verdict}`,
        `X1 THE HOLD COSTS ARRIVALS (${d}'s arrivals at least ${T.holdCost} times ${HOLD1}'s): ${yn(j.x1)}`, `X2 GAIN: ${yn(j.x2)}`, `X3 KEEPS MOVING: ${yn(j.x3)}`, `X4 ${HOLD2}'s arrivals between ${HOLD1}'s and ${d}'s: ${yn(j.x4)}`, `X5 ${d}'s contacts with the sea at least ${T.seaFactor} times ${HOLD1}'s: ${yn(j.x5)}`, `X6 ${d} travels at least as far as ${HOLD1}: ${yn(j.x6)}`].join("\n");
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), sets = io.sets || SETS, fly = io.fly || ((seed, n, arm, seconds) => F.flyFleet(S12.pilot, seed, n, arm, { seconds }));
    const o = { set: "dev", seeds: null, write: false, seconds: F.SECONDS_FLEET };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!sets[o.set]) { err(`subFleetHoldStudy: --set needs one of ${Object.keys(sets).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subFleetHoldStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--seconds") { const v = Number(argv[++i]); if (!Number.isFinite(v) || v <= 0) { err("subFleetHoldStudy: --seconds needs a positive number"); return 2; } o.seconds = v; }
        else { err(`subFleetHoldStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held37") { err("subFleetHoldStudy: --write goes with --set held37 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subFleetHoldStudy: --write needs the whole set (no --seeds)"); return 2; }
    if (o.seconds !== F.SECONDS_FLEET && o.set !== "dev") { err("subFleetHoldStudy: --seconds goes with --set dev only (HELD37 is always 240 s)"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subFleetHoldStudy: ${OUT} exists: HELD37 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? sets[o.set].slice(0, o.seeds) : sets[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} seas x fleets of ${F.SIZES.join(" and ")} x ${ARMS.length} arms, ${o.seconds} s a run`);
    for (const seed of seeds) for (const n of F.SIZES) for (const arm of ARMS) runs.push(fly(seed, n, arm, o.seconds));
    const cells = summarize(runs); out(""); out(table(cells, `standard 500 x 300 m tank, hold speeds ${F.HOLD_SPEED} and ${F.HOLD_FAST} m/s, ${o.seconds} s`)); out(verdictText(judge(cells)));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} runs to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
