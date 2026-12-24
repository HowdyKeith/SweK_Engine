// WebGLEngine/brain/subTankNav.mjs -- UNNUMBERED (the version is chosen at ship time; the design is "FOLLOW-UP 4" of brain/SUB_FIELD_NAV_WIP.md, the gate is brain/subTankNav-selfcheck.mjs)
//
// NAVIGATION IN THE SUB AQUARIUM'S TANK, WITHOUT A PICTURE: a seeded SEA of obstacles for the standard 500 x 300 m tank (two islands of overlapping discs, three icebergs with a keel, two ships that patrol a straight lane and turn round at its ends) and a NAVIGATOR that
// gives one sub a goal and the heading to it, using the plan of brain/subHardNav.mjs -- the code the harder navigation test (HELD4) was flown on, with its `grid` and obstacle-position options. THE NAVIGATOR ONLY REPLACES THE SUB'S WANDERING TARGET: the sub's own pilot (the PD autopilot, the
// network, the stateful fly pilot) still flies it, as in the studies. Contact with an obstacle is COUNTED (a new contact only after HIT_CLEAR_S seconds clear), not punished: an aquarium.
// Arms: straight, any (the plan made when the goal is drawn), any+replan, any+predict (the default; every HELD4 name, one code path). Unlike the study a plan here ALWAYS keeps the vessel's own 15 m free (a sub that starts a goal inside a zone still has a way out).
// Pure: no DOM, no clock (the caller says what time it is and how long the tick was), no Math.random.
"use strict";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as A from "./subAvoidNav.mjs";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import { GOAL_FLOOR, blockedByFloor, clearOfRidge, roomFor, shallows } from "./subTankRidge.mjs";

export const TANK_LENGTH = 500, TANK_WIDTH = 300, TANK_GRID = Object.freeze({ x0: 0, y0: 0, w: 100, h: 60 });
export const TANK_ARMS = Object.freeze(["straight", "any", "any+replan", "any+predict"]), DEFAULT_ARM = "any+predict";
export const DEPTH_MIN = 14, DEPTH_MAX = 40;   // the tank's own wandering range (render/subAquariumSim.mjs); the gate holds the two together
export const SCENE = Object.freeze({ islands: 2, bergs: 3, ships: 2, wallClear: 30, gap: 24, laneClear: 10 });
// a goal is r + GOAL_CLEAR m from every static disc and every lane: 28 = the plan's 16 m at the widest margin + 12 m, so the goal cell is free and the 10 m arrival circle stays out of the zone (the study kept r + 40, which in a 500 x 300 m tank with seven obstacles leaves
// almost nothing: the first draft did and fell back to its default corner in 18 of 25 draws)
// 2026-11-17 (nextRounds nav-fleet-avoidance): THE OTHER SUBS AS TRAFFIC. `step` takes the other subs ({ id, x, y, vx, vy, depth }, this tick); each becomes a moving full-depth
// column of FLEET_R (a hull's half-length: two hulls touch at 2 x HULL_HALF, as gapTo counts it) extrapolated along its velocity, in the plan's predicted shapes. A column is
// conservative -- the plan is a plan view, so subs at different depths still keep apart -- and a CONTACT between subs is counted in three dimensions (the hulls within 2 x HULL_HALF
// on the plane and SUB_CONTACT_DZ in depth), in subHits, apart from the scene's hits. The contacts are counted whenever the others are given; they are planned around only when
// step's avoidFleet is on (so "off" is measured with the same eyes).
export const FLEET_R = N.HULL_HALF, SUB_CONTACT_DZ = 2;
/** The other subs as obstacles for a plan made at time t: [{ type "sub", id, x, y, vx, vy, r, keel Infinity, t0 }]. */
export const fleetObstacles = (others, t) => (others || []).map((q) => ({ type: "sub", id: q.id, x: q.x, y: q.y, vx: q.vx, vy: q.vy, r: FLEET_R, keel: Infinity, t0: t }));
/** Where an obstacle is at time t: a sub straight along its velocity from t0, anything else as the scene moves it. */
export const fleetAt = (o, t) => (o.type === "sub" ? [o.x + o.vx * (t - o.t0), o.y + o.vy * (t - o.t0)] : sceneAt(o, t));
/** Is this sub touching another (three dimensions)? */
export const subTouch = (x, y, depth, others) => (others || []).some((q) => Math.hypot(x - q.x, y - q.y) < 2 * N.HULL_HALF && Math.abs(depth - q.depth) < SUB_CONTACT_DZ);
// 2026-11-30 (FOLLOW-UP 19 of brain/SUB_FIELD_NAV_WIP.md, registered first): THE TURN-AWAY RULE. createNavigator's `turnAway` (OFF by default) passes the plan's heading, every tick the sub is in the tank, through
// brain/subAvoidNav.mjs avoidHeadingArc with FOLLOW-UP 13's options (edge, least, leastEdge), from the sub's own heading. The band the candidates keep off is the TANK's (TANK_REGION, H.EDGE_EXTRA wide); obstacles move
// as the tank moves them (fleetAt); the other subs, when the fleet is avoided, count as ships (asShips). Called, not copied.
export const TANK_REGION = Object.freeze({ x0: 0, x1: TANK_LENGTH, y0: 0, y1: TANK_WIDTH });
/** The other subs as the turn-away rule's ships: fleetObstacles typed "ship" (the rule's ship clearance), each keeping its own motion (`sub`: true, read by turnAt). */
export const asShips = (others, t) => fleetObstacles(others, t).map((o) => ({ ...o, type: "ship", sub: true }));
/** Where the turn-away rule sees an obstacle at time t: an other sub straight along its velocity, anything else as the scene moves it. */
export const turnAt = (o, t) => (o.sub ? [o.x + o.vx * (t - o.t0), o.y + o.vy * (t - o.t0)] : sceneAt(o, t));
export const GOAL_MARGIN = 60, GOAL_MIN_DIST = 150, GOAL_CLEAR = 28, GOAL_TRIES = 200, GOAL_DEPTH_INSET = 2, HIT_CLEAR_S = 1;

