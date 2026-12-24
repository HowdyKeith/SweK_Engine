// WebGLEngine/brain/flyDayCompass.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayCompass-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 9 (committed before this file existed).
//
// A DAY IN THE LIFE, STAGE 2: ORIENT AND RETURN. The homing round's life (brain/rl/homeEnv.mjs, unchanged: its draws, its clock, its scores), lived in the engine's own scene:
//   * THE WORLD. The life's two landmarks are white markers at distance D (FAR 300 cm, NEAR 20 cm) from the door (FIELD.eye), at the life's compass azimuths and at elevations 10 and 25 degrees, each sized so its
//     solid angle at the door is its strength times a 5-degree disk's. The fly walks 0.02 cm a tick along its true heading, its eye 2 cm up. Heading theta (homeEnv's, counterclockwise from above) faces the world
//     direction (cos theta, 0, -sin theta); the life's position (x, y) puts the eye at door + 0.02 (x, 0, -y).
//   * THE RING VIEW. A band of the fly's view above the horizon (elevation 1 to 89 degrees, 360 degrees of azimuth, 1-degree pixels, 4 x 4 samples a pixel). Each sample's luminance less the sky's (counted when
//     above it), times its solid angle, is added into its column; ring neuron j's activity is the sum over columns of that sum x exp(3 (cos(ego - PREF_j) - 1)), over (1 - L_sky) x the 5-degree disk's solid angle,
//     with ego the column centre's azimuth counterclockwise and PREF compassEnv's. So a small strength-s marker seen from the door gives compassEnv's own formula. The luminance comes from the answer key
//     (flyEngineView.lumaAlong) in node, or from the card's captured cube (cubeLumaSampler, bit-equal to flyEngineView.cubeSampler) in a page. Samples that can only be sky (outside a conservative box round
//     each landmark's disk) are skipped; that changes no sum, and the gate checks it against the whole band.
//   * THE LIFE. OrientLife is homeEnv with its observation taken AFTER the move: advance(action) is homeEnv's step without its observation, observe(ring) builds [ring, goal, clock] at the new pose.
//     formulaObs() is compassEnv's own observation of the same state, so a life fed the formula is homeEnv's life bit for bit (row S1).
// Pure: no node import, no device, no DOM, no Math.random. The page half is brain/flyDayOrientPage.mjs.
"use strict";
import * as V from "./flyEngineView.mjs";
import { azelOf } from "./flyEyeView.mjs";
import { dirToFace } from "../render/cubeBake.js";
import { CompassEnv, NR, GOAL, CLOCK, KR, PREF, LIFE_STEPS, SCORE_FROM, wrap } from "./rl/compassEnv.mjs";
import { HomeEnv, HOME_AT } from "./rl/homeEnv.mjs";
import { HomingFly } from "./rl/homingFly.mjs";
import { CompassFly, REAL } from "./rl/compassFly.mjs";

const DEG = Math.PI / 180, f32 = Math.fround;

/** Section 9.2's fixed choices, and 9.3's bounds. */
export const DAY_ORIENT = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 9,
    stepCm: 0.02, tickMs: 10, door: Object.freeze([...V.FIELD.eye]),
    elevDeg: Object.freeze([10, 25]), refDeg: 5, dist: Object.freeze({ far: 300, near: 20 }), arms: Object.freeze(["far", "near"]),
    band: Object.freeze({ elLo: 1, elHi: 89, pix: 1, ss: 4, margin: 0.5 }),
    lives: Object.freeze(Array.from({ length: 100 }, (_, k) => 520000001 + 7919 * k)),
    orient: Object.freeze([SCORE_FROM, HOME_AT]),
    draws: Object.freeze([1, 2, 3, 4]), hand: Object.freeze([1, 0, 1]),
    bounds: Object.freeze({ s2: 0.03, delta: 0.02, r3: 0.5, c1: 0.05, c1Full: 1e-9, every: 100, tMedian: 10, tP95: 20 }),
    card: Object.freeze({ size: 256, lives: Object.freeze([0, 1]), draw: 1, arm: "far" }),
});
export const REGISTRATION = Object.freeze({ note: DAY_ORIENT.note, section: 9, rows: Object.freeze(["S1", "S2", "O", "R", "R3", "C1", "T", "O_N", "R_N", "R3_N", "L", "G"]) });

