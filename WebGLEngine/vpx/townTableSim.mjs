// WebGLEngine/vpx/townTableSim.mjs -- 2026-12-25 -- THE TOWN'S PINBALL TABLE WITHOUT VISUAL PINBALL: the same table (vpx/townTable.mjs), its ball and its flippers, a thousandth of a second at a time.
//
// What it is for: a brain has to play tens of thousands of balls to learn, and the town's big screen has to show one playing where there is no Visual Pinball. It is not a copy of that program and nothing of
// its code was looked at for this: a ball is a solid sphere that rolls, slips and bounces as the schoolbooks have it, and how hard, how rough and how heavy everything is was measured on 2026-12-25 from the
// outside, by shooting balls at the real table in the real program and writing down where they were each thousandth of a second (tools/ship/townTableMeasured.json has some of those flights, and the gate
// flies them again here). Lengths are the table's (50 to a ball), x to the right, y toward the player; speeds are lengths in a hundredth of a second, as the table's script has them.
//
//   new TableSim({ rand, fly, shaky })        a table; rand() -> 0..1 says where the fly goes; shaky: every knock turns the ball by up to that many radians and changes its speed by up to that share, so that
//                                             nobody learns the last digit of a bounce by heart
//     .put(x, y, vx, vy) .launch(speed)       a ball in play, or one sent up the lane
//     .step(left, right)                      a thousandth of a second with the two buttons as given; gives what was hit in it ("ada", "bo", "fountain", "fly", "lost") or ""
//     .ball { x, y, vx, vy, in } .flips[2] { a: how far up, 0 to 1 } .fly { x, y, z, does } .score .lit { ada, bo } .ms
//   AT, FLIP, FOUNTAIN, ADA, BO, WALL_LINES   where things stand, for whoever draws it
// Pure: no picture, no clock, no Math.random. Gate: tools/ship/townPlaysPinball-selfcheck.mjs.
"use strict";
import { WALLS, AT, FLOWERS, WIDE, LONG, LANE, BALL } from "./townTable.mjs";
import { JUMPS, USED_TO, PUSH } from "./townScript.mjs";
export { AT, FLOWERS, WIDE, LONG };

/** The houses' outlines, as the table's script has them (the gate holds them against the table's own plan). */
export const ADA = Object.freeze([[177, 392.4], [179.5, 387.1], [185.9, 380.3], [310.7, 334.9], [356.1, 459.7], [341.9, 469.3], [244.4, 504.7], [231.3, 505.1], [179.9, 400.2]]);
export const BO = Object.freeze([[517.9, 459.7], [545.9, 346.2], [548.8, 338.4], [554.1, 336], [563.3, 334.9], [688.1, 380.3], [642.7, 505.1], [625.7, 503.3], [528.2, 467.8]]);
/** The flippers: where they turn, how long, how thick at both ends, how far they turn (degrees from straight up), and how heavy. */
export const FLIP = Object.freeze({ long: 117.6, base: 20.6, end: 11.8, rest: 120.5, up: 70, inertia: 0.7 * 117.6 ** 2 / 3 });
const TILT = 6 * Math.PI / 180, PULL = 1.762985, DOWN = 0.1 * PULL * Math.sin(TILT), PRESS = 0.1 * PULL * Math.cos(TILT), FLOOR = 0.075, HOP = 0.25;   // what the slope adds to a speed in a ms, what presses the ball down, how rough the ground is, how it bounces
const SIN = (FLIP.base - FLIP.end) / FLIP.long, COS = Math.sqrt(1 - SIN * SIN), RUBS = 0.24, STARTS = 0.156;   // the flipper's taper; how much it yields to rubbing; how it starts back from its stop when it is hit there
const RAD = Math.PI / 180, STROKE = 0.4615 * RAD, HOME = 0.05, SOFT = 6 * RAD, SOFTER = 0.25, STOPS = 0.3;   // what a flipper's turning gains in a ms; how much weaker it goes home; its last 6 degrees; how it bounces off its stops
const R = BALL, STILL = 0.12;   // slower than this into something, it lies against it and does not bounce
/** How wide the fountain is and what it adds to a ball that knocks at it. */
export const FOUNTAIN = Object.freeze({ round: 58, kick: 9 });
const AGAIN = 200, SWALLOWS = 17.4, GRID = 40;
export const POINTS = Object.freeze({ house: 100, splash: 50, both: 1000, fly: 500 });

