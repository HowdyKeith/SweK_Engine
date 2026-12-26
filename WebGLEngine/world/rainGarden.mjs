// WebGLEngine/world/rainGarden.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/rainGarden-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 1 (committed at 9a5958710, before this file existed).
//
// THE RAIN GARDEN, AS PURE FUNCTIONS. Soil and moss, an overcast sky with moving cloud, falling drops, the film of water they leave, and the rings where they land. `look` is the ANSWER KEY: the colour along one
// direction with no renderer. render/rainGardenGpu.mjs is the same world in WGSL, and a gate holds the two together. Units: centimetres, seconds, millimetres for drops and water; the world is +y up. No node import, no DOM,
// no Math.random: a seed and a time give the same rain everywhere. The physics is from memory and named in the note's 1.2; what is only chosen is named there too.
"use strict";

export const GARDEN = Object.freeze({
    exposure: 0.01, rainHalf: 60, rainTop: 90, dMin: 0.5, dMax: 6, n0: 8000,          // the rain falls in a box 120 x 120 x 90 cm about the origin; the ground goes on for ever
    water: 4 / 3, fullFilm: 0.1, drainTau: 20, gridCell: 1, puddleBand: 0.3,          // mm of film that wets the soil fully; seconds; cm; mm over which a puddle fills
    zenith: 0.72, dropPass: 0.94, groundMean: 0.12,                                   // linear luminance of the zenith; the share of light a drop passes; the mean albedo a drop sees below it
    soilLow: Object.freeze([0.060, 0.042, 0.028]), soilHigh: Object.freeze([0.36, 0.28, 0.20]), moss: Object.freeze([0.045, 0.10, 0.022]), skyTint: Object.freeze([0.96, 0.99, 1.05]),
    ringCell: 4, ringSlots: 2, ringSpeed: 23, ringLife: 0.35, ringWave: 1.7, ringWidth: 0.9, ringReach: 8, ringSlope: 0.5,
    ballAlbedo: Object.freeze([0.06, 0.05, 0.05]), farthest: 1e5, glowDeg: 15,                             // a lightning flash's glow falls by 1/e in this angle (world/stormLight.mjs)
});
const G = GARDEN;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t);
const need = (name, what, x, lo, hi) => { if (!(Number.isFinite(x) && x >= lo && x <= hi)) throw new Error(`${name}: ${what} ${x} -- a number from ${lo} to ${hi}`); };

// ---- noise ------------------------------------------------------------------------------------------------------------------------------------------------------

/** Three whole numbers to [0, 1), by 32-bit integer steps alone, so WGSL's u32 gives the same number. */
export function hash3(a, b, c) {
    let h = (Math.imul(a | 0, 0x8da6b343) ^ Math.imul(b | 0, 0xd8163841) ^ Math.imul(c | 0, 0xcb1ab31f)) >>> 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x846ca68b) >>> 0; h = (h ^ (h >>> 16)) >>> 0;
    return (h >>> 8) / 16777216;
}
/** Smooth noise in [0, 1) on the unit lattice. */
export function valueNoise(x, y, s) {
    const ix = Math.floor(x), iy = Math.floor(y), u = smooth(x - ix), v = smooth(y - iy);
    return mix(mix(hash3(ix, iy, s), hash3(ix + 1, iy, s), u), mix(hash3(ix, iy + 1, s), hash3(ix + 1, iy + 1, s), u), v);
}
/** How much of a pattern of wavelength `wave` survives a footprint `foot` across: 1 when the footprint is a quarter of it, 0 from half of it up. */
export const survives = (wave, foot) => clamp(wave / (2 * foot + 1e-9) - 1, 0, 1);
/** Octaves of noise about 0.5, from wavelength `wave` down, each faded as the footprint outgrows it (so far ground goes smooth and does not sparkle). */
export function fbm(x, y, s, octaves, wave, foot) {
    let sum = 0, amp = 0.5, tot = 0, w = wave;
    for (let o = 0; o < octaves; o++) { const k = survives(w, foot); if (k > 0) sum += amp * k * (valueNoise(x / w, y / w, s + o * 17) - 0.5); tot += amp; amp *= 0.55; w *= 0.47; }
    return 0.5 + sum / tot;
}
/** Linear light to the stored value (the sRGB curve), and a stored colour's luminance (the fly's eye reads stored values: flyEngineView.lumaOf's weights). */
export const encode = (v) => { v = clamp(v, 0, 1); return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; };
export const lumaOf = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