/** The sky's luminance as the answer key returns it, and as the card's 8-bit capture stores it (a byte over 255 as a 32-bit float, its luminance as a 32-bit float). */
export const L_SKY = V.lumaOf(V.FIELD.sky[0] / 255, V.FIELD.sky[1] / 255, V.FIELD.sky[2] / 255);
export const L_SKY_CARD = f32(V.lumaOf(f32(V.FIELD.sky[0] / 255), f32(V.FIELD.sky[1] / 255), f32(V.FIELD.sky[2] / 255)));
/** The 5-degree disk's solid angle, and the activity's divisor. */
export const OMEGA_REF = 2 * Math.PI * (1 - Math.cos(DAY_ORIENT.refDeg * DEG));
export const NORM = (1 - L_SKY) * OMEGA_REF;

// ---- the world ----------------------------------------------------------------------------------------------------------------------------------
/** The life's landmarks as markers of arm "far" or "near": [{ c, r, kind, az, s, e, alpha }]. marks are compassEnv's ({ az radians, s }). */
export function landmarksOf(marks, arm) {
    const D = DAY_ORIENT.dist[arm];
    if (!(D > 0)) throw new Error(`flyDayCompass.landmarksOf: no arm ${arm} (far or near)`);
    if (!Array.isArray(marks) || marks.length !== DAY_ORIENT.elevDeg.length) throw new Error("flyDayCompass.landmarksOf: a life has two landmarks");
    const door = DAY_ORIENT.door, k0 = 1 - Math.cos(DAY_ORIENT.refDeg * DEG);
    return marks.map((m, i) => {
        const e = DAY_ORIENT.elevDeg[i] * DEG, alpha = Math.acos(1 - m.s * k0), d = [Math.cos(e) * Math.cos(m.az), Math.sin(e), -Math.cos(e) * Math.sin(m.az)];
        return Object.freeze({ c: Object.freeze([door[0] + D * d[0], door[1] + D * d[1], door[2] + D * d[2]]), r: D * Math.sin(alpha), kind: "marker", az: m.az, s: m.s, e, alpha });
    });
}
/** The engine scene of a life: the field's ground and the two markers. */
export const orientScene = (lands) => V.makeScene({ ground: true, balls: lands.map((b) => ({ c: b.c, r: b.r, kind: "marker" })) });
/** The fly's pose at a life's state: its eye from the door, facing its true heading, upright. */
export function poseOf(life) {
    const k = DAY_ORIENT.stepCm, d = DAY_ORIENT.door;
    return V.makePose({ eye: [d[0] + k * life.x, d[1], d[2] - k * life.y], forward: [Math.cos(life.th), 0, -Math.sin(life.th)], up: [0, 1, 0] });
}

// ---- the ring view ------------------------------------------------------------------------------------------------------------------------------
const BAND = DAY_ORIENT.band, SS = BAND.ss;
export const NCOL = Math.round(360 / BAND.pix), NROW = Math.round((BAND.elHi - BAND.elLo) / BAND.pix);
const AZS = new Float64Array(NCOL * SS * 2), ELS = new Float64Array(NROW * SS * 3);
for (let c = 0; c < NCOL; c++) for (let a = 0; a < SS; a++) { const az = (-180 + (c + (a + 0.5) / SS) * BAND.pix) * DEG, q = 2 * (c * SS + a); AZS[q] = Math.cos(az); AZS[q + 1] = Math.sin(az); }
for (let r = 0; r < NROW; r++) for (let b = 0; b < SS; b++) { const el = (BAND.elLo + (r + (b + 0.5) / SS) * BAND.pix) * DEG, q = 3 * (r * SS + b); ELS[q] = Math.cos(el); ELS[q + 1] = Math.sin(el); ELS[q + 2] = Math.cos(el) * (BAND.pix * DEG) ** 2 / (SS * SS); }
/** A column's centre azimuth in the fly frame (degrees, positive to the right) and its counterclockwise azimuth (radians). */
export const colAzDeg = (c) => -180 + (c + 0.5) * BAND.pix;
export const colEgo = (c) => -colAzDeg(c) * DEG;
/** The ring neurons' tuning over the columns: VM[c * NR + j] = exp(KR (cos(ego_c - PREF_j) - 1)). */
export const VM = (() => { const t = new Float64Array(NCOL * NR); for (let c = 0; c < NCOL; c++) { const g = colEgo(c); for (let j = 0; j < NR; j++) t[c * NR + j] = Math.exp(KR * (Math.cos(g - PREF[j]) - 1)); } return t; })();

