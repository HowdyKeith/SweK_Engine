// WebGLEngine/tools/ship/subEnergyStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 18 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subEnergyStudy-selfcheck.mjs)
//
// WHERE ENERGY BINDS, DOES A SLOWER VESSEL WIN?: flies the reference and the speed-capped arms of brain/subEnergyNav.mjs on missions of 900 to 1,050 m with a 1,200 s limit and reads the registered verdict.
//   node tools/ship/subEnergyStudy.mjs --set dev [--seeds N]                    DEV (30 missions from seed 1): the sanity run; prints the cap the registered rule designates; not a result
//   node tools/ship/subEnergyStudy.mjs --set held18 --cap C [--seeds N] [--write]  HELD18 (60 missions from seed 19,001), READ ONCE; C is the cap DEV designated; --write puts every flight in brain/subEnergyHeld18.jsonl and refuses a second time
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subEnergyHeld18.jsonl", SETS = Object.freeze({ dev: { first: E.DEV_FIRST, n: E.DEV_N }, held18: { first: E.HELD_FIRST, n: E.HELD_N } });
export const THRESH = Object.freeze({ gain: 10, energyOut: 3, collideSlack: 5, timeouts: 10 }), CONTROL_MISSIONS = 5, CONTROL_SECONDS = 450;
export const pilot = (s, t, c) => AP.decide(s, t, c);

/** { arm: { n, complete, energyOut, collided, left, timeout, other, collisions (collided), medianTime, medianEnergy (J, completed), jPerM (energy over path, all flights), legs (mean) } } */
export function summarize(runs) {
    const cells = {};
    for (const arm of E.ARMS) {
        const rs = runs.filter((r) => r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.complete), path_ = rs.reduce((a, r) => a + r.path, 0);
        cells[arm] = { n: rs.length, complete: done.length, energyOut: count("energy-out"), collided: count("collided"), left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !E.OUTCOMES.includes(r.status)).length,
            medianTime: done.length ? median(done.map((r) => r.t)) : NaN, medianEnergy: done.length ? median(done.map((r) => r.energyUsed)) : NaN, jPerM: path_ > 0 ? rs.reduce((a, r) => a + r.energyUsed, 0) / path_ : NaN, legs: rs.reduce((a, r) => a + r.legs, 0) / rs.length };
    }
    return cells;
}
/** Completed-mission gained / lost of `arm` against the reference over the missions both flew, with the exact sign test. */
export function paired(runs, arm) {
    const by = (a) => new Map(runs.filter((r) => r.arm === a).map((r) => [r.seed, r.complete]));
    const A = by(arm), B = by(E.REFERENCE); let gained = 0, lost = 0;
    for (const [seed, ra] of A) if (B.has(seed)) { if (ra && !B.get(seed)) gained++; else if (!ra && B.get(seed)) lost++; }
    return { gained, lost, p: signP(gained, lost) };
}
/** The same cells over the two halves of the window by mission chord (at or below the median chord, above it): { low, high, split }. Labelled post hoc. */
export function byChord(runs) {
    const chords = [...new Map(runs.map((r) => [r.seed, r.chord])).values()], split = chords.length ? median(chords) : NaN;
    return { split, low: summarize(runs.filter((r) => r.chord <= split)), high: summarize(runs.filter((r) => r.chord > split)) };
}
/**
 * The verdict and E1 to E8 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 18"). `cap` is the designated cap (DEV's), `controlsOk` the checks. Q1: designated completes at least THRESH.gain more than the reference. Q2: designated ends energy-out on at most THRESH.energyOut.
 * Q3: designated collisions at most the reference's plus THRESH.collideSlack. SUPPORTED iff all three, PARTLY SUPPORTED iff one or two, NOT SUPPORTED otherwise. E1 controls held, E2 Q1, E3 Q2, E4 Q3, E5 SUPPORTED, E6 the designated cap is 2.5 or 2.25,
 * E7 the completed count is not monotone in the cap (an interior cap, 2.75 to 2.0, beats both the 1.5 arm and the reference), E8 the 1.5 arm times out at least THRESH.timeouts times. A missing cell is a miss, never a throw.
 */
