// WebGLEngine/world/cloudSky.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/cloudSky-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 6 (committed at b8e337d60, before this file existed).
//
// CLOUDS FOR THE RAIN GARDEN, AS PURE FUNCTIONS. Broken cloud at 1.2 km and a thin veil at 5 km drift with the wind over a clear sky with a sun, and the light on the ground follows the share of the sun that comes through. This is the ANSWER KEY; render/rainGardenGpu.mjs has it in
// WGSL. The layout (two sheets of noise seen from below, shaded by looking a little way toward the sun) follows vendor/web-ocean/js/wgsl/sky.js (MIT, Maksymilian Dendura); no line of it is copied. The clouds' size and softness were picked so that their shadows are as long and as
// soft-edged as measured ones (Lappalainen 2017). Every brightness is chosen. Units: kilometres and seconds up there; light 1 is the old overcast's on the ground. No node import, no DOM.
"use strict";
import { fbm, hash3, survives, GARDEN } from "./rainGarden.mjs";

export const CLOUDS = Object.freeze({
    earth: 6371, low: 1.2, high: 5, wave: 1.3, octaves: 6, soft: 0.2, sigma: 10, lowSeed: 1301, veilWave: 9, veilOctaves: 4, veilFrom: 0.5, veilSoft: 0.4, veilSigma: 0.7, veilSeed: 1501, field: 50,
    gust: 5, lowGain: 2.5, highGain: 3.5, sunUp: 35, sunR: 0.00465, open: 0.57, sun: 1.43, thick: 0.12, taps: Object.freeze([0.06, 0.2, 0.5]), tapShare: Object.freeze([0.6, 0.9, 1]), haze: 40, glow: 0.2, dazzle: 40, spread: 0.115, nodes: Object.freeze([-1.2816, -0.5244, 0, 0.5244, 1.2816]),   // the low noise's standard deviation; the middles of five equal shares of a bell curve
    blue: Object.freeze([0.646, 1.042, 1.719]), white: GARDEN.skyTint, unit: GARDEN.zenith * (7 / 9),
    at: Object.freeze([0, 0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 0.98, 1]), above: Object.freeze([1, 0.737, 0.656, 0.606, 0.567, 0.533, 0.501, 0.468, 0.433, 0.396, 0.344, 0.263, -0.1]),   // the noise's value above which this share of the sheet lies
});
const C = CLOUDS, clamp = (x, a, b) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t;

/** How far (km) a look with upward part s goes before it meets the sheet H km up, over a round earth. */
export const reach = (s, H) => { const q = H * (2 * C.earth + H); return q / (Math.sqrt(C.earth * C.earth * s * s + q) + C.earth * s); };
/** The noise's value at which cloud begins, for a cover: where the cloud is one optical depth thick, the share of the sheet inside is the cover. */
export function edgeFor(cover) { let i = 1; while (i < C.at.length - 1 && cover > C.at[i]) i++; return mix(C.above[i - 1], C.above[i], (cover - C.at[i - 1]) / (C.at[i] - C.at[i - 1])) - C.soft / C.sigma; }

/**
 * A sky: cover (0 to 1), speed (the wind at 2 m, m/s) blowing toward [x, z] (length 1), seed (where in the cloud field it starts, and where the sun stands unless sunAz, degrees from +x toward +z, is given), sunUp (degrees). `low` and `veil` are where the sheets begin; `at0`: when they are there.
 */
