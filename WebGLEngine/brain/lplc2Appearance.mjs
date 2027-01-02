// WebGLEngine/brain/lplc2Appearance.mjs -- UNNUMBERED (the version is chosen at ship time); GATED by brain/lplc2Appearance-selfcheck.mjs; the round is brain/FLY_RETINOTOPY_RF_WIP.md, Part 189 (registered first)
//
// THE DISC THAT ONLY APPEARS, COUNTED. Parts 174 to 186 fitted eleven detectors under LPLC2 to the fly's partial growths and speeds without looking at what the model answers when each disc first appears. Here every published fit is
// read again with that in view, and every detector is fitted again to all three.
// Pure: no DOM, no clock, no Math.random, no file.
"use strict";
import * as A from "./lplc2Layout.mjs";
import * as B from "./lplc2Bend.mjs";
import * as L from "./lplc2Linger.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";

const det = (name, run, as, detector, state, c = null) => Object.freeze({ name, run, as, detector, state, c });
/** The registered round: the detectors (the run that published each and its name there; Part 175's detector, the filters' state and THREE's constant, or null for Part 173's two), the bars, and how close a published setting must come out. */
export const APPEAR189 = Object.freeze({
    detectors: Object.freeze([det("SHARP", "Speeds", "SHARP", null, null), det("EYE", "Speeds", "EYE", null, null), det("TM1", "Inputs", "TM1", "TM1", "control"), det("TM9", "Inputs", "TM9", "TM9", "control"), det("THREE 0.01", "Inputs", "THREE", "THREE", "control", 0.01),
        det("TM9 RAW", "Slow", "TM9 RAW", "TM9", "raw"), det("TM9 MIXED", "Slow", "TM9 MIXED", "TM9", "mixed"), det("THREE RAW 0.001", "Slow", "THREE RAW", "THREE", "raw", 0.001), det("THREE MIXED 0.0001", "Slow", "THREE MIXED", "THREE", "mixed", 0.0001),
        det("THREE MIXED 0.01", "Candidates", "THREE MIXED 0.01", "THREE", "mixed", 0.01), det("THREE CDM 0.001", "Candidates", "THREE CDM 0.001", "THREE", "cdm", 0.001)]),
    stages: S.SPEEDS173.stages, growths: 5, speeds: S.SPEEDS173.speedsBar, appears: O.ONSET151.fits, near: 0.25, under: 15, whole: 0.01,
});
export const detector189 = (name) => { const d = APPEAR189.detectors.find((x) => x.name === name); if (!d) throw new Error(`lplc2Appearance: no detector named ${name}`); return d; };
/** A detector as brain/lplc2Layout.mjs's walk wants it. `table` is Arenz's filters (t5of175's `filters`). */
export function model189(name, table, W = P.POP.window) {
    const d = detector189(name); if (d.detector === null) { const m = S.layer173(name, W); return { step: (f) => m.step(f).maps, maps: (maps) => maps }; }
    const f = d.state === "mixed" ? { Tm1: table.control.Tm1, Tm2: table.control.Tm2, Tm9: table.raw.Tm9 } : table[d.state], eyes = N.inputs175({ w: W, filters: f }); return { step: (x) => eyes.step(x), maps: (sig) => N.detect175(d.detector, sig, W, W, d.c) };
}
/** Each cell's largest calcium over a stretch of its outputs, from nought at the course's start. */
function tops(course, tau, from, to, dt = P.POP.step) { const a = Math.exp(-dt / tau); return course.s.map((y) => { let c = 0, top = 0; for (let k = 0; k < to; k++) if (course.has[k]) { c = c * a + y[k] * dt; if (k >= from && c > top) top = c; } return top; }); }
/** What each growth's disc gives on appearing: each cell's largest calcium in the wait over its largest to the growing disc's motion, per cent, through the bend, meaned. The courses are outputs (powered, and through the store if there is one). */
export function waits189(grow, growths, tau, Ks = [Infinity]) { const all = tops(grow, tau, grow.hold[1], grow.n), each = growths.map((c) => tops(c, tau, 0, c.hold[1])); return Ks.map((K) => each.map((one) => B.peaksIn169(one, all, K))); }
/** One exponent's rows of one arm: Part 173's, each with `appearing` (the rms miss of the four from the fly's) and `three` (the rms of the three misses). */
export function scan189(layer, fly, name, stage, expo, r = S.SPEEDS173) {
    const rows = S.scan173(layer, fly, name, stage, expo, r), out = (c) => L.course167(c, expo, 0), grow = out(layer.grow), growths = layer.growths.map(out), totals = stage === "TIRE" ? B.totals169(grow) : null, held = new Map();
    const at = (u, tau) => { const key = `${u} ${tau}`; if (!held.has(key)) { const [g, gs] = u === undefined ? [grow, growths] : stored(u); held.set(key, waits189(g, gs, tau, stage === "BEND" ? r.Ks : [Infinity])); } return held.get(key); };
    let last = null; const stored = (u) => { if (last?.u !== u) last = { u, it: [B.tire169(grow, u, totals), growths.map((c) => B.tire169(c, u, totals))] }; return last.it; };
    return rows.map((x) => { const pct = at(x.u, x.tau)["K" in x ? r.Ks.indexOf(x.K) : 0], appearing = L.rms167(pct, fly.appears); return { ...x, pct, appearing, three: Math.sqrt((x.growths ** 2 + x.speeds ** 2 + appearing ** 2) / 3) }; });
}
/** A layer (its courses) as if no disc had been seen before it grew. */
export const bare189 = (layer) => ({ grow: A.without187(layer.grow), growths: layer.growths.map(A.without187), speeds: Object.fromEntries(Object.entries(layer.speeds).map(([v, c]) => [v, A.without187(c)])) });
/** A published fit read again at its own setting: { as published now, `bare` the same without the appearance, word }. A fit whose growths were not within the bar has the word "NO FIT". */
export function again189(layer, fly, name, row, r = APPEAR189) {
    const stage = r.stages.find((s) => row.arm.endsWith(` ${s}`)), one = { ...S.SPEEDS173, taus: [row.tau], Ks: "K" in row ? [row.K] : [], us: "u" in row ? [row.u] : [] }, of = (l) => scan189(l, fly, name, stage, row.expo, one)[0], now = of(layer), bare = of(bare189(layer));
    return { stage, published: row, now, bare: { growths: bare.growths, speeds: bare.speeds }, word: row.growths > r.growths ? "NO FIT" : bare.growths > r.growths ? "LEANED" : "HOLDS" };
}
/** The largest gap of joint misses at the settings a published run holds under `under`; throws on a setting that is not there. */
export function gap189(rows, known, r = APPEAR189) {
    const key = (x) => [x.stage, x.expo, x.tau, "K" in x ? x.K : "", "u" in x ? x.u : ""].join(), mine = new Map(rows.map((x) => [key(x), x])); let worst = 0, n = 0;
    for (const x of known) { if (!(x.joint < r.under)) continue; const y = mine.get(key(x)); if (!y) throw new Error(`lplc2Appearance.gap189: ${key(x)} is missing`); worst = Math.max(worst, Math.abs(y.joint - x.joint)); n++; } return { worst, n };
}
const none = (fly) => Math.sqrt(fly.appears.reduce((s, x) => s + x * x, 0) / fly.appears.length);
/** Rows brought down to their bests: the least of the three together, of the joint, of the joint with the appearance had and with it no worse than none; each miss's own least; how many settings serve all three. The first of a tie. */
export function bests189(rows, fly, r = APPEAR189) {
    const least = (k, ok = () => true) => rows.reduce((a, x) => (ok(x) && (a === null || x[k] < a[k]) ? x : a), null);
    return { three: least("three"), any: least("joint"), none: least("joint", (x) => x.appearing <= none(fly)), had: least("joint", (x) => x.appearing <= r.appears), alone: { growths: least("growths"), speeds: least("speeds"), appearing: least("appearing") }, served: rows.filter((x) => x.growths <= r.growths && x.speeds <= r.speeds && x.appearing <= r.appears).length };
}
/** Several bests in one. */
export function merge189(list) { const pick = (get, k) => list.map(get).reduce((a, x) => (x !== null && (a === null || x[k] < a[k]) ? x : a), null); return { three: pick((b) => b.three, "three"), any: pick((b) => b.any, "joint"), none: pick((b) => b.none, "joint"), had: pick((b) => b.had, "joint"), alone: Object.fromEntries(["growths", "speeds", "appearing"].map((k) => [k, pick((b) => b.alone[k], k)])), served: list.reduce((n, b) => n + b.served, 0) }; }
const f2 = (x) => x.toFixed(2), num = (x) => String(Number(x.toPrecision(3))), set = (x) => `${x.arm} p ${x.expo}, decay ${x.tau} s${"K" in x ? `, K ${num(x.K)}` : ""}${"u" in x ? `, u ${num(x.u)}` : ""}`, price = (x) => (x === null ? "NO SETTING" : `${f2(x.joint)} (${set(x)})`), three = (x) => `GROWTHS ${f2(x.growths)}, SPEEDS ${f2(x.speeds)}, APPEARING ${f2(x.appearing)}`;
/** The verdict, in the registration's words. run: { published: { "NAME STAGE": again189's }, refit: { "NAME STAGE": bests189's } }. */
export function verdict189(run) {
    const words = Object.values(run.published).map((x) => x.word), n = (w) => words.filter((x) => x === w).length, all = merge189(Object.values(run.refit));
    return `APPEARANCE: PUBLISHED FITS ${n("LEANED")} LEANED, ${n("HOLDS")} HOLD; REFIT BEST ${set(all.three)}: ${three(all.three)}; ALL THREE ${all.served ? `SERVED by ${all.served} settings` : "NOT SERVED"}; PRICE ${price(all.any)} ANY, ${price(all.none)} NO WORSE THAN NONE, ${price(all.had)} APPEARING HAD`;
}
/** A run (brain/lplc2AppearanceRun.json) in lines. */
export function report189(run, r = APPEAR189) {
    const list = (xs) => xs.map((x) => x.toFixed(1)).join(", "), out = [`PART 189: ${run.counted} cells, ${run.settings} settings; ${run.checked}`, `THE FLY on a disc appearing: ${list(run.fly)} %`];
    for (const [k, x] of Object.entries(run.published)) out.push(`PUBLISHED ${k} (${set(x.published)}): growths ${f2(x.published.growths)}, without the appearance ${f2(x.bare.growths)} ${x.word}; speeds ${f2(x.published.speeds)}, ${f2(x.bare.speeds)}; appearing ${list(x.now.pct)} %, miss ${f2(x.now.appearing)}`);
    for (const d of r.detectors) {
        const b = merge189(r.stages.map((s) => run.refit[S.arm173(d.name, s)])); out.push(`REFIT ${d.name}: ${set(b.three)}: ${three(b.three)} (${list(b.three.pct)} %); any ${price(b.any)}; no worse than none ${price(b.none)}; appearing had ${price(b.had)}; alone: growths p ${b.alone.growths.expo} ${f2(b.alone.growths.growths)}, speeds p ${b.alone.speeds.expo} ${f2(b.alone.speeds.speeds)}, appearing p ${b.alone.appearing.expo} ${f2(b.alone.appearing.appearing)}`);
    }
    out.push(`VERDICT: ${verdict189(run)}`); return out;
}
