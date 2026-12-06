// WebGLEngine/tools/ship/subCrabReplicateStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 17 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subCrabReplicateStudy-selfcheck.mjs)
//
// DOES THE TOLD CRAB ARM REPEAT?: flies `any` and `any+crab` of brain/subCurrentNav.mjs (called unchanged) at x1.0 and x1.5 on a third fresh set and reads the registered verdict, the pooled reading over the three sets and the seeds the crab lost at x1.0.
//   node tools/ship/subCrabReplicateStudy.mjs --set dev [--seeds N]                DEV (seeds 1 to 30 of each strength): the sanity run; not a result
//   node tools/ship/subCrabReplicateStudy.mjs --set held17 [--seeds N] [--write]    HELD17, seeds 18,001 to 18,120, READ ONCE; --write puts every flight in brain/subCrabReplicateHeld17.jsonl and refuses a second time
// Reads brain/subCurrentHeld7.jsonl and brain/subEstCurrentHeld16.jsonl (the recorded flights of the earlier sets). Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "../../brain/subCurrentNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import * as H from "../../brain/subHardNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subCrabReplicateHeld17.jsonl", HELD7_FILE = "brain/subCurrentHeld7.jsonl", HELD16_FILE = "brain/subEstCurrentHeld16.jsonl";
export const ARMS = Object.freeze(["any", "any+crab"]), TOLD = "any+crab", FLOOR = "any";
export const HELD17 = Object.freeze(N.range(18001, 18120)), SETS = Object.freeze({ dev: H.HARD_SETS.dev, held17: HELD17 });
export const THRESH = Object.freeze({ gain: 8, slack: 3 }), CONTROL_SEEDS = Object.freeze({ held7: [701, 702, 703], held16: [17001, 17002, 17003] });
export const pilot = (s, t, c) => AP.decide(s, t, c);

/** The flights of a JSONL file of records (the arms flown here only); [] for a file that is not there. */
export function loadRows(file, exists = (f) => fs.existsSync(f), read = (f) => fs.readFileSync(f, "utf8")) {
    const f = path.join(ENG, file);
    if (!exists(f)) return [];
    return read(f).split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => ARMS.includes(r.arm));
}
/** { strength: { arm: { n, reached, rate, collided, left, timeout, other, medianTime (arrivals), medianChord (path over chord, arrivals) } } } */
export function summarize(runs) {
    const cells = {};
    for (const k of Object.keys(C.STRENGTHS)) for (const arm of ARMS) {
        const rs = runs.filter((r) => r.strength === k && r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.reached);
        (cells[k] || (cells[k] = {}))[arm] = { n: rs.length, reached: done.length, rate: done.length / rs.length, collided: count("collided"), left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !["reached", "collided", "left", "timeout"].includes(r.status)).length, medianTime: median(done.map((r) => r.t)), medianChord: median(done.map((r) => r.path / r.chord)) };
    }
    return { cells };
}
/** The paired gained / lost (reached) of the told arm against the floor at a strength, over the seeds both flew, with the exact sign test p. */
export function paired(runs, strength) {
    const by = (arm) => new Map(runs.filter((r) => r.strength === strength && r.arm === arm).map((r) => [r.seed, r.reached]));
    const A = by(TOLD), B = by(FLOOR); let gained = 0, lost = 0;
    for (const [seed, ra] of A) if (B.has(seed)) { if (ra && !B.get(seed)) gained++; else if (!ra && B.get(seed)) lost++; }
    return { gained, lost, p: signP(gained, lost) };
}
/** At a strength, the seeds where the floor arrived and the told arm did not: [{ seed, status (of the told arm), currentMean, clearTold, clearFloor }], in seed order. */
export function lostSeeds(runs, strength) {
    const pick = (arm) => new Map(runs.filter((r) => r.strength === strength && r.arm === arm).map((r) => [r.seed, r]));
    const A = pick(TOLD), B = pick(FLOOR), out = [];
    for (const [seed, ra] of A) { const rb = B.get(seed); if (rb && rb.reached && !ra.reached) out.push({ seed, status: ra.status, currentMean: ra.currentMean, clearTold: ra.minClearance, clearFloor: rb.minClearance }); }
    return out.sort((p, q) => p.seed - q.seed);
}
/**
 * The verdict and E1 to E6 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 17"). R1: at x1.5 gained minus lost is at least THRESH.gain. R2: at x1.0 the told arm reaches at least the floor's count minus THRESH.slack AND collides at most the floor's plus THRESH.slack.
 * SUPPORTED iff R1 and R2, PARTLY SUPPORTED iff one, NOT SUPPORTED otherwise. E1 the controls held (`controlsOk`). E2 R1, E3 R2, E4 the verdict is SUPPORTED. E5 pooled over the three sets at x1.5 the told arm gains more seeds than it loses. E6 pooled at x1.0 it gains no more than it loses.
 * `pooled` is { "x1.5": { gained, lost }, "x1.0": { gained, lost } } or null (a DEV run); a missing cell is a miss, never a throw.
 */
