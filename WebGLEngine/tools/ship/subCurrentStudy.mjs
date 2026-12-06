// WebGLEngine/tools/ship/subCurrentStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 7" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subCurrentStudy-selfcheck.mjs)
//
// THE STUDY OF THE CURRENT IN THE FIELD: flies hard-current scenarios at two strengths (x1.0, x1.5) under four arms (brain/subCurrentNav.mjs) and reads the registered verdict and the predictions C1 to C8.
//   node tools/ship/subCurrentStudy.mjs --set dev [--seeds N]               DEV (seeds 1 to 30 of each strength): the sanity run; not a result
//   node tools/ship/subCurrentStudy.mjs --set held7 [--seeds N] [--write]    HELD7, seeds 701 to 760, READ ONCE; --write puts every flight in brain/subCurrentHeld7.jsonl
// FOLLOW-UP 20 (the current ESTIMATED from the vessel's own drift; arms any, any+crab, any+crab-est):
//   node tools/ship/subCurrentStudy.mjs --set dev20 [--seeds N]             DEV (seeds 1 to 30): the sanity run; printed; not a result
//   node tools/ship/subCurrentStudy.mjs --set held20 --write                HELD20, seeds 20001 to 20060, flown ONCE into brain/subCurrentEstHeld20.jsonl, PRINTING NOTHING OF IT (committed unread)
//   node tools/ship/subCurrentStudy.mjs --read held20                       reads that file once: the table, E1, E2, the verdict and N1 to N5
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "../../brain/subCurrentNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subCurrentHeld7.jsonl", OUT20 = "brain/subCurrentEstHeld20.jsonl", SETS = C.SETS;
export const THRESH20 = Object.freeze({ gain: 5, keep: 3, collideFactor: 2, x10Reach: 57, offCourseM: 30, half: 0.5 });
export const THRESH = Object.freeze({ gain: 5, collisionFraction: 0.5, weak: 47, crabOverMargin: 3, timeFactor: 1.15, timeouts: 3, noRoute: 1 });
export const pilot = (s, t, c) => AP.decide(s, t, c);

/** The median of a list (the mean of the two middle values when the count is even); NaN for an empty list. */
export function median(xs) {
    if (!xs.length) return NaN;
    const a = xs.slice().sort((p, q) => p - q), m = a.length >> 1;
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}
/** { strength: { arm: { n, reached, rate, collided, left, timeout, other, noRoute, medianTime (arrivals), medianChord (path over chord, arrivals), medianClearance (all) } } }. */
export function summarize(runs, arms = C.CURRENT_ARMS) {
    const cells = {};
    for (const k of Object.keys(C.STRENGTHS)) for (const arm of arms) {
        const rs = runs.filter((r) => r.strength === k && r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.reached);
        (cells[k] || (cells[k] = {}))[arm] = { n: rs.length, reached: done.length, rate: done.length / rs.length, collided: count("collided"), left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !["reached", "collided", "left", "timeout"].includes(r.status)).length, noRoute: rs.filter((r) => r.noRoute).length, medianTime: median(done.map((r) => r.t)), medianChord: median(done.map((r) => r.path / r.chord)), medianClearance: median(rs.map((r) => r.minClearance)) };
    }
    return { cells };
}
/**
 * The verdict and C1 to C8 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 7"). The designated arm (C.DESIGNATED) against the reference (C.REFERENCE). x1.5 GAIN: it reaches at least THRESH.gain more. x1.0 GAIN: its collisions are at most THRESH.collisionFraction of the reference's AND it reaches no fewer.
 * SUPPORTED if both gains hold, PARTLY SUPPORTED if one, NOT SUPPORTED otherwise. C1 the reference reaches at most THRESH.weak at x1.5. C2, C3 the gains. C4 at x1.5 any+crab reaches at least THRESH.crabOverMargin more than any+margin. C5 at x1.0 any+margin reaches no more than the reference.
 * C6 the designated median arrival time is at most THRESH.timeFactor times the reference's at both strengths. C7 the designated arm times out in at most THRESH.timeouts flights in all. C8 its no-route scenarios are at most THRESH.noRoute in all. A missing cell is a miss, never a throw.
 */