const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** A coordinate folded back into [lo, hi] as a ball bouncing between two walls (a triangle wave of period 2 (hi - lo)). */
export function reflect(c, lo, hi) {
    const span = hi - lo, p = (((c - lo) % (2 * span)) + 2 * span) % (2 * span);
    return lo + (p <= span ? p : 2 * span - p);
}
/** An obstacle's centre at tank time t: a static one stays; a ship is at lane.c0 + lane.v t along its lane, folded back at the ends. */
export function sceneAt(o, t) {
    if (!o.lane) return [o.x, o.y];
    const L = o.lane, c = reflect(L.c0 + L.v * t, L.lo, L.hi);
    return L.axis === "x" ? [c, L.fixed] : [L.fixed, c];
}
/** The lane of a ship as a segment [x0, y0, x1, y1]. */
export const laneSegment = (o) => (o.lane.axis === "x" ? [o.lane.lo, o.lane.fixed, o.lane.hi, o.lane.fixed] : [o.lane.fixed, o.lane.lo, o.lane.fixed, o.lane.hi]);

/**
 * A sea for the standard tank: { seed, length, width, obstacles [{ type ("island" | "berg" | "ship"), group, x, y, r, keel (Infinity: full depth), vx: 0, vy: 0, lane (ships: { axis, fixed, lo, hi, c0, v }) }] }.
 * Two islands (a main disc of radius 14 to 22 and one or two satellites of 8 to 14 overlapping it), three icebergs (radius 12 to 22, keel 15 to 35 m) and two ships (radius 8 to 12, keel 18 to 40 m, 1.0 to 2.5 m/s on a lane 150 to 280 m long).
 * Every disc is 30 m inside the walls and 24 m of water from every disc of another group; a ship's lane keeps r + r' + 10 m from every static disc. A tank of another size throws.
 */
