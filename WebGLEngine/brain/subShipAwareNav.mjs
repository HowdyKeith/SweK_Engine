// WebGLEngine/brain/subShipAwareNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 20 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, written before this file; the gate is brain/subShipAwareNav-selfcheck.mjs)
//
// SLOW EARLIER FOR THE SHIPS. subHardNav.hardTarget already yields: it drops the speed to YIELD_SPEED when the vessel and a ship, each on its position function, come within YIELD_CLEAR (20 m) in the next HORIZON_S. This module writes subEnergyNav.flyCapped's flight loop
// out a fourth time with a fixed cap of 2.5 m/s (the energy floor) and two more parameters: the yield SPEED Y (handed to hardTarget as its yieldSpeed) and the yield RANGE C, a second shipConflict test at clear = C that limits the speed to Y when C is over 20 m.
// An arm "ship@C/Y" is that; with C = 20 and Y = 2.0 it is the fixed @2.5 arm exactly. The mission generator, the plan, the field, the yield test, the vessel and the battery are CALLED. OPTIMISTIC, said plainly: the ships hold course and their velocity is told
// exactly, the vessel yields by slowing and not by turning, one battery, no recharge. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as E from "./subEnergyNav.mjs";

export const BASE_CAP = 2.5, RANGES = Object.freeze([20, 40, 60]), SPEEDS = Object.freeze([2.0, 1.5, 1.0]), CONTROL = Object.freeze({ range: 20, speed: 2.0 }), SHIP_PREFIX = "ship@";
export const HELD_FIRST = 20061, HELD_N = 60, DEV_FIRST = 1, DEV_N = 30, CLASS = "battery";
export const shipArm = (range, speed) => `${SHIP_PREFIX}${range}/${speed}`;
/** The grid: every (range, speed) of RANGES x SPEEDS but the control cell, as arm names in range then speed order. */
export const GRID = Object.freeze(RANGES.flatMap((c) => SPEEDS.map((y) => [c, y])).filter(([c, y]) => !(c === CONTROL.range && y === CONTROL.speed)).map(([c, y]) => shipArm(c, y)));
export const HELD_BASE = Object.freeze([E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]);

/** { range, speed } of a ship-aware arm's name; null for any other name. A speed of zero is refused; a range of 0 is allowed and adds no test (it is at or under hardTarget's own 20 m). */
export function parseShip(arm) {
    const m = /^ship@(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m) return null;
    if (!(Number(m[2]) > 0)) throw new Error(`subShipAwareNav.parseShip: the yield speed must be positive ("${arm}")`);
    return { range: Number(m[1]), speed: Number(m[2]) };
}

let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/**
 * subEnergyNav.flyCapped with the arm either fixed (E.REFERENCE or "...@cap": the same flight) or ship-aware ("ship@C/Y": cap BASE_CAP, yield speed Y, extra test at C). Returns flyCapped's record plus `range` and `speed` (null for a fixed arm) and `yieldTicks`
 * (ticks on which the extra test fired and lowered the speed).
 */
export function flyShip(pilot, mission, armName, { seconds = E.SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, horizon = H.HORIZON_S, energy = NS.CLASSES[CLASS].capacityJ } = {}) {
    const ship = parseShip(armName), cap = ship ? BASE_CAP : E.capOf(armName), yieldSpeed = ship ? ship.speed : H.YIELD_SPEED, extra = ship !== null && ship.range > H.YIELD_CLEAR;
    if (mission.dropped) throw new Error("subShipAwareNav.flyShip: the mission was dropped (no waypoints)");
    const arm = E.BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points;
    let leg = 0, needs = { ...NS.initialNeeds(CLASS), energy }, energyUsed = 0, yieldTicks = 0;
    const build = (t, from, withOwn) => H.buildLadderField(H.planShapes(sc, t, { mode, blind: spec.blind, horizon }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: spec.edge } : { ladder, edgeExtra: spec.edge });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
        let target = H.hardTarget(arm, s, field, wps[leg], { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth, yieldSpeed });
        if (extra && target.speed > yieldSpeed && H.shipConflict(s, i * dt, sc.obstacles, { at: H.posAt, minDepth: sc.minDepth, clear: ship.range })) { target = { ...target, speed: yieldSpeed }; yieldTicks++; }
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
    return { arm: armName, cap, range: ship ? ship.range : null, speed: ship ? ship.speed : null, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed, yieldTicks };
}

/** The grid cell DEV designates from rows ({ arm, status, complete }): the most completed missions among GRID; ties to the fewer collisions, then the smaller range, then the higher speed. null for no grid rows. */
export function chooseCell(rows) {
    let best = null;
    for (const arm of GRID) {
        const rs = rows.filter((r) => r.arm === arm);
        if (!rs.length) continue;
        const done = rs.filter((r) => r.complete).length, hits = rs.filter((r) => r.status === "collided").length, { range, speed } = parseShip(arm);
        const better = best === null || done > best.done || (done === best.done && (hits < best.hits || (hits === best.hits && (range < best.range || (range === best.range && speed > best.speed)))));
        if (better) best = { arm, done, hits, range, speed };
    }
    return best ? best.arm : null;
}
