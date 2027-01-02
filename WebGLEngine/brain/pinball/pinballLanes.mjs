// WebGLEngine/brain/pinball/pinballLanes.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE LIT LANES: round 4's pinball table (HOME of pinballVariant.mjs) with a row of three lanes near its top, a light in each (brain/PINBALL_LANES_WIP.md; Keith, 2026-12-26: "a missing light at the top"). An original
// design of this tree's, taken from no machine. The committed simulator files are not edited: the ball is stepped by PinballSimV, and the lanes are four posts more in its table.
//
//   the lanes    four upright posts POST_LOW to POST_HIGH; a ball whose middle has passed the height LINE between two ticks (a sixtieth of a second), up or down, and stands between two posts, has gone through that lane
//   the lights   going through a lane lights it. All three lit is a ROW: it is counted, ROW_POINTS are scored, and all three go out
//   the moving   the moment a flipper's button goes down, the lit pattern moves one lane: the left button to the left, the right button to the right, round the end. That is the whole of what a press does to them
//
// The lights never touch the ball, and the ball never sees them: with `lanes: false` the posts are not there either, and a ball is round 4's to the bit. Plain ES module, no I/O, no clock, no Math.random.
"use strict";
import { ACT_EVERY, LANE_X, R, SUB, W } from "./pinballSim.mjs"; import { LANE_GRACE } from "./pinballTable2.mjs"; import { HOME, PinballSimV, scriptedOn } from "./pinballVariant.mjs";

export const POSTS = Object.freeze([5.6, 8.2, 10.8, 13.4]), POST_LOW = 34.4, POST_HIGH = 36.2, LINE = 35.3, COUNT = POSTS.length - 1, ROW_POINTS = 1000, STRENGTH = 0.5, OBS = 6 + COUNT;
export const LANES = Object.freeze({ ...HOME, walls: Object.freeze([...HOME.walls, ...POSTS.map((x) => Object.freeze([x, POST_LOW, x, POST_HIGH]))]) });
/** The lane that x is in, or -1. */
export const laneAt = (x) => { for (let i = 0; i < COUNT; i++) if (x > POSTS[i] && x < POSTS[i + 1]) return i; return -1; };
/** The lit pattern moved one lane, to the left (-1) or the right (1), round the end. */
export const moved = (lit, way) => lit.map((_, i) => lit[(i - way + COUNT) % COUNT]);

export class LaneGame {
    /** opts: seed, strength, timeLimit (s of play); lanes: false for round 4's table; moves: false for a table whose lights stay when a button goes down. */
    constructor({ seed = 1, strength = STRENGTH, timeLimit = 60, lanes = true, moves = true, sim = null } = {}) { this.sim = sim || new PinballSimV({ table: lanes ? LANES : HOME, seed, strength, timeLimit }); this.lanes = lanes; this.moves = moves; this.lit = Array(COUNT).fill(false); this.down = [false, false]; this.rows = 0; this.through = 0; this.lights = 0; this.shifts = 0; }
    get done() { return this.sim.done; }
    /** What a brain sees: the six numbers of the table, and each light as -1 or 1. */
    observe() { return [...this.sim.observe(), ...this.lit.map((l) => (l ? 1 : -1))]; }
    /** A sixtieth of a second with the buttons as given. Gives { lights, rows } of this tick. */
    tick(left, right) {
        const s = this.sim, y = s.y, out = { lights: 0, rows: 0 };
        if (this.lanes && this.moves) { if (left && !this.down[0]) { this.lit = moved(this.lit, -1); this.shifts++; } if (right && !this.down[1]) { this.lit = moved(this.lit, 1); this.shifts++; } } this.down = [left, right]; s.tick(left, right);
        if (this.lanes && (y > LINE) !== (s.y > LINE)) { const i = laneAt(s.x); if (i >= 0) { this.through++; if (!this.lit[i]) { this.lit[i] = true; this.lights++; out.lights = 1; if (this.lit.every(Boolean)) { this.lit.fill(false); this.rows++; out.rows = 1; } } } }
        return out;
    }
    get points() { return this.sim.points + this.rows * ROW_POINTS; }
}
/** One ball with a controller (game) -> [left, right]. */
export function playLanes(seed, control, opts = {}) { const g = new LaneGame({ seed, ...opts }); while (!g.done) g.tick(...control(g)); const s = g.sim; return { s: seed, seconds: Number(s.play.toFixed(6)), rows: g.rows, lights: g.lights, through: g.through, points: g.points, end: s.end, launches: s.launches }; }

// THE TWO HAND PLAYERS, both with round 1's rule for the flippers (pinballVariant.scriptedOn), so that only the lights tell them apart.
const flips = scriptedOn(HOME);
/** STILL: on a table whose lights no press moves (play it with moves: false). FLIPS: the same hands on the table as it is, its lights moved by whatever presses the ball needs. */
export const hands = () => (g) => flips(null, g.sim);
/** Where the ball's middle will be when it next passes LINE, by its slope and speed alone, if it will within `within` seconds: the lane, or -1. */
export function laneSoon(s, within = 0.5, g = HOME.g) { const d = s.y - LINE, v = s.vy, q = v * v + 2 * g * d; if (q < 0) return -1; const r = Math.sqrt(q), t = d > 0 ? (v + r) / g : v > 0 ? (v - r) / g : -1; return t < 0 || t > within ? -1 : laneAt(s.x + s.vx * t); }
/** AIMED: the same hands, and when the lane that the ball is about to go through is lit already, one press that brings an unlit one there. */
export function aimed() { let was = false; return (g) => { const s = g.sim, hold = flips(null, s); if (hold[0] || hold[1]) { was = true; return hold; } if (was) { was = false; return [false, false]; } const i = laneSoon(s); if (i < 0 || !g.lit[i] || g.lit.every((l) => !l) || s.y < 20) return [false, false]; was = true; return g.lit[(i + 1) % COUNT] ? [false, true] : [true, false]; }; }

/** What a brain sees before its first ball moves. */
export const RESTING = Object.freeze([(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0, ...Array(COUNT).fill(-1)]);
/** A brain's hands: act(what it sees) -> [left, right, ...], pressed above 0. untold: every light is shown to it as out. */
export function brainHands(act, { untold = false } = {}) { let first = true; return (g) => { const o = first ? [...RESTING] : g.observe(); first = false; if (untold) o.fill(-1, 6); const a = act(o); return [a[0] > 0, a[1] > 0]; }; }
/** What a training is paid for a ball: seconds of play up to `limit`, and `row` for every row, `light` for every light. */
export class LaneEnv {
    constructor({ limit = 60, row = 0, light = 0, maxSteps = (limit + LANE_GRACE) * SUB / ACT_EVERY } = {}) { Object.assign(this, { limit, row, light, maxSteps, obsDim: OBS, actDim: 3, sim: null, game: null, ret: 0 }); }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [...RESTING]; }
    step(a) {
        if (!this.sim) { this.sim = new PinballSimV({ table: LANES, seed: this.seed, strength: STRENGTH, timeLimit: this.limit }); this.game = new LaneGame({ sim: this.sim }); }
        const g = this.game, s = this.sim, p0 = s.play, e = g.tick(a[0] > 0, a[1] > 0), reward = s.play - p0 + this.row * e.rows + this.light * e.lights; this.ret += reward;
        return { obs: g.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, rows: g.rows, points: g.points, end: s.end } };
    }
}