/** Which band pixels can hold a landmark from pose P: Uint8Array(NCOL * NROW), pixel (c, r) at c * NROW + r. A box round each disk, with BAND.margin degrees to spare (conservative). */
export function bandMask(P, lands) {
    const mask = new Uint8Array(NCOL * NROW), m = BAND.margin;
    for (const L of lands) {
        const v = [L.c[0] - P.eye[0], L.c[1] - P.eye[1], L.c[2] - P.eye[2]], d = Math.hypot(v[0], v[1], v[2]);
        if (!(d > L.r)) { mask.fill(1); continue; }   // the eye inside a landmark: every pixel
        const beta = Math.asin(L.r / d) / DEG, { az, el } = azelOf(V.toFly(P, [v[0] / d, v[1] / d, v[2] / d]));
        const lo = el - beta - m, hi = el + beta + m;
        if (hi < BAND.elLo || lo > BAND.elHi) continue;
        const r0 = Math.max(0, Math.floor((lo - BAND.elLo) / BAND.pix)), r1 = Math.min(NROW - 1, Math.floor((hi - BAND.elLo) / BAND.pix));
        let c0 = 0, c1 = NCOL - 1;
        const sb = hi >= 90 ? 2 : Math.sin((beta + m) * DEG) / Math.cos(el * DEG);
        if (sb < 1) { const dz = Math.asin(sb) / DEG + m; c0 = Math.floor((az - dz + 180) / BAND.pix); c1 = Math.floor((az + dz + 180) / BAND.pix); if (c1 - c0 >= NCOL - 1) { c0 = 0; c1 = NCOL - 1; } }
        for (let k = c0; k <= c1; k++) { const c = ((k % NCOL) + NCOL) % NCOL; for (let r = r0; r <= r1; r++) mask[c * NROW + r] = 1; }
    }
    return mask;
}
/** The band's column sums from pose P: luma(wx, wy, wz) of a world direction, sky the source's sky luminance, mask null for every pixel. */
export function bandColumns(P, luma, sky, mask = null) {
    const col = new Float64Array(NCOL), f = P.f, l = P.l, u = P.u;
    for (let c = 0; c < NCOL; c++) {
        let s = 0;
        for (let r = 0; r < NROW; r++) {
            if (mask && !mask[c * NROW + r]) continue;
            for (let b = 0; b < SS; b++) {
                const qe = 3 * (r * SS + b), ce = ELS[qe], se = ELS[qe + 1], w = ELS[qe + 2];
                for (let a = 0; a < SS; a++) {
                    const qa = 2 * (c * SS + a), x = ce * AZS[qa], y = -ce * AZS[qa + 1], z = se;
                    const k = luma(x * f[0] + y * l[0] + z * u[0], x * f[1] + y * l[1] + z * u[1], x * f[2] + y * l[2] + z * u[2]) - sky;
                    if (k > 0) s += k * w;
                }
            }
        }
        col[c] = s;
    }
    return col;
}
/** The 282 ring neurons' activity from the band's column sums. */
export function ringOf(col) {
    const out = new Float64Array(NR);
    for (let c = 0; c < NCOL; c++) { const x = col[c]; if (x === 0) continue; const q = c * NR; for (let j = 0; j < NR; j++) out[j] += x * VM[q + j]; }
    for (let j = 0; j < NR; j++) out[j] /= NORM;
    return out;
}
/** The answer key's ring view of a life's landmarks: (P) -> Float64Array(NR). full: every pixel cast (the gate's check of the skipping). */
export function keyView(lands, { full = false } = {}) {
    const scene = orientScene(lands);
    return (P) => ringOf(bandColumns(P, (x, y, z) => V.lumaAlong(scene, P.eye, [x, y, z]), L_SKY, full ? null : bandMask(P, lands)));
}
/** (world direction) -> the luminance of the nearest texel of a captured cube, as flyEngineView.cubeSampler gives it, computed only for the texels asked for. */
export function cubeLumaSampler(cube) {
    const N = cube.size, Fc = cube.faces;
    return (wx, wy, wz) => {
        const { face, u, v } = dirToFace([wx, wy, wz]);
        const i = Math.min(N - 1, Math.max(0, Math.floor(((u + 1) / 2) * N))), j = Math.min(N - 1, Math.max(0, Math.floor(((v + 1) / 2) * N))), b = Fc[face], k = 3 * (j * N + i);
        return f32(V.lumaOf(b[k], b[k + 1], b[k + 2]));
    };
}
/** The card's ring view of a cube captured at pose P. */
export const cardRing = (cube, P, lands, { full = false } = {}) => ringOf(bandColumns(P, cubeLumaSampler(cube), L_SKY_CARD, full ? null : bandMask(P, lands)));
/** compassEnv's formula for the same landmarks and heading (S2's reference): Float64Array(NR). */
export function formulaRing(marks, th) {
    const o = new Float64Array(NR);
    for (let j = 0; j < NR; j++) { let v = 0; for (const m of marks) v += m.s * Math.exp(KR * (Math.cos(wrap(m.az - th) - PREF[j]) - 1)); o[j] = v; }
    return o;
}
export const maxAbsDiff = (a, b) => { let m = 0; for (let j = 0; j < a.length; j++) m = Math.max(m, Math.abs(a[j] - b[j])); return m; };

