// WebGLEngine/brain/flySweepTiming.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySweep-selfcheck.mjs. Registered: brain/FLY_ENGINE_VIEW_WIP.md section 45 (committed at 3ad226a17, before this file existed).
//
// THE KNEE AND THE SECOND LEVEL'S SETTINGS, ON THE CARD'S CLOCK. Per launch, every setting in turn -- the LADDER (1 to 1024 bodies, one level) and the GRID (1024 bodies, coarse subdiv 1, 2 or 3 by threshold r / d
// 0.02, 0.03, 0.05 or 0.08) -- its field built, measured by stamped lone frames (brain/flyCardTiming.mjs: the card's render and compute spans), its words read, and destroyed. Read off: the cost of each N
// (render(N) - render(1)), the knee (the smallest N costing at least 0.1 ms), a least-squares line above it, and for each grid setting the saving (render(1024) - its render) and the picture change (the largest
// cone-average change against the full-detail 1024 words). Pure but for ./flyLodTiming.mjs (maxConeChange, itself pure); the page measures through an injected `measure`.
// NOTHING IS ASSERTED ON TIME.
"use strict";
import { maxConeChange } from "./flyLodTiming.mjs";

export const SWEEP_REGISTERED = Object.freeze({ size: 256, launches: 2, frames: 6, advance: 1.5, stamped: 6, ring: 2 });
export const SWEEP_LADDER = Object.freeze([1, 64, 128, 256, 384, 512, 768, 1024]);
export const SWEEP_SUBDIVS = Object.freeze([1, 2, 3]);
export const SWEEP_CUTS = Object.freeze([0.02, 0.03, 0.05, 0.08]);
export const SWEEP_THRESHOLDS = Object.freeze({ knee: 0.1, kneeLo: 64, kneeHi: 256, linFrom: 256, r2: 0.98, agree: 0.02, costLo: 0.85, costHi: 1.0, saving: 0.8, picture: 0.01 });

