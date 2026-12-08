// WebGLEngine/tools/ship/subEnergyAdaptiveStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 19 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subEnergyAdaptiveStudy-selfcheck.mjs)
//
// A CAP THAT FOLLOWS THE CHARGE: flies the reference, the fixed caps @2.5, @2.0 and @1.5 and the adaptive arm of brain/subEnergyAdaptiveNav.mjs on missions of 900 to 1,050 m with a 1,200 s limit and reads the registered verdict.
//   node tools/ship/subEnergyAdaptiveStudy.mjs --set dev [--seeds N]                      DEV (30 missions from seed 1; the five arms and the three margins): the sanity run; prints the margin the registered rule designates; not a result
//   node tools/ship/subEnergyAdaptiveStudy.mjs --set held19 --margin M [--seeds N] [--write]   HELD19 (60 missions from seed 20,001), READ ONCE; M is the margin DEV designated; --write puts every flight in brain/subEnergyHeld19.jsonl and refuses a second time
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/subEnergyAdaptiveNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subEnergyHeld19.jsonl", SETS = Object.freeze({ dev: { first: A.DEV_FIRST, n: A.DEV_N }, held19: { first: A.HELD_FIRST, n: A.HELD_N } });
export const THRESH = Object.freeze({ energyOut: 3, gainRef: 20 }), CONTROL_MISSIONS = 5, CONTROL_SECONDS = 450, SLOW = E.armOf(1.5), BEST_FIXED_ARMS = Object.freeze(A.FIXED.map(E.armOf));
export const pilot = (s, t, c) => AP.decide(s, t, c);
/** The arms of a set: DEV flies the three adaptive margins as well; HELD19 the one margin DEV designated. */
export const armsFor = (set, margin) => (set === "dev" ? [...A.HELD_ARMS, ...A.MARGINS.map(A.adaptArm)] : [...A.HELD_ARMS, A.adaptArm(margin)]);
const allArms = Object.freeze([...A.HELD_ARMS, ...A.MARGINS.map(A.adaptArm)]);

/** { arm: { n, complete, energyOut, collided, left, timeout, other, medianTime, medianEnergy, jPerM, legs } } */
export function summarize(runs) {
    const cells = {};
    for (const arm of allArms) {
        const rs = runs.filter((r) => r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.complete), path_ = rs.reduce((a, r) => a + r.path, 0);
        cells[arm] = { n: rs.length, complete: done.length, energyOut: count("energy-out"), collided: count("collided"), left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !E.OUTCOMES.includes(r.status)).length,
            medianTime: done.length ? median(done.map((r) => r.t)) : NaN, medianEnergy: done.length ? median(done.map((r) => r.energyUsed)) : NaN, jPerM: path_ > 0 ? rs.reduce((a, r) => a + r.energyUsed, 0) / path_ : NaN, legs: rs.reduce((a, r) => a + r.legs, 0) / rs.length };
    }
    return cells;
}
/** Completed-mission gained / lost of `arm` against `base` over the missions both flew, with the exact sign test. */
export function paired(runs, arm, base = E.REFERENCE) {
    const by = (a) => new Map(runs.filter((r) => r.arm === a).map((r) => [r.seed, r.complete]));
    const X = by(arm), B = by(base); let gained = 0, lost = 0;
    for (const [seed, rx] of X) if (B.has(seed)) { if (rx && !B.get(seed)) gained++; else if (!rx && B.get(seed)) lost++; }
    return { gained, lost, p: signP(gained, lost) };
}
/** The share of an adaptive arm's ticks at each cap: { speed: share } over every flight of `arm` (empty for no ticks). */
export function capShare(runs, arm) {
    const tot = {}; let all = 0;
    for (const r of runs.filter((x) => x.arm === arm)) for (const [v, n] of Object.entries(r.capTicks || {})) { tot[v] = (tot[v] || 0) + n; all += n; }
    return Object.fromEntries(Object.entries(tot).map(([v, n]) => [v, n / all]));
}
/** The same cells over the two halves of the window by mission chord (at or below the median chord, above it): { low, high, split }. Labelled post hoc. */
export function byChord(runs) {
    const chords = [...new Map(runs.map((r) => [r.seed, r.chord])).values()], split = chords.length ? median(chords) : NaN;
    return { split, low: summarize(runs.filter((r) => r.chord <= split)), high: summarize(runs.filter((r) => r.chord > split)) };
}
/**
 * The verdict and E1 to E8 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 19"). `margin` is the designated margin (DEV's), `controlsOk` the checks. A1: the adaptive arm completes at least as many as the best of the three fixed arms. A2: its collisions are at most @1.5's.
 * A3: it ends energy-out on at most THRESH.energyOut. SUPPORTED iff all three, PARTLY SUPPORTED iff one or two, NOT SUPPORTED otherwise. E1 controls held, E2 A1, E3 A2, E4 A3, E5 SUPPORTED, E6 the designated margin is 1.25 or 1.4,
 * E7 the adaptive arm completes at least THRESH.gainRef more than the reference, E8 its median time of the completed missions is shorter than @1.5's. A missing cell is a miss, never a throw.
 */