// ---- the life -----------------------------------------------------------------------------------------------------------------------------------
export const ORIENT_FROM = DAY_ORIENT.orient[0], ORIENT_TO = DAY_ORIENT.orient[1];
const ORIENT_SCALE = (LIFE_STEPS - SCORE_FROM) / (ORIENT_TO - ORIENT_FROM);   // 2, exactly
/** homeEnv's life with its observation taken after the move (see the header). orient: 2 x the return at tick 1,000 (null before). */
export class OrientLife extends HomeEnv {
    constructor() { super(); this._defer = false; this.orient = null; }
    reset(seed) { this._defer = true; try { super.reset(seed); } finally { this._defer = false; } this.orient = null; return this; }
    _obs() { return this._defer ? null : super._obs(); }
    advance(action) {
        this._defer = true; let r; try { r = super.step(action); } finally { this._defer = false; }
        if (this.t === ORIENT_TO) this.orient = this.ret * ORIENT_SCALE;
        return { reward: r.reward, done: r.done };
    }
    /** compassEnv's own observation of this state (the formula's ring, the goal, the clock). */
    formulaObs() { return CompassEnv.prototype._obs.call(this); }
    /** [ring, goal, clock] at this state. */
    observe(ring) {
        if (!ring || ring.length !== NR) throw new Error(`flyDayCompass.OrientLife.observe: ${NR} ring activities (got ${ring ? ring.length : ring})`);
        const o = new Float64Array(NR + 2); o.set(ring); o[GOAL] = this.goal; o[CLOCK] = this.t; return o;
    }
}
/** The registered life's heading-error summary over ticks 500 to 999: { offset, wobble } in degrees from the sums of cos and sin. */
export function errorOf(sx, sy, n) { const R = Math.hypot(sx, sy) / n; return { offset: Math.atan2(sy, sx) / DEG, wobble: Math.sqrt(-2 * Math.log(Math.min(1, R))) / DEG }; }
/** The homeEnv loop itself (the abstract life, the reference of S1): { orient, home, out, closest, offset, wobble }. */
export function abstractLife(fly, seed, { told = false } = {}) {
    const env = new HomeEnv(), h = new HomingFly(fly); let o = env.reset(seed), done = false, orient = null, sx = 0, sy = 0, n = 0;
    while (!done) {
        if (told) h.phi = env.th;
        const k = env.t, r = env.step(h.act(o)); o = r.obs; done = r.done;
        if (k >= ORIENT_FROM && k < ORIENT_TO) { const e = wrap(h.phi - env.th); sx += Math.cos(e); sy += Math.sin(e); n++; }
        if (env.t === ORIENT_TO) orient = env.ret * ORIENT_SCALE;
    }
    return { orient, home: env.score(), out: env.out, closest: env.closest, ...errorOf(sx, sy, n) };
}
/** One world life (synchronous; node): view(P, life) -> the ring (null: the formula). The same numbers as abstractLife, and the same loop the page runs. */
export function runLife({ seed, fly, view = null, told = false, onTick = null }) {
    const life = new OrientLife().reset(seed), h = new HomingFly(fly);
    let o = view ? life.observe(view(poseOf(life), life)) : life.formulaObs(), sx = 0, sy = 0, n = 0;
    for (;;) {
        if (told) h.phi = life.th;
        const k = life.t, r = life.advance(h.act(o));
        if (k >= ORIENT_FROM && k < ORIENT_TO) { const e = wrap(h.phi - life.th); sx += Math.cos(e); sy += Math.sin(e); n++; }
        if (onTick) onTick(life, h);
        if (r.done) break;
        o = view ? life.observe(view(poseOf(life), life)) : life.formulaObs();
    }
    return { orient: life.orient, home: life.score(), out: life.out, closest: life.closest, ...errorOf(sx, sy, n) };
}

