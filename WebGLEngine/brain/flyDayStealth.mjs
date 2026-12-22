// WebGLEngine/brain/flyDayStealth.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayStealth-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 13 (committed at 60f63ef8e, before this file existed).
//
// A DAY IN THE LIFE, STAGE 5: THE STEALTH TOGGLE. Stage 1's predator (brain/flyDay.mjs) with the cuttlefish's bands, as 13.2 fixed them:
//   * THE BANDS. Black meridian bands about the horizontal axis across the line of sight: los = unit(eye - c), ax = unit(up x los), e3 = ax x up (the horizontal toward the eye). A point of the ball with unit
//     normal n is dark iff frac(6 phi / 2 pi + phase) < 1/6, phi = atan2(n . up, n . e3): 6 cycles a turn (3 across the half the fly sees), dark a sixth of a cycle. The phase is in cycles: STATIC 0, MOVING
//     0.04 k (k the frame, lead frames included: 4 cycles a second at 10 ms a frame). As it grows the bands move to lower phi, DOWN across the face the fly sees. The frame follows the eye every frame.
//   * THE CARD'S SIDE: the band mesh (a unit sphere gridded every 5 degrees about the mesh's x axis, four vertices a quad, one flat colour a quad, every band edge on a grid line) and the quaternion that takes
//     the mesh's x, y, z to ax, up, e3 and turns it about ax by 2 pi phase / 6, so the mesh's own rule darkInMesh (frac(6 atan2(m_y, m_z) / 2 pi) < 1/6) is the world's rule darkAt.
//   * THE ANSWER KEY with the striped kind: flyEngineView.radianceAlong's arithmetic, the band at the hit point by the scene's own quaternion (the hit's normal turned into the mesh's frame).
//   * EACH ARM'S SCENE for flyDay.runThreat's sceneOf (PLAIN gives none: runThreat's own worldScene, stage 1's ball).
//   * THE FLIGHTS (seeds 51 to 60, try-outs 61 to 65), the stored frames of 13.2, PICTURE's measure (section 47's C4: flyEngineView.errorStats), float32 base64.
// Pure: no node import, no device, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as F from "./flyEyeView.mjs";
import * as D from "./flyDay.mjs";
import { CHAIN_THRESHOLDS } from "./flyChain.mjs";
import { shadeAt } from "../render/litSphere.mjs";

/** 13.2's fixed choices. */
export const STEALTH = Object.freeze({
    note: "brain/FLY_DAY_DEMO_WIP.md", section: 13,
    arms: Object.freeze(["plain", "static", "moving"]),
    cycles: 6, dark: 1 / 6, hz: 4, meshStepDeg: 5,
    seeds: Object.freeze([51, 52, 53, 54, 55, 56, 57, 58, 59, 60]), tryout: Object.freeze([61, 62, 63, 64, 65]), throwaway: 41,
    lead: "sky", keyPano: Object.freeze({ width: 512, height: 256, ss: 2 }), storeEvery: 10,
    picture: Object.freeze({ median: CHAIN_THRESHOLDS.err.median, p95: CHAIN_THRESHOLDS.err.p95, max: CHAIN_THRESHOLDS.err.max }), shift: 2,
});
export const REGISTRATION = Object.freeze({ note: STEALTH.note, section: STEALTH.section, rows: Object.freeze(["GF", "PLAIN", "PICTURE", "STRIPE", "SHIFT", "STATIC", "STILL", "KEY"]) });

// ---- small vectors (flyEngineView's own, so the striped key is radianceAlong's arithmetic exactly) ----------------------------------------------------------
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = F.dot3, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const UP = Object.freeze([0, 1, 0]);

/** The fractional part in [0, 1). */
export const frac = (u) => { const f = u % 1; return f < 0 ? f + 1 : f; };

