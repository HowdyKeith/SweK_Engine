// WebGLEngine/render/flyGlow.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyAvatarR-selfcheck.mjs
//
// THE CIRCUIT'S GLOW ON THE BODY (registered before this was written: docs/fly-avatar-r.md, section 2.2, RB1 to RB5). A trained fly of round 5 is the 42 real cells of
// brain/gfVisualTopology.mjs (20 LC4, 20 LPLC2, 2 Giant Fiber); render/flyTrainedEpisodes.json holds each tick's 42 activities. This module turns those into three numbers a tick,
// 0 to 1, and the numbers into the `tint` option of render/flyPaint.mjs.
//
//   RULE_LINES                  the rule, as lines a page shows
//   GROUPS                      { eyeL, eyeR, thorax }: the cell indices each number is the mean of (the gate re-derives them from the topology's sides and types)
//   glowOf(units)               { eyeL: [..], eyeR: [..], thorax: [..] } per tick, from an episode's per-tick activities (thousandths, 42 a tick), or null for no activities
//   tintOf(g, k)                the `tint` map for tick k of a glow: { "eye:L": [r, g, b, amount], "eye:R": .., "thorax": .. }
//   GLOW_COLOUR, AMOUNT         the colour a part moves toward and the most it moves (0.65 of the way)
//
// THE RULE IS MINE, AND SAID SO ON THE PAGE. The left eye is lit by the left-side LC4 and LPLC2 cells, the right eye by the right-side ones, the thorax by the two Giant Fibers. Each is the
// mean of its cells' activity on that tick, divided by the largest such mean over the episode, then square-rooted so a quiet tick still shows. The eyes are where the optic cells are and the
// thorax is where the Giant Fibers' descending axons run; nothing says a real fly lights up, and this is a picture of a trained network's numbers, not of a fly's brain.
// Pure arithmetic: no I/O, no clock, no random source.
"use strict";

export const GROUPS = Object.freeze({
    eyeL: Object.freeze([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39]),
    eyeR: Object.freeze([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]),
    thorax: Object.freeze([40, 41]),
});
export const UNITS = 42;
export const GLOW_COLOUR = Object.freeze([0.30, 0.95, 1.00]);
export const AMOUNT = 0.65;
export const PARTS = Object.freeze({ eyeL: "eye:L", eyeR: "eye:R", thorax: "thorax" });

export const RULE_LINES = Object.freeze([
    "the glow (a picture of the circuit's numbers, chosen by me, not anatomy):",
    "  left eye   = the mean activity of the 20 left-side LC4 and LPLC2 cells",
    "  right eye  = the same for the 20 right-side cells",
    "  thorax     = the mean of the two Giant Fiber cells",
    "each divided by its largest value over this episode, then square-rooted, 0 to 1",
    "a glow g moves the part's colour 0.65 g of the way to cyan",
    "only the trained real-circuit episodes (GF) have cells; the others do not glow",
]);

/** The three numbers a tick for an episode's activities (an array of 42-number arrays), or null when there are none. */
export function glowOf(units) {
    if (!Array.isArray(units) || units.length === 0) return null;
    const out = {};
    for (const key of Object.keys(GROUPS)) {
        const idx = GROUPS[key], mean = units.map((u) => { let s = 0; for (const i of idx) s += u[i]; return s / idx.length; });
        let top = 0; for (const m of mean) if (m > top) top = m;
        out[key] = mean.map((m) => (top > 0 ? Math.sqrt(m / top) : 0));
    }
    return out;
}

/** The tint map of one tick of a glow (a `glowOf` result). */
export function tintOf(glow, k) {
    const t = {};
    for (const key of Object.keys(PARTS)) t[PARTS[key]] = [GLOW_COLOUR[0], GLOW_COLOUR[1], GLOW_COLOUR[2], AMOUNT * glow[key][k]];
    return t;
}
