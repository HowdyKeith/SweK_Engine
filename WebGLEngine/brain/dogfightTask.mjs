// WebGLEngine/brain/dogfightTask.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE DOGFIGHT, AS A JOB A REAL-FLIGHT PILOT CAN BE GRADED ON: two aircraft, each with the fixed forward gun of physics/mechanics/flightGuns.mjs, in the air together for up to a minute; side A is the pilot under test,
// side B is a scripted opponent; the score is hits landed minus hits taken. It is brain/flightTask.mjs's sibling and uses its machinery on purpose: the pilots that fly it are the SAME functions (state, target, wind) ->
// { pitch, roll, yaw, throttle } -- the PD autopilot (brain/autopilotFlight.mjs), the fruit-fly network (brain/pilotFlightPolicy.mjs), the GPU network's CPU twin (brain/pilotFlightMlp.mjs) -- with no change to any of them.
//
// *** HOW A PILOT THAT ONLY TRACKS A HEADING FIGHTS: GUIDANCE IS NOT THE PILOT. *** Those pilots were trained to hold an altitude, a heading and an airspeed; none of them knows there is an opponent. So the task puts a
// GUIDANCE LAW between the fight and the pilot: pursuit() looks at the opponent, solves the gun's lead-and-drop (flightGuns.aimSolution) and hands the pilot the {heading, altitude, airspeed} that points the nose at the
// place the opponent will be -- the pilot's job is exactly the one it has always done, "get to this heading and this altitude", and the fight is what the guidance asks for. And the TRIGGER is a hand rule, not a
// control: fireControl() fires when the gun is pointed within the sphere's radius of where the lead solution says the opponent will be. WHAT THAT MEANS, SAID PLAINLY: this task grades how well a pilot FLIES THE GUIDANCE, not
// whether it has learned to dogfight -- nothing here can discover a better way to get the nose on a target than "turn toward the lead point", and no pilot decides when to shoot. A fighter pilot who learned the trigger and
// the geometry is a later round, graded on this same job.
//
//   SCENARIOS  (A is behind B except in the duel; all in still air, 300 m +- 40)
//     tail      A 250..450 m behind B, same heading +-7 degrees, +-25 m of altitude; B holds its heading, altitude and 45 m/s and does not shoot
//     offset    A 300..500 m from B, 30..70 degrees off its tail on either side, heading roughly at it; B straight and level, no shooting
//     turning   as tail, but B turns at 0.05..0.09 rad/s (the autopilot saturates at 0.11 at 45 m/s) and does not shoot
//     duel      A and B 700..1000 m apart ALONG their line of approach and 80..220 m to one side of it (704..1024 m of range), facing each other; B hunts A with the PD autopilot's pursuit and SHOOTS
//   THE OPPONENT is always the PD autopilot (a fixed reference, not the pilot under test).
//
//   THE SCORE of a fight for A is (damage dealt - damage taken) / hit points, each capped at the full hit points (20 hits of 1 damage kill), plus 0.25 (60 - t)/60 if A killed B at time t -- a quick kill beats a slow one. An aircraft
//   that reaches the ground (a crash or a touchdown) or hits the other one (closer than 6 m: both are lost) has TAKEN ITS FULL HIT POINTS: ending the fight on the ground, or in a collision, is a loss. It ends when either aircraft is destroyed or grounded, or at 60 s. The range is -1 .. 1.25.
//
// Pure: no DOM, no clock, no Math.random. The aircraft are physics/mechanics/flightModel6dof.mjs; the gun is physics/mechanics/flightGuns.mjs.
"use strict";
import * as F from "../physics/mechanics/flightModel6dof.mjs";
import * as G from "../physics/mechanics/flightGuns.mjs";
import * as AF from "./autopilotFlight.mjs";
import { foldHash } from "../physics/raceCar.mjs";

