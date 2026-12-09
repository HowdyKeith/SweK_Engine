// WebGLEngine/tools/ship/subShipAwareStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 20 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subShipAwareStudy-selfcheck.mjs)
//
// SLOW EARLIER FOR THE SHIPS: flies the reference, the fixed caps @2.5 and @1.5 and the ship-aware arms of brain/subShipAwareNav.mjs on missions of 900 to 1,050 m with a 1,200 s limit and reads the registered verdict.
//   node tools/ship/subShipAwareStudy.mjs --set dev [--seeds N]                    DEV (30 missions from seed 1; the three base arms and the eight grid cells): the sanity run; prints the cell the registered rule designates; not a result
//   node tools/ship/subShipAwareStudy.mjs --set held20 --cell ARM [--seeds N] [--write]   HELD20 (60 missions from seed 20,061), READ ONCE; ARM is the cell DEV designated (for example ship@40/1.5); --write puts every flight in brain/subShipAwareHeld20.jsonl and refuses a second time
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/subShipAwareNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subShipAwareHeld20.jsonl", SETS = Object.freeze({ dev: { first: A.DEV_FIRST, n: A.DEV_N }, held20: { first: A.HELD_FIRST, n: A.HELD_N } });
export const THRESH = Object.freeze({ fewer: 5, slack: 2, energyOut: 3 }), CONTROL_MISSIONS = 5, CONTROL_SECONDS = 450, BASE = E.armOf(2.5), SLOW = E.armOf(1.5);
export const pilot = (s, t, c) => AP.decide(s, t, c);
/** The arms of a set: DEV flies the eight grid cells as well; HELD20 the one cell DEV designated. */
export const armsFor = (set, cell) => (set === "dev" ? [...A.HELD_BASE, ...A.GRID] : [...A.HELD_BASE, cell]);
const allArms = Object.freeze([...A.HELD_BASE, A.shipArm(...Object.values(A.CONTROL)), ...A.GRID]);
const isShip = (a) => A.parseShip(a) !== null;

