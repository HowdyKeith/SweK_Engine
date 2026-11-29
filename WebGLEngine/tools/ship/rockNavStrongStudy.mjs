// WebGLEngine/tools/ship/rockNavStrongStudy.mjs -- rock nav ROUND G (brain/ROCK_NAV_WIP.md): the layer against strong gunners -- cap 12, cap 20 or no cap?
//
// Four arms on battleshipFight.build(seed, kind, { gunners: preset, rocks: 24 }), brain/spaceNav.mjs as shipped, nothing edited:
//   D (the doctrine, reported only), L (Round B's lane layer), L12 and L20 (L with capThrust at 12 / 20).
// DEV (space seeds 5001-5030 x 4 kinds x {ace, perfect}) is checks only; HELD (5101-5220) is flown once. Q1 L12 vs L and Q2 L20 vs L on R, per preset, by adaptiveCapStudy.verdictOf.
// The command is rockNavStrongStudyCmd.mjs (export-free); the gate is rockNavStrongStudy-selfcheck.mjs.
"use strict";

import * as BF from "../../brain/battleshipFight.mjs";
import * as SA from "../../brain/spaceArena.mjs";
import * as NV from "../../brain/spaceNav.mjs";
import { closingSpeed, rOf, SECONDS } from "./spaceDoctrineStudy.mjs";
import { verdictOf } from "./adaptiveCapStudy.mjs";
import { fieldKey } from "./rockNavStudy.mjs";

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export const PRESETS = Object.freeze(["ace", "perfect"]);
export const ARMS = Object.freeze(["D", "L", "L12", "L20"]);
export const CAP_OF = Object.freeze({ D: null, L: null, L12: 12, L20: 20 });
export const ROCKS = 24;
export const DEV_SEEDS = Object.freeze(range(5001, 5030));
export const HELD_SEEDS = Object.freeze(range(5101, 5220));
export const SPENT = Object.freeze({ survey: [9990097, 9990108] });
export const scenariosOf = (seeds) => seeds.flatMap((seed) => BF.KINDS.map((kind) => ({ seed, kind })));

/** One fight: { seed, kind, preset, arm, R, damageOnShip, shipDead, t, over, approachStruck, combatStruck, struck, approachShot, arrived, overCap, notCut, fieldKey }. */
export function flyOne({ seed, kind, preset, arm }) {
    if (!ARMS.includes(arm)) throw new Error(`rockNavStrongStudy.flyOne: arm must be one of ${ARMS.join(", ")} (got ${arm})`);
    let arena = null, field = null;
    const cap = CAP_OF[arm], nav = NV.navPilot(() => arena, () => field), pilot = arm === "D" ? undefined : cap ? NV.capThrust(nav, () => arena, cap) : nav;
    arena = BF.build(seed, kind, { gunners: preset, rocks: ROCKS, ...(pilot ? { pilot } : {}) }).arena;
    const ship = NV.shipOf(arena), key = fieldKey(arena);
    if (arm !== "D") field = NV.buildField(arena.rocks, [...ship.body.pos], SA.STRAFE_RANGE, { lane: true });
    const fighters = arena.crafts.filter((c) => c.kind === "fighter"), state = new Map(fighters.map((c) => [c.id, "out"]));
    const row = { seed, kind, preset, arm, approachStruck: 0, combatStruck: 0, struck: 0, approachShot: 0, arrived: 0, overCap: 0, notCut: 0 };
    while (!arena.done) {
        const flying = fighters.filter((c) => !c.dead), start = new Map();
        if (cap) for (const c of flying) { const f = SA.nearestFoe(arena, c); if (f) start.set(c.id, closingSpeed(c.body, f.body)); }
        SA.stepSpaceArena(arena);
        if (cap) for (const c of flying) if (start.has(c.id) && start.get(c.id) >= cap) { row.overCap++; if (!(c.last && c.last.thrust === 0)) row.notCut++; }
        const s = ship.body.pos;
        for (const c of fighters) {
            if (state.get(c.id) !== "out") continue;
            if (c.status === "struck") { row.approachStruck++; state.set(c.id, "lost"); }
            else if (c.status !== "flying" || c.dead || c.hp <= 0) { row.approachShot++; state.set(c.id, "lost"); }
            else if (Math.hypot(c.body.pos[0] - s[0], c.body.pos[1] - s[1], c.body.pos[2] - s[2]) <= SA.STRAFE_RANGE) { row.arrived++; state.set(c.id, "in"); }
        }
    }
    for (const c of fighters) { if (c.status === "struck") row.struck++; if (c.status === "struck" && state.get(c.id) === "in") row.combatStruck++; }
    const t = BF.tally(arena);
    return { ...row, R: rOf(t), damageOnShip: t.damageOnShip, shipDead: t.ship.status !== "flying", t: arena.i * arena.dt, over: !!arena.over, fieldKey: key };
}

