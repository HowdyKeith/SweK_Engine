// WebGLEngine/tools/ship/subAvoidSteerAudit.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 27 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, Step 1; the gate is tools/ship/subAvoidSteerAudit-selfcheck.mjs)
//
// THE STEERING AUDIT, post hoc and labelled so. Re-flies avoid@2.5 on every mission of HELD22, HELD23, HELD25 and HELD26 recorded `left` (each flight must reproduce its record) and, on every tick of the last WINDOW_S seconds before the vessel crossed the edge, measures two margins with subAvoidDirectionAudit.margin's definition (the smallest distance
// from the arc's whole-second points over the look to the nearest side of the region, negative when the arc leaves): the PLAN's (the arc toward the plan's own heading h0) and the RULE's (the arc toward the heading the rule flew). Class, in this order: PLAN-OUT (the plan's margin is negative on at least half of the ticks), RULE-OUT (not that, and the rule's
// is negative on at least half), DRIFT (neither). THE GATE FOR STEP 2: a class holds MORE THAN HALF of the exits audited. No flight is added to any set; nothing is written.
//   node tools/ship/subAvoidSteerAudit.mjs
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
import * as D from "./subAvoidDirectionAudit.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const WINDOW_S = 30, HALF = 0.5, CLASSES = Object.freeze(["PLAN-OUT", "RULE-OUT", "DRIFT"]);
export const FILES = Object.freeze([...D.FILES, { set: "held26", file: "brain/subAvoidDirectionHeld26.jsonl", first: 20361 }]);

/** The class of an exit from its per-tick margins { plan, rule }: PLAN-OUT when the plan's is negative on at least HALF of the ticks, else RULE-OUT when the rule's is, else DRIFT. No ticks is DRIFT. */
export function classify(ticks) {
    const n = ticks.length, neg = (k) => ticks.filter((t) => t[k] < 0).length;
    if (n > 0 && neg("plan") >= HALF * n) return "PLAN-OUT";
    if (n > 0 && neg("rule") >= HALF * n) return "RULE-OUT";
    return "DRIFT";
}
/** Re-fly one exit: { set, seed, reproduced, ticks (in the window), planNeg, ruleNeg (ticks with a negative margin), cls }. `arc` is arcPos's signature. */
export function auditOne(exit, mission, fly = A.flyAvoidMission, arc = AV.arcPos, dt = S.DT) {
    const all = [];
    const rec = fly(X.pilot, mission, A.DESIGNATED, { onTick: (p) => all.push({ x: p.x, y: p.y, hc: p.hc, h0: p.h0, h: p.choice.heading }) });
    const win = all.slice(-Math.round(WINDOW_S / dt)).map((t) => ({ plan: D.margin(t.x, t.y, t.hc, t.h0, arc), rule: D.margin(t.x, t.y, t.hc, t.h, arc) }));
    return { set: exit.set, seed: exit.seed, reproduced: rec.status === "left" && rec.ticks === exit.ticks, ticks: win.length, planNeg: win.filter((t) => t.plan < 0).length, ruleNeg: win.filter((t) => t.rule < 0).length, cls: classify(win) };
}
/** { counts per class, total, top (the class with most, ties by CLASSES order), opens (top more than half of the exits and not DRIFT: no change is registered for DRIFT), notReproduced }. */
export function tally(rows) {
    const counts = Object.fromEntries(CLASSES.map((c) => [c, rows.filter((r) => r.cls === c).length])), total = rows.length;
    const top = CLASSES.reduce((b, c) => (counts[c] > counts[b] ? c : b), CLASSES[0]);
    return { counts, total, top, opens: total > 0 && 2 * counts[top] > total && top !== "DRIFT", notReproduced: rows.filter((r) => !r.reproduced).length };
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), read = io.read || ((p) => fs.readFileSync(path.join(ENG, p), "utf8")), fly = io.fly || A.flyAvoidMission, mk = io.missions || E.missions, arc = io.arc || AV.arcPos;
    if (argv.length) { err(`subAvoidSteerAudit: takes no arguments (${JSON.stringify(argv[0])})`); return 2; }
    const rows = [];
    for (const { set, file, first } of FILES) {
        let text; try { text = read(file); } catch { err(`subAvoidSteerAudit: cannot read ${file}`); return 2; }
        const exits = X.exitsOf(text.split("\n").filter(Boolean).map((l) => JSON.parse(l)), set), placed = mk(first, 60).placed;
        for (const x of exits) { const m = placed.find((p) => p.seed === x.seed); if (!m) { err(`subAvoidSteerAudit: seed ${x.seed} of ${set} is not among the placed missions`); return 2; } rows.push(auditOne(x, m, fly, arc)); }
    }
    const t = tally(rows);
    out(`STEERING AUDIT (post hoc): ${rows.length} exits of avoid@2.5 in HELD22, HELD23, HELD25 and HELD26, the last ${WINDOW_S} s before the edge`);
    out(`  ${"set".padEnd(6)} ${"seed".padStart(6)} ${"class".padEnd(8)} ${"ticks".padStart(6)} ${"plan<0".padStart(7)} ${"rule<0".padStart(7)} repro`);
    for (const r of rows) out(`  ${r.set.padEnd(6)} ${String(r.seed).padStart(6)} ${r.cls.padEnd(8)} ${String(r.ticks).padStart(6)} ${String(r.planNeg).padStart(7)} ${String(r.ruleNeg).padStart(7)} ${r.reproduced ? "yes" : "NO"}`);
    out(CLASSES.map((c) => `${c} ${t.counts[c]}`).join(", ") + ` of ${t.total}`);
    out(`largest class ${t.top} with ${t.counts[t.top]} (the gate: more than half, so at least ${Math.floor(t.total / 2) + 1}): ${t.opens ? `STEP 2 OPENS for ${t.top}` : "STEP 2 STAYS CLOSED"}${t.notReproduced ? `; ${t.notReproduced} flight(s) did NOT reproduce their record` : ""}`);
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
