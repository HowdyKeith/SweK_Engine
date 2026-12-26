// WebGLEngine/brain/subFleetNav.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 12" of brain/SUB_FIELD_NAV_WIP.md, the gate is brain/subFleetNav-selfcheck.mjs)
//
// A FLEET OF COURIERS IN THE TANK'S SEA, headless. brain/subTankNav.mjs's couriers sail alone: the other subs are not in the plan. Here N couriers are flown together (the studies' autopilot, one navigator each) and two arms are compared: `any+predict` (the tank's own navigator, the other subs invisible to it) and `fleet`
// (the same plan and goal logic, written out here, with every OTHER sub a moving full-depth disc of the half-hull's radius in the plan at each replan). subTankNav, subHardNav and the autopilot are CALLED, not edited. OPTIMISTIC, said plainly: every sub sees every other's exact position and velocity, there is no
// negotiation (all couriers run one rule), a sub is a full-depth column in the plan, and this is a model of the tank page and not the page.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as ST from "./subTask.mjs";
import * as MT from "./missionTask.mjs";
import * as N from "./subFieldNav.mjs";
import * as H from "./subHardNav.mjs";
import * as TN from "./subTankNav.mjs";

export const FLEET_ARMS = Object.freeze(["any+predict", "fleet"]), REFERENCE = "any+predict", DESIGNATED = "fleet", SIZES = Object.freeze([4, 8]);
/** 2026-11-29 (FOLLOW-UP 17, the fleet reconcile): main's SHIPPED avoidance -- subTankNav.createNavigator stepped with the other live subs and avoidFleet on, as the page's sim passes them. Not in FLEET_ARMS: flyFleet accepts it by name. */
export const MAIN_FLEET = "main-fleet";
/** 2026-12-20 (FOLLOW-UP 35, nav-fleet-vertical): `fleet` with the other subs as discs with a KEEL (their depth + the vessel's half height) so the plan passes under a deeper sub, and a courier whose replan finds no route slows to HOLD_SPEED m/s. Accepted by name, not in FLEET_ARMS. */
export const KEEL_FLEET = "fleet-keel", HOLD_SPEED = 1.0;
/** 2026-12-20 (FOLLOW-UP 37, nav-fleet-keel-hold-ablation): the keel arm without the hold, and with a hold at 2 m/s. Accepted by name, not in FLEET_ARMS. */
export const KEEL_NOHOLD = "fleet-keel-nohold", KEEL_HOLD2 = "fleet-keel-hold2", HOLD_FAST = 2.0;
/** 2026-12-21 (FOLLOW-UP 38, nav-keel-no-route-share): the keel arm whose plan falls back to shorter look-aheads (seconds, tried in order) before it holds, and the keel arm with one shorter look-ahead. Accepted by name, not in FLEET_ARMS. */
export const KEEL_LADDER = "fleet-keel-ladder", KEEL_H15 = "fleet-keel-h15", LADDER_HORIZONS = Object.freeze([H.HORIZON_S, 10, 0]), H15_HORIZONS = Object.freeze([15]);
/** 2026-12-21 (FOLLOW-UP 39, nav-look-ahead-sweep): single look-aheads of 10 and 20 s, and 15 s with a fall back to 0 s. Accepted by name, not in FLEET_ARMS. */
export const KEEL_H10 = "fleet-keel-h10", KEEL_H20 = "fleet-keel-h20", KEEL_H15F0 = "fleet-keel-h15f0", H10_HORIZONS = Object.freeze([10]), H20_HORIZONS = Object.freeze([20]), H15F0_HORIZONS = Object.freeze([15, 0]);
/** 2026-12-21 (FOLLOW-UP 40, nav-look-ahead-shorter): single look-aheads of 0, 3 and 5 s, and 10 s with a fall back to 0 s. Accepted by name, not in FLEET_ARMS. */
export const KEEL_H0 = "fleet-keel-h0", KEEL_H3 = "fleet-keel-h3", KEEL_H5 = "fleet-keel-h5", KEEL_H10F0 = "fleet-keel-h10f0", H0_HORIZONS = Object.freeze([0]), H3_HORIZONS = Object.freeze([3]), H5_HORIZONS = Object.freeze([5]), H10F0_HORIZONS = Object.freeze([10, 0]);
/** 2026-12-21 (FOLLOW-UP 41, nav-keel-frontier-replicate): 5 s and 3 s each with a fall back to 0 s. Accepted by name, not in FLEET_ARMS. */
export const KEEL_H5F0 = "fleet-keel-h5f0", KEEL_H3F0 = "fleet-keel-h3f0", H5F0_HORIZONS = Object.freeze([5, 0]), H3F0_HORIZONS = Object.freeze([3, 0]);
/** 2026-12-21 (FOLLOW-UP 42, nav-keel-stall-watchdog): a leg is given up (a new goal is drawn, no arrival counted) when its elapsed time passes WATCHDOG.elapsedS, or its path passes WATCHDOG.detour times its straight distance and is over WATCHDOG.minPath m. Accepted by name, not in FLEET_ARMS. */
export const KEEL_WD = "fleet-keel-wd", KEEL_H5WD = "fleet-keel-h5wd", WATCHDOG = Object.freeze({ elapsedS: 120, detour: 2.5, minPath: 300 }), STALL_S = 150;
/** 2026-12-21 (FOLLOW-UP 43, nav-keel-stall-lateness): `fleet-keel-h5` with a TIME-ONLY watchdog (the path rule at infinity) at 120, 150 and 180 s. Accepted by name, not in FLEET_ARMS. */
export const KEEL_H5W120 = "fleet-keel-h5w120", KEEL_H5W150 = "fleet-keel-h5w150", KEEL_H5W180 = "fleet-keel-h5w180", timeOnly = (elapsedS) => Object.freeze({ elapsedS, detour: Infinity, minPath: Infinity });
/** The options an arm name stands for: { keel, holdSpeed (null: no hold) } for the keel arms, null for the others. */
export const keelOptions = (arm) => (arm === KEEL_FLEET ? { keel: true, holdSpeed: HOLD_SPEED } : arm === KEEL_NOHOLD ? { keel: true, holdSpeed: null } : arm === KEEL_HOLD2 ? { keel: true, holdSpeed: HOLD_FAST } : arm === KEEL_LADDER ? { keel: true, holdSpeed: HOLD_SPEED, horizons: LADDER_HORIZONS } : arm === KEEL_H15 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H15_HORIZONS } : arm === KEEL_H10 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H10_HORIZONS } : arm === KEEL_H20 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H20_HORIZONS } : arm === KEEL_H15F0 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H15F0_HORIZONS } : arm === KEEL_H0 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H0_HORIZONS } : arm === KEEL_H3 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H3_HORIZONS } : arm === KEEL_H5 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H5_HORIZONS } : arm === KEEL_H10F0 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H10F0_HORIZONS } : arm === KEEL_H5F0 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H5F0_HORIZONS } : arm === KEEL_H3F0 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H3F0_HORIZONS } : arm === KEEL_WD ? { keel: true, holdSpeed: HOLD_SPEED, watchdog: WATCHDOG } : arm === KEEL_H5WD ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H5_HORIZONS, watchdog: WATCHDOG } : arm === KEEL_H5W120 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H5_HORIZONS, watchdog: timeOnly(120) } : arm === KEEL_H5W150 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H5_HORIZONS, watchdog: timeOnly(150) } : arm === KEEL_H5W180 ? { keel: true, holdSpeed: HOLD_SPEED, horizons: H5_HORIZONS, watchdog: timeOnly(180) } : null);
export const SECONDS_FLEET = 240, SUB_RADIUS = N.HULL_HALF, CONTACT_XY = 2 * N.HULL_HALF, CONTACT_Z = 5, START = Object.freeze({ xLo: 60, xHi: 440, yLo: 60, yHi: 240, clear: 20, apart: 50, speed: 2.5 });
export const HELD12 = Object.freeze(N.range(1201, 1230)), SETS = Object.freeze({ dev: N.range(1, 10), held12: HELD12 });
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
let MODEL = null;
const navModel = () => MODEL || (MODEL = S.createSubModel(Object.freeze({ ...S.EXPLORER, seabed: 1000 })));

