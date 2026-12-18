// WebGLEngine/brain/flyModelFast.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyModelStep-selfcheck.mjs. Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 48 (committed at 14b3ee690, before this file existed).
//
// THE MODEL'S STEP, ITEMISED AND CUT -- WITHOUT CHANGING A BIT OF THE ANSWER. brain/flyEmdLplc2Gf.mjs's createModel is the REFERENCE and is not touched. This module holds three things:
//   createFastModel    a model with the reference's inputs and outputs (nAct, the units' active flags), bit for bit: the same float32 stores where the reference stores to a Float32Array, the same sums in the same order, the integral
//                      images accumulated over the whole frame. It allocates nothing in a step, fuses the loops, resolves the polarity and integration branches once and precomputes the units' box corners. `active` is a buffer it
//                      REUSES (valid until the next step). What the chain does not use is REFUSED by name (downGain, surroundKappa, keepMaps), not approximated.
//   createPhasedModel  a copy of the reference's step with a clock between its six phases (scale, filters, halves, lowpass, integrals, units); it only itemises, and the gate holds it bit-equal to createModel.
//   measureStep        the measurement of register 48: the equality of the three models step by step, then the timing of the reference and the fast model, alternated, and the phases. Pure: the models and the clock are injected,
//                      so a gate drives it with scripted ones and with the real ones, and the same function runs in node and in a page.
// The rows of register 48 (M1 to M12) print HELD, MISSED or NOT READ; NOTHING IS ASSERTED ON TIME.
"use strict";
import * as M from "./flyEmdLplc2Gf.mjs";
import { manyStats } from "./flyManyTiming.mjs";

/** Register 48's configuration. */
export const FAST_REGISTERED = Object.freeze({ reps: 7, warmReps: 1, phaseReps: 3, stimuli: Object.freeze(["loom", "recede", "pass"]), variants: Object.freeze(["mosaic", "smooth"]), w: 200, h: 150 });
/** The bounds of register 48's forecasts. Not moved after a read. */
export const FAST_THRESHOLDS = Object.freeze({ ratioLow: 1.2, ratioMid: 2.0, ratioHigh: 3.0, fastMs: 1.0, pageWithin: 0.30, p90Over: 1.5, unitsShare: 0.05, scaleShare: 0.10, needed: 0.9, rigMs: 1.0, rigRatio: 1.5, gateSeconds: 120 });
export const PHASES = Object.freeze(["scale", "filters", "halves", "lowpass", "integrals", "units"]);

const whole = (name, what, x, lo) => { if (!Number.isInteger(x) || x < lo) throw new Error(`${name}: ${what} ${x} -- a whole number, at least ${lo}`); };
const pos = (x) => (x > 0 ? x : 0);

/** The checks the chain's configuration needs, shared by the fast model and the phased copy. */
function checkModel(name, P, w, h, keepMaps) {
    if (keepMaps) throw new Error(`${name}: keepMaps is not taken -- this model keeps no maps (use the reference)`);
    if (!(w > 3 && h > 3)) throw new Error(`${name}: a frame at least 4 x 4, got ${w} x ${h}`);
    if (P.downGain !== null) throw new Error(`${name}: downGain is not taken (null only) -- the chain does not use it; use the reference`);
    if (P.surroundKappa !== null) throw new Error(`${name}: surroundKappa is not taken (null only) -- the chain does not use it; use the reference`);
    if (!(P.onGain >= 0)) throw new Error(`${name}: onGain is a number at least 0, got ${P.onGain}`);
    if (!["both", "off", "on"].includes(P.polarity)) throw new Error(`${name}: polarity is both, off or on, got ${JSON.stringify(P.polarity)}`);
    if (!["multiplicative", "additive"].includes(P.integration)) throw new Error(`${name}: integration is multiplicative or additive, got ${JSON.stringify(P.integration)}`);
}
function unitsOf(w, h, units) {
    const ux = [], uy = [];
    if (units) for (const u of units) { ux.push(u.x); uy.push(u.y); } else for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { ux.push(x); uy.push(y); }
    return { ux, uy };
}
function checkFrame(name, frame, w, h) {
    if (!frame || typeof frame !== "object" || !frame.data) throw new Error(`${name}: a frame { w, h, data }`);
    if (frame.w !== w || frame.h !== h) throw new Error(`${name}: the frame is ${frame.w} x ${frame.h}, the model ${w} x ${h}`);
    const d = frame.data;
    if (!(d instanceof Float32Array || d instanceof Float64Array || Array.isArray(d))) throw new Error(`${name}: the frame's data is a Float32Array, a Float64Array or an array`);
    if (d.length !== w * h) throw new Error(`${name}: the frame's data has ${d.length} values for ${w} x ${h} pixels`);
}

