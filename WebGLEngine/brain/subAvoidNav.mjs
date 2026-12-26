// WebGLEngine/brain/subAvoidNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 8" of brain/SUB_FIELD_NAV_WIP.md, the gate is brain/subAvoidNav-selfcheck.mjs)
//
// A VESSEL THAT TURNS AWAY FROM A SHIP. brain/subHardNav.mjs's best traffic arm only SLOWS for a ship. Here, every tick, if holding the plan's heading would bring the vessel within r + half-hull + SHIP_CLEAR of a ship in the next SHIP_LOOK_S seconds, the heading is the nearest of h0 +-15, +-30 .. +-90 degrees
// that clears every ship AND every static obstacle (by STATIC_CLEAR) over the same look. The plan, the field and the vessel are subHardNav's, CALLED not copied. OPTIMISTIC, said plainly: the turn is tested as if it were instant, the ships hold course and the planner is told their velocity exactly.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";

export const AVOID_ARMS = Object.freeze(["any+predict+edge+yield", "any+predict+edge+avoid", "any+predict+edge+yield+avoid"]), REFERENCE = "any+predict+edge+yield", DESIGNATED = "any+predict+edge+avoid";
export const SHIP_CLEAR = 30, SHIP_LOOK_S = 25, AVOID_STEP = Math.PI / 12, AVOID_MAX = Math.PI / 2, STATIC_CLEAR = 12;
export const HELD8 = Object.freeze(N.range(801, 860)), SETS = Object.freeze({ dev: H.HARD_SETS.dev, held8: HELD8 });
// the arm's name in subHardNav's table, and whether the turn is on
const BASE = Object.freeze({ "any+predict+edge+yield": ["any+predict+edge+yield", false], "any+predict+edge+avoid": ["any+predict+edge", true], "any+predict+edge+yield+avoid": ["any+predict+edge+yield", true],
    "any+predict+edge+avoid-arc": ["any+predict+edge", true, "arc"], "any+predict+edge+avoid-arc-edge": ["any+predict+edge", true, "arc-edge"],
    "any+predict+edge+avoid-arc-edge-least": ["any+predict+edge", true, "arc-edge-least"], "any+predict+edge+avoid-arc-edge-least-edge": ["any+predict+edge", true, "arc-edge-least-edge"],
    "any+predict+edge+avoid-arc-edge-least-edge-plan": ["any+predict+edge", true, "arc-edge-least-edge-plan"] });   // FOLLOW-UP 18: the trigger also fires when the plan's own arc leaves the band   // FOLLOW-UP 12: stuck, the least bad heading   // FOLLOW-UP 10: candidates also kept off the region's edge   // FOLLOW-UP 9: FOLLOW-UP 8's designated rule, every heading tested along the turning arc
