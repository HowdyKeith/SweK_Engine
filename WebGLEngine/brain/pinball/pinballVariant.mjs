// WebGLEngine/brain/pinball/pinballVariant.mjs -- the variant tables of pinball round 6 (brain/PINBALL6_WIP.md section 1)
//
// PinballSimV is round 4's PinballSim3 with the table and the slope as arguments: its substep is PinballSim3.substep with `this.table.walls`,
// `this.table.bumpers`, `this.table.flippers` and `this.table.g` in place of round 4's constants (the shooter lane, the plunger, the coil
// timeout and round 2's seconds-of-play rule are unchanged). HOME is round 4's table as such a spec, and the gate checks that PinballSimV on
// HOME plays every ball as PinballSim3 does, to the bit. makeVariant(k) draws variant k from mulberry32(6000 + k) by the registered rule:
// the slope, then the flipper gap, then the bumpers. The tables are original tables of this simulation, not copies of any real machine.
"use strict";
import { TABLE, SUB, ACT_EVERY, LANE_X, W, R, WALL_E, BUMPER_E, BUMPER_KICK, POINTS_BUMPER, MAX_SPEED, STILL_LIMIT, STILL_SPEED, FLIP_OMEGA, FLIP_REST, FLIP_UP, HOLD_LIMIT, FLIP_LEN, TIME_LIMIT } from "./pinballSim.mjs";
import { PinballSim2, LANE_GRACE } from "./pinballTable2.mjs";
import { WALLS3 } from "./pinballTable3.mjs";
import { REACH_MARGIN, REACH_ABOVE, FALLING } from "./pinballPlayers.mjs";

const DT = 1 / SUB;
export const VARIANT_SEED = 6000, G_RANGE = Object.freeze([20, 32]), GAP_RANGE = Object.freeze([-0.4, 0.4]), COUNT_RANGE = Object.freeze([2, 5]), BUMPER_R = Object.freeze([0.9, 1.5]);
export const BUMPER_X = Object.freeze([2.5, 16.5]), BUMPER_Y = Object.freeze([14, 31]), BUMPER_GAP = 1.5, MAX_TRIES = 1000;
export const LEFT_INLANE = Object.freeze([0, 8.5, 4.6, 4.6]), RIGHT_INLANE = Object.freeze([LANE_X, 8.5, 14.0, 4.6]);

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const freeze = (t) => Object.freeze({ k: t.k, g: t.g, gap: t.gap, walls: Object.freeze(t.walls.map((w) => Object.freeze([...w]))), flippers: Object.freeze(t.flippers.map((f) => Object.freeze({ ...f }))), bumpers: Object.freeze(t.bumpers.map((b) => Object.freeze({ ...b }))) });

/** Round 4's table as a spec. */
export const HOME = freeze({ k: 0, g: 25, gap: 0, walls: WALLS3, flippers: TABLE.flippers, bumpers: TABLE.bumpers });

/** Variant k (an integer >= 1), drawn once from mulberry32(6000 + k): the slope, the flipper gap, the bumper count, then each bumper's radius,
 *  x and y, drawn again until every two leave BUMPER_GAP between them. Throws if MAX_TRIES draws do not place them. */
export function makeVariant(k) {
    if (!Number.isInteger(k) || k < 1) throw new Error(`pinballVariant.makeVariant: k is an integer >= 1 (got ${k})`);
    const rng = mulberry32(VARIANT_SEED + k), u = (lo, hi) => lo + (hi - lo) * rng();
    const g = u(...G_RANGE), d = u(...GAP_RANGE), count = COUNT_RANGE[0] + Math.floor(rng() * (COUNT_RANGE[1] - COUNT_RANGE[0] + 1));
    const bumpers = [];
    for (let tries = 0; bumpers.length < count; tries++) {
        if (tries >= MAX_TRIES) throw new Error(`pinballVariant.makeVariant: variant ${k} placed ${bumpers.length} of ${count} bumpers in ${MAX_TRIES} tries`);
        const r = u(...BUMPER_R), x = u(BUMPER_X[0] + r, BUMPER_X[1] - r), y = u(BUMPER_Y[0] + r, BUMPER_Y[1] - r);
        if (bumpers.every((b) => Math.hypot(b.x - x, b.y - y) >= b.r + r + BUMPER_GAP)) bumpers.push({ x, y, r });
    }
    const walls = WALLS3.map((w) => same(w, LEFT_INLANE) ? [0, 8.5, 4.6 - d, 4.6] : same(w, RIGHT_INLANE) ? [LANE_X, 8.5, 14.0 + d, 4.6] : [...w]);
    const flippers = TABLE.flippers.map((f) => ({ ...f, x: f.side === "left" ? f.x - d : f.x + d }));
    return freeze({ k, g, gap: d, walls, flippers, bumpers });
}

