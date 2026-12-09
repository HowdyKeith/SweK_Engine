// WebGLEngine/tools/ship/subAvoidDirectionAudit.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 26 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, Step 1; the gate is tools/ship/subAvoidDirectionAudit-selfcheck.mjs)
//
// THE DIRECTION AUDIT, post hoc and labelled so. Re-flies avoid@2.5 on the missions of HELD22, HELD23 and HELD25 recorded `left` (each flight must reproduce its record), keeps those on which the rule was stuck on at least one tick of the last WINDOW_S seconds, and on every stuck tick takes the offsets of the rule's fan that clear the ships
// and the statics with the edge band OFF and measures each one's MARGIN: the smallest distance from the arc's whole-second points over the look to the nearest side of the region (negative when the arc leaves). An exit's best margin is the largest over those offsets and ticks. Class, in this order: ROOM (best margin at least ROOM_M),
// GRAZES (at least 0), LEAVES (below 0), BOXED (no offset clears the ships and the statics). THE GATE FOR STEP 2: a class holds at least GATE_N exits. No flight is added to any set; nothing is written.
//   node tools/ship/subAvoidDirectionAudit.mjs
// No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../../physics/mechanics/subModel6dof.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as AV from "../../brain/subAvoidNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import * as X from "./subAvoidExitAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const GATE_N = 8, ROOM_M = 10, CLASSES = Object.freeze(["ROOM", "GRAZES", "LEAVES", "BOXED"]);
export const FILES = Object.freeze([...X.FILES, { set: "held25", file: "brain/subAvoidStuckHeld25.jsonl", first: 20301 }]);

/** The margin of the arc from the current heading hc towards h: the smallest, over the whole seconds 0..SHIP_LOOK_S, of the distance to the nearest side of the region (negative outside it). */
export function margin(x, y, hc, h, arc = AV.arcPos, R = N.REGION) {
    let m = Infinity;
    for (let k = 0; k <= AV.SHIP_LOOK_S; k++) { const [px, py] = arc(x, y, hc, h, k, N.CRUISE); m = Math.min(m, px - R.x0, R.x1 - px, py - R.y0, R.y1 - py); }
    return m;
}
/** The best margin of a stuck state: the largest margin over the offsets that clear the ships and statics with the edge band off; -Infinity with none. `conflict` is conflictArc's signature, `arc` arcPos's. */
export function bestMargin(p, sc, conflict = AV.conflictArc, arc = AV.arcPos) {
    let best = -Infinity;
    for (const d of AV.OFFSETS) if (!conflict(p.x, p.y, p.t, p.hc, p.h0 + d, sc.obstacles, sc.minDepth, { ships: true, statics: true, edge: false })) best = Math.max(best, margin(p.x, p.y, p.hc, p.h0 + d, arc));
    return best;
}
/** The class of a best margin: ROOM at least ROOM_M, GRAZES at least 0, LEAVES below 0, BOXED when there is none (-Infinity). */
export const classOf = (m) => (m === -Infinity || Number.isNaN(m) ? "BOXED" : m >= ROOM_M ? "ROOM" : m >= 0 ? "GRAZES" : "LEAVES");
/** Re-fly one exit: { set, seed, reproduced, stuck (ticks in the window), best (the exit's best margin), cls (null with no stuck tick) }. */
export function auditOne(exit, mission, fly = A.flyAvoidMission, conflict = AV.conflictArc, arc = AV.arcPos, dt = S.DT) {
    const sc = mission.scenario, all = [];
    const rec = fly(X.pilot, mission, A.DESIGNATED, { onTick: (p) => all.push({ stuck: p.choice.stuck, p: { x: p.x, y: p.y, t: p.tick * dt, hc: p.hc, h0: p.h0 } }) });
    const st = all.slice(-Math.round(X.WINDOW_S / dt)).filter((t) => t.stuck), best = st.length ? Math.max(...st.map((t) => bestMargin(t.p, sc, conflict, arc))) : null;
    return { set: exit.set, seed: exit.seed, reproduced: rec.status === "left" && rec.ticks === exit.ticks, stuck: st.length, best, cls: best === null ? null : classOf(best) };
}
/** { counts per class, total (exits with a stuck tick), top (the class with most, ties by CLASSES order), opens (top at least GATE_N), notReproduced }. */
export function tally(rows) {
    const st = rows.filter((r) => r.cls), counts = Object.fromEntries(CLASSES.map((c) => [c, st.filter((r) => r.cls === c).length]));
    const top = CLASSES.reduce((b, c) => (counts[c] > counts[b] ? c : b), CLASSES[0]);
    return { counts, total: st.length, top, opens: counts[top] >= GATE_N, notReproduced: rows.filter((r) => !r.reproduced).length };
}
const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), read = io.read || ((p) => fs.readFileSync(path.join(ENG, p), "utf8")), fly = io.fly || A.flyAvoidMission, mk = io.missions || E.missions, conflict = io.conflict || AV.conflictArc, arc = io.arc || AV.arcPos;
    if (argv.length) { err(`subAvoidDirectionAudit: takes no arguments (${JSON.stringify(argv[0])})`); return 2; }
    const rows = [];
    for (const { set, file, first } of FILES) {
        let text; try { text = read(file); } catch { err(`subAvoidDirectionAudit: cannot read ${file}`); return 2; }
        const exits = X.exitsOf(text.split("\n").filter(Boolean).map((l) => JSON.parse(l)), set), placed = mk(first, 60).placed;
        for (const x of exits) { const m = placed.find((p) => p.seed === x.seed); if (!m) { err(`subAvoidDirectionAudit: seed ${x.seed} of ${set} is not among the placed missions`); return 2; } rows.push(auditOne(x, m, fly, conflict, arc)); }
    }
    const st = rows.filter((r) => r.cls), t = tally(rows);
    out(`DIRECTION AUDIT (post hoc): ${st.length} of ${rows.length} exits of avoid@2.5 in HELD22, HELD23 and HELD25 were stuck on a tick of the last ${X.WINDOW_S} s`);
    out(`  ${"set".padEnd(6)} ${"seed".padStart(6)} ${"class".padEnd(7)} ${"stuk".padStart(5)} ${"best m".padStart(8)} repro`);
    for (const r of st) out(`  ${r.set.padEnd(6)} ${String(r.seed).padStart(6)} ${r.cls.padEnd(7)} ${String(r.stuck).padStart(5)} ${f(r.best).padStart(8)} ${r.reproduced ? "yes" : "NO"}`);
    out(CLASSES.map((c) => `${c} ${t.counts[c]}`).join(", ") + ` of ${t.total}`);
    out(`largest class ${t.top} with ${t.counts[t.top]} (the gate: a class with at least ${GATE_N}): ${t.opens ? `STEP 2 OPENS for ${t.top}` : "STEP 2 STAYS CLOSED"}${t.notReproduced ? `; ${t.notReproduced} flight(s) did NOT reproduce their record` : ""}`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
