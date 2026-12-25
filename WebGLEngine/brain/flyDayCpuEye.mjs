// WebGLEngine/brain/flyDayCpuEye.mjs -- UNNUMBERED. A Day in the Life, stage 6 (brain/FLY_DAY_DEMO_WIP.md section 14, committed before this file existed): THE CPU EYE, the threat act's eye
// without WebGPU. It is the answer key's own eye (flyEngineView.keyEyeView; flyDayStealth.keyEyeStriped for the striped kind; 512 x 256 at ss 2, stage 1's key settings), made fast and kept BIT-EQUAL:
//   * With the ground off, every ray that misses the predator returns the sky, so a pixel none of whose sub-samples can hit the ball holds the sky's value by panoramaFromFunction's own sum.
//   * A pixel is TRACED when its centre lies within asin(r / d) + the largest centre-to-sub-sample angle (measured at build) + a margin (0.02 rad) of the ball's direction. A traced pixel is
//     panoramaFromFunction's mean of its ss x ss sub-samples by the scene's luma (flyEngineView.lumaAlong; flyDayStealth.lumaStriped when the ball is striped), the same sub-sample directions
//     (flyEyeView.dirOf's arithmetic), the same order, the same division.
//   * Each cell is flyEyeView.gatherDetail's weighted sum over its fixed pixel list, in its order. The lists, weights and weight sums are built once by gatherDetail's own loop (copied); a cell none of
//     whose pixels changed from the sky takes the value that loop gives on an all-sky panorama, computed once (the same operations on the same numbers).
// The ground on, or more than one ball, is refused. An eye within a ball traces every pixel. Pure; no node import (the page runs it as it is).
"use strict";
import * as V from "./flyEngineView.mjs";
import * as F from "./flyEyeView.mjs";
import * as D from "./flyDay.mjs";
import * as St from "./flyDayStealth.mjs";

const DEG = Math.PI / 180, TWO_PI = 2 * Math.PI;
const clamp1 = (x) => (x > 1 ? 1 : x < -1 ? -1 : x);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Section 14's constants. */
export const CPU_EYE = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 14, rows: Object.freeze(["GF", "EXACT", "EXACT-PAGE", "D3-CPU", "SAME", "D1-SAME"]) }),
    pano: St.STEALTH.keyPano,                       // 512 x 256 at ss 2, stage 1's key path (13.2)
    margin: 0.02,                                   // radians, added to the ball's angular radius and the largest centre-to-sub-sample angle
    arms: St.STEALTH.arms, kinds: D.DAY_THREAT.kinds, lead: St.STEALTH.lead, takeoff: true,
    seeds: Object.freeze(range(71, 80)), tryoutSeeds: Object.freeze(range(81, 85)), throwaway: 66, unused: Object.freeze(range(67, 70)),
    storeEvery: St.STEALTH.storeEvery,              // the stored frames: every 10th from the end of the lead, and the takeoff frame (flyDayStealth.storedAt), on EVERY flight
    d3: Object.freeze({ median: 16.7, p95: 33 }),   // stage 1's D3 (flyDayStage1Agg.STAGE1.d3), on this machine
});

/** 14.2's flights in stage 5's order: arm by arm (plain, static, moving), within an arm kind by kind (loom, recede, pass), seeds 71 to 80. The try-out: four flights on the try-out seeds, every arm and kind. */
export function flights6Of(tryout = false) {
    if (tryout) return [{ arm: "plain", kind: "loom", seed: 81 }, { arm: "static", kind: "recede", seed: 82 }, { arm: "moving", kind: "pass", seed: 83 }, { arm: "moving", kind: "loom", seed: 84 }];
    return CPU_EYE.arms.flatMap((arm) => CPU_EYE.kinds.flatMap((kind) => CPU_EYE.seeds.map((seed) => ({ arm, kind, seed }))));
}

/** The answer key's values for a scene seen by pose P (512 x 256 at ss 2 unless told): keyEyeStriped when the scene's ball is striped, keyEyeView otherwise. */
export function keyValuesFor(scene, P, eye, pano = CPU_EYE.pano) {
    const opts = { width: pano.width, height: pano.height, ss: pano.ss };
    return scene.balls.some((b) => b.kind === "striped") ? St.keyEyeStriped(scene, P, eye, opts).values : V.keyEyeView(scene, P, eye, opts).values;
}