/** A moving disc for the plan from a sub's observed state { x, y, vx, vy }: { type "ship", sub true, x, y, vx, vy, t0, r (SUB_RADIUS), keel Infinity (a full-depth column), group }. */
export const subObstacle = (o, t0, group) => ({ type: "ship", sub: true, group, x: o.x, y: o.y, vx: o.vx, vy: o.vy, t0, r: SUB_RADIUS, keel: Infinity });
/** FOLLOW-UP 35: the same disc with a keel: { ...subObstacle, keel: depth + H.VRADIUS } from an observed state { x, y, vx, vy, depth }. */
export const subKeelObstacle = (o, t0, group) => ({ ...subObstacle(o, t0, group), keel: o.depth + H.VRADIUS });
/** An obstacle's centre at tank time t: a sub is where it was seen plus its velocity times the time since; the sea's obstacles are subTankNav.sceneAt's. */
export const atFor = (o, t) => (o.sub ? [o.x + o.vx * (t - o.t0), o.y + o.vy * (t - o.t0)] : TN.sceneAt(o, t));

/**
 * A navigator for one sub: subTankNav.createNavigator's goal logic and plan, with the plan's obstacle list extended by `others()` (the other subs as { x, y, vx, vy }) at each replan. `others()` returning [] gives the tank navigator's target tick for tick.
 * step(state, t, dt) -> { depth, heading, speed }; snapshot() is { goal, arrivals, hits (the sea's obstacles only), replans, noRoutePlans, travel }.
 */