/**
 * The corners of every unit's four arms (r, l, d, u) on the summed-area tables: for unit k and arm a, four offsets at [16 k + 4 a ... +3] into a table of (w + 1) columns, or -1 for an empty box (the reference's boxSum returns 0
 * for it). The box is the reference's: the arm's fractional corners rounded to whole pixels and clipped to the frame. Pure.
 */
export function boxCorners(w, h, ux, uy, rfSide) {
    const W = w + 1, out = new Int32Array(16 * ux.length);
    ux.forEach((cx, k) => {
        const arms = M.crossArms(cx, uy[k], rfSide);
        ["r", "l", "d", "u"].forEach((name, a) => {
            const [x0, x1, y0, y1] = arms[name], ax = Math.max(0, Math.min(w, Math.round(x0))), bx = Math.max(0, Math.min(w, Math.round(x1))), ay = Math.max(0, Math.min(h, Math.round(y0))), by = Math.max(0, Math.min(h, Math.round(y1)));
            const o = 16 * k + 4 * a;
            if (bx <= ax || by <= ay) { out[o] = -1; out[o + 1] = -1; out[o + 2] = -1; out[o + 3] = -1; }
            else { out[o] = by * W + bx; out[o + 1] = ay * W + bx; out[o + 2] = by * W + ax; out[o + 3] = ay * W + ax; }
        });
    });
    return out;
}

/** One arm's box sum from its four corner offsets (boxCorners' layout) on a summed-area table: the reference's boxSum, in the same order of the four terms, or 0 for an empty box (-1). The fast model's units call this. */
export function boxAt(I, cr, o) { return cr[o] < 0 ? 0 : I[cr[o]] - I[cr[o + 1]] - I[cr[o + 2]] + I[cr[o + 3]]; }

/**
 * The share of the frame's pixels the units' boxes need: the integral images sum the whole prefix of a corner, so a pixel matters when it lies up and left of some box's far corner, and the half-detectors read one pixel on
 * (right and below). { share, needW, needH }: the top-left rectangle of needW x needH pixels (clipped to the frame) over w x h. Pure.
 */
export function neededShare(w, h, units, rfSide = M.PARAMS.rfSide) {
    whole("neededShare", "w", w, 1); whole("neededShare", "h", h, 1);
    const { ux, uy } = unitsOf(w, h, units), c = boxCorners(w, h, ux, uy, rfSide), W = w + 1;
    let bx = 0, by = 0;
    for (let k = 0; k < ux.length * 4; k++) { const o = 4 * k; if (c[o] < 0) continue; bx = Math.max(bx, c[o] % W); by = Math.max(by, Math.floor(c[o] / W)); }
    const needW = Math.min(w, bx + 1), needH = Math.min(h, by + 1);
    return { share: (needW * needH) / (w * h), needW, needH };
}