export function judge(cells, margin, controlsOk = true) {
    const a = cells[A.adaptArm(margin)], r = cells[E.REFERENCE], slow = cells[SLOW], fixed = BEST_FIXED_ARMS.map((x) => cells[x]);
    const a1 = !!a && fixed.every(Boolean) && a.complete >= Math.max(...fixed.map((c) => c.complete)), a2 = !!a && !!slow && a.collided <= slow.collided, a3 = !!a && a.energyOut <= THRESH.energyOut;
    const n = [a1, a2, a3].filter(Boolean).length, verdict = n === 3 ? "SUPPORTED" : n >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const e = { E1: !!controlsOk, E2: a1, E3: a2, E4: a3, E5: verdict === "SUPPORTED", E6: margin === 1.25 || margin === 1.4, E7: !!a && !!r && a.complete - r.complete >= THRESH.gainRef, E8: !!a && !!slow && a.medianTime < slow.medianTime };
    return { a1, a2, a3, verdict, e };
}
const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function table(cells, title) {
    const L = [title, `  ${"arm".padEnd(30)} ${"n".padStart(3)} ${"done".padStart(4)} ${"nrg".padStart(4)} ${"coll".padStart(4)} ${"left".padStart(4)} ${"tmo".padStart(4)} ${"t(s)".padStart(6)} ${"MJ".padStart(5)} ${"J/m".padStart(6)} ${"legs".padStart(5)}`];
    for (const arm of allArms) { const c = cells[arm]; if (c) L.push(`  ${arm.padEnd(30)} ${String(c.n).padStart(3)} ${String(c.complete).padStart(4)} ${String(c.energyOut).padStart(4)} ${String(c.collided).padStart(4)} ${String(c.left).padStart(4)} ${String(c.timeout).padStart(4)} ${f(c.medianTime).padStart(6)} ${f(c.medianEnergy / 1e6, 2).padStart(5)} ${f(c.jPerM).padStart(6)} ${f(c.legs, 2).padStart(5)}`); }
    return L.join("\n");
}
/** The paired lines of the arms flown against the reference. */
export function pairedLines(runs, adapt) {
    const L = [E.armOf(2.5), E.armOf(2), SLOW, ...(adapt ? [adapt] : [])].filter((x, i, a) => runs.some((r) => r.arm === x) && a.indexOf(x) === i).map((x) => { const p = paired(runs, x); return `  ${x.padEnd(30)} against the reference: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`; });
    if (adapt) for (const b of BEST_FIXED_ARMS) { const p = paired(runs, adapt, b); L.push(`  ${adapt.padEnd(30)} against ${b.slice(E.BASE_ARM.length).padEnd(5)}: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`); }
    return L;
}
export function verdictText(j, margin) {
    return [`designated margin ${margin} (DEV's): A1 ${j.a1 ? "HOLDS" : "FAILS"}, A2 ${j.a2 ? "HOLDS" : "FAILS"}, A3 ${j.a3 ? "HOLDS" : "FAILS"} -> ${j.verdict}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
}
const same = (a, b) => { const g = (r) => { const { arm, cap, margin, capTicks, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); }; return g(a) === g(b); };
/**
 * The checks. On CONTROL_MISSIONS DEV missions: the reference and the three fixed arms in the adaptive loop are subEnergyNav.flyCapped's flights at the 450 s limit; the reference and @2.5 there are subMissionNav.flyMission's; the adaptive arm with every
 * joules-a-metre of zero flies the reference and with every one huge flies @1.5. { ok, checked, bad }.
 */
export function controlCheck(flyA = A.flyAdaptive, flyE = E.flyCapped, flyB = SB.flyMission, missions = E.missions(A.DEV_FIRST, CONTROL_MISSIONS).placed) {
    const bad = []; let checked = 0;
    const opt = { seconds: CONTROL_SECONDS }, zero = Object.fromEntries(A.SPEEDS.map((v) => [v, 0])), huge = Object.fromEntries(A.SPEEDS.map((v) => [v, 1e12]));
    for (const m of missions) {
        for (const arm of A.HELD_ARMS) { checked++; if (!same(flyA(pilot, m, arm, opt), flyE(pilot, m, arm, opt))) bad.push(`${arm} seed ${m.seed}`); }
        for (const arm of [E.REFERENCE, SB.DESIGNATED]) { checked++; if (!same(flyA(pilot, m, arm, opt), flyB(pilot, m, arm))) bad.push(`${arm} (flyMission) seed ${m.seed}`); }
        checked++; if (!same(flyA(pilot, m, A.adaptArm(1.25), { ...opt, jt: zero }), flyE(pilot, m, E.REFERENCE, opt))) bad.push(`adaptive, zero joules, seed ${m.seed}`);
        checked++; if (!same(flyA(pilot, m, A.adaptArm(1.25), { ...opt, jt: huge }), flyE(pilot, m, SLOW, opt))) bad.push(`adaptive, huge joules, seed ${m.seed}`);
    }
    return { ok: bad.length === 0 && checked > 0, checked, bad };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((p) => fs.existsSync(p)), fly = io.fly || A.flyAdaptive, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false, margin: null };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subEnergyAdaptiveStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subEnergyAdaptiveStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--margin") { const v = Number(argv[++i]); if (!A.MARGINS.includes(v)) { err(`subEnergyAdaptiveStudy: --margin needs one of ${A.MARGINS.join(", ")}`); return 2; } o.margin = v; }
        else { err(`subEnergyAdaptiveStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.set === "held19" && o.margin === null) { err("subEnergyAdaptiveStudy: --set held19 needs --margin M (the margin DEV designated)"); return 2; }
    if (o.write && o.set !== "held19") { err("subEnergyAdaptiveStudy: --write goes with --set held19 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subEnergyAdaptiveStudy: ${OUT} exists: HELD19 is read once and is not flown again`); return 2; }
    const S0 = SETS[o.set], ms = (io.missions || E.missions)(S0.first, o.seeds || S0.n), arms = armsFor(o.set, o.margin), runs = [];
    out(`${o.set.toUpperCase()} set: ${ms.placed.length} missions of ${E.WINDOW[0]} to ${E.WINDOW[1]} m (skipped seeds: ${ms.skipped.length}${ms.short ? ", SHORT" : ""}), ${arms.length} arms, ${E.SECONDS_ENERGY} s a mission`);
    for (const m of ms.placed) for (const arm of arms) runs.push({ ...fly(pilot, m, arm), draws: m.draws });
    const ctl = controls(), cells = summarize(runs), margin = o.margin ?? A.chooseMargin(runs), adapt = margin === null ? null : A.adaptArm(margin);
    out(""); out(table(cells, "completed (done), energy-out (nrg), collided, left, timeout; median time and energy of the completed missions; J/m realised over all flights"));
    out(""); out(ctl.ok ? `controls: the fixed arms are subEnergyNav.flyCapped's flights, the reference and @2.5 are subMissionNav.flyMission's, the rule's two limits fly the reference and @1.5 (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out("paired by mission, completed (exact sign test p; labelled post hoc):"); for (const l of pairedLines(runs, o.set === "held19" ? adapt : null)) out(l);
    for (const x of arms.filter((a) => A.marginOf(a) !== null)) out(`cap share of ${x} (share of ticks at each cap, post hoc): ${Object.entries(capShare(runs, x)).sort((p, q) => q[0] - p[0]).map(([v, s]) => `${v} ${(100 * s).toFixed(1)}%`).join(", ")}`);
    const bc = byChord(runs); out(`by chord (split at the median ${f(bc.split)} m; labelled post hoc):`); out(table(bc.low, "  chord at or below the split")); out(table(bc.high, "  chord above the split"));
    if (o.set === "dev") out(`DEV designates: margin ${margin} (most completed among the adaptive arms, ties to the smaller; completed ${A.MARGINS.map((m) => `${m}: ${cells[A.adaptArm(m)]?.complete ?? "-"}`).join(", ")})`);
    else { out(""); out(verdictText(judge(cells, margin, ctl.ok), margin).join("\n")); }
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
