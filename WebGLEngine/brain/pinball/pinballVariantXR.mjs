// WebGLEngine/brain/pinball/pinballVariantXR.mjs -- the simulator of round X, VXR (brain/VPX_LOOP_X_WIP.md section 1, registered at 505995052 before this code)
//
// Round V's VX (pinballVariantX.mjs, imported and not edited: its tables makeVariantX(k), its walls, its launch) with THREE changes and no others:
//   * the flipper turns at 24 rad/s (16 in VX);
//   * the speed cap is 120 (84 in VX);
//   * THE CATCH: a ball outside the lane is caught when its centre is above a flipper's pivot and within R + FLIP_R + 0.02 of it, the nearest point of that flipper is its pivot, its
//     speed is under 9 units/s, and that flipper has not been at 0.9 of its rise or more within the last 0.5 s. A caught ball is over at once (end "rest"); .caught says which base (0 left,
//     1 right). On VPX every ball seen at rest on a flipper's round base stayed until we freed it (Round W: 25 of 25).
// The catch is looked at after each flipper's contact is settled, on the ball's speed as it leaves that contact. The substep in which it is caught still counts as play (1/480 s).
// `opts.as` is for the gate alone: { omega, cap, catch } puts VX's own numbers back, and the play must then be PinballSimX's to the bit.
// PURE: no Node built-in. The tables are original tables of this simulation, not copies of any real machine.
"use strict";
import { SUB, R, WALL_E, BUMPER_E, BUMPER_KICK, POINTS_BUMPER, STILL_LIMIT, STILL_SPEED, FLIP_REST, FLIP_UP, FLIP_R, HOLD_LIMIT, flipperTip } from "./pinballSim.mjs";
import { LANE_GRACE } from "./pinballTable2.mjs";
import { PinballSimX } from "./pinballVariantX.mjs";

const DT = 1 / SUB;
export const FLIP_OMEGA_XR = 24, MAX_SPEED_XR = 120;
export const CATCH = Object.freeze({ reach: R + FLIP_R + 0.02, speed: 9, upFrac: 0.9, quietS: 0.5 });

function closestOnSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return [x1 + t * dx, y1 + t * dy]; }
/** A flipper's raised fraction, 0 at rest and 1 up. */
const raised = (s) => (s.ang - FLIP_REST) / (FLIP_UP - FLIP_REST);

/** Is this ball caught on flipper f (its state s), last fully up quiet seconds ago? The register's conditions, one by one. */
export function caughtOn(ball, f, s, quiet) {
    if (!(ball.y > f.y) || Math.hypot(ball.x - f.x, ball.y - f.y) > CATCH.reach) return false;
    const [tx, ty] = flipperTip(f, s.ang), [cx, cy] = closestOnSeg(ball.x, ball.y, f.x, f.y, tx, ty);
    if (cx !== f.x || cy !== f.y) return false;
    return Math.hypot(ball.vx, ball.vy) < CATCH.speed && quiet >= CATCH.quietS;
}

/** Round V's PinballSimX with the three changes. Its substep is PinballSimX's but for the lines marked XR. */
export class PinballSimXR extends PinballSimX {
    constructor(opts = {}) {
        super(opts);
        this.omegaXR = opts.as?.omega ?? FLIP_OMEGA_XR; this.capXR = opts.as?.cap ?? MAX_SPEED_XR; this.catching = opts.as?.catch ?? true;
        this.caught = null; this.upAt = [-Infinity, -Infinity];
    }
    substep(left, right) {
        let pts = 0; const T = this.table;
        [left, right].forEach((press, i) => { const s = this.flip[i];
            if (!press) { s.held = 0; s.locked = false; } else { s.held += DT; if (s.held > HOLD_LIMIT) s.locked = true; }
            const target = press && !s.locked ? FLIP_UP : FLIP_REST, d = target - s.ang, step = this.omegaXR * DT;   // XR
            if (Math.abs(d) <= step) { s.omega = d / DT; s.ang = target; } else { s.omega = Math.sign(d) * this.omegaXR; s.ang += s.omega * DT; }   // XR
            if (raised(s) >= CATCH.upFrac) this.upAt[i] = this.t; });   // XR
        this.vy -= T.g * DT; this.x += this.vx * DT; this.y += this.vy * DT;
        for (const [x1, y1, x2, y2] of T.walls) this.hitStatic(closestOnSeg(this.x, this.y, x1, y1, x2, y2), R, WALL_E);
        for (const b of T.bumpers) { const dx = this.x - b.x, dy = this.y - b.y, d = Math.hypot(dx, dy);
            if (d < b.r + R && d > 0) { const nx = dx / d, ny = dy / d; this.x = b.x + nx * (b.r + R); this.y = b.y + ny * (b.r + R); const vn = this.vx * nx + this.vy * ny;
                if (this.bumpersOn) { const out = Math.max(BUMPER_KICK, -vn * BUMPER_E); this.vx += (out - vn) * nx; this.vy += (out - vn) * ny; pts += POINTS_BUMPER; this.bumperHits++; }
                else if (vn < 0) { this.vx -= (1 + BUMPER_E) * vn * nx; this.vy -= (1 + BUMPER_E) * vn * ny; } } }
        T.flippers.forEach((f, i) => { this.hitFlipper(f, this.flip[i]);
            if (this.catching && this.caught === null && !this.inLane() && caughtOn(this, f, this.flip[i], this.t - this.upAt[i])) this.caught = i; });   // XR
        const sp = Math.hypot(this.vx, this.vy); if (sp > this.capXR) { this.vx *= this.capXR / sp; this.vy *= this.capXR / sp; }   // XR
        if (this.inLane() && this.y < 1.5 + R + 0.2 && this.vy <= 0 && this.t > 0.05) this.launch();
        this.t += DT; this.points += pts;
        if (!this.inLane() && Math.hypot(this.vx, this.vy) < STILL_SPEED) this.still += DT; else this.still = 0;
        if (this.caught !== null) { this.done = true; this.end = "rest"; }   // XR
        else if (this.y < -R) { this.done = true; this.end = "drain"; }
        else if (this.still >= STILL_LIMIT) { this.done = true; this.end = "still"; }
        else if (this.t >= this.timeLimit - 1e-9) { this.done = true; this.end = "time"; }
        if (!this.inLane()) this.play += DT;
        if (!this.done && (this.play >= this.playLimit - 1e-9 || this.t >= this.playLimit + LANE_GRACE - 1e-9)) { this.done = true; this.end = "time"; }
        return pts;
    }
}