export const DT = 1 / 30, SECONDS = 60;
export const KINDS = Object.freeze(["tail", "offset", "turning", "duel"]);
export const MIN_ALTITUDE = 120;        // guidance never asks a pilot to fly lower than this
export const MAX_RANGE = 450;           // the trigger is not pulled beyond it (a 1.5 s flight; the round lives 2 s)
export const FIRE_TOLERANCE = 1;        // fire when the predicted miss is within this many hit radii
export const SPEED_LIMITS = Object.freeze([38, 52]);
export const STANDOFF = 220;            // the range the guidance tries to hold, m
export const KILL_BONUS = 0.25;
export const BREAK_RANGE = 140, BREAK_CLOSING = 15, BREAK_TURN = 0.9, BREAK_CLIMB = 30;   // inside 140 m and closing faster than 15 m/s the guidance BREAKS OFF: it turns 0.9 rad away from the side the opponent is on and takes 30 m of separation in altitude
export const KEEP_OUT_RANGE = 30, KEEP_OUT_CLOSING = 1;   // *** FOUND BY THE FIRST TRAINING RUN. *** Inside 30 m and still closing (over 1 m/s) the guidance breaks off WHATEVER the closing speed: see pursuit()
export const COLLISION_RANGE = 6;       // two aircraft this close have hit each other (the airframe is 10.6 m across): both are lost
export const A_ID = 1, B_ID = 2;
/**
 * THE GUIDANCE'S NUMBERS AS ONE OBJECT, so that an airframe three times as fast can have its own (brain/jetFight.mjs) and the trainer's stay exactly what they are: pursuit() and fireControl() read their ranges, speeds and tolerances from `K` (default GUIDE, whose values are the constants above) and duel() takes it as `guide`.
 * Two options the trainer's guidance does not use and a jet's does, both off here: `alphaTrim` points the GUN and not the flight path at the lead point (the flight path is aimed lower by range x (angle of attack + the gun's boresight), which the trainer's 45 m/s gets right
 * to within a hit radius by its boresight alone and a jet at 3x the speed and 3x the range does not), and `leadTime` adds to the heading asked for the line of sight's turn rate times that many seconds (a pilot that holds a heading with a proportional law runs a steady heading error of turn rate x its time constant behind a turning target).
 */
export const GUIDE = Object.freeze({ minAltitude: MIN_ALTITUDE, maxRange: MAX_RANGE, fireTolerance: FIRE_TOLERANCE, speedLimits: SPEED_LIMITS, standoff: STANDOFF, speedGain: 0.04, breakRange: BREAK_RANGE, breakClosing: BREAK_CLOSING, breakTurn: BREAK_TURN, breakClimb: BREAK_CLIMB,
    keepOutRange: KEEP_OUT_RANGE, keepOutClosing: KEEP_OUT_CLOSING, collisionRange: COLLISION_RANGE, alphaTrim: false, leadTime: 0 });

const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);
const fwdOf = (h) => [Math.cos(h), -Math.sin(h)], rightOf = (h) => [-Math.sin(h), -Math.cos(h)];   // heading 0 = world +X, a right turn increases it, +Y is the aircraft's left
const headingTo = (dx, dy) => Math.atan2(-dy, dx);

