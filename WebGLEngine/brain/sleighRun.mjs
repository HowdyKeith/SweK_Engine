// WebGLEngine/brain/sleighRun.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// SANTA'S SLEIGH: ONE PRESENT DOWN EACH CHIMNEY, AIMED (2026-12-08, Keith: "a mode where the bomber is Santa's sleigh, and it flies over a map we generate with our procedurally generated houses, and
// santa has to bomb with presents and get them in the chimneys to count ... flown by our existing brains. not mass bombing of presents, precision aiming.")
//
//   THE VILLAGE   a seed lays out `houses` houses (default 10) over a 2.4 km x 1.4 km field, at least 140 m apart. EVERY HOUSE IS world/buildingGrammar.mjs's building, seeded per house: 3-5 cells by 3-4 by
//                 2-3 floors of 3 m cells. A house's CHIMNEY is its first roof-cap cell the grammar gave an accessory (the roof accessory roll, 45 % here against the grammar's 30 % default, so that most
//                 houses have one); a house the grammar gave no roof accessory has NO chimney and is not a target -- a present that lands on it is "on a roof". The chimney stack is 1.2 m square and stands
//                 1.5 m above the roof at the cell's centre; a present COUNTS only when it crosses the plane of the stack's top inside that 1.2 m square.
//   THE SLEIGH    flies as the TRAINER aircraft (physics/mechanics/flightModel6dof.mjs's TRAINER, the model every pilot here was trained on) and is drawn as a sleigh. Nothing here claims a sleigh's
//                 aerodynamics; reindeer are not modelled. It is flown by ANY pilot of the roster -- a function (state, target, wind) -> controls: the PD autopilot, the fruit-fly network, the GPU network,
//                 hand or trained weights -- shown only the target every pilot was trained on: { altitude, heading, airspeed }.
//   THE SIGHT     a bombsight, not a pilot: it chooses the target heading and decides when to let go, and it never touches the controls. For the chimney it is running at, it integrates a present
//                 forward from the sleigh's own position and velocity (THE SAME INTEGRATOR the falling presents use, wind included) to where it would cross the chimney's top, and steers the sleigh so that
//                 predicted point lies on the run's line (heading = line heading - K x cross miss, the correction clamped to 0.6 rad). It releases ONE present on the tick the predicted point reaches the
//                 chimney along the line, and only if it is then within RELEASE_GATE of the chimney across it; otherwise it holds the present, flies out 1 km and comes back the other way (a go-around).
//                 At most MAX_PASSES runs at one chimney, then it is skipped. No chimney ever gets a second present, and a run releases at most one: precision, not a stick of bombs.
//   A PRESENT     2 kg, a 0.3 m box (drag coefficient 1.05): quadratic drag on the velocity through the air, k = 0.0289 /m, a terminal speed of 18.4 m/s. It leaves with the sleigh's velocity.
//   THE SACK      one present per chimney plus `spares` (default 2). A present that misses is gone.
//
// WHAT IS NOT HERE, SAID PLAINLY: the sight knows the wind exactly (a real one estimated it); the houses are axis-aligned boxes of cells; the ground is flat at 0; there are no trees, no wires and no
// weather but a steady wind; the prediction is EXACT in still air (the present is integrated by the same code before and after release), so a miss comes from the pilot's flying, the gate and the
// tick the release lands on, never from the sight's physics.
//
// MEASURED 2026-12-08 (villages 1-3, 23 chimneys, still air), each pilot of the roster:
//   without the tanker (the sack holds every chimney + 2): PD autopilot, fruit fly hand weights, fruit fly trained to FLY, GPU hand, GPU trained to FLY, GPU trained to FIGHT -- 23 of 23 each, no
//     go-arounds, every present 0.1-0.3 m from the chimney's centre; the fruit fly trained to FIGHT 4 of 23, crashed in 2 of 3. The PD autopilot in a steady 5 m/s wind: 23 of 23.
//   with the tanker (a sack of 3): PD, fly hand, fly FLY, GPU hand, GPU FLY -- 23 of 23, 5 refuels, 5 contacts, no breakaways; GPU trained to FIGHT 9 of 23 (the 9 before the first call: it holds
//     station behind the basket but never meets the contact gate); fly trained to FIGHT as above.
// Pure: no DOM, no clock, no random but the seed's. brain/sleighRun-selfcheck.mjs is the gate; sleigh.html flies it.
"use strict";
import * as F from "../physics/mechanics/flightModel6dof.mjs";
import * as AF from "./autopilotFlight.mjs";
import { buildingGrammar } from "../world/buildingGrammar.mjs";
import { rng } from "../world/procPlanet.js";