/** a against b, bit for bit (Object.is a value): { equal, cells (how many differ), max (the largest |a - b|), first (the first cell that differs, or -1) }. */
export function compareBits(a, b) {
    if (!a || !b || a.length !== b.length) throw new Error(`flyDayCpuEye.compareBits: lengths ${a && a.length} and ${b && b.length}`);
    let cells = 0, max = 0, first = -1;
    for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) { cells++; if (first < 0) first = i; const d = Math.abs(a[i] - b[i]); max = d > max || Number.isNaN(d) ? d : max; }
    return { equal: cells === 0, cells, max, first };
}

/** Float64 values as base64 (little-endian bytes) and back; the page's stored values (14.2: float64). */
export function f64ToB64(v) {
    const b = new Uint8Array(Float64Array.from(v).buffer); let s = "";
    for (let k = 0; k < b.length; k += 8192) s += String.fromCharCode.apply(null, b.subarray(k, k + 8192));
    return btoa(s);
}
export function b64ToF64(s) { const bin = atob(s), b = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) b[k] = bin.charCodeAt(k); if (b.length % 8) throw new Error("flyDayCpuEye.b64ToF64: " + b.length + " bytes"); return new Float64Array(b.buffer); }

/**
 * The CPU eye of `eye` (flyEyeView.makeEye's): { n, width, height, ss, maxOff, margin, cells, view(scene, P) }. view returns { values (a new Float64Array, one a cell), traced, changed, gathered }:
 * the pixels traced, the traced pixels whose value is not the sky's, and the cells gathered from their lists this frame.
 */
