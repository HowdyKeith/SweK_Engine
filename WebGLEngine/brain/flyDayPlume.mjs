// WebGLEngine/brain/flyDayPlume.mjs -- UNNUMBERED (the version is chosen at ship time). Gates: tools/ship/flyDayPlume-selfcheck.mjs (pure) and tools/ship/flyDayRun-selfcheck.mjs (the page).
// Registered first: brain/FLY_DAY_DEMO_WIP.md section 20 (committed at 2a9b226e3, before this file existed).
//
// A DAY IN THE LIFE, STAGE 11b: THE WALK UP THE PLUME, IN THE DAY AND ON THE PAGE (20.2).
//   * THE CONSTANTS (DAY_PLUME, WALKERS): 20.2's choices, 20.3's rows and bounds, 20.4's forecasts, the two records the rows are held to.
//   * A WALK (walkOf): 11a's trial (brain/flyPlume.runTrial, unchanged) from walk k's seed, cut at n: the first sample within 2 cm of the source (the start is sample 1), or 2700 (3 min) if there is none.
//     partsOf: the bytes a walk's sha256 is over, every sample's x, y, heading, odour, ON and OFF (float64), then its turns. recordOf: what a run's file keeps of it.
//   * THE DAY'S CLOCK (ticksOf, clockWithWalk, clockOk6): a walk of n samples takes ceil(20 n / 3) ticks of 10 ms (a sample is 1/15 s), between the morning and forage. brain/flyDayWhole.clockOk is the
//     five-act clock's and is not changed.
//   * THE WORDS (STRIP, stripLine, walkWords): the honesty strip's line for the walk, with 19.10's verdict quoted, and a walk in a few words.
//   * THE ROWS (copyOf, drawOf, rowsOf, claimOf, brierOf): 20.3, pure. The day's row compares records, and is the reader's (tools/flyDayStage11bAgg.mjs).
// The walker is a published model fitted to walking flies' behaviour (Alvarez-Salvado et al. 2018), not a circuit of neurons. Nothing carries between the walk and the day's other acts.
// Pure: no node import, no DOM, no Math.random.
"use strict";
import * as P from "./flyPlume.mjs";
import { spanOf } from "./flyDayWhole.mjs";

const range = (a, n) => Object.freeze(Array.from({ length: n }, (_, k) => a + k));
/** Section 20's fixed choices (20.2), rows and bounds (20.3) and forecasts (20.4). */
export const DAY_PLUME = Object.freeze({
    registration: Object.freeze({ note: "brain/FLY_DAY_DEMO_WIP.md", section: 20, registeredAt: "2a9b226e3", integrity: Object.freeze(["FILES"]), weighed: Object.freeze(["COPY", "WALKS", "DAY", "D3-PLUME"]), claim: "IN-DAY" }),
    forecasts: Object.freeze({ FILES: 0.96, COPY: 0.80, WALKS: 0.95, DAY: 0.90, "D3-PLUME": 0.88, "IN-DAY": 0.60 }),
    round: "fly-day-stage11b",
    walks: 100, seed0: P.PLUME.seed0, trySeed0: P.PLUME.tryoutSeed0, samples: P.PLUME.scoreAt, hz: P.PLUME.hz, tickMs: 10,   // walk k is 11a's trial k; at most 3 min
    shown: range(0, 20), kept: range(0, 2), days: range(0, 10), tryouts: range(0, 2),   // the runs' walks (five ways each); the walks a page file keeps every sample of; the page's days; the try-outs' walks and days
    faster: 10, lastSeconds: 20,                                                       // the act is shown at ten times the pace chosen; its middle view holds the last 20 s
    acts: Object.freeze(["morning", "walk", "forage", "threat", "chase", "evening"]),
    bounds: Object.freeze({ median: 6.67, p95: 13.3, readyMs: 2000, tol: 1e-9 }),       // 20.3's D3-PLUME: one and two samples at ten times the fly's time; the copy ready within 2 s; DAY's 1e-9
    trials: Object.freeze({ n: P.PLUME.trials, samples: P.PLUME.samples }),
    held: Object.freeze({
        node11a: Object.freeze({ file: "brain/flyDay-stage11a.node.json", commit: "1bdde2827", sha256: "d1968e2d3d4151a59059e76cc1e7712557e06edb317787a93e52086e8a6d9ffe" }),
        node8: Object.freeze({ file: "brain/flyDay-stage8.node.json", commit: "81a3fee28", sha256: "78fb939449f55fb81a041b782ca2d870c97188c38c2e9eddf421994a059f9fec" }) }),
    files: Object.freeze({ node: "brain/flyDay-stage11b.node.json", page: "brain/flyDay-stage11b-page.json" }),
});
/** 20.3's five rows, in the note's order (the Brier score's terms, with IN-DAY). */
export const ROWS = Object.freeze(["FILES", "COPY", "WALKS", "DAY", "D3-PLUME"]);
/** The act's five walkers (20.2): 11a's conditions, in 11a's order, by the page's names. */
export const WALKERS = Object.freeze([["FULL", "whole"], ["NO-ODOUR", "no smell"], ["WIND-OFF", "no steering by the wind"], ["ONx0", "no response to smell arriving (ON×0)"],
    ["OFFx0", "no response to losing it (OFF×0)"]].map(([cond, label]) => Object.freeze({ cond, label })));
