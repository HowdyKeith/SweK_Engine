// WebGLEngine/brain/lplc2Eye.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Eye-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 163 (registered first)
//
// THE EYE IN FRONT OF THE LPLC2 CELLS. The model's motion detectors (brain/flyEmdLplc2Gf.mjs, layer 1) compare neighbouring one-degree pixels of a sharp image. Here the image is blurred by the lenses' acceptance
// angle first, and a detector's two inputs lie a column apart about the point they had. With no blur and arms of one pixel it is that layer bit for bit. The cells, their weights, the stimuli, the calcium and
// the score are Parts 151's to 161's. Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as D from "./lplc2Decay.mjs";
import * as C from "./lplc2Calcium.mjs";
import * as L from "./lplc2Limit.mjs";
import * as V from "./lplc2Weight.mjs";

/** The registered round: the acceptance angle (degrees, full width at half height), the arms (pixels of one degree), what is read beside them, and the exponents, decays and strengths of a response. */
export const EYE163 = Object.freeze({
    fwhm: 5.7, apart: 5, cut: 4, sharp: Object.freeze({ fwhm: 0, apart: 1 }),
    beside: Object.freeze({ "the blur alone": Object.freeze({ fwhm: 5.7, apart: 1 }), "the arms alone": Object.freeze({ fwhm: 0, apart: 5 }), "8.23 degrees": Object.freeze({ fwhm: 8.23, apart: 5 }), "arms 3 apart": Object.freeze({ fwhm: 5.7, apart: 3 }), "arms 7 apart": Object.freeze({ fwhm: 5.7, apart: 7 }) }),
    expos: L.LIMIT159.expos, taus: D.DECAY155.taus, gs: L.LIMIT159.gs, between: 3, passes: L.LIMIT159.passes, bandPasses: L.LIMIT159.bandPasses, bandTaus: L.LIMIT159.bandTaus,
});
/** The blur's weights, one degree a step from the middle outward on both sides, adding up to 1; [1] for no blur. */
export function kernel163(fwhm, cut = EYE163.cut) {
    if (!(Number.isFinite(fwhm) && fwhm >= 0)) throw new Error(`lplc2Eye.kernel163: a width of 0 degrees or more, got ${fwhm}`);
    if (fwhm === 0) return [1];
    const s = fwhm / (2 * Math.sqrt(2 * Math.log(2))), r = Math.ceil(cut * s), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), sum = k.reduce((a, b) => a + b, 0);
    return k.map((x) => x / sum);
}
/** A W x W image blurred along x and then y; beyond the frame its edge pixel goes on. */
export function blur163(data, W, k) {
    const r = (k.length - 1) / 2, mid = new Float64Array(W * W), out = new Float32Array(W * W); if (r === 0) return data;
    const at = (i) => (i < 0 ? 0 : i >= W ? W - 1 : i);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let s = 0; for (let j = -r; j <= r; j++) s += k[j + r] * data[y * W + at(x + j)]; mid[y * W + x] = s; }
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { let s = 0; for (let j = -r; j <= r; j++) s += k[j + r] * mid[at(y + j) * W + x]; out[y * W + x] = s; }
    return out;
}
/**
 * Layer 1 behind the eye: { step(frame) -> { maps: { dh, dv, q } | null } }, layer151's maps. Detector i's inputs are the pixels i - (apart - 1) / 2 and `apart` further on (none across the frame's end).
 * `edge` > 0 adds Part 151's edge form, that strength times the flicker's difference between the detector's own inputs.
 */
