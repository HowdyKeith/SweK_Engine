// WebGLEngine/brain/subShipRouteNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 21 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, written before this file; the gate is brain/subShipRouteNav-selfcheck.mjs)
//
// A WIDER BERTH FOR THE SHIPS IN THE ROUTE. subShipAwareNav (FOLLOW-UP 20) yielded earlier and lower and found the collisions barely moved; this module changes the PLAN instead. It writes subEnergyNav.flyCapped's flight loop out a fifth time with a fixed cap of 2.5 m/s, the reference's own yield
// (hardTarget: 20 m, 2.0 m/s) and two parameters of the shapes the plan blocks: E, metres added to the radius of every SHIP's capsule (bergs and the region's edge are untouched), and H, the horizon in seconds over which a ship's swept capsule is built (the yield test keeps HORIZON_S).
// An arm "route@E/H" is that; with E = 0 and H = 30 it is the fixed @2.5 arm exactly. The mission generator, the field, the ladder, the yield test, the vessel and the battery are CALLED. OPTIMISTIC, said plainly: ships hold course and their velocity is told exactly, the vessel gives way by
// a bigger obstacle in the planner and not by a manoeuvre, one battery, no recharge. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as E from "./subEnergyNav.mjs";

export const BASE_CAP = 2.5, EXTRAS = Object.freeze([0, 10, 20]), HORIZONS = Object.freeze([30, 45, 60]), CONTROL = Object.freeze({ extra: 0, horizon: 30 }), ROUTE_PREFIX = "route@";
export const HELD_FIRST = 20121, HELD_N = 60, DEV_FIRST = 1, DEV_N = 30, CLASS = "battery";
export const routeArm = (extra, horizon) => `${ROUTE_PREFIX}${extra}/${horizon}`;
/** The grid: every (extra, horizon) of EXTRAS x HORIZONS but the control cell, as arm names in extra then horizon order. */
export const GRID = Object.freeze(EXTRAS.flatMap((e) => HORIZONS.map((h) => [e, h])).filter(([e, h]) => !(e === CONTROL.extra && h === CONTROL.horizon)).map(([e, h]) => routeArm(e, h)));
export const HELD_BASE = Object.freeze([E.REFERENCE, E.armOf(2.5), E.armOf(1.5)]);

/** { extra, horizon } of a route arm's name; null for any other name. An extra under 0 cannot be written; a horizon of 0 is refused. */
export function parseRoute(arm) {
    const m = /^route@(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m) return null;
    if (!(Number(m[2]) > 0)) throw new Error(`subShipRouteNav.parseRoute: the plan horizon must be positive ("${arm}")`);
    return { extra: Number(m[1]), horizon: Number(m[2]) };
}

/** subHardNav.planShapes with every SHIP's radius `extra` m larger and the swept capsule `horizon` s long (bergs: as planShapes). An extra under 0 or a horizon of 0 or less is refused. */
export function routeShapes(sc, t, { mode = "predict", blind = false, at = H.posAt, horizon = H.HORIZON_S, extra = 0 } = {}) {
    if (!(extra >= 0)) throw new Error(`subShipRouteNav.routeShapes: the extra radius must be 0 or more (${extra})`);
    if (!(horizon > 0)) throw new Error(`subShipRouteNav.routeShapes: the horizon must be positive (${horizon})`);
    const base = H.planShapes(sc, t, { mode, blind, at, horizon }), kept = sc.obstacles.filter((o) => (blind && o.type === "berg") || o.keel + H.VMARGIN > sc.minDepth);
    return base.map((s, i) => (kept[i].type === "ship" ? { ...s, r: s.r + extra } : s));
}

let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** subEnergyNav.flyCapped with the arm either fixed (E.REFERENCE or "...@cap": the same flight) or a route arm ("route@E/H": cap BASE_CAP, ships widened by E and swept over H s in the plan). Returns flyCapped's record plus `extra` and `horizon` (null for a fixed arm). */
export function flyRoute(pilot, mission, armName, { seconds = E.SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, energy = NS.CLASSES[CLASS].capacityJ } = {}) {
    const route = parseRoute(armName), cap = route ? BASE_CAP : E.capOf(armName), extra = route ? route.extra : 0, horizon = route ? route.horizon : H.HORIZON_S;
    if (mission.dropped) throw new Error("subShipRouteNav.flyRoute: the mission was dropped (no waypoints)");
    const arm = E.BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points;
    let leg = 0, needs = { ...NS.initialNeeds(CLASS), energy }, energyUsed = 0;
    const build = (t, from, withOwn) => H.buildLadderField(routeShapes(sc, t, { mode, blind: spec.blind, horizon, extra }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: spec.edge } : { ladder, edgeExtra: spec.edge });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
        let target = H.hardTarget(arm, s, field, wps[leg], { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth });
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
    return { arm: armName, cap, extra: route ? extra : null, horizon: route ? horizon : null, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed };
}

/** The grid cell DEV designates from rows ({ arm, status, complete }): the most completed missions among GRID; ties to the fewer collisions, then the smaller extra, then the smaller horizon. null for no grid rows. */
export function chooseCell(rows) {
    let best = null;
    for (const arm of GRID) {
        const rs = rows.filter((r) => r.arm === arm);
        if (!rs.length) continue;
        const done = rs.filter((r) => r.complete).length, hits = rs.filter((r) => r.status === "collided").length, { extra, horizon } = parseRoute(arm);
        const better = best === null || done > best.done || (done === best.done && (hits < best.hits || (hits === best.hits && (extra < best.extra || (extra === best.extra && horizon < best.horizon)))));
        if (better) best = { arm, done, hits, extra, horizon };
    }
    return best ? best.arm : null;
}