export const TILE = 3, CHIMNEY_HALF = 0.6, CHIMNEY_HEIGHT = 1.5, ROOF_ACCESSORY_PERCENT = 45;
export const FIELD = Object.freeze({ length: 2400, width: 1400 }), MIN_SPACING = 140;
export const PRESENT = Object.freeze({ mass: 2, side: 0.3, cd: 1.05 });
export const DRAG_K = (0.5 * 1.225 * PRESENT.cd * PRESENT.side * PRESENT.side) / PRESENT.mass;   // 1/m: a = -k |v| v
export const DROP_ALTITUDE = 80, AIRSPEED = 45, SECONDS = 1800, HOUSES = 10, SPARES = 2;
export const LOOKAHEAD = 350, K_NEAR = 0.02, NEAR_LIMIT = 0.15, K_INT = 0.002, RELEASE_GATE = 0.4, TURN_STEP = 0.6, RUN_IN = 2400, RUN_IN_STEP = 600, OFFSET = 850, LOOKAHEAD_OUT = 600, MAX_PASSES = 4, DIRECT_RUN = 1800;
const DT = F.DT, G = F.GRAVITY;

// ---- THE PRESENT TANKER (2026-12-08, Keith: "could the sleigh run out of presents and a refuelling present tanker send out a probe behind it and the sleigh pilot would have to dock temporarily and refill?")
// The tanker flies a SCRIPT, not a pilot: a racetrack over the village (two TANKER.straight m legs joined by TANKER.radius m half-circles, right-hand, at TANKER.altitude and TANKER.speed). When the
// sleigh calls for presents it trails its hose: the basket (the drogue) reels out over TANKER.reel s to TANKER.trail m behind and TANKER.drop m below the tanker, on the tanker's own track. The
// sleigh's PROBE is a point PROBE_LENGTH m ahead of its centre along its nose. CONTACT is the probe inside BASKET_RADIUS of the basket's centre closing at under MAX_CLOSURE m/s; once in, the hose
// holds while the probe stays within HOSE_SLACK of the basket's trailing line across it and between PUSH_IN.min and PUSH_IN.max m along it
// (the reel takes up the slack as the receiver pushes in; the sleigh is asked to sit PUSH_IN.hold m in); the presents come across one per REFILL_EACH s up to the sack's size. Then the sleigh drops back and goes on.
// WHAT IS NOT HERE: the hose and basket have no dynamics (no bow wave, no whip, no sag in a turn: the basket is a point on the tanker's track), there is no wake turbulence behind the tanker and no
// collision with it, and the tanker never turns toward the sleigh. The station-keeping is a layer like the sight -- it sets { altitude, heading, airspeed } and the pilot flies them.
export const TANKER = Object.freeze({ altitude: 150, speed: 40, straight: 3000, radius: 700, trail: 25, drop: 6, reel: 15 });
export const PROBE_LENGTH = 3, BASKET_RADIUS = 0.45, MAX_CLOSURE = 3, HOSE_SLACK = 2, PUSH_IN = Object.freeze({ min: -1, max: 5, hold: 2 }), REFILL_EACH = 3, STANDOFF = 12, TANKER_SACK = 3, STRAIGHT_NEEDED = 35, LATERAL_LEAD = 3, CONTACT_ABORT = 1.5;
/** The tanker at time t: { pos, heading, track: the forward unit vector }. A racetrack centred on (cx, cy). */
export function tankerAt(t, cx = FIELD.length / 2, cy = 0) {
    const L = TANKER.straight, R = TANKER.radius, per = 2 * L + 2 * Math.PI * R, s0 = (((t * TANKER.speed) % per) + per) % per;
    let x, y, h;
    if (s0 < L) { x = cx - L / 2 + s0; y = cy + R; h = 0; }
    else if (s0 < L + Math.PI * R) { const ph = (s0 - L) / R; x = cx + L / 2 + R * Math.sin(ph); y = cy + R * Math.cos(ph); h = ph; }
    else if (s0 < 2 * L + Math.PI * R) { x = cx + L / 2 - (s0 - L - Math.PI * R); y = cy - R; h = Math.PI; }
    else { const ph = (s0 - 2 * L - Math.PI * R) / R; x = cx - L / 2 - R * Math.sin(ph); y = cy - R * Math.cos(ph); h = Math.PI + ph; }
    return { pos: [x, y, TANKER.altitude], heading: AF.wrapAngle(h), track: fwdOf(h) };
}
/** Seconds left on the tanker's current straight leg at time t (0 in a turn): contact is only cleared on a straight with STRAIGHT_NEEDED s to run. */
export function straightLeft(t) {
    const L = TANKER.straight, R = TANKER.radius, per = 2 * L + 2 * Math.PI * R, s0 = (((t * TANKER.speed) % per) + per) % per;
    if (s0 < L) return (L - s0) / TANKER.speed;
    if (s0 >= L + Math.PI * R && s0 < 2 * L + Math.PI * R) return (2 * L + Math.PI * R - s0) / TANKER.speed;
    return 0;
}
/** Where the basket is at time t, `out` (0..1) of the way reeled out: it trails along the tanker's track, which a point that far back on a straight leg is. */
export function basketAt(t, out = 1, cx, cy) {
    const back = tankerAt(t - (TANKER.trail * out) / TANKER.speed, cx, cy);
    return [back.pos[0], back.pos[1], TANKER.altitude - TANKER.drop * out];
}
const probeOf = (state) => { const a = F.attitude(state), c = Math.cos(a.pitch); return [state.pos[0] + PROBE_LENGTH * c * Math.cos(a.heading), state.pos[1] - PROBE_LENGTH * c * Math.sin(a.heading), state.pos[2] + PROBE_LENGTH * Math.sin(a.pitch)]; };


