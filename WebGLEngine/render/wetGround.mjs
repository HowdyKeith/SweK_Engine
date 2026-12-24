// WebGLEngine/render/wetGround.mjs -- wet ground for the rain scenes: the colour of soaked ground, the water on it, the sky in it (docs/wet-ground.md, Round WG)
//
// The same arithmetic twice: here in JavaScript (the answer key) and in WET_GLSL, which render/rainbowScene.js and render/voxelrenderer.js put in their shaders. Colours are linear light unless a name says otherwise.
// From published optics: Lekner and Dorf 1988 for the colour, Fresnel for the shine. No outside code.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const WATER_N = 4 / 3;
/** What a smooth water surface sends back of unpolarised light that meets it at the cosine `c` to its upright (Fresnel). */
export function fresnel(c, n = WATER_N) {
    const t = Math.sqrt(1 - (1 - c * c) / (n * n)), s = (c - n * t) / (c + n * t), p = (n * c - t) / (n * c + t);
    return (s * s + p * p) / 2;
}
/** The same for light from all over the sky alike: the integral of fresnel(c) 2c dc, by Simpson's rule. */
export function diffuseFresnel(n = WATER_N, steps = 4096) {
    let s = 0; for (let i = 0; i <= steps; i++) { const c = i / steps; s += (i === 0 || i === steps ? 1 : i % 2 ? 4 : 2) * fresnel(c, n) * 2 * c; }
    return s / (3 * steps);
}
/** DIFFUSE: the film turns this share of the light away. TRAPPED: of the light the ground sends up inside the film, this share is turned back down (Lekner and Dorf 1988: 1 - (1 - DIFFUSE) / n^2). */
export const DIFFUSE = diffuseFresnel(), TRAPPED = 1 - (1 - DIFFUSE) / (WATER_N * WATER_N);
/** The albedo of soaked ground from its dry one: the light goes in once and is offered to the ground again and again. */
export const wetAlbedo = (a) => (1 - DIFFUSE) * (1 - TRAPPED) * a / (1 - TRAPPED * a);

/** The water, mm: the colour is fully wet from `damp` on; the film closes from there to `film`; the store holds `most`, the rest runs off. `dry`: seconds in which it falls by a factor e once the rain has stopped. `clock`: how many times faster than life the rain fills it (drying is as fast: docs/wet-ground.md 1.1). `relief`: the ground is uneven, its slopes about this steep, so it is never seen as flat along as a pond is. `grass`: the share of the shine that is left where blades break the film. */
export const WET = Object.freeze({ damp: 0.05, film: 0.1, most: 0.2, dry: 20, clock: 10, dryRough: 0.9, wetRough: 0.08, relief: 0.2, grass: 0.25 });
/** The store after dt seconds at `rate` mm/h. */
export const pour = (store, rate, dt) => rate > 0 ? Math.min(WET.most, store + rate / 3600 * WET.clock * dt) : store < 1e-4 ? 0 : store * Math.exp(-dt / WET.dry);
/** { damp, film (0 to 1), rough } of a patch holding `mm` of water. */
export function patch(mm) { const film = clamp((mm - WET.damp) / (WET.film - WET.damp)); return { damp: clamp(mm / WET.damp), film, rough: mix(WET.dryRough, WET.wetRough, film) }; }

// ---- each patch of ground holds its own share of the store -----------------------------------------------------------------------------------------------------------
const hash = (x, y) => { let h = (Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1)) >>> 0; h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0; h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0; return ((h ^ (h >>> 15)) >>> 8) / 16777216; };
function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b);
}
/** 0.5 to 1.5, by the place (m). `foot`: the metres one pixel covers there; detail finer than that is left out and only its mean stays. */
export const share = (x, y, foot = 0) => 0.5 + 0.5 * mix(noise(x * 0.9, y * 0.9), 0.5, smooth(0.3, 1.2, foot)) + 0.5 * mix(noise(x * 14, y * 14), 0.5, smooth(0.02, 0.08, foot));

