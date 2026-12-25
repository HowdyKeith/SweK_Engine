// WebGLEngine/brain/townPinballRivals.mjs -- 2026-12-25 -- TWO PLAYERS THAT ARE NOT BRAINS, for brain/townPinball.mjs to be measured against on the town's pinball table.
//
// REFLEX has a flipper up for as long as the ball is over it: five numbers, for where that is and how fast the ball may be going up (the numbers it ended with never say no to that). AIMER catches a slow ball on
// a raised flipper, lets it roll, and presses when it passes the spot from which the target it wants is hit: the dark house on its own side, else the dark house across, else, with both lamps lit, the
// fountain. Fifteen numbers. The brain is told the same and has no such plan written in.
// Their numbers are the best that trial and error found for them on the same table (tools/ship/trainTownPinball.mjs --rivals): with the numbers I first gave them, they scored about 2,300 and
// 5,060 points a ball; now 7,122 and 7,351, on the 480 balls on which the brain scores 8,709.
// Pure. Gate: tools/ship/townPlaysPinball-selfcheck.mjs.
"use strict";
export const REFLEX = Object.freeze([5.429, 135.208, 1745.503, 1932.297, -62.844]), AIMER = Object.freeze([6.155, 139.924, 1740.975, 1921.777, -1.352, 148.172, 51.569, 98.545, -1.355, -1.226, -0.076, 3.186, -8.339, 5.364, 101.652]);
const MID = 437;
/** p: from how far out to how far out, top, bottom, and the slowest it may come down. */
export class Reflex { constructor(p = REFLEX) { this.p = p; } decide(o) { const [a, b, t, u, v] = this.p, d = o.x - MID, on = o.on && o.y > t && o.y < u && o.vy > v; return [on && d < -a && d > -b, on && d > a && d < b]; } }
/** p: where the flipper reaches (in, out, top, bottom); slower than this it lets a caught ball go; the spot for each of the three targets, and how far the ball's own speed shifts it; how much its fall does; the slowest fall; slower than this it catches; and only this far out. */
export class Aimer {
    constructor(p = AIMER) { this.p = p; this.mode = [0, 0]; this.since = [0, 0]; this.ms = 0; }   // mode 0: waits, 1: holds the ball, 2: lets it roll, 3: shoots
    decide(o) {
        this.ms += 10; const p = this.p, out = [false, false]; if (!o.on) return out;
        for (let k = 0; k < 2; k++) {
            const side = k ? 1 : -1, d = side * (o.x - MID), v = side * o.vx, own = k ? o.bo : o.ada, other = k ? o.ada : o.bo, want = own && other ? 2 : own ? 1 : 0, over = d > p[0] && d < p[1] && o.y > p[2] && o.y < p[3], speed = Math.hypot(o.vx, o.vy); let on = false;
            if (!over) { if (this.mode[k] === 3 && this.ms - this.since[k] < 150) on = true; else this.mode[k] = 0; }
            else if (this.mode[k] === 1) { on = true; if (speed < p[4] && this.ms - this.since[k] > 200) { on = false; this.mode[k] = 2; this.since[k] = this.ms; } }
            else if (this.mode[k] === 3) { on = this.ms - this.since[k] < 150; if (!on) this.mode[k] = 0; }
            else { const spot = p[5 + want] + p[8 + want] * v + p[11] * o.vy; if (d < spot && o.vy > p[12]) { on = true; this.mode[k] = 3; this.since[k] = this.ms; } else if (this.mode[k] === 0 && speed < p[13] && d > p[14]) { on = true; this.mode[k] = 1; this.since[k] = this.ms; } }
            out[k] = on;
        }
        return out;
    }
}
