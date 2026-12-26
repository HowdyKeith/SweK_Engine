// WebGLEngine/render/subAquariumSim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TANK OF sub-aquarium.html, WITHOUT A PICTURE: every submarine the aquarium holds swims in a box of water, each flown by ITS OWN pilot -- the PD autopilot (brain/autopilotSub.mjs) when it arrived with no weights, or the
// connectome-wired network (brain/pilotSubPolicy.mjs) with the 963 weights it arrived with, or the pilot of a KIND a page has registered for the circuit its weights belong to (unnumbered work: the stateful fly pilot) -- through the same vessel (physics/mechanics/subModel6dof.mjs) and the same (state, target, current) -> controls contract
// as every task before this one. The page draws what this module computes; this module draws nothing, so a gate can fly a tank for minutes in a few milliseconds.
//
// WHAT A SUB DOES IN THE TANK: it WANDERS. Every 20-45 seconds it picks a new heading, depth (14..40 m) and speed (1.5..3 m/s). The moment it crosses MARGIN metres in from a wall it is RETARGETED toward the middle
// (within 0.4 rad of it, for 15-30 s), and while it is outside the margin it steers for the middle regardless -- so it comes BACK from a wall and does not bounce along it (the first draft only overrode the target outside the margin,
// and a boat aimed at the wall hugged it). A boat that is lost
// (the floor, the surface, the crush depth) is put back in the middle, and the count of those is kept (a pilot that keeps being lost is a pilot you can SEE failing). Nothing here fights: this is an aquarium.
// The wandering is a function of the sub's id and its age (a seeded hash), so the same sub in the same tank swims the same way.
//
// TANK COORDINATES: x along the length 0..LENGTH, y across 0..WIDTH, depth positive down (the vessel's own convention: heading 0 = +x, a right turn increases it, world +y is the vessel's left).
// Pure: no DOM, no clock (the caller says how long a frame took), no Math.random.
"use strict";
import * as S from "../physics/mechanics/subModel6dof.mjs";
import * as AS from "../brain/autopilotSub.mjs";
import * as PS from "../brain/pilotSubPolicy.mjs";
import * as H from "../physics/mechanics/subHulls.mjs";
import * as FL from "../brain/floodTask.mjs";
import * as EP from "../brain/emergencyPilot.mjs";
import * as SP from "../brain/surfacePilot.mjs";
import { turnWorld } from "../tools/subDropout.mjs";
import { navigator as deadReckoning } from "../tools/subNavigator.mjs";
import { steerWeights } from "../render/brainLens.mjs";
import * as N from "../physics/mechanics/subNeeds.mjs";
import * as NP from "../brain/needsPilot.mjs";
import * as AV from "../brain/needsAdvisor.mjs";
import * as SST from "../brain/subStations.mjs";   // 2026-11-19: a captain over the stations (brain/SUB_STATIONS_WIP.md): FIXED or TRIAGE on a sub with needs, and the breach it was registered against
import { FROZEN_TRIAGE } from "../brain/stationsTask.mjs";
import { COND_KNOBS } from "../brain/breachCourierTask.mjs";
import { HOLD_KNOBS } from "../brain/stationsTask.mjs";   // 2026-11-26 (backlog aquarium-hold-by-hull): round 16's HOLD -- TRIAGE with NEED's trigger and the blow held once it fires (96 of 96 hard-leak boats kept on the default vessel)   // 2026-11-20: the COND captain (round 10: ROUTE's legs with TRIAGE, the surface latched only on a second sinking after the weight is gone)
import { legsStation } from "../brain/courierTask.mjs";   // v4930: the ROUTE captain (rounds 4-5: charge between legs, by the planned route)
import * as T from "../brain/needsTask.mjs";
import * as SS from "../brain/surveySeat.mjs";
import * as TN from "../brain/subTankNav.mjs";
import * as RG from "../brain/subTankRidge.mjs";   // FOLLOW-UP 46: a ridge across the floor
import * as RT from "../brain/subRighting.mjs";   // 2026-11-07 -- the kick event: kickState is the arithmetic brain/FISH_RIGHTING_WIP.md measured
import * as CP from "./subAquariumCircuit.mjs";   // 2026-11-07 -- the decision circuit as a survey profile (rule, circuit): render/subAquariumCircuit.mjs