export function createFleetNavigator(scene, { seed = 1, others = () => [], keel = false, holdSpeed = HOLD_SPEED, horizons = [H.HORIZON_S], watchdog = null } = {}) {
    const rng = mulberry(((seed >>> 0) + 977) >>> 0), u = (lo, hi) => lo + (hi - lo) * rng(), spec = H.ARM_SPEC["any+predict"];
    let goal = null, field = null, noRouteNow = false, planT = -Infinity, clearFor = 0, last = null, arrivals = 0, hits = 0, replans = 0, noRoutePlans = 0, fallbackPlans = 0, travel = 0, contact = false, watchdogGoals = 0, legT = 0, legPath = 0, legX = null, legY = null;
    const clearOf = (o, g) => (o.lane ? N.segmentDistance(g.x, g.y, ...TN.laneSegment(o)) : Math.hypot(g.x - o.x, g.y - o.y)) >= o.r + TN.GOAL_CLEAR;
    const routeFrom = (g, state, t) => {
        const f = H.buildLadderField(H.planShapes({ obstacles: scene.obstacles, minDepth: Math.min(-state.pos[2], g.depth) }, t, { mode: "now", at: TN.sceneAt }), g, { x: state.pos[0], y: state.pos[1] }, { grid: TN.TANK_GRID }), c = N.cellOf(f, state.pos[0], state.pos[1]);
        return !!c && f.dist[c.i] < N.BIG;
    };
    function drawGoal(state, t) {
        let pick = null;
        for (let i = 0; i < TN.GOAL_TRIES; i++) {
            const g = { x: u(TN.GOAL_MARGIN, scene.length - TN.GOAL_MARGIN), y: u(TN.GOAL_MARGIN, scene.width - TN.GOAL_MARGIN), depth: u(TN.DEPTH_MIN + TN.GOAL_DEPTH_INSET, TN.DEPTH_MAX - TN.GOAL_DEPTH_INSET) };
            if (Math.hypot(g.x - state.pos[0], g.y - state.pos[1]) < TN.GOAL_MIN_DIST || !scene.obstacles.every((o) => clearOf(o, g))) continue;
            pick = g;
            if (routeFrom(g, state, t)) break;
        }
        goal = pick || { x: scene.length - TN.GOAL_MARGIN, y: scene.width / 2, depth: (TN.DEPTH_MIN + TN.DEPTH_MAX) / 2 };
        field = null; legT = t; legPath = 0; legX = state.pos[0]; legY = state.pos[1];
    }
    function plan(state, t) {
        const at = { x: state.pos[0], y: state.pos[1] }, obstacles = [...scene.obstacles, ...others().map((o, k) => (keel ? subKeelObstacle(o, t, 3000 + k) : subObstacle(o, t, 3000 + k)))];
        const build = (horizon) => H.buildLadderField(H.planShapes({ obstacles, minDepth: Math.min(-state.pos[2], goal.depth) }, t, { mode: "predict", at: atFor, horizon }), goal, at, { own: at, grid: TN.TANK_GRID }), routed = (f) => { const c = N.cellOf(f, at.x, at.y); return !!(c && f.dist[c.i] < N.BIG); };
        planT = t; replans++;
        let ok = false;
        for (let k = 0; k < horizons.length && !ok; k++) { field = build(horizons[k]); ok = routed(field); if (ok && k > 0) fallbackPlans++; }
        noRouteNow = !ok; if (noRouteNow) noRoutePlans++;
    }
    return {
        step(state, t, dt) {
            const x = state.pos[0], y = state.pos[1], depth = -state.pos[2];
            if (last) { const dl = Math.hypot(x - last[0], y - last[1]); travel += dl; legPath += dl; }
            last = [x, y];
            if (!goal) drawGoal(state, t);
            const gap = scene.obstacles.reduce((m, o) => Math.min(m, H.gapTo(o, x, y, depth, t, TN.sceneAt)), Infinity);
            if (gap < 0) { if (!contact) { hits++; contact = true; } clearFor = 0; } else if (contact) { clearFor += dt; if (clearFor >= TN.HIT_CLEAR_S) contact = false; }
            if (MT.reached(state, goal)) { arrivals++; drawGoal(state, t); }
            else if (watchdog && (t - legT > watchdog.elapsedS || (legPath > watchdog.minPath && legPath > watchdog.detour * Math.hypot(goal.x - legX, goal.y - legY)))) { watchdogGoals++; drawGoal(state, t); }
            if (field === null || t - planT >= H.REPLAN_S) plan(state, t);
            if (x < 0 || x > scene.length || y < 0 || y > scene.width) return { depth: goal.depth, heading: Math.atan2(-(scene.width / 2 - y), scene.length / 2 - x), speed: 2 };
            const tg = H.hardTarget("any+predict", state, field, goal);
            return keel && holdSpeed !== null && noRouteNow ? { ...tg, speed: holdSpeed } : tg;
        },
        snapshot() { return { goal: goal ? { ...goal } : null, arrivals, hits, replans, noRoutePlans, fallbackPlans, travel, watchdogGoals }; },
    };
}