/** runLife's loop for a page, whose view is async: view(P, life) -> the ring, or { ring, ms } with ms the view's own time; the fly's step (act and advance) is timed on `now`.
 *  stop() -> true ends the life early (a try-out or a page's Stop; the scores are then null). onTick(life, fly, { viewMs, stepMs }) after each advance. */
export async function runLifeAsync({ seed, fly, view, told = false, onTick = null, now = () => 0, stop = null }) {
    const life = new OrientLife().reset(seed), h = new HomingFly(fly), ringOfView = (v) => (v && v.ring ? v : { ring: v, ms: null });
    let got = ringOfView(await view(poseOf(life), life)), o = life.observe(got.ring), sx = 0, sy = 0, n = 0, ticks = 0, early = false;
    for (;;) {
        if (told) h.phi = life.th;
        const k = life.t, t0 = now(), a = h.act(o), r = life.advance(a), stepMs = now() - t0; ticks++;
        if (k >= ORIENT_FROM && k < ORIENT_TO) { const e = wrap(h.phi - life.th); sx += Math.cos(e); sy += Math.sin(e); n++; }
        if (onTick) await onTick(life, h, { viewMs: got.ms, stepMs });
        if (r.done) break;
        if (stop && stop()) { early = true; break; }
        got = ringOfView(await view(poseOf(life), life)); o = life.observe(got.ring);
    }
    if (early) return { early: true, ticks, orient: null, home: null, out: life.out, closest: null, offset: null, wobble: null };
    return { early: false, ticks, orient: life.orient, home: life.score(), out: life.out, closest: life.closest, ...errorOf(sx, sy, n) };
}

// ---- the flies (page-safe: the weights come in as numbers) ---------------------------------------------------------------------------------------
/** A committed record's base64 float32 weights (as tools/ship/paintingFly.unpackWeights reads them), without node's Buffer. */
export function decodeWeights(b64) {
    const bin = atob(b64); if (bin.length % 4) throw new Error("flyDayCompass.decodeWeights: not a whole number of float32s");
    const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Float32Array(u.buffer);
}
/** The registered flies: "PLASTIC-1".."PLASTIC-4" (weights from the committed record), "HAND", "OFF" (vision off), "TOLD" (vision off, told its true heading: run with told). */
export const FLIES = Object.freeze([...DAY_ORIENT.draws.map((s) => `PLASTIC-${s}`), "HAND", "OFF", "TOLD"]);
export function flyOf(name, weights = null) {
    if (/^PLASTIC-\d+$/.test(name)) { if (!weights || weights.length !== 3) throw new Error(`flyDayCompass.flyOf: ${name} needs its three committed weights`); return new CompassFly({ edges: REAL, plastic: true }).setParams(Float32Array.from(weights)); }
    if (name === "HAND") return new CompassFly({ edges: REAL, plastic: true }).setParams(Float32Array.from(DAY_ORIENT.hand));
    if (name === "OFF" || name === "TOLD") return new CompassFly({ edges: REAL, plastic: false }).setParams(Float32Array.from([0]));
    throw new Error(`flyDayCompass.flyOf: no fly ${name} (${FLIES.join(", ")})`);
}
export const toldOf = (name) => name === "TOLD";