export function makeSky({ cover = 0.5, speed = 4, toward = [1, 0], seed = 1, sunAz = null, sunUp = C.sunUp, low = null, veil = null, at0 = 0 } = {}) {
    for (const [k, x, lo, hi] of [["cover", cover, 0, 1], ["speed", speed, 0, 60], ["sunUp", sunUp, 5, 90]]) if (!(Number.isFinite(x) && x >= lo && x <= hi)) throw new Error(`makeSky: ${k} ${x} -- a number from ${lo} to ${hi}`);
    if (!Number.isInteger(seed)) throw new Error(`makeSky: seed ${seed} -- a whole number`); if (!(Math.abs(Math.hypot(...toward) - 1) < 1e-6)) throw new Error(`makeSky: toward ${toward} -- a direction of length 1`);
    const a = sunAz === null ? 2 * Math.PI * hash3(seed, 61, 90) : (sunAz * Math.PI) / 180, e = (sunUp * Math.PI) / 180, grey = cover ** 4, from = (i) => C.field * hash3(seed, i, 90), move = (gain) => toward.map((x) => (x * (C.gust + gain * speed)) / 1000);
    return { cover, speed, toward, seed, sunAz, sunUp, at0, edge: edgeFor(cover), grey, open: mix(C.open, 1, grey), sun: C.sun * (1 - grey), sunDir: [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)], low: low || [from(62), from(63)], veil: veil || [from(64), from(65)], lowMove: move(C.lowGain), veilMove: move(C.highGain) };
}
/** The same clouds under another wind or cover from time t on: nothing jumps but what was asked for. */
export function changeSky(sky, changes, t) { const p = placesAt(sky, t); return makeSky({ cover: sky.cover, speed: sky.speed, toward: sky.toward, seed: sky.seed, sunAz: sky.sunAz, sunUp: sky.sunUp, ...changes, low: p.low, veil: p.veil, at0: t }); }
/** What part of each sheet is straight overhead at time t (km). */
export const placesAt = (sky, t) => ({ low: sky.low.map((x, i) => x - sky.lowMove[i] * (t - sky.at0)), veil: sky.veil.map((x, i) => x - sky.veilMove[i] * (t - sky.at0)) });

const lowNoise = (x, z, foot) => fbm(x, z, C.lowSeed, C.octaves, C.wave, foot), dense = (sky, n) => clamp((n - sky.edge) / C.soft, 0, 1);
/** How much of the low cloud's noise a footprint `foot` km across cannot tell apart, as a standard deviation. A wide look must average cloud and gap over it: to blur the noise first and then ask "cloud or not" turns far broken cloud into an even haze. */
export function unseen(foot) { let lost = 0, all = 0, amp = 0.5, w = C.wave; for (let o = 0; o < C.octaves; o++) { const k = survives(w, foot); lost += amp * amp * (1 - k * k); all += amp * amp; amp *= 0.55; w *= 0.47; } return C.spread * Math.sqrt(lost / all); }
/** How dense the low cloud is at a place of its sheet, 0 to 1, for a footprint `foot` km across; and the veil. */
export const lowAt = (sky, x, z, foot = 0) => dense(sky, lowNoise(x, z, foot));
export const veilAt = (x, z, foot = 0) => clamp((fbm(x, z, C.veilSeed, C.veilOctaves, C.veilWave, foot) - C.veilFrom) / C.veilSoft, 0, 1);

