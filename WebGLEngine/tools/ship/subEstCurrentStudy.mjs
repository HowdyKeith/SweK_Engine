// WebGLEngine/tools/ship/subEstCurrentStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 16 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subEstCurrentStudy-selfcheck.mjs)
//
// THE STUDY OF A CURRENT THE VESSEL HAS TO ESTIMATE: flies hard-current scenarios at two strengths (x1.0, x1.5) under six arms (brain/subEstCurrentNav.mjs) and reads the registered verdict and the predictions E1 to E9.
//   node tools/ship/subEstCurrentStudy.mjs --set dev [--seeds N]                DEV (seeds 1 to 30 of each strength): the sanity run; not a result
//   node tools/ship/subEstCurrentStudy.mjs --set held16 [--seeds N] [--write]    HELD16, seeds 17,001 to 17,060, READ ONCE; --write puts every flight in brain/subEstCurrentHeld16.jsonl and refuses a second time
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as EC from "../../brain/subEstCurrentNav.mjs";
import * as C from "../../brain/subCurrentNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subEstCurrentHeld16.jsonl", SETS = EC.SETS;
export const THRESH = Object.freeze({ gain: 5, ceilGap: 3, errLate: 0.2 }), CONTROL_SEEDS = Object.freeze([1, 2, 3, 4, 5]);
export const pilot = (s, t, c) => AP.decide(s, t, c);
const key = (r) => `${r.status}/${r.ticks}/${Number(r.path).toFixed(6)}`;

/** { strength: { arm: { n, reached, rate, collided, left, timeout, other, noRoute, medianTime (arrivals), medianChord (path over chord, arrivals), errMed, errLate (the median over the flights that have one) } } } */
export function summarize(runs) {
    const cells = {};
    for (const k of Object.keys(C.STRENGTHS)) for (const arm of EC.EST_ARMS) {
        const rs = runs.filter((r) => r.strength === k && r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.reached), have = (f) => rs.filter((r) => r[f] !== null && r[f] !== undefined).map((r) => r[f]);
        (cells[k] || (cells[k] = {}))[arm] = { n: rs.length, reached: done.length, rate: done.length / rs.length, collided: count("collided"), left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !["reached", "collided", "left", "timeout"].includes(r.status)).length, noRoute: rs.filter((r) => r.noRoute).length,
            medianTime: median(done.map((r) => r.t)), medianChord: median(done.map((r) => r.path / r.chord)), errMed: median(have("errMed")), errLate: median(have("errLate")) };
    }
    return { cells };
}
/** The paired gained / lost (reached) of arm `a` against arm `b` at a strength, with the exact sign test p. */
export function paired(runs, strength, a, b) {
    const by = (arm) => new Map(runs.filter((r) => r.strength === strength && r.arm === arm).map((r) => [r.seed, r.reached]));
    const A = by(a), B = by(b); let gained = 0, lost = 0;
    for (const [seed, ra] of A) if (B.has(seed)) { if (ra && !B.get(seed)) gained++; else if (!ra && B.get(seed)) lost++; }
    return { gained, lost, p: signP(gained, lost) };
}
/**
 * The verdict and E1 to E9 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 16"). The designated arm (EC.DESIGNATED, est@30). T1 at x1.5 it reaches at least THRESH.gain more than the reference (any). T2 at x1.5 it reaches at least the ceiling's (any+crab) count minus THRESH.ceilGap.
 * T3 at x1.0 it reaches no fewer than the reference AND collides no more. SUPPORTED iff T1, T2 and T3; PARTLY SUPPORTED iff one or two; NOT SUPPORTED otherwise. E1 the controls held (`controlsOk`). E2 T1, E3 T2, E4 T3, E5 the verdict is SUPPORTED.
 * E6 at x1.5 est@30w reaches at least est@30's count. E7 at x1.5 est@30 reaches at least est@1's. E8 at x1.5 est@90 reaches no more than est@30's. E9 the median error of est@30 from LATE_S on at x1.5 is under THRESH.errLate. A missing cell is a miss, never a throw.
 */
