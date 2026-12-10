// WebGLEngine/brain/rl/mirrorTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE MIRRORED SWERVE AT THE TURN (the oracle round, registered in brain/FLY_GAIN_ORACLE_WIP.md before this file existed). brain/rl/turnTally.mjs's LEN is BEFORE's tally turned, at the turn, by the
// angle d from its own direction to the plain sum's. MIRROR turns BEFORE's tally by -d: the same angle the other way, at BEFORE's length. It is a change at the turn of the same size as LEN's that
// carries nothing of the fly's own path. Before the turn it is BEFORE to the bit, and so is every way. Pure: no I/O, no clock, no Math.random.
"use strict";
import { CLOCK } from "./compassEnv.mjs";
import { HOME_AT } from "./homeEnv.mjs";
import { TurnTally } from "./turnTally.mjs";

export class MirrorTally extends TurnTally {
    constructor(inner, g, tau) { super(inner, "BEFORE", g, tau); }
    act(o) {
        if (o[CLOCK] === HOME_AT && Math.hypot(this.ox, this.oy) > 0 && Math.hypot(this.hx, this.hy) > 0) {
            const d = Math.atan2(this.oy, this.ox) - Math.atan2(this.hy, this.hx), c = Math.cos(-d), s = Math.sin(-d), x = this.hx, y = this.hy;
            this.hx = x * c - y * s; this.hy = x * s + y * c;
        }
        return super.act(o);
    }
}
