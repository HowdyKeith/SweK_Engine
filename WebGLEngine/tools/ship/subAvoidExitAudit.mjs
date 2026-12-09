// WebGLEngine/tools/ship/subAvoidExitAudit.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 24 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, Step 1; the gate is tools/ship/subAvoidExitAudit-selfcheck.mjs)
//
// THE EXIT AUDIT, post hoc and labelled so. Re-flies avoid@2.5 on the missions whose recorded outcome in HELD22 and HELD23 is `left` (the loop is deterministic: the flight must reproduce the record, which is checked) and classes each exit by the rule's state in the last WINDOW_S seconds before the
// vessel crossed the region's edge: QUIET-EDGE (the rule never fired in the window and the plan's own heading arc came within the edge band in the look), STUCK (the rule was stuck on at least one tick), TURNING (it turned and was never stuck), OTHER. THE GATE FOR STEP 2: the new arm is built only if QUIET-EDGE is
// at least GATE of the exits of both sets together. No flight is added to any set; nothing is written.
//   node tools/ship/subAvoidExitAudit.mjs
// No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../../physics/mechanics/subModel6dof.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as AV from "../../brain/subAvoidNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const WINDOW_S = 10, GATE = 0.5, CLASSES = Object.freeze(["QUIET-EDGE", "STUCK", "TURNING", "OTHER"]);
export const FILES = Object.freeze([{ set: "held22", file: "brain/subAvoidMissionHeld22.jsonl", first: 20181 }, { set: "held23", file: "brain/subAvoidMissionHeld23.jsonl", first: 20241 }]);
export const pilot = (s, t, c) => AP.decide(s, t, c);

/** The class of an exit from its last ticks ({ fired, turned, stuck, edge } each): QUIET-EDGE when none fired and any had the plan's arc in the band; STUCK when any was stuck; TURNING when any turned (none stuck); else OTHER. */
export function classify(ticks) {
    if (ticks.some((t) => t.stuck)) return "STUCK";
    if (!ticks.some((t) => t.fired)) return ticks.some((t) => t.edge) ? "QUIET-EDGE" : "OTHER";
    return ticks.some((t) => t.turned) ? "TURNING" : "OTHER";
}
/** The exits in a set's records: the avoid arm's flights that ended `left`, as { set, seed, ticks }. */
export const exitsOf = (records, set) => records.filter((r) => r.arm === A.DESIGNATED && r.status === "left").map((r) => ({ set, seed: r.seed, ticks: r.ticks }));
/** Re-fly one exit and class it: { set, seed, reproduced (status left and the recorded tick count), cls, fired, turned, stuck, edgeTicks (in the window), window (ticks) }. */
export function auditOne(exit, mission, fly = A.flyAvoidMission, conflict = AV.conflictArc, dt = S.DT) {
    const sc = mission.scenario, all = [];
    const rec = fly(pilot, mission, A.DESIGNATED, { onTick: (p) => all.push({ fired: p.choice.fired, turned: p.choice.turned, stuck: p.choice.stuck, edge: conflict(p.x, p.y, p.tick * dt, p.hc, p.h0, sc.obstacles, sc.minDepth, { ships: false, statics: false, edge: true }) }) });
    const n = Math.round(WINDOW_S / dt), win = all.slice(-n);
    return { set: exit.set, seed: exit.seed, reproduced: rec.status === "left" && rec.ticks === exit.ticks, cls: classify(win), fired: win.filter((t) => t.fired).length, turned: win.filter((t) => t.turned).length, stuck: win.filter((t) => t.stuck).length, edgeTicks: win.filter((t) => t.edge).length, window: win.length };
}
/** { counts per class, total, share of QUIET-EDGE, opens (QUIET-EDGE at least GATE of the exits, and at least one exit), notReproduced }. */
export function tally(rows) {
    const counts = Object.fromEntries(CLASSES.map((c) => [c, rows.filter((r) => r.cls === c).length])), total = rows.length, share = total ? counts["QUIET-EDGE"] / total : NaN;
    return { counts, total, share, opens: total > 0 && share >= GATE, notReproduced: rows.filter((r) => !r.reproduced).length };
}
const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), read = io.read || ((p) => fs.readFileSync(path.join(ENG, p), "utf8")), fly = io.fly || A.flyAvoidMission, mk = io.missions || E.missions;
    if (argv.length) { err(`subAvoidExitAudit: takes no arguments (${JSON.stringify(argv[0])})`); return 2; }
    const rows = [];
    for (const { set, file, first } of FILES) {
        let text; try { text = read(file); } catch { err(`subAvoidExitAudit: cannot read ${file}`); return 2; }
        const exits = exitsOf(text.split("\n").filter(Boolean).map((l) => JSON.parse(l)), set), placed = mk(first, 60).placed;
        for (const x of exits) { const m = placed.find((p) => p.seed === x.seed); if (!m) { err(`subAvoidExitAudit: seed ${x.seed} of ${set} is not among the placed missions`); return 2; } rows.push(auditOne(x, m, fly)); }
    }
    out(`EXIT AUDIT (post hoc): ${rows.length} exits of avoid@2.5 in HELD22 and HELD23, the last ${WINDOW_S} s before the edge`);
    out(`  ${"set".padEnd(6)} ${"seed".padStart(6)} ${"class".padEnd(10)} ${"fire".padStart(5)} ${"turn".padStart(5)} ${"stuk".padStart(5)} ${"edge".padStart(5)} repro`);
    for (const r of rows) out(`  ${r.set.padEnd(6)} ${String(r.seed).padStart(6)} ${r.cls.padEnd(10)} ${String(r.fired).padStart(5)} ${String(r.turned).padStart(5)} ${String(r.stuck).padStart(5)} ${String(r.edgeTicks).padStart(5)} ${r.reproduced ? "yes" : "NO"}`);
    const t = tally(rows);
    out(CLASSES.map((c) => `${c} ${t.counts[c]}`).join(", ") + ` of ${t.total}`);
    out(`QUIET-EDGE share ${f(100 * t.share, 1)} percent (the gate: at least ${100 * GATE} percent): STEP 2 ${t.opens ? "OPENS" : "STAYS CLOSED"}${t.notReproduced ? `; ${t.notReproduced} flight(s) did NOT reproduce their record` : ""}`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