/** A scenario: { seed, kind, a, b (createState options), opponent: { kind: "straight" | "turn" | "hunt", rate, fires } }. Deterministic: a kind and a seed always make the same fight. */
export function scenario(seed, kind = "tail") {
    if (!KINDS.includes(kind)) throw new Error(`dogfightTask.scenario: unknown kind "${kind}" (${KINDS.join(", ")})`);
    const r = mulberry((seed * 6007 + KINDS.indexOf(kind) * 90001 + 29) >>> 0), u = (lo, hi) => lo + (hi - lo) * r(), sgn = () => (r() < 0.5 ? -1 : 1);
    const hB = u(-3, 3), altB = 300 + u(-40, 40), fB = fwdOf(hB), rB = rightOf(hB), posB = [0, 0, altB];
    const b = { pos: posB, speed: u(43, 47), heading: hB, pitch: 0.03, bank: 0, gamma: 0 };
    let a, opponent = { kind: "straight", rate: 0, fires: false };
    if (kind === "tail" || kind === "turning") {
        const d = u(250, 450), lat = u(-30, 30);
        a = { pos: [posB[0] - fB[0] * d + rB[0] * lat, posB[1] - fB[1] * d + rB[1] * lat, altB + u(-25, 25)], speed: u(40, 50), heading: hB + u(-0.12, 0.12), pitch: u(0, 0.05), bank: u(-0.1, 0.1), gamma: 0 };
        if (kind === "turning") opponent = { kind: "turn", rate: sgn() * u(0.05, 0.09), fires: false };
    } else if (kind === "offset") {
        const d = u(300, 500), phi = sgn() * u(0.52, 1.22);
        const dirx = fB[0] * Math.cos(phi) + rB[0] * Math.sin(phi), diry = fB[1] * Math.cos(phi) + rB[1] * Math.sin(phi);
        const apos = [posB[0] - dirx * d, posB[1] - diry * d, altB + u(-25, 25)];
        a = { pos: apos, speed: u(40, 50), heading: headingTo(posB[0] - apos[0], posB[1] - apos[1]) + u(-0.2, 0.2), pitch: u(0, 0.05), bank: u(-0.1, 0.1), gamma: 0 };
    } else {   // duel
        const D = u(700, 1000), lat = sgn() * u(80, 220), bearing = u(-3, 3), f = fwdOf(bearing), rr = rightOf(bearing);
        const bpos = [0, 0, altB], apos = [-f[0] * D + rr[0] * lat, -f[1] * D + rr[1] * lat, altB + u(-25, 25)];
        a = { pos: apos, speed: u(40, 50), heading: headingTo(bpos[0] - apos[0], bpos[1] - apos[1]) + u(-0.15, 0.15), pitch: u(0, 0.05), bank: u(-0.1, 0.1), gamma: 0 };
        b.heading = headingTo(apos[0] - bpos[0], apos[1] - bpos[1]) + u(-0.15, 0.15);
        opponent = { kind: "hunt", rate: 0, fires: true };
    }
    return Object.freeze({ seed, kind, a: Object.freeze(a), b: Object.freeze(b), opponent: Object.freeze(opponent) });
}

/**
 * PURSUIT GUIDANCE: what to tell a heading-altitude-airspeed pilot so that its nose ends on the opponent. The lead point is flightGuns.aimSolution's (where the opponent will be when a round fired now arrives); the heading is the
 * bearing to it, the altitude is its altitude (never below MIN_ALTITUDE), and the airspeed closes on the opponent when it is far and holds the opponent's speed when it is at STANDOFF. With no solution (the opponent is
 * outrunning the round) it is pure pursuit. Returns { target: { heading, altitude, airspeed }, range, sol }.
 */