/** A flipper's tip at angle ang. */
const tipOf = (f, ang) => [f.x + f.dir * FLIP_LEN * Math.cos(ang), f.y + FLIP_LEN * Math.sin(ang)];
function closestOnSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return [x1 + t * dx, y1 + t * dy]; }

export class PinballSimV extends PinballSim2 {
    /** opts as PinballSim2's, plus `table` (a spec from HOME or makeVariant). */
    constructor(opts = {}) { super(opts); if (!opts.table || !Array.isArray(opts.table.walls) || !Number.isFinite(opts.table.g)) throw new Error("pinballVariant.PinballSimV: a table spec is required"); this.table = opts.table; }
    substep(left, right) {
        let pts = 0; const T = this.table;
        [left, right].forEach((press, i) => { const s = this.flip[i];
            if (!press) { s.held = 0; s.locked = false; } else { s.held += DT; if (s.held > HOLD_LIMIT) s.locked = true; }
            const target = press && !s.locked ? FLIP_UP : FLIP_REST, d = target - s.ang, step = FLIP_OMEGA * DT;
            if (Math.abs(d) <= step) { s.omega = d / DT; s.ang = target; } else { s.omega = Math.sign(d) * FLIP_OMEGA; s.ang += s.omega * DT; } });
        this.vy -= T.g * DT; this.x += this.vx * DT; this.y += this.vy * DT;
        for (const [x1, y1, x2, y2] of T.walls) this.hitStatic(closestOnSeg(this.x, this.y, x1, y1, x2, y2), R, WALL_E);
        for (const b of T.bumpers) { const dx = this.x - b.x, dy = this.y - b.y, d = Math.hypot(dx, dy);
            if (d < b.r + R && d > 0) { const nx = dx / d, ny = dy / d; this.x = b.x + nx * (b.r + R); this.y = b.y + ny * (b.r + R); const vn = this.vx * nx + this.vy * ny;
                if (this.bumpersOn) { const out = Math.max(BUMPER_KICK, -vn * BUMPER_E); this.vx += (out - vn) * nx; this.vy += (out - vn) * ny; pts += POINTS_BUMPER; this.bumperHits++; }
                else if (vn < 0) { this.vx -= (1 + BUMPER_E) * vn * nx; this.vy -= (1 + BUMPER_E) * vn * ny; } } }
        T.flippers.forEach((f, i) => this.hitFlipper(f, this.flip[i]));
        const sp = Math.hypot(this.vx, this.vy); if (sp > MAX_SPEED) { this.vx *= MAX_SPEED / sp; this.vy *= MAX_SPEED / sp; }
        if (this.inLane() && this.y < 1.5 + R + 0.2 && this.vy <= 0 && this.t > 0.05) this.launch();
        this.t += DT; this.points += pts;
        if (!this.inLane() && Math.hypot(this.vx, this.vy) < STILL_SPEED) this.still += DT; else this.still = 0;
        if (this.y < -R) { this.done = true; this.end = "drain"; }
        else if (this.still >= STILL_LIMIT) { this.done = true; this.end = "still"; }
        else if (this.t >= this.timeLimit - 1e-9) { this.done = true; this.end = "time"; }
        if (!this.inLane()) this.play += DT;
        if (!this.done && (this.play >= this.playLimit - 1e-9 || this.t >= this.playLimit + LANE_GRACE - 1e-9)) { this.done = true; this.end = "time"; }
        return pts;
    }
}

/** SCRIPTED told a table's own flipper pivots (round 1's rule, pinballPlayers.scripted, with the table's flippers for round 4's). */
export const scriptedOn = (table) => (obs, s) => table.flippers.map((f) => Math.hypot(s.x - f.x, s.y - f.y) < FLIP_LEN + R + REACH_MARGIN && s.y < f.y + REACH_ABOVE && s.vy < FALLING);

/** One ball on a table with a controller (obs, sim) -> [left, right]; returns { seconds (of play), points, end, launches }. */
export function playBallV(table, seed, strength, control, opts = {}) {
    const s = new PinballSimV({ table, seed, strength, timeLimit: opts.timeLimit ?? TIME_LIMIT });
    while (!s.done) { const [l, r] = control(s.observe(), s); s.tick(l, r); }
    return { seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}

/** A brain's ball on a table exactly as round 5's PinballEnv5 plays it: the first observation the lane's resting one, the sim built at the
 *  first step, then one tick a step for at most maxSteps steps. act(obs) -> the network's outputs. */
export function brainBallV(table, seed, strength, act, maxSteps = (TIME_LIMIT + LANE_GRACE) * SUB / ACT_EVERY) {
    let obs = [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0], s = null;
    for (let t = 0; t < maxSteps; t++) {
        if (!s) s = new PinballSimV({ table, seed, strength, timeLimit: TIME_LIMIT });
        const a = act(obs); s.tick(a[0] > 0, a[1] > 0); obs = s.observe(); if (s.done) break;
    }
    return { seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}

export const tipOfFlipper = tipOf;
