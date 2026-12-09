// WebGLEngine/tools/ship/subAvoidStuckAudit.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 25 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, Step 1; the gate is tools/ship/subAvoidStuckAudit-selfcheck.mjs)
//
// THE STUCK AUDIT, post hoc and labelled so. Re-flies avoid@2.5 on the missions of HELD22 and HELD23 recorded `left` (deterministic: each flight must reproduce its record), keeps those on which the rule was stuck on at least one tick of the last WINDOW_S seconds (FOLLOW-UP 24's STUCK class), and on every stuck tick of the window asks conflictArc
// of the rule's 12 candidate offsets with the edge band off (ships and statics only) and of the WIDE offsets (105 to 180 degrees either side, the rule's step) with all three on. Class of an exit, by any stuck tick in the window and in this order: EDGE-ONLY (some offset within 90 degrees clears the ships and the statics;
// only the edge band refused it), WIDE (not that, but a wide offset clears all three), BOXED (neither). THE GATE FOR STEP 2: a class holds at least GATE_N exits. No flight is added to any set; nothing is written.
//   node tools/ship/subAvoidStuckAudit.mjs
// No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../../physics/mechanics/subModel6dof.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as AV from "../../brain/subAvoidNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as X from "./subAvoidExitAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const GATE_N = 6, CLASSES = Object.freeze(["EDGE-ONLY", "WIDE", "BOXED"]);
export const WIDE_OFFSETS = Object.freeze((() => { const o = []; for (let k = 7; k <= 12; k++) o.push(k * AV.AVOID_STEP, -k * AV.AVOID_STEP); return o; })());

/** What a stuck state offers: { edgeOnly (an offset of the rule's fan clears ships and statics with the edge band off), wide (a wide offset clears ships, statics and the edge) }. `conflict` is conflictArc's signature. */
export function stuckTick(p, sc, conflict = AV.conflictArc) {
    const c = (d, edge) => conflict(p.x, p.y, p.t, p.hc, p.h0 + d, sc.obstacles, sc.minDepth, { ships: true, statics: true, edge });
    return { edgeOnly: AV.OFFSETS.some((d) => !c(d, false)), wide: WIDE_OFFSETS.some((d) => !c(d, true)) };
}
/** The class of an exit from its stuck ticks' { edgeOnly, wide }: EDGE-ONLY when any tick is, else WIDE when any tick is, else BOXED. */
export const classify = (ticks) => (ticks.some((t) => t.edgeOnly) ? "EDGE-ONLY" : ticks.some((t) => t.wide) ? "WIDE" : "BOXED");
/** Re-fly one exit: { set, seed, reproduced, stuck (ticks in the window), cls (null with no stuck tick), edgeOnly, wide (ticks) }. */
export function auditOne(exit, mission, fly = A.flyAvoidMission, conflict = AV.conflictArc, dt = S.DT) {
    const sc = mission.scenario, all = [];
    const rec = fly(X.pilot, mission, A.DESIGNATED, { onTick: (p) => all.push({ stuck: p.choice.stuck, p: { x: p.x, y: p.y, t: p.tick * dt, hc: p.hc, h0: p.h0 } }) });
    const win = all.slice(-Math.round(X.WINDOW_S / dt)).filter((t) => t.stuck).map((t) => stuckTick(t.p, sc, conflict));
    return { set: exit.set, seed: exit.seed, reproduced: rec.status === "left" && rec.ticks === exit.ticks, stuck: win.length, cls: win.length ? classify(win) : null, edgeOnly: win.filter((t) => t.edgeOnly).length, wide: win.filter((t) => t.wide).length };
}
/** { counts per class, total (exits with a stuck tick), top (the class with most, ties by CLASSES order), opens (top at least GATE_N), notReproduced }. */
export function tally(rows) {
    const st = rows.filter((r) => r.cls), counts = Object.fromEntries(CLASSES.map((c) => [c, st.filter((r) => r.cls === c).length]));
    const top = CLASSES.reduce((b, c) => (counts[c] > counts[b] ? c : b), CLASSES[0]);
    return { counts, total: st.length, top, opens: counts[top] >= GATE_N, notReproduced: rows.filter((r) => !r.reproduced).length };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), read = io.read || ((p) => fs.readFileSync(path.join(ENG, p), "utf8")), fly = io.fly || A.flyAvoidMission, mk = io.missions || E.missions, conflict = io.conflict || AV.conflictArc;
    if (argv.length) { err(`subAvoidStuckAudit: takes no arguments (${JSON.stringify(argv[0])})`); return 2; }
    const rows = [];
    for (const { set, file, first } of X.FILES) {
        let text; try { text = read(file); } catch { err(`subAvoidStuckAudit: cannot read ${file}`); return 2; }
        const exits = X.exitsOf(text.split("\n").filter(Boolean).map((l) => JSON.parse(l)), set), placed = mk(first, 60).placed;
        for (const x of exits) { const m = placed.find((p) => p.seed === x.seed); if (!m) { err(`subAvoidStuckAudit: seed ${x.seed} of ${set} is not among the placed missions`); return 2; } rows.push(auditOne(x, m, fly, conflict)); }
    }
    const st = rows.filter((r) => r.cls), t = tally(rows);
    out(`STUCK AUDIT (post hoc): ${st.length} of ${rows.length} exits of avoid@2.5 in HELD22 and HELD23 were stuck on a tick of the last ${X.WINDOW_S} s`);
    out(`  ${"set".padEnd(6)} ${"seed".padStart(6)} ${"class".padEnd(9)} ${"stuk".padStart(5)} ${"edgO".padStart(5)} ${"wide".padStart(5)} repro`);
    for (const r of st) out(`  ${r.set.padEnd(6)} ${String(r.seed).padStart(6)} ${r.cls.padEnd(9)} ${String(r.stuck).padStart(5)} ${String(r.edgeOnly).padStart(5)} ${String(r.wide).padStart(5)} ${r.reproduced ? "yes" : "NO"}`);
    out(CLASSES.map((c) => `${c} ${t.counts[c]}`).join(", ") + ` of ${t.total}`);
    out(`largest class ${t.top} with ${t.counts[t.top]} (the gate: a class with at least ${GATE_N}): ${t.opens ? `STEP 2 OPENS for ${t.top}` : "STEP 2 STAYS CLOSED"}${t.notReproduced ? `; ${t.notReproduced} flight(s) did NOT reproduce their record` : ""}`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
