// WebGLEngine/tools/ship/subSwitchStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 15" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subSwitchStudy-selfcheck.mjs)
//
// THE STUDY OF A BELIEF THAT FOLLOWS THE SHIP'S BEHAVIOUR: flies hard-traffic scenarios (brain/subHardNav.mjs) with reacting ships (brain/subReactNav.mjs, and a mixed world) under eight arms (brain/subSwitchNav.mjs: the
// nominal belief, FOLLOW-UP 6's exact estimate, FOLLOW-UP 14's Kalman filter, the per-ship switch between the schedule and the filter at three noise levels, and an oracle switch with a perfect detector) and reads the
// registered verdict (S1 to S4) and the predictions E1 to E10.
//   node tools/ship/subSwitchStudy.mjs --set dev [--seeds N]                DEV (seeds 1 to 30 of each of the four behaviours): the sanity run; not a result
//   node tools/ship/subSwitchStudy.mjs --set held15 [--seeds N] [--write]    HELD15, seeds 16001 to 16060, READ ONCE; --write puts every flight in brain/subSwitchHeld15.jsonl (and refuses a second write)
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as H from "../../brain/subHardNav.mjs";
import * as R from "../../brain/subReactNav.mjs";
import * as NZ from "../../brain/subNoiseNav.mjs";
import * as SW from "../../brain/subSwitchNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { median, signP, paired } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subSwitchHeld15.jsonl", SETS = SW.SETS, CONTROL_SEEDS = Object.freeze([1, 2, 3, 4, 5]), OLD_WORLDS = R.BEHAVIOURS;
export const THRESH = Object.freeze({ keep: 3, price: 2, total: 5, mixed: 3, stop: 5, falseRate: 0.05, delayLo: 4, delayHi: 12 });
export const pilot = (s, t, c) => AP.decide(s, t, c);

/** { behaviour: { arm: { n, reached, rate, collided, shipHits, left, timeout, other, medianTime (arrivals), flagged, falseFlags, deviated (per flight, the mean), delay (the median over the flights that have one) } } } */
export function summarize(runs) {
    const cells = {};
    for (const b of SW.BEHAVIOURS) for (const arm of SW.SWITCH_ARMS) {
        const rs = runs.filter((r) => r.behaviour === b && r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.reached), mean = (k) => rs.reduce((a, r) => a + (Number.isFinite(r[k]) ? r[k] : 0), 0) / rs.length;
        (cells[b] || (cells[b] = {}))[arm] = { n: rs.length, reached: done.length, rate: done.length / rs.length, collided: count("collided"), shipHits: rs.filter((r) => r.status === "collided" && r.hit === "ship").length, left: count("left"), timeout: count("timeout"),
            other: rs.filter((r) => !["reached", "collided", "left", "timeout"].includes(r.status)).length, medianTime: median(done.map((r) => r.t)), flagged: mean("flagged"), falseFlags: mean("falseFlags"), deviated: mean("deviated"), delay: median(rs.filter((r) => Number.isFinite(r.delay)).map((r) => r.delay)) };
    }
    return { cells };
}
/**
 * The verdict and E1 to E10 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 15"). The designated arm (SW.DESIGNATED, switch@3). S1 (react-stop): it reaches at least kf@3's count minus THRESH.keep (3). S2 (react-none): at least the nominal arm's
 * minus THRESH.price (2). S3: over react-none, react-turn and react-stop its total is at least THRESH.total (5) more than the nominal arm's total AND than kf@3's. S4 (react-mixed): it reaches at least THRESH.mixed (3) more than the nominal
 * arm AND than kf@3. SUPPORTED iff all four; PARTLY SUPPORTED iff two or three; NOT SUPPORTED otherwise. `controls` is the control check. E7: its false flags a flight in react-none are under THRESH.falseRate. E8: its median delay in react-stop is
 * from THRESH.delayLo to THRESH.delayHi seconds. E9: the oracle reaches at least its count in react-stop and in react-mixed. E10: in react-stop it reaches at least THRESH.stop (5) more than the nominal arm. A missing cell is a miss, never a throw.
 */