export function judge(sum, pair15, controlsOk = true, pooled = null) {
    const c = sum.cells, a = (k, arm) => (c[k] || {})[arm];
    const r1 = !!pair15 && pair15.gained - pair15.lost >= THRESH.gain;
    const r2 = !!a("x1.0", TOLD) && !!a("x1.0", FLOOR) && a("x1.0", TOLD).reached >= a("x1.0", FLOOR).reached - THRESH.slack && a("x1.0", TOLD).collided <= a("x1.0", FLOOR).collided + THRESH.slack;
    const held = [r1, r2].filter(Boolean).length, verdict = held === 2 ? "SUPPORTED" : held === 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    return { r1, r2, held, verdict, e1: !!controlsOk, e2: r1, e3: r2, e4: verdict === "SUPPORTED", e5: !!pooled && !!pooled["x1.5"] && pooled["x1.5"].gained > pooled["x1.5"].lost, e6: !!pooled && !!pooled["x1.0"] && pooled["x1.0"].gained <= pooled["x1.0"].lost };
}
const pct = (v) => (Number.isFinite(v) ? (100 * v).toFixed(0) + "%" : "n/a");
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(sum, title) {
    const lines = [title, "strength arm      | reached      | collided left timeout other | median time (s) | path/chord"];
    for (const k of Object.keys(C.STRENGTHS)) for (const arm of ARMS) {
        const x = (sum.cells[k] || {})[arm]; if (!x) continue;
        lines.push(`${k.padEnd(8)} ${arm.padEnd(8)} | ${(`${x.reached}/${x.n} ${pct(x.rate)}`).padEnd(12)} | ${String(x.collided).padStart(8)} ${String(x.left).padStart(4)} ${String(x.timeout).padStart(7)} ${String(x.other).padStart(5)} | ${f2s(x.medianTime).padStart(15)} | ${f2s(x.medianChord).padStart(10)}`);
    }
    return lines.join("\n");
}
/** The pooled reading: for each strength the told arm against the floor over the rows of all the sets given: { "x1.0": { gained, lost, p, n }, "x1.5": ... }, n the seeds both flew. */
export function pooledOf(rowSets) {
    const rows = rowSets.flat(), out = {};
    for (const k of Object.keys(C.STRENGTHS)) { const p = paired(rows, k); out[k] = { ...p, n: new Set(rows.filter((r) => r.strength === k && r.arm === TOLD).map((r) => r.seed)).size }; }
    return out;
}
export function pairedLines(label, p) { return `  ${label.padEnd(12)} ${TOLD} against ${FLOOR}: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`; }
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED");
    return [`R1 at x1.5 ${TOLD} gains at least ${THRESH.gain} more seeds than it loses against ${FLOOR} ${yn(j.r1)}; R2 at x1.0 it reaches no fewer than ${FLOOR}'s count minus ${THRESH.slack} and collides no more than ${FLOOR}'s plus ${THRESH.slack} ${yn(j.r2)} => ${j.verdict}`,
        `E1 the flights are the recorded flights: ${yn(j.e1)}`, `E2 R1: ${yn(j.e2)}`, `E3 R2: ${yn(j.e3)}`, `E4 the verdict is SUPPORTED: ${yn(j.e4)}`, `E5 pooled over the three sets at x1.5 ${TOLD} gains more seeds than it loses: ${yn(j.e5)}`, `E6 pooled at x1.0 it gains no more seeds than it loses: ${yn(j.e6)}`];
}
/** E1: flyCurrent reproduces the recorded flights (status, ticks, path to a micrometre) of CONTROL_SEEDS in both earlier files at both strengths, both arms. { ok, checked, bad }; a seed with no record in the file is a failure. */
export function controlCheck(fly = C.flyCurrent, rows = { held7: loadRows(HELD7_FILE), held16: loadRows(HELD16_FILE) }) {
    const bad = []; let checked = 0;
    for (const set of Object.keys(CONTROL_SEEDS)) for (const seed of CONTROL_SEEDS[set]) for (const k of Object.keys(C.STRENGTHS)) for (const arm of ARMS) {
        checked++;
        const rec = (rows[set] || []).find((r) => r.seed === seed && r.strength === k && r.arm === arm), now = fly(pilot, seed, k, arm);
        if (!rec || rec.status !== now.status || rec.ticks !== now.ticks || !(Math.abs(rec.path - now.path) <= 1e-6)) bad.push(`${arm} ${k} ${seed}`);
    }
    return { ok: bad.length === 0, checked, bad };
}
/** The command as a function: returns the exit code (0 fine, 2 a bad argument). `io` is for the gate: { out, err, writeFile, exists, fly, controls, rows }. */
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((f) => fs.existsSync(f)), fly = io.fly || C.flyCurrent, controls = io.controls || (() => controlCheck());
    const earlier = io.rows || (() => [loadRows(HELD7_FILE), loadRows(HELD16_FILE)]);
    const o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subCrabReplicateStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subCrabReplicateStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subCrabReplicateStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && o.set !== "held17") { err("subCrabReplicateStudy: --write goes with --set held17 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subCrabReplicateStudy: ${OUT} exists: HELD17 is read once and is not flown again`); return 2; }
    const seeds = o.seeds ? SETS[o.set].slice(0, o.seeds) : SETS[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} scenarios of hard-current x ${Object.keys(C.STRENGTHS).length} strengths, ${ARMS.length} arms (${ARMS.join(", ")})`);
    for (const seed of seeds) for (const k of Object.keys(C.STRENGTHS)) for (const arm of ARMS) runs.push(fly(pilot, seed, k, arm));
    const ctl = controls(), sum = summarize(runs), p15 = paired(runs, "x1.5"), p10 = paired(runs, "x1.0");
    const pooled = o.set === "held17" ? pooledOf([...earlier(), runs]) : null, j = judge(sum, p15, ctl.ok, pooled);
    out(""); out(table(sum, `ordinary ladder 12, 8, 6, 3 m, 260 s a flight, crab clamp ${C.CRAB_MAX}, the mean current told exactly`));
    out(""); out(ctl.ok ? `controls: every control flight is the recorded flight (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out("paired, this set (exact sign test p; labelled post hoc):"); out(pairedLines("x1.5", p15)); out(pairedLines("x1.0", p10));
    if (pooled) { out("pooled over HELD7, HELD16 and this set (labelled post hoc; the sets are treated as one sample, which they are not):"); for (const k of ["x1.5", "x1.0"]) out(`${pairedLines(k, pooled[k])} over ${pooled[k].n} seeds`); } else out("pooled: read on HELD17 only");
    const lost = lostSeeds([...earlier().slice(1).flat(), ...runs], "x1.0");
    out(`seeds the crab lost at x1.0 (the floor arrived, the told arm did not), HELD16 and this set: ${lost.length}`);
    for (const x of lost) out(`  seed ${x.seed}: ${x.status}, current ${x.currentMean.toFixed(2)} m/s, least clearance ${x.clearTold.toFixed(1)} m (floor ${x.clearFloor.toFixed(1)} m)`);
    out(""); out(verdictText(j).join("\n"));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