const shut = (dots) => dots.map((p, i) => [...p, ...dots[(i + 1) % dots.length]]), round = (n) => Math.round(n * 1000) / 1000;
/** Everything that stands still: [x1, y1, x2, y2, how it bounces, how rough, whose]. The gate over the lane lets a ball out and not back in. */
export const WALL_LINES = Object.freeze([...Object.values(WALLS).flatMap((w) => shut(w.map((p) => [round(p.x), round(p.y)])).map((l) => [...l, 0.3, 0.3, 0])), ...shut(ADA).map((l) => [...l, 0.35, 0.3, 1]), ...shut(BO).map((l) => [...l, 0.35, 0.3, 2]), [867.1, 476.9, 920.9, 455.1, 0.2, 0.02, 3]]);
const COLS = Math.ceil(WIDE / GRID), ROWS = Math.ceil(LONG / GRID), NEAR = (() => {
    const cells = Array.from({ length: COLS * ROWS }, () => []); WALL_LINES.forEach(([x1, y1, x2, y2], k) => { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy, reach = R + 8 + GRID * 0.7072; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const px = (c + 0.5) * GRID, py = (r + 0.5) * GRID, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / L2)); if (Math.hypot(px - x1 - t * dx, py - y1 - t * dy) < reach) cells[r * COLS + c].push(k); } }); return cells.map((l) => Int16Array.from(l));
})(), LINES = Float64Array.from(WALL_LINES.flat()), GATE = WALL_LINES.length - 1;

