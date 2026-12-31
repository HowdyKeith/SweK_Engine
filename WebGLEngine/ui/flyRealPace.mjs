// WebGLEngine/ui/flyRealPace.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyReal-selfcheck.mjs
//
// WHEN fly-real.html DRAWS, HOW FINELY, AND FROM WHERE (registered first: docs/fly-real.md, sections 2.3 and 2.4). Pure: no DOM, no clock of its own, no random source; every call is handed the time.
//
//   createPace({ fixed })          next(now, moving) says what to do with this animation frame:
//                                    live      something moved: draw it once, now
//                                    settle    nothing moved: add one more light sample; `share` is how much of the average to show
//                                    none      nothing moved and the average is finished: draw nothing at all
//                                    wait      this screen refreshes faster than the fly needs
//                                  Late frames lower `level`; it does not come back up by itself, so the picture does not swing to and fro.
//   finenessOf(w, h, level)        { scale, hair }: how much finer than the canvas a moving fly is drawn, and whether its small bristles are
//   canvasOf(cssW, cssH, dpr)      the canvas's size in its own pixels (never more than MOST of them)
//   createStretch()                gives one stretch of a state a name, a start and a seed, whatever rounding does to the start the drive reports
//   VIEWS, cameraOf(view, aspect, lift, size)   where the camera stands: { eye, at, fov }
"use strict";

export const SAMPLES = 32;            // light samples in a finished picture
export const SHOW_FROM = 5;           // the average is shown from this sample on, a little more with each, until half of them are in
export const MIN_GAP_MS = 11.5;       // no more than about 85 pictures a second, whatever the screen can do
export const LATE_MS = 21;            // a moving fly whose pictures come further apart than this (the median of WATCH of them) is drawn one level more simply
export const WATCH = 24;
export const LEVELS = 5;
export const MOST = 2.5e6;            // canvas pixels
const smooth = (x) => { const u = x < 0 ? 0 : x > 1 ? 1 : x; return u * u * (3 - 2 * u); };

export function createPace({ fixed = null, samples = SAMPLES } = {}) {
    let level = fixed ?? 0, last = -Infinity, before = -1, gaps = [], n = 0;
    return {
        next(now, moving) {
            if (now - last < MIN_GAP_MS) return { draw: "wait", level, n };
            if (!moving && n >= samples) return { draw: "none", level, n };
            last = now;
            if (!moving) { before = -1; gaps.length = 0; n++; return { draw: "settle", level, n, share: smooth((n - SHOW_FROM + 1) / (samples / 2 - SHOW_FROM + 1)) }; }
            if (before >= 0 && fixed === null) { gaps.push(now - before); if (gaps.length >= WATCH) { const m = gaps.slice().sort((a, b) => a - b)[WATCH >> 1]; gaps.length = 0; if (m > LATE_MS && level < LEVELS - 1) level++; } }
            before = now; n = 0; return { draw: "live", level, n };
        },
        /** The picture has to be begun again (another size, another view). */
        restart() { n = 0; }, get level() { return level; }, get samples() { return n; }, get finished() { return n >= samples; },
    };
}

// a small picture was drawn at twice its size until docs/fly-real-light.md: one and a half times looks nearly the same and is little more than half the dots
export function finenessOf(w, h, level = 0) {
    const px = w * h, k = Math.min(4, level), scale = px <= 0.35e6 ? [1.5, 1.25, 1, 1, 0.75][k] : (px <= 0.9e6 ? 1.5 : 1) * [1, 0.75, 0.5, 0.5, 0.375][k];
    return { scale: Math.max(0.5, scale), hair: level < 3 };
}
export function canvasOf(cssW, cssH, dpr = 1) {
    const w = Math.max(2, cssW), h = Math.max(2, cssH), r = Math.min(Math.max(1, dpr || 1), 2, Math.sqrt(MOST / (w * h))); return { w: Math.max(2, Math.round(w * r)), h: Math.max(2, Math.round(h * r)) };
}

/** A state goes on for as long as its name and gait stay the same and its start has not moved by more than a few milliseconds. */
export function createStretch() {
    let cur = null, count = 0;
    return (s) => { if (!cur || cur.state !== s.state || cur.gait !== s.gait || Math.abs(cur.t0 - s.t0) > 8) cur = { state: s.state, gait: s.gait, t0: s.t0, id: `${s.state}#${++count}`, seed: Math.round(s.t0 / 50) | 0 }; return cur; };
}

// az is measured from straight ahead of the fly toward its left, el up from the ground; `at` is what the camera looks at, `fov` the height of the picture in degrees at DISTANCE mm
export const DISTANCE = 20;
export const VIEWS = Object.freeze({
    panel: Object.freeze({ az: 0.725, el: 0.474, fov: 10.9, at: [-0.44, 0, 0.90], follow: 0.72 }),
    whole: Object.freeze({ az: 0.756, el: 0.357, fov: 10.8, at: [-0.44, 0.02, 0.94], follow: 0.72 }),
    head: Object.freeze({ az: 0.62, el: 0.24, fov: 4.6, at: [0.62, 0.05, 1.18], follow: 1 }),
    side: Object.freeze({ az: 1.5508, el: 0.09, fov: 9.6, at: [-0.52, 0, 0.92], follow: 0.72 }),
    front: Object.freeze({ az: 0.10, el: 0.14, fov: 9.2, at: [0, 0, 0.92], follow: 0.72 }),
    above: Object.freeze({ az: 0.42, el: 1.40, fov: 12.5, at: [-0.55, 0, 0.6], follow: 0.2 }),
});
export const EL = Object.freeze([0.02, 1.5]), FOV = Object.freeze([1.2, 24]);
/** The camera of a view. A picture taller than it is wide is taken from further off, so that the whole width of the fly is in it; and the camera goes up with a flying fly, most of the way. For a fly of another `size` it looks at the same
 *  spot of its body and shows the same millimetres, so a smaller fly looks smaller. */
export function cameraOf(v, aspect, lift = 0, size = 1) {
    const at = [v.at[0] * size, v.at[1] * size, v.at[2] * size + v.follow * lift], c = Math.cos(v.el), d = [c * Math.cos(v.az), c * Math.sin(v.az), Math.sin(v.el)];
    return { eye: at.map((x, k) => x + d[k] * DISTANCE), at, fov: Math.min(40, v.fov * Math.max(1, 1.55 / Math.max(0.2, aspect))) };
}
