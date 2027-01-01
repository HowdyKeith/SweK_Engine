// WebGLEngine/brain/lplc2Slow.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Slow-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 177 (registered first)
//
// TM9'S SLOW FILTER UNDER LPLC2. Part 175's TM9 and THREE with two states of their inputs' filters: RAW (all as imaged, the indicator still in them) and MIXED (Tm1 and Tm2 corrected, Tm9 alone as imaged). All four detectors walk
// together, and the cells' sums go through lists of each cell's own pixels with everything the cells share worked out once: V.sum161's bits, several times sooner.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as V from "./lplc2Weight.mjs";
import * as X from "./lplc2Release.mjs";

/** The registered round: the detectors by name (Part 175's code and the state of its inputs), THREE's constants, and Part 176's joint miss to beat. */
export const SLOW177 = Object.freeze({
    layers: Object.freeze({ "TM9 RAW": Object.freeze(["TM9", "RAW"]), "TM9 MIXED": Object.freeze(["TM9", "MIXED"]), "THREE RAW": Object.freeze(["THREE", "RAW"]), "THREE MIXED": Object.freeze(["THREE", "MIXED"]) }),
    states: Object.freeze(["RAW", "MIXED"]), cs: Object.freeze([0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1]), beat: 7.67,
});
/** The two states' filters from the paper's table (t5of175's `filters`): { RAW, MIXED }, each { Tm1, Tm2, Tm9 }. */
export const filters177 = (table) => ({ RAW: { Tm1: table.raw.Tm1, Tm2: table.raw.Tm2, Tm9: table.raw.Tm9 }, MIXED: { Tm1: table.control.Tm1, Tm2: table.control.Tm2, Tm9: table.raw.Tm9 } });