/** The N start states for a sea and a fleet size: { x, y, depth, heading } each, drawn from a seeded generator, START.clear + r from every static disc and START.apart from each other. Fewer than n when 2000 draws fail (the caller sees it). */
export function fleetStarts(scene, n) {
    const r = mulberry((scene.seed * 40503 + n * 977 + 31) >>> 0), u = (lo, hi) => lo + (hi - lo) * r(), out = [], B = START;
    for (let tries = 0; tries < 2000 && out.length < n; tries++) {
        const p = { x: u(B.xLo, B.xHi), y: u(B.yLo, B.yHi), depth: u(TN.DEPTH_MIN, TN.DEPTH_MAX), heading: u(-Math.PI, Math.PI) };
        if (scene.obstacles.some((o) => (o.lane ? N.segmentDistance(p.x, p.y, ...TN.laneSegment(o)) : Math.hypot(p.x - o.x, p.y - o.y)) < o.r + B.clear)) continue;
        if (out.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < B.apart)) continue;
        out.push(p);
    }
    return out;
}

/** One tick of a pair's contact book: `st` { active, clearFor }, `near` whether the pair is in contact now. A new contact starts when the pair is near and not active; an active contact ends after TN.HIT_CLEAR_S s of not being near (any near tick resets that clock). Returns { started (a new contact), state }. */
export function contactStep(st, near, dt) {
    if (near) return { started: !st.active, state: { active: true, clearFor: 0 } };
    if (!st.active) return { started: false, state: st };
    const clearFor = st.clearFor + dt;
    return { started: false, state: { active: clearFor < TN.HIT_CLEAR_S, clearFor } };
}
/**
 * Fly a fleet of n couriers in the sea tankScene(seed) under an arm of FLEET_ARMS for `seconds`. Returns { arm, seed, n, subs (flown), subContacts, seaHits, arrivals, travel (m, summed), plans (summed), noRoutePlans (`fleet` only: summed), lost (subs whose vessel ended: crushed, broached ...) }.
 * `starts` (the gate gives its own: sub contacts at known distances) replaces the drawn starts. A sub contact is two live subs under CONTACT_XY m apart in plan view and CONTACT_Z m apart in depth; a new one for the pair only after TN.HIT_CLEAR_S s clear.
 */