// ---- water on soil ----------------------------------------------------------------------------------------------------------------------------------------------

/** The share of unpolarised light a flat water surface reflects, for the cosine of the angle from its normal, seen from the air. */
export function fresnel(c, n = G.water) { const t = Math.sqrt(Math.max(0, 1 - (1 - c * c) / (n * n))), a = (c - n * t) / (c + n * t), b = (t - n * c) / (t + n * c); return 0.5 * (a * a + b * b); }
/** The same for light from every side (cosine weighted), and the share of light from below that the surface sends back down (it follows from the first: 1 - (1 - Rd) / n^2). */
export const DIFFUSE_REFLECT = (() => { let s = 0; const N = 2000; for (let i = 0; i < N; i++) { const c = (i + 0.5) / N; s += fresnel(c) * 2 * c / N; } return s; })();
export const TRAPPED = 1 - (1 - DIFFUSE_REFLECT) / (G.water * G.water);
/** The albedo of soaked ground from its dry albedo (Lekner and Dorf 1988): light goes in once and is trapped and offered to the soil again and again. The mirror part is not in it. */
export const wetAlbedo = (a) => (1 - DIFFUSE_REFLECT) * a * (1 - TRAPPED) / (1 - TRAPPED * a);

// ---- the rain ---------------------------------------------------------------------------------------------------------------------------------------------------

/** Marshall and Palmer's slope, per mm, at R mm/h. */
export const slopeOf = (R) => 4.1 * Math.pow(R, -0.21);
/** A drop's fall speed, cm/s, for its diameter in mm (Atlas, Srivastava and Sekhon 1973; never under half a metre a second). */
export const speedOf = (D) => 100 * Math.max(0.5, 9.65 - 10.3 * Math.exp(-0.6 * D));
/** Drops in a cubic metre between dMin and dMax. */
export const dropsPerCubicMetre = (R) => { const L = slopeOf(R); return (G.n0 / L) * (Math.exp(-L * G.dMin) - Math.exp(-L * G.dMax)); };
/**
 * The rain at `R` mm/h (0 for none) from a seed: a fixed set of drops, each falling round and round through the box at its own speed and landing somewhere new each time. Returns { R, seed, n, D (mm), v (cm/s), phase, wind }.
 * wind: null, or [x, z] in cm/s, how fast every drop drifts as it falls (it lands where it would have landed without).
 */
export function makeRain(R, seed = 1, wind = null) {
    need("makeRain", "R (mm/h)", R, 0, 200);
    if (!Number.isInteger(seed)) throw new Error(`makeRain: seed ${seed} -- a whole number`); if (wind) for (const x of wind) need("makeRain", "wind (cm/s)", x, -5000, 5000);
    const vol = Math.pow((2 * G.rainHalf) / 100, 2) * (G.rainTop / 100), n = R > 0 ? Math.round(dropsPerCubicMetre(R) * vol) : 0, D = new Float64Array(n), v = new Float64Array(n), phase = new Float64Array(n);
    if (n) { const L = slopeOf(R), e0 = Math.exp(-L * G.dMin), e1 = Math.exp(-L * G.dMax); for (let i = 0; i < n; i++) { D[i] = -Math.log(e0 + (e1 - e0) * hash3(i, 1, seed)) / L; v[i] = speedOf(D[i]); phase[i] = hash3(i, 2, seed); } }
    return { R, seed, n, D, v, phase, wind: wind && (wind[0] || wind[1]) ? [wind[0], wind[1]] : null };
}
const placeX = (rain, i, k) => (2 * hash3(i, k + 11, rain.seed + 3) - 1) * G.rainHalf, placeZ = (rain, i, k) => (2 * hash3(i, k + 11, rain.seed + 5) - 1) * G.rainHalf;
const wrap = (x) => x - 2 * G.rainHalf * Math.floor((x + G.rainHalf) / (2 * G.rainHalf));
/** Drop i at time t: where it is at the START of a frame ({ x, y, z }); over the frame it falls v x exposure, straight down or drifting with rain.wind. A drop that drifts out of one side of the box comes in at the other. */
export function dropAt(rain, i, t, out = {}) {
    const c = (t * rain.v[i]) / G.rainTop + rain.phase[i], k = Math.floor(c); out.x = placeX(rain, i, k); out.z = placeZ(rain, i, k); out.y = G.rainTop * (1 - (c - k));
    if (rain.wind) { const left = out.y / rain.v[i]; out.x = wrap(out.x - rain.wind[0] * left); out.z = wrap(out.z - rain.wind[1] * left); } return out;
}
/** Calls f(x, z, D, time) for every drop that lands in (t0, t1]. */
export function landings(rain, t0, t1, f) {
    for (let i = 0; i < rain.n; i++) {
        const p = rain.v[i] / G.rainTop, a = Math.floor(t0 * p + rain.phase[i]), b = Math.floor(t1 * p + rain.phase[i]);
        for (let k = a; k < b; k++) f(placeX(rain, i, k), placeZ(rain, i, k), rain.D[i], (k + 1 - rain.phase[i]) / p);
    }
}
/** A drop's volume in cubic centimetres. */
export const dropVolume = (D) => (Math.PI / 6) * Math.pow(D / 10, 3);
/** The stored grey of a drop seen along a direction whose upward part is `up`: it shows the half-sphere about the line of sight, so part sky and part ground. */
export function dropGrey(up, lit = 1) { const s = 0.5 + Math.asin(clamp(up, -1, 1)) / Math.PI; return encode(G.dropPass * G.zenith * (7 / 9) * (s + (1 - s) * G.groundMean) * lit); }

