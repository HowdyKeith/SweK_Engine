// WebGLEngine/brain/subAvoidEdgeCheapMissionNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 30 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, written before this file; the gate is brain/subAvoidEdgeCheapMissionNav-selfcheck.mjs)
//
// THE CHEAPER QUIET-EDGE TRIGGER. FOLLOW-UP 29's arm `avoidedge@C` fires the new trigger when the plan's own heading arc comes within H.EDGE_EXTRA (20 m) of the region's edge. The arm `avoidedge0@C` is that arm with ONE difference: the new trigger and its candidate search test the arc against the region's edge ITSELF (a band of 0 m),
// done with subAvoidNav.conflictArc's and minClearArc's existing `region` argument, called with the region grown by H.EDGE_EXTRA on every side (so the band 20 m inside the grown region is the real edge). subAvoidNav, subAvoidMissionNav and subAvoidEdgeMissionNav are not edited; the loop is subAvoidEdgeMissionNav's, written out again.
// The old rule's own handling (avoid@C's answer) is unchanged. The arms `avoidedge@C` and the others are the earlier modules' flights, CALLED. OPTIMISTIC, said plainly: ships hold course and their velocity is told exactly, the rule's arcs are tested at 3 m/s and 35 m radius.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as E from "./subEnergyNav.mjs";
import * as A from "./subAvoidMissionNav.mjs";
import * as AV from "./subAvoidNav.mjs";
import * as EM from "./subAvoidEdgeMissionNav.mjs";

export const BASE_CAP = A.BASE_CAP, EDGE_PREFIX = "avoidedge0@";
export const HELD_FIRST = 20541, HELD_N = 60, DEV_FIRST = 1, DEV_N = 30;
export const edgeArm = (cap = BASE_CAP) => `${EDGE_PREFIX}${cap}`;
export const DESIGNATED = edgeArm(BASE_CAP), REFERENCE_AVOID = A.DESIGNATED, REFERENCE_EDGE = EM.DESIGNATED;
export const HELD_ARMS = Object.freeze([E.REFERENCE, E.armOf(2.5), REFERENCE_AVOID, REFERENCE_EDGE, DESIGNATED]);
/** The region grown by the band on every side: tested at the band, an arc is tested against the real edge (a band of 0 m). */
export const REGION0 = Object.freeze({ x0: N.REGION.x0 - H.EDGE_EXTRA, x1: N.REGION.x1 + H.EDGE_EXTRA, y0: N.REGION.y0 - H.EDGE_EXTRA, y1: N.REGION.y1 + H.EDGE_EXTRA });

/** The cap of an avoidedge arm's name; null for any other name. A cap of zero is refused. */
export function parseEdge(arm) {
    const m = /^avoidedge0@(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m) return null;
    if (!(Number(m[1]) > 0)) throw new Error(`subAvoidEdgeCheapMissionNav.parseEdge: the cap must be positive ("${arm}")`);
    return Number(m[1]);
}
let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/**
 * The heading the avoidedge arm flies at a state: avoid@C's answer when the old rule fires; otherwise, when the plan's arc (from the current heading `hc`) comes within the edge band, the first offset of AV.OFFSETS whose arc clears ships, statics and the edge, else FOLLOW-UP 13's least-bad heading with the edge priced in
 * (stuck). Returns { heading, fired, turned, stuck, edgeFired } (edgeFired: the new trigger alone fired). `trigger` false is avoid@C's own answer with edgeFired false.
 */
export function avoidEdgeChoice(s, t, h0, sc, trigger = true) {
    const base = A.avoidChoice(s, t, h0, sc);
    if (!trigger || base.fired) return { ...base, edgeFired: false };
    const x = s.pos[0], y = s.pos[1], hc = S.attitude(s).heading;
    if (!AV.conflictArc(x, y, t, hc, h0, sc.obstacles, sc.minDepth, { ships: false, statics: false, edge: true, region: REGION0 })) return { ...base, edgeFired: false };
    for (const d of AV.OFFSETS) { const h = h0 + d; if (!AV.conflictArc(x, y, t, hc, h, sc.obstacles, sc.minDepth, { ships: true, statics: true, edge: true, region: REGION0 })) return { heading: h, fired: true, turned: true, stuck: false, edgeFired: true }; }
    const me = { edge: true, region: REGION0 }; let best = h0, bm = AV.minClearArc(x, y, t, hc, h0, sc.obstacles, sc.minDepth, me);
    for (const d of AV.OFFSETS) { const m = AV.minClearArc(x, y, t, hc, h0 + d, sc.obstacles, sc.minDepth, me); if (m > bm) { bm = m; best = h0 + d; } }
    return { heading: best, fired: true, turned: false, stuck: true, edgeFired: true };
}

/** The flight of an arm of HELD_ARMS: avoidedge@C is flown here, every other arm is subAvoidMissionNav's flight (record plus `edgeFires` 0). `onTick` and `trigger` as in flyEdgeMission. */
export function flyArm(pilot, mission, armName, opts = {}) {
    if (parseEdge(armName) !== null) return flyEdgeMission(pilot, mission, armName, opts);
    return EM.flyArm(pilot, mission, armName, opts);
}

/** subAvoidMissionNav.flyAvoidMission's loop for the arm "avoidedge@C". `onTick` (default none, no effect) is called every tick before the step with { tick, x, y, hc, h0, choice (avoidChoice's answer) }. The record is flyAvoidMission's plus `edgeFires` (ticks on which the new trigger alone fired; 0 with `trigger` false). */
export function flyEdgeMission(pilot, mission, armName, { seconds = E.SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, horizon = H.HORIZON_S, energy = NS.CLASSES[A.CLASS].capacityJ, onTick = null, trigger = true } = {}) {
    const avoidCap = parseEdge(armName), turn = true, cap = avoidCap;
    if (avoidCap === null) throw new Error(`subAvoidEdgeCheapMissionNav.flyEdgeMission: "${armName}" is not an avoidedge0 arm`);
    if (mission.dropped) throw new Error("subAvoidEdgeCheapMissionNav.flyEdgeMission: the mission was dropped (no waypoints)");
    const arm = turn ? A.AVOID_PLAN : E.BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points;
    let leg = 0, needs = { ...NS.initialNeeds(A.CLASS), energy }, energyUsed = 0, fires = 0, turns = 0, stuck = 0, edgeFires = 0;
    const build = (t, from, withOwn) => H.buildLadderField(H.planShapes(sc, t, { mode, blind: spec.blind, horizon }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: spec.edge } : { ladder, edgeExtra: spec.edge });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
        let target = H.hardTarget(arm, s, field, wps[leg], { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth });
        if (turn) {
            const h0 = target.heading, a = avoidEdgeChoice(s, i * dt, h0, sc, trigger);
            if (onTick) onTick({ tick: i, x: s.pos[0], y: s.pos[1], hc: S.attitude(s).heading, h0, choice: a });
            if (a.fired) fires++; if (a.turned) turns++; if (a.stuck) stuck++; if (a.edgeFired) edgeFires++;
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
    return { arm: armName, cap, turn, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed, fires, turns, stuck, edgeFires };
}
