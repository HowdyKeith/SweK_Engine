// WebGLEngine/brain/pinball/pinballVariantX.mjs -- the VPX-shaped tables of round V (brain/VPX_LOOP_V_WIP.md section 1, registered at 9e9425ea9 before this code)
//
// Round 6's variant rule (pinballVariant.mjs, imported and not edited) with what round V's section 1 changes, and nothing else:
//   * TALLER: every wall point at y 30 or above moves up by 15, so the playfield runs to y 55 (VPX's table, through round Q's map, runs to y 54.2);
//   * gravity drawn from 32 to 40 per table; bumpers placed in y 14 to 46;
//   * the launch and the speed cap scaled by 1.4: launch 58.8 + 22.4 x plunger, its jitter 1.4 times the seed's one draw (so 2.1 at most), cap 84;
//   * its own tables: variant k drawn from mulberry32(7000 + k), in round 6's order (the slope, the flipper gap, the bumper count, then each bumper).
// The flippers, their speed, the restitutions, the coil timeout, the shooter lane's rules (round 2's: a ball back down the lane relaunched at full
// strength, seconds of play counted off the lane), the still rule and the brain's six inputs (and their scaling) are round 6's. PURE: no Node built-in.
// The tables are original tables of this simulation, not copies of any real machine.
"use strict";
import { SUB, R, WALL_E, BUMPER_E, BUMPER_KICK, POINTS_BUMPER, STILL_LIMIT, STILL_SPEED, FLIP_OMEGA, FLIP_REST, FLIP_UP, HOLD_LIMIT, LAUNCH_MIN, LAUNCH_SPAN, MAX_SPEED } from "./pinballSim.mjs";
import { LANE_GRACE } from "./pinballTable2.mjs";
import { WALLS3 } from "./pinballTable3.mjs";
import { PinballSimV, GAP_RANGE, COUNT_RANGE, BUMPER_R, BUMPER_X, BUMPER_GAP, MAX_TRIES, LEFT_INLANE, RIGHT_INLANE, HOME } from "./pinballVariant.mjs";

const DT = 1 / SUB;
export const VARIANT_SEED_X = 7000, G_RANGE_X = Object.freeze([32, 40]), BUMPER_Y_X = Object.freeze([14, 46]);
export const RAISE = Object.freeze({ fromY: 30, by: 15 }), H_X = 55, SCALE_X = 1.4;
export const LAUNCH_MIN_X = LAUNCH_MIN * SCALE_X, LAUNCH_SPAN_X = LAUNCH_SPAN * SCALE_X, MAX_SPEED_X = MAX_SPEED * SCALE_X;

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const lift = (y) => (y >= RAISE.fromY ? y + RAISE.by : y);
/** Round 6's walls (round 4's, with round 4's fix) with every point at y 30 or above moved up by 15. */
export const WALLS_X = Object.freeze(WALLS3.map(([x1, y1, x2, y2]) => Object.freeze([x1, lift(y1), x2, lift(y2)])));
const freeze = (t) => Object.freeze({ k: t.k, g: t.g, gap: t.gap, walls: Object.freeze(t.walls.map((w) => Object.freeze([...w]))), flippers: Object.freeze(t.flippers.map((f) => Object.freeze({ ...f }))), bumpers: Object.freeze(t.bumpers.map((b) => Object.freeze({ ...b }))) });

/** VX table k (an integer >= 1), drawn once from mulberry32(7000 + k) in round 6's order. */
export function makeVariantX(k) {
    if (!Number.isInteger(k) || k < 1) throw new Error(`pinballVariantX.makeVariantX: k is an integer >= 1 (got ${k})`);
    const rng = mulberry32(VARIANT_SEED_X + k), u = (lo, hi) => lo + (hi - lo) * rng();
    const g = u(...G_RANGE_X), d = u(...GAP_RANGE), count = COUNT_RANGE[0] + Math.floor(rng() * (COUNT_RANGE[1] - COUNT_RANGE[0] + 1));
    const bumpers = [];
    for (let tries = 0; bumpers.length < count; tries++) {
        if (tries >= MAX_TRIES) throw new Error(`pinballVariantX.makeVariantX: table ${k} placed ${bumpers.length} of ${count} bumpers in ${MAX_TRIES} tries`);
        const r = u(...BUMPER_R), x = u(BUMPER_X[0] + r, BUMPER_X[1] - r), y = u(BUMPER_Y_X[0] + r, BUMPER_Y_X[1] - r);
        if (bumpers.every((b) => Math.hypot(b.x - x, b.y - y) >= b.r + r + BUMPER_GAP)) bumpers.push({ x, y, r });
    }
    const walls = WALLS_X.map((w) => same(w, LEFT_INLANE) ? [0, 8.5, 4.6 - d, 4.6] : same(w, RIGHT_INLANE) ? [RIGHT_INLANE[0], 8.5, 14.0 + d, 4.6] : [...w]);
    const flippers = HOME.flippers.map((f) => ({ ...f, x: f.side === "left" ? f.x - d : f.x + d }));
    return freeze({ k, g, gap: d, walls, flippers, bumpers });
}

function closestOnSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return [x1 + t * dx, y1 + t * dy]; }

/** Round 6's PinballSimV on a VX table, with the launch and the speed cap scaled by 1.4. Its substep is PinballSimV's with MAX_SPEED_X for the cap. */
export class PinballSimX extends PinballSimV {
    /** The first launch at the player's strength, every later one at full strength (round 2's rule), at 1.4 times round 1's speeds and jitter. */
    launch() { const s = this.launches === 0 ? this.strength : 1; this.vy = LAUNCH_MIN_X + LAUNCH_SPAN_X * s + SCALE_X * this.jitter; this.vx = 0; this.launches++; }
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
        const sp = Math.hypot(this.vx, this.vy); if (sp > MAX_SPEED_X) { this.vx *= MAX_SPEED_X / sp; this.vy *= MAX_SPEED_X / sp; }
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