const WIN = P.POP.window, HALF = (WIN - 1) / 2;
/** The sums of these compiled cells (discs, no weights) on a W frame: a function of prepared maps (no form) that fills `out`, bit for bit V.sum161 over flat weights. Cells with one window share its readings; a cell alone in its window goes the old way. */
export function sums177(cells, W) {
    const groups = new Map(); cells.forEach((c, i) => { if (c.w) throw new Error("lplc2Slow.sums177: discs only, not weighted cells"); const k = c.py0 * W + c.px0; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(i); });
    const lone = [], shared = []; for (const ids of groups.values()) { if (ids.length === 1) lone.push([ids[0], V.weighted161(cells[ids[0]], V.flat161(cells[ids[0]]))]); else shared.push({ px0: cells[ids[0]].px0, py0: cells[ids[0]].py0, ids, lists: ids.map((i) => Array.from({ length: 8 }, (_, b) => { const l = []; cells[i].own.forEach((k, p) => { if ((k >> b) & 1) l.push(p); }); return Int32Array.from(l); })) }); }
    const n = WIN * WIN, [vx, vy, left, right, up, down, turn] = Array.from({ length: 7 }, () => new Float64Array(n)), add = (l, a) => { let s = 0; for (let j = 0; j < l.length; j++) s += a[l[j]]; return s; };
    return (m, out) => {
        if (m.q !== null) throw new Error("lplc2Slow.sums177: maps with a form's part");
        for (const [i, c] of lone) out[i] = V.sum161(c, m, W);
        for (const g of shared) {
            for (let wy = 0; wy < WIN; wy++) {
                const gy = g.py0 + wy, row = gy * W + g.px0, at = wy * WIN, from = Math.max(0, m.lo[gy] - g.px0), to = Math.min(WIN - 1, m.hi[gy] - g.px0), y = wy - HALF;
                for (let wx = 0; wx < WIN; wx++) {
                    const p = at + wx; if (wx < from || wx > to) { vx[p] = vy[p] = left[p] = right[p] = up[p] = down[p] = turn[p] = 0; continue; }
                    const i = row + wx, a = m.ax[i], b = m.ay[i]; vx[p] = a; vy[p] = b; left[p] = a < 0 ? -a : 0; right[p] = a > 0 ? a : 0; up[p] = b < 0 ? -b : 0; down[p] = b > 0 ? b : 0;
                    let u = m.th[i], v = m.tv[i], s = m.mt[i]; if (wx === 0 || wy === 0) { if (wx === 0) u = m.dh[i] / 2; if (wy === 0) v = m.dv[i] / 2; s = Math.hypot(u, v); }
                    if (s > 0) { const x = wx - HALF, ct = (v * x - u * y) / Math.hypot(x, y); turn[p] = (ct * ct) / s; } else turn[p] = 0;
                }
            }
            for (let j = 0; j < g.ids.length; j++) {
                const c = cells[g.ids[j]], l = g.lists[j], I = c.lpi, T = c.tan;
                out[g.ids[j]] = add(l[0], vx) + -add(l[1], vx) + add(l[2], vy) + -add(l[3], vy) - (I * add(l[4], left) + I * add(l[5], right) + I * add(l[6], up) + I * add(l[7], down)) - (T * add(l[4], turn) + T * add(l[5], turn) + T * add(l[6], turn) + T * add(l[7], turn));
            }
        }
        return out;
    };
}
/** Part 175's walk of the cells (compiled, discs) under all four detectors at once: { NAME: course }. `states` is filters177's; `cs` THREE's constant by state. */
export function course177(stim, cells, { W = WIN, states, cs, frameOf = null }) {
    const names = Object.keys(SLOW177.layers), n = stim.n, r = N.INPUTS175, key = (cell, st) => (cell === "Tm9" ? "Tm9" : `${cell} ${st}`), filters = { Tm9: states.RAW.Tm9 }; if (JSON.stringify(states.RAW.Tm9) !== JSON.stringify(states.MIXED.Tm9)) throw new Error("lplc2Slow.course177: the two states share Tm9's filter");
    for (const st of SLOW177.states) for (const cell of ["Tm1", "Tm2"]) filters[key(cell, st)] = states[st][cell];
    const eyes = N.inputs175({ w: W, filters, r: { ...r, cells: Object.keys(filters) } }), sums = sums177(cells, W), row = new Float64Array(cells.length), out = Object.fromEntries(names.map((k) => [k, { n, has: new Uint8Array(n), s: cells.map(() => new Float64Array(n)), hold: stim.hold, last: stim.last }])); let room = null, at = null, f = null;
    for (let t = 0; t < n; t++) {
        if (frameOf) { const th = stim.theta(t); if (th !== at) { at = th; f = frameOf(t); } } else f = stim.frame(t);
        const sig = eyes.step(f); if (!sig) continue;
        for (const k of names) { const [det, st] = SLOW177.layers[k], o = out[k]; room = O.prepare151(N.detect175(det, { Tm1: sig[key("Tm1", st)], Tm2: sig[key("Tm2", st)], Tm9: sig.Tm9 }, W, W, cs[st]), W, {}, room); o.has[t] = 1; sums(room, row); for (let i = 0; i < row.length; i++) o.s[i][t] = row[i]; }
    }
    return out;
}
const num = (x) => String(Number(x.toPrecision(3))), set = (x) => `p ${x.expo}, decay ${x.tau} s${"K" in x ? `, K ${num(x.K)}` : ""}${"u" in x ? `, u ${num(x.u)}` : ""}`, f2 = (x) => x.toFixed(2), short = (w) => (w === "AS MEASURED" ? "AS" : "NOT AS");
/** The verdict, in the registration's words. run: { alone: { NAME: { edges, gratings } }, cs: { RAW, MIXED }, arms }; fly the edge curve. */
export function verdict177(run, fly) {
    const all = Object.keys(SLOW177.layers), words = all.map((k) => N.alone175(run.alone[k], fly)), at = S.bestArm173(run.arms), x = run.arms[at], w = S.words173(x), e = S.edges173(x.row), c = (k) => (SLOW177.layers[k][0] === "THREE" ? ` (c ${run.cs[SLOW177.layers[k][1]]})` : "");
    return `SLOW: EDGES ${all.map((k, i) => `${k} ${f2(words[i].miss)}${c(k)} ${short(words[i].edges)}`).join(", ")} MEASURED; GRATINGS ${all.map((k, i) => `${k} ${words[i].hz} Hz ${short(words[i].gratings)}`).join(", ")} MEASURED; `
        + `${Object.entries(run.arms).map(([k, a]) => `${k} ${set(a.row)}: ${f2(a.row.growths)}, ${f2(a.row.speeds)}`).join("; ")}; BEST ${at}${e.length ? ` (AT THE EDGE: ${e.join(" and ")})` : ""} (GROWTHS ${w.growths}, SPEEDS ${w.speeds}, FAST PEAKS ${w.fast}, WHOLE ${w.whole}, SILENCE ${w.silence}, TIMING ${w.timing}) `
        + `${S.stands173(x) ? "STANDS" : "DOES NOT STAND"}, ${x.row.joint < SLOW177.beat ? "BETTER" : "NOT BETTER"} than Part 176's ${SLOW177.beat} (${f2(x.row.joint)})`;
}
/** A run (brain/lplc2SlowRun.json) in lines. `t5`: T5's figures (t5of175); `fly` Part 171's. */
export function report177(run, t5, fly) {
    const r = N.INPUTS175, list = (xs, d = 0) => xs.map((x) => x.toFixed(d)).join(", "), sp = X.RELEASE171.speeds, out = [`PART 177: ${run.counted} cells, ${run.rows.length} settings; ${run.checked}`, `T5 on edges at ${t5.speeds.join(", ")} deg/s: ${list(N.pct175(t5.control))}`];
    for (const [k, x] of Object.entries(run.alone)) { const w = N.alone175(x, t5.control); out.push(`${k}: edges ${list(N.pct175(x.edges))}, miss ${f2(w.miss)} ${w.edges}; gratings at ${r.hz.join(", ")} Hz: ${list(N.pct175(x.gratings))}, best ${w.hz} Hz ${w.gratings}; the drive's slopes ${sp.slice(1).map((v, i) => f2(S.slope173(x.drives, sp[i], v))).join(", ")}`); }
    for (const st of SLOW177.states) out.push(`THREE ${st}'s constant: ${SLOW177.cs.map((c, i) => `${c}: ${f2(run.cMisses[st][i])}`).join(", ")}`);
    for (const v of S.SPEEDS173.curves) out.push(`THE FLY at ${v} deg/s: ${list(fly.curves[v])}`);
    for (const [k, x] of Object.entries(run.arms)) {
        const w = S.words173(x), e = S.edges173(x.row); out.push(`${k}: ${set(x.row)}: joint ${f2(x.row.joint)}; growths ${list(x.misses, 2)} ${w.growths}; speeds ${f2(x.row.speeds)} ${w.speeds}${e.length ? `; at the edge: ${e.join(", ")}` : ""}`);
        for (const v of S.SPEEDS173.curves) out.push(`  at ${v} deg/s: ${list(x.curves[v])}`);
        out.push(`  partial peaks ${x.traces.map((t) => Math.max(...t).toFixed(0)).join(", ")} %; fast peaks ${list(x.peaks)}, miss ${f2(x.fast)} ${w.fast}; whole ${list(x.whole, 2)} ${w.whole}; silent ${O.SILENT151.map((s) => `${s} ${f2(x.silent[s])}`).join(", ")} ${w.silence}; looms ${list(x.timing.times.map((t) => 1000 * t), 1)} ms ${w.timing}`);
        out.push(`  growths alone: ${set(x.alone.growths)}: ${f2(x.alone.growths.growths)}; speeds alone: ${set(x.alone.speeds)}: ${f2(x.alone.speeds.speeds)}`);
    }
    out.push(`VERDICT: ${verdict177(run, t5.control)}`); return out;
}
