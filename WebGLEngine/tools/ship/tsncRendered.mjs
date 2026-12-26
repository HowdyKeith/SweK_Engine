// WebGLEngine/tools/ship/tsncRendered.mjs -- UNNUMBERED. Library behind the study `tsnc-rendered` (command tools/ship/tsncRenderedStudy.mjs, gate tools/ship/tsncRendered-selfcheck.mjs).
// Registered in brain/TSNC_RIG_RUNSHEET.md before it was written: what each codec does to a LIT PICTURE of a texture set, scored with LDR-FLIP (render/flip.mjs) against the same picture from the source maps.
// Everything here is plain JavaScript and pure, so the build box and the rig draw the same pictures and need no GPU: TSNC bundles exist only on the rig, the BCn and Basis files only here.
"use strict";
import { createHash } from "node:crypto";
import { prepare, flipOf } from "../../render/flip.mjs";

export const N = 2048, CHANNELS = Object.freeze(["diff", "norm", "arm"]);
const dir = (elev, az) => { const e = elev * Math.PI / 180, a = az * Math.PI / 180; return Object.freeze([Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)]); };
/** The two lights, as directions towards the light from a patch lying in x, y and facing +z: `high` 55 degrees above the surface from the upper right, `raking` 15 degrees from the left and a little below. */
export const LIGHTS = Object.freeze({ high: dir(55, 45), raking: dir(15, 200) });

/** The patch lit by one light: RGB bytes, one pixel per texel, seen from straight above. `maps` is { diff, norm, arm }, each { data, ch }. The formula is the fragment shader's of render/tsncMaterial.js, with N0 = z, T = x. */
export function litPatch(maps, w, h, L) {
    const { diff, norm, arm } = maps, out = new Uint8Array(w * h * 3), lin = Float64Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), hl = Math.hypot(L[0], L[1], L[2] + 1), H = [L[0] / hl, L[1] / hl, (L[2] + 1) / hl], fr = (1 - Math.max(H[2], 0)) ** 5;
    for (const [n, m] of Object.entries(maps)) if (m.data.length !== w * h * m.ch) throw new Error(`tsncRendered: ${n} has ${m.data.length} values, not ${w}x${h}x${m.ch}`);
    for (let i = 0; i < w * h; i++) {
        const d = i * diff.ch, q = i * norm.ch, a = i * arm.ch, ao = arm.data[a] / 255, rough = Math.min(1, Math.max(0.04, arm.data[a + 1] / 255)), metal = arm.data[a + 2] / 255;
        let x = norm.data[q] / 127.5 - 1, y = norm.data[q + 1] / 127.5 - 1, z = Math.max(norm.data[q + 2] / 127.5 - 1, 0.05); const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
        const nl = Math.max(x * L[0] + y * L[1] + z * L[2], 0), nv = Math.max(z, 1e-3), nh = Math.max(x * H[0] + y * H[1] + z * H[2], 0), r2 = rough * rough, r4 = r2 * r2, t = nh * nh * (r4 - 1) + 1, D = r4 / (3.14159265 * t * t);
        const k = (rough + 1) * (rough + 1) / 8, G = (nl / (nl * (1 - k) + k)) * (nv / (nv * (1 - k) + k)), s0 = D * G / Math.max(4 * nl * nv, 1e-3), up = 0.5 + 0.5 * y;
        for (let c = 0; c < 3; c++) {
            const alb = lin[diff.data[d + c]], F0 = 0.04 + (alb - 0.04) * metal, F = F0 + (1 - F0) * fr, sky = SKY[0][c] + (SKY[1][c] - SKY[0][c]) * up;
            let v = ((1 - metal) * alb / 3.14159265 * (1 - F) + s0 * F) * nl * 3.2 + alb * sky * ao * (1 - 0.5 * metal) + F0 * sky * 0.4 * metal * ao; v = v / (v + 1); out[i * 3 + c] = Math.round(255 * v ** (1 / 2.2));
        }
    }
    return out;
}
const SKY = [[0.10, 0.09, 0.08], [0.22, 0.28, 0.38]];

