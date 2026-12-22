// WebGLEngine/brain/pinball/pinballImage.mjs -- the picture of pinball round 7 (brain/PINBALL7_WIP.md section 1)
//
// drawTable(sim) draws round 4's table as COLS x ROWS cells of CELL x CELL table units (cell (c, r) covers x [2c, 2c + 2], y [2r, 2r + 2];
// r = 0 is the bottom row, row-major from there). A cell's value is the fraction of its SAMPLES x SAMPLES evenly spaced points (at
// (i + 0.5) / SAMPLES of the cell) inside the ball (distance < R from its centre) or inside either flipper (distance < FLIP_R from the
// segment pivot -> tip, the capsule the simulation collides with). The walls and bumpers are not drawn. Only the cells under the ball's and
// the flippers' bounding boxes are sampled; every other cell is 0.
//
// PinballEnvImg is round 5's PinballEnv5 with the "time" return (seconds of play only), the plunger fixed at 0.5, on round 4's table, but its
// observation is this picture and the one before it: 2 x COLS x ROWS = 400 numbers (this sixtieth of a second's first). The sim is built at
// reset (it does not depend on the action: the plunger is fixed), so the first observation is the ball at rest in the lane, shown twice. The
// gate checks that, given the same actions, it plays every ball as PinballEnv5 does.
"use strict";
import { R, FLIP_R, FLIP_LEN, TIME_LIMIT, SUB, ACT_EVERY, TABLE } from "./pinballSim.mjs";
import { LANE_GRACE } from "./pinballTable2.mjs";
import { PinballSim3 } from "./pinballTable3.mjs";
import { SCRIPT_STRENGTH } from "./pinballPlayers.mjs";

export const COLS = 10, ROWS = 20, CELL = 2, SAMPLES = 6, PIXELS = COLS * ROWS, OBS_DIM_IMG = 2 * PIXELS, STRENGTH = SCRIPT_STRENGTH;

function distSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy; let t = L2 > 0 ? ((px - x1) * dx + (py - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); }

/** The shapes drawn: the ball as a disc, each flipper as a capsule, each with its bounding box. */
export function shapesOf(sim) {
    const out = [{ inside: (x, y) => Math.hypot(x - sim.x, y - sim.y) < R, box: [sim.x - R, sim.y - R, sim.x + R, sim.y + R] }];
    TABLE.flippers.forEach((f, i) => {
        const a = sim.flip[i].ang, tx = f.x + f.dir * FLIP_LEN * Math.cos(a), ty = f.y + FLIP_LEN * Math.sin(a);
        out.push({ inside: (x, y) => distSeg(x, y, f.x, f.y, tx, ty) < FLIP_R, box: [Math.min(f.x, tx) - FLIP_R, Math.min(f.y, ty) - FLIP_R, Math.max(f.x, tx) + FLIP_R, Math.max(f.y, ty) + FLIP_R] });
    });
    return out;
}

/** The picture of a sim: a Float64Array of PIXELS values in [0, 1]. The same points and the same tests as shapesOf, written out for speed (the gate
 *  checks the two agree on every cell). */
const OFF = Array.from({ length: SAMPLES }, (_, i) => (i + 0.5) / SAMPLES * CELL), RR = R * R, FR2 = FLIP_R * FLIP_R;
export function drawTable(sim, img = new Float64Array(PIXELS)) {
    img.fill(0);
    const F = TABLE.flippers.map((f, i) => { const a = sim.flip[i].ang, tx = f.x + f.dir * FLIP_LEN * Math.cos(a), ty = f.y + FLIP_LEN * Math.sin(a), dx = tx - f.x, dy = ty - f.y; return [f.x, f.y, dx, dy, dx * dx + dy * dy, Math.min(f.x, tx) - FLIP_R, Math.min(f.y, ty) - FLIP_R, Math.max(f.x, tx) + FLIP_R, Math.max(f.y, ty) + FLIP_R]; });
    const boxes = [[sim.x - R, sim.y - R, sim.x + R, sim.y + R], ...F.map((f) => [f[5], f[6], f[7], f[8]])];
    const bx = sim.x, by = sim.y, todo = new Uint8Array(PIXELS);
    for (const bb of boxes) {
        const c0 = Math.max(0, Math.floor(bb[0] / CELL)), c1 = Math.min(COLS - 1, Math.floor(bb[2] / CELL)), r0 = Math.max(0, Math.floor(bb[1] / CELL)), r1 = Math.min(ROWS - 1, Math.floor(bb[3] / CELL));
        for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) todo[r * COLS + c] = 1;
    }
    for (let idx = 0; idx < PIXELS; idx++) {
        if (!todo[idx]) continue;
        const c = idx % COLS, r = (idx - c) / COLS, x0 = c * CELL, y0 = r * CELL; let n = 0;
        for (let i = 0; i < SAMPLES; i++) { const x = x0 + OFF[i];
            for (let j = 0; j < SAMPLES; j++) { const y = y0 + OFF[j];
                if ((x - bx) * (x - bx) + (y - by) * (y - by) < RR) { n++; continue; }
                for (const f of F) { let t = f[4] > 0 ? ((x - f[0]) * f[2] + (y - f[1]) * f[3]) / f[4] : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - f[0] - t * f[2], ey = y - f[1] - t * f[3];
                    if (ex * ex + ey * ey < FR2) { n++; break; } } } }
        img[idx] = n / (SAMPLES * SAMPLES);
    }
    return img;
}
/** The slow, plain picture: shapesOf's tests at every point of every cell. The gate's reference for drawTable. */
export function drawTablePlain(sim) {
    const img = new Float64Array(PIXELS), shapes = shapesOf(sim);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { let n = 0;
        for (let i = 0; i < SAMPLES; i++) for (let j = 0; j < SAMPLES; j++) if (shapes.some((sh) => sh.inside((c + (i + 0.5) / SAMPLES) * CELL, (r + (j + 0.5) / SAMPLES) * CELL))) n++;
        img[r * COLS + c] = n / (SAMPLES * SAMPLES); }
    return img;
}

/** Round 5's TIME environment seen as pictures. */
export class PinballEnvImg {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || (TIME_LIMIT + LANE_GRACE) * SUB / ACT_EVERY; this.playLimit = opts.timeLimit ?? TIME_LIMIT; this.obsDim = OBS_DIM_IMG; this.actDim = 3; this.sim = null; this.seed = 1; this.ret = 0; this.prev = null; }
    obs() { const now = drawTable(this.sim), o = new Array(OBS_DIM_IMG); for (let i = 0; i < PIXELS; i++) { o[i] = now[i]; o[PIXELS + i] = (this.prev || now)[i]; } this.prev = now; return o; }
    reset(seed) { this.seed = seed; this.ret = 0; this.prev = null; this.sim = new PinballSim3({ seed, strength: STRENGTH, timeLimit: this.playLimit }); this.firstStrength = this.sim.strength; return this.obs(); }
    step(a) {
        const s = this.sim, p0 = s.play; s.tick(a[0] > 0, a[1] > 0); const reward = s.play - p0;
        this.ret += reward;
        return { obs: this.obs(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}
