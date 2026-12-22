// WebGLEngine/brain/pinball/pinballSim.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// AN ORIGINAL PINBALL TABLE, STEPPED HEADLESS, FOR A SWEK BRAIN TO PLAY (brain/PINBALL_WIP.md, the backlog row swek-brains-play-pinball, stage 1).
// It is not a recreation of any real machine or any Visual Pinball table: a flat tilted table seen from above, two flippers, a shooter
// lane with a plunger, a curved guide at each top corner, three round bumpers and a drain. Plain ES module, no Node imports: the page
// (pinball-brain.html) and the trainer use the same file.
//
//   * table units: the ball's radius is 0.5; the table is 20 wide (x) and 40 tall (y, up the table); the slope pulls 25 units/s^2 down y;
//   * fixed step: 480 substeps a second; a brain or a player acts every 8 substeps (a sixtieth of a second);
//   * the ball is a circle against segments (walls, restitution WALL_E) and capsules (flippers, which turn about their pivots at
//     FLIP_OMEGA between a rest and an up angle, and hand the ball their surface's speed at the contact, restitution FLIP_E);
//   * a bumper is a circle that kicks the ball away at BUMPER_KICK (with `bumpers: false` it is a plain wall: the gate's energy row);
//   * the ball's speed is capped at MAX_SPEED, so no substep moves it more than a quarter of its radius (the gate's tunnelling row);
//   * THE COIL TIMEOUT, this table's own rule: a flipper held up for HOLD_LIMIT seconds drops, and lifts again only after it has been
//     released. Without it a ball cradled on a raised flipper stays alive forever and "time alive" measures nothing;
//   * one ball is one episode: it starts in the shooter lane, is launched at the strength the player sets at the start (with a seeded
//     jitter), and ends when it drains, when it has lain still for STILL_LIMIT seconds outside the lane, or alive at the time limit.
//     A ball that falls back to the foot of the shooter lane is launched again at the same strength.
//   * scored: seconds alive and points (POINTS_BUMPER a bumper hit).
"use strict";

export const R = 0.5, W = 20, H = 40, G = 25, SUB = 480, ACT_EVERY = 8, DT = 1 / SUB;
export const WALL_E = 0.6, FLIP_E = 0.5, BUMPER_E = 0.6, BUMPER_KICK = 20, MAX_SPEED = 60;
export const FLIP_LEN = 3.2, FLIP_R = 0.35, FLIP_OMEGA = 16, FLIP_REST = -30 * Math.PI / 180, FLIP_UP = 25 * Math.PI / 180, HOLD_LIMIT = 1.5;
export const LANE_X = 18.6, LAUNCH_MIN = 42, LAUNCH_SPAN = 16, LAUNCH_JITTER = 1.5, STILL_LIMIT = 5, STILL_SPEED = 0.5;
export const POINTS_BUMPER = 100, TIME_LIMIT = 60, OBS_DIM = 6, ACT_DIM = 3;

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const arc = (cx, cy, r, a0, a1, n) => { const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return pts; };
const chain = (pts) => pts.slice(1).map((p, i) => [pts[i][0], pts[i][1], p[0], p[1]]);

/** The table: wall segments [x1, y1, x2, y2], flipper pivots, bumpers { x, y, r }. Frozen; the same for every ball. */
export const TABLE = Object.freeze({
    walls: Object.freeze([
        [0, 0, 0, 34.5], [W, 0, W, 34.5], [4.5, H - 1, 15.5, H - 1],                             // the sides and the top (at 39, where the corner guides end)
        ...chain(arc(15.5, 34.5, 4.5, 0, Math.PI / 2, 8)),                                         // the top-right guide, out of the shooter lane
        ...chain(arc(4.5, 34.5, 4.5, Math.PI / 2, Math.PI, 8)),                                    // the top-left corner
        [LANE_X, 1.5, LANE_X, 33], [LANE_X, 1.5, W, 1.5],                                          // the shooter lane's inner wall and its foot
        [0, 8.5, 4.6, 4.6], [LANE_X, 8.5, 14.0, 4.6],                                              // the inlanes down to the flippers
    ].map((s) => Object.freeze(s))),
    flippers: Object.freeze([Object.freeze({ side: "left", x: 4.9, y: 4.2, dir: 1 }), Object.freeze({ side: "right", x: 13.7, y: 4.2, dir: -1 })]),
    bumpers: Object.freeze([Object.freeze({ x: 6, y: 26, r: 1.2 }), Object.freeze({ x: 13, y: 26, r: 1.2 }), Object.freeze({ x: 9.5, y: 31, r: 1.2 })]),
});

