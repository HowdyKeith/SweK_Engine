// WebGLEngine/brain/pinball/pinballTable2.mjs -- the pinball table of round 2 (brain/PINBALL2_WIP.md section 1)
//
// Round 1's table (pinballSim.mjs, left byte for byte as round 1's records are bound to it) with the shooter-lane loophole closed:
//   * a ball that falls back down the lane is relaunched at FULL strength; the player's strength is used for the first launch only;
//   * seconds alive count only time on the playfield (outside the lane), and the time limit is that many seconds of play;
//     a ball still in the lane LANE_GRACE seconds of wall clock past the limit ends at the limit as a backstop.
// Nothing else changes: the walls, flippers, bumpers, coil timeout, speed cap, gravity, jitter and reward are round 1's.
"use strict";
import { PinballSim, TIME_LIMIT, SUB, ACT_EVERY, OBS_DIM, ACT_DIM, LANE_X, W, R } from "./pinballSim.mjs";

export const LANE_GRACE = 10;
const DT = 1 / SUB;

export class PinballSim2 extends PinballSim {
    constructor(opts = {}) {
        super({ ...opts, timeLimit: Infinity });
        this.playLimit = opts.timeLimit ?? TIME_LIMIT; this.play = 0; this.timeLimit = Infinity;
    }
    /** The first launch at the player's strength; every later one (a ball that fell back down the lane) at full strength. */
    launch() { if (this.launches === 0) return super.launch(); const s = this.strength; this.strength = 1; super.launch(); this.strength = s; }
    substep(left, right) {
        const pts = super.substep(left, right);
        if (!this.inLane()) this.play += DT;
        if (!this.done && (this.play >= this.playLimit - 1e-9 || this.t >= this.playLimit + LANE_GRACE - 1e-9)) { this.done = true; this.end = "time"; }
        return pts;
    }
}

/** Round 1's PinballEnv on the new table: the reward of a tick is the seconds of play in it plus its points / 500. */
export class PinballEnv2 {
    constructor(opts = {}) { this.maxSteps = opts.maxSteps || (TIME_LIMIT + LANE_GRACE) * SUB / ACT_EVERY; this.playLimit = opts.timeLimit ?? TIME_LIMIT; this.obsDim = OBS_DIM; this.actDim = ACT_DIM; this.bumpers = opts.bumpers; this.sim = null; this.seed = 1; this.ret = 0; }
    reset(seed) { this.seed = seed; this.sim = null; this.ret = 0; return [(LANE_X + W) / 20 - 1, (1.5 + R + 0.01) / 20 - 1, 0, 0, 0, 0]; }
    step(a) {
        if (!this.sim) this.sim = new PinballSim2({ seed: this.seed, strength: (Math.max(-1, Math.min(1, a[2] ?? 0)) + 1) / 2, bumpers: this.bumpers, timeLimit: this.playLimit });
        const s = this.sim, p0 = s.play, p = s.tick(a[0] > 0, a[1] > 0), reward = (s.play - p0) + p / 500;
        this.ret += reward;
        return { obs: s.observe(), reward, done: s.done, info: { docked: false, dist: -this.ret, crashed: false, seconds: s.play, points: s.points, end: s.end, launches: s.launches } };
    }
}

/** Plays one ball on the new table with a controller (obs, sim) -> [left, right]; returns { seconds (of play), points, end, launches }. */
export function playBall2(seed, strength, control, opts = {}) {
    const s = new PinballSim2({ seed, strength, bumpers: opts.bumpers, timeLimit: opts.timeLimit });
    while (!s.done) { const [l, r] = control(s.observe(), s); s.tick(l, r); }
    return { seconds: Number(s.play.toFixed(6)), points: s.points, end: s.end, launches: s.launches };
}