export function tankScene(seed, { length = TANK_LENGTH, width = TANK_WIDTH } = {}) {
    if (length !== TANK_LENGTH || width !== TANK_WIDTH) throw new Error(`subTankNav.tankScene: the navigation scene is for the standard ${TANK_LENGTH} x ${TANK_WIDTH} m tank (got ${length} x ${width}): a larger tank's plan costs 4 to 36 times more to rebuild`);
    const r = mulberry((seed * 7919 + 13) >>> 0), u = (lo, hi) => lo + (hi - lo) * r(), placed = [];
    const fits = (d) => d.x - d.r >= SCENE.wallClear && d.x + d.r <= length - SCENE.wallClear && d.y - d.r >= SCENE.wallClear && d.y + d.r <= width - SCENE.wallClear && placed.every((p) => Math.hypot(d.x - p.x, d.y - p.y) >= d.r + p.r + SCENE.gap);
    let g = 0;
    for (let tries = 0; tries < 3000 && g < SCENE.islands; tries++) {
        const r1 = u(14, 22), main = { x: u(60, length - 60), y: u(60, width - 60), r: r1 }, members = [main], nSat = 1 + Math.floor(r() * 2);
        for (let k = 0; k < nSat; k++) { const r2 = u(8, 14), ang = u(0, 2 * Math.PI), dist = (r1 + r2) * u(0.6, 0.9); members.push({ x: main.x + dist * Math.cos(ang), y: main.y + dist * Math.sin(ang), r: r2 }); }
        if (members.every(fits)) { for (const d of members) placed.push({ ...d, group: g, type: "island", keel: Infinity }); g++; }
    }
    for (let tries = 0, b = 0; tries < 3000 && b < SCENE.bergs; tries++) {
        const d = { x: u(60, length - 60), y: u(60, width - 60), r: u(12, 22) }, keel = u(15, 35);
        if (fits(d)) { placed.push({ ...d, group: 1000 + b, type: "berg", keel }); b++; }
    }
    const obstacles = placed.map((p) => ({ type: p.type, group: p.group, x: p.x, y: p.y, r: p.r, keel: p.keel, vx: 0, vy: 0 }));
    for (let tries = 0, made = 0; tries < 400 && made < SCENE.ships; tries++) {
        const axis = r() < 0.5 ? "x" : "y", extent = axis === "x" ? length : width, across = axis === "x" ? width : length, rad = u(8, 12), v = u(1.0, 2.5) * (r() < 0.5 ? 1 : -1), keel = u(18, 40);
        const lo = u(60, extent - 60 - 150), hi = Math.min(extent - 60, lo + u(150, 280)), fixed = u(60, across - 60), c0 = u(lo, hi), lane = { axis, fixed, lo, hi, c0, v };
        const seg = axis === "x" ? [lo, fixed, hi, fixed] : [fixed, lo, fixed, hi];
        if (obstacles.some((o) => o.vx === 0 && !o.lane && N.segmentDistance(o.x, o.y, seg[0], seg[1], seg[2], seg[3]) < rad + o.r + SCENE.laneClear)) continue;
        const [x, y] = sceneAt({ lane }, 0);
        obstacles.push({ type: "ship", group: 2000 + made, x, y, r: rad, keel, vx: 0, vy: 0, lane }); made++;
    }
    return Object.freeze({ seed, length, width, obstacles: Object.freeze(obstacles.map((o) => Object.freeze(o.lane ? { ...o, lane: Object.freeze(o.lane) } : o))) });
}
/** The sea as it is at tank time t: [{ type, group, x, y, r, keel }] (what a page draws). */
export const sceneNow = (scene, t) => scene.obstacles.map((o) => { const [x, y] = sceneAt(o, t); return { type: o.type, group: o.group, x, y, r: o.r, keel: o.keel }; });