/** The bands' frame as the fly at `eye` sees the ball centred at `c`: { ax, up, e3 }. Refused when the line of sight is vertical (no horizontal axis across it). */
export function bandFrame(eye, c) {
    const d = sub(eye, c), l = Math.hypot(d[0], d[1], d[2]);
    if (!(l > 1e-12)) throw new Error("flyDayStealth.bandFrame: the eye is at the ball's centre");
    const los = [d[0] / l, d[1] / l, d[2] / l], x = cross(UP, los), xl = Math.hypot(x[0], x[1], x[2]);
    if (!(xl > 1e-9)) throw new Error("flyDayStealth.bandFrame: the line of sight is vertical, so no horizontal axis crosses it");
    const ax = [x[0] / xl, x[1] / xl, x[2] / xl];
    return { ax, up: [UP[0], UP[1], UP[2]], e3: cross(ax, UP) };
}

/** The bands' phase (cycles) of `arm` at frame k: PLAIN null (no bands), STATIC 0, MOVING hz x step x k (0.04 k). */
export function phaseOf(arm, k) {
    if (!STEALTH.arms.includes(arm)) throw new Error(`flyDayStealth.phaseOf: arm ${arm} -- plain, static or moving`);
    if (!Number.isInteger(k) || k < 0) throw new Error(`flyDayStealth.phaseOf: frame ${k} -- a whole number, at least 0`);
    if (arm === "plain") return null;
    return arm === "static" ? 0 : STEALTH.hz * D.DAY_THREAT.step * k;
}

/** The world's rule: is the point with unit normal n dark, for the frame F and the phase? */
export function darkAt(n, F0, phase, { cycles = STEALTH.cycles, dark = STEALTH.dark } = {}) { return frac((cycles * Math.atan2(dot(n, F0.up), dot(n, F0.e3))) / (2 * Math.PI) + phase) < dark; }
/** The mesh's rule, in the mesh's own coordinates m (x the bands' axis): dark iff frac(cycles atan2(m_y, m_z) / 2 pi) < dark. */
export function darkInMesh(m, { cycles = STEALTH.cycles, dark = STEALTH.dark } = {}) { return frac((cycles * Math.atan2(m[1], m[2])) / (2 * Math.PI)) < dark; }

// ---- quaternions [x, y, z, w] -----------------------------------------------------------------------------------------------------------------------------
export const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
export const qConj = (q) => [-q[0], -q[1], -q[2], q[3]];
/** v rotated by the unit quaternion q, as litSphere's rotateQ (t = 2 q.xyz x v; v + w t + q.xyz x t). */
export function qRot(q, v) { const t = mul(cross(q, v), 2), u = cross(q, t); return [v[0] + q[3] * t[0] + u[0], v[1] + q[3] * t[1] + u[1], v[2] + q[3] * t[2] + u[2]]; }
export const qAxis = (axis, ang) => { const s = Math.sin(ang / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(ang / 2)]; };
/** The unit quaternion of the rotation whose matrix has the columns X, Y, Z (a right-handed orthonormal basis). */
export function qBasis(X, Y, Z) {
    const m00 = X[0], m11 = Y[1], m22 = Z[2], tr = m00 + m11 + m22;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; return [(Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s, 0.25 * s]; }
    if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [0.25 * s, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s, (Y[2] - Z[1]) / s]; }
    if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(Y[0] + X[1]) / s, 0.25 * s, (Z[1] + Y[2]) / s, (Z[0] - X[2]) / s]; }
    const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, 0.25 * s, (X[1] - Y[0]) / s];
}
/** The mesh-to-world rotation at one instant: the mesh's x, y, z onto ax, up, e3, then about ax by 2 pi phase / cycles. */
export function bandQuat(F0, phase, { cycles = STEALTH.cycles } = {}) { return qMul(qAxis(F0.ax, (2 * Math.PI * phase) / cycles), qBasis(F0.ax, F0.up, F0.e3)); }

// ---- the band mesh (the card's fourth fleet) --------------------------------------------------------------------------------------------------------------
/**
 * A unit sphere as a gpuDriven lit mesh, gridded every `stepDeg` in theta (from the mesh's +x) and in phi_m = atan2(y, z) from -180 degrees, four vertices a quad (two triangles; at the poles one of them
 * has no area), NORMALS = positions, one flat colour a quad by the band rule at its middle: black on the dark bands, the ball's red elsewhere. The step must divide 360 / (cycles / dark) = 10 degrees, so
 * every band edge is a grid line. { positions, normals, indices, color, colors, quads, step }.
 */
