// WebGLEngine/tools/ship/subAvoidEdgeCheapStudy.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 30 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md; the gate is tools/ship/subAvoidEdgeCheapStudy-selfcheck.mjs)
//
// THE CHEAPER QUIET-EDGE TRIGGER: flies the reference, the fixed cap @2.5, avoid@2.5 (the tests' reference), avoidedge@2.5 (FOLLOW-UP 29's, read beside it) and avoidedge0@2.5 (avoid@2.5 plus a trigger on the plan's own arc leaving the region itself, a band of 0 m) of brain/subAvoidEdgeCheapMissionNav.mjs on missions of 900 to 1,050 m with a 1,200 s limit and reads the registered verdict (tests C1 to C4, predictions P1 to P12).
//   node tools/ship/subAvoidEdgeCheapStudy.mjs --set dev [--seeds N]               DEV (30 missions from seed 1; the five arms): the sanity run; not a result
//   node tools/ship/subAvoidEdgeCheapStudy.mjs --set held31 [--seeds N] [--write]  HELD31 (60 missions from seed 20,601; FOLLOW-UP 31, the replication), READ ONCE; --write puts every flight in brain/subAvoidEdgeCheapHeld31.jsonl and refuses a second time; the verdict reads REPLICATES / PARTLY REPLICATES / DOES NOT REPLICATE and the two sets are pooled
//   node tools/ship/subAvoidEdgeCheapStudy.mjs --set held30 [--seeds N] [--write]  HELD30 (60 missions from seed 20,541), READ ONCE; --write puts every flight in brain/subAvoidEdgeCheapHeld30.jsonl and refuses a second time
//   node tools/ship/subAvoidEdgeCheapStudy.mjs --set held32 [--seeds N] [--write]  HELD32 (60 missions from seed 20,661; FOLLOW-UP 32, the promotion question), READ ONCE; --write puts every flight in brain/subAvoidEdgeCheapHeld32.jsonl and refuses a second time; the verdict reads PROMOTE / HOLD / DO NOT PROMOTE from D1 to D5 (D5 pooled over the three sets)
// Pure apart from the file --write puts down. No clock, no Math.random.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as A from "../../brain/subAvoidEdgeCheapMissionNav.mjs";
import * as AM from "../../brain/subAvoidMissionNav.mjs";
import * as EM from "../../brain/subAvoidEdgeMissionNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as AP from "../../brain/autopilotSub.mjs";
import { signP, median } from "./subNoiseStudy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
export const OUT = "brain/subAvoidEdgeCheapHeld30.jsonl", OUT31 = "brain/subAvoidEdgeCheapHeld31.jsonl", OUT32 = "brain/subAvoidEdgeCheapHeld32.jsonl", OUTS = Object.freeze({ held30: OUT, held31: OUT31, held32: OUT32 });
export const SETS = Object.freeze({ dev: { first: A.DEV_FIRST, n: A.DEV_N }, held30: { first: A.HELD_FIRST, n: A.HELD_N }, held31: { first: A.HELD_FIRST + A.HELD_N, n: A.HELD_N }, held32: { first: A.HELD_FIRST + 2 * A.HELD_N, n: A.HELD_N } });
export const DESIGNATED = A.DESIGNATED, AVOID = A.REFERENCE_AVOID, EDGE = A.REFERENCE_EDGE;
export const THRESH = Object.freeze({ fewerExits: 3, moreDone: 2, collSlack: 3, energyOut: 3 }), CONTROL_MISSIONS = 5, CONTROL_SECONDS = 450, BASE = E.armOf(2.5);
export const pilot = (s, t, c) => AP.decide(s, t, c);
/** The arms of a set: the reference, @2.5, avoid@2.5, avoidedge@2.5 and avoidedge0@2.5, on DEV and on HELD30. */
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
            pathOverChord: done.length ? median(done.map((r) => r.path / r.chord)) : NaN, fires: rs.reduce((a, r) => a + (r.fires || 0), 0), turns: rs.reduce((a, r) => a + (r.turns || 0), 0), stuck: rs.reduce((a, r) => a + (r.stuck || 0), 0), edgeFires: rs.reduce((a, r) => a + (r.edgeFires || 0), 0), stuckShare: NaN };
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
 * The verdict and P1 to P12 (brain/SUB_FIELD_NAV_WIP.md, "FOLLOW-UP 30"; FOLLOW-UP 30 has no audit). `controlsOk` is the checks, `isNull` whether the designated arm changed no outcome against avoid@2.5 (see nullChange). C1: avoidedge0@2.5's left-the-region count is at least THRESH.fewerExits fewer than avoid@2.5's. C2: it completes at least THRESH.moreDone more.
 * C3: its collisions are at most avoid@2.5's plus THRESH.collSlack. C4: energy-out on at most THRESH.energyOut. SUPPORTED iff all four, PARTLY SUPPORTED iff one to three, NOT SUPPORTED otherwise. P1 controls held, P2 C1, P3 C2, P4 C3, P5 C4, P6 SUPPORTED, P7 more collisions than avoid@2.5, P8 fewer completions, P9 a null change or a reshuffle (no mission differs; or some do and neither C1 nor C2 holds). A missing cell is a miss, never a throw.
 */