const drive = (theta, grows) => 1.45 * 1.7 * Math.exp(-((Math.log(theta) - Math.log(42)) ** 2) / (2 * 0.52 ** 2)) + 1.62 * 0.0002567 * grows + 2.27 * (-0.53 + 0.59 / (1 + Math.exp((theta - 66) / 11))) - 0.52 * Math.exp(-((theta - 26) ** 2) / (2 * 7.8 ** 2));   // the table's own line, for its own fly
export class TableSim {
    constructor({ rand, fly = true, shaky = 0 } = {}) {
        this.rand = rand; this.shaky = shaky; this.ms = 0; this.score = 0; this.lit = { ada: false, bo: false }; this.last = [-1e9, -1e9, -1e9]; this.hits = { ada: 0, bo: 0, fountain: 0, fly: 0, both: 0 };
        this.ball = { x: 894, y: 1925, z: 0, vx: 0, vy: 0, vz: 0, sx: 0, sy: 0, sz: 0, in: false }; this.flips = [-1, 1].map((side) => ({ side, x: side < 0 ? AT.flippers.left.x : AT.flippers.right.x, y: AT.flippers.left.y, ang: FLIP.rest * RAD, w: 0, a: 0, was: FLIP.rest * RAD }));
        this.flies = fly; this.fly = { x: FLOWERS[0].x, y: FLOWERS[0].y, z: 0, on: 0, does: "sits", at: 0, seen: -1, used: 0, ms: 1, from: null, to: null };
    }
    put(x, y, vx, vy) { Object.assign(this.ball, { x, y, z: 0, vx, vy, vz: 0, sx: 0, sy: 0, sz: 0, in: true }); return this; }
    launch(speed) { return this.put(894, 1925, 0, -speed); }
    /** One flipper for a ms: an even push up, a weak one home, softer still near the top, and a small bounce at both stops. Its angle is measured from straight up, always positive; side turns it over. */
    turn(f, pressed) {
        const top = FLIP.up * RAD, rest = FLIP.rest * RAD, d = f.ang - top; f.was = f.ang; let push = pressed ? -STROKE : STROKE * HOME; if (d < SOFT) push *= SOFTER + (1 - SOFTER) * (d / SOFT) ** 4;
        if ((pressed && f.ang <= top && f.w === 0) || (!pressed && f.ang >= rest && f.w === 0)) { f.a = pressed ? 1 : 0; return; }
        f.w += push; f.ang += f.w; if (f.ang < top) { f.w = Math.abs(f.w) * STOPS; f.ang = top + (top - f.ang) * STOPS; if (f.w < 0.12 * RAD) { f.w = 0; f.ang = top; } } else if (f.ang > rest) { f.w = -Math.abs(f.w) * STOPS; f.ang = rest - (f.ang - rest) * STOPS; if (f.w > -0.12 * RAD) { f.w = 0; f.ang = rest; } }
        f.a = (rest - f.ang) / (rest - top);
    }
    /** The ball meets something whose surface moves by (ux, uy) there; n points from it to the ball. give: how much of the push the other thing takes itself (0 for a wall), slides: the same along its surface. Gives how hard it came. */
    meet(nx, ny, e, rough, ux, uy, give, slides) {
        const b = this.ball, vn = (b.vx - ux) * nx + (b.vy - uy) * ny; if (vn >= 0) return 0; const lies = vn > -STILL, J = -(1 + (lies ? 0 : e)) * vn / (1 + give); b.vx += J * nx; b.vy += J * ny; this.rub = 0; if (lies && !slides) return -vn;   // along a wall a ball rolls as if nothing held it, along a flipper's rubber it has to turn with it: so it is over there
        // rubbing: along the wall and up or down it, no more than stops the slipping and no more than the push allows
        const tx = -ny, ty = nx, along = (b.vx - ux) * tx + (b.vy - uy) * ty - b.sz, up = b.vz - (b.sx * ny - b.sy * nx), slip = Math.hypot(along, up); if (slip > 1e-9) { const k = Math.min(slip / (3.5 + slides * along * along / (slip * slip)), -rough * vn / (1 + give)) / slip, a = -along * k, u = -up * k; this.rub = a; b.vx += a * tx; b.vy += a * ty; b.sz -= 2.5 * a; if (b.z > 0 || u > 0) b.vz += u; b.sx -= 2.5 * u * ny; b.sy += 2.5 * u * nx; }
        if (this.shaky && !lies) { const a = (this.rand() * 2 - 1) * this.shaky, q = 1 + (this.rand() * 2 - 1) * this.shaky, c = Math.cos(a) * q, d = Math.sin(a) * q, x = b.vx, y = b.vy; b.vx = c * x - d * y; b.vy = d * x + c * y; } return -vn;
    }
    step(left, right) {
        const b = this.ball, [L, Q] = this.flips; let said = ""; this.ms++; this.turn(L, left); this.turn(Q, right); if (this.flies && this.ms % 15 === 0) said = this.buzz() || ""; if (!b.in) return said;
        // the slope, and the ground: it slows what slips and turns what rolls
        b.vy += DOWN; if (b.z > 0 || b.vz > 0) { b.vz -= PRESS; b.z += b.vz * 0.1; if (b.z <= 0) { b.z = 0; b.vz = b.vz < -0.6 ? -b.vz * HOP : 0; } }
        else { const u = b.vx - b.sy, v = b.vy + b.sx, slip = Math.hypot(u, v); if (slip > 1e-9) { const k = Math.min(slip / 3.5, FLOOR * PRESS) / slip; b.vx -= u * k; b.vy -= v * k; b.sx -= 2.5 * v * k; b.sy += 2.5 * u * k; } }
        const x0 = b.x, y0 = b.y; b.x += b.vx * 0.1; b.y += b.vy * 0.1;
        if (b.y > 1640) for (const f of this.flips) this.strike(f, x0, y0);
        // the fountain throws a ball back
        { const dx = b.x - AT.fountain.x, dy = b.y - AT.fountain.y, d = Math.hypot(dx, dy); if (d < FOUNTAIN.round + R) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { const back = Math.min(1, (FOUNTAIN.round + R - d) / (-vn * 0.1)), hit = vn < -0.5; b.x -= b.vx * 0.1 * back; b.y -= b.vy * 0.1 * back; this.meet(nx, ny, 0.3, 0.3, 0, 0, 0, 0); if (hit) { b.vx += FOUNTAIN.kick * nx; b.vy += FOUNTAIN.kick * ny; said = this.felt("fountain") || said; } b.x += b.vx * 0.1 * back; b.y += b.vy * 0.1 * back; } } }
        // and the walls: the deepest first, put back to where it touched and on from there with its new speed
        for (let turn = 0; turn < 3; turn++) {
            const c = Math.max(0, Math.min(COLS - 1, (b.x / GRID) | 0)), r = Math.max(0, Math.min(ROWS - 1, (b.y / GRID) | 0)), near = NEAR[r * COLS + c]; let most = 1e-7, nx = 0, ny = 0, hit = -1;
            for (let i = 0; i < near.length; i++) { const k = near[i], o = 7 * k, x1 = LINES[o], y1 = LINES[o + 1], dx = LINES[o + 2] - x1, dy = LINES[o + 3] - y1; let t = ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = b.x - x1 - t * dx, ey = b.y - y1 - t * dy, d2 = ex * ex + ey * ey; if (d2 >= R * R || d2 === 0) continue; const d = Math.sqrt(d2), n1 = ex / d, n2 = ey / d; if (b.vx * n1 + b.vy * n2 >= 0 || (k === GATE && n1 * -0.3746 + n2 * -0.9272 < 0)) continue; if (R - d > most) { most = R - d; nx = n1; ny = n2; hit = k; } }
            if (hit < 0) break; const vn = b.vx * nx + b.vy * ny, back = vn < -STILL ? Math.min(1, most / (-vn * 0.1)) : 0, o = 7 * hit; b.x -= b.vx * 0.1 * back; b.y -= b.vy * 0.1 * back; const hard = this.meet(nx, ny, LINES[o + 4], LINES[o + 5], 0, 0, 0, 0); b.x += b.vx * 0.1 * back; b.y += b.vy * 0.1 * back; if (!back) { b.x += nx * most; b.y += ny * most; }
            const whose = LINES[o + 6]; if ((whose === 1 || whose === 2) && hard > 0.5) said = this.felt(whose === 1 ? "ada" : "bo") || said;
        }
        if (b.y > 2060 && Math.hypot(b.x - AT.drain.x, b.y - AT.drain.y) < SWALLOWS) { b.in = false; return "lost"; } return said;
    }
    /** Something was knocked: the points, and the lamps in the two houses. One knock counts once. */
    felt(what) {
        const i = ["ada", "bo", "fountain"].indexOf(what); if (i < 2) { const again = this.ms - this.last[i] < AGAIN; this.last[i] = this.ms; if (again) return ""; this.lit[what] = true; this.score += POINTS.house; }
        else if (this.lit.ada && this.lit.bo) { this.lit.ada = this.lit.bo = false; this.score += POINTS.both; this.hits.both++; } else this.score += POINTS.splash;
        this.hits[what]++; return what;
    }
    /** The table's fly, as its script has it: looked at every 15 ms. */
    buzz() {
        const f = this.fly, b = this.ball, near = b.in ? Math.hypot(b.x - f.x, b.y - f.y, b.z - f.z) : 1e5, got = () => { f.does = "caught"; f.at = this.ms; this.hits.fly++; this.score += POINTS.fly; return "fly"; };
        if (f.does === "sits") {
            if (!b.in) { f.seen = -1; return ""; } if (near < 52) return got(); const theta = 2 * Math.atan(25 / near) / RAD, v = drive(theta, f.seen > 0 && theta > f.seen ? (theta - f.seen) / 0.015 : 0); if (f.seen < 0) f.used = v; f.seen = theta;
            if (v - f.used > JUMPS) { this.leap(b.x, b.y); return ""; }
            f.used += (v - f.used) * (1 - Math.exp(-0.015 / USED_TO)); return "";
        }
        if (f.does === "pushes") { if (near < 52) return got(); if (this.ms - f.at > PUSH) { f.does = "flies"; f.at = this.ms; } return ""; }
        const k = (this.ms - f.at) / (f.does === "flies" ? f.ms : 900); if (f.does === "caught") { if (k >= 1) this.leap(f.x, f.y); return ""; }
        if (k >= 1) Object.assign(f, { x: f.to.x, y: f.to.y, z: 0, does: "sits", seen: -1 }); else { f.x = f.from.x + (f.to.x - f.from.x) * k; f.y = f.from.y + (f.to.y - f.from.y) * k; f.z = 130 * Math.sin(Math.PI * Math.sqrt(k)); } return "";
    }
    /** Away it goes: of five flowers drawn, to the one farthest from what frightened it. */
    leap(bx, by) {
        const f = this.fly; let best = -1, far = -1; for (let i = 0; i <= 20; i++) { const k = Math.floor(this.rand() * FLOWERS.length), d = Math.hypot(FLOWERS[k].x - bx, FLOWERS[k].y - by); if (k !== f.on && d > far && (best < 0 || i < 5)) { best = k; far = d; } }
        f.from = { x: f.x, y: f.y }; f.on = best; f.to = FLOWERS[best]; f.ms = 260 + 1.3 * Math.hypot(f.to.x - f.x, f.to.y - f.y); f.does = "pushes"; f.at = this.ms;
    }
    /** A flipper and the ball, looked at eight times in the ms while the flipper moves; when they touch is worked out between two looks. */
    strike(f, x0, y0) {
        const b = this.ball, far = FLIP.long + FLIP.end + R + 8; if (Math.hypot(b.x - f.x, b.y - f.y) > far && Math.hypot(x0 - f.x, y0 - f.y) > far) return; const moves = f.ang !== f.was || f.w !== 0, n = moves ? 8 : 1, x1 = b.x, y1 = b.y; let last = Infinity;
        for (let k = 0; k <= n; k++) {
            let q = k / n; const gap = this.gap(f, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, f.was + (f.ang - f.was) * q); if (gap >= 0 || (k === 0 && moves)) { last = gap; continue; } if (last > 0 && last < Infinity) { q -= -gap / (last - gap) / n; }
            const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q, ang = f.was + (f.ang - f.was) * q, deep = Math.min(0, this.gap(f, x, y, ang)), nx = this.nx, ny = this.ny, px = x - nx * R - f.x, py = y - ny * R - f.y, turn = -f.side * f.w * 10, cr = px * ny - py * nx, ct = px * nx + py * ny;   // f.w is a ms's turning; side -1 (left) turns against the clock when it goes up
            const ux = -turn * py, uy = turn * px, vn = (b.vx - ux) * nx + (b.vy - uy) * ny; if (vn >= 0) { last = gap; continue; } const still = f.w === 0 && (f.ang <= FLIP.up * RAD + 1e-9 || f.ang >= FLIP.rest * RAD - 1e-9), vx = b.vx, vy = b.vy; this.meet(nx, ny, 0.8, 0.8, ux, uy, still ? 0 : cr * cr / FLIP.inertia, RUBS);
            const J = (b.vx - vx) * nx + (b.vy - vy) * ny, push = 0.1 * f.side * (J * cr + this.rub * ct) / FLIP.inertia; if (still) f.w = -STARTS * push * (f.ang > 1.7 ? 1 : 0); else { f.w += push; f.ang = Math.max(FLIP.up * RAD, Math.min(FLIP.rest * RAD, ang + f.w * (1 - q))); }
            b.x = x - nx * deep + b.vx * 0.1 * (1 - q); b.y = y - ny * deep + b.vy * 0.1 * (1 - q); return;
        }
    }
    /** How far the ball is from a flipper that stands at an angle; leaves which way it is pushed in nx, ny. */
    gap(f, x, y, ang) {
        const dx = -f.side * Math.sin(ang), dy = -Math.cos(ang), cx = x - f.x, cy = y - f.y, u = cx * dx + cy * dy, w0 = cy * dx - cx * dy, s = w0 < 0 ? -1 : 1, w = Math.abs(w0), t = u * COS - w * SIN; let nu, nw, gap;
        if (t <= 0) { const d = Math.hypot(u, w); nu = u / d; nw = w / d; gap = d - FLIP.base - R; } else if (t >= FLIP.long * COS) { const d = Math.hypot(u - FLIP.long, w); nu = (u - FLIP.long) / d; nw = w / d; gap = d - FLIP.end - R; } else { nu = SIN; nw = COS; gap = u * nu + w * nw - FLIP.base - R; }
        this.nx = nu * dx - nw * s * dy; this.ny = nu * dy + nw * s * dx; return gap;
    }
}