const fwdOf = (h) => [Math.cos(h), -Math.sin(h)], rightOf = (h) => [-Math.sin(h), -Math.cos(h)];
const bearing = (from, to) => Math.atan2(-(to[1] - from[1]), to[0] - from[0]);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** The village for a seed: { seed, houses: [{ id, x, y, nx, ny, nz, top, hash, placements, chimney: { x, y, top, cell } | null }], chimneys: [house ids] }. x, y is the house's corner (its cell 0,0). */
export function village(seed = 1, { houses = HOUSES } = {}) {
    if (!(Number.isInteger(houses) && houses >= 1 && houses <= 40)) throw new Error(`sleighRun.village: houses must be an integer 1-40 (got ${houses})`);
    const R = rng((seed >>> 0) || 1), out = [];
    for (let tries = 0; out.length < houses && tries < houses * 200; tries++) {
        const nx = 3 + Math.floor(R() * 3), ny = 3 + Math.floor(R() * 2), nz = 2 + Math.floor(R() * 2), hseed = Math.floor(R() * 4294967296) >>> 0;
        const x = R() * (FIELD.length - nx * TILE), y = -FIELD.width / 2 + R() * (FIELD.width - ny * TILE);
        const cx = x + (nx * TILE) / 2, cy = y + (ny * TILE) / 2;
        if (out.some((h) => Math.hypot(h.x + (h.nx * TILE) / 2 - cx, h.y + (h.ny * TILE) / 2 - cy) < MIN_SPACING)) continue;
        const g = buildingGrammar(hseed || 1, { nx, ny, nz, accessories: { roof: ROOF_ACCESSORY_PERCENT } });
        const cap = g.placements.find((p) => p.role === "roofCap" && p.accessory != null);
        const top = nz * TILE;
        out.push({ id: out.length, x, y, nx, ny, nz, top, hash: g.hash, placements: g.placements,
            chimney: cap ? { x: x + (cap.cell[0] + 0.5) * TILE, y: y + (cap.cell[1] + 0.5) * TILE, top: top + CHIMNEY_HEIGHT, cell: cap.cell } : null });
    }
    return { seed, houses: out, chimneys: out.filter((h) => h.chimney).map((h) => h.id) };
}

/** One present's tick: semi-implicit Euler, gravity and quadratic drag on the velocity through the air. Mutates and returns p ({ pos, vel }). */
export function presentStep(p, wind = [0, 0, 0], dt = DT) {
    const rx = p.vel[0] - wind[0], ry = p.vel[1] - wind[1], rz = p.vel[2] - wind[2], s = Math.hypot(rx, ry, rz);
    p.vel[0] -= DRAG_K * s * rx * dt; p.vel[1] -= DRAG_K * s * ry * dt; p.vel[2] += (-G - DRAG_K * s * rz) * dt;
    p.pos[0] += p.vel[0] * dt; p.pos[1] += p.vel[1] * dt; p.pos[2] += p.vel[2] * dt;
    return p;
}