const labelOf = (cond) => { const w = WALKERS.find((x) => x.cond === cond); if (!w) throw new Error(`flyDayPlume: no walker ${cond} (${WALKERS.map((x) => x.cond).join(", ")})`); return w.label; };

// ---- a walk ----------------------------------------------------------------------------------------------------------------------------------------------
/** Walk k's seed, k = 0 .. 99: 11a's trial k's (or, for a try-out, 11a's try-out trial k's). */
export function walkSeed(k, tryout = false) {
    if (!Number.isInteger(k) || k < 0 || k >= DAY_PLUME.walks) throw new Error(`flyDayPlume.walkSeed: a walk is 0..${DAY_PLUME.walks - 1} (got ${k})`);
    return (tryout ? DAY_PLUME.trySeed0 : DAY_PLUME.seed0) + k;
}
/** The day's ticks a walk of n samples takes: ceil(20 n / 3), a sample being 1/15 s and a tick 10 ms (in whole numbers). */
export const ticksOf = (n) => Math.floor((20 * n + 2) / 3);
/** A walk's columns, in the order its sha256 takes them: float64s, then the turns (a byte each). */
export const COLUMNS = Object.freeze(["x", "y", "heading", "odour", "on", "off"]);
/** One walk in `plume`: { k, seed, cond, n, found, ticks, left, trace: { x, y, heading, odour, on, off, turn }, each n long }; left: its last sample's distance from the source, cm. runTrial is causal,
 *  so its first n samples are the walk's however many more it runs. */
export function walkOf(plume, { k = null, seed = walkSeed(k), cond = "FULL", samples = DAY_PLUME.samples } = {}) {
    const r = P.runTrial(seed, { plume, cond, samples, trace: true }), n = r.found || samples, trace = Object.fromEntries([...COLUMNS, "turn"].map((f) => [f, r.trace[f].slice(0, n)]));
    return { k, seed, cond, n, found: r.found > 0, ticks: ticksOf(n), left: farOf(trace, n - 1), trace };
}
/** How far from the source sample i (from 0) of a walk is, cm. */
export const farOf = (trace, i) => Math.sqrt(trace.x[i] * trace.x[i] + trace.y[i] * trace.y[i]);
/** The bytes a walk's sha256 is over: its six columns' float64s (little-endian, as every machine this runs on has them), then its turns. */
export const partsOf = (walk) => [...COLUMNS, "turn"].map((f) => { const a = walk.trace[f]; return new Uint8Array(a.buffer, a.byteOffset, a.byteLength); });
/** What a run's file keeps of a walk (20.2): { k, seed, cond, n, found, ticks, left, sha256 }. */
export const recordOf = (walk, sha256) => ({ k: walk.k, seed: walk.seed, cond: walk.cond, n: walk.n, found: walk.found, ticks: walk.ticks, left: walk.left, sha256 });
/** The runs' walks (20.2): walks 0 to 19 (or the try-outs'), each of the five ways, walk by walk: [{ k, seed, cond }]. */
export const runWalks = (tryout = false) => (tryout ? DAY_PLUME.tryouts : DAY_PLUME.shown).flatMap((k) => WALKERS.map((w) => ({ k, seed: walkSeed(k, tryout), cond: w.cond })));
/** The same, as the page runs them (20.2): the whole walker's shown, the other four ways computed only; walks 0 and 1 with every sample. */
export const pageWalks = (tryout = false) => runWalks(tryout).map((w) => ({ ...w, show: w.cond === "FULL", every: DAY_PLUME.kept.includes(w.k) }));
/** Two records are the same walk, bit for bit (20.3's WALKS): the walk, its samples, its outcome and its sha256. */
export const sameWalk = (a, b) => !!a && !!b && ["k", "seed", "cond", "n", "found", "ticks", "sha256"].every((f) => a[f] !== undefined && a[f] === b[f]);

// ---- the day's clock -------------------------------------------------------------------------------------------------------------------------------------
/** The clock of a day with a walk (20.3's DAY): the five-act day's, with the walk after its morning and every later act as many ticks later. */
export function clockWithWalk(clock, ticks) {
    const [morning, ...rest] = clock;
    return [{ ...morning }, spanOf("walk", morning.to + 1, ticks), ...rest.map((s) => ({ ...s, from: s.from + ticks, to: s.to + ticks }))];
}
/** The six-act clock is whole: the acts in order, contiguous from tick 0. */
export function clockOk6(clock) {
    if (!Array.isArray(clock) || clock.length !== DAY_PLUME.acts.length) return false;
    let at = 0;
    for (let i = 0; i < clock.length; i++) { const s = clock[i]; if (!s || s.act !== DAY_PLUME.acts[i] || s.from !== at || s.ticks !== s.to - s.from + 1 || s.ticks < 0 || (s.absent && s.ticks !== 0)) return false; at += s.ticks; }
    return true;
}