/** FOLLOW-UP 9 (registered first): the arc arm, its reference, the turning radius (subCurrentNav's R_TURN, 35 m) and HELD9. */
export const ARC_ARMS = Object.freeze(["any+predict+edge+avoid", "any+predict+edge+avoid-arc"]), ARC_REFERENCE = "any+predict+edge+avoid", ARC_DESIGNATED = "any+predict+edge+avoid-arc";
export const R_TURN = 35, HELD9 = Object.freeze(N.range(8801, 8860));
/** FOLLOW-UP 10 (registered first): the edge arm, its reference, and HELD10. The edge band is subHardNav's EDGE_EXTRA (20 m). */
export const EDGE_ARMS = Object.freeze(["any+predict+edge+avoid-arc", "any+predict+edge+avoid-arc-edge"]), EDGE_REFERENCE = "any+predict+edge+avoid-arc", EDGE_DESIGNATED = "any+predict+edge+avoid-arc-edge";
export const HELD10 = Object.freeze(N.range(8901, 8960));
/** FOLLOW-UP 12 (registered first): the least-bad arm, its reference, and HELD12 (9701-9760, corrected before any code from 9301-9360, which subNavRoute uses). */
export const LEAST_ARMS = Object.freeze(["any+predict+edge+avoid-arc-edge", "any+predict+edge+avoid-arc-edge-least"]), LEAST_REFERENCE = "any+predict+edge+avoid-arc-edge", LEAST_DESIGNATED = "any+predict+edge+avoid-arc-edge-least";
export const HELD12 = Object.freeze(N.range(9701, 9760));
/** FOLLOW-UP 13 (registered first): the least arm whose least-bad measure also prices the edge band, its reference (FOLLOW-UP 12's designated), and HELD13 (9901-9960). */
export const LEASTEDGE_ARMS = Object.freeze(["any+predict+edge+avoid-arc-edge-least", "any+predict+edge+avoid-arc-edge-least-edge"]), LEASTEDGE_REFERENCE = "any+predict+edge+avoid-arc-edge-least", LEASTEDGE_DESIGNATED = "any+predict+edge+avoid-arc-edge-least-edge";
export const HELD13 = Object.freeze(N.range(9901, 9960));
/** FOLLOW-UP 18 (registered first): the plan-edge arm, its reference (FOLLOW-UP 13's designated), the arm FOLLOW-UP 13 is replicated against, and HELD18 (17701-17760). */
export const PLAN_ARMS = Object.freeze(["any+predict+edge+avoid-arc-edge-least", "any+predict+edge+avoid-arc-edge-least-edge", "any+predict+edge+avoid-arc-edge-least-edge-plan"]), PLAN_REFERENCE = "any+predict+edge+avoid-arc-edge-least-edge", PLAN_DESIGNATED = "any+predict+edge+avoid-arc-edge-least-edge-plan";
export const HELD18 = Object.freeze(N.range(17701, 17760));
let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** The offsets tried, in order: +15, -15, +30, -30 ... +90, -90 degrees (starboard, the plan's positive heading, first). */
export const OFFSETS = Object.freeze((() => { const o = []; for (let k = 1; k * AVOID_STEP <= AVOID_MAX + 1e-12; k++) o.push(k * AVOID_STEP, -k * AVOID_STEP); return o; })());

/** Does holding heading h at speed V from (x, y) at time t come within r + half-hull + SHIP_CLEAR of a ship (or, for a static obstacle, + STATIC_CLEAR) at any whole second 0..SHIP_LOOK_S? Obstacles the vessel passes beneath (keel + VMARGIN not above minDepth) are skipped. */
export function conflictHeading(x, y, t, h, obstacles, minDepth, { V = N.CRUISE, ships = true, statics = false } = {}) {
    const vx = V * Math.cos(h), vy = -V * Math.sin(h);
    for (const o of obstacles) {
        if (!(o.keel + H.VMARGIN > minDepth)) continue;
        const isShip = o.type === "ship";
        if (isShip ? !ships : !statics) continue;
        const clear = o.r + N.HULL_HALF + (isShip ? SHIP_CLEAR : STATIC_CLEAR);
        for (let k = 0; k <= SHIP_LOOK_S; k++) { const [ox, oy] = H.posAt(o, t + k); if (Math.hypot(x + vx * k - ox, y + vy * k - oy) < clear) return true; }
    }
    return false;
}
/** FOLLOW-UP 9: where the vessel is `k` s on, turning from heading `hc` the shorter way to `h` on a circle of radius R_TURN at speed V, then straight on h. */
export function arcPos(x, y, hc, h, k, V = N.CRUISE) {
    let d = h - hc; d = Math.atan2(Math.sin(d), Math.cos(d));
    if (d === 0) return [x + V * k * Math.cos(h), y - V * k * Math.sin(h)];
    const sg = Math.sign(d), w = V / R_TURN, T = Math.abs(d) / w, r = V / (sg * w), at = (tt) => { const psi = hc + sg * w * tt; return [x + r * (Math.sin(psi) - Math.sin(hc)), y + r * (Math.cos(psi) - Math.cos(hc))]; };
    if (k <= T) return at(k);
    const [ex, ey] = at(T), rest = k - T; return [ex + V * rest * Math.cos(h), ey - V * rest * Math.sin(h)];
}
/** arcPos at the whole seconds of one arc, each worked out when it is first asked for: the arc is the same for every obstacle it is tested against. */
const arcAt = (x, y, hc, h, V) => { const p = []; return (k) => p[k] || (p[k] = arcPos(x, y, hc, h, k, V)); };
/** FOLLOW-UP 9: conflictHeading's test along the arc from the current heading `hc` (the same obstacles, clearances, depth rule and whole seconds 0..SHIP_LOOK_S). */
export function conflictArc(x, y, t, hc, h, obstacles, minDepth, { V = N.CRUISE, ships = true, statics = false, edge = false, region = N.REGION, at = H.posAt } = {}) {   // region, at: FOLLOW-UP 19 -- the tank's walls and the tank's own motion (defaults: the open sea's, as before)
    const arc = arcAt(x, y, hc, h, V);
    if (edge) { const R = region, E = H.EDGE_EXTRA; for (let k = 0; k <= SHIP_LOOK_S; k++) { const [px, py] = arc(k); if (px < R.x0 + E || px > R.x1 - E || py < R.y0 + E || py > R.y1 - E) return true; } }   // FOLLOW-UP 10
    for (const o of obstacles) {
        if (!(o.keel + H.VMARGIN > minDepth)) continue;
        const isShip = o.type === "ship";
        if (isShip ? !ships : !statics) continue;
        const clear = o.r + N.HULL_HALF + (isShip ? SHIP_CLEAR : STATIC_CLEAR);
        for (let k = 0; k <= SHIP_LOOK_S; k++) { const [ox, oy] = at(o, t + k), [px, py] = arc(k); if (Math.hypot(px - ox, py - oy) < clear) return true; }
    }
    return false;
}
/** FOLLOW-UP 12: the arc's minimum clearance over the look: distance to an obstacle less its required clearance (ships SHIP_CLEAR, statics STATIC_CLEAR; obstacles passed beneath skipped), over obstacles and whole seconds 0..SHIP_LOOK_S. Infinity with none. */
export function minClearArc(x, y, t, hc, h, obstacles, minDepth, { V = N.CRUISE, edge = false, region = N.REGION, at = H.posAt } = {}) {   // edge: FOLLOW-UP 13 -- each sample's distance to the region's nearest side less the band, minimised in too
    let m = Infinity; const arc = arcAt(x, y, hc, h, V);
    if (edge) { const R = region, E = H.EDGE_EXTRA; for (let k = 0; k <= SHIP_LOOK_S; k++) { const [px, py] = arc(k), d = Math.min(px - (R.x0 + E), (R.x1 - E) - px, py - (R.y0 + E), (R.y1 - E) - py); if (d < m) m = d; } }
    for (const o of obstacles) {
        if (!(o.keel + H.VMARGIN > minDepth)) continue;
        const need = o.r + N.HULL_HALF + (o.type === "ship" ? SHIP_CLEAR : STATIC_CLEAR);
        for (let k = 0; k <= SHIP_LOOK_S; k++) { const [ox, oy] = at(o, t + k), [px, py] = arc(k), d = Math.hypot(px - ox, py - oy) - need; if (d < m) m = d; }
    }
    return m;
}
/** FOLLOW-UP 9: avoidHeading with every test along the arc from the current heading hc; the same offsets, order and stuck rule. */
export function avoidHeadingArc(x, y, t, hc, h0, obstacles, minDepth, { edge = false, least = false, leastEdge = false, planEdge = false, region = N.REGION, at = H.posAt } = {}) {   // region, at: FOLLOW-UP 19, passed to every test   // planEdge: FOLLOW-UP 18 -- the trigger also fires when the plan's own arc leaves the band (edgeOnly: it fired for that alone)   // leastEdge: FOLLOW-UP 13 -- the least-bad measure prices the edge band   // least: FOLLOW-UP 12 -- stuck, the heading (plan's or an offset, in order) with the largest minClearArc   // edge: FOLLOW-UP 10 -- candidates (not the trigger) also refused within EDGE_EXTRA of the region's edge
    const W = { region, at }, shipC = conflictArc(x, y, t, hc, h0, obstacles, minDepth, W), edgeOnly = !shipC && planEdge && conflictArc(x, y, t, hc, h0, obstacles, minDepth, { ...W, ships: false, statics: false, edge: true });
    if (!shipC && !edgeOnly) return { heading: h0, fired: false, turned: false, stuck: false, edgeOnly: false };
    for (const d of OFFSETS) {
        const h = h0 + d;
        if (!conflictArc(x, y, t, hc, h, obstacles, minDepth, { ...W, ships: true, statics: true, edge })) return { heading: h, fired: true, turned: true, stuck: false, edgeOnly };
    }
    if (least) { const me = { ...W, edge: leastEdge }; let best = h0, bm = minClearArc(x, y, t, hc, h0, obstacles, minDepth, me); for (const d of OFFSETS) { const m = minClearArc(x, y, t, hc, h0 + d, obstacles, minDepth, me); if (m > bm) { bm = m; best = h0 + d; } } return { heading: best, fired: true, turned: false, stuck: true, edgeOnly }; }
    return { heading: h0, fired: true, turned: false, stuck: true, edgeOnly };
}
/** The heading to fly: { heading, fired (h0 conflicts with a ship), turned (a candidate was taken), stuck (fired and none qualified) }. */
export function avoidHeading(x, y, t, h0, obstacles, minDepth) {
    if (!conflictHeading(x, y, t, h0, obstacles, minDepth)) return { heading: h0, fired: false, turned: false, stuck: false };
    for (const d of OFFSETS) {
        const h = h0 + d;
        if (!conflictHeading(x, y, t, h, obstacles, minDepth, { ships: true, statics: true })) return { heading: h, fired: true, turned: true, stuck: false };
    }
    return { heading: h0, fired: true, turned: false, stuck: true };
}

/** Fly one hard-traffic scenario under an arm of AVOID_ARMS; the record of flyHard plus { fires, turns, stuck, hit }. */
export function flyAvoid(pilot, sc, armName, { seconds = H.SECONDS_HARD, dt = S.DT, model = navModel(), ladder = H.MARGIN_LADDER, yieldSpeed = H.YIELD_SPEED, horizon = H.HORIZON_S } = {}) {
    if (!BASE[armName]) throw new Error(`subAvoidNav.flyAvoid: unknown arm "${armName}" (${[...AVOID_ARMS, ARC_DESIGNATED, EDGE_DESIGNATED, LEAST_DESIGNATED, LEASTEDGE_DESIGNATED, PLAN_DESIGNATED].join(", ")})`);
    const [arm, turn, how] = BASE[armName], spec = H.ARM_SPEC[arm], total = Math.round(seconds / dt), st = sc.start, every = Math.max(1, Math.round(H.REPLAN_S / dt)), mode = "predict";
    let field = H.buildLadderField(H.planShapes(sc, 0, { mode, blind: false, horizon }), sc.goal, st, { ladder, edgeExtra: spec.edge }), replans = 0;
    const field0 = field, sc0 = N.cellOf(field, st.x, st.y), noRoute = !(sc0 && field.dist[sc0.i] < N.BIG);
    let s = S.createState({ pos: [st.x, st.y, -st.depth], speed: st.speed, heading: st.heading, pitch: st.pitch, bank: st.bank, gamma: 0, w: [0, 0, 0], model });
    const clearAt = (x, y, depth, tt) => sc.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, tt)), Infinity);
    let status = "timeout", path = 0, minClear = clearAt(st.x, st.y, st.depth, 0), ticks = 0, t = null, hit = null, fires = 0, turns = 0, stuck = 0, edgeFires = 0;
    for (let i = 0; i < total; i++) {
        if (i > 0 && i % every === 0) { field = H.buildLadderField(H.planShapes(sc, i * dt, { mode, blind: false, horizon }), sc.goal, { x: s.pos[0], y: s.pos[1] }, { ladder, own: { x: s.pos[0], y: s.pos[1] }, edgeExtra: spec.edge }); replans++; }
        let target = H.hardTarget(arm, s, field, sc.goal, { obstacles: sc.obstacles, t: i * dt, at: H.posAt, minDepth: sc.minDepth, yieldSpeed });
        if (turn) {
            const a = how === "arc" || how === "arc-edge" || how === "arc-edge-least" || how === "arc-edge-least-edge" || how === "arc-edge-least-edge-plan" ? avoidHeadingArc(s.pos[0], s.pos[1], i * dt, S.attitude(s).heading, target.heading, sc.obstacles, sc.minDepth, { edge: how !== "arc", least: how === "arc-edge-least" || how === "arc-edge-least-edge" || how === "arc-edge-least-edge-plan", leastEdge: how === "arc-edge-least-edge" || how === "arc-edge-least-edge-plan", planEdge: how === "arc-edge-least-edge-plan" }) : avoidHeading(s.pos[0], s.pos[1], i * dt, target.heading, sc.obstacles, sc.minDepth);
            if (a.fired) fires++; if (a.turned) turns++; if (a.stuck) stuck++; if (a.edgeOnly) edgeFires++;
            target = { ...target, heading: a.heading };
        }
        const cv = ST.currentAt(sc.current, i * dt), cmd = pilot(s, target, cv), res = S.stepSub(model, s, cmd, dt, cv, sc.weightError), px = s.pos[0], py = s.pos[1];
        s = res.state; ticks++;
        if (res.status !== "submerged") { status = res.status; break; }
        const x = s.pos[0], y = s.pos[1], now = (i + 1) * dt;
        path += Math.hypot(x - px, y - py);
        const clear = clearAt(x, y, -s.pos[2], now);
        if (clear < minClear) minClear = clear;
        if (clear < 0) { status = "collided"; hit = (sc.obstacles.find((o) => H.gapTo(o, x, y, -s.pos[2], now) < 0) || {}).type || null; break; }
        if (x < N.REGION.x0 || x > N.REGION.x1 || y < N.REGION.y0 || y > N.REGION.y1) { status = "left"; break; }
        if (MT.reached(s, sc.goal)) { status = "reached"; t = now; break; }
    }
    return { arm: armName, kind: sc.kind, seed: sc.seed, shipSpeed: sc.shipSpeed, status, hit, reached: status === "reached", t, path, chord: Math.hypot(sc.goal.x - st.x, sc.goal.y - st.y), minClearance: minClear, ticks, margin: field0.margin, noRoute, replans, fires, turns, stuck, edgeFires };
}