/** The fast model. { w, h, units, params } as the reference's createModel; returns { params, units, reset(), step(frame) -> { nAct, active (REUSED), L: null, maps: null } }. */
export function createFastModel({ w, h, units = null, params = {}, keepMaps = false }) {
    const P = { ...M.PARAMS, ...params };
    checkModel("flyModelFast.createFastModel", P, w, h, keepMaps);
    const n = w * h, { ux, uy } = unitsOf(w, h, units), nU = ux.length, W = w + 1;
    const aHP = P.tauHP / (P.tauHP + P.step), aLP = P.step / (P.tauLP + P.step);
    const hp = new Float32Array(n), xprev = new Float32Array(n), onLp = new Float32Array(n), offLp = new Float32Array(n), on = new Float32Array(n), off = new Float32Array(n);
    const Ih = new Float64Array(W * (h + 1)), Iv = new Float64Array(W * (h + 1)), active = new Uint8Array(nU), cr = boxCorners(w, h, ux, uy, P.rfSide);
    const polOn = P.polarity !== "off", polOff = P.polarity !== "on", onGain = P.onGain, cutOn = P.cutOn, cutOff = P.cutOff, scale = P.lumScale, mult = P.integration === "multiplicative", L0 = P.L0, L1 = P.L1;
    let started = false;
    return {
        params: P, units: ux.map((x, i) => ({ x, y: uy[i] })),
        reset() { hp.fill(0); xprev.fill(0); onLp.fill(0); offLp.fill(0); started = false; },
        /** The two summed-area tables of the last step, LIVE (the model's own Float64 arrays, the reference's layout, (w + 1) x (h + 1)); read-only, for the gate's bit-for-bit comparison with the reference's half-detector maps. */
        tables() { return { Ih, Iv }; },
        step(frame) {
            checkFrame("flyModelFast.step", frame, w, h);
            const d = frame.data, rnd = d instanceof Float32Array;
            if (!started) {
                for (let i = 0; i < n; i++) xprev[i] = rnd ? Math.fround(d[i] * scale) : d[i] * scale;
                started = true; active.fill(0);
                return { nAct: 0, active, L: null, maps: null };
            }
            for (let i = 0; i < n; i++) {
                const xi = rnd ? Math.fround(d[i] * scale) : d[i] * scale;
                hp[i] = aHP * (hp[i] + xi - xprev[i]); xprev[i] = xi;
                const hv = hp[i];
                on[i] = polOn ? onGain * pos(hv - cutOn) : 0; off[i] = polOff ? pos(-hv - cutOff) : 0;
            }
            // the half-detectors, the two summed-area tables and the low-pass update in ONE raster pass: pixel i's low-pass is read by pixels i - w, i - 1 and i itself, all before it, and is updated after them
            for (let y = 0; y < h; y++) {
                let rowH = 0, rowV = 0; const base = y * w, up = y * W, dn = (y + 1) * W;
                for (let xx = 0; xx < w; xx++) {
                    const i = base + xx, onI = on[i], offI = off[i], lpOn = onLp[i], lpOff = offLp[i];
                    let dhv = 0, dvv = 0;
                    if (xx < w - 1) { const j = i + 1; dhv = (lpOn * on[j] + lpOff * off[j]) - (onI * onLp[j] + offI * offLp[j]); }
                    if (y < h - 1) { const j = i + w; dvv = (lpOn * on[j] + lpOff * off[j]) - (onI * onLp[j] + offI * offLp[j]); }
                    rowH += dhv; rowV += dvv;
                    Ih[dn + xx + 1] = Ih[up + xx + 1] + rowH; Iv[dn + xx + 1] = Iv[up + xx + 1] + rowV;
                    onLp[i] = lpOn + aLP * (onI - lpOn); offLp[i] = lpOff + aLP * (offI - lpOff);
                }
            }
            let nAct = 0;
            for (let k = 0; k < nU; k++) {
                const o = 16 * k, Lr = boxAt(Ih, cr, o), Ll = -boxAt(Ih, cr, o + 4), Ld = boxAt(Iv, cr, o + 8), Lu = -boxAt(Iv, cr, o + 12);
                const v = mult ? pos(Lr - L0) * pos(Ll - L0) * pos(Ld - L0) * pos(Lu - L1) : pos(Lr - L0) + pos(Ll - L0) + pos(Ld - L0) + pos(Lu - L1);
                if (v > 0) { active[k] = 1; nAct++; } else active[k] = 0;
            }
            return { nAct, active, L: null, maps: null };
        },
    };
}

/**
 * The reference's step with a clock between its phases: scale (the frame's luminance scaling), filters (the high-pass and the two rectifiers), halves (the two fills and the half-detector pass), lowpass (the low-pass
 * update), integrals (the two summed-area tables), units (the boxes, the multiplication and the flags). Returns the model's shape plus `phases`: { name: [ms a step] }, the first frame's step (which does none of them) left out.
 * Bit-equal to createModel (the gate holds it); it exists only to itemise.
 */