/** Where a present let go at pos with vel crosses height z (interpolated inside the tick): [x, y, t] or null (it never gets that low in 60 s). The same integrator the presents fall by. */
export function predictImpact(pos, vel, z, wind = [0, 0, 0]) {
    const p = { pos: [...pos], vel: [...vel] };
    if (p.pos[2] <= z) return [p.pos[0], p.pos[1], 0];
    for (let i = 1; i <= 3600; i++) {
        const z0 = p.pos[2], x0 = p.pos[0], y0 = p.pos[1];
        presentStep(p, wind);
        if (p.pos[2] <= z) { const f = (z0 - z) / (z0 - p.pos[2]); return [x0 + f * (p.pos[0] - x0), y0 + f * (p.pos[1] - y0), (i - 1 + f) * DT]; }
    }
    return null;
}

/** The pilots the gate can build without a browser: "pd" (the PD autopilot) or a policy module and its weights. */
export const pdPilot = (state, target, wind) => AF.pilot(state, target, wind);

/**
 * A run, steppable: { village, state, presents, deliveries, log, step(), done, summary() }. opts: { houses, spares, pilot (state,target,wind)->controls, wind [wx, wy, 0], seconds, gate (the release
 * gate in m, default RELEASE_GATE), altitude, tanker (default false: the present tanker), sack (presents carried; default chimneys + spares, or TANKER_SACK with the tanker) }.
 */
