// WebGLEngine/tools/ship/subShipRouteStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 21 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, the gate is tools/ship/subShipRouteStudy-selfcheck.mjs)
//
// A WIDER BERTH FOR THE SHIPS IN THE ROUTE: flies the reference, the fixed caps @2.5 and @1.5 and the route arms of brain/subShipRouteNav.mjs on missions of 900 to 1,050 m with a 1,200 s limit and reads the registered verdict.
//   node tools/ship/subShipRouteStudy.mjs --set dev [--seeds N]                    DEV (30 missions from seed 1; the three base arms and the eight grid cells): the sanity run; prints the cell the registered rule designates; not a result
//   node tools/ship/subShipRouteStudy.mjs --set held21 --cell ARM [--seeds N] [--write]   HELD21 (60 missions from seed 20,121), READ ONCE; ARM is the cell DEV designated (for example route@10/45); --write puts every flight in brain/subShipRouteHeld21.jsonl and refuses a second time
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/subShipRouteNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as SB from "../../brain/subMissionNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subShipRouteHeld21.jsonl", SETS = Object.freeze({ dev: { first: A.DEV_FIRST, n: A.DEV_N }, held21: { first: A.HELD_FIRST, n: A.HELD_N } });
export const THRESH = Object.freeze({ fewer: 5, slack: 2, energyOut: 3 }), CONTROL_MISSIONS = 5, CONTROL_SECONDS = 450, BASE = E.armOf(2.5), SLOW = E.armOf(1.5);
export const pilot = (s, t, c) => AP.decide(s, t, c);
/** The arms of a set: DEV flies the eight grid cells as well; HELD21 the one cell DEV designated. */
export const armsFor = (set, cell) => (set === "dev" ? [...A.HELD_BASE, ...A.GRID] : [...A.HELD_BASE, cell]);
const allArms = Object.freeze([...A.HELD_BASE, A.routeArm(...Object.values(A.CONTROL)), ...A.GRID]);
const isRoute = (a) => A.parseRoute(a) !== null;