export function createPhasedModel({ w, h, units = null, params = {}, keepMaps = false, now = () => performance.now() }) {
    const P = { ...M.PARAMS, ...params };
    checkModel("flyModelFast.createPhasedModel", P, w, h, keepMaps);
    if (typeof now !== "function") throw new Error("flyModelFast.createPhasedModel: now -- a clock");
    const n = w * h, { ux, uy } = unitsOf(w, h, units), aHP = P.tauHP / (P.tauHP + P.step), aLP = P.step / (P.tauLP + P.step);
    const hp = new Float32Array(n), xprev = new Float32Array(n), onLp = new Float32Array(n), offLp = new Float32Array(n), on = new Float32Array(n), off = new Float32Array(n), dh = new Float64Array(n), dv = new Float64Array(n);
    const arms = ux.map((x, i) => M.crossArms(x, uy[i], P.rfSide)), phases = Object.fromEntries(PHASES.map((p) => [p, []]));
    let started = false;
    return {
        params: P, units: ux.map((x, i) => ({ x, y: uy[i] })), phases,
        reset() { hp.fill(0); xprev.fill(0); onLp.fill(0); offLp.fill(0); started = false; },
        step(frame) {
            checkFrame("flyModelFast.step", frame, w, h);
            const t0 = now();
            const x = P.lumScale === 1 ? frame.data : frame.data.map((v) => v * P.lumScale);
            if (!started) { xprev.set(x); started = true; return { nAct: 0, active: new Uint8Array(ux.length), L: null, maps: null }; }
            const t1 = now();
            for (let i = 0; i < n; i++) {
                hp[i] = aHP * (hp[i] + x[i] - xprev[i]); xprev[i] = x[i];
                on[i] = P.polarity === "off" ? 0 : P.onGain * pos(hp[i] - P.cutOn); off[i] = P.polarity === "on" ? 0 : pos(-hp[i] - P.cutOff);
            }
            const t2 = now();
            dh.fill(0); dv.fill(0);
            for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
                const i = y * w + xx;
                if (xx < w - 1) { const j = i + 1; const hr = onLp[i] * on[j] + offLp[i] * off[j], hl = on[i] * onLp[j] + off[i] * offLp[j]; dh[i] = hr - hl; }
                if (y < h - 1) { const j = i + w; const vd = onLp[i] * on[j] + offLp[i] * off[j], vu = on[i] * onLp[j] + off[i] * offLp[j]; dv[i] = vd - vu; }
            }
            const t3 = now();
            for (let i = 0; i < n; i++) { onLp[i] += aLP * (on[i] - onLp[i]); offLp[i] += aLP * (off[i] - offLp[i]); }
            const t4 = now();
            const Ih = M.integral(dh, w, h), Iv = M.integral(dv, w, h);
            const t5 = now();
            const active = new Uint8Array(ux.length); let nAct = 0;
            for (let k = 0; k < ux.length; k++) {
                const a = arms[k];
                const Lr = M.boxSum(Ih, w, h, ...a.r), Ll = -M.boxSum(Ih, w, h, ...a.l), Ld = M.boxSum(Iv, w, h, ...a.d), Lu = -M.boxSum(Iv, w, h, ...a.u);
                const v = P.integration === "multiplicative" ? pos(Lr - P.L0) * pos(Ll - P.L0) * pos(Ld - P.L0) * pos(Lu - P.L1) : pos(Lr - P.L0) + pos(Ll - P.L0) + pos(Ld - P.L0) + pos(Lu - P.L1);
                if (v > 0) { active[k] = 1; nAct++; }
            }
            const t6 = now();
            [t1 - t0, t2 - t1, t3 - t2, t4 - t3, t5 - t4, t6 - t5].forEach((ms, q) => phases[PHASES[q]].push(ms));
            return { nAct, active, L: null, maps: null };
        },
    };
}

/** Do two steps agree: the same nAct and the same flags in every unit? Pure. */
export function sameStep(a, b) {
    if (!a || !b || a.nAct !== b.nAct || !a.active || !b.active || a.active.length !== b.active.length) return false;
    for (let i = 0; i < a.active.length; i++) if (a.active[i] !== b.active[i]) return false;
    return true;
}