// ---- the words -------------------------------------------------------------------------------------------------------------------------------------------
/** The honesty strip's line for the walk (20.2). The gate holds every quote to the note. */
export const STRIP = Object.freeze({
    text: "The walker is a published model fitted to walking flies' behaviour (Álvarez-Salvado et al. 2018), not a circuit of neurons, and the wind's direction is handed to it. The plume is a measured one, acetone in a wind tunnel "
        + "at 10 cm/s, in a small copy; the paper's flies followed vinegar. The source is not forage's food: the acts share no world.",
    verdicts: Object.freeze([Object.freeze({ section: "19.10", quote: "The verdict: SUPPORTED" }), Object.freeze({ section: "19.10", quote: "the port reproduces the published model in the measured plume" })]),
});
export const stripLine = () => `${STRIP.text} Registered, for the whole plume in node: ${STRIP.verdicts.map((v) => `${v.quote} (section ${v.section})`).join("; ")}.`;
const secs = (n) => (n / DAY_PLUME.hz).toFixed(1);
/** A walk in a few words. w: a record (recordOf's fields), with { shown (the samples shown), early (stopped before its end) } if it was shown. */
export function walkWords(w) {
    const who = `walk ${w.k} (seed ${w.seed}), the walker ${w.cond === "FULL" ? "whole" : `with ${labelOf(w.cond)}`}`;
    if (w.early) return `${who}: stopped after ${secs(w.shown)} s of the fly's time (${w.shown} samples)`;
    return `${who}: ` + (w.found ? `it found the source in ${secs(w.n)} s of the fly's time (${w.n} samples)` : `it did not find the source in ${secs(w.n)} s of the fly's time; it ended ${w.left.toFixed(1)} cm from it`);
}

// ---- the rows (20.3), pure -------------------------------------------------------------------------------------------------------------------------------
/** COPY: 19.3's four weighed rules on the plume, on a run of 11a's trials in the copy ({ seeds: { trials }, conditions, plume: { stats } }, flyPlume.rowsOf's): { counts, bounds, rows, held }. */
export function copyOf(run) {
    const r = P.rowsOf(run), rows = Object.fromEntries(["PORT", "WIND-OFF", "ON×0", "OFF×0"].map((k) => [k, r.rows[k]]));
    return { counts: r.counts, bounds: r.bounds, rows, held: Object.values(rows).every((x) => x === true) };
}
/** D3-PLUME's times: a shown walk's samples, each its drawing and its share of the walk's computing (ms). */
export const drawOf = (w) => w.draw.map((d) => d + w.computeMs / w.n);
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
/** 20.3's rows from the reader's counts: { files, copy (held or not), walks (walks that are node's) of walksOf, days (days that held) of daysOf, median, p95 (ms a shown sample), ready (ms, the copy) }. */
export function rowsOf({ files, copy, walks, walksOf, days, daysOf, median, p95, ready }) {
    const B = DAY_PLUME.bounds, nw = DAY_PLUME.shown.length * WALKERS.length, nd = DAY_PLUME.days.length;
    return { FILES: files === true, COPY: copy === true, WALKS: walksOf === nw && walks === nw, DAY: daysOf === nd && days === nd,
        "D3-PLUME": isNum(median) && isNum(p95) && isNum(ready) && median <= B.median && p95 <= B.p95 && ready <= B.readyMs };
}
/** The claim (20.3): NOT WEIGHED if FILES misses; else IN-DAY by COPY, WALKS, DAY and D3-PLUME. */
export function claimOf(rows) {
    if (rows.FILES !== true) return { weighed: false, "IN-DAY": "NOT WEIGHED" };
    return { weighed: true, "IN-DAY": DAY_PLUME.registration.weighed.every((r) => rows[r] === true) ? "SUPPORTED" : "NOT SUPPORTED" };
}
/** 20.3's Brier score: over the five rows and IN-DAY (6 terms); if FILES misses, over FILES alone. { terms, score, each }. */
export function brierOf(rows, claim) {
    const F = DAY_PLUME.forecasts, keys = claim.weighed ? [...ROWS, "IN-DAY"] : ["FILES"];
    const came = (k) => (k === "IN-DAY" ? claim["IN-DAY"] === "SUPPORTED" : rows[k] === true), each = Object.fromEntries(keys.map((k) => [k, (F[k] - (came(k) ? 1 : 0)) ** 2]));
    return { terms: keys.length, score: keys.reduce((s, k) => s + each[k], 0) / keys.length, each };
}