export function pursuit(me, foe, spec = G.GUN, K = GUIDE) {
    const m = G.muzzleOf(me, spec), sol = G.aimSolution(m, foe.pos, foe.vel, spec);
    const pt = sol ? sol.point : foe.pos, range = norm(sub(foe.pos, me.pos));
    const vFoe = Math.hypot(foe.vel[0], foe.vel[1], foe.vel[2]);
    // BREAK OFF: lead pursuit flown head-on ends in a collision (two aircraft closing at 90 m/s, each turning toward the other's lead point), and a score that is mostly collisions grades the guidance, not the pilot. Inside BREAK_RANGE and
    // closing faster than BREAK_CLOSING, ask for a turn AWAY from the side the opponent is on and for altitude separation; the pursuit resumes as the range opens (the closing speed goes negative).
    const los = sub(foe.pos, me.pos), closing = range > 1e-9 ? -dot(sub(foe.vel, me.vel), los) / range : 0;
    // KEEP OUT (the first training run's finding): the break above is for a FAST closure (over 15 m/s inside 140 m). A pilot trained on this task learned to ignore the airspeed the guidance asks for (speed is not in the score, and a faster aircraft turns
    // tighter), carried 50 m/s through a request for 38 and crept up a turning opponent's tail at 4 m/s -- under the break's 15 -- until it clipped it at 6 m, in three of the fifty turning fights of a safety audit; the PD autopilot, which follows the
    // speed it is asked for, never closes and never did. The guidance has to keep any pilot out of the opponent, so inside KEEP_OUT_RANGE and still closing at all it breaks off as well. Shooting from 30 m or more is unchanged.
    // LEVEL BAND (2026-12-22, Keith's default for the bomber fight's jets; docs/BOMBER-SCALE2-LEVELBREAK.md and the rounds after it): a guide with levelBand > 0 asks a CLIMB when the jet is within
    // levelBand metres of the opponent's height, where up-or-down by side barely moves it off the line. No guide but the bomber fight's jet sets it, so every other fight is unchanged.
    if ((range < K.breakRange && closing > K.breakClosing) || (range < K.keepOutRange && closing > K.keepOutClosing)) {
        const a = F.attitude(me), f = fwdOf(a.heading), side = f[0] * los[1] - f[1] * los[0];   // (forward x line of sight).z: positive when the opponent is on the left
        return { target: { heading: a.heading + (side > 0 ? K.breakTurn : -K.breakTurn), altitude: Math.max(K.minAltitude, me.pos[2] + (K.levelBand > 0 && Math.abs(foe.pos[2] - me.pos[2]) <= K.levelBand ? K.breakClimb : foe.pos[2] > me.pos[2] ? -K.breakClimb : K.breakClimb)), airspeed: clamp(vFoe, K.speedLimits[0], K.speedLimits[1]) }, range, sol, breaking: true };
    }
    let heading = headingTo(pt[0] - me.pos[0], pt[1] - me.pos[1]), aimZ = pt[2];
    if (K.leadTime) { const rel = sub(foe.vel, me.vel), lx = pt[0] - me.pos[0], ly = pt[1] - me.pos[1]; heading -= K.leadTime * (lx * rel[1] - ly * rel[0]) / Math.max(1, lx * lx + ly * ly); }   // the azimuth's rate (counter-clockwise) is the heading's with the sign reversed
    // BANK TRIM (2026-12-22, docs/BOMBER-BANK-TRIM.md): the trim's offset lies along the lift, so in a bank only cos(bank) of it is vertical. alphaTrimBank (off unless a guide sets it) scales the trim by that; off, the arithmetic is the old one.
    if (K.alphaTrim) { const at = F.attitude(me); aimZ -= range * (at.alpha + spec.boresight) * (K.alphaTrimBank ? Math.cos(at.bank) : 1); }
    return { target: { heading, altitude: Math.max(K.minAltitude, aimZ), airspeed: clamp(vFoe + K.speedGain * (range - K.standoff), K.speedLimits[0], K.speedLimits[1]) }, range, sol };
}

/**
 * THE TRIGGER: pull it when a round fired along the gun WOULD hit -- the gun axis is within FIRE_TOLERANCE hit radii of the lead solution at the opponent's range -- the opponent is inside MAX_RANGE and the gun has rounds.
 * `foeRadius` is how far off the line the round may miss the opponent's centre and still be taken to hit: the gun's own hit sphere by default (a fighter), the aircraft's size for a bigger target (the bomber's). Returns { fire, miss (m, the predicted distance between the round and the opponent at its time of flight), range }. A prediction on STRAIGHT lines: an opponent that turns while the round flies is missed.
 */
export function fireControl(me, foe, gun, spec = G.GUN, foeRadius = spec.hitRadius, K = GUIDE) {
    if (gun.ammo <= 0) return { fire: false, miss: Infinity, range: Infinity };
    const m = G.muzzleOf(me, spec), sol = G.aimSolution(m, foe.pos, foe.vel, spec), range = norm(sub(foe.pos, me.pos));
    if (!sol || range > K.maxRange) return { fire: false, miss: Infinity, range };
    const c = clamp(dot(m.dir, sol.dir), -1, 1), miss = Math.sin(Math.acos(c)) * sol.t * spec.muzzleSpeed;
    return { fire: miss <= K.fireTolerance * foeRadius, miss, range };
}

/**
 * THE PARTS TRIGGER (docs/BOMBER-PARTS-TRIGGER.md, 2026-12-05): fireControl for a target made of spheres. `parts` are [{ center, radius }] at the tick's start and the target moves on `foe.vel`; for each part the same straight-line
 * prediction as fireControl, the round's miss of THAT part's centre at its own time of flight, and the trigger is pulled when some part's miss is within fireTolerance times that part's own radius. Returns fireControl's
 * { fire, miss, range } with `miss` the smallest miss over the parts (metres from that part's centre), and `part` the index of the part with the smallest miss relative to its radius.
 */