function readEnv(env) {
    if (!env || typeof env !== "object") throw new Error("measureStep: an environment { frames, units }");
    const { frames, units, w = FAST_REGISTERED.w, h = FAST_REGISTERED.h, now = () => performance.now(), reps = FAST_REGISTERED.reps, warmReps = FAST_REGISTERED.warmReps, phaseReps = FAST_REGISTERED.phaseReps, params = {} } = env;
    if (!frames || typeof frames !== "object" || !Object.keys(frames).length) throw new Error("measureStep: frames -- { name: [frame, ...] }, at least one flight");
    for (const [k, fr] of Object.entries(frames)) if (!Array.isArray(fr) || fr.length < 2) throw new Error(`measureStep: flight ${k} -- at least two frames`);
    if (!Array.isArray(units) || !units.length) throw new Error("measureStep: units -- the model's units, at least one");
    whole("measureStep", "reps", reps, 1); whole("measureStep", "warmReps", warmReps, 0); whole("measureStep", "phaseReps", phaseReps, 1);
    if (typeof now !== "function") throw new Error("measureStep: now -- a clock");
    const make = { ref: env.ref || M.createModel, fast: env.fast || createFastModel, phased: env.phased || createPhasedModel };
    for (const [k, v] of Object.entries(make)) if (typeof v !== "function") throw new Error(`measureStep: ${k} -- a model factory`);
    return { frames, names: Object.keys(frames), units, w, h, now, reps, warmReps, phaseReps, params, make };
}

/**
 * Register 48's measurement. env = { frames: { name: [{ w, h, data }] }, units, w, h, now, reps, warmReps, phaseReps, params, ref, fast, phased }. Returns
 * { flights, steps, reps, equal: { steps, bad, phasedBad, first }, ref, fast (manyStats of the per-step ms), ratio (ref median / fast median), phases: { name: { median, share } }, phaseTotalMs, needed, series: { name: { ref, fast } } }.
 * `first` is the first step at which the fast model differs from the reference: { flight, step, what, ref, fast } or null.
 */
export function measureStep(env) {
    const E = readEnv(env), { names, frames, units, w, h, now, make } = E, mk = (kind, extra = {}) => make[kind]({ w, h, units, params: E.params, ...extra });
    const equal = { steps: 0, bad: 0, phasedBad: 0, first: null }, series = {};
    for (const name of names) {
        const ref = mk("ref"), fast = mk("fast"), ph = mk("phased"), a = [], b = [];
        frames[name].forEach((f, i) => {
            const r = ref.step(f), q = fast.step(f), p = ph.step(f);
            equal.steps++; a.push(r.nAct); b.push(q.nAct);
            if (!sameStep(r, q)) { equal.bad++; if (!equal.first) equal.first = { flight: name, step: i, what: r.nAct !== q.nAct ? "nAct" : "active", ref: r.nAct, fast: q.nAct }; }
            if (!sameStep(r, p)) equal.phasedBad++;
        });
        series[name] = { ref: a, fast: b };
    }
    const times = { ref: [], fast: [] };
    const pass = (kind, sink) => {
        for (const name of names) {
            const model = mk(kind);
            for (const f of frames[name]) { const t0 = now(); model.step(f); const t1 = now(); if (sink) sink.push(t1 - t0); }
        }
    };
    for (let r = 0; r < E.warmReps; r++) { pass("ref", null); pass("fast", null); }
    for (let r = 0; r < E.reps; r++) { if (r % 2 === 0) { pass("ref", times.ref); pass("fast", times.fast); } else { pass("fast", times.fast); pass("ref", times.ref); } }
    const sums = Object.fromEntries(PHASES.map((p) => [p, []]));
    for (let r = 0; r < E.phaseReps; r++) for (const name of names) {
        const model = mk("phased", { now });
        for (const f of frames[name]) model.step(f);
        for (const p of PHASES) sums[p].push(...model.phases[p]);
    }
    const tot = PHASES.reduce((s, p) => s + sums[p].reduce((x, y) => x + y, 0), 0), phases = {};
    for (const p of PHASES) phases[p] = { median: manyStats(sums[p]).median, share: tot > 0 ? sums[p].reduce((x, y) => x + y, 0) / tot : 0 };
    const ref = manyStats(times.ref), fast = manyStats(times.fast);
    return { flights: names.length, steps: times.ref.length / E.reps, reps: E.reps, equal, ref, fast, ratio: fast.median > 0 ? ref.median / fast.median : null, phases, phaseTotalMs: tot / (sums[PHASES[0]].length || 1), needed: neededShare(w, h, units, (E.params && E.params.rfSide) || M.PARAMS.rfSide), series };
}

// ---- the forecasts of register 48 ---------------------------------------------------------------------------------------------------------------------------

const f = (x) => (Number.isFinite(x) ? (Math.abs(x) < 10 ? x.toFixed(2) : x.toFixed(1)) : String(x));
const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));
const pct = (x) => (Number.isFinite(x) ? (100 * x).toFixed(1) + "%" : String(x));
const sameSeries = (a, b) => !!a && !!b && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => b[k] && ["ref", "fast"].every((m) => Array.isArray(a[k][m]) && Array.isArray(b[k][m]) && a[k][m].length === b[k][m].length && a[k][m].every((v, i) => v === b[k][m][i])));

