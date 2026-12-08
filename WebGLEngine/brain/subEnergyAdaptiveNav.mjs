// WebGLEngine/brain/subEnergyAdaptiveNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 19 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, written before this file; the gate is brain/subEnergyAdaptiveNav-selfcheck.mjs)
//
// A CAP THAT FOLLOWS THE CHARGE. brain/subEnergyNav.mjs flies a mission with the speed cap fixed for the whole mission. This module writes that flight loop out a third time with the cap a function of the state: at each replan the cap is the fastest speed in SPEEDS with
// margin x J(v) x P <= E, where E is the charge left, P the path left (the straight distance to the current waypoint plus the chords of the legs after it, times PATH_RATIO 1.21) and J(v) the joules a metre at v by the vessel's own trim (subMissionNav.joulesPerMetre);
// the slowest speed when none fits. The mission generator, the plan, the field, the yield test, the vessel and the battery are CALLED (subEnergyNav, subMissionNav, subHardNav, subNeeds, subModel6dof). A fixed arm flown here is subEnergyNav.flyCapped's flight.
// OPTIMISTIC, said plainly: true position, true charge, a path ratio measured on these missions, ships told exactly, one battery, no recharge, the rule watches energy only. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as SB from "./subMissionNav.mjs";
import * as E from "./subEnergyNav.mjs";

export const SPEEDS = Object.freeze([3.0, 2.75, 2.5, 2.25, 2.0, 1.5]), PATH_RATIO = 1.21, MARGINS = Object.freeze([1.1, 1.25, 1.4]), ADAPT_PREFIX = "adapt@";
export const FIXED = Object.freeze([2.5, 2.0, 1.5]), HELD_FIRST = 20001, HELD_N = 60, DEV_FIRST = 1, DEV_N = 30;
export const HELD_ARMS = Object.freeze([E.REFERENCE, ...FIXED.map(E.armOf)]), CLASS = "battery";

/** The margin of an adaptive arm's name ("adapt@1.25" -> 1.25); anything else is not an adaptive arm: null. A margin of zero or less is refused. */
export function marginOf(arm) {
    const m = /^adapt@(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m) return null;
    if (!(Number(m[1]) > 0)) throw new Error(`subEnergyAdaptiveNav.marginOf: margin must be positive ("${arm}")`);
    return Number(m[1]);
}
export const adaptArm = (m) => `${ADAPT_PREFIX}${m}`;

let JT = null;
/** The joules a metre at each of SPEEDS by the vessel's trim: { speed: J/m }. */
export function jTable() { return JT || (JT = Object.freeze(Object.fromEntries(SPEEDS.map((v) => [v, SB.joulesPerMetre(v)])))); }

/** The cap for charge `energy` (J) and path left `pathLeft` (m) at margin `margin`: the fastest speed of SPEEDS with margin x J x pathLeft <= energy, the slowest if none fits. `jt` is the table (the gate passes its own). */
export function capFor(energy, pathLeft, margin, jt = jTable()) {
    if (!(margin > 0)) throw new Error("subEnergyAdaptiveNav.capFor: margin must be positive");
    for (const v of SPEEDS) if (margin * jt[v] * pathLeft <= energy) return v;
    return SPEEDS[SPEEDS.length - 1];
}
/** The path left of a mission at a position on leg `leg`: PATH_RATIO x (the distance to the waypoint of the leg plus the chords of the legs after it). */
export function pathLeft(mission, leg, x, y) {
    const w = mission.points[leg];
    return PATH_RATIO * (Math.hypot(w.x - x, w.y - y) + mission.chords.slice(leg + 1).reduce((a, c) => a + c, 0));
}

let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/**
 * subEnergyNav.flyCapped with the arm either fixed (E.REFERENCE or "...@cap": the same flight) or adaptive ("adapt@m"). Returns flyCapped's record plus `margin` (null for a fixed arm) and `capTicks` ({ speed: ticks } at each cap, adaptive arms; {} otherwise).
 */
export function flyAdaptive(pilot, mission, armName, { seconds = E.SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, yieldSpeed = H.YIELD_SPEED, horizon = H.HORIZON_S, energy = NS.CLASSES[CLASS].capacityJ, jt = null } = {}) {
    const margin = marginOf(armName), fixedCap = margin === null ? E.capOf(armName) : null;
    if (mission.dropped) throw new Error("subEnergyAdaptiveNav.flyAdaptive: the mission was dropped (no waypoints)");
    const arm = E.BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points, table = jt || (margin === null ? null : jTable()), capTicks = {};
    let leg = 0, needs = { ...NS.initialNeeds(CLASS), energy }, energyUsed = 0, cap = fixedCap;
    const build = (t, from, withOwn) => H.buildLadderField(H.planShapes(sc, t, { mode, blind: spec.blind, horizon }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: spec.edge } : { ladder, edgeExtra: spec.edge });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
        if (margin !== null && i % every === 0) cap = capFor(needs.energy, pathLeft(mission, leg, s.pos[0], s.pos[1]), margin, table);
        if (margin !== null) capTicks[cap] = (capTicks[cap] || 0) + 1;
        let target = H.hardTarget(arm, s, field, wps[leg], { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth, yieldSpeed });
        if (target.speed > cap) target = { ...target, speed: cap };
        const cv = ST.currentAt(sc.current, i * dt), cmd = pilot(s, target, cv), res = NS.stepNeeds(model, s, needs, cmd, dt, cv, sc.weightError), px = s.pos[0], py = s.pos[1];
        energyUsed += res.watts * dt; needs = res.needs; s = res.state; ticks++;
        if (res.status !== "submerged") { status = res.status; break; }
        const x = s.pos[0], y = s.pos[1], now = (i + 1) * dt;
        path += Math.hypot(x - px, y - py);
        const clear = clearAt(x, y, -s.pos[2], now);
        if (clear < minClear) minClear = clear;
        if (clear < 0) { status = "collided"; hit = (sc.obstacles.find((o) => H.gapTo(o, x, y, -s.pos[2], now) < 0) || {}).type || null; break; }
        if (x < N.REGION.x0 || x > N.REGION.x1 || y < N.REGION.y0 || y > N.REGION.y1) { status = "left"; break; }
        if (MT.reached(s, wps[leg])) {
            leg++;
            if (leg === wps.length) { status = "complete"; t = now; break; }
            field = build(now, { x, y }, true);
        }
        if (needs.energy <= 0) { status = "energy-out"; break; }
    }
    return { arm: armName, cap: margin === null ? fixedCap : null, margin, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed, capTicks };
}

/** The margin DEV designates from rows ({ arm, complete }): the adaptive arm with the most completed missions, ties to the smaller margin; null for no adaptive rows. */
export function chooseMargin(rows) {
    let best = null;
    for (const m of MARGINS) {
        const rs = rows.filter((r) => r.arm === adaptArm(m));
        if (!rs.length) continue;
        const done = rs.filter((r) => r.complete).length;
        if (best === null || done > best.done) best = { m, done };
    }
    return best ? best.m : null;
}
