// WebGLEngine/render/relightHistory.mjs -- FSR4 round 102 (pre-registration section 226): correcting a history for the light's change
//
// reproject() keeps a pixel's history wherever the same surface point was seen before. When an object crosses a light, the point behind it is the
// same point and its light is not: the history holds the old shadow. Here the DIRECT light at a surface point is computed from the scene's
// description (its lights, its sky and its spheres, no samples) as it is now and as it was in the previous frame, and the history is
// multiplied by the ratio, per channel. Where nothing moved the two are the same number and the ratio is exactly 1.
//
// It is an approximation by design: no bounce, five fixed points a light, and only surfaces that reflect diffusely. The test beside it asks what it buys.
"use strict";

/** Section 226's constants, fixed there: the sky's weight, the light's sample points (in radii, from its centre), the offset under the ratio, and its limit. */
export const SKY_WEIGHT = 0.7;
export const LIGHT_POINTS = Object.freeze([[0, 0, 0], [0.7, 0, 0], [-0.7, 0, 0], [0, 0, 0.7], [0, 0, -0.7]].map(Object.freeze));
export const RATIO_EPS = 0.01;
export const RATIO_MAX = 4;
/** Bt_SV's cap on a mover pixel's history length, in frames. */
export const MOVER_CAP = 3;
const SURFACE_OFFSET = 1e-3;
const rgb = (v) => (Array.isArray(v) ? v : [v, v, v]);

/** Does a sphere of `scene` other than the ground (index 0) or a light stand between Q and the point r along the unit direction l? */
export function occluded(scene, Q, l, r) {
    for (let i = 1; i < scene.length; i++) {
        const s = scene[i]; if (s.emit) continue;
        const x = s.centre[0] - Q[0], y = s.centre[1] - Q[1], z = s.centre[2] - Q[2], b = x * l[0] + y * l[1] + z * l[2];
        const h2 = s.radius * s.radius - (x * x + y * y + z * z - b * b);
        if (h2 <= 0) continue;
        const t = b - Math.sqrt(h2);
        if (t > 0 && t < r) return true;
    }
    return false;
}
/** D(P, N, scene): the direct light at a surface point without its albedo -- 0.7 sky(N), plus over the lights emit x the mean over LIGHT_POINTS of max(0, N.L) (r / d)^2, an occluded point 0. */
export function directLight(scene, sky, P, N) {
    const k = rgb(sky(N)), D = [SKY_WEIGHT * k[0], SKY_WEIGHT * k[1], SKY_WEIGHT * k[2]], Q = [P[0] + SURFACE_OFFSET * N[0], P[1] + SURFACE_OFFSET * N[1], P[2] + SURFACE_OFFSET * N[2]];
    for (const L of scene) {
        if (!L.emit) continue;
        let g = 0;
        for (const q of LIGHT_POINTS) {
            const x = L.centre[0] + q[0] * L.radius - P[0], y = L.centre[1] + q[1] * L.radius - P[1], z = L.centre[2] + q[2] * L.radius - P[2], r = Math.hypot(x, y, z), l = [x / r, y / r, z / r];
            const c = l[0] * N[0] + l[1] * N[1] + l[2] * N[2];
            if (c > 0 && !occluded(scene, Q, l, r)) g += c * (L.radius / r) ** 2;
        }
        const e = rgb(L.emit); for (let c = 0; c < 3; c++) D[c] += e[c] * g / LIGHT_POINTS.length;
    }
    return D;
}
/** The factor a channel of the history takes: (now + 0.01) / (then + 0.01), held in 1/4 .. 4. */
export const relightRatio = (now, then) => Math.min(RATIO_MAX, Math.max(1 / RATIO_MAX, (now + RATIO_EPS) / (then + RATIO_EPS)));
/** Is a sphere's history relit? A diffuse surface only: not a light, not a conductor (F0), not a dielectric (ior). */
export const relit = (s) => !s.emit && !s.F0 && !s.ior;

/** Section 231: the movers' velocities with the metal ones' taken out (a conductor has an F0). Bt_SM's rule: such a mover is reprojected, relit and capped as a thing that stands. */
export const withoutMetal = (vel, spheres) => vel.map((v, i) => (v && spheres[i].F0 ? null : v));

/**
 * What accumulateUpscaled takes as `relight`: for frame f's pixel p, the three ratios for its history, or null where the surface is not relit.
 * `scenes` is each frame's spheres; with `vel` (by scene object) the surface point was at P - v in the previous frame.
 */
export function relighter({ scenes, sky, vel = null }) {
    return (f, g, p) => {
        const o = g.obj[p]; if (o < 0 || !relit(scenes[f][o])) return null;
        const P = [g.pos[p * 3], g.pos[p * 3 + 1], g.pos[p * 3 + 2]], N = [g.nrm[p * 3], g.nrm[p * 3 + 1], g.nrm[p * 3 + 2]], v = vel && vel[o];
        const now = directLight(scenes[f], sky, P, N), then = directLight(scenes[f - 1], sky, v ? [P[0] - v[0], P[1] - v[1], P[2] - v[2]] : P, N);
        return [relightRatio(now[0], then[0]), relightRatio(now[1], then[1]), relightRatio(now[2], then[2])];
    };
}
