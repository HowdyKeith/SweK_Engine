// WebGLEngine/tools/ship/subAvoidMissionStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 22 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subAvoidMissionStudy-selfcheck.mjs)
//
// THE TURN-AWAY RULE IN THE ENERGY MISSIONS: flies the reference, the fixed caps @2.5 and @1.5 and the arm avoid@2.5 of brain/subAvoidMissionNav.mjs on missions of 900 to 1,050 m with a 1,200 s limit and reads the registered verdict.
//   node tools/ship/subAvoidMissionStudy.mjs --set dev [--seeds N]                    DEV (30 missions from seed 1; the four arms): the sanity run; not a result
//   node tools/ship/subAvoidMissionStudy.mjs --set held22|held23 [--seeds N] [--write]   HELD22 (60 missions from seed 20,181) or HELD23 (60 from seed 20,241, FOLLOW-UP 23), each READ ONCE; --write puts every flight in the set's own file (brain/subAvoidMissionHeld22.jsonl or ...Held23.jsonl) and refuses a second time
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subAvoidMissionHeld22.jsonl", OUTS = Object.freeze({ held22: OUT, held23: "brain/subAvoidMissionHeld23.jsonl" }), HELD23_FIRST = 20241;
export const SETS = Object.freeze({ dev: { first: A.DEV_FIRST, n: A.DEV_N }, held22: { first: A.HELD_FIRST, n: A.HELD_N }, held23: { first: HELD23_FIRST, n: A.HELD_N } });
export const DESIGNATED = A.DESIGNATED;
export const THRESH = Object.freeze({ fewer: 5, slack: 2, energyOut: 3 }), CONTROL_MISSIONS = 5, CONTROL_SECONDS = 450, BASE = E.armOf(2.5), SLOW = E.armOf(1.5);
export const pilot = (s, t, c) => AP.decide(s, t, c);
/** The arms of a set: the reference, @2.5, @1.5 and avoid@2.5, on DEV and on HELD22. */
export const armsFor = () => [...A.HELD_ARMS];
const allArms = A.HELD_ARMS;