/** A flipper's tip for its angle a (0 = rest, 1 = up as a fraction is the observation; here a is the angle in radians). */
export function flipperTip(f, ang) { return [f.x + f.dir * FLIP_LEN * Math.cos(ang), f.y + FLIP_LEN * Math.sin(ang)]; }

function closestOnSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return [x1 + t * dx, y1 + t * dy]; }

export class PinballSim {
    /** opts: { seed, strength (0..1, the plunger), bumpers (default true), timeLimit (s) }. */
    constructor(opts = {}) {
        this.bumpersOn = opts.bumpers !== false; this.timeLimit = opts.timeLimit ?? TIME_LIMIT;
        this.rng = mulberry32((opts.seed ?? 1) >>> 0);
        this.jitter = (this.rng() * 2 - 1) * LAUNCH_JITTER;          // the seed's one draw for the plunger
        this.strength = Math.min(1, Math.max(0, opts.strength ?? 0.5));
        this.x = (LANE_X + W) / 2; this.y = 1.5 + R + 0.01; this.vx = 0; this.vy = 0;
        this.flip = TABLE.flippers.map(() => ({ ang: FLIP_REST, omega: 0, held: 0, locked: false }));
        this.t = 0; this.points = 0; this.bumperHits = 0; this.launches = 0; this.still = 0; this.done = false; this.end = null;
        this.launch();
    }
    launch() { this.vy = LAUNCH_MIN + LAUNCH_SPAN * this.strength + this.jitter; this.vx = 0; this.launches++; }
    inLane() { return this.x > LANE_X; }
    /** The six numbers a brain sees: the ball's position and velocity, scaled, and both flippers' angles, 0 at rest and 1 up. */
    observe() { const a = (f) => (f.ang - FLIP_REST) / (FLIP_UP - FLIP_REST); return [this.x / 10 - 1, this.y / 20 - 1, this.vx / 40, this.vy / 40, a(this.flip[0]), a(this.flip[1])]; }
    energy() { return 0.5 * (this.vx * this.vx + this.vy * this.vy) + G * this.y; }
    /** One substep with the flippers' buttons as given. Returns the points scored in it. */
    substep(left, right) {
        let pts = 0;
        [left, right].forEach((press, i) => { const s = this.flip[i];
            if (!press) { s.held = 0; s.locked = false; } else { s.held += DT; if (s.held > HOLD_LIMIT) s.locked = true; }
            const target = press && !s.locked ? FLIP_UP : FLIP_REST, d = target - s.ang, step = FLIP_OMEGA * DT;
            if (Math.abs(d) <= step) { s.omega = d / DT; s.ang = target; } else { s.omega = Math.sign(d) * FLIP_OMEGA; s.ang += s.omega * DT; } });
        this.vy -= G * DT; this.x += this.vx * DT; this.y += this.vy * DT;
        for (const [x1, y1, x2, y2] of TABLE.walls) this.hitStatic(closestOnSeg(this.x, this.y, x1, y1, x2, y2), R, WALL_E);
        for (const b of TABLE.bumpers) { const dx = this.x - b.x, dy = this.y - b.y, d = Math.hypot(dx, dy);
            if (d < b.r + R && d > 0) { const nx = dx / d, ny = dy / d; this.x = b.x + nx * (b.r + R); this.y = b.y + ny * (b.r + R); const vn = this.vx * nx + this.vy * ny;
                if (this.bumpersOn) { const out = Math.max(BUMPER_KICK, -vn * BUMPER_E); this.vx += (out - vn) * nx; this.vy += (out - vn) * ny; pts += POINTS_BUMPER; this.bumperHits++; }
                else if (vn < 0) { this.vx -= (1 + BUMPER_E) * vn * nx; this.vy -= (1 + BUMPER_E) * vn * ny; } } }
        TABLE.flippers.forEach((f, i) => this.hitFlipper(f, this.flip[i]));
        const sp = Math.hypot(this.vx, this.vy); if (sp > MAX_SPEED) { this.vx *= MAX_SPEED / sp; this.vy *= MAX_SPEED / sp; }
        if (this.inLane() && this.y < 1.5 + R + 0.2 && this.vy <= 0 && this.t > 0.05) this.launch();
        this.t += DT; this.points += pts;
        if (!this.inLane() && Math.hypot(this.vx, this.vy) < STILL_SPEED) this.still += DT; else this.still = 0;
        if (this.y < -R) { this.done = true; this.end = "drain"; }
        else if (this.still >= STILL_LIMIT) { this.done = true; this.end = "still"; }
        else if (this.t >= this.timeLimit - 1e-9) { this.done = true; this.end = "time"; }
        return pts;
    }
    hitStatic([cx, cy], rad, e) {
        const dx = this.x - cx, dy = this.y - cy, d = Math.hypot(dx, dy);
        if (d >= rad || d === 0) return;
        const nx = dx / d, ny = dy / d; this.x = cx + nx * rad; this.y = cy + ny * rad;
        const vn = this.vx * nx + this.vy * ny; if (vn < 0) { this.vx -= (1 + e) * vn * nx; this.vy -= (1 + e) * vn * ny; }
    }
    hitFlipper(f, s) {
        const [tx, ty] = flipperTip(f, s.ang), [cx, cy] = closestOnSeg(this.x, this.y, f.x, f.y, tx, ty), dx = this.x - cx, dy = this.y - cy, d = Math.hypot(dx, dy), rad = R + FLIP_R;
        if (d >= rad || d === 0) return;
        const nx = dx / d, ny = dy / d; this.x = cx + nx * rad; this.y = cy + ny * rad;
        const w = s.omega * f.dir, svx = -w * (cy - f.y), svy = w * (cx - f.x);   // the surface's speed at the contact: w x (contact - pivot), w the turn in table axes (the right flipper's angle runs clockwise)
        const rvx = this.vx - svx, rvy = this.vy - svy, vn = rvx * nx + rvy * ny;
        if (vn < 0) { this.vx = svx + rvx - (1 + FLIP_E) * vn * nx; this.vy = svy + rvy - (1 + FLIP_E) * vn * ny; }
    }
    /** A sixtieth of a second with the buttons as given; returns the points scored in it. */
    tick(left, right) { let p = 0; for (let k = 0; k < ACT_EVERY && !this.done; k++) p += this.substep(left, right); return p; }
}

