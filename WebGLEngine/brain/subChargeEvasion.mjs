// WebGLEngine/brain/subChargeEvasion.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// A SUB THAT GETS OUT FROM UNDER THE CHARGES (Keith, 2026-11-28: "a smarter sub against depth charges"). The hand tactician (brain/subTactics.mjs) was written against
// boats: a ping it hears is a CONTACT, and it turns toward it -- toward a hunting ship (brain/shipHelm.mjs `hunter`) that pings every 6 s and is about to roll a pattern over it.
// This is a layer over any tactician, the same contract (obs -> { depth, heading, speed, fire, ping }), that takes over while a hunter is ON TOP:
//
//   THE TRIGGER  a ping heard in the last `pingMemory` s (the ship is hunting actively) AND the ship's own noise from steeply overhead -- its elevation at least `overhead` rad
//                (0.25: a ship on the surface within some 100 m of a boat at 30 m). Far pings alone do not trigger it: the hunter pings all the time, from kilometres off
//   THE KNUCKLE  for `evadeTime` s: to the FAR END of its depths (the charges are set to the depth the last echo gave), the ship's bearing turned through `beam` rad (beam-on:
//                out of its track, the side it is already turning to), at `sprint` m/s, and no torpedo fired or ping sent (the boat is not aiming while it runs)
//   OTHERWISE    the inner tactician, exactly -- and the pings it is shown are kept from it while a ship is overhead (they would draw it toward the ship)
//
// What it does not know, said plainly: where the charges are (no splash is heard in this arena), the ship's heading, or when the pattern is rolled.
// Pure: no DOM, no Math.random, no clock. One per duel (it has memory).
"use strict";
export const EVASION_DEFAULTS = Object.freeze({ overhead: 0.25, pingMemory: 10, evadeTime: 20, beam: Math.PI / 2, sprint: 4.5, depthMin: 15, depthMax: 45 });
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** The knuckle's order for a boat at `self` with the ship at relative bearing `bearing`: { depth, heading, speed }. Pure. */
export function knuckleOf(self, bearing, P = EVASION_DEFAULTS) {
    const depth = Math.abs(self.depth - P.depthMin) > Math.abs(P.depthMax - self.depth) ? P.depthMin : P.depthMax;   // the far end
    const side = bearing >= 0 ? -1 : 1;   // the ship to starboard (a positive bearing) -> turn to port, out of its way; and the other way about
    return { depth, heading: wrap(self.heading + bearing + side * P.beam), speed: P.sprint };
}

/** Wrap a tactician (obs -> command) with the knuckle. */
export function withChargeEvasion(inner, opts = {}) {
    const P = { ...EVASION_DEFAULTS, ...opts };
    let lastPing = -1e9, until = -1, order = null;
    const decide = (obs) => {
        const t = obs.t, s = obs.self;
        if ((obs.pings || []).length) lastPing = t;
        const ship = (obs.contacts || []).filter((c) => c.kind === "boat" && Number.isFinite(c.elevation)).sort((a, b) => b.snr - a.snr)[0];
        const overhead = ship && ship.elevation >= P.overhead;
        if (overhead && t - lastPing <= P.pingMemory) { until = t + P.evadeTime; order = knuckleOf(s, ship.bearing, P); }
        // the inner tactician is asked every look (its memory runs on), shown no pings while a ship is overhead
        const cmd = inner(overhead ? { ...obs, pings: [] } : obs) || {};
        if (t < until && order) return { depth: order.depth, heading: order.heading, speed: order.speed, fire: false, ping: false, evading: true };
        return cmd;
    };
    decide.params = P;
    return decide;
}
export function reportLines() {
    const P = EVASION_DEFAULTS;
    return [`[subChargeEvasion] with a ping heard in ${P.pingMemory} s and the ship ${P.overhead} rad or more overhead: for ${P.evadeTime} s to the far end of ${P.depthMin}-${P.depthMax} m, beam-on (${(P.beam * 180 / Math.PI).toFixed(0)} deg off its bearing) at ${P.sprint} m/s, holding fire`];
}
