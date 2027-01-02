// WebGLEngine/brain/flySuitorRuns.mjs -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flySuitor-selfcheck.mjs. Registered first: brain/FLY_RAIN_WORLD_WIP.md section 34.
//
// SECTION 34'S RUNS: the fly that follows another (brain/flySuitor.mjs) in the rain garden's own loop, with the answer key for eyes, and section 34.4's lines. tools/ship/flySuitorRun.mjs runs them. Pure: no node import, no DOM.
"use strict";
import * as V from "./flyEngineView.mjs";
import * as R from "./flyFlightRuns.mjs";
import { createSuitor } from "./flySuitor.mjs";
import { wrap } from "./flyDayChase.mjs";

const from = (a, n) => Object.freeze(Array.from({ length: n }, (_, i) => a + i));
/** Section 34.3's choices. */
export const SUIT_RUNS = Object.freeze({ rays: 8, ticks: 800, scored: 200, wind: 4, cover: 0.7, rain: 25, within: 15 * Math.PI / 180, spell: 50, dry: from(3101, 24), wet: from(3131, 12), clear: from(3151, 12), full: from(3171, 12), alone: from(3191, 12) });
/** Every registered run, in the record's order. */
export function suitorJobs(q = SUIT_RUNS) {
    return [...["SEES", "TOLD", "BLIND"].flatMap((arm) => q.dry.map((seed) => ({ set: arm, seed, arm }))), ...q.wet.map((seed) => ({ set: "RAIN", seed, arm: "SEES", rate: q.rain })), ...q.clear.map((seed) => ({ set: "CLEAR", seed, arm: "SEES", cover: 0 })), ...q.full.map((seed) => ({ set: "FULL", seed, arm: "SEES", cover: 1 })), ...q.alone.map((seed) => ({ set: "ALONE", seed, arm: "SEES", her: false }))];
}
/** One life: its line in the record. front: scored steps with her ahead; spell: the longest run of such steps; some: scored steps in which he takes her to be somewhere; right: of these, where she is; far: her mean distance; alarms. */
export async function runSuitor(kit, job, q = SUIT_RUNS) {
    const { seed, arm, rate = 0, cover = q.cover, her = true } = job, none = new Float64Array(kit.eye.n), a = R.gardenFor(kit, { seed, tree: true, rate }, arm === "SEES" ? R.keyValues(kit) : () => none, { ...R.FLIGHT_RUNS, wind: q.wind, cover }), guest = createSuitor({ eye: kit.eye, home: V.makePose(), seed, arm, her, show: (parts) => { a.state.flowers = parts; } }), S = guest.S;
    let front = 0, run = 0, spell = 0, some = 0, right = 0, far = 0, n = 0, alarms = 0;
    a.setGuest({ step(x) { const g = guest.step(x); if (S.k > q.scored) { n++; if (x.alarm) alarms++; if (her) { far += S.r; if (Math.abs(S.e) <= q.within) { front++; spell = Math.max(spell, ++run); } else run = 0; } if (S.seen) { some++; if (her && Math.abs(wrap(S.seen.az - S.e)) <= q.within) right++; } } return g; } });
    for (let k = 0; k < q.ticks; k++) await a.step(); return { ...job, n, front, spell, some, right, far: her ? Math.round((100 * far) / n) / 100 : null, alarms, fired: S.alarms };
}
/** Section 34.4's lines. */
export const SUIT_BOUNDS = Object.freeze({ front: 0.75, found: 21, blind: 0.25, right: 0.85, rain: 0.65, sky: 0.65, alone: 0.2, fired: 8 });
/** Section 34.4: { id: { held (null when its runs are not all there), said } }. */
export function scoreSuitor(rows, jobs = suitorJobs(), q = SUIT_RUNS, b = SUIT_BOUNDS) {
    const of = (set) => rows.filter((r) => r && r.set === set), sum = (a, k) => a.reduce((s, r) => s + r[k], 0), share = (a, k = "front", of = "n") => sum(a, k) / (sum(a, of) || 1), two = (x) => x.toFixed(2), out = {};
    const put = (id, sets, f) => { const whole = sets.every((s) => of(s).length > 0 && of(s).length === jobs.filter((j) => j.set === s).length), [held, said] = whole ? f(...sets.map(of)) : [null, "NOT READ"]; out[id] = { held, said }; };
    put("E1", ["SEES", "TOLD"], (a, t) => [share(a) >= b.front, `SEES has her in front ${two(share(a))} of the time, at ${two(sum(a, "far") / a.length)} cm; TOLD ${two(share(t))}, at ${two(sum(t, "far") / t.length)}`]);
    put("E2", ["SEES"], (a) => { const n = a.filter((r) => r.spell >= q.spell).length; return [n >= b.found, `in ${n} of ${a.length} gardens for half a second on end`]; });
    put("E3", ["BLIND"], (a) => [share(a) <= b.blind, `BLIND has her in front ${two(share(a))}`]); put("E4", ["SEES"], (a) => [share(a, "right", "some") >= b.right, `he takes her to be where she is in ${two(share(a, "right", "some"))} of the steps in which he takes her to be somewhere (${two(share(a, "some"))} of all)`]);
    put("E5", ["RAIN"], (a) => [share(a) >= b.rain, `in rain in front ${two(share(a))}`]); put("E6", ["CLEAR", "FULL"], (c, f) => [share(c) >= b.sky && share(f) >= b.sky, `under a clear sky ${two(share(c))}, under full cloud ${two(share(f))}`]);
    put("E7", ["ALONE"], (a) => [share(a, "some") <= b.alone, `alone he sees somebody in ${two(share(a, "some"))} of the steps`]); put("E8", ["SEES"], (a) => { const n = a.filter((r) => r.alarms > 0).length; return [n <= b.fired, `his Giant Fiber fires in ${n} of ${a.length} gardens`]; }); return out;
}
