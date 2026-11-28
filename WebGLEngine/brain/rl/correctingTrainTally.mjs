// WebGLEngine/brain/rl/correctingTrainTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A CORRECTED-TALLY FLY A TRAINER CAN TRAIN (the trained-with-the-corrected-tally round, registered in brain/FLY_TALLY_TRAINED_WIP.md before this file existed). brain/rl/correctingTally.mjs's
// CorrectingTally, not edited (this extends it), handing the trainer the inner compass fly's weights as brain/rl/homingTrainFly.mjs does for HomingFly: paramCount, getParams, setParams and rates
// are the inner fly's. Nothing about how it flies changes; at g 0 it trains as HomingTrainFly does, to the bit.
// Pure: no I/O, no clock, no Math.random.
"use strict";
import { CorrectingTally } from "./correctingTally.mjs";

export class CorrectingTrainTally extends CorrectingTally {
    paramCount() { return this.inner.paramCount(); }
    getParams() { return this.inner.getParams(); }
    setParams(flat) { this.inner.setParams(flat); return this; }
    rates() { return this.inner.rates(); }
}
