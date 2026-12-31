// WebGLEngine/brain/t5Standing.mjs -- UNNUMBERED (the version is chosen at ship time), GATED (brain/t5Standing-selfcheck.mjs)
//
// DOES THE REAL T5 ANSWER A STANDING EDGE AS THE DETECTOR DOES? (brain/FLY_RETINOTOPY_RF_WIP.md Part 203, registered first.) Part 200's detectors, unchanged, see each recorded cell's own standing gratings, moving gratings and
// 18 degree bars at that cell's own places, and give the numbers tools/gruntman2019T5Standing.py took off the cell. Places are pixels of 2.25 degrees from the cell's best place, positive the preferred way.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as F from "./lplc2FlashOnset.mjs";
import * as L from "./lplc2Flash.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as T from "./t5Voltage.mjs";

export const STAND203 = Object.freeze({
    W: T.VOLT193.W, pixel: T.VOLT193.pixel, apart: T.VOLT193.apart, every: T.VOLT193.every, barH: L.FLASH191.barH, blankMs: L.FLASH191.blankMs, afterMs: L.FLASH191.afterMs, steps: 8, last: 20, places: Object.freeze([-1, 0, 1]), zero: "FLASH 2 160", mid: "Tm4",
    names: Object.freeze(["STAND 160", "STAND 40", "STAND HOLD 160", "RUN PD 160", "RUN PD 40", "RUN ND 160", "RUN ND 40", "RIM", "RIM HELD", "WIDE 160", "WIDE 40", "WIDE HOLD 160"]), decide: Object.freeze(["RIM", "RIM HELD", "WIDE 160"]),
});
const middle = (v) => { const s = [...v].sort((p, q) => p - q), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
/** A frame of dark bars [centre in pixels, width in pixels], `off` degrees from the middle; bars that touch add up to one, and none darkens a place twice. */
export function frame203(bars, off = 0, r = STAND203) {
    const f = F.barFrame(null, { W: r.W }), dark = new Float64Array(f.data.length);
    for (const [at, w] of bars) { const g = F.barFrame(at * r.pixel + off, { barW: w * r.pixel, barH: r.barH, W: r.W }); for (let i = 0; i < dark.length; i++) dark[i] += 1 - g.data[i] / 0.5; }
    for (let i = 0; i < dark.length; i++) f.data[i] = 0.5 * (1 - Math.min(1, dark[i])); return f;
}
/** Each detector's voltage at the middle of the frame, a value every 5 ms from the pattern's appearance on. shows: [frame, ms] in turn; grey before and after. detectors: Part 199's, by name; filters: those they name. */
export function walk203(shows, detectors, filters, r = STAND203) {
    const cells = [...new Set(detectors.flatMap((d) => [d.arr.X, d.arr.Y, d.arr.Z]))], eyes = N.inputs175({ w: r.W, filters, r: { ...N.INPUTS175, cells } }), mid = (r.W - 1) / 2, at = mid * r.W + mid, grey = frame203([], 0, r), q = detectors.map(() => ({ x: [], y: [], z: [] })); let k = -r.blankMs;
    for (const [frame, ms] of [[grey, r.blankMs], ...shows, [grey, r.afterMs]]) for (let t = 0; t < ms; t++, k++) { const s = eyes.step(frame); if (k < 0 || k % r.every) continue; detectors.forEach((d, i) => { q[i].x.push(s[d.arr.X].off[at - r.apart]); q[i].y.push(s[d.arr.Y].off[at]); q[i].z.push(s[d.arr.Z].off[at + r.apart]); }); }
    return detectors.map((d, i) => T.volts193({ n: q[i].x.length, places: 1, ...q[i] }, d.p).v);
}
/** A detector's place 0: how many degrees from it the 4.5 degree bar stands that it answers most (the paper's own rule); the first of equals from the middle out. */
export function zero203(detector, filters, r = STAND203) {
    const s = T.signals193(r.zero, filters, { ...T.VOLT193, cells: [...new Set([detector.arr.X, detector.arr.Y, detector.arr.Z])] }), mid = (r.W - 1) / 2, d = r.apart; let best = null;
    for (let j = 0; j + 2 * d < r.W; j++) { const col = (cell, i) => s[cell].map((row) => row[i]), v = T.volts193({ n: 0, places: 1, x: col(detector.arr.X, j), y: col(detector.arr.Y, j + d), z: col(detector.arr.Z, j + 2 * d) }, detector.p).v, top = v.reduce((a, b) => Math.max(a, b), 0), off = mid - (j + d); if (!best || top > best.top || (top === best.top && Math.abs(off) < Math.abs(best.off))) best = { off, top }; }
    return best.off;
}
const peak = (v, from = 0, to = v.length) => { let t = 0; for (let k = from; k < to; k++) if (v[k] > t) t = v[k]; return t; };
/** What is left in the last 20 ms a pattern is on, over the peak. */
export function hold203(v, ms, r = STAND203) { const top = peak(v), last = ms / r.every, n = r.last / r.every; if (!(top > 0)) return null; let s = 0; for (let k = last - n + 1; k <= last; k++) s += v[k]; return s / n / top; }
/** The patterns a cell saw, by name: { "STAND <ms> <phase>", "RUN <PD|ND> <ms> <start>", "WIDE <ms> <pair>", "HALF <ms> <place>" }, each a list of [bars, ms]. */
export function shows203(cell, r = STAND203) {
    const out = {}, dark = (phase) => cell.phases[((phase % r.steps) + r.steps) % r.steps].map((p) => [p, 1]);
    for (const ms of [40, 160]) {
        if (cell.phases) {
            for (let p = 0; p < r.steps; p++) out[`STAND ${ms} ${p + 1}`] = [[dark(p), ms]];
            for (const [name, way] of [["PD", cell.up], ["ND", -cell.up]]) for (const s of cell.starts) out[`RUN ${name} ${ms} ${s}`] = Array.from({ length: 2 * r.steps }, (_, k) => [dark(s - 1 + way * k), ms]);
        }
        for (const [a, b] of cell[`pairs ${ms}`] ?? []) { out[`WIDE ${ms} ${a} ${b}`] = [[[[a, 4], [b, 4]], ms]]; for (const h of [a, b]) out[`HALF ${ms} ${h}`] = [[[[h, 4]], ms]]; }
    }
    return out;
}
/** A cell's named numbers from the traces of its patterns and the reference's largest voltage: the reader's own rules. */
export function numbers203(cell, traces, ref, r = STAND203) {
    const out = {}, best = (keys) => keys.reduce((b, k) => { const t = peak(traces[k]); return b === null || t > b.top ? { k, top: t } : b; }, null); if (!(ref > 0)) return null;
    if (cell.phases) {
        for (const ms of [160, 40]) {
            const b = best(Array.from({ length: r.steps }, (_, p) => `STAND ${ms} ${p + 1}`)); out[`STAND ${ms}`] = b.top / ref; if (ms === 160) out["STAND HOLD 160"] = hold203(traces[b.k], ms, r);
            const from = r.steps * ms / r.every; for (const w of ["PD", "ND"]) out[`RUN ${w} ${ms}`] = cell.starts.reduce((s, x) => s + peak(traces[`RUN ${w} ${ms} ${x}`], from + 1, 2 * from + 1), 0) / cell.starts.length / ref;
        }
        const run = out["RUN PD 160"]; out.RIM = run > 0 ? out["STAND 160"] / run : null; out["RIM HELD"] = out.RIM === null || out["STAND HOLD 160"] === null ? null : out.RIM * out["STAND HOLD 160"];
    }
    for (const ms of [160, 40]) {
        const pairs = cell[`pairs ${ms}`]; if (!pairs) continue; let b = null;
        for (const [p, q] of pairs) { const half = Math.max(peak(traces[`HALF ${ms} ${p}`]), peak(traces[`HALF ${ms} ${q}`])); if (!b || half > b.half) b = { half, k: `WIDE ${ms} ${p} ${q}` }; }
        out[`WIDE ${ms}`] = b.half > 0 ? peak(traces[b.k]) / b.half : null; if (ms === 160) out["WIDE HOLD 160"] = hold203(traces[b.k], ms, r);
    }
    return out;
}
/** One number over cells: { mid, lo, hi, n }; null without a cell. A null among them stands as a failure to answer and is thrown out loud. */
export function over203(rows, name) { const v = rows.filter((x) => name in x.over).map((x) => x.over[name]); if (!v.length) return null; if (!v.every(Number.isFinite)) throw new Error(`t5Standing.over203: a cell gives no ${name}`); return { mid: middle(v), lo: Math.min(...v), hi: Math.max(...v), n: v.length }; }
/** A detector beside the fly. fly: the reader's cells; model: { place: [{ cell, over }] }. Each name: { fly, model by place, word, firm }. */
export function read203(fly, model, r = STAND203) {
    return Object.fromEntries(r.names.map((name) => { const f = over203(fly, name), m = r.places.map((p) => over203(model[p], name)), words = m.map((x) => (x.mid > f.hi ? "OVER" : x.mid < f.lo ? "UNDER" : "INSIDE")), word = words[r.places.indexOf(0)]; return [name, { fly: f, model: m.map((x) => x.mid), word, firm: words.every((w) => w === word) }]; }));
}
/** The registered reading. */
export function verdict203(q, r = STAND203) { const d = r.decide.map((n) => q[n]); return d.some((x) => x.firm && x.word === "OVER") ? "DETECTOR AT FAULT" : d.every((x) => x.firm && x.word === "INSIDE") ? "T5 DOES THIS" : "NOT SETTLED"; }
/** A run (brain/t5StandingRun.json) in lines, beside the fly (brain/gruntman2019T5Standing.json). */
export function report203(run, fly, r = STAND203) {
    const f = (x) => x.toFixed(2), out = [`PART 203: ${fly.cells.length} cells, the detectors at each cell's own places, ${run.seconds} s; number: the fly's middle cell (lowest to highest, cells); the detector at ${r.places.map((p) => `${p} px`).join(", ")}`];
    for (const d of run.detectors) { const q = read203(fly.cells, d.model, r); out.push(`T5 ${d.mid.toUpperCase()} REFITTED, its place 0 ${d.zero} degrees off${d.mid === r.mid ? "" : " (reported only)"}: ${verdict203(q, r)}`); for (const n of r.names) { const x = q[n]; out.push(`  ${n}: ${f(x.fly.mid)} (${f(x.fly.lo)} to ${f(x.fly.hi)}, ${x.fly.n}); ${x.model.map(f).join(", ")} ${x.word}${x.firm ? "" : ", NOT FIRM"}`); } }
    const cell = (n) => fly.cells.filter((c) => n in c.over).map((c) => `${c.cell} ${f(c.over[n])}`).join(", "); for (const n of [...r.decide, "WIDE HOLD 160"]) out.push(`${n} by cell: ${cell(n)}`);
    const both = fly.cells.filter((c) => "RIM" in c.over); out.push(`RUN PD 160 over RUN ND 160 in ${both.filter((c) => c.over["RUN PD 160"] > c.over["RUN ND 160"]).length} of ${both.length} cells`);
    out.push(`VERDICT: ${verdict203(read203(fly.cells, run.detectors.find((d) => d.mid === r.mid).model, r), r)}`); return out;
}