export function judge(sum, controlsOk = true) {
    const c = sum.cells, a = (k, arm) => (c[k] || {})[arm], d = (k) => a(k, EC.DESIGNATED), r = (k) => a(k, EC.REFERENCE), ceil = (k) => a(k, EC.CEILING);
    const t1 = !!d("x1.5") && !!r("x1.5") && d("x1.5").reached - r("x1.5").reached >= THRESH.gain;
    const t2 = !!d("x1.5") && !!ceil("x1.5") && d("x1.5").reached >= ceil("x1.5").reached - THRESH.ceilGap;
    const t3 = !!d("x1.0") && !!r("x1.0") && d("x1.0").reached >= r("x1.0").reached && d("x1.0").collided <= r("x1.0").collided;
    const held = [t1, t2, t3].filter(Boolean).length, verdict = held === 3 ? "SUPPORTED" : held >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const e6 = !!a("x1.5", "est@30w") && !!d("x1.5") && a("x1.5", "est@30w").reached >= d("x1.5").reached, e7 = !!a("x1.5", "est@1") && !!d("x1.5") && d("x1.5").reached >= a("x1.5", "est@1").reached;
    const e8 = !!a("x1.5", "est@90") && !!d("x1.5") && a("x1.5", "est@90").reached <= d("x1.5").reached, e9 = !!d("x1.5") && Number.isFinite(d("x1.5").errLate) && d("x1.5").errLate < THRESH.errLate;
    return { t1, t2, t3, verdict, e1: !!controlsOk, e2: t1, e3: t2, e4: t3, e5: verdict === "SUPPORTED", e6, e7, e8, e9 };
}
const pct = (v) => (Number.isFinite(v) ? (100 * v).toFixed(0) + "%" : "n/a");
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(sum, title) {
    const lines = [title, "strength arm      | reached      | collided left timeout other | no route | median time (s) | path/chord | estimate error median / from 90 s (m/s)"];
    for (const k of Object.keys(C.STRENGTHS)) for (const arm of EC.EST_ARMS) {
        const x = (sum.cells[k] || {})[arm]; if (!x) continue;
        lines.push(`${k.padEnd(8)} ${arm.padEnd(8)} | ${(`${x.reached}/${x.n} ${pct(x.rate)}`).padEnd(12)} | ${String(x.collided).padStart(8)} ${String(x.left).padStart(4)} ${String(x.timeout).padStart(7)} ${String(x.other).padStart(5)} | ${String(x.noRoute).padStart(8)} | ${f2s(x.medianTime).padStart(15)} | ${f2s(x.medianChord).padStart(10)} | ${Number.isFinite(x.errMed) ? `${f2s(x.errMed)} / ${f2s(x.errLate)}` : "-"}`);
    }
    return lines.join("\n");
}
export function pairedBlock(runs) {
    const lines = ["paired against any and against any+crab, gained / lost (exact sign test p; labelled post hoc):"];
    for (const k of Object.keys(C.STRENGTHS)) for (const arm of EC.EST_ARMS) {
        if (!runs.some((r) => r.strength === k && r.arm === arm)) continue;
        const p = paired(runs, k, arm, EC.REFERENCE), q = paired(runs, k, arm, EC.CEILING);
        lines.push(`  ${k.padEnd(5)} ${arm.padEnd(8)} vs any ${String(p.gained).padStart(2)}/${String(p.lost).padStart(2)} (p ${p.p.toFixed(3)})   vs any+crab ${String(q.gained).padStart(2)}/${String(q.lost).padStart(2)} (p ${q.p.toFixed(3)})`);
    }
    return lines.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), d = EC.DESIGNATED, rf = EC.REFERENCE;
    return [`T1 at x1.5 ${d} reaches at least ${THRESH.gain} more than ${rf} ${yn(j.t1)}; T2 at x1.5 it reaches at least ${EC.CEILING}'s count minus ${THRESH.ceilGap} ${yn(j.t2)}; T3 at x1.0 it reaches no fewer and collides no more than ${rf} ${yn(j.t3)} => ${j.verdict}`,
        `E1 the controls hold (any and ${EC.CEILING} are flyCurrent's flights): ${yn(j.e1)}`, `E2 T1: ${yn(j.e2)}`, `E3 T2: ${yn(j.e3)}`, `E4 T3: ${yn(j.e4)}`, `E5 the verdict is SUPPORTED: ${yn(j.e5)}`, `E6 est@30w reaches at least ${d}'s count at x1.5: ${yn(j.e6)}`,
        `E7 ${d} reaches at least est@1's count at x1.5: ${yn(j.e7)}`, `E8 est@90 reaches no more than ${d}'s count at x1.5: ${yn(j.e8)}`, `E9 the median error of ${d} from ${EC.LATE_S} s on at x1.5 is under ${THRESH.errLate} m/s: ${yn(j.e9)}`];
}
/** E1: any and any+crab in this loop are flyCurrent's flights (status, ticks, path) on CONTROL_SEEDS at both strengths. { ok, checked, bad }. */
export function controlCheck(fly = EC.flyEst, flyCurrent = C.flyCurrent) {
    const bad = []; let checked = 0;
    for (const k of Object.keys(C.STRENGTHS)) for (const seed of CONTROL_SEEDS) for (const arm of ["any", "any+crab"]) { checked++; if (key(fly(pilot, seed, k, arm)) !== key(flyCurrent(pilot, seed, k, arm))) bad.push(`${arm} ${k} ${seed}`); }
    return { ok: bad.length === 0, checked, bad };
}
/** The command as a function: returns the exit code (0 fine, 2 a bad argument). `io` is for the gate: { out, err, writeFile, exists, fly, controls }. */
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), fly = io.fly || EC.flyEst, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subEstCurrentStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subEstCurrentStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subEstCurrentStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held16") { err("subEstCurrentStudy: --write goes with --set held16 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subEstCurrentStudy: ${OUT} exists: HELD16 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? SETS[o.set].slice(0, o.seeds) : SETS[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} scenarios of hard-current x ${Object.keys(C.STRENGTHS).length} strengths, ${EC.EST_ARMS.length} arms, the current measured every 1 s with an error of ${EC.SIGMA_V} m/s a axis`);
    for (const seed of seeds) for (const k of Object.keys(C.STRENGTHS)) for (const arm of EC.EST_ARMS) runs.push(fly(pilot, seed, k, arm));
    const ctl = controls(), sum = summarize(runs), j = judge(sum, ctl.ok);
    out(""); out(table(sum, `ordinary ladder 12, 8, 6, 3 m, 260 s a flight, crab clamp ${C.CRAB_MAX}`));
    out(""); out(ctl.ok ? `controls: every control flight is the flight it must be (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out(pairedBlock(runs)); out(""); out(verdictText(j).join("\n"));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