export function judge(cells, cap, controlsOk = true) {
    const d = cells[E.armOf(cap)], r = cells[E.REFERENCE], slow = cells[E.armOf(1.5)];
    const q1 = !!(d && r) && d.complete - r.complete >= THRESH.gain, q2 = !!d && d.energyOut <= THRESH.energyOut, q3 = !!(d && r) && d.collided <= r.collided + THRESH.collideSlack;
    const n = [q1, q2, q3].filter(Boolean).length, verdict = n === 3 ? "SUPPORTED" : n >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const interior = [2.75, 2.5, 2.25, 2.0].some((c) => cells[E.armOf(c)] && !!slow && !!r && cells[E.armOf(c)].complete > slow.complete && cells[E.armOf(c)].complete > r.complete);
    const e = { E1: !!controlsOk, E2: q1, E3: q2, E4: q3, E5: verdict === "SUPPORTED", E6: cap === 2.5 || cap === 2.25, E7: interior, E8: !!slow && slow.timeout >= THRESH.timeouts };
    return { q1, q2, q3, verdict, e };
}
const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function table(cells, title) {
    const L = [title, `  ${"arm".padEnd(30)} ${"n".padStart(3)} ${"done".padStart(4)} ${"nrg".padStart(4)} ${"coll".padStart(4)} ${"left".padStart(4)} ${"tmo".padStart(4)} ${"t(s)".padStart(6)} ${"MJ".padStart(5)} ${"J/m".padStart(6)} ${"legs".padStart(5)}`];
    for (const arm of E.ARMS) { const c = cells[arm]; if (c) L.push(`  ${arm.padEnd(30)} ${String(c.n).padStart(3)} ${String(c.complete).padStart(4)} ${String(c.energyOut).padStart(4)} ${String(c.collided).padStart(4)} ${String(c.left).padStart(4)} ${String(c.timeout).padStart(4)} ${f(c.medianTime).padStart(6)} ${f(c.medianEnergy / 1e6, 2).padStart(5)} ${f(c.jPerM).padStart(6)} ${f(c.legs, 2).padStart(5)}`); }
    return L.join("\n");
}
export function pairedLines(runs) {
    return E.CAPS.map((c) => { const p = paired(runs, E.armOf(c)); return `  @${String(c).padEnd(5)} against the reference: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`; });
}
export function verdictText(j, cap) {
    return [`designated cap @${cap} (DEV's): Q1 ${j.q1 ? "HOLDS" : "FAILS"}, Q2 ${j.q2 ? "HOLDS" : "FAILS"}, Q3 ${j.q3 ? "HOLDS" : "FAILS"} -> ${j.verdict}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
}
const same = (a, b) => a.status === b.status && a.ticks === b.ticks && a.path === b.path && a.energyUsed === b.energyUsed && a.t === b.t;
/** The checks: on CONTROL_MISSIONS DEV missions at the 450 s limit the reference and the 2.5 arm are subMissionNav.flyMission's flights; { ok, checked, bad }. */
export function controlCheck(flyOwn = E.flyCapped, flyB = SB.flyMission, missions = E.missions(E.DEV_FIRST, CONTROL_MISSIONS).placed) {
    const bad = []; let checked = 0;
    for (const m of missions) for (const arm of [E.REFERENCE, SB.DESIGNATED]) {
        checked++;
        if (!same(flyOwn(pilot, m, arm, { seconds: CONTROL_SECONDS }), flyB(pilot, m, arm))) bad.push(`${arm} seed ${m.seed}`);
    }
    return { ok: bad.length === 0 && checked > 0, checked, bad };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((p) => fs.existsSync(p)), fly = io.fly || E.flyCapped, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false, cap: null };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subEnergyStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subEnergyStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--cap") { const v = Number(argv[++i]); if (!E.CAPS.includes(v)) { err(`subEnergyStudy: --cap needs one of ${E.CAPS.join(", ")}`); return 2; } o.cap = v; }
        else { err(`subEnergyStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.set === "held18" && o.cap === null) { err("subEnergyStudy: --set held18 needs --cap C (the cap DEV designated)"); return 2; }
    if (o.write && o.set !== "held18") { err("subEnergyStudy: --write goes with --set held18 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subEnergyStudy: ${OUT} exists: HELD18 is read once and is not flown again`); return 2; }
    const S0 = SETS[o.set], ms = (io.missions || E.missions)(S0.first, o.seeds || S0.n), runs = [];
    out(`${o.set.toUpperCase()} set: ${ms.placed.length} missions of ${E.WINDOW[0]} to ${E.WINDOW[1]} m (skipped seeds: ${ms.skipped.length}${ms.short ? ", SHORT" : ""}), ${E.ARMS.length} arms, ${E.SECONDS_ENERGY} s a mission`);
    for (const m of ms.placed) for (const arm of E.ARMS) runs.push({ ...fly(pilot, m, arm), draws: m.draws });
    const ctl = controls(), cells = summarize(runs), cap = o.cap ?? E.chooseCap(runs);
    out(""); out(table(cells, "completed (done), energy-out (nrg), collided, left, timeout; median time and energy of the completed missions; J/m realised over all flights"));
    out(""); out(ctl.ok ? `controls: the reference and @2.5 at 450 s are subMissionNav.flyMission's flights (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out("paired by mission, completed (exact sign test p; labelled post hoc):"); for (const l of pairedLines(runs)) out(l);
    const bc = byChord(runs); out(`by chord (split at the median ${f(bc.split)} m; labelled post hoc):`); out(table(bc.low, "  chord at or below the split")); out(table(bc.high, "  chord above the split"));
    if (o.set === "dev") { out(`DEV designates: cap @${cap} (most completed among the capped arms, ties to the faster; reference excluded)`); } else { out(""); out(verdictText(judge(cells, cap, ctl.ok), cap).join("\n")); out(`completed by cap on HELD18: ${E.CAPS.map((c) => `@${c} ${cells[E.armOf(c)]?.complete ?? "-"}`).join(", ")}; the reference ${cells[E.REFERENCE]?.complete ?? "-"}`); }
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