export function createRun(seed = 1, opts = {}) {
    const { houses = HOUSES, spares = SPARES, pilot = pdPilot, wind = [0, 0, 0], seconds = SECONDS, gate = RELEASE_GATE, altitude = DROP_ALTITUDE, tanker = false, sack = null } = opts;
    if (typeof tanker !== "boolean") throw new Error(`sleighRun.createRun: tanker must be true or false (got ${tanker})`);
    if (sack !== null && !(Number.isInteger(sack) && sack >= 1)) throw new Error(`sleighRun.createRun: sack must be a positive integer (got ${sack})`);
    if (typeof pilot !== "function") throw new Error("sleighRun.createRun: pilot must be a function (state, target, wind) -> controls");
    if (!(Number.isInteger(spares) && spares >= 0)) throw new Error(`sleighRun.createRun: spares must be a non-negative integer (got ${spares})`);
    if (!(gate > 0)) throw new Error(`sleighRun.createRun: gate must be positive (got ${gate})`);
    const V = village(seed, { houses }), model = F.createFlightModel();
    const byId = new Map(V.houses.map((h) => [h.id, h]));
    const start = [-600, 0, altitude];
    const first = V.chimneys.length ? byId.get(V.chimneys.reduce((a, b) => (Math.hypot(byId.get(a).chimney.x - start[0], byId.get(a).chimney.y) <= Math.hypot(byId.get(b).chimney.x - start[0], byId.get(b).chimney.y) ? a : b))) : null;
    const h0 = first ? bearing(start, [first.chimney.x, first.chimney.y]) : 0;
    const run = {
        seed, village: V, wind: [...wind], gate, altitude, seconds,
        state: F.createState({ pos: start, speed: AIRSPEED, heading: h0 }), status: "airborne", t: 0, tick: 0,
        sack: sack ?? (tanker ? TANKER_SACK : V.chimneys.length + spares), presents: [], delivered: new Set(), passes: new Map(), skipped: new Set(), log: [],
        tanker, capacity: 0, basketOut: 0, refuels: 0, contacts: 0, breakaways: 0, refuelLog: [], nav: null, target: { altitude, heading: h0, airspeed: AIRSPEED }, done: false, endReason: null, releases: 0, predicted: null,
    };
    const say = (s) => run.log.push(`${run.t.toFixed(1)} s  ${s}`);
    run.capacity = run.sack;
    say(`the village: ${V.houses.length} houses, ${V.chimneys.length} chimneys; the sack holds ${run.sack} presents`);

    const remaining = () => V.chimneys.filter((id) => !run.delivered.has(id) && !run.skipped.has(id));
    function pickNext() {
        const left = remaining();
        run.target.altitude = run.altitude; run.target.airspeed = AIRSPEED;
        if (left.length && run.sack <= 0 && run.tanker) { run.nav = { phase: "join", since: run.t, joined: run.t }; say(`the sack is empty with ${left.length} chimneys to go: calling the present tanker`); return; }
        if (!left.length || run.sack <= 0) { run.nav = null; return; }
        const p = run.state.pos;
        const id = left.reduce((a, b) => (Math.hypot(byId.get(a).chimney.x - p[0], byId.get(a).chimney.y - p[1]) <= Math.hypot(byId.get(b).chimney.x - p[0], byId.get(b).chimney.y - p[1]) ? a : b));
        const c = byId.get(id).chimney, dir = bearing(p, [c.x, c.y]), dist = Math.hypot(c.x - p[0], c.y - p[1]);
        if (dist >= DIRECT_RUN) { run.nav = { id, phase: "run", line: dir }; say(`running at house ${id}'s chimney, ${dist.toFixed(0)} m out`); }
        else { run.nav = outbound(id, dir); say(`house ${id}'s chimney is ${dist.toFixed(0)} m away: out on a racetrack to set up the run`); }
        run.passes.set(id, (run.passes.get(id) || 0) + 1);
    }
    // THE RACETRACK: out along a leg parallel to the run line, OFFSET m to the side the sleigh is on (about two turn radii at 26 degrees of bank and 45 m/s), until RUN_IN m short of the chimney;
    // then a steady turn toward the line, which a 2-radius offset ends about on it; then the run.
    function outbound(id, line) {
        const c = byId.get(id).chimney, p = run.state.pos, r = rightOf(line), side = (p[0] - c.x) * r[0] + (p[1] - c.y) * r[1] >= 0 ? 1 : -1;
        const pass = run.passes.get(id) || 0;   // each further pass runs in RUN_IN_STEP m longer, so a go-around is not the same run again
        return { id, phase: "outbound", line, side, runIn: RUN_IN + RUN_IN_STEP * Math.max(0, pass - 1) };
    }
    function goAround(why) {
        const id = run.nav.id;
        say(`house ${id}: ${why}; the present stays in the sack`);
        if (run.passes.get(id) >= MAX_PASSES) { run.skipped.add(id); say(`house ${id} skipped after ${MAX_PASSES} passes`); pickNext(); return; }
        run.nav = outbound(id, run.nav.line);
        run.passes.set(id, run.passes.get(id) + 1);
    }
    function land(pr) {   // a falling present: does it cross a chimney top, hit a roof, or the snow?
        const [x, y, z] = pr.pos, [x0, y0, z0] = pr.prev;
        for (const h of V.houses) {
            const c = h.chimney;
            if (c && z0 > c.top && z <= c.top) {
                const f = (z0 - c.top) / (z0 - z), xi = x0 + f * (x - x0), yi = y0 + f * (y - y0);
                if (Math.abs(xi - c.x) <= CHIMNEY_HALF && Math.abs(yi - c.y) <= CHIMNEY_HALF) return { kind: run.delivered.has(h.id) ? "again" : "chimney", house: h.id, at: [xi, yi, c.top] };
            }
            if (z <= h.top && x >= h.x && x <= h.x + h.nx * TILE && y >= h.y && y <= h.y + h.ny * TILE) return { kind: "roof", house: h.id, at: [x, y, h.top] };
        }
        return z <= 0 ? { kind: "snow", house: null, at: [x, y, 0] } : null;
    }

    // THE STATION-KEEPING: the basket's place, a point STANDOFF m (precontact) or 0 m (contact) behind it, aimed at with a carrot along the tanker's track; airspeed from the gap, altitude led.
    function refuel(nav, s) {
        const tk = tankerAt(run.t), f = tk.track, r = rightOf(tk.heading);
        run.basketOut = nav.phase === "join" || nav.phase === "clear" ? Math.min(1, run.basketOut + (nav.phase === "join" ? DT / TANKER.reel : -DT / TANKER.reel)) : run.basketOut;
        if (nav.phase === "clear") run.basketOut = Math.max(0, run.basketOut);
        const B = basketAt(run.t, Math.max(0, run.basketOut)), P = probeOf(s);
        const d = [B[0] - P[0], B[1] - P[1], B[2] - P[2]], ahead = d[0] * f[0] + d[1] * f[1], side = d[0] * r[0] + d[1] * r[1], dist = Math.hypot(...d);
        const vt = [TANKER.speed * f[0], TANKER.speed * f[1]], closure = (s.vel[0] - vt[0]) * f[0] + (s.vel[1] - vt[1]) * f[1];
        nav.dist = dist; nav.ahead = ahead; nav.side = side; nav.up = d[2]; nav.closure = closure;
        if (nav.phase === "clear") {   // drop back and down, then back to the chimneys
            run.target.airspeed = TANKER.speed - 6; run.target.altitude = TANKER.altitude - 30; run.target.heading = tk.heading;
            if (ahead > 150 || run.t - nav.since > 40) { say(`clear of the tanker, ${run.sack} presents aboard`); pickNext(); }
            return;
        }
        if (nav.phase === "docked") return dockedStep(nav, s, tk, f, r, P);
        const standoff = nav.phase === "join" || nav.phase === "precontact" ? STANDOFF : 0, gap = ahead - standoff;
        if (Math.abs(side) < 5 && gap < 60) nav.integral = (nav.integral || 0) + side * DT; else nav.integral = 0;
        const la = clamp(gap, 40, 400);
        const vside = -((s.vel[0] - TANKER.speed * f[0]) * r[0] + (s.vel[1] - TANKER.speed * f[1]) * r[1]);   // how fast the basket moves to the sleigh's right of it
        run.target.heading = AF.wrapAngle(tk.heading + Math.atan2(side + LATERAL_LEAD * vside, la) + clamp(0.004 * (nav.integral || 0), -0.1, 0.1));
        run.target.airspeed = clamp(TANKER.speed + 0.25 * gap, TANKER.speed - 6, nav.phase === "join" ? 52 : TANKER.speed + 4);
        if (nav.phase === "contact") run.target.airspeed = clamp(TANKER.speed + 0.25 * gap + 0.6, TANKER.speed - 3, TANKER.speed + 1.2);
        run.target.altitude = clamp(B[2] + (s.pos[2] - P[2]) + (Math.abs(gap) < 80 ? clamp(1.5 * d[2], -10, 10) : 0), 60, TANKER.altitude + 20);
        if (nav.phase === "join" && Math.abs(gap) < 20 && Math.abs(side) < 10 && Math.abs(d[2]) < 5 && run.basketOut >= 1) { nav.phase = "precontact"; nav.since = run.t; say(`in position behind the basket, ${ahead.toFixed(1)} m back`); }
        else if (nav.phase === "precontact" && straightLeft(run.t) > STRAIGHT_NEEDED && Math.abs(gap) < 3 && Math.abs(side) < 0.6 && Math.abs(d[2]) < 0.6) { nav.phase = "contact"; say("cleared in: closing on the basket"); }
        else if (nav.phase === "contact") {
            if (Math.hypot(side, d[2]) > CONTACT_ABORT && ahead > BASKET_RADIUS) { nav.phase = "precontact"; say(`off the basket's line by ${Math.hypot(side, d[2]).toFixed(2)} m ${ahead.toFixed(1)} m short: backing off`); }
            else if (straightLeft(run.t) <= 0) { nav.phase = "precontact"; say("the tanker is turning: backing off to wait for the straight"); }
            else if (dist <= BASKET_RADIUS) {
                if (closure <= MAX_CLOSURE) { nav.phase = "docked"; nav.since = run.t; nav.loaded = 0; run.contacts++; say(`CONTACT: the probe is in the basket (${dist.toFixed(2)} m off its centre, closing at ${closure.toFixed(2)} m/s)`); }
                else { nav.phase = "precontact"; say(`hit the basket at ${closure.toFixed(1)} m/s (over ${MAX_CLOSURE}): backing off`); }
            } else if (ahead < -1) { nav.phase = "precontact"; say(`missed the basket (${Math.hypot(side, d[2]).toFixed(2)} m off its centre as the probe passed it): backing off`); }
        }
    }

    function dockedStep(nav, s, tk, f, r, P) {
            // the hose holds the basket on the probe while the probe stays within HOSE_SLACK of where the basket would trail
            const free = basketAt(run.t, 1), q = [P[0] - free[0], P[1] - free[1], P[2] - free[2]], push = q[0] * f[0] + q[1] * f[1], off = Math.hypot(q[0] * r[0] + q[1] * r[1], q[2]);
            nav.push = push; nav.off = off;
            run.target.airspeed = clamp(TANKER.speed - 0.8 * (push - PUSH_IN.hold), TANKER.speed - 5, TANKER.speed + 2);
            run.target.altitude = free[2] + (s.pos[2] - P[2]) - 1.5 * q[2];
            run.target.heading = AF.wrapAngle(tk.heading - Math.atan2(q[0] * r[0] + q[1] * r[1], 40));
            if (off > HOSE_SLACK || push > PUSH_IN.max || push < PUSH_IN.min) { run.breakaways++; nav.phase = "precontact"; say(`BROKE AWAY: the probe ${push.toFixed(2)} m in and ${off.toFixed(2)} m off the hose's line, ${nav.loaded} presents across`); return; }
            const due = Math.floor((run.t - nav.since) / REFILL_EACH);
            if (due > nav.loaded && run.sack < run.capacity) { nav.loaded++; run.sack++; }
            if (run.sack >= run.capacity) { run.refuels++; run.refuelLog.push({ called: +nav.joined.toFixed(1), full: +run.t.toFixed(1) }); say(`full: ${run.sack} presents; disconnecting`); nav.phase = "clear"; nav.since = run.t; }
        
    }

    pickNext();
    run.step = function step() {
        if (run.done) return run;
        // the presents in the air
        for (const pr of run.presents) {
            if (pr.landed) continue;
            pr.prev = [...pr.pos]; presentStep(pr, run.wind);
            const l = land(pr);
            if (l) {
                pr.landed = l; pr.pos = [...l.at];
                const c = byId.get(pr.for).chimney, miss = Math.hypot(l.at[0] - c.x, l.at[1] - c.y);
                if (l.kind === "chimney") { run.delivered.add(l.house); say(`DOWN THE CHIMNEY at house ${l.house}${l.house === pr.for ? "" : ` (aimed at ${pr.for})`}, ${miss.toFixed(2)} m from its centre`); }
                else say(`missed house ${pr.for}: ${l.kind === "again" ? `into house ${l.house}'s chimney, already done` : l.kind === "roof" ? `on house ${l.house}'s roof` : "in the snow"}, ${miss.toFixed(1)} m from the chimney`);
            }
        }
        // the sight
        const s = run.state, pos = s.pos, nav = run.nav;
        run.predicted = null;
        const refuelling = nav && ["join", "precontact", "contact", "docked", "clear"].includes(nav.phase);
        if (refuelling) refuel(nav, s);
        else if (nav && !nav.awaiting) {
            const c = byId.get(nav.id).chimney;
            const f = fwdOf(nav.line), r = rightOf(nav.line), dx = pos[0] - c.x, dy = pos[1] - c.y, along = dx * f[0] + dy * f[1], xte = dx * r[0] + dy * r[1];
            const hdg = F.attitude(s).heading;
            if (nav.phase === "outbound") {   // follow the reverse line, offset; the outbound line's own right is -r, so its cross error is -(xte - side*OFFSET)
                const out = AF.wrapAngle(nav.line + Math.PI), e = -(xte - nav.side * OFFSET), want = AF.wrapAngle(out - Math.atan(e / LOOKAHEAD_OUT));
                run.target.heading = Math.abs(AF.wrapAngle(want - hdg)) > 2.6 ? AF.wrapAngle(hdg + nav.side * 1.0) : want;
                if (along < -nav.runIn && Math.abs(AF.wrapAngle(hdg - out)) < 0.35) { nav.phase = "turn"; say(`turning in for the run on house ${nav.id}`); }
            } else if (nav.phase === "turn") {   // turn toward the line: from the +r side, flying the reverse way, the line is on the sleigh's right
                run.target.heading = AF.wrapAngle(hdg + nav.side * 1.0);
                if (Math.abs(AF.wrapAngle(hdg - nav.line)) < 0.6) { nav.phase = "run"; nav.integral = 0; say(`on the run at house ${nav.id}, ${xte.toFixed(0)} m off the line`); }
            } else {
                const I = predictImpact(pos, s.vel, c.top, run.wind), f = fwdOf(nav.line), r = rightOf(nav.line);
                if (I) {
                    const dx = I[0] - c.x, dy = I[1] - c.y, along = dx * f[0] + dy * f[1], cross = dx * r[0] + dy * r[1];
                    run.predicted = { at: I, along, cross };
                    if (Math.abs(cross) < 30) nav.integral = (nav.integral || 0) + cross * DT;
                    run.target.heading = AF.wrapAngle(nav.line - Math.atan(cross / LOOKAHEAD) - clamp(K_NEAR * cross + K_INT * (nav.integral || 0), -NEAR_LIMIT, NEAR_LIMIT));
                    const gs = Math.hypot(s.vel[0], s.vel[1]) * DT;
                    const aimed = Math.abs(AF.wrapAngle(Math.atan2(-s.vel[1], s.vel[0]) - nav.line)) < 0.5;
                    if (aimed && along >= -gs / 2 && along < gs) {
                        if (Math.abs(cross) <= run.gate && run.sack > 0) {
                            run.sack--; run.releases++;
                            run.presents.push({ pos: [...pos], vel: [...s.vel], prev: [...pos], for: nav.id, landed: null, released: run.t, predicted: { along, cross } });
                            say(`present away for house ${nav.id}: predicted ${along.toFixed(2)} m along, ${cross.toFixed(2)} m across`);
                            nav.awaiting = true;
                        } else goAround(`${cross.toFixed(2)} m across the line at the release point (the gate is ${run.gate} m)`);
                    } else if (aimed && along >= gs) goAround("passed the release point");
                }
            }
        }
        if (nav && nav.awaiting) {   // the present is falling: fly on; when it has landed, the next chimney
            const pr = run.presents[run.presents.length - 1];
            if (pr.landed) { nav.awaiting = false; if (run.delivered.has(nav.id)) pickNext(); else goAround("the present missed"); }
        }
        // the pilot, shown a heading at most TURN_STEP from where the nose is (a navigator calls a turn, not a reversal: the trained fruit-fly pilots, shown a 2-3 rad step at 80 m, rolled past 110
        // degrees and flew into the snow. Measured 2026-12-08 over villages 1-3: before this limit the fly trained to FLY crashed in 2 of 3 and delivered 14 of 23, after it 23 of 23; the fly trained to
        // FIGHT crashed in 3 of 3 before and still crashes in 2 of 3 after -- said, not tuned away)
        if (TURN_STEP < Math.PI) { const hd = F.attitude(s).heading; run.target.heading = AF.wrapAngle(hd + clamp(AF.wrapAngle(run.target.heading - hd), -TURN_STEP, TURN_STEP)); }
        const out = F.stepFlight(model, s, pilotFn(s), DT, run.wind);
        run.state = out.state; run.status = out.status; run.t += DT; run.tick++;
        run.basketPos = run.nav?.phase === "docked" ? probeOf(run.state) : run.basketOut > 0 ? basketAt(run.t, run.basketOut) : null;   // docked, the basket rides on the probe
        const falling = run.presents.some((p) => !p.landed);
        if (out.status !== "airborne") { run.done = true; run.endReason = out.status; say(`the sleigh ${out.status}`); }
        else if (!run.nav && !falling) { run.done = true; run.endReason = remaining().length ? "the sack is empty" : "every chimney done or skipped"; say(run.endReason); }
        else if (run.t >= seconds) { run.done = true; run.endReason = "time"; say(`time: ${seconds} s`); }
        return run;
    };
    const pilotFn = (s) => pilot(s, run.target, run.wind);
    run.summary = () => summarize(run);
    return run;
}