export function bandMesh(stepDeg = STEALTH.meshStepDeg, { cycles = STEALTH.cycles, dark = STEALTH.dark } = {}) {
    const edge = 360 * dark / cycles;
    if (!(stepDeg > 0) || Math.abs(edge / stepDeg - Math.round(edge / stepDeg)) > 1e-9) throw new Error(`flyDayStealth.bandMesh: step ${stepDeg} -- a positive divisor of the band width (${edge} degrees)`);
    const nT = Math.round(180 / stepDeg), nP = Math.round(360 / stepDeg), nv = nT * nP * 4, R = Math.PI / 180;
    const positions = new Float32Array(nv * 3), normals = new Float32Array(nv * 3), colors = new Float32Array(nv * 4), indices = new Uint32Array(nT * nP * 6);
    const lit = V.FIELD.ball.map((x) => x / 255);
    let v = 0, k = 0;
    for (let i = 0; i < nT; i++) for (let j = 0; j < nP; j++) {
        const p0 = -180 + j * stepDeg, mid = (p0 + stepDeg / 2) * R, isDark = frac((cycles * mid) / (2 * Math.PI)) < dark, c = isDark ? [0, 0, 0] : lit;
        for (const [di, dj] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
            const th = (i + di) * stepDeg * R, ph = (p0 + dj * stepDeg) * R, p = [Math.cos(th), Math.sin(th) * Math.sin(ph), Math.sin(th) * Math.cos(ph)];
            positions.set(p, v * 3); normals.set(p, v * 3); colors.set([c[0], c[1], c[2], 1], v * 4); v++;
        }
        indices.set([v - 4, v - 1, v - 2, v - 4, v - 2, v - 3], k); k += 6;
    }
    return { positions, normals, indices, color: [1, 1, 1, 1], colors, quads: nT * nP, step: stepDeg };
}

// ---- the scenes ----------------------------------------------------------------------------------------------------------------------------------------------
/** One frame's striped scene: the ground off, one ball of kind "striped" carrying its quaternion q. Frozen. */
export function stripedScene(c, q, r = D.DAY_THREAT.r) {
    return Object.freeze({ ground: false, balls: Object.freeze([Object.freeze({ c: Object.freeze([c[0], c[1], c[2]]), r, kind: "striped", q: Object.freeze([q[0], q[1], q[2], q[3]]) })]) });
}
/** The arm's sceneOf for flyDay.runThreat: PLAIN null (runThreat's own worldScene, stage 1's ball); STATIC and MOVING the striped ball, its frame from the fly's eye at that frame. */
export function sceneOfArm(arm) {
    if (!STEALTH.arms.includes(arm)) throw new Error(`flyDayStealth.sceneOfArm: arm ${arm} -- plain, static or moving`);
    if (arm === "plain") return null;
    return (c, k, P) => stripedScene(c, bandQuat(bandFrame(P.eye, c), phaseOf(arm, k)));
}
/** The scene of a stored view, rebuilt from the flight and the eye at frame k (the reader's side of PICTURE). */
export function viewScene(arm, spec, k, eye) {
    const c = D.threatPath(spec, V.makePose(), STEALTH.lead).centres[k];
    const so = sceneOfArm(arm);
    return so ? so(c, k, V.makePose({ eye })) : D.worldScene(c);
}

