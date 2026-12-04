// WebGLEngine/brain/rl/gatedTally.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A HOMING FLY THAT KEEPS BOTH TALLIES AND FALLS BACK TO ITS OWN WHEN THEY DISAGREE (the gated-tally round, registered in brain/FLY_TALLY_GATED_WIP.md before this file existed).
// brain/rl/correctingTally.mjs's corrected tally (a home vector whose recent steps are re-laid by g times each tick's compass correction, the memory decaying by exp(-1 / tau)),
// done exactly as that file does it, and beside it brain/rl/homingFly.mjs's own home vector (the plain sum of the steps along the belief). At the first tick from HOME_AT it compares
// the two vectors' directions: if they differ by more than D radians it shows the fly the OWN vector's way home for the whole return, else the CORRECTED vector's. Both go on
// integrating. With D >= pi it is the corrected tally to the bit; with D < 0 it is the own tally to the bit (unless the two point exactly the same way, which then makes no difference).
// The fly's steering is not touched. A model, not a part of the animal: it uses only the fly's two vectors, never the true way home. Pure: no I/O, no clock, no Math.random.
"use strict";
import { CLOCK, GOAL, wrap } from "./compassEnv.mjs";
import { HOME_AT } from "./homeEnv.mjs";

export class GatedTally {
    constructor(inner, g, tau, D) {
        if (!inner || typeof inner.act !== "function") throw new Error("gatedTally.GatedTally: it wraps a fly with act()");
        if (!(Number.isFinite(g) && g >= 0) || !(Number.isFinite(tau) && tau > 0) || !Number.isFinite(D)) throw new Error("gatedTally.GatedTally: g >= 0, tau > 0 and a finite D");
        this.inner = inner; this.g = g; this.k = Math.exp(-1 / tau); this.D = D;
        this.hx = 0; this.hy = 0; this.rx = 0; this.ry = 0; this.ox = 0; this.oy = 0; this.useOwn = null; this.disagree = null;
    }
    get phi() { return this.inner.phi; }
    set phi(v) { this.inner.phi = v; }
    act(o) {
        if (o[CLOCK] === 0) { this.hx = 0; this.hy = 0; this.rx = 0; this.ry = 0; this.ox = 0; this.oy = 0; this.useOwn = null; this.disagree = null; }
        let seen = o;
        if (o[CLOCK] >= HOME_AT) {
            if (this.useOwn === null) { this.disagree = Math.abs(wrap(Math.atan2(this.hy, this.hx) - Math.atan2(this.oy, this.ox))); this.useOwn = this.disagree > this.D; }
            seen = Float64Array.from(o); seen[GOAL] = this.useOwn ? Math.atan2(-this.oy, -this.ox) : Math.atan2(-this.hy, -this.hx);
        }
        const before = this.inner.phi, a = this.inner.act(seen);
        if (this.g !== 0) {
            const d = wrap(this.inner.phi - before - a[0]);
            if (d !== 0) {
                const c = Math.cos(this.g * d), s = Math.sin(this.g * d), nx = c * this.rx - s * this.ry, ny = s * this.rx + c * this.ry;
                this.hx += nx - this.rx; this.hy += ny - this.ry; this.rx = nx; this.ry = ny;
            }
        }
        const sx = Math.cos(this.inner.phi), sy = Math.sin(this.inner.phi);
        this.hx += sx; this.hy += sy; this.rx = this.k * this.rx + sx; this.ry = this.k * this.ry + sy;
        this.ox += sx; this.oy += sy;
        return a;
    }
}
