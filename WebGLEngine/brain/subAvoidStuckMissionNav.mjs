// WebGLEngine/brain/subAvoidStuckMissionNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 25 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, Step 2, written before this file; the gate is brain/subAvoidStuckMissionNav-selfcheck.mjs)
//
// THE STUCK RULE, ONE CHANGE (the class the audit named: EDGE-ONLY, 11 of 11). subAvoidMissionNav's arm `avoid@C` is the turn-away rule of FOLLOW-UPS 8 to 13. Here the arm `avoidstuck@C` is that rule with one addition: when the rule is STUCK (no one of its 12 offsets has an arc clear of the ships, the statics and the 20 m
// edge band over the 25 s look) the offsets are tried again, in the same order, with the edge band at HALF (10 m) before the least-bad fallback; the first offset that clears the ships, the statics and the half band is taken. Nothing else changes. The loop is subEnergyNav.flyCapped's written out an eighth time (the
// seventh is subAvoidMissionNav's, whose text this differs from only in the choice of the heading and in the `relaxed` count). The other arms of the study (the reference, the fixed caps, `avoid@C`) are subAvoidMissionNav's flights, CALLED. OPTIMISTIC, said plainly: ships hold course and their velocity is told exactly, the arcs
// are tested at the rule's own 3 m/s, one battery, no recharge. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as AV from "./subAvoidNav.mjs";
import * as A from "./subAvoidMissionNav.mjs";

export const BASE_CAP = A.BASE_CAP, STUCK_PREFIX = "avoidstuck@", HALF_BAND = H.EDGE_EXTRA / 2;
export const HELD_FIRST = 20301, HELD_N = 60, DEV_FIRST = 1, DEV_N = 30;
export const stuckArm = (cap = BASE_CAP) => `${STUCK_PREFIX}${cap}`;
export const DESIGNATED = stuckArm(BASE_CAP), REFERENCE_AVOID = A.DESIGNATED;
export const HELD_ARMS = Object.freeze([E.REFERENCE, E.armOf(2.5), REFERENCE_AVOID, DESIGNATED]);

/** The cap of an avoidstuck arm's name; null for any other name. A cap of zero is refused. */
export function parseStuck(arm) {
    const m = /^avoidstuck@(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m) return null;
    if (!(Number(m[1]) > 0)) throw new Error(`subAvoidStuckMissionNav.parseStuck: the cap must be positive ("${arm}")`);
    return Number(m[1]);
}
let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** subAvoidNav.conflictArc's edge test with the band as a parameter: true when any whole second 0..SHIP_LOOK_S of the arc from heading hc towards h is within `band` of the region's edge. */
export function edgeArc(x, y, hc, h, band, V = N.CRUISE) {
    const R = N.REGION;
    for (let k = 0; k <= AV.SHIP_LOOK_S; k++) { const [px, py] = AV.arcPos(x, y, hc, h, k, V); if (px < R.x0 + band || px > R.x1 - band || py < R.y0 + band || py > R.y1 - band) return true; }
    return false;
}
/** The heading avoidstuck flies at a state: avoid@C's choice (FOLLOW-UP 13's options) unless it is stuck, then the first offset, in the rule's order, clear of the ships and statics and of the half band: { heading, fired, turned, stuck, relaxed }. `relax: false` is avoid@C's choice exactly (the control). */
export function stuckChoice(s, t, h0, sc, { relax = true } = {}) {
    const x = s.pos[0], y = s.pos[1], hc = S.attitude(s).heading, a = A.avoidChoice(s, t, h0, sc);
    if (!relax || !a.stuck) return { ...a, relaxed: false };
    for (const d of AV.OFFSETS) {
        const h = h0 + d;
        if (!AV.conflictArc(x, y, t, hc, h, sc.obstacles, sc.minDepth, { ships: true, statics: true, edge: false }) && !edgeArc(x, y, hc, h, HALF_BAND)) return { heading: h, fired: true, turned: true, stuck: false, relaxed: true };
    }
    return { ...a, relaxed: false };
}

/** The flight of an arm of HELD_ARMS: avoidstuck@C is flown here, every other arm is subAvoidMissionNav's flight (record plus `relaxed: 0`). `onTick` and `relax` as in flyStuckMission. */
export function flyArm(pilot, mission, armName, opts = {}) {
    if (parseStuck(armName) !== null) return flyStuckMission(pilot, mission, armName, opts);
    const { relax, ...rest } = opts;
    return { ...A.flyAvoidMission(pilot, mission, armName, rest), relaxed: 0 };
}

/** subAvoidMissionNav.flyAvoidMission's loop for the arm "avoidstuck@C". `onTick` (default none, no effect) is called every tick before the step with { tick, x, y, hc, h0, choice (stuckChoice's answer) }. The record is flyAvoidMission's plus `relaxed` (ticks on which the half-band offset was taken). */
export function flyStuckMission(pilot, mission, armName, { seconds = E.SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, horizon = H.HORIZON_S, energy = NS.CLASSES[A.CLASS].capacityJ, onTick = null, relax = true } = {}) {
    const avoidCap = parseStuck(armName), turn = true, cap = avoidCap;
    if (avoidCap === null) throw new Error(`subAvoidStuckMissionNav.flyStuckMission: "${armName}" is not an avoidstuck arm`);
    if (mission.dropped) throw new Error("subAvoidStuckMissionNav.flyStuckMission: the mission was dropped (no waypoints)");
    const arm = turn ? A.AVOID_PLAN : E.BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points;
    let leg = 0, needs = { ...NS.initialNeeds(A.CLASS), energy }, energyUsed = 0, fires = 0, turns = 0, stuck = 0, relaxed = 0;
    const build = (t, from, withOwn) => H.buildLadderField(H.planShapes(sc, t, { mode, blind: spec.blind, horizon }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: spec.edge } : { ladder, edgeExtra: spec.edge });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
        let target = H.hardTarget(arm, s, field, wps[leg], { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth });
        if (turn) {
            const h0 = target.heading, a = stuckChoice(s, i * dt, h0, sc, { relax });
            if (onTick) onTick({ tick: i, x: s.pos[0], y: s.pos[1], hc: S.attitude(s).heading, h0, choice: a });
            if (a.fired) fires++; if (a.turned) turns++; if (a.stuck) stuck++; if (a.relaxed) relaxed++;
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
    return { arm: armName, cap, turn, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed, fires, turns, stuck, relaxed };
}