/** The numbers a run is summed up in. */
export function summarize(run) {
    const ps = run.presents.filter((p) => p.landed), byKind = (k) => ps.filter((p) => p.landed.kind === k).length;
    const misses = ps.map((p) => { const c = run.village.houses[p.for].chimney; return Math.hypot(p.landed.at[0] - c.x, p.landed.at[1] - c.y); });
    return {
        seed: run.seed, houses: run.village.houses.length, chimneys: run.village.chimneys.length, delivered: run.delivered.size, released: run.releases,
        chimney: byKind("chimney"), roof: byKind("roof"), snow: byKind("snow"), again: byKind("again"), skipped: run.skipped.size, sackLeft: run.sack, refuels: run.refuels, contacts: run.contacts, breakaways: run.breakaways,
        meanMiss: misses.length ? +(misses.reduce((a, b) => a + b, 0) / misses.length).toFixed(3) : null, seconds: +run.t.toFixed(2), end: run.endReason, status: run.status,
    };
}

/** A run to its end: the summary, and the log. */
export function fly(seed = 1, opts = {}) {
    const run = createRun(seed, opts);
    while (!run.done) run.step();
    return { ...run.summary(), log: run.log };
}

export function reportLines() {
    return [`sleighRun: a village of buildingGrammar houses, one present per chimney (a ${2 * CHIMNEY_HALF} m stack top), released by a sight on the tick its prediction reaches the chimney, gate ${RELEASE_GATE} m across`];
}