/** { arm: { n, complete, energyOut, collided, hitShip, hitBerg, left, timeout, other, medianTime, medianEnergy, jPerM, legs, yieldShare (yield ticks over ticks) } } */
export function summarize(runs) {
    const cells = {};
    for (const arm of allArms) {
        const rs = runs.filter((r) => r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.complete), path_ = rs.reduce((a, r) => a + r.path, 0), ticks = rs.reduce((a, r) => a + r.ticks, 0);
        cells[arm] = { n: rs.length, complete: done.length, energyOut: count("energy-out"), collided: count("collided"), hitShip: rs.filter((r) => r.hit === "ship").length, hitBerg: rs.filter((r) => r.hit === "berg").length, left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !E.OUTCOMES.includes(r.status)).length,
            medianTime: done.length ? median(done.map((r) => r.t)) : NaN, medianEnergy: done.length ? median(done.map((r) => r.energyUsed)) : NaN, jPerM: path_ > 0 ? rs.reduce((a, r) => a + r.energyUsed, 0) / path_ : NaN, legs: rs.reduce((a, r) => a + r.legs, 0) / rs.length, yieldShare: ticks > 0 ? rs.reduce((a, r) => a + (r.yieldTicks || 0), 0) / ticks : NaN };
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
 * The verdict and E1 to E8 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 20"). `cell` is the designated arm (DEV's), `controlsOk` the checks. S1: the cell's collisions are at least THRESH.fewer fewer than the fixed @2.5's. S2: it completes at least @2.5's count less THRESH.slack.
 * S3: it ends energy-out on at most THRESH.energyOut. SUPPORTED iff all three, PARTLY SUPPORTED iff one or two, NOT SUPPORTED otherwise. E1 controls held, E2 S1, E3 S2, E4 S3, E5 SUPPORTED, E6 the designated range is 40 or 60 m,
 * E7 the cell collides less than @2.5 (any reduction), E8 its median time of the completed missions is longer than @2.5's. A missing cell is a miss, never a throw.
 */
export function judge(cells, cell, controlsOk = true) {
    const d = cells[cell], b = cells[BASE], p = isShip(cell) ? A.parseShip(cell) : null;
    const s1 = !!d && !!b && d.collided <= b.collided - THRESH.fewer, s2 = !!d && !!b && d.complete >= b.complete - THRESH.slack, s3 = !!d && d.energyOut <= THRESH.energyOut;
    const n = [s1, s2, s3].filter(Boolean).length, verdict = n === 3 ? "SUPPORTED" : n >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const e = { E1: !!controlsOk, E2: s1, E3: s2, E4: s3, E5: verdict === "SUPPORTED", E6: !!p && (p.range === 40 || p.range === 60), E7: !!d && !!b && d.collided < b.collided, E8: !!d && !!b && d.medianTime > b.medianTime };
    return { s1, s2, s3, verdict, e };
}
const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function table(cells, title) {
    const L = [title, `  ${"arm".padEnd(30)} ${"n".padStart(3)} ${"done".padStart(4)} ${"nrg".padStart(4)} ${"coll".padStart(4)} ${"ship".padStart(4)} ${"berg".padStart(4)} ${"left".padStart(4)} ${"tmo".padStart(4)} ${"t(s)".padStart(6)} ${"MJ".padStart(5)} ${"J/m".padStart(6)} ${"yld%".padStart(5)}`];
    for (const arm of allArms) { const c = cells[arm]; if (c) L.push(`  ${arm.padEnd(30)} ${String(c.n).padStart(3)} ${String(c.complete).padStart(4)} ${String(c.energyOut).padStart(4)} ${String(c.collided).padStart(4)} ${String(c.hitShip).padStart(4)} ${String(c.hitBerg).padStart(4)} ${String(c.left).padStart(4)} ${String(c.timeout).padStart(4)} ${f(c.medianTime).padStart(6)} ${f(c.medianEnergy / 1e6, 2).padStart(5)} ${f(c.jPerM).padStart(6)} ${f(100 * c.yieldShare, 1).padStart(5)}`); }
    return L.join("\n");
}
/** The paired lines: the base and slow fixed arms and the designated cell against the reference, and the cell against the base and the slow arm. */
export function pairedLines(runs, cell) {
    const L = [BASE, SLOW, ...(cell ? [cell] : [])].filter((x) => runs.some((r) => r.arm === x)).map((x) => { const p = paired(runs, x); return `  ${x.padEnd(30)} against the reference: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`; });
    if (cell) for (const b of [BASE, SLOW]) { const p = paired(runs, cell, b); L.push(`  ${cell.padEnd(30)} against ${b.slice(E.BASE_ARM.length).padEnd(5)}: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`); }
    return L;
}
export function verdictText(j, cell) {
    return [`designated cell ${cell} (DEV's): S1 ${j.s1 ? "HOLDS" : "FAILS"}, S2 ${j.s2 ? "HOLDS" : "FAILS"}, S3 ${j.s3 ? "HOLDS" : "FAILS"} -> ${j.verdict}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
}
const same = (a, b) => { const g = (r) => { const { arm, cap, range, speed, yieldTicks, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); }; return g(a) === g(b); };
/**
 * The checks. On CONTROL_MISSIONS DEV missions at the 450 s limit: the control cell (20 m, 2.0 m/s) is subEnergyNav.flyCapped's @2.5 flight; the reference, @2.5 and @1.5 in the new loop are flyCapped's flights; the reference and @2.5 are subMissionNav.flyMission's;
 * a range of 0 m flies the same flight as a range of 20 m. { ok, checked, bad }.
 */
export function controlCheck(flyS = A.flyShip, flyE = E.flyCapped, flyB = SB.flyMission, missions = E.missions(A.DEV_FIRST, CONTROL_MISSIONS).placed) {
    const bad = []; let checked = 0; const opt = { seconds: CONTROL_SECONDS }, ctl = A.shipArm(A.CONTROL.range, A.CONTROL.speed);
    for (const m of missions) {
        checked++; if (!same(flyS(pilot, m, ctl, opt), flyE(pilot, m, BASE, opt))) bad.push(`${ctl} seed ${m.seed}`);
        for (const arm of A.HELD_BASE) { checked++; if (!same(flyS(pilot, m, arm, opt), flyE(pilot, m, arm, opt))) bad.push(`${arm} seed ${m.seed}`); }
        for (const arm of [E.REFERENCE, SB.DESIGNATED]) { checked++; if (!same(flyS(pilot, m, arm, opt), flyB(pilot, m, arm))) bad.push(`${arm} (flyMission) seed ${m.seed}`); }
        checked++; if (!same(flyS(pilot, m, A.shipArm(0, 1.5), opt), flyS(pilot, m, A.shipArm(20, 1.5), opt))) bad.push(`range 0 against range 20, seed ${m.seed}`);
    }
    return { ok: bad.length === 0 && checked > 0, checked, bad };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((p) => fs.existsSync(p)), fly = io.fly || A.flyShip, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false, cell: null };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subShipAwareStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subShipAwareStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--cell") { const v = argv[++i]; if (!A.GRID.includes(v)) { err(`subShipAwareStudy: --cell needs one of ${A.GRID.join(", ")}`); return 2; } o.cell = v; }
        else { err(`subShipAwareStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.set === "held20" && o.cell === null) { err("subShipAwareStudy: --set held20 needs --cell ARM (the cell DEV designated)"); return 2; }
    if (o.write && o.set !== "held20") { err("subShipAwareStudy: --write goes with --set held20 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subShipAwareStudy: ${OUT} exists: HELD20 is read once and is not flown again`); return 2; }
    const S0 = SETS[o.set], ms = (io.missions || E.missions)(S0.first, o.seeds || S0.n), arms = armsFor(o.set, o.cell), runs = [];
    out(`${o.set.toUpperCase()} set: ${ms.placed.length} missions of ${E.WINDOW[0]} to ${E.WINDOW[1]} m (skipped seeds: ${ms.skipped.length}${ms.short ? ", SHORT" : ""}), ${arms.length} arms, ${E.SECONDS_ENERGY} s a mission`);
    for (const m of ms.placed) for (const arm of arms) runs.push({ ...fly(pilot, m, arm), draws: m.draws });
    const ctl = controls(), cells = summarize(runs), cell = o.cell ?? A.chooseCell(runs);
    out(""); out(table(cells, "completed (done), energy-out (nrg), collided with a ship or a berg, left, timeout; median time and energy of the completed missions; J/m realised; share of ticks the extra test slowed"));
    out(""); out(ctl.ok ? `controls: the control cell and the fixed arms are subEnergyNav.flyCapped's flights, the reference and @2.5 are subMissionNav.flyMission's, a range of 0 m is a range of 20 m (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out("paired by mission, completed (exact sign test p; labelled post hoc):"); for (const l of pairedLines(runs, o.set === "held20" ? cell : null)) out(l);
    const bc = byChord(runs); out(`by chord (split at the median ${f(bc.split)} m; labelled post hoc):`); out(table(bc.low, "  chord at or below the split")); out(table(bc.high, "  chord above the split"));
    if (o.set === "dev") out(`DEV designates: ${cell} (most completed among the grid cells, ties to the fewer collisions, then the smaller range, then the higher speed; completed/collided ${A.GRID.map((g) => `${g}: ${cells[g]?.complete ?? "-"}/${cells[g]?.collided ?? "-"}`).join(", ")})`);
    else { out(""); out(verdictText(judge(cells, cell, ctl.ok), cell).join("\n")); }
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