export function judge(sum) {
    const c = sum.cells, d = (k) => (c[k] || {})[C.DESIGNATED], r = (k) => (c[k] || {})[C.REFERENCE], a = (k, arm) => (c[k] || {})[arm];
    const gain15 = !!d("x1.5") && !!r("x1.5") && d("x1.5").reached - r("x1.5").reached >= THRESH.gain;
    const gain10 = !!d("x1.0") && !!r("x1.0") && d("x1.0").collided <= THRESH.collisionFraction * r("x1.0").collided && d("x1.0").reached >= r("x1.0").reached;
    const verdict = gain15 && gain10 ? "SUPPORTED" : gain15 || gain10 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const c1 = !!r("x1.5") && r("x1.5").reached <= THRESH.weak, c4 = !!a("x1.5", "any+crab") && !!a("x1.5", "any+margin") && a("x1.5", "any+crab").reached - a("x1.5", "any+margin").reached >= THRESH.crabOverMargin;
    const c5 = !!a("x1.0", "any+margin") && !!r("x1.0") && a("x1.0", "any+margin").reached <= r("x1.0").reached;
    const ratios = Object.keys(C.STRENGTHS).map((k) => (d(k) && r(k) ? d(k).medianTime / r(k).medianTime : NaN)), c6 = ratios.every((x) => Number.isFinite(x) && x <= THRESH.timeFactor);
    const ks = Object.keys(C.STRENGTHS), c7 = ks.every((k) => !!d(k)) && ks.reduce((t, k) => t + d(k).timeout, 0) <= THRESH.timeouts, c8 = ks.every((k) => !!d(k)) && ks.reduce((t, k) => t + d(k).noRoute, 0) <= THRESH.noRoute;
    return { gain15, gain10, verdict, c1, c2: gain15, c3: gain10, c4, c5, c6, c7, c8, timeRatios: ratios };
}
const pct = (v) => (Number.isFinite(v) ? (100 * v).toFixed(0) + "%" : "n/a");
const f2s = (v) => (Number.isFinite(v) ? v.toFixed(2) : "n/a");
export function table(sum, title, arms = C.CURRENT_ARMS) {
    const lines = [title, "strength arm              | reached      | collided left timeout other | no route | median time (s) | median path/chord | median min clearance (m)"];
    for (const k of Object.keys(C.STRENGTHS)) for (const arm of arms) { const x = (sum.cells[k] || {})[arm]; if (!x) continue; lines.push(`${k.padEnd(8)} ${arm.padEnd(16)} | ${(`${x.reached}/${x.n} ${pct(x.rate)}`).padEnd(12)} | ${String(x.collided).padStart(8)} ${String(x.left).padStart(4)} ${String(x.timeout).padStart(7)} ${String(x.other).padStart(5)} | ${String(x.noRoute).padStart(8)} | ${f2s(x.medianTime).padStart(15)} | ${f2s(x.medianChord).padStart(17)} | ${f2s(x.medianClearance).padStart(24)}`); }
    return lines.join("\n");
}
export function verdictText(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), d = C.DESIGNATED, rf = C.REFERENCE;
    return [`${d} against ${rf}: x1.5 reaches at least ${THRESH.gain} more ${yn(j.gain15)}; x1.0 collisions at most ${THRESH.collisionFraction} of ${rf}'s and no fewer reached ${yn(j.gain10)} => ${j.verdict}`,
        `C1 ${rf} reaches at most ${THRESH.weak} of 60 at x1.5: ${yn(j.c1)}`, `C2 the x1.5 gain: ${yn(j.c2)}`, `C3 the x1.0 gain: ${yn(j.c3)}`, `C4 at x1.5 any+crab reaches at least ${THRESH.crabOverMargin} more than any+margin: ${yn(j.c4)}`, `C5 at x1.0 any+margin reaches no more than ${rf}: ${yn(j.c5)}`,
        `C6 ${d}'s median arrival time is at most ${THRESH.timeFactor} times ${rf}'s at both strengths (${j.timeRatios.map(f2s).join(", ")}): ${yn(j.c6)}`, `C7 ${d} times out in at most ${THRESH.timeouts} flights in all: ${yn(j.c7)}`, `C8 ${d}'s first plan is a no-route scenario in at most ${THRESH.noRoute} of all: ${yn(j.c8)}`].join("\n");
}
/**
 * FOLLOW-UP 20's verdict and N1 to N5 (brain/SUB_FIELD_NAV_WIP.md). E1: at x1.5 the estimated arm reaches at least THRESH20.gain more than `any`. E2: at x1.5 it reaches at most THRESH20.keep fewer than the told
 * crab. SURVIVES THE ESTIMATE if both, PARTLY if one, DOES NOT if neither. N1 = E1, N2 = E2. N3: at x1.5 its collisions are at most THRESH20.collideFactor times the told crab's. N4: at x1.0 it reaches at least
 * THRESH20.x10Reach. N5 (the note's clarification): of the flights it loses and the told crab reaches (same seed and strength), at least half are lost in the first window -- ended (collided or left) before
 * C.EST_WINDOW_S, or more than THRESH20.offCourseM from the told crab's position at that moment. A missing cell is a miss, never a throw. `runs` are the flights (for N5).
 */
