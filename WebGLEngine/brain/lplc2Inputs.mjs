// WebGLEngine/brain/lplc2Inputs.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Inputs-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 175 (registered first)
//
// MOTION DETECTORS MADE OF T5'S MEASURED INPUTS. Tm1, Tm2 and Tm9 each see the frame through their own centre-surround field and first-order filter (Arenz et al. 2017, Table S2: brain/arenz2017T5.json); a detector multiplies a far
// arm (Tm1 or Tm9) by Tm2 5 degrees on, and THREE divides that by Tm9 on the near side. Read alone on a passing edge (against T5's own answer) and on gratings, then walked under LPLC2 and fitted by Part 173's scan.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as V from "./lplc2Weight.mjs";
import * as X from "./lplc2Release.mjs";

/** The registered round: the detectors, the arms' distance, THREE's constants, the edge test's leak and bar, the grating's wavelength, frequencies and band, and Part 174's joint miss to beat. */
export const INPUTS175 = Object.freeze({
    layers: Object.freeze(["TM1", "TM9", "THREE"]), old: Object.freeze(["SHARP", "EYE"]), cells: Object.freeze(["Tm1", "Tm2", "Tm9"]), states: Object.freeze(["control", "cdm", "raw"]), apart: 5, cs: Object.freeze([0.01, 0.03, 0.1, 0.3, 1]), background: 0.5,
    indicator: 0.35, edgesBar: 10, wavelength: 24, hz: Object.freeze([0.1, 0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12]), band: Object.freeze([0.5, 1.5]), settleS: 2, afterS: 1, tails: 3, beat: 8.69,
});
/** A Gaussian of this full width at half height, cut at three standard deviations and adding up to 1: its centre and one side. */
export function kernel175(fwhm, r = INPUTS175) { const s = fwhm / (2 * Math.sqrt(2 * Math.LN2)), n = Math.ceil(r.tails * s), k = Float64Array.from({ length: n + 1 }, (_, i) => Math.exp((-i * i) / (2 * s * s))); let sum = k[0]; for (let i = 1; i <= n; i++) sum += 2 * k[i]; return k.map((x) => x / sum); }
/** `data` (w x h) spread by a kernel both ways, the frame's border carried on outwards. */
export function spread175(data, w, h, k) {
    const n = k.length - 1, line = new Float64Array(w + 2 * n), mid = new Float64Array(w * h);
    for (let y = 0; y < h; y++) {
        const at = y * w; for (let x = 0; x < n; x++) { line[x] = data[at]; line[w + n + x] = data[at + w - 1]; } for (let x = 0; x < w; x++) line[n + x] = data[at + x];
        for (let x = 0; x < w; x++) { const c = x + n; let s = k[0] * line[c]; for (let i = 1; i <= n; i++) s += k[i] * (line[c - i] + line[c + i]); mid[at + x] = s; }
    }
    if (h === 1) return mid; const out = new Float64Array(w * h);
    for (let y = 0; y < h; y++) { const at = y * w; for (let x = 0; x < w; x++) out[at + x] = k[0] * mid[at + x]; for (let i = 1; i <= n; i++) { const a = Math.max(0, y - i) * w, b = Math.min(h - 1, y + i) * w, q = k[i]; for (let x = 0; x < w; x++) out[at + x] += q * (mid[a + x] + mid[b + x]); } }
    return out;
}
/** The input cells on a w x h frame: step(frame) gives null first (the filters settled on that frame), then { Tm1, Tm2, Tm9 }, each { off, on }: the filtered contrast of the field (1 a full dark step), split by its sign. */
export function inputs175({ w, h = w, filters, r = INPUTS175, step = P.POP.step } = {}) {
    const n = w * h, cells = r.cells.map((name) => { const f = filters[name]; if (!f) throw new Error(`lplc2Inputs.inputs175: no filter for ${name}`); return { name, f, cen: kernel175(f.cen), wide: kernel175(f.wide), sur: f.sur * (f.wide / f.cen) ** 2, aHP: f.hp === null ? null : f.hp / (f.hp + step), aLP: step / (f.lp + step), K: f.K ?? null, x: null, hp: new Float64Array(n), lp: new Float64Array(n), off: new Float64Array(n), on: new Float64Array(n) }; }); let seen = null, started = false;
    return {
        step(frame) {
            if (frame.w !== w || frame.h !== h) throw new Error(`lplc2Inputs.inputs175: the frame is ${frame.w} x ${frame.h}, the inputs ${w} x ${h}`);
            const fresh = frame !== seen, dark = fresh ? Float64Array.from(frame.data, (v) => 1 - v / r.background) : null, fields = new Map(); seen = frame;
            for (const c of cells) {
                const was = c.x; if (fresh) { const key = `${c.f.cen} ${c.f.wide} ${c.f.sur}`; if (!fields.has(key)) { const a = spread175(dark, w, h, c.cen), b = spread175(dark, w, h, c.wide); for (let i = 0; i < n; i++) a[i] -= c.sur * b[i]; fields.set(key, a); } c.x = fields.get(key); }   // cells with one field share it
                if (!started) { if (c.aHP === null) c.lp.set(c.x); continue; }
                const { x, hp, lp, off, on, aHP, aLP } = c;
                for (let i = 0; i < n; i++) { let u = x[i]; if (aHP !== null) { u = aHP * (hp[i] + x[i] - was[i]); hp[i] = u; } const v = lp[i] + aLP * (u - lp[i]); lp[i] = v; off[i] = v > 0 ? v : 0; on[i] = v < 0 ? -v : 0; }
                if (c.K !== null) for (const s of [off, on]) for (let i = 0; i < n; i++) s[i] *= (1 + c.K) / (c.K + s[i]);   // a ceiling (Part 199), 1 staying 1
            }
            if (!started) { started = true; return null; } return Object.fromEntries(cells.map((c) => [c.name, { off: c.off, on: c.on }]));
        },
    };
}
const known = (name) => { if (!INPUTS175.layers.includes(name)) throw new Error(`lplc2Inputs: the detectors are ${INPUTS175.layers.join(", ")}, got ${JSON.stringify(name)}`); };
/** One detector's maps { dh, dv, q } from the inputs' signals: rightward (downward) less leftward (upward), OFF and ON added. `c` is THREE's constant. */
export function detect175(name, sig, w, h = w, c = null, r = INPUTS175) {
    known(name); if (name === "THREE" && !(c > 0)) throw new Error(`lplc2Inputs.detect175: THREE needs its constant, got ${c}`);
    const n = w * h, dh = new Float64Array(n), dv = new Float64Array(n), q = new Float64Array(n), far = sig[name === "TM9" ? "Tm9" : "Tm1"], mid = sig.Tm2, near = sig.Tm9, d = r.apart, half = (d - 1) / 2;
    for (const s of ["off", "on"]) {
        const F = far[s], M = mid[s], K = near[s];
        const line = (out, start, gap, len) => { if (name === "THREE") { for (let j = d; j + d < len; j++) { const m = start + j * gap, a = m - d * gap, b = m + d * gap; if (M[m] > 0) out[m] += M[m] * (F[a] / (K[b] + c) - F[b] / (K[a] + c)); } } else for (let j = 0; j + d < len; j++) { const a = start + j * gap, b = a + d * gap; out[a + half * gap] += F[a] * M[b] - F[b] * M[a]; } };
        for (let y = 0; y < h; y++) line(dh, y * w, 1, w); if (h > 1) for (let x = 0; x < w; x++) line(dv, x, w, h);
    }
    return { dh, dv, q };
}
/** A model of one detector, as Part 151's layers: step(frame) -> { maps }. */
export function layer175(name, { w, h = w, filters, c = null }) { known(name); const eyes = inputs175({ w, h, filters }); return { step(frame) { const s = eyes.step(frame); return { maps: s && detect175(name, s, w, h, c) }; } }; }
/** The largest leaky integral of one detector's positive part at the middle of the frame while a dark edge passes at `speed`, from off the left border to a second after it has left. */
export function edge175(model, speed, { w, h = w, r = INPUTS175, step = P.POP.step } = {}) {
    const n = Math.round((w / speed + r.afterS) / step), at = Math.floor(h / 2) * w + Math.floor(w / 2), keep = Math.exp(-step / r.indicator); let c = 0, top = 0;
    for (let k = 0; k <= n; k++) {
        const x = speed * k * step, line = Float32Array.from({ length: w }, (_, i) => r.background * (1 - Math.max(0, Math.min(1, x - i)))), data = new Float32Array(w * h); for (let y = 0; y < h; y++) data.set(line, y * w);
        const m = model.step({ w, h, data }).maps; if (!m) continue; c = c * keep + Math.max(0, m.dh[at]) * step; if (c > top) top = c;
    }
    return top;
}
/** In per cent of the largest. */
export const pct175 = (xs) => { const top = Math.max(...xs); if (!(top > 0)) throw new Error("lplc2Inputs.pct175: no answer"); return xs.map((x) => (100 * x) / top); };
/** The edge test: the rms between a detector's answers and T5's, each in per cent of its own largest. */
export const missEdges175 = (tops, fly) => Math.sqrt(pct175(tops).reduce((s, x, i) => s + (x - pct175(fly)[i]) ** 2, 0) / tops.length);
/** THREE's constant with the least miss on the edges: tops by constant, in INPUTS175.cs' order; the first of a tie. */
export function choose175(byC, fly, r = INPUTS175) { if (byC.length !== r.cs.length) throw new Error("lplc2Inputs.choose175: one list a constant"); const m = byC.map((t) => missEdges175(t, fly)); return { c: r.cs[m.indexOf(Math.min(...m))], misses: m }; }
/** One detector's mean positive part under a full-contrast square wave of 24 degrees drifting right, over the middle period and whole cycles of at least a second, after 2 s. */
export function grating175(model, hz, { w, h = w, r = INPUTS175, step = P.POP.step } = {}) {
    const lam = r.wavelength; if (w < 3 * lam) throw new Error(`lplc2Inputs.grating175: three periods of ${lam} do not go in ${w}`);
    const from = Math.round(r.settleS / step), n = Math.round(Math.max(1, Math.ceil(hz - 1e-9)) / hz / step), a = Math.floor((w - lam) / 2), row = Math.floor(h / 2) * w; let sum = 0;
    for (let k = 0; k <= from + n; k++) {
        const line = Float32Array.from({ length: w }, (_, x) => { const u = x / lam - hz * k * step; return u - Math.floor(u) < 0.5 ? 2 * r.background : 0; }), data = new Float32Array(w * h); for (let y = 0; y < h; y++) data.set(line, y * w);
        const m = model.step({ w, h, data }).maps; if (k <= from) continue; for (let x = a; x < a + lam; x++) sum += Math.max(0, m.dh[row + x]);
    }
    return sum / (n * lam);
}
/** Part 161's walk of the cells (compiled, with flat weights) under all three detectors at once, the inputs shared: { TM1, TM9, THREE }, each a course. */
export function course175(stim, cells, { W = P.POP.window, filters, c, frameOf = null }) {
    const names = INPUTS175.layers, n = stim.n, eyes = inputs175({ w: W, filters }), out = Object.fromEntries(names.map((k) => [k, { n, has: new Uint8Array(n), s: cells.map(() => new Float64Array(n)), hold: stim.hold, last: stim.last }])); let room = null, at = null, f = null;
    for (let t = 0; t < n; t++) {
        if (frameOf) { const th = stim.theta(t); if (th !== at) { at = th; f = frameOf(t); } } else f = stim.frame(t);
        const sig = eyes.step(f); if (!sig) continue;
        for (const k of names) { room = O.prepare151(detect175(k, sig, W, W, c), W, {}, room); out[k].has[t] = 1; for (let i = 0; i < cells.length; i++) out[k].s[i][t] = V.sum161(cells[i], room, W); }
    }
    return out;
}
/** A detector's words alone: { edges (peaks), gratings (means) }. */
export function alone175(x, fly, r = INPUTS175) { const miss = missEdges175(x.edges, fly), hz = r.hz[x.gratings.indexOf(Math.max(...x.gratings))]; return { miss, edges: miss <= r.edgesBar ? "AS MEASURED" : "NOT AS MEASURED", hz, gratings: hz >= r.band[0] && hz <= r.band[1] ? "AS MEASURED" : "NOT AS MEASURED" }; }
const num = (x) => String(Number(x.toPrecision(3))), set = (x) => `p ${x.expo}, decay ${x.tau} s${"K" in x ? `, K ${num(x.K)}` : ""}${"u" in x ? `, u ${num(x.u)}` : ""}`, f2 = (x) => x.toFixed(2), short = (w) => (w === "AS MEASURED" ? "AS" : "NOT AS");
/** The verdict, in the registration's words. run: { alone: { NAME: { edges, gratings } }, c, arms }; fly the edge curve. */
export function verdict175(run, fly) {
    const r = INPUTS175, all = [...r.old, ...r.layers], words = all.map((k) => alone175(run.alone[k], fly)), at = S.bestArm173(run.arms), x = run.arms[at], w = S.words173(x), e = S.edges173(x.row);
    return `INPUTS: EDGES ${all.map((k, i) => `${k} ${f2(words[i].miss)}${k === "THREE" ? ` (c ${run.c})` : ""} ${short(words[i].edges)}`).join(", ")} MEASURED; GRATINGS ${all.map((k, i) => `${k} ${words[i].hz} Hz ${short(words[i].gratings)}`).join(", ")} MEASURED; `
        + `${Object.entries(run.arms).map(([k, a]) => `${k} ${set(a.row)}: ${f2(a.row.growths)}, ${f2(a.row.speeds)}`).join("; ")}; BEST ${at}${e.length ? ` (AT THE EDGE: ${e.join(" and ")})` : ""} (GROWTHS ${w.growths}, SPEEDS ${w.speeds}, FAST PEAKS ${w.fast}, WHOLE ${w.whole}, SILENCE ${w.silence}, TIMING ${w.timing}) `
        + `${S.stands173(x) ? "STANDS" : "DOES NOT STAND"}, ${x.row.joint < r.beat ? "BETTER" : "NOT BETTER"} than Part 174's ${r.beat} (${f2(x.row.joint)})`;
}
/** A run (brain/lplc2InputsRun.json) in lines. `fly`: T5's edge curve and Part 171's fly. */
export function report175(run, t5, fly) {
    const r = INPUTS175, list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), sp = X.RELEASE171.speeds, out = [`PART 175: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`, `T5 on edges at ${t5.speeds.join(", ")} deg/s: ${list(pct175(t5.control))}; with CDM ${list(pct175(t5.cdm))}`];
    for (const [k, x] of Object.entries(run.alone)) { const w = alone175(x, t5.control); out.push(`${k}: edges ${list(pct175(x.edges))}, miss ${f2(w.miss)} ${w.edges}; gratings at ${r.hz.join(", ")} Hz: ${list(pct175(x.gratings))}, best ${w.hz} Hz ${w.gratings}${x.drives ? `; the drive's slopes ${sp.slice(1).map((v, i) => f2(S.slope173(x.drives, sp[i], v))).join(", ")}` : ""}`); }
    out.push(`THREE's constant: ${r.cs.map((c, i) => `${c}: ${f2(run.cMisses[i])}`).join(", ")}`);
    for (const [k, x] of Object.entries(run.beside)) { const w = alone175(x, t5.control); out.push(`beside, ${k}: edges ${list(pct175(x.edges))} (miss ${f2(w.miss)}; against CDM's ${f2(missEdges175(x.edges, t5.cdm))}); best grating ${w.hz} Hz`); }
    for (const v of S.SPEEDS173.curves) out.push(`THE FLY at ${v} deg/s: ${list(fly.curves[v])}`);
    for (const [k, x] of Object.entries(run.arms)) {
        const w = S.words173(x), e = S.edges173(x.row); out.push(`${k}: ${set(x.row)}: joint ${f2(x.row.joint)}; growths ${list(x.misses, 2)} ${w.growths}; speeds ${f2(x.row.speeds)} ${w.speeds}${e.length ? `; at the edge: ${e.join(", ")}` : ""}`);
        for (const v of S.SPEEDS173.curves) out.push(`  at ${v} deg/s: ${list(x.curves[v])}`);
        out.push(`  partial peaks ${x.traces.map((t) => Math.max(...t).toFixed(0)).join(", ")} %; fast peaks ${list(x.peaks)}, miss ${f2(x.fast)} ${w.fast}; whole ${list(x.whole, 2)} ${w.whole}; silent ${O.SILENT151.map((s) => `${s} ${f2(x.silent[s])}`).join(", ")} ${w.silence}; looms ${list(x.timing.times.map((t) => 1000 * t), 1)} ms ${w.timing}`);
        out.push(`  growths alone: ${set(x.alone.growths)}: ${f2(x.alone.growths.growths)}; speeds alone: ${set(x.alone.speeds)}: ${f2(x.alone.speeds.speeds)}`);
    }
    out.push(`VERDICT: ${verdict175(run, t5.control)}`); return out;
}
/** T5's figures from brain/arenz2017T5.json: { speeds, control, cdm, filters }; refuses a file without the seven speeds. */
export function t5of175(fig) { const e = fig.edges; if (e.speeds.join() !== "3,6,12,30,60,120,300" || e.control.length !== 7 || e.cdm.length !== 7) throw new Error("lplc2Inputs.t5of175: not Figure 3G's seven speeds"); return { speeds: e.speeds, control: e.control, cdm: e.cdm, filters: fig.filters }; }