// ---- the ground's water: a grid of film depth over the rain's box, and the rings -----------------------------------------------------------------------------------

export const GRID = Math.round((2 * G.rainHalf) / G.gridCell);
/** Film depth, mm, one number a square centimetre. */
export function makeWater(film = 0) { need("makeWater", "film (mm)", film, 0, 100); return new Float32Array(GRID * GRID).fill(film); }
/** The film a steady rain keeps on ground that drains with the time constant: R mm/h x 20 s. */
export const steadyFilm = (R) => (R / 3600) * G.drainTau;
/** One step of the film: it drains, and each landing adds its water over the patch it splashes. */
export function stepWater(water, rain, t0, t1) {
    if (!(t1 >= t0)) throw new Error(`stepWater: from ${t0} to ${t1} -- time goes forward`);
    const k = Math.exp(-(t1 - t0) / G.drainTau); for (let i = 0; i < water.length; i++) water[i] *= k;
    if (rain) landings(rain, t0, t1, (x, z, D) => {
        const r = Math.max(0.6, 0.35 * D), lo = (c) => clamp(Math.floor((c - r + G.rainHalf) / G.gridCell), 0, GRID - 1), hi = (c) => clamp(Math.floor((c + r + G.rainHalf) / G.gridCell), 0, GRID - 1), i0 = lo(x), i1 = hi(x), j0 = lo(z), j1 = hi(z);
        const add = (10 * dropVolume(D)) / ((i1 - i0 + 1) * (j1 - j0 + 1) * G.gridCell * G.gridCell);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) water[j * GRID + i] += add;
    });
    return water;
}
/** The film at a place, mm, smoothly between the grid's squares; past the box, the edge's. */
export function filmAt(water, x, z) {
    if (!water) return 0;
    const u = (x + G.rainHalf) / G.gridCell - 0.5, v = (z + G.rainHalf) / G.gridCell - 0.5, i = Math.floor(u), j = Math.floor(v), g = (p, q) => water[clamp(q, 0, GRID - 1) * GRID + clamp(p, 0, GRID - 1)];
    return mix(mix(g(i, j), g(i + 1, j), u - i), mix(g(i, j + 1), g(i + 1, j + 1), u - i), v - j);
}