const DISC = [[0, 0], ...[0, 1, 2, 3, 4, 5].map((i) => [0.75 * Math.cos((i * Math.PI) / 3), 0.75 * Math.sin((i * Math.PI) / 3)])];
/** The share of the sun's light that comes through the clouds to the garden at time t, over seven points of its disc. `veiled` false: the low cloud alone. */
export function sunSeen(sky, t, veiled = true) {
    const d = sky.sunDir, h = Math.hypot(d[0], d[2]), p = placesAt(sky, t); let sum = 0;
    for (const [u, v] of DISC) {
        const x = d[0] + (C.sunR * (-u * d[2] - v * d[0] * d[1])) / h, y = d[1] + C.sunR * v * h, z = d[2] + (C.sunR * (u * d[0] - v * d[2] * d[1])) / h, l = Math.sqrt(x * x + y * y + z * z), a = reach(y / l, C.low) / l, b = reach(y / l, C.high) / l;
        sum += Math.exp(-C.sigma * lowAt(sky, p.low[0] + a * x, p.low[1] + a * z) - (veiled ? C.veilSigma * veilAt(p.veil[0] + b * x, p.veil[1] + b * z) : 0));
    }
    return sum / DISC.length;
}
/** The sky at time t, for rainGarden's W.sky and the card: { sky, low, veil (what is overhead), seen (the sun's share), light (on the ground, 1 is the old overcast's), colour(d, foot) }. `light` given: the ground's light is that instead. */
export function skyAtTime(sky, t, light = null) {
    const p = placesAt(sky, t), seen = sky.sun > 0 ? sunSeen(sky, t) : 0, at = { sky, low: p.low, veil: p.veil, seen, light: light === null ? sky.open + sky.sun * seen : light }; at.colour = (d, foot) => cloudColour(at, d, foot); return at;
}
/** The sky's linear colour [r, g, b] along the unit direction d (its upward part taken as at least 0), for a look `foot` radians across: clear sky, the veil before it, the low cloud before that, the sun's disc, and haze over all of it far off. */
export function cloudColour(at, d, foot) {
    const { sky, low, veil } = at, D = sky.sunDir, s = Math.max(0, d[1]), a = reach(s, C.low), b = reach(s, C.high), ma = Math.max(0.03, s + a / C.earth), mb = Math.max(0.03, s + b / C.earth), ang = Math.acos(clamp(d[0] * D[0] + s * D[1] + d[2] * D[2], -1, 1)), glow = Math.exp(-ang / C.glow), f = 1 - s;
    const x = low[0] + a * d[0], z = low[1] + a * d[2], wide = (foot * a) / ma, n = lowNoise(x, z, wide), blur = unseen(wide), v = veilAt(veil[0] + b * d[0], veil[1] + b * d[2], (foot * b) / mb), thin = 1 - Math.exp((-C.veilSigma * v) / Math.max(0.2, mb));
    const clear = C.unit * (sky.open * (0.42 + 0.55 * f * f * f) + sky.sun * 0.55 * glow), milk = C.unit * (sky.open * 0.95 + sky.sun * (0.25 + 0.6 * glow)), haze = C.unit * (sky.open * mix(0.95, 3 / 7, sky.grey) + sky.sun * 0.2), hazy = 1 - Math.exp(-a / C.haze); let cloud = 0, open = 0;
    const near = n + C.nodes[4] * blur > sky.edge && sky.sun > 0 ? [0, 1, 2].map((i) => { const k = (0.5 * C.taps[i]) / D[1]; return lowNoise(x + D[0] * k, z + D[2] * k, Math.max(wide, 0.02 * (i + 1))); }) : [0, 0, 0];
    for (const u of C.nodes) {
        const m = n + u * blur, e = dense(sky, m), tau = (C.sigma * e) / ma, clear = Math.exp(-tau); let deep = 0.5 * e; for (let i = 0; i < 3; i++) deep += C.tapShare[i] * dense(sky, near[i] + u * blur); open += clear / 5;
        cloud += ((1 - clear) / 5) * C.unit * (sky.open * mix(1, (3 / 7) * (1 + 2 * s), sky.grey) * (1.28 - 0.56 * m) * (1 - 0.3 * (1 - sky.grey) * e) + (sky.sun * (0.75 + 0.6 * glow)) / (1 + C.thick * C.sigma * deep));
    }
    const q = Math.min(1, (2 * C.sunR) / foot), disc = sky.sun > 0 ? clamp((C.sunR + foot / 2 - ang) / foot, 0, 1) * q * q * Math.min(1, C.dazzle * open * Math.exp(-C.veilSigma * v)) * (1 - hazy) : 0;
    return [0, 1, 2].map((k) => mix(mix(mix(clear * C.blue[k], milk * C.white[k], thin) * open + cloud * C.white[k], haze * C.white[k], hazy), 1.2, disc));
}