/** { arm: { n, complete, energyOut, collided, hitShip, hitBerg, left, timeout, other, medianTime, medianEnergy, jPerM, legs, pathOverChord (median, completed), fires, turns, stuck, stuckShare (stuck over fires) } } */
export function summarize(runs) {
    const cells = {};
    for (const arm of allArms) {
        const rs = runs.filter((r) => r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.complete), path_ = rs.reduce((a, r) => a + r.path, 0);
        cells[arm] = { n: rs.length, complete: done.length, energyOut: count("energy-out"), collided: count("collided"), hitShip: rs.filter((r) => r.hit === "ship").length, hitBerg: rs.filter((r) => r.hit === "berg").length, left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !E.OUTCOMES.includes(r.status)).length,
            medianTime: done.length ? median(done.map((r) => r.t)) : NaN, medianEnergy: done.length ? median(done.map((r) => r.energyUsed)) : NaN, jPerM: path_ > 0 ? rs.reduce((a, r) => a + r.energyUsed, 0) / path_ : NaN, legs: rs.reduce((a, r) => a + r.legs, 0) / rs.length,
            pathOverChord: done.length ? median(done.map((r) => r.path / r.chord)) : NaN, fires: rs.reduce((a, r) => a + (r.fires || 0), 0), turns: rs.reduce((a, r) => a + (r.turns || 0), 0), stuck: rs.reduce((a, r) => a + (r.stuck || 0), 0), stuckShare: NaN };
        cells[arm].stuckShare = cells[arm].fires > 0 ? cells[arm].stuck / cells[arm].fires : NaN;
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
/** The same cells over the two halves of the window by mission chord (at or below the median chord, above it): { low, high, split }. Labelled post hoc. */
export function byChord(runs) {
    const chords = [...new Map(runs.map((r) => [r.seed, r.chord])).values()], split = chords.length ? median(chords) : NaN;
    return { split, low: summarize(runs.filter((r) => r.chord <= split)), high: summarize(runs.filter((r) => r.chord > split)) };
}
/**
 * The verdict and Q1 to Q9 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 22"). `controlsOk` is the checks. V1: avoid@2.5's collisions are at least THRESH.fewer fewer than the fixed @2.5's. V2: it completes at least @2.5's count less THRESH.slack. V3: it ends energy-out on at most THRESH.energyOut.
 * SUPPORTED iff all three, PARTLY SUPPORTED iff one or two, NOT SUPPORTED otherwise. Q1 controls held, Q2 V1, Q3 V2, Q4 V3, Q5 SUPPORTED, Q6 it collides less than @2.5 (any reduction), Q7 its median path over chord of the completed missions is higher than @2.5's,
 * Q8 its left-the-region count is at most @2.5's plus 3, Q9 its median energy of the completed missions is higher than @2.5's. A missing cell is a miss, never a throw.
 */
export function judge(cells, controlsOk = true) {
    const d = cells[DESIGNATED], b = cells[BASE];
    const s1 = !!d && !!b && d.collided <= b.collided - THRESH.fewer, s2 = !!d && !!b && d.complete >= b.complete - THRESH.slack, s3 = !!d && d.energyOut <= THRESH.energyOut;
    const n = [s1, s2, s3].filter(Boolean).length, verdict = n === 3 ? "SUPPORTED" : n >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const e = { Q1: !!controlsOk, Q2: s1, Q3: s2, Q4: s3, Q5: verdict === "SUPPORTED", Q6: !!d && !!b && d.collided < b.collided, Q7: !!d && !!b && d.pathOverChord > b.pathOverChord, Q8: !!d && !!b && d.left <= b.left + 3, Q9: !!d && !!b && d.medianEnergy > b.medianEnergy };
    return { s1, s2, s3, verdict, e };
}
const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function table(cells, title) {
    const L = [title, `  ${"arm".padEnd(30)} ${"n".padStart(3)} ${"done".padStart(4)} ${"nrg".padStart(4)} ${"coll".padStart(4)} ${"ship".padStart(4)} ${"berg".padStart(4)} ${"left".padStart(4)} ${"tmo".padStart(4)} ${"t(s)".padStart(6)} ${"MJ".padStart(5)} ${"J/m".padStart(6)} ${"p/c".padStart(5)} ${"fire".padStart(6)} ${"turn".padStart(6)} ${"stuk".padStart(6)}`];
    for (const arm of allArms) { const c = cells[arm]; if (c) L.push(`  ${arm.padEnd(30)} ${String(c.n).padStart(3)} ${String(c.complete).padStart(4)} ${String(c.energyOut).padStart(4)} ${String(c.collided).padStart(4)} ${String(c.hitShip).padStart(4)} ${String(c.hitBerg).padStart(4)} ${String(c.left).padStart(4)} ${String(c.timeout).padStart(4)} ${f(c.medianTime).padStart(6)} ${f(c.medianEnergy / 1e6, 2).padStart(5)} ${f(c.jPerM).padStart(6)} ${f(c.pathOverChord, 2).padStart(5)} ${String(c.fires).padStart(6)} ${String(c.turns).padStart(6)} ${String(c.stuck).padStart(6)}`); }
    return L.join("\n");
}
/** The paired lines: the base and slow fixed arms and the avoid arm against the reference, and the avoid arm against the base and the slow arm. */
export function pairedLines(runs, withAvoid = true) {
    const L = [BASE, SLOW, ...(withAvoid ? [DESIGNATED] : [])].filter((x) => runs.some((r) => r.arm === x)).map((x) => { const p = paired(runs, x); return `  ${x.padEnd(30)} against the reference: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`; });
    if (withAvoid && runs.some((r) => r.arm === DESIGNATED)) for (const b of [BASE, SLOW]) { const p = paired(runs, DESIGNATED, b); L.push(`  ${DESIGNATED.padEnd(30)} against ${b.slice(E.BASE_ARM.length).padEnd(5)}: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`); }
    return L;
}
export function verdictText(j) {
    return [`${DESIGNATED}: V1 ${j.s1 ? "HOLDS" : "FAILS"}, V2 ${j.s2 ? "HOLDS" : "FAILS"}, V3 ${j.s3 ? "HOLDS" : "FAILS"} -> ${j.verdict}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
}
const same = (a, b) => { const g = (r) => { const { arm, cap, turn, fires, turns, stuck, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); }; return g(a) === g(b); };
/**
 * The checks. On CONTROL_MISSIONS DEV missions at the 450 s limit: the reference, @2.5 and @1.5 in the new loop are subEnergyNav.flyCapped's flights; the reference and @2.5 are subMissionNav.flyMission's. { ok, checked, bad }.
 */
export function controlCheck(flyS = A.flyAvoidMission, flyE = E.flyCapped, flyB = SB.flyMission, missions = E.missions(A.DEV_FIRST, CONTROL_MISSIONS).placed) {
    const bad = []; let checked = 0; const opt = { seconds: CONTROL_SECONDS };
    for (const m of missions) {
        for (const arm of [E.REFERENCE, BASE, SLOW]) { checked++; if (!same(flyS(pilot, m, arm, opt), flyE(pilot, m, arm, opt))) bad.push(`${arm} seed ${m.seed}`); }
        for (const arm of [E.REFERENCE, SB.DESIGNATED]) { checked++; if (!same(flyS(pilot, m, arm, opt), flyB(pilot, m, arm))) bad.push(`${arm} (flyMission) seed ${m.seed}`); }
    }
    return { ok: bad.length === 0 && checked > 0, checked, bad };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((p) => fs.existsSync(p)), fly = io.fly || A.flyAvoidMission, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subAvoidMissionStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subAvoidMissionStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subAvoidMissionStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && !OUTS[o.set]) { err("subAvoidMissionStudy: --write goes with --set held22 or held23 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUTS[o.set]))) { err(`subAvoidMissionStudy: ${OUTS[o.set]} exists: ${o.set.toUpperCase()} is read once and is not flown again`); return 2; }
    const S0 = SETS[o.set], ms = (io.missions || E.missions)(S0.first, o.seeds || S0.n), arms = armsFor(), runs = [];
    out(`${o.set.toUpperCase()} set: ${ms.placed.length} missions of ${E.WINDOW[0]} to ${E.WINDOW[1]} m (skipped seeds: ${ms.skipped.length}${ms.short ? ", SHORT" : ""}), ${arms.length} arms, ${E.SECONDS_ENERGY} s a mission`);
    for (const m of ms.placed) for (const arm of arms) runs.push({ ...fly(pilot, m, arm), draws: m.draws });
    const ctl = controls(), cells = summarize(runs);
    out(""); out(table(cells, "completed (done), energy-out (nrg), collided with a ship or a berg, left, timeout; median time and energy of the completed missions; J/m realised; median path over chord of the completed; the rule's fires, turns and stuck ticks"));
    out(""); out(ctl.ok ? `controls: the fixed arms are subEnergyNav.flyCapped's flights, the reference and @2.5 are subMissionNav.flyMission's (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out("paired by mission, completed (exact sign test p; labelled post hoc):"); for (const l of pairedLines(runs)) out(l);
    const bc = byChord(runs); out(`by chord (split at the median ${f(bc.split)} m; labelled post hoc):`); out(table(bc.low, "  chord at or below the split")); out(table(bc.high, "  chord above the split"));
    out(`the rule on ${DESIGNATED}: fires ${cells[DESIGNATED].fires}, turns ${cells[DESIGNATED].turns}, stuck ${cells[DESIGNATED].stuck} (stuck over fires ${f(100 * cells[DESIGNATED].stuckShare, 1)} %)`);
    if (o.set === "dev") out(`DEV sanity: the rule ${cells[DESIGNATED].fires > 0 && cells[DESIGNATED].turns > 0 ? "is NOT degenerate (it fires and turns)" : "IS DEGENERATE (it never fires or never turns): amend before the held set and write the amendment"}; DEV is not a result`);
    else { out(""); out(verdictText(judge(cells, ctl.ok)).join("\n")); }
    if (o.write) { writeFile(path.join(ENG, OUTS[o.set]), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUTS[o.set]}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
