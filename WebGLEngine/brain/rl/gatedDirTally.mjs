// WebGLEngine/brain/rl/gatedDirTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE CORRECTED DIRECTION, GATED BY THE TALLY'S LENGTH (registered in brain/FLY_GAIN_DIRECTION_GATE_WIP.md before this file existed). brain/rl/turnTally.mjs's tally, which on the turn's tick remakes
// itself as BEFORE (the corrected tally as it is) when the corrected tally is longer than the own (lb > lo), else as LEN (the own tally's direction at the corrected length); g is 0 from then on, as
// every TurnTally way. `chose` is "BEFORE" or "LEN" once the turn has passed (null before it). It uses only what the fly holds: its two tallies. Pure: no I/O, no clock, no Math.random.
"use strict";
import { CLOCK } from "./compassEnv.mjs";
import { HOME_AT } from "./homeEnv.mjs";
import { TurnTally } from "./turnTally.mjs";

export class GatedDirTally extends TurnTally {
    constructor(inner, g, tau) { super(inner, "BEFORE", g, tau); this.chose = null; }
    act(o) {
        if (o[CLOCK] === 0) this.chose = null;
        if (o[CLOCK] === HOME_AT) { this.how = Math.hypot(this.hx, this.hy) > Math.hypot(this.ox, this.oy) ? "BEFORE" : "LEN"; this.chose = this.how; }
        return super.act(o);
    }
}