export const RING_GRID = Math.round((2 * G.rainHalf) / G.ringCell), RING_WORDS = RING_GRID * RING_GRID * G.ringSlots * 4;
/** The rings: for each 4 cm square the two newest landings, as [x, z, the time it landed, D] each. */
export function makeRings() { const a = new Float64Array(RING_WORDS); for (let i = 0; i < RING_WORDS; i += 4) a[i + 2] = -1e6; return { cells: a, next: new Uint8Array(RING_GRID * RING_GRID) }; }
/** Adds the landings of (t0, t1]. */
export function stepRings(rings, rain, t0, t1) {
    if (rain) landings(rain, t0, t1, (x, z, D, at) => {
        const i = clamp(Math.floor((x + G.rainHalf) / G.ringCell), 0, RING_GRID - 1), j = clamp(Math.floor((z + G.rainHalf) / G.ringCell), 0, RING_GRID - 1), c = j * RING_GRID + i, o = 4 * (c * G.ringSlots + rings.next[c]);
        rings.cells[o] = x; rings.cells[o + 1] = z; rings.cells[o + 2] = at; rings.cells[o + 3] = D; rings.next[c] = (rings.next[c] + 1) % G.ringSlots;
    });
    return rings;
}
/** The rings with ages in place of times, as the card takes them. */
export function ringAges(rings, t, out = new Float32Array(RING_WORDS)) { const a = rings.cells; for (let i = 0; i < RING_WORDS; i += 4) { out[i] = a[i]; out[i + 1] = a[i + 1]; out[i + 2] = Math.min(1e6, t - a[i + 2]); out[i + 3] = a[i + 3]; } return out; }
/** The water's slope [along x, along z] at a place from every ring near it. `ages` is ringAges' list. */
export function ringSlopeAt(ages, x, z, foot) {
    const k = survives(G.ringWave, foot), out = [0, 0]; if (!ages || k <= 0) return out;
    const ci = Math.floor((x + G.rainHalf) / G.ringCell), cj = Math.floor((z + G.rainHalf) / G.ringCell);
    for (let j = Math.max(0, cj - 2); j <= Math.min(RING_GRID - 1, cj + 2); j++) for (let i = Math.max(0, ci - 2); i <= Math.min(RING_GRID - 1, ci + 2); i++) for (let s = 0; s < G.ringSlots; s++) {
        const o = 4 * ((j * RING_GRID + i) * G.ringSlots + s), age = ages[o + 2]; if (!(age >= 0 && age < G.ringLife)) continue;
        const dx = x - ages[o], dz = z - ages[o + 1], r = Math.sqrt(dx * dx + dz * dz); if (r >= G.ringReach || r < 1e-4) continue;
        const front = G.ringSpeed * age, u = (r - front) / G.ringWidth, q = 1 - age / G.ringLife, a = (k * G.ringSlope * Math.min(1.5, ages[o + 3] / 2) * q * q * Math.exp(-u * u) * Math.sin((2 * Math.PI * (r - front)) / G.ringWave)) / (1 + front / 2) / r;
        out[0] += a * dx; out[1] += a * dz;
    }
    return out;
}

// ---- what is seen -----------------------------------------------------------------------------------------------------------------------------------------------