export function fireControlParts(me, foe, parts, gun, spec = G.GUN, K = GUIDE) {
    if (gun.ammo <= 0) return { fire: false, miss: Infinity, range: Infinity, part: -1 };
    const m = G.muzzleOf(me, spec), range = norm(sub(foe.pos, me.pos));
    if (range > K.maxRange) return { fire: false, miss: Infinity, range, part: -1 };
    let best = Infinity, bestMiss = Infinity, bestPart = -1;
    for (let k = 0; k < parts.length; k++) {
        const sol = G.aimSolution(m, parts[k].center, foe.vel, spec);
        if (!sol) continue;
        const c = clamp(dot(m.dir, sol.dir), -1, 1), miss = Math.sin(Math.acos(c)) * sol.t * spec.muzzleSpeed, rel = miss / parts[k].radius;
        if (rel < best) { best = rel; bestMiss = miss; bestPart = k; }
    }
    return { fire: best <= K.fireTolerance, miss: bestMiss, range, part: bestPart };
}

/** The opponent's guidance target for a scripted kind at time t: straight holds what it started with; turn advances the heading at `rate`. (A hunting opponent uses pursuit().) */
function scriptedTarget(sc, t) {
    const hdg = sc.opponent.kind === "turn" ? sc.b.heading + sc.opponent.rate * t : sc.b.heading;
    return { heading: hdg, altitude: sc.b.pos[2], airspeed: sc.b.speed };
}

/**
 * ONE SIDE'S SCORE OF A FIGHT, from its own numbers (the formula in the header, once, for both seats): `side` is { hits (damage it landed), taken (damage it took), status }; `killedFoe` is when it destroyed the other (s) or null. An aircraft that is not airborne at the end (the ground, a collision, a kill) has
 * TAKEN ITS FULL hit points; both totals are capped at the hit points; the quick-kill bonus is paid only to a side that is still in the air.
 */
export function sideScore(side, spec, seconds, killedFoe) {
    const lost = side.status !== "airborne" ? Math.max(side.taken, spec.hp) : side.taken;
    const dealt = Math.min(side.hits, spec.hp), taken = Math.min(lost, spec.hp);
    return (dealt - taken) / spec.hp * spec.damage + (killedFoe !== null && side.status === "airborne" ? KILL_BONUS * Math.max(0, seconds - killedFoe) / seconds : 0);
}

/**
 * Fly one fight. `pilotA` is the pilot under test, (state, target, wind) -> controls. Returns { score (A's), scoreB (B's: the same formula from B's seat, for a fight between two pilots under test), dealt, taken (hits), fired (rounds A fired), firedB (rounds B fired), hitRate, firstHit (s or null), killedB (s or null), killedA (s or null: when B destroyed A), statusA, statusB (airborne |
 * destroyed | collided | touchdown | crashed | lost), ticks, closest (m), minAltitude, maxAlpha (A's, radians), minV (A's slowest airspeed), fingerprint, seed, kind }. Deterministic.
 */
