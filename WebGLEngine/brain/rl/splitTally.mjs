// WebGLEngine/brain/rl/splitTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTED TALLY SPLIT AT THE TURN (the set-off round, registered in brain/FLY_GAIN_SET_OFF_WIP.md before this file existed). brain/rl/correctingTally.mjs's corrected tally, done
// exactly as that file does it, with one change: its g is gB on every tick whose observation's clock reads below HOME_AT and gA from HOME_AT on. The memory of recent steps is kept on
// every tick whatever g is, so with gB 0 and gA > 0 the corrections made after the turn re-lay steps taken before it. (0, 0) is brain/rl/homingFly.mjs's HomingFly to the bit and
// (g, g) is CorrectingTally(g, tau) to the bit. The fly's steering is not touched. Pure: no I/O, no clock, no Math.random.
"use strict";
import { CLOCK } from "./compassEnv.mjs";
import { HOME_AT } from "./homeEnv.mjs";
import { CorrectingTally } from "./correctingTally.mjs";

export class SplitTally extends CorrectingTally {
    constructor(inner, gB, gA, tau) {
        if (!(Number.isFinite(gB) && gB >= 0) || !(Number.isFinite(gA) && gA >= 0)) throw new Error("splitTally.SplitTally: gB >= 0 and gA >= 0");
        super(inner, gB, tau); this.gB = gB; this.gA = gA;
    }
    act(o) { this.g = o[CLOCK] < HOME_AT ? this.gB : this.gA; return super.act(o); }
}