export function judge20(sum, runs) {
    const c = sum.cells, a = (k, arm) => (c[k] || {})[arm], E = C.EST_DESIGNATED, T = C.EST_CEILING, F = C.REFERENCE;
    const e1 = !!a("x1.5", E) && !!a("x1.5", F) && a("x1.5", E).reached - a("x1.5", F).reached >= THRESH20.gain;
    const e2 = !!a("x1.5", E) && !!a("x1.5", T) && a("x1.5", T).reached - a("x1.5", E).reached <= THRESH20.keep;
    const verdict = e1 && e2 ? "SURVIVES THE ESTIMATE" : e1 || e2 ? "PARTLY" : "DOES NOT";
    const n3 = !!a("x1.5", E) && !!a("x1.5", T) && a("x1.5", E).collided <= THRESH20.collideFactor * a("x1.5", T).collided, n4 = !!a("x1.0", E) && a("x1.0", E).reached >= THRESH20.x10Reach;
    const lost = [], early = [];
    for (const r of runs.filter((x) => x.arm === E && !x.reached)) {
        const t = runs.find((x) => x.arm === T && x.seed === r.seed && x.strength === r.strength);
        if (!t || !t.reached) continue;
        lost.push(r);
        const ended = (r.status === "collided" || r.status === "left") && r.ticks * (1 / 30) < C.EST_WINDOW_S;
        const off = !!(r.posAtWindow && t.posAtWindow) && Math.hypot(r.posAtWindow[0] - t.posAtWindow[0], r.posAtWindow[1] - t.posAtWindow[1]) > THRESH20.offCourseM;
        if (ended || off) early.push(r);
    }
    const n5 = lost.length > 0 && early.length >= THRESH20.half * lost.length;
    return { e1, e2, verdict, n1: e1, n2: e2, n3, n4, n5, lost: lost.length, early: early.length };
}
export function verdictText20(j) {
    const yn = (v) => (v ? "HELD" : "MISSED"), E = C.EST_DESIGNATED;
    return [`E1 ${E} against any at x1.5, at least ${THRESH20.gain} more reached: ${yn(j.e1)}; E2 against the told crab at x1.5, at most ${THRESH20.keep} fewer: ${yn(j.e2)} => THE CRAB ${j.verdict}`,
        `N1 E1: ${yn(j.n1)}`, `N2 E2: ${yn(j.n2)}`, `N3 at x1.5 ${E} collides at most ${THRESH20.collideFactor} times as often as the told crab: ${yn(j.n3)}`, `N4 at x1.0 ${E} reaches at least ${THRESH20.x10Reach} of 60: ${yn(j.n4)}`,
        `N5 of the ${j.lost} flights ${E} loses and the told crab reaches, at least half lost in the first ${C.EST_WINDOW_S} s (${j.early}): ${yn(j.n5)}`].join("\n");
}
/** The command as a function: returns the exit code (0 fine, 2 a bad argument). `io` is for the gate: { out, err, writeFile }. */
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync;
    const o = { set: "dev", seeds: null, write: false, read: null };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--read") { o.read = argv[++i]; if (o.read !== "held20") { err("subCurrentStudy: --read takes held20"); return 2; } }
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subCurrentStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subCurrentStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subCurrentStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    const est = o.set === "dev20" || o.set === "held20", arms = est ? C.EST_ARMS : C.CURRENT_ARMS, title20 = `FOLLOW-UP 20: the crab with the current estimated over ${C.EST_WINDOW_S} s, 260 s a flight, crab clamp ${C.CRAB_MAX}`;
    if (o.read) {
        if (argv.length !== 2) { err("subCurrentStudy: --read held20 stands alone"); return 2; }
        const file = path.join(ENG, OUT20); if (!fs.existsSync(file)) { err(`subCurrentStudy: ${OUT20} is not there: HELD20 has not been flown`); return 1; }
        const runs = fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)), sum = summarize(runs, C.EST_ARMS);
        out(table(sum, title20, C.EST_ARMS)); out(verdictText20(judge20(sum, runs))); return 0;
    }
    if (o.write && o.set !== "held7" && o.set !== "held20") { err("subCurrentStudy: --write goes with --set held7 or held20 only"); return 2; }
    if (o.set === "held20" && !o.write) { err("subCurrentStudy: HELD20 is flown only with --write, into a file committed before it is read"); return 2; }
    if (o.set === "held20" && o.seeds === null && fs.existsSync(path.join(ENG, OUT20))) { err(`subCurrentStudy: ${OUT20} is already there -- HELD20 has been flown once and is not flown again`); return 1; }
    const seeds = o.seeds ? SETS[o.set].slice(0, o.seeds) : SETS[o.set], runs = [];
    out(`${o.set.toUpperCase()} set: ${seeds.length} scenarios of hard-current x ${Object.keys(C.STRENGTHS).length} strengths, ${arms.length} arms`);
    for (const seed of seeds) for (const k of Object.keys(C.STRENGTHS)) for (const arm of arms) runs.push(C.flyCurrent(pilot, seed, k, arm));
    if (o.set === "held20") { writeFile(path.join(ENG, OUT20), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT20}; nothing of them is printed (commit it, then --read held20)`); return 0; }
    if (est) { const sum = summarize(runs, arms); out(""); out(table(sum, title20, arms)); out(verdictText20(judge20(sum, runs))); return 0; }
    const sum = summarize(runs);
    out(""); out(table(sum, `ladder 12, 8, 6, 3 m (raised by |c| x ${C.T_TURN.toFixed(1)} s for the margin arms), 260 s a flight, crab clamp ${C.CRAB_MAX}`)); out(verdictText(judge(sum)));
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