/**
 * The rows of register 48 for a record r = { node: measureStep's result, page: the same or null, platform }. M1 to M11 are read wherever they can be; M12 is the rig's (platform win32) only. Each row { id, text, held (true, false,
 * or null for NOT READ), detail }. M12's gate-seconds half is a gate matter (gateRow); its first half is read here.
 */
export function forecastRows(r) {
    const th = FAST_THRESHOLDS, rows = [], N = r && r.node, Pg = r && r.page, add = (id, text, held, detail) => rows.push({ id, text, held, detail });
    if (!N) throw new Error("forecastRows: r.node -- the node's measurement");
    const eqd = (e) => (e.bad === 0 ? `equal on all ${e.steps} steps` : `${e.bad} of ${e.steps} steps DIFFER; first: ${e.first ? `${e.first.flight} step ${e.first.step} (${e.first.what}: reference ${e.first.ref}, fast ${e.first.fast})` : "?"}`) + (e.phasedBad ? `; the phased copy differs on ${e.phasedBad}` : "");
    add("M1", "the fast model's nAct and active flags equal the reference's, bit for bit, on every step, in node", N.equal.bad === 0 && N.equal.phasedBad === 0 && N.equal.steps > 0, eqd(N.equal));
    if (Pg) add("M2", "the same in the page, and the page's N_act series equal node's, for both models", Pg.equal.bad === 0 && Pg.equal.phasedBad === 0 && Pg.equal.steps > 0 && sameSeries(N.series, Pg.series), `page: ${eqd(Pg.equal)}; series ${sameSeries(N.series, Pg.series) ? "equal to node's" : "DIFFER from node's"}`);
    else add("M2", "the same in the page, and the page's N_act series equal node's, for both models", null, "no page measurement");
    const shares = PHASES.map((p) => [p, N.phases[p].share]).sort((a, b) => b[1] - a[1]);
    add("M3", "the largest of the reference's six phases is the half-detector pass (halves)", PHASES.every((p) => N.phases[p].share <= N.phases.halves.share), `largest ${shares[0][0]} ${pct(shares[0][1])}; ${shares.map(([p, s]) => `${p} ${pct(s)}`).join(", ")}`);
    add("M4", `the units' boxes are under ${pct(th.unitsShare)} of the step and the scaling under ${pct(th.scaleShare)}`, N.phases.units.share < th.unitsShare && N.phases.scale.share < th.scaleShare, `units ${pct(N.phases.units.share)}, scale ${pct(N.phases.scale.share)}`);
    add("M5", `the units' boxes need at least ${pct(th.needed)} of the frame's pixels`, N.needed.share >= th.needed, `${pct(N.needed.share)} (${N.needed.needW} x ${N.needed.needH} of ${FAST_REGISTERED.w} x ${FAST_REGISTERED.h})`);
    const ra = N.ratio, rt = Number.isFinite(ra) ? `${f(ra)} x (reference median ${f3(N.ref.median)} ms, fast ${f3(N.fast.median)} ms)` : "no ratio";
    add("M6", `the fast model's median is at least ${th.ratioLow} x faster than the reference's, in node`, Number.isFinite(ra) && ra >= th.ratioLow, rt);
    add("M7", `... at least ${th.ratioMid} x faster`, Number.isFinite(ra) && ra >= th.ratioMid, rt);
    add("M8", `... at least ${th.ratioHigh} x faster`, Number.isFinite(ra) && ra >= th.ratioHigh, rt);
    add("M9", `the fast model's median is <= ${th.fastMs} ms in node`, N.fast.median <= th.fastMs, `${f3(N.fast.median)} ms (the reference's ${f3(N.ref.median)})`);
    if (Pg && Number.isFinite(Pg.ratio) && Number.isFinite(ra)) add("M10", `in the page, the ratio of the medians is within ${pct(th.pageWithin)} of node's`, Math.abs(Pg.ratio - ra) / ra <= th.pageWithin, `page ${f(Pg.ratio)} x against node's ${f(ra)} x (page: reference ${f3(Pg.ref.median)} ms, fast ${f3(Pg.fast.median)} ms)`);
    else add("M10", `in the page, the ratio of the medians is within ${pct(th.pageWithin)} of node's`, null, "no page measurement");
    add("M11", `the fast model's p90 is <= ${th.p90Over} x its own median in node`, N.fast.p90 <= th.p90Over * N.fast.median, `p90 ${f3(N.fast.p90)} against median ${f3(N.fast.median)} ms (${f(N.fast.p90 / N.fast.median)} x), max ${f3(N.fast.max)}`);
    if (r.platform === "win32" && Pg && Number.isFinite(Pg.ratio)) add("M12", `ON THE RIG, in the page: the fast model's median is <= ${th.rigMs} ms and at least ${th.rigRatio} x faster than the reference's (the gate's clock is graded apart)`, Pg.fast.median <= th.rigMs && Pg.ratio >= th.rigRatio, `fast ${f3(Pg.fast.median)} ms, reference ${f3(Pg.ref.median)} ms, ${f(Pg.ratio)} x`);
    else add("M12", `ON THE RIG, in the page: the fast model's median is <= ${th.rigMs} ms and at least ${th.rigRatio} x faster than the reference's (the gate's clock is graded apart)`, null, r.platform === "win32" ? "no page measurement" : `platform ${r.platform || "unknown"}: the rig is win32`);
    return rows;
}

