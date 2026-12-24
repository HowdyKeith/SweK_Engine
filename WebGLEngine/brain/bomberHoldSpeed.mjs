// WebGLEngine/brain/bomberHoldSpeed.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// HOLDING A BOMBER'S SPEED FOR A PILOT THAT LETS IT GO (2026-12-24, docs/BOMBER-HELD-SPEED.md; Keith: "Make all three"). The fruit fly trained to fight, told to fly the bomber at its speed, lets it slow down until it sinks: 813 of 1024 bombers
// hit the ground. Asked for START m/s more it holds its height, until an engine is shot out. So the amount is adjusted as it flies, by RATE of the shortfall in speed every second, between 0 and MOST: none of 1024 bombers fell, and the fights
// are fair and near the PD autopilot's. The amounts are in the pilot's own metres: brain/dogfightArena.mjs shows a bomber's pilot a trainer's world. bomber.html flies the bomber on holdSpeed when that pilot is picked for it. The gate is
// tools/ship/bomberHeldSpeed-selfcheck.mjs.
"use strict";

export const START = 8, RATE = 0.1, MOST = 20, TICK = 1 / 30;

/** `pilot` asked for `start` m/s more than it is told: the same all the way (rate 0), or raised while it flies slower than it was told and lowered while it flies faster, by `rate` of the difference per second, between 0 and `most`. One per
 * fight: it remembers the amount. `asked(target)` is what it would be asked for now, given that target; it changes nothing. */
export function askMore(pilot, { start = START, rate = 0, most = MOST } = {}) {
    let more = start;
    const asked = (target) => ({ ...target, airspeed: target.airspeed + more });
    return Object.assign((state, target, wind = [0, 0, 0]) => {
        const flown = Math.hypot(...state.vel.map((v, k) => v - wind[k]));
        more = Math.min(most, Math.max(0, more + rate * (target.airspeed - flown) * TICK));
        return pilot(state, asked(target), wind);
    }, { asked });
}
/** `pilot` with its speed held: what bomber.html's bomber flies. One per fight. */
export const holdSpeed = (pilot) => askMore(pilot, { rate: RATE });