export function judge(sum, controls) {
    const c = sum.cells, at = (b, arm) => (c[b] || {})[arm], D = SW.DESIGNATED, NM = SW.NOMINAL, KF = "kf@3", T = THRESH, reached = (b, arm) => (at(b, arm) ? at(b, arm).reached : NaN);
    const total = (arm) => OLD_WORLDS.reduce((a, b) => a + reached(b, arm), 0);
    const s1 = reached("react-stop", D) >= reached("react-stop", KF) - T.keep, s2 = reached("react-none", D) >= reached("react-none", NM) - T.price;
    const s3 = total(D) >= total(NM) + T.total && total(D) >= total(KF) + T.total, s4 = reached("react-mixed", D) >= reached("react-mixed", NM) + T.mixed && reached("react-mixed", D) >= reached("react-mixed", KF) + T.mixed;
    const held = [s1, s2, s3, s4].filter(Boolean).length, verdict = held === 4 ? "SUPPORTED" : held >= 2 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const fr = at("react-none", D) ? at("react-none", D).falseFlags : NaN, dl = at("react-stop", D) ? at("react-stop", D).delay : NaN;
    return { s1, s2, s3, s4, held, verdict, e1: !!controls, e2: s2, e3: s1, e4: s3, e5: s4, e6: verdict === "SUPPORTED", e7: fr < T.falseRate, e8: dl >= T.delayLo && dl <= T.delayHi,
        e9: reached("react-stop", "oracle@3") >= reached("react-stop", D) && reached("react-mixed", "oracle@3") >= reached("react-mixed", D), e10: reached("react-stop", D) >= reached("react-stop", NM) + T.stop };
}
const pct = (v) => (Number.isFinite(v) ? (100 * v).toFixed(0) + "%" : "n/a");
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
const detects = (arm) => arm.startsWith("switch@") || arm.startsWith("oracle@");
export function table(sum, title) {
    const lines = [title, "behaviour   arm                    | reached      | collided (ships) left timeout other | median time (s) | flagged / false / deviated a flight, delay (s)"];
    for (const b of SW.BEHAVIOURS) for (const arm of SW.SWITCH_ARMS) {
        const x = (sum.cells[b] || {})[arm]; if (!x) continue;
        lines.push(`${b.padEnd(11)} ${arm.padEnd(22)} | ${(`${x.reached}/${x.n} ${pct(x.rate)}`).padEnd(12)} | ${String(x.collided).padStart(8)} (${String(x.shipHits).padStart(2)}) ${String(x.left).padStart(4)} ${String(x.timeout).padStart(7)} ${String(x.other).padStart(5)} | ${f2s(x.medianTime).padStart(15)} | ${detects(arm) ? `${f2s(x.flagged)} / ${f2s(x.falseFlags)} / ${f2s(x.deviated)}, ${f2s(x.delay)}` : "-"}`);
    }
    return lines.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), T = THRESH, D = SW.DESIGNATED, nm = SW.NOMINAL;
    return [`S1 ${D} reaches at least kf@3's count minus ${T.keep} in react-stop ${yn(j.s1)}; S2 at least ${nm}'s minus ${T.price} in react-none ${yn(j.s2)}; S3 its total over react-none, react-turn and react-stop is at least ${T.total} more than ${nm}'s and than kf@3's ${yn(j.s3)}; S4 in react-mixed it reaches at least ${T.mixed} more than both ${yn(j.s4)} => ${j.verdict}`,
        `E1 the controls hold (switch@0 and the oracle in react-none are the nominal arm's flights, and the old arms are subNoiseNav's): ${yn(j.e1)}`, `E2 S2: ${yn(j.e2)}`, `E3 S1: ${yn(j.e3)}`, `E4 S3: ${yn(j.e4)}`, `E5 S4: ${yn(j.e5)}`, `E6 the verdict is SUPPORTED: ${yn(j.e6)}`,
        `E7 ${D}'s false flags in react-none are under ${T.falseRate} a flight: ${yn(j.e7)}`, `E8 its median delay in react-stop is from ${T.delayLo} to ${T.delayHi} s: ${yn(j.e8)}`, `E9 oracle@3 reaches at least ${D}'s count in react-stop and in react-mixed: ${yn(j.e9)}`, `E10 ${D} reaches at least ${T.stop} more than ${nm} in react-stop: ${yn(j.e10)}`].join("\n");
}
const key = (r) => `${r.status}/${r.ticks}/${Number(r.path).toFixed(6)}`;
/**
 * The controls (E1; the registered check 1) on CONTROL_SEEDS: in react-none the nominal arm is flyHard's flight, and switch@0 and oracle@3 fly the nominal arm's (nothing to flag where the schedule is true); and in each of the three old behaviours kf@3, exact,
 * the nominal arm and any+replan in this loop are subNoiseNav's flights. { ok, checked, bad: [names] }. The flights are the arguments' so a gate can hand it broken ones.
 */
