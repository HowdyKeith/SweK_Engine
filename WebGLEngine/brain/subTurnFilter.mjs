// WebGLEngine/brain/subTurnFilter.mjs -- UNNUMBERED (the version is chosen at ship time; the registration is "FOLLOW-UP 36" of brain/SUB_FIELD_NAV_WIP.md, the gate is brain/subTurnFilter-selfcheck.mjs)
//
// A TURN-AWARE TRACKER: an interacting multiple model (IMM) of three LINEAR Kalman models of one ship in the plan view, state [x, y, vx, vy]: a constant-velocity model and two coordinated-turn models at plus and minus TURN_W rad/s (the reacting ship's own rate, subReactNav.TURN_RATE,
// from the ships' rules and not tuned: a filter given the right answer to one number). Each model has the same white acceleration; the models switch with a Markov matrix (STAY 0.96, the rest shared); the observation is the position with an error of sigma per axis.
// OPTIMISTIC, said plainly: the turn rate is known to the filter, the switch probabilities are mine and untuned, and the observation is Gaussian and independent. Pure: no DOM, no clock, no Math.random.
"use strict";
import * as R from "./subReactNav.mjs";

export const TURN_W = R.TURN_RATE, STAY = 0.96, START = Object.freeze([0.8, 0.1, 0.1]), V0 = 1, MU_FLOOR = 1e-4;
const MODELS = 3;
const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0)));
const tr = (A) => A[0].map((_, j) => A.map((r) => r[j]));
const add = (A, B) => A.map((r, i) => r.map((a, j) => a + B[i][j]));
const sym = (A) => A.map((r, i) => r.map((a, j) => (a + A[j][i]) / 2));
/** The 4x4 transition of a model (0 constant velocity, 1 turning at +TURN_W, 2 at -TURN_W) over dt. */
export function transition(model, dt) {
    if (model === 0) return [[1, 0, dt, 0], [0, 1, 0, dt], [0, 0, 1, 0], [0, 0, 0, 1]];
    const w = model === 1 ? TURN_W : -TURN_W, s = Math.sin(w * dt), c = Math.cos(w * dt), a = s / w, b = (1 - c) / w;
    return [[1, 0, a, -b], [0, 1, b, a], [0, 0, c, -s], [0, 0, s, c]];
}
/** The process noise of a white acceleration of standard deviation sa over dt. */
export const processNoise = (dt, sa) => { const q = sa * sa, a = q * dt * dt * dt / 3, b = q * dt * dt / 2, c = q * dt; return [[a, 0, b, 0], [0, a, 0, b], [b, 0, c, 0], [0, b, 0, c]]; };
/** The mixing matrix: STAY on the diagonal, the rest shared equally. */
export const markov = () => Array.from({ length: MODELS }, (_, i) => Array.from({ length: MODELS }, (_, j) => (i === j ? STAY : (1 - STAY) / (MODELS - 1))));
/** A filter from the first observation z = [x, y], a velocity guess [vx, vy] with variance V0 squared, and the observation sigma. */
export function immInit(z, v0, sigma) {
    const P = [[sigma * sigma, 0, 0, 0], [0, sigma * sigma, 0, 0], [0, 0, V0 * V0, 0], [0, 0, 0, V0 * V0]];
    return { x: Array.from({ length: MODELS }, () => [z[0], z[1], v0[0], v0[1]]), P: Array.from({ length: MODELS }, () => P.map((r) => r.slice())), mu: START.slice() };
}
/** One cycle over dt: mixing, a Kalman step per model, the Gaussian likelihood of the innovation, the model probabilities (floored at MU_FLOOR and renormalised). `z` is the observation [x, y], `sigma` its error (floored at 1e-6: 0 is the control). */
export function immStep(f, z, dt, sa, sigma) {
    const Pi = markov(), c = Array.from({ length: MODELS }, (_, j) => f.mu.reduce((s, m, i) => s + Pi[i][j] * m, 0));
    const x = [], P = [], like = [], r2 = Math.max(sigma * sigma, 1e-12);
    for (let j = 0; j < MODELS; j++) {
        const w = f.mu.map((m, i) => Pi[i][j] * m / c[j]), x0 = [0, 1, 2, 3].map((d) => w.reduce((s, wi, i) => s + wi * f.x[i][d], 0));
        let P0 = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
        for (let i = 0; i < MODELS; i++) { const e = f.x[i].map((v, d) => v - x0[d]); P0 = add(P0, f.P[i].map((row, a) => row.map((v, b) => w[i] * (v + e[a] * e[b])))); }
        const F = transition(j, dt), xp = F.map((row) => row.reduce((s, a, k) => s + a * x0[k], 0)), Pp = add(mul(mul(F, P0), tr(F)), processNoise(dt, sa));
        const S = [[Pp[0][0] + r2, Pp[0][1]], [Pp[1][0], Pp[1][1] + r2]], det = S[0][0] * S[1][1] - S[0][1] * S[1][0], Si = [[S[1][1] / det, -S[0][1] / det], [-S[1][0] / det, S[0][0] / det]];
        const y = [z[0] - xp[0], z[1] - xp[1]], K = [0, 1, 2, 3].map((d) => [Pp[d][0] * Si[0][0] + Pp[d][1] * Si[1][0], Pp[d][0] * Si[0][1] + Pp[d][1] * Si[1][1]]);
        x.push(xp.map((v, d) => v + K[d][0] * y[0] + K[d][1] * y[1]));
        const KH = [0, 1, 2, 3].map((d) => [K[d][0], K[d][1], 0, 0]), IKH = KH.map((row, a) => row.map((v, b) => (a === b ? 1 : 0) - v));
        P.push(sym(mul(IKH, Pp)));
        like.push(Math.exp(-0.5 * (y[0] * (Si[0][0] * y[0] + Si[0][1] * y[1]) + y[1] * (Si[1][0] * y[0] + Si[1][1] * y[1]))) / (2 * Math.PI * Math.sqrt(det)));
    }
    let mu = like.map((l, j) => l * c[j]); const tot = mu.reduce((a, b) => a + b, 0);
    mu = tot > 1e-300 ? mu.map((m) => m / tot) : c.slice();
    mu = mu.map((m) => Math.max(m, MU_FLOOR)); const t2 = mu.reduce((a, b) => a + b, 0);
    return { x, P, mu: mu.map((m) => m / t2) };
}
/** The probability-weighted mean state: { p: [x, y], v: [vx, vy] }. */
export function immMean(f) { const m = [0, 1, 2, 3].map((d) => f.mu.reduce((s, w, j) => s + w * f.x[j][d], 0)); return { p: [m[0], m[1]], v: [m[2], m[3]] }; }
/** The position `tau` seconds after the last observation: each model's state carried forward by its own transition, weighted by the model probabilities. */
export function immPredict(f, tau) {
    let px = 0, py = 0;
    for (let j = 0; j < MODELS; j++) { const F = transition(j, tau), x = f.x[j]; px += f.mu[j] * (F[0][0] * x[0] + F[0][2] * x[2] + F[0][3] * x[3]); py += f.mu[j] * (F[1][1] * x[1] + F[1][2] * x[2] + F[1][3] * x[3]); }
    return [px, py];
}