export const LENGTH = 500, WIDTH = 300, MARGIN = 60, DEPTH_MIN = 14, DEPTH_MAX = 40, TRAIL = 80, TRAIL_EVERY = 0.5, MAX_STEP = 0.1;
const DT = S.DT, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ---- EVENTS (v4901): a sub in the tank can be flooded or told to surface -----------------------------------------------------------------------------------------------------------------------------------
// *** OFF BY DEFAULT: a sub with no event is flown exactly as before (the hull's own model, the pilot alone, no tank state). *** An event puts the sub on a model with a TANK (physics/mechanics/subModel6dof.mjs v4901: a pump that moves
// 0.25 level units a second, a 1.5 bottle, an emergency blow, a 6% drop weight -- brain/floodTask.mjs FLOOD_SPEC's fields on the sub's own hull) and wraps its pilot:
//   "flood"    a leak of LEAK (6%) of the weight builds over 5 s, the target depth is held where it was, and the pilot is brain/emergencyPilot.mjs's wrap (blow, then the drop weight): the boat holds
//   "sink"     the same leak and NO rescue: the autopilot blows its tank to the stop and still sinks to the seabed; the boat is lost and put back (the count shows it)
//   "surface"  brain/surfacePilot.mjs's wrap with `surface: true` in the target: the boat rises, blows its tank and rides on its buoyancy with the tower out of the water
// setEvent(id, null) ends it: the leak stops, the tank state goes (the boat is repaired and the weight is back: it is an aquarium), the sub is flown as before. Pure like the rest: no clock but the tank's.
export const EVENTS = Object.freeze(["flood", "sink", "surface", "dropout", "navigator", "fly-estimator", "er-estimator", "needs", "survey", "kick"]);
// THE COMPASS EVENTS (tools/subDropout.mjs and tools/subNavigator.mjs, rung 4a, in the tank): for the event's own clock the compass reports for COMPASS.darkFrom seconds, then stops for COMPASS.darkLen seconds, and repeats every COMPASS.period.
//   "dropout"    the plain pilot, shown a heading that stays at the last valid one while the compass is dark (a rotated copy of the world: body rates, pitch, depth and speed stay true)
//   "navigator"  the SAME pilot behind the dead-reckoning navigator: it integrates the vessel's own heading rate through the dark and hands the pilot that estimate. Started on two subs at once the two meet the same windows.
//   "fly-estimator" / "er-estimator"  (v4904, PORTED from the tank-wide compass of b6b418f..b30f9e0 onto these per-sub events): the study's two estimators, the fly's heading-loop circuit and the best random wiring, each a pilot a PAGE builds
//                (tank.registerEstimator(event, build): build(inner) -> pilot(state, target, current, aux), `inner` the sub's own pilot seen through a spy). The sub is flown through the same dark windows as the others; the heading the
//                autopilot read on its LAST tick (the spy) is what the snapshot's `compass.seen` carries, so a page draws the amber ring and the ghost line along the heading the autopilot BELIEVES while the sub's own nose is the truth.
//                An estimator event with no builder registered throws and changes nothing (a tank without the page's circuit has none to run).
//   "needs"      (v4904, physics/mechanics/subNeeds.mjs and brain/needsPilot.mjs): the sub has a CHARGE that its thrust drains and only the surface (a battery hull) or a snorkel depth refills, and a HULL that feels the pressure and can be injured (a collapse depth that damage
//                lowers, a leak that grows with depth and damage). It rides the tank model of the flood events (so it can blow its tank and surface) and flies behind the refill-trip rule over the surfacing pilot: low charge -> up, charged -> back to its task. `setNeeds(id, class, { crushDepth })`
//                starts it (the tank-scale crush depth is 60 m: the Explorer's 100 m would never be felt in a 50 m tank), `injure(id, amount)` hurts the hull. One event at a time: it does not mix with the flood events or the compass ones.
// Neither needs a tank: the sub keeps its hull's own model. The snapshot's `compass` says { valid, seen (the heading the pilot is shown, rad), error (seen less true, wrapped, rad) }.
// THE KICK EVENT (2026-11-07, brain/FISH_RIGHTING_WIP.md section 8, added by Keith's say-so to these shared files): "kick" changes the sub's PITCH RATE once, KICK.at seconds of event time after it starts, by RT.RIGHT.kickRate (0.3 rad/s) in the sign asked
//   (+1 nose down, -1 nose up -- subRighting.kickState, the arithmetic the righting round measured), BEFORE the pilot reads the state, and then flies on as before: the sub keeps its own pilot and its own model (no tank, no wrap), so what a page sees is the
//   pilot righting the hull. `kick(id, sign, { at })` starts it (sign defaults to +1); `setEvent(id, "kick")` starts it with sign +1. The snapshot's `kick` says { sign, at, fired } (null with no kick event). Ending the event (null) forgets the kick; a
//   second start fires a second kick. One event at a time, like the others.
export const KICK = Object.freeze({ at: 3 });
export const COMPASS = Object.freeze({ period: 40, darkFrom: 10, darkLen: 16 });
/** Is the compass reporting at event time t (seconds)? */
export const compassValidAt = (t, spec = COMPASS) => { const p = ((t % spec.period) + spec.period) % spec.period; return !(p >= spec.darkFrom && p < spec.darkFrom + spec.darkLen); };
// UNNUMBERED (H72, unseen disturbances) -- AN OPTIONAL SCHEDULE FOR THE COMPASS EVENTS. `setEvent(id, "dropout" | "navigator" | an estimator event, { period, darkFrom, darkLen })` replaces the frozen COMPASS for that sub's event only; with no schedule given the
// flight is the one that was always flown (a gate row shows it bit-identical). A bad schedule throws and changes nothing; a schedule for any other event throws.
export function compassSpecOf(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) throw new Error("subAquariumSim.setEvent: the compass schedule is { period, darkFrom, darkLen }");
    for (const k of Object.keys(o)) if (!["period", "darkFrom", "darkLen"].includes(k)) throw new Error(`subAquariumSim.setEvent: unknown compass schedule field "${k}"`);
    const { period, darkFrom, darkLen } = o;
    if (![period, darkFrom, darkLen].every((x) => typeof x === "number" && Number.isFinite(x))) throw new Error("subAquariumSim.setEvent: period, darkFrom and darkLen are finite numbers of seconds");
    if (!(period > 0) || !(darkFrom >= 0) || !(darkLen > 0) || darkFrom + darkLen > period) throw new Error("subAquariumSim.setEvent: a compass schedule needs period > 0, darkFrom >= 0, darkLen > 0 and darkFrom + darkLen <= period");
    return Object.freeze({ period, darkFrom, darkLen });
}
export const ESTIMATORS = Object.freeze(["fly-estimator", "er-estimator"]);
const isEstimator = (ev) => ESTIMATORS.includes(ev);
const isCompass = (ev) => ev === "dropout" || ev === "navigator" || isEstimator(ev);
const needsTank = (ev) => ev === "flood" || ev === "sink" || ev === "surface" || ev === "needs" || ev === "survey";
// THE SURVEY EVENT (v4912, brain/surveySeat.mjs): a sub with needs is given STATIONS to visit and the twin planner -- the survey seat of Rounds 11-32 -- chooses the visiting order, behind needsTask's decision wrapper (the seat decides: station, surface,
// depth cap, pump and repair; the autopilot flies). The sub's own pilot is not used for the survey (it only holds the surface after the survey ends). It is a needs sub (a battery hull: the planner's rollouts model that class and the tank-scale hull NEEDS_CRUSH) on the event model
// with its tank, so it can blow and surface, and the survey is scored as the task is: 0.45 x stations visited + 0.45 x home at the end + 0.1 x hull, a crushed boat 0. `seconds` shortens the survey for a test; the seat's last call is tied to the task's 600 s.
export const SURVEY = Object.freeze({ seconds: T.SECONDS, count: 3, charge: 0.6, gaugeSd: T.GAUGE.sd, minDepth: 8, maxDepth: 35, maxStations: 6 });
/** The stations of a survey: `count` points drawn from `seed` inside the steering box of an L x W tank, at depths SURVEY.minDepth..maxDepth. Pure; the same seed gives the same stations. */
export function surveyStations(seed, count = SURVEY.count, length = LENGTH, width = WIDTH) {
    if (!Number.isInteger(count) || count < 1 || count > SURVEY.maxStations) throw new Error(`subAquariumSim.surveyStations: the station count must be an integer from 1 to ${SURVEY.maxStations}, got ${count}`);
    const r = mulberry((Number(seed) >>> 0) ^ 0x5bd1e995);
    return Object.freeze(Array.from({ length: count }, () => Object.freeze({ x: MARGIN + r() * (length - 2 * MARGIN), y: MARGIN + r() * (width - 2 * MARGIN), depth: SURVEY.minDepth + r() * (SURVEY.maxDepth - SURVEY.minDepth) })));
}
export const LEAK = 0.06;
export const NEEDS_CRUSH = 60;   // the tank-scale hull: the 50 m tank would never feel the Explorer's 100 m
const TANK_FIELDS = Object.freeze({ tankRate: FL.FLOOD_SPEC.tankRate, airMax: FL.FLOOD_SPEC.airMax, emergencyRate: FL.FLOOD_SPEC.emergencyRate, emergencyAirCost: FL.FLOOD_SPEC.emergencyAirCost, dropMass: FL.FLOOD_SPEC.dropMass });
// the tank is 50 m deep and a sub may be 40 m down when the leak starts, so the rescue works to the room there is: blow at 2 m deeper than the held depth, drop the weight at 4 (brain/emergencyPilot.mjs defaults, 5 and 10, are the flood task's, where a boat starts 25..35 m down)
export const RESCUE = Object.freeze({ blowDepth: 2, releaseDepth: 4 });
// a vessel whose tank can offset the leak twice over (a 25% main ballast against a 6% leak) has no emergency: its own ballast law trims it out, and the full blow of the rescue would only spend the bottle (measured: it emptied the 1.5 bottle
// in 15 s on the high rider and the boat grounded). The EXPLORER's 3% cannot, and gets the rescue.
export const trimsOut = (model) => model.spec.ballastRange >= 2 * LEAK;
const withTank = (model) => S.createSubModel(Object.freeze({ ...model.spec, ...TANK_FIELDS }));

/** The heading that points from (x, y) at (tx, ty), in the engine's convention (0 = +x, a right turn increases it). */
export const headingTo = (x, y, tx, ty) => Math.atan2(-(ty - y), tx - x);
/** Is a point inside the steering box (MARGIN m in from every wall)? */
export const insideBox = (x, y) => x >= MARGIN && x <= LENGTH - MARGIN && y >= MARGIN && y <= WIDTH - MARGIN;