// ---- the answer key with the striped kind ----------------------------------------------------------------------------------------------------------------
/** radianceAlong with the striped kind: the nearest of ground, balls and sky; a striped ball's hit is black on a dark band (the scene's quaternion), else shaded as the plain ball. */
export function radianceStriped(scene, eye, d) {
    let best = Infinity, col = V.FIELD.sky.map((v) => v / 255);
    if (scene.ground && d[1] < 0) {
        const t = -eye[1] / d[1], x = eye[0] + t * d[0], z = eye[2] + t * d[2];
        if (Math.abs(x) <= V.HALF && Math.abs(z) <= V.HALF) { best = t; col = V.groundColour(x, z).map((v) => v / 255); }
    }
    for (const b of scene.balls) {
        const oc = sub(eye, b.c), B = dot(oc, d), C = dot(oc, oc) - b.r * b.r, disc = B * B - C;
        if (disc < 0) continue;
        const t = -B - Math.sqrt(disc);
        if (!(t > 0 && t < best)) continue;
        best = t;
        if (b.kind === "marker") { col = V.FIELD.marker.map((v) => v / 255); continue; }
        const p = add(eye, mul(d, t)), n = mul(sub(p, b.c), 1 / b.r);
        if (b.kind === "striped" && darkInMesh(qRot(qConj(b.q), n))) { col = [0, 0, 0]; continue; }
        const s = shadeAt(n, p, V.FIELD.lamp, 0);
        col = V.FIELD.ball.map((v) => (v / 255) * s);
    }
    return col;
}
export const lumaStriped = (scene, eye, d) => { const c = radianceStriped(scene, eye, d); return V.lumaOf(c[0], c[1], c[2]); };
/** The key's panorama and eye values (flyEngineView.panoramaFromScene and keyEyeView with the striped kind); stage 1's key settings by default. */
export function panoramaStriped(scene, P, { width = STEALTH.keyPano.width, height = STEALTH.keyPano.height, ss = STEALTH.keyPano.ss } = {}) {
    return F.panoramaFromFunction(width, height, (x, y, z) => lumaStriped(scene, P.eye, V.toWorld(P, [x, y, z])), ss);
}
export function keyEyeStriped(scene, P, eye, opts = {}) { const pano = panoramaStriped(scene, P, opts); return { pano, values: F.eyeView(pano, eye) }; }

// ---- the flights, the stored frames, PICTURE ------------------------------------------------------------------------------------------------------------------
/** 13.2's flights in the card's order: arm by arm (plain, static, moving), within an arm kind by kind (loom, recede, pass), seeds ascending. The try-out: four flights on the try-out seeds. */
export function flightsOf(tryout = false) {
    if (tryout) return [{ arm: "plain", kind: "loom", seed: 61 }, { arm: "static", kind: "loom", seed: 61 }, { arm: "moving", kind: "loom", seed: 61 }, { arm: "moving", kind: "recede", seed: 62 }];
    return STEALTH.arms.flatMap((arm) => D.DAY_THREAT.kinds.flatMap((kind) => STEALTH.seeds.map((seed) => ({ arm, kind, seed }))));
}
/** Whether a flight's frames are stored (13.2: the STATIC and MOVING arms' LOOM flights). */
export const storesFrames = (f) => f.kind === "loom" && f.arm !== "plain";
/** Whether frame k is stored: every storeEvery-th frame from the end of the lead, and the takeoff frame. */
export const storedAt = (k, leadFrames, takeoffFrame) => (k >= leadFrames && (k - leadFrames) % STEALTH.storeEvery === 0) || k === takeoffFrame;

/** PICTURE's measure over pairs [{ card, key }] of value arrays: flyEngineView.errorStats (percent of full scale) over every value, and whether it is within section 47's C4. */
export function pictureOf(pairs) {
    if (!pairs.length) return { held: false, n: 0, median: NaN, p95: NaN, max: NaN, why: "no stored frames" };
    const a = [], b = [];
    for (const { card, key } of pairs) { if (card.length !== key.length) throw new Error(`flyDayStealth.pictureOf: ${card.length} card values against ${key.length}`); for (let i = 0; i < card.length; i++) { a.push(card[i]); b.push(key[i]); } }
    const e = V.errorStats(a, b);
    return { held: pictureHeld(e), n: e.n, median: e.median, p95: e.p95, max: e.max };
}
/** Section 47's C4 on { median, p95, max } (percent of full scale): each at most its bound. */
export function pictureHeld(e, T = STEALTH.picture) { return e.median <= T.median && e.p95 <= T.p95 && e.max <= T.max; }

/** float32s as base64, and back (no node Buffer). */
export function f32ToB64(values) {
    const b = new Uint8Array(Float32Array.from(values).buffer); let s = "";
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
}
export function b64ToF32(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Float32Array(u.buffer); }
