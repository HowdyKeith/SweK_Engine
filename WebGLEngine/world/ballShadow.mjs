// WebGLEngine/world/ballShadow.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/ballShadow-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 8 (committed at 402b222a2, before this file existed).
//
// THE SHADOW OF A BALL ON FLAT GROUND, in plain arithmetic: the share of the sun's disc it covers from a place, with the sun's own soft edge, and the share of the sky it hides (h r^2 / d^3, exact for a sky of one brightness). render/rainGardenGpu.mjs has
// it again in WGSL. Centimetres; the ground is y = 0. No node import, no DOM.
"use strict";
import { CLOUDS } from "./cloudSky.mjs";

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
/** The share of the sun's light a ball { c, r } takes from the ground at (x, z), for a look `foot` cm across; sunDir points to the sun. The edge falls in a straight line over the wider of the sun's width and the look's; the last factor keeps what the whole shadow takes the same, however soft it is. */
export function sunHidden(ball, sunDir, x, z, foot = 0) {
    const vx = ball.c[0] - x, vy = ball.c[1], vz = ball.c[2] - z, s = vx * sunDir[0] + vy * sunDir[1] + vz * sunDir[2]; if (s <= 0) return 0;
    const px = vx - s * sunDir[0], py = vy - s * sunDir[1], pz = vz - s * sunDir[2], w = Math.max(CLOUDS.sunR * s, foot / 2, 1e-6), k = w / ball.r; return clamp((ball.r + w - Math.sqrt(px * px + py * py + pz * pz)) / (2 * w), 0, 1) * (k < 1 ? 1 / (1 + (k * k) / 3) : (6 * k) / (1 + k) ** 3);
}
/** The share of an even sky's light it takes. */
export function skyHidden(ball, x, z) { const vx = ball.c[0] - x, vz = ball.c[2] - z, h = ball.c[1], q = vx * vx + h * h + vz * vz; return clamp((h * ball.r * ball.r) / (q * Math.sqrt(q)), 0, 1); }
/** The shadow of `ball` under W.sky (world/cloudSky.mjs's skyAtTime, or null for the plain overcast), for rainGarden's W.shade and the card: { ball, open, sun (the two lights, in lightOn's units), lost(x, z, foot): how much of lightOn is gone there }. No ball, no shadow: null. */
export function shadeOf(ball, sky = null) {
    if (!ball) return null; if (!(ball.c[1] >= ball.r)) throw new Error(`shadeOf: a ball ${ball.r} cm round at ${ball.c[1]} cm -- it must be above the ground`);
    const open = sky ? sky.sky.open : 1, sun = sky ? Math.max(0, sky.light - open) : 0, dir = sky ? sky.sky.sunDir : null; return { ball, open, sun, lost: (x, z, foot) => open * skyHidden(ball, x, z) + (sun > 0 ? sun * sunHidden(ball, dir, x, z, foot) : 0) };
}