export function judge(cells, controlsOk = true, isNull = false, lastLegOnly = false) {
    const d = cells[DESIGNATED], b = cells[AVOID], e0 = cells[EDGE];
    const c1 = !!d && !!b && d.left <= b.left - THRESH.fewerExits, c2 = !!d && !!b && d.complete >= b.complete + THRESH.moreDone, c3 = !!d && !!b && d.collided <= b.collided + THRESH.collSlack, c4 = !!d && d.energyOut <= THRESH.energyOut;
    const n = [c1, c2, c3, c4].filter(Boolean).length, verdict = n === 4 ? "SUPPORTED" : n >= 1 ? "PARTLY SUPPORTED" : "NOT SUPPORTED";
    const e = { P1: !!controlsOk, P2: c1, P3: c2, P4: c3, P5: c4, P6: verdict === "SUPPORTED", P7: !!d && !!e0 && d.energyOut < e0.energyOut, P8: !!d && !!b && !!e0 && d.left >= Math.min(e0.left, b.left) && d.left <= Math.max(e0.left, b.left), P9: verdict === "PARTLY SUPPORTED", P10: !!d && !!e0 && d.edgeFires < 0.5 * e0.edgeFires, P11: !!isNull || (!c1 && !c2), P12: !!d && d.energyOut > 0 && !!lastLegOnly };
    const kind = isNull ? "null" : !c1 && !c2 ? "reshuffle" : null;
    return { c1, c2, c3, c4, verdict, kind, e };
}
/** True when the designated arm has at least one energy-out mission and every one stopped at 2 of 3 legs, the third unfinished (P12; FOLLOW-UP 30 words it "fewer than 3 legs", which every unfinished mission is, so it is read as this). */
export function energyOutLastLeg(runs) {
    const rs = runs.filter((r) => r.arm === DESIGNATED && r.status === "energy-out");
    return rs.length > 0 && rs.every((r) => r.legs === 2);
}
/** How many missions the arm ended differently from `base` (a different status on a mission both flew). Labelled post hoc. */
export function differ(runs, arm, base) {
    const by = (a) => new Map(runs.filter((r) => r.arm === a).map((r) => [r.seed, r.status])); const X = by(arm), B = by(base); let n = 0, both = 0;
    for (const [seed, st] of X) if (B.has(seed)) { both++; if (B.get(seed) !== st) n++; }
    return { differ: n, both };
}
/** FOLLOW-UP 31: the two sets pooled (post hoc): { n, exitsD, exitsB, exitsFewer, doneD, doneB, collD, collB, gained, lost, p } of the designated arm against avoid@2.5 over the missions of both, completed paired by mission (the seeds of the two sets are distinct). */
export function pooledReading(...sets) {
    const runs = sets.flat(), c = summarize(runs), d = c[DESIGNATED] || {}, b = c[AVOID] || {}, pr = paired(runs, DESIGNATED, AVOID);
    return { n: d.n || 0, exitsD: d.left, exitsB: b.left, exitsFewer: b.left - d.left, doneD: d.complete, doneB: b.complete, collD: d.collided, collB: b.collided, enD: d.energyOut, enB: b.energyOut, gained: pr.gained, lost: pr.lost, p: pr.p };
}
/** FOLLOW-UP 31's verdict and P1 to P12: C1 to C4 are FOLLOW-UP 30's; the verdict is REPLICATES (all four), PARTLY REPLICATES (one to three) or DOES NOT REPLICATE. `pooled` is pooledReading's answer or null (P11 and P12 then miss). */
export function judge31(cells, controlsOk = true, pooled = null) {
    const j = judge(cells, controlsOk), d = cells[DESIGNATED], b = cells[AVOID], e0 = cells[EDGE];
    const verdict = j.verdict === "SUPPORTED" ? "REPLICATES" : j.verdict === "PARTLY SUPPORTED" ? "PARTLY REPLICATES" : "DOES NOT REPLICATE";
    const e = { P1: !!controlsOk, P2: j.c1, P3: j.c2, P4: j.c3, P5: j.c4, P6: verdict === "REPLICATES", P7: !!d && !!b && d.left < b.left, P8: !!d && !!b && d.complete >= b.complete, P9: !!d && !!b && d.energyOut <= b.energyOut + 1, P10: !!d && !!e0 && d.edgeFires < 0.5 * e0.edgeFires, P11: !!pooled && pooled.exitsFewer >= 5, P12: !!pooled && pooled.gained > pooled.lost && pooled.p < 0.05 };
    return { c1: j.c1, c2: j.c2, c3: j.c3, c4: j.c4, verdict, e };
}
/** FOLLOW-UP 32's verdict and P1 to P12: D1 to D4 are C1 to C4 on HELD32; D5 is the three sets pooled (completions gained over lost with p below 0.01 AND pooled collisions at most avoid@2.5's plus 3). PROMOTE (D1 to D5), HOLD (D5 and one to three of D1 to D4), DO NOT PROMOTE otherwise. `pooled` is pooledReading over the three sets or null (D5, P7 and P11 then miss); `lost` is the designated arm's completions lost against avoid@2.5 on HELD32 (P10). */
export function judge32(cells, controlsOk = true, pooled = null, lost = 0) {
    const j = judge(cells, controlsOk), d = cells[DESIGNATED], b = cells[AVOID], e0 = cells[EDGE];
    const d5 = !!pooled && pooled.gained > pooled.lost && pooled.p < 0.01 && pooled.collD <= pooled.collB + THRESH.collSlack, n = [j.c1, j.c2, j.c3, j.c4].filter(Boolean).length;
    const verdict = n === 4 && d5 ? "PROMOTE" : d5 ? "HOLD" : "DO NOT PROMOTE";
    const e = { P1: !!controlsOk, P2: j.c1, P3: j.c2, P4: j.c3, P5: j.c4, P6: verdict === "PROMOTE", P7: d5, P8: !!d && !!b && d.left < b.left, P9: !!d && !!b && d.complete >= b.complete, P10: lost >= 1, P11: !!pooled && pooled.enD <= pooled.enB + 2, P12: !!d && !!e0 && d.edgeFires < 0.2 * e0.edgeFires };
    return { d1: j.c1, d2: j.c2, d3: j.c3, d4: j.c4, d5, verdict, e };
}
export function verdict32Text(j, pooled) {
    const L = [`${DESIGNATED}: D1 ${j.d1 ? "HOLDS" : "FAILS"}, D2 ${j.d2 ? "HOLDS" : "FAILS"}, D3 ${j.d3 ? "HOLDS" : "FAILS"}, D4 ${j.d4 ? "HOLDS" : "FAILS"}, D5 ${j.d5 ? "HOLDS" : "FAILS"} -> ${j.verdict}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
    if (pooled) L.push(`pooled over HELD30, HELD31 and HELD32 (${pooled.n} missions, post hoc): exits ${pooled.exitsD} against avoid@2.5's ${pooled.exitsB} (${pooled.exitsFewer} fewer), completions ${pooled.doneD} against ${pooled.doneB} (${pooled.gained} gained, ${pooled.lost} lost, p ${pooled.p.toFixed(4)}), collisions ${pooled.collD} against ${pooled.collB}, energy-out ${pooled.enD} against ${pooled.enB}`);
    return L;
}
export function verdict31Text(j, pooled) {
    const L = [`${DESIGNATED}: C1 ${j.c1 ? "HOLDS" : "FAILS"}, C2 ${j.c2 ? "HOLDS" : "FAILS"}, C3 ${j.c3 ? "HOLDS" : "FAILS"}, C4 ${j.c4 ? "HOLDS" : "FAILS"} -> ${j.verdict}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
    if (pooled) L.push(`pooled over HELD30 and HELD31 (${pooled.n} missions, post hoc): exits ${pooled.exitsD} against avoid@2.5's ${pooled.exitsB} (${pooled.exitsFewer} fewer), completions ${pooled.doneD} against ${pooled.doneB} (${pooled.gained} gained, ${pooled.lost} lost, p ${pooled.p.toFixed(3)}), collisions ${pooled.collD} against ${pooled.collB}`);
    return L;
}
/** True when the designated arm changed no outcome against avoid@2.5: the same status on every mission both flew and at least one mission. */
export function nullChange(runs) {
    const by = (a) => new Map(runs.filter((r) => r.arm === a).map((r) => [r.seed, r.status]));
    const X = by(DESIGNATED), B = by(AVOID); let both = 0;
    for (const [seed, st] of X) if (B.has(seed)) { both++; if (B.get(seed) !== st) return false; }
    return both > 0;
}
const f = (x, d = 0) => (Number.isFinite(x) ? x.toFixed(d) : "-");
export function table(cells, title) {
    const L = [title, `  ${"arm".padEnd(30)} ${"n".padStart(3)} ${"done".padStart(4)} ${"nrg".padStart(4)} ${"coll".padStart(4)} ${"ship".padStart(4)} ${"berg".padStart(4)} ${"left".padStart(4)} ${"tmo".padStart(4)} ${"t(s)".padStart(6)} ${"MJ".padStart(5)} ${"J/m".padStart(6)} ${"p/c".padStart(5)} ${"fire".padStart(6)} ${"turn".padStart(6)} ${"stuk".padStart(6)} ${"efir".padStart(6)}`];
    for (const arm of allArms) { const c = cells[arm]; if (c) L.push(`  ${arm.padEnd(30)} ${String(c.n).padStart(3)} ${String(c.complete).padStart(4)} ${String(c.energyOut).padStart(4)} ${String(c.collided).padStart(4)} ${String(c.hitShip).padStart(4)} ${String(c.hitBerg).padStart(4)} ${String(c.left).padStart(4)} ${String(c.timeout).padStart(4)} ${f(c.medianTime).padStart(6)} ${f(c.medianEnergy / 1e6, 2).padStart(5)} ${f(c.jPerM).padStart(6)} ${f(c.pathOverChord, 2).padStart(5)} ${String(c.fires).padStart(6)} ${String(c.turns).padStart(6)} ${String(c.stuck).padStart(6)} ${String(c.edgeFires).padStart(6)}`); }
    return L.join("\n");
}
/** The paired lines: @2.5, avoid@2.5 and avoidedge0@2.5 against the reference, and avoidedge0@2.5 against @2.5 and against avoid@2.5. */
export function pairedLines(runs) {
    const L = [BASE, AVOID, EDGE, DESIGNATED].filter((x) => runs.some((r) => r.arm === x)).map((x) => { const p = paired(runs, x); return `  ${x.padEnd(30)} against the reference: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`; });
    if (runs.some((r) => r.arm === DESIGNATED)) for (const [b, nm] of [[BASE, "@2.5"], [AVOID, "avoid@2.5"], [EDGE, "avoidedge@2.5"]]) { const p = paired(runs, DESIGNATED, b); L.push(`  ${DESIGNATED.padEnd(30)} against ${nm.padEnd(13)}: ${String(p.gained).padStart(3)} gained, ${String(p.lost).padStart(3)} lost (p ${p.p.toFixed(3)})`); }
    return L;
}
export function verdictText(j) {
    return [`${DESIGNATED}: C1 ${j.c1 ? "HOLDS" : "FAILS"}, C2 ${j.c2 ? "HOLDS" : "FAILS"}, C3 ${j.c3 ? "HOLDS" : "FAILS"}, C4 ${j.c4 ? "HOLDS" : "FAILS"} -> ${j.verdict}${j.kind === "null" ? " (a NULL CHANGE: no mission differs in outcome from avoid@2.5)" : j.kind === "reshuffle" ? " (a RESHUFFLE: some missions differ in outcome from avoid@2.5 and neither C1 nor C2 holds)" : ""}`, `predictions held: ${Object.entries(j.e).map(([k, v]) => `${k} ${v ? "held" : "missed"}`).join(", ")}`];
}
const same = (a, b) => { const g = (r) => { const { arm, cap, turn, edgeFires, ...x } = r; return JSON.stringify(Object.keys(x).sort().map((k) => [k, x[k]])); }; return g(a) === g(b); };
/**
 * The checks. On CONTROL_MISSIONS DEV missions at the 450 s limit: the reference, @2.5 and avoid@2.5 flown here are subEnergyNav.flyCapped's and subAvoidMissionNav.flyAvoidMission's flights, and avoidedge0@2.5 with its trigger switched off (`trigger: false`) is avoid@2.5's flight field for field. { ok, checked, bad }.
 */
export function controlCheck(flyS = A.flyArm, flyA = AM.flyAvoidMission, flyE = EM.flyArm, missions = E.missions(A.DEV_FIRST, CONTROL_MISSIONS).placed) {
    const bad = []; let checked = 0; const opt = { seconds: CONTROL_SECONDS };
    for (const m of missions) {
        for (const arm of [E.REFERENCE, BASE, AVOID]) { checked++; if (!same(flyS(pilot, m, arm, opt), flyA(pilot, m, arm, opt))) bad.push(`${arm} seed ${m.seed}`); }
        checked++; if (!same(flyS(pilot, m, EDGE, opt), flyE(pilot, m, EDGE, opt))) bad.push(`${EDGE} seed ${m.seed}`);
        checked++; if (!same(flyS(pilot, m, DESIGNATED, { ...opt, trigger: false }), flyA(pilot, m, AVOID, opt))) bad.push(`${DESIGNATED} trigger off seed ${m.seed}`);
    }
    return { ok: bad.length === 0 && checked > 0, checked, bad };
}
/** FOLLOW-UP 31: a line saying whether each energy-out mission of the designated arm is also avoid@2.5's (empty text when there is none). */
function eoRuns(runs) {
    const eo = runs.filter((r) => r.arm === DESIGNATED && r.status === "energy-out").map((r) => r.seed); if (!eo.length) return "";
    const same = eo.filter((s) => runs.some((r) => r.arm === AVOID && r.seed === s && r.status === "energy-out"));
    return `energy-out seeds of ${DESIGNATED}: ${eo.join(", ")}; also avoid@2.5's: ${same.length} of ${eo.length}`;
}
export function command(argv, io = {}) {
    const out = io.out || ((m) => console.log(m)), err = io.err || ((m) => console.error(m)), writeFile = io.writeFile || fs.writeFileSync, exists = io.exists || ((p) => fs.existsSync(p)), fly = io.fly || A.flyArm, controls = io.controls || (() => controlCheck());
    const o = { set: "dev", seeds: null, write: false };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--write") o.write = true;
        else if (a === "--set") { o.set = argv[++i]; if (!SETS[o.set]) { err(`subAvoidEdgeCheapStudy: --set needs one of ${Object.keys(SETS).join(", ")}`); return 2; } }
        else if (a === "--seeds") { const v = Number(argv[++i]); if (!Number.isInteger(v) || v <= 0) { err("subAvoidEdgeCheapStudy: --seeds needs a positive whole number"); return 2; } o.seeds = v; }
        else { err(`subAvoidEdgeCheapStudy: unknown argument ${JSON.stringify(a)}`); return 2; }
    }
    if (o.write && !OUTS[o.set]) { err("subAvoidEdgeCheapStudy: --write goes with --set held30, held31 or held32 only"); return 2; }
    if (o.write && exists(path.join(ENG, OUTS[o.set]))) { err(`subAvoidEdgeCheapStudy: ${OUTS[o.set]} exists: ${o.set.toUpperCase()} is read once and is not flown again`); return 2; }
    const S0 = SETS[o.set], ms = (io.missions || E.missions)(S0.first, o.seeds || S0.n), arms = armsFor(), runs = [];
    out(`${o.set.toUpperCase()} set: ${ms.placed.length} missions of ${E.WINDOW[0]} to ${E.WINDOW[1]} m (skipped seeds: ${ms.skipped.length}${ms.short ? ", SHORT" : ""}), ${arms.length} arms, ${E.SECONDS_ENERGY} s a mission`);
    for (const m of ms.placed) for (const arm of arms) runs.push({ ...fly(pilot, m, arm), draws: m.draws });
    const ctl = controls(), cells = summarize(runs);
    out(""); out(table(cells, "completed (done), energy-out (nrg), collided with a ship or a berg, left, timeout; median time and energy of the completed missions; J/m realised; median path over chord of the completed; the rule's fires, turns and stuck ticks"));
    out(""); out(ctl.ok ? `controls: the reference, @2.5 and avoid@2.5 are subAvoidMissionNav's flights, avoidedge@2.5 is subAvoidEdgeMissionNav's and avoidedge0@2.5 with its trigger off is avoid@2.5's (${ctl.checked} flights)` : `controls FAILED (${ctl.bad.length} of ${ctl.checked}): ${ctl.bad.join(", ")}`);
    out("paired by mission, completed (exact sign test p; labelled post hoc):"); for (const l of pairedLines(runs)) out(l);
    for (const [b, nm] of [[AVOID, "avoid@2.5"], [EDGE, "avoidedge@2.5"]]) { const t = differ(runs, DESIGNATED, b); out(`${DESIGNATED} ended ${t.differ} of ${t.both} missions differently from ${nm} (post hoc)`); }
    const bc = byChord(runs); out(`by chord (split at the median ${f(bc.split)} m; labelled post hoc):`); out(table(bc.low, "  chord at or below the split")); out(table(bc.high, "  chord above the split"));
    out(`the rule on ${DESIGNATED}: fires ${cells[DESIGNATED].fires}, turns ${cells[DESIGNATED].turns}, stuck ${cells[DESIGNATED].stuck}, new trigger ${cells[DESIGNATED].edgeFires} ticks against avoidedge@2.5's ${cells[EDGE].edgeFires} (stuck over fires ${f(100 * cells[DESIGNATED].stuckShare, 1)} %)`);
    const eo = runs.filter((r) => r.arm === DESIGNATED && r.status === "energy-out"); out(`energy-out missions of ${DESIGNATED}: ${eo.length}${eo.length ? ` (legs finished: ${eo.map((r) => r.legs).join(", ")}; path ${eo.map((r) => f(r.path)).join(", ")} m)` : ""}`);
    if (o.set === "dev") out(`DEV sanity: the rule ${cells[DESIGNATED].edgeFires > 0 ? "is NOT degenerate (the new trigger fires)" : "IS DEGENERATE (the new trigger never fires): amend before the held set and write the amendment"}; ${cells[DESIGNATED].edgeFires < cells[EDGE].edgeFires ? "it fires on fewer ticks than avoidedge@2.5 (the registered sanity condition holds)" : "it does NOT fire on fewer ticks than avoidedge@2.5 (the registered sanity condition FAILS): amend before the held set and write the amendment"}; DEV is not a result`);
    else if (o.set === "held32") {
        const rd = (f) => { try { return JSON.parse("[" + (io.readFile || ((q) => fs.readFileSync(q, "utf8")))(path.join(ENG, f)).trim().split("\n").join(",") + "]"); } catch (e) { return null; } };
        const p30 = rd(OUT), p31 = rd(OUT31), pooled = p30 && p31 ? pooledReading(p30, p31, runs) : null; out("");
        if (!pooled) out("HELD30's or HELD31's flights could not be read: the pooled reading is skipped (D5, P7 and P11 miss)");
        out(verdict32Text(judge32(cells, ctl.ok, pooled, paired(runs, DESIGNATED, AVOID).lost), pooled).join("\n"));
        if (eoRuns(runs)) out(eoRuns(runs));
    }
    else if (o.set === "held31") {
        let prev = null; try { prev = JSON.parse("[" + (io.readFile || ((q) => fs.readFileSync(q, "utf8")))(path.join(ENG, OUT)).trim().split("\n").join(",") + "]"); } catch (e) { prev = null; }
        const pooled = prev ? pooledReading(prev, runs) : null; out(""); out(prev ? "" : "HELD30's flights could not be read: the pooled reading is skipped (P11 and P12 miss)"); out(verdict31Text(judge31(cells, ctl.ok, pooled), pooled).join("\n"));
        if (eoRuns(runs)) out(eoRuns(runs));
    }
    else { out(""); out(verdictText(judge(cells, ctl.ok, nullChange(runs), energyOutLastLeg(runs))).join("\n")); }
    if (o.write) { writeFile(path.join(ENG, OUTS[o.set]), runs.map((r) => JSON.stringify({ set: o.set, ...r })).join("\n") + "\n"); out(`wrote ${runs.length} flights to ${OUTS[o.set]}`); }
    return 0;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = command(process.argv.slice(2));
