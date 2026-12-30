// WebGLEngine/brain/flyMeal.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyMeal-selfcheck.mjs. Registered first: brain/FLY_DAY_DEMO_WIP.md section 43.
//
// A MEAL IN THE FLY'S DAY (stage 19d). Where the fly of the day lands on a good flower and stays half a second, its sugar cells fire, the taste wiring of the male's brain answers, and its proboscis is out while MN9, the cell that
// reaches it out, fires. Sugar only: with bitter the model of his brain still tips over (section 41), so nothing here tastes bitter, and the bad flower is left as it was.
//   * THE WIRING (vendor/male-cns/sugar-circuit.json, cut by tools/flyMealCut.mjs): the cells of his brain that fire at all while sugar alone is tasted, and every synapse between them. A cell that never fires sends nothing, so
//     these cells by themselves do what they do in the whole brain, for as long as no other cell would have fired.
//   * THE MODEL (createTaste): Shiu et al. 2024's, brain/lifShiuWgsl.mjs's own steps of 0.1 ms, with section 31's weight. Its draws go by a cell's place in the WHOLE brain, so that one can be laid beside the other spike for spike.
//   * THE MEAL (createMeal): the proboscis is out for a while after each of MN9's spikes, food goes in while it is out, and the fuller the fly the less its sugar cells fire, which is so in flies (Inagaki et al. 2012,
//     doi 10.1016/j.cell.2011.12.022). HOW MUCH less, how long out and how fast it fills are ours. The left MN9 is read: the right one, marked hard to trace, never fires in this model (31.9).
//   * kit.meal, when a page puts the circuit there, is what makes brain/flyDayForagePage.mjs's fly eat. The act itself is not touched: this watches it.
// Pure: no node import, no DOM, no Math.random.
"use strict";
import { LIF_PARAMS, constantsOf, hash3, thresholdOf } from "./lifShiuWgsl.mjs";

const f = Math.fround;
/** Section 43's fixed choices: Hz of a hungry fly's sugar cells, and what is taken off when it is full; ms the proboscis stays out after a spike; ms of eating that fill it. */
export const seedOf = (k) => 9000 + k;   // day k's draws
export const MEAL = Object.freeze({ file: "vendor/male-cns/sugar-circuit.json", hungry: 150, dulls: 100, out: 60, fills: 5000, tick: 10 });

/** The file as arrays: { n, who (a cell's place in the whole brain), ids, drive, relay, mn9 [left, right], rowPtr, col, cnt, m (a synapse's weight, a share of Shiu's) }, or a throw. */
export function circuitOf(d) {
    const n = d && d.who ? d.who.length : 0, whole = (a, most) => Array.isArray(a) && a.every((x) => Number.isInteger(x) && x >= 0 && x < most); if (!n || !whole(d.drive, n) || !d.drive.length || !whole(d.relay, n) || !whole(d.mn9, n) || d.mn9.length !== 2 || d.row.length !== n + 1 || d.row[0] !== 0 || d.row[n] !== d.to.length || d.cnt.length !== d.to.length || !whole(d.to, n) || !(d.m > 0)) throw new Error("flyMeal: that is not the sugar circuit");
    return { n, who: Uint32Array.from(d.who), ids: d.ids, drive: d.drive, relay: d.relay, mn9: d.mn9, rowPtr: Uint32Array.from(d.row), col: Uint32Array.from(d.to), cnt: Int32Array.from(d.cnt), m: d.m };
}

/** The wiring, running: createTaste(circuit, { seed, silence (cells that send nothing) }) -> { run(ms, hz) -> [spikes of the left MN9, of the right], t (ms), counts, on(i, t9) called at each spike when set }. */
export function createTaste(c, { seed = 1, silence = [] } = {}) {
    const p = { ...LIF_PARAMS, w_syn: LIF_PARAMS.w_syn * c.m, f_poi: LIF_PARAMS.f_poi / c.m }, k = constantsOf(p), a = f(k.a), b = f(k.b), g9 = f(k.c), poi = f(k.poiW), w = f(p.w_syn), vTh = f(p.v_th), v0 = f(p.v_0), vRst = f(p.v_rst), L = k.L, M = 2 * L, n = c.n, eps = 1e-6;
    const v = new Float32Array(n).fill(v0), g = new Float32Array(n), refr = new Uint32Array(n), ring = new Int32Array(M * n), pend = new Int32Array(n).fill(-1), act = new Uint8Array(n), counts = new Uint32Array(n), driven = new Uint8Array(n), mute = new Uint8Array(n); for (const i of c.drive) driven[i] = 1; for (const i of silence) mute[i] = 1; let t = 0;
    const T = {
        counts, on: null, get t() { return t / 10; },
        run(ms, hz) {
            const thr = thresholdOf(hz, p), was = c.mn9.map((i) => counts[i]); if (thr) for (const i of c.drive) act[i] = 1;
            for (const end = t + Math.round(10 * ms); t < end; t++) {
                const rd = (t % M) * n, wr = ((t + L) % M) * n; for (let i = 0; i < n; i++) {
                    if (!act[i]) continue; const pinned = driven[i] && thr > 0, gin = ring[rd + i]; if (gin !== 0) ring[rd + i] = 0; let V = v[i], G = g[i], r = refr[i];
                    if (r > 0) r--; else { V = f(f(v0 + f(f(V - v0) * a)) + f(G * b)); G = f(G * g9); } const spike = r === 0 && V > vTh; if (spike) r = driven[i] ? 1 : k.rfc;   // as in Shiu's model, a driven cell has no pause of its own
                    if (r === 0) { if (pinned && hash3(seed, t, c.who[i]) < thr) V = f(V + poi); if (gin !== 0) G = f(G + f(gin * w)); }
                    if (spike) { V = vRst; G = 0; counts[i]++; if (T.on) T.on(i, t); if (!mute[i]) for (let e = c.rowPtr[i]; e < c.rowPtr[i + 1]; e++) { const j = c.col[e]; ring[wr + j] += c.cnt[e]; pend[j] = t + L; act[j] = 1; } }
                    else if (r === 0 && !pinned && t >= pend[i] && Math.abs(G) < eps && Math.abs(V - v0) < eps) { V = v0; G = 0; act[i] = 0; }
                    v[i] = V; g[i] = G; refr[i] = r;
                }
            }
            return c.mn9.map((i, j) => counts[i] - was[j]);
        },
    }; return T;
}

/** The fly at its meals: step(there: sugar under its feet) for one tick of 10 ms -> { out (its proboscis), full 0..1, hz (its sugar cells), spikes (the left MN9's this tick) }. ate: ms of eating in all; meals: each landing's
 *  [ticks its proboscis was out, ms before it was first out or null]. */
export function createMeal(circuit, { seed = 1, silence = [], q = MEAL } = {}) {
    const taste = createTaste(circuit, { seed, silence }), S = { ate: 0, full: 0, out: false, hz: 0, spikes: 0, meals: [], taste }; let since = Infinity, was = false, stood = 0;
    S.step = (there) => { S.hz = there ? q.hungry - q.dulls * S.full : 0; S.spikes = taste.run(q.tick, S.hz)[0]; since = S.spikes ? 0 : since + q.tick; S.out = since < q.out; if (there && !was) { S.meals.push([0, null]); stood = 0; } was = there; if (!there) return S;
        const m = S.meals[S.meals.length - 1]; if (S.out) { if (m[1] === null) m[1] = stood; m[0]++; S.ate += q.tick; S.full = Math.min(1, S.ate / q.fills); } stood += q.tick; return S; }; return S;
}