/**
 * A navigator for ONE sub in a scene. `step(state, t, dt)` -- the sub's state, the tank's clock and the tick -- keeps the counters, draws a goal when there is none or it has been reached, (re)plans when the arm says, and returns the target
 * { depth, heading, speed } for the sub's own pilot. `snapshot()` is { arm, goal { x, y, depth }, arrivals, hits, replans, noRoute, margin (the plan's), travel (metres on the plane), contact, turnAway, fires, turns, stuck, t (the tank time of the last step, null before one) }; `invalidate()` drops the plan (a sub put back after a loss).
 * `floor` (FOLLOW-UP 46, brain/subTankRidge.mjs): (x, y) -> depth; a goal is then drawn at least GOAL_FLOOR m above it. `iceLook` (metres, with a floor): a berg or ship the floor will not let the vessel pass under is planned round. Neither given: as before.
 * `crossing` (FOLLOW-UP 47, with a floor): no goal is drawn near what is too shallow for it. `round` (with a floor): the plan goes round what is too shallow for the goal's depth; with no route round it is made without (snapshot's `overs` counts those).
 * `turnAway` (FOLLOW-UP 19): the plan's heading through the turn-away rule (see TANK_REGION above); fires / turns / stuck count its ticks (all 0 when it is off).
 */