const mid = (a) => { if (!a.length) return NaN; const s = [...a].sort((x, y) => x - y), n = s.length, m = n >> 1; return n % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

/** The settings, in the order they are run: the ladder (one level), then the grid at 1024 bodies (subdiv by threshold). Pure. */
export function sweepSettings() {
    const out = SWEEP_LADDER.map((N) => ({ id: "N" + N, kind: "ladder", bodies: N, coarse: null }));
    for (const subdiv of SWEEP_SUBDIVS) for (const threshold of SWEEP_CUTS) out.push({ id: `S${subdiv}T${threshold}`, kind: "grid", bodies: 1024, coarse: { subdiv, threshold } });
    return out;
}

/**
 * One launch: every setting measured through `measure(setting, { words })` -> { spans: [{ render, compute, works } | null], words: [Float32Array per flight frame] | null } (words asked only for N1024 and the
 * grid); `n` the gather's axes. Returns { settings: { id: { render, compute, spans, nulls, change } } } with `change` the grid's largest cone-average change against N1024's words (null for the ladder).
 */
export async function runSweepLaunch({ measure, n, settings = sweepSettings() } = {}) {
    if (typeof measure !== "function") throw new Error("runSweepLaunch: measure(setting, { words }) measures one setting");
    if (!Number.isInteger(n) || n < 1) throw new Error("runSweepLaunch: n " + n + " -- the gather's axes, a whole number, at least 1");
    if (!settings.some((s) => s.id === "N1024")) throw new Error("runSweepLaunch: the settings must hold N1024 (the grid's reference)");
    const out = {}; let ref = null;
    for (const s of settings) {
        const wantWords = s.id === "N1024" || s.kind === "grid";
        const m = await measure(s, { words: wantWords });
        const good = (m.spans || []).filter(Boolean);
        if (s.id === "N1024") ref = m.words;
        let change = null;
        if (s.kind === "grid") {
            if (!ref) throw new Error("runSweepLaunch: the grid was reached before N1024's words");
            change = Math.max(...m.words.map((w, k) => maxConeChange(w, ref[k], n)));
        }
        out[s.id] = { render: mid(good.map((x) => x.render)), compute: mid(good.map((x) => x.compute)), spans: (m.spans || []).length, nulls: (m.spans || []).length - good.length, change };
    }
    return { settings: out };
}

/** A least-squares line y = a + b x and its r squared. Pure. */
export function lineFit(xs, ys) {
    if (!Array.isArray(xs) || xs.length !== ys.length || xs.length < 2) throw new Error("lineFit: two lists of the same length, at least two");
    const n = xs.length, mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n;
    let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
    const b = sxy / sxx, a = my - b * mx;
    return { a, b, r2: syy > 0 ? (sxy * sxy) / (sxx * syy) : 1 };
}

/** One launch's reading: the cost of each N, the knee, the line above linFrom, and per grid setting the saving and the change. Pure. */
export function sweepStats(launch) {
    const S = launch.settings, th = SWEEP_THRESHOLDS, base = S.N1 ? S.N1.render : NaN, full = S.N1024 ? S.N1024.render : NaN;
    const cost = Object.fromEntries(SWEEP_LADDER.filter((N) => S["N" + N]).map((N) => [N, S["N" + N].render - base]));
    const knee = SWEEP_LADDER.find((N) => cost[N] >= th.knee) ?? null;
    const above = SWEEP_LADDER.filter((N) => N >= th.linFrom && cost[N] !== undefined);
    const fit = above.length >= 2 ? lineFit(above, above.map((N) => cost[N])) : null;
    const grid = Object.fromEntries(Object.entries(S).filter(([id]) => id.startsWith("S")).map(([id, v]) => [id, { saving: full - v.render, share: (full - v.render) / (full - base), change: v.change }]));
    return { cost, knee, fit, grid, full, base };
}

// ---- the forecasts of register 45 ---------------------------------------------------------------------------------------------------------------------------------

const f3 = (x) => (Number.isFinite(x) ? x.toFixed(3) : String(x));

/** The rows of register 45: K1 and K2 on any device, K3 to K7 on hardware (r.software false). K8 is the gate's. r = { software, launches: [runSweepLaunch] }. */
export function forecastRows(r) {
    const th = SWEEP_THRESHOLDS, soft = r.software !== false, rows = [], L = r.launches || [], want = SWEEP_REGISTERED.launches, ids = sweepSettings().map((s) => s.id);
    rows.push({ id: "K1", text: `both launches ran every setting; every stamped frame read its probe and work spans`, held: L.length === want && L.every((x) => ids.every((id) => x.settings[id] && x.settings[id].spans === SWEEP_REGISTERED.stamped && x.settings[id].nulls === 0)),
        detail: `${L.length} launches; ` + L.map((x) => `${ids.filter((id) => x.settings[id]).length} settings, nulls ${ids.reduce((s, id) => s + (x.settings[id] ? x.settings[id].nulls : 0), 0)}`).join("; ") });
    const mono = (x) => SWEEP_CUTS.every((t) => { const c = SWEEP_SUBDIVS.map((d) => x.settings[`S${d}T${t}`] && x.settings[`S${d}T${t}`].change); return c.every(Number.isFinite) && c[2] <= c[1] && c[1] <= c[0]; });
    rows.push({ id: "K2", text: "the picture change falls as the coarse level gets finer: at every threshold, subdiv 3's <= subdiv 2's <= subdiv 1's, both launches", held: L.length > 0 && L.every(mono),
        detail: L.map((x) => SWEEP_CUTS.map((t) => `${t}: ` + SWEEP_SUBDIVS.map((d) => f3(x.settings[`S${d}T${t}`] ? x.settings[`S${d}T${t}`].change : NaN)).join("/")).join(", ")).join(" | ") });
    const hw = (id, text, fn) => (soft ? rows.push({ id, text, held: null, detail: "NOT READ: this adapter is software" }) : rows.push({ id, text, ...fn() }));
    const st = L.map(sweepStats);
    hw("K3", `39.3 repeats: the cost of 1024 bodies is ${th.costLo} to ${th.costHi} ms, both launches`, () => ({ held: st.length > 0 && st.every((s) => s.cost[1024] >= th.costLo && s.cost[1024] <= th.costHi), detail: st.map((s) => f3(s.cost[1024])).join(", ") + " ms" }));
    hw("K4", `the knee lies between ${th.kneeLo} and ${th.kneeHi}: cost(${th.kneeLo}) < ${th.knee} and cost(${th.kneeHi}) >= ${th.knee}, both launches`, () => ({ held: st.length > 0 && st.every((s) => s.cost[th.kneeLo] < th.knee && s.cost[th.kneeHi] >= th.knee), detail: st.map((s) => `cost(64) ${f3(s.cost[64])}, cost(128) ${f3(s.cost[128])}, cost(256) ${f3(s.cost[256])}; knee ${s.knee}`).join(" | ") }));
    hw("K5", `above ${th.linFrom} the cost is linear: r squared >= ${th.r2}, both launches`, () => ({ held: st.length > 0 && st.every((s) => s.fit && s.fit.r2 >= th.r2), detail: st.map((s) => (s.fit ? `r2 ${s.fit.r2.toFixed(4)}, ${(s.fit.b * 1000).toFixed(3)} us a body` : "no fit")).join(" | ") }));
    hw("K6", `the two launches agree: every setting's render span within ${th.agree} ms`, () => { const d = L.length === 2 ? ids.map((id) => (L[0].settings[id] && L[1].settings[id] ? Math.abs(L[0].settings[id].render - L[1].settings[id].render) : Infinity)) : [NaN];   /* a setting missing from either launch is a disagreement, not a crash */ return { held: L.length === 2 && d.every((x) => x <= th.agree), detail: `largest difference ${f3(Math.max(...d))} ms (${ids[d.indexOf(Math.max(...d))]})` }; });
    hw("K7", `some grid setting saves at least ${100 * th.saving} percent of the 1024 cost with a picture change at most ${th.picture}, both launches`, () => {
        const okIds = Object.keys(st[0] ? st[0].grid : {}).filter((id) => st.every((s) => s.grid[id] && s.grid[id].share >= th.saving && s.grid[id].change <= th.picture));
        return { held: okIds.length > 0, detail: okIds.length ? `${okIds.join(", ")}` : "none" };
    });
    return rows;
}

/** The report as lines. Pure. */
export function formatReport(r) {
    const L = [];
    L.push(`  ----  adapter: ${r.adapter} (${r.software !== false ? "SOFTWARE" : "hardware"}); size ${r.size}; ${r.launches.length} launches; each setting ${SWEEP_REGISTERED.stamped} stamped lone frames on the card's clock`);
    r.launches.forEach((x, i) => {
        const s = sweepStats(x);
        L.push(`  ----  launch ${i + 1} ladder (render span; cost over 1 body): ` + SWEEP_LADDER.map((N) => `${N} ${f3(x.settings["N" + N].render)} (${f3(s.cost[N])})`).join(", ") + `; knee ${s.knee}; above 256: ${s.fit ? `${(s.fit.b * 1000).toFixed(3)} us a body, r2 ${s.fit.r2.toFixed(4)}` : "no fit"}; compute (fixed work) at 1 and 1024: ${f3(x.settings.N1.compute)}, ${f3(x.settings.N1024.compute)}`);
        L.push(`  ----  launch ${i + 1} grid (render span; saving as a share of the 1024 cost; picture change): ` + SWEEP_SUBDIVS.map((d) => `subdiv ${d}: ` + SWEEP_CUTS.map((t) => { const id = `S${d}T${t}`; return `${t} ${f3(x.settings[id].render)} (${(100 * s.grid[id].share).toFixed(0)}%; ${f3(x.settings[id].change)})`; }).join(", ")).join(" | "));
    });
    for (const x of forecastRows(r)) L.push(`  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`);
    return L;
}