/** The environment trainDockES (brain/rl/dockPolicy.js) takes: reset(seed) -> obs, step(action) -> { obs, reward, done, info }.
 *  The reward of a tick is the seconds in it plus its points / 500; info.dist is minus the ball's return so far, so the trainer's battery
 *  score (dockRate * 1000 - avgDist - crashes * 200, with no docks and no crashes) is the battery's mean return. The plunger's strength is
 *  the third action number of the first step, mapped from [-1, 1] to [0, 1]; the sim is built then, so reset() returns the ball at rest. */
export class PinballEnv {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || TIME_LIMIT * SUB / ACT_EVERY; this.obsDim = OBS_DIM; this.actDim = ACT_DIM; this.bumpers = opts.bumpers; this.sim = null; this.seed = 1; this.ret = 0; }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0]; }
    step(a) {
        if (!this.sim) this.sim = new PinballSim({ seed: this.seed, strength: (Math.max(-1, Math.min(1, a[2] ?? 0)) + 1) / 2, bumpers: this.bumpers, timeLimit: this.maxSteps * ACT_EVERY / SUB });
        const s = this.sim, t0 = s.t, p = s.tick(a[0] > 0, a[1] > 0), reward = (s.t - t0) + p / 500;
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.t, points: s.points, end: s.end } };
    }
}

/** Plays one ball with a controller (obs, sim) -> [left, right] and a plunger strength; returns { seconds, points, end, launches }. */
export function playBall(seed, strength, control, opts = {}) {
    const s = new PinballSim({ seed, strength, bumpers: opts.bumpers, timeLimit: opts.timeLimit });
    while (!s.done) { const [l, r] = control(s.observe(), s); s.tick(l, r); }
    return { seconds: Number(s.t.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}