/** The sky's linear luminance along a direction (up part taken as at least 0): the overcast sky, times cloud that drifts with time `t`. `foot` is the angle, radians, the look covers. */
export function skyAt(dx, dy, dz, t, foot) { const s = Math.max(0, dy), h = 1 / (s + 0.12); return ((G.zenith * (1 + 2 * s)) / 3) * (0.72 + 0.56 * fbm(dx * h + t * 0.02, dz * h, 901, 4, 1.4, foot * h * h * 1.2)); }
/** How bright a flash's glow is in direction d, as a share of its peak: 1/e for every glowDeg from the upright arc its channel stands in (L: world/stormLight.mjs's lightAt). */
export function glowAt(L, d) {
    const a = Math.max(0, d[0] * L.u[0] + d[2] * L.u[1]), el = Math.min(L.top, Math.atan2(Math.max(0, d[1]), a + 1e-6)), c = Math.cos(el), q = d[0] * c * L.u[0] + d[1] * Math.sin(el) + d[2] * c * L.u[1]; return Math.exp((-Math.acos(clamp(q, -1, 1)) * 180) / (Math.PI * G.glowDeg));
}
/** The sky in direction d with a flash's light in it: the cloud lit from inside, and the glow about the channel. Without a flash it is skyAt. */
export const skyLit = (d, t, foot, L) => { const s = skyAt(d[0], d[1], d[2], t, foot); return L ? s * (1 + L.cloud) + G.zenith * (7 / 9) * L.glow * glowAt(L, d) : s; };
/** The light on the ground and on what stands there, 1 for the plain overcast: the clouds' (W.sky, world/cloudSky.mjs's skyAtTime) and a flash's. */
export const lightOn = (W) => (W.sky ? W.sky.light : 1) + (W.flash ? W.flash.ground : 0);
/** The same at a place on the ground, for a look `foot` cm across: less what W.shade (world/ballShadow.mjs's shadeOf) and W.leaves (world/treeShade.mjs's treeShade) take. */
export const lightAt = (W, x, z, foot) => lightOn(W) - (W.shade ? W.shade.lost(x, z, foot) : 0) - (W.leaves ? W.leaves.lost(x, z, foot, W.shade) : 0);
/** The sky's linear colour in direction d: W.sky's clouds with a flash in them, or the plain overcast. */
export function skyColour(W, d, t, foot) { if (!W.sky) { const s = skyLit(d, t, foot, W.flash); return G.skyTint.map((k) => s * k); } const c = W.sky.colour(d, foot), L = W.flash; if (!L) return c; const g = G.zenith * (7 / 9) * L.glow * glowAt(L, d); return c.map((x, k) => x * (1 + L.cloud) + g * G.skyTint[k]); }
/** The dry soil's albedo at a place, linear [r, g, b]: earth of several shades, with moss, and a grit of a few millimetres. */
export function soilAt(x, z, foot) {
    const a = fbm(x, z, 11, 6, 9, foot), m = 0.85 * smooth(clamp((fbm(x, z, 71, 3, 40, foot) - 0.52) * 9, 0, 1)), t = clamp((a - 0.5) * 2.4 + 0.42, 0, 1), g = 1.5 * (0.55 + 0.9 * (a - 0.05));
    const grit = 0.4 + 1.2 * fbm(x, z, 211, 3, 0.4, foot);
    return [0, 1, 2].map((c) => grit * mix(mix(G.soilLow[c], G.soilHigh[c], t), G.moss[c] * g, m));
}
/** The low places, 0 to 1, where a puddle can lie. */
export const lowAt = (x, z, foot) => smooth(clamp((0.5 - fbm(x, z, 131, 3, 14, foot)) * 8 + 0.2, 0, 1));
/** The ground at a place: { film (mm), wet (0 to 1), pool (0 to 1) }. What a walking fly's circuits can ask. */
export function groundAt(W, x, z, foot = 0) { const film = filmAt(W.water, x, z), wet = clamp(film / G.fullFilm, 0, 1); return { film, wet, pool: smooth(clamp((film - G.fullFilm) / G.puddleBand, 0, 1)) * lowAt(x, z, foot) }; }
/** The linear colour of the pond's water at (x, z), seen along d: the sky, the predator or the tree mirrored, averaged over the slopes the look cannot tell apart, each by how far it faces the eye; and under it the bed (`soil`, its dry albedo) through dark water. `q`: W.pond.at's answer; `deep`: the water's own albedo. */
export function waterColour(W, x, z, d, dist, ang, t, soil, q) {
    const s = W.pond.tilt(x, z, d, dist, ang, q.edge), foot = (dist * ang) / Math.sqrt(Math.max(1e-3, -d[1])), g = ringSlopeAt(W.rings, x, z, foot), light = G.zenith * (7 / 9) * lightAt(W, x, z, foot), ball = W.ball || W.mirrored, out = [0, 0, 0], look = W.grove ? { x, z, d, dist, ang, tilt: s, ring: g } : null; let all = 0, through = 0, node = 0;
    for (const u of W.pond.nodes) {
        const gx = s.gx + g[0] + u * s.left * s.hx, gz = s.gz + g[1] + u * s.left * s.hz, l = 1 / Math.sqrt(1 + gx * gx + gz * gz), n = [-gx * l, l, -gz * l], face = -(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]), c = clamp(face, 0.001, 1), w = c / l, F = fresnel(c);
        const r = [d[0] + 2 * c * n[0], Math.max(0.001, d[1] + 2 * c * n[1]), d[2] + 2 * c * n[2]], m = 1 / Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2]), e = r.map((k) => k * m), b = hitBall(ball, [x, 0, z], e), seen = b > 0 ? ballLinear((b * e[1] - ball.c[1]) / ball.r, lightOn(W)) : skyColour(W, e, t, 2 * ang + 1.6 * s.left);
        const tree = look && W.grove.image(node++, look, b > 0 ? b : Infinity, lightOn(W)); for (let k = 0; k < 3; k++) out[k] += w * F * (tree ? seen[k] * (1 - tree[3]) + tree[k] : seen[k]); through += w * (1 - F); all += w;
    }
    return out.map((v, k) => (v + through * light * mix(W.pond.deep[k], wetAlbedo(soil[k]), q.clear)) / all);
}
/** The stored colour of the ground at (x, z), seen along the unit direction d from `dist` away; `ang` is the angle the look covers. */
export function groundColour(W, x, z, d, dist, ang, t) {
    const down = Math.max(1e-3, -d[1]), foot = (dist * ang) / Math.sqrt(down), a = soilAt(x, z, foot), q = W.pond ? W.pond.at(x, z, foot) : null; let { wet, pool } = groundAt(W, x, z, foot); if (q) wet = Math.max(wet, q.wet); const shine = 0.35 * wet * (1 - pool) + pool, light = G.zenith * (7 / 9) * lightAt(W, x, z, foot);
    let F = 0, mirror = 0, clouds = null;
    if (shine > 0) {
        const g = ringSlopeAt(W.rings, x, z, foot), l = 1 / Math.sqrt(1 + g[0] * g[0] + g[1] * g[1]), n = [-g[0] * l, l, -g[1] * l], c = clamp(-(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]), 0.001, 1);
        F = fresnel(c); const r = [d[0] + 2 * c * n[0], Math.max(0.001, d[1] + 2 * c * n[1]), d[2] + 2 * c * n[2]]; if (W.sky) clouds = skyColour(W, r, t, ang * 2); else mirror = skyLit(r, t, ang * 2, W.flash);
    }
    const land = [0, 1, 2].map((k) => mix(a[k], wetAlbedo(a[k]), wet) * light * (1 - pool * F) + (clouds ? clouds[k] * F * shine : mirror * F * shine * G.skyTint[k])); if (!q || q.water <= 0) return land.map(encode);
    const water = waterColour(W, x, z, d, dist, ang, t, a, q); return land.map((v, k) => encode(mix(v, water[k], q.water)));
}
/** Where a ray from `eye` along unit d meets the ball { c, r }: the distance, or -1. */
export function hitBall(ball, eye, d) { if (!ball) return -1; const x = eye[0] - ball.c[0], y = eye[1] - ball.c[1], z = eye[2] - ball.c[2], b = x * d[0] + y * d[1] + z * d[2], q = b * b - (x * x + y * y + z * z - ball.r * ball.r); if (q < 0) return -1; const s = -b - Math.sqrt(q); return s > 0 ? s : -1; }
/** The predator's stored colour where its surface normal points up by `ny`: nearly black, a little lighter on top. */
export const ballColour = (ny, lit = 1) => ballLinear(ny, lit).map(encode);
/** The same before it is stored. */
export function ballLinear(ny, lit = 1) { const e = (G.zenith * (7 / 9) * (0.5 + 0.5 * ny) * 0.9 + 0.02) * lit; return [0, 1, 2].map((k) => G.ballAlbedo[k] * e); }
/**
 * THE ANSWER KEY: the stored colour along unit direction `d` from `eye` at time `t`, without the falling drops (they are a fraction of a pixel and a fraction of a frame: brain/flyRain.mjs and the card's streaks add them).
 * W = { water (makeWater, or null for dry), rings (ringAges' list, or null), ball ({ c, r } or null), sky (world/cloudSky.mjs's skyAtTime, or none for the plain overcast), flash, pond (world/pondWater.mjs's pondAtTime, or none), mirrored (a predator that only the pond shows), shade (world/ballShadow.mjs's shadeOf, or none), leaves (world/treeShade.mjs's treeShade, or none), grove (world/pondMirror.mjs's makeGrove of what the pond mirrors besides the sky and the predator, or none) }; `ang` is the angle in radians the look covers.
 */
export function look(W, eye, d, ang, t = 0) {
    const g = d[1] < 0 ? Math.min(G.farthest, -eye[1] / d[1]) : Infinity, b = hitBall(W.ball, eye, d);
    if (b > 0 && b < g) return ballColour((eye[1] + b * d[1] - W.ball.c[1]) / W.ball.r, lightOn(W));
    if (g < Infinity) return groundColour(W, eye[0] + g * d[0], eye[2] + g * d[2], d, g, ang, t);
    return skyColour(W, d, t, ang).map(encode);
}