export function createNavigator(scene, { arm = DEFAULT_ARM, seed = 1, turnAway = false, floor = null, iceLook = null, crossing = false, round = false } = {}) {
    if (!TANK_ARMS.includes(arm)) throw new Error(`subTankNav.createNavigator: unknown arm "${arm}" (${TANK_ARMS.join(", ")})`);
    const rng = mulberry(((seed >>> 0) + 977) >>> 0), u = (lo, hi) => lo + (hi - lo) * rng(), spec = H.ARM_SPEC[arm], mode = spec.replan === "predict" ? "predict" : "now";
    let goal = null, field = null, planT = -Infinity, lastT = null, clearFor = 0, last = null, arrivals = 0, hits = 0, replans = 0, noRoute = false, margin = null, travel = 0, contact = false;
    let others = [], avoid = true, subHits = 0, subContact = false, subClearFor = 0, fires = 0, turns = 0, stuck = 0, overs = 0;
    const shoals = floor && (crossing || round) ? shallows(floor, scene) : null;
    const clearOf = (o, g) => (o.lane ? N.segmentDistance(g.x, g.y, ...laneSegment(o)) : Math.hypot(g.x - o.x, g.y - o.y)) >= o.r + GOAL_CLEAR;
    const known = (t) => (floor && iceLook !== null ? scene.obstacles.map((o) => (blockedByFloor(floor, o, sceneAt(o, t), iceLook) ? { ...o, keel: Infinity } : o)) : scene.obstacles);   // what the plan is told of the sea at t
    const routeFrom = (g, state, t) => {
        const f = H.buildLadderField(H.planShapes({ obstacles: known(t), minDepth: Math.min(-state.pos[2], g.depth) }, t, { mode: "now", at: sceneAt }), g, { x: state.pos[0], y: state.pos[1] }, { grid: TANK_GRID }), c = N.cellOf(f, state.pos[0], state.pos[1]);
        return !!c && f.dist[c.i] < N.BIG;
    };
    function drawGoal(state, t) {
        let pick = null;
        for (let i = 0; i < GOAL_TRIES; i++) {
            const g = { x: u(GOAL_MARGIN, scene.length - GOAL_MARGIN), y: u(GOAL_MARGIN, scene.width - GOAL_MARGIN), depth: u(DEPTH_MIN + GOAL_DEPTH_INSET, DEPTH_MAX - GOAL_DEPTH_INSET) };
            if (Math.hypot(g.x - state.pos[0], g.y - state.pos[1]) < GOAL_MIN_DIST || (floor && floor(g.x, g.y) - g.depth < GOAL_FLOOR) || !scene.obstacles.every((o) => clearOf(o, g)) || (crossing && shoals && !clearOfRidge(shoals(roomFor(g)), g))) continue;
            pick = g;
            if (arm === "straight" || routeFrom(g, state, t)) break;
        }
        goal = pick || { x: scene.length - GOAL_MARGIN, y: scene.width / 2, depth: (DEPTH_MIN + DEPTH_MAX) / 2 };
        field = null;
    }
    function plan(state, t) {
        const at = { x: state.pos[0], y: state.pos[1] };
        const sea = H.planShapes({ obstacles: [...known(t), ...(avoid ? fleetObstacles(others, t) : [])], minDepth: Math.min(-state.pos[2], goal.depth) }, t, { mode, at: fleetAt });
        const make = (shapes) => { field = H.buildLadderField(shapes, goal, at, { own: at, grid: TANK_GRID }); const c = N.cellOf(field, at.x, at.y); noRoute = !(c && field.dist[c.i] < N.BIG); };
        make(round && shoals ? [...sea, ...shoals(roomFor(goal))] : sea);
        if (noRoute && round && shoals) { make(sea); overs++; }   // round if it can, over if it must
        planT = t; replans++; margin = field.margin;
    }
    return {
        arm,
        invalidate() { field = null; },
        step(state, t, dt, fleet = null, avoidFleet = true) {
            const x = state.pos[0], y = state.pos[1], depth = -state.pos[2];
            others = fleet || []; avoid = avoidFleet;   // the other subs are always SEEN (their contacts counted) and AVOIDED only when avoidFleet is on
            if (subTouch(x, y, depth, others)) { if (!subContact) { subHits++; subContact = true; } subClearFor = 0; } else if (subContact) { subClearFor += dt; if (subClearFor >= HIT_CLEAR_S) subContact = false; }
            lastT = t;
            if (last) travel += Math.hypot(x - last[0], y - last[1]);
            last = [x, y];
            if (!goal) drawGoal(state, t);
            const gap = scene.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, t, sceneAt)), Infinity);
            if (gap < 0) { if (!contact) { hits++; contact = true; } clearFor = 0; } else if (contact) { clearFor += dt; if (clearFor >= HIT_CLEAR_S) contact = false; }
            if (MT.reached(state, goal)) { arrivals++; drawGoal(state, t); }
            if (spec.field && (field === null || (spec.replan !== "none" && t - planT >= H.REPLAN_S))) plan(state, t);
            if (x < 0 || x > scene.length || y < 0 || y > scene.width) return { depth: goal.depth, heading: Math.atan2(-(scene.width / 2 - y), scene.length / 2 - x), speed: 2 };   // outside the tank: back to the middle, as a wanderer does
            const target = H.hardTarget(arm, state, field, goal);
            if (!turnAway) return target;
            const obs = avoid ? [...scene.obstacles, ...asShips(others, t)] : scene.obstacles, a = A.avoidHeadingArc(x, y, t, S.attitude(state).heading, target.heading, obs, Math.min(depth, goal.depth), { edge: true, least: true, leastEdge: true, region: TANK_REGION, at: turnAt });
            if (a.fired) fires++; if (a.turned) turns++; if (a.stuck) stuck++;
            return a.heading === target.heading ? target : { ...target, heading: a.heading };
        },
        /** 2026-11-19 (brain/SUB_STATIONS_WIP.md round 5): the planned route's length from (x, y) to the goal -- the field's distance at that cell -- or null with no plan, or no route from there. Reads; changes nothing. */
        routeLength(x, y) { if (!field) return null; const c = N.cellOf(field, x, y); return c && field.dist[c.i] < N.BIG ? field.dist[c.i] : null; },
        snapshot() { return { arm, goal: goal ? { ...goal } : null, arrivals, hits, replans, noRoute, margin, travel, contact, subHits, subContact, turnAway, fires, turns, stuck, overs, t: lastT }; },
    };
}