export function duel(pilotA, sc, { seconds = SECONDS, dt = DT, model = AF.defaultModel(), spec = G.GUN, specB = spec, pilotB = AF.pilot, guide = GUIDE } = {}) {
    const mk = (o) => F.createState({ ...o, mass: model.mass, inertia: model.inertia });
    const A = { id: A_ID, state: mk(sc.a), gun: G.createGun(spec), hits: 0, taken: 0, status: "airborne" }, Bs = { id: B_ID, state: mk(sc.b), gun: G.createGun(specB), hits: 0, taken: 0, status: "airborne" };
    let rounds = [], firstHit = null, killedB = null, killedA = null, closest = Infinity, minAlt = Infinity, maxAlpha = 0, minV = Infinity, h = 0x811c9dc5, ticks = 0;
    const total = Math.round(seconds / dt), still = [0, 0, 0];
    for (let i = 0; i < total; i++) {
        const t = i * dt;
        const gA = pursuit(A.state, Bs.state, spec, guide), gB = sc.opponent.kind === "hunt" ? pursuit(Bs.state, A.state, spec, guide) : { target: scriptedTarget(sc, t) };
        const cA = pilotA(A.state, gA.target, still), cB = pilotB(Bs.state, gB.target, still);
        const fA = fireControl(A.state, Bs.state, A.gun, spec, spec.hitRadius, guide).fire, fB = sc.opponent.fires && fireControl(Bs.state, A.state, Bs.gun, spec, spec.hitRadius, guide).fire;
        const sa = G.fire(A.gun, A.state, fA, dt, A_ID), sb = G.fire(Bs.gun, Bs.state, !!fB, dt, B_ID);
        A.gun = sa.gun; Bs.gun = sb.gun;
        const ra = F.stepFlight(model, A.state, cA, dt, still), rb = F.stepFlight(model, Bs.state, cB, dt, still);
        const targets = [{ id: A_ID, from: A.state.pos, to: ra.state.pos, radius: spec.hitRadius }, { id: B_ID, from: Bs.state.pos, to: rb.state.pos, radius: spec.hitRadius }];
        const res = G.stepRounds([...rounds, ...sa.rounds, ...sb.rounds], dt, targets, { life: spec.life });
        rounds = res.rounds;
        for (const hit of res.hits) {
            if (hit.target === B_ID) { Bs.taken += spec.damage; A.hits += spec.damage; if (firstHit === null) firstHit = (i + 1) * dt; }
            else { A.taken += spec.damage; Bs.hits += spec.damage; }
        }
        A.state = ra.state; Bs.state = rb.state; ticks = i + 1;
        const range = norm(sub(A.state.pos, Bs.state.pos)); if (range < closest) closest = range;
        if (A.state.pos[2] < minAlt) minAlt = A.state.pos[2];
        { const att = F.attitude(A.state); if (att.alpha > maxAlpha) maxAlpha = att.alpha; if (att.airspeed < minV) minV = att.airspeed; }
        if (i % 30 === 0) for (const c of [A.state.pos[0], A.state.pos[1], A.state.pos[2], Bs.state.pos[0], Bs.state.pos[1], Bs.state.pos[2], A.hits, Bs.hits]) h = foldHash(h, Math.round(c * 1000) & 0xffffffff);
        if (ra.status !== "airborne") A.status = ra.status; if (rb.status !== "airborne") Bs.status = rb.status;
        if (range < guide.collisionRange) { A.status = "collided"; Bs.status = "collided"; }
        if (A.taken >= spec.hp) { A.status = "destroyed"; killedA = ticks * dt; }
        if (Bs.taken >= spec.hp) { Bs.status = "destroyed"; killedB = ticks * dt; }
        if (A.status !== "airborne" || Bs.status !== "airborne") break;
    }
    const score = sideScore(A, spec, seconds, killedB), scoreB = sideScore(Bs, spec, seconds, killedA);   // B's is the same formula from B's seat: in a fight that is a head-to-head and not a test of A, it is what B's pilot is graded on
    return { score, scoreB, dealt: A.hits, taken: A.taken, fired: A.gun.fired, firedB: Bs.gun.fired, hitRate: A.gun.fired ? A.hits / A.gun.fired : 0, firstHit, killedB, killedA, statusA: A.status, statusB: Bs.status, ticks, closest, minAltitude: minAlt, maxAlpha, minV: Number.isFinite(minV) ? minV : 0, fingerprint: (h >>> 0).toString(16).padStart(8, "0"), seed: sc.seed, kind: sc.kind };
}

