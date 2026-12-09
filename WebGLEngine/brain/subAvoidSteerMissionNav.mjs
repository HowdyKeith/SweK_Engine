// WebGLEngine/brain/subAvoidSteerMissionNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 27 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, Step 2, written before this file; the gate is brain/subAvoidSteerMissionNav-selfcheck.mjs)
//
// THE PLAN'S WALL, ONE CHANGE (the class the steering audit named: PLAN-OUT, 27 of 32 exits). subAvoidMissionNav's arm `avoid@C` plans with `any+predict+edge`, whose ladder field keeps EDGE_EXTRA (20 m) off the region's wall beyond hull and margin. Here the arm `avoidsteer@C` is that arm with the plan's field keeping PLAN_EDGE (40 m) off the wall
// (`edgeExtra` 40 in every ladder field the loop builds, the replans included); the rule, its candidates (whose own edge test keeps its 20 m), the speed and everything else are unchanged. The loop is subEnergyNav.flyCapped's written out a tenth time (subAvoidSteerMissionNav's differs only in the field's wall and the missing speed cap). The other
// arms (the reference, the fixed caps, `avoid@C`) are subAvoidMissionNav's flights, CALLED. OPTIMISTIC, said plainly: ships hold course and their velocity is told exactly, the rule's arcs are tested at its own 3 m/s, one battery, no recharge. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as A from "./subAvoidMissionNav.mjs";

export const BASE_CAP = A.BASE_CAP, STEER_PREFIX = "avoidsteer@", PLAN_EDGE = 40;
export const HELD_FIRST = 20421, HELD_N = 60, DEV_FIRST = 1, DEV_N = 30;
export const steerArm = (cap = BASE_CAP) => `${STEER_PREFIX}${cap}`;
export const DESIGNATED = steerArm(BASE_CAP), REFERENCE_AVOID = A.DESIGNATED;
export const HELD_ARMS = Object.freeze([E.REFERENCE, E.armOf(2.5), REFERENCE_AVOID, DESIGNATED]);

/** The cap of an avoidsteer arm's name; null for any other name. A cap of zero is refused. */
export function parseSteer(arm) {
    const m = /^avoidsteer@(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m) return null;
    if (!(Number(m[1]) > 0)) throw new Error(`subAvoidSteerMissionNav.parseSteer: the cap must be positive ("${arm}")`);
    return Number(m[1]);
}
let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** The flight of an arm of HELD_ARMS: avoidsteer@C is flown here, every other arm is subAvoidMissionNav's flight (record plus `edgeExtra` 20, the wall the unchanged plan keeps). `onTick` and `wide` as in flySteerMission. */
export function flyArm(pilot, mission, armName, opts = {}) {
    if (parseSteer(armName) !== null) return flySteerMission(pilot, mission, armName, opts);
    const { wide, ...rest } = opts;
    return { ...A.flyAvoidMission(pilot, mission, armName, rest), edgeExtra: H.EDGE_EXTRA };
}

/** subAvoidMissionNav.flyAvoidMission's loop for the arm "avoidsteer@C". `onTick` (default none, no effect) is called every tick before the step with { tick, x, y, hc, h0, choice (avoidChoice's answer) }. The record is flyAvoidMission's plus `edgeExtra` (the wall the plan kept, m; 40 with `wide`, 20 without). */
export function flySteerMission(pilot, mission, armName, { seconds = E.SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, horizon = H.HORIZON_S, energy = NS.CLASSES[A.CLASS].capacityJ, onTick = null, wide = true } = {}) {
    const avoidCap = parseSteer(armName), turn = true, cap = avoidCap;
    if (avoidCap === null) throw new Error(`subAvoidSteerMissionNav.flySteerMission: "${armName}" is not an avoidsteer arm`);
    if (mission.dropped) throw new Error("subAvoidSteerMissionNav.flySteerMission: the mission was dropped (no waypoints)");
    const arm = turn ? A.AVOID_PLAN : E.BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points;
    let leg = 0, needs = { ...NS.initialNeeds(A.CLASS), energy }, energyUsed = 0, fires = 0, turns = 0, stuck = 0;
    const wall = wide ? PLAN_EDGE : spec.edge;
    const build = (t, from, withOwn) => H.buildLadderField(H.planShapes(sc, t, { mode, blind: spec.blind, horizon }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: wall } : { ladder, edgeExtra: wall });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
        let target = H.hardTarget(arm, s, field, wps[leg], { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth });
        if (turn) {
            const h0 = target.heading, a = A.avoidChoice(s, i * dt, h0, sc);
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
    return { arm: armName, cap, turn, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed, fires, turns, stuck, edgeExtra: wall };
}
