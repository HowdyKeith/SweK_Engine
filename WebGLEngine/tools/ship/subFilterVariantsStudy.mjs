// WebGLEngine/tools/ship/subFilterVariantsStudy.mjs -- UNNUMBERED (the registration is "FOLLOW-UP 36" in brain/SUB_FIELD_NAV_WIP.md, the gate brain/subFilterVariants-selfcheck.mjs)
//   node tools/ship/subFilterVariantsStudy.mjs --set dev|held36 [--seeds N] [--write]    (held36: seeds 36001 to 36060, READ ONCE; --write puts every flight in brain/subFilterVariantsHeld36.jsonl and refuses a second write)
// Flies hard-traffic scenarios with reacting ships under 13 arms (the three references; kf at 1.5, 3, 6 m; kf at 3 m with the observation interval 0.25 and 4 s and the process noise x0.3 and x3; the turn-aware imm at 1.5, 3, 6 m) and reads the registered verdict and W1 to W8.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "../../brain/subHardNav.mjs";
import * as R from "../../brain/subReactNav.mjs";
import * as NZ from "../../brain/subNoiseNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import * as S14 from "./subNoiseStudy.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const OUT = "brain/subFilterVariantsHeld36.jsonl", pilot = S14.pilot;
export const ARMS = Object.freeze([NZ.REFERENCE, NZ.NOMINAL, NZ.EXACT, "kf@1.5", "kf@3", "kf@6", "kf@3/o0.25", "kf@3/o4", "kf@3/q0.3", "kf@3/q3", "imm@1.5", "imm@3", "imm@6"]);
export const FILTERS = Object.freeze(["kf@3", "kf@3/o0.25", "kf@3/o4", "kf@3/q0.3", "kf@3/q3", "imm@3"]), DESIGNATED = "imm@3", CONTROL = "kf@3", NOMINAL = NZ.NOMINAL;
export const HELD36 = Object.freeze(N.range(36001, 36060)), SETS = Object.freeze({ dev: NZ.SETS.dev, held36: HELD36 }), CONTROL_SEEDS = S14.CONTROL_SEEDS;
export const THRESH = Object.freeze({ priceSlack: 1, stopGain: 8, turnGain: 3, rate: 3, w3: 2 });