export function eye163({ W, fwhm = EYE163.fwhm, apart = EYE163.apart, edge = 0 } = {}) {
    if (!(Number.isInteger(apart) && apart % 2 === 1 && apart > 0 && apart < W)) throw new Error(`lplc2Eye.eye163: the arms are an odd number of pixels apart, inside the frame, got ${apart}`);
    if (!(Number.isFinite(edge) && edge >= 0)) throw new Error(`lplc2Eye.eye163: an edge strength of 0 or more, got ${edge}`);
    const p = FE.PARAMS, step = P.POP.step, aHP = p.tauHP / (p.tauHP + step), aLP = step / (p.tauLP + step), n = W * W, before = (apart - 1) / 2, k = kernel163(fwhm), A = () => new Float32Array(n);
    const hp = A(), xprev = A(), onLp = A(), offLp = A(), on = A(), off = A(); let started = false, seen = null, x = null;
    return {
        step(frame) {
            if (frame.w !== W || frame.h !== W) throw new Error(`lplc2Eye.eye163: the frame is ${frame.w} x ${frame.h}, the eye ${W}`);
            if (frame !== seen) { seen = frame; x = Float32Array.from(blur163(frame.data, W, k), (v) => v * p.lumScale); }
            if (!started) { xprev.set(x); started = true; return { maps: null }; }
            for (let i = 0; i < n; i++) { hp[i] = aHP * (hp[i] + x[i] - xprev[i]); xprev[i] = x[i]; const a = hp[i] - p.cutOn, b = -hp[i] - p.cutOff; on[i] = a > 0 ? a : 0; off[i] = b > 0 ? b : 0; }
            const dh = new Float64Array(n), dv = new Float64Array(n), q = new Float64Array(n);
            for (let i = 0; i < n; i++) q[i] = onLp[i] * on[i] + offLp[i] * off[i];
            const pair = (i, j) => { const go = onLp[i] * on[j] + offLp[i] * off[j], back = on[i] * onLp[j] + off[i] * offLp[j]; return go - back; };
            for (let y = 0; y < W; y++) for (let c = 0; c < W; c++) {
                const at = y * W + c, l = c - before, t = y - before;
                if (l >= 0 && l + apart < W) { const i = y * W + l; dh[at] = pair(i, i + apart); if (edge > 0) dh[at] += edge * (q[i] - q[i + apart]); }
                if (t >= 0 && t + apart < W) { const i = t * W + c, j = i + apart * W; dv[at] = pair(i, j); if (edge > 0) dv[at] += edge * (q[i] - q[j]); }
            }
            for (let i = 0; i < n; i++) { onLp[i] += aLP * (on[i] - onLp[i]); offLp[i] += aLP * (off[i] - offLp[i]); }
            return { maps: { dh, dv, q } };
        },
    };
}
/** Part 161's walk of weighted cells behind an eye ({ fwhm, apart }). */
export function course163(stim, cells, { eye, W = P.POP.window, form = null, g = 0, ...how }) {
    if (form !== null && !O.ONSET151.forms.includes(form)) throw new Error(`lplc2Eye.course163: the form is ${O.ONSET151.forms.join(", ")} or null, got ${JSON.stringify(form)}`);
    return V.course161(stim, cells, { W, model: eye163({ W, ...eye, edge: form === "edge" ? g : 0 }), form: form === "area" ? "area" : null, g: form === "area" ? g : 0, ...how });
}
/** One eye's and field's misses at every exponent and decay, named `arm`; null where a cell has no answer to the growing disc. */
export const scan163 = (grow, growths, fly, arm, r = EYE163) => V.scan161(grow, growths, fly, null, r).map(({ d, ...x }) => ({ arm, ...x }));
/** The best row of an arm, among those with a miss; its square only, or any exponent. */
export const best163 = (rows, arm, any = false) => { const q = rows.filter((x) => x.arm === arm && Number.isFinite(x.miss) && (any || x.expo === 2)); return q.length ? C.best157(q) : null; };
/** What a row has at an end of its grid. */
export function edges163(row, r = EYE163) { return [...(row.expo === r.expos[0] ? ["exponent"] : []), ...(row.tau === r.taus[0] || row.tau === r.taus[r.taus.length - 1] ? ["decay"] : [])]; }
const num = (x) => String(Number(x.toPrecision(3))), KEYS = ["eye", "measured", "exponent"], NAMES = { eye: "THE EYE", measured: "WITH MEASURED FIELDS", exponent: "WITH AN EXPONENT" };
/** The verdict, in the registration's words. An arm: { expo, tau, misses, silence, timing, form, forms, with }, as Part 161's. */
export function verdict163(run) {
    const fit = (k) => { const x = run[k], e = edges163(x); return `${NAMES[k]} ${k === "exponent" ? `p ${x.expo}, ` : ""}decay ${x.tau} s ${D.word155(x.misses)} (miss ${x.misses[0].toFixed(2)})${e.length ? `, AT THE EDGE: ${e.join(" and ")}` : ""}`; };
    const ring = (x) => { const q = x.forms[x.form]; return `${x.form.toUpperCase()} g ${num(q.g)}${q.edge ? " (AT THE EDGE)" : ""} ${C.circlesWord157(q.misses)} (miss ${q.misses[0].toFixed(2)})`; }, three = (f) => KEYS.map((k) => f(run[k])).join(" | ");
    return `EYE: ${KEYS.map(fit).join("; ")}; SILENCE ${three((x) => x.silence)}; TIMING ${three((x) => x.timing)}; CIRCLES ${three(ring)}; WITH THE RESPONSE: SILENCE ${three((x) => x.with.silence)}; GROWTHS ${three((x) => x.with.growths)}; TIMING ${three((x) => x.with.timing)}; SHARE ${three((x) => x.with.share)}`;
}
/** A run (brain/lplc2EyeRun.json) in lines. */
export function report163(run, fly) {
    const out = [], f = (x, d = 2) => x.toFixed(d), list = (xs, d = 2) => xs.map((x) => f(x, d)).join(", "), quiet = (s) => O.SILENT151.map((x) => `${x} ${f(s[x])}`).join(", "), ms = (h) => `looms ${list(h.times.map((t) => 1000 * t), 1)} ms, miss ${f(1000 * h.timingMiss)} against ${f(1000 * h.timingWithout)}`;
    const miss = (arm) => { const a = best163(run.rows, arm), b = best163(run.rows, arm, true); return a ? `${f(a.miss)} (decay ${a.tau}) | ${f(b.miss)} (p ${b.expo}, decay ${b.tau})` : "a cell with no answer"; };
    out.push(`PART 163: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`);
    out.push(`THE BEST MISS (its square | any exponent): the sharp one-degree image ${miss("sharp")}; THE EYE ${miss("eye")}; WITH MEASURED FIELDS ${miss("measured")}`);
    out.push(`READ BESIDE THEM: ${Object.keys(EYE163.beside).map((k) => `${k} ${miss(k)}`).join("; ")}`);
    for (const k of KEYS) {
        const x = run[k], h = x.with; out.push(`${NAMES[k]}: p ${x.expo}, decay ${x.tau} s, miss ${f(x.misses[0])} (a pixel earlier ${f(x.misses[1])}, later ${f(x.misses[2])}; by growth ${list(x.each)}); ends ${list(x.ends)} %`);
        out.push(`  silent ${quiet(x.silent)} (${x.silence}); ${ms(x)} (${x.timing})`);
        for (const form of O.ONSET151.forms) { const q = x.forms[form]; out.push(`  ${form.toUpperCase()}${form === x.form ? " (the better form)" : ""}: g ${num(q.g)}${q.edge ? " AT THE EDGE" : ""}${q.silenced ? ` (${q.silenced} strengths left a cell with no answer)` : ""}, circles ${list(q.circles)} (the fly ${list(fly.staticPct)}), miss ${f(q.misses[0])} (band ${list(q.misses.slice(1))}): ${C.circlesWord157(q.misses)}`); }
        out.push(`  with it: silent ${quiet(h.silent)} (${h.silence}); growths' miss ${f(h.growthsMiss)} (${h.growths}); ${ms(h)} (${h.timing}); shares ${list(h.shares)} mV (${h.share})`);
    }
    out.push(`VERDICT: ${verdict163(run)}`);
    return out;
}