export function controlCheck(fly = SW.flySwitch, flyNoise = NZ.flyNoise, flyHard = H.flyHard) {
    const bad = []; let checked = 0;
    for (const seed of CONTROL_SEEDS) {
        const sc = H.hardScenario(seed, "hard-traffic"), nom = fly(pilot, sc, SW.NOMINAL, "react-none"), hh = flyHard(pilot, sc, SW.NOMINAL);
        checked++; if (key(nom) !== key(hh)) bad.push(`nominal vs flyHard ${seed}`);
        for (const arm of ["switch@0", "oracle@3"]) { checked++; const r = fly(pilot, sc, arm, "react-none"); if (key(r) !== key(nom) || r.flagged !== 0) bad.push(`${arm} ${seed}`); }
        for (const b of OLD_WORLDS) for (const arm of ["kf@3", SW.EXACT, SW.NOMINAL, SW.REFERENCE]) { checked++; if (key(fly(pilot, sc, arm, b)) !== key(flyNoise(pilot, sc, arm, b))) bad.push(`${arm} ${b} ${seed}`); }
    }
    return { ok: bad.length === 0, checked, bad };
}
/** The command as a function: returns the exit code (0 fine, 2 a bad argument). `io` is for the gate: { out, err, writeFile, exists, fly, controls }. */
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), fly = io.fly || SW.flySwitch, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subSwitchStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subSwitchStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subSwitchStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held15") { err("subSwitchStudy: --write goes with --set held15 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subSwitchStudy: ${OUT} exists: HELD15 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? SETS[o.set].slice(0, o.seeds) : SETS[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} scenarios of hard-traffic x ${SW.BEHAVIOURS.length} ship behaviours, ${SW.SWITCH_ARMS.length} arms, ships observed every ${NZ.OBS_S} s`);
    for (const seed of seeds) { const sc = H.hardScenario(seed, "hard-traffic"); for (const b of SW.BEHAVIOURS) for (const arm of SW.SWITCH_ARMS) runs.push(fly(pilot, sc, arm, b)); }
    const sum = summarize(runs), ctl = controls(), j = judge(sum, ctl.ok);
    out(""); out(table(sum, `margin ladder ${H.MARGIN_LADDER.join(", ")} m, ${H.SECONDS_HARD} s a flight, edge +${H.EDGE_EXTRA} m, yield ${H.YIELD_SPEED} m/s, filter: acceleration noise ${NZ.SIGMA_A} m/s2, detector: ${SW.DETECT_C} sigma, ${SW.DETECT_M} in a row, flagged for good, oracle ${SW.ORACLE_M} m`));
    out(""); out(`controls: ${ctl.ok ? "every control flight is the flight it must be" : "NOT HELD " + ctl.bad.join(", ")} (${ctl.checked} flights)`);
    out("paired against the nominal belief, against kf@3 and against any+replan, gained / lost (exact sign test p; labelled post hoc):");
    for (const b of SW.BEHAVIOURS) for (const arm of SW.SWITCH_ARMS) {
        if (!(sum.cells[b] || {})[arm]) continue;
        const pn = paired(runs, b, arm, SW.NOMINAL), pk = paired(runs, b, arm, "kf@3"), pr = paired(runs, b, arm, SW.REFERENCE);
        out(`  ${b.padEnd(11)} ${arm.padEnd(22)} vs nominal ${String(pn.gained).padStart(2)}/${String(pn.lost).padStart(2)} (p ${pn.p.toFixed(3)})   vs kf@3 ${String(pk.gained).padStart(2)}/${String(pk.lost).padStart(2)} (p ${pk.p.toFixed(3)})   vs any+replan ${String(pr.gained).padStart(2)}/${String(pr.lost).padStart(2)} (p ${pr.p.toFixed(3)})`);
    }
    out(""); out(verdictText(j));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
