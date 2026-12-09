// WebGLEngine/brain/subAvoidMissionNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 22 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, written before this file; the gate is brain/subAvoidMissionNav-selfcheck.mjs)
//
// THE TURN-AWAY RULE IN THE ENERGY MISSIONS. brain/subAvoidNav.mjs (FOLLOW-UPS 8 to 13) turns the vessel away from a ship along its own 35 m turn arc; it was flown only in the 260 s hard-traffic world at 3 m/s with no battery. This module writes subEnergyNav.flyCapped's flight loop out a sixth time
// with a fixed cap (default 2.5 m/s) and, for the arm "avoid@C", the plan `any+predict+edge` (NO yield) and each tick the heading of subAvoidNav.avoidHeadingArc with FOLLOW-UP 13's designated options (edge, least, leastEdge). A fixed arm (E.REFERENCE or "...@cap") is flyCapped's flight. The mission generator, the plan, the field, the
// rule, the vessel and the battery are CALLED. OPTIMISTIC, said plainly: ships hold course and their velocity is told exactly, the rule's arcs are tested at the rule's own 3 m/s and not at the speed flown, one battery, no recharge. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as AV from "./subAvoidNav.mjs";

export const BASE_CAP = 2.5, AVOID_PREFIX = "avoid@", AVOID_PLAN = "any+predict+edge", OPTIONS = Object.freeze({ edge: true, least: true, leastEdge: true });
export const HELD_FIRST = 20181, HELD_N = 60, DEV_FIRST = 1, DEV_N = 30, CLASS = "battery";
export const avoidArm = (cap = BASE_CAP) => `${AVOID_PREFIX}${cap}`;
export const DESIGNATED = avoidArm(BASE_CAP);
export const HELD_ARMS = Object.freeze([E.REFERENCE, E.armOf(2.5), E.armOf(1.5), DESIGNATED]);

/** The cap of an avoid arm's name; null for any other name. A cap of zero is refused. */
export function parseAvoid(arm) {
    const m = /^avoid@(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m) return null;
    if (!(Number(m[1]) > 0)) throw new Error(`subAvoidMissionNav.parseAvoid: the cap must be positive ("${arm}")`);
    return Number(m[1]);
}

let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** The heading the avoid arm flies at a state: subAvoidNav.avoidHeadingArc with FOLLOW-UP 13's options. Returns its { heading, fired, turned, stuck }. */
export const avoidChoice = (s, t, h0, sc) => AV.avoidHeadingArc(s.pos[0], s.pos[1], t, S.attitude(s).heading, h0, sc.obstacles, sc.minDepth, OPTIONS);

/** subEnergyNav.flyCapped with the arm either fixed (the same flight) or "avoid@C". `onTick` (FOLLOW-UP 24's audit; default none, no effect on the flight) is called on every tick of an avoid arm, before the step, with { tick, x, y, hc (the current heading), h0 (the plan's heading), choice (avoidChoice's answer) }. Returns flyCapped's record plus `turn` (true for an avoid arm), `fires`, `turns` and `stuck` (ticks; 0 for a fixed arm). */
export function flyAvoidMission(pilot, mission, armName, { seconds = E.SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, horizon = H.HORIZON_S, energy = NS.CLASSES[CLASS].capacityJ, onTick = null } = {}) {
    const avoidCap = parseAvoid(armName), turn = avoidCap !== null, cap = turn ? avoidCap : E.capOf(armName);
    if (mission.dropped) throw new Error("subAvoidMissionNav.flyAvoidMission: the mission was dropped (no waypoints)");
    const arm = turn ? AVOID_PLAN : E.BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points;
    let leg = 0, needs = { ...NS.initialNeeds(CLASS), energy }, energyUsed = 0, fires = 0, turns = 0, stuck = 0;
    const build = (t, from, withOwn) => H.buildLadderField(H.planShapes(sc, t, { mode, blind: spec.blind, horizon }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: spec.edge } : { ladder, edgeExtra: spec.edge });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
        let target = H.hardTarget(arm, s, field, wps[leg], { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth });
        if (turn) {
            const h0 = target.heading, a = avoidChoice(s, i * dt, h0, sc);
            if (onTick) onTick({ tick: i, x: s.pos[0], y: s.pos[1], hc: S.attitude(s).heading, h0, choice: a });
            if (a.fired) fires++; if (a.turned) turns++; if (a.stuck) stuck++;
            target = { ...target, heading: a.heading };
        }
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
    return { arm: armName, cap, turn, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed, fires, turns, stuck };
}