/** How much of the film shows as shine on ground of dry albedo `a`: all of it on soil and stone, WET.grass of it where the ground is green. */
export const holds = (a) => mix(1, WET.grass, smooth(1.1, 1.5, a[1] / Math.max(a[0], a[2], 1e-4)));
/** The light a patch sends to the eye. `lit`: what it sent when dry; `a`: its dry albedo; n: its upright; e: towards the eye; mm: its water; horizon, zenith: the sky; sun: towards it, `shine` 0 to 1 how much of it is out. All colours linear. */
export function wetLook({ lit, a, n, e, mm, horizon, zenith, sun, shine = 0 }) {
    const w = patch(mm), c = Math.max(0.02, n[0] * e[0] + n[1] * e[1] + n[2] * e[2]), r = n.map((v, i) => 2 * c * v - e[i]), up = smooth(0, 0.6, r[1]), F = fresnel(Math.min(1, Math.hypot(c, WET.relief))) * w.film * holds(a);
    const h = e.map((v, i) => v + sun[i]), l = Math.hypot(...h) || 1, d = Math.max(0, (n[0] * h[0] + n[1] * h[1] + n[2] * h[2]) / l), al = Math.max(0.02, w.rough * w.rough), q = d * d * (al * al - 1) + 1, glint = shine * Math.min(8, al * al / (Math.PI * q * q) / 4) * F;
    return lit.map((v, i) => v * mix(1, wetAlbedo(a[i]) / Math.max(a[i], 1e-4), w.damp) * (1 - F) + F * mix(mix(horizon[i], zenith[i], up), (horizon[i] + zenith[i]) / 2, w.rough) + glint);
}

const f = (v) => v.toFixed(8);
export const WET_GLSL = `
float wetHash(ivec2 p) { uint h = (uint(p.x) * 0x27d4eb2du) ^ (uint(p.y) * 0x165667b1u); h = (h ^ (h >> 15)) * 0x2c1b3c6du; h = (h ^ (h >> 12)) * 0x297a2d39u; return float((h ^ (h >> 15)) >> 8) / 16777216.0; }
float wetNoise(vec2 p) {
    vec2 i = floor(p), f = p - i, s = f * f * (3.0 - 2.0 * f); ivec2 k = ivec2(i);
    return mix(mix(wetHash(k), wetHash(k + ivec2(1, 0)), s.x), mix(wetHash(k + ivec2(0, 1)), wetHash(k + ivec2(1, 1)), s.x), s.y);
}
float wetShare(vec2 p, float foot) { return 0.5 + 0.5 * mix(wetNoise(p * 0.9), 0.5, smoothstep(0.3, 1.2, foot)) + 0.5 * mix(wetNoise(p * 14.0), 0.5, smoothstep(0.02, 0.08, foot)); }
vec3 wetLook(vec3 lit, vec3 a, vec3 n, vec3 e, float mm, vec3 horizon, vec3 zenith, vec3 sun, float shine) {
    float damp = clamp(mm / ${f(WET.damp)}, 0.0, 1.0), film = clamp((mm - ${f(WET.damp)}) / ${f(WET.film - WET.damp)}, 0.0, 1.0), rough = mix(${f(WET.dryRough)}, ${f(WET.wetRough)}, film);
    float m = max(0.02, dot(n, e)), c = min(1.0, sqrt(m * m + ${f(WET.relief * WET.relief)})), t = sqrt(1.0 - (1.0 - c * c) / ${f(WATER_N * WATER_N)}), s = (c - ${f(WATER_N)} * t) / (c + ${f(WATER_N)} * t), p = (${f(WATER_N)} * c - t) / (${f(WATER_N)} * c + t), F = 0.5 * (s * s + p * p) * film * mix(1.0, ${f(WET.grass)}, smoothstep(1.1, 1.5, a.g / max(max(a.r, a.b), 1e-4)));
    float up = smoothstep(0.0, 0.6, 2.0 * m * n.y - e.y), d = max(0.0, dot(n, normalize(e + sun))), al = max(0.02, rough * rough), q = d * d * (al * al - 1.0) + 1.0, glint = shine * min(8.0, al * al / (3.14159265 * q * q) / 4.0) * F;
    vec3 k = ${f((1 - DIFFUSE) * (1 - TRAPPED))} / (1.0 - ${f(TRAPPED)} * a);
    return lit * mix(vec3(1.0), k, damp) * (1.0 - F) + F * mix(mix(horizon, zenith, up), 0.5 * (horizon + zenith), rough) + glint;
}
`;

/** THE GAME'S SWITCH (weather.wetGround() in the console). The voxel renderer reads `renderer.wet` = { mm, shine, zenith } or null for ground drawn as if it had never rained. */
export const gameWet = {
    on: true, mm: 0, out: { mm: 0, shine: 0, zenith: [0, 0, 0] },
    set(on) { this.on = !!on; if (!on) this.mm = 0; return on ? "wet ground on: it darkens and shines while it rains and dries in about a minute" : "wet ground off"; },
    frame(renderer, weather, dt, rateOf) {
        const rate = rateOf[weather.state] || 0; if (this.on) this.mm = pour(this.mm, rate, Math.max(0, Math.min(1, dt || 0)));
        if (!this.on || this.mm === 0) { renderer.wet = null; return 0; }
        const o = this.out; o.mm = this.mm; o.shine = rate ? 0 : clamp(weather.sunDir[1] * 5); o.zenith = weather.zenithColor; renderer.wet = o; return this.mm;
    },
};