/** { arm: { n, complete, energyOut, collided, hitShip, hitBerg, left, timeout, other, medianTime, medianEnergy, jPerM, legs } } */
export function summarize(runs) {
    const cells = {};
    for (const arm of allArms) {
        const rs = runs.filter((r) => r.arm === arm);
        if (!rs.length) continue;
        const count = (s) => rs.filter((r) => r.status === s).length, done = rs.filter((r) => r.complete), path_ = rs.reduce((a, r) => a + r.path, 0);
        cells[arm] = { n: rs.length, complete: done.length, energyOut: count("energy-out"), collided: count("collided"), hitShip: rs.filter((r) => r.hit === "ship").length, hitBerg: rs.filter((r) => r.hit === "berg").length, left: count("left"), timeout: count("timeout"), other: rs.filter((r) => !E.OUTCOMES.includes(r.status)).length,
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
/** The same cells over the two halves of the window by mission chord (at or below the median chord, above it): { low, high, split }. Labelled post hoc. */
export function byChord(runs) {
    const chords = [...new Map(runs.map((r) => [r.seed, r.chord])).values()], split = chords.length ? median(chords) : NaN;
    return { split, low: summarize(runs.filter((r) => r.chord <= split)), high: summarize(runs.filter((r) => r.chord > split)) };
}
/**
 * The verdict and P1 to P9 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 21"). `cell` is the designated arm (DEV's), `controlsOk` the checks. R1: the cell's collisions are at least THRESH.fewer fewer than the fixed @2.5's. R2: it completes at least @2.5's count less THRESH.slack.
 * R3: it ends energy-out on at most THRESH.energyOut. SUPPORTED iff all three, PARTLY SUPPORTED iff one or two, NOT SUPPORTED otherwise. P1 controls held, P2 R1, P3 R2, P4 R3, P5 SUPPORTED, P6 the designated extra is 10 or 20 m,
 * P7 the cell collides less than @2.5 (any reduction), P8 its median time of the completed missions is longer than @2.5's, P9 its left-the-region count is higher than @2.5's. A missing cell is a miss, never a throw.
 */
export function judge(cells, cell, controlsOk = true) {
    const d = cells[cell], b = cells[BASE], p = isRoute(cell) ? A.parseRoute(cell) : null;
    const s1 = !!d && !!b && d.collided <= b.collided - THRESH.fewer, s2 = !!d && !!b && d.complete >= b.complete - THRESH.slack, s3 = !!d && d.energyOut <= THRESH.energyOut;
    const n = [s1, s2, s3].filter(Boolean).length, verdict = n === 3 ? "SUPPORTED" : n >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const e = { P1: !!controlsOk, P2: s1, P3: s2, P4: s3, P5: verdict === "SUPPORTED", P6: !!p && (p.extra === 10 || p.extra === 20), P7: !!d && !!b && d.collided < b.collided, P8: !!d && !!b && d.medianTime > b.medianTime, P9: !!d && !!b && d.left > b.left };
    return { s1, s2, s3, verdict, e };
}
const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function table(cells, title) {
    const L = [title, `  ${"arm".padEnd(30)} ${"n".padStart(3)} ${"done".padStart(4)} ${"nrg".padStart(4)} ${"coll".padStart(4)} ${"ship".padStart(4)} ${"berg".padStart(4)} ${"left".padStart(4)} ${"tmo".padStart(4)} ${"t(s)".padStart(6)} ${"MJ".padStart(5)} ${"J/m".padStart(6)}`];
    for (const arm of allArms) { const c = cells[arm]; if (c) L.push(`  ${arm.padEnd(30)} ${String(c.n).padStart(3)} ${String(c.complete).padStart(4)} ${String(c.energyOut).padStart(4)} ${String(c.collided).padStart(4)} ${String(c.hitShip).padStart(4)} ${String(c.hitBerg).padStart(4)} ${String(c.left).padStart(4)} ${String(c.timeout).padStart(4)} ${f(c.medianTime).padStart(6)} ${f(c.medianEnergy / 1e6, 2).padStart(5)} ${f(c.jPerM).padStart(6)}`); }
    return L.join("\n");
}
/** The paired lines: the base and slow fixed arms and the designated cell against the reference, and the cell against the base and the slow arm. */
export function pairedLines(runs, cell) {
    const L = [BASE, SLOW, ...(cell ? [cell] : [])].filter((x) => runs.some((r) => r.arm === x)).map((x) => { const p = paired(runs, x); return `  ${x.padEnd(30)} against the reference: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`; });
    if (cell) for (const b of [BASE, SLOW]) { const p = paired(runs, cell, b); L.push(`  ${cell.padEnd(30)} against ${b.slice(E.BASE_ARM.length).padEnd(5)}: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`); }
    return L;
}
export function verdictText(j, cell) {
    return [`designated cell ${cell} (DEV's): R1 ${j.s1 ? "HOLDS" : "FAILS"}, R2 ${j.s2 ? "HOLDS" : "FAILS"}, R3 ${j.s3 ? "HOLDS" : "FAILS"} -> ${j.verdict}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
}
const same = (a, b) => { const g = (r) => { const { arm, cap, extra, horizon, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); }; return g(a) === g(b); };
/**
 * The checks. On CONTROL_MISSIONS DEV missions at the 450 s limit: the control cell (0 m, 30 s) is subEnergyNav.flyCapped's @2.5 flight; the reference, @2.5 and @1.5 in the new loop are flyCapped's flights; the reference and @2.5 are subMissionNav.flyMission's;
 * { ok, checked, bad }.
 */
export function controlCheck(flyS = A.flyRoute, flyE = E.flyCapped, flyB = SB.flyMission, missions = E.missions(A.DEV_FIRST, CONTROL_MISSIONS).placed) {
    const bad = []; let checked = 0; const opt = { seconds: CONTROL_SECONDS }, ctl = A.routeArm(A.CONTROL.extra, A.CONTROL.horizon);
    for (const m of missions) {
        checked++; if (!same(flyS(pilot, m, ctl, opt), flyE(pilot, m, BASE, opt))) bad.push(`${ctl} seed ${m.seed}`);
        for (const arm of A.HELD_BASE) { checked++; if (!same(flyS(pilot, m, arm, opt), flyE(pilot, m, arm, opt))) bad.push(`${arm} seed ${m.seed}`); }
        for (const arm of [E.REFERENCE, SB.DESIGNATED]) { checked++; if (!same(flyS(pilot, m, arm, opt), flyB(pilot, m, arm))) bad.push(`${arm} (flyMission) seed ${m.seed}`); }
    }
    return { ok: bad.length === 0 && checked > 0, checked, bad };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((p) => fs.existsSync(p)), fly = io.fly || A.flyRoute, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false, cell: null };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subShipRouteStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subShipRouteStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else if (a === "--cell") { const v = argv[++i]; if (!A.GRID.includes(v)) { err(`subShipRouteStudy: --cell needs one of ${A.GRID.join(", ")}`); return 2; } o.cell = v; }
        else { err(`subShipRouteStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.set === "held21" && o.cell === null) { err("subShipRouteStudy: --set held21 needs --cell ARM (the cell DEV designated)"); return 2; }
    if (o.write && o.set !== "held21") { err("subShipRouteStudy: --write goes with --set held21 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUT))) { err(`subShipRouteStudy: ${OUT} exists: HELD21 is read once and is not flown again`); return 2; }
    const S0 = SETS[o.set], ms = (io.missions || E.missions)(S0.first, o.seeds || S0.n), arms = armsFor(o.set, o.cell), runs = [];
    out(`${o.set.toUpperCase()} set: ${ms.placed.length} missions of ${E.WINDOW[0]} to ${E.WINDOW[1]} m (skipped seeds: ${ms.skipped.length}${ms.short ? ", SHORT" : ""}), ${arms.length} arms, ${E.SECONDS_ENERGY} s a mission`);
    for (const m of ms.placed) for (const arm of arms) runs.push({ ...fly(pilot, m, arm), draws: m.draws });
    const ctl = controls(), cells = summarize(runs), cell = o.cell ?? A.chooseCell(runs);
    out(""); out(table(cells, "completed (done), energy-out (nrg), collided with a ship or a berg, left, timeout; median time and energy of the completed missions; J/m realised"));
    out(""); out(ctl.ok ? `controls: the control cell and the fixed arms are subEnergyNav.flyCapped's flights, the reference and @2.5 are subMissionNav.flyMission's (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out("paired by mission, completed (exact sign test p; labelled post hoc):"); for (const l of pairedLines(runs, o.set === "held21" ? cell : null)) out(l);
    const bc = byChord(runs); out(`by chord (split at the median ${f(bc.split)} m; labelled post hoc):`); out(table(bc.low, "  chord at or below the split")); out(table(bc.high, "  chord above the split"));
    if (o.set === "dev") out(`DEV designates: ${cell} (most completed among the grid cells, ties to the fewer collisions, then the smaller extra, then the smaller horizon; completed/collided ${A.GRID.map((g) => `${g}: ${cells[g]?.complete ?? "-"}/${cells[g]?.collided ?? "-"}`).join(", ")})`);
    else { out(""); out(verdictText(judge(cells, cell, ctl.ok), cell).join("\n")); }
    if (o.write) { writeFile(path.join(ENG, OUT), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUT}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