export function makeCpuEye(eye, { width = CPU_EYE.pano.width, height = CPU_EYE.pano.height, ss = CPU_EYE.pano.ss, fwhmDeg = F.EYE.fwhmDeg, cutFwhm = F.EYE.cutFwhm, margin = CPU_EYE.margin } = {}) {
    if (!eye || !eye.dirs || eye.dirs.length % 3) throw new Error("flyDayCpuEye.makeCpuEye: eye -- flyEyeView.makeEye's");
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 4 || height < 2 || !Number.isInteger(ss) || ss < 1) throw new Error(`flyDayCpuEye.makeCpuEye: a ${width} x ${height} panorama at ss ${ss}`);
    if (!(margin >= 0)) throw new Error("flyDayCpuEye.makeCpuEye: margin " + margin + " -- at least 0");
    if (!(fwhmDeg > 0) || !(cutFwhm > 0)) throw new Error("flyDayCpuEye.makeCpuEye: fwhm and cut must be positive");
    const W = width, H = height, N = W * H, S2 = ss * ss, dAz = 360 / W, dEl = 180 / H;

    // the sub-sample directions: flyEyeView.dirOf(az, el) = [cos e cos a, -cos e sin a, sin e] at panoramaFromFunction's angles, the cosines and sines tabled by sub-column and sub-row
    const cA = new Float64Array(W * ss), sA = new Float64Array(W * ss), cE = new Float64Array(H * ss), sE = new Float64Array(H * ss);
    for (let c = 0; c < W; c++) for (let a = 0; a < ss; a++) { const r = (-180 + (c + (a + 0.5) / ss) * dAz) * DEG; cA[c * ss + a] = Math.cos(r); sA[c * ss + a] = Math.sin(r); }
    for (let r = 0; r < H; r++) for (let b = 0; b < ss; b++) { const e = (90 - (r + (b + 0.5) / ss) * dEl) * DEG; cE[r * ss + b] = Math.cos(e); sE[r * ss + b] = Math.sin(e); }
    // the pixel centres (for the trace test only), and the largest angle from a centre to one of its sub-samples, measured over every pixel
    const ctr = new Float64Array(N * 3);
    let maxOff = 0;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const p = r * W + c, d = F.dirOf(-180 + (c + 0.5) * dAz, 90 - (r + 0.5) * dEl);
        ctr[3 * p] = d[0]; ctr[3 * p + 1] = d[1]; ctr[3 * p + 2] = d[2];
        for (let b = 0; b < ss; b++) for (let a = 0; a < ss; a++) {
            const ce = cE[r * ss + b], x = ce * cA[c * ss + a], y = -ce * sA[c * ss + a], z = sE[r * ss + b];
            const ang = Math.acos(clamp1(d[0] * x + d[1] * y + d[2] * z)); if (ang > maxOff) maxOff = ang;
        }
    }

    // flyEyeView.gatherDetail's tables and loop, copied: each cell's pixel list, weights and weight sum, in its order
    const cosAz = new Float64Array(W), sinAz = new Float64Array(W), cosEl = new Float64Array(H), sinEl = new Float64Array(H), dOm = new Float64Array(H);
    for (let c = 0; c < W; c++) { const a = (-180 + (c + 0.5) * 360 / W) * DEG; cosAz[c] = Math.cos(a); sinAz[c] = Math.sin(a); }
    for (let r = 0; r < H; r++) { const e = (90 - (r + 0.5) * 180 / H) * DEG; cosEl[r] = Math.cos(e); sinEl[r] = Math.sin(e); dOm[r] = (TWO_PI / W) * (Math.sin((90 - r * 180 / H) * DEG) - Math.sin((90 - (r + 1) * 180 / H) * DEG)); }
    const axes = eye.dirs, n = axes.length / 3, K = (4 * Math.LN2) / ((fwhmDeg * DEG) ** 2), thMax = cutFwhm * fwhmDeg * DEG, cosMax = Math.cos(thMax);
    const idx = [], wts = [], sw = new Float64Array(n), pixels = new Int32Array(n);
    for (let k = 0; k < n; k++) {
        const ax = axes[3 * k], ay = axes[3 * k + 1], az = axes[3 * k + 2], el = Math.asin(clamp1(az)), polar = Math.abs(el) + thMax >= Math.PI / 2;
        const rTop = Math.max(0, Math.floor((90 - (el + thMax) / DEG) / dEl)), rBot = Math.min(H - 1, Math.ceil((90 - (el - thMax) / DEG) / dEl));
        let c0 = 0, nc = W;
        if (!polar) { const lam = Math.atan2(-ay, ax) / DEG, half = Math.asin(Math.sin(thMax) / Math.cos(el)) / DEG; c0 = Math.floor((lam - half + 180) / dAz) - 1; nc = Math.min(W, Math.ceil((2 * half) / dAz) + 3); }
        const ii = [], ww = []; let s = 0;
        for (let r = rTop; r <= rBot; r++) {
            const ce = cosEl[r], se = sinEl[r], dO = dOm[r], base = r * W;
            for (let q = 0; q < nc; q++) {
                const c = (((c0 + q) % W) + W) % W, dt = ce * (ax * cosAz[c] - ay * sinAz[c]) + az * se;
                if (dt < cosMax) continue;
                const th = Math.acos(dt > 1 ? 1 : dt), w = Math.exp(-K * th * th) * dO;
                s += w; ii.push(base + c); ww.push(w);
            }
        }
        idx.push(Int32Array.from(ii)); wts.push(Float64Array.from(ww)); sw[k] = s; pixels[k] = ii.length;
    }
    // each pixel's cells (the lists inverted), to find the cells a changed pixel reaches
    const cnt = new Int32Array(N + 1);
    for (let k = 0; k < n; k++) for (const p of idx[k]) cnt[p + 1]++;
    for (let p = 0; p < N; p++) cnt[p + 1] += cnt[p];
    const cellsOf = new Int32Array(cnt[N]), fill = cnt.slice(0, N);
    for (let k = 0; k < n; k++) for (const p of idx[k]) cellsOf[fill[p]++] = k;

    // the sky: one ray's luma (no hit) and the pixel's mean of ss x ss of them, as panoramaFromFunction sums; then each cell's value on an all-sky panorama, by the gather's own loop
    const skyL = V.lumaAlong({ ground: false, balls: [] }, [0, 0, 0], [1, 0, 0]);
    let s0 = 0; for (let j = 0; j < S2; j++) s0 += skyL;
    const skyPix = s0 / (ss * ss), skyVal = new Float64Array(n);
    for (let k = 0; k < n; k++) { const ww = wts[k]; let sl = 0; for (let i = 0; i < ww.length; i++) sl += ww[i] * skyPix; skyVal[k] = sw[k] > 0 ? sl / sw[k] : NaN; }

    const data = new Float64Array(N).fill(skyPix), mark = new Int32Array(n), touched = [];
    let stamp = 0;
    return {
        n, width: W, height: H, ss, maxOff, margin, cells: { pixels, weight: sw }, skyPix,
        /** The eye's values for `scene` seen by pose P: bit-equal to keyValuesFor(scene, P, eye, { width, height, ss }) (the ground off, at most one ball). */
        view(scene, P) {
            if (!scene || !Array.isArray(scene.balls)) throw new Error("flyDayCpuEye.view: scene -- { ground, balls }");
            if (scene.ground) throw new Error("flyDayCpuEye.view: the ground is on -- every pixel below the horizon would need its ray (14.2 refuses it)");
            if (scene.balls.length > 1) throw new Error("flyDayCpuEye.view: " + scene.balls.length + " balls -- at most one (14.2)");
            if (!P || !P.eye || !P.f || !P.l || !P.u) throw new Error("flyDayCpuEye.view: P -- flyEngineView.makePose's");
            stamp++;
            for (const p of touched) data[p] = skyPix;
            touched.length = 0;
            let traced = 0, changed = 0, gathered = 0;
            if (scene.balls.length) {
                const b = scene.balls[0];
                if (!(b.r > 0)) throw new Error("flyDayCpuEye.view: a ball's radius " + b.r + " -- positive");
                const luma = b.kind === "striped" ? St.lumaStriped : V.lumaAlong, e = P.eye;
                const dx = b.c[0] - e[0], dy = b.c[1] - e[1], dz = b.c[2] - e[2], L = Math.hypot(dx, dy, dz);
                let every = !(L > b.r), cosLim = -2, ux = 0, uy = 0, uz = 0, rMin = 0, rMax = H - 1;
                if (!every) {
                    const uf = V.toFly(P, [dx / L, dy / L, dz / L]), ang = Math.asin(b.r / L) + maxOff + margin;
                    if (ang >= Math.PI) every = true;
                    else {
                        cosLim = Math.cos(ang); ux = uf[0]; uy = uf[1]; uz = uf[2];
                        // rows whose centres lie within ang of the ball's elevation (a pixel's angle to the ball is at least the difference of their elevations), a row of slack each side
                        const elB = Math.asin(clamp1(uz)) / DEG, angD = ang / DEG;
                        rMin = Math.max(0, Math.floor((90 - elB - angD) / dEl - 0.5) - 1); rMax = Math.min(H - 1, Math.ceil((90 - elB + angD) / dEl - 0.5) + 1);
                    }
                }
                for (let r = rMin; r <= rMax; r++) for (let c = 0; c < W; c++) {
                    const p = r * W + c;
                    if (!every && ctr[3 * p] * ux + ctr[3 * p + 1] * uy + ctr[3 * p + 2] * uz < cosLim) continue;
                    traced++;
                    let s = 0;
                    for (let bb = 0; bb < ss; bb++) for (let a = 0; a < ss; a++) {
                        const ce = cE[r * ss + bb];
                        s += luma(scene, e, V.toWorld(P, [ce * cA[c * ss + a], -ce * sA[c * ss + a], sE[r * ss + bb]]));
                    }
                    const v = s / (ss * ss);
                    if (v !== skyPix) { data[p] = v; touched.push(p); changed++; for (let i = cnt[p]; i < cnt[p + 1]; i++) mark[cellsOf[i]] = stamp; }
                }
            }
            const values = new Float64Array(n);
            for (let k = 0; k < n; k++) {
                if (mark[k] !== stamp) { values[k] = skyVal[k]; continue; }
                const ii = idx[k], ww = wts[k]; let sl = 0;
                for (let i = 0; i < ii.length; i++) sl += ww[i] * data[ii[i]];
                values[k] = sw[k] > 0 ? sl / sw[k] : NaN; gathered++;
            }
            return { values, traced, changed, gathered };
        },
    };
}
