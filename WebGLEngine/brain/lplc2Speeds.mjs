// WebGLEngine/brain/lplc2Speeds.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Speeds-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 173 (registered first)
//
// LPLC2 FITTED TO SIX SPEEDS OF GROWTH AS WELL AS TO THE PARTIAL GROWTHS, AND THE MOTION DETECTORS BEHIND IT. Two layers 1 (as it stands, and Part 163's behind the eye's optics), each read alone on drifting gratings and on
// the growing disc before any exponent; then an exponent, a leak and at most one stage (Part 169's bend or store) fitted to both sets of the fly's recordings, each set weighing the same.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as B from "./lplc2Bend.mjs";
import * as D from "./lplc2Decay.mjs";
import * as E from "./lplc2Eye.mjs";
import * as G from "./lplc2Growth.mjs";
import * as L from "./lplc2Linger.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as U from "./lplc2Output.mjs";
import * as X from "./lplc2Release.mjs";

/** The registered round: layers, stages, the exponents (Part 169's and 3), Part 155's decays, the grating and its band, the sizes the drive is averaged over, and the bars. */
export const SPEEDS173 = Object.freeze({
    layers: Object.freeze(["SHARP", "EYE"]), stages: Object.freeze(["PLAIN", "BEND", "TIRE"]), expos: Object.freeze([...B.BEND169.expos, 3]), taus: D.DECAY155.taus, Ks: Object.freeze(B.BEND169.Ks.slice(1)), us: Object.freeze(B.BEND169.us.slice(1)),
    wavelength: 30, hz: Object.freeze([0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16]), band: Object.freeze([1.5, 4]), settleS: 2, driveFrom: 15, driveTo: 45, curves: Object.freeze([2.5, 5, 10]), fast: Object.freeze([50, 100, 200]), speedsBar: 7.5, peaksBar: 10,
});
/** An arm's name. */
export const arm173 = (layer, stage) => `${layer} ${stage}`;
const known = (name) => { if (!SPEEDS173.layers.includes(name)) throw new Error(`lplc2Speeds: the layers are ${SPEEDS173.layers.join(", ")}, got ${JSON.stringify(name)}`); };
/** One of the two layers 1 for a W x W frame. */
export function layer173(name, W) { known(name); return name === "EYE" ? E.eye163({ W }) : O.layer151(W); }
/** A layer's mean answer to a full-contrast sine grating drifting right at `hz`: over a middle square of whole periods, over whole cycles lasting at least a second, after 2 s. */
export function grating173(model, hz, { W = P.POP.window, r = SPEEDS173, step = P.POP.step } = {}) {
    const lam = r.wavelength; if (W < 3 * lam) throw new Error(`lplc2Speeds.grating173: three periods of ${lam} do not go in a frame of ${W}`);
    const from = Math.round(r.settleS / step), n = Math.round(Math.max(1, Math.ceil(hz - 1e-9)) / hz / step), a = Math.floor((W - lam) / 2), data = new Float32Array(W * W); let sum = 0;
    for (let k = 0; k <= from + n; k++) {
        const line = Float32Array.from({ length: W }, (_, x) => 0.5 + 0.5 * Math.sin(2 * Math.PI * (x / lam - hz * k * step))); for (let y = 0; y < W; y++) data.set(line, y * W);
        const m = model.step({ w: W, h: W, data: data.slice() }).maps; if (k <= from) continue;
        for (let y = a; y < a + lam; y++) for (let x = a; x < a + lam; x++) sum += m.dh[y * W + x];
    }
    return sum / (n * lam * lam);
}
/** The grating's frequency with the largest answer, and whether it is in the measured band. */
export function peak173(answers, r = SPEEDS173) { if (answers.length !== r.hz.length) throw new Error("lplc2Speeds.peak173: one answer a frequency"); const hz = r.hz[answers.indexOf(Math.max(...answers))]; return { hz, word: hz >= r.band[0] && hz <= r.band[1] ? "AS MEASURED" : "NOT AS MEASURED" }; }
/** The cells' mean rectified sum while the disc is `driveFrom` to `driveTo` degrees across, no exponent. */
export function drive173(course, speed, r = SPEEDS173, step = P.POP.step) {
    const at = (d) => course.hold[1] - 1 + Math.round((d - X.RELEASE171.from) / (2 * speed) / step), a = at(r.driveFrom), b = at(r.driveTo); let sum = 0, n = 0;
    for (let k = a; k <= b; k++) if (course.has[k]) { n++; for (const s of course.s) if (s[k] > 0) sum += s[k]; } return sum / (n * course.s.length);
}
/** A log-log slope between two speeds. drives: { speed: number }. */
export const slope173 = (drives, a, b) => Math.log(drives[b] / drives[a]) / Math.log(b / a);
/** The population's curves (every 5 degrees) in per cent of the fast one's mean peak, from Part 171's calcium by speed: each cell in per cent of its own peak at the fast speed, through the bend, then the mean. */
export function curves173(cal, K = Infinity) {
    const ref = cal[X.RELEASE171.fast].top, dead = ref.filter((t) => !(t > 0)).length; if (dead) throw new Error(`lplc2Speeds.curves173: ${dead} of ${ref.length} cells do not answer the growing disc`);
    const raw = Object.fromEntries(SPEEDS173.curves.map((v) => { const sum = new Array(X.RELEASE171.diameters.length).fill(0); cal[v].at.forEach((row, i) => row.forEach((c, q) => { sum[q] += U.bend165((100 * c) / ref[i], K); })); return [v, sum]; })), most = Math.max(...raw[X.RELEASE171.fast]);
    return Object.fromEntries(Object.entries(raw).map(([v, xs]) => [v, xs.map((x) => (100 * x) / most)]));
}
/** The miss over the three curves together. */
export const missSpeeds173 = (model, fly) => L.rms167(SPEEDS173.curves.flatMap((v) => model[v]), SPEEDS173.curves.flatMap((v) => fly[v]));
/** The two misses in one: each set weighs the same. */
export const joint173 = (growths, speeds) => Math.sqrt((growths * growths + speeds * speeds) / 2);
/** Panel D's fast peaks: the model's per cents (each cell's peak through the bend, then the mean) against the fly's. */
export function fast173(peaks, fly) { const at = SPEEDS173.fast.map((v) => X.RELEASE171.speeds.indexOf(v)); return L.rms167(peaks, at.map((i) => fly.peaks[i])); }
/** One exponent's rows of one arm. `layer` { grow, growths (four), speeds: { 2.5, 5, 10 } } as walked; `fly` { growths (traces), curves }. */
export function scan173(layer, fly, name, stage, expo, r = SPEEDS173) {
    if (!r.stages.includes(stage)) throw new Error(`lplc2Speeds.scan173: the stages are ${r.stages.join(", ")}, got ${JSON.stringify(stage)}`);
    const out = (c) => L.course167(c, expo, 0), grow = out(layer.grow), growths = layer.growths.map(out), speeds = r.curves.map((v) => out(layer.speeds[v])), rows = [], arm = arm173(name, stage);
    const read = (g, gs, vs, tau, Ks, extra) => { const per = B.percents169(g, gs, tau), cal = Object.fromEntries(r.curves.map((v, i) => [v, X.calcium171(vs[i], tau, X.frames171(v))])); for (const K of Ks) { const a = D.miss155(B.mean169(per, K), fly.growths).miss, b = missSpeeds173(curves173(cal, K), fly.curves); rows.push({ arm, expo, tau, ...extra, ...(stage === "BEND" ? { K } : {}), growths: a, speeds: b, joint: joint173(a, b) }); } };
    if (stage !== "TIRE") { for (const tau of r.taus) read(grow, growths, speeds, tau, stage === "BEND" ? r.Ks : [Infinity], {}); return rows; }
    const totals = B.totals169(grow); for (const u of r.us) { const t = (c) => B.tire169(c, u, totals), g = t(grow), gs = growths.map(t), vs = speeds.map(t); for (const tau of r.taus) read(g, gs, vs, tau, [Infinity], { u }); } return rows;
}
/** An arm's rows with the least joint miss, and each set's own best; the first of a tie. */
export function best173(rows, arm) { const mine = rows.filter((x) => x.arm === arm); if (!mine.length) throw new Error(`lplc2Speeds.best173: no rows for ${arm}`); const least = (k) => mine.reduce((a, x) => (x[k] < a[k] ? x : a), mine[0]); return { joint: least("joint"), growths: least("growths"), speeds: least("speeds") }; }
/** Constants of a row at an end of their grid. */
export function edges173(x, r = SPEEDS173) { const end = (v, xs) => v === xs[0] || v === xs[xs.length - 1]; return [...(end(x.expo, r.expos) ? ["exponent"] : []), ...(end(x.tau, r.taus) ? ["decay"] : []), ...("K" in x && end(x.K, r.Ks) ? ["K"] : []), ...("u" in x && end(x.u, r.us) ? ["u"] : [])]; }
/** The words of an arm at its joint best: { row, misses (three timings), whole (three), silence, timing: { word }, fast }. */
export const words173 = (x, r = SPEEDS173) => ({ growths: D.word155(x.misses), speeds: x.row.speeds <= r.speedsBar ? "FIT" : "DO NOT FIT", fast: x.fast <= r.peaksBar ? "FORETOLD" : "NOT FORETOLD", whole: L.word167(x.whole), silence: x.silence, timing: x.timing.word });
/** Whether an arm passes everything. */
export const stands173 = (x) => { const w = words173(x); return w.growths === "FITS" && w.speeds === "FIT" && w.fast === "FORETOLD" && w.whole === "FORETOLD" && w.silence === "KEPT" && w.timing === "KEPT"; };
/** The arm with the least joint miss, the first of a tie. */
export const bestArm173 = (arms) => Object.keys(arms).reduce((a, k) => (arms[k].row.joint < arms[a].row.joint ? k : a));
const num = (x) => String(Number(x.toPrecision(3))), set = (x) => `p ${x.expo}, decay ${x.tau} s${"K" in x ? `, K ${num(x.K)}` : ""}${"u" in x ? `, u ${num(x.u)}` : ""}`, f2 = (x) => x.toFixed(2);
/** The verdict, in the registration's words. run: { layers: { NAME: { gratings, drives } }, arms: { NAME: { row, alone: { growths, speeds }, ... } } }. */
export function verdict173(run) {
    const r = SPEEDS173, per = (g) => r.layers.map((k) => `${k} ${g(run.layers[k])}`).join(", "), at = bestArm173(run.arms), x = run.arms[at], w = words173(x), e = edges173(x.row);
    return `SPEEDS: GRATINGS ${per((l) => { const p = peak173(l.gratings); return `${p.hz} Hz ${p.word}`; })}; DRIVE ${per((l) => `slopes ${f2(slope173(l.drives, 2.5, 10))}, ${f2(slope173(l.drives, 10, 100))}`)}; ${Object.entries(run.arms).map(([k, a]) => `${k} ${set(a.row)}: GROWTHS ${f2(a.row.growths)}, SPEEDS ${f2(a.row.speeds)}`).join("; ")}; `
        + `BEST ${at}${e.length ? ` (AT THE EDGE: ${e.join(" and ")})` : ""} (GROWTHS ${w.growths}, SPEEDS ${w.speeds}, FAST PEAKS ${w.fast}, WHOLE ${w.whole}, SILENCE ${w.silence}, TIMING ${w.timing}) ${stands173(x) ? "STANDS" : "DOES NOT STAND"}; EXPONENTS growths alone ${x.alone.growths.expo}, speeds alone ${x.alone.speeds.expo}`;
}
/** A run (brain/lplc2SpeedsRun.json) in lines, beside the fly's. */
export function report173(run, fly) {
    const r = SPEEDS173, list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), out = [`PART 173: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`];
    for (const k of r.layers) { const l = run.layers[k], top = Math.max(...l.gratings); out.push(`${k}: gratings at ${r.hz.join(", ")} Hz: ${list(l.gratings.map((x) => (100 * x) / top))} %; drive at ${X.RELEASE171.speeds.join(", ")} deg/s: ${list(X.RELEASE171.speeds.map((v) => (100 * l.drives[v]) / l.drives[10]))} % of that at 10`); }
    for (const v of r.curves) out.push(`THE FLY at ${v} deg/s: ${list(fly.curves[v])}`); out.push(`THE FLY'S fast peaks: ${list(fly.peaks.slice(3))}`);
    for (const [k, x] of Object.entries(run.arms)) {
        const w = words173(x); out.push(`${k}: ${set(x.row)}: joint ${f2(x.row.joint)}; growths ${list(x.misses, 2)} ${w.growths}; speeds ${f2(x.row.speeds)} ${w.speeds}${edges173(x.row).length ? `; at the edge: ${edges173(x.row).join(", ")}` : ""}`);
        for (const v of r.curves) out.push(`  at ${v} deg/s: ${list(x.curves[v])}`); out.push(`  partial peaks ${x.traces.map((t) => Math.max(...t).toFixed(0)).join(", ")} %; fast peaks ${list(x.peaks)}, miss ${f2(x.fast)} ${w.fast}; whole ${list(x.whole, 2)} ${w.whole}`);
        out.push(`  silent ${O.SILENT151.map((s) => `${s} ${f2(x.silent[s])}`).join(", ")} ${w.silence}; looms ${list(x.timing.times.map((t) => 1000 * t), 1)} ms (miss ${f2(1000 * x.timing.miss)} against ${f2(1000 * x.timing.without)}) ${w.timing}`);
        out.push(`  growths alone: ${set(x.alone.growths)}: ${f2(x.alone.growths.growths)} (speeds ${f2(x.alone.growths.speeds)}); speeds alone: ${set(x.alone.speeds)}: ${f2(x.alone.speeds.speeds)} (growths ${f2(x.alone.speeds.growths)})`);
    }
    out.push(`VERDICT: ${verdict173(run)}`); return out;
}
/** A timeline or stimulus walked with one of the two layers 1 (`how` as course153's); `flatten` gives a compiled cell its flat weights, which the eye's walk reads. */
export function course173(name, stim, cells, flatten, how = {}) { known(name); return name === "EYE" ? E.course163(stim, cells.map((c) => flatten(c)), { eye: {}, ...how }) : G.course153(stim, cells, how); }
