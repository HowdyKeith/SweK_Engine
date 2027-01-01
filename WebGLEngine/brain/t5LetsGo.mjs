// WebGLEngine/brain/t5LetsGo.mjs -- UNNUMBERED (the version is chosen at the ship). Does T5 let go of what stands still, and would that be enough for LPLC2: brain/FLY_RETINOTOPY_RF_WIP.md Part 197, registered before this file.
//
// Part 194's detector with a high-pass put on Tm9: at the speed the cell's own voltage lets go of a 10 s flash (brain/kohn2021Tm10s.json), and at three faster ones. What T5's recordings allow of it, and Part 195's round on it
// (tools/ship/takeLplc2OnT5.mjs --round 197). Nothing else of the detector changes.
"use strict";
import * as T from "./t5Voltage.mjs";
import * as Z from "./lplc2OnT5.mjs";

const det = (name, mid, go) => Object.freeze({ name, mid, power: 2, paths: Object.freeze(["off", "on"]), go }), MEASURED = "MEASURED";
/** The registered round, in ONT5195's shape: `go` is Tm9's high-pass in seconds, or MEASURED. */
export const LETSGO197 = Object.freeze({
    ...Z.ONT5195, detectors: Object.freeze([det("T5 TM2 MEASURED", "Tm2", MEASURED), det("T5 TM4 MEASURED", "Tm4", MEASURED), det("T5 TM1 MEASURED", "Tm1", MEASURED), det("T5 TM2 1 S", "Tm2", 1), det("T5 TM2 0.5 S", "Tm2", 0.5), det("T5 TM2 0.25 S", "Tm2", 0.25)]),
    faster: Object.freeze([1, 0.5, 0.25]), lastMs: 20, one: 0.2, holds: Object.freeze(["FLASH 4 160", "FLASH 4 320"]),
});
/** Arenz's table with Tm9's raw filter given a high-pass of `hp` seconds (null: as it was). */
export const table197 = (table, hp) => ({ ...table, raw: { ...table.raw, Tm9: { ...table.raw.Tm9, hp } } });
const named = (go) => `Tm9 ${go}`, seconds = (go, T9) => (go === MEASURED ? T9 : go);
/** Every input a walk of this round needs, the plain Tm9 for the detector that walks along among them. T9: Tm9's measured decay, seconds. */
export const filters197 = (table, T9, r = LETSGO197) => ({ ...Z.filters195(table), ...Object.fromEntries([...new Set(r.detectors.map((d) => d.go))].map((go) => [named(go), table197(table, seconds(go, T9)).raw.Tm9])) });
/** The detectors, each reading its own Tm9 on both sides. */
export const detectors197 = (voltage, r = LETSGO197) => Z.detectors195(voltage, r).map((d) => ({ ...d, arr: { ...d.arr, X: named(d.go), Z: named(d.go) } }));
/** The detector's HOLD on a flashed bar ("FLASH width ms"): at the place of its largest peak, its voltage meaned over the last `lastMs` the bar is on, over that peak. */
export function hold197(walk, table, hp, { arr, p }, r = LETSGO197, v = T.VOLT193) {
    const f = Z.filters195(table197(table, hp)), rows = T.signals193(walk, f), n = rows.Tm9.length, ms = Number(walk.split(" ")[2]), d = v.apart; let best = null, top = 0;
    for (let j = d; j + d < v.W; j++) {
        const y = Float64Array.from({ length: n }, (_, k) => { const e = p.a * rows[arr.X][k][j - d] + p.m * rows[arr.Y][k][j], g = p.i * rows[arr.Z][k][j + d]; return (e - p.r * g) / (1 + e + g); }), t = y.reduce((a, x) => Math.max(a, x), 0); if (t > top) { top = t; best = y; }
    }
    if (best === null) return null; let s = 0, m = 0; best.forEach((x, k) => { const t = k * v.every; if (t > ms - r.lastMs && t <= ms) { s += x; m++; } }); return s / m / top;
}
/** Every bar of Part 193 walked for an arrangement with Tm9's raw filter let go at `hp`, and its HOLDs: { hp, laid, holds }. The arrangement is a "mixed" one: its cells are read from one walk. */
export function bars197(table, hp, found, r = LETSGO197) { const f = Z.filters195(table197(table, hp)), one = Object.fromEntries(T.WALKS193.map((w) => [w, T.signals193(w, f)])); return { hp, laid: T.laid193({ control: one, raw: one }, found.arr), holds: r.holds.map((w) => hold197(w, table, hp, found, r)) }; }
/** What T5's recordings say of it: { hp, score, inside, holds, word }. fly: { fit, held } of fly193, hold: brain/gruntman2019T5Hold.json. */
export function allow197({ hp, laid, holds }, found, fly, hold, r = LETSGO197, v = T.VOLT193) {
    const got = (names) => T.numbers193((c) => T.volts193(laid[c], found.p), names), score = T.score193(got(v.fit), fly.fit), nums = got(v.held), inside = nums === null ? 0 : T.inside193(nums, fly.held).filter(Boolean).length;
    const many = hold.times["160"].map((x) => x.hold), one = hold.times["320"][0].hold, ok = holds.every((x) => x !== null) && holds[0] >= Math.min(...many) && holds[0] <= Math.max(...many) && Math.abs(holds[1] - one) <= r.one;
    return { hp, score, inside, holds, word: score <= v.fits && inside >= v.inside && ok ? "ALLOWED" : "NOT ALLOWED" };
}
const f2 = (x) => x.toFixed(2), say = (go, T9) => (go === MEASURED ? `MEASURED (${f2(T9)} s)` : `${go} s`);
/** The slowest letting go at which something is BETTER: MEASURED (its best candidate), then the faster ones in turn; null if none. */
export function enough197(run, r = LETSGO197) {
    const names = r.detectors.slice(0, r.candidates).map((d) => d.name), rest = r.detectors.slice(r.candidates), list = [[MEASURED, Z.best195(run.arms, names, r)], ...rest.map((d) => [d.go, Z.best195(run.arms, [d.name], r)])], at = list.find(([, k]) => Z.ends195(run.arms[k], r).better); return at ? at[0] : null;
}
/** The verdict, in the registration's words. run.go: { T, allowed: [allow197's with its `go`] }. */
export function verdict197(run, r = LETSGO197) {
    const ok = run.go.allowed.filter((x) => x.word === "ALLOWED").map((x) => (x.go === null ? "NO HIGH-PASS" : say(x.go, run.go.T))), at = enough197(run, r);
    return `LETS GO: Tm9 T ${f2(run.go.T)} s; ALLOWED ${ok.length ? ok.join(", ") : "NONE"}; ${Z.verdict195(run, r).replace("ON T5: ", "")}; FASTER: ${r.detectors.slice(r.candidates).map((d) => `${d.go} s ${f2(run.arms[Z.best195(run.arms, [d.name], r)].row.three)}`).join(", ")}; ${at === null ? "NOT ENOUGH AT ANY" : `ENOUGH AT ${say(at, run.go.T)}`}`;
}
/** A run (brain/t5LetsGoRun.json) in lines. tm: brain/kohn2021Tm10s.json, hold: brain/gruntman2019T5Hold.json. */
export function report197(run, fly, tm, hold, r = LETSGO197) {
    const many = hold.times["160"].map((x) => x.hold).sort((a, b) => a - b), k = many.length >> 1, mid = many.length % 2 ? many[k] : (many[k - 1] + many[k]) / 2, lines = Z.report195(run, fly, r).slice(0, -1).map((l) => l.replace("PART 195", "PART 197"));
    return [...Object.entries(tm.cells).map(([c, x]) => `${c} lets go of a 10 s flash with T ${f2(x.T)} s (rises with ${x.L} s; peak ${x.peak} mV at ${x.peakAt} s, ${Math.round(100 * x.after2s)} % of it at 2 s; off the readings by ${x.rms} mV)`), `T5's HOLD: 160 ms ${f2(mid)} (${f2(many[0])} to ${f2(many[many.length - 1])}, ${many.length} cells), 320 ms ${f2(hold.times["320"][0].hold)} (one cell)`,
        ...run.go.allowed.map((x) => `Tm9 ${x.go === null ? "as it was" : say(x.go, run.go.T)}: score ${f2(x.score)}, ${x.inside} of 12 held out in, HOLD ${x.holds.map((h) => (h === null ? "none" : f2(h))).join(" and ")}: ${x.word}`), ...lines, `VERDICT: ${verdict197(run, r)}`];
}