/** A new tank. `sync(list)` reconciles it with the aquarium's list; `step(seconds)` advances it; `subs` are the live boats. */
/** The strongest steady current the tank takes (m/s): the navigation studies' strongest current family, half the explorer's cruise. */
export const CURRENT_MAX = 1.5;
export function createTank({ hull = "nominal", length = LENGTH, width = WIDTH } = {}) {
    // v4902 -- the tank may be bigger than the default 500 x 300 m (the subs need room to swim: the Sea OGRE and a crowded tank both do); every wall below is THIS tank's own
    const insideBox = (x, y) => x >= MARGIN && x <= length - MARGIN && y >= MARGIN && y <= width - MARGIN;
    const subs = new Map();   // id -> live sub
    const estimators = new Map();   // event name -> build(inner) -> pilot, registered by a page (the estimators need the fly circuit it loads)
    const kinds = new Map();   // circuit name -> { weightCount, build(weights, { sub }) -> pilot }, registered by a page that has loaded what the kind needs (unnumbered work, brain/TANK_PILOTS_WIP.md)
    let fleet = true;   // 2026-11-17: the couriers keep clear of the other subs (setFleet)
    let turnAway = true;   // 2026-11-30 (FOLLOW-UP 19 of brain/SUB_FIELD_NAV_WIP.md: TURN-AWAY CUTS CONTACTS, 17 seas to 7, p 0.032, the arrivals guard held): the couriers turn away by default (setTurnAway)
    // 2026-11-17 (Keith: "add the tank current, steady, off by default"): a STEADY, uniform, horizontal current every sub swims in -- the physics steps it, the pilots are told it (as the
    // navigation studies tell theirs), the needs model meters thrust through it. null is off, the default, and is exactly the tank as it was ([0, 0, 0] everywhere).
    let current = null; const STILL = Object.freeze([0, 0, 0]);
    let scene = null;   // the sea of obstacles (brain/subTankNav.mjs tankScene) or null; the subs that have a navigator (sub.nav) are flown to goals through it
    let ridge = null;   // FOLLOW-UP 46: { floor, look, ice, seed, crest } while the sea has a ridge (setRidge), else null: the flat floor, exactly the tank as it was
    let clock = 0, hullName = hull, MODEL = H.model(hull);   // the vessel every sub in the tank is (physics/mechanics/subHulls.mjs); the pilots do not know which

    function spawn(entry, rng, atCentre = false) {
        const x = atCentre ? length / 2 + (rng() - 0.5) * 60 : MARGIN + rng() * (length - 2 * MARGIN), y = atCentre ? width / 2 + (rng() - 0.5) * 40 : MARGIN + rng() * (width - 2 * MARGIN);
        const drawn = DEPTH_MIN + rng() * (DEPTH_MAX - DEPTH_MIN), depth = ridge ? Math.min(drawn, RG.holdOff(ridge.floor, x, y, 0, drawn, RG.OLD_LOOK)) : drawn, heading = (rng() - 0.5) * 2 * Math.PI;
        return S.createState({ depth, pos: [x, y, -depth], speed: 2, heading, model: MODEL });
    }
    // WHAT FLIES A SUB (unnumbered work): an entry names its CIRCUIT (the aquarium's wire: "gfc", the fruit fly's Giant Fiber Circuit, is the default and the only one built in; the entries this tank was written for name none). With 963 weights a gfc sub flies the network of
    // brain/pilotSubPolicy.mjs. A sub of any other circuit is flown by the KIND a page has registered for it (registerPilotKind) when its weights are exactly the kind's count, and by the PD autopilot otherwise -- no kind registered yet, a wrong count, a builder that throws.
    // A sub waiting for its kind keeps its weights (`kindWeights`), so a kind registered later seats it.
    const isGfc = (entry) => entry.circuit === undefined || entry.circuit === "gfc";
    function seat(sub, entry) {
        const w = entry.weights; sub.weights = null; sub.kindInfo = null; sub.kindError = null; sub.kindWeights = null; sub.pilot = AS.pilot();
        if (w && isGfc(entry)) { if (w.length === PS.WEIGHT_COUNT) { sub.weights = Float32Array.from(w); sub.pilot = PS.pilotFor(Float32Array.from(w)); } return; }
        if (!w) return;
        sub.kindWeights = Float32Array.from(w);
        const kind = kinds.get(entry.circuit);
        if (!kind || w.length !== kind.weightCount) return;
        try {
            const p = kind.build(Float32Array.from(w), { sub });
            if (typeof p !== "function") throw new Error("the kind's build did not return a pilot");
            sub.pilot = p; sub.kindInfo = { circuit: entry.circuit };
        } catch (e) { sub.kindError = String((e && e.message) || e).slice(0, 160); }
    }
    function retarget(sub) {
        const r = sub.rng(), q = sub.rng(), z = sub.rng();
        sub.target = { depth: DEPTH_MIN + r * (DEPTH_MAX - DEPTH_MIN), heading: (q - 0.5) * 2 * Math.PI, speed: 1.5 + z * 1.5 };
        sub.nextTarget = sub.age + 20 + sub.rng() * 25;
    }
    // the compass events' pilot: the same inner pilot, shown the held heading in the dark (tools/subDropout.mjs turnWorld), behind the dead-reckoning navigator for "navigator". The navigator tells a new target by its IDENTITY, and the
    // tank makes a fresh target object every tick outside the steering box, so the pilot is handed ONE object that is rewritten each tick.
    function compassPilot(sub, kind) {
        // kind: "plain", "nav" (the dead-reckoning navigator) or an estimator event name (the page's build(spy))
        const nav = kind === "nav", seen = { h: 0 };
        const spy = (st, tg, cur, aux) => { seen.h = S.attitude(st).heading; return sub.pilot(st, tg, cur, aux); };   // the heading the autopilot READ on its last tick
        const inner = nav ? deadReckoning(sub.pilot) : estimators.has(kind) ? estimators.get(kind)(spy) : sub.pilot, tgt = {}; let held = null;
        return (state, t, current) => {
            Object.assign(tgt, t);
            const valid = compassValidAt(sub.eventT, sub.compassSpec || COMPASS), psi = S.attitude(state).heading;
            if (valid || held === null) held = psi;
            if (valid) { const cmd = inner(state, tgt, current, { compassValid: 1, dt: sub.tickDt }); sub.compass = { valid: true, seen: estimators.has(kind) ? seen.h : psi, error: estimators.has(kind) ? wrap(seen.h - psi) : 0 }; return cmd; }
            const sw = turnWorld(state, current, held - psi);
            const cmd = inner(sw.state, tgt, sw.current, { compassValid: 0, dt: sub.tickDt });
            const b = nav ? inner.last.estimate : estimators.has(kind) ? seen.h : held;
            sub.compass = { valid: false, seen: b, error: wrap(b - psi) };
            return cmd;
        };
    }
    /** v4908 -- the needs event's pilot: the fixed refill trip (brain/needsPilot.mjs) or, when the sub's `advisor` is on, the Round 4 rule (brain/needsAdvisor.mjs) behind the same surface wrapper. Both are built once and the switch is read on every tick, so the page can flip it mid-dive. `refilling` is whichever is steering. */
    function needsPilotOf(sub) {
        const inner = SP.wrap(sub.pilot, { model: sub.eventModel }), read = () => N.readings(sub.eventModel, sub.needs, sub.state), trip = NP.wrap(inner, { read }), adv = AV.wrap(inner, { read });
        // 2026-11-19 -- a CAPTAIN (setCaptain) takes the boat from the trip and the advisor: brain/subStations.mjs's FIXED (the energy and damage stations by rank) or TRIAGE (registration B: once breached, drop the weight at once
        // and go up while there is charge). Built when it is set, over the sub's own pilot; it works the pump and the repair itself through its aux. Its damage control rescues on the tank's room (RESCUE), as the flood event does.
        const pilot = (st, tg, cur, aux) => {
            if (sub.captainPilot) { const c = sub.captainPilot(st, tg, cur, aux); sub.advice = null; return c; }
            if (sub.advisor) { const c = adv(st, tg, cur, aux); sub.advice = adv.advice; return c; } sub.advice = null; return trip(st, tg, cur, aux); };
        Object.defineProperty(pilot, "refilling", { get: () => (sub.captainPilot ? !!sub.captainPilot.log && (sub.captainPilot.log.con === "energy" || sub.captainPilot.log.con === "breach" || sub.captainPilot.log.con === "legs") : sub.advisor ? adv.refilling : trip.refilling) });
        return pilot;
    }
    /** v4912 -- the survey event's pilot: the survey seat (brain/surveySeat.mjs) behind needsTask's decision wrapper, shown what the task shows a seat (the stations with their visited flags, the needs readings through the task's noisy gauge). After the survey it holds the surface. */
    function surveyPilotOf(sub) {
        const sv = sub.survey, model = sub.eventModel, read = () => N.readings(model, sub.needs, sub.state);
        const seat = CP.isCircuitProfile(sv.profile) ? CP.circuitSeat(sv.profile) : SS.surveySeat({ profile: sv.profile, overrides: sv.seconds !== T.SECONDS ? { seconds: sv.seconds } : {} });
        const flown = T.flyDecision((c) => { const sx = seat(c); sv.stats = sx.stats; return sx; })({ model, read }), hold = SP.wrap(sub.pilot, { model });
        const gaugeFn = sv.gaugeSd > 0 ? T.gaugeOf({ seed: hash(sub.id), kind: "far" }, { sd: sv.gaugeSd, hz: T.GAUGE.hz }, DT) : null;
        return (st, tg, cur, aux) => {
            if (sv.done) return hold(st, { depth: 0, heading: S.attitude(st).heading, speed: 1.5, surface: true }, cur, aux);
            const rr = read(), obs = { t: sub.eventT, stations: sv.stations.map((q) => ({ x: q.x, y: q.y, depth: q.depth, visited: q.visited })), r: gaugeFn ? { ...rr, frac: gaugeFn(sv.ticks, rr.frac) } : rr };
            sv.ticks++;
            return flown(st, obs, cur);
        };
    }
    /** 2026-11-19: the weight a breach adds now: its leak, built over 5 s from when it was made (brain/stationsTask.mjs leakAt's shape). */
    const breachAt = (sub) => sub.breach.leak * Math.min(1, Math.max(0, (sub.eventT - sub.breach.at) / 5));
    /** The plain record a page draws for a survey. */
    const surveyRecord = (sv, t) => ({ stations: sv.stations.map((q) => ({ x: q.x, y: q.y, depth: q.depth, visited: q.visited })), t, seconds: sv.seconds, profile: sv.profile, visited: sv.stations.filter((q) => q.visited).length, total: sv.stations.length, done: sv.done, status: sv.status, score: sv.score, returned: sv.returned, plans: sv.stats ? sv.stats.plans : 0, rolloutSeconds: sv.stats ? Math.round(sv.stats.rolloutSeconds) : 0 });
    /** End the survey and score it as needsTask does. */
    function finishSurvey(sub, status) {
        const sv = sub.survey; if (!sv || sv.done) return;
        const crushed = status === "crushed", seen = sv.stations.filter((q) => q.visited).length, returned = !crushed && status === "submerged" && -sub.state.pos[2] < T.RETURN_DEPTH;
        const hull = Math.max(0, Math.min(1, 1 - ((sub.needs ? sub.needs.damage : 1) - sv.damage0) / 0.5));
        sv.done = true; sv.status = status; sv.returned = returned; sv.score = T.scoreOf({ seen, reachable: sv.stations.length, returned, hull, crushed });
        sub.surveyResult = surveyRecord(sv, sub.eventT);
    }
    /** Every tick of a survey after the physics: which stations the boat is on, and whether the time is up. */
    function surveyTick(sub) {
        const sv = sub.survey, s = sub.state;
        for (const q of sv.stations) if (!q.visited && Math.hypot(s.pos[0] - q.x, s.pos[1] - q.y) <= T.CAPTURE.across && Math.abs(-s.pos[2] - q.depth) <= T.CAPTURE.depth) q.visited = true;
        if (!sv.done && sub.eventT >= sv.seconds) finishSurvey(sub, "submerged");
    }
    // NAVIGATION (UNNUMBERED, brain/SUB_FIELD_NAV_WIP.md FOLLOW-UP 4): a sub with a navigator takes its TARGET from it instead of wandering; its own pilot flies the target as ever. Ending the navigation sends it wandering again with a fresh target.
    function startNav(sub, arm) { sub.nav = TN.createNavigator(scene, { arm, seed: (hash(sub.id) ^ scene.seed) >>> 0, turnAway, floor: ridge ? ridge.floor : null, iceLook: ridge && ridge.ice ? ridge.look : null, crossing: !!(ridge && ridge.pass), round: !!(ridge && ridge.round) }); }
    /** Lay the ridge of the present sea; a sub with less than 3 m under it is put back in the water. */
    function layRidge({ look, ice, pass, round }) {
        const full = RG.tankRidge(scene.seed, { length }), r = pass ? RG.tankRidge(scene.seed, { length, pass: RG.passOf(full, scene.obstacles) }) : full; ridge = Object.freeze({ look, ice, seed: r.seed, crest: r.crest, pass: r.pass, round: !!r.pass && round, floor: r.floor });
        for (const sub of subs.values()) { const a = S.attitude(sub.state); if (RG.underKeel(ridge.floor, MODEL.spec, sub.state.pos[0], sub.state.pos[1], a.depth, a.pitch) < 3) { clearEvent(sub); sub.state = spawn(sub, sub.rng, true); sub.trail.length = 0; sub.wasInside = true; retarget(sub); } }
    }
    function endNav(sub) { if (!sub.nav) return; sub.nav = null; sub.wasInside = true; retarget(sub); }
    function clearEvent(sub) {
        if (!sub.event) return;
        if (sub.state && sub.state.tank) { const { tank, ...rest } = sub.state; sub.state = rest; }
        sub.event = null; sub.eventT = 0; sub.eventModel = null; sub.eventPilot = null; sub.compass = null; sub.compassSpec = null; sub.needs = null; sub.needsInfo = null; sub.advisor = false; sub.advice = null; sub.captainKind = null; sub.captainPilot = null; sub.breach = null; sub.survey = null; sub.pendingSurvey = null; sub.kick = null; sub.pendingKick = null;
    }
    function add(entry) {
        const rng = mulberry(hash(entry.id));
        const sub = { id: entry.id, name: entry.name, hue: entry.hue, pilotKind: entry.pilot, from: entry.from, local: !!entry.local, circuit: entry.circuit === undefined ? "gfc" : entry.circuit, rng, pilot: null, weights: null, kindInfo: null, kindError: null, kindWeights: null, tgt: null, state: null, target: null, nextTarget: 0, age: 0, lost: 0, nav: null, wasInside: true, status: "swimming", trail: [], trailT: 0, event: null, eventT: 0, eventModel: null, eventPilot: null, holdDepth: 0, compass: null };
        sub.state = spawn(entry, rng); retarget(sub); seat(sub, entry);
        subs.set(entry.id, sub);
        return sub;
    }
    // 2026-11-25 (backlog stations-cond-default-courier) -- the captain seating, as a closure: the public setCaptain seats and MARKS THE CHOICE (sub.captainChosen); the default below seats COND and does not, so a
    //   later explicit choice (off included) always wins and is never overridden. Starting the needs again clears both, as it always cleared the captain.
    function seatCaptain(id, kind) {
            const off = kind === null || kind === undefined || kind === "";
            if (!off && kind !== "fixed" && kind !== "triage" && kind !== "route" && kind !== "cond" && kind !== "hold") throw new Error(`subAquariumSim.setCaptain: a captain is "fixed", "triage", "route", "cond", "hold" or null, got ${JSON.stringify(kind)}`);
            const sub = subs.get(id); if (!sub) return null;
            if (!sub.needs) throw new Error("subAquariumSim.setCaptain: the sub has no needs (start them with setNeeds)");
            if (off) { sub.captainKind = null; sub.captainPilot = null; sub.aux = null; return null; }
            if ((kind === "route" || kind === "cond") && !sub.nav) throw new Error(`subAquariumSim.setCaptain: the ${kind} captain is for a courier (start one with setNav)`);
            const read = () => N.readings(sub.eventModel, sub.needs, sub.state), pilot = sub.pilot;
            // v4930 -- ROUTE (brain/SUB_STATIONS_WIP.md rounds 4-5): the legs station over THIS sub's navigator, read through a proxy so a new sea or a new navigator (startNav replaces sub.nav) is followed and an ended courier
            //   reads as no goal (it then charges only in an emergency); the energy station's own claim shut, its pump and repair asks kept; damage control on the tank's room. It does not read a breach (round 7: see the note).
            const navProxy = { snapshot: () => (sub.nav ? sub.nav.snapshot() : { arrivals: 0, goal: null, travel: 0 }), routeLength: (x, y) => (sub.nav ? sub.nav.routeLength(x, y) : null) };
            if (kind === "route") { sub.captainPilot = SST.captain({ helm: SST.helmOf(pilot, { model: sub.eventModel }), stations: [legsStation({ read, nav: navProxy, pos: () => [sub.state.pos[0], sub.state.pos[1]], route: true }), SST.gatedStation(SST.energyStation({ read }), () => false), SST.damageStation(RESCUE)] }); sub.captainKind = kind; sub.advisor = false; sub.advice = null; return kind; }
            // 2026-11-20 -- COND (round 10, brain/SUB_STATIONS_WIP.md section 29: 2.42 goals and 76 of 96 boats on the breached courier): TRIAGE with ROUTE's legs station first and its energy claim shut, the breach latch only on a
            //   SECOND sinking after the weight is gone (COND_KNOBS, as frozen). The same legs station over the same proxy as ROUTE; damage control on the tank's room.
            if (kind === "cond") { sub.captainPilot = SST.triageCaptain({ pilot, model: sub.eventModel, read, knobs: COND_KNOBS, damageOpts: RESCUE, more: [legsStation({ read, nav: navProxy, pos: () => [sub.state.pos[0], sub.state.pos[1]], route: true })], energyAllow: () => false }); sub.captainKind = kind; sub.advisor = false; sub.advice = null; return kind; }
            sub.captainPilot = kind === "hold" ? SST.triageCaptain({ pilot, model: sub.eventModel, read, knobs: HOLD_KNOBS, damageOpts: RESCUE })
                : kind === "triage" ? SST.triageCaptain({ pilot, model: sub.eventModel, read, knobs: FROZEN_TRIAGE, damageOpts: RESCUE })
                : SST.captain({ helm: SST.helmOf(pilot, { model: sub.eventModel }), stations: [SST.energyStation({ read }), SST.damageStation(RESCUE)] });
            sub.captainKind = kind; sub.advisor = false; sub.advice = null; return kind;
}
    /** COND (round 10's winner) for a courier with needs, unless a captain or the advisor was chosen for it, or the sub is not both. Seated, not chosen. */
    // 2026-11-26 (backlog aquarium-hold-by-hull) -- AND AT A BREACH a needs sub that is NOT a courier gets HOLD (round 16: the blow, once NEED's trigger fires, held), by the same rule: never over a choice (off
    //   included), a seated captain or the advisor. HOLD acts only after the breach and the weight are gone, so before that it flies as TRIAGE. (The aquarium has one hull for needs, the needs-task vessel; round 20's
    //   HOLD-R is for the high rider, which it does not have.)
    function defaultHold(sub) {
        if (!sub || !sub.needs || sub.nav || sub.captainChosen || sub.captainPilot || sub.advisor) return null;
        return seatCaptain(sub.id, "hold");
    }
    function defaultCaptain(api, sub) {
        if (!sub || !sub.needs || !sub.nav || sub.captainChosen || sub.captainPilot || sub.advisor) return null;
        return seatCaptain(sub.id, "cond");
    }
    return {
        subs, length, width,
        get clock() { return clock; },
        get hull() { return hullName; },
        /** Change the vessel of the whole tank (a name from physics/mechanics/subHulls.mjs; an unknown name throws and changes nothing). Every sub is put back in the water on the new hull, at a fresh start, with its trail cleared. */
        setHull(name) {
            const m = H.model(name); MODEL = m; hullName = name;
            for (const sub of subs.values()) { clearEvent(sub); sub.state = spawn(sub, sub.rng, true); sub.trail.length = 0; sub.wasInside = true; sub.status = "swimming"; retarget(sub); if (sub.nav) sub.nav.invalidate(); }
            return name;
        },
        /**
         * STEER a hidden neuron of a network sub (v4904): neuron `i` of the last hidden layer is pushed by `delta` (hidden units; the brain panel's lens names a push in the same units), through the output layer -- the weights the sub flies on become a copy
         * with each output's bias moved by W[j,i] x delta (render/brainLens.mjs steerWeights), so the panel's outputs show it and the sub flies it. `i` null (or delta 0) clears it. Returns { neuron, delta } or null. Only a sub given the 963 weights has a
         * network (anything else throws and changes nothing); a bad neuron throws; an unknown id returns null; a sub with an EVENT running is refused (an event wraps the pilot it was started with: end it first). The steer survives a loss and respawn.
         */
        setSteer(id, i, delta) {
            const sub = subs.get(id); if (!sub) return null;
            if (!sub.weights) throw new Error("subAquariumSim.setSteer: only a sub flown by a network (963 weights) has a neuron to steer");
            if (sub.event) throw new Error("subAquariumSim.setSteer: end the sub's event first (an event wraps the pilot it was started with)");
            if (i === null || i === undefined || delta === 0) { sub.steer = null; sub.steerW = null; sub.pilot = PS.pilotFor(Float32Array.from(sub.weights)); return null; }
            const w = steerWeights(PS, sub.weights, i, delta); if (!w) throw new Error(`subAquariumSim.setSteer: neuron ${i} is not one of the ${PS.HIDDEN} hidden neurons, or delta ${delta} is not a number`);
            sub.steer = { neuron: i, delta }; sub.steerW = w; sub.pilot = PS.pilotFor(Float32Array.from(w));
            return { ...sub.steer };
        },
        /**
         * Start the needs event on a sub with a hull CLASS (subNeeds.CLASSES: battery, snorkel, airIndependent, unlimited) and an undamaged collapse depth (default NEEDS_CRUSH). A bad class or crush depth throws and changes nothing; an unknown id answers null; a sub with a steer is refused
         * (see setEvent). Returns the event now running ("needs").
         */
        setNeeds(id, cls, { crushDepth = NEEDS_CRUSH } = {}) {
            const n = N.initialNeeds(cls, { crushDepth });   // throws on a bad class or crush depth BEFORE anything changes
            const sub = subs.get(id); if (!sub) return null;
            sub.pendingNeeds = n; let ev; try { ev = this.setEvent(id, "needs"); } catch (e) { sub.pendingNeeds = null; throw e; }
            defaultCaptain(this, sub); return ev;
        },
        /**
         * v4912 -- start the SURVEY event on a sub: a battery hull (the class the planner models) with a charge, the survey seat (brain/surveySeat.mjs, `profile`: standard, events, wide or ensemble; or, from render/subAquariumCircuit.mjs, rule or circuit -- the tuned rule and the decision circuit's champion, which fly the task's own 600 s survey) choosing the order of the stations. `opts`: stations
         * ([{ x, y, depth }, ...], 1 to SURVEY.maxStations; default surveyStations(seed, count)), seed (default the sub's id), count (default 3), profile (default standard), charge (fraction of the battery, default 0.6), damage (0..0.8, default 0), gaugeSd (the charge
         * gauge's noise, default 0.1 as measured; 0 reads it exactly), seconds (default 600; a test may shorten it), crushDepth (default NEEDS_CRUSH). A bad option throws and changes nothing; an unknown id answers null; a sub with a steer is refused (see setEvent).
         */
        setSurvey(id, opts = {}) {
            const o = opts || {}, profile = o.profile === undefined ? "standard" : o.profile, charge = o.charge === undefined ? SURVEY.charge : o.charge, damage = o.damage === undefined ? 0 : o.damage, gaugeSd = o.gaugeSd === undefined ? SURVEY.gaugeSd : o.gaugeSd, seconds = o.seconds === undefined ? SURVEY.seconds : o.seconds;
            if (CP.isCircuitProfile(profile)) { if (seconds !== T.SECONDS) throw new Error(`subAquariumSim.setSurvey: the ${profile} profile is the needs task's own seat and flies its ${T.SECONDS} s survey; got ${seconds} s`); } else SS.planOf(profile);   // throws on an unknown profile before anything changes
            if (!(charge > 0 && charge <= 1)) throw new Error(`subAquariumSim.setSurvey: the charge must be in (0, 1], got ${charge}`);
            if (!(damage >= 0 && damage <= 0.8)) throw new Error(`subAquariumSim.setSurvey: the damage must be in [0, 0.8], got ${damage}`);
            if (!(gaugeSd >= 0 && Number.isFinite(gaugeSd))) throw new Error(`subAquariumSim.setSurvey: the gauge noise must be a number from 0, got ${gaugeSd}`);
            if (!(seconds > 0 && Number.isFinite(seconds))) throw new Error(`subAquariumSim.setSurvey: the survey length must be positive seconds, got ${seconds}`);
            const sub = subs.get(id);
            const list = o.stations !== undefined ? o.stations : surveyStations(o.seed !== undefined ? o.seed : hash(String(id)), o.count === undefined ? SURVEY.count : o.count, length, width);
            if (!Array.isArray(list) || list.length < 1 || list.length > SURVEY.maxStations || !list.every((q) => q && Number.isFinite(q.x) && Number.isFinite(q.y) && Number.isFinite(q.depth) && q.depth >= T.CAPTURE.depth && q.depth <= NEEDS_CRUSH * 0.9)) throw new Error(`subAquariumSim.setSurvey: stations must be 1 to ${SURVEY.maxStations} points { x, y, depth } with a depth from ${T.CAPTURE.depth} to ${NEEDS_CRUSH * 0.9} m`);
            const n = { ...N.initialNeeds("battery", { crushDepth: o.crushDepth === undefined ? NEEDS_CRUSH : o.crushDepth }), energy: charge * N.CLASSES.battery.capacityJ, damage };
            if (!sub) return null;
            sub.pendingNeeds = n; sub.pendingSurvey = { stations: list.map((q) => ({ x: q.x, y: q.y, depth: q.depth, visited: false })), profile, gaugeSd, seconds, damage0: damage, ticks: 0, done: false, status: "running", score: null, returned: false, stats: null };
            try { return this.setEvent(id, "survey"); } catch (e) { sub.pendingNeeds = null; sub.pendingSurvey = null; throw e; }
        },
        /** Hurt the hull of a sub that has needs by `amount` of its life (0..1; NaN and negatives do nothing). Answers its damage now; an unknown id answers null; a sub with no needs throws (start them with setNeeds). */
        injure(id, amount) {
            const sub = subs.get(id); if (!sub) return null;
            if (!sub.needs) throw new Error("subAquariumSim.injure: the sub has no needs (start them with setNeeds)");
            sub.needs = N.injure(sub.needs, amount); return sub.needs.damage;
        },
        /**
         * v4905 -- work the flood pump and the repair on a sub that has needs: `aux` is { pump, repair }, each 0..1 (NaN, missing and negatives are 0; above 1 is 1), the same two numbers physics/mechanics/subNeeds.js stepNeeds takes. The pump
         * draws power and bails the flood while the sub is shallower than the pump's head; the repair draws power and mends the hull only while the sub is within a metre of the surface and nearly still. Starting or ending any event clears them. Answers the clamped pair now;
         * an unknown id answers null; a sub with no needs throws (start them with setNeeds).
         */
        setAux(id, aux) {
            const sub = subs.get(id); if (!sub) return null;
            if (!sub.needs) throw new Error("subAquariumSim.setAux: the sub has no needs (start them with setNeeds)");
            const c = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0), a = aux || {};
            sub.aux = { pump: c(a.pump), repair: c(a.repair) }; return { ...sub.aux };
        },
        /**
         * Register how the tank flies the subs of a circuit other than "gfc" (unnumbered work): `kind` is { weightCount, build(weights, { sub }) -> pilot(state, target, current, aux) }. A sub of that circuit with exactly weightCount weights is flown by
         * build's pilot (its `sub` is the tank's record: `sub.target` is the wandering target, replaced at every retarget, wall turn and respawn); one with another count, or whose builder throws, flies the PD autopilot and says why in its snapshot's kindError.
         * Registering SEATS the subs of that circuit already in the tank (they were waiting with their weights); one with an event running has the event ended first (it wrapped the autopilot). Registering again replaces the kind and seats them again.
         * A bad circuit ("gfc" is built in) or kind throws and changes nothing. Returns { seated }, the number of subs now flown by the kind.
         */
        registerPilotKind(circuit, kind) {
            if (typeof circuit !== "string" || !circuit || circuit === "gfc") throw new Error(`subAquariumSim.registerPilotKind: a circuit name other than "gfc" (the built-in network), got ${JSON.stringify(circuit)}`);
            if (!kind || typeof kind.build !== "function" || !Number.isInteger(kind.weightCount) || kind.weightCount < 1) throw new Error("subAquariumSim.registerPilotKind: a kind is { weightCount (a whole number of 1 or more), build(weights, ctx) }");
            kinds.set(circuit, kind);
            let seated = 0;
            for (const sub of subs.values()) if (sub.circuit === circuit && sub.kindWeights) { clearEvent(sub); seat(sub, { circuit, weights: sub.kindWeights }); if (sub.kindInfo) seated++; }
            return { seated };
        },
        /** v4908 -- switch the rule advisor (brain/needsAdvisor.mjs) on or off for a sub that has needs: on, it takes the refill decision from the Round 4 rule (surface under a charge threshold that falls with depth) and works the pump and the repair itself; off, the fixed refill trip and the page's own pump and repair boxes. Answers the state now; an unknown id answers null; a sub with no needs throws (start them with setNeeds). Starting or ending any event switches it off. */
        setAdvisor(id, on) {
            const sub = subs.get(id); if (!sub) return null;
            if (!sub.needs) throw new Error("subAquariumSim.setAdvisor: the sub has no needs (start them with setNeeds)");
            sub.advisor = !!on; if (!sub.advisor) { sub.advice = null; sub.aux = null; } else { sub.captainKind = null; sub.captainPilot = null; } return sub.advisor;   // the advisor and a captain do not share a boat
        },
        /**
         * 2026-11-19 -- put a CAPTAIN on a sub that has needs: "fixed" (brain/subStations.mjs captain over the energy and damage stations, by rank) or "triage" (registration B of brain/SUB_STATIONS_WIP.md, which kept 75 of 96 HELD boats
         * against FIXED's 62), or null to give the boat back to the refill trip. A captain turns the advisor off. Answers the captain now; an unknown kind throws and changes nothing; an unknown id answers null; a sub with no needs throws.
         */
        setCaptain(id, kind) { const r = seatCaptain(id, kind); const sub = subs.get(id); if (sub) sub.captainChosen = true; return r; },
        /**
         * 2026-11-19 -- BREACH the hull of a sub that has needs: a leak of `leak` of the weight (0 < leak <= 0.2; default 0.07, past the 6 % drop weight) that builds over 5 s from now and never mends -- the case brain/stationsTask.mjs flies.
         * Answers the leak; a bad leak throws and changes nothing; an unknown id answers null; a sub with no needs throws. Ending or starting an event mends it.
         */
        breach(id, leak = 0.07) {
            if (!(Number.isFinite(leak) && leak > 0 && leak <= 0.2)) throw new Error(`subAquariumSim.breach: a leak is a fraction of the weight above 0 and at most 0.2, got ${JSON.stringify(leak)}`);
            const sub = subs.get(id); if (!sub) return null;
            if (!sub.needs) throw new Error("subAquariumSim.breach: the sub has no needs (start them with setNeeds)");
            sub.breach = { leak, at: sub.eventT }; defaultHold(sub); return leak;
        },
        /**
         * NAVIGATION (UNNUMBERED, brain/SUB_FIELD_NAV_WIP.md FOLLOW-UP 4). setScene(seed) puts a seeded sea of obstacles in the tank (brain/subTankNav.mjs tankScene: islands, icebergs with a keel, ships on lanes) and returns { seed, obstacles }; setScene(null) takes it away and every
         * sub goes back to wandering. Only the STANDARD tank has a sea (any other size throws and changes nothing). Setting a new seed while subs are navigating gives each a new navigator in the new sea (counters from zero, a new goal).
         */
        setScene(seed) {
            if (seed === null || seed === undefined) { scene = null; ridge = null; for (const sub of subs.values()) endNav(sub); return null; }
            if (!Number.isInteger(seed)) throw new Error(`subAquariumSim.setScene: a whole-number seed (or null), got ${JSON.stringify(seed)}`);
            const next = TN.tankScene(seed, { length, width });   // throws for a tank that is not the standard size, before anything changes
            scene = next; if (ridge) layRidge(ridge);
            for (const sub of subs.values()) if (sub.nav) startNav(sub, sub.nav.arm);
            return { seed, obstacles: scene.obstacles.length };
        },
        /**
         * FOLLOW-UP 46: a RIDGE across the sea's floor (brain/subTankRidge.mjs tankRidge of the sea's seed), or null for the flat floor (the default). `look` metres ahead every sub's depth target is held off it (0: not at all), `ice`: a courier's plan goes round what the floor will not let it pass under.
         * FOLLOW-UP 47: `pass`: the ridge has a gap (RG.passOf), and goals are drawn clear of the ridge; `round`: the couriers' plans go through the gap and not over the ridge (needs the pass).
         * A sub the ridge would touch, or nearly, is put back in the water; the couriers get new navigators (counters from zero). No sea, a survey running or a bad look throws and changes nothing. Returns { seed, look, ice, crest } or null.
         */
        setRidge(o) {
            if (o === null || o === undefined || o === false) { if (ridge) { ridge = null; for (const sub of subs.values()) if (sub.nav) startNav(sub, sub.nav.arm); } return null; }
            const { look = RG.LOOK, ice = false, pass = false, round = false } = o;
            if (!scene) throw new Error("subAquariumSim.setRidge: start a sea first (setScene)");
            if (!(Number.isFinite(look) && look >= 0 && look <= 200)) throw new Error(`subAquariumSim.setRidge: look must be 0 to 200 m, got ${look}`);
            if (round && !pass) throw new Error("subAquariumSim.setRidge: the ridge crosses the whole tank: a plan can go round it only through a pass");
            if ([...subs.values()].some((q) => q.event === "survey")) throw new Error("subAquariumSim.setRidge: end the survey first (its planner does not know the ridge)");
            layRidge({ look, ice: !!ice, pass: !!pass, round: !!round });
            for (const sub of subs.values()) if (sub.nav) startNav(sub, sub.nav.arm);
            return this.ridge;
        },
        /** The ridge's floor(x, y) for a view to draw, the same function until the ridge changes; null with a flat floor. */
        get ridgeFloor() { return ridge ? ridge.floor : null; },
        get ridge() { return ridge ? { seed: ridge.seed, look: ridge.look, ice: ridge.ice, crest: ridge.crest, ...(ridge.pass ? { pass: ridge.pass, round: ridge.round } : {}) } : null; },
        /** The floor's depth (m) at a point of the tank: the ridge's, or 50 everywhere. */
        floorAt(x, y) { return ridge ? ridge.floor(x, y) : MODEL.spec.seabed; },
        /** The sea as it is now ([{ type, group, x, y, r, keel }], ships where they are at the tank's clock), or [] with none; `scene` is its seed or null. */
        sceneNow() { return scene ? TN.sceneNow(scene, clock) : []; },
        get scene() { return scene ? { seed: scene.seed, length: scene.length, width: scene.width } : null; },
        /**
         * Make one sub a COURIER (arm: one of subTankNav.TANK_ARMS: straight, any, any+replan, any+predict) or, with null, send it wandering again. The sub's own pilot flies the navigator's target; contact with an obstacle is counted (`hits`), not punished; a goal reached is counted (`arrivals`)
         * and another is drawn. An unknown arm throws and changes nothing (before the id is looked up); an unknown id answers null; no sea throws ("start a sea first"). Returns the arm now running, or null.
         */
        /** 2026-11-17: the tank's steady current, [vx, vy] in m/s on the plane (x along the tank's length, y across it), or null for none (the default). Each component finite and the
         *  speed at most CURRENT_MAX; anything else throws and changes nothing. Returns what it was ([vx, vy] or null). */
        setCurrent(v) {
            const was = current ? [current[0], current[1]] : null;
            if (v === null || v === undefined || v === false) { current = null; return was; }
            if (!Array.isArray(v) || v.length !== 2 || !v.every(Number.isFinite)) throw new Error(`subAquariumSim.setCurrent: [vx, vy] in m/s or null, got ${JSON.stringify(v)}`);
            if (Math.hypot(v[0], v[1]) > CURRENT_MAX) throw new Error(`subAquariumSim.setCurrent: ${Math.hypot(v[0], v[1]).toFixed(2)} m/s is more than ${CURRENT_MAX} m/s`);
            current = v[0] === 0 && v[1] === 0 ? null : Object.freeze([v[0], v[1], 0]); return was;
        },
        get current() { return current ? [current[0], current[1]] : null; },
        /** 2026-11-17 (nav-fleet-avoidance): whether the couriers treat the other subs as traffic (true by default); returns what it was. */
        setFleet(on) { const was = fleet; fleet = !!on; return was; },
        get fleet() { return fleet; },
        /** 2026-11-30 (FOLLOW-UP 19): whether a courier's navigator turns away from ships (brain/subTankNav.mjs turnAway; true by default, the registered result). Applies to the navigators started after the call (a new sea, a new arm); returns what it was. */
        setTurnAway(on) { const was = turnAway; turnAway = !!on; return was; },
        get turnAway() { return turnAway; },
        setNav(id, arm) {
            const off = arm === null || arm === undefined || arm === "";
            if (!off && !TN.TANK_ARMS.includes(arm)) throw new Error(`subAquariumSim.setNav: unknown arm "${arm}" (${TN.TANK_ARMS.join(", ")})`);
            const sub = subs.get(id); if (!sub) return null;
            if (off) { endNav(sub); return null; }
            if (!scene) throw new Error("subAquariumSim.setNav: start a sea first (setScene)");
            startNav(sub, arm); defaultCaptain(this, sub); return arm;
        },
        /** A page's estimator pilot for an estimator event (fly-estimator, er-estimator): build(inner) -> pilot(state, target, current, aux), `inner` the sub's own pilot seen through a spy. Applies to events started AFTER the call. A bad name or builder throws and changes nothing. */
        registerEstimator(event, build) {
            if (!isEstimator(event)) throw new Error(`subAquariumSim.registerEstimator: an estimator event (${ESTIMATORS.join(", ")}), got ${JSON.stringify(event)}`);
            if (typeof build !== "function") throw new Error("subAquariumSim.registerEstimator: a builder (a function) is needed");
            estimators.set(event, build);
        },
        /**
         * Start (or, with null, end) an event on one sub: "flood", "sink" or "surface" (see EVENTS). Returns the event now running, or null. An unknown event name throws and changes nothing; an unknown id does nothing and returns null.
         * Starting one on a sub that already has one swaps it: the tank state is kept (a dropped weight stays dropped, the air stays spent), the leak and the clock start again.
         */
        setEvent(id, ev, opts) {
            const sub = subs.get(id);
            if (sub && sub.steer && ev !== null && ev !== undefined && ev !== "") throw new Error("subAquariumSim.setEvent: clear the sub's steer first (an event wraps the pilot it was started with)");
            if (ev !== null && ev !== undefined && ev !== "" && !EVENTS.includes(ev)) throw new Error(`subAquariumSim.setEvent: unknown event "${ev}" (${EVENTS.join(", ")})`);
            if (ev === "survey" && ridge) throw new Error("subAquariumSim.setEvent: no survey over the ridge (its planner does not know the floor): choose the flat floor first");
            if (isEstimator(ev) && !estimators.has(ev)) throw new Error(`subAquariumSim.setEvent: no builder is registered for "${ev}" (a page registers one with registerEstimator)`);
            const spec = opts === undefined || opts === null ? null : (isCompass(ev) ? compassSpecOf(opts) : (() => { throw new Error("subAquariumSim.setEvent: a compass schedule is only for the compass events"); })());
            if (!sub) return null;
            if (ev === null || ev === undefined || ev === "") { clearEvent(sub); return null; }
            if (needsTank(ev)) {
                if (!sub.state.tank) { sub.eventModel = withTank(MODEL); sub.state = { ...sub.state, tank: { ...S.initialTank(sub.eventModel), level: sub.cmd ? Math.max(-1, Math.min(1, sub.cmd.ballast)) : 0 } }; }
            } else if (sub.state.tank) { const { tank, ...rest } = sub.state; sub.state = rest; sub.eventModel = MODEL; }   // a compass event has no tank
            else sub.eventModel = MODEL;
            sub.kick = ev === "kick" ? { sign: sub.pendingKick ? sub.pendingKick.sign : 1, at: sub.pendingKick ? sub.pendingKick.at : KICK.at, fired: false } : null; sub.pendingKick = null;
            sub.compassSpec = spec; sub.event = ev; sub.eventT = 0; sub.holdDepth = -sub.state.pos[2]; sub.compass = null; sub.needsInfo = null; sub.aux = null; sub.advisor = false; sub.advice = null; sub.captainKind = null; sub.captainPilot = null; sub.captainChosen = false; sub.breach = null;
            if (ev === "needs" || ev === "survey") { sub.needs = sub.pendingNeeds || N.initialNeeds("battery", { crushDepth: NEEDS_CRUSH }); sub.pendingNeeds = null; } else sub.needs = null;
            sub.survey = null; if (ev === "survey") { sub.survey = sub.pendingSurvey || { stations: surveyStations(hash(String(sub.id)), SURVEY.count, length, width).map((q) => ({ ...q, visited: false })), profile: "standard", gaugeSd: SURVEY.gaugeSd, seconds: SURVEY.seconds, damage0: sub.needs.damage, ticks: 0, done: false, status: "running", score: null, returned: false, stats: null }; sub.surveyResult = null; } sub.pendingSurvey = null;
            sub.eventPilot = ev === "needs" ? needsPilotOf(sub) : ev === "survey" ? surveyPilotOf(sub) : ev === "flood" ? (trimsOut(sub.eventModel) ? sub.pilot : EP.wrap(sub.pilot, RESCUE)) : ev === "surface" ? SP.wrap(sub.pilot, { model: sub.eventModel }) : isCompass(ev) ? compassPilot(sub, ev === "navigator" ? "nav" : ev === "dropout" ? "plain" : ev) : sub.pilot;
            return ev;
        },
        /**
         * Start the KICK event on one sub (see KICK): `sign` +1 (nose down, the default) or -1 (nose up), `at` seconds of event time before the pitch rate is changed once (default KICK.at). A sign that is not +1 or -1, or an `at` that is not a finite number of at least 0, throws and changes nothing;
         * an unknown id does nothing and returns null; a sub with a steer throws as setEvent does. Returns "kick".
         */
        kick(id, sign = 1, { at = KICK.at } = {}) {
            if (sign !== 1 && sign !== -1) throw new Error(`subAquariumSim.kick: sign must be +1 (nose down) or -1 (nose up), got ${JSON.stringify(sign)}`);
            if (!Number.isFinite(at) || at < 0) throw new Error(`subAquariumSim.kick: at must be a finite number of seconds, 0 or more, got ${JSON.stringify(at)}`);
            const sub = subs.get(id); if (!sub) return null;
            sub.pendingKick = { sign, at };
            try { return this.setEvent(id, "kick"); } catch (e) { sub.pendingKick = null; throw e; }
        },
        /** Reconcile with the aquarium's list [{ id, name, hue, pilot, from, local, weights }]: new ids join, ids that are gone leave, the ones that stay keep swimming. Returns { added, removed }. */
        sync(list) {
            const want = new Set(list.map((e) => e.id)); let added = 0, removed = 0;
            for (const e of list) if (!subs.has(e.id)) { add(e); added++; }
            for (const id of [...subs.keys()]) if (!want.has(id)) { subs.delete(id); removed++; }
            return { added, removed };
        },
        /** Advance `seconds` of tank time in vessel ticks (a long frame is clipped to MAX_STEP so a hidden tab does not fast-forward the sea). */
        step(seconds) {
            let left = Math.min(Math.max(0, seconds || 0), MAX_STEP);
            while (left > 1e-9) {
                const dt = Math.min(DT, left); left -= dt; clock += dt;
                // 2026-11-17 (nav-fleet-avoidance): every sub where it is at the start of this tick; each courier counts its contacts with them always and plans around them while `fleet` is on
                const fleetNow = scene ? [...subs.values()].map((q) => { const a = S.attitude(q.state); return { id: q.id, x: q.state.pos[0], y: q.state.pos[1], vx: a.speed * Math.cos(a.heading), vy: -a.speed * Math.sin(a.heading), depth: -q.state.pos[2] }; }) : null;
                for (const sub of subs.values()) {
                    sub.age += dt;
                    if (sub.kick && !sub.kick.fired && sub.eventT >= sub.kick.at) { sub.state = RT.kickState(sub.state, sub.kick.sign); sub.kick.fired = true; }   // the kick lands before the pilot reads the state
                    const s = sub.state, x = s.pos[0], y = s.pos[1];
                    let t;
                    if (sub.nav) t = sub.tgt = sub.target = sub.nav.step(s, clock, dt, fleetNow && fleetNow.filter((q) => q.id !== sub.id), fleet);   // a courier: the navigator's target (it brings a sub in from outside the tank by itself)
                    else {
                        if (sub.age >= sub.nextTarget) retarget(sub);
                        const inside = insideBox(x, y);
                        if (!inside && sub.wasInside) { sub.target = { depth: sub.target.depth, heading: wrap(headingTo(x, y, length / 2, width / 2) + (sub.rng() - 0.5) * 0.8), speed: Math.min(sub.target.speed, 2.5) }; sub.nextTarget = sub.age + 15 + sub.rng() * 15; }
                        sub.wasInside = inside;
                        t = sub.tgt = inside ? sub.target : { depth: sub.target.depth, heading: headingTo(x, y, length / 2, width / 2), speed: Math.min(sub.target.speed, 2) };
                    }
                    sub.tickDt = dt;   // the navigator integrates over THIS tick, which is shorter than DT when a frame ends mid-tick
                    const ev = sub.event, model = ev ? sub.eventModel : MODEL;
                    let tg = ev === "surface" ? { ...t, surface: true } : ev === "flood" || ev === "sink" ? { ...t, depth: sub.holdDepth } : t;   // a flooded boat holds the depth it was at; a surfacing one is asked to surface
                    if (ridge) { const goal = sub.nav ? sub.nav.snapshot().goal : null; tg = { ...tg, depth: RG.holdOff(ridge.floor, x, y, S.attitude(s).heading, tg.depth, ridge.look, goal) }; sub.tgt = tg; }   // FOLLOW-UP 46: whatever is asked, no deeper than the ridge allows
                    const cmd = (ev ? sub.eventPilot : sub.pilot)(s, tg, current || STILL);
                    let res;
                    if (ev === "needs" && sub.advice) sub.aux = { pump: sub.advice.pump ? 1 : 0, repair: sub.advice.repair ? 1 : 0 };   // the advisor works the pump and the repair itself
                    if (ev === "needs" && sub.captainPilot) sub.aux = sub.captainPilot.aux || { pump: 0, repair: 0 };   // 2026-11-19: so does a captain (the largest its stations asked)
                    if (ev === "survey") sub.aux = { pump: cmd.pump ? 1 : 0, repair: cmd.repair ? 1 : 0 };   // the survey seat works the pump and the repair itself
                    if (ev === "needs" || ev === "survey") { res = N.stepNeeds(model, s, sub.needs, cmd, dt, current || STILL, sub.breach ? breachAt(sub) : 0, sub.aux); sub.needs = res.needs; sub.needsInfo = { watts: res.watts, charging: res.charging, exposed: res.exposed }; }
                    else res = S.stepSub(model, s, cmd, dt, current || STILL, ev === "flood" || ev === "sink" ? FL.leakAt({ leak: LEAK }, sub.eventT) : 0);
                    if (ev) sub.eventT += dt;
                    sub.cmd = { pitch: cmd.pitch, yaw: cmd.yaw, thrust: cmd.thrust, ballast: cmd.ballast };   // what the pilot asked for this tick: the page draws the fins from it
                    if (cmd.blow !== undefined) sub.cmd.blow = cmd.blow; if (cmd.release !== undefined) sub.cmd.release = cmd.release;
                    sub.state = res.state;
                    if (ridge && res.status === "submerged") { const a = S.attitude(res.state); if (RG.underKeel(ridge.floor, model.spec, res.state.pos[0], res.state.pos[1], a.depth, a.pitch) <= 0) res = { ...res, status: "grounded" }; }
                    if (res.status === "grounded") sub.aground = (sub.aground || 0) + 1;
                    if (res.status !== "submerged" || !Number.isFinite(res.state.pos[0])) { if (ev === "survey") finishSurvey(sub, res.status); sub.lost++; sub.status = res.status; clearEvent(sub); sub.state = spawn(sub, sub.rng, true); sub.trail.length = 0; sub.wasInside = true; retarget(sub); if (sub.nav) sub.nav.invalidate(); continue; }
                    sub.status = "swimming";
                    if (ev === "survey") surveyTick(sub);
                    sub.trailT += dt;
                    if (sub.trailT >= TRAIL_EVERY) { sub.trailT = 0; sub.trail.push([sub.state.pos[0], sub.state.pos[1], -sub.state.pos[2]]); if (sub.trail.length > TRAIL) sub.trail.shift(); }
                }
            }
        },
        /** What a brain panel needs of one sub (render/brainPanel.mjs subPanel): { id, name, kind ("fly" when it was given the 963 weights, else "autopilot"), weights, state, target (the one it was flown to last tick) }, or null for an unknown id. The state is the live one: read it, do not keep it. */
        probe(id) { const sub = subs.get(id); return sub ? { id: sub.id, name: sub.name, kind: sub.weights ? "fly" : sub.kindInfo ? sub.kindInfo.circuit : "autopilot", weights: sub.steerW || sub.weights, steer: sub.steer ? { ...sub.steer } : null, state: sub.state, target: sub.tgt || sub.target } : null; },
        /** What a page draws: one plain record per sub. */
        snapshot() {
            return [...subs.values()].map((sub) => { const a = S.attitude(sub.state); return { hull: hullName, id: sub.id, name: sub.name, hue: sub.hue, pilot: sub.pilotKind, circuit: sub.circuit, kind: sub.kindInfo ? sub.kindInfo.circuit : null, kindError: sub.kindError, kindWait: sub.kindWeights && !sub.kindInfo && !sub.kindError ? (kinds.has(sub.circuit) ? "count" : "kind") : null, from: sub.from, local: sub.local, x: sub.state.pos[0], y: sub.state.pos[1], depth: a.depth, heading: a.heading, pitch: a.pitch, speed: a.speed, cmd: sub.cmd ? { ...sub.cmd } : { pitch: 0, yaw: 0, thrust: 0, ballast: 0 }, event: sub.event, kick: sub.kick ? { sign: sub.kick.sign, at: sub.kick.at, fired: sub.kick.fired } : null, steer: sub.steer ? { ...sub.steer } : null, needs: sub.needs ? { ...N.readings(sub.eventModel, sub.needs, sub.state), pump: sub.aux ? sub.aux.pump : 0, repair: sub.aux ? sub.aux.repair : 0, repairing: !!(sub.aux && sub.aux.repair > 0 && -sub.state.pos[2] <= N.REPAIR.maxDepth && Math.hypot(sub.state.vel[0], sub.state.vel[1], sub.state.vel[2]) <= N.REPAIR.maxSpeed), refilling: !!(sub.eventPilot && sub.eventPilot.refilling), advisor: sub.advisor ? { on: true, ...(sub.advice || { surface: false, pump: false, repair: false, threshold: 0 }) } : { on: false }, watts: sub.needsInfo ? sub.needsInfo.watts : 0, charging: !!(sub.needsInfo && sub.needsInfo.charging), t: sub.eventT, leak: sub.breach ? breachAt(sub) : 0, captain: sub.captainPilot ? { kind: sub.captainKind, con: sub.captainPilot.log ? sub.captainPilot.log.con : "mission", reason: sub.captainPilot.log ? sub.captainPilot.log.reason : null, overrides: sub.captainPilot.log ? sub.captainPilot.log.overrides : [], watch: sub.captainPilot.watch, latch: sub.captainPilot.latch || null, byDefault: !sub.captainChosen } : null } : null, survey: sub.survey ? surveyRecord(sub.survey, sub.eventT) : sub.surveyResult ? { ...sub.surveyResult, finished: true } : null, compass: sub.compass ? { ...sub.compass } : null, tank: sub.state.tank ? { level: sub.state.tank.level, air: sub.state.tank.air, airMax: sub.eventModel ? sub.eventModel.spec.airMax : null, released: sub.state.tank.released, blowing: !!(sub.cmd && sub.cmd.blow > 0.5) } : null, target: sub.target, nav: sub.nav ? sub.nav.snapshot() : null, lost: sub.lost, aground: sub.aground || 0, status: sub.status, trail: sub.trail.slice() }; });
        },
    };
}