/** PSNR in dB over RGB of two byte images with their own channel counts; 99 when equal. */
export function psnrRgb(a, ca, b, cb) { const n = a.length / ca; let s = 0; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const d = a[i * ca + c] - b[i * cb + c]; s += d * d; } return s === 0 ? 99 : 10 * Math.log10(65025 / (s / (n * 3))); }
/** The first 16 hex digits of the SHA-256 of a map's RGB values: the same picture has the same one whatever PNG it came from. */
export function hashMap({ data, ch }) { const n = data.length / ch, o = ch === 3 ? data : new Uint8Array(n * 3); if (ch !== 3) for (let i = 0; i < n; i++) { o[i * 3] = data[i * ch]; o[i * 3 + 1] = data[i * ch + 1]; o[i * 3 + 2] = data[i * ch + 2]; } return createHash("sha256").update(o).digest("hex").slice(0, 16); }

/** One set scored: { hash, codecs: { <name>: { maps: { diff, norm, arm }, <light>: { flip, psnr } , flip } } }. `source` is maps; `codecs` a list of [name, () => maps], decoded one at a time; `flip` is the mean of the two lights. */
export function scoreSet(source, codecs, { w = N, h = N, lights = LIGHTS, say = () => {} } = {}) {
    const ref = {}, out = { hash: Object.fromEntries(CHANNELS.map((c) => [c, hashMap(source[c])])), codecs: {} };
    for (const [l, L] of Object.entries(lights)) { const px = litPatch(source, w, h, L); ref[l] = { px, prep: prepare(px, w, h, { ch: 3 }) }; }
    for (const [name, get] of codecs) {
        const m = get(), row = { maps: Object.fromEntries(CHANNELS.map((c) => [c, r4(psnrRgb(m[c].data, m[c].ch, source[c].data, source[c].ch), 2)])) };
        for (const [l, L] of Object.entries(lights)) { const px = litPatch(m, w, h, L); row[l] = { flip: r4(flipOf(ref[l].prep, prepare(px, w, h, { ch: 3 })).mean, 5), psnr: r4(psnrRgb(px, 3, ref[l].px, 3), 2) }; }
        row.flip = r4(Object.keys(lights).reduce((s, l) => s + row[l].flip, 0) / Object.keys(lights).length, 5); out.codecs[name] = row; say(name, row);
    }
    return out;
}
const r4 = (x, n) => Math.round(x * 10 ** n) / 10 ** n;

/** The rows of two reports joined per set: { rows: { set: { codec: row } }, apart: [sets whose sources differ between the machines], missing }. Pure. */
export function join(a, b) {
    const rows = {}, apart = [], missing = [];
    for (const s of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) { if (!a[s] || !b[s]) { missing.push(s); continue; } if (CHANNELS.some((c) => a[s].hash[c] !== b[s].hash[c])) { apart.push(s); continue; } rows[s] = { ...a[s].codecs, ...b[s].codecs }; }
    return { rows, apart, missing };
}
/** The registration's reading of joined rows (codecs bc1, bc1bc5, bc7, etc1s, uastc, low, high; `photo__` and `proc__` sets). Pure. */
export function read(rows) {
    const sets = Object.keys(rows), photo = sets.filter((s) => s.startsWith("photo__")), f = (s, c) => rows[s][c].flip, count = (list, p) => list.filter(p).length, mean = (list, c) => list.reduce((x, s) => x + f(s, c), 0) / list.length, all = Object.keys(rows[sets[0]] || {});
    const highNoWorse = count(sets, (s) => f(s, "high") <= f(s, "bc1")), photoNoWorse = count(photo, (s) => f(s, "high") <= f(s, "bc1")), lowRatio = mean(sets, "low") / mean(sets, "bc1");
    return { sets: sets.length, photo: photo.length, mean: Object.fromEntries(all.map((c) => [c, r4(mean(sets, c), 5)])), photoMean: Object.fromEntries(all.map((c) => [c, r4(mean(photo, c), 5)])),
        expect: { bc7Best: count(sets, (s) => all.every((c) => c === "bc7" || f(s, "bc7") < f(s, c))), highBeatsBc1: count(sets, (s) => f(s, "high") < f(s, "bc1")), lowWorseOnPhotoMean: mean(photo, "low") > mean(photo, "bc1"), etc1sWorseThanBc1: count(sets, (s) => f(s, "etc1s") > f(s, "bc1")), etc1sWorseThanHigh: count(sets, (s) => f(s, "etc1s") > f(s, "high")), bc5BeatsHigh: count(sets, (s) => f(s, "bc1bc5") < f(s, "high")) },
        highNoWorse, photoNoWorse, lowRatio: r4(lowRatio, 3), highReplacesBc1: highNoWorse >= 7 && photoNoWorse >= 3, lowCostsQuality: lowRatio > 1.25 };
}