const mk = (spec) => Object.freeze(spec.flatMap(([kind, seeds]) => seeds.map((s) => scenario(s, kind))));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** The fights a pilot is graded on: six of each kind, seeds 1..6. (No pilot has trained on a dogfight yet, so there is one set and no held-out; the day one trains, the sets of flightTask.mjs's discipline apply.) */
export const DOGFIGHT_SET = mk(KINDS.map((k) => [k, range(1, 6)]));

/**
 * THE SETS A PILOT IS TRAINED AND JUDGED ON (the discipline of brain/flightTask.mjs, kept): the searches train on TRAIN_FIGHT_SET (ten of each kind, 40 fights), the champion is picked on HELD_OUT_FIGHT_SET (ten of each, 40) among the searches that
 * POOL_FIGHT_SET (one hundred of each, 400 fights nothing trains on) allows, and AUDIT_FIGHT_SET (thirty of each, 120) and SAFETY_AUDIT_FIGHT_SET (fifty of each, 200) are READ ONCE, for the one champion. The GPU network's champion is judged on audits of its own
 * (AUDIT2_FIGHT_SET, SAFETY_AUDIT2_FIGHT_SET) because an audit read by one champion is spent. DOGFIGHT_BENCH_SET is the reserve, the regression guard. Seeds are disjoint from every other set here and from each other (the gate holds that).
 */
export const TRAIN_FIGHT_SET = mk(KINDS.map((k) => [k, range(200, 209)]));
export const HELD_OUT_FIGHT_SET = mk(KINDS.map((k) => [k, range(300, 309)]));
export const POOL_FIGHT_SET = mk(KINDS.map((k) => [k, range(1000, 1099)]));   // 100 of each kind (it was 50 of each until the first run: a 6% tail in the turning fights was 0 of 50 here and 3 of 50 on the safety audit)
export const AUDIT_FIGHT_SET = mk(KINDS.map((k) => [k, range(2000, 2029)]));
export const SAFETY_AUDIT_FIGHT_SET = mk(KINDS.map((k) => [k, range(3000, 3049)]));
export const AUDIT2_FIGHT_SET = mk(KINDS.map((k) => [k, range(2100, 2129)]));
export const SAFETY_AUDIT2_FIGHT_SET = mk(KINDS.map((k) => [k, range(3100, 3149)]));
// *** SPENT, DECLARED: AUDIT_FIGHT_SET and SAFETY_AUDIT_FIGHT_SET WERE READ BY A SMOKE TEST. *** The first run of tools/ship/trainPilotDogfight.mjs was `--runs 2 --iters 3` to see that the command ran; it found a champion (a three-iteration copy of the
// autopilot, gain 0.0015 on 120 fights) and so read the audit and the safety audit -- the command reads them whenever a champion exists, which is its job. They are no longer unread, so the fruit fly's champion is judged on AUDIT3_FIGHT_SET and
// SAFETY_AUDIT3_FIGHT_SET, which nothing has flown, and the two spent sets stay here so that nothing is trained or judged on them by accident. `--smoke` exists so that this cannot happen again: it points every slot at SMOKE_FIGHT_SET and refuses --write.
export const AUDIT3_FIGHT_SET = mk(KINDS.map((k) => [k, range(2200, 2229)]));
export const SAFETY_AUDIT3_FIGHT_SET = mk(KINDS.map((k) => [k, range(3200, 3249)]));
// *** SPENT, DECLARED, A SECOND TIME: AUDIT3_FIGHT_SET AND SAFETY_AUDIT3_FIGHT_SET WERE READ BY THE FIRST REAL RUN. *** The fruit fly's first champion (trained under the guidance WITHOUT the keep-out rule) was graded on them: audit 0.8432 against the autopilot's
// 0.4667 (89 fights better, 9 worse, a paired gain of 0.3765 +- 0.0526) and REFUSED -- on the safety audit it lost three fights to a collision that the autopilot does not (turning 3210, 3215, 3220: the pilot had learned to ignore the airspeed the guidance asks
// for and crept up the opponent's tail at 4 m/s until it clipped it at 6 m; see pursuit()). The guidance was fixed, every pilot is retrained under it, and the fruit fly is judged on AUDIT4_FIGHT_SET and SAFETY_AUDIT4_FIGHT_SET, which nothing has flown.
export const AUDIT4_FIGHT_SET = mk(KINDS.map((k) => [k, range(2300, 2329)]));
export const SAFETY_AUDIT4_FIGHT_SET = mk(KINDS.map((k) => [k, range(3300, 3349)]));
// *** THE FIFTH AND SIXTH AUDIT PAIRS, AND THE HEAD-TO-HEAD SETS (brain/dogfightTournament.mjs, tools/ship/trainDogfightLeague.mjs). *** The league trainer's champions are judged on audits nothing has flown: AUDIT5/SAFETY5 for the fruit fly, AUDIT6/SAFETY6 for the GPU Brain (an
// audit is read once, by one champion) -- the classic four-kind fights against the autopilot, the regression guard (a pilot that learned to beat the shipped ones must not have forgotten how to chase a straight target); and the league's own fights, which are DUELS and nothing else, because
// the duel is the only scenario in which the opponent hunts and shoots, and so the only one a pilot can be put against another pilot in: LEAGUE_TRAIN_SET and LEAGUE_HELD_OUT_SET (the searches' training and the champion pick), LEAGUE_POOL_SET (the tails), LEAGUE_AUDIT_SET and
// LEAGUE_AUDIT2_SET (read once, for the fruit fly's and the GPU Brain's champions). TOURNAMENT_SET is the round robin's: 120 duels that no pilot has trained on, flown by every pairing from both seats, and re-readable (a measurement, not an audit).
export const AUDIT5_FIGHT_SET = mk(KINDS.map((k) => [k, range(2400, 2429)]));
export const SAFETY_AUDIT5_FIGHT_SET = mk(KINDS.map((k) => [k, range(3400, 3449)]));
export const AUDIT6_FIGHT_SET = mk(KINDS.map((k) => [k, range(2500, 2529)]));
export const SAFETY_AUDIT6_FIGHT_SET = mk(KINDS.map((k) => [k, range(3500, 3549)]));
export const TOURNAMENT_SET = mk([["duel", range(4000, 4119)]]);
export const LEAGUE_TRAIN_SET = mk([["duel", range(4200, 4211)]]);
export const LEAGUE_HELD_OUT_SET = mk([["duel", range(4300, 4331)]]);
export const LEAGUE_AUDIT_SET = mk([["duel", range(4400, 4499)]]);
export const LEAGUE_AUDIT2_SET = mk([["duel", range(4500, 4599)]]);
export const LEAGUE_POOL_SET = mk([["duel", range(4600, 4699)]]);
/** Four duels for running the league command to see that it runs: every slot of its sets under `--smoke`, and nothing else. */
export const LEAGUE_SMOKE_SET = mk([["duel", range(9100, 9103)]]);
/** Eight fights for running the command to see that it runs: every slot of the trainer's sets, under `--smoke`, and nothing else; a smoke champion is never written. */
export const SMOKE_FIGHT_SET = mk(KINDS.map((k) => [k, range(9000, 9001)]));

/** A larger set to measure with, seeds 100..159 of the two kinds that tell pilots apart (the other two are won by almost any pilot that can follow a heading): sixty duels and sixty fights against a turning opponent. */
export const DOGFIGHT_BENCH_SET = mk([["duel", range(100, 159)], ["turning", range(100, 159)]]);

/** A pilot over a set: { score (mean), byKind, dealt, taken (total hits), fired, kills (B destroyed), deaths (A destroyed or grounded), results }. */
export function evaluate(pilot, set = DOGFIGHT_SET, opts = {}) {
    const results = set.map((sc) => duel(pilot, sc, opts)), byKind = {};
    for (const k of KINDS) { const rs = results.filter((r) => r.kind === k); if (rs.length) byKind[k] = rs.reduce((s, r) => s + r.score, 0) / rs.length; }
    return { score: results.reduce((s, r) => s + r.score, 0) / results.length, byKind, dealt: results.reduce((s, r) => s + r.dealt, 0), taken: results.reduce((s, r) => s + r.taken, 0), fired: results.reduce((s, r) => s + r.fired, 0),
        kills: results.filter((r) => r.statusB === "destroyed").length, deaths: results.filter((r) => r.statusA !== "airborne").length, results };
}

export function reportLines() {
    const r = evaluate(AF.pilot);
    return ["[dogfightTask] two aircraft, a fixed forward gun each, a pilot under test against a scripted opponent",
        `  ${DOGFIGHT_SET.length} fights (${KINDS.join(", ")}): the PD autopilot flying pursuit guidance scores ${r.score.toFixed(3)} (${KINDS.map((k) => `${k} ${r.byKind[k].toFixed(3)}`).join(", ")}); ${r.dealt} hits landed on ${r.fired} rounds, ${r.taken} taken, ${r.kills} kills, ${r.deaths} lost`];
}

if (typeof process !== "undefined" && Array.isArray(process.argv)) {   // see physics/mechanics/aircraftAssembly.mjs for why this is guarded and the import is dynamic
    const { pathToFileURL } = await import("node:url");
    if (import.meta.url === pathToFileURL(process.argv[1] || "").href) { for (const l of reportLines()) console.log(l); process.exit(0); }
}
