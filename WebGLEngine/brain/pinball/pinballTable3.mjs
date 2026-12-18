// WebGLEngine/brain/pinball/pinballTable3.mjs -- the pinball table of round 4 (brain/PINBALL4_WIP.md section 1)
//
// Round 2's table (pinballTable2.mjs, itself round 1's pinballSim.mjs with the shooter lane fixed; both left byte for byte, as their records are bound to
// them) with ONE WALL MORE: the shooter lane's inner wall carried on down from the lane's foot (LANE_X, 1.5) to y -2, below the drain line. Round 3 found a
// ball slipping round the lower end of the inner wall, lodging under the lane's foot, and being relaunched on every substep until the backstop. The space
// under the foot is now closed from the playfield. Nothing else changes.
//
// PinballSim3.substep is PinballSim.substep with this table's walls, then PinballSim2's seconds-of-play rule; it also counts `underFoot`, the substeps the
// ball's centre spends under the lane's foot (x > LANE_X, y < 1.5). `opts.fix: false` plays round 2's walls through this same code (the gate's row that
// only the wall changed).
"use strict";
import { TABLE, TIME_LIMIT, SUB, ACT_EVERY, OBS_DIM, ACT_DIM, LANE_X, W, R, G, WALL_E, BUMPER_E, BUMPER_KICK, POINTS_BUMPER, MAX_SPEED, STILL_LIMIT, STILL_SPEED, FLIP_OMEGA, FLIP_REST, FLIP_UP, HOLD_LIMIT } from "./pinballSim.mjs";
import { PinballSim2, LANE_GRACE } from "./pinballTable2.mjs";

export const FOOT_Y = 1.5, FIX_WALL = Object.freeze([LANE_X, FOOT_Y, LANE_X, -2]);
export const WALLS3 = Object.freeze([...TABLE.walls, FIX_WALL]);
const DT = 1 / SUB;
function closestOnSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return [x1 + t * dx, y1 + t * dy]; }

export class PinballSim3 extends PinballSim2 {
    constructor(opts = {}) { super(opts); this.walls = opts.fix === false ? TABLE.walls : WALLS3; this.underFoot = 0; }
    substep(left, right) {
        let pts = 0;
        [left, right].forEach((press, i) => { const s = this.flip[i];
            if (!press) { s.held = 0; s.locked = false; } else { s.held += DT; if (s.held > HOLD_LIMIT) s.locked = true; }
            const target = press && !s.locked ? FLIP_UP : FLIP_REST, d = target - s.ang, step = FLIP_OMEGA * DT;
            if (Math.abs(d) <= step) { s.omega = d / DT; s.ang = target; } else { s.omega = Math.sign(d) * FLIP_OMEGA; s.ang += s.omega * DT; } });
        this.vy -= G * DT; this.x += this.vx * DT; this.y += this.vy * DT;
        for (const [x1, y1, x2, y2] of this.walls) this.hitStatic(closestOnSeg(this.x, this.y, x1, y1, x2, y2), R, WALL_E);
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
        if (this.x > LANE_X && this.y < FOOT_Y) this.underFoot++;
        // round 2's seconds-of-play rule (PinballSim2.substep after its super call)
        if (!this.inLane()) this.play += DT;
        if (!this.done && (this.play >= this.playLimit - 1e-9 || this.t >= this.playLimit + LANE_GRACE - 1e-9)) { this.done = true; this.end = "time"; }
        return pts;
    }
}

/** Round 2's PinballEnv2 on round 4's table. */
export class PinballEnv3 {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || (TIME_LIMIT + LANE_GRACE) * SUB / ACT_EVERY; this.playLimit = opts.timeLimit ?? TIME_LIMIT; this.obsDim = OBS_DIM; this.actDim = ACT_DIM; this.bumpers = opts.bumpers; this.sim = null; this.seed = 1; this.ret = 0; }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0]; }
    step(a) {
        if (!this.sim) this.sim = new PinballSim3({ seed: this.seed, strength: (Math.max(-1, Math.min(1, a[2] ?? 0)) + 1) / 2, bumpers: this.bumpers, timeLimit: this.playLimit });
        const s = this.sim, p0 = s.play, p = s.tick(a[0] > 0, a[1] > 0), reward = (s.play - p0) + p / 500;
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}

/** Plays one ball on round 4's table with a controller (obs, sim) -> [left, right]; returns { seconds (of play), points, end, launches, underFoot }. */
export function playBall3(seed, strength, control, opts = {}) {
    const s = new PinballSim3({ seed, strength, bumpers: opts.bumpers, timeLimit: opts.timeLimit, fix: opts.fix });
    while (!s.done) { const [l, r] = control(s.observe(), s); s.tick(l, r); }
    return { seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches, underFoot: s.underFoot };
}
