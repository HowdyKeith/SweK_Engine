// WebGLEngine/brain/rl/turnTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// THE TALLY REMADE AT THE TURN (the short-tally round, registered in brain/FLY_GAIN_SHORT_TALLY_WIP.md before this file existed). brain/rl/correctingTally.mjs's corrected tally at g before the
// turn, with the plain sum of the fly's steps kept beside it (ox, oy). On the tick whose clock reads HOME_AT the tally is remade, and g is 0 from then on:
//   OWN     the plain sum                                     (brain/rl/splitTally.mjs's (0, 0) flight, to the bit)
//   BEFORE  the corrected tally as it is                      (splitTally's (g, 0) flight, to the bit)
//   LEN     the plain sum's direction at the corrected tally's length
//   DIR     the corrected tally's direction at the plain sum's length
// Before the turn no tally steers (the goal shown is the scene's), so every way flies the same path to it. Pure: no I/O, no clock, no Math.random.
"use strict";
import { CLOCK } from "./compassEnv.mjs";
import { HOME_AT } from "./homeEnv.mjs";
import { CorrectingTally } from "./correctingTally.mjs";

export const HOWS = Object.freeze(["OWN", "BEFORE", "LEN", "DIR"]);
export class TurnTally extends CorrectingTally {
    constructor(inner, how, g, tau) {
        if (!HOWS.includes(how)) throw new Error(`turnTally.TurnTally: how is one of ${HOWS.join(", ")} (got ${how})`);
        super(inner, g, tau); this.how = how; this.ox = 0; this.oy = 0;
    }
    act(o) {
        if (o[CLOCK] === 0) { this.ox = 0; this.oy = 0; }
        if (o[CLOCK] === HOME_AT) {
            const lo = Math.hypot(this.ox, this.oy), lb = Math.hypot(this.hx, this.hy);
            if (this.how === "OWN") { this.hx = this.ox; this.hy = this.oy; }
            else if (this.how === "LEN") { const k = lo > 0 ? lb / lo : 0; this.hx = this.ox * k; this.hy = this.oy * k; }
            else if (this.how === "DIR") { const k = lb > 0 ? lo / lb : 0; this.hx *= k; this.hy *= k; }
            this.g = 0;
        }
        const a = super.act(o);
        this.ox += Math.cos(this.inner.phi); this.oy += Math.sin(this.inner.phi);
        return a;
    }
}