export function flyFleet(pilot, seed, n, armName, { seconds = SECONDS_FLEET, dt = S.DT, model = navModel(), starts: startsGiven = null } = {}) {
    if (!FLEET_ARMS.includes(armName) && armName !== MAIN_FLEET && !keelOptions(armName)) throw new Error(`subFleetNav.flyFleet: unknown arm "${armName}" (${[...FLEET_ARMS, MAIN_FLEET, KEEL_FLEET, KEEL_NOHOLD, KEEL_HOLD2, KEEL_LADDER, KEEL_H15, KEEL_H10, KEEL_H20, KEEL_H15F0, KEEL_H0, KEEL_H3, KEEL_H5, KEEL_H10F0, KEEL_H5F0, KEEL_H3F0, KEEL_WD, KEEL_H5WD, KEEL_H5W120, KEEL_H5W150, KEEL_H5W180].join(", ")})`);
    const scene = TN.tankScene(seed), starts = startsGiven || fleetStarts(scene, n), total = Math.round(seconds / dt), k = starts.length;
    let states = starts.map((p) => S.createState({ pos: [p.x, p.y, -p.depth], speed: START.speed, heading: p.heading, pitch: 0, bank: 0, gamma: 0, w: [0, 0, 0], model }));
    const alive = starts.map(() => true), mainOthers = (me) => states.map((s, j) => (j !== me && alive[j] ? { id: j, x: s.pos[0], y: s.pos[1], vx: s.vel[0], vy: s.vel[1], depth: -s.pos[2] } : null)).filter(Boolean), liveOthers = (me) => states.map((s, j) => (j !== me && alive[j] ? { x: s.pos[0], y: s.pos[1], vx: s.vel[0], vy: s.vel[1], depth: -s.pos[2] } : null)).filter(Boolean);
    const navs = starts.map((_, j) => (armName === "fleet" || keelOptions(armName) ? createFleetNavigator(scene, { seed: (seed * 131 + j) >>> 0, others: () => liveOthers(j), ...(keelOptions(armName) || {}) }) : TN.createNavigator(scene, { arm: "any+predict", seed: (seed * 131 + j) >>> 0 })));
    const pair = new Map();
    const seen = starts.map(() => 0), lastArr = starts.map(() => 0);
    let subContacts = 0, lost = 0;
    for (let i = 0; i < total; i++) {
        const t = i * dt, next = states.slice();
        for (let j = 0; j < k; j++) {
            if (!alive[j]) continue;
            const target = armName === MAIN_FLEET ? navs[j].step(states[j], t, dt, mainOthers(j), true) : navs[j].step(states[j], t, dt), cv = ST.currentAt(null, t), cmd = pilot(states[j], target, cv), res = S.stepSub(model, states[j], cmd, dt, cv, 0);
            if (res.status !== "submerged") { alive[j] = false; lost++; continue; }
            next[j] = res.state;
            const a = navs[j].snapshot().arrivals; if (a > seen[j]) { seen[j] = a; lastArr[j] = t; }
        }
        states = next;
        for (let a = 0; a < k; a++) for (let b = a + 1; b < k; b++) {
            if (!alive[a] || !alive[b]) continue;
            const key = a * 1000 + b, near = Math.hypot(states[a].pos[0] - states[b].pos[0], states[a].pos[1] - states[b].pos[1]) < CONTACT_XY && Math.abs(states[a].pos[2] - states[b].pos[2]) < CONTACT_Z, nx = contactStep(pair.get(key) || { active: false, clearFor: 0 }, near, dt);
            if (nx.started) subContacts++;
            pair.set(key, nx.state);
        }
    }
    const snaps = navs.map((nv) => nv.snapshot());
    return { arm: armName, seed, n, subs: k, subContacts, seaHits: snaps.reduce((m, s) => m + s.hits, 0), arrivals: snaps.reduce((m, s) => m + s.arrivals, 0), travel: snaps.reduce((m, s) => m + s.travel, 0), plans: snaps.reduce((m, s) => m + s.replans, 0), noRoutePlans: snaps.reduce((m, s) => m + (s.noRoutePlans || 0), 0), fallbackPlans: snaps.reduce((m, s) => m + (s.fallbackPlans || 0), 0), stalls: lastArr.reduce((m, t) => m + (seconds - t > STALL_S ? 1 : 0), 0), watchdogGoals: snaps.reduce((m, s) => m + (s.watchdogGoals || 0), 0), lost };
}
