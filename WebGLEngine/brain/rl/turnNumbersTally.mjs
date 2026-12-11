// WebGLEngine/brain/rl/turnNumbersTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// WHAT THE FLY HOLDS AT THE TURN (the oracle-signal round, registered in brain/FLY_GAIN_ORACLE_SIGNAL_WIP.md before this file existed). brain/rl/turnTally.mjs's BEFORE, flown unchanged, which on the
// turn's tick, before the tally is remade, keeps four numbers: lb the corrected tally's length, lo the plain sum's length, d the angle between them wrapped to [0, pi] (0 when either is 0; the angle LEN turns BEFORE's tally
// by), and r = lb / lo (null when lo is 0). `numbers` is null until the turn has passed. It only reads; the flight is BEFORE's to the bit. Pure: no I/O, no clock, no Math.random.
"use strict";
import { CLOCK, wrap } from "./compassEnv.mjs";
import { HOME_AT } from "./homeEnv.mjs";
import { TurnTally } from "./turnTally.mjs";

export class TurnNumbersTally extends TurnTally {
    constructor(inner, g, tau) { super(inner, "BEFORE", g, tau); this.numbers = null; }
    act(o) {
        if (o[CLOCK] === 0) this.numbers = null;
        if (o[CLOCK] === HOME_AT) {
            const lb = Math.hypot(this.hx, this.hy), lo = Math.hypot(this.ox, this.oy);
            const d = lb > 0 && lo > 0 ? Math.abs(wrap(Math.atan2(this.oy, this.ox) - Math.atan2(this.hy, this.hx))) : 0;
            this.numbers = { lb, lo, d, r: lo > 0 ? lb / lo : null };
        }
        return super.act(o);
    }
}
