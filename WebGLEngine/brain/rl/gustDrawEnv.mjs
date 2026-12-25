// WebGLEngine/brain/rl/gustDrawEnv.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// ONE LIFE IN AS MANY GUSTS AS WANTED (the hard-lives round, registered in brain/FLY_GAIN_HARD_LIVES_WIP.md before this file existed). brain/rl/typedSceneEnv.mjs's homing life in the 26-type scene,
// unchanged and not edited (this extends it), with one difference: the gusts come from a stream of their own, set by the life's seed and a gust draw (a whole number from 1). A life's landmarks and
// goals hang on its seed alone, so two draws of one life are the same scene and the same way out in different weather. When each gust comes and how large it is go by the plain life's own rule: from
// CALM on, every 40 to 79 ticks, a normal draw of sd GUST. The plain life takes its goals and its gusts from one stream, so a seed's goals here are not the plain life's.
// A gust is laid before the tick's turn is added and not after it: the same heading, and nothing is read between the two. Pure: no I/O, no clock, no Math.random.
"use strict";
import { CALM, GUST, stream, wrap } from "./compassEnv.mjs";
import { TypedHomeEnv } from "./typedSceneEnv.mjs";
import { fmix32 } from "./mixedLives.mjs";

export const GUST_SALT = 0x7f4a7c15;
const TAU = 2 * Math.PI, gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(TAU * r());
/** The seed of a life's gust stream for a draw. */
export function gustSeed(seed, draw) { return fmix32((fmix32((seed ^ GUST_SALT) >>> 0) + draw) >>> 0); }
export class GustDrawHomeEnv extends TypedHomeEnv {
    constructor(draw) { super("type"); if (!(Number.isInteger(draw) && draw >= 1)) throw new Error(`gustDrawEnv.GustDrawHomeEnv: a gust draw is a whole number from 1 (got ${draw})`); this.draw = draw; }
    reset(seed) {
        const o = super.reset(seed);
        this.gustAt = Infinity; this.gusts = stream(gustSeed(seed, this.draw)); this.nextGust = 40 + Math.floor(this.gusts() * 40); return o;
    }
    step(action) {
        if (this.t >= CALM && --this.nextGust <= 0) { this.th = wrap(this.th + gauss(this.gusts) * GUST); this.nextGust = 40 + Math.floor(this.gusts() * 40); }
        return super.step(action);
    }
}
export default GustDrawHomeEnv;