/** M12's other half, the gate's own clock: held when the whole gate ran in 120 s or less. */
export function gateRow(seconds) {
    const th = FAST_THRESHOLDS, ok = Number.isFinite(seconds) && seconds <= th.gateSeconds;
    return { id: "M12g", text: `the gate runs in ${th.gateSeconds} s or less here`, held: ok, detail: Number.isFinite(seconds) ? `${seconds.toFixed(1)} s` : "no clock" };
}

const line = (tag, m) => `${tag} median ${f3(m.median)} (min ${f3(m.min)}, p90 ${f3(m.p90)}, max ${f3(m.max)}) over ${m.n} steps`;
/** One measurement's lines (node or page). */
function measureLines(label, m) {
    const L = [];
    L.push(`  ----  ${label}: ${m.flights} flights, ${m.steps} steps each, ${m.reps} repetitions alternating the reference and the fast model; frames ${FAST_REGISTERED.w} x ${FAST_REGISTERED.h}`);
    L.push(`  ----  ${label} equality: ${m.equal.bad === 0 ? "the fast model equals the reference on" : "the fast model DIFFERS on " + m.equal.bad + " of"} ${m.equal.steps} steps${m.equal.first ? `; first at ${m.equal.first.flight} step ${m.equal.first.step} (${m.equal.first.what}: reference ${m.equal.first.ref}, fast ${m.equal.first.fast})` : ""}; the phased copy ${m.equal.phasedBad === 0 ? "equals the reference" : "DIFFERS on " + m.equal.phasedBad}`);
    L.push(`  ----  ${label} REFERENCE, ms: ${line("step", m.ref)}`);
    L.push(`  ----  ${label} FAST, ms: ${line("step", m.fast)}; ratio ${Number.isFinite(m.ratio) ? f(m.ratio) + " x" : "none"}`);
    L.push(`  ----  ${label} the reference's phases (share of the phased copy's time, median ms a step): ${PHASES.map((p) => `${p} ${pct(m.phases[p].share)} (${f3(m.phases[p].median)})`).join(", ")}; the phases sum to ${f3(m.phaseTotalMs)} ms a step`);
    return L;
}
/** The report as lines. Pure. r = { node, page, platform, nodeVersion, agent }. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  node ${r.nodeVersion || "?"} on ${r.platform || "?"}${r.agent ? `; page: ${r.agent}` : "; no page measurement"}`);
    L.push(`  ----  the units' boxes need ${pct(r.node.needed.share)} of the frame's pixels (${r.node.needed.needW} x ${r.node.needed.needH} of ${FAST_REGISTERED.w} x ${FAST_REGISTERED.h})`);
    for (const l of measureLines("NODE", r.node)) L.push(l);
    if (r.page) for (const l of measureLines("PAGE", r.page)) L.push(l);
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}

/** The registered experiment: the section of the register, the commit that held it before this file existed, its forecasts. */
export const REGISTRATION = Object.freeze({ note: "brain/FLY_ENGINE_VIEW_WIP.md", section: 48, registeredAt: "14b3ee690", forecasts: Object.freeze(["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12"]) });