/** { behaviour: { arm: { n, reached, rate, collided, left, timeout, medianTime, velErrMedian } } } for the arms flown. */
export function summarize(runs) {
    const cells = {};
    for (const b of R.BEHAVIOURS) for (const arm of ARMS) {
        const rs = runs.filter((r) => r.behaviour === b && r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.reached), ve = rs.filter((r) => Number.isFinite(r.velErrMedian)).map((r) => r.velErrMedian);
        (cells[b] || (cells[b] = {}))[arm] = { n: rs.length, reached: done.length, rate: done.length / rs.length, collided: count("collided"), left: count("left"), timeout: count("timeout"), medianTime: S14.median(done.map((r) => r.t)), velErrMedian: S14.median(ve) };
    }
    return { cells };
}
const reachedOf = (sum, b, arm) => { const c = (sum.cells[b] || {})[arm]; return c ? c.reached : NaN; };
/** For a filter: { price, stop, turn, worth } by the registered tests (the nominal arm's count in each behaviour). A missing cell is a miss. */
export function worth(sum, arm) {
    const T = THRESH, r = (b, a) => reachedOf(sum, b, a), price = r("react-none", arm) >= r("react-none", NOMINAL) - T.priceSlack, stop = r("react-stop", arm) - r("react-stop", NOMINAL) >= T.stopGain, turn = r("react-turn", arm) - r("react-turn", NOMINAL) >= T.turnGain;
    return { price, stop, turn, worth: price && stop && turn, held: [price, stop, turn].filter(Boolean).length };
}
/** The verdict for the designated arm and W1 to W8. `controls` is the control check (true when it held). */
export function judge(sum, controls) {
    const T = THRESH, d = worth(sum, DESIGNATED), r = (b, a) => reachedOf(sum, b, a), per = Object.fromEntries(FILTERS.map((f) => [f, worth(sum, f)]));
    const verdict = d.worth ? "SUPPORTED" : d.held === 2 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    return { controls: !!controls, d, per, verdict, rate: r("react-none", "kf@3/o0.25") >= r("react-none", CONTROL) + T.rate, w1: r("react-none", "kf@3/o0.25") >= r("react-none", CONTROL) + T.rate, w2: r("react-stop", "kf@3/o4") < r("react-stop", CONTROL), w3: r("react-turn", "kf@3/q3") >= r("react-turn", CONTROL) + T.w3,
        w4: d.turn, w5: d.price, w6: d.stop, w7: verdict === "SUPPORTED", w8: r("react-turn", DESIGNATED) >= r("react-turn", CONTROL) };
}
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(sum, title) {
    const L = [title, "behaviour   arm          | reached | collided left timeout | median time (s) | vel error median (m/s)"];
    for (const b of R.BEHAVIOURS) for (const arm of ARMS) { const x = (sum.cells[b] || {})[arm]; if (!x) continue; L.push(`${b.padEnd(11)} ${arm.padEnd(12)} | ${String(x.reached).padStart(3)}/${x.n} | ${String(x.collided).padStart(8)} ${String(x.left).padStart(4)} ${String(x.timeout).padStart(7)} | ${f2s(x.medianTime).padStart(15)} | ${f2s(x.velErrMedian)}`); }
    return L.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), T = THRESH, L = [`${DESIGNATED}: PRICE (react-none at least the nominal arm's minus ${T.priceSlack}) ${yn(j.d.price)}; STOP GAIN (react-stop at least +${T.stopGain}) ${yn(j.d.stop)}; TURN GAIN (react-turn at least +${T.turnGain}) ${yn(j.d.turn)} => ${j.verdict}`];
    for (const f of FILTERS) L.push(`  ${f.padEnd(11)} price ${yn(j.per[f].price)} stop ${yn(j.per[f].stop)} turn ${yn(j.per[f].turn)} => ${j.per[f].worth ? "WORTH ITS COST" : "not worth its cost"}`);
    L.push(`RATE (kf@3/o0.25 at least +${T.rate} over kf@3 in react-none): ${yn(j.rate)}`, `W1 ${yn(j.w1)}  W2 kf@3/o4 reaches fewer than kf@3 in react-stop: ${yn(j.w2)}  W3 kf@3/q3 at least +${T.w3} over kf@3 in react-turn: ${yn(j.w3)}  W4 imm@3 TURN GAIN: ${yn(j.w4)}  W5 imm@3 PRICE: ${yn(j.w5)}  W6 imm@3 STOP GAIN: ${yn(j.w6)}  W7 SUPPORTED: ${yn(j.w7)}  W8 imm@3 at least kf@3 in react-turn: ${yn(j.w8)}`);
    return L.join("\n");
}
const key = (r) => `${r.status}/${r.ticks}/${Number(r.path).toFixed(6)}`;
/** The control (registered check 1): `kf@3/o1/q1` flies the flights of `kf@3` in every behaviour on CONTROL_SEEDS. { ok, checked, bad }. */
export function controlCheck(fly = NZ.flyNoise) {
    const bad = []; let checked = 0;
    for (const seed of CONTROL_SEEDS) { const sc = H.hardScenario(seed, "hard-traffic"); for (const b of R.BEHAVIOURS) { checked++; if (key(fly(pilot, sc, "kf@3/o1/q1", b)) !== key(fly(pilot, sc, "kf@3", b))) bad.push(`${b} ${seed}`); } }
    return { ok: bad.length === 0, checked, bad };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), fly = io.fly || NZ.flyNoise, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subFilterVariantsStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subFilterVariantsStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subFilterVariantsStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held36") { err("subFilterVariantsStudy: --write goes with --set held36 only"); return 2; }
    if (o.write && o.seeds !== null) { err("subFilterVariantsStudy: --write needs the whole set (no --seeds)"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subFilterVariantsStudy: ${OUT} exists: HELD36 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? SETS[o.set].slice(0, o.seeds) : SETS[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} scenarios of hard-traffic x ${R.BEHAVIOURS.length} ship behaviours, ${ARMS.length} arms`);
    for (const seed of seeds) { const sc = H.hardScenario(seed, "hard-traffic"); for (const b of R.BEHAVIOURS) for (const arm of ARMS) runs.push(fly(pilot, sc, arm, b)); }
    const sum = summarize(runs), ctl = controls(), j = judge(sum, ctl.ok);
    out(""); out(table(sum, `margin ladder ${H.MARGIN_LADDER.join(", ")} m, ${H.SECONDS_HARD} s a flight, yield ${H.YIELD_SPEED} m/s, acceleration noise ${NZ.SIGMA_A} m/s2`));
    out(""); out(`controls: ${ctl.ok ? "kf@3/o1/q1 is kf@3, flight for flight" : "NOT HELD " + ctl.bad.join(", ")} (${ctl.checked} flights)`);
    out("paired against the nominal belief, gained / lost (exact sign test p; labelled post hoc):");
    for (const b of R.BEHAVIOURS) for (const arm of FILTERS) { const p = S14.paired(runs, b, arm, NOMINAL); out(`  ${b.padEnd(11)} ${arm.padEnd(12)} ${String(p.gained).padStart(2)}/${String(p.lost).padStart(2)} (p ${p.p.toFixed(3)})`); }
    out(""); out(verdictText(j));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