/** A question's answer from its two per-preset verdicts (arm A against L): HURTS if L BETTER under either; HELPS if A BETTER under both; otherwise NOT SHOWN. */
export function answerOf(verdicts, a) {
    const vs = PRESETS.map((p) => verdicts[p].verdict);
    return vs.some((v) => v === "L BETTER") ? "HURTS" : vs.every((v) => v === `${a} BETTER`) ? "HELPS" : "NOT SHOWN";
}

/** HELD's reading: Q1 (L12 vs L), Q2 (L20 vs L), the bottom line, and the reported readings (L vs D, and each arm's totals). */
export function readHeld(rows) {
    const q1 = {}, q2 = {}, layer = {};
    for (const p of PRESETS) { q1[p] = verdictOf(rows, p, "L12", "L"); q2[p] = verdictOf(rows, p, "L20", "L"); layer[p] = verdictOf(rows, p, "L", "D"); }
    const a1 = answerOf(q1, "L12"), a2 = answerOf(q2, "L20");
    const totals = {};
    for (const p of PRESETS) for (const a of ARMS) {
        const rs = rows.filter((r) => r.preset === p && r.arm === a), s = (k) => rs.reduce((x, r) => x + r[k], 0);
        totals[`${p} ${a}`] = { n: rs.length, meanR: s("R") / Math.max(1, rs.length), withR: rs.filter((r) => r.R > 0).length, struck: s("struck"), approachStruck: s("approachStruck"), combatStruck: s("combatStruck"), approachShot: s("approachShot"), arrived: s("arrived"), shipDead: rs.filter((r) => r.shipDead).length };
    }
    return { q1, q2, a1, a2, bottom: `AGAINST STRONG GUNNERS: CAP 12 ${a1}; CAP 20 ${a2}`, layer, totals };
}

/** DEV's checks: SAME FIELD (the four arms of a fight), THE CAP IS APPLIED (L12 and L20 cut at the arena's record; L and D never capped), EVERY FIGHT ENDS. */
export function devChecks(rows) {
    const byFight = new Map();
    for (const r of rows) { const k = `${r.preset}/${r.seed}/${r.kind}`; (byFight.get(k) || byFight.set(k, []).get(k)).push(r); }
    const same = byFight.size > 0 && [...byFight.values()].every((rs) => rs.length === ARMS.length && rs.every((r) => r.fieldKey === rs[0].fieldKey));
    const capped = rows.filter((r) => CAP_OF[r.arm]), free = rows.filter((r) => !CAP_OF[r.arm]);
    return {
        sameField: { ok: same, fights: byFight.size },
        capApplied: { ok: capped.length > 0 && ["L12", "L20"].every((a) => capped.some((r) => r.arm === a && r.overCap > 0)) && capped.every((r) => r.notCut === 0) && free.every((r) => r.overCap === 0), overCap: capped.reduce((a, r) => a + r.overCap, 0), notCut: capped.reduce((a, r) => a + r.notCut, 0) },
        allEnd: { ok: rows.length > 0 && rows.every((r) => r.over && r.t <= SECONDS + 1e-9), n: rows.length },
    };
}

export function reportLines() {
    return ["[rockNavStrongStudy] rock nav ROUND G: the layer against strong gunners (ace, perfect) -- no cap, cap 12 or cap 20, on R (brain/ROCK_NAV_WIP.md)",
        `  DEV ${DEV_SEEDS[0]}-${DEV_SEEDS.at(-1)}; HELD ${HELD_SEEDS[0]}-${HELD_SEEDS.at(-1)}; ${ROCKS} rocks`];
}
