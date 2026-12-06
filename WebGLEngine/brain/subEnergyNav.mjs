// WebGLEngine/brain/subEnergyNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 18 [SERIES B]" in brain/SUB_FIELD_NAV_WIP.md, written before this file; the gate is brain/subEnergyNav-selfcheck.mjs)
//
// WHERE ENERGY BINDS, DOES A SLOWER VESSEL WIN? Series B's mission flyer (brain/subMissionNav.mjs) fixes each arm's speed cap in a table (Infinity or 2.5 m/s) and its time limit at 450 s. This module writes that flight loop out again with the CAP and the TIME LIMIT as parameters
// and nothing else changed: the mission generator, the plan, the field, the yield test, the vessel and the battery are CALLED (subMissionNav, subHardNav, subNeeds, subModel6dof). A cap at or above the planner's own speed flies the reference's flight. OPTIMISTIC, said plainly: exact
// position, exact map, ships told exactly, one battery, one hotel load, no recharge, a cap fixed for the whole mission. No clock, no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as NS from "../physics/mechanics/subNeeds.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as SB from "./subMissionNav.mjs";

export const BASE_ARM = "any+predict+edge+yield", REFERENCE = BASE_ARM, CAPS = Object.freeze([2.75, 2.5, 2.25, 2.0, 1.5]);
export const SECONDS_ENERGY = 1200, WINDOW = Object.freeze([900, 1050]), DRAWS = 20000, DEV_FIRST = 1, HELD_FIRST = 19001, DEV_N = 30, HELD_N = 60, MAX_SEEDS = 400, CLASS = "battery";
export const ARMS = Object.freeze([REFERENCE, ...CAPS.map((c) => `${BASE_ARM}@${c}`)]);
export const OUTCOMES = Object.freeze(["complete", "energy-out", "collided", "left", "timeout"]);

/** The cap of an arm name: Infinity for the reference, the number after "@" for a capped arm; an unknown name throws. */
export function capOf(arm) {
    if (arm === REFERENCE) return Infinity;
    const m = /^any\+predict\+edge\+yield@(\d+(?:\.\d+)?)$/.exec(String(arm));
    if (!m || !(Number(m[1]) > 0)) throw new Error(`subEnergyNav.capOf: unknown arm "${arm}"`);
    return Number(m[1]);
}
export const armOf = (cap) => (cap === Infinity ? REFERENCE : `${BASE_ARM}@${cap}`);

/** The first `count` missions placed over seeds from `first` upward (series B's generator, chord window WINDOW, DRAWS draws); { placed, skipped, short }. `over` overrides the acceptance rule (the gate). */
export function missions(first, count, over = {}) {
    const W = { ...SB.WAYPOINT, chordLo: WINDOW[0], chordHi: WINDOW[1], draws: DRAWS, ...over }, placed = [], skipped = [];
    for (let seed = first; seed < first + MAX_SEEDS && placed.length < count; seed++) {
        const m = SB.missionFor(seed, W);
        if (m.dropped) skipped.push(seed); else placed.push(m);
    }
    return { placed, skipped, short: placed.length < count };
}

let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** subMissionNav.flyMission with the arm's cap taken from its name and the time limit `seconds` (default SECONDS_ENERGY). Returns the same record plus `cap`. */
export function flyCapped(pilot, mission, armName, { seconds = SECONDS_ENERGY, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, yieldSpeed = H.YIELD_SPEED, horizon = H.HORIZON_S, energy = NS.CLASSES[CLASS].capacityJ } = {}) {
    const cap = capOf(armName);
    if (mission.dropped) throw new Error("subEnergyNav.flyCapped: the mission was dropped (no waypoints)");
    const arm = BASE_ARM, spec = H.ARM_SPEC[arm], sc = mission.scenario, st = sc.start, total = Math.round(seconds / dt), every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = spec.replan === "predict" ? "predict" : "now";
    const wps = mission.points;
    let leg = 0, needs = { ...NS.initialNeeds(CLASS), energy }, energyUsed = 0;
    const build = (t, from, withOwn) => H.buildLadderField(H.planShapes(sc, t, { mode, blind: spec.blind, horizon }), wps[leg], from, withOwn ? { ladder, own: from, edgeExtra: spec.edge } : { ladder, edgeExtra: spec.edge });
    let field = build(0, st, false);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null;
    for (let i = 0; i < total; i++) {
        if (spec.replan !== "none" && i > 0 && i % every === 0) field = build(i * dt, { x: s.pos[0], y: s.pos[1] }, true);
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
    return { arm: armName, cap, seed: mission.seed, status, complete: status === "complete", legs: leg, t, path, chord: mission.chord, energyUsed, energyLeft: needs.energy, jPerM: path > 0 ? energyUsed / path : NaN, minClearance: minClear, ticks, hit, shipSpeed: sc.shipSpeed };
}

/** The cap the registration's rule designates from DEV rows ({ arm, complete }): most completed missions among the capped arms, ties to the faster cap; the reference is excluded. null for no capped rows. */
export function chooseCap(rows) {
    let best = null;
    for (const cap of CAPS) {
        const rs = rows.filter((r) => r.arm === armOf(cap));
        if (!rs.length) continue;
        const done = rs.filter((r) => r.complete).length;
        if (best === null || done > best.done || (done === best.done && cap > best.cap)) best = { cap, done };
    }
    return best ? best.cap : null;
}
